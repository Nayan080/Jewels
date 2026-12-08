"use client";

import { Suspense, useEffect, useRef, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { JewelStage, type StageMode } from "./JewelStage";
import { useInView, usePrefersReducedMotion } from "@/lib/hooks";
import { listenPointer } from "@/lib/pointer";

interface Props {
  mode: StageMode;
  progressRef?: RefObject<number>;
  modelUrl?: string;
  className?: string;
}

/**
 * WebGL canvas with performance guardrails:
 * - DPR capped at 1.5
 * - rendering paused while the canvas is off-screen (IntersectionObserver)
 */
export default function SceneCanvas({ mode, progressRef, modelUrl, className }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, "100px");
  const reduced = usePrefersReducedMotion();

  useEffect(() => listenPointer(), []);

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0.3, 6.2], fov: 34, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl }) => gl.setClearColor("#0B0A09")}
      >
        <Suspense fallback={null}>
          <JewelStage mode={mode} progressRef={progressRef} reducedMotion={reduced} modelUrl={modelUrl} />
        </Suspense>
      </Canvas>
    </div>
  );
}
