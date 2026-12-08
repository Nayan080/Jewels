import { brand } from "@/config/brand";

const notes = [
  { k: "Hand-set", v: "Every stone placed by a karigar, never glued by machine." },
  { k: "Hypoallergenic", v: "Nickel- and lead-free alloys, kind to sensitive skin." },
  { k: "Anti-tarnish", v: "Sealed 18K micro-plating built for everyday wear." },
];

/** Editorial interlude revealed with native CSS scroll-driven animations. */
export function AtelierBand() {
  return (
    <section data-header-theme="light" className="relative overflow-hidden bg-warmstone/60 py-24 text-charcoal md:py-32" aria-label="Atelier promises">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <p className="reveal-on-view mx-auto max-w-4xl text-center font-display text-4xl font-light leading-[1.1] tracking-[-0.015em] text-obsidian md:text-6xl">
          “Jewellery should feel like <em className="italic text-champagne-deep">light you can wear</em> — weightless, warm, and
          entirely yours.”
        </p>
        <p className="reveal-on-view mt-6 text-center text-[11px] uppercase tracking-[0.3em] text-charcoal/60">
          The {brand.name} Atelier
        </p>
        <div className="mt-20 grid gap-10 border-t border-champagne/40 pt-10 md:grid-cols-3">
          {notes.map((n) => (
            <div key={n.k} className="reveal-on-view">
              <p className="font-display text-3xl italic text-obsidian">{n.k}</p>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-charcoal/75">{n.v}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
