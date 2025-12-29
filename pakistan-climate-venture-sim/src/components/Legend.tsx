import React, { useMemo } from "react";
import type { LayerToggle } from "../types";
import { useAppStore } from "../state/store";
import { sectorMeta, sectorColorHsl } from "../data/sectorMeta";

export function Legend() {
  const layers = useAppStore((s) => s.layers);

  const on = useMemo(() => Object.entries(layers).filter(([, v]) => v).map(([k]) => k as LayerToggle), [layers]);

  return (
    <div className="panel legendBox" style={{ width: 320 }}>
      <div className="panelHeader">
        <h2>Legend</h2>
      </div>
      <div className="panelBody">
        <div className="small">Active layers: {on.join(", ") || "None"}</div>

        <div className="divider" />

        <div className="small" style={{ marginBottom: 8 }}>Sectors</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {Object.entries(sectorMeta).map(([k, meta]) => (
            <div key={k} style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ width: 10, height: 10, borderRadius: 999, background: sectorColorHsl(k as any) }} />
              <span className="small">{meta.short}</span>
            </div>
          ))}
        </div>

        <div className="divider" />

        <div className="small">
          Tip: zoom out to see clustering; zoom in for individual ventures.
        </div>
      </div>
    </div>
  );
}
