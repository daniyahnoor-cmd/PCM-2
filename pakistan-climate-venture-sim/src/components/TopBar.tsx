import React from "react";
import { useAppStore } from "../state/store";

export function TopBar({ onDownloadState }: { onDownloadState: () => void }) {
  const demoMode = useAppStore((s) => s.demoMode);
  const setDemoMode = useAppStore((s) => s.setDemoMode);
  const reducedMotion = useAppStore((s) => s.reducedMotion);
  const setReducedMotion = useAppStore((s) => s.setReducedMotion);

  return (
    <div className="topbar">
      <div className="title">
        <strong>Pakistan Climate Venture Time‑Travel Simulator</strong>
        <span>Backcasting diffusion · simulated placeholders · MapLibre + OSM</span>
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <button className="btn" onClick={() => setReducedMotion(!reducedMotion)} aria-pressed={reducedMotion}>
          Reduced motion: {reducedMotion ? "On" : "Off"}
        </button>
        <button className="btn" onClick={() => setDemoMode(!demoMode)} aria-pressed={demoMode}>
          Demo mode: {demoMode ? "On" : "Off"}
        </button>
        <button className="btn" onClick={onDownloadState}>Download snapshot</button>
      </div>
    </div>
  );
}
