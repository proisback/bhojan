import { ArrowLeft, RefreshCw } from "lucide-react";
import { ScriptTitle } from "./Brand.jsx";
import { FamilyFields, FoodFields } from "./PrefFields.jsx";

// Edits save as they change (same as everywhere else). Food changes shape the next plan,
// so the page offers to re-plan instead of silently rewriting the current week.
export default function SettingsScreen({ family, prefs, setPrefs, matchCounts, onReplan, onBack, user, supabase, signOut, signInWithGoogle }) {
  return (
    <div className="screen">
      <div className="screen-head">
        <button className="link" onClick={onBack} style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-1)", marginBottom: "var(--space-3)" }}>
          <ArrowLeft size={16} strokeWidth={3} aria-hidden="true" /> Today
        </button>
        <ScriptTitle>Settings</ScriptTitle>
        <p className="small muted" style={{ margin: "var(--space-2) 0 0" }}>Changes save as you make them.</p>
      </div>

      <section aria-labelledby="settings-family">
        <h2 className="label" id="settings-family" style={{ margin: "0 0 var(--space-4)" }}>Family</h2>
        <FamilyFields {...family} />
      </section>

      <section aria-labelledby="settings-food">
        <h2 className="label" id="settings-food" style={{ margin: "0 0 var(--space-4)" }}>Food</h2>
        <FoodFields prefs={prefs} setPrefs={setPrefs} matchCounts={matchCounts} />
      </section>

      <section className="band band--flour" aria-labelledby="settings-replan">
        <h2 className="title" id="settings-replan" style={{ margin: "0 0 var(--space-2)" }}>Use these for this week?</h2>
        <p className="small" style={{ margin: "0 0 var(--space-4)" }}>Food changes apply to the next plan. Re-plan now to use them this week; locked meals stay.</p>
        <button className="btn btn--primary btn--block" onClick={onReplan}><RefreshCw size={18} strokeWidth={3} aria-hidden="true" /> Plan a new week</button>
      </section>

      {supabase && (
        <section aria-labelledby="settings-account" style={{ marginTop: "var(--space-8)" }}>
          <h2 className="label" id="settings-account" style={{ margin: "0 0 var(--space-3)" }}>Account</h2>
          {user ? <>
            <p className="small" style={{ margin: "0 0 var(--space-3)" }}>Signed in. Your plan syncs across devices.</p>
            <button className="btn" onClick={signOut}>Sign out</button>
          </> : <>
            <p className="small" style={{ margin: "0 0 var(--space-3)" }}>Not signed in. Your plan is kept on this device only.</p>
            <button className="btn" onClick={signInWithGoogle}>Sign in with Google</button>
          </>}
        </section>
      )}
    </div>
  );
}
