import { useState, useEffect, useMemo, useRef } from "react";
import { supabase } from "./supabase";
import { loadFromSupabase, saveToSupabase } from "./sync";
import GroceryScreen from "./components/GroceryScreen.jsx";
import TodayScreen from "./components/TodayScreen.jsx";
import WeekScreen from "./components/WeekScreen.jsx";
import AnalyticsScreen from "./components/AnalyticsScreen.jsx";
import LibraryScreen from "./components/LibraryScreen.jsx";
import ReviewScreen from "./components/ReviewScreen.jsx";
import { Awning, ScriptTitle } from "./components/Brand.jsx";
import MealArt from "./components/MealArt.jsx";
import SuggestSheet from "./components/SuggestSheet.jsx";
import SettingsScreen from "./components/SettingsScreen.jsx";
import { BABY_KEYS } from "./babyMeals.js";
import { allergenOk, dishAllergens, ALLERGENS } from "./allergens.js";
import { FamilyFields, FoodFields } from "./components/PrefFields.jsx";
import { House, CalendarDays, ShoppingBasket, HeartPulse, BookOpen, ClipboardCheck, RefreshCw, Lock, Pin, X, ArrowRight, ArrowLeft, ThumbsUp, ThumbsDown } from "lucide-react";

// ═════════════════════════════════════════════════════════════
// BHOJAN v3 — Indian Vegetarian Family Meal Planner
// 72 Meals · Deep Onboarding · KG Grocery
// ═════════════════════════════════════════════════════════════

// Palette points at the design tokens in index.css; never hard-code a colour here.
const C = { bg: "var(--bg)", card: "var(--surface)", border: "var(--border)", orange: "var(--color-brick)", orangeL: "var(--color-flour)", brown: "var(--fg)", brownM: "var(--fg)", brownL: "var(--muted)", green: "var(--color-navy)", greenBg: "var(--color-flour)", red: "var(--color-stamp)", purple: "var(--color-dusk)" };
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MT = ["breakfast", "lunch", "dinner"];
const ML = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner" };
const MI = { breakfast: "🌅", lunch: "☀️", dinner: "🌙" };

