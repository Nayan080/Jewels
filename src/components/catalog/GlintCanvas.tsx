"use client";

import { useEffect, useRef, type RefObject } from "react";
import { glintFragment } from "@/shaders/glint";
import { createFullscreenProgram, fitCanvas } from "@/lib/rawGl";

interface Props {
  /** Normalised cursor position inside the card (0..1), updated by the parent. */
  mouseRef: RefObject<{ x: number; y: number }>;
  active: boolean;
}

/**
 * Paints the metallic glint sweep over a card. Mounted only while a card is
 * hovered, so at most one small WebGL context is alive at a time.
 */
export function GlintCanvas({ mouseRef, active }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const prog = createFullscreenProgram(host, glintFragment, { alpha: true, premultipliedAlpha: true });
    if (!prog) return;
    const { gl, canvas } = prog;

    const uMouse = prog.uniform("uMouse");
    const uRes = prog.uniform("uResolution");
    const uTime = prog.uniform("uTime");
    const uStrength = prog.uniform("uStrength");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let raf = 0;
    let strength = 0;
    const smooth = { x: mouseRef.current?.x ?? 0.5, y: mouseRef.current?.y ?? 0.5 };
    const start = performance.now();
    const scale = Math.min(window.devicePixelRatio || 1, 1.25);

    const frame = () => {
      if (fitCanvas(canvas, scale)) gl.viewport(0, 0, canvas.width, canvas.height);
      strength += ((activeRef.current ? 1 : 0) - strength) * 0.12;
      const m = mouseRef.current ?? { x: 0.5, y: 0.5 };
      smooth.x += (m.x - smooth.x) * 0.18;
      smooth.y += (m.y - smooth.y) * 0.18;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uMouse, smooth.x, smooth.y);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (performance.now() - start) / 1000);
      gl.uniform1f(uStrength, strength);
      prog.draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      prog.dispose();
    };
  }, [mouseRef]);

  return <div ref={hostRef} className="pointer-events-none absolute inset-0 mix-blend-screen" aria-hidden="true" />;
}
