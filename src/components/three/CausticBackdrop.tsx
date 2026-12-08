"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { causticFragment, causticVertex } from "@/shaders/caustics";
import { pointer } from "@/lib/pointer";

interface Props {
  intensity?: number;
}

/** Full-screen GLSL caustic shimmer rendered behind everything else in the scene. */
export function CausticBackdrop({ intensity = 1 }: Props) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uIntensity: { value: intensity },
      uBase: { value: new THREE.Color("#0B0A09") },
      uGold: { value: new THREE.Color("#D4AF37") },
    }),
    // Created once; intensity is synced every frame below.
    [],
  );

  useFrame((_, delta) => {
    const m = matRef.current;
    if (!m) return;
    m.uniforms.uTime.value += Math.min(delta, 0.05);
    const mouse = m.uniforms.uMouse.value as THREE.Vector2;
    mouse.x += (pointer.x - mouse.x) * 0.05;
    mouse.y += (pointer.y - mouse.y) * 0.05;
    (m.uniforms.uResolution.value as THREE.Vector2).set(size.width * dpr, size.height * dpr);
    m.uniforms.uIntensity.value = intensity;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-1000}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={causticVertex}
        fragmentShader={causticFragment}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}