// ═══ MEAL DATABASE — 72 MEALS (23 breakfast, 23 lunch, 26 dinner) ═══
// Each has: ingredients with QTY in metric (4 servings), steps, and optional macros.
// Macros are hand-estimated per serving; the UI shows them as "~" estimates, or "not estimated yet" when absent. Add `img` only with a verified, licensed asset.
const DB = [
  // ── BREAKFAST (30+) ──
  {
    id: "b01", name: "Aloo Paratha", type: "breakfast", region: "North", effort: 30, season: "all", combo: ["Curd", "Pickle"],
    ingredients: [{ n: "Wheat flour", q: "500g" }, { n: "Potato", q: "400g" }, { n: "Green chili", q: "3 pcs" }, { n: "Coriander leaves", q: "30g" }, { n: "Cumin seeds", q: "5g" }, { n: "Ghee", q: "40g" }, { n: "Salt", q: "10g" }],
    tags: ["filling", "kid-friendly", "medium"], noOG: true, macros: { cal: 320, p: 8, c: 45, f: 13, fb: 4 },
    steps: ["Boil, peel and mash potatoes. Mix with chopped chili, coriander, cumin, salt.", "Knead soft dough with wheat flour, water, pinch of salt. Rest 15 min covered.", "Divide dough into balls. Roll, stuff with potato mix, seal edges, roll flat gently.", "Cook on hot tawa with ghee, pressing edges, till golden brown on both sides.", "Serve hot with fresh curd, pickle, and a pat of butter."], similar: ["b12", "b11", "b17"]
  },
  {
    id: "b02", name: "Poha", type: "breakfast", region: "West", effort: 15, season: "all", combo: ["Sev", "Lemon"],
    ingredients: [{ n: "Flattened rice (Poha)", q: "400g" }, { n: "Onion", q: "150g" }, { n: "Peanuts", q: "50g" }, { n: "Curry leaves", q: "10 pcs" }, { n: "Mustard seeds", q: "5g" }, { n: "Turmeric", q: "3g" }, { n: "Green chili", q: "2 pcs" }, { n: "Lemon", q: "1 pc" }, { n: "Sugar", q: "10g" }],
    tags: ["quick", "light", "mild"], noOG: false, macros: { cal: 250, p: 6, c: 40, f: 8, fb: 2 },
    steps: ["Rinse poha gently, drain. Add salt and turmeric, toss.", "Heat oil, splutter mustard seeds, add curry leaves, peanuts, chopped onion.", "Sauté till onion softens. Add green chili.", "Add poha, mix gently on low heat 2-3 min. Add pinch of sugar.", "Squeeze lemon, top with sev and coriander. Serve warm."], similar: ["b03", "b16"]
  },
  {
    id: "b03", name: "Upma", type: "breakfast", region: "South", effort: 20, season: "all", combo: ["Coconut chutney"],
    ingredients: [{ n: "Semolina", q: "250g" }, { n: "Onion", q: "100g" }, { n: "Green chili", q: "2 pcs" }, { n: "Curry leaves", q: "8 pcs" }, { n: "Mustard seeds", q: "5g" }, { n: "Cashew", q: "20g" }, { n: "Ghee", q: "20g" }, { n: "Salt", q: "8g" }],
    tags: ["quick", "filling", "mild"], noOG: false, macros: { cal: 280, p: 7, c: 42, f: 9, fb: 3 },
    steps: ["Dry roast semolina on low flame till fragrant. Set aside.", "Heat ghee, splutter mustard seeds, urad dal, curry leaves, cashews.", "Add chopped onion and green chili, sauté till golden.", "Pour 600ml water, add salt, bring to boil.", "Slowly add semolina stirring continuously. Cook covered 3 min."], similar: ["b02", "b16"]
  },
  {
    id: "b04", name: "Idli Sambhar", type: "breakfast", region: "South", effort: 15, season: "all", combo: ["Coconut chutney"],
    ingredients: [{ n: "Idli batter", q: "500g" }, { n: "Toor dal", q: "150g" }, { n: "Mixed vegetables", q: "200g" }, { n: "Tamarind", q: "20g" }, { n: "Sambhar powder", q: "15g" }, { n: "Mustard seeds", q: "5g" }, { n: "Curry leaves", q: "8 pcs" }],
    tags: ["healthy", "steamed", "medium"], noOG: true, macros: { cal: 220, p: 9, c: 38, f: 4, fb: 5 },
    steps: ["Pour batter into greased idli moulds.", "Steam 10-12 min till toothpick comes clean.", "Cook toor dal soft. Sauté vegetables with sambhar powder.", "Add tamarind water and cooked dal. Simmer 10 min.", "Serve soft idlis with hot sambhar and coconut chutney."], similar: ["b05", "b10"]
  },
  {
    id: "b05", name: "Masala Dosa", type: "breakfast", region: "South", effort: 30, season: "all", combo: ["Chutney", "Sambhar"],
    ingredients: [{ n: "Dosa batter", q: "500g" }, { n: "Potato", q: "300g" }, { n: "Onion", q: "100g" }, { n: "Mustard seeds", q: "5g" }, { n: "Curry leaves", q: "8 pcs" }, { n: "Turmeric", q: "3g" }, { n: "Oil", q: "30ml" }],
    tags: ["filling", "weekend", "medium"], noOG: false, macros: { cal: 310, p: 8, c: 48, f: 10, fb: 3 },
    steps: ["Boil potatoes. Make masala: sauté mustard, curry leaves, onion. Add mashed potato, turmeric.", "Heat flat tawa hot. Pour batter, spread thin circle.", "Drizzle oil around edges. Cook till crisp golden.", "Place potato masala in center. Fold.", "Serve with coconut chutney and sambhar."], similar: ["b04", "b10"]
  },
  {
    id: "b06", name: "Moong Dal Chilla", type: "breakfast", region: "North", effort: 20, season: "all", combo: ["Green chutney", "Curd"],
    ingredients: [{ n: "Moong dal", q: "250g" }, { n: "Green chili", q: "2 pcs" }, { n: "Ginger", q: "10g" }, { n: "Cumin seeds", q: "5g" }, { n: "Coriander leaves", q: "20g" }, { n: "Salt", q: "8g" }, { n: "Oil", q: "15ml" }],
    tags: ["protein", "healthy", "medium"], noOG: true, macros: { cal: 200, p: 14, c: 28, f: 4, fb: 6 },
    steps: ["Soak moong dal 4 hours. Grind smooth with chili, ginger, water.", "Add cumin, coriander, salt. Pouring consistency.", "Heat non-stick tawa. Spread thin like dosa.", "Cook till bottom sets. Flip, cook other side.", "Serve with green chutney and curd."], similar: ["b07", "b14"]
  },
  {
    id: "b07", name: "Besan Chilla", type: "breakfast", region: "North", effort: 15, season: "all", combo: ["Green chutney"],
    ingredients: [{ n: "Besan", q: "200g" }, { n: "Onion", q: "80g" }, { n: "Tomato", q: "80g" }, { n: "Green chili", q: "2 pcs" }, { n: "Coriander leaves", q: "15g" }, { n: "Turmeric", q: "3g" }, { n: "Salt", q: "8g" }],
    tags: ["quick", "protein", "medium"], noOG: false, macros: { cal: 230, p: 12, c: 30, f: 7, fb: 5 },
    steps: ["Mix besan with water to smooth batter. Add chopped vegetables.", "Add turmeric, salt, coriander.", "Pour on hot tawa, spread thin. Cook medium heat.", "Flip when golden. Cook other side.", "Serve with green chutney."], similar: ["b06", "b14"]
  },
  {
    id: "b08", name: "Sabudana Khichdi", type: "breakfast", region: "West", effort: 20, season: "all", combo: ["Curd"],
    ingredients: [{ n: "Sabudana (sago)", q: "250g" }, { n: "Peanuts", q: "60g" }, { n: "Potato", q: "200g" }, { n: "Green chili", q: "2 pcs" }, { n: "Cumin seeds", q: "5g" }, { n: "Rock salt", q: "8g" }, { n: "Ghee", q: "20g" }, { n: "Lemon", q: "1 pc" }],
    tags: ["fasting", "filling", "mild"], noOG: true, macros: { cal: 340, p: 7, c: 55, f: 11, fb: 2 },
    steps: ["Soak sabudana overnight. Drain completely.", "Heat ghee, cumin, chili, cubed potato. Cook till soft.", "Add crushed roasted peanuts.", "Add sabudana, rock salt. Toss gently 5 min.", "Squeeze lemon. Serve with curd."], similar: ["b21"]
  },
  {
    id: "b09", name: "Methi Thepla", type: "breakfast", region: "West", effort: 25, season: "winter", combo: ["Curd", "Pickle", "Chai"],
    ingredients: [{ n: "Wheat flour", q: "300g" }, { n: "Besan", q: "50g" }, { n: "Fenugreek leaves", q: "100g" }, { n: "Curd", q: "60g" }, { n: "Turmeric", q: "3g" }, { n: "Chili powder", q: "5g" }, { n: "Oil", q: "20ml" }, { n: "Salt", q: "8g" }],
    tags: ["healthy", "travel", "medium"], noOG: true, macros: { cal: 260, p: 9, c: 38, f: 8, fb: 4 },
    steps: ["Wash and chop methi leaves fine.", "Mix flour, besan, methi, turmeric, chili, salt, yogurt.", "Knead firm dough. Rest 10 min.", "Roll thin, cook on tawa with oil both sides.", "Serve with curd and pickle."], similar: ["b01", "b17"]
  },
  {
    id: "b10", name: "Rava Dosa", type: "breakfast", region: "South", effort: 15, season: "all", combo: ["Chutney"],
    ingredients: [{ n: "Semolina", q: "150g" }, { n: "Rice flour", q: "100g" }, { n: "Maida", q: "50g" }, { n: "Cumin seeds", q: "5g" }, { n: "Black pepper", q: "3g" }, { n: "Curry leaves", q: "8 pcs" }, { n: "Salt", q: "8g" }],
    tags: ["quick", "crispy", "medium"], noOG: true, macros: { cal: 240, p: 5, c: 38, f: 8, fb: 2 },
    steps: ["Mix semolina, rice flour, maida with water. Add seasoning.", "No fermentation needed.", "Heat tawa very hot. Pour from edges to center.", "Drizzle oil. Cook high heat till crisp.", "Fold and serve with chutney."], similar: ["b05", "b04"]
  },
  {
    id: "b11", name: "Mooli Paratha", type: "breakfast", region: "North", effort: 35, season: "winter", combo: ["Butter", "Curd"],
    ingredients: [{ n: "Wheat flour", q: "400g" }, { n: "White radish", q: "400g" }, { n: "Green chili", q: "3 pcs" }, { n: "Coriander leaves", q: "20g" }, { n: "Ajwain", q: "5g" }, { n: "Ghee", q: "40g" }, { n: "Salt", q: "10g" }],
    tags: ["filling", "seasonal", "medium"], noOG: true, macros: { cal: 300, p: 7, c: 42, f: 12, fb: 4 },
    steps: ["Grate mooli, squeeze water. Save water for dough.", "Mix mooli with chili, coriander, ajwain, salt.", "Knead dough using mooli water.", "Stuff and roll. Cook on tawa with ghee.", "Serve with butter and curd."], similar: ["b01", "b12"]
  },
  {
    id: "b12", name: "Paneer Paratha", type: "breakfast", region: "North", effort: 30, season: "all", combo: ["Curd", "Pickle"],
    ingredients: [{ n: "Wheat flour", q: "400g" }, { n: "Paneer", q: "250g" }, { n: "Green chili", q: "2 pcs" }, { n: "Coriander leaves", q: "20g" }, { n: "Cumin seeds", q: "5g" }, { n: "Ghee", q: "40g" }, { n: "Salt", q: "8g" }],
    tags: ["protein", "filling", "mild"], noOG: true, macros: { cal: 350, p: 14, c: 40, f: 16, fb: 3 },
    steps: ["Grate paneer. Mix with chili, coriander, cumin, salt.", "Knead soft dough.", "Stuff and roll gently.", "Cook with ghee till golden.", "Serve with curd and pickle."], similar: ["b01", "b11"]
  },
  {
    id: "b14", name: "Oats Uttapam", type: "breakfast", region: "South", effort: 15, season: "all", combo: ["Chutney"],
    ingredients: [{ n: "Oats", q: "200g" }, { n: "Semolina", q: "50g" }, { n: "Curd", q: "100g" }, { n: "Onion", q: "50g" }, { n: "Tomato", q: "50g" }, { n: "Capsicum", q: "30g" }, { n: "Salt", q: "8g" }],
    tags: ["healthy", "quick", "mild"], noOG: false, macros: { cal: 210, p: 8, c: 32, f: 6, fb: 4 },
    steps: ["Grind oats. Mix with semolina, curd, water.", "Rest 10 min.", "Pour thick on tawa. Top with chopped vegetables.", "Cook covered. Flip and cook.", "Serve with chutney."], similar: ["b06", "b07"]
  },
  {
    id: "b15", name: "Puri Aloo", type: "breakfast", region: "North", effort: 30, season: "all", combo: ["Pickle"],
    ingredients: [{ n: "Wheat flour", q: "300g" }, { n: "Potato", q: "400g" }, { n: "Onion", q: "100g" }, { n: "Cumin seeds", q: "5g" }, { n: "Turmeric", q: "3g" }, { n: "Oil", q: "500ml" }, { n: "Salt", q: "10g" }],
    tags: ["weekend", "festive", "medium"], noOG: false, macros: { cal: 400, p: 8, c: 52, f: 18, fb: 4 },
    steps: ["Knead stiff dough. Rest 15 min.", "Cook aloo sabzi with cumin, turmeric.", "Roll small puris. Deep fry till puffed golden.", "Drain.", "Serve with aloo sabzi."], similar: ["b01"]
  },
  {
    id: "b16", name: "Vermicelli Upma", type: "breakfast", region: "South", effort: 15, season: "all", combo: ["Chutney"],
    ingredients: [{ n: "Vermicelli", q: "250g" }, { n: "Peanuts", q: "30g" }, { n: "Curry leaves", q: "8 pcs" }, { n: "Mustard seeds", q: "5g" }, { n: "Green chili", q: "2 pcs" }, { n: "Onion", q: "80g" }, { n: "Lemon", q: "1 pc" }, { n: "Salt", q: "8g" }],
    tags: ["quick", "kid-friendly", "mild"], noOG: false, macros: { cal: 260, p: 7, c: 42, f: 7, fb: 2 },
    steps: ["Dry roast vermicelli golden.", "Splutter mustard, curry leaves, peanuts, onion.", "Add water and salt. Boil.", "Add vermicelli. Cover, cook 3 min.", "Squeeze lemon. Serve."], similar: ["b02", "b03"]
  },
  {
    id: "b17", name: "Gobhi Paratha", type: "breakfast", region: "North", effort: 30, season: "winter", combo: ["Butter", "Curd"],
    ingredients: [{ n: "Wheat flour", q: "400g" }, { n: "Cauliflower", q: "350g" }, { n: "Green chili", q: "2 pcs" }, { n: "Amchur", q: "5g" }, { n: "Ghee", q: "40g" }, { n: "Salt", q: "10g" }],
    tags: ["seasonal", "filling", "medium"], noOG: true, macros: { cal: 290, p: 8, c: 40, f: 11, fb: 4 },
    steps: ["Grate cauliflower fine, squeeze water.", "Mix with chili, amchur, salt.", "Knead dough. Stuff and roll.", "Cook with ghee till golden.", "Serve with butter and curd."], similar: ["b01", "b11"]
  },
  {
    id: "b18", name: "Dhokla", type: "breakfast", region: "West", effort: 25, season: "all", combo: ["Green chutney"],
    ingredients: [{ n: "Besan", q: "250g" }, { n: "Curd", q: "100g" }, { n: "Eno fruit salt", q: "5g" }, { n: "Mustard seeds", q: "5g" }, { n: "Curry leaves", q: "8 pcs" }, { n: "Sugar", q: "15g" }, { n: "Lemon", q: "1 pc" }, { n: "Salt", q: "8g" }],
    tags: ["steamed", "light", "mild"], noOG: true, macros: { cal: 180, p: 10, c: 26, f: 4, fb: 3 },
    steps: ["Mix besan, curd, water, salt, turmeric, sugar.", "Add Eno and lemon juice just before steaming.", "Steam 15 min in greased plate.", "Make tadka: mustard, curry leaves, chili, water, sugar.", "Cut and pour tadka. Serve with chutney."], similar: ["b06", "b07"]
  },
  {
    id: "b20", name: "Misal Pav", type: "breakfast", region: "West", effort: 30, season: "all", combo: ["Farsan", "Pav"],
    ingredients: [{ n: "Matki sprouts", q: "250g" }, { n: "Onion", q: "100g" }, { n: "Tomato", q: "100g" }, { n: "Pav buns", q: "8 pcs" }, { n: "Farsan", q: "100g" }, { n: "Misal masala", q: "15g" }, { n: "Oil", q: "20ml" }],
    tags: ["spicy", "filling"], noOG: false, macros: { cal: 380, p: 14, c: 50, f: 12, fb: 8 },
    steps: ["Pressure cook sprouts. Make spicy gravy with onion, tomato, masala.", "Add cooked sprouts to gravy. Simmer.", "Toast pav with butter.", "Serve misal topped with farsan, chopped onion, lemon.", "Eat with buttered pav."], similar: ["b15"]
  },
  {
    id: "b21", name: "Kuttu Puri + Aloo", type: "breakfast", region: "North", effort: 25, season: "all", combo: ["Curd"],
    ingredients: [{ n: "Buckwheat flour", q: "200g" }, { n: "Potato", q: "300g" }, { n: "Rock salt", q: "8g" }, { n: "Cumin seeds", q: "5g" }, { n: "Green chili", q: "2 pcs" }, { n: "Ghee", q: "30g" }],
    tags: ["fasting", "mild"], noOG: true, macros: { cal: 340, p: 7, c: 48, f: 14, fb: 3 },
    steps: ["Mix buckwheat flour with mashed potato, rock salt. Knead.", "Make aloo sabzi with ghee, cumin, chili, rock salt.", "Roll puris. Fry in ghee.", "Drain.", "Serve with aloo and curd."], similar: ["b08"]
  },
  {
    id: "b22", name: "Curd Rice", type: "breakfast", region: "South", effort: 10, season: "summer", combo: ["Pickle", "Papad"],
    ingredients: [{ n: "Cooked rice", q: "400g" }, { n: "Curd", q: "300g" }, { n: "Mustard seeds", q: "5g" }, { n: "Curry leaves", q: "8 pcs" }, { n: "Pomegranate", q: "30g" }, { n: "Salt", q: "8g" }],
    tags: ["cooling", "quick", "mild"], noOG: true, macros: { cal: 280, p: 8, c: 48, f: 6, fb: 2 },
    steps: ["Mix warm rice with curd and salt.", "Make tadka: mustard, curry leaves, green chili.", "Pour over curd rice. Mix.", "Garnish with pomegranate.", "Serve with pickle and papad."], similar: ["b04"]
  },

  // ── LUNCH (30+) ──
  {
    id: "l01", name: "Rajma Chawal", type: "lunch", region: "North", effort: 45, season: "all", combo: ["Salad", "Papad"],
    ingredients: [{ n: "Rajma", q: "300g" }, { n: "Onion", q: "200g" }, { n: "Tomato", q: "300g" }, { n: "Ginger-garlic paste", q: "20g" }, { n: "Rajma masala", q: "15g" }, { n: "Basmati rice", q: "400g" }, { n: "Oil", q: "30ml" }, { n: "Salt", q: "10g" }],
    tags: ["protein", "filling", "kid-friendly", "medium"], noOG: false, macros: { cal: 420, p: 16, c: 62, f: 10, fb: 12 },
    steps: ["Soak rajma overnight. Pressure cook 4-5 whistles.", "Sauté onion till golden. Add ginger-garlic, tomato puree.", "Cook till oil separates. Add masala.", "Add rajma with water. Simmer 20 min.", "Serve over steamed rice."], similar: ["l14", "l03"]
  },
  {
    id: "l02", name: "Dal Makhani + Roti", type: "lunch", region: "North", effort: 60, season: "winter", combo: ["Roti", "Raita"],
    ingredients: [{ n: "Urad dal", q: "200g" }, { n: "Rajma", q: "50g" }, { n: "Butter", q: "60g" }, { n: "Cream", q: "60ml" }, { n: "Tomato", q: "200g" }, { n: "Ginger-garlic paste", q: "15g" }, { n: "Kasuri methi", q: "5g" }, { n: "Wheat flour", q: "400g" }, { n: "Salt", q: "10g" }],
    tags: ["rich", "weekend", "medium"], noOG: false, macros: { cal: 450, p: 15, c: 48, f: 22, fb: 8 },
    steps: ["Soak dal overnight. Pressure cook very soft.", "Sauté ginger-garlic and tomato puree in butter.", "Add spices and dal. Simmer 40 min on low.", "Add cream and kasuri methi.", "Serve with hot rotis."], similar: ["l01", "l12"]
  },
  {
    id: "l03", name: "Chole Bhature", type: "lunch", region: "North", effort: 60, season: "all", combo: ["Lassi", "Pickle"],
    ingredients: [{ n: "Chickpeas", q: "300g" }, { n: "Onion", q: "200g" }, { n: "Tomato", q: "200g" }, { n: "Maida", q: "300g" }, { n: "Curd", q: "60g" }, { n: "Chole masala", q: "20g" }, { n: "Tea bag", q: "1 pc" }, { n: "Oil", q: "500ml" }],
    tags: ["weekend", "festive", "spicy"], noOG: false, macros: { cal: 520, p: 16, c: 60, f: 24, fb: 10 },
    steps: ["Soak chickpeas overnight. Boil with tea bag for colour.", "Make masala gravy with onion, tomato, spices.", "Add chickpeas. Simmer thick.", "Knead bhatura dough with maida, yogurt. Rest and fry.", "Serve with pickled onion and lassi."], similar: ["l01", "l14"]
  },
  {
    id: "l04", name: "Kadhi Chawal", type: "lunch", region: "North", effort: 30, season: "monsoon", combo: ["Rice", "Papad"],
    ingredients: [{ n: "Besan", q: "100g" }, { n: "Curd", q: "400g" }, { n: "Onion", q: "80g" }, { n: "Fenugreek seeds", q: "5g" }, { n: "Turmeric", q: "3g" }, { n: "Basmati rice", q: "400g" }, { n: "Ghee", q: "20g" }, { n: "Salt", q: "10g" }],
    tags: ["comfort", "monsoon", "mild"], noOG: false, macros: { cal: 350, p: 12, c: 50, f: 11, fb: 3 },
    steps: ["Whisk besan + curd + water smooth.", "Make and fry pakoras.", "Make tadka, pour besan mix. Stir. Simmer 20 min.", "Add pakoras. Cook 5 min.", "Serve with steamed rice."], similar: ["l19", "l12"]
  },
  {
    id: "l05", name: "Palak Paneer + Rice", type: "lunch", region: "North", effort: 30, season: "winter", combo: ["Rice", "Raita"],
    ingredients: [{ n: "Paneer", q: "300g" }, { n: "Spinach", q: "500g" }, { n: "Onion", q: "100g" }, { n: "Tomato", q: "100g" }, { n: "Cream", q: "40ml" }, { n: "Ginger", q: "10g" }, { n: "Garam masala", q: "5g" }, { n: "Rice", q: "400g" }, { n: "Salt", q: "10g" }],
    tags: ["healthy", "iron-rich", "medium"], noOG: false, macros: { cal: 380, p: 20, c: 28, f: 22, fb: 6 },
    steps: ["Blanch spinach. Blend.", "Sauté onion, ginger, tomato. Blend.", "Cook paste with spices. Add spinach puree.", "Add paneer. Cook 5 min.", "Finish with cream. Serve with rice."], similar: ["l08"]
  },
  {
    id: "l06", name: "Sambhar Rice", type: "lunch", region: "South", effort: 30, season: "all", combo: ["Papad", "Pickle"],
    ingredients: [{ n: "Toor dal", q: "200g" }, { n: "Mixed vegetables", q: "300g" }, { n: "Tamarind", q: "20g" }, { n: "Sambhar powder", q: "15g" }, { n: "Mustard seeds", q: "5g" }, { n: "Rice", q: "400g" }, { n: "Salt", q: "10g" }],
    tags: ["healthy", "everyday", "medium"], noOG: true, macros: { cal: 380, p: 14, c: 60, f: 8, fb: 10 },
    steps: ["Cook toor dal soft. Mash.", "Cook vegetables separately.", "Make tadka. Add tamarind, sambhar powder, vegetables, dal.", "Simmer 10 min.", "Serve over rice."], similar: ["l23", "l04"]
  },
  {
    id: "l08", name: "Paneer Butter Masala + Naan", type: "lunch", region: "North", effort: 35, season: "all", combo: ["Naan", "Raita"],
    ingredients: [{ n: "Paneer", q: "300g" }, { n: "Tomato", q: "300g" }, { n: "Cashew", q: "30g" }, { n: "Butter", q: "60g" }, { n: "Cream", q: "60ml" }, { n: "Onion", q: "100g" }, { n: "Kasuri methi", q: "5g" }, { n: "Naan", q: "6 pcs" }, { n: "Salt", q: "10g" }],
    tags: ["rich", "kid-friendly", "medium"], noOG: false, macros: { cal: 450, p: 18, c: 22, f: 32, fb: 3 },
    steps: ["Blend tomato, onion, cashew smooth.", "Cook paste in butter till thick.", "Add spices, sugar, salt.", "Add paneer and cream. Simmer 5 min.", "Finish with kasuri methi. Serve with naan."], similar: ["l05"]
  },
  {
    id: "l10", name: "Pav Bhaji", type: "lunch", region: "West", effort: 35, season: "all", combo: ["Pav", "Onion", "Lemon"],
    ingredients: [{ n: "Potato", q: "400g" }, { n: "Cauliflower", q: "200g" }, { n: "Carrot", q: "100g" }, { n: "Green peas", q: "100g" }, { n: "Tomato", q: "200g" }, { n: "Butter", q: "80g" }, { n: "Pav bhaji masala", q: "20g" }, { n: "Pav buns", q: "12 pcs" }, { n: "Onion", q: "100g" }, { n: "Lemon", q: "2 pcs" }],
    tags: ["street-food", "kid-friendly", "medium"], noOG: false, macros: { cal: 420, p: 10, c: 58, f: 16, fb: 6 },
    steps: ["Boil and mash all vegetables.", "Sauté onion, tomato in butter.", "Add mashed vegetables, masala. Mash together.", "Cook 10 min, adding water.", "Toast pav. Serve with butter, onion, lemon."], similar: ["l03"]
  },
  {
    id: "l12", name: "Dal Tadka + Jeera Rice", type: "lunch", region: "North", effort: 25, season: "all", combo: ["Papad", "Salad"],
    ingredients: [{ n: "Toor dal", q: "250g" }, { n: "Onion", q: "100g" }, { n: "Tomato", q: "150g" }, { n: "Ghee", q: "30g" }, { n: "Cumin seeds", q: "5g" }, { n: "Garlic", q: "10g" }, { n: "Basmati rice", q: "400g" }, { n: "Turmeric", q: "3g" }, { n: "Salt", q: "10g" }],
    tags: ["everyday", "comfort", "mild"], noOG: false, macros: { cal: 370, p: 14, c: 56, f: 10, fb: 8 },
    steps: ["Pressure cook dal with turmeric. Mash.", "Make jeera rice separately.", "Make sizzling tadka with ghee, cumin, garlic, onion, tomato.", "Pour over dal.", "Serve with jeera rice and papad."], similar: ["l01", "l04"]
  },
  {
    id: "l13", name: "Veg Biryani", type: "lunch", region: "South", effort: 45, season: "all", combo: ["Raita"],
    ingredients: [{ n: "Basmati rice", q: "500g" }, { n: "Mixed vegetables", q: "300g" }, { n: "Onion", q: "250g" }, { n: "Curd", q: "100g" }, { n: "Biryani masala", q: "20g" }, { n: "Saffron", q: "1g" }, { n: "Mint leaves", q: "30g" }, { n: "Ghee", q: "40g" }, { n: "Curd", q: "200g" }, { n: "Cucumber", q: "100g" }],
    tags: ["weekend", "festive", "medium"], noOG: false, macros: { cal: 440, p: 10, c: 65, f: 16, fb: 4 },
    steps: ["Soak rice. Par-boil 70% done.", "Fry onion slices golden.", "Cook vegetables with yogurt, masala, mint.", "Layer vegetables, rice, fried onions, saffron milk.", "Seal and dum cook 25 min. Serve with raita."], similar: ["l17", "l08"]
  },
  {
    id: "l14", name: "Chana Masala + Rice", type: "lunch", region: "North", effort: 30, season: "all", combo: ["Rice", "Raita"],
    ingredients: [{ n: "Chickpeas", q: "300g" }, { n: "Onion", q: "200g" }, { n: "Tomato", q: "200g" }, { n: "Chole masala", q: "15g" }, { n: "Ginger", q: "10g" }, { n: "Basmati rice", q: "400g" }, { n: "Salt", q: "10g" }],
    tags: ["protein", "everyday", "spicy"], noOG: false, macros: { cal: 400, p: 15, c: 60, f: 10, fb: 12 },
    steps: ["Soak and cook chickpeas.", "Sauté onion, ginger, tomato.", "Add masala. Add chickpeas. Simmer.", "Mash a few for thickness.", "Serve with rice and raita."], similar: ["l01", "l03"]
  },
  {
    id: "l17", name: "Veg Pulao + Raita", type: "lunch", region: "North", effort: 25, season: "all", combo: ["Raita", "Papad"],
    ingredients: [{ n: "Basmati rice", q: "400g" }, { n: "Mixed vegetables", q: "250g" }, { n: "Onion", q: "80g" }, { n: "Cumin seeds", q: "5g" }, { n: "Bay leaf", q: "2 pcs" }, { n: "Whole spices", q: "5g" }, { n: "Ghee", q: "20g" }, { n: "Curd", q: "200g" }, { n: "Cucumber", q: "80g" }, { n: "Salt", q: "10g" }],
    tags: ["quick", "one-pot", "mild"], noOG: false, macros: { cal: 380, p: 9, c: 58, f: 12, fb: 4 },
    steps: ["Soak rice 20 min.", "Sauté whole spices, onion, vegetables in ghee.", "Add rice, salt, water. Cook.", "Make cucumber raita.", "Serve together."], similar: ["l13", "l12"]
  },
  {
    id: "l19", name: "Khichdi + Kadhi", type: "lunch", region: "West", effort: 25, season: "monsoon", combo: ["Papad", "Pickle"],
    ingredients: [{ n: "Rice", q: "250g" }, { n: "Moong dal", q: "125g" }, { n: "Turmeric", q: "3g" }, { n: "Ghee", q: "30g" }, { n: "Cumin seeds", q: "5g" }, { n: "Besan", q: "50g" }, { n: "Curd", q: "200g" }, { n: "Salt", q: "10g" }],
    tags: ["comfort", "healing", "mild"], noOG: true, macros: { cal: 340, p: 12, c: 52, f: 9, fb: 5 },
    steps: ["Wash rice and dal. Pressure cook soft with turmeric, ghee.", "Make mini kadhi: besan + curd + water. Boil.", "Add tadka to kadhi.", "Top khichdi with ghee.", "Serve with kadhi, papad, pickle."], similar: ["l04", "l12"]
  },
  {
    id: "l23", name: "Rasam Rice", type: "lunch", region: "South", effort: 20, season: "monsoon", combo: ["Papad"],
    ingredients: [{ n: "Tomato", q: "200g" }, { n: "Tamarind", q: "15g" }, { n: "Black pepper", q: "5g" }, { n: "Cumin seeds", q: "5g" }, { n: "Curry leaves", q: "8 pcs" }, { n: "Mustard seeds", q: "5g" }, { n: "Basmati rice", q: "400g" }, { n: "Salt", q: "8g" }],
    tags: ["light", "healing", "medium"], noOG: true, macros: { cal: 280, p: 7, c: 52, f: 5, fb: 3 },
    steps: ["Mash tomato. Add tamarind water, pepper, cumin, salt.", "Boil. Let it froth.", "Make mustard-curry leaf tadka.", "Pour over rasam.", "Serve over rice."], similar: ["l06", "l04"]
  },
  {
    id: "l25", name: "Matar Paneer + Rice", type: "lunch", region: "North", effort: 30, season: "winter", combo: ["Rice", "Raita"],
    ingredients: [{ n: "Paneer", q: "250g" }, { n: "Green peas", q: "200g" }, { n: "Onion", q: "150g" }, { n: "Tomato", q: "200g" }, { n: "Ginger-garlic paste", q: "15g" }, { n: "Garam masala", q: "5g" }, { n: "Basmati rice", q: "400g" }, { n: "Curd", q: "150g" }, { n: "Salt", q: "10g" }],
    tags: ["everyday", "kid-friendly", "medium"], noOG: false, macros: { cal: 400, p: 18, c: 35, f: 21, fb: 5 },
    steps: ["Sauté onion golden. Add ginger-garlic.", "Add tomato puree, spices. Cook thick.", "Add peas, water. Cook 5 min.", "Add paneer. Simmer.", "Serve with rice and raita."], similar: ["l05", "l08"]
  },

  // ── DINNER — NO ROTI-SABZI! Rice bowls, one-pots, wraps, pasta, dosas ──
  {
    id: "d01", name: "Paneer Tikka Rice Bowl", type: "dinner", region: "North", effort: 30, season: "all", combo: ["Mint chutney"],
    ingredients: [{ n: "Paneer", q: "300g" }, { n: "Capsicum", q: "100g" }, { n: "Onion", q: "100g" }, { n: "Curd", q: "80g" }, { n: "Tikka masala", q: "15g" }, { n: "Basmati rice", q: "400g" }, { n: "Lemon", q: "1 pc" }, { n: "Salt", q: "10g" }],
    tags: ["protein", "bowl", "medium"], noOG: false, macros: { cal: 420, p: 20, c: 45, f: 18, fb: 3 },
    steps: ["Marinate paneer cubes and vegetables in yogurt + tikka masala 20 min.", "Grill or pan-fry till charred.", "Cook aromatic rice with cumin.", "Assemble bowl: rice base, tikka on top, drizzle mint chutney.", "Squeeze lemon. Serve warm."], similar: ["d02", "d16"]
  },
  {
    id: "d02", name: "Veg Biryani (One-Pot)", type: "dinner", region: "South", effort: 40, season: "all", combo: ["Raita"],
    ingredients: [{ n: "Basmati rice", q: "400g" }, { n: "Mixed vegetables", q: "300g" }, { n: "Onion", q: "200g" }, { n: "Curd", q: "80g" }, { n: "Biryani masala", q: "15g" }, { n: "Saffron", q: "1g" }, { n: "Mint leaves", q: "20g" }, { n: "Ghee", q: "30g" }, { n: "Curd", q: "200g" }, { n: "Cucumber", q: "100g" }],
    tags: ["one-pot", "festive", "medium"], noOG: false, macros: { cal: 440, p: 10, c: 62, f: 16, fb: 4 },
    steps: ["Fry sliced onions golden in ghee.", "Cook vegetables with yogurt and masala.", "Layer par-boiled rice and vegetable mixture.", "Top with saffron milk, mint, fried onions. Seal and dum 25 min.", "Serve with cucumber raita."], similar: ["d01", "d06"]
  },
  {
    id: "d03", name: "Masala Dosa Dinner", type: "dinner", region: "South", effort: 25, season: "all", combo: ["Sambhar", "Chutney"],
    ingredients: [{ n: "Dosa batter", q: "500g" }, { n: "Potato", q: "300g" }, { n: "Onion", q: "100g" }, { n: "Mustard seeds", q: "5g" }, { n: "Curry leaves", q: "8 pcs" }, { n: "Toor dal", q: "150g" }, { n: "Tamarind", q: "15g" }, { n: "Oil", q: "30ml" }],
    tags: ["south-indian", "light", "medium"], noOG: false, macros: { cal: 320, p: 9, c: 48, f: 10, fb: 4 },
    steps: ["Make potato masala with mustard, curry leaf, onion.", "Make fresh sambhar with toor dal and vegetables.", "Spread dosa batter thin on hot tawa. Crisp.", "Fill with potato masala.", "Serve with sambhar and coconut chutney."], similar: ["d04", "d11"]
  },
  {
    id: "d04", name: "Uttapam Platter", type: "dinner", region: "South", effort: 20, season: "all", combo: ["Sambhar", "Chutney"],
    ingredients: [{ n: "Dosa batter", q: "500g" }, { n: "Onion", q: "80g" }, { n: "Tomato", q: "80g" }, { n: "Capsicum", q: "50g" }, { n: "Carrot", q: "50g" }, { n: "Toor dal", q: "100g" }, { n: "Oil", q: "20ml" }],
    tags: ["quick", "light", "mild"], noOG: false, macros: { cal: 280, p: 9, c: 42, f: 8, fb: 4 },
    steps: ["Pour thick dosa batter on tawa.", "Top with chopped onion, tomato, capsicum, carrot.", "Cook covered on medium heat.", "Make quick sambhar.", "Serve platter of uttapams with sambhar and chutney."], similar: ["d03", "d11"]
  },
  {
    id: "d05", name: "Veg Khichdi Bowl", type: "dinner", region: "West", effort: 20, season: "monsoon", combo: ["Papad", "Pickle", "Curd"],
    ingredients: [{ n: "Rice", q: "250g" }, { n: "Moong dal", q: "125g" }, { n: "Mixed vegetables", q: "200g" }, { n: "Ghee", q: "30g" }, { n: "Turmeric", q: "3g" }, { n: "Cumin seeds", q: "5g" }, { n: "Papad", q: "6 pcs" }, { n: "Curd", q: "200g" }, { n: "Pickle", q: "30g" }],
    tags: ["comfort", "healing", "bowl", "mild"], noOG: true, macros: { cal: 340, p: 12, c: 50, f: 10, fb: 5 },
    steps: ["Wash rice and dal. Pressure cook with vegetables, turmeric, salt.", "Let it be soft and porridge-like.", "Top with generous ghee.", "Fry papad.", "Serve in bowl with curd and pickle on the side."], similar: ["d10", "d12"]
  },
  {
    id: "d06", name: "Veg Fried Rice + Manchurian", type: "dinner", region: "Fusion", effort: 30, season: "all", combo: [],
    ingredients: [{ n: "Cooked rice", q: "500g" }, { n: "Cabbage", q: "100g" }, { n: "Carrot", q: "80g" }, { n: "Capsicum", q: "80g" }, { n: "Spring onion", q: "50g" }, { n: "Soy sauce", q: "30ml" }, { n: "Vinegar", q: "15ml" }, { n: "Cornflour", q: "30g" }, { n: "Chili sauce", q: "15ml" }, { n: "Oil", q: "40ml" }],
    tags: ["kid-friendly", "fusion", "medium"], noOG: false, macros: { cal: 400, p: 10, c: 58, f: 14, fb: 4 },
    steps: ["Julienne all vegetables thin.", "Wok on high heat: toss vegetables 2 min.", "Add cold rice, soy sauce, vinegar. Toss vigorously.", "For manchurian: grate cabbage + carrot, mix cornflour, shape balls, fry.", "Make sauce. Toss balls in sauce. Serve with fried rice."], similar: ["d07", "d08"]
  },
  {
    id: "d07", name: "Veg Hakka Noodles", type: "dinner", region: "Fusion", effort: 20, season: "all", combo: ["Manchurian"],
    ingredients: [{ n: "Hakka noodles", q: "400g" }, { n: "Cabbage", q: "100g" }, { n: "Carrot", q: "80g" }, { n: "Capsicum", q: "80g" }, { n: "Spring onion", q: "50g" }, { n: "Soy sauce", q: "30ml" }, { n: "Vinegar", q: "15ml" }, { n: "Chili sauce", q: "10ml" }, { n: "Oil", q: "30ml" }],
    tags: ["quick", "kid-friendly", "fusion", "medium"], noOG: false, macros: { cal: 350, p: 9, c: 52, f: 12, fb: 4 },
    steps: ["Boil noodles al dente. Drain, toss with oil.", "Julienne vegetables.", "Wok high heat: vegetables 2 min.", "Add noodles, sauces. Toss vigorously.", "Garnish with spring onion. Serve hot."], similar: ["d06", "d08"]
  },
  {
    id: "d08", name: "Masala Pasta", type: "dinner", region: "Fusion", effort: 20, season: "all", combo: ["Garlic bread"],
    ingredients: [{ n: "Penne pasta", q: "400g" }, { n: "Onion", q: "100g" }, { n: "Tomato", q: "200g" }, { n: "Capsicum", q: "80g" }, { n: "Cream", q: "40ml" }, { n: "Italian herbs", q: "5g" }, { n: "Chili flakes", q: "3g" }, { n: "Cheese", q: "50g" }, { n: "Oil", q: "20ml" }, { n: "Salt", q: "8g" }],
    tags: ["kid-friendly", "fusion", "quick", "mild"], noOG: false, macros: { cal: 380, p: 12, c: 52, f: 14, fb: 3 },
    steps: ["Boil pasta al dente. Reserve pasta water.", "Sauté onion, capsicum. Add tomato, herbs, chili.", "Cook sauce thick. Add cream.", "Toss pasta in sauce with splash of pasta water.", "Top with cheese. Serve."], similar: ["d07", "d06"]
  },
  {
    id: "d09", name: "Paneer Wrap / Frankie", type: "dinner", region: "West", effort: 25, season: "all", combo: ["Green chutney"],
    ingredients: [{ n: "Wheat flour", q: "300g" }, { n: "Paneer", q: "250g" }, { n: "Capsicum", q: "80g" }, { n: "Onion", q: "100g" }, { n: "Tikka masala", q: "10g" }, { n: "Curd", q: "50g" }, { n: "Lemon", q: "1 pc" }, { n: "Oil", q: "20ml" }],
    tags: ["wrap", "fun", "quick", "medium"], noOG: false, macros: { cal: 380, p: 18, c: 38, f: 18, fb: 3 },
    steps: ["Marinate paneer and veggies in yogurt + masala.", "Make thin roomali-style rotis on tawa.", "Grill paneer filling till charred.", "Spread green chutney on roti, add filling, squeeze lemon.", "Roll tight and serve."], similar: ["d01", "d13"]
  },
  {
    id: "d10", name: "Dal Khichdi + Papad + Curd", type: "dinner", region: "North", effort: 20, season: "all", combo: ["Papad", "Curd", "Pickle"],
    ingredients: [{ n: "Rice", q: "250g" }, { n: "Moong dal", q: "125g" }, { n: "Ghee", q: "30g" }, { n: "Cumin seeds", q: "5g" }, { n: "Turmeric", q: "3g" }, { n: "Papad", q: "6 pcs" }, { n: "Curd", q: "300g" }, { n: "Pickle", q: "30g" }, { n: "Salt", q: "10g" }],
    tags: ["comfort", "light", "everyday", "mild"], noOG: true, macros: { cal: 360, p: 13, c: 52, f: 10, fb: 5 },
    steps: ["Wash rice + dal. Cook soft with turmeric, cumin, ghee, salt.", "Should be soft, porridge consistency.", "Top with generous ghee.", "Fry papad crisp.", "Serve with cold curd and pickle."], similar: ["d05", "d12"]
  },
  {
    id: "d11", name: "Idli + Sambhar Dinner", type: "dinner", region: "South", effort: 15, season: "all", combo: ["Chutney"],
    ingredients: [{ n: "Idli batter", q: "500g" }, { n: "Toor dal", q: "150g" }, { n: "Mixed vegetables", q: "200g" }, { n: "Sambhar powder", q: "15g" }, { n: "Tamarind", q: "15g" }, { n: "Grated coconut", q: "50g" }, { n: "Salt", q: "10g" }],
    tags: ["light", "steamed", "healthy", "medium"], noOG: true, macros: { cal: 250, p: 10, c: 40, f: 5, fb: 5 },
    steps: ["Steam idlis in greased moulds.", "Cook thick sambhar with lots of vegetables.", "Make fresh coconut chutney.", "Serve hot idlis with sambhar and chutney.", "Light, easily digestible dinner."], similar: ["d03", "d04"]
  },
  {
    id: "d12", name: "Tomato Rice Bowl", type: "dinner", region: "South", effort: 20, season: "all", combo: ["Raita", "Papad"],
    ingredients: [{ n: "Basmati rice", q: "400g" }, { n: "Tomato", q: "300g" }, { n: "Onion", q: "80g" }, { n: "Peanuts", q: "30g" }, { n: "Curry leaves", q: "8 pcs" }, { n: "Mustard seeds", q: "5g" }, { n: "Turmeric", q: "3g" }, { n: "Ghee", q: "20g" }, { n: "Curd", q: "200g" }, { n: "Salt", q: "10g" }],
    tags: ["one-pot", "tangy", "quick", "medium"], noOG: false, macros: { cal: 360, p: 9, c: 56, f: 11, fb: 4 },
    steps: ["Cook rice. Roast peanuts.", "Make tomato masala with onion, spices.", "Mix with rice. Add peanuts.", "Make quick raita.", "Serve in bowls."], similar: ["d05", "d15"]
  },
  {
    id: "d13", name: "Stuffed Paratha Dinner", type: "dinner", region: "North", effort: 35, season: "winter", combo: ["Curd", "Pickle"],
    ingredients: [{ n: "Wheat flour", q: "400g" }, { n: "Paneer", q: "200g" }, { n: "Potato", q: "200g" }, { n: "Onion", q: "50g" }, { n: "Curd", q: "300g" }, { n: "Pickle", q: "30g" }, { n: "Ghee", q: "40g" }, { n: "Salt", q: "10g" }],
    tags: ["filling", "winter", "medium"], noOG: false, macros: { cal: 400, p: 15, c: 45, f: 18, fb: 4 },
    steps: ["Make paneer-aloo filling with spices.", "Knead dough. Stuff and roll parathas.", "Cook on tawa with ghee.", "Beat curd with onion, cumin for raita.", "Serve parathas with curd and pickle — a complete dinner."], similar: ["d01", "d09"]
  },
  {
    id: "d14", name: "Rajma Rice Bowl", type: "dinner", region: "North", effort: 40, season: "all", combo: ["Salad"],
    ingredients: [{ n: "Rajma", q: "250g" }, { n: "Onion", q: "150g" }, { n: "Tomato", q: "200g" }, { n: "Ginger-garlic paste", q: "15g" }, { n: "Basmati rice", q: "400g" }, { n: "Cucumber", q: "80g" }, { n: "Lemon", q: "1 pc" }, { n: "Salt", q: "10g" }],
    tags: ["protein", "bowl", "medium"], noOG: false, macros: { cal: 420, p: 16, c: 60, f: 10, fb: 12 },
    steps: ["Soak rajma overnight. Pressure cook.", "Make rich gravy with onion, tomato, spices.", "Cook rice aromatic.", "Assemble bowl: rice, rajma on top, fresh salad on side.", "Squeeze lemon. Hearty dinner."], similar: ["d01", "d15"]
  },
  {
    id: "d15", name: "Curd Rice + Pickle Dinner", type: "dinner", region: "South", effort: 10, season: "summer", combo: ["Pickle", "Papad"],
    ingredients: [{ n: "Cooked rice", q: "500g" }, { n: "Curd", q: "400g" }, { n: "Mustard seeds", q: "5g" }, { n: "Curry leaves", q: "8 pcs" }, { n: "Pomegranate", q: "30g" }, { n: "Pickle", q: "30g" }, { n: "Papad", q: "6 pcs" }, { n: "Salt", q: "8g" }],
    tags: ["cooling", "quick", "summer", "mild"], noOG: true, macros: { cal: 300, p: 9, c: 48, f: 7, fb: 2 },
    steps: ["Mix warm rice with fresh curd. Salt.", "Make tadka: mustard, curry leaf, green chili.", "Pour over curd rice.", "Garnish with pomegranate.", "Serve with favourite pickle and fried papad."], similar: ["d05", "d12"]
  },
  {
    id: "d16", name: "Veg Pulao Dinner", type: "dinner", region: "North", effort: 25, season: "all", combo: ["Raita", "Pickle"],
    ingredients: [{ n: "Basmati rice", q: "400g" }, { n: "Mixed vegetables", q: "250g" }, { n: "Onion", q: "80g" }, { n: "Whole spices", q: "5g" }, { n: "Ghee", q: "20g" }, { n: "Curd", q: "200g" }, { n: "Cucumber", q: "80g" }, { n: "Salt", q: "10g" }],
    tags: ["one-pot", "quick", "mild"], noOG: false, macros: { cal: 370, p: 9, c: 55, f: 12, fb: 4 },
    steps: ["Sauté whole spices and onion in ghee.", "Add vegetables, sauté 2 min.", "Add soaked rice, water. Cook.", "Make raita.", "Serve pulao with raita."], similar: ["d02", "d12"]
  },
  {
    id: "d17", name: "Malai Kofta Rice", type: "dinner", region: "North", effort: 45, season: "all", combo: ["Rice"],
    ingredients: [{ n: "Paneer", q: "200g" }, { n: "Potato", q: "200g" }, { n: "Cashew", q: "30g" }, { n: "Tomato", q: "250g" }, { n: "Onion", q: "150g" }, { n: "Cream", q: "60ml" }, { n: "Basmati rice", q: "400g" }, { n: "Oil", q: "200ml" }, { n: "Salt", q: "10g" }],
    tags: ["rich", "special", "mild"], noOG: false, macros: { cal: 480, p: 16, c: 50, f: 24, fb: 3 },
    steps: ["Mash paneer + potato. Stuff with cashew. Shape balls. Fry golden.", "Blend onion, tomato, cashew. Cook with spices.", "Add cream. Adjust gravy.", "Place koftas in gravy before serving.", "Serve over aromatic rice."], similar: ["d01", "d02"]
  },
  {
    id: "d18", name: "Pav Bhaji Dinner", type: "dinner", region: "West", effort: 30, season: "all", combo: ["Pav", "Onion"],
    ingredients: [{ n: "Potato", q: "400g" }, { n: "Cauliflower", q: "150g" }, { n: "Mixed vegetables", q: "200g" }, { n: "Butter", q: "80g" }, { n: "Pav bhaji masala", q: "20g" }, { n: "Pav buns", q: "12 pcs" }, { n: "Onion", q: "100g" }, { n: "Lemon", q: "2 pcs" }],
    tags: ["street-food", "fun", "medium"], noOG: false, macros: { cal: 420, p: 10, c: 56, f: 18, fb: 6 },
    steps: ["Boil and mash all vegetables.", "Cook with butter, masala, onion, tomato.", "Mash everything smooth.", "Toast pav in butter.", "Serve bhaji with buttered pav, onion, lemon."], similar: ["d06", "d09"]
  },
  {
    id: "d19", name: "Kadhi Chawal Dinner", type: "dinner", region: "North", effort: 30, season: "monsoon", combo: ["Rice", "Papad"],
    ingredients: [{ n: "Besan", q: "100g" }, { n: "Curd", q: "400g" }, { n: "Onion", q: "80g" }, { n: "Basmati rice", q: "400g" }, { n: "Ghee", q: "20g" }, { n: "Mustard seeds", q: "5g" }, { n: "Fenugreek seeds", q: "3g" }, { n: "Salt", q: "10g" }],
    tags: ["comfort", "monsoon", "mild"], noOG: false, macros: { cal: 360, p: 12, c: 52, f: 11, fb: 3 },
    steps: ["Whisk besan + curd + water smooth.", "Make pakoras. Fry golden.", "Cook kadhi with tadka. Simmer 20 min.", "Add pakoras.", "Serve over steamed rice with papad."], similar: ["d05", "d10"]
  },
  {
    id: "d20", name: "Sarson Saag + Makki Roti", type: "dinner", region: "North", effort: 45, season: "winter", combo: ["Jaggery", "Butter"],
    ingredients: [{ n: "Mustard greens", q: "500g" }, { n: "Spinach", q: "200g" }, { n: "Maize flour", q: "250g" }, { n: "Ghee", q: "40g" }, { n: "Ginger", q: "10g" }, { n: "Green chili", q: "2 pcs" }, { n: "Butter", q: "30g" }, { n: "Jaggery", q: "20g" }],
    tags: ["seasonal", "punjabi", "medium"], noOG: true, macros: { cal: 360, p: 10, c: 44, f: 16, fb: 8 },
    steps: ["Chop and pressure cook greens with ginger, chili.", "Blend coarsely. Cook on low 30 min.", "Pat makki rotis. Cook on tawa with ghee.", "Top saag with butter.", "Serve with makki roti and jaggery."], similar: ["d13"]
  },
  {
    id: "d21", name: "Cheese Grilled Sandwich", type: "dinner", region: "Fusion", effort: 15, season: "all", combo: ["Tomato soup"],
    ingredients: [{ n: "Bread", q: "12 pcs" }, { n: "Cheese", q: "150g" }, { n: "Capsicum", q: "50g" }, { n: "Onion", q: "50g" }, { n: "Tomato", q: "80g" }, { n: "Corn", q: "50g" }, { n: "Green chutney", q: "30g" }, { n: "Butter", q: "40g" }, { n: "Mixed vegetables", q: "200g" }, { n: "Salt", q: "8g" }],
    tags: ["quick", "kid-friendly", "fusion", "mild"], noOG: false, macros: { cal: 350, p: 14, c: 38, f: 16, fb: 3 },
    steps: ["Spread green chutney on bread. Layer cheese, chopped vegetables.", "Grill in sandwich maker or on tawa with butter.", "For soup: cook vegetables, blend, season.", "Cut sandwiches diagonally.", "Serve with hot tomato soup."], similar: ["d08", "d09"]
  },
  {
    id: "d22", name: "Lemon Rice Bowl", type: "dinner", region: "South", effort: 15, season: "summer", combo: ["Papad", "Pickle"],
    ingredients: [{ n: "Cooked rice", q: "500g" }, { n: "Lemon", q: "3 pcs" }, { n: "Peanuts", q: "40g" }, { n: "Mustard seeds", q: "5g" }, { n: "Curry leaves", q: "10 pcs" }, { n: "Turmeric", q: "3g" }, { n: "Green chili", q: "3 pcs" }, { n: "Oil", q: "20ml" }, { n: "Salt", q: "8g" }],
    tags: ["tangy", "quick", "summer", "mild"], noOG: true, macros: { cal: 320, p: 8, c: 52, f: 10, fb: 3 },
    steps: ["Cook rice. Cool slightly.", "Make tadka: mustard, curry leaves, peanuts, chili, turmeric.", "Add rice to tadka. Toss.", "Squeeze generous lemon juice. Mix.", "Serve with papad and pickle."], similar: ["d12", "d15"]
  },
  {
    id: "d23", name: "Tamarind Rice (Puliyogare)", type: "dinner", region: "South", effort: 20, season: "all", combo: ["Papad", "Curd"],
    ingredients: [{ n: "Cooked rice", q: "500g" }, { n: "Tamarind", q: "30g" }, { n: "Peanuts", q: "40g" }, { n: "Sesame seeds", q: "15g" }, { n: "Curry leaves", q: "10 pcs" }, { n: "Mustard seeds", q: "5g" }, { n: "Turmeric", q: "3g" }, { n: "Jaggery", q: "10g" }, { n: "Oil", q: "20ml" }],
    tags: ["tangy", "south-indian", "medium"], noOG: true, macros: { cal: 340, p: 8, c: 54, f: 11, fb: 3 },
    steps: ["Extract thick tamarind juice.", "Roast peanuts, sesame. Make masala paste.", "Make tadka, add tamarind, jaggery, masala. Cook thick.", "Mix with rice. Each grain coated.", "Serve with papad and curd."], similar: ["d22", "d12"]
  },
  // ── ADDED: East Indian region and more lunches. No macros yet (not estimated). ──
  {
    id: "b23", name: "Luchi + Niramish Aloor Dom", type: "breakfast", region: "East", effort: 40, season: "all", combo: ["Pickle"],
    ingredients: [{ n: "Maida", q: "400g" }, { n: "Ghee", q: "30g" }, { n: "Oil", q: "400ml" }, { n: "Baby potatoes", q: "600g" }, { n: "Tomato", q: "150g" }, { n: "Ginger", q: "20g" }, { n: "Cumin seeds", q: "5g" }, { n: "Bay leaf", q: "2 pcs" }, { n: "Turmeric", q: "3g" }, { n: "Kashmiri chili powder", q: "5g" }, { n: "Sugar", q: "10g" }, { n: "Garam masala", q: "3g" }, { n: "Salt", q: "10g" }],
    tags: ["weekend", "festive", "mild"], noOG: true, macros: { cal: 420, p: 9, c: 58, f: 18, fb: 4 },
    steps: ["Rub ghee and a pinch of salt into the maida, knead a stiff dough with water and rest it 20 min.", "Boil and peel the baby potatoes. Fry them lightly in a little oil till the skins blister.", "Temper cumin and bay leaf in oil, add grated ginger and tomato, then turmeric, chili powder, sugar and salt. Cook till the oil separates.", "Add the potatoes and half a cup of water, simmer 8 min till the gravy coats them, finish with garam masala.", "Roll small rounds and deep fry in hot oil, pressing gently so each luchi puffs. Serve hot with the aloor dom."], similar: ["b15", "b21"]
  },
  {
    id: "b24", name: "Chura Doi", type: "breakfast", region: "East", effort: 5, season: "all", combo: ["Banana"],
    ingredients: [{ n: "Flattened rice (thick)", q: "200g" }, { n: "Curd", q: "600g" }, { n: "Jaggery", q: "80g" }, { n: "Banana", q: "2 pcs" }],
    tags: ["quick", "cooling", "kid-friendly", "mild"], noOG: true, macros: { cal: 330, p: 9, c: 62, f: 5, fb: 2 },
    steps: ["Rinse the flattened rice once in a sieve and let it drain for 2 min so it softens without going mushy.", "Whisk the curd smooth and grate or crumble the jaggery.", "Mix the rice into the curd, sweeten with jaggery to taste.", "Top with sliced banana and serve straight away."], similar: ["b02", "b22"]
  },
  {
    id: "b25", name: "Ghugni", type: "breakfast", region: "East", effort: 30, season: "all", combo: ["Bread", "Chopped onion"],
    ingredients: [{ n: "Dried yellow peas", q: "250g" }, { n: "Onion", q: "150g" }, { n: "Tomato", q: "150g" }, { n: "Ginger-garlic paste", q: "20g" }, { n: "Cumin seeds", q: "5g" }, { n: "Turmeric", q: "3g" }, { n: "Chili powder", q: "5g" }, { n: "Garam masala", q: "5g" }, { n: "Coriander leaves", q: "20g" }, { n: "Lemon", q: "1 pcs" }, { n: "Oil", q: "30ml" }, { n: "Salt", q: "8g" }],
    tags: ["protein", "street-food", "medium"], noOG: false, macros: { cal: 290, p: 14, c: 42, f: 8, fb: 10 },
    steps: ["Soak the dried peas overnight, then pressure cook with salt and turmeric for 3 whistles till soft but whole.", "Heat oil, crackle cumin, fry chopped onion till golden, add ginger-garlic paste.", "Add tomato, chili powder and garam masala, cook till jammy.", "Tip in the peas with their water and simmer 10 min till thick, mashing a few for body.", "Finish with lemon juice and coriander. Serve with bread and chopped onion."], similar: ["b20"]
  },
  {
    id: "l26", name: "Dalma + Rice", type: "lunch", region: "East", effort: 35, season: "all", combo: ["Papad"],
    ingredients: [{ n: "Toor dal", q: "200g" }, { n: "Raw banana", q: "1 pcs" }, { n: "Pumpkin", q: "150g" }, { n: "Brinjal", q: "100g" }, { n: "Potato", q: "100g" }, { n: "Ginger", q: "15g" }, { n: "Panch phoron", q: "5g" }, { n: "Dry red chili", q: "2 pcs" }, { n: "Turmeric", q: "3g" }, { n: "Grated coconut", q: "30g" }, { n: "Ghee", q: "20g" }, { n: "Rice", q: "300g" }, { n: "Salt", q: "8g" }],
    tags: ["protein", "comfort", "everyday", "mild"], noOG: true, macros: { cal: 400, p: 15, c: 66, f: 8, fb: 9 },
    steps: ["Pressure cook toor dal with turmeric, salt and grated ginger for 2 whistles.", "Add the chopped raw banana, pumpkin, brinjal and potato with a cup of water and cook till the vegetables are tender.", "Heat ghee, crackle panch phoron and dry red chili, pour the tempering over the dal.", "Stir in the grated coconut and simmer 2 min.", "Serve with steamed rice and papad."], similar: ["l12", "l19"]
  },
  {
    id: "l27", name: "Shukto + Rice", type: "lunch", region: "East", effort: 35, season: "all", combo: ["Dal"],
    ingredients: [{ n: "Bitter gourd", q: "100g" }, { n: "Raw banana", q: "1 pcs" }, { n: "Sweet potato", q: "150g" }, { n: "Brinjal", q: "100g" }, { n: "Drumstick", q: "2 pcs" }, { n: "Ginger", q: "15g" }, { n: "Mustard seeds", q: "15g" }, { n: "Poppy seeds", q: "10g" }, { n: "Panch phoron", q: "5g" }, { n: "Milk", q: "100ml" }, { n: "Ghee", q: "15g" }, { n: "Sugar", q: "5g" }, { n: "Rice", q: "300g" }, { n: "Salt", q: "8g" }],
    tags: ["healthy", "light", "mild"], noOG: true, macros: { cal: 340, p: 7, c: 60, f: 8, fb: 5 },
    steps: ["Grind mustard and poppy seeds with a little water into a smooth paste.", "Fry the sliced bitter gourd lightly in ghee and set it aside.", "Temper panch phoron in ghee, add the other vegetables and grated ginger, sauté 5 min.", "Add the paste, salt, sugar and a cup of water, cover and cook till the vegetables are just soft.", "Return the bitter gourd, pour in the milk and simmer 2 min. Serve as the first course with rice."], similar: ["l26", "l32"]
  },
  {
    id: "l28", name: "Dhokar Dalna + Rice", type: "lunch", region: "East", effort: 60, season: "all", combo: ["Salad"],
    ingredients: [{ n: "Chana dal", q: "250g" }, { n: "Ginger", q: "20g" }, { n: "Green chili", q: "3 pcs" }, { n: "Potato", q: "200g" }, { n: "Tomato", q: "150g" }, { n: "Cumin seeds", q: "5g" }, { n: "Bay leaf", q: "2 pcs" }, { n: "Turmeric", q: "3g" }, { n: "Chili powder", q: "5g" }, { n: "Garam masala", q: "3g" }, { n: "Ghee", q: "15g" }, { n: "Oil", q: "60ml" }, { n: "Rice", q: "300g" }, { n: "Salt", q: "10g" }],
    tags: ["weekend", "rich", "festive", "medium"], noOG: true, macros: { cal: 480, p: 17, c: 66, f: 17, fb: 10 },
    steps: ["Soak chana dal 4 hours, then grind it coarse with ginger and green chili, adding as little water as possible.", "Cook the paste in a pan with salt and a spoon of oil, stirring till it leaves the sides. Spread on a greased plate, cool and cut into diamonds.", "Shallow fry the diamonds (dhoka) till golden and keep aside.", "Temper cumin and bay leaf, add cubed potato, tomato, turmeric and chili powder, then water, and cook till the potato is done.", "Slide in the dhoka, simmer 3 min, finish with ghee and garam masala. Serve with rice."], similar: ["l29"]
  },
  {
    id: "l29", name: "Cholar Dal + Rice", type: "lunch", region: "East", effort: 40, season: "all", combo: ["Fried brinjal"],
    ingredients: [{ n: "Chana dal", q: "250g" }, { n: "Grated coconut", q: "40g" }, { n: "Raisins", q: "20g" }, { n: "Ginger", q: "15g" }, { n: "Cumin seeds", q: "5g" }, { n: "Bay leaf", q: "2 pcs" }, { n: "Dry red chili", q: "2 pcs" }, { n: "Turmeric", q: "3g" }, { n: "Sugar", q: "10g" }, { n: "Garam masala", q: "3g" }, { n: "Ghee", q: "20g" }, { n: "Rice", q: "300g" }, { n: "Salt", q: "8g" }],
    tags: ["protein", "festive", "mild"], noOG: true, macros: { cal: 440, p: 16, c: 68, f: 11, fb: 10 },
    steps: ["Soak chana dal 1 hour, then pressure cook with turmeric and salt till soft but holding shape.", "Heat ghee, fry the coconut till light golden, then add cumin, bay leaf and dry red chili.", "Add grated ginger and the raisins, stir for a minute.", "Pour in the dal, add sugar and simmer 5 min till thick.", "Finish with garam masala and a little ghee. Serve with rice."], similar: ["l28", "l26"]
  },
  {
    id: "l30", name: "Aloo Pitika + Masoor Dal + Rice", type: "lunch", region: "East", effort: 30, season: "all", combo: ["Lemon wedge"],
    ingredients: [{ n: "Potato", q: "400g" }, { n: "Onion", q: "80g" }, { n: "Green chili", q: "3 pcs" }, { n: "Mustard oil", q: "30ml" }, { n: "Coriander leaves", q: "20g" }, { n: "Masoor dal", q: "200g" }, { n: "Cumin seeds", q: "5g" }, { n: "Turmeric", q: "3g" }, { n: "Rice", q: "300g" }, { n: "Salt", q: "10g" }],
    tags: ["comfort", "everyday", "medium"], noOG: false, macros: { cal: 430, p: 16, c: 74, f: 8, fb: 8 },
    steps: ["Boil the potatoes and cook masoor dal with turmeric and salt till soft.", "Mash the potatoes with finely chopped onion, green chili, coriander, salt and a spoon of raw mustard oil.", "Temper cumin in a little mustard oil and pour it over the dal.", "Serve the pitika, dal and rice together, with a lemon wedge."], similar: ["l26", "d26"]
  },
  {
    id: "l31", name: "Gujarati Dal + Bhaat", type: "lunch", region: "West", effort: 35, season: "all", combo: ["Papad", "Pickle"],
    ingredients: [{ n: "Toor dal", q: "200g" }, { n: "Tomato", q: "100g" }, { n: "Jaggery", q: "25g" }, { n: "Lemon", q: "1 pcs" }, { n: "Peanuts", q: "30g" }, { n: "Ginger", q: "15g" }, { n: "Green chili", q: "2 pcs" }, { n: "Mustard seeds", q: "5g" }, { n: "Cumin seeds", q: "3g" }, { n: "Curry leaves", q: "10 pcs" }, { n: "Asafoetida", q: "1g" }, { n: "Turmeric", q: "3g" }, { n: "Ghee", q: "20g" }, { n: "Rice", q: "300g" }, { n: "Salt", q: "8g" }],
    tags: ["everyday", "tangy", "mild"], noOG: true, macros: { cal: 390, p: 14, c: 64, f: 9, fb: 8 },
    steps: ["Pressure cook toor dal with turmeric and the peanuts for 3 whistles, then whisk smooth with water to a thin pouring dal.", "Add chopped tomato, grated ginger, slit green chili, jaggery and salt, and simmer 10 min.", "Heat ghee, crackle mustard and cumin, add curry leaves and asafoetida, pour over the dal.", "Finish with lemon juice so it tastes sweet, sour and gently hot.", "Serve over steamed rice with papad and pickle."], similar: ["l12", "l04"]
  },
  {
    id: "l32", name: "Avial + Rice", type: "lunch", region: "South", effort: 35, season: "all", combo: ["Papad"],
    ingredients: [{ n: "Raw banana", q: "1 pcs" }, { n: "Carrot", q: "100g" }, { n: "Ash gourd", q: "150g" }, { n: "French beans", q: "100g" }, { n: "Drumstick", q: "2 pcs" }, { n: "Grated coconut", q: "100g" }, { n: "Cumin seeds", q: "5g" }, { n: "Green chili", q: "3 pcs" }, { n: "Curd", q: "150g" }, { n: "Coconut oil", q: "20ml" }, { n: "Curry leaves", q: "10 pcs" }, { n: "Turmeric", q: "2g" }, { n: "Rice", q: "300g" }, { n: "Salt", q: "8g" }],
    tags: ["healthy", "south-indian", "mild"], noOG: true, macros: { cal: 390, p: 8, c: 58, f: 14, fb: 7 },
    steps: ["Cut all the vegetables into finger-length batons.", "Cook them with turmeric, salt and half a cup of water till just tender, not soft.", "Grind coconut, cumin and green chili coarsely with a splash of water and add to the vegetables.", "Take off the heat, fold in whisked curd.", "Drizzle coconut oil and crushed curry leaves on top. Serve with rice."], similar: ["l06", "l27"]
  },
  {
    id: "l33", name: "Bisi Bele Bath", type: "lunch", region: "South", effort: 45, season: "all", combo: ["Boondi raita", "Papad"],
    ingredients: [{ n: "Rice", q: "200g" }, { n: "Toor dal", q: "150g" }, { n: "Mixed vegetables", q: "300g" }, { n: "Tamarind", q: "20g" }, { n: "Bisi bele bath powder", q: "30g" }, { n: "Jaggery", q: "10g" }, { n: "Ghee", q: "30g" }, { n: "Cashew", q: "20g" }, { n: "Curry leaves", q: "10 pcs" }, { n: "Mustard seeds", q: "5g" }, { n: "Asafoetida", q: "1g" }, { n: "Turmeric", q: "2g" }, { n: "Salt", q: "10g" }],
    tags: ["one-pot", "comfort", "medium"], noOG: true, macros: { cal: 400, p: 13, c: 60, f: 12, fb: 8 },
    steps: ["Pressure cook rice and toor dal together with turmeric and plenty of water till very soft.", "Cook the vegetables in tamarind water with salt, jaggery and the bisi bele bath powder.", "Combine with the rice and dal, adding hot water to a loose, porridge-like consistency.", "Fry cashews, mustard seeds, curry leaves and asafoetida in ghee and pour over.", "Serve hot with raita and papad; it thickens as it stands."], similar: ["l06", "d05"]
  },
  {
    id: "d24", name: "Litti Chokha", type: "dinner", region: "East", effort: 60, season: "all", combo: ["Green chutney"],
    ingredients: [{ n: "Wheat flour", q: "400g" }, { n: "Sattu", q: "200g" }, { n: "Ajwain", q: "3g" }, { n: "Nigella seeds", q: "3g" }, { n: "Lemon", q: "1 pcs" }, { n: "Ginger", q: "15g" }, { n: "Green chili", q: "3 pcs" }, { n: "Mustard oil", q: "40ml" }, { n: "Ghee", q: "60g" }, { n: "Brinjal", q: "400g" }, { n: "Tomato", q: "250g" }, { n: "Potato", q: "200g" }, { n: "Garlic", q: "15g" }, { n: "Onion", q: "80g" }, { n: "Coriander leaves", q: "20g" }, { n: "Salt", q: "12g" }],
    tags: ["weekend", "filling", "medium"], noOG: false, macros: { cal: 520, p: 18, c: 72, f: 18, fb: 12 },
    steps: ["Knead the wheat flour with salt, ajwain and water into a firm dough and rest it.", "Mix sattu with ginger, green chili, nigella, lemon juice, mustard oil and salt into a crumbly filling.", "Stuff balls of dough with the filling, seal, and bake at 200°C for 25-30 min, turning once, till cracked and golden.", "Roast the brinjal, tomato and potato over a flame or in the oven, peel and mash with garlic, onion, coriander, mustard oil and salt for the chokha.", "Break each litti, dip it in ghee and serve with the chokha."], similar: ["d13", "d20"]
  },
  {
    id: "d25", name: "Santula + Roti", type: "dinner", region: "East", effort: 25, season: "all", combo: ["Curd"],
    ingredients: [{ n: "Potato", q: "150g" }, { n: "Raw papaya", q: "150g" }, { n: "Brinjal", q: "100g" }, { n: "Pumpkin", q: "150g" }, { n: "French beans", q: "80g" }, { n: "Panch phoron", q: "5g" }, { n: "Green chili", q: "2 pcs" }, { n: "Ginger", q: "10g" }, { n: "Turmeric", q: "2g" }, { n: "Oil", q: "15ml" }, { n: "Wheat flour", q: "300g" }, { n: "Salt", q: "8g" }],
    tags: ["light", "healthy", "mild"], noOG: true, macros: { cal: 310, p: 9, c: 60, f: 5, fb: 9 },
    steps: ["Chop all the vegetables into even cubes.", "Heat a little oil, crackle panch phoron with slit green chili and grated ginger.", "Add the vegetables, turmeric and salt with a splash of water, cover and cook till soft, about 15 min.", "Mash lightly so it holds together; it should taste mild and fresh.", "Serve with hot rotis and curd."], similar: ["d26", "l27"]
  },
  {
    id: "d26", name: "Begun Bhaja + Masoor Dal + Rice", type: "dinner", region: "East", effort: 30, season: "all", combo: ["Lemon wedge"],
    ingredients: [{ n: "Brinjal", q: "300g" }, { n: "Turmeric", q: "4g" }, { n: "Chili powder", q: "4g" }, { n: "Mustard oil", q: "60ml" }, { n: "Masoor dal", q: "200g" }, { n: "Nigella seeds", q: "3g" }, { n: "Green chili", q: "3 pcs" }, { n: "Tomato", q: "80g" }, { n: "Rice", q: "300g" }, { n: "Salt", q: "10g" }],
    tags: ["everyday", "comfort", "mild"], noOG: true, macros: { cal: 430, p: 15, c: 64, f: 13, fb: 9 },
    steps: ["Slice the brinjal into rounds, rub with turmeric, chili powder and salt, rest 10 min.", "Cook masoor dal with turmeric, salt and chopped tomato till soft and whisk it smooth.", "Temper nigella seeds and slit green chili in mustard oil and pour over the dal.", "Shallow fry the brinjal slices in mustard oil till soft inside and browned outside.", "Serve the dal and begun bhaja with rice and a lemon wedge."], similar: ["l30", "d25"]
  },
  {
    id: "l34", name: "Samak Rice Pulao + Curd", type: "lunch", region: "West", effort: 25, season: "all", combo: ["Curd"],
    ingredients: [{ n: "Samak rice", q: "300g" }, { n: "Potato", q: "200g" }, { n: "Peanuts", q: "40g" }, { n: "Ghee", q: "30g" }, { n: "Cumin seeds", q: "5g" }, { n: "Green chili", q: "3 pcs" }, { n: "Ginger", q: "10g" }, { n: "Rock salt", q: "8g" }, { n: "Coriander leaves", q: "15g" }, { n: "Curd", q: "400g" }],
    tags: ["fasting", "light", "mild"], noOG: true, macros: { cal: 390, p: 10, c: 58, f: 14, fb: 4 },
    steps: ["Wash samak rice and soak 15 min.", "Heat ghee, add cumin, ginger, green chili and cubed potato. Cook 5 min.", "Add crushed roasted peanuts and the drained samak.", "Add 2.5 cups water and rock salt. Cover and cook on low 10 min.", "Rest 5 min, fluff, top with coriander. Serve with curd."], similar: ["d28"]
  },
  {
    id: "l35", name: "Rajgira Roti + Vrat Aloo", type: "lunch", region: "North", effort: 30, season: "all", combo: ["Curd"],
    ingredients: [{ n: "Rajgira flour", q: "300g" }, { n: "Potato", q: "500g" }, { n: "Ghee", q: "40g" }, { n: "Cumin seeds", q: "5g" }, { n: "Green chili", q: "3 pcs" }, { n: "Ginger", q: "10g" }, { n: "Rock salt", q: "10g" }, { n: "Coriander leaves", q: "15g" }, { n: "Curd", q: "300g" }],
    tags: ["fasting", "filling", "mild"], noOG: true, macros: { cal: 400, p: 10, c: 62, f: 13, fb: 6 },
    steps: ["Boil and peel the potatoes. Mash 150g of them for the dough.", "Knead rajgira flour with the mashed potato, a pinch of rock salt and warm water.", "Roll thick rotis between sheets and cook on a tawa with ghee.", "For the aloo, temper cumin, ginger and chili in ghee, add the rest of the potato, cubed, and rock salt.", "Top with coriander. Serve with curd."], similar: ["d27"]
  },
  {
    id: "d27", name: "Kuttu Roti + Lauki Sabzi", type: "dinner", region: "North", effort: 30, season: "all", combo: ["Curd"],
    ingredients: [{ n: "Buckwheat flour", q: "300g" }, { n: "Potato", q: "150g" }, { n: "Bottle gourd", q: "600g" }, { n: "Ghee", q: "30g" }, { n: "Cumin seeds", q: "5g" }, { n: "Green chili", q: "2 pcs" }, { n: "Ginger", q: "10g" }, { n: "Rock salt", q: "10g" }, { n: "Coriander leaves", q: "15g" }],
    tags: ["fasting", "light", "mild"], noOG: true, macros: { cal: 340, p: 10, c: 56, f: 10, fb: 7 },
    steps: ["Boil and mash the potato. Knead with buckwheat flour, rock salt and water.", "Peel and cube the lauki.", "Temper cumin, ginger and chili in ghee, add lauki and rock salt. Cover and cook 12 min till soft.", "Roll small rotis and cook on a tawa with ghee.", "Top the sabzi with coriander and serve."], similar: ["l35"]
  },
  {
    id: "d28", name: "Sabudana Khichdi Dinner + Curd", type: "dinner", region: "West", effort: 20, season: "all", combo: ["Curd"],
    ingredients: [{ n: "Sabudana (sago)", q: "250g" }, { n: "Peanuts", q: "60g" }, { n: "Potato", q: "200g" }, { n: "Green chili", q: "2 pcs" }, { n: "Cumin seeds", q: "5g" }, { n: "Rock salt", q: "8g" }, { n: "Ghee", q: "20g" }, { n: "Lemon", q: "1 pcs" }, { n: "Curd", q: "400g" }],
    tags: ["fasting", "filling", "mild"], noOG: true, macros: { cal: 380, p: 10, c: 58, f: 12, fb: 2 },
    steps: ["Soak sabudana for 4 hours or overnight. Drain completely.", "Heat ghee, add cumin, chili and cubed potato. Cook till soft.", "Add crushed roasted peanuts, then the sabudana and rock salt.", "Toss gently on low heat 5 min till the pearls turn clear.", "Squeeze lemon. Serve with curd."], similar: ["l34"]
  },
];

