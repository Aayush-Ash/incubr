/**
 * Generates a continuous 66,000-dot 3D Neuron Network (somas, branching dendrites,
 * long curved axons, and synaptic hubs) + connecting LineSegments filaments
 * spanning seamlessly from the Hero all the way down to the Footer.
 */

export interface NeuronNetworkResult {
  positions: Float32Array;
  meta: Float32Array; // vec3: [pulsePhase 0..1, isSoma 0..1, branchGroup 0..1]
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

function cubicBezier(
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  p3: [number, number, number],
  t: number
): [number, number, number] {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return [
    uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
    uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
    uuu * p0[2] + 3 * uu * t * p1[2] + 3 * u * tt * p2[2] + ttt * p3[2],
  ];
}

export function buildNeuronNetworkTarget(
  totalCount: number,
  aspect: number
): NeuronNetworkResult {
  const rand = seededRand(8088);
  const positions = new Float32Array(totalCount * 3);
  const meta = new Float32Array(totalCount * 3);

  const spreadX = aspect < 1 ? 2.3 : 4.35;
  const somaCount = 34;
  const somas: Array<[number, number, number]> = [];

  // Distribute 34 neuron cell bodies smoothly from y=+2.6 down to y=-11.2
  // so panning downward from Hero -> Footer never needs harsh modulo wrapping
  for (let s = 0; s < somaCount; s++) {
    const rowT = s / (somaCount - 1);
    const side = s % 2 === 0 ? -1 : 1;
    const x =
      (side * (0.22 + rand() * 0.72) + (rand() - 0.5) * 0.35) * spreadX * 0.88;
    const y = 2.6 - rowT * 13.8 + (rand() - 0.5) * 0.65;
    const z = -1.7 + rand() * 2.4;
    somas.push([x, y, z]);
  }

  let cursor = 0;
  const linePts: number[] = [];
  const linePhases: number[] = [];

  const pushDot = (
    x: number,
    y: number,
    z: number,
    pulsePhase: number,
    isSoma: number,
    group: number
  ) => {
    if (cursor >= totalCount) return;
    const i3 = cursor * 3;
    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;
    meta[i3] = pulsePhase;
    meta[i3 + 1] = isSoma;
    meta[i3 + 2] = group;
    cursor++;
  };

  // 1) Soma cell bodies (~340 dots each = 11,560 dots)
  const somaDots = 340;
  for (let s = 0; s < somaCount; s++) {
    const [sx, sy, sz] = somas[s];
    const grp = s / somaCount;
    for (let k = 0; k < somaDots; k++) {
      const u = rand() * 2 - 1;
      const theta = rand() * Math.PI * 2;
      const root = Math.sqrt(Math.max(0, 1 - u * u));
      const r = Math.pow(rand(), 1.55) * 0.22;
      const dx = root * Math.cos(theta) * r;
      const dy = u * r;
      const dz = root * Math.sin(theta) * r;
      pushDot(sx + dx, sy + dy, sz + dz, 0.0, 1.0 - r / 0.24, grp);
    }
  }

  // 2) Inter-soma curved Axons (connect each soma to its 3 nearest neighbors)
  interface Edge {
    a: number;
    b: number;
  }
  const edges: Edge[] = [];
  for (let i = 0; i < somaCount; i++) {
    const dists: Array<{ j: number; d: number }> = [];
    for (let j = 0; j < somaCount; j++) {
      if (i === j) continue;
      const d = Math.hypot(
        somas[i][0] - somas[j][0],
        somas[i][1] - somas[j][1],
        somas[i][2] - somas[j][2]
      );
      dists.push({ j, d });
    }
    dists.sort((a, b) => a.d - b.d);
    for (let k = 0; k < 3; k++) {
      const target = dists[k].j;
      if (i < target) {
        edges.push({ a: i, b: target });
      }
    }
  }

  const dotsPerAxon = Math.floor((totalCount * 0.42) / Math.max(1, edges.length));
  for (let eIdx = 0; eIdx < edges.length; eIdx++) {
    const { a, b } = edges[eIdx];
    const p0 = somas[a];
    const p3 = somas[b];
    const midX = (p0[0] + p3[0]) * 0.5;
    const midY = (p0[1] + p3[1]) * 0.5;
    const midZ = (p0[2] + p3[2]) * 0.5;

    const p1: [number, number, number] = [
      midX + (rand() - 0.5) * 1.15,
      midY + (rand() - 0.5) * 0.85,
      midZ + (rand() - 0.5) * 0.8,
    ];
    const p2: [number, number, number] = [
      midX + (rand() - 0.5) * 1.15,
      midY + (rand() - 0.5) * 0.85,
      midZ + (rand() - 0.5) * 0.8,
    ];
    const grp = (eIdx % 17) / 17;

    const segs = 18;
    let prevPt = p0;
    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      const curPt = cubicBezier(p0, p1, p2, p3, t);
      linePts.push(prevPt[0], prevPt[1], prevPt[2], curPt[0], curPt[1], curPt[2]);
      linePhases.push((s - 1) / segs, t);
      prevPt = curPt;
    }

    for (let k = 0; k < dotsPerAxon; k++) {
      const t = rand();
      const [bx, by, bz] = cubicBezier(p0, p1, p2, p3, t);
      const spread = 0.017 + Math.sin(t * Math.PI) * 0.012;
      pushDot(
        bx + (rand() - 0.5) * spread,
        by + (rand() - 0.5) * spread,
        bz + (rand() - 0.5) * spread,
        t,
        0.15,
        grp
      );
    }
  }

