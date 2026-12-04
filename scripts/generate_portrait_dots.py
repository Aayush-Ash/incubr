"""Generate a 66,000-dot 3D sculpted portrait binary from the Iron Man render."""

import os
import struct
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree

INPUT_IMAGE = r"C:\Users\kashy\.gemini\antigravity\brain\5ed972db-f916-4d29-a58e-4020b9e9e9d4\.user_uploaded\media_1796407640741_c374d99c.jpg"
OUTPUT_BIN = r"c:\Users\kashy\OneDrive\Desktop\incubrportfolio\public\kashy-bust.bin"
PREVIEW_PNG = r"C:\Users\kashy\.gemini\antigravity\brain\5ed972db-f916-4d29-a58e-4020b9e9e9d4\scratch\ironman_3d_dots_preview.png"

TOTAL_DOTS = 66000


def extract_ironman_mask(rgb: np.ndarray) -> np.ndarray:
    """Remove fake checkerboard background via border-connected low-saturation flood fill."""
    h, w, _ = rgb.shape
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    sat = max_c - min_c
    luma = 0.299 * r + 0.587 * g + 0.114 * b

    # Checkerboard squares are neutral gray/white (low saturation, high brightness)
    checker_like = (sat < 0.065) & (luma > 0.68)
    labeled, _ = ndimage.label(checker_like)

    # Any component touching left/right/top borders (or large pocket near bottom-left/right)
    border_labels = set()
    border_labels.update(np.unique(labeled[0, :]).tolist())
    border_labels.update(np.unique(labeled[:, 0]).tolist())
    border_labels.update(np.unique(labeled[:, w - 1]).tolist())
    # Also check bottom corners for leg-gap / arm-gap background
    border_labels.update(np.unique(labeled[h - 1, :w // 4]).tolist())
    border_labels.update(np.unique(labeled[h - 1, (3 * w) // 4:]).tolist())
    border_labels.discard(0)

    bg = np.isin(labeled, list(border_labels))
    # Dilate bg by 1px into ultra-light anti-aliased fringe, then keep colored pixels
    fringe = ndimage.binary_dilation(bg, iterations=1) & (sat < 0.08) & (luma > 0.62)
    fg = ~(bg | fringe)
    fg = ndimage.binary_fill_holes(fg)
    fg = ndimage.binary_opening(fg, structure=np.ones((2, 2)))
    fg = ndimage.binary_fill_holes(fg)
    return fg


def main() -> None:
    rng = np.random.default_rng(77)
    im = Image.open(INPUT_IMAGE).convert("RGB")
    arr = np.array(im, dtype=np.float32)
    h, w, _ = arr.shape

    rgb = arr / 255.0
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    luma = 0.299 * r + 0.587 * g + 0.114 * b
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    sat = max_c - min_c

    mask = extract_ironman_mask(rgb)
    ys_fg, xs_fg = np.where(mask)
    y_top_px = float(ys_fg.min())
    y_bot_px = float(ys_fg.max())

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)

    # Identify Iron Man regions:
    # 1) Glowing energy cores (Arc reactor, Repulsor palms, Eyes)
    glow_cores = mask & (luma > 0.85) & ((b > r - 0.05) | (sat < 0.22))
    # 2) Gold faceplate & armor trim
    gold_armor = mask & (r > 0.55) & (g > 0.38) & (b < 0.55) & ((r - b) > 0.16)
    # 3) Crimson red armor plates
    red_armor = mask & (r > 0.35) & ((r - g) > 0.15) & ((r - b) > 0.15)

    # Distance from silhouette boundary for rounded 3D armor volume
    edt = ndimage.distance_transform_edt(mask).astype(np.float32)
    edt_norm = np.clip(edt / 75.0, 0.0, 1.0)
    silhouette_curve = np.sqrt(np.clip(1.0 - (1.0 - edt_norm) ** 2, 0.0, 1.0))

    # 3D anatomical / armor depth sculpting:
    # Helmet dome
    head_dx = (xx - 238.0) / 62.0
    head_dy = (yy - 80.0) / 86.0
    head_dome = np.sqrt(np.clip(1.0 - (head_dx ** 2 + head_dy ** 2), 0.0, 1.0)) * 0.45

    # Torso chest armor dome (peaks around chest / arc reactor)
    torso_dx = (xx - 245.0) / 145.0
    torso_dy = (yy - 320.0) / 260.0
    torso_dome = np.sqrt(np.clip(1.0 - (torso_dx ** 2 + (torso_dy * 0.7) ** 2), 0.0, 1.0)) * 0.48

    # Outstretched right repulsor arm & palm coming straight toward camera (+Z!)
    arm_dx = (xx - 85.0) / 88.0
    arm_dy = (yy - 140.0) / 115.0
    arm_dist2 = arm_dx ** 2 + arm_dy ** 2
    outstretched_arm = np.exp(-arm_dist2 * 1.45) * 0.72

    # Subtle armor plate panel bevels from local luminance gradients
    luma_smooth = ndimage.gaussian_filter(luma, sigma=10.0)
    luma_fine = ndimage.gaussian_filter(luma, sigma=1.3)
    panel_relief = (luma_fine - luma_smooth) * 0.22

    # Glowing Arc reactor & eyes sit crisp on surface
    z_field = (
        0.16 * silhouette_curve
        + head_dome
        + torso_dome
        + outstretched_arm
        + panel_relief
    )
    z_field = ndimage.gaussian_filter(z_field, sigma=0.9)
    z_field = np.where(mask, z_field, 0.0)

    # World mapping: fit full Iron Man bust from top of helmet (~+2.05) to bottom (~-2.48)
    scale = 4.53 / max(1.0, y_bot_px - y_top_px)
    x_center_px = 238.0
    y_top_world = 2.04

    dz_dy, dz_dx = np.gradient(z_field)
    nx_map = -dz_dx / scale
    ny_map = dz_dy / scale
    nz_map = np.ones_like(z_field)

    edge_mask = (edt > 0.0) & (edt < 14.0)
    grad_ey, grad_ex = np.gradient(edt)
    edge_weight = np.clip((14.0 - edt) / 14.0, 0.0, 1.0) * 0.70
    nx_map = nx_map - grad_ex * edge_weight
    ny_map = ny_map + grad_ey * edge_weight
    nz_map = np.where(edge_mask, nz_map * (1.0 - edge_weight * 0.55), nz_map)

    n_len = np.sqrt(nx_map ** 2 + ny_map ** 2 + nz_map ** 2) + 1e-6
    nx_map /= n_len
    ny_map /= n_len
    nz_map /= n_len

    # Sampling weights: boost crisp panel edges, eyes, arc reactor, repulsor fingers, gold faceplate
    edge_detail = ndimage.gaussian_gradient_magnitude(luma, sigma=1.1)
    weight = np.where(mask, 1.0, 0.0).astype(np.float32)
    weight += np.where(glow_cores, 2.2, 0.0)
    weight += np.where(gold_armor, 0.75, 0.0)
    weight += np.where(mask & (edge_detail > 0.06), 1.1, 0.0)
    weight += np.where(mask & (yy < 165), 0.75, 0.0)  # Extra crispness on helmet/faceplate

    valid_idx = np.flatnonzero(mask)
    valid_weights = weight.ravel()[valid_idx]
    valid_weights /= valid_weights.sum()

    n_rim = 5600
    n_front = TOTAL_DOTS - n_rim

    chosen_front = rng.choice(valid_idx, size=n_front, replace=True, p=valid_weights)
    fy = (chosen_front // w).astype(np.float32) + rng.uniform(-0.45, 0.45, n_front).astype(np.float32)
    fx = (chosen_front % w).astype(np.float32) + rng.uniform(-0.45, 0.45, n_front).astype(np.float32)

    rim_candidates = np.flatnonzero(mask & (edt <= 8.0))
    chosen_rim = rng.choice(rim_candidates, size=n_rim, replace=True)
    ry = (chosen_rim // w).astype(np.float32) + rng.uniform(-0.45, 0.45, n_rim).astype(np.float32)
    rx = (chosen_rim % w).astype(np.float32) + rng.uniform(-0.45, 0.45, n_rim).astype(np.float32)

    px = np.concatenate([fx, rx])
    py = np.concatenate([fy, ry])
    ix = np.clip(np.round(px).astype(int), 0, w - 1)
    iy = np.clip(np.round(py).astype(int), 0, h - 1)

    wx = (px - x_center_px) * scale
    wy = y_top_world - (py - y_top_px) * scale
    wz = z_field[iy, ix].astype(np.float32)

    wz[n_front:] -= rng.uniform(0.04, 0.25, n_rim).astype(np.float32)
    wz[:n_front] += rng.normal(0.0, 0.006, n_front).astype(np.float32)

    nx = nx_map[iy, ix].astype(np.float32)
    ny = ny_map[iy, ix].astype(np.float32)
    nz = nz_map[iy, ix].astype(np.float32)
    nz[n_front:] *= rng.uniform(-0.2, 0.35, n_rim).astype(np.float32)
    n_norm = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2) + 1e-6
    nx /= n_norm
    ny /= n_norm
    nz /= n_norm

    pos = np.stack([wx, wy, wz], axis=1)
    norm = np.stack([nx, ny, nz], axis=1)

    tree = cKDTree(pos)
    R = 0.085
    neighbors_list = tree.query_ball_point(pos, r=R, workers=-1)

    counts = np.array([len(nb) for nb in neighbors_list], dtype=np.float32)
    ridge = np.zeros(TOTAL_DOTS, dtype=np.float32)
    for i, nb in enumerate(neighbors_list):
        if len(nb) > 1:
            avg_offset = pos[nb].mean(axis=0) - pos[i]
            ridge[i] = -np.dot(avg_offset, norm[i]) / R

    p90 = np.percentile(np.abs(ridge), 90) + 1e-6
    ridge = np.clip(ridge / p90, -1.0, 1.0)

    median_count = np.median(counts) + 1e-6
    thin = np.clip(1.0 - counts / (0.55 * median_count), 0.0, 1.0)

    # Parts:
    # 0 = Dark mechanical joints / base
    # 1 = Crimson armor plates
    # 2 = Gold armor / faceplate (catches glint)
    # 3 = Arc reactor, Repulsor palms, Glowing eyes (high luminance & glint target)
    part = np.zeros(TOTAL_DOTS, dtype=np.float32)
    part[red_armor[iy, ix]] = 1.0
    part[gold_armor[iy, ix]] = 2.0
    part[glow_cores[iy, ix]] = 3.0

    raw_luma = luma[iy, ix]
    tone = np.where(
        glow_cores[iy, ix],
        1.0,
        np.where(
            gold_armor[iy, ix],
            0.62 + raw_luma * 0.38,
            0.36 + raw_luma * 0.64,
        ),
    )
    tone = np.clip(tone, 0.32, 1.0).astype(np.float32)
    a_rand = rng.uniform(0.0, 1.0, TOTAL_DOTS).astype(np.float32)

    os.makedirs(os.path.dirname(OUTPUT_BIN), exist_ok=True)
    glint_mask = (part == 2.0) | (part == 3.0)
    glint_min_x = float(wx[glint_mask].min()) if glint_mask.any() else -1.3
    glint_max_x = float(wx[glint_mask].max()) if glint_mask.any() else 1.3

    packed = np.stack(
        [wx, wy, wz, nx, ny, nz, a_rand, ridge, thin, part, tone], axis=1
    ).astype(np.float16)

    with open(OUTPUT_BIN, "wb") as f:
        f.write(struct.pack("<4sIff", b"DOT1", TOTAL_DOTS, glint_min_x, glint_max_x))
        f.write(packed.tobytes())

    bin_size = os.path.getsize(OUTPUT_BIN)
    print(f"Wrote {OUTPUT_BIN}: {bin_size:,} bytes ({TOTAL_DOTS} dots)")
    print(f"Bounds x=[{wx.min():.2f}, {wx.max():.2f}], y=[{wy.min():.2f}, {wy.max():.2f}], z=[{wz.min():.2f}, {wz.max():.2f}]")
    print(f"Glint x range: [{glint_min_x:.2f}, {glint_max_x:.2f}]")

    # Render quick preview
    pw, ph = 720, 720
    canvas = np.zeros((ph, pw, 3), dtype=np.float32)
    canvas[:, :] = np.array([14 / 255, 14 / 255, 12 / 255], dtype=np.float32)

    u = ((wx + 2.5) / 5.0 * (pw - 1)).astype(int)
    v = ((2.25 - wy) / 4.8 * (ph - 1)).astype(int)
    valid_uv = (u >= 0) & (u < pw) & (v >= 0) & (v < ph)
    key_dir = np.array([-0.5, 0.6, 0.7], dtype=np.float32)
    key_dir /= np.linalg.norm(key_dir)
    key_lit = np.maximum(0.0, (norm @ key_dir))
    bright = (0.35 + key_lit * 0.45 + np.maximum(0.0, ridge) * 0.35) * tone
    col = np.array([235 / 255, 229 / 255, 218 / 255], dtype=np.float32)
    ember = np.array([252 / 255, 77 / 255, 24 / 255], dtype=np.float32)
    for idx in np.flatnonzero(valid_uv):
        c = (ember if part[idx] == 1.0 else col) * bright[idx] * 0.48
        canvas[v[idx], u[idx]] = np.clip(canvas[v[idx], u[idx]] + c, 0.0, 1.0)

    os.makedirs(os.path.dirname(PREVIEW_PNG), exist_ok=True)
    Image.fromarray((np.clip(canvas, 0, 1) * 255).astype(np.uint8)).save(PREVIEW_PNG)
    print(f"Saved preview: {PREVIEW_PNG}")


if __name__ == "__main__":
    main()
