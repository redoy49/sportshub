import { useEffect, useId, useRef, useState } from "react";
import "./orbit-ring-stats.css";

const R = 93;
const LAP = 2 * Math.PI * R;
const FAST = 7; // deg/s at rest
const SLOW = 0.8; // deg/s while hovered

function Reels({ text, on }) {
  const chars = text.split("");
  return (
    <>
      {chars.map((c, i) => {
        const key = chars.length - i;
        return /\d/.test(c) ? (
          <span
            key={key}
            className="ors__reel"
            style={{ "--d": on ? Number(c) : 0, "--k": key }}
          >
            <span className="ors__strip">
              {Array.from({ length: 10 }, (_, k) => (
                <span key={k}>{k}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={`s${key}`}>{c}</span>
        );
      })}
    </>
  );
}

export function OrbitRingStats({
  rings,
  label = "Key figures",
  theme = "paper",
  size = "md",
  motion = "full",
  className = "",
}) {
  const uid = useId().replace(/:/g, "");
  const root = useRef(null);
  const spins = useRef([]);
  const hot = useRef(-1);
  const raf = useRef(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce =
      motion === "reduced" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const ang = rings.map((_, i) => i * 47);
    const vel = rings.map(() => FAST);
    let last = 0;

    const tick = (t) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      for (let i = 0; i < rings.length; i++) {
        const want = hot.current === i ? SLOW : FAST;
        vel[i] += (want - vel[i]) * Math.min(1, dt * 4);
        ang[i] = (ang[i] + vel[i] * dt) % 360;
        spins.current[i]?.setAttribute(
          "transform",
          `rotate(${ang[i].toFixed(2)} 100 100)`
        );
      }
      raf.current = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !raf.current) {
        last = 0;
        raf.current = requestAnimationFrame(tick);
      }
      if (!entry.isIntersecting && raf.current) {
        cancelAnimationFrame(raf.current);
        raf.current = 0;
      }
    });
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [rings, motion]);

  const sizeClass = size === "sm" ? "ors--sm" : "";

  return (
    <div
      ref={root}
      className={`ors ors--${theme} ${sizeClass} ${className}`}
      data-motion={motion}
      data-on={on || undefined}
      aria-label={label}
    >
      <ul
        className={`ors__row ${rings.length === 1 ? "ors__row--single" : ""}`}
      >
        {rings.map((g, i) => {
          const max = g.max ?? 100;
          const p = Math.max(0, Math.min(1, Number(g.value || 0) / max));
          const words = (g.orbit ?? g.label).toUpperCase();
          const reps = Math.max(
            1,
            Math.round(LAP / ((words.length + 3) * 5.6))
          );
          const lap = Array.from({ length: reps }, () => `${words} · `).join(
            ""
          );
          const displayVal = String(g.value ?? 0);

          const centre = (
            <span className="ors__num">
              <Reels text={displayVal} on={on} />
              {g.unit && <span className="ors__unit">{g.unit}</span>}
            </span>
          );

          return (
            <li
              key={g.label}
              className="ors__item"
              onPointerEnter={() => (hot.current = i)}
              onPointerLeave={() => (hot.current = -1)}
            >
              <div
                className="ors__dial"
                role="meter"
                aria-label={g.label}
                aria-valuemin={0}
                aria-valuemax={max}
                aria-valuenow={Number(g.value || 0)}
                aria-valuetext={`${displayVal}${g.unit ?? ""}`}
                style={{ "--ors-v": on ? p : 0, "--i": i }}
              >
                <svg
                  className="ors__orbit"
                  viewBox="0 0 200 200"
                  aria-hidden="true"
                >
                  <defs>
                    <path
                      id={`${uid}-o${i}`}
                      d={`M100 ${100 - R} a${R} ${R} 0 1 1 0 ${2 * R} a${R} ${R} 0 1 1 0 ${-2 * R}`}
                    />
                  </defs>
                  <g
                    ref={(el) => {
                      spins.current[i] = el;
                    }}
                    transform={`rotate(${i * 47} 100 100)`}
                  >
                    <text>
                      <textPath
                        href={`#${uid}-o${i}`}
                        textLength={LAP - 1}
                        lengthAdjust="spacing"
                      >
                        {lap}
                      </textPath>
                    </text>
                  </g>
                </svg>
                <span className="ors__track" aria-hidden="true" />
                <span className="ors__arc" aria-hidden="true" />
                <span className="ors__head" aria-hidden="true" />
                <span className="ors__face" aria-hidden="true">
                  {centre}
                </span>
                <span className="ors__face ors__flood" aria-hidden="true">
                  {centre}
                </span>
              </div>
              {g.showLabel !== false && <p className="ors__label">{g.label}</p>}
              {g.note && <p className="ors__note">{g.note}</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default OrbitRingStats;