  // 3) Branching Dendrite Trees radiating out from every soma
  const remaining = totalCount - cursor;
  const branchesPerSoma = 6;
  const totalBranches = somaCount * branchesPerSoma;
  const dotsPerBranch = Math.ceil(remaining / totalBranches);

  for (let s = 0; s < somaCount; s++) {
    const p0 = somas[s];
    const grp = s / somaCount;

    for (let br = 0; br < branchesPerSoma; br++) {
      const az = (br / branchesPerSoma) * Math.PI * 2 + (rand() - 0.5) * 0.6;
      const el = (rand() - 0.5) * 1.4;
      const len = 0.7 + rand() * 1.15;

      const dirX = Math.cos(az) * Math.cos(el);
      const dirY = Math.sin(el) + (rand() - 0.5) * 0.4;
      const dirZ = Math.sin(az) * Math.cos(el);

      const p1: [number, number, number] = [
        p0[0] + dirX * len * 0.35 + (rand() - 0.5) * 0.25,
        p0[1] + dirY * len * 0.35 + (rand() - 0.5) * 0.25,
        p0[2] + dirZ * len * 0.35,
      ];
      const p2: [number, number, number] = [
        p0[0] + dirX * len * 0.7 + (rand() - 0.5) * 0.35,
        p0[1] + dirY * len * 0.7 + (rand() - 0.5) * 0.35,
        p0[2] + dirZ * len * 0.7 + (rand() - 0.5) * 0.2,
      ];
      const p3: [number, number, number] = [
        p0[0] + dirX * len,
        p0[1] + dirY * len,
        p0[2] + dirZ * len,
      ];

      const dSegs = 8;
      let prev = p0;
      for (let d = 1; d <= dSegs; d++) {
        const dt = d / dSegs;
        const cur = cubicBezier(p0, p1, p2, p3, dt);
        linePts.push(prev[0], prev[1], prev[2], cur[0], cur[1], cur[2]);
        linePhases.push((d - 1) / dSegs, dt);
        prev = cur;
      }

      for (let k = 0; k < dotsPerBranch && cursor < totalCount; k++) {
        const t = Math.pow(rand(), 0.85);
        const [bx, by, bz] = cubicBezier(p0, p1, p2, p3, t);
        const twig = t > 0.45 && k % 3 === 0 ? (t - 0.45) * 0.5 : 0.0;
        const spread = (1 - t * 0.65) * 0.022;
        pushDot(
          bx + (rand() - 0.5) * spread + twig * Math.sin(br * 3.1),
          by + (rand() - 0.5) * spread + twig * Math.cos(br * 2.7),
          bz + (rand() - 0.5) * spread,
          t,
          (1 - t) * 0.35,
          grp
        );
      }
    }
  }

  return {
    positions,
    meta,
    linePositions: new Float32Array(linePts),
    linePhase: new Float32Array(linePhases),
  };
}
