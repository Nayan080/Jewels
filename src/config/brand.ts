/**
 * Single source of truth for brand placeholders.
 * Change the values here and the whole storefront updates.
 */
export const brand = {
  /** Full brand name used in titles, footer and metadata. */
  name: "Maison Aurelle",
  /** Short wordmark shown in the header. */
  wordmark: "AURELLE",
  tagline: "Sculpted Light. Everyday Haute.",
  description:
    "Demi-fine artificial jewellery sculpted in our atelier: hand-cut facets, 18K anti-tarnish micro-plating and featherweight comfort.",
  ateliers: "Jaipur · Paris",
  currency: {
    /** ISO 4217 code, e.g. "INR", "USD", "AUD". */
    code: "INR",
    /** Locale used for number formatting, e.g. "en-IN", "en-US", "en-AU". */
    locale: "en-IN",
  },
  /** Free shipping threshold in the store currency. */
  freeShippingThreshold: 2999,
  contactEmail: "atelier@example.com",
  social: {
    instagram: "https://instagram.com/",
    pinterest: "https://pinterest.com/",
  },
} as const;

export type Brand = typeof brand;
