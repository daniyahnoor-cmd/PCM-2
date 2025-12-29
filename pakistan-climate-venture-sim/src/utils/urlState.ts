import type { AppState } from "../state/store";
import type { LayerToggle } from "../types";

function parseCsv(v: string | null) {
  if (!v) return [];
  return v.split(",").map((s) => s.trim()).filter(Boolean);
}

export function loadStateFromUrl(): Partial<AppState> {
  const u = new URL(window.location.href);
  const year = Number(u.searchParams.get("year") ?? "2025");
  const demo = u.searchParams.get("demo") === "1";
  const compare = u.searchParams.get("compare") === "1";
  const yearA = Number(u.searchParams.get("yearA") ?? "2025");
  const yearB = Number(u.searchParams.get("yearB") ?? "2040");

  const layersRaw = parseCsv(u.searchParams.get("layers"));
  const layers: Partial<Record<LayerToggle, boolean>> = {};
  for (const k of layersRaw) layers[k as LayerToggle] = true;

  const sectors = parseCsv(u.searchParams.get("sectors")) as any;
  const provinces = parseCsv(u.searchParams.get("provinces")) as any;
  const regionTypes = parseCsv(u.searchParams.get("regionTypes")) as any;
  const stages = parseCsv(u.searchParams.get("stages")) as any;
  const search = u.searchParams.get("q") ?? "";

  return {
    year: Number.isFinite(year) ? (Math.max(2025, Math.min(2040, Math.round(year))) as any) : 2025,
    demoMode: demo,
    compare: { enabled: compare, yearA: yearA as any, yearB: yearB as any } as any,
    layers: Object.keys(layers).length ? (layers as any) : undefined,
    filters: { sectors, provinces, regionTypes, stages, search } as any
  };
}

export function writeStateToUrl(st: Pick<AppState, "year" | "demoMode" | "compare" | "layers" | "filters">) {
  const u = new URL(window.location.href);
  u.searchParams.set("year", String(st.year));
  u.searchParams.set("demo", st.demoMode ? "1" : "0");
  u.searchParams.set("compare", st.compare.enabled ? "1" : "0");
  u.searchParams.set("yearA", String(st.compare.yearA));
  u.searchParams.set("yearB", String(st.compare.yearB));

  const layersOn = Object.entries(st.layers)
    .filter(([, v]) => v)
    .map(([k]) => k)
    .join(",");
  u.searchParams.set("layers", layersOn);

  const f = st.filters;
  if (f.sectors.length) u.searchParams.set("sectors", f.sectors.join(","));
  else u.searchParams.delete("sectors");

  if (f.provinces.length) u.searchParams.set("provinces", f.provinces.join(","));
  else u.searchParams.delete("provinces");

  if (f.regionTypes.length) u.searchParams.set("regionTypes", f.regionTypes.join(","));
  else u.searchParams.delete("regionTypes");

  if (f.stages.length) u.searchParams.set("stages", f.stages.join(","));
  else u.searchParams.delete("stages");

  if (f.search.trim()) u.searchParams.set("q", f.search.trim());
  else u.searchParams.delete("q");

  window.history.replaceState({}, "", u.toString());
}
