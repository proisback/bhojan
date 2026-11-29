import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { ScriptTitle } from "./Brand.jsx";

export default function LibraryScreen({
  DB,
  disliked,
  setDisliked,
  liked,
  setLiked,
  setDetail,
  FoodImg,
  onSuggest,
}) {
  const [search, setSearch] = useState("");
  const [ft, setFt] = useState("all");
  const [noOG, setNoOG] = useState(false);
  const filtered = DB.filter(m => {
    if (ft !== "all" && m.type !== ft) return false;
    if (noOG && !m.noOG) return false;
    if (search) { const s = search.toLowerCase(); return m.name.toLowerCase().includes(s) || m.tags.some(t => t.includes(s)) || m.region.toLowerCase().includes(s); }
    return true;
  });
  return (
    <div className="screen">
      <div className="screen-head">
        <ScriptTitle>Meal Library</ScriptTitle>
        <button className="link" onClick={() => onSuggest({ kind: "dish", text: "" })}>Suggest a dish or cuisine</button>
      </div>
      <label className="field" style={{ marginBottom: "var(--space-4)" }}>
        <span className="label">Search</span>
        <input className="field-input" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Dish, region or tag" />
      </label>
      <div className="seg" role="group" aria-label="Meal type" style={{ marginBottom: "var(--space-4)" }}>
        {[{ k: "all", l: "All" }, { k: "breakfast", l: "Breakfast" }, { k: "lunch", l: "Lunch" }, { k: "dinner", l: "Dinner" }].map(f => (
          <button key={f.k} className="seg-opt" aria-pressed={ft === f.k} onClick={() => setFt(f.k)}>{f.l}</button>
        ))}
      </div>
      <div className="chips" style={{ marginBottom: "var(--space-4)" }}>
        <button className="chip" aria-pressed={noOG} onClick={() => setNoOG(v => !v)}>No onion or garlic</button>
      </div>
      <p className="label num" role="status" style={{ margin: "0 0 var(--space-2)" }}>{filtered.length} meals · 100% Vegetarian</p>
      {filtered.length === 0 && (
        <div className="empty">
          <p className="title">Nothing on the list for that.</p>
          <p className="small" style={{ margin: "0 0 var(--space-4)" }}>Try a dish name, a region like South, or a tag like quick.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
            <button className="btn" onClick={() => { setSearch(""); setFt("all"); setNoOG(false); }}>Show all meals</button>
            <button className="btn btn--primary" onClick={() => onSuggest({ kind: "dish", text: search.trim() })}>Suggest this dish</button>
          </div>
        </div>
      )}
      <div>
        {filtered.map(meal => {
          const isD = disliked.includes(meal.id), isL = liked.includes(meal.id);
          return (<div key={meal.id} className="meal" style={{ alignItems: "center", opacity: isD ? 0.55 : 1 }}>
            <button className="meal-open" style={{ alignItems: "center" }} onClick={() => setDetail(meal)}>
              <FoodImg meal={meal} style={{ width: 52, height: 52 }} />
              <span className="meal-body">
                <span className="meal-name" style={{ display: "block", fontSize: "var(--text-body-size)" }}>{meal.name}{meal.tags.includes("spicy") ? " 🌶️🌶️🌶️" : meal.tags.includes("medium") ? " 🌶️🌶️" : meal.tags.includes("mild") ? " 🌶️" : ""}</span>
                <span className="small muted num">{meal.macros ? `~${meal.macros.cal}kcal · ~${meal.macros.p}g P` : "No estimate"} · {meal.effort}m · {meal.region}</span>
              </span>
            </button>
            <div style={{ display: "flex", gap: "var(--space-2)", flexShrink: 0 }}>
              <button className="btn btn--icon btn--sm" aria-pressed={isL} aria-label={`Like ${meal.name}`} onClick={() => setLiked(p => p.includes(meal.id) ? p.filter(x => x !== meal.id) : [...p, meal.id])}><ThumbsUp size={18} strokeWidth={2.75} aria-hidden="true" /></button>
              <button className="btn btn--icon btn--sm" aria-pressed={isD} aria-label={`Dislike ${meal.name}`} onClick={() => setDisliked(p => p.includes(meal.id) ? p.filter(x => x !== meal.id) : [...p, meal.id])}><ThumbsDown size={18} strokeWidth={2.75} aria-hidden="true" /></button>
            </div>
          </div>);
        })}
      </div>
    </div>
  );
}