// ═══ DISH IMAGE ═══
// Photos come from the current catalogue by meal id, never from a saved plan's
// copy of the meal, so URLs stored in older plans are never requested.
const MEAL_IMG = Object.fromEntries(DB.filter(m => m.img).map(m => [m.id, m.img]));

// Declared at module scope so React keeps the same element across app re-renders
// (no remount, no re-request, no flash). A failed src is remembered per src and
// falls back once to the dish-family illustration; the box keeps its size.
function FoodImg({ meal, style, className = "postcard" }) {
  const src = MEAL_IMG[meal.id];
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) return <div className={`${className} placeholder`} style={style} role="img" aria-label={meal.name}><MealArt id={meal.id} /></div>;
  return <img className={className} src={src} alt={meal.name} onError={() => setFailedSrc(src)} style={{ ...style, objectFit: "cover" }} loading="lazy" decoding="async" />;
}

const FESTS = [
  { date: "2026-03-30", name: "Gudi Padwa", type: "festival" }, { date: "2026-04-02", name: "Ram Navami", type: "fast" },
  { date: "2026-08-14", name: "Janmashtami", type: "fast" }, { date: "2026-10-01", name: "Navratri", type: "fast" },
  { date: "2026-10-10", name: "Dussehra", type: "festival" }, { date: "2026-10-31", name: "Diwali", type: "festival" },
  // 2027, from Drik Panchang (New Delhi). Dates can differ by a day in other regional calendars.
  { date: "2027-01-15", name: "Makar Sankranti", type: "festival" }, { date: "2027-03-06", name: "Maha Shivaratri", type: "fast" },
  { date: "2027-03-22", name: "Holi", type: "festival" }, { date: "2027-04-07", name: "Gudi Padwa", type: "festival" },
  { date: "2027-04-15", name: "Ram Navami", type: "fast" }, { date: "2027-08-17", name: "Raksha Bandhan", type: "festival" },
  { date: "2027-08-25", name: "Janmashtami", type: "fast" }, { date: "2027-09-04", name: "Ganesh Chaturthi", type: "festival" },
  { date: "2027-09-30", name: "Navratri", type: "fast" }, { date: "2027-10-09", name: "Dussehra", type: "festival" },
  { date: "2027-10-29", name: "Diwali", type: "festival" },
  // Ekadashi (Drik Panchang, New Delhi, main fasting day). Only applied when the family says they observe it.
  ...[
    ["2026-12-04", "Utpanna"], ["2026-12-20", "Mokshada"], ["2027-01-03", "Saphala"], ["2027-01-18", "Pausha Putrada"],
    ["2027-02-02", "Shattila"], ["2027-02-17", "Jaya"], ["2027-03-04", "Vijaya"], ["2027-03-18", "Amalaki"],
    ["2027-04-02", "Papamochani"], ["2027-04-17", "Kamada"], ["2027-05-02", "Varuthini"], ["2027-05-16", "Mohini"],
    ["2027-06-01", "Apara"], ["2027-06-14", "Nirjala"], ["2027-06-30", "Yogini"], ["2027-07-14", "Devshayani"],
    ["2027-07-29", "Kamika"], ["2027-08-12", "Shravana Putrada"], ["2027-08-28", "Aja"], ["2027-09-11", "Parsva"],
    ["2027-09-26", "Indira"], ["2027-10-11", "Papankusha"], ["2027-10-25", "Rama"], ["2027-11-10", "Devutthana"],
    ["2027-11-24", "Utpanna"], ["2027-12-09", "Mokshada"], ["2027-12-23", "Saphala"],
  ].map(([date, n]) => ({ date, name: `${n} Ekadashi`, type: "fast", ekadashi: true })),
];

