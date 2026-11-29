import { useEffect, useState } from "react";

// Striped awning with a scalloped hem across the top of the page.
// Scallops sit at a fixed 48px pitch, recounted on resize.
export function Awning() {
  const count = () => Math.ceil((typeof window === "undefined" ? 480 : window.innerWidth) / 48) + 1;
  const [n, setN] = useState(count);
  useEffect(() => {
    const onResize = () => setN(count());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return (
    <div aria-hidden="true">
      <div className="awning" />
      <div className="awning-hem">
        <svg viewBox={`0 0 ${n * 48} 28`} preserveAspectRatio="xMinYMin slice" width="100%" height="36">
          {Array.from({ length: n }, (_, i) => (
            <path key={i} className="scallop-s" style={{ "--i": Math.min(i, 18) }} d={`M${i * 48} 0 h48 v4 a24 22 0 0 1 -48 0 z`} />
          ))}
        </svg>
      </div>
    </div>
  );
}

// Script headline (five words at most) with a painted underline swash.
export function ScriptTitle({ as, size = "lg", children, id }) {
  const Tag = as || "h1";
  return (
    <Tag id={id} className={`script script--${size}`}>
      <span className="paint" style={{ display: "inline-block" }}>{children}</span>
      <svg className="swash" viewBox="0 0 480 32" aria-hidden="true">
        <path className="swash-shade" pathLength="1" d="M8 18C120 6 260 10 380 15C420 17 450 12 470 5" transform="translate(4 4)" />
        <path className="swash-ink" pathLength="1" d="M8 18C120 6 260 10 380 15C420 17 450 12 470 5" />
      </svg>
    </Tag>
  );
}

export function Star({ style }) {
  return (
    <svg className="star" viewBox="0 0 24 24" aria-hidden="true" style={style}>
      <path fill="currentColor" d="M12 1.5l3.1 6.9 7.4.7-5.6 5 1.7 7.4L12 17.6l-6.6 3.9 1.7-7.4-5.6-5 7.4-.7z" />
    </svg>
  );
}

// Flat two-tone bowl used wherever a dish photo is missing.
export function Bowl() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M20 18c0-5 4-6 3-11M32 16c0-5 4-6 3-11M44 18c0-5 4-6 3-11" fill="none" stroke="#1D2A4D" strokeWidth="3" strokeLinecap="round" />
      <path d="M6 30h52c-1 14-12 24-26 24S7 44 6 30z" fill="#FFF6E3" stroke="#1D2A4D" strokeWidth="3" strokeLinejoin="round" />
      <path d="M12 38c6 9 30 10 40 0-3 9-11 14-20 14s-17-5-20-14z" fill="#E0A21A" />
      <path d="M6 30h52c-1 14-12 24-26 24S7 44 6 30z" fill="none" stroke="#1D2A4D" strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 58h20" stroke="#1D2A4D" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
