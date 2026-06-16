"use client";

import { useRef, useEffect, useCallback, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface MousePos { x: number; y: number }

// ─── Canvas-generated lens-flare texture ──────────────────────────────────────
function useFlareTex(size = 256) {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const cx = size / 2, cy = size / 2;

    // Soft outer halo
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.48);
    halo.addColorStop(0,   "rgba(255,255,255,0.35)");
    halo.addColorStop(0.4, "rgba(255,255,255,0.10)");
    halo.addColorStop(1,   "rgba(255,255,255,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
    ctx.fill();

    // Bright core
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.08);
    core.addColorStop(0, "rgba(255,255,255,1)");
    core.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Long horizontal spike
    const hSpike = ctx.createLinearGradient(0, cy, size, cy);
    hSpike.addColorStop(0,    "rgba(255,255,255,0)");
    hSpike.addColorStop(0.42, "rgba(255,255,255,0.55)");
    hSpike.addColorStop(0.5,  "rgba(255,255,255,1)");
    hSpike.addColorStop(0.58, "rgba(255,255,255,0.55)");
    hSpike.addColorStop(1,    "rgba(255,255,255,0)");
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = hSpike;
    ctx.fillRect(0, cy - 0.8, size, 1.6);

    // Long vertical spike
    const vSpike = ctx.createLinearGradient(cx, 0, cx, size);
    vSpike.addColorStop(0,    "rgba(255,255,255,0)");
    vSpike.addColorStop(0.42, "rgba(255,255,255,0.55)");
    vSpike.addColorStop(0.5,  "rgba(255,255,255,1)");
    vSpike.addColorStop(0.58, "rgba(255,255,255,0.55)");
    vSpike.addColorStop(1,    "rgba(255,255,255,0)");
    ctx.fillStyle = vSpike;
    ctx.fillRect(cx - 0.8, 0, 1.6, size);

    return new THREE.CanvasTexture(canvas);
  }, [size]);
}

// ─── Star flare sprite ────────────────────────────────────────────────────────
function Flare({
  position,
  scale,
}: {
  position: [number, number, number];
  scale: number;
}) {
  const tex = useFlareTex(512);
  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        map={tex}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        opacity={1}
      />
    </sprite>
  );
}

// ─── The ring + flares ────────────────────────────────────────────────────────
const R = 1.22; // ring radius

function OrbitRing({ mouse }: { mouse: React.MutableRefObject<MousePos> }) {
  const outerRef = useRef<THREE.Group>(null!); // parallax + float
  const spinRef  = useRef<THREE.Group>(null!); // spins around ring's own axis (Z)

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // Spin around the ring's own normal (Z) — this moves the flares around the circumference
    spinRef.current.rotation.z = t * 0.35;
    // Gentle float
    outerRef.current.position.y = Math.sin(t * 0.55) * 0.06;
    // Mouse parallax tilt
    outerRef.current.rotation.x +=
      (-mouse.current.y * 0.18 - outerRef.current.rotation.x) * 0.04;
    outerRef.current.rotation.y +=
      (mouse.current.x * 0.18 - outerRef.current.rotation.y) * 0.04;
  });

  // Flare positions: fixed angles on the ring, carried around by spinRef
  const flares: { angle: number; scale: number }[] = [
    { angle: -1.2, scale: 0.55 },
    { angle: 1.0,  scale: 0.28 },
  ];

  return (
    <group ref={outerRef} position={[1.8, 0.1, 0]}>
      {/* Static tilt — gives the ring its oval silhouette */}
      <group rotation={[-1.15, 0, -0.28]}>
        {/* Spin group — rotates around Z (the ring's own axis) */}
        <group ref={spinRef}>

        {/* ── Fake bloom: 3 concentric rings, brightest → thinnest ── */}
        <mesh>
          <torusGeometry args={[R, 0.022, 32, 256]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={0.06}
            transparent
            opacity={0.07}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <mesh>
          <torusGeometry args={[R, 0.009, 32, 256]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={0.25}
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Main ring — ultra-thin, very bright */}
        <mesh>
          <torusGeometry args={[R, 0.003, 32, 512]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={4}
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Lens flares — children of spinRef so they orbit the ring */}
        {flares.map(({ angle, scale }, i) => {
          const x = R * Math.cos(angle);
          const y = R * Math.sin(angle);
          return (
            <Flare key={i} position={[x, y, 0]} scale={scale} />
          );
        })}

        </group>{/* end spinRef */}
      </group>{/* end tilt */}
    </group>
  );
}

// ─── Scene root ───────────────────────────────────────────────────────────────
function SceneContents({ mouse }: { mouse: React.MutableRefObject<MousePos> }) {
  return (
    <>
      <ambientLight intensity={0} />
      <OrbitRing mouse={mouse} />
    </>
  );
}

// ─── Canvas wrapper ───────────────────────────────────────────────────────────
export default function Scene() {
  const mouse = useRef<MousePos>({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: MouseEvent) => {
    mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  return (
    <Canvas
      camera={{ position: [0, 0, 5.5], fov: 46 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      style={{ position: "absolute", inset: 0 }}
    >
      <SceneContents mouse={mouse} />
    </Canvas>
  );
}
