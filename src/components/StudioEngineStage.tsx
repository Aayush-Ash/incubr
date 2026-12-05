import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { HERO_METRICS } from '../data/studioData';
import { buildStudioFlowTarget } from '../utils/studioFlowTargets';

interface StudioEngineStageProps {
  onApply: () => void;
}

interface ParsedEngine {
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

function parseEngineBuffer(buffer: ArrayBuffer): ParsedEngine {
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

export function StudioEngineStage({ onApply }: StudioEngineStageProps) {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'ready'>('loading');
  const [loadError, setLoadError] = useState(false);
  const [heroFade, setHeroFade] = useState(1);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  useEffect(() => {
    const stageEl = stageRef.current;
    const heroEl = heroRef.current;
    if (!stageEl || !heroEl) return;
    const heroTargetEl: HTMLElement = heroEl;

    let cancelled = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let cleanupListeners: (() => void) | null = null;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    async function streamAndInit() {
      try {
        const res = await fetch('./studio-engine.bin');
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
        const data = parseEngineBuffer(buffer);
        setProgress(1);

        if (!reducedMotion) {
          await new Promise((r) => setTimeout(r, 260));
        }
        if (cancelled || !stageEl) return;

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          premultipliedAlpha: true,
          antialias: false,
          powerPreference: 'high-performance',
        });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(dpr);
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';
        stageEl.innerHTML = '';
        stageEl.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const target = new THREE.Vector3(0, 0, 0);
        const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
        const ringCenter = new THREE.Vector3(0, 0, 0);

        const w0 = window.innerWidth || 1440;
        const h0 = window.innerHeight || 900;
        const aspect0 = w0 / h0;
        const tan15 = Math.tan((15 * Math.PI) / 180);
        const dist0 = Math.max(2.35 / tan15, 1.7 / (tan15 * aspect0));

        let flowField = buildStudioFlowTarget(data.count, aspect0);

        // 1. 66,000-Dot Kinetic Studio Engine -> 4-Lane Architectural Flow Field
        const engineGeo = new THREE.BufferGeometry();
        engineGeo.setAttribute(
          'position',
          new THREE.BufferAttribute(data.positions, 3)
        );
        engineGeo.setAttribute(
          'normal',
          new THREE.BufferAttribute(data.normals, 3)
        );
        engineGeo.setAttribute('aRand', new THREE.BufferAttribute(data.aRand, 1));
        engineGeo.setAttribute(
          'aShade',
          new THREE.BufferAttribute(data.aShade, 2)
        );
        engineGeo.setAttribute('aPart', new THREE.BufferAttribute(data.aPart, 1));
        engineGeo.setAttribute('aTone', new THREE.BufferAttribute(data.aTone, 1));

        const flowPosAttr = new THREE.BufferAttribute(flowField.positions, 3);
        const flowMetaAttr = new THREE.BufferAttribute(flowField.meta, 3);
        engineGeo.setAttribute('aFlowPos', flowPosAttr);
        engineGeo.setAttribute('aFlowMeta', flowMetaAttr);

        const engineUniforms = {
          uTime: { value: 0 },
          uAssemble: { value: reducedMotion ? 1 : 0 },
          uMorph: { value: 0 },
          uPagePan: { value: 0 },
          uDesktopOffset: { value: w0 >= 1024 ? 1.15 : 0.0 },
          uMobileLift: { value: w0 < 1024 ? 0.92 : 0.0 },
          uSize: { value: 25 * dpr },
          uGlint: { value: -9 },
          uShine: { value: 99 },
          uHead: { value: new THREE.Vector2(0, 0) },
          uDrag: { value: new THREE.Vector2(0, 0) },
          uPulseAge: { value: 99 },
          uPulseOrigin: { value: new THREE.Vector3(0, 0, 0) },
          uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) },
          uRingCenter: { value: ringCenter },
          uRingRadius: { value: 1.0 },
          uInk: { value: new THREE.Color(0xd6cfc2) },
          uAccent: { value: new THREE.Color(0xfc4d18) },
          uCream: { value: new THREE.Color(0xf6f5f0) },
          uCharcoal: { value: new THREE.Color(0x2a2621) },
        };

        const engineMat = new THREE.ShaderMaterial({
          uniforms: engineUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
          vertexShader: /* glsl */ `
            attribute float aRand;
            attribute vec2 aShade;
            attribute float aPart;
            attribute float aTone;
            attribute vec3 aFlowPos;
            attribute vec3 aFlowMeta; // x=flowPhase, y=laneFocus, z=laneId

            uniform float uTime;
            uniform float uAssemble;
            uniform float uMorph;
            uniform float uPagePan;
            uniform float uDesktopOffset;
            uniform float uMobileLift;
            uniform float uSize;
            uniform float uGlint;
            uniform float uShine;
            uniform vec2 uHead;
            uniform vec2 uDrag;
            uniform float uPulseAge;
            uniform vec3 uPulseOrigin;
            uniform vec3 uLight;
            uniform vec3 uRingCenter;
            uniform float uRingRadius;

            varying float vBright;
            varying float vAlpha;
            varying float vShine;
            varying float vEmber;
            varying float vDarkMix;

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

            float easeQuintic(float t) {
              return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
            }

            void main() {
              vec3 homePos = position;
              vec3 homeNorm = normalize(normal);

              float pid = floor(aPart + 0.05);
              float isMarker = step(0.25, fract(aPart));

              // 1. Self-running perpetual counter-rotation per gimbal ring & core
              float motionDamp = 1.0 - smoothstep(0.0, 0.4, uMorph);
              mat3 partRot = mat3(1.0);
              if (pid < 0.5) {
                // Core chamfered monolith
                partRot = rotY(uTime * 0.28 * motionDamp) * rotX(sin(uTime * 0.35) * 0.14 * motionDamp);
              } else if (pid < 1.5) {
                // Ring 1 (Design)
                partRot = rotY(uTime * 0.22 * motionDamp) * rotZ(uTime * 0.11 * motionDamp);
              } else if (pid < 2.5) {
                // Ring 2 (Build)
                partRot = rotX(-uTime * 0.18 * motionDamp) * rotY(-uTime * 0.14 * motionDamp);
              } else if (pid < 3.5) {
                // Ring 3 (Grow)
                partRot = rotZ(uTime * 0.15 * motionDamp) * rotY(uTime * 0.19 * motionDamp);
              } else if (pid < 4.5) {
                // Ring 4 (Enable)
                partRot = rotX(uTime * 0.13 * motionDamp) * rotZ(-uTime * 0.16 * motionDamp);
              } else {
                // Outer equatorial ring + 4 ember satellites
                partRot = rotY(-uTime * 0.10 * motionDamp);
              }

              vec3 spunPos = partRot * homePos;
              vec3 spunNorm = normalize(partRot * homeNorm);

              // Position offset (right on desktop, lifted on mobile)
              float offsetX = mix(uDesktopOffset, 0.0, smoothstep(0.0, 0.45, uMorph));
              float offsetY = mix(uMobileLift, 0.0, smoothstep(0.0, 0.45, uMorph));
              vec3 offsetVec = vec3(offsetX, offsetY, 0.0);

              // Interactive 360° drag orbit + subtle cursor tilt
              float ry = uDrag.x + uHead.x * 0.42;
              float rx = clamp(uDrag.y + uHead.y * 0.28, -1.15, 1.15);
              mat3 globalTurn = rotY(ry) * rotX(rx);

              float engineScale = (uDesktopOffset > 0.1) ? 0.86 : ((uMobileLift > 0.1) ? 0.66 : 1.0);
              vec3 turnedEngine = globalTurn * (spunPos * engineScale) + offsetVec;
              vec3 turnedNorm = normalize(globalTurn * spunNorm);

              // Subtle precision hum
              vec3 breathed = turnedEngine + turnedNorm * (sin(uTime * 1.4 + aRand * 60.0) * 0.005);

              // 2. Ring assembly entrance
              float r2 = fract(sin(aRand * 91.7) * 43758.5453);
              float r3 = fract(sin(aRand * 173.3) * 19432.1234);
              float t = clamp((uAssemble - aRand * 0.45) / 0.55, 0.0, 1.0);
              float e = easeQuintic(t);

              float ang = 1.57079632679 - aRand * 6.28318530718;
              float ringR = uRingRadius * (1.0 + (r2 - 0.5) * 0.06);
              vec3 startPos = uRingCenter + vec3(cos(ang) * ringR, sin(ang) * ringR, 0.0);

              vec3 arcOffset = vec3(
                sin(aRand * 40.0 + uTime * 0.3),
                cos(aRand * 31.0),
                0.9 + r2 * 1.4
              ) * (sin(e * 3.14159265) * 0.45);

              vec3 assembledEngine = mix(startPos, breathed, e) + arcOffset;

              // 3. 4-Lane Architectural Flow Field (runs smoothly behind every page till Footer)
              vec3 fPos = aFlowPos;
              fPos.y += uPagePan;
              fPos = rotY(uHead.x * 0.12 + sin(uTime * 0.08) * 0.04) * rotX(-uHead.y * 0.08) * fPos;
              fPos += vec3(
                sin(uTime * 0.45 + aFlowMeta.z * 12.0 + aFlowMeta.x * 6.0) * 0.025,
                0.0,
                cos(uTime * 0.38 + aRand * 10.0) * 0.02
              );

              // 4. Smooth Quintic Morph Engine -> Architectural Flow Field
              float mRaw = clamp((uMorph - (1.0 - aRand) * 0.16) / 0.84, 0.0, 1.0);
              float m = easeQuintic(mRaw);
              float mArc = sin(m * 3.14159265);

              vec3 swirl = vec3(
                sin(homePos.y * 2.5 + aRand * 12.0 + uTime * 0.45),
                cos(homePos.x * 2.5 + r3 * 10.0),
                0.85 + r2 * 1.4
              ) * (mArc * 0.90);

              vec3 worldPos = mix(assembledEngine, fPos, m) + swirl;

              // Click calibration pulse wave across the 3D engine
              float clickDist = length(turnedEngine - uPulseOrigin);
              float clickWave = exp(-pow((clickDist - uPulseAge * 3.8) * 3.0, 2.0))
                * exp(-uPulseAge * 1.45)
                * step(0.0, uPulseAge) * step(uPulseAge, 2.2);
              worldPos += turnedNorm * (clickWave * 0.045);

              // 5. Architectural Sprint Signal Packets gliding down the 4 flow lanes
              float wave = fract(aFlowMeta.x - uTime * 0.24 + aFlowMeta.z * 0.37);
              float signalPacket = exp(-pow((wave - 0.5) * 9.0, 2.0));

              // 6. Lighting on Engine
              vec3 toLight = uLight - worldPos;
              float dist2 = dot(toLight, toLight);
              vec3 lightDir = normalize(toLight);
              float lit = max(dot(turnedNorm, lightDir), 0.0) / (1.0 + dist2 * 0.30);

              vec3 keyDir = normalize(vec3(-0.5, 0.6, 0.7));
              float key = max(dot(turnedNorm, keyDir), 0.0);

              vec3 viewNorm = normalize((viewMatrix * vec4(turnedNorm, 0.0)).xyz);
              float facing = viewNorm.z;
              float rim = pow(1.0 - abs(facing), 3.0);

              float bEngine = 0.28 + key * 0.30 + lit * 1.45 + rim * 0.22;
              bEngine *= mix(0.55, 1.0, smoothstep(-0.3, 0.25, facing));
              bEngine *= mix(0.65, 1.18, aTone);

              float ridge = aShade.x;
              float thin = aShade.y;
              bEngine *= (ridge > 0.0) ? (1.0 + ridge * 0.85) : (1.0 + ridge * 0.55);
              bEngine += thin * (0.24 + key * 0.28);

              // Ember index nodes & monolith beveled edges shine crisply
              bEngine *= mix(1.0, 1.38, isMarker);
              bEngine *= (0.72 + r2 * 0.48);

              float glint = smoothstep(0.24, 0.0, abs(spunPos.x - uGlint)) * (0.35 + 0.85 * isMarker) * (1.0 - m);
              bEngine += glint * 1.2 + clickWave * 1.6;

              float band = turnedEngine.y - turnedEngine.x * 0.5 - uShine;
              float shine = exp(-(band * band) * 4.0) * (1.0 - m);
              bEngine += shine * 1.3;

              // Flow Field Brightness (clean & atmospheric behind transparent cards)
              float cursorNear = 1.0 / (1.0 + dist2 * 0.45);
              float bFlow = (0.28 + aFlowMeta.y * 0.38 + signalPacket * 1.10 + cursorNear * 0.50) * (0.65 + r2 * 0.45);

              float shock = exp(-pow((length(homePos.xy) - uMorph * 3.8) * 2.4, 2.0))
                * smoothstep(0.03, 0.12, uMorph) * (1.0 - smoothstep(0.5, 0.85, uMorph));

              float b = mix(bEngine, bFlow, m) + shock * 1.35 + mArc * 0.28 * r2;

              vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
              float depth = max(0.35, -mvPosition.z);

              float engineSize = 0.45 + r2 * r2 * 1.25;
              float flowSize = 0.38 + aFlowMeta.y * 0.45 + signalPacket * 0.70 + r2 * 0.45;
              float sizeFactor = mix(engineSize, flowSize, m);

              vBright = b;
              vAlpha = mix(0.75, 1.0, e);
              vShine = shine;
              vEmber = clamp(
                isMarker * 0.85 * (1.0 - m)
                + glint * 0.80
                + clickWave * 0.95
                + shock * 0.90
                + m * (signalPacket * 0.95 + step(0.58, aRand) * 0.72),
                0.0,
                1.0
              );
              vDarkMix = m * step(aRand, 0.30) * 0.85;

              float swell = 1.0 + shine * 0.55 + shock * 0.7 + clickWave * 0.8;
              gl_PointSize = uSize * sizeFactor * swell / depth;
              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: /* glsl */ `
            uniform vec3 uInk;
            uniform vec3 uAccent;
            uniform vec3 uCream;
            uniform vec3 uCharcoal;

            varying float vBright;
            varying float vAlpha;
            varying float vShine;
            varying float vEmber;
            varying float vDarkMix;

            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float r2 = dot(uv, uv);
              if (r2 > 0.25) discard;

              float alpha = exp(-16.0 * r2) * vAlpha;
              vec3 ink = mix(uInk, uCream, clamp(vShine * 0.6, 0.0, 1.0));
              ink = mix(ink, uCharcoal, clamp(vDarkMix, 0.0, 1.0));
              ink = mix(ink, uAccent, clamp(vEmber * 0.94, 0.0, 1.0));

              float pointA = clamp(alpha * clamp(vBright * 1.45, 0.0, 1.0), 0.0, 1.0);
              vec3 outCol = ink * min(1.45, max(0.88, vBright * 1.15));
              gl_FragColor = vec4(outCol * pointA, pointA);
            }
          `,
        });

        const enginePoints = new THREE.Points(engineGeo, engineMat);
        enginePoints.frustumCulled = false;
        scene.add(enginePoints);

        // 2. Architectural Wireframe Splines & Meridian Rings (fade in as engine opens into flow field)
        const lineGeo = new THREE.BufferGeometry();
        lineGeo.setAttribute(
          'position',
          new THREE.BufferAttribute(flowField.linePositions, 3)
        );
        lineGeo.setAttribute(
          'aPhase',
          new THREE.BufferAttribute(flowField.linePhase, 1)
        );

        const lineUniforms = {
          uTime: { value: 0 },
          uMorph: { value: 0 },
          uPagePan: { value: 0 },
          uHead: { value: new THREE.Vector2(0, 0) },
          uInk: { value: new THREE.Color(0xd6cfc2) },
          uAccent: { value: new THREE.Color(0xfc4d18) },
        };

        const lineMat = new THREE.ShaderMaterial({
          uniforms: lineUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
          vertexShader: /* glsl */ `
            attribute float aPhase;
            uniform float uTime;
            uniform float uPagePan;
            uniform vec2 uHead;
            varying float vPulse;

            mat3 rotY(float a) {
              float c = cos(a), s = sin(a);
              return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
            }

            mat3 rotX(float a) {
              float c = cos(a), s = sin(a);
              return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
            }

            void main() {
              vec3 p = position;
              p.y += uPagePan;
              p = rotY(uHead.x * 0.12 + sin(uTime * 0.08) * 0.04) * rotX(-uHead.y * 0.08) * p;
              float wave = fract(aPhase - uTime * 0.24);
              vPulse = exp(-pow((wave - 0.5) * 7.5, 2.0));
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            }
          `,
          fragmentShader: /* glsl */ `
            uniform float uMorph;
            uniform vec3 uInk;
            uniform vec3 uAccent;
            varying float vPulse;

            void main() {
              float vis = smoothstep(0.45, 0.95, uMorph);
              if (vis < 0.01) discard;
              float lineA = clamp(vis * (0.14 + vPulse * 0.45), 0.0, 0.8);
              vec3 col = mix(uInk, uAccent, vPulse);
              gl_FragColor = vec4(col * lineA, lineA);
            }
          `,
        });

        const flowLines = new THREE.LineSegments(lineGeo, lineMat);
        flowLines.frustumCulled = false;
        scene.add(flowLines);

        // 3. Cursor light sprite
        const lightGeo = new THREE.BufferGeometry();
        lightGeo.setAttribute(
          'position',
          new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3)
        );
        const lightUniforms = {
          uPos: { value: engineUniforms.uLight.value },
          uOn: { value: reducedMotion ? 1 : 0 },
          uSize: { value: 240 * dpr },
          uCream: { value: new THREE.Color(0xf6f5f0) },
        };
        const lightMat = new THREE.ShaderMaterial({
          uniforms: lightUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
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
              vec3 col = mix(uCream, vec3(1.0), core);
              float lightA = clamp((core + glow) * uOn * 0.75, 0.0, 1.0);
              gl_FragColor = vec4(col * lightA, lightA);
            }
          `,
        });
        const lightPoint = new THREE.Points(lightGeo, lightMat);
        lightPoint.frustumCulled = false;
        scene.add(lightPoint);

        // 4. Ambient drifting dust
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
          blending: THREE.NormalBlending,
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
              float dustA = clamp(vBright * alpha, 0.0, 1.0);
              gl_FragColor = vec4(uInk * dustA, dustA);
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
          camera.position.set(0, 0, baseDist);
          camera.lookAt(target);
          camera.updateProjectionMatrix();

          renderer.setSize(w, h, false);

          const pxWorld = (2 * baseDist * tan15) / h;
          engineUniforms.uRingRadius.value = RING_RADIUS_PX * pxWorld;
          engineUniforms.uDesktopOffset.value = w >= 1024 ? 1.56 : 0.0;
          engineUniforms.uMobileLift.value = w < 1024 ? 1.82 : 0.0;

          const bucket = Math.round(aspect * 10);
          if (bucket !== lastAspectBucket) {
            lastAspectBucket = bucket;
            flowField = buildStudioFlowTarget(data.count, aspect);
            (flowPosAttr.array as Float32Array).set(flowField.positions);
            flowPosAttr.needsUpdate = true;
            (flowMetaAttr.array as Float32Array).set(flowField.meta);
            flowMetaAttr.needsUpdate = true;
            lineGeo.setAttribute(
              'position',
              new THREE.BufferAttribute(flowField.linePositions, 3)
            );
            lineGeo.setAttribute(
              'aPhase',
              new THREE.BufferAttribute(flowField.linePhase, 1)
            );
          }
        };
        onResize();
        window.addEventListener('resize', onResize);

