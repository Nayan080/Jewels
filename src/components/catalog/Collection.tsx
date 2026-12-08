"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { categories, products } from "@/data/products";
import { Flip, gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { useStore, type Filter } from "@/store/StoreProvider";
import { ProductCard } from "./ProductCard";

const filters: Filter[] = ["All", ...categories];

export function Collection() {
  const { filter, setFilter } = useStore();
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState<Filter>(filter);
  const gridRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  // Capture card positions before the grid re-renders with the new filter.
  useEffect(() => {
    if (filter === shown) return;
    if (!reduced && gridRef.current) {
      flipState.current = Flip.getState(gridRef.current.querySelectorAll("[data-card]"));
    }
    setShown(filter);
  }, [filter, shown, reduced]);

  // GSAP Flip: glide cards to their new places, fade newcomers in.
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state || !gridRef.current) return;
    flipState.current = null;
    const ctx = gsap.context(() => {
      Flip.from(state, {
        targets: gridRef.current!.querySelectorAll("[data-card]"),
        duration: 0.8,
        ease: "power3.inOut",
        scale: true,
        absolute: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.05, delay: 0.2 }),
      });
    }, gridRef);
    return () => ctx.revert();
  }, [shown]);

  // Masked headline reveal.
  useEffect(() => {
    const head = headRef.current;
    if (!head) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-line]", {
          yPercent: 110,
          duration: 1.3,
          ease: "expo.out",
          stagger: 0.1,
          scrollTrigger: { trigger: head, start: "top 80%" },
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from("[data-line]", { autoAlpha: 0, duration: 0.6, scrollTrigger: { trigger: head, start: "top 85%" } });
      });
    }, head);
    return () => ctx.revert();
  }, []);

  const visible = shown === "All" ? products : products.filter((p) => p.category === shown);

  return (
    <section id="collection" data-header-theme="light" className="relative bg-ivory py-28 text-charcoal md:py-40" aria-labelledby="collection-title">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div ref={headRef} className="grid gap-10 border-b border-warmstone pb-14 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div>
            <p className="eyebrow text-champagne-deep">The Collection</p>
            <h2 id="collection-title" className="mt-5 font-display text-[13vw] font-light leading-[0.9] tracking-[-0.03em] text-obsidian md:text-[88px]">
              <span className="block overflow-hidden pb-[0.05em]">
                <span data-line className="block">
                  An editorial
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.05em]">
                <span data-line className="block">
                  of <em className="italic text-champagne-deep">light.</em>
                </span>
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-charcoal/75 md:justify-self-end">
            Each piece is photographed by our studio lights in your browser. Hover to bring out the metal; move the loupe to
            inspect every facet. Select a piece to open its atelier notes.
          </p>
        </div>

        <LayoutGroup id="filters">
          <div role="tablist" aria-label="Filter by category" className="no-scrollbar -mx-6 mt-10 flex gap-2 overflow-x-auto px-6 md:mx-0 md:flex-wrap md:px-0">
            {filters.map((f) => {
              const active = filter === f;
              const count = f === "All" ? products.length : products.filter((p) => p.category === f).length;
              return (
                <button
                  key={f}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f)}
                  className={`relative shrink-0 rounded-full border px-5 py-2.5 text-[11px] uppercase tracking-[0.22em] transition-colors duration-300 ${
                    active ? "border-transparent text-ivory" : "border-warmstone text-charcoal/70 hover:border-champagne hover:text-obsidian"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="filter-pill"
                      className="absolute inset-0 rounded-full bg-obsidian"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">
                    {f}
                    <sup className={`ml-1.5 text-[9px] ${active ? "text-champagne" : "text-charcoal/40"}`}>{count}</sup>
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        <div ref={gridRef} className="mt-14 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-12">
          {visible.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
