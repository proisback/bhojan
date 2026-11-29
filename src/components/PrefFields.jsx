import { useEffect, useRef } from "react";
import { Plus, X } from "lucide-react";
import { BABY_BANDS } from "../babyMeals.js";
import { ALLERGENS } from "../allergens.js";

// Shared by onboarding and Settings so both always edit the same fields the same way.
const gap = { marginBottom: "var(--space-8)" };

const REGIONS = [
  { k: "North", eg: "Paratha, Dal Makhani, Chole" },
  { k: "South", eg: "Dosa, Sambhar, Rasam" },
  { k: "West", eg: "Dhokla, Pav Bhaji, Misal" },
  { k: "East", eg: "Luchi, Dalma, Litti Chokha" },
  { k: "Fusion", eg: "Pasta, Noodles, Wraps" },
];

export function FamilyFields({ familyName, setFamilyName, members, setMembers, servings, setServings, hasBaby, setHasBaby, babyAge, setBabyAge, babyAgeError }) {
  const ageRef = useRef(null);
  // When Next is blocked, take keyboard and screen-reader users straight to the missing field.
  useEffect(() => { if (babyAgeError) ageRef.current?.focus(); }, [babyAgeError]);
  return (
    <>
      <label className="field" style={gap}>
        <span className="label">Family Name</span>
        <input className="field-input" value={familyName} maxLength={40} onChange={e => setFamilyName(e.target.value)} placeholder="e.g., Sharma Parivar" />
      </label>
      <div role="group" aria-labelledby="members-label" style={gap}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="label" id="members-label">Family Members</span>
          <button className="btn btn--sm" onClick={() => setMembers(p => [...p, { id: Date.now(), name: "", role: "" }])}><Plus size={16} strokeWidth={3} aria-hidden="true" /> Add</button>
        </div>
        {members.map((m, i) => (
          <div key={m.id} style={{ display: "flex", gap: "var(--space-3)", alignItems: "flex-end" }}>
            <input className="field-input" aria-label={`Member ${i + 1} name`} value={m.name} maxLength={30} onChange={e => setMembers(p => p.map(x => x.id === m.id ? { ...x, name: e.target.value } : x))} placeholder="Name" style={{ flex: 1 }} />
            {members.length > 2 && <button className="btn btn--icon btn--sm" aria-label={`Remove member ${i + 1}`} onClick={() => setMembers(p => p.filter(x => x.id !== m.id))}><X size={18} strokeWidth={3} aria-hidden="true" /></button>}
          </div>
        ))}
      </div>
      <div style={gap}>
        <span className="label" id="servings-label" style={{ display: "block", marginBottom: "var(--space-2)" }}>Default servings</span>
        <div className="seg" role="radiogroup" aria-labelledby="servings-label">
          {[3, 4, 5, 6, 7, 8].map(n => (
            <button key={n} role="radio" aria-checked={servings === n} className="seg-opt num" onClick={() => setServings(n)}>{n}</button>
          ))}
        </div>
      </div>
      <button role="switch" aria-checked={hasBaby} className="switch-row" onClick={() => setHasBaby(!hasBaby)} style={hasBaby ? { marginBottom: "var(--space-4)" } : gap}>
        <span style={{ flex: 1 }}>Baby/toddler under 3</span>
        <span className="switch" aria-hidden="true" />
      </button>
      {hasBaby && (
        <div style={gap}>
          <label className="field" style={{ alignItems: "flex-start" }}>
            <span className="label">Child's age</span>
            <select ref={ageRef} className="select" value={babyAge || ""} aria-invalid={!!babyAgeError} aria-describedby="baby-age-help"
              onChange={e => setBabyAge(e.target.value || null)} style={{ width: "100%" }}>
              <option value="" disabled>Choose an age</option>
              {BABY_BANDS.map(b => <option key={b.k} value={b.k}>{b.l}</option>)}
            </select>
          </label>
          <p id="baby-age-help" className={babyAgeError ? "error-text" : "small muted"} style={{ margin: "var(--space-2) 0 0" }}>
            {babyAgeError ? "Choose the child's age so we can suggest the right meals." : "Under 6 months: breast milk or formula only, no solids yet."}
          </p>
        </div>
      )}
    </>
  );
}

