"""Generate a 66,000-dot 3D Architectural Studio Engine sculpture (beveled core + 4 precision rings)."""

import os
import struct
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

OUTPUT_BIN = r"c:\Users\kashy\OneDrive\Desktop\incubrportfolio\public\studio-engine.bin"
PREVIEW_PNG = r"C:\Users\kashy\.gemini\antigravity\brain\5ed972db-f916-4d29-a58e-4020b9e9e9d4\scratch\engine_3d_dots_preview.png"

TOTAL_DOTS = 66000


def rotate_pts(pts: np.ndarray, rx: float, ry: float, rz: float) -> np.ndarray:
    cx, sx = np.cos(rx), np.sin(rx)
    cy, sy = np.cos(ry), np.sin(ry)
    cz, sz = np.cos(rz), np.sin(rz)
    mx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]], dtype=np.float32)
    my = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], dtype=np.float32)
    mz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]], dtype=np.float32)
    return pts @ (mz @ my @ mx).T


def sample_beveled_ring(
    n: int,
    radius: float,
    band_width: float,
    thickness: float,
    rx: float,
    ry: float,
    rz: float,
    rng: np.random.Generator,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Sample a sharp precision-machined cylindrical ring band with subtle degree ticks."""
    theta = rng.uniform(0.0, 2.0 * np.pi, n).astype(np.float32)
    # 70% on outer/inner faces, 30% on sharp chamfered top/bottom rims for crisp edge highlights
    mode = rng.uniform(0.0, 1.0, n)
    u = rng.uniform(-0.5, 0.5, n).astype(np.float32)

    r_local = np.empty(n, dtype=np.float32)
    y_local = np.empty(n, dtype=np.float32)
    nx_l = np.empty(n, dtype=np.float32)
    ny_l = np.empty(n, dtype=np.float32)

    outer = mode < 0.42
    inner = (mode >= 0.42) & (mode < 0.68)
    rims = mode >= 0.68

    r_local[outer] = radius + thickness * 0.5
    y_local[outer] = u[outer] * band_width
    nx_l[outer] = 1.0
    ny_l[outer] = 0.0

    r_local[inner] = radius - thickness * 0.5
    y_local[inner] = u[inner] * band_width
    nx_l[inner] = -1.0
    ny_l[inner] = 0.0

    side = np.where(rng.uniform(0, 1, rims.sum()) > 0.5, 1.0, -1.0).astype(np.float32)
    r_local[rims] = radius + u[rims] * thickness
    y_local[rims] = side * band_width * 0.5
    nx_l[rims] = 0.0
    ny_l[rims] = side

    # Subtle machined degree-tick notches along outer rim
    tick = (np.abs(np.sin(theta * 36.0)) > 0.96) & outer
    r_local[tick] += 0.015

    x = r_local * np.cos(theta)
    z = r_local * np.sin(theta)
    y = y_local

    nx = nx_l * np.cos(theta)
    nz = nx_l * np.sin(theta)
    ny = ny_l

    pts = np.stack([x, y, z], axis=1)
    norms = np.stack([nx, ny, nz], axis=1)

    pts = rotate_pts(pts, rx, ry, rz)
    norms = rotate_pts(norms, rx, ry, rz)
    norms /= np.linalg.norm(norms, axis=1, keepdims=True) + 1e-6

    # Ember accent markers at 4 cardinal index quadrants
    is_marker = (np.abs(np.cos(theta * 2.0)) > 0.992) & (np.abs(y_local) < band_width * 0.35)
    return pts, norms, is_marker


def sample_chamfered_core(n: int, size: float, rng: np.random.Generator) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Sample a sharp, minimal 3D chamfered octahedron/monolith core at the center."""
    # 8 triangular faces of an octahedron + beveled edge density
    verts = np.array([
        [0, 1.15, 0],
        [0, -1.15, 0],
        [1, 0, 0],
        [-1, 0, 0],
        [0, 0, 1],
        [0, 0, -1],
    ], dtype=np.float32) * size

    faces = [
        (0, 4, 2), (0, 2, 5), (0, 5, 3), (0, 3, 4),
        (1, 2, 4), (1, 5, 2), (1, 3, 5), (1, 4, 3),
    ]

    pts = np.empty((n, 3), dtype=np.float32)
    norms = np.empty((n, 3), dtype=np.float32)
    is_edge = np.zeros(n, dtype=bool)

    per_face = n // len(faces)
    idx = 0
    for f_i, (i0, i1, i2) in enumerate(faces):
        cnt = per_face if f_i < len(faces) - 1 else (n - idx)
        v0, v1, v2 = verts[i0], verts[i1], verts[i2]
        fn = np.cross(v1 - v0, v2 - v0)
        fn /= np.linalg.norm(fn) + 1e-6

        # Bias 35% of dots tightly toward triangle edges so architectural facets read razor-sharp
        r1 = rng.uniform(0.0, 1.0, cnt).astype(np.float32)
        r2 = rng.uniform(0.0, 1.0, cnt).astype(np.float32)
        flip = (r1 + r2) > 1.0
        r1[flip] = 1.0 - r1[flip]
        r2[flip] = 1.0 - r2[flip]
        r0 = 1.0 - r1 - r2

        # Pull edge-biased points closer to edges
        edge_bias = rng.uniform(0, 1, cnt) < 0.35
        snap_edge = rng.integers(0, 3, cnt)
        for k in range(cnt):
            if edge_bias[k]:
                if snap_edge[k] == 0:
                    r0[k] *= 0.04
                elif snap_edge[k] == 1:
                    r1[k] *= 0.04
                else:
                    r2[k] *= 0.04
                s = r0[k] + r1[k] + r2[k]
                r0[k] /= s
                r1[k] /= s
                r2[k] /= s
                is_edge[idx + k] = True

        p = r0[:, None] * v0 + r1[:, None] * v1 + r2[:, None] * v2
        # Tiny architectural inner shell depth
        p += fn[None, :] * rng.uniform(-0.012, 0.008, (cnt, 1)).astype(np.float32)
        pts[idx:idx + cnt] = p
        norms[idx:idx + cnt] = fn
        idx += cnt

    pts = rotate_pts(pts, 0.28, 0.42, 0.14)
    norms = rotate_pts(norms, 0.28, 0.42, 0.14)
    norms /= np.linalg.norm(norms, axis=1, keepdims=True) + 1e-6
    return pts, norms, is_edge


def sample_orbit_nodes(n: int, rng: np.random.Generator) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Sample 4 precision orbital sphere nodes + slender equator ring."""
    pts = np.empty((n, 3), dtype=np.float32)
    norms = np.empty((n, 3), dtype=np.float32)
    is_ember = np.zeros(n, dtype=bool)

    n_ring = int(n * 0.55)
    theta = rng.uniform(0, 2 * np.pi, n_ring).astype(np.float32)
    rad = 1.56 + rng.normal(0, 0.006, n_ring).astype(np.float32)
    pts[:n_ring] = np.stack([rad * np.cos(theta), rng.normal(0, 0.005, n_ring).astype(np.float32), rad * np.sin(theta)], axis=1)
    norms[:n_ring] = np.stack([np.cos(theta), np.zeros(n_ring, dtype=np.float32), np.sin(theta)], axis=1)

    # 4 satellite nodes positioned at cardinal angles
    n_rem = n - n_ring
    per_node = n_rem // 4
    idx = n_ring
    for k in range(4):
        cnt = per_node if k < 3 else (n - idx)
        ang = k * (np.pi / 2.0) + 0.35
        center = np.array([1.56 * np.cos(ang), 0.0, 1.56 * np.sin(ang)], dtype=np.float32)
        u = rng.normal(0, 1, (cnt, 3)).astype(np.float32)
        u /= np.linalg.norm(u, axis=1, keepdims=True) + 1e-6
        pts[idx:idx + cnt] = center + u * 0.085
        norms[idx:idx + cnt] = u
        is_ember[idx:idx + cnt] = True
        idx += cnt

    pts = rotate_pts(pts, 0.52, -0.35, 0.25)
    norms = rotate_pts(norms, 0.52, -0.35, 0.25)
    norms /= np.linalg.norm(norms, axis=1, keepdims=True) + 1e-6
    return pts, norms, is_ember


def main() -> None:
    rng = np.random.default_rng(2026)

    # 5 interlocking architectural parts:
    # Part 0: Core Chamfered Monolith (14,000 dots)
    # Part 1..4: 4 Precision Gimbal Rings (Design, Build, Grow, Enable — 11,500 dots each = 46,000)
    # Part 5: Outer Equatorial Ring & 4 Ember Nodes (6,000 dots)
    n_core = 14000
    n_ring = 11500
    n_orbit = TOTAL_DOTS - n_core - 4 * n_ring  # 6000

    p0, n0, m0 = sample_chamfered_core(n_core, 0.52, rng)
    p1, n1, m1 = sample_beveled_ring(n_ring, 0.84, 0.14, 0.055, 0.42, 0.18, 0.12, rng)
    p2, n2, m2 = sample_beveled_ring(n_ring, 1.04, 0.11, 0.048, -0.58, 0.45, -0.25, rng)
    p3, n3, m3 = sample_beveled_ring(n_ring, 1.24, 0.13, 0.052, 0.24, -0.62, 0.48, rng)
    p4, n4, m4 = sample_beveled_ring(n_ring, 1.42, 0.09, 0.044, -0.28, -0.22, -0.55, rng)
    p5, n5, m5 = sample_orbit_nodes(n_orbit, rng)

    pos = np.concatenate([p0, p1, p2, p3, p4, p5], axis=0)
    norm = np.concatenate([n0, n1, n2, n3, n4, n5], axis=0)
    marker = np.concatenate([m0, m1, m2, m3, m4, m5], axis=0)

    part = np.empty(TOTAL_DOTS, dtype=np.float32)
    off = 0
    for pid, cnt in [(0.0, n_core), (1.0, n_ring), (2.0, n_ring), (3.0, n_ring), (4.0, n_ring), (5.0, n_orbit)]:
        part[off:off + cnt] = pid
        off += cnt

    # Compute 3D ridge & thin values via KDTree for crisp metallic bevel lighting
    tree = cKDTree(pos)
    R = 0.08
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

    # Use tone to mark ember highlights (marker = 1.0, core edges = 0.95, rings = 0.72)
    tone = np.where(marker, 1.0, np.where(part == 0.0, 0.88, 0.72)).astype(np.float32)
    # Encode marker flag neatly in part fractional? Better: store marker in part + 0.5 if ember node!
    part_encoded = np.where(marker, part + 0.5, part).astype(np.float32)
    a_rand = rng.uniform(0.0, 1.0, TOTAL_DOTS).astype(np.float32)

    os.makedirs(os.path.dirname(OUTPUT_BIN), exist_ok=True)
    glint_min_x = float(pos[:, 0].min())
    glint_max_x = float(pos[:, 0].max())

    packed = np.stack(
        [
            pos[:, 0], pos[:, 1], pos[:, 2],
            norm[:, 0], norm[:, 1], norm[:, 2],
            a_rand, ridge, thin, part_encoded, tone,
        ],
        axis=1,
    ).astype(np.float16)

    with open(OUTPUT_BIN, "wb") as f:
        f.write(struct.pack("<4sIff", b"DOT1", TOTAL_DOTS, glint_min_x, glint_max_x))
        f.write(packed.tobytes())

    bin_size = os.path.getsize(OUTPUT_BIN)
    print(f"Wrote {OUTPUT_BIN}: {bin_size:,} bytes ({TOTAL_DOTS} dots)")
    print(f"Bounds x=[{pos[:,0].min():.2f}, {pos[:,0].max():.2f}], y=[{pos[:,1].min():.2f}, {pos[:,1].max():.2f}], z=[{pos[:,2].min():.2f}, {pos[:,2].max():.2f}]")

    # Render quick preview
    pw, ph = 720, 720
    canvas = np.zeros((ph, pw, 3), dtype=np.float32)
    canvas[:, :] = np.array([14 / 255, 14 / 255, 12 / 255], dtype=np.float32)

    u = ((pos[:, 0] + 2.1) / 4.2 * (pw - 1)).astype(int)
    v = ((2.1 - pos[:, 1]) / 4.2 * (ph - 1)).astype(int)
    valid_uv = (u >= 0) & (u < pw) & (v >= 0) & (v < ph)
    key_dir = np.array([-0.5, 0.6, 0.7], dtype=np.float32)
    key_dir /= np.linalg.norm(key_dir)
    key_lit = np.maximum(0.0, (norm @ key_dir))
    bright = (0.35 + key_lit * 0.55 + np.maximum(0.0, ridge) * 0.35) * tone
    col = np.array([235 / 255, 229 / 255, 218 / 255], dtype=np.float32)
    ember = np.array([252 / 255, 77 / 255, 24 / 255], dtype=np.float32)
    for idx in np.flatnonzero(valid_uv):
        c = (ember if marker[idx] else col) * bright[idx] * 0.45
        canvas[v[idx], u[idx]] = np.clip(canvas[v[idx], u[idx]] + c, 0.0, 1.0)

    os.makedirs(os.path.dirname(PREVIEW_PNG), exist_ok=True)
    Image.fromarray((np.clip(canvas, 0, 1) * 255).astype(np.uint8)).save(PREVIEW_PNG)
    print(f"Saved preview: {PREVIEW_PNG}")


if __name__ == "__main__":
    main()
