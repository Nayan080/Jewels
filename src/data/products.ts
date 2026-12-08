export type Category = "Necklaces" | "Earrings" | "Rings" | "Bangles" | "Bridal Sets";
export type GemType = "diamond" | "emerald" | "ruby" | "sapphire" | "pearl" | "kundan";
export type Plating = "18K Gold" | "Rose Gold" | "Rhodium Silver";

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  gem: GemType;
  /** One-line editorial description. */
  tagline: string;
  description: string;
  /** Close-up clarity tabs shown in the product detail view. */
  closeUps: { facets: string; plating: string; comfort: string };
  weight: string;
  sizes?: string[];
  pairWith: string[];
  isNew?: boolean;
}

export const categories: Category[] = ["Necklaces", "Earrings", "Rings", "Bangles", "Bridal Sets"];
export const platings: Plating[] = ["18K Gold", "Rose Gold", "Rhodium Silver"];

/** Surface colours for each plating, used by the inline SVG art and the 3D piece. */
export const platingPalette: Record<Plating, { light: string; mid: string; deep: string }> = {
  "18K Gold": { light: "#F7E7B4", mid: "#D4AF37", deep: "#8A6A1F" },
  "Rose Gold": { light: "#F6D6C8", mid: "#C98A73", deep: "#7E4B3B" },
  "Rhodium Silver": { light: "#FAFAF7", mid: "#C9C7C2", deep: "#6E6B66" },
};

export const gemPalette: Record<GemType, { light: string; mid: string; deep: string }> = {
  diamond: { light: "#FFFFFF", mid: "#E9EEF1", deep: "#A9B4BA" },
  emerald: { light: "#9FE0B8", mid: "#1F7A4D", deep: "#0B3B24" },
  ruby: { light: "#F4A3AE", mid: "#A3172E", deep: "#4E0714" },
  sapphire: { light: "#A9BEE8", mid: "#22407E", deep: "#0C1A3C" },
  pearl: { light: "#FFFDF8", mid: "#EFE6D8", deep: "#BFAE97" },
  kundan: { light: "#FFF6DA", mid: "#F0DDA0", deep: "#B89B4A" },
};

const ringSizes = ["5", "6", "7", "8", "9"];
const bangleSizes = ["2.4", "2.6", "2.8"];

