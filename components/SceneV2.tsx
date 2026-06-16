"use client";

import { useRef, useEffect, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Sparkles, Float } from "@react-three/drei";
import * as THREE from "three";

// ─── Types ────────────────────────────────────────────────────────────────────
interface MousePos {
  x: number;
  y: number;
}

// ─── Centered orbit — a single sleek iridescent (holographic) ring ─────────────
function IridescentOrbit({
  mouse,
}: {
  mouse: React.MutableRefObject<MousePos>;
}) {
  // Outer group: mouse parallax tilt
  const groupRef = useRef<THREE.Group>(null!);
  // Inner group: continuous autonomous rotation
  const rotRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (rotRef.current) {
      // Spin around its own axis — coin-style twirl
      rotRef.current.rotation.y = t * 0.55;
    }

    if (groupRef.current) {
      // Smooth parallax tilt toward normalized mouse position
      groupRef.current.rotation.x +=
        (-mouse.current.y * 0.18 - groupRef.current.rotation.x) * 0.05;
      groupRef.current.rotation.y +=
        (mouse.current.x * 0.18 - groupRef.current.rotation.y) * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={[0, 1.05, 0]}>
      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.3}>
        {/* Slight tilt so the spin reads as a 3D ellipse, not a flat disc */}
        <group rotation={[0.42, 0, 0.12]}>
          <group ref={rotRef}>
            {/* ── The thin iridescent ring ── */}
            <mesh>
              <torusGeometry args={[1.0, 0.072, 96, 420]} />
              <meshPhysicalMaterial
                color="#f4f4f8"
                metalness={0.35}
                roughness={0.1}
                iridescence={1}
                iridescenceIOR={1.8}
                iridescenceThicknessRange={[100, 1200]}
                clearcoat={1}
                clearcoatRoughness={0.06}
                envMapIntensity={2.6}
              />
            </mesh>
          </group>
        </group>
      </Float>

      {/* Subtle atmospheric dust */}
      <Sparkles
        count={30}
        scale={[7, 5, 4]}
        size={1.6}
        speed={0.2}
        opacity={0.4}
        color="#9fb6ff"
      />
    </group>
  );
}

// ─── Scene lights ─────────────────────────────────────────────────────────────
function Lights() {
  return (
    <>
      <ambientLight intensity={0.5} />
      {/* Crisp white key — drives the bright speculars on the ring */}
      <pointLight position={[4, 5, 5]} intensity={80} color="#ffffff" />
      {/* Magenta rim — feeds the rainbow iridescence */}
      <pointLight position={[-5, -2, 3]} intensity={55} color="#ff5fd0" />
      {/* Cyan rim — opposite side of the spectrum */}
      <pointLight position={[5, -3, -3]} intensity={55} color="#3fe0ff" />
      {/* Cool back rim for separation */}
      <pointLight position={[0, 3, -5]} intensity={45} color="#6f7cff" />
    </>
  );
}

// ─── Scene contents (needs Canvas context) ───────────────────────────────────
function SceneContents({ mouse }: { mouse: React.MutableRefObject<MousePos> }) {
  return (
    <>
      <Lights />
      <IridescentOrbit mouse={mouse} />
      <Environment preset="studio" />
    </>
  );
}

// ─── Exported Canvas wrapper ──────────────────────────────────────────────────
export default function SceneV2() {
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
      camera={{ position: [0, 0, 5.2], fov: 45 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      style={{ position: "absolute", inset: 0 }}
    >
      <SceneContents mouse={mouse} />
    </Canvas>
  );
}
