import { useId } from "react";
import { gemPalette, platingPalette, type GemType, type Plating, type Product } from "@/data/products";

/**
 * High-craft inline SVG product visuals. No external images: every piece is
 * drawn from the product's category, gem and plating, so it always renders.
 */

interface Ids {
  metal: string;
  metalSoft: string;
  gem: string;
  gemTable: string;
  bg: string;
  shadow: string;
}

type Pt = [number, number];

function quad(p0: Pt, p1: Pt, p2: Pt, t: number): Pt {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
}

function polygon(cx: number, cy: number, r: number, sides: number, rot = 0, sy = 1): Pt[] {
  return Array.from({ length: sides }, (_, i) => {
    const a = rot + (i / sides) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * sy] as Pt;
  });
}

const pts = (p: Pt[]) => p.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");

/* ---------------------------- Gems ---------------------------- */

function RoundGem({ cx, cy, r, ids, gem, sy = 1 }: { cx: number; cy: number; r: number; ids: Ids; gem: GemType; sy?: number }) {
  if (gem === "pearl") return <Pearl cx={cx} cy={cy} r={r} />;
  if (gem === "kundan") return <Kundan cx={cx} cy={cy} r={r} ids={ids} />;
  const outer = polygon(cx, cy, r, 8, Math.PI / 8, sy);
  const table = polygon(cx, cy, r * 0.52, 8, 0, sy);
  return (
    <g>
      <polygon points={pts(outer)} fill={`url(#${ids.gem})`} stroke="rgba(255,255,255,0.55)" strokeWidth={0.6} />
      {outer.map((o, i) => (
        <line key={i} x1={o[0]} y1={o[1]} x2={table[i][0]} y2={table[i][1]} stroke="rgba(255,255,255,0.45)" strokeWidth={0.5} />
      ))}
      {outer.map((o, i) => {
        const t = table[(i + 1) % 8];
        return <line key={`b${i}`} x1={o[0]} y1={o[1]} x2={t[0]} y2={t[1]} stroke="rgba(0,0,0,0.12)" strokeWidth={0.5} />;
      })}
      <polygon points={pts(table)} fill={`url(#${ids.gemTable})`} stroke="rgba(255,255,255,0.7)" strokeWidth={0.5} />
      <polygon
        points={pts([
          [cx - r * 0.35, cy - r * 0.42 * sy],
          [cx - r * 0.05, cy - r * 0.5 * sy],
          [cx - r * 0.25, cy - r * 0.15 * sy],
        ])}
        fill="rgba(255,255,255,0.85)"
      />
    </g>
  );
}

function PearGem({ cx, cy, r, ids, gem }: { cx: number; cy: number; r: number; ids: Ids; gem: GemType }) {
  if (gem === "pearl") return <Pearl cx={cx} cy={cy} r={r} />;
  const top = cy - r * 1.55;
  const d = `M ${cx} ${top} C ${cx + r * 0.55} ${cy - r * 0.6}, ${cx + r} ${cy - r * 0.1}, ${cx + r} ${cy + r * 0.2}
             A ${r} ${r} 0 1 1 ${cx - r} ${cy + r * 0.2}
             C ${cx - r} ${cy - r * 0.1}, ${cx - r * 0.55} ${cy - r * 0.6}, ${cx} ${top} Z`;
  return (
    <g>
      <path d={d} fill={`url(#${ids.gem})`} stroke="rgba(255,255,255,0.55)" strokeWidth={0.6} />
      <path
        d={`M ${cx} ${top + r * 0.4} L ${cx + r * 0.5} ${cy + r * 0.15} L ${cx} ${cy + r * 0.85} L ${cx - r * 0.5} ${cy + r * 0.15} Z`}
        fill={`url(#${ids.gemTable})`}
        stroke="rgba(255,255,255,0.6)"
        strokeWidth={0.5}
      />
      <line x1={cx} y1={top} x2={cx} y2={cy + r * 1.2} stroke="rgba(255,255,255,0.35)" strokeWidth={0.5} />
      <line x1={cx - r} y1={cy + r * 0.2} x2={cx + r} y2={cy + r * 0.2} stroke="rgba(255,255,255,0.3)" strokeWidth={0.5} />
      <ellipse cx={cx - r * 0.35} cy={cy - r * 0.2} rx={r * 0.12} ry={r * 0.3} fill="rgba(255,255,255,0.8)" transform={`rotate(-25 ${cx} ${cy})`} />
    </g>
  );
}

