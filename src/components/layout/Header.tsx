"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { brand } from "@/config/brand";
import { categories, type Category } from "@/data/products";
import { scrollToTarget } from "@/lib/lenis";
import { useStore } from "@/store/StoreProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { usePrefersReducedMotion } from "@/lib/hooks";

/** Minimal floating header: transparent over the hero, frosted glass once scrolled. */
export function Header() {
  const { cartCount, setCartOpen, setSearchOpen, setFilter } = useStore();
  const reduce = usePrefersReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [onLight, setOnLight] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const lightSections = Array.from(document.querySelectorAll<HTMLElement>('[data-header-theme="light"]'));
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
      // Switch to ivory glass when the header floats over a light section.
      const probe = 40;
      setOnLight(
        lightSections.some((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= probe && r.bottom >= probe;
        }),
      );
    };
    // At most one layout read per frame, however often scroll fires.
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const goCategory = (c: Category) => {
    setMenuOpen(false);
    setFilter(c);
    scrollToTarget("#collection", -40);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      <div
        className={`mx-auto flex max-w-[1440px] items-center justify-between rounded-full px-5 py-3 transition-[background-color,border-color,color,backdrop-filter,box-shadow] duration-700 md:px-8 ${
          !scrolled
            ? "border border-transparent bg-transparent text-ivory"
            : onLight
              ? "border border-champagne/40 bg-ivory/70 text-obsidian shadow-[0_10px_40px_-24px_rgba(42,39,36,0.35)] backdrop-blur-md"
              : "border border-champagne/20 bg-obsidian/55 text-ivory shadow-[0_10px_40px_-20px_rgba(0,0,0,0.6)] backdrop-blur-md"
        }`}
      >
        <button
          onClick={() => scrollToTarget("#top")}
          className="font-display text-xl font-medium tracking-[0.42em] md:text-2xl"
          aria-label={`${brand.name}, back to top`}
        >
          {brand.wordmark}
        </button>

        <nav aria-label="Categories" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {categories.map((c) => (
              <li key={c}>
                <button onClick={() => goCategory(c)} className="link-underline text-[11px] uppercase tracking-[0.24em] opacity-75 transition-opacity hover:opacity-100">
                  {c}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Search the collection"
            className="grid h-10 w-10 place-items-center rounded-full opacity-80 transition-[color,opacity] hover:text-champagne hover:opacity-100"
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.3}>
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4.5 4.5" />
            </svg>
          </button>

          <MagneticButton
            onClick={() => setCartOpen(true)}
            aria-label={`Open bag, ${cartCount} items`}
            className="relative flex h-10 items-center gap-2 rounded-full border border-champagne/60 px-4 text-[11px] uppercase tracking-[0.24em] transition-colors hover:border-champagne"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.3}>
              <path d="M5 8h14l-1.2 12H6.2L5 8Z" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
            </svg>
            <span className="hidden sm:inline">Bag</span>
            <span className="relative grid h-5 min-w-5 place-items-center overflow-hidden rounded-full bg-champagne px-1 text-[10px] font-semibold tracking-normal text-obsidian">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={cartCount}
                  initial={reduce ? { opacity: 0 } : { y: 12, opacity: 0, scale: 0.6 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { y: -12, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 26 }}
                >
                  {cartCount}
                </motion.span>
              </AnimatePresence>
            </span>
          </MagneticButton>

          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label="Menu"
            className="grid h-10 w-10 place-items-center rounded-full lg:hidden"
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 top-0 h-px w-5 bg-current transition-transform duration-500 ${menuOpen ? "translate-y-[6px] rotate-45" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-px w-5 bg-current transition-transform duration-500 ${menuOpen ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            aria-label="Mobile categories"
            initial={{ opacity: 0, y: reduce ? 0 : -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -12 }}
            transition={{ duration: 0.35 }}
            className="mx-auto mt-2 max-w-[1440px] rounded-3xl border border-champagne/20 bg-obsidian/85 px-6 py-6 backdrop-blur-xl lg:hidden"
          >
            <ul className="space-y-1">
              {categories.map((c) => (
                <li key={c}>
                  <button onClick={() => goCategory(c)} className="w-full py-2 text-left font-display text-3xl font-light text-ivory">
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
