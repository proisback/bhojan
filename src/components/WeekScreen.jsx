import { MessageCircle, RefreshCw } from "lucide-react";
import { ScriptTitle } from "./Brand.jsx";

const ML = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner" };

export default function WeekScreen({
  MT,
  FDAYS,
  shareWA,
  regen,
  weekDates,
  plan,
  today,
  fmtD,
  getFest,
  setSwapT,
  MealCard,
}) {
  return (
    <div className="screen">
      <div className="screen-head">
        <ScriptTitle>Week Plan</ScriptTitle>
        <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-4)" }}>
          <button className="btn btn--primary" style={{ flex: 1 }} onClick={shareWA}><MessageCircle size={18} strokeWidth={3} aria-hidden="true" /> Share on WhatsApp</button>
          <button className="btn" style={{ flex: 1 }} onClick={regen}><RefreshCw size={18} strokeWidth={3} aria-hidden="true" /> New week</button>
        </div>
      </div>
      {weekDates.map((date, idx) => {
        const ds = fmtD(date), dp = plan[ds], fest = getFest(ds), isT = ds === today;
        return (<section key={ds} aria-labelledby={`day-${ds}`} className={isT ? "band band--flour" : undefined} style={isT ? undefined : { padding: "var(--space-4) 0", borderTop: "var(--line)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "var(--space-2)", marginBottom: "var(--space-2)" }}>
            <h2 id={`day-${ds}`} className="title" style={{ fontSize: "var(--text-price-size)" }}>
              {FDAYS[idx]} <span className="small muted num" style={{ fontWeight: 400 }}>{date.getDate()}/{date.getMonth() + 1}</span>
              {isT && <span className="badge badge--ink" style={{ marginLeft: "var(--space-2)", verticalAlign: "middle" }}>Today</span>}
            </h2>
            {fest && <span className={`badge${fest.type === "fast" ? " badge--warm" : ""}`}>{fest.name}</span>}
          </div>
          {MT.map(mt => dp?.[mt] && <div key={mt} style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
            <div style={{ flex: 1, minWidth: 0 }}>{MealCard({ meal: dp[mt], ds, mt, compact: true })}</div>
            <button className="btn btn--icon btn--sm" aria-label={`Swap ${FDAYS[idx]} ${ML[mt]}`} onClick={() => setSwapT({ ds, mt })}><RefreshCw size={16} strokeWidth={2.75} aria-hidden="true" /></button>
          </div>)}
        </section>);
      })}
    </div>
  );
}