function Pearl({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const p = gemPalette.pearl;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={p.mid} />
      <circle cx={cx} cy={cy} r={r} fill={p.deep} opacity={0.35} style={{ mixBlendMode: "multiply" }} />
      <circle cx={cx - r * 0.15} cy={cy - r * 0.15} r={r * 0.82} fill={p.light} opacity={0.85} />
      <ellipse cx={cx - r * 0.35} cy={cy - r * 0.4} rx={r * 0.28} ry={r * 0.18} fill="#ffffff" opacity={0.95} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(120,100,70,0.25)" strokeWidth={0.6} />
    </g>
  );
}

function Kundan({ cx, cy, r, ids }: { cx: number; cy: number; r: number; ids: Ids }) {
  const k = gemPalette.kundan;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r * 1.12} fill={`url(#${ids.metal})`} />
      <circle cx={cx} cy={cy} r={r} fill={k.mid} />
      <circle cx={cx} cy={cy} r={r * 0.86} fill={k.light} opacity={0.9} />
      <circle cx={cx} cy={cy} r={r * 0.86} fill="none" stroke={k.deep} strokeWidth={0.6} opacity={0.6} />
      <path
        d={`M ${cx - r * 0.55} ${cy - r * 0.2} Q ${cx - r * 0.2} ${cy - r * 0.62} ${cx + r * 0.35} ${cy - r * 0.5}`}
        stroke="#ffffff"
        strokeWidth={r * 0.12}
        strokeLinecap="round"
        fill="none"
        opacity={0.85}
      />
    </g>
  );
}

function EmeraldCut({ cx, cy, w, h, ids }: { cx: number; cy: number; w: number; h: number; ids: Ids }) {
  const c = Math.min(w, h) * 0.22;
  const outer: Pt[] = [
    [cx - w / 2 + c, cy - h / 2],
    [cx + w / 2 - c, cy - h / 2],
    [cx + w / 2, cy - h / 2 + c],
    [cx + w / 2, cy + h / 2 - c],
    [cx + w / 2 - c, cy + h / 2],
    [cx - w / 2 + c, cy + h / 2],
    [cx - w / 2, cy + h / 2 - c],
    [cx - w / 2, cy - h / 2 + c],
  ];
  const s = 0.55;
  const inner = outer.map(([x, y]) => [cx + (x - cx) * s, cy + (y - cy) * s] as Pt);
  return (
    <g>
      <polygon points={pts(outer)} fill={`url(#${ids.gem})`} stroke="rgba(255,255,255,0.5)" strokeWidth={0.5} />
      {outer.map((o, i) => (
        <line key={i} x1={o[0]} y1={o[1]} x2={inner[i][0]} y2={inner[i][1]} stroke="rgba(255,255,255,0.35)" strokeWidth={0.4} />
      ))}
      <polygon points={pts(inner)} fill={`url(#${ids.gemTable})`} stroke="rgba(255,255,255,0.55)" strokeWidth={0.4} />
    </g>
  );
}

function Prongs({ cx, cy, r, ids }: { cx: number; cy: number; r: number; ids: Ids }) {
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path
            d={`M ${cx + s * r * 0.25} ${cy + r * 1.6} Q ${cx + s * r * 1.15} ${cy + r * 0.6} ${cx + s * r * 0.9} ${cy - r * 0.55}`}
            stroke={`url(#${ids.metal})`}
            strokeWidth={r * 0.14}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M ${cx + s * r * 0.1} ${cy + r * 1.6} Q ${cx + s * r * 0.45} ${cy + r * 0.7} ${cx + s * r * 0.35} ${cy - r * 0.85}`}
            stroke={`url(#${ids.metalSoft})`}
            strokeWidth={r * 0.1}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}
    </g>
  );
}

/* ---------------------------- Pieces ---------------------------- */

