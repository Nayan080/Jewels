"use client";

import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/store/StoreProvider";
import { usePrefersReducedMotion } from "@/lib/hooks";

/** Heart toggle with a spring pop and a burst of gold particles. */
export function WishlistButton({ productId, className = "" }: { productId: string; className?: string }) {
  const { wishlist, toggleWishlist } = useStore();
  const reduce = usePrefersReducedMotion();
  const saved = wishlist.includes(productId);

  return (
    <motion.button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      onClick={(e) => {
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      whileTap={reduce ? undefined : { scale: 0.8 }}
      className={`relative grid h-10 w-10 place-items-center rounded-full border border-warmstone bg-ivory/80 backdrop-blur transition-colors hover:border-champagne ${className}`}
    >
      <motion.svg
        viewBox="0 0 24 24"
        className="h-[18px] w-[18px]"
        animate={reduce ? undefined : { scale: saved ? [1, 1.35, 1] : 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 14 }}
      >
        <path
          d="M12 20.5s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1Z"
          fill={saved ? "#D4AF37" : "none"}
          stroke={saved ? "#B8932A" : "#2A2724"}
          strokeWidth={1.3}
          style={{ transition: "fill 300ms ease" }}
        />
      </motion.svg>
      <AnimatePresence>
        {saved && !reduce && (
          <motion.span key="burst" className="pointer-events-none absolute inset-0" initial="hidden" animate="show" exit={{ opacity: 0 }}>
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-champagne"
                  variants={{
                    hidden: { x: 0, y: 0, opacity: 1, scale: 1 },
                    show: { x: Math.cos(a) * 22, y: Math.sin(a) * 22, opacity: 0, scale: 0.4 },
                  }}
                  transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                />
              );
            })}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
