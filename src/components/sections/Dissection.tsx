"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { LazySceneCanvas } from "@/components/three/LazySceneCanvas";

const beats = [
  {
    no: "01",
    title: "Hand-Cut Facet Clarity",
    body: "Each centre stone is cut to 57 facets and polished by hand, so light enters, folds and returns as fire.",
    stat: "57",
    statLabel: "facets",
    side: "left" as const,
  },
  {
    no: "02",
    title: "18K Anti-Tarnish Micro-Plating",
    body: "Three microns of 18K gold, sealed with a clear e-coat that resists water, perfume and everyday wear.",
    stat: "3µ",
    statLabel: "18K layer",
    side: "right" as const,
  },
  {
    no: "03",
    title: "Featherweight Clasp Ergonomics",
    body: "A comfort-fit shank and balanced, featherweight clasps that you forget you are wearing.",
    stat: "3.8g",
    statLabel: "total weight",
    side: "left" as const,
  },
];

export function Dissection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        progressRef.current = 0;
        const callouts = gsap.utils.toArray<HTMLElement>("[data-beat]");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: "+=260%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            onUpdate: (self) => {
              progressRef.current = self.progress;
            },
          },
        });

        gsap.set(callouts, { autoAlpha: 0, y: 40 });
        tl.to("[data-intro]", { autoAlpha: 0, y: -30, duration: 0.1 }, 0.05);
        tl.to("[data-rail-fill]", { scaleY: 1, duration: 1 }, 0);

        const windows: [number, number][] = [
          [0.16, 0.44],
          [0.5, 0.77],
          [0.83, 1.01],
        ];
        callouts.forEach((el, i) => {
          const [start, end] = windows[i];
          tl.to(el, { autoAlpha: 1, y: 0, duration: 0.07, ease: "power2.out" }, start);
          el.querySelectorAll("[data-beat-line]").forEach((line, j) => {
            tl.fromTo(line, { yPercent: 110 }, { yPercent: 0, duration: 0.08, ease: "power3.out" }, start + 0.01 * j);
          });
          if (end < 1) tl.to(el, { autoAlpha: 0, y: -40, duration: 0.06, ease: "power2.in" }, end - 0.06);
          tl.to(`[data-dot="${i}"]`, { backgroundColor: "#D4AF37", scale: 1.4, duration: 0.03 }, start);
        });
        // Pad the timeline to exactly 1 so tween positions match scroll progress.
        tl.set({}, {}, 1);

        return () => {
          progressRef.current = 0;
        };
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        // No pinning or camera choreography: a calm static layout with fades.
        progressRef.current = 0.3;
        gsap.from("[data-beat]", {
          autoAlpha: 0,
          duration: 0.6,
          stagger: 0.15,
          scrollTrigger: { trigger: section, start: "top 70%" },
        });
      });
    }, section);

    // Fonts and the canvas can change layout; refresh measurements once loaded.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} id="craft" className="relative bg-obsidian text-ivory" aria-labelledby="craft-title">
      <div ref={stageRef} className={reduced ? "relative" : "relative h-[100svh] overflow-hidden"}>
        <LazySceneCanvas
          mode="dissection"
          progressRef={progressRef}
          className={reduced ? "relative h-[70svh] w-full" : "absolute inset-0"}
        />

        <div data-intro className={reduced ? "px-6 pt-12 md:px-12" : "pointer-events-none absolute left-6 top-24 z-10 md:left-12 md:top-28"}>
          <p className="eyebrow text-champagne">The Craft, Dissected</p>
          <h2 id="craft-title" className="mt-4 max-w-md font-display text-5xl font-light leading-[0.95] tracking-[-0.02em] md:text-6xl">
            Three details you feel <em className="italic text-champagne-soft">before</em> you see.
          </h2>
        </div>

        <div className={reduced ? "grid gap-10 px-6 py-16 md:grid-cols-3 md:px-12" : "pointer-events-none absolute inset-0 z-10"}>
          {beats.map((b, i) => (
            <article
              key={b.no}
              data-beat
              className={
                reduced
                  ? "border-t border-champagne/30 pt-6"
                  : `absolute bottom-16 w-[min(88vw,380px)] md:bottom-auto md:top-1/2 md:-translate-y-1/2 ${
                      b.side === "left" ? "left-6 md:left-12" : "right-6 md:right-24"
                    }`
              }
            >
              <div className="flex items-baseline gap-4 border-b border-champagne/40 pb-4">
                <span className="font-display text-sm italic text-champagne">{b.no}</span>
                <span className="eyebrow text-ivory/60">Beat {i + 1} of 3</span>
              </div>
              <h3 className="mt-5 overflow-hidden font-display text-4xl font-light leading-[1] tracking-[-0.015em] md:text-[44px]">
                <span data-beat-line className="block">
                  {b.title}
                </span>
              </h3>
              <p className="mt-4 overflow-hidden text-sm leading-relaxed text-ivory/70">
                <span data-beat-line className="block">
                  {b.body}
                </span>
              </p>
              <p className="mt-6 flex items-baseline gap-3">
                <span className="font-display text-5xl font-light text-champagne">{b.stat}</span>
                <span className="eyebrow text-ivory/50">{b.statLabel}</span>
              </p>
            </article>
          ))}
        </div>

        {!reduced && (
          <div className="pointer-events-none absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 items-center gap-4 md:flex md:right-10">
            <div className="relative h-48 w-px bg-ivory/15">
              <span data-rail-fill className="absolute inset-0 origin-top scale-y-0 bg-champagne" />
              {beats.map((_, i) => (
                <span
                  key={i}
                  data-dot={i}
                  className="absolute -left-[3px] h-[7px] w-[7px] rounded-full border border-champagne/60 bg-obsidian"
                  style={{ top: `${[30, 63, 95][i]}%` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
