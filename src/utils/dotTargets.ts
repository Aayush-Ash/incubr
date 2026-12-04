/**
 * Generates 100% solid, gap-free 66,000-dot target buffers for:
 * 1) Middle Act: "ONE STUDIO." solid dot-typography + 3 dense 3D gyroscope rings
 * 2) WhatWeDo Act: Solid unbroken rounded boxes, dividers, and razor-sharp texts
 *    ("One studio. The whole journey.", "Design", "Build", "Grow", "Enable")
 *
 * Uses deterministic 1-to-1 pixel/perimeter packing + Fisher-Yates index shuffle
 * so flight looks organic while every resting box edge and letter has ZERO gaps.
 */

export interface DotTargetResult {
  positions: Float32Array;
  accent: Float32Array; // 0 = ivory/stone, 1 = ember #fc4d18
}

interface Point2D {
  x: number;
  y: number;
  z: number;
  accent: number;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shufflePoints(pts: Point2D[], rand: () => number): void {
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = pts[i];
    pts[i] = pts[j];
    pts[j] = tmp;
  }
}

function pushLine(
  pts: Point2D[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  step: number,
  accent: number,
  doubleRow = false
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const steps = Math.max(2, Math.ceil(len / step));
  const nx = len > 0 ? -dy / len : 0;
  const ny = len > 0 ? dx / len : 0;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x1 + dx * t;
    const y = y1 + dy * t;
    pts.push({ x, y, z: 0, accent });
    if (doubleRow) {
      pts.push({ x: x + nx * 1.1, y: y + ny * 1.1, z: 0, accent });
    }
  }
}

function pushRoundedRect(
  pts: Point2D[],
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  step: number,
  accent: number,
  doubleRow = true
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  // Top, Right, Bottom, Left straight segments
  pushLine(pts, x + rad, y, x + w - rad, y, step, accent, doubleRow);
  pushLine(pts, x + w, y + rad, x + w, y + h - rad, step, accent, doubleRow);
  pushLine(pts, x + w - rad, y + h, x + rad, y + h, step, accent, doubleRow);
  pushLine(pts, x, y + h - rad, x, y + rad, step, accent, doubleRow);

  // 4 Quarter-circle corners
  const corners = [
    { cx: x + w - rad, cy: y + rad, start: -Math.PI / 2, end: 0 },
    { cx: x + w - rad, cy: y + h - rad, start: 0, end: Math.PI / 2 },
    { cx: x + rad, cy: y + h - rad, start: Math.PI / 2, end: Math.PI },
    { cx: x + rad, cy: y + rad, start: Math.PI, end: Math.PI * 1.5 },
  ];

  const arcLen = (Math.PI / 2) * rad;
  const arcSteps = Math.max(4, Math.ceil(arcLen / step));
  for (const c of corners) {
    for (let i = 1; i < arcSteps; i++) {
      const a = c.start + (c.end - c.start) * (i / arcSteps);
      const px = c.cx + Math.cos(a) * rad;
      const py = c.cy + Math.sin(a) * rad;
      pts.push({ x: px, y: py, z: 0, accent });
      if (doubleRow) {
        pts.push({
          x: c.cx + Math.cos(a) * (rad + 1.1),
          y: c.cy + Math.sin(a) * (rad + 1.1),
          z: 0,
          accent,
        });
      }
    }
  }
}

function collectCanvasPixels(
  canvas: HTMLCanvasElement,
  alphaThreshold = 70
): Point2D[] {
  const ctx = canvas.getContext('2d');
  const pts: Point2D[] = [];
  if (!ctx) return pts;

  const { width, height } = canvas;
  const img = ctx.getImageData(0, 0, width, height).data;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = img[idx];
      const g = img[idx + 1];
      const b = img[idx + 2];
      const a = img[idx + 3];
      if (a >= alphaThreshold && (r > 35 || g > 35 || b > 35)) {
        const isEmber = r > 180 && r - b > 110 ? 1 : 0;
        pts.push({ x, y, z: 0, accent: isEmber });
      }
    }
  }
  return pts;
}

function packPointsToBuffer(
  pts: Point2D[],
  canvasW: number,
  canvasH: number,
  worldW: number,
  worldH: number,
  totalCount: number,
  rand: () => number
): DotTargetResult {
  const positions = new Float32Array(totalCount * 3);
  const accent = new Float32Array(totalCount);
  if (pts.length === 0) return { positions, accent };

  // Shuffle so swarm flight is organic, while 1-to-1 modulo covers 100% of pixels
  shufflePoints(pts, rand);

  for (let i = 0; i < totalCount; i++) {
    const p = pts[i % pts.length];
    const wx = (p.x / canvasW - 0.5) * worldW;
    const wy = (0.5 - p.y / canvasH) * worldH - 0.15;
    positions[i * 3] = wx;
    positions[i * 3 + 1] = wy;
    positions[i * 3 + 2] = p.z;
    accent[i] = p.accent;
  }

  return { positions, accent };
}

