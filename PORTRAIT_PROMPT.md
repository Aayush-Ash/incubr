# Kashy: a builder made of 66,000 dots

Build a single-page, full-screen portfolio hero: a dark obsidian room (`#0e0e0c`) where the head-and-shoulders bust of **Kashy** (replace with your preferred name, logo mark, and tagline) is drawn entirely from about 66,000 soft glowing dots in WebGL (`three.js`). Reconstructed from the attached studio portrait cutout, he faces three-quarters to the left with voluminous swept wavy hair, a tailored blazer with crisp lapels, and an open-collar dress shirt. Unlike a flat cutout, the silhouette curves smoothly in 3D depth with sculpted facial relief, hair wave normals, raised blazer lapels, and collar points so the likeness emerges naturally from light, shadow, and point density.

The page opens on a ring-shaped loader whose number is the real streamed download of the 3D point cloud data. At `100`, every dot leaves the ring and arcs forward into place, so you watch the portrait assemble itself. As the last dots land, one diagonal band of warm ivory light sweeps down the bust once. From then on, the visitor's cursor is a small warm light: it illuminates whatever part of the bust it is near, and the head turns gently to look toward it. Every few seconds, an ember-orange glint (`#fc4d18`) runs across the wavy hair crown and the crisp shirt collar and lapels. Faint dust drifts upward through the whole room and a fine film grain sits over everything. The mood is calm, quiet, and editorial; nothing is busy, nothing reacts loudly.

---

## 1. Assets and external URLs

| What | Source / URL | How it is used |
|---|---|---|
| 3D sculpted portrait data (`kashy-bust.bin`, ~1.45 MB, 66,000 points) | Generated from the attached RGBA cutout PNG via depth reconstruction (`scripts/generate_portrait_dots.py`) and served as `./kashy-bust.bin` | Streamed with `fetch` (`Content-Length` byte progress), unpacked from `float16` attributes (`position`, `normal`, `aRand`, `aShade`, `aPart`, `aTone`) in the browser. Spans roughly `x ∈ [-2.61, 2.16]`, `y ∈ [-2.52, 1.98]`, `z ∈ [-0.27, 0.80]`. |
| `three.js` 0.170.0 core | `https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js` | ES module, mapped as `"three"` in an import map. |
| `three.js` addons 0.170.0 | `https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/` | Mapped as `"three/addons/"`. |
| Geist (variable, weights 100–900, latin) | `https://fonts.gstatic.com/s/geist/v5/gyByhwUxId8gMEwcGFU.woff2` | Sans for the name and tagline. |
| Geist Mono (variable, weights 100–900, latin) | `https://fonts.gstatic.com/s/geistmono/v6/or3nQ6H-1_WfwkMZI_qYFrcdmg.woff2` | Mono for the loader counter, loader label, hint, and pill. |
| Instrument Serif (400, latin) | `https://fonts.gstatic.com/s/instrumentserif/v5/jizBRFtNs2ka5fXjeivQ4LroWlx-6zUTjg.woff2` | Serif for the `"Kashy."` logo mark. |
| Film grain | Inline SVG data URI | `240 × 240` SVG with `feTurbulence` (`type="fractalNoise"`, `baseFrequency="0.85"`, `numOctaves="3"`, `stitchTiles="stitch"`) followed by `feColorMatrix` (`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.7 0 0 0 -0.6`), applied as a repeating overlay. |

Declare the three fonts with `@font-face` (`font-display: swap`; Geist and Geist Mono `font-weight: 100 900`; Instrument Serif `font-weight: 400`).

---

## 2. Head and colour tokens (Obsidian & Ember Orange)

Title: `"Kashy"` (or your name). Meta description: `"A point cloud portrait built from 66,000 dots. Move the light."` Viewport meta: `width=device-width, initial-scale=1`. Preconnect to `https://cdn.jsdelivr.net`.

