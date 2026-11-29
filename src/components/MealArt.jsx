// Flat two-tone dish illustrations, one per food family. They depict the family,
// not the exact dish, and are drawn for Bhojan (no third-party rights).
const NAVY = "#1D2A4D", FLOUR = "#FFF6E3", CRUST = "#E0A21A", TOMATO = "#E2412E", BRICK = "#BF2C1B";
const line = { stroke: NAVY, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" };
const plate = <ellipse cx="32" cy="47" rx="28" ry="9" fill={FLOUR} {...line} />;

const ART = {
  // Two stacked parathas with char spots
  flatbread: <>
    {plate}
    <path d="M9 41c0-7 10-11 23-11s23 4 23 11-10 9-23 9S9 48 9 41z" fill={CRUST} {...line} />
    <path d="M12 33c1-7 9-11 20-11s20 3 21 10-9 10-21 10-21-2-20-9z" fill={CRUST} {...line} />
    <path d="M22 29h4M35 27h5M27 36h4M41 34h2" fill="none" {...line} />
  </>,
  // Rolled dosa with a bowl of chutney
  dosa: <>
    {plate}
    <path d="M6 42L48 23c6-3 11 4 7 8L14 50c-6 2-11-4-8-8z" fill={CRUST} {...line} />
    <path d="M11 45l40-18" fill="none" {...line} />
    <path d="M44 47c0-4 4-6 8-6s8 2 8 6-4 7-8 7-8-3-8-7z" fill={TOMATO} {...line} />
  </>,
  // Two steamed idli
  steamed: <>
    {plate}
    <path d="M7 45c0-10 6-17 13-17s13 7 13 17z" fill={FLOUR} {...line} />
    <path d="M24 30c4 3 7 8 7 15h-6c0-6-1-11-1-15z" fill={CRUST} />
    <path d="M7 45c0-10 6-17 13-17s13 7 13 17z" fill="none" {...line} />
    <path d="M31 45c0-10 6-17 13-17s13 7 13 17z" fill={FLOUR} {...line} />
    <path d="M48 30c4 3 7 8 7 15h-6c0-6-1-11-1-15z" fill={CRUST} />
    <path d="M31 45c0-10 6-17 13-17s13 7 13 17z" fill="none" {...line} />
  </>,
  // Mound of rice on a plate with vegetable pieces
  grain: <>
    {plate}
    <path d="M11 44c2-13 10-20 21-20s19 7 21 20z" fill={FLOUR} {...line} />
    <path d="M39 26c7 4 11 10 12 18h-9c0-7-1-13-3-18z" fill={CRUST} />
    <path d="M11 44c2-13 10-20 21-20s19 7 21 20z" fill="none" {...line} />
    <circle cx="23" cy="36" r="2.5" fill={TOMATO} /><circle cx="31" cy="30" r="2.5" fill={TOMATO} /><circle cx="35" cy="38" r="2.5" fill={TOMATO} />
  </>,
  // Bowl of curry with a piece of bread
  curry: <>
    <path d="M9 24L21 6l11 17z" fill={CRUST} {...line} />
    <path d="M6 30h52c-1 14-12 24-26 24S7 44 6 30z" fill={FLOUR} {...line} />
    <path d="M14 44c8 6 28 6 36 0-5 6-11 9-18 9s-13-3-18-9z" fill={CRUST} />
    <path d="M6 30h52c-1 14-12 24-26 24S7 44 6 30z" fill="none" {...line} />
    <ellipse cx="32" cy="30" rx="26" ry="6" fill={TOMATO} {...line} />
    <path d="M22 30c4-3 9 2 14-1" fill="none" stroke={BRICK} strokeWidth="3" strokeLinecap="round" />
  </>,
  // Bowl of noodles with a fork
  noodles: <>
    <path d="M47 4l-9 26" fill="none" {...line} />
    <path d="M14 30c2-9 6-9 8 0s6 9 8 0 6-9 8 0 6 9 8 0" fill="none" stroke={NAVY} strokeWidth="7" strokeLinecap="round" />
    <path d="M14 30c2-9 6-9 8 0s6 9 8 0 6-9 8 0 6 9 8 0" fill="none" stroke={CRUST} strokeWidth="2.5" strokeLinecap="round" />
    <path d="M6 32h52c-1 13-12 22-26 22S7 45 6 32z" fill={FLOUR} {...line} />
    <path d="M14 45c8 6 28 6 36 0-5 6-11 8-18 8s-13-2-18-8z" fill={CRUST} />
    <path d="M6 32h52c-1 13-12 22-26 22S7 45 6 32z" fill="none" {...line} />
  </>,
  // Rolled wrap with filling showing and a paper band
  handheld: <>
    <path d="M9 45L38 16l11 11-29 29c-3 3-8 3-11 0s-3-8 0-11z" fill={CRUST} {...line} />
    <path d="M13 41l11 11-6 6-11-11z" fill={FLOUR} {...line} />
    <circle cx="44" cy="21" r="8" fill={TOMATO} {...line} />
    <path d="M41 19c2-2 5 0 4 3" fill="none" stroke={BRICK} strokeWidth="3" strokeLinecap="round" />
  </>,
};

// Meal id -> family. Every meal in the catalogue is listed.
const FAMILY = {
  flatbread: ["b01", "b09", "b11", "b12", "b15", "b17", "b21", "b23", "d13", "d20", "d24", "l35", "d27"],
  dosa: ["b05", "b06", "b07", "b10", "b14", "d03", "d04"],
  steamed: ["b04", "b18", "d11"],
  grain: ["b02", "b03", "b08", "b16", "b22", "b24", "l13", "l17", "l19", "l23", "d02", "d05", "d06", "d10", "d12", "d15", "d16", "d22", "d23", "l33", "l34", "d28"],
  curry: ["b20", "b25", "l26", "l27", "l28", "l29", "l30", "l31", "l32", "d25", "d26", "l01", "l02", "l03", "l04", "l05", "l06", "l08", "l10", "l12", "l14", "l25", "d01", "d14", "d17", "d18", "d19"],
  noodles: ["d07", "d08"],
  handheld: ["d09", "d21"],
};
const ART_BY_ID = Object.fromEntries(Object.entries(FAMILY).flatMap(([fam, ids]) => ids.map(id => [id, fam])));

export default function MealArt({ id }) {
  return <svg viewBox="0 0 64 64" aria-hidden="true">{ART[ART_BY_ID[id]] ?? ART.curry}</svg>;
}
