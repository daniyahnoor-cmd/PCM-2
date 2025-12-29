import React from "react";
import { useAppStore } from "../state/store";

export function CompareMode() {
  const compare = useAppStore((s) => s.compare);
  const setCompare = useAppStore((s) => s.setCompare);

  return (
    <div className="panel">
      <div className="panelHeader">
        <h2>Compare mode</h2>
        <button className="btn" onClick={() => setCompare({ enabled: !compare.enabled })} aria-pressed={compare.enabled}>
          {compare.enabled ? "On" : "Off"}
        </button>
      </div>
      <div className="panelBody">
        <div className="small">Pin two years and compare deltas in the metrics panel.</div>
        <div className="divider" />
        <div className="row">
          <div className="field">
            <div className="label">Year A</div>
            <input
              className="input"
              type="number"
              min={2025}
              max={2040}
              value={compare.yearA}
              onChange={(e) => setCompare({ yearA: Number(e.target.value) as any })}
            />
          </div>
          <div className="field">
            <div className="label">Year B</div>
            <input
              className="input"
              type="number"
              min={2025}
              max={2040}
              value={compare.yearB}
              onChange={(e) => setCompare({ yearB: Number(e.target.value) as any })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