export const products: Product[] = [
  {
    id: "soleil-solitaire",
    name: "Soleil Solitaire",
    category: "Rings",
    price: 2490,
    gem: "diamond",
    tagline: "A single brilliant, held aloft by six knife-edge prongs.",
    description:
      "Our signature solitaire. A 57-facet lab-crafted brilliant sits high in a cathedral setting so light enters from every angle.",
    closeUps: {
      facets: "57 hand-polished facets, cut to an ideal crown angle of 34.5° for maximum fire.",
      plating: "Three microns of 18K anti-tarnish plating over a hypoallergenic brass core.",
      comfort: "Comfort-fit inner shank with softened edges for all-day wear.",
    },
    weight: "3.8 g",
    sizes: ringSizes,
    pairWith: ["lune-drops", "atelier-tennis-bangle"],
    isNew: true,
  },
  {
    id: "jaipur-kundan-cocktail",
    name: "Jaipur Kundan Cocktail",
    category: "Rings",
    price: 3290,
    gem: "kundan",
    tagline: "A Mughal courtyard, distilled to a single statement.",
    description:
      "Foil-backed kundan glass set in a hand-chased bezel, framed by a halo of seed pavé. Made for festive evenings.",
    closeUps: {
      facets: "Flat-table kundan stones backed with 24K-tone foil for a candlelit glow.",
      plating: "Antique-finish 18K plating, brushed by hand for a soft satin sheen.",
      comfort: "Open-back gallery lets the skin breathe and keeps the ring featherlight.",
    },
    weight: "5.1 g",
    sizes: ringSizes,
    pairWith: ["rani-kundan-choker", "chandbali-pearl"],
  },
  {
    id: "verdure-emerald-band",
    name: "Verdure Emerald Band",
    category: "Rings",
    price: 1990,
    gem: "emerald",
    tagline: "Seven emerald-cut stones, set flush in a sculpted band.",
    description:
      "A stackable half-eternity band. Channel-set emerald-cut stones sit level with the metal so it never catches.",
    closeUps: {
      facets: "Step-cut facets create a hall-of-mirrors effect rather than sparkle.",
      plating: "18K plating sealed with an e-coat lacquer that resists perfume and water.",
      comfort: "1.8 mm low profile, designed to stack with the Soleil Solitaire.",
    },
    weight: "2.6 g",
    sizes: ringSizes,
    pairWith: ["soleil-solitaire", "verdant-tennis-necklace"],
  },
  {
    id: "lune-drops",
    name: "Lune Drop Earrings",
    category: "Earrings",
    price: 2190,
    gem: "diamond",
    tagline: "Two pear-cut drops that move with every turn of the head.",
    description:
      "Pear-cut brilliants suspended from a hidden hinge, so they swing freely and catch light from every angle.",
    closeUps: {
      facets: "Pear brilliants with 58 facets and a precisely centred culet.",
      plating: "Nickel-free posts and 18K anti-tarnish plating on every surface.",
      comfort: "4.2 g per pair with oversized butterfly backs for balance.",
    },
    weight: "4.2 g (pair)",
    pairWith: ["soleil-solitaire", "celeste-pendant"],
    isNew: true,
  },
  {
    id: "chandbali-pearl",
    name: "Chandbali Pearl",
    category: "Earrings",
    price: 2890,
    gem: "pearl",
    tagline: "The crescent-moon silhouette, rewritten in pearl and gold.",
    description:
      "A modern chandbali: a crescent of kundan framed by a fringe of shell pearls, light enough to wear all evening.",
    closeUps: {
      facets: "Rose-cut accents above a hand-strung fringe of 3 mm shell pearls.",
      plating: "Satin 18K plating with polished highlights along the crescent edge.",
      comfort: "Hollow-form crescent keeps each earring under 6 grams.",
    },
    weight: "11.4 g (pair)",
    pairWith: ["rani-kundan-choker", "jaipur-kundan-cocktail"],
  },
  {
    id: "ruby-ember-studs",
    name: "Ember Ruby Studs",
    category: "Earrings",
    price: 1490,
    gem: "ruby",
    tagline: "A quiet flash of red, set in a four-claw basket.",
    description: "Everyday studs with oval ruby-red stones, sized to sit just inside the lobe.",
    closeUps: {
      facets: "Oval brilliant cut with a deep pavilion for rich, saturated colour.",
      plating: "18K plating over sterling-tone brass with nickel-free posts.",
      comfort: "Screw-back friction posts so they never slip.",
    },
    weight: "1.9 g (pair)",
    pairWith: ["ruby-heritage-bangle", "celeste-pendant"],
  },
  {
    id: "celeste-pendant",
    name: "Céleste Pendant",
    category: "Necklaces",
    price: 2690,
    gem: "sapphire",
    tagline: "A midnight-blue drop on a whisper-fine chain.",
    description:
      "An oval sapphire-blue stone in a polished bezel, hung from an adjustable 40–45 cm cable chain.",
    closeUps: {
      facets: "Oval mixed cut that deepens to ink-blue at the centre.",
      plating: "Mirror-polished bezel with 18K anti-tarnish plating.",
      comfort: "Featherweight lobster clasp with an extension loop at 43 cm.",
    },
    weight: "3.2 g",
    pairWith: ["lune-drops", "ruby-ember-studs"],
    isNew: true,
  },
  {
    id: "verdant-tennis-necklace",
    name: "Verdant Tennis Necklace",
    category: "Necklaces",
    price: 4490,
    gem: "emerald",
    tagline: "A continuous line of light, set stone by stone.",
    description:
      "Sixty-two emerald-green stones, each in its own articulated cup, so the necklace drapes like silk.",
    closeUps: {
      facets: "Round brilliants matched by hand for a seamless colour line.",
      plating: "Every link individually plated before assembly so no seam is bare.",
      comfort: "Box clasp with double safety latch, weighted to sit at the nape.",
    },
    weight: "14.8 g",
    pairWith: ["verdure-emerald-band", "lune-drops"],
  },
  {
    id: "atelier-tennis-bangle",
    name: "Atelier Tennis Bangle",
    category: "Bangles",
    price: 3490,
    gem: "diamond",
    tagline: "A rigid bangle that wears like a bracelet.",
    description:
      "A hinged oval bangle with a single row of brilliants across the top, opening with a hidden push clasp.",
    closeUps: {
      facets: "Thirty-one shared-prong brilliants for an unbroken line of fire.",
      plating: "18K plating with a final hand-buffed polish on the outer curve.",
      comfort: "Oval profile follows the wrist and stops the bangle from spinning.",
    },
    weight: "12.5 g",
    sizes: bangleSizes,
    pairWith: ["soleil-solitaire", "lune-drops"],
  },
  {
    id: "ruby-heritage-bangle",
    name: "Heritage Ruby Kada",
    category: "Bangles",
    price: 3890,
    gem: "ruby",
    tagline: "A temple-inspired kada with a ribbon of ruby-red stones.",
    description:
      "A substantial kada with chased temple motifs and a central row of ruby-red stones, finished in antique gold.",
    closeUps: {
      facets: "Cabochon and faceted stones alternate for depth and glow.",
      plating: "Antique 18K plating with hand-applied patina in the recesses.",
      comfort: "Screw-open hinge for easy wear, with a smooth inner wall.",
    },
    weight: "22.0 g",
    sizes: bangleSizes,
    pairWith: ["ruby-ember-studs", "rani-kundan-choker"],
  },
  {
    id: "rani-kundan-choker",
    name: "Rani Kundan Bridal Set",
    category: "Bridal Sets",
    price: 8990,
    gem: "kundan",
    tagline: "Choker and earrings for the day you will remember.",
    description:
      "A layered kundan choker with pearl drops and matching jhumka earrings, presented in our velvet bridal case.",
    closeUps: {
      facets: "Over 140 foil-backed kundan stones, each set by hand.",
      plating: "Heavy 18K plating, five microns thick, for heirloom durability.",
      comfort: "Adjustable silk dori ties so the choker sits exactly right.",
    },
    weight: "68 g (set)",
    pairWith: ["chandbali-pearl", "ruby-heritage-bangle"],
  },
  {
    id: "aurore-bridal-suite",
    name: "Aurore Bridal Suite",
    category: "Bridal Sets",
    price: 7490,
    gem: "diamond",
    tagline: "A modern bride's suite in brilliant white light.",
    description:
      "A graduated riviera necklace with matching drop earrings. Clean lines for cocktail receptions and white weddings.",
    closeUps: {
      facets: "Graduated brilliants from 3 mm to 7 mm, perfectly aligned.",
      plating: "Rhodium-bright or 18K finish, both sealed against tarnish.",
      comfort: "Articulated settings drape flat on the collarbone.",
    },
    weight: "32 g (set)",
    pairWith: ["soleil-solitaire", "atelier-tennis-bangle"],
    isNew: true,
  },
];

export function getProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
