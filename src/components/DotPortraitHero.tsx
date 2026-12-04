import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { HERO_METRICS } from '../data/studioData';
import { buildMiddleTarget, buildWhatWeDoTarget } from '../utils/dotTargets';

interface DotPortraitHeroProps {
  onApply: () => void;
}

interface ParsedPortrait {
  count: number;
  glintMinX: number;
  glintMaxX: number;
  positions: Float32Array;
  normals: Float32Array;
  aRand: Float32Array;
  aShade: Float32Array;
  aPart: Float32Array;
  aTone: Float32Array;
}

const RING_DOTS = 96;
const RING_RADIUS_PX = 92;
const DUST_COUNT = 900;
const FALLBACK_BYTES = 1452016;

function float16ToFloat32(h: number): number {
  const s = (h & 0x8000) >> 15;
  const e = (h & 0x7c00) >> 10;
  const f = h & 0x03ff;
  if (e === 0) {
    return (s ? -1 : 1) * Math.pow(2, -14) * (f / 1024);
  }
  if (e === 0x1f) {
    return f ? NaN : (s ? -1 : 1) * Infinity;
  }
  return (s ? -1 : 1) * Math.pow(2, e - 15) * (1 + f / 1024);
}

function parsePortraitBuffer(buffer: ArrayBuffer): ParsedPortrait {
  const view = new DataView(buffer);
  const magic = String.fromCharCode(
    view.getUint8(0),
    view.getUint8(1),
    view.getUint8(2),
    view.getUint8(3)
  );
  if (magic !== 'DOT1') {
    throw new Error('Invalid point cloud header');
  }

  const count = view.getUint32(4, true);
  const glintMinX = view.getFloat32(8, true);
  const glintMaxX = view.getFloat32(12, true);

  const packed = new Uint16Array(buffer, 16, count * 11);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const aRand = new Float32Array(count);
  const aShade = new Float32Array(count * 2);
  const aPart = new Float32Array(count);
  const aTone = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const base = i * 11;
    const i3 = i * 3;
    const i2 = i * 2;

    positions[i3] = float16ToFloat32(packed[base]);
    positions[i3 + 1] = float16ToFloat32(packed[base + 1]);
    positions[i3 + 2] = float16ToFloat32(packed[base + 2]);

    normals[i3] = float16ToFloat32(packed[base + 3]);
    normals[i3 + 1] = float16ToFloat32(packed[base + 4]);
    normals[i3 + 2] = float16ToFloat32(packed[base + 5]);

    aRand[i] = float16ToFloat32(packed[base + 6]);
    aShade[i2] = float16ToFloat32(packed[base + 7]);
    aShade[i2 + 1] = float16ToFloat32(packed[base + 8]);
    aPart[i] = float16ToFloat32(packed[base + 9]);
    aTone[i] = float16ToFloat32(packed[base + 10]);
  }

  return {
    count,
    glintMinX,
    glintMaxX,
    positions,
    normals,
    aRand,
    aShade,
    aPart,
    aTone,
  };
}

const RING_CIRCLES = Array.from({ length: RING_DOTS }, (_, i) => {
  const angle = (i / RING_DOTS) * Math.PI * 2 - Math.PI / 2;
  return {
    cx: (RING_RADIUS_PX * Math.cos(angle)).toFixed(2),
    cy: (RING_RADIUS_PX * Math.sin(angle)).toFixed(2),
  };
});

const CHAPTERS = [
  { label: '01 Portrait', ratio: 0.0 },
  { label: '02 Vortex', ratio: 0.25 },
  { label: '03 One Studio', ratio: 0.45 },
  { label: '04 Dot Blueprint', ratio: 0.85 },
];

