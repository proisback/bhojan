// Allergen data for the "Avoid" preference. Every ingredient name in the dish data must appear here
// (a check in the test suite enforces it), so a new ingredient cannot slip through unclassified.
// Packaged items that commonly hide an allergen are marked as containing it, so the filter errs on
// the side of leaving a dish out: compounded hing is usually cut with wheat flour, farsan and green
// chutney often contain peanuts, sauces can contain wheat, some pickles use sesame oil, and kuttu
// (buckwheat) and oats are often processed alongside wheat.

export const ALLERGENS = [
  { k: "milk", l: "Milk & dairy" },
  { k: "gluten", l: "Gluten (wheat)" },
  { k: "peanut", l: "Peanuts" },
  { k: "treenut", l: "Tree nuts" },
  { k: "sesame", l: "Sesame" },
  { k: "soy", l: "Soy" },
];

const M = "milk", G = "gluten", P = "peanut", T = "treenut", S = "sesame", Y = "soy";

export const ING_ALLERGENS = {
  // Dairy
  Butter: [M], Cheese: [M], Cream: [M], Curd: [M], Ghee: [M], Milk: [M], Paneer: [M],
  // Wheat and gluten-containing or often cross-contaminated grains
  Bread: [G], "Hakka noodles": [G], Maida: [G], "Penne pasta": [G], "Pav buns": [G], Semolina: [G], Vermicelli: [G],
  "Wheat flour": [G], Naan: [G, M], Oats: [G], "Buckwheat flour": [G],
  // Nuts and seeds
  Cashew: [T], Peanuts: [P], "Sesame seeds": [S],
  // Packaged items with common hidden allergens (treated as containing them)
  Asafoetida: [G], "Soy sauce": [Y, G], "Chili sauce": [G], Farsan: [G, P], "Green chutney": [P], Pickle: [S],
  // No listed allergen
  Ajwain: [], Amchur: [], "Ash gourd": [], "Baby potatoes": [], Banana: [], "Basmati rice": [], "Bay leaf": [], Besan: [],
  "Biryani masala": [], "Bisi bele bath powder": [], "Bitter gourd": [], "Black pepper": [], Brinjal: [], Cabbage: [], Capsicum: [],
  Carrot: [], Cauliflower: [], "Chana dal": [], Chickpeas: [], "Chili flakes": [], "Chili powder": [], "Chole masala": [],
  "Coconut oil": [], "Cooked rice": [], "Coriander leaves": [], Corn: [], Cornflour: [], Cucumber: [], "Cumin seeds": [],
  "Curry leaves": [], "Dosa batter": [], "Dried yellow peas": [], Drumstick: [], "Dry red chili": [], "Eno fruit salt": [],
  "Fenugreek leaves": [], "Fenugreek seeds": [], "Flattened rice (Poha)": [], "Flattened rice (thick)": [], "French beans": [],
  "Garam masala": [], Garlic: [], Ginger: [], "Ginger-garlic paste": [], "Grated coconut": [], "Green chili": [], "Green peas": [],
  "Idli batter": [], "Italian herbs": [], Jaggery: [], "Kashmiri chili powder": [], "Kasuri methi": [], Lemon: [], "Maize flour": [],
  "Masoor dal": [], "Matki sprouts": [], "Mint leaves": [], "Misal masala": [], "Mixed vegetables": [], "Moong dal": [],
  "Mustard greens": [], "Mustard oil": [], "Mustard seeds": [], "Nigella seeds": [], Oil: [], Onion: [], "Panch phoron": [],
  Papad: [], "Pav bhaji masala": [], Pomegranate: [], "Poppy seeds": [], Potato: [], Pumpkin: [], Raisins: [], Rajma: [],
  "Rajma masala": [], "Raw banana": [], "Raw papaya": [], Rice: [], "Rice flour": [], "Rock salt": [], "Sabudana (sago)": [],
  Saffron: [], Salt: [], "Sambhar powder": [], Sattu: [], Spinach: [], "Spring onion": [], Sugar: [], "Sweet potato": [],
  Tamarind: [], "Tea bag": [], "Tikka masala": [], Tomato: [], "Toor dal": [], Turmeric: [], "Urad dal": [], Vinegar: [],
  "White radish": [], "Whole spices": [], "Samak rice": [], "Rajgira flour": [], "Bottle gourd": [],
};

// Allergens a dish contains, from its ingredients. Unknown ingredients count as "unknown" so callers can be strict.
export const dishAllergens = m => {
  const out = new Set();
  for (const ig of m.ingredients) {
    const a = ING_ALLERGENS[ig.n];
    if (!a) out.add("unknown");
    else a.forEach(x => out.add(x));
  }
  return out;
};

export const allergenOk = (m, avoid = []) => {
  if (!avoid.length) return true;
  const a = dishAllergens(m);
  return !a.has("unknown") && !avoid.some(k => a.has(k));
};