function RingArt({ product, ids }: { product: Product; ids: Ids }) {
  const band = (
    <g>
      <ellipse cx={200} cy={318} rx={98} ry={104} fill="none" stroke={`url(#${ids.metal})`} strokeWidth={17} />
      <ellipse cx={200} cy={318} rx={89} ry={95} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={1} />
      <ellipse cx={200} cy={318} rx={106} ry={112} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={0.8} />
    </g>
  );

  if (product.id === "verdure-emerald-band") {
    const stones = Array.from({ length: 7 }, (_, i) => {
      const a = Math.PI * 1.5 + (i - 3) * 0.2;
      return { x: 200 + Math.cos(a) * 98, y: 318 + Math.sin(a) * 104, rot: ((a - Math.PI * 1.5) * 180) / Math.PI };
    });
    return (
      <g>
        {band}
        {stones.map((s, i) => (
          <g key={i} transform={`rotate(${s.rot} ${s.x} ${s.y})`}>
            <EmeraldCut cx={s.x} cy={s.y} w={18} h={13} ids={ids} />
          </g>
        ))}
      </g>
    );
  }

  if (product.gem === "kundan") {
    const halo = polygon(200, 196, 54, 14, 0);
    return (
      <g>
        {band}
        <circle cx={200} cy={196} r={62} fill={`url(#${ids.metal})`} />
        <circle cx={200} cy={196} r={58} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={0.8} />
        {halo.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={5.5} fill="#FBF7EF" stroke="rgba(0,0,0,0.15)" strokeWidth={0.5} />
        ))}
        <Kundan cx={200} cy={196} r={38} ids={ids} />
      </g>
    );
  }

  return (
    <g>
      {band}
      <path d="M 176 222 Q 200 236 224 222 L 214 212 Q 200 220 186 212 Z" fill={`url(#${ids.metal})`} />
      <Prongs cx={200} cy={176} r={30} ids={ids} />
      <RoundGem cx={200} cy={176} r={36} ids={ids} gem={product.gem} />
      {[-1, 1].map((s) =>
        [0, 1, 2].map((k) => {
          const a = Math.PI * 1.5 + s * (0.42 + k * 0.14);
          return <RoundGem key={`${s}${k}`} cx={200 + Math.cos(a) * 98} cy={318 + Math.sin(a) * 104} r={5} ids={ids} gem="diamond" />;
        }),
      )}
    </g>
  );
}

function EarringArt({ product, ids }: { product: Product; ids: Ids }) {
  const pair = [138, 262];

  if (product.id === "chandbali-pearl") {
    return (
      <g>
        {pair.map((x) => (
          <g key={x}>
            <path d={`M ${x} 110 q 0 -22 14 -22`} stroke={`url(#${ids.metal})`} strokeWidth={3} fill="none" strokeLinecap="round" />
            <RoundGem cx={x} cy={124} r={11} ids={ids} gem="kundan" />
            <path
              d={`M ${x - 58} 170 A 58 58 0 0 0 ${x + 58} 170 A 44 40 0 0 1 ${x - 58} 170 Z`}
              fill={`url(#${ids.metal})`}
              stroke="rgba(255,255,255,0.5)"
              strokeWidth={0.8}
            />
            <line x1={x} y1={135} x2={x} y2={168} stroke={`url(#${ids.metal})`} strokeWidth={2.5} />
            {Array.from({ length: 9 }, (_, i) => {
              const a = Math.PI * (0.12 + (i / 8) * 0.76);
              const px = x - Math.cos(a) * 58;
              const py = 170 + Math.sin(a) * 58;
              return (
                <g key={i}>
                  <line x1={px} y1={py} x2={px} y2={py + 22} stroke={`url(#${ids.metal})`} strokeWidth={1} />
                  <Pearl cx={px} cy={py + 28} r={6} />
                </g>
              );
            })}
            <circle cx={x} cy={196} r={7} fill={gemPalette.kundan.light} stroke={`url(#${ids.metal})`} strokeWidth={2} />
          </g>
        ))}
      </g>
    );
  }

  if (product.id === "ruby-ember-studs") {
    return (
      <g>
        {pair.map((x) => (
          <g key={x}>
            {[0, 1, 2, 3].map((k) => {
              const a = Math.PI / 4 + (k * Math.PI) / 2;
              return <circle key={k} cx={x + Math.cos(a) * 30} cy={250 + Math.sin(a) * 36} r={5} fill={`url(#${ids.metal})`} />;
            })}
            <RoundGem cx={x} cy={250} r={34} sy={1.2} ids={ids} gem={product.gem} />
          </g>
        ))}
      </g>
    );
  }

  return (
    <g>
      {pair.map((x) => (
        <g key={x}>
          <RoundGem cx={x} cy={150} r={14} ids={ids} gem={product.gem} />
          <circle cx={x} cy={150} r={16} fill="none" stroke={`url(#${ids.metal})`} strokeWidth={3} />
          <path d={`M ${x} 166 L ${x} 196`} stroke={`url(#${ids.metal})`} strokeWidth={2.5} />
          <circle cx={x} cy={200} r={5} fill="none" stroke={`url(#${ids.metal})`} strokeWidth={2.2} />
          <PearGem cx={x} cy={290} r={28} ids={ids} gem={product.gem} />
          <path
            d={`M ${x} 205 C ${x + 18} 230, ${x + 30} 276, ${x + 30} 296 A 30 30 0 1 1 ${x - 30} 296 C ${x - 30} 276, ${x - 18} 230, ${x} 205 Z`}
            fill="none"
            stroke={`url(#${ids.metal})`}
            strokeWidth={3}
          />
        </g>
      ))}
    </g>
  );
}

