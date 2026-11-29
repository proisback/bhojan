import { supabase } from "./supabase";

// ═══════════════════════════════════════════════════════════
// SYNC LAYER — Supabase + localStorage offline fallback
// Writes go to both. Reads prefer Supabase, fall back to local.
// ═══════════════════════════════════════════════════════════

// ── Helpers ──
function weekStartFromPlan(plan) {
  if (!plan) return null;
  const keys = Object.keys(plan).sort();
  return keys[0] || null;
}

// ── LOAD: Pull full state from Supabase ──
export async function loadFromSupabase(userId) {
  if (!supabase) return null;
  try {
    // Get household — tolerate duplicates (pick oldest by created_at)
    const { data: households, error: hErr } = await supabase
      .from("households")
      .select("*")
      .eq("owner_id", userId)
      .order("created_at", { ascending: true })
      .limit(1);
    if (hErr) throw hErr;
    const household = households?.[0];
    if (!household) return null; // new user, no data yet

    // Parallel fetches
    const [membersRes, prefsRes, planRes] = await Promise.all([
      supabase.from("family_members").select("*").eq("household_id", household.id).order("sort_order").order("created_at", { ascending: false }),
      supabase.from("preferences").select("*").eq("household_id", household.id).maybeSingle(),
      supabase.from("weekly_plans").select("*").eq("household_id", household.id).order("week_start", { ascending: false }).limit(1).maybeSingle(),
    ]);

    // Each save writes members with sort_order 0..n-1, so rows sharing a
    // sort_order are copies left by overlapping saves. Keep the newest one.
    const seen = new Set();
    const members = (membersRes.data || [])
      .filter(m => !seen.has(m.sort_order) && seen.add(m.sort_order))
      .map(m => ({ id: m.id, name: m.name, role: m.role }));

    const prefs = prefsRes.data ? {
      regions: prefsRes.data.regions || [],
      spice: prefsRes.data.spice || "medium",
      maxEffort: prefsRes.data.max_effort || 35,
      noOG: !!prefsRes.data.no_og,
      ekadashi: !!prefsRes.data.ekadashi,
      avoid: prefsRes.data.avoid || [],
    } : null;

    const liked = prefsRes.data?.liked_meals || [];
    const disliked = prefsRes.data?.disliked_meals || [];

    let plan = null, locked = {}, weekStart = null;
    if (planRes.data) {
      plan = planRes.data.plan_data;
      locked = planRes.data.locked_data || {};
      weekStart = planRes.data.week_start;
    }

    // Load grocery checks and ratings for this week
    let grocCheck = {}, ratings = {};
    if (weekStart) {
      const [grocRes, ratingsRes] = await Promise.all([
        supabase.from("grocery_checks").select("*").eq("household_id", household.id).eq("week_start", weekStart),
        supabase.from("meal_ratings").select("*").eq("household_id", household.id).eq("week_start", weekStart),
      ]);
      (grocRes.data || []).forEach(g => { if (g.checked) grocCheck[g.item_name] = true; });
      (ratingsRes.data || []).forEach(r => { ratings[r.meal_key] = r.rating; });
    }

    return {
      householdId: household.id,
      step: "main",
      familyName: household.name,
      members: members.length ? members : null,
      servings: household.servings,
      hasBaby: household.has_baby,
      babyAge: household.baby_age,
      prefs, liked, disliked,
      plan, locked, grocCheck, ratings,
    };
  } catch (err) {
    console.error("Supabase load failed, falling back to localStorage:", err);
    return null;
  }
}

// ── SAVE: Push full state to Supabase ──
// Saves run one at a time. Members are written as delete-then-insert, so two
// overlapping saves would each insert a full copy and duplicate every member.
let saveQueue = Promise.resolve();
export function saveToSupabase(userId, householdId, state) {
  const run = saveQueue.then(() => saveNow(userId, householdId, state));
  saveQueue = run.catch(() => {});
  return run;
}