| Token | Value | Used for |
|---|---|---|
| `--color-night` | `#0e0e0c` | Deep obsidian background and WebGL clear colour |
| `--color-paper` | `#f6f5f0` | Warm ivory: logo, name, loader text and ring dots, and the colour the shine pulls dots toward |
| `--color-dots` | `#d6cfc2` | Warm stone-ivory ink of every bust dot and ambient dust |
| `--color-tech` | `#fc4d18` | Ember orange: the periodic glint colour across hair crown, collar & lapels |
| `--color-muted` | `#7c776e` | Warm muted stone for the tagline |
| `--color-surface` | `#fff` | Pill background |
| `--color-ink` | `#111` | Pill text |
| `--color-line` | `#1111111a` | Pill hairline ring |
| `--font-sans` | `"Geist", ui-sans-serif, system-ui, sans-serif` | Name and tagline |
| `--font-mono` | `"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace` | Loader, hint, pill |
| `--font-serif` | `"Instrument Serif", Georgia, "Times New Roman", serif` | Logo mark |

---

## 3. DOM, in order

A single `<main class="page" data-phase="loading">` element containing:
1. `<div class="stage" aria-hidden="true"></div>` receiving the WebGL canvas.
2. `<div class="loader" role="progressbar" aria-label="Loading the dots" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">` with the 96-dot `<svg class="loader-ring" viewBox="-110 -110 220 220">`, `<span class="loader-counter">000</span>`, and `<span class="loader-label">66,000 dots</span>`.
3. `<a class="logo" href="./">Kashy.</a>`
4. `<h1 class="name">Kashy</h1>`
5. `<p class="tagline">Building quiet systems with AI</p>`
6. `<p class="hint">Move the light</p>`
7. `<a class="pill" href="#how-this-was-made">How this page was made →</a>`

---

## 4. Layout, Portrait Reconstruction & Shaders

- **Desktop & Mobile layout**: Identical proportions and breakpoints to the reference (`max-width: 700px` drops name/tagline to `16px` at `top: 72px` and moves hint to `bottom: 60px`; `max-width: 600px` shrinks pill to `6px 9px` at `bottom: 12px; right: 12px`).
- **3D Reconstruction from Portrait PNG**:
  - Segment the RGBA cutout into four parts: blazer & shirt (`aPart = 0`), face & neck (`aPart = 1`), voluminous wavy hair (`aPart = 2`), and open shirt collar points & inner blazer lapels (`aPart = 3`).
  - Reconstruct 3D depth `z(x, y)` using Euclidean silhouette curvature (`edt`), a 3D cranium/face ellipsoid tilted for the 3/4 pose, a neck cylinder, rounded shoulders, raised lapels/collar ridges, and multi-scale luminance wave relief for the swept hair curls.
  - Sample `60,500` surface dots weighted toward facial contours, hair waves, and collar/lapel edges plus `5,500` rim-shell dots pushed slightly backward in `-Z` so head turns preserve 3D volume (`66,000` dots total).
  - Compute 3D neighborhood `ridge` and `thin` values (`aShade`) across radius `R`, plus `aTone` for subtle tonal likeness and `aRand` for staggered assembly.
- **Vertex & Fragment Shaders**:
  - Head turns around pivot `(0, -1, 0)` with `smoothstep(-1.3, -0.6, y)`.
  - Ring unwinds clockwise from 12 o'clock (`PI * 0.5 - aRand * TWO_PI`) over `2.6s` with cubic ease-in-out and forward Z-arc.
  - Lighting combines directional key `(-0.5, 0.6, 0.7)`, cursor point light (`uLight`), view-space rim, `aShade` ridge/thin emphasis, `aTone`, diagonal shine sweep (`uShine`), and periodic `#fc4d18` ember glint (`uGlint`) across `aPart >= 2` (hair crown, collar, and lapels).
  - Gaussian soft circular dot falloff (`exp(-16.0 * r^2)`), `240 * dpr` cursor glow sprite, and `900` upward-drifting ambient dust motes.

---

## 5. Timeline & Reduced Motion

- `0 → 100%` streamed load updates the 96-dot ring clockwise; holds `380ms` at `100`.
- `t = 0 → 2.6s`: dots arc from the ring into the bust; at `uAssemble > 0.55` (`~1.43s`), `data-phase` becomes `"ready"`.
- `t = 2.34s → 4.54s`: single diagonal ivory shine sweeps top-to-bottom.
- `t = 4.0s`: `"How this page was made →"` pill rises into place.
- `t = 4.6s`, then every `4.2s`: `0.9s` ember-orange glint crosses the hair crown and collar/lapels.
- `prefers-reduced-motion: reduce`: skips hold, assembly arc, breathing, dust drift, shine, glint, and transitions; snaps directly to the finished portrait.