export function FoodFields({ prefs, setPrefs, matchCounts }) {
  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)", ...gap }}>
        {REGIONS.map(r => (
          <button key={r.k} className="chip" aria-pressed={prefs.regions.includes(r.k)} style={{ textAlign: "left", padding: "var(--space-3)" }}
            onClick={() => setPrefs(p => ({ ...p, regions: p.regions.includes(r.k) ? p.regions.filter(x => x !== r.k) : [...p.regions, r.k] }))}>
            <span style={{ display: "block", fontSize: "var(--text-body-size)" }}>{r.k} Indian</span>
            <span className="small" style={{ display: "block", fontWeight: 400 }}>{r.eg}</span>
          </button>
        ))}
      </div>
      <div style={gap}>
        <span className="label" id="spice-label" style={{ display: "block", marginBottom: "var(--space-2)" }}>Spice Level</span>
        <div className="seg" role="radiogroup" aria-labelledby="spice-label">
          {[{ k: "mild", l: "🌶️ Mild" }, { k: "medium", l: "🌶️🌶️ Medium" }, { k: "spicy", l: "🌶️🌶️🌶️ Spicy" }].map(s => (
            <button key={s.k} role="radio" aria-checked={prefs.spice === s.k} className="seg-opt" onClick={() => setPrefs(p => ({ ...p, spice: s.k }))}>{s.l}</button>
          ))}
        </div>
      </div>
      <div style={gap}>
        <span className="label" id="time-label" style={{ display: "block", marginBottom: "var(--space-2)" }}>Weekday cooking time (per meal)</span>
        <div className="seg" role="radiogroup" aria-labelledby="time-label">
          {[{ k: 20, l: "Under 20 min" }, { k: 35, l: "Under 35 min" }, { k: 60, l: "No limit" }].map(t => (
            <button key={t.k} role="radio" aria-checked={prefs.maxEffort === t.k} className="seg-opt" onClick={() => setPrefs(p => ({ ...p, maxEffort: t.k }))}>{t.l}</button>
          ))}
        </div>
      </div>
      <button role="switch" aria-checked={!!prefs.noOG} className="switch-row" onClick={() => setPrefs(p => ({ ...p, noOG: !p.noOG }))} style={gap}>
        <span style={{ flex: 1 }}>No onion or garlic<span className="small muted" style={{ display: "block", fontWeight: 400 }}>Only dishes cooked without either.</span></span>
        <span className="switch" aria-hidden="true" />
      </button>
      <button role="switch" aria-checked={!!prefs.ekadashi} className="switch-row" onClick={() => setPrefs(p => ({ ...p, ekadashi: !p.ekadashi }))} style={gap}>
        <span style={{ flex: 1 }}>We fast on Ekadashi<span className="small muted" style={{ display: "block", fontWeight: 400 }}>Plans vrat dishes on Ekadashi (Drik Panchang dates).</span></span>
        <span className="switch" aria-hidden="true" />
      </button>
      <div role="group" aria-labelledby="avoid-label" style={gap}>
        <span className="label" id="avoid-label" style={{ display: "block", marginBottom: "var(--space-2)" }}>Allergies: leave out dishes with</span>
        <div className="chips">
          {ALLERGENS.map(a => (
            <button key={a.k} className="chip" aria-pressed={(prefs.avoid || []).includes(a.k)}
              onClick={() => setPrefs(p => { const v = p.avoid || []; return { ...p, avoid: v.includes(a.k) ? v.filter(x => x !== a.k) : [...v, a.k] }; })}>{a.l}</button>
          ))}
        </div>
        {matchCounts && matchCounts.some(c => c.n < 7) && (
          <p className="error-text" role="status" style={{ margin: "var(--space-2) 0 0" }}>
            {matchCounts.filter(c => c.n < 7).map(c => c.n === 0 ? `No ${c.t} fits these choices, so ${c.t} will be left empty.` : `Only ${c.n} ${c.t} ${c.n === 1 ? "dish fits" : "dishes fit"}, so ${c.n === 1 ? "it" : "some"} will repeat in the week.`).join(" ")}
          </p>
        )}
        <p className="small muted" style={{ margin: "var(--space-2) 0 0" }}>Matched on each recipe's ingredients. Dishes using hing, sauces, farsan, chutney or pickle are left out too, as these often hide allergens. Always check packaged food labels.</p>
      </div>
    </>
  );
}