export function DotPortraitHero({ onApply }: DotPortraitHeroProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'ready'>('loading');
  const [loadError, setLoadError] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    let cancelled = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let cleanupListeners: (() => void) | null = null;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    async function streamAndInit() {
      try {
        const res = await fetch('./kashy-bust.bin');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const headerLen = res.headers.get('Content-Length');
        const total = headerLen ? parseInt(headerLen, 10) : 0;

        let buffer: ArrayBuffer;
        if (!res.body) {
          buffer = await res.arrayBuffer();
          if (!cancelled) setProgress(1);
        } else {
          const reader = res.body.getReader();
          const chunks: Uint8Array[] = [];
          let received = 0;

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (cancelled) return;
            chunks.push(value);
            received += value.byteLength;
            const p = total
              ? received / total
              : Math.min(0.95, received / FALLBACK_BYTES);
            setProgress(p);
          }

          const combined = new Uint8Array(received);
          let offset = 0;
          for (const chunk of chunks) {
            combined.set(chunk, offset);
            offset += chunk.byteLength;
          }
          buffer = combined.buffer;
        }

        if (cancelled) return;
        const data = parsePortraitBuffer(buffer);
        setProgress(1);

        if (!reducedMotion) {
          await new Promise((r) => setTimeout(r, 280));
        }
        if (cancelled || !stageEl) return;

        // WebGL Setup
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          powerPreference: 'high-performance',
        });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(dpr);
        renderer.setClearColor(0x0e0e0c, 1);
        stageEl.innerHTML = '';
        stageEl.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const target = new THREE.Vector3(0, -0.15, 0);
        const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
        const ringCenter = new THREE.Vector3(0, -0.15, 0);

        const w0 = window.innerWidth || 1440;
        const h0 = window.innerHeight || 900;
        const aspect0 = w0 / h0;
        const tan15 = Math.tan((15 * Math.PI) / 180);
        const dist0 = Math.max(2.35 / tan15, 1.7 / (tan15 * aspect0));
        const viewH0 = 2 * dist0 * tan15;

        const midTarget = buildMiddleTarget(data.count, aspect0);
        const boxTarget = buildWhatWeDoTarget(data.count, aspect0, viewH0);

        // Flag which middle dots belong to the rotating orbital gyroscope vs text
        const textCut = Math.floor(data.count * 0.52);
        const aMidMeta = new Float32Array(data.count * 2);
        for (let i = 0; i < data.count; i++) {
          aMidMeta[i * 2] = midTarget.accent[i];
          aMidMeta[i * 2 + 1] = i >= textCut ? 1.0 : 0.0;
        }

        // 1. 66,000-Dot Multi-Stage Morph Shader
        const bustGeo = new THREE.BufferGeometry();
        bustGeo.setAttribute(
          'position',
          new THREE.BufferAttribute(data.positions, 3)
        );
        bustGeo.setAttribute(
          'normal',
          new THREE.BufferAttribute(data.normals, 3)
        );
        bustGeo.setAttribute('aRand', new THREE.BufferAttribute(data.aRand, 1));
        bustGeo.setAttribute(
          'aShade',
          new THREE.BufferAttribute(data.aShade, 2)
        );
        bustGeo.setAttribute('aPart', new THREE.BufferAttribute(data.aPart, 1));
        bustGeo.setAttribute('aTone', new THREE.BufferAttribute(data.aTone, 1));

        const midPosAttr = new THREE.BufferAttribute(midTarget.positions, 3);
        const midMetaAttr = new THREE.BufferAttribute(aMidMeta, 2);
        const boxPosAttr = new THREE.BufferAttribute(boxTarget.positions, 3);
        const boxAccentAttr = new THREE.BufferAttribute(boxTarget.accent, 1);

        bustGeo.setAttribute('aMidPos', midPosAttr);
        bustGeo.setAttribute('aMidMeta', midMetaAttr);
        bustGeo.setAttribute('aBoxPos', boxPosAttr);
        bustGeo.setAttribute('aBoxAccent', boxAccentAttr);

        const bustUniforms = {
          uTime: { value: 0 },
          uAssemble: { value: reducedMotion ? 1 : 0 },
          uScroll: { value: 0 },
          uPastRunway: { value: 0 },
          uDesktopOffset: { value: w0 >= 1024 ? 0.92 : 0.0 },
          uSize: { value: 26 * dpr },
          uGlint: { value: -9 },
          uShine: { value: 99 },
          uHead: { value: new THREE.Vector2(0, 0) },
          uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) },
          uRingCenter: { value: ringCenter },
          uRingRadius: { value: 1.0 },
          uInk: { value: new THREE.Color(0xd6cfc2) },
          uAccent: { value: new THREE.Color(0xfc4d18) },
          uCream: { value: new THREE.Color(0xf6f5f0) },
        };

        const bustMat = new THREE.ShaderMaterial({
          uniforms: bustUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            attribute float aRand;
            attribute vec2 aShade;
            attribute float aPart;
            attribute float aTone;
            attribute vec3 aMidPos;
            attribute vec2 aMidMeta;
            attribute vec3 aBoxPos;
            attribute float aBoxAccent;

            uniform float uTime;
            uniform float uAssemble;
            uniform float uScroll;
            uniform float uPastRunway;
            uniform float uDesktopOffset;
            uniform float uSize;
            uniform float uGlint;
            uniform float uShine;
            uniform vec2 uHead;
            uniform vec3 uLight;
            uniform vec3 uRingCenter;
            uniform float uRingRadius;

            varying float vBright;
            varying float vAlpha;
            varying float vShine;
            varying float vGlint;
            varying float vPart;
            varying float vEmber;
            varying float vSolid;

            mat3 rotY(float a) {
              float c = cos(a), s = sin(a);
              return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
            }

            mat3 rotX(float a) {
              float c = cos(a), s = sin(a);
              return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
            }

            mat3 rotZ(float a) {
              float c = cos(a), s = sin(a);
              return mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0);
            }

            float easeInOutCubic(float t) {
              return t < 0.5
                ? 4.0 * t * t * t
                : 1.0 - pow(-2.0 * t + 2.0, 3.0) * 0.5;
            }

            void main() {
              vec3 homePos = position;
              vec3 homeNorm = normalize(normal);

              // Shift bust right on desktop at scroll=0 so headline breathes on left
              float offsetX = mix(uDesktopOffset, 0.0, smoothstep(0.0, 0.14, uScroll));
              vec3 shiftedHome = homePos + vec3(offsetX, 0.0, 0.0);

              // 1. Head turn
              float headFactor = smoothstep(-1.3, -0.6, homePos.y);
              float scrollTurn = smoothstep(0.0, 0.16, uScroll) * 0.38;
              float ry = uHead.x * (0.25 + 0.75 * headFactor) + scrollTurn * (0.35 + 0.65 * headFactor);
              float rx = uHead.y * headFactor - smoothstep(0.02, 0.18, uScroll) * 0.10;
              mat3 turn = rotY(ry) * rotX(rx);

              vec3 pivot = vec3(offsetX, -1.0, 0.0);
              vec3 turnedHome = turn * (shiftedHome - pivot) + pivot;
              vec3 turnedNorm = normalize(turn * homeNorm);

              // 2. Subtle breathing
              vec3 breathed = turnedHome + turnedNorm * (sin(uTime * 1.4 + aRand * 60.0) * 0.006);

              // 3. Initial ring assembly entrance
              float r2 = fract(sin(aRand * 91.7) * 43758.5453);
              float r3 = fract(sin(aRand * 173.3) * 19432.1234);
              float t = clamp((uAssemble - aRand * 0.45) / 0.55, 0.0, 1.0);
              float e = easeInOutCubic(t);

              float ang = 1.57079632679 - aRand * 6.28318530718;
              float ringR = uRingRadius * (1.0 + (r2 - 0.5) * 0.06);
              vec3 startPos = uRingCenter + vec3(cos(ang) * ringR, sin(ang) * ringR, 0.0);

              vec3 arcOffset = vec3(
                sin(aRand * 40.0 + uTime * 0.3),
                cos(aRand * 31.0),
                0.9 + r2 * 1.4
              ) * (sin(e * 3.14159265) * 0.45);

              vec3 posPortrait = mix(startPos, breathed, e) + arcOffset;

              // 4. Target 1: Animated Middle Act ("ONE STUDIO." + spinning 3D orbital gyroscope)
              vec3 midBase = aMidPos;
              float isRing = aMidMeta.y;
              if (isRing > 0.5) {
                vec3 pCentered = midBase - vec3(0.0, -0.15, 0.0);
                pCentered = rotY(uTime * 0.38 + uHead.x * 0.4) * rotX(sin(uTime * 0.25) * 0.15 - uHead.y * 0.3) * pCentered;
                midBase = pCentered + vec3(0.0, -0.15, 0.0);
              } else {
                // Subtle floating cursor parallax on "ONE STUDIO." dot typography
                vec3 pCentered = midBase - vec3(0.0, -0.15, 0.0);
                pCentered = rotY(uHead.x * 0.18) * rotX(-uHead.y * 0.12) * pCentered;
                midBase = pCentered + vec3(0.0, -0.15, 0.0);
                midBase.z += sin(uTime * 1.8 + aRand * 24.0) * 0.015;
              }

              // 5. Target 2: What We Do Boxes & Typography (flat, razor-sharp, zero wobble)
              vec3 boxBase = aBoxPos;
              vec3 boxCentered = boxBase - vec3(0.0, -0.15, 0.0);
              boxCentered = rotY(uHead.x * 0.05) * rotX(-uHead.y * 0.04) * boxCentered;
              boxBase = boxCentered + vec3(0.0, -0.15, 0.0);

              // 6. Scroll Morph Timeline:
              // 0.00 -> 0.12 : Portrait hold
              // 0.12 -> 0.42 : Portrait -> Vortex -> Middle Act ("ONE STUDIO." + Gyroscope)
              // 0.42 -> 0.56 : Middle Act hold & spin
              // 0.56 -> 0.84 : Middle Act -> Second Ember Burst -> WhatWeDo Boxes & Texts
              // 0.84 -> 1.00 : WhatWeDo Dot Blueprint crisp hold
              float m1Raw = clamp((uScroll - 0.10 - (1.0 - aRand) * 0.08) / 0.26, 0.0, 1.0);
              float m1 = easeInOutCubic(m1Raw);

              float m2Raw = clamp((uScroll - 0.54 - aRand * 0.08) / 0.24, 0.0, 1.0);
              float m2 = easeInOutCubic(m2Raw);

              // First vortex swirl between Portrait and Middle Act
              float v1Arc = sin(m1 * 3.14159265);
              vec3 vortex1 = vec3(
                sin(homePos.y * 2.5 + aRand * 14.0 + uTime * 0.7),
                cos(homePos.x * 2.3 + aRand * 11.0 + uTime * 0.45),
                1.2 + r2 * 2.2
              ) * (v1Arc * (1.1 + r3 * 1.2));
              vec3 pPhase1 = mix(posPortrait, midBase, m1);
              pPhase1 = rotY(v1Arc * (0.9 + aRand * 1.8)) * (pPhase1 - vec3(0.0, -0.15, 0.0)) + vec3(0.0, -0.15, 0.0);
              pPhase1 += vortex1;

              // Second vortex burst between Middle Act and WhatWeDo Boxes
              float v2Arc = sin(m2 * 3.14159265);
              vec3 vortex2 = vec3(
                cos(midBase.y * 2.2 + r3 * 16.0 + uTime * 0.6),
                sin(midBase.x * 2.0 + r2 * 12.0),
                1.1 + r3 * 2.0
              ) * (v2Arc * (1.2 + r2 * 1.1));
              vec3 pPhase2 = mix(pPhase1, boxBase, m2);
              pPhase2 = rotZ(v2Arc * (r2 - 0.5) * 0.9) * (pPhase2 - vec3(0.0, -0.15, 0.0)) + vec3(0.0, -0.15, 0.0);
              pPhase2 += vortex2;

              // When real WhatWeDo section scrolls into view past runway, scatter dots upward gently
              vec3 worldPos = pPhase2;
              worldPos.y += uPastRunway * (0.4 + r2 * 2.4);
              worldPos.z += uPastRunway * (r3 - 0.3) * 1.5;

              // Radial shockwaves during transitions 1 and 2
              float distCenter = length(homePos.xy - vec2(0.0, -0.1));
              float shock1 = exp(-pow((distCenter - (uScroll - 0.08) * 14.0) * 2.3, 2.0))
                * smoothstep(0.08, 0.14, uScroll) * (1.0 - smoothstep(0.30, 0.42, uScroll));
              float shock2 = exp(-pow((length(midBase.xy) - (uScroll - 0.52) * 14.0) * 2.2, 2.0))
                * smoothstep(0.52, 0.58, uScroll) * (1.0 - smoothstep(0.74, 0.84, uScroll));
              float shockTotal = clamp(shock1 + shock2, 0.0, 1.0);

              // 7. Portrait Lighting
              vec3 toLight = uLight - worldPos;
              float dist2 = dot(toLight, toLight);
              vec3 lightDir = normalize(toLight);
              float lit = max(dot(turnedNorm, lightDir), 0.0) / (1.0 + dist2 * 0.32);

              vec3 keyDir = normalize(vec3(-0.5, 0.6, 0.7));
              float key = max(dot(turnedNorm, keyDir), 0.0);

              vec3 viewNorm = normalize((viewMatrix * vec4(turnedNorm, 0.0)).xyz);
              float facing = viewNorm.z;
              float rim = pow(1.0 - abs(facing), 3.0);

              float bPortrait = 0.28 + key * 0.24 + lit * 1.5 + rim * 0.16;
              bPortrait *= mix(0.55, 1.0, smoothstep(-0.3, 0.25, facing));
              bPortrait *= mix(0.62, 1.18, aTone);

              float ridge = aShade.x;
              float thin = aShade.y;
              bPortrait *= (ridge > 0.0) ? (1.0 + ridge * 0.7) : (1.0 + ridge * 0.5);
              bPortrait += thin * (0.24 + key * 0.28);

              if (abs(aPart - 1.0) < 0.2) {
                // Crimson armor plates
                bPortrait *= 0.94;
              } else if (abs(aPart - 2.0) < 0.2) {
                // Gold faceplate & trim
                bPortrait *= 1.08;
              } else if (abs(aPart - 3.0) < 0.2) {
                // Arc reactor, repulsors & eyes
                bPortrait *= 1.48 * (1.0 + sin(uTime * 3.0 + aRand * 6.0) * 0.08);
              }
              bPortrait *= (0.72 + r2 * 0.48);

              // Glint & Shine on portrait
              float glint = 0.0;
              if (aPart >= 1.8) {
                glint = smoothstep(0.16, 0.0, abs(homePos.x - uGlint)) * (1.0 - m1);
                bPortrait += glint * 1.15;
              }
              float band = turnedHome.y - turnedHome.x * 0.5 - uShine;
              float shine = exp(-(band * band) * 4.0) * (1.0 - m1);
              bPortrait += shine * 1.3;

              // Clean calibrated brightness for solid dot-formed text & boxes (no additive blowout)
              float cursorGlow = 1.0 / (1.0 + dist2 * 0.55);
              float bMid = mix(0.62, 0.76, 1.0 - isRing) + cursorGlow * 0.22;
              float bBox = 0.66 + cursorGlow * 0.20 + aBoxAccent * 0.22;

              float b = mix(bPortrait, bMid, m1);
              b = mix(b, bBox, m2);
              b += shockTotal * 1.6 + (v1Arc + v2Arc) * 0.32 * r2;

              vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
              float depth = max(0.3, -mvPosition.z);

              // Uniform overlapping dot disc size in text & box modes so there are zero gaps
              float portraitSize = 0.45 + r2 * r2 * 1.3;
              float textSize = mix(0.88, 0.68, isRing);
              float boxSize = 0.86;
              float sizeFactor = mix(portraitSize, textSize, m1);
              sizeFactor = mix(sizeFactor, boxSize, m2);

              float pastFade = 1.0 - smoothstep(0.0, 0.55, uPastRunway);

              vBright = b;
              vAlpha = mix(0.75, 1.0, e) * pastFade;
              vShine = shine;
              vGlint = glint;
              vPart = aPart * (1.0 - m1);
              vSolid = clamp(m1 * (1.0 - isRing) * (1.0 - v1Arc) + m2 * (1.0 - v2Arc), 0.0, 1.0);
              vEmber = clamp(
                glint * 0.78
                + (abs(aPart - 1.0) < 0.2 ? 0.36 * (1.0 - m1) : 0.0)
                + shockTotal * 0.88
                + mix(0.0, aMidMeta.x, m1) * (1.0 - m2)
                + aBoxAccent * m2,
                0.0,
                1.0
              );

              float swell = (1.0 + shine * 0.6) * (1.0 + shockTotal * 0.8 + (v1Arc + v2Arc) * 0.32);
              gl_PointSize = uSize * sizeFactor * swell / depth;
              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform vec3 uInk;
            uniform vec3 uAccent;
            uniform vec3 uCream;

            varying float vBright;
            varying float vAlpha;
            varying float vShine;
            varying float vGlint;
            varying float vPart;
            varying float vEmber;
            varying float vSolid;

            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float r2 = dot(uv, uv);
              if (r2 > 0.25) discard;

              float softAlpha = exp(-16.0 * r2);
              float solidAlpha = smoothstep(0.25, 0.07, r2) * 0.92;
              float alpha = mix(softAlpha, solidAlpha, vSolid) * vAlpha;

              vec3 ink = uInk;
              ink = mix(ink, uCream, clamp(vShine * 0.6, 0.0, 1.0));
              if (abs(vPart - 2.0) < 0.2) {
                ink = mix(ink, uCream, 0.58);
              } else if (abs(vPart - 3.0) < 0.2) {
                ink = mix(ink, vec3(1.0), 0.85);
              }
              ink = mix(ink, uAccent, clamp(vEmber * 0.88, 0.0, 1.0));

              gl_FragColor = vec4(ink * vBright * alpha, 1.0);
            }
          `,
        });

        const bustPoints = new THREE.Points(bustGeo, bustMat);
        bustPoints.frustumCulled = false;
        scene.add(bustPoints);

        // 2. Cursor light sprite
        const lightGeo = new THREE.BufferGeometry();
        lightGeo.setAttribute(
          'position',
          new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3)
        );
        const lightUniforms = {
          uPos: { value: bustUniforms.uLight.value },
          uOn: { value: reducedMotion ? 1 : 0 },
          uSize: { value: 240 * dpr },
          uCream: { value: new THREE.Color(0xf6f5f0) },
        };
        const lightMat = new THREE.ShaderMaterial({
          uniforms: lightUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            uniform vec3 uPos;
            uniform float uOn;
            uniform float uSize;
            void main() {
              vec4 mv = modelViewMatrix * vec4(uPos, 1.0);
              float depth = max(0.2, -mv.z);
              gl_PointSize = uSize * uOn / depth;
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform vec3 uCream;
            uniform float uOn;
            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float r = length(uv) * 2.0;
              if (r > 1.0) discard;
              float core = smoothstep(0.14, 0.08, r);
              float glow = exp(-4.0 * r) * 0.45 + exp(-12.0 * r) * 0.7;
              vec3 col = mix(uCream, vec3(1.0), core) * (core + glow) * uOn;
              gl_FragColor = vec4(col, 1.0);
            }
          `,
        });
        const lightPoint = new THREE.Points(lightGeo, lightMat);
        lightPoint.frustumCulled = false;
        scene.add(lightPoint);

        // 3. Ambient drifting dust (900 points)
        const dustPos = new Float32Array(DUST_COUNT * 3);
        const dustRand = new Float32Array(DUST_COUNT);
        for (let i = 0; i < DUST_COUNT; i++) {
          dustPos[i * 3] = (Math.random() * 2 - 1) * 9;
          dustPos[i * 3 + 1] = (Math.random() * 2 - 1) * 6;
          dustPos[i * 3 + 2] = -6 + Math.random() * 8;
          dustRand[i] = Math.random();
        }
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
        dustGeo.setAttribute('aRand', new THREE.BufferAttribute(dustRand, 1));

        const dustUniforms = {
          uTime: { value: 0 },
          uOn: { value: reducedMotion ? 1 : 0 },
          uSize: { value: 22 * dpr },
          uInk: { value: new THREE.Color(0xd6cfc2) },
        };
        const dustMat = new THREE.ShaderMaterial({
          uniforms: dustUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            attribute float aRand;
            uniform float uTime;
            uniform float uOn;
            uniform float uSize;
            varying float vBright;
            void main() {
              vec3 p = position;
              float speed = 0.03 + aRand * 0.05;
              p.y = mod(p.y + 6.0 + uTime * speed, 12.0) - 6.0;
              p.x += sin(uTime * 0.2 + aRand * 40.0) * 0.15;
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              float depth = max(0.2, -mv.z);
              vBright = (0.1 + aRand * 0.18) * uOn;
              gl_PointSize = uSize * (0.5 + aRand) / depth;
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform vec3 uInk;
            varying float vBright;
            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float r2 = dot(uv, uv);
              if (r2 > 0.25) discard;
              float alpha = exp(-16.0 * r2);
              gl_FragColor = vec4(uInk * vBright * alpha, 1.0);
            }
          `,
        });
        const dustPoints = new THREE.Points(dustGeo, dustMat);
        dustPoints.frustumCulled = false;
        scene.add(dustPoints);

        let baseDist = dist0;
        let lastAspectBucket = Math.round(aspect0 * 10);

        const onResize = () => {
          if (!renderer) return;
          const w = window.innerWidth || 1;
          const h = window.innerHeight || 1;
          const aspect = w / h;
          baseDist = Math.max(2.35 / tan15, 1.7 / (tan15 * aspect));

          camera.aspect = aspect;
          camera.position.set(0, -0.15, baseDist);
          camera.lookAt(target);
          camera.updateProjectionMatrix();

          renderer.setSize(w, h, false);

          const pxWorld = (2 * baseDist * tan15) / h;
          bustUniforms.uRingRadius.value = RING_RADIUS_PX * pxWorld;
          bustUniforms.uDesktopOffset.value = w >= 1024 ? 0.92 : 0.0;

          // Rebuild box & middle targets if aspect changes meaningfully
          const bucket = Math.round(aspect * 10);
          if (bucket !== lastAspectBucket) {
            lastAspectBucket = bucket;
            const viewH = 2 * baseDist * tan15;
            const nextMid = buildMiddleTarget(data.count, aspect);
            const nextBox = buildWhatWeDoTarget(data.count, aspect, viewH);
            (midPosAttr.array as Float32Array).set(nextMid.positions);
            midPosAttr.needsUpdate = true;
            for (let i = 0; i < data.count; i++) {
              aMidMeta[i * 2] = nextMid.accent[i];
            }
            midMetaAttr.needsUpdate = true;
            (boxPosAttr.array as Float32Array).set(nextBox.positions);
            boxPosAttr.needsUpdate = true;
            (boxAccentAttr.array as Float32Array).set(nextBox.accent);
            boxAccentAttr.needsUpdate = true;
          }
        };
        onResize();
        window.addEventListener('resize', onResize);

        // Scroll ratio calculation across the runway before WhatWeDo enters
        let targetScroll = 0;
        let smoothScroll = 0;
        let targetPast = 0;
        let smoothPast = 0;

        const computeScroll = () => {
          const runway = runwayRef.current;
          if (!runway) return;
          const runwayHeight = runway.offsetHeight;
          const ratio = Math.min(1, Math.max(0, window.scrollY / runwayHeight));
          const past = Math.min(
            1,
            Math.max(0, (window.scrollY - runwayHeight) / window.innerHeight)
          );
          targetScroll = ratio;
          targetPast = past;
          setScrollRatio(ratio);
        };
        computeScroll();
        window.addEventListener('scroll', computeScroll, { passive: true });

        // Pointer light tracking
        const pointerNDC = new THREE.Vector2(0, 0);
        const raycaster = new THREE.Raycaster();
        const lightPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.6);
        const rayHit = new THREE.Vector3();

        let hasPointer = false;
        let lastPointerType = 'mouse';
        let lastTouchTime = 0;

        const targetLight = new THREE.Vector3(-1.4, 1.2, 1.6);
        const headCur = new THREE.Vector2(0, 0);
        const headTarget = new THREE.Vector2(0, 0);

        const updatePointer = (e: PointerEvent) => {
          const w = window.innerWidth || 1;
          const h = window.innerHeight || 1;
          pointerNDC.x = (e.clientX / w) * 2 - 1;
          pointerNDC.y = -(e.clientY / h) * 2 + 1;
          hasPointer = true;
          lastPointerType = e.pointerType || 'mouse';
          if (lastPointerType === 'touch') {
            lastTouchTime = performance.now();
          }
        };

        const handlePointerLeave = () => {
          hasPointer = false;
        };

        window.addEventListener('pointermove', updatePointer, { passive: true });
        window.addEventListener('pointerdown', updatePointer, { passive: true });
        window.addEventListener('pointerleave', handlePointerLeave);

        cleanupListeners = () => {
          window.removeEventListener('resize', onResize);
          window.removeEventListener('scroll', computeScroll);
          window.removeEventListener('pointermove', updatePointer);
          window.removeEventListener('pointerdown', updatePointer);
          window.removeEventListener('pointerleave', handlePointerLeave);
        };

        if (reducedMotion) {
          setPhase('ready');
        }

        let startTime: number | null = null;
        let lastFrame: number | null = null;
        let readyTriggered = reducedMotion;

        const tick = (now: number) => {
          if (cancelled || !renderer) return;
          rafId = requestAnimationFrame(tick);

          if (startTime === null) {
            startTime = now;
            lastFrame = now;
          }

          const dt = Math.min(0.05, (now - (lastFrame ?? now)) / 1000);
          lastFrame = now;
          const t = (now - startTime) / 1000;

          if (reducedMotion) {
            smoothScroll = targetScroll;
            smoothPast = targetPast;
          } else {
            smoothScroll += (targetScroll - smoothScroll) * (1 - Math.exp(-dt * 7));
            smoothPast += (targetPast - smoothPast) * (1 - Math.exp(-dt * 7));
          }
          bustUniforms.uScroll.value = smoothScroll;
          bustUniforms.uPastRunway.value = smoothPast;

          // Subtle camera dolly during both transitions
          const dolly1 =
            Math.sin(Math.min(1, Math.max(0, (smoothScroll - 0.1) / 0.3)) * Math.PI) *
            0.9;
          const dolly2 =
            Math.sin(Math.min(1, Math.max(0, (smoothScroll - 0.54) / 0.28)) * Math.PI) *
            0.75;
          camera.position.set(0, -0.15, Math.max(2.6, baseDist - dolly1 - dolly2));
          camera.lookAt(target);

          if (!reducedMotion) {
            bustUniforms.uTime.value = t;
            dustUniforms.uTime.value = t;

            const assemble = Math.min(1, t / 2.4);
            bustUniforms.uAssemble.value = assemble;

            if (!readyTriggered && assemble > 0.55) {
              readyTriggered = true;
              setPhase('ready');
            }

            const lightGoal =
              Math.min(1, 1.6 * assemble) * (1 - Math.min(1, smoothPast * 2.0));
            lightUniforms.uOn.value +=
              (lightGoal - lightUniforms.uOn.value) * (1 - Math.exp(-dt * 4));
            dustUniforms.uOn.value +=
              (1 - dustUniforms.uOn.value) * (1 - Math.exp(-dt * 0.8));

            if (t >= 2.2 && t <= 4.4) {
              const s = (t - 2.2) / 2.2;
              bustUniforms.uShine.value = 2.8 - (1 - (1 - s) * (1 - s)) * 7.4;
            } else {
              bustUniforms.uShine.value = 99;
            }

            if (t >= 4.5) {
              const cycle = (t - 4.5) % 4.2;
              if (cycle <= 0.9) {
                const g = cycle / 0.9;
                const xStart = data.glintMinX - 0.15;
                const xEnd = data.glintMaxX + 0.15;
                bustUniforms.uGlint.value = xStart + (xEnd - xStart) * g;
              } else {
                bustUniforms.uGlint.value = -9;
              }
            }
          }

          const touchStale =
            lastPointerType === 'touch' && now - lastTouchTime > 1500;
          const activePointer = hasPointer && !touchStale;

          if (activePointer) {
            raycaster.setFromCamera(pointerNDC, camera);
            if (raycaster.ray.intersectPlane(lightPlane, rayHit)) {
              targetLight.copy(rayHit);
            }
            headTarget.set(0.5 * pointerNDC.x, 0.18 * pointerNDC.y);

            if (reducedMotion) {
              bustUniforms.uLight.value.copy(targetLight);
            } else {
              bustUniforms.uLight.value.lerp(targetLight, 1 - Math.exp(-dt * 5));
              headCur.lerp(headTarget, 1 - Math.exp(-dt * 3));
            }
          } else if (!reducedMotion) {
            targetLight.set(
              0.7 + 1.6 * Math.sin(0.45 * t),
              0.5 + 0.8 * Math.cos(0.33 * t),
              2.6
            );
            headTarget.set(0.32 * Math.sin(0.45 * t), 0.12 * Math.cos(0.33 * t));
            bustUniforms.uLight.value.lerp(targetLight, 1 - Math.exp(-dt * 1.5));
            headCur.lerp(headTarget, 1 - Math.exp(-dt * 1.5));
          }

          if (!reducedMotion) {
            bustUniforms.uHead.value.set(headCur.x, -headCur.y);
          }

          renderer.render(scene, camera);
        };

        rafId = requestAnimationFrame(tick);
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setLoadError(true);
        }
      }
    }

    streamAndInit();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      cleanupListeners?.();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, []);

  const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
  const isReady = phase === 'ready';

  const heroOverlayOpacity = isReady ? Math.max(0, 1 - scrollRatio / 0.13) : 0;
  const heroOverlayShift = Math.min(40, scrollRatio * 240);

  const activeChapter =
    scrollRatio < 0.15
      ? 0
      : scrollRatio < 0.36
        ? 1
        : scrollRatio < 0.65
          ? 2
          : 3;

  const jumpToChapter = (ratio: number) => {
    const runway = runwayRef.current;
    if (!runway) return;
    window.scrollTo({
      top: runway.offsetHeight * ratio,
      behavior: 'smooth',
    });
  };

  return (
    <>
      {/* Sticky full-viewport WebGL stage */}
      <div className="sticky top-0 z-10 h-screen w-full overflow-hidden bg-[#0e0e0c] text-[#f6f5f0]">
        <div
          ref={stageRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />

        {/* Film grain overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-[0.05] invert"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.7 0 0 0 -0.6'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23g)'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat',
          }}
        />

        {/* Legibility gradient behind 0% hero text */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0e0e0c]/92 via-transparent to-[#0e0e0c]/45 lg:bg-gradient-to-r lg:from-[#0e0e0c]/88 lg:via-[#0e0e0c]/25 lg:to-transparent"
          style={{ opacity: heroOverlayOpacity }}
        />

        {/* 96-Dot Ring Loader */}
        <div
          role="progressbar"
          aria-label="Loading the dots"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className={`pointer-events-none absolute inset-0 z-20 grid place-items-center transition-opacity duration-500 delay-150 ${
            isReady ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <svg
            viewBox="-110 -110 220 220"
            className="h-[220px] w-[220px] overflow-visible"
          >
            {RING_CIRCLES.map((c, idx) => {
              const lit = idx / RING_DOTS < progress;
              return (
                <circle
                  key={idx}
                  cx={c.cx}
                  cy={c.cy}
                  r={lit ? 2.2 : 1.6}
                  style={{
                    fill: lit ? '#f6f5f0' : 'rgba(246, 245, 240, 0.18)',
                    transition: 'fill 0.25s ease, r 0.25s ease',
                  }}
                />
              );
            })}
          </svg>
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] font-mono text-[34px] tracking-[0.02em] tabular-nums text-[#f6f5f0]">
            {loadError ? 'Could not load' : String(pct).padStart(3, '0')}
          </span>
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-[26px] font-mono text-[11px] uppercase tracking-[0.12em] text-[#f6f5f0]/50">
            {loadError ? 'Refresh to try again' : '66,000 dots'}
          </span>
        </div>

        {/* Hero Editorial Content */}
        <div
          className="relative z-20 mx-auto flex h-full max-w-[1220px] flex-col justify-end lg:justify-center px-6 sm:px-10 pt-20 pb-14 lg:pb-10 pointer-events-none"
          style={{
            opacity: heroOverlayOpacity,
            transform: `translate3d(0, ${-heroOverlayShift}px, 0)`,
            transition: isReady ? 'opacity 0.5s ease' : 'none',
            visibility: heroOverlayOpacity <= 0.01 ? 'hidden' : 'visible',
          }}
        >
          <div className="max-w-[560px] pointer-events-auto">
            <p className="eyebrow text-[#9e9a92] mb-5 sm:mb-6">
              DESIGN &amp; EXECUTION STUDIO
            </p>

            <h1 className="font-display font-bold text-[#f6f5f0] tracking-[-0.04em] leading-[0.98] text-[40px] sm:text-[60px] lg:text-[74px]">
              We design, build
              <br />
              and grow brands
              <br />
              that <span className="text-[#fc4d18]">run themselves.</span>
            </h1>

            <p className="mt-5 sm:mt-6 max-w-[440px] text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#a7a298]">
              Incubr Build is a studio for companies that refuse to choose
              between quality and results. We craft digital products to a high
              standard, then wire them to leads, revenue and retention.
            </p>

            <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onApply}
                className="group inline-flex items-center gap-2 rounded-full bg-[#fc4d18] px-6 py-3 text-[13.5px] font-semibold text-white shadow-[0_8px_24px_-6px_rgba(252,77,24,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e54110] active:translate-y-0 cursor-pointer"
              >
                <span>Apply to work with us</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <a
                href="#what-we-do"
                className="inline-flex items-center rounded-full border border-white/[0.16] bg-white/[0.04] px-6 py-3 text-[13.5px] font-medium text-[#f6f5f0] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.3] hover:bg-white/[0.09]"
              >
                See what we do
              </a>
            </div>

            <div className="mt-8 hidden sm:grid grid-cols-3 gap-6 border-t border-white/[0.1] pt-5 max-w-[500px]">
              {HERO_METRICS.map((m) => (
                <div key={m.label}>
                  <p className="font-display text-[13.5px] font-semibold text-[#f6f5f0]">
                    {m.label}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#8a867e]">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-between absolute bottom-7 left-10 right-10 pointer-events-none">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f6f5f0]/45">
              Move the light
            </span>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#f6f5f0]/55">
              <span>Scroll to morph</span>
              <ArrowDown className="h-3.5 w-3.5 text-[#fc4d18] animate-bounce" />
            </span>
          </div>
        </div>

        {/* Interactive Chapter Scrubber */}
        {isReady && scrollRatio < 0.99 && (
          <div className="hidden md:flex items-center gap-1.5 fixed bottom-5 right-6 z-30 rounded-full border border-white/[0.1] bg-[#0e0e0c]/75 backdrop-blur-md px-2.5 py-1.5">
            {CHAPTERS.map((ch, idx) => {
              const active = idx === activeChapter;
              return (
                <button
                  key={ch.label}
                  type="button"
                  onClick={() => jumpToChapter(ch.ratio)}
                  className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-all cursor-pointer ${
                    active
                      ? 'bg-[#fc4d18] text-white'
                      : 'text-[#8a867e] hover:text-[#f6f5f0]'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Bottom runway progress hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 h-[2px] bg-white/[0.06]"
        >
          <div
            className="h-full bg-[#fc4d18]"
            style={{ width: `${scrollRatio * 100}%` }}
          />
        </div>
      </div>

      {/* Scroll runway driving Portrait -> Middle Gyroscope & Text -> WhatWeDo Dot Boxes */}
      <div
        ref={runwayRef}
        aria-hidden="true"
        className="h-[320vh] pointer-events-none"
      />
    </>
  );
}
