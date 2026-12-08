"use client";

import { useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { Jewel } from "./Jewel";
import { Studio } from "./Studio";
import { CausticBackdrop } from "./CausticBackdrop";
import { pointer } from "@/lib/pointer";

export type StageMode = "hero" | "dissection";

interface Props {
  mode: StageMode;
  /** 0..1 scroll progress, only used in dissection mode. */
  progressRef?: RefObject<number>;
  reducedMotion?: boolean;
  modelUrl?: string;
}

/* Camera choreography for the three craftsmanship beats. */
const beats: { t: number; pos: THREE.Vector3; look: THREE.Vector3 }[] = [
  { t: 0.0, pos: new THREE.Vector3(0, 0.3, 6.2), look: new THREE.Vector3(0, 0.15, 0) },
  { t: 0.3, pos: new THREE.Vector3(0.7, 2.35, 2.1), look: new THREE.Vector3(0, 1.45, 0) }, // facets
  { t: 0.63, pos: new THREE.Vector3(2.7, -0.2, 1.7), look: new THREE.Vector3(0.95, -0.35, 0) }, // plating
  { t: 0.95, pos: new THREE.Vector3(-1.1, -2.3, 2.6), look: new THREE.Vector3(0, -0.85, 0) }, // comfort / clasp
];

const smooth = (x: number) => x * x * (3 - 2 * x);

function sampleBeats(p: number, outPos: THREE.Vector3, outLook: THREE.Vector3) {
  const clamped = THREE.MathUtils.clamp(p, 0, 1);
  for (let i = 0; i < beats.length - 1; i++) {
    const a = beats[i];
    const b = beats[i + 1];
    if (clamped <= b.t || i === beats.length - 2) {
      const local = smooth(THREE.MathUtils.clamp((clamped - a.t) / (b.t - a.t), 0, 1));
      outPos.lerpVectors(a.pos, b.pos, local);
      outLook.lerpVectors(a.look, b.look, local);
      return;
    }
  }
}

export function JewelStage({ mode, progressRef, reducedMotion = false, modelUrl }: Props) {
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const viewport = useThree((s) => s.viewport);
  const camera = useThree((s) => s.camera);
  const look = useRef(new THREE.Vector3(0, 0.15, 0));
  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());

  const wide = viewport.aspect > 1.1;
  // Desktop: piece sits right of the headline. Portrait: it floats above the copy.
  const heroOffset: [number, number, number] = wide ? [viewport.width * 0.17, -0.15, 0] : [0, viewport.height * 0.2, 0];
  const lowPower = !wide;

  useFrame((state, delta) => {
    const k = 1 - Math.exp(-delta * 4);

    // Parallax tilt toward the cursor.
    if (tilt.current && !reducedMotion) {
      tilt.current.rotation.x += (-pointer.y * 0.22 - tilt.current.rotation.x) * k;
      tilt.current.rotation.y += (pointer.x * 0.35 - tilt.current.rotation.y) * k;
    }

    // Slow showroom sway in the hero, always keeping a three-quarter view.
    if (spin.current && mode === "hero") {
      const t = state.clock.elapsedTime;
      spin.current.rotation.y = reducedMotion ? 0.5 : 0.5 + Math.sin(t * 0.35) * 0.45;
      spin.current.rotation.x = 0.12;
    }

    if (mode === "dissection") {
      sampleBeats(progressRef?.current ?? 0, targetPos.current, targetLook.current);
      camera.position.lerp(targetPos.current, reducedMotion ? 1 : k);
      look.current.lerp(targetLook.current, reducedMotion ? 1 : k);
      camera.lookAt(look.current);
    } else {
      state.camera.lookAt(0, 0.1, 0);
    }
  });

  const piece = (
    <group ref={tilt}>
      <group ref={spin}>
        <Jewel modelUrl={modelUrl} lowPower={lowPower} />
      </group>
    </group>
  );

  return (
    <>
      <CausticBackdrop intensity={mode === "hero" ? 1 : 0.55} />
      <Studio />
      <group position={mode === "hero" ? heroOffset : [0, 0, 0]} scale={mode === "hero" ? (wide ? 0.82 : 0.52) : 1}>
        {mode === "hero" && !reducedMotion ? (
          <Float speed={1.4} rotationIntensity={0.35} floatIntensity={0.6} floatingRange={[-0.08, 0.08]}>
            {piece}
          </Float>
        ) : (
          piece
        )}
        {!reducedMotion && (
          <Sparkles count={mode === "hero" ? 36 : 18} scale={[4, 4, 3]} size={2.2} speed={0.25} opacity={0.55} color="#E9CF7A" />
        )}
      </group>
    </>
  );
}
