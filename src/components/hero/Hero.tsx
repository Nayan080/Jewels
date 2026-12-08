"use client";

import { useEffect, useRef } from "react";
import { brand } from "@/config/brand";
import { gsap } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/lenis";
import { LazySceneCanvas } from "@/components/three/LazySceneCanvas";
import { MagneticButton } from "@/components/ui/MagneticButton";

/** Splits the tagline into sentences and italicises the final word of each. */
function taglineLines(tagline: string) {
  return tagline
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean)
    .map((line) => {
      const words = line.trim().split(" ");
      const last = words.pop() ?? "";
      return { lead: words.join(" "), accent: last };
    });
}

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const lines = taglineLines(brand.tagline);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.25 });
        tl.from("[data-hero-line]", { yPercent: 115, rotate: 2, duration: 1.6, stagger: 0.12 })
          .from("[data-hero-fade]", { autoAlpha: 0, y: 18, duration: 1.2, stagger: 0.08 }, "-=1.1")
          .from("[data-hero-rule]", { scaleX: 0, transformOrigin: "left center", duration: 1.4 }, "-=1.2");
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from("[data-hero-line], [data-hero-fade]", { autoAlpha: 0, duration: 0.6 });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="top"
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-obsidian text-ivory"
      aria-labelledby="hero-title"
    >
      <LazySceneCanvas mode="hero" className="absolute inset-0" />

      {/* Editorial overlay */}
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-6 pb-16 md:justify-center md:px-12 md:pb-0">
        <p data-hero-fade className="eyebrow mb-6 text-champagne">
          {brand.ateliers} — Collection N°7
        </p>
        <h1 id="hero-title" className="font-display text-[15vw] font-light leading-[0.86] tracking-[-0.035em] md:text-[8.6vw] xl:text-[132px]">
          {lines.map((l, i) => (
            <span key={i} className="block overflow-hidden pb-[0.06em]">
              <span data-hero-line className="block will-change-transform">
                {l.lead && <>{l.lead} </>}
                <em className="font-normal italic text-champagne-soft">{l.accent}</em>
              </span>
            </span>
          ))}
        </h1>
        <span data-hero-rule className="mt-8 block h-px w-40 bg-champagne/70" />
        <p data-hero-fade className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/70">
          {brand.description}
        </p>
        <div data-hero-fade className="pointer-events-auto mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <MagneticButton
            onClick={() => scrollToTarget("#collection")}
            className="group relative overflow-hidden whitespace-nowrap rounded-full border border-champagne/70 px-8 py-4 text-[11px] font-medium uppercase tracking-[0.28em] text-ivory transition-colors duration-500 hover:text-obsidian"
          >
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-champagne transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-y-100" />
            <span className="relative">Explore Collection</span>
          </MagneticButton>
          <button
            onClick={() => scrollToTarget("#craft")}
            className="link-underline whitespace-nowrap text-[11px] uppercase tracking-[0.28em] text-ivory/70 hover:text-ivory"
          >
            The Craft
          </button>
        </div>
      </div>

      <div data-hero-fade className="pointer-events-none absolute bottom-8 right-6 z-10 hidden items-center gap-3 md:right-12 md:flex">
        <span className="eyebrow text-ivory/50">Scroll</span>
        <span className="scroll-cue relative block h-12 w-px overflow-hidden bg-ivory/15" />
      </div>
    </section>
  );
}
