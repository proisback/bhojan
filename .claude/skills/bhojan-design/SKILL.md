---
name: bhojan-design
description: Use when changing any Bhojan screen, component, style or microcopy, so new work matches the app's design system (tokens, type, components, voice).
---

# Bhojan design system

## Source of truth
- Tokens: CSS variables at the top of `src/index.css`. Take every colour, size, space, radius, shadow, duration and easing from them. Never hard-code a hex in JSX.
- `C` in `src/App.jsx` maps legacy names to those variables; prefer classes over `C` in new code.
- Shared pieces: `src/components/Brand.jsx` (Awning, ScriptTitle), `src/components/PrefFields.jsx` (family and food fields used by onboarding and Settings) and the classes in `src/index.css`.
- Fonts: Yellowtail (script) and Bitter 400/600/700, loaded by the Google Fonts link in `index.html`.

## Rules
- Ground is butter; flour for sheets and highlighted bands; navy for text, 3px outlines and short stat bands.
- Script (`ScriptTitle`) only for screen titles of five words or fewer, never uppercase, and never with a text-shadow (an offset shadow on the thin Yellowtail strokes makes titles unreadable). Everything else is Bitter.
- Labels: `.label` (13px bold tracked caps). Body 18px; meta `.small` 15px.
- No cards. Lists are menu rows (`.meal`, `.menu-list`, `.menu-line` with `.leader` dotted leaders).
- Only physical objects get an outline plus a solid offset shade: buttons (`.btn`), chips, segmented controls, postcards (dish photos), sheets.
- Red text: brick (`--color-brick`) only on flour or as large script. On butter, links and small text are navy. Tomato is never text.
- No blur, gradients, pills, or extra hues (no greens, blues, purples). Shadows are solid 3px or 6px offsets.
- Controls expose state: `aria-pressed` (chips, toggles), `role="radio"` + `aria-checked` (segmented), `role="switch"`, `role="checkbox"`. Focus ring is 3px navy, offset 4px.
- Motion only inside `prefers-reduced-motion: no-preference`; animate transform, opacity, mask or clip-path.

## Dish images
- `FoodImg` (module scope in `src/App.jsx`) resolves a photo from the catalogue by meal id, never from a saved plan's copy of the meal. With no `img`, or after one failed load, it shows the flat `Bowl` at the same size.
- No meal has an `img` today. Add one only for an asset whose source and licence are verified, that shows that exact dish, and that is vegetarian. Self-host it; CC BY and CC BY-SA need visible credit.
- Never declare components inside the app component; it remounts them on every render and makes images and sheets flash.

## Adding dishes
- Ingredients are for 4 servings with quantities the grocery parser reads (`g`, `kg`, `ml`, `L`, `pcs`).
- Give every dish hand-estimated per-serving `macros`, calibrated against the closest existing dish (e.g. a dal + rice lunch sits around 370-440 kcal). The UI shows them as `~` estimates; a dish without `macros` says "Nutrition not estimated yet".
- `noOG: true` only if the recipe uses neither onion nor garlic; the "No onion or garlic" preference trusts it in every plan path.
- Map every new id to a family in `src/components/MealArt.jsx`.
- `similar` may only list ids that exist. Ingredient names must match across dishes (no "(for raita)" qualifiers) or the grocery list splits them.
- Cooking time: `prefs.maxEffort` (20/35/60) caps weekdays; weekends allow up to 60 min.
- Suggestions land in the write-only `suggestions` table (read them in the Supabase dashboard).

## Fasting, allergies, dates
- Ekadashi dates (Drik Panchang, New Delhi, main fasting day) live in `FESTS` with `ekadashi: true` and only apply when `prefs.ekadashi` is on. Major fasts always apply.
- On a fast day the planner uses dishes tagged `fasting` (vrat rules: rock salt, no grains, pulses, onion or garlic), ignoring cuisine, spice and time limits. Keep at least two per meal type.
- Allergies: `src/allergens.js` maps every ingredient name to its allergens. A new ingredient must be added there (the test fails otherwise). Packaged items that often hide allergens (hing, sauces, farsan, chutney, pickle, kuttu, oats) count as containing them. The avoid list is a hard rule like onion/garlic, in every plan path, Swap and the taste test.
- Dates are local: always build date keys with `fmtD` (local calendar date), never `toISOString()`.

## Baby meals
- Data lives in `src/babyMeals.js`: four bands (6–8, 9–11, 12–24, 24–36 months), each with a 7-day rotation of [breakfast, lunch, dinner] and a guidance note. Today shows the row for today's weekday.
- Sources: IAP IYCF Guidelines 2016, ICMR-NIN Dietary Guidelines 2024, WHO complementary feeding guideline 2023, NHS foods to avoid, AAP HealthyChildren. Any new line must trace to them.
- Hard rules: under 12 months no salt, sugar, jaggery or honey and band-appropriate texture; no whole nuts, popcorn, whole grapes or juice at any age; beans and chickpeas mashed for toddlers. Keep the "not medical advice" line.
- The age dropdown appears only when the baby switch is on; onboarding blocks Next until an age is chosen and focuses the field.

## Voice
Short, specific, kitchen-counter plain. No adjectives selling the food, no exclamation marks. Nutrition figures always carry `~` and an estimate label, because macros are hand-entered per dish.

## Primary flow (verify end to end)
Login (or "Continue without signing in") → family setup → cuisines, spice, time → taste test → Today (swap, lock, detail, Settings) → Week (swap, share on WhatsApp, new week) → Grocery (check items, servings, share) → Health → Library (filter, search, empty state) → Review.