const getSeason = () => { const m = new Date().getMonth(); if (m >= 2 && m <= 5) return "summer"; if (m >= 6 && m <= 8) return "monsoon"; return "winter"; };
const weekDates = (() => { const d = new Date(), day = d.getDay(), diff = day === 0 ? -6 : 1 - day; d.setDate(d.getDate() + diff); return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return x; }); })();
// Local calendar date. toISOString() is UTC, which in India gives yesterday's date before 5:30 am.
const fmtD = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const getFest = (ds, prefs) => FESTS.find(f => f.date === ds && (!f.ekadashi || prefs?.ekadashi));
// wa.me redirects to api.whatsapp.com and turns every emoji into the U+FFFD replacement character,
// so share links go straight to the send endpoint, which keeps them intact.
// Short nutrition line for lists; dishes without an estimate say so instead of showing numbers.
const nutLine = m => m.macros ? `~${m.macros.cal} kcal · ~${m.macros.p}g protein` : "Nutrition not estimated yet";
const waLink = msg => `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
const shuf = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = 0 | Math.random() * (i + 1);[b[i], b[j]] = [b[j], b[i]]; } return b; };

const EFFORT_OPTS = [20, 35, 60];
// Older saves used 45 minutes, which no option matches; map anything unknown to the 35-minute default.
const normPrefs = p => ({ regions: [], spice: "medium", noOG: false, ekadashi: false, ...p, avoid: (p?.avoid || []).filter(k => ALLERGENS.some(a => a.k === k)), maxEffort: EFFORT_OPTS.includes(p?.maxEffort) ? p.maxEffort : 35 });

// Up to 20 dishes for the taste test that match the chosen cuisines and the onion/garlic rule, alternating meal types.
function pickTaste(prefs) {
  const ok = m => (!prefs.regions?.length || prefs.regions.includes(m.region) || m.region === "Fusion") && (!prefs.noOG || m.noOG) && allergenOk(m, prefs.avoid);
  const byType = MT.map(mt => shuf(DB.filter(m => m.type === mt && ok(m))));
  const out = [];
  for (let i = 0; out.length < 20 && byType.some(l => l[i]); i++) byType.forEach(l => { if (l[i] && out.length < 20) out.push(l[i]); });
  return out;
}

function genPlan(locked = {}, disliked = [], prefs = {}) {
  const season = getSeason(), plan = {}, used = new Set();
  // "No onion or garlic" is a hard rule: it applies in every fallback, unlike taste filters.
  const ogOk = m => (!prefs.noOG || m.noOG) && allergenOk(m, prefs.avoid);
  weekDates.forEach((date, idx) => {
    const ds = fmtD(date), fest = getFest(ds, prefs), isFast = fest?.type === "fast", isWknd = idx >= 5;
    plan[ds] = {};
    MT.forEach(mt => {
      const lk = `${ds}-${mt}`;
      if (locked[lk]) { plan[ds][mt] = locked[lk]; used.add(locked[lk].id); return; }
      // Fast days use vrat dishes regardless of cuisine, spice or time limits; other days filter as usual.
      const vrat = isFast ? DB.filter(m => m.type === mt && m.tags.includes("fasting") && ogOk(m) && !disliked.includes(m.id)) : [];
      if (vrat.length) { const pick = shuf(vrat.filter(m => !used.has(m.id)))[0] || shuf(vrat)[0]; plan[ds][mt] = pick; used.add(pick.id); return; }
      let c = DB.filter(m => m.type === mt && ogOk(m) && !used.has(m.id) && !disliked.includes(m.id));
      c = c.filter(m => m.season === "all" || m.season === season);
      if (isFast) c = c.filter(m => m.noOG || m.tags.includes("fasting"));
      // The cooking-time preference caps weekdays; weekends allow the longer dishes.
      c = c.filter(m => m.effort <= (isWknd ? 60 : prefs.maxEffort || 35));
      if (prefs.regions?.length) c = c.filter(m => prefs.regions.includes(m.region) || m.region === "Fusion");
      if (prefs.spice) c = c.filter(m => m.tags.includes(prefs.spice) || (prefs.spice !== "medium" && m.tags.includes("medium")));
      if (!c.length) c = DB.filter(m => m.type === mt && ogOk(m) && !disliked.includes(m.id) && (!prefs.spice || m.tags.includes(prefs.spice) || (prefs.spice !== "medium" && m.tags.includes("medium"))));
      if (!c.length) c = DB.filter(m => m.type === mt && ogOk(m) && !disliked.includes(m.id));
      const pick = shuf(c)[0];
      if (pick) { plan[ds][mt] = pick; used.add(pick.id); }
    });
  });
  return plan;
}

// Recipes are written for 4. Scale one quantity for display, rounding the way a cook would measure.
const scaleQ = (q, f) => {
  const r = q.match(/^([\d.]+)\s*(kg|g|ml|L|pcs?)$/i);
  if (!r || f === 1) return q;
  let v = parseFloat(r[1]) * f, u = r[2];
  if (u === "g" && v >= 1000) { v /= 1000; u = "kg"; } else if (u === "ml" && v >= 1000) { v /= 1000; u = "L"; }
  if (/^pc/i.test(u)) return `${Math.max(0.5, Math.round(v * 2) / 2)} pcs`;
  if (u === "kg" || u === "L") return `${Math.round(v * 10) / 10}${u}`;
  return `${v < 10 ? Math.max(1, Math.round(v)) : Math.round(v / 5) * 5}${u}`;
};

// dayServings overrides the household servings for specific dates (e.g. today, when someone is out).
function genGrocery(plan, servings = 6, dayServings = {}) {
  const map = {};
  Object.entries(plan).forEach(([ds, dp]) => Object.values(dp).forEach(m => {
    if (!m) return;
    const mult = (dayServings[ds] ?? servings) / 4;
    if (!mult) return; // nobody eating that day
    m.ingredients.forEach(ig => {
      const k = ig.n.toLowerCase();
      const qMatch = ig.q.match(/([\d.]+)\s*(g|kg|ml|L|pcs?|pc)/i);
      if (qMatch) {
        const val = parseFloat(qMatch[1]) * mult, unit = qMatch[2].toLowerCase();
        const key = k;
        if (!map[key]) map[key] = { name: ig.n, val: 0, unit };
        map[key].val += val;
      } else {
        if (!map[k]) map[k] = { name: ig.n, val: 1, unit: "pcs" };
        map[k].val += mult;
      }
    });
  }));
  // Convert g to kg where > 500g
  Object.values(map).forEach(item => {
    if (item.unit === "g" && item.val >= 500) { item.val = Math.round(item.val / 100) / 10; item.unit = "kg"; }
    // Round to 10 g, but never show a needed spice as "0 g": small amounts round to the gram.
    else if (item.unit === "g") { item.val = item.val < 10 ? Math.max(1, Math.round(item.val)) : Math.round(item.val / 10) * 10; }
    else if (item.unit === "ml" && item.val >= 1000) { item.val = Math.round(item.val / 100) / 10; item.unit = "L"; }
    else if (item.unit === "ml") { item.val = Math.max(1, Math.round(item.val)); }
    else { item.val = Math.ceil(item.val); }
  });
  const cats = { "🥬 Vegetables": [], "🫘 Dals & Pulses": [], "🧈 Dairy": [], "🌾 Grains & Flour": [], "🫙 Spices & Masala": [], "🥜 Nuts & Dry Fruit": [], "🥫 Other": [] };
  // First match wins, so the specific rules (spices, nuts, flours) come before the broad vegetable one.
  const rules = [
    [/dried yellow peas|chickpea/, "🫘 Dals & Pulses"],
    [/spice|cumin|mustard seed|fenugreek seed|turmeric|chili powder|chili flake|chili sauce|dry red chili|pepper|cardamom|saffron|bay leaf|masala|amchur|salt|eno|soy sauce|vinegar|tamarind|kasuri|garam|italian herb|jaggery|sugar|sambhar powder|pickle|sesame|ajwain|panch phoron|asafoetida|nigella|poppy|bath powder/, "🫙 Spices & Masala"],
    [/cashew|peanut|raisin|almond/, "🥜 Nuts & Dry Fruit"],
    [/rice|wheat|maida|besan|semolina|oats|vermicelli|noodle|bread|pav|basmati|poha|sabudana|buckwheat|maize|cornflour|batter|pasta|flattened|sattu|rajgira|samak/, "🌾 Grains & Flour"],
    [/potato|onion|tomato|capsicum|cauliflower|spinach|brinjal|bhindi|peas|carrot|cabbage|mushroom|gourd|fenugreek|coriander|radish|drumstick|vegetable|chili|curry leaves|ginger|garlic|mint|mustard green|bathua|spring onion|cucumber|corn|pomegranate|lemon|banana|raw papaya|pumpkin|french beans|grated coconut/, "🥬 Vegetables"],
    [/dal|rajma|chickpea|moong|toor|masoor|urad|chana|sprout|lentil|kidney/, "🫘 Dals & Pulses"],
    [/paneer|cream|butter|ghee|curd|milk|cheese/, "🧈 Dairy"],
  ];
  Object.values(map).forEach(item => {
    const k = item.name.toLowerCase();
    const cat = rules.find(([re]) => re.test(k))?.[1] || "🥫 Other";
    cats[cat].push(item);
  });
  Object.values(cats).forEach(arr => arr.sort((a, b) => a.name.localeCompare(b.name)));
  return cats;
}

// ═══ PERSISTENCE ═══
// v2 resets every browser for launch: v1 copies could hold duplicated members
// and plans that carry dead photo URLs, so they are discarded, not migrated.
const STORAGE_KEY = "bhojan_v2";
const OLD_STORAGE_KEYS = ["bhojan_v1"];
function loadLocal() {
  try {
    OLD_STORAGE_KEYS.forEach(k => localStorage.removeItem(k));
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const currentWeekKeys = new Set(weekDates.map(fmtD));
    if (data.plan) {
      const isStale = !Object.keys(data.plan).some(k => currentWeekKeys.has(k));
      if (isStale) { data.plan = null; data.locked = {}; data.grocCheck = {}; data.ratings = {}; }
    }
    return data;
  } catch { return null; }
}

function saveLocal(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* quota */ }
}

// ═══ APP ═══
export default function Bhojan() {
  const saved = loadLocal();

  // ── Auth state ──
  const [user, setUser] = useState(null);
  const [skipLogin, setSkipLogin] = useState(false);
  const [authLoading, setAuthLoading] = useState(!!supabase);
  const [householdId, setHouseholdId] = useState(null);
  const syncTimer = useRef(null);
  const [syncStatus, setSyncStatus] = useState(null); // "saving" | "saved" | "offline" | null

  // ── App state ──
  const [step, setStep] = useState(saved?.step ?? "onboard");
  const [obStep, setObStep] = useState(0);
  const [screen, setScreen] = useState("today");
  const [familyName, setFamilyName] = useState(saved?.familyName ?? "");
  const [members, setMembers] = useState(saved?.members ?? [{ id: 1, name: "", role: "Mother" }, { id: 2, name: "", role: "Father" }]);
  const [servings, setServings] = useState(saved?.servings ?? 6);
  const [hasBaby, setHasBaby] = useState(saved?.hasBaby ?? false);
  const [babyAge, setBabyAge] = useState(BABY_KEYS.includes(saved?.babyAge) ? saved.babyAge : null);
  const [babyAgeError, setBabyAgeError] = useState(false);
  const [prefs, setPrefs] = useState(() => normPrefs(saved?.prefs));
  // Members switched off for today only; kept with its date so it resets tomorrow.
  const [eatingOff, setEatingOff] = useState(saved?.eating?.ds === fmtD(new Date()) ? saved.eating.off : []);
  const [plan, setPlan] = useState(saved?.plan ?? null);
  const [locked, setLocked] = useState(saved?.locked ?? {});
  const [disliked, setDisliked] = useState(saved?.disliked ?? []);
  const [liked, setLiked] = useState(saved?.liked ?? []);
  const [grocCheck, setGrocCheck] = useState(saved?.grocCheck ?? {});
  const [ratings, setRatings] = useState(saved?.ratings ?? {});
  const [swapT, setSwapT] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailDs, setDetailDs] = useState(null); // the plan day a recipe was opened from, if any
  const [tasteIdx, setTasteIdx] = useState(0);
  const [suggest, setSuggest] = useState(null); // { kind, text } while the suggestion sheet is open

  const today = fmtD(new Date());
  // Today's cooking = usual servings minus members who are out, so guests or help counted in servings stay.
  const eatCount = members.filter(m => !eatingOff.includes(m.id)).length;
  const todayServings = Math.max(0, servings - (members.length - eatCount));
  const grocery = useMemo(() => plan ? genGrocery(plan, servings, todayServings !== servings && plan[today] ? { [today]: todayServings } : {}) : null, [plan, servings, todayServings, today]);

  // ── Auth listener ──
  useEffect(() => {
    if (!supabase) return; // authLoading already starts false without Supabase
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // ── Load from Supabase on login / auto-create household for new users ──
  useEffect(() => {
    if (!user) return;
    loadFromSupabase(user.id).then(async (cloud) => {
      if (cloud) {
        // Returning user — load cloud data
        setHouseholdId(cloud.householdId);
        if (cloud.step) setStep(cloud.step);
        if (cloud.familyName) setFamilyName(cloud.familyName);
        if (cloud.members?.length) setMembers(cloud.members);
        if (cloud.servings) setServings(cloud.servings);
        if (cloud.hasBaby !== undefined) setHasBaby(cloud.hasBaby);
        setBabyAge(BABY_KEYS.includes(cloud.babyAge) ? cloud.babyAge : null);
        if (cloud.prefs) setPrefs(normPrefs(cloud.prefs));
        if (cloud.liked?.length) setLiked(cloud.liked);
        if (cloud.disliked?.length) setDisliked(cloud.disliked);
        if (cloud.plan) setPlan(cloud.plan);
        if (cloud.locked) setLocked(cloud.locked);
        if (cloud.grocCheck) setGrocCheck(cloud.grocCheck);
        if (cloud.ratings) setRatings(cloud.ratings);
      } else {
        // New user — auto-create household with current localStorage state
        const local = loadLocal();
        const state = {
          familyName: local?.familyName || familyName || "",
          members: local?.members || members,
          servings: local?.servings || servings,
          hasBaby: local?.hasBaby ?? hasBaby,
          babyAge: local?.babyAge ?? babyAge,
          prefs: local?.prefs || prefs,
          liked: local?.liked || liked,
          disliked: local?.disliked || disliked,
          plan: local?.plan || plan,
          locked: local?.locked || locked,
          grocCheck: local?.grocCheck || grocCheck,
          ratings: local?.ratings || ratings,
          step: local?.step || step,
        };
        const hId = await saveToSupabase(user.id, null, state);
        if (hId) setHouseholdId(hId);
      }
    });
    // Runs once per sign-in; the state it reads is the snapshot to upload, not a trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // ── Plan init ──
  useEffect(() => {
    if (step === "main" && !plan) {
      const p = genPlan(locked, disliked, prefs);
      setPlan(p);
    }
    // Only step and plan should trigger setup; adding the rest would regenerate on every edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, plan]);

  // ── Save to localStorage (immediate) + Supabase (debounced) ──
  useEffect(() => {
    const state = { step, familyName, members, servings, hasBaby, babyAge, prefs, plan, locked, disliked, liked, grocCheck, ratings, eating: { ds: today, off: eatingOff } };
    saveLocal(state);

    if (!user) return;
    if (syncTimer.current) clearTimeout(syncTimer.current);
    setSyncStatus("saving");
    syncTimer.current = setTimeout(async () => {
      const hId = await saveToSupabase(user.id, householdId, state);
      if (hId && hId !== householdId) setHouseholdId(hId);
      setSyncStatus(hId ? "saved" : "offline");
      setTimeout(() => setSyncStatus(null), 2000);
    }, 1500);
    // Saves on data changes only; user and householdId are read at save time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, familyName, members, servings, hasBaby, babyAge, prefs, plan, locked, disliked, liked, grocCheck, ratings, eatingOff]);

  const signInWithGoogle = async () => {
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setHouseholdId(null);
    setSyncStatus(null);
  };

  const regen = () => { const p = genPlan(locked, disliked, prefs); setPlan(p); };
  const doSwap = meal => { if (!swapT) return; setPlan(p => { const u = { ...p, [swapT.ds]: { ...p[swapT.ds], [swapT.mt]: meal } }; return u; }); setSwapT(null); };
  const toggleLock = (ds, mt) => { const k = `${ds}-${mt}`; setLocked(p => { if (p[k]) { const n = { ...p }; delete n[k]; return n; } return { ...p, [k]: plan[ds][mt] }; }); };

  const shareWA = () => {
    if (!plan) return;
    let msg = `📋 *${familyName || "Our"} Weekly Meal Plan*\n👥 ${servings} people\n\n`;
    weekDates.forEach((d, i) => {
      const ds = fmtD(d), dp = plan[ds], fest = getFest(ds, prefs);
      msg += `*${FDAYS[i]}*`; if (fest) msg += ` ${fest.type === "fast" ? "🪔" : "🎉"} ${fest.name}`; msg += `\n`;
      MT.forEach(mt => { if (dp?.[mt]) msg += `${MI[mt]} ${dp[mt].name}${dp[mt].combo?.length ? ` + ${dp[mt].combo.join(", ")}` : ""}\n`; });
      msg += `\n`;
    });
    msg += `_Bhojan 🍲_`;
    window.open(waLink(msg), "_blank");
  };

  const shareGrocWA = () => {
    if (!grocery) return;
    let msg = `🛒 *Grocery — ${servings} servings*\n\n`, n = 0;
    Object.entries(grocery).forEach(([cat, items]) => {
      const unchecked = items.filter(it => !grocCheck[it.name]);
      if (!unchecked.length) return;
      msg += `*${cat}*\n`;
      unchecked.forEach(it => { n++; msg += `${n}. ${it.name} — ${it.val} ${it.unit}\n`; });
      msg += `\n`;
    });
    msg += `_Bhojan 🍲_`;
    window.open(waLink(msg), "_blank");
  };

  const weekMacros = useMemo(() => {
    if (!plan) return { cal: 0, p: 0, c: 0, f: 0, fb: 0, meals: 0, missing: 0, days: {} };
    let t = { cal: 0, p: 0, c: 0, f: 0, fb: 0, meals: 0, missing: 0 }; const days = {};
    Object.entries(plan).forEach(([ds, dp]) => {
      days[ds] = { cal: 0, p: 0, c: 0, f: 0, fb: 0, meals: 0, missing: 0 };
      Object.values(dp).forEach(m => { if (!m) return; days[ds].meals++; t.meals++; if (!m.macros) { days[ds].missing++; t.missing++; return; }["cal", "p", "c", "f", "fb"].forEach(k => { t[k] += m.macros[k]; days[ds][k] += m.macros[k]; }); });
    });
    return { ...t, days };
  }, [plan]);

  // Drawn when the taste test starts, from the cuisines and onion/garlic choice just made (Fusion is mixed in, as in planning).
  const [tasteMeals, setTasteMeals] = useState(() => saved?.step === "taste" ? pickTaste(normPrefs(saved?.prefs)) : []);
  // How many dishes per meal survive the hard rules (onion/garlic and allergies), to warn when the week will repeat.
  const matchCounts = useMemo(() => MT.map(t => ({ t, n: DB.filter(m => m.type === t && (!prefs.noOG || m.noOG) && allergenOk(m, prefs.avoid)).length })), [prefs.noOG, prefs.avoid]);
  const startTaste = () => { setTasteMeals(pickTaste(prefs)); setTasteIdx(0); setStep("taste"); };

  const spiceOf = m => m.tags.includes("spicy") ? " 🌶️🌶️🌶️" : m.tags.includes("medium") ? " 🌶️🌶️" : m.tags.includes("mild") ? " 🌶️" : "";

  // ═══ AUTH LOADING ═══
  if (authLoading) {
    return (
      <div className="app">
        <Awning />
        <div className="center-screen" role="status">
          <p className="script script--lg"><span className="paint" style={{ display: "inline-block" }}>Bhojan</span></p>
          <p className="lede" style={{ marginTop: "var(--space-4)" }}>Setting the table…</p>
        </div>
      </div>
    );
  }

  // ═══ LOGIN SCREEN (only when Supabase is configured) ═══
  if (supabase && !user && step === "onboard" && !skipLogin) {
    return (
      <div className="app">
        <Awning />
        <main className="center-screen">
          <div style={{ maxWidth: 360, width: "100%" }}>
            <ScriptTitle>Bhojan</ScriptTitle>
            <p className="lede" style={{ margin: "var(--space-4) 0 var(--space-8)" }}>Your family's weekly meal planner</p>
            <button className="btn btn--block" onClick={signInWithGoogle}>
              <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
              Sign in with Google
            </button>
            <p className="small muted" style={{ marginTop: "var(--space-4)" }}>Your meal plans sync across devices</p>
            <button className="link" onClick={() => setSkipLogin(true)}>Continue without signing in</button>
          </div>
        </main>
      </div>
    );
  }

  // ═══ ONBOARDING (2 steps, then taste test) ═══
  if (step === "onboard") {
    return (
      <div className="app">
        <Awning />
        <main className="app-col screen" style={{ paddingBottom: "var(--space-12)" }}>
          <div className="steps" aria-label={`Step ${obStep + 1} of 4`} role="img" style={{ marginBottom: "var(--space-8)" }}>
            {[0, 1, 2, 3].map(i => <span key={i} data-on={i <= obStep} />)}
          </div>

          {obStep === 0 && (
            <div className="enter">
              <div className="screen-head">
                <ScriptTitle>Bhojan</ScriptTitle>
                <p className="lede" style={{ marginTop: "var(--space-3)" }}>Your week's meals, decided in 60 seconds.</p>
              </div>
              <FamilyFields familyName={familyName} setFamilyName={setFamilyName} members={members} setMembers={setMembers} servings={servings} setServings={setServings} hasBaby={hasBaby} setHasBaby={setHasBaby} babyAge={babyAge} setBabyAge={a => { setBabyAge(a); setBabyAgeError(false); }} babyAgeError={babyAgeError} />
              <button className="btn btn--primary btn--block" onClick={() => { if (hasBaby && !babyAge) { setBabyAgeError(true); return; } setObStep(1); }}>Next: cuisines <ArrowRight className="arrow" size={18} strokeWidth={3} aria-hidden="true" /></button>
            </div>
          )}

          {obStep === 1 && (
            <div className="enter">
              <div className="screen-head">
                <ScriptTitle as="h2">Which cuisines?</ScriptTitle>
                <p className="lede" style={{ marginTop: "var(--space-3)" }}>Pick all that apply. We plan from these first, with a few fusion dishes mixed in.</p>
              </div>
              <FoodFields prefs={prefs} setPrefs={setPrefs} matchCounts={matchCounts} />
              <div style={{ display: "flex", gap: "var(--space-3)" }}>
                <button className="btn" style={{ flex: 1 }} onClick={() => setObStep(0)}><ArrowLeft size={18} strokeWidth={3} aria-hidden="true" /> Back</button>
                <button className="btn btn--primary" style={{ flex: 2 }} onClick={startTaste}>Next: taste test <ArrowRight className="arrow" size={18} strokeWidth={3} aria-hidden="true" /></button>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ═══ TASTE SWIPE ═══
  if (step === "taste") {
    const meal = tasteMeals[tasteIdx];
    if (!meal || tasteIdx >= tasteMeals.length) { setStep("main"); return null; }
    const votes = [
      { l: "Not for us", I: ThumbsDown, act: () => { setDisliked(p => [...p, meal.id]); setTasteIdx(i => i + 1); } },
      { l: "Not sure", I: null, act: () => setTasteIdx(i => i + 1) },
      { l: "We'd eat it", I: ThumbsUp, act: () => { setLiked(p => [...p, meal.id]); setTasteIdx(i => i + 1); } },
    ];
    return (
      <div className="app">
        <Awning />
        <main className="app-col screen" style={{ paddingBottom: "var(--space-12)" }}>
          <p className="label" style={{ margin: "0 0 var(--space-2)" }}>Meal {tasteIdx + 1} of {tasteMeals.length}. Would your family eat it?</p>
          <div className="rail" role="progressbar" aria-valuemin={0} aria-valuemax={tasteMeals.length} aria-valuenow={tasteIdx + 1} aria-label="Taste test progress" style={{ marginBottom: "var(--space-6)" }}>
            <div className="rail-fill" style={{ transform: `scaleX(${(tasteIdx + 1) / tasteMeals.length})` }} />
          </div>
          <div key={meal.id} className="slide-in">
            <FoodImg className="postcard postcard--wide" meal={meal} style={{ height: 220 }} />
            <h2 className="title" style={{ marginTop: "var(--space-6)" }}>{meal.name}{spiceOf(meal)}</h2>
            <p className="small muted" style={{ margin: "var(--space-1) 0 0" }}>{meal.region} · {meal.effort} min · {meal.macros ? `${nutLine(meal)} (estimates)` : nutLine(meal)}</p>
            {meal.combo?.length > 0 && <p className="small" style={{ margin: "var(--space-1) 0 0" }}>+ {meal.combo.join(", ")}</p>}
          </div>
          <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-8)" }}>
            {votes.map(v => (
              <button key={v.l} className={`btn${v.I === ThumbsUp ? " btn--primary" : ""}`} style={{ flex: 1, minWidth: 0, paddingInline: "var(--space-2)", gap: "var(--space-1)", letterSpacing: "0.08em" }} onClick={v.act}>
                {v.I && <v.I size={18} strokeWidth={3} aria-hidden="true" />}{v.l}
              </button>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: "var(--space-4)" }}>
            <button className="link" onClick={() => setStep("main")}>Skip and plan my week</button>
          </div>
        </main>
      </div>
    );
  }

  if (!plan) return null;
  const todayPlan = plan[today] || plan[Object.keys(plan)[0]];
  const todayDs = today in plan ? today : Object.keys(plan)[0];
  const todayFest = getFest(todayDs, prefs);
  // Members count as eating unless switched off, so people added in Settings are included.

  // ── Meal row ──
  const MealCard = ({ meal, ds, mt, compact, noActions, key }) => {
    if (!meal) return null;
    const isLk = !!locked[`${ds}-${mt}`];
    const size = compact ? 52 : 76;
    return (
      <div key={key} className={`meal${compact ? " meal--compact" : ""}`}>
        <button className="meal-open" onClick={() => { setDetail(meal); setDetailDs(ds); }}>
          <FoodImg meal={meal} style={{ width: size, height: size }} />
          <span className="meal-body">
            <span className="label muted" style={{ display: "block" }}>{ML[mt]}</span>
            <span className="meal-name" style={{ display: "block" }}>{meal.name}{spiceOf(meal)}</span>
            {!compact && meal.combo?.length > 0 && <span className="small muted" style={{ display: "block" }}>+ {meal.combo.join(", ")}</span>}
            {!compact && <span className="small num" style={{ display: "block", marginTop: "var(--space-1)" }}>{meal.effort} min · {nutLine(meal)}</span>}
          </span>
        </button>
        {!compact && !noActions && (
          <div className="meal-actions">
            <button className="btn btn--icon btn--sm" aria-label={`Swap ${ML[mt]}`} onClick={() => setSwapT({ ds, mt })}><RefreshCw size={18} strokeWidth={2.75} aria-hidden="true" /></button>
            <button className="btn btn--icon btn--sm" aria-pressed={isLk} aria-label={isLk ? `Unlock ${ML[mt]}` : `Lock ${ML[mt]}`} onClick={() => toggleLock(ds, mt)}>{isLk ? <Lock size={18} strokeWidth={2.75} aria-hidden="true" /> : <Pin size={18} strokeWidth={2.75} aria-hidden="true" />}</button>
          </div>
        )}
      </div>
    );
  };

  // ── Detail ──
  const DetailModal = () => {
    if (!detail) return null;
    const m = detail, similar = (m.similar || []).map(id => DB.find(x => x.id === id)).filter(Boolean);
    const isLiked = liked.includes(m.id), isDisliked = disliked.includes(m.id);
    // A recipe opened from today's plan is sized for who is eating today; otherwise for the usual servings.
    const ppl = detailDs === today && todayServings ? todayServings : servings;
    return (
      <div className="scrim" onClick={() => setDetail(null)} onKeyDown={e => { if (e.key === "Escape") setDetail(null); }}>
        <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="detail-title" onClick={e => e.stopPropagation()}>
          <div className="sheet-head">
            <h2 id="detail-title" className="title">{m.name}{spiceOf(m)}</h2>
            <button className="btn btn--icon btn--sm" aria-label="Close" autoFocus onClick={() => setDetail(null)}><X size={20} strokeWidth={3} aria-hidden="true" /></button>
          </div>
          <FoodImg className="postcard postcard--wide" meal={m} style={{ height: 200 }} />
          <p style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)", margin: "var(--space-6) 0 0" }}>
            <span className="badge">{m.effort} min</span><span className="badge">{ppl} ppl</span><span className="badge">{m.region}</span>{m.noOG && <span className="badge">No onion or garlic</span>}
          </p>
          {(() => { const a = [...dishAllergens(m)].filter(k => k !== "unknown"); return <p className="small" style={{ margin: "var(--space-3) 0 0" }}>{a.length ? <>Contains or may contain: {ALLERGENS.filter(x => a.includes(x.k)).map(x => x.l).join(", ")}.</> : <>No common allergens in the listed ingredients.</>} Sides and packaged items can differ; check labels.</p>; })()}
          <h3 className="label">Nutrition (estimate)</h3>
          {m.macros ? <>
          <ul className="menu-list">
            {[{ l: "Calories", v: m.macros.cal, u: " kcal" }, { l: "Protein", v: m.macros.p, u: "g" }, { l: "Carbs", v: m.macros.c, u: "g" }, { l: "Fat", v: m.macros.f, u: "g" }, { l: "Fiber", v: m.macros.fb, u: "g" }].map(mc => (
              <li key={mc.l} className="menu-line"><span>{mc.l}</span><span className="leader" aria-hidden="true" /><span className="menu-value">~{mc.v}{mc.u}</span></li>
            ))}
          </ul>
          <p className="small muted" style={{ margin: "var(--space-2) 0 0" }}>Approximate values for this dish. A rough guide, not a measurement.</p>
          </> : <p className="small muted" style={{ margin: 0 }}>Nutrition not estimated yet for this dish.</p>}
          <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-6)" }}>
            <button className="chip" aria-pressed={isLiked} style={{ flex: 1 }} onClick={() => { setLiked(p => p.includes(m.id) ? p.filter(x => x !== m.id) : [...p, m.id]); setDisliked(p => p.filter(x => x !== m.id)); }}>Show more like this</button>
            <button className="chip" aria-pressed={isDisliked} style={{ flex: 1 }} onClick={() => { setDisliked(p => p.includes(m.id) ? p.filter(x => x !== m.id) : [...p, m.id]); setLiked(p => p.filter(x => x !== m.id)); }}>Don't suggest this</button>
          </div>
          <h3 className="label">Ingredients ({ppl} servings)</h3>
          <ul className="menu-list">
            {m.ingredients.map((ig, i) => <li key={i} className="menu-line"><span>{ig.n}</span><span className="leader" aria-hidden="true" /><span className="menu-value">{scaleQ(ig.q, ppl / 4)}</span></li>)}
          </ul>
          {m.steps && <><h3 className="label">Preparation</h3>
            <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {m.steps.map((s, i) => <li key={i} style={{ display: "flex", gap: "var(--space-3)", padding: "var(--space-2) 0" }}>
                <span className="badge badge--ink num" style={{ flexShrink: 0, alignSelf: "flex-start", marginTop: 2 }}>{i + 1}</span>
                <span>{s}</span>
              </li>)}
            </ol></>}
          {similar.length > 0 && <><h3 className="label">Similar</h3>
            <div style={{ display: "flex", gap: "var(--space-4)", overflowX: "auto", padding: "var(--space-1) var(--space-1) var(--space-3)" }}>
              {similar.map(sm => <button key={sm.id} onClick={() => { setDetail(sm); setDetailDs(null); }} style={{ minWidth: 132, maxWidth: 132, flexShrink: 0, background: "none", border: 0, padding: 0, textAlign: "left", cursor: "pointer" }}>
                <FoodImg meal={sm} style={{ width: 128, height: 80, aspectRatio: "auto" }} />
                <span style={{ display: "block", fontWeight: 700, marginTop: "var(--space-2)", lineHeight: 1.3 }}>{sm.name}</span>
                <span className="small muted">{sm.macros ? `~${sm.macros.cal}kcal` : "No estimate"} · {sm.effort}m</span>
              </button>)}
            </div></>}
        </div>
      </div>
    );
  };

  // ── Swap ──
  const SwapModal = () => {
    if (!swapT) return null;
    const alts = shuf(DB.filter(m => m.type === swapT.mt && !disliked.includes(m.id) && (!prefs.noOG || m.noOG) && allergenOk(m, prefs.avoid))).slice(0, 6);
    return (
      <div className="scrim" onClick={() => setSwapT(null)} onKeyDown={e => { if (e.key === "Escape") setSwapT(null); }}>
        <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="swap-title" style={{ maxHeight: "75vh" }} onClick={e => e.stopPropagation()}>
          <div className="sheet-head">
            <ScriptTitle as="h2" size="md" id="swap-title">Swap {ML[swapT.mt]}</ScriptTitle>
            <button className="btn btn--icon btn--sm" aria-label="Close" autoFocus onClick={() => setSwapT(null)}><X size={20} strokeWidth={3} aria-hidden="true" /></button>
          </div>
          <ul className="menu-list menu-list--ruled">
            {alts.map(meal => (
              <li key={meal.id}>
                <button className="meal-open" onClick={() => doSwap(meal)} style={{ width: "100%", alignItems: "center" }}>
                  <FoodImg meal={meal} style={{ width: 52, height: 52 }} />
                  <span className="meal-body">
                    <span className="meal-name" style={{ display: "block", fontSize: "var(--text-body-size)" }}>{meal.name}{spiceOf(meal)}</span>
                    <span className="small muted num">{nutLine(meal)} · {meal.effort}m</span>
                  </span>
                  <span className="label" style={{ color: "var(--color-brick)", display: "inline-flex", alignItems: "center", gap: 4 }}>Pick <ArrowRight size={14} strokeWidth={3} aria-hidden="true" /></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  // ═══ SCREENS ═══
  const nav = [{ k: "today", I: House, l: "Today" }, { k: "week", I: CalendarDays, l: "Week" }, { k: "grocery", I: ShoppingBasket, l: "Grocery" }, { k: "analytics", I: HeartPulse, l: "Health" }, { k: "library", I: BookOpen, l: "Library" }, { k: "review", I: ClipboardCheck, l: "Review" }];

  return (
    <div className="app">
      <Awning />
      <div className="app-col">
        <main key={screen} className="enter">
          {screen === "today" && <TodayScreen C={C} MT={MT} familyName={familyName} syncStatus={syncStatus} user={user} supabase={supabase} signOut={signOut} signInWithGoogle={signInWithGoogle} eatCount={eatCount} members={members} eatingOff={eatingOff} setEatingOff={setEatingOff} servings={servings} todayServings={todayServings} todayFest={todayFest} todayPlan={todayPlan} todayDs={todayDs} hasBaby={hasBaby} babyAge={babyAge} weekMacros={weekMacros} regen={regen} MealCard={MealCard} onSuggest={setSuggest} onSettings={() => setScreen("settings")} />}{screen === "week" && <WeekScreen C={C} MT={MT} MI={MI} FDAYS={FDAYS} shareWA={shareWA} regen={regen} weekDates={weekDates} plan={plan} today={today} fmtD={fmtD} getFest={ds => getFest(ds, prefs)} setSwapT={setSwapT} MealCard={MealCard} />}{screen === "grocery" && <GroceryScreen grocery={grocery} grocCheck={grocCheck} setGrocCheck={setGrocCheck} servings={servings} setServings={setServings} todayServings={plan[today] ? todayServings : servings} shareGrocWA={shareGrocWA} C={C} />}
          {screen === "analytics" && <AnalyticsScreen C={C} DAYS={DAYS} weekDates={weekDates} weekMacros={weekMacros} fmtD={fmtD} />}{screen === "library" && <LibraryScreen C={C} DB={DB} disliked={disliked} setDisliked={setDisliked} liked={liked} setLiked={setLiked} setDetail={m => { setDetail(m); setDetailDs(null); }} FoodImg={FoodImg} onSuggest={setSuggest} />}{screen === "review" && <ReviewScreen C={C} MI={MI} DAYS={DAYS} weekDates={weekDates} fmtD={fmtD} plan={plan} ratings={ratings} setRatings={setRatings} FoodImg={FoodImg} />}
          {screen === "settings" && <SettingsScreen
            family={{ familyName, setFamilyName, members, setMembers, servings, setServings, hasBaby, setHasBaby, babyAge, setBabyAge }}
            prefs={prefs} setPrefs={setPrefs} matchCounts={matchCounts} onReplan={() => { regen(); setScreen("week"); }} onBack={() => setScreen("today")}
            user={user} supabase={supabase} signOut={signOut} signInWithGoogle={signInWithGoogle} />}
        </main>
      </div>
      {SwapModal()}{DetailModal()}
      {suggest && <SuggestSheet initialKind={suggest.kind} initialText={suggest.text} onClose={() => setSuggest(null)} />}
      <nav className="tabbar" aria-label="Main">
        {nav.map(n => <button key={n.k} className="tab" aria-current={screen === n.k ? "page" : undefined} onClick={() => setScreen(n.k)}>
          <span className="tab-icon"><n.I size={20} strokeWidth={2.5} aria-hidden="true" /></span>
          <span>{n.l}</span>
        </button>)}
      </nav>
    </div>
  );
}
