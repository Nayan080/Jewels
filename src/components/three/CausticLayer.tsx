"use client";

import { useEffect, useRef } from "react";
import { causticFragment } from "@/shaders/caustics";
import { createFullscreenProgram, fitCanvas } from "@/lib/rawGl";
import { pointer } from "@/lib/pointer";

interface Props {
  /** Only animates while true (the parent pauses it off-screen). */
  active: boolean;
  intensity?: number;
  reducedMotion?: boolean;
}

/** Render scale relative to CSS pixels: the shimmer is soft, so half resolution is invisible. */
const SCALE = 0.5;
const FRAME_MS = 1000 / 30;

/** Golden caustic shimmer on its own lightweight canvas behind the 3D scene. */
export function CausticLayer({ active, intensity = 1, reducedMotion = false }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const prog = createFullscreenProgram(host, causticFragment, { alpha: false });
    if (!prog) return;
    const { gl, canvas } = prog;
    canvas.style.imageRendering = "auto";

    const uTime = prog.uniform("uTime");
    const uMouse = prog.uniform("uMouse");
    const uRes = prog.uniform("uResolution");
    const uIntensity = prog.uniform("uIntensity");
    gl.uniform3f(prog.uniform("uBase"), 11 / 255, 10 / 255, 9 / 255);
    gl.uniform3f(prog.uniform("uGold"), 212 / 255, 175 / 255, 55 / 255);
    gl.uniform1f(uIntensity, intensity);

    const mouse = { x: 0, y: 0 };
    let time = 0;
    let last = performance.now();
    let lastDraw = 0;
    let raf = 0;

    const draw = () => {
      if (fitCanvas(canvas, SCALE)) gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      prog.draw();
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!activeRef.current) return;
      if (now - lastDraw < FRAME_MS) return;
      lastDraw = now;
      time += reducedMotion ? 0 : dt * 2;
      mouse.x += (pointer.x - mouse.x) * 0.08;
      mouse.y += (pointer.y - mouse.y) * 0.08;
      draw();
    };

    draw();
    if (!reducedMotion) raf = requestAnimationFrame(frame);
    const onResize = () => draw();
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      prog.dispose();
    };
  }, [intensity, reducedMotion]);

  return <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />;
}
