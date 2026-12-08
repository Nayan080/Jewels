"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { brand } from "@/config/brand";
import { getProduct } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { lockScroll, unlockScroll } from "@/lib/lenis";
import { useStore } from "@/store/StoreProvider";
import { JewelArt } from "@/components/catalog/JewelArt";
import { usePrefersReducedMotion } from "@/lib/hooks";

const drawerSpring = { type: "spring" as const, stiffness: 210, damping: 30, mass: 1.15 };

/** Weighted, spring-physics shopping bag. */
export function CartDrawer() {
  const { cartOpen, setCartOpen } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlockScroll();
    };
  }, [cartOpen, setCartOpen]);

  return <AnimatePresence>{cartOpen && <Drawer key="drawer" />}</AnimatePresence>;
}

function Drawer() {
  const { cart, subtotal, giftBox, setGiftBox, updateQty, removeFromCart, setCartOpen, cartCount } = useStore();
  const reduce = usePrefersReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  const remaining = Math.max(0, brand.freeShippingThreshold - subtotal);
  const progress = Math.min(1, subtotal / brand.freeShippingThreshold);

  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <motion.div
        className="absolute inset-0 bg-obsidian/55 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        onClick={() => setCartOpen(false)}
      />
      <motion.aside
        className="absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col bg-ivory text-charcoal shadow-[-30px_0_80px_-30px_rgba(0,0,0,0.5)]"
        initial={reduce ? { opacity: 0 } : { x: "100%" }}
        animate={reduce ? { opacity: 1 } : { x: 0 }}
        exit={reduce ? { opacity: 0 } : { x: "100%" }}
        transition={reduce ? { duration: 0.2 } : drawerSpring}
      >
        <header className="flex items-center justify-between border-b border-warmstone px-7 py-6">
          <div>
            <p className="eyebrow text-champagne-deep">Your bag</p>
            <h2 className="mt-1 font-display text-3xl font-light text-obsidian">
              {cartCount} {cartCount === 1 ? "piece" : "pieces"}
            </h2>
          </div>
          <button
            ref={closeRef}
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="grid h-11 w-11 place-items-center rounded-full border border-warmstone transition-colors hover:border-champagne"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#0B0A09" strokeWidth={1.3}>
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </header>

        {/* Free shipping meter */}
        <div className="px-7 pt-5">
          <p className="text-xs text-charcoal/70">
            {remaining > 0 ? (
              <>
                Add <span className="text-obsidian">{formatPrice(remaining)}</span> for complimentary insured shipping.
              </>
            ) : (
              "Your order ships complimentary and insured."
            )}
          </p>
          <div className="mt-3 h-px w-full bg-warmstone">
            <motion.div className="h-px origin-left bg-champagne" animate={{ scaleX: progress }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
          </div>
        </div>

        <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-7 py-6">
          {cart.length === 0 && !placed && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-3xl font-light italic text-obsidian">Your bag is waiting.</p>
              <p className="mt-3 max-w-[260px] text-sm text-charcoal/60">Discover pieces sculpted to catch the light.</p>
              <button onClick={() => setCartOpen(false)} className="link-underline mt-8 text-[11px] uppercase tracking-[0.25em] text-obsidian">
                Continue browsing
              </button>
            </div>
          )}
          {placed && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-3xl font-light italic text-obsidian">Merci.</p>
              <p className="mt-3 max-w-[280px] text-sm text-charcoal/60">
                Your request is with our atelier concierge, who will confirm your order by email.
              </p>
            </div>
          )}
          <ul className="space-y-6">
            <AnimatePresence initial={false}>
              {cart.map((item) => {
                const product = getProduct(item.productId);
                if (!product) return null;
                return (
                  <motion.li
                    key={item.key}
                    layout={!reduce}
                    initial={{ opacity: 0, y: reduce ? 0 : 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, x: 80, height: 0, marginTop: 0, transition: { duration: 0.45, ease: [0.6, 0, 0.2, 1] } }}
                    className="flex gap-5 overflow-hidden"
                  >
                    <div className="h-[118px] w-[94px] shrink-0 overflow-hidden border border-warmstone">
                      <JewelArt product={product} plating={item.plating} className="h-full w-full" />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-xl leading-tight text-obsidian">{product.name}</p>
                          <p className="mt-1 text-xs text-charcoal/60">
                            {item.plating}
                            {item.size ? ` · Size ${item.size}` : ""}
                          </p>
                        </div>
                        <p className="text-sm tabular-nums text-obsidian">{formatPrice(product.price * item.qty)}</p>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center rounded-full border border-warmstone">
                          <button
                            onClick={() => updateQty(item.key, item.qty - 1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="grid h-8 w-8 place-items-center text-charcoal hover:text-obsidian"
                          >
                            −
                          </button>
                          <span className="w-6 overflow-hidden text-center text-sm tabular-nums">
                            <AnimatePresence mode="popLayout" initial={false}>
                              <motion.span
                                key={item.qty}
                                className="inline-block"
                                initial={{ y: reduce ? 0 : 10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: reduce ? 0 : -10, opacity: 0 }}
                              >
                                {item.qty}
                              </motion.span>
                            </AnimatePresence>
                          </span>
                          <button
                            onClick={() => updateQty(item.key, item.qty + 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="grid h-8 w-8 place-items-center text-charcoal hover:text-obsidian"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.key)}
                          className="link-underline text-[10px] uppercase tracking-[0.22em] text-charcoal/60 hover:text-obsidian"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </div>

        {cart.length > 0 && (
          <footer className="border-t border-warmstone px-7 pb-7 pt-5">
            <div className="flex items-center justify-between gap-4 py-2">
              <span>
                <span id="gift-label" className="block text-sm text-obsidian">Complimentary gift box</span>
                <span className="block text-xs text-charcoal/60">Velvet case, ribbon and a handwritten note.</span>
              </span>
              <button
                role="switch"
                aria-checked={giftBox}
                aria-labelledby="gift-label"
                onClick={() => setGiftBox(!giftBox)}
                className={`relative flex h-7 w-12 shrink-0 items-center rounded-full border px-[3px] transition-colors duration-300 ${
                  giftBox ? "justify-end border-champagne bg-champagne/90" : "justify-start border-warmstone bg-warmstone/50"
                }`}
              >
                <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 32 }} className="h-5 w-5 rounded-full bg-ivory shadow" />
              </button>
            </div>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-charcoal/70">Subtotal</dt>
                <dd className="tabular-nums text-obsidian">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal/70">Gift box</dt>
                <dd className="text-obsidian">{giftBox ? "Included" : "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal/70">Shipping</dt>
                <dd className="text-obsidian">{remaining > 0 ? "Calculated at checkout" : "Complimentary"}</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-baseline justify-between border-t border-warmstone pt-4">
              <span className="eyebrow text-charcoal/70">Total</span>
              <span className="font-display text-3xl tabular-nums text-obsidian">{formatPrice(subtotal)}</span>
            </div>
            <button
              onClick={() => {
                setPlaced(true);
                cart.forEach((i) => removeFromCart(i.key));
              }}
              className="group relative mt-5 w-full overflow-hidden rounded-full bg-obsidian py-5 text-[11px] font-medium uppercase tracking-[0.3em] text-ivory"
            >
              <span className="absolute inset-0 origin-left scale-x-0 bg-champagne transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-x-100" />
              <span className="relative transition-colors duration-500 group-hover:text-obsidian">Proceed to checkout</span>
            </button>
          </footer>
        )}
      </motion.aside>
    </div>
  );
}
