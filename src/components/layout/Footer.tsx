"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { brand } from "@/config/brand";
import { categories } from "@/data/products";
import { usePrefersReducedMotion } from "@/lib/hooks";

const care = [
  {
    q: "Keep it dry",
    a: "Put your pieces on after perfume, lotion and hairspray have settled, and take them off before swimming, bathing or the gym.",
  },
  {
    q: "Wipe after wear",
    a: "A soft, dry microfibre cloth lifts skin oils that dull the plating. Never use silver dips, toothpaste or abrasive polish.",
  },
  {
    q: "Store separately",
    a: "Keep each piece in its pouch or a lined box compartment so stones cannot scratch one another and chains do not tangle.",
  },
  {
    q: "Kundan & pearls",
    a: "Foil-backed kundan and shell pearls are sensitive to moisture. Store them flat with a silica sachet and wipe gently only.",
  },
];

export function Footer() {
  const reduce = usePrefersReducedMotion();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-obsidian text-ivory" aria-labelledby="footer-title">
      <div className="mx-auto max-w-[1440px] px-6 pb-10 pt-28 md:px-12 md:pt-36">
        <div className="grid gap-16 lg:grid-cols-[1.1fr_1fr]">
          {/* Atelier story */}
          <div>
            <p className="eyebrow text-champagne">The Atelier</p>
            <h2 id="footer-title" className="mt-5 max-w-xl font-display text-5xl font-light leading-[0.95] tracking-[-0.02em] md:text-7xl">
              Made between <em className="italic text-champagne-soft">Jaipur</em> &amp; Paris.
            </h2>
            <p className="mt-8 max-w-lg text-sm leading-relaxed text-ivory/65">
              {brand.name} began at a single bench in Jaipur&apos;s Johari Bazaar, where our karigars still set every kundan stone by hand.
              Our designs are drawn in Paris, then sculpted, cast and micro-plated in small batches, so each piece carries the
              weight of haute joaillerie without its price.
            </p>

            {/* Newsletter */}
            <form
              className="mt-14 max-w-md"
              onSubmit={(e) => {
                e.preventDefault();
                if (email.includes("@")) setJoined(true);
              }}
            >
              <label htmlFor="newsletter" className="eyebrow text-ivory/60">
                Private previews & atelier letters
              </label>
              <div className="group relative mt-4 flex items-end gap-4">
                <input
                  id="newsletter"
                  type="email"
                  required
                  value={email}
                  disabled={joined}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="peer w-full bg-transparent pb-3 font-display text-2xl font-light text-ivory placeholder:text-ivory/30 focus:outline-none"
                />
                <button type="submit" disabled={joined} className="pb-3 text-[11px] uppercase tracking-[0.25em] text-champagne transition-opacity hover:opacity-80">
                  {joined ? "Joined" : "Subscribe"}
                </button>
                <span className="absolute bottom-0 left-0 h-px w-full bg-ivory/20" />
                <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-champagne transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-x-100 peer-focus:scale-x-100" />
              </div>
              <AnimatePresence>
                {joined && (
                  <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-xs text-ivory/60">
                    Merci — your first letter arrives with our next collection.
                  </motion.p>
                )}
              </AnimatePresence>
            </form>
          </div>

          {/* Care guide */}
          <div>
            <p className="eyebrow text-champagne">Care guide</p>
            <ul className="mt-6 border-t border-ivory/15">
              {care.map((item, i) => {
                const open = openIdx === i;
                return (
                  <li key={item.q} className="border-b border-ivory/15">
                    <button
                      onClick={() => setOpenIdx(open ? null : i)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between py-6 text-left"
                    >
                      <span className="font-display text-2xl font-light md:text-3xl">{item.q}</span>
                      <span className="relative h-3 w-3">
                        <span className="absolute left-0 top-1/2 h-px w-3 bg-champagne" />
                        <span
                          className={`absolute left-1/2 top-0 h-3 w-px bg-champagne transition-transform duration-500 ${open ? "scale-y-0" : "scale-y-100"}`}
                        />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                          exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="max-w-md pb-6 text-sm leading-relaxed text-ivory/65">{item.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-24 grid gap-10 border-t border-ivory/15 pt-10 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="eyebrow text-ivory/50">Collections</p>
            <ul className="mt-4 space-y-2">
              {categories.map((c) => (
                <li key={c}>
                  <a href="#collection" className="link-underline text-ivory/75 hover:text-ivory">
                    {c}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow text-ivory/50">Client care</p>
            <ul className="mt-4 space-y-2 text-ivory/75">
              <li>Shipping & insured delivery</li>
              <li>14-day returns</li>
              <li>Ring & bangle sizing</li>
              <li>
                <a href={`mailto:${brand.contactEmail}`} className="link-underline hover:text-ivory">
                  {brand.contactEmail}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="eyebrow text-ivory/50">Follow</p>
            <ul className="mt-4 space-y-2">
              <li>
                <a href={brand.social.instagram} target="_blank" rel="noreferrer" className="link-underline text-ivory/75 hover:text-ivory">
                  Instagram
                </a>
              </li>
              <li>
                <a href={brand.social.pinterest} target="_blank" rel="noreferrer" className="link-underline text-ivory/75 hover:text-ivory">
                  Pinterest
                </a>
              </li>
            </ul>
          </div>
          <div className="lg:text-right">
            <p className="font-display text-3xl tracking-[0.4em]">{brand.wordmark}</p>
            <p className="mt-3 font-display italic text-champagne-soft">{brand.tagline}</p>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-3 text-[11px] uppercase tracking-[0.2em] text-ivory/40 sm:flex-row">
          <p>
            © {year} {brand.name}. All rights reserved.
          </p>
          <p>Demi-fine artificial jewellery · {brand.ateliers}</p>
        </div>
      </div>
    </footer>
  );
}
