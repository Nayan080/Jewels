"use client";

import { useRef, useState } from "react";
import type { Product } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { Flip } from "@/lib/gsap";
import { useFinePointer } from "@/lib/hooks";
import { useStore } from "@/store/StoreProvider";
import { JewelArt } from "./JewelArt";
import { GlintCanvas } from "./GlintCanvas";
import { WishlistButton } from "@/components/ui/WishlistButton";

const LOUPE = 150;
const ZOOM = 2.4;

export function ProductCard({ product, index }: { product: Product; index: number }) {
  const { openProduct } = useStore();
  const fine = useFinePointer();
  const artRef = useRef<HTMLDivElement>(null);
  const loupeRef = useRef<HTMLDivElement>(null);
  const loupeInnerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const [hover, setHover] = useState(false);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = artRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    mouseRef.current = { x: x / r.width, y: y / r.height };

    const loupe = loupeRef.current;
    const inner = loupeInnerRef.current;
    if (loupe && inner) {
      loupe.style.transform = `translate3d(${x - LOUPE / 2}px, ${y - LOUPE / 2}px, 0)`;
      inner.style.width = `${r.width * ZOOM}px`;
      inner.style.height = `${r.height * ZOOM}px`;
      inner.style.transform = `translate3d(${-(x * ZOOM - LOUPE / 2)}px, ${-(y * ZOOM - LOUPE / 2)}px, 0)`;
    }
  };

  const open = () => {
    const state = artRef.current ? Flip.getState(artRef.current) : null;
    openProduct(product.id, state);
  };

  return (
    <article data-card data-flip-id={`card-${product.id}`} className={`reveal-on-view group relative ${index % 3 === 1 ? "lg:mt-20" : ""}`}>
      <div
        ref={artRef}
        data-flip-id={`art-${product.id}`}
        role="button"
        tabIndex={0}
        aria-label={`View ${product.name}`}
        onClick={open}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open();
          }
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHover(true);
        }}
        onPointerLeave={() => setHover(false)}
        onPointerMove={onMove}
        className={`relative aspect-[4/5] overflow-hidden border border-champagne/35 bg-ivory outline-none transition-colors duration-500 hover:border-champagne focus-visible:border-champagne ${
          fine ? "cursor-none" : "cursor-pointer"
        }`}
      >
        <JewelArt product={product} className="h-full w-full transition-transform duration-[1200ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.03]" />
        {/* Inner hairline frame */}
        <span className="pointer-events-none absolute inset-3 border border-champagne/20" />

        {fine && hover && <GlintCanvas mouseRef={mouseRef} active={hover} />}

        {/* Jeweller's loupe */}
        {fine && (
          <div
            ref={loupeRef}
            className={`pointer-events-none absolute left-0 top-0 z-10 overflow-hidden rounded-full border border-champagne bg-ivory shadow-[0_20px_50px_-20px_rgba(11,10,9,0.55),inset_0_0_0_6px_rgba(246,241,235,0.6)] transition-opacity duration-300 ${
              hover ? "opacity-100" : "opacity-0"
            }`}
            style={{ width: LOUPE, height: LOUPE }}
          >
            <div ref={loupeInnerRef} className="absolute left-0 top-0 origin-top-left">
              {hover && <JewelArt product={product} className="h-full w-full" />}
            </div>
            <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-champagne/70" />
            <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-champagne/70" />
          </div>
        )}

        {product.isNew && (
          <span className="absolute left-5 top-5 text-[10px] uppercase tracking-[0.3em] text-charcoal/70">New</span>
        )}
      </div>

      <WishlistButton productId={product.id} className="absolute right-4 top-4 z-20" />

      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <p className="eyebrow text-charcoal/50">{product.category}</p>
          <h3 className="mt-2 font-display text-[26px] font-normal leading-tight tracking-[-0.01em] text-obsidian">{product.name}</h3>
        </div>
        <p className="mt-6 whitespace-nowrap text-sm tabular-nums text-charcoal">{formatPrice(product.price)}</p>
      </div>
    </article>
  );
}
