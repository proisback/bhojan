import { useState } from "react";
import { X } from "lucide-react";
import { ScriptTitle } from "./Brand.jsx";
import { sendSuggestion } from "../sync.js";

const KINDS = [
  { k: "dish", l: "Dish", hint: "e.g. Undhiyu, the way your family makes it" },
  { k: "cuisine", l: "Cuisine", hint: "e.g. Kashmiri or Goan vegetarian dishes" },
  { k: "feature", l: "Feature", hint: "e.g. Plan around what's already in my fridge" },
  { k: "fix", l: "Fix", hint: "Which dish or screen, and what looks wrong" },
];
const MAX = 500;

// Bottom sheet that sends a suggestion to the write-only suggestions table.
export default function SuggestSheet({ initialKind = "dish", initialText = "", onClose }) {
  const [kind, setKind] = useState(initialKind);
  const [text, setText] = useState(initialText);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error | limited
  const [tooShort, setTooShort] = useState(false);
  const hint = KINDS.find(x => x.k === kind).hint;

  const submit = async e => {
    e.preventDefault();
    if (text.trim().length < 3) { setTooShort(true); return; }
    setStatus("sending");
    setStatus(await sendSuggestion(kind, text));
  };

  return (
    <div className="scrim" onClick={onClose} onKeyDown={e => { if (e.key === "Escape") onClose(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="suggest-title" onClick={e => e.stopPropagation()}>
        <div className="sheet-head">
          <ScriptTitle as="h2" size="md" id="suggest-title">What should we add?</ScriptTitle>
          <button className="btn btn--icon btn--sm" aria-label="Close" onClick={onClose}><X size={20} strokeWidth={3} aria-hidden="true" /></button>
        </div>

        {status === "sent" ? (
          <div role="status">
            <p className="title" style={{ margin: "0 0 var(--space-2)" }}>Got it. Thank you.</p>
            <p className="small" style={{ margin: "0 0 var(--space-6)" }}>Your suggestion is saved.</p>
            <div style={{ display: "flex", gap: "var(--space-3)" }}>
              <button className="btn" style={{ flex: 1 }} onClick={() => { setText(""); setStatus("idle"); }}>Send another</button>
              <button className="btn btn--primary" style={{ flex: 1 }} autoFocus onClick={onClose}>Done</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <span className="label" id="suggest-kind" style={{ display: "block", marginBottom: "var(--space-2)" }}>It's about a</span>
            <div className="seg" role="radiogroup" aria-labelledby="suggest-kind" style={{ marginBottom: "var(--space-6)" }}>
              {KINDS.map(x => <button type="button" key={x.k} role="radio" aria-checked={kind === x.k} className="seg-opt" onClick={() => setKind(x.k)}>{x.l}</button>)}
            </div>
            <label className="field">
              <span className="label">Your suggestion</span>
              <textarea className="field-area" autoFocus value={text} maxLength={MAX} placeholder={hint}
                aria-invalid={tooShort} aria-describedby="suggest-help"
                onChange={e => { setText(e.target.value); if (tooShort && e.target.value.trim().length >= 3) setTooShort(false); }}
                onBlur={() => setTooShort(text.length > 0 && text.trim().length < 3)} />
            </label>
            <div id="suggest-help" style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-3)", marginTop: "var(--space-2)" }}>
              <span className={tooShort ? "error-text" : "small muted"}>{tooShort ? "Write a few words first." : "Sent without your name or number. If you're signed in, it's linked to your account."}</span>
              <span className="small muted num" style={{ flexShrink: 0 }}>{text.length}/{MAX}</span>
            </div>
            {status === "limited" && <p className="error-text" role="alert" style={{ margin: "var(--space-4) 0 0" }}>You've sent several suggestions in the last hour. Please try again later; your text is still here.</p>}
            {status === "error" && <p className="error-text" role="alert" style={{ margin: "var(--space-4) 0 0" }}>That didn't send. Check your connection and try again; your text is still here.</p>}
            <button type="submit" className="btn btn--primary btn--block" style={{ marginTop: "var(--space-6)" }} disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send suggestion"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
