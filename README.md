# Maison Aurelle — Luxury Jewellery Storefront

A gallery-style artificial jewellery storefront built with Next.js (App Router, TypeScript),
Tailwind CSS v4, React Three Fiber, GSAP + Lenis, custom GLSL shaders and `motion/react`.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production
```

Requires Node.js 20.9 or newer.

## Change the brand in one place

Edit **`src/config/brand.ts`**:

| Field | Default |
| --- | --- |
| `name` / `wordmark` | `Maison Aurelle` / `AURELLE` (placeholders) |
| `tagline` | `Sculpted Light. Everyday Haute.` (the hero headline is built from it) |
| `currency.code` / `currency.locale` | `INR` / `en-IN` (use `AUD` / `en-AU` or `USD` / `en-US` to switch) |
| `freeShippingThreshold` | `2999` |

Products, prices and copy live in **`src/data/products.ts`**.

## Swap in your own 3D model

Put a Draco-compressed `.glb` in `public/models/` and pass it to the stage, for example in
`src/components/hero/Hero.tsx` and `src/components/sections/Dissection.tsx`:

```tsx
<LazySceneCanvas mode="hero" modelUrl="/models/ring.glb" className="absolute inset-0" />
```

`modelUrl` flows through `SceneCanvas → JewelStage → Jewel`. Without it, the procedural 18K ring renders.

## Folder structure

```
src/
  app/                layout (fonts, providers), page, globals.css (design tokens, CSS scroll-driven reveals), icon.svg
  config/brand.ts     brand name, tagline, currency
  data/products.ts    catalogue, platings, gem palettes
  shaders/            caustics.ts (hero backdrop GLSL), glint.ts (card glint GLSL)
  lib/                gsap.ts (plugins), lenis.ts (smooth scroll + scroll lock), hooks.ts, pointer.ts, format.ts
  store/              StoreProvider.tsx (bag, wishlist, filter, product view, search)
  components/
    three/            SceneCanvas, JewelStage (camera choreography), Jewel (procedural ring / .glb), Studio, CausticBackdrop
    hero/             Hero (masked headline, magnetic CTA)
    sections/         Dissection (pinned GSAP ScrollTrigger beats), AtelierBand
    catalog/          Collection (filters + GSAP Flip), ProductCard (loupe + glint), ProductModal (Flip expansion), JewelArt (SVG visuals), GlintCanvas
    cart/             CartDrawer (spring drawer, gift box, quantities)
    layout/           Header, SearchOverlay, Footer, SmoothScroll
    ui/               MagneticButton, WishlistButton
```

## Performance & accessibility

- WebGL DPR capped at `[1, 1.5]`; canvases stop rendering when off-screen (`IntersectionObserver`).
- Studio lighting is built from `Lightformer`s, so no HDR files are downloaded.
- All GSAP work runs inside `gsap.context()` / `gsap.matchMedia()` and is reverted on unmount (StrictMode safe).
- `prefers-reduced-motion`: Lenis is disabled, the craft section is not pinned, and transitions fall back to fades.
- The card glint uses a single on-demand WebGL context (only while a card is hovered).

## Not included

Checkout is a front-end flow only: "Proceed to checkout" shows a confirmation and clears the bag.
Connect a payment provider (for example Razorpay or Stripe) in `src/components/cart/CartDrawer.tsx` to take real orders.
