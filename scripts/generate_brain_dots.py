"""Generate a 66,000-dot 3D anatomical brain with folded gyri/sulci, cerebellum & brainstem."""

import os
import struct
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

OUTPUT_BIN = r"c:\Users\kashy\OneDrive\Desktop\incubrportfolio\public\brain-dots.bin"
PREVIEW_PNG = r"C:\Users\kashy\.gemini\antigravity\brain\5ed972db-f916-4d29-a58e-4020b9e9e9d4\scratch\brain_3d_dots_preview.png"

TOTAL_DOTS = 66000


def gyri_folding(p: np.ndarray) -> np.ndarray:
    """Multi-octave ridged 3D cortical folding approximating bold gyri (ridges) and sulci (crevices)."""
    x, y, z = p[:, 0], p[:, 1], p[:, 2]
    wx = x + 0.20 * np.sin(y * 3.8 + z * 3.1) + 0.09 * np.cos(z * 5.2)
    wy = y + 0.20 * np.sin(z * 3.6 + x * 3.4) + 0.09 * np.cos(x * 5.4)
    wz = z + 0.20 * np.sin(x * 3.9 + y * 3.0) + 0.09 * np.cos(y * 5.0)

    f1 = np.abs(np.sin(wx * 5.4 + np.cos(wy * 4.8) * 1.5))
    f2 = np.abs(np.sin(wy * 6.4 + np.sin(wz * 5.6) * 1.4))
    f3 = np.abs(np.cos(wz * 7.2 + np.sin(wx * 6.0) * 1.3))

    sulcus = (1.0 - f1) * 0.45 + (1.0 - f2) * 0.35 + (1.0 - f3) * 0.25
    crown = np.power(np.clip(1.0 - sulcus * 0.90, 0.0, 1.0), 0.72)
    return crown - 0.50


