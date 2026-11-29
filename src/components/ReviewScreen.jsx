import { ScriptTitle } from "./Brand.jsx";

const ML = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner" };

export default function ReviewScreen({
  DAYS,
  weekDates,
  fmtD,
  plan,
  ratings,
  setRatings,
  FoodImg,
}) {
  const all = []; Object.entries(plan).forEach(([ds, dp]) => Object.entries(dp).forEach(([mt, m]) => { if (m) all.push({ ...m, ds, mt }); }));
  const rated = Object.keys(ratings).length;
  return (
    <div className="screen">
      <div className="screen-head">
        <ScriptTitle>How did it go?</ScriptTitle>
      </div>
      <div className="rail" role="progressbar" aria-label="Meals reviewed" aria-valuemin={0} aria-valuemax={all.length} aria-valuenow={rated} style={{ marginBottom: "var(--space-6)" }}>
        <div className="rail-fill" style={{ transform: `scaleX(${all.length ? Math.min(1, rated / all.length) : 0})` }} />
      </div>
      {all.map((m, i) => {
        const rk = `${m.ds}-${m.mt}-${m.id}`, r = ratings[rk];
        return (<div key={i} className="meal" style={{ flexDirection: "column", alignItems: "stretch", gap: "var(--space-3)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
            <FoodImg src={m.img} name={m.name} style={{ width: 44, height: 44 }} />
            <div style={{ minWidth: 0 }}>
              <span className="label muted" style={{ display: "block" }}>{DAYS[weekDates.findIndex(d => fmtD(d) === m.ds)]} · {ML[m.mt]}</span>
              <span className="meal-name" style={{ display: "block", fontSize: "var(--text-body-size)" }}>{m.name}{m.tags.includes("spicy") ? " 🌶️🌶️🌶️" : m.tags.includes("medium") ? " 🌶️🌶️" : m.tags.includes("mild") ? " 🌶️" : ""}</span>
            </div>
          </div>
          <div className="seg" role="group" aria-label={`How was ${m.name}?`}>
            {[{ l: "Cooked", v: "cooked" }, { l: "Skipped", v: "skipped" }, { l: "Make again", v: "repeat" }].map(o => (
              <button key={o.v} className="seg-opt" aria-pressed={r === o.v} onClick={() => setRatings(p => ({ ...p, [rk]: o.v }))}>{o.l}</button>
            ))}
          </div>
        </div>);
      })}
    </div>
  );
}
