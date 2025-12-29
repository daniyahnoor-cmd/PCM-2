import React, { useEffect, useMemo, useRef } from "react";
import { useAppStore } from "../state/store";
import { clamp } from "../utils/clamp";

export function Timeline({ onReset }: { onReset: () => void }) {
  const year = useAppStore((s) => s.year);
  const isPlaying = useAppStore((s) => s.isPlaying);
  const speed = useAppStore((s) => s.speed);
  const demoMode = useAppStore((s) => s.demoMode);
  const setYear = useAppStore((s) => s.setYear);
  const setPlaying = useAppStore((s) => s.setPlaying);
  const setSpeed = useAppStore((s) => s.setSpeed);

  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return;
    }

    const tick = (t: number) => {
      const dt = lastRef.current ? (t - lastRef.current) / 1000 : 0;
      lastRef.current = t;

      // advance ~ 0.35 years/sec at 1x (tunable)
      const advance = dt * 0.35 * speed;
      const next = clamp(year + advance, 2025, 2040);
      setYear(next as any);

      if (next >= 2040) {
        setPlaying(false);
        lastRef.current = 0;
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, speed]);

  // keyboard shortcuts: space play/pause, arrows year step
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        setPlaying(!isPlaying);
      }
      if (e.key === "ArrowLeft") setYear(clamp(year - 1, 2025, 2040) as any);
      if (e.key === "ArrowRight") setYear(clamp(year + 1, 2025, 2040) as any);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isPlaying, year, setPlaying, setYear]);

  const chips = useMemo(() => [2025, 2030, 2035, 2040], []);

  return (
    <div className="bottomBar">
      <div className="timeline">
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button className={"btn " + (isPlaying ? "btnDanger" : "btnPrimary")} onClick={() => setPlaying(!isPlaying)} aria-label="Play or pause">
            {isPlaying ? "Pause" : "Play"}
          </button>

          <select className="select" value={speed} onChange={(e) => setSpeed(Number(e.target.value) as any)} aria-label="Playback speed">
            <option value={1}>1×</option>
            <option value={2}>2×</option>
            <option value={4}>4×</option>
          </select>

          <button className="btn" onClick={onReset}>
            Reset 2025
          </button>

          <span className="small">Shortcuts: <kbd>Space</kbd> play/pause · <kbd>←</kbd>/<kbd>→</kbd> year</span>
        </div>

        <div>
          <input
            className="range"
            type="range"
            min={2025}
            max={2040}
            step={0.1}
            value={year}
            onChange={(e) => setYear(Number(e.target.value) as any)}
            aria-label="Timeline year slider"
          />
          <div className="pillRow" style={{ marginTop: 8 }}>
            {chips.map((y) => (
              <button key={y} className="pill" aria-pressed={Math.abs(year - y) < 0.6} onClick={() => setYear(y as any)}>
                {y}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, alignItems: "center" }}>
          <div className="small">Year</div>
          <div style={{ fontSize: 18, letterSpacing: 0.3, fontWeight: 700 }}>{Math.round(year)}</div>
          {demoMode && <div className="pill" aria-pressed="true">Demo</div>}
        </div>
      </div>
    </div>
  );
}
