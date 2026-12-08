"use client";

import { Suspense, useEffect, useRef, useState, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { JewelStage, type StageMode } from "./JewelStage";
import { CausticLayer } from "./CausticLayer";
import { useInView, usePrefersReducedMotion } from "@/lib/hooks";
import { listenPointer } from "@/lib/pointer";

interface Props {
  mode: StageMode;
  progressRef?: RefObject<number>;
  modelUrl?: string;
  className?: string;
}

/**
 * WebGL stage with performance guardrails:
 * - DPR starts at most 1.5 and steps down automatically if the frame rate drops
 * - rendering stops completely while the stage is off-screen (IntersectionObserver)
 * - the caustic backdrop runs on its own half-resolution canvas at 30 fps
 */
export default function SceneCanvas({ mode, progressRef, modelUrl, className }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, "0px");
  const reduced = usePrefersReducedMotion();
  const [maxDpr, setMaxDpr] = useState(1.5);
  const [quality, setQuality] = useState<"high" | "low">("high");

  useEffect(() => {
    listenPointer();
    // Small or touch screens start on the lighter profile.
    if (window.matchMedia("(max-width: 768px), (pointer: coarse)").matches) {
      setMaxDpr(1.25);
      setQuality("low");
    }
  }, []);

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <CausticLayer active={inView} intensity={mode === "hero" ? 1 : 0.55} reducedMotion={reduced} />
      <Canvas
        className="!absolute inset-0"
        dpr={[1, maxDpr]}
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0.3, 6.2], fov: 34, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <PerformanceMonitor
          onDecline={() => {
            setMaxDpr(1);
            setQuality("low");
          }}
          flipflops={2}
        />
        <Suspense fallback={null}>
          <JewelStage mode={mode} progressRef={progressRef} reducedMotion={reduced} modelUrl={modelUrl} lowPower={quality === "low"} />
        </Suspense>
      </Canvas>
    </div>
  );
}
