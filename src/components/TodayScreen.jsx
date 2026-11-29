import { RefreshCw, Settings } from "lucide-react";
import { ScriptTitle } from "./Brand.jsx";
import { babyDay } from "../babyMeals.js";

export default function TodayScreen({
  MT,
  familyName,
  syncStatus,
  user,
  supabase,
  signOut,
  signInWithGoogle,
  eatCount,
  members,
  eatingOff,
  setEatingOff,
  servings,
  todayServings,
  todayFest,
  todayPlan,
  todayDs,
  hasBaby,
  babyAge,
  weekMacros,
  regen,
  MealCard,
  onSuggest,
  onSettings,
}) {
  const dm = weekMacros.days[todayDs] || {};
  const baby = hasBaby ? babyDay(babyAge, todayDs) : null;
  return (
    <div className="screen">
      <div className="screen-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "var(--space-3)" }}>
        <div style={{ minWidth: 0 }}>
          <ScriptTitle>{familyName ? `${familyName}'s Kitchen` : "Today"}</ScriptTitle>
          <span className="label">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "var(--space-2)", flexShrink: 0 }}>
          <div style={{ display: "flex", gap: "var(--space-2)" }}>
            {user ? (
              <button className="btn btn--sm" onClick={signOut}>Sign out</button>
            ) : supabase ? (
              <button className="btn btn--sm" onClick={signInWithGoogle}>Sign in</button>
            ) : null}
            <button className="btn btn--icon btn--sm" aria-label="Settings" onClick={onSettings}><Settings size={18} strokeWidth={2.75} aria-hidden="true" /></button>
          </div>
          <span role="status" className="small" style={{ fontWeight: 700, color: syncStatus === "offline" ? "var(--color-stamp)" : "var(--fg)" }}>
            {syncStatus === "saving" ? "Saving…" : syncStatus === "saved" ? "Saved" : syncStatus === "offline" ? "Offline. Kept on this device." : ""}
          </span>
        </div>
      </div>

      <section aria-labelledby="eating-label" style={{ marginBottom: "var(--space-6)" }}>
        <span className="label" id="eating-label" style={{ display: "block", marginBottom: "var(--space-3)" }}>Eating today: <span className="num">{eatCount}</span> of <span className="num">{members.length}</span></span>
        <div className="chips">
          {members.map((m, i) => <button key={m.id} className="chip" aria-pressed={!eatingOff.includes(m.id)} onClick={() => setEatingOff(p => p.includes(m.id) ? p.filter(x => x !== m.id) : [...p, m.id])}>
            {m.name || `P${i + 1}`}
          </button>)}
        </div>
        <p className="small" role="status" style={{ margin: "var(--space-3) 0 0" }}>
          {todayServings === servings
            ? <>Today's recipes and groceries are for <span className="num">{servings}</span>. Tap a name if someone is out.</>
            : todayServings === 0
              ? <>Nobody is eating at home today, so today's meals are left off the grocery list.</>
              : <>Cooking for <span className="num">{todayServings}</span> today instead of <span className="num">{servings}</span>. Recipes and the grocery list are adjusted for today only.</>}
        </p>
      </section>

      {todayFest && <p style={{ margin: "0 0 var(--space-4)" }}><span className={`badge${todayFest.type === "fast" ? " badge--warm" : ""}`}>{todayFest.name}</span></p>}

      <div>
        {MT.map(mt => MealCard({ key: mt, meal: todayPlan?.[mt], ds: todayDs, mt }))}
      </div>

      {hasBaby && <section className="band band--flour" aria-labelledby="baby-label" style={{ marginTop: "var(--space-6)" }}>
        <h2 className="label" id="baby-label" style={{ margin: "0 0 var(--space-2)" }}>Baby Meals{baby ? ` · ${baby.band.l}` : ""}</h2>
        {baby ? <>
          <ul className="menu-list">
            {["Breakfast", "Lunch", "Dinner"].map((t, i) => (
              <li key={t} className="menu-line"><span className="small muted">{t}</span><span className="leader" aria-hidden="true" /><span className="menu-value" style={{ whiteSpace: "normal", textAlign: "right" }}>{baby.meals[i]}</span></li>
            ))}
          </ul>
          <p className="small" style={{ margin: "var(--space-3) 0 0" }}>{baby.band.note}</p>
          <p className="small muted" style={{ margin: "var(--space-2) 0 0" }}>Changes daily. Based on IAP, ICMR-NIN, WHO, NHS and AAP guidance. General guidance, not medical advice; check with your paediatrician, especially about allergies.</p>
        </> : <>
          <p className="small" style={{ margin: "0 0 var(--space-3)" }}>Choose your child's age to see meals for their stage.</p>
          <button className="btn btn--sm" onClick={onSettings}>Choose age</button>
        </>}
      </section>}

      <section className="band band--navy on-navy" aria-labelledby="today-nutrition" style={{ marginTop: hasBaby ? 0 : "var(--space-6)" }}>
        <h2 className="label muted" id="today-nutrition" style={{ margin: "0 0 var(--space-4)" }}>Today's Nutrition (estimate)</h2>
        <dl className="stats" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: "var(--space-3)" }}>
          {[{ l: "Cal", v: dm.cal || 0 }, { l: "Protein", v: dm.p || 0, u: "g" }, { l: "Carbs", v: dm.c || 0, u: "g" }, { l: "Fiber", v: dm.fb || 0, u: "g" }].map(x => (
            <div key={x.l} className="stat">
              <dt className="small muted">{x.l}</dt>
              <dd>~{x.v}{x.u || ""}</dd>
            </div>
          ))}
        </dl>
        <p className="small" style={{ margin: "var(--space-4) 0 0" }}>Adds up the listed values for today's meals. A rough guide, not a measurement.</p>
        {dm.missing > 0 && <p className="small" style={{ margin: "var(--space-2) 0 0" }}>Covers {dm.meals - dm.missing} of {dm.meals} meals. {dm.missing === 1 ? "One dish has" : `${dm.missing} dishes have`} no estimate yet.</p>}
      </section>

      <button className="btn btn--primary btn--block" style={{ marginTop: "var(--space-8)" }} onClick={regen}><RefreshCw size={18} strokeWidth={3} aria-hidden="true" /> Plan a fresh week</button>
      <p style={{ textAlign: "center", margin: "var(--space-6) 0 0" }}>
        <button className="link" onClick={() => onSuggest({ kind: "feature", text: "" })}>Missing a dish or feature? Tell us</button>
      </p>
    </div>
  );
}