function NecklaceArt({ product, ids }: { product: Product; ids: Ids }) {
  const p0: Pt = [40, 40];
  const p1: Pt = [200, 420];
  const p2: Pt = [360, 40];
  const chain = `M ${p0[0]} ${p0[1]} Q ${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`;

  if (product.id === "verdant-tennis-necklace") {
    const stones = Array.from({ length: 23 }, (_, i) => quad(p0, p1, p2, 0.12 + (i / 22) * 0.76));
    return (
      <g>
        <path d={chain} stroke={`url(#${ids.metal})`} strokeWidth={3} fill="none" />
        {stones.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={9.5} fill={`url(#${ids.metal})`} />
            <RoundGem cx={x} cy={y} r={8} ids={ids} gem={product.gem} />
          </g>
        ))}
      </g>
    );
  }

  const [bx, by] = quad(p0, p1, p2, 0.5);
  return (
    <g>
      <path d={chain} stroke={`url(#${ids.metal})`} strokeWidth={1.6} fill="none" />
      <path d={chain} stroke={`url(#${ids.metalSoft})`} strokeWidth={4} strokeDasharray="0 7" strokeLinecap="round" fill="none" />
      <ellipse cx={bx} cy={by + 8} rx={6} ry={9} fill="none" stroke={`url(#${ids.metal})`} strokeWidth={3} />
      <ellipse cx={bx} cy={by + 66} rx={40} ry={50} fill={`url(#${ids.metal})`} />
      <ellipse cx={bx} cy={by + 66} rx={36} ry={46} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={0.8} />
      <RoundGem cx={bx} cy={by + 66} r={33} sy={1.3} ids={ids} gem={product.gem} />
    </g>
  );
}

function BangleArt({ product, ids }: { product: Product; ids: Ids }) {
  const kada = product.id === "ruby-heritage-bangle";
  const stroke = kada ? 34 : 18;
  const front = Array.from({ length: kada ? 9 : 15 }, (_, i) => {
    const a = Math.PI * (0.18 + (i / (kada ? 8 : 14)) * 0.64);
    return [200 + Math.cos(a) * 132, 270 + Math.sin(a) * 62] as Pt;
  });
  return (
    <g>
      <ellipse cx={200} cy={270} rx={132} ry={62} fill="none" stroke={`url(#${ids.metal})`} strokeWidth={stroke} />
      <ellipse cx={200} cy={270} rx={132} ry={62} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={1} transform="translate(0 -6)" />
      {kada && (
        <ellipse
          cx={200}
          cy={270}
          rx={132}
          ry={62}
          fill="none"
          stroke={`url(#${ids.metalSoft})`}
          strokeWidth={30}
          strokeDasharray="2 6"
          opacity={0.5}
        />
      )}
      {front.map(([x, y], i) =>
        kada ? (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={10} ry={12} fill={gemPalette.ruby.mid} stroke={`url(#${ids.metal})`} strokeWidth={2.5} />
            <ellipse cx={x - 3} cy={y - 4} rx={3} ry={4} fill="#ffffff" opacity={0.7} />
          </g>
        ) : (
          <RoundGem key={i} cx={x} cy={y} r={7.5} ids={ids} gem={product.gem} />
        ),
      )}
    </g>
  );
}

