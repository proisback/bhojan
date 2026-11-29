// Baby and toddler meals by age band, one row per day of the week (Mon..Sun), each [breakfast, lunch, dinner].
// Built from: IAP Infant and Young Child Feeding Guidelines 2016, ICMR-NIN Dietary Guidelines for Indians 2024,
// WHO complementary feeding guideline 2023, NHS foods to avoid, AAP HealthyChildren (portions, choking).
// Rules every line follows: under 12 months no salt, sugar, jaggery or honey; no whole nuts at any age;
// texture matches the band; beans, chickpeas and round foods are mashed or cut small.

export const BABY_BANDS = [
  {
    k: "6-8", l: "6–8 months",
    note: "Smooth to mashed. Start thin and thicken over the first weeks. Begin with 2–3 teaspoons, building to half a 250 ml katori, 2–3 times a day; a little ghee adds energy. Breast milk or formula continues; cow's milk only in cooking, not as a drink, until 12 months. No salt, sugar or honey; add one new food at a time.",
    days: [
      ["Ragi porridge, cooked in water", "Moong dal and rice mash", "Suji porridge with mashed banana"],
      ["Rice kanji, mashed smooth", "Pumpkin and moong dal mash", "Rice kanji with stewed apple"],
      ["Suji porridge, cooked in water", "Carrot and moong dal mash", "Dalia porridge, mashed smooth"],
      ["Ragi porridge with mashed banana", "Spinach and moong dal mash with a little ghee", "Mashed potato with dal water"],
      ["Dalia porridge with mashed banana", "Lauki and rice mash", "Curd rice, mashed smooth"],
      ["Rice kanji with mashed carrot", "Sweet potato and moong dal mash", "Ragi porridge with stewed pear"],
      ["Suji porridge with mashed banana", "Moong dal and rice mash with ghee", "Curd rice with mashed papaya"],
    ],
  },
  {
    k: "9-11", l: "9–11 months",
    note: "Mashed with soft lumps, plus soft finger foods. Half a 250 ml katori, 3–4 times a day, plus 1–2 snacks such as mashed fruit. Breast milk or formula continues; cow's milk only in cooking until 12 months. Still no salt, sugar or honey.",
    days: [
      ["Ragi porridge with mashed banana", "Vegetable khichdi with ghee, lightly mashed", "Soft unsalted idli pieces with mashed dal"],
      ["Dalia porridge with stewed apple", "Dal rice with mashed lauki", "Plain curd rice"],
      ["Soft unsalted idli dipped in dal", "Palak dal with soft rice", "Mashed sweet potato with crumbled paneer"],
      ["Soft suji upma, no salt", "Moong dal khichdi with carrot", "Soft roti pieces soaked in dal"],
      ["Oats porridge with mashed banana", "Curd rice with grated steamed carrot", "Vegetable dalia khichdi"],
      ["Soft unsalted dosa strips with mashed dal", "Toor dal and rice with mashed pumpkin", "Soft paneer pieces with mashed potato"],
      ["Soft poha porridge", "Vegetable khichdi with ghee", "Plain curd with soft rice"],
    ],
  },
  {
    k: "12-24", l: "12–24 months",
    note: "Chopped family food. Three quarters to one 250 ml katori, 3–4 meals a day plus 1–2 snacks. Take their portion out before adding chilli; keep salt under 2 g a day. No whole nuts; quarter grapes and cherry tomatoes; keep sweets and juice rare.",
    days: [
      ["Vegetable upma", "Dal rice with ghee and soft beans", "Soft roti with mild dal"],
      ["Ragi dosa with curd", "Curd rice with grated cucumber", "Moong dal chilla strips"],
      ["Poha with soft peas", "Mild palak paneer with rice", "Vegetable dalia"],
      ["Besan chilla strips with curd", "Rajma rice, beans mashed", "Paneer bhurji with soft roti"],
      ["Idli with mild sambar", "Vegetable pulao with curd", "Moong dal khichdi with ghee"],
      ["Dalia with milk and chopped banana", "Sambar rice", "Plain paratha strips with curd"],
      ["Ragi porridge with chopped fruit", "Khichdi with mild kadhi", "Soft vegetable uttapam pieces"],
    ],
  },
  {
    k: "24-36", l: "24–36 months",
    note: "Family food at about a quarter of an adult portion, 3 meals and 2 snacks. Keep it mild, with salt under 2 g a day. Mash whole beans and chickpeas lightly, cut round or hard foods small, and skip whole nuts and popcorn.",
    days: [
      ["Aloo paratha with curd", "Dal tadka with rice", "Vegetable khichdi"],
      ["Idli with sambar", "Mild chole rice, chickpeas lightly mashed", "Roti with paneer bhurji"],
      ["Poha with peas and grated carrot", "Rajma rice, beans lightly mashed", "Dosa with mild sambar"],
      ["Besan chilla with curd", "Curd rice with grated carrot", "Vegetable pulao with raita"],
      ["Vegetable upma", "Palak dal with rice", "Methi thepla with curd"],
      ["Ragi dosa with curd", "Sambar rice", "Mild pav bhaji, pav in small pieces"],
      ["Dalia with milk and fruit", "Kadhi chawal", "Paneer paratha strips with curd"],
    ],
  },
];

export const BABY_KEYS = BABY_BANDS.map(b => b.k);

// Monday-first index so the rotation lines up with the app's week.
export const babyDay = (bandKey, dateStr) => {
  const band = BABY_BANDS.find(b => b.k === bandKey);
  if (!band) return null;
  const d = new Date(`${dateStr}T00:00:00`);
  const i = Number.isNaN(d.getTime()) ? 0 : (d.getDay() + 6) % 7;
  return { band, meals: band.days[i] };
};
