/**
 * Generates a 66,000-dot Architectural Flow Field & 4-Pillar Parametric Ribbon system
 * (Design • Build • Grow • Enable) + sleek LineSegments meridian spines running behind
 * every transparent section down to the footer.
 */

export interface StudioFlowResult {
  positions: Float32Array;
  meta: Float32Array; // vec3: [flowPhase 0..1, laneFocus 0..1, laneId 0..1]
  linePositions: Float32Array;
  linePhase: Float32Array;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildStudioFlowTarget(
  totalCount: number,
  aspect: number
): StudioFlowResult {
  const rand = seededRand(4040);
  const positions = new Float32Array(totalCount * 3);
  const meta = new Float32Array(totalCount * 3);

  const spreadX = aspect < 1 ? 2.2 : 4.2;
  const linePts: number[] = [];
  const linePhases: number[] = [];

  // 1) 4 Parametric Architectural Ribbon Lanes (48,000 dots total = 12,000 per lane)
  const laneDots = Math.floor(totalCount * 0.72);
  const perLane = Math.floor(laneDots / 4);
  const yStart = 2.8;
  const ySpan = 14.8; // +2.8 down to -12.0

  let cursor = 0;
  const pushDot = (
    x: number,
    y: number,
    z: number,
    phase: number,
    focus: number,
    laneNorm: number
  ) => {
    if (cursor >= totalCount) return;
    const i3 = cursor * 3;
    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;
    meta[i3] = phase;
    meta[i3 + 1] = focus;
    meta[i3 + 2] = laneNorm;
    cursor++;
  };

  const laneCoord = (lane: number, t: number): [number, number, number] => {
    const baseX = ((lane - 1.5) / 1.5) * (spreadX * 0.62);
    const y = yStart - t * ySpan;
    const wave = Math.sin(t * Math.PI * 3.0 + lane * 1.15);
    const x = baseX + wave * (aspect < 1 ? 0.35 : 0.65);
    const z = Math.cos(t * Math.PI * 2.6 + lane * 1.45) * 0.95 - 0.6;
    return [x, y, z];
  };

  for (let lane = 0; lane < 4; lane++) {
    const laneNorm = lane / 3;

    // 3 sleek parallel spline threads per lane for wireframe elegance
    for (let strand = -1; strand <= 1; strand++) {
      const segs = 90;
      const offsetW = strand * 0.14;
      let prev = laneCoord(lane, 0);
      prev = [prev[0] + offsetW, prev[1], prev[2]];

      for (let s = 1; s <= segs; s++) {
        const t = s / segs;
        const cur = laneCoord(lane, t);
        const curPt: [number, number, number] = [cur[0] + offsetW, cur[1], cur[2]];
        linePts.push(prev[0], prev[1], prev[2], curPt[0], curPt[1], curPt[2]);
        linePhases.push((s - 1) / segs, t);
        prev = curPt;
      }
    }

    for (let k = 0; k < perLane; k++) {
      const t = rand();
      const [cx, cy, cz] = laneCoord(lane, t);
      // Cross-sectional ribbon width + crisp architectural edge concentration
      const edgeBias = rand() < 0.4 ? (rand() < 0.5 ? -1 : 1) * (0.20 + rand() * 0.04) : (rand() - 0.5) * 0.36;
      const thickness = (rand() - 0.5) * 0.04;
      const isEdge = Math.abs(edgeBias) > 0.16 ? 0.85 : 0.25;
      pushDot(cx + edgeBias, cy, cz + thickness, t, isEdge, laneNorm);
    }
  }

  // 2) Architectural Horizon Rings & Precision Coordinate Markers (remaining ~18,000 dots)
  const ringCount = 9;
  const remaining = totalCount - cursor;
  const perRing = Math.floor((remaining * 0.68) / ringCount);

  for (let rIdx = 0; rIdx < ringCount; rIdx++) {
    const t = (rIdx + 0.5) / ringCount;
    const cy = yStart - t * ySpan;
    const radius = (aspect < 1 ? 1.45 : 2.35) + (rIdx % 2) * 0.35;
    const tilt = (rIdx % 2 === 0 ? 1 : -1) * 0.22;

    // Subtle horizontal ring line segments
    const rSegs = 48;
    for (let s = 0; s < rSegs; s++) {
      const a0 = (s / rSegs) * Math.PI * 2;
      const a1 = ((s + 1) / rSegs) * Math.PI * 2;
      const p0: [number, number, number] = [
        radius * Math.cos(a0),
        cy + Math.sin(a0) * tilt * 0.45,
        radius * Math.sin(a0) - 0.8,
      ];
      const p1: [number, number, number] = [
        radius * Math.cos(a1),
        cy + Math.sin(a1) * tilt * 0.45,
        radius * Math.sin(a1) - 0.8,
      ];
      linePts.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
      linePhases.push(s / rSegs, (s + 1) / rSegs);
    }

    for (let k = 0; k < perRing; k++) {
      const theta = (k / perRing) * Math.PI * 2 + rand() * 0.01;
      const rJit = radius + (rand() - 0.5) * 0.025;
      const x = rJit * Math.cos(theta);
      const z = rJit * Math.sin(theta) - 0.8;
      const y = cy + Math.sin(theta) * tilt * 0.45 + (rand() - 0.5) * 0.015;
      const isCardinal = Math.abs(Math.cos(theta * 2)) > 0.985 ? 1.0 : 0.3;
      pushDot(x, y, z, theta / (Math.PI * 2), isCardinal, (rIdx % 4) / 3);
    }
  }

  // 3) Subtle Precision Grid Coordinate Ticks filling the remaining count
  while (cursor < totalCount) {
    const gx = (Math.floor(rand() * 14) - 6.5) * (spreadX * 0.16);
    const gy = yStart - rand() * ySpan;
    const gz = -2.2 + rand() * 2.2;
    pushDot(gx, gy, gz, rand(), 0.2, rand());
  }

  return {
    positions,
    meta,
    linePositions: new Float32Array(linePts),
    linePhase: new Float32Array(linePhases),
  };
}
