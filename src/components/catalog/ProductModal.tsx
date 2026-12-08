"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { getProduct, platingPalette, platings, type Plating, type Product } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { Flip, gsap } from "@/lib/gsap";
import { lockScroll, unlockScroll } from "@/lib/lenis";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { useStore } from "@/store/StoreProvider";
import { JewelArt } from "./JewelArt";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { WishlistButton } from "@/components/ui/WishlistButton";

type Tab = "facets" | "plating" | "comfort";
const tabs: { id: Tab; label: string; origin: string }[] = [
  { id: "facets", label: "Facet Clarity", origin: "50% 38%" },
  { id: "plating", label: "18K Plating", origin: "28% 62%" },
  { id: "comfort", label: "Comfort", origin: "50% 78%" },
];

/** Full-screen product detail view, expanded from its card with GSAP Flip. */
export function ProductModal() {
  const { active, closeProduct } = useStore();
  const product = active ? getProduct(active.id) : undefined;
  if (!active || !product) return null;
  return <ProductDetail key={product.id} product={product} flipState={active.flipState} onClose={closeProduct} />;
}

function ProductDetail({
  product,
  flipState,
  onClose,
}: {
  product: Product;
  flipState: Flip.FlipState | null;
  onClose: () => void;
}) {
  const { addToCart, setCartOpen, openProduct } = useStore();
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [plating, setPlating] = useState<Plating>("18K Gold");
  const [size, setSize] = useState<string | undefined>(product.sizes?.[Math.floor((product.sizes.length - 1) / 2)]);
  const [tab, setTab] = useState<Tab>("facets");
  const [added, setAdded] = useState(false);
  const closing = useRef(false);

  // Shared-element expansion from the card, then the editorial content settles in.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const art = artRef.current;
    if (!root || !art) return;
    const ctx = gsap.context(() => {
      const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.fromTo("[data-backdrop]", { autoAlpha: 0 }, { autoAlpha: 1, duration: motionOk ? 0.6 : 0.3 });
      if (motionOk && flipState) {
        Flip.from(flipState, { targets: art, duration: 0.95, ease: "expo.inOut", absolute: true, scale: true, zIndex: 80 });
      } else {
        gsap.fromTo(art, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 });
      }
      gsap.fromTo(
        "[data-detail]",
        { autoAlpha: 0, y: motionOk ? 28 : 0 },
        { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out", stagger: 0.05, delay: motionOk ? 0.45 : 0 },
      );
    }, root);
    return () => ctx.revert();
  }, [flipState]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const root = rootRef.current;
    if (!root) return onClose();
    gsap.to(root, { autoAlpha: 0, duration: 0.45, ease: "power2.inOut", onComplete: onClose });
  }, [onClose]);

  useEffect(() => {
    lockScroll();
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlockScroll();
    };
  }, [close]);

  const onAdd = () => {
    addToCart(product.id, plating, size);
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      setCartOpen(true);
    }, 650);
  };

  const pairs = product.pairWith.map(getProduct).filter((p): p is Product => Boolean(p));
  const activeTab = tabs.find((t) => t.id === tab)!;

  return (
    <div ref={rootRef} className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-labelledby="pdp-title">
      <div data-backdrop className="absolute inset-0 bg-ivory" />

      <div data-lenis-prevent className="relative h-full overflow-y-auto overscroll-contain">
        <div className="mx-auto grid min-h-full max-w-[1440px] lg:grid-cols-2">
          {/* Visual column */}
          <div className="relative flex items-center justify-center px-6 pb-6 pt-24 lg:sticky lg:top-0 lg:h-[100svh] lg:px-12 lg:py-12">
            <div
              ref={artRef}
              data-flip-id={`art-${product.id}`}
              className="relative aspect-[4/5] w-full max-w-[560px] overflow-hidden border border-champagne/50 bg-ivory"
            >
              <JewelArt product={product} plating={plating} className="h-full w-full" />
              <span className="pointer-events-none absolute inset-3 border border-champagne/25" />
            </div>
          </div>

          {/* Editorial column */}
          <div className="px-6 pb-24 lg:px-12 lg:pt-28">
            <div data-detail className="flex items-center justify-between">
              <p className="eyebrow text-champagne-deep">{product.category}</p>
              <WishlistButton productId={product.id} />
            </div>
            <h2 data-detail id="pdp-title" className="mt-4 font-display text-5xl font-light leading-[0.95] tracking-[-0.025em] text-obsidian md:text-7xl">
              {product.name}
            </h2>
            <p data-detail className="mt-5 font-display text-xl italic text-charcoal/80">
              {product.tagline}
            </p>
            <p data-detail className="mt-6 text-2xl tabular-nums text-obsidian">
              {formatPrice(product.price)}
              <span className="ml-3 text-xs uppercase tracking-[0.2em] text-charcoal/50">incl. taxes</span>
            </p>
            <p data-detail className="mt-6 max-w-lg text-sm leading-relaxed text-charcoal/80">
              {product.description}
            </p>

            {/* Plating */}
            <div data-detail className="mt-10 border-t border-warmstone pt-6">
              <p className="eyebrow text-charcoal/60">
                Plating — <span className="text-obsidian">{plating}</span>
              </p>
              <div className="mt-4 flex gap-3">
                {platings.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPlating(p)}
                    aria-pressed={plating === p}
                    aria-label={p}
                    className={`relative h-11 w-11 rounded-full border transition-colors ${
                      plating === p ? "border-obsidian" : "border-warmstone hover:border-champagne"
                    }`}
                  >
                    <span
                      className="absolute inset-[5px] rounded-full"
                      style={{
                        background: `linear-gradient(135deg, ${platingPalette[p].light}, ${platingPalette[p].mid} 50%, ${platingPalette[p].deep})`,
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            {product.sizes && (
              <div data-detail className="mt-8">
                <p className="eyebrow text-charcoal/60">
                  {product.category === "Rings" ? "Ring size (US)" : "Bangle size"} — <span className="text-obsidian">{size}</span>
                </p>
                <LayoutGroup id={`size-${product.id}`}>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        aria-pressed={size === s}
                        className={`relative h-11 min-w-11 rounded-full border px-3 text-sm transition-colors ${
                          size === s ? "border-transparent text-ivory" : "border-warmstone text-charcoal hover:border-champagne"
                        }`}
                      >
                        {size === s && (
                          <motion.span
                            layoutId="size-pill"
                            className="absolute inset-0 rounded-full bg-obsidian"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          />
                        )}
                        <span className="relative">{s}</span>
                      </button>
                    ))}
                  </div>
                </LayoutGroup>
              </div>
            )}

            <div data-detail className="mt-10 flex items-center gap-4">
              <MagneticButton
                onClick={onAdd}
                strength={0.2}
                className="group relative flex-1 overflow-hidden rounded-full bg-obsidian px-8 py-5 text-[11px] font-medium uppercase tracking-[0.3em] text-ivory"
              >
                <span className="absolute inset-0 origin-left scale-x-0 bg-champagne transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-x-100" />
                <span className="relative transition-colors duration-500 group-hover:text-obsidian">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={added ? "added" : "add"}
                      initial={{ y: 12, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -12, opacity: 0 }}
                      className="inline-block"
                    >
                      {added ? "Added to your bag" : `Add to bag — ${formatPrice(product.price)}`}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </MagneticButton>
            </div>
            <p data-detail className="mt-4 text-xs text-charcoal/55">
              Complimentary gift box · Free returns within 14 days · {product.weight}
            </p>

            {/* Close-up clarity tabs */}
            <div data-detail className="mt-14 border-t border-warmstone pt-8">
              <p className="eyebrow text-charcoal/60">Close-up clarity</p>
              <LayoutGroup id={`tabs-${product.id}`}>
                <div role="tablist" className="mt-4 flex gap-6 border-b border-warmstone">
                  {tabs.map((t) => (
                    <button
                      key={t.id}
                      role="tab"
                      aria-selected={tab === t.id}
                      onClick={() => setTab(t.id)}
                      className={`relative pb-3 text-[11px] uppercase tracking-[0.22em] transition-colors ${
                        tab === t.id ? "text-obsidian" : "text-charcoal/50 hover:text-charcoal"
                      }`}
                    >
                      {t.label}
                      {tab === t.id && (
                        <motion.span layoutId="tab-underline" className="absolute inset-x-0 -bottom-px h-px bg-champagne" />
                      )}
                    </button>
                  ))}
                </div>
              </LayoutGroup>
              <div className="mt-6 grid gap-6 sm:grid-cols-[180px_1fr] sm:items-center">
                <div className="relative aspect-square overflow-hidden rounded-full border border-champagne/50 bg-ivory">
                  <div
                    className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
                    style={{ transform: `scale(${reduced ? 1.8 : 2.4})`, transformOrigin: activeTab.origin }}
                  >
                    <JewelArt product={product} plating={plating} className="h-full w-full" />
                  </div>
                </div>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={tab}
                    initial={{ opacity: 0, y: reduced ? 0 : 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduced ? 0 : -8 }}
                    transition={{ duration: 0.35 }}
                    className="font-display text-2xl font-light leading-snug text-obsidian"
                  >
                    {product.closeUps[tab]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* Pair it with */}
            {pairs.length > 0 && (
              <div data-detail className="mt-14 border-t border-warmstone pt-8">
                <p className="eyebrow text-charcoal/60">Pair it with</p>
                <div className="mt-5 grid grid-cols-2 gap-5">
                  {pairs.map((p) => (
                    <button key={p.id} onClick={() => openProduct(p.id, null)} className="group text-left">
                      <div className="aspect-[4/5] overflow-hidden border border-warmstone transition-colors group-hover:border-champagne">
                        <JewelArt product={p} className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
                      </div>
                      <p className="mt-3 font-display text-lg text-obsidian">{p.name}</p>
                      <p className="text-xs tabular-nums text-charcoal/60">{formatPrice(p.price)}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        ref={closeRef}
        onClick={close}
        aria-label="Close product details"
        className="fixed right-5 top-5 z-[90] grid h-12 w-12 place-items-center rounded-full border border-warmstone bg-ivory/80 backdrop-blur transition-colors hover:border-champagne md:right-8 md:top-8"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#0B0A09" strokeWidth={1.3}>
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
    </div>
  );
}
