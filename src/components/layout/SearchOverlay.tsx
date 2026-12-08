"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { products } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { lockScroll, unlockScroll } from "@/lib/lenis";
import { useStore } from "@/store/StoreProvider";
import { JewelArt } from "@/components/catalog/JewelArt";
import { usePrefersReducedMotion } from "@/lib/hooks";

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  return <AnimatePresence>{searchOpen && <Search key="search" onClose={() => setSearchOpen(false)} />}</AnimatePresence>;
}

function Search({ onClose }: { onClose: () => void }) {
  const { openProduct } = useStore();
  const reduce = usePrefersReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    lockScroll();
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlockScroll();
    };
  }, [onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.filter((p) => p.isNew);
    return products.filter((p) => [p.name, p.category, p.gem, p.tagline].join(" ").toLowerCase().includes(q));
  }, [query]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      className="fixed inset-0 z-[95] bg-obsidian/95 text-ivory backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div data-lenis-prevent className="mx-auto h-full max-w-[1100px] overflow-y-auto px-6 pb-16 pt-28 md:px-12">
        <div className="flex items-end gap-6 border-b border-champagne/40 pb-4">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rings, kundan, emerald…"
            aria-label="Search the collection"
            className="w-full bg-transparent font-display text-4xl font-light text-ivory placeholder:text-ivory/30 focus:outline-none md:text-6xl"
          />
          <button onClick={onClose} className="link-underline shrink-0 pb-2 text-[11px] uppercase tracking-[0.25em] text-ivory/70">
            Close
          </button>
        </div>
        <p className="eyebrow mt-8 text-champagne">{query ? `${results.length} results` : "New this season"}</p>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {results.map((p, i) => (
            <motion.li
              key={p.id}
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : i * 0.04 }}
            >
              <button
                onClick={() => {
                  onClose();
                  openProduct(p.id, null);
                }}
                className="group flex w-full items-center gap-4 text-left"
              >
                <div className="h-24 w-20 shrink-0 overflow-hidden border border-champagne/30">
                  <JewelArt product={p} className="h-full w-full" />
                </div>
                <div>
                  <p className="font-display text-xl text-ivory transition-colors group-hover:text-champagne">{p.name}</p>
                  <p className="text-xs text-ivory/50">
                    {p.category} · {formatPrice(p.price)}
                  </p>
                </div>
              </button>
            </motion.li>
          ))}
        </ul>
        {results.length === 0 && <p className="mt-6 font-display text-2xl italic text-ivory/60">No pieces match “{query}”.</p>}
      </div>
    </motion.div>
  );
}