def sample_hemisphere(n: int, side: float, rng: np.random.Generator) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Sample points on one cerebral hemisphere (side = -1 left, +1 right)."""
    # Uniformly sample unit sphere via normal distribution
    u = rng.normal(0.0, 1.0, (n, 3)).astype(np.float32)
    u /= np.linalg.norm(u, axis=1, keepdims=True) + 1e-6

    # Flatten medial wall facing the longitudinal fissure
    sx, sy, sz = u[:, 0], u[:, 1], u[:, 2]
    # Push points pointing toward the opposite hemisphere gently onto the flat medial plane
    medial = (sx * side) < 0.0
    sx_shaped = np.where(medial, sx * 0.22, sx)

    # Anatomical brain proportions: elongated front-to-back (Z), arched top (Y), temporal lobe bulge
    # Note: +Z = front (frontal lobe), -Z = back (occipital lobe)
    x = side * 0.075 + sx_shaped * 0.66
    y = sy * 0.68
    z = sz * 0.94

    # Taper frontal lobe (+Z) slightly narrower and lift occipital underside
    frontal_taper = np.where(z > 0.0, 1.0 - 0.16 * np.clip(z / 0.94, 0.0, 1.0), 1.0)
    x *= frontal_taper

    # Temporal lobe lateral-downward bulge (mid-front sides)
    temporal = np.exp(-((z - 0.08) / 0.42) ** 2) * np.exp(-((y + 0.32) / 0.35) ** 2) * np.clip(sx * side, 0.0, 1.0)
    x += side * temporal * 0.14
    y -= temporal * 0.12

    # Slight arch of the top cortex and flattening of orbital frontal underside
    y += 0.10 * (1.0 - np.clip(z ** 2, 0.0, 1.0))
    orbital_flat = (y < -0.22) & (z > 0.15)
    y = np.where(orbital_flat, -0.22 + (y + 0.22) * 0.45, y)

    pts = np.stack([x, y, z], axis=1)

    # Analytical radial outward direction for displacement
    center = np.array([side * 0.22, 0.0, 0.0], dtype=np.float32)
    radial = pts - center
    radial /= np.linalg.norm(radial, axis=1, keepdims=True) + 1e-6

    # Apply 3D gyri/sulci folding + finite-difference perturbed normals so folds catch light!
    fold = gyri_folding(pts)
    fold_strength = np.where(medial, 0.035, 0.145)
    eps = 0.018
    df_dx = (gyri_folding(pts + np.array([eps, 0, 0], dtype=np.float32)) - fold) / eps
    df_dy = (gyri_folding(pts + np.array([0, eps, 0], dtype=np.float32)) - fold) / eps
    df_dz = (gyri_folding(pts + np.array([0, 0, eps], dtype=np.float32)) - fold) / eps
    grad_fold = np.stack([df_dx, df_dy, df_dz], axis=1)

    pts += radial * (fold * fold_strength)[:, None]
    folded_norm = radial - grad_fold * (fold_strength * 0.42)[:, None]
    folded_norm /= np.linalg.norm(folded_norm, axis=1, keepdims=True) + 1e-6

    # Subtle subsurface cortical layer scatter (gives volumetric scan depth)
    shell_depth = rng.uniform(-0.024, 0.010, (n, 1)).astype(np.float32)
    pts += radial * shell_depth

    return pts, folded_norm, fold


def sample_cerebellum(n: int, rng: np.random.Generator) -> tuple[np.ndarray, np.ndarray]:
    """Sample twin cerebellar lobes tucked beneath the occipital cortex (-Y, -Z)."""
    u = rng.normal(0.0, 1.0, (n, 3)).astype(np.float32)
    u /= np.linalg.norm(u, axis=1, keepdims=True) + 1e-6

    side = np.where(np.arange(n) % 2 == 0, -1.0, 1.0).astype(np.float32)
    x = side * 0.22 + u[:, 0] * 0.30
    y = -0.44 + u[:, 1] * 0.23
    z = -0.48 + u[:, 2] * 0.27

    pts = np.stack([x, y, z], axis=1)
    # Fine horizontal folia ridges characteristic of the cerebellum
    folia = np.sin(y * 55.0 + np.sin(x * 8.0) * 1.2) * 0.018
    normal = u.copy()
    pts += normal * folia[:, None]
    return pts, normal


def sample_brainstem(n: int, rng: np.random.Generator) -> tuple[np.ndarray, np.ndarray]:
    """Sample descending brainstem (pons + medulla) angling gently downward/backward."""
    theta = rng.uniform(0.0, 2.0 * np.pi, n).astype(np.float32)
    t = rng.uniform(0.0, 1.0, n).astype(np.float32)  # 0 top -> 1 bottom

    # Taper radius from pons bulge down to medulla
    pons_bulge = np.exp(-((t - 0.25) / 0.22) ** 2) * 0.045
    radius = (0.145 - 0.045 * t + pons_bulge) * rng.uniform(0.92, 1.02, n).astype(np.float32)

    x = np.cos(theta) * radius
    y = -0.35 - t * 0.56
    z = -0.16 - t * 0.20 + np.sin(theta) * radius

    pts = np.stack([x, y, z], axis=1)
    normal = np.stack([np.cos(theta), np.full(n, -0.2, dtype=np.float32), np.sin(theta)], axis=1)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-6
    return pts, normal


def main() -> None:
    rng = np.random.default_rng(2026)

    n_left = 27500
    n_right = 27500
    n_cereb = 7500
    n_stem = TOTAL_DOTS - n_left - n_right - n_cereb  # 3500

    pts_l, norm_l, fold_l = sample_hemisphere(n_left, -1.0, rng)
    pts_r, norm_r, fold_r = sample_hemisphere(n_right, 1.0, rng)
    pts_c, norm_c = sample_cerebellum(n_cereb, rng)
    pts_s, norm_s = sample_brainstem(n_stem, rng)

    pos = np.concatenate([pts_l, pts_r, pts_c, pts_s], axis=0)
    norm = np.concatenate([norm_l, norm_r, norm_c, norm_s], axis=0)

    # Rotate brain into an iconic 3/4 lateral sculptural angle (frontal lobe left/forward, cerebellum lower-right)
    yaw = -1.05
    pitch = 0.14
    cy, sy = np.cos(yaw), np.sin(yaw)
    cp, sp = np.cos(pitch), np.sin(pitch)
    rot_y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], dtype=np.float32)
    rot_x = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]], dtype=np.float32)
    rot = rot_x @ rot_y

    pos = pos @ rot.T
    norm = norm @ rot.T

    # Scale into Three.js world space (~3.1 units wide, centered nicely around y = 0.0)
    scale = 1.68
    pos *= scale
    pos[:, 1] += 0.05

    # Compute 3D ridge & thin values via KDTree for crisp cortical fold lighting
    tree = cKDTree(pos)
    R = 0.11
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

    # Part IDs:
    # 1.0 = Cerebral cortex gyri & surface
    # 2.0 = Cerebellum & Brainstem
    # 3.0 = Synaptic hub hotspots scattered along cortical ridges (glow & catch ember pulses!)
    part = np.ones(TOTAL_DOTS, dtype=np.float32)
    part[n_left + n_right:] = 2.0

    # Create 18 glowing synaptic cluster hubs across the cortex
    hub_centers = pos[rng.choice(n_left + n_right, size=18, replace=False)]
    dists_to_hub = np.min(np.linalg.norm(pos[:, None, :] - hub_centers[None, :, :], axis=2), axis=1)
    is_hub = dists_to_hub < 0.14
    part[is_hub] = 3.0

    # Tonal modulation from gyri ridge depth so crevices darken naturally
    fold_all = np.concatenate([
        fold_l,
        fold_r,
        np.full(n_cereb, 0.15, dtype=np.float32),
        np.full(n_stem, -0.05, dtype=np.float32),
    ])
    tone = np.clip(0.68 + fold_all * 0.65, 0.32, 1.0).astype(np.float32)
    tone[is_hub] = 1.0

    a_rand = rng.uniform(0.0, 1.0, TOTAL_DOTS).astype(np.float32)

    os.makedirs(os.path.dirname(OUTPUT_BIN), exist_ok=True)
    glint_min_x = float(pos[:, 0].min())
    glint_max_x = float(pos[:, 0].max())

    packed = np.stack(
        [
            pos[:, 0], pos[:, 1], pos[:, 2],
            norm[:, 0], norm[:, 1], norm[:, 2],
            a_rand, ridge, thin, part, tone,
        ],
        axis=1,
    ).astype(np.float16)

    with open(OUTPUT_BIN, "wb") as f:
        f.write(struct.pack("<4sIff", b"DOT1", TOTAL_DOTS, glint_min_x, glint_max_x))
        f.write(packed.tobytes())

    bin_size = os.path.getsize(OUTPUT_BIN)
    print(f"Wrote {OUTPUT_BIN}: {bin_size:,} bytes ({TOTAL_DOTS} dots)")
    print(f"Bounds x=[{pos[:,0].min():.2f}, {pos[:,0].max():.2f}], y=[{pos[:,1].min():.2f}, {pos[:,1].max():.2f}], z=[{pos[:,2].min():.2f}, {pos[:,2].max():.2f}]")

    # Render quick preview to verify anatomical 3D look
    pw, ph = 720, 720
    canvas = np.zeros((ph, pw, 3), dtype=np.float32)
    canvas[:, :] = np.array([14 / 255, 14 / 255, 12 / 255], dtype=np.float32)

    u = ((pos[:, 0] + 2.2) / 4.4 * (pw - 1)).astype(int)
    v = ((2.2 - pos[:, 1]) / 4.4 * (ph - 1)).astype(int)
    valid_uv = (u >= 0) & (u < pw) & (v >= 0) & (v < ph)
    key_dir = np.array([-0.5, 0.6, 0.7], dtype=np.float32)
    key_dir /= np.linalg.norm(key_dir)
    key_lit = np.maximum(0.0, (norm @ key_dir))
    bright = (0.30 + key_lit * 0.45 + np.maximum(0.0, ridge) * 0.42) * tone
    col = np.array([235 / 255, 229 / 255, 218 / 255], dtype=np.float32)
    ember = np.array([252 / 255, 77 / 255, 24 / 255], dtype=np.float32)
    for idx in np.flatnonzero(valid_uv):
        c = (ember if part[idx] == 3.0 else col) * bright[idx] * 0.46
        canvas[v[idx], u[idx]] = np.clip(canvas[v[idx], u[idx]] + c, 0.0, 1.0)

    os.makedirs(os.path.dirname(PREVIEW_PNG), exist_ok=True)
    Image.fromarray((np.clip(canvas, 0, 1) * 255).astype(np.uint8)).save(PREVIEW_PNG)
    print(f"Saved preview: {PREVIEW_PNG}")


if __name__ == "__main__":
    main()