export function buildMiddleTarget(
  totalCount: number,
  aspect: number
): DotTargetResult {
  const rand = seededRand(1337);
  const positions = new Float32Array(totalCount * 3);
  const accent = new Float32Array(totalCount);

  // Dense crisp Canvas2D typography ("ONE STUDIO." + subtitle)
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#fc4d18';
    ctx.font = '600 17px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('•  66,000 POINTS IN MOTION  •', canvas.width / 2, 76);

    ctx.fillStyle = '#f6f5f0';
    ctx.font = '800 94px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText('ONE STUDIO.', canvas.width / 2, 154);

    ctx.fillStyle = '#d6cfc2';
    ctx.font = '600 22px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText('DESIGN   •   BUILD   •   GROW   •   ENABLE', canvas.width / 2, 224);
  }

  const textPts = collectCanvasPixels(canvas, 65);
  const textDots = Math.min(Math.floor(totalCount * 0.58), Math.max(textPts.length, 32000));
  const spanW = aspect < 1 ? 3.2 : 4.7;
  const spanH = spanW * (canvas.height / canvas.width);

  const packedText = packPointsToBuffer(
    textPts,
    canvas.width,
    canvas.height,
    spanW,
    spanH,
    textDots,
    rand
  );
  positions.set(packedText.positions, 0);
  accent.set(packedText.accent, 0);

  // Remaining dots form 3 crisp, tightly packed 3D orbital gyroscope rings
  const ringConfigs = [
    { r: aspect < 1 ? 1.55 : 2.15, tiltX: 0.42, tiltZ: 0.28, ember: 0.28 },
    { r: aspect < 1 ? 1.85 : 2.55, tiltX: -0.58, tiltZ: -0.35, ember: 0.62 },
    { r: aspect < 1 ? 2.15 : 2.95, tiltX: 0.18, tiltZ: -0.62, ember: 0.18 },
  ];

  const ringCount = totalCount - textDots;
  for (let j = 0; j < ringCount; j++) {
    const i = textDots + j;
    const i3 = i * 3;
    const cfgIdx = j % ringConfigs.length;
    const cfg = ringConfigs[cfgIdx];
    const perRing = Math.ceil(ringCount / ringConfigs.length);
    const localIdx = Math.floor(j / ringConfigs.length);
    // Even angular spacing around each ring for unbroken orbital lines
    const theta = (localIdx / perRing) * Math.PI * 2;
    const radialBand = ((j % 3) - 1) * 0.014;

    const x = (cfg.r + radialBand) * Math.cos(theta);
    const y = 0;
    const z = (cfg.r + radialBand) * Math.sin(theta);

    const cy = Math.cos(cfg.tiltX);
    const sy = Math.sin(cfg.tiltX);
    const y1 = y * cy - z * sy;
    const z1 = y * sy + z * cy;

    const cz = Math.cos(cfg.tiltZ);
    const sz = Math.sin(cfg.tiltZ);
    const x2 = x * cz - y1 * sz;
    const y2 = x * sz + y1 * cz;

    positions[i3] = x2;
    positions[i3 + 1] = y2 - 0.15;
    positions[i3 + 2] = z1;
    accent[i] = rand() < cfg.ember ? 1 : 0;
  }

  return { positions, accent };
}

