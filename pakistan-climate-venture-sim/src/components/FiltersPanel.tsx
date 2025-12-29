import React, { useMemo } from "react";
import type { LayerToggle, Province, RegionType, Sector, VentureStage } from "../types";
import { useAppStore } from "../state/store";
import { sectorMeta } from "../data/sectorMeta";

const sectors: Sector[] = [
  "EV_MOBILITY",
  "CIRCULARITY_WASTE",
  "CLEAN_COOKING",
  "AGRI_WATER",
  "RENEWABLE_ENERGY",
  "ENERGY_EFFICIENCY",
  "GREEN_CONSTRUCTION",
  "CLIMATE_IOT_DATA"
];

const provinces: Province[] = ["Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan", "Gilgit-Baltistan", "AJK", "ICT"];

const regionTypes: RegionType[] = ["URBAN", "RURAL", "INDUSTRIAL_CORRIDOR", "AGRI_BELT", "FRONTIER_RESILIENCE"];

const stages: VentureStage[] = ["PILOT", "EARLY_GROWTH", "SCALE_UP", "MATURE"];

const layerToggles: Array<{ key: LayerToggle; label: string }> = [
  { key: "VENTURES", label: "Venture nodes" },
  { key: "ADOPTION", label: "Adoption heatmap" },
  { key: "EMISSIONS", label: "Emissions intensity change" },
  { key: "EFFICIENCY", label: "Energy efficiency change" },
  { key: "JOBS", label: "Green jobs hotspots" },
  { key: "INFRA_OVERLAYS", label: "Infrastructure overlays" },
  { key: "CORRIDORS", label: "Industrial corridors" },
  { key: "CITY_RINGS", label: "City growth rings" }
];

function MultiChips<T extends string>({
  label,
  options,
  selected,
  onChange,
  fmt = (x) => x
}: {
  label: string;
  options: T[];
  selected: T[];
  onChange: (next: T[]) => void;
  fmt?: (x: T) => string;
}) {
  return (
    <div className="field">
      <div className="label">{label}</div>
      <div className="pillRow" role="group" aria-label={label}>
        {options.map((o) => {
          const on = selected.includes(o);
          return (
            <button
              key={o}
              className="pill"
              aria-pressed={on}
              onClick={() => onChange(on ? selected.filter((x) => x !== o) : [...selected, o])}
            >
              {fmt(o)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FiltersPanel() {
  const filters = useAppStore((s) => s.filters);
  const layers = useAppStore((s) => s.layers);
  const setFilters = useAppStore((s) => s.setFilters);
  const toggleLayer = useAppStore((s) => s.toggleLayer);
  const resetFilters = useAppStore((s) => s.resetFilters);

  const sectorFmt = useMemo(() => (s: Sector) => sectorMeta[s].label, []);

  return (
    <div className="panel">
      <div className="panelHeader">
        <h2>Filters & Layers</h2>
        <button className="btn" onClick={resetFilters} title="Clear filters">
          Reset
        </button>
      </div>
      <div className="panelBody">
        <div className="field">
          <div className="label">Search (city / venture)</div>
          <input
            className="input"
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            placeholder="Try: Lahore, solar, cooking…"
            aria-label="Search"
          />
        </div>

        <MultiChips label="Sectors" options={sectors} selected={filters.sectors as any} onChange={(v) => setFilters({ sectors: v as any })} fmt={sectorFmt as any} />
        <MultiChips label="Province" options={provinces} selected={filters.provinces as any} onChange={(v) => setFilters({ provinces: v as any })} />
        <MultiChips label="Region types" options={regionTypes} selected={filters.regionTypes as any} onChange={(v) => setFilters({ regionTypes: v as any })} />
        <MultiChips label="Venture stage" options={stages} selected={filters.stages as any} onChange={(v) => setFilters({ stages: v as any })} />

        <div className="divider" />

        <div className="field">
          <div className="label">Map layers</div>
          <div className="pillRow" role="group" aria-label="Map layers">
            {layerToggles.map((l) => (
              <button key={l.key} className="pill" aria-pressed={!!layers[l.key]} onClick={() => toggleLayer(l.key)}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
