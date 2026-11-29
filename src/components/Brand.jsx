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
