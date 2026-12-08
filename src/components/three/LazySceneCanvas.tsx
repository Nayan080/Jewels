"use client";

import dynamic from "next/dynamic";

/** Client-only canvas: WebGL never runs during server rendering. */
export const LazySceneCanvas = dynamic(() => import("./SceneCanvas"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-obsidian" />,
});