export function buildWhatWeDoTarget(
  totalCount: number,
  aspect: number,
  viewHeightWorld: number
): DotTargetResult {
  const rand = seededRand(9001);
  const viewWidthWorld = viewHeightWorld * aspect;
  const isMobile = aspect < 0.85;
  const isTablet = aspect >= 0.85 && aspect < 1.25;

  // Compact high-contrast pixel grid (~960x570 desktop) so EVERY text pixel & box edge
  // fits 1-to-1 inside 66,000 dots with zero skipped pixels and zero gaps!
  const W = isMobile ? 540 : 960;
  const H = isMobile ? 780 : 570;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const padX = isMobile ? 32 : 52;
  const cols = isMobile ? 1 : isTablet ? 2 : 4;
  const rows = isMobile ? 4 : isTablet ? 2 : 1;
  const gridTop = isMobile ? 175 : 206;
  const gap = isMobile ? 14 : 16;
  const availW = W - padX * 2;
  const cardW = (availW - gap * (cols - 1)) / cols;
  const cardH = isMobile ? 132 : isTablet ? 164 : 310;

  // 1) Rasterize ONLY crisp typography onto Canvas2D
  if (ctx) {
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Eyebrow dot + label
    ctx.fillStyle = '#fc4d18';
    ctx.beginPath();
    ctx.arc(padX + 4, 44, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d6cfc2';
    ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('WHAT WE DO', padX + 15, 44);

    // Headline
    ctx.fillStyle = '#f6f5f0';
    ctx.font = isMobile
      ? '700 36px "Plus Jakarta Sans", "Inter", system-ui, sans-serif'
      : '700 44px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText('One studio. The', padX, 94);
    ctx.fillText('whole journey.', padX, isMobile ? 134 : 142);

    // Right paragraph summary (desktop)
    if (!isMobile) {
      ctx.fillStyle = '#d6cfc2';
      ctx.font = '500 13.5px "Inter", system-ui, sans-serif';
      const rx = W * 0.56;
      ctx.fillText('Most companies stitch together a designer, a', rx, 98);
      ctx.fillText('developer, an agency and a freelancer. We run', rx, 118);
      ctx.fillText('it end to end, in four connected stages.', rx, 138);
    }

    const stages = [
      {
        step: 'STEP 01',
        title: 'Design',
        sub: 'Make it clear. Make it yours.',
        items: ['UX/UI Design', 'Visual ID & Branding'],
      },
      {
        step: 'STEP 02',
        title: 'Build',
        sub: 'Ship fast. Ship solid.',
        items: ['Custom Websites', 'Shopify', 'WordPress'],
      },
      {
        step: 'STEP 03',
        title: 'Grow',
        sub: 'Put it in front of people.',
        items: ['Performance Marketing', 'PR & Media'],
      },
      {
        step: 'STEP 04',
        title: 'Enable',
        sub: 'Make it run without us.',
        items: ['Analytics & Tracking', 'CRM & Automation', 'Team Handover'],
      },
    ];

    for (let i = 0; i < stages.length; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = padX + col * (cardW + gap);
      const y = gridTop + row * (cardH + gap);
      const s = stages[i];
      const innerX = x + (isMobile ? 18 : 20);

      // Step badge
      ctx.fillStyle = i === 0 ? '#fc4d18' : '#d6cfc2';
      ctx.font = '600 10.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(s.step, innerX, y + 24);
      ctx.fillText('↗', x + cardW - 26, y + 24);

      // Card Title ("Design", "Build", "Grow", "Enable")
      ctx.fillStyle = '#f6f5f0';
      ctx.font = isMobile
        ? '700 24px "Plus Jakarta Sans", "Inter", system-ui, sans-serif'
        : '700 30px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
      ctx.fillText(s.title, innerX, y + (isMobile ? 58 : 66));

      // Ember tagline
      ctx.fillStyle = '#fc4d18';
      ctx.font = '600 12px "Inter", system-ui, sans-serif';
      ctx.fillText(s.sub, innerX, y + (isMobile ? 86 : 96));

      // Capability titles (desktop 4-col)
      if (rows === 1) {
        ctx.fillStyle = '#f6f5f0';
        ctx.font = '600 12.5px "Inter", system-ui, sans-serif';
        s.items.forEach((item, idx) => {
          ctx.fillText(item, innerX, y + 158 + idx * 42);
        });
      }
    }
  }

  const pts = collectCanvasPixels(canvas, 55);

  // 2) Add EXACT mathematically-spaced rounded box perimeters, dividers, and track lines
  //    at 1.05px spacing so every single box line is 100% solid and gap-free!
  const lineStep = 1.05;

  if (cols === 4) {
    for (let i = 0; i < 4; i++) {
      const cx = padX + i * (cardW + gap);
      pushLine(pts, cx, gridTop - 20, cx + (i === 0 ? 22 : 10), gridTop - 20, lineStep, i === 0 ? 1 : 0, true);
      pushLine(pts, cx + 26, gridTop - 20, cx + cardW - 4, gridTop - 20, 1.4, 0, false);
    }
  }

  for (let i = 0; i < 4; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = padX + col * (cardW + gap);
    const y = gridTop + row * (cardH + gap);
    const isFirst = i === 0;

    // Double-beaded unbroken rounded rectangle
    pushRoundedRect(pts, x, y, cardW, cardH, 12, lineStep, isFirst ? 1 : 0, true);

    // Internal horizontal divider line inside each box
    const divY = y + (isMobile ? 104 : 120);
    const padIn = isMobile ? 18 : 20;
    pushLine(pts, x + padIn, divY, x + cardW - padIn, divY, lineStep, isFirst ? 1 : 0, true);
  }

  // Fit blueprint comfortably inside the visible world frame
  const fitW = viewWidthWorld * 0.96;
  const fitH = fitW * (H / W);
  const finalH = Math.min(fitH, viewHeightWorld * 0.92);
  const finalW = finalH * (W / H);

  return packPointsToBuffer(pts, W, H, finalW, finalH, totalCount, rand);
}
