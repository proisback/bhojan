import { ScriptTitle } from "./Brand.jsx";

export default function AnalyticsScreen({
  DAYS,
  weekDates,
  weekMacros,
  fmtD,
}) {
  const avg = k => Math.round(weekMacros[k] / 7);
  return (
    <div className="screen">
      <div className="screen-head">
        <ScriptTitle>Health Analytics</ScriptTitle>
      </div>
      <section className="band band--navy on-navy" aria-label="Weekly averages" style={{ marginBottom: "var(--space-8)" }}>
        <dl className="stats">
          {[{ l: "Avg Calories", v: avg("cal"), u: " kcal/day" }, { l: "Avg Protein", v: `${avg("p")}g`, u: "/day" }, { l: "Avg Carbs", v: `${avg("c")}g`, u: "/day" }, { l: "Avg Fiber", v: `${avg("fb")}g`, u: "/day" }].map(c => (
            <div key={c.l} className="stat">
              <dt className="small muted">{c.l}</dt>
              <dd>{c.v}<span className="small" style={{ fontWeight: 400 }}>{c.u}</span></dd>
            </div>
          ))}
        </dl>
      </section>
      <h2 className="label" style={{ margin: "0 0 var(--space-2)" }}>Daily Breakdown</h2>
      <ul className="menu-list menu-list--ruled" style={{ borderTop: "var(--line)" }}>
        {weekDates.map((d, i) => {
          const ds = fmtD(d), dm = weekMacros.days[ds] || {};
          return (<li key={ds} style={{ padding: "var(--space-3) 0" }}>
            <div className="menu-line">
              <span className="menu-name">{DAYS[i]}</span><span className="leader" aria-hidden="true" /><span className="menu-value">{dm.cal || 0} kcal</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "var(--space-3)", marginTop: "var(--space-2)" }}>
              {[{ l: "P", v: dm.p || 0, max: 60 }, { l: "C", v: dm.c || 0, max: 200 }, { l: "F", v: dm.f || 0, max: 60 }, { l: "Fb", v: dm.fb || 0, max: 25 }].map(b => (
                <div key={b.l}>
                  <div className="bar" aria-hidden="true"><span style={{ transform: `scaleX(${Math.min(1, b.v / b.max)})` }} /></div>
                  <span className="small num">{b.l}:{b.v}g</span>
                </div>
              ))}
            </div>
          </li>);
        })}
      </ul>
    </div>
  );
}
