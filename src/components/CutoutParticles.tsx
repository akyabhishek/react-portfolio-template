import { Canvas, useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const vertexShader = `
attribute vec3 aColor;
attribute float aSeed;
uniform float uTime;
uniform float uProgress;
uniform float uScale;
uniform float uDpr;
varying vec3 vColor;
varying float vAlpha;
varying float vRim;
void main(){
  float p = smoothstep(0.02, 0.8, uProgress);
  vec3 target = vec3(
    (aSeed - 0.5) * 1.6,
    sin(aSeed * 25.1327) * 0.06 + (floor(position.x * 4.0 + 2.0) - 2.0) * 0.14,
    sin(aSeed * 18.0) * 0.1
  );
  vec3 pos = mix(position, target, p);
  float edge = smoothstep(0.18, 0.5, abs(position.x));
  pos.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.008 * (edge + p);
  pos.z += sin(aSeed * 64.0 + uTime * 0.2) * 0.015;
  vec4 mv = modelViewMatrix * vec4(pos * uScale, 1.0);
  gl_Position = projectionMatrix * mv;
  float lum = dot(aColor, vec3(0.299, 0.587, 0.114));
  float right = smoothstep(0.06, 0.36, position.x);
  float downToShoulder = 1.0 - smoothstep(0.08, 0.28, -position.y);
  float rim = right * downToShoulder * (1.0 - p);
  gl_PointSize = (1.15 + lum * 0.9) * (1.0 + rim * 0.35) * uDpr;
  vColor = aColor;
  vRim = rim;
  vAlpha = (1.0 - p * 0.35) * smoothstep(0.58, 0.42, abs(position.y));
}
`;

const fragmentShader = `
varying vec3 vColor;
varying float vAlpha;
varying float vRim;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float lum = dot(vColor, vec3(0.299, 0.587, 0.114));
  float alpha = smoothstep(0.5, 0.27, d) * vAlpha * mix(0.45, 1.0, smoothstep(0.02, 0.22, lum));
  alpha = max(alpha, vRim * 0.55 * smoothstep(0.5, 0.2, d));
  if (alpha < 0.025) discard;
  vec3 color = mix(vColor * 1.25, vec3(0.80, 1.0, 0.0), vRim * 0.85);
  gl_FragColor = vec4(color, alpha);
}
`;

type Signal = { progress: number; pointerX: number };

function samplePortrait(image: HTMLImageElement): THREE.BufferGeometry | null {
  const sampleWidth = window.innerWidth < 700 ? 180 : 300;
  const sampleHeight = Math.max(1, Math.round(sampleWidth * (image.height / image.width)));
  const canvas = document.createElement("canvas");
  canvas.width = sampleWidth;
  canvas.height = sampleHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, sampleWidth, sampleHeight);
  const { data } = ctx.getImageData(0, 0, sampleWidth, sampleHeight);

  const positions: number[] = [];
  const colors: number[] = [];
  const seeds: number[] = [];

  for (let y = 0; y < sampleHeight; y++) {
    for (let x = 0; x < sampleWidth; x++) {
      const i = (y * sampleWidth + x) * 4;
      const alpha = data[i + 3] / 255;
      if (alpha < 0.08) continue;
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      positions.push((x / sampleWidth - 0.5) * (sampleWidth / sampleHeight), 0.5 - y / sampleHeight, lum * 0.025);
      colors.push(r, g, b);
      seeds.push(((127 * x + 311 * y) % 997) / 997);
    }
  }

  if (positions.length === 0) return null;

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 1));
  return geometry;
}

function PortraitPoints({
  src,
  signal,
  onReady,
  onFailure,
}: {
  src: string;
  signal: React.MutableRefObject<Signal>;
  onReady?: () => void;
  onFailure: () => void;
}) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uScale: { value: 1 },
          uDpr: { value: 1 },
        },
      }),
    [],
  );
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);
  const points = useRef<THREE.Points>(null);
  const readySent = useRef(false);
  const onReadyRef = useRef(onReady);
  const onFailureRef = useRef(onFailure);
  const { viewport, gl } = useThree();
  onReadyRef.current = onReady;
  onFailureRef.current = onFailure;

  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (cancelled) return;
      try {
        const next = samplePortrait(image);
        if (!next) {
          onFailureRef.current();
          return;
        }
        setGeometry((current) => {
          current?.dispose();
          return next;
        });
      } catch {
        onFailureRef.current();
      }
    };
    image.onerror = () => {
      if (!cancelled) onFailureRef.current();
    };
    image.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    if (!geometry || readySent.current) return;
    readySent.current = true;
    onReadyRef.current?.();
  }, [geometry]);

  useEffect(() => () => geometry?.dispose(), [geometry]);

  useFrame((state, delta) => {
    const uniforms = material.uniforms;
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uProgress.value = THREE.MathUtils.damp(
      uniforms.uProgress.value,
      signal.current.progress,
      3,
      delta,
    );
    uniforms.uScale.value = viewport.height;
    uniforms.uDpr.value = gl.getPixelRatio();
    if (points.current) {
      points.current.rotation.y = THREE.MathUtils.damp(
        points.current.rotation.y,
        0.015 * signal.current.pointerX,
        3,
        delta,
      );
    }
  });

  if (!geometry) return null;
  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} />;
}

class ParticleErrorBoundary extends React.Component<
  { onFailure: () => void; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(): void {
    this.props.onFailure();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export default function CutoutParticles({
  src,
  onReady,
  onFailure,
}: {
  src: string;
  onReady?: () => void;
  onFailure: () => void;
}): JSX.Element | null {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const signal = useRef<Signal>({ progress: 0, pointerX: 0 });
  const [failed, setFailed] = useState(false);
  const [loop, setLoop] = useState(true);
  const fail = useRef(onFailure);
  const ready = useRef(onReady);
  fail.current = onFailure;
  ready.current = onReady;

  const handleFailure = useRef(() => {
    setFailed(true);
    fail.current();
  });

  useEffect(() => {
    const node = rootRef.current?.closest("[data-hero]");
    if (!node) return;
    let intersecting = true;
    const sync = () => setLoop(intersecting && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting;
        sync();
      },
      { threshold: 0.05 },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      signal.current.pointerX = event.clientX / window.innerWidth - 0.5;
    };
    const onScroll = () => {
      const hero = rootRef.current?.closest("[data-hero]");
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const next = rect.height > 0 ? -rect.top / rect.height : 0;
      signal.current.progress = Math.min(1, Math.max(0, next));
    };
    onScroll();
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (prefersReducedMotion || failed) return null;

  return (
    <ParticleErrorBoundary onFailure={handleFailure.current}>
      <div ref={rootRef} className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0, 6], fov: 42 }}
          dpr={[1, 1.5]}
          flat
          frameloop={loop ? "always" : "never"}
          gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
          style={{ width: "100%", height: "100%" }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.domElement.addEventListener(
              "webglcontextlost",
              (event) => {
                event.preventDefault();
                handleFailure.current();
              },
              { once: true },
            );
          }}
        >
          <PortraitPoints
            src={src}
            signal={signal}
            onReady={() => ready.current()}
            onFailure={() => handleFailure.current()}
          />
        </Canvas>
      </div>
    </ParticleErrorBoundary>
  );
}
