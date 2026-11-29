import { Check, MessageCircle } from "lucide-react";
import { ScriptTitle } from "./Brand.jsx";

// Category keys carry an emoji prefix that the WhatsApp message keeps; strip it for display.
const catLabel = cat => cat.replace(/^\S+\s+/, "");

export default function GroceryScreen({
  grocery,
  grocCheck,
  setGrocCheck,
  servings,
  setServings,
  todayServings,
  shareGrocWA,
}) {
  if (!grocery) return (
    <div className="screen">
      <div className="screen-head"><ScriptTitle>Grocery</ScriptTitle></div>
      <div className="empty">
        <p className="title">No list yet.</p>
        <p className="small" style={{ margin: 0 }}>It fills in from this week's plan as soon as the plan is made.</p>
      </div>
    </div>
  );
  const total = Object.values(grocery).flat().length;
  // Count only ticks on items that are on this week's list; ticks on swapped-out items don't apply.
  const checked = Object.values(grocery).flat().filter(it => grocCheck[it.name]).length;
  return (
    <div className="screen">
      <div className="screen-head">
        <ScriptTitle>Grocery</ScriptTitle>
        <span className="label num">{servings} servings · {checked} of {total} already at home</span>
        {todayServings !== servings && <p className="small" style={{ margin: "var(--space-2) 0 0" }}>Today's meals are counted for <span className="num">{todayServings}</span>, as set on Today.</p>}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-4)" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <span className="label">Servings</span>
          <select className="select num" value={servings} onChange={e => setServings(+e.target.value)}>
            {[2, 3, 4, 5, 6, 7, 8, 10].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <button className="btn btn--primary" onClick={shareGrocWA}><MessageCircle size={18} strokeWidth={3} aria-hidden="true" /> Share what's missing</button>
      </div>
      <div className="rail" role="progressbar" aria-label="Items already at home" aria-valuemin={0} aria-valuemax={total} aria-valuenow={checked} style={{ marginBottom: "var(--space-6)" }}>
        <div className="rail-fill" style={{ transform: `scaleX(${total ? checked / total : 0})` }} />
      </div>
      {Object.entries(grocery).map(([cat, items]) => {
        if (!items.length) return null;
        return (<section key={cat} aria-label={catLabel(cat)} style={{ marginBottom: "var(--space-6)" }}>
          <h2 className="label" style={{ margin: 0, padding: "var(--space-2) 0", borderBottom: "var(--line)" }}>{catLabel(cat)}</h2>
          <ul className="menu-list menu-list--ruled">
            {items.map(item => {
              const on = !!grocCheck[item.name];
              return (<li key={item.name} style={{ padding: 0 }}>
                <button role="checkbox" aria-checked={on} onClick={() => setGrocCheck(p => ({ ...p, [item.name]: !p[item.name] }))}
                  className="menu-line" style={{ width: "100%", minHeight: 48, padding: "var(--space-2) 0", background: "none", border: 0, cursor: "pointer", textAlign: "left", alignItems: "center" }}>
                  <span className="check" data-on={on}>{on && <Check size={18} strokeWidth={3.5} aria-hidden="true" />}</span>
                  <span className="menu-name" style={{ fontWeight: 400, color: on ? "var(--muted)" : "var(--fg)", textDecoration: on ? "line-through" : "none" }}>{item.name}</span>
                  <span className="leader" aria-hidden="true" style={{ alignSelf: "center", marginBottom: 0 }} />
                  <span className="menu-value" style={{ color: on ? "var(--muted)" : "var(--fg)" }}>{item.val} {item.unit}</span>
                </button>
              </li>);
            })}
          </ul>
        </section>);
      })}
    </div>
  );
}
