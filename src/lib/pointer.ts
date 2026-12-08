"use client";

/**
 * Window-level normalised pointer (-1..1), shared by every WebGL scene so the
 * key light follows the cursor even when UI overlays sit above the canvas.
 */
export const pointer = { x: 0, y: 0 };

let listening = false;

export function listenPointer() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true },
  );
}