        let targetMorph = 0;
        let smoothMorph = 0;
        let targetPan = 0;
        let smoothPan = 0;

        const computeScroll = () => {
          const y = window.scrollY;
          const vh = Math.max(1, window.innerHeight);
          const morphEnd = vh * 1.4;

          targetMorph = Math.min(1, Math.max(0, y / morphEnd));

          const maxDocScroll = Math.max(
            1,
            document.documentElement.scrollHeight - vh
          );
          const remainingRatio = Math.max(
            0,
            (y - morphEnd * 0.4) / Math.max(1, maxDocScroll - morphEnd * 0.4)
          );
          targetPan = remainingRatio * 8.6;

          setHeroFade(Math.max(0, 1 - y / (vh * 0.65)));
        };
        computeScroll();
        window.addEventListener('scroll', computeScroll, { passive: true });

        const pointerNDC = new THREE.Vector2(0, 0);
        const raycaster = new THREE.Raycaster();
        const lightPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.6);
        const enginePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        const rayHit = new THREE.Vector3();

        let hasPointer = false;
        let lastPointerType = 'mouse';
        let lastTouchTime = 0;

        let dragging = false;
        let downX = 0;
        let downY = 0;
        let lastX = 0;
        let lastY = 0;
        let dragDistance = 0;
        let dragYaw = 0;
        let dragPitch = 0;
        let velYaw = 0;
        let velPitch = 0;
        let pulseStartClock = -99;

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

          if (dragging) {
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            dragDistance += Math.hypot(dx, dy);
            velYaw = dx * 0.0085;
            velPitch = dy * 0.0065;
            dragYaw += velYaw;
            dragPitch = Math.max(-0.95, Math.min(0.95, dragPitch + velPitch));
            lastX = e.clientX;
            lastY = e.clientY;
          }
        };

        const handleHeroPointerDown = (e: PointerEvent) => {
          const targetNode = e.target as HTMLElement | null;
          if (targetNode && targetNode.closest('button, a')) return;
          dragging = true;
          downX = e.clientX;
          downY = e.clientY;
          lastX = e.clientX;
          lastY = e.clientY;
          dragDistance = 0;
          velYaw = 0;
          velPitch = 0;
          setIsDraggingUI(true);
        };

        const handleWindowPointerUp = (e: PointerEvent) => {
          if (!dragging) return;
          dragging = false;
          setIsDraggingUI(false);

          if (dragDistance < 6 && Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
            const w = window.innerWidth || 1;
            const h = window.innerHeight || 1;
            const clickNDC = new THREE.Vector2(
              (e.clientX / w) * 2 - 1,
              -(e.clientY / h) * 2 + 1
            );
            raycaster.setFromCamera(clickNDC, camera);
            if (raycaster.ray.intersectPlane(enginePlane, rayHit)) {
              engineUniforms.uPulseOrigin.value.copy(rayHit);
              pulseStartClock = engineUniforms.uTime.value;
            }
          }
        };

        const handlePointerLeave = () => {
          hasPointer = false;
        };

        heroTargetEl.addEventListener('pointerdown', handleHeroPointerDown);
        window.addEventListener('pointermove', updatePointer, { passive: true });
        window.addEventListener('pointerup', handleWindowPointerUp);
        window.addEventListener('pointerleave', handlePointerLeave);

        cleanupListeners = () => {
          window.removeEventListener('resize', onResize);
          window.removeEventListener('scroll', computeScroll);
          heroTargetEl.removeEventListener('pointerdown', handleHeroPointerDown);
          window.removeEventListener('pointermove', updatePointer);
          window.removeEventListener('pointerup', handleWindowPointerUp);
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
            smoothMorph += (targetMorph - smoothMorph) * (1 - Math.exp(-dt * 8));
            smoothPan += (targetPan - smoothPan) * (1 - Math.exp(-dt * 8));
          } else {
            smoothMorph += (targetMorph - smoothMorph) * (1 - Math.exp(-dt * 4.2));
            smoothPan += (targetPan - smoothPan) * (1 - Math.exp(-dt * 4.5));
          }

          if (!dragging) {
            dragYaw += velYaw;
            dragPitch = Math.max(-0.95, Math.min(0.95, dragPitch + velPitch));
            const damp = Math.exp(-dt * 4.5);
            velYaw *= damp;
            velPitch *= damp;
          }

          engineUniforms.uMorph.value = smoothMorph;
          engineUniforms.uPagePan.value = smoothPan;
          lineUniforms.uMorph.value = smoothMorph;
          lineUniforms.uPagePan.value = smoothPan;

          engineUniforms.uDrag.value.lerp(
            new THREE.Vector2(dragYaw, dragPitch),
            1 - Math.exp(-dt * 14)
          );
          engineUniforms.uPulseAge.value = t - pulseStartClock;

          const dolly = Math.sin(smoothMorph * Math.PI) * 1.0;
          camera.position.set(0, 0, Math.max(2.6, baseDist - dolly));
          camera.lookAt(target);

          engineUniforms.uTime.value = reducedMotion ? t * 0.25 : t;
          lineUniforms.uTime.value = reducedMotion ? t * 0.25 : t;
          dustUniforms.uTime.value = reducedMotion ? 0 : t;

          if (!reducedMotion) {
            const assemble = Math.min(1, t / 2.2);
            engineUniforms.uAssemble.value = assemble;

            if (!readyTriggered && assemble > 0.32) {
              readyTriggered = true;
              setPhase('ready');
            }

            const lightGoal = Math.min(1, 1.6 * assemble) * (1 - smoothMorph * 0.45);
            lightUniforms.uOn.value +=
              (lightGoal - lightUniforms.uOn.value) * (1 - Math.exp(-dt * 4));
            dustUniforms.uOn.value +=
              (1 - dustUniforms.uOn.value) * (1 - Math.exp(-dt * 0.8));

            if (t >= 2.0 && t <= 4.2) {
              const s = (t - 2.0) / 2.2;
              engineUniforms.uShine.value = 2.6 - (1 - (1 - s) * (1 - s)) * 6.4;
            } else {
              engineUniforms.uShine.value = 99;
            }

            if (t >= 4.2) {
              const cycle = (t - 4.2) % 4.0;
              if (cycle <= 0.9) {
                const g = cycle / 0.9;
                const xStart = data.glintMinX - 0.15;
                const xEnd = data.glintMaxX + 0.15;
                engineUniforms.uGlint.value = xStart + (xEnd - xStart) * g;
              } else {
                engineUniforms.uGlint.value = -9;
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
            headTarget.set(0.45 * pointerNDC.x, 0.18 * pointerNDC.y);

            if (reducedMotion) {
              engineUniforms.uLight.value.copy(targetLight);
            } else {
              engineUniforms.uLight.value.lerp(targetLight, 1 - Math.exp(-dt * 5));
              headCur.lerp(headTarget, 1 - Math.exp(-dt * 3));
            }
          } else if (!reducedMotion) {
            targetLight.set(
              0.8 + 1.5 * Math.sin(0.45 * t),
              0.4 + 0.8 * Math.cos(0.33 * t),
              2.6
            );
            headTarget.set(0.30 * Math.sin(0.45 * t), 0.12 * Math.cos(0.33 * t));
            engineUniforms.uLight.value.lerp(targetLight, 1 - Math.exp(-dt * 1.5));
            headCur.lerp(headTarget, 1 - Math.exp(-dt * 1.5));
          }

          if (!reducedMotion) {
            engineUniforms.uHead.value.set(headCur.x, -headCur.y);
            lineUniforms.uHead.value.set(headCur.x, -headCur.y);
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

  return (
    <>
      {/* Fixed Global 3D Studio Engine -> 4-Lane Architectural Flow Field over page backgrounds, behind boxes & text */}
      <div className="pointer-events-none fixed inset-0 z-[15] overflow-hidden">
        <div
          ref={stageRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />

        {/* Film grain overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.05] invert"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.7 0 0 0 -0.6'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23g)'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat',
          }}
        />
      </div>

      {/* Opening Interactive 3D Studio Engine Hero Section */}
      <section
        ref={heroRef}
        aria-label="Incubr Build Interactive 3D Studio Engine Hero"
        className={`relative bg-[#0e0e0c] min-h-[100svh] lg:min-h-[108vh] flex items-end lg:items-center text-[#f6f5f0] pt-[305px] pb-24 lg:pt-16 lg:pb-20 select-none overflow-x-clip ${
          isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#0e0e0c]/95 via-[#0e0e0c]/65 to-transparent lg:hidden"
        />

        {/* 96-Dot Ring Loader */}
        <div
          role="progressbar"
          aria-label="Loading the dots"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className={`pointer-events-none fixed inset-0 z-30 grid place-items-center transition-opacity duration-500 delay-150 ${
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

        {/* Hero Copy in Warm Beige Shaded Box */}
        <div
          className="relative z-20 mx-auto w-full min-w-0 max-w-[1220px] px-5 sm:px-10"
          style={{
            opacity: isReady ? heroFade : 0,
            transform: `translate3d(0, ${(1 - heroFade) * -32}px, 0)`,
            transition: isReady ? 'opacity 0.55s ease' : 'none',
          }}
        >
          <div className="max-w-[540px] min-w-0 rounded-3xl border border-white/55 bg-gradient-to-br from-[#faf7f0]/86 via-[#efe9dc]/76 to-[#e6dfd0]/68 backdrop-blur-2xl backdrop-saturate-150 p-5 sm:p-8 lg:p-9 text-[#11100e] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.75),inset_0_1px_1px_rgba(255,255,255,0.75)]">
            <p className="eyebrow text-[#6a645a] mb-3 sm:mb-4">
              DESIGN &amp; EXECUTION STUDIO
            </p>

            <h1 className="font-display font-bold text-[#11100e] tracking-[-0.04em] leading-[1.03] text-[30px] sm:text-[48px] lg:text-[54px]">
              We design, build
              <br />
              and grow brands
              <br />
              that <span className="text-[#db4114]">run themselves.</span>
            </h1>

            <p className="mt-3.5 sm:mt-5 max-w-[440px] text-[14px] sm:text-[15.5px] leading-[1.55] sm:leading-[1.6] text-[#3f3b34]">
              Incubr Build is a studio for companies that refuse to choose
              between quality and results. We craft digital products to a high
              standard, then wire them to leads, revenue and retention.
            </p>

            <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onApply}
                className="group inline-flex items-center gap-2 rounded-full bg-[#fc4d18] px-6 py-3 text-[13.5px] font-semibold text-white shadow-[0_8px_24px_-6px_rgba(252,77,24,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e54110] active:translate-y-0 cursor-pointer"
              >
                <span>Apply to work with us</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                />
              </button>

              <a
                href="#work"
                className="inline-flex items-center rounded-full border border-[#11100e]/15 bg-[#faf7f0]/80 px-6 py-3 text-[13.5px] font-medium text-[#11100e] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#11100e]/35 hover:bg-white cursor-pointer"
              >
                View selected work
              </a>
            </div>

            <div className="mt-7 hidden sm:grid grid-cols-3 gap-6 border-t border-[#11100e]/10 pt-5 max-w-[500px]">
              {HERO_METRICS.map((m) => (
                <div key={m.label}>
                  <p className="font-display text-[13.5px] font-semibold text-[#11100e]">
                    {m.label}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#5e5950]">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 hidden lg:flex items-center justify-between text-[#f6f5f0]/70 pointer-events-none">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em]">
              Drag to orbit 3D &bull; Click to pulse
            </span>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
              <span>Scroll to explore</span>
              <ArrowDown
                aria-hidden="true"
                className="h-3.5 w-3.5 text-[#fc4d18] animate-bounce"
              />
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