function BridalArt({ product, ids }: { product: Product; ids: Ids }) {
  const p0: Pt = [60, 80];
  const p1: Pt = [200, 300];
  const p2: Pt = [340, 80];
  const n = 13;
  const stones = Array.from({ length: n }, (_, i) => quad(p0, p1, p2, 0.12 + (i / (n - 1)) * 0.76));
  const mid = Math.floor(n / 2);
  return (
    <g>
      <path d={`M ${p0[0]} ${p0[1]} Q ${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`} stroke={`url(#${ids.metal})`} strokeWidth={14} fill="none" />
      {stones.map(([x, y], i) => {
        const big = i === mid;
        const dropLen = big ? 34 : 16 + (mid - Math.abs(i - mid)) * 3;
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={x} y2={y + dropLen} stroke={`url(#${ids.metal})`} strokeWidth={1.2} />
            {product.gem === "kundan" ? <Pearl cx={x} cy={y + dropLen + 5} r={5} /> : <PearGem cx={x} cy={y + dropLen + 8} r={5} ids={ids} gem={product.gem} />}
            <RoundGem cx={x} cy={y} r={big ? 18 : 9} ids={ids} gem={product.gem} />
          </g>
        );
      })}
      {[80, 320].map((x) => (
        <g key={x}>
          <RoundGem cx={x} cy={360} r={13} ids={ids} gem={product.gem} />
          <line x1={x} y1={373} x2={x} y2={392} stroke={`url(#${ids.metal})`} strokeWidth={2} />
          <path d={`M ${x - 20} 400 Q ${x} 384 ${x + 20} 400 L ${x + 16} 428 Q ${x} 438 ${x - 16} 428 Z`} fill={`url(#${ids.metal})`} />
          {[-12, -4, 4, 12].map((dx) => (
            <Pearl key={dx} cx={x + dx} cy={442} r={3.5} />
          ))}
        </g>
      ))}
    </g>
  );
}

/* ---------------------------- Root ---------------------------- */

export interface JewelArtProps {
  product: Product;
  plating?: Plating;
  className?: string;
  /** Hide the backdrop (used by the loupe, which supplies its own). */
  bare?: boolean;
}

export function JewelArt({ product, plating = "18K Gold", className, bare = false }: JewelArtProps) {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ids: Ids = {
    metal: `m${raw}`,
    metalSoft: `ms${raw}`,
    gem: `g${raw}`,
    gemTable: `gt${raw}`,
    bg: `bg${raw}`,
    shadow: `sh${raw}`,
  };
  const metal = platingPalette[plating];
  const gem = gemPalette[product.gem];

  const Piece = {
    Rings: RingArt,
    Earrings: EarringArt,
    Necklaces: NecklaceArt,
    Bangles: BangleArt,
    "Bridal Sets": BridalArt,
  }[product.category];

  return (
    <svg viewBox="0 0 400 500" className={className} role="img" aria-label={`${product.name} in ${plating}`}>
      <defs>
        <linearGradient id={ids.metal} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={metal.light} />
          <stop offset="0.28" stopColor={metal.mid} />
          <stop offset="0.5" stopColor={metal.deep} />
          <stop offset="0.68" stopColor={metal.mid} />
          <stop offset="0.85" stopColor={metal.light} />
          <stop offset="1" stopColor={metal.mid} />
        </linearGradient>
        <linearGradient id={ids.metalSoft} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={metal.mid} />
          <stop offset="0.5" stopColor={metal.light} />
          <stop offset="1" stopColor={metal.mid} />
        </linearGradient>
        <radialGradient id={ids.gem} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor={gem.light} />
          <stop offset="0.45" stopColor={gem.mid} />
          <stop offset="1" stopColor={gem.deep} />
        </radialGradient>
        <linearGradient id={ids.gemTable} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="0.5" stopColor={gem.light} stopOpacity="0.6" />
          <stop offset="1" stopColor={gem.mid} stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id={ids.bg} cx="0.5" cy="0.42" r="0.75">
          <stop offset="0" stopColor="#FBF8F4" />
          <stop offset="0.65" stopColor="#F1EAE1" />
          <stop offset="1" stopColor="#E8DFD5" />
        </radialGradient>
        <radialGradient id={ids.shadow} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#2A2724" stopOpacity="0.18" />
          <stop offset="1" stopColor="#2A2724" stopOpacity="0" />
        </radialGradient>
      </defs>
      {!bare && <rect width="400" height="500" fill={`url(#${ids.bg})`} />}
      <ellipse cx="200" cy="458" rx="150" ry="16" fill={`url(#${ids.shadow})`} />
      <Piece product={product} ids={ids} />
    </svg>
  );
}