async function saveNow(userId, householdId, state) {
  if (!supabase) return householdId;
  try {
    // Upsert household
    let hId = householdId;
    if (!hId) {
      // Guard: reuse existing household for this owner_id (oldest by created_at) — prevents duplicate inserts after load failures
      const { data: existing, error: exErr } = await supabase
        .from("households")
        .select("id")
        .eq("owner_id", userId)
        .order("created_at", { ascending: true })
        .limit(1);
      if (exErr) throw exErr;
      hId = existing?.[0]?.id;
    }
    if (!hId) {
      const { data, error } = await supabase.from("households").insert({
        owner_id: userId,
        name: state.familyName || "",
        servings: state.servings,
        has_baby: state.hasBaby,
        baby_age: state.hasBaby ? state.babyAge || null : null,
      }).select("id").single();
      if (error) throw error;
      hId = data.id;
    } else {
      await supabase.from("households").update({
        name: state.familyName || "",
        servings: state.servings,
        has_baby: state.hasBaby,
        baby_age: state.hasBaby ? state.babyAge || null : null,
      }).eq("id", hId);
    }

    // Upsert members — delete and re-insert for simplicity
    const { error: delErr } = await supabase.from("family_members").delete().eq("household_id", hId);
    if (delErr) throw delErr;
    if (state.members?.length) {
      const { error: insErr } = await supabase.from("family_members").insert(
        state.members.map((m, i) => ({
          household_id: hId,
          name: m.name || "",
          role: m.role || "",
          sort_order: i,
        }))
      );
      if (insErr) throw insErr;
    }

    // Upsert preferences
    await supabase.from("preferences").upsert({
      household_id: hId,
      regions: state.prefs?.regions || [],
      spice: state.prefs?.spice || "medium",
      max_effort: state.prefs?.maxEffort || 35,
      no_og: !!state.prefs?.noOG,
      ekadashi: !!state.prefs?.ekadashi,
      avoid: state.prefs?.avoid || [],
      liked_meals: state.liked || [],
      disliked_meals: state.disliked || [],
    }, { onConflict: "household_id" });

    // Upsert weekly plan
    if (state.plan) {
      const weekStart = weekStartFromPlan(state.plan);
      if (weekStart) {
        await supabase.from("weekly_plans").upsert({
          household_id: hId,
          week_start: weekStart,
          plan_data: state.plan,
          locked_data: state.locked || {},
        }, { onConflict: "household_id,week_start" });

        // Sync grocery checks
        const grocEntries = Object.entries(state.grocCheck || {});
        if (grocEntries.length) {
          await supabase.from("grocery_checks").upsert(
            grocEntries.map(([item_name, checked]) => ({
              household_id: hId,
              week_start: weekStart,
              item_name,
              checked: !!checked,
            })),
            { onConflict: "household_id,week_start,item_name" }
          );
        }

        // Sync meal ratings
        const ratingEntries = Object.entries(state.ratings || {});
        if (ratingEntries.length) {
          await supabase.from("meal_ratings").upsert(
            ratingEntries.map(([meal_key, rating]) => ({
              household_id: hId,
              week_start: weekStart,
              meal_key,
              meal_id: meal_key.split("-").pop() || meal_key,
              rating,
            })),
            { onConflict: "household_id,week_start,meal_key" }
          );
        }
      }
    }

    return hId;
  } catch (err) {
    console.error("Supabase save failed (localStorage still has your data):", err);
    return householdId;
  }
}

// ── SUGGESTIONS: write-only box for dish, cuisine and feature requests ──
// Readable only from the Supabase dashboard (no select policy). Returns true on success.
// Per-device limit (5 an hour). The database enforces its own limit per sender; this one spares a wasted request.
const SENT_KEY = "bhojan_suggest_sent";
const HOUR = 60 * 60 * 1000, PER_HOUR = 5;
const recentSends = () => {
  try { return (JSON.parse(localStorage.getItem(SENT_KEY)) || []).filter(t => Date.now() - t < HOUR); } catch { return []; }
};

// Returns "sent", "limited" (too many in the last hour) or "error".
export async function sendSuggestion(kind, message) {
  if (!supabase) return "error";
  const recent = recentSends();
  if (recent.length >= PER_HOUR) return "limited";
  try {
    const { error } = await supabase.from("suggestions").insert({ kind, message: message.trim() });
    if (error) throw error;
    try { localStorage.setItem(SENT_KEY, JSON.stringify([...recent, Date.now()])); } catch { /* storage full or blocked: skip */ }
    return "sent";
  } catch (err) {
    if (/rate_limited/.test(err?.message || "")) return "limited";
    console.warn("Suggestion not sent:", err?.message || err);
    return "error";
  }
}
