"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { pointer } from "@/lib/pointer";

/**
 * Self-contained studio lighting: no HDR downloads, just Lightformers baked into
 * an environment map, plus a key light that glides with the cursor.
 */
export function Studio({ shadowY = -1.45 }: { shadowY?: number }) {
  const key = useRef<THREE.SpotLight>(null);
  const rim = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-delta * 3);
    if (key.current) {
      key.current.position.x += (pointer.x * 5 - key.current.position.x) * k;
      key.current.position.y += (2.5 + pointer.y * 3 - key.current.position.y) * k;
    }
    if (rim.current) {
      rim.current.position.x += (-pointer.x * 3 - rim.current.position.x) * k;
    }
  });

  return (
    <>
      <ambientLight intensity={0.15} />
      <spotLight
        ref={key}
        position={[0, 2.5, 5]}
        angle={0.45}
        penumbra={0.9}
        intensity={60}
        distance={20}
        decay={2}
        color="#FFF4DC"
      />
      <pointLight ref={rim} position={[0, 1.5, -3]} intensity={18} distance={10} decay={2} color="#F3D48A" />

      <Environment resolution={128} frames={1}>
        <color attach="background" args={["#0B0A09"]} />
        {/* Overhead softbox */}
        <Lightformer form="rect" intensity={2.4} position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
        {/* Side strips for long specular lines on the band */}
        <Lightformer form="rect" intensity={3} color="#FFF1D0" position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[10, 0.6, 1]} />
        <Lightformer form="rect" intensity={3} color="#FFF1D0" position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[10, 0.6, 1]} />
        {/* Ring light in front for the gem's fire */}
        <Lightformer form="ring" intensity={4} position={[0, 1, 6]} scale={2.5} />
        {/* Warm floor bounce */}
        <Lightformer form="rect" intensity={0.8} color="#D4AF37" position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
      </Environment>

      {/* Baked once: re-rendering the shadow every frame is a full extra scene pass. */}
      <ContactShadows frames={1} position={[0, shadowY, 0]} opacity={0.55} scale={6} blur={2.6} far={3} resolution={256} color="#000000" />
    </>
  );
}
