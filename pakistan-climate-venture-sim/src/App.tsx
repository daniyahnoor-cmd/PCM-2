import React, { useEffect, useMemo } from "react";
import ventureSeeds from "./data/ventures.json";
import type { VentureSeed } from "./types";
import { runSimulation } from "./sim/metricsModel";
import { useAppStore } from "./state/store";
import { FiltersPanel } from "./components/FiltersPanel";
import { MetricsPanel } from "./components/MetricsPanel";
import { Timeline } from "./components/Timeline";
import { TopBar } from "./components/TopBar";
import { MapView } from "./components/MapView";
import { Legend } from "./components/Legend";
import { VentureCard } from "./components/VentureCard";
import { StoryMode } from "./components/StoryMode";
import { CompareMode } from "./components/CompareMode";
import { downloadJson } from "./utils/download";
import { loadStateFromUrl, writeStateToUrl } from "./utils/urlState";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { narrativeChapters } from "./data/narrativeChapters";

function includesAny(hay: string, needles: string[]) {
  if (!needles.length) return true;
  const h = hay.toLowerCase();
  return needles.some((n) => h.includes(n.toLowerCase()));
}

export default function App() {
  const year = useAppStore((s) => s.year);
  const setYear = useAppStore((s) => s.setYear);
  const filters = useAppStore((s) => s.filters);
  const layers = useAppStore((s) => s.layers);

  const demoMode = useAppStore((s) => s.demoMode);
  const setDemoMode = useAppStore((s) => s.setDemoMode);

  const storyMode = useAppStore((s) => s.storyMode);
  const setStoryMode = useAppStore((s) => s.setStoryMode);

  const compare = useAppStore((s) => s.compare);

  const selectedVentureId = useAppStore((s) => s.selectedVentureId);
  const selectVenture = useAppStore((s) => s.selectVenture);

  const setCamera = useAppStore((s) => s.setCamera);

  // initial load from URL
  useEffect(() => {
    const patch = loadStateFromUrl();
    if (patch.year) setYear(patch.year as any);
    if (typeof patch.demoMode === "boolean") setDemoMode(patch.demoMode);
    if (patch.layers) useAppStore.setState((s) => ({ layers: { ...s.layers, ...(patch.layers as any) } }));
    if (patch.filters) useAppStore.setState((s) => ({ filters: { ...s.filters, ...(patch.filters as any) } }));
    if (patch.compare) useAppStore.setState((s) => ({ compare: { ...s.compare, ...(patch.compare as any) } }));
  }, [setDemoMode, setYear]);

  // keep URL in sync
  useEffect(() => {
    writeStateToUrl({ year, demoMode, compare, layers, filters });
  }, [year, demoMode, compare, layers, filters]);

  const seeds = ventureSeeds as VentureSeed[];

  const filteredSeeds = useMemo(() => {
    return seeds.filter((v) => {
      const sectorOk = !filters.sectors.length || filters.sectors.includes(v.sector);
      const provOk = !filters.provinces.length || filters.provinces.includes(v.province);
      const rtOk = !filters.regionTypes.length || filters.regionTypes.includes(v.regionType);
      const stageOk = true; // stage is year-dependent; handled after sim
      const searchOk =
        !filters.search.trim() ||
        includesAny(v.name, [filters.search]) ||
        includesAny(v.baseCity, [filters.search]) ||
        includesAny(v.narrative, [filters.search]);
      return sectorOk && provOk && rtOk && stageOk && searchOk;
    });
  }, [filters, seeds]);

  const sim = useMemo(() => runSimulation(filteredSeeds, Math.round(year) as any), [filteredSeeds, year]);

  const venturesFilteredByStage = useMemo(() => {
    if (!filters.stages.length) return sim.ventures;
    return sim.ventures.filter((v) => filters.stages.includes(v.stage));
  }, [filters.stages, sim.ventures]);

  const simStageAdjusted = useMemo(() => {
    // replace venture layer to show stage-filtered nodes
    const venturesGeo = {
      ...sim.venturesGeojson,
      features: sim.venturesGeojson.features.filter((f: any) => venturesFilteredByStage.some((v) => v.id === f.properties.id))
    } as any;
    return { ...sim, ventures: venturesFilteredByStage, venturesGeojson: venturesGeo };
  }, [sim, venturesFilteredByStage]);

  const selected = useMemo(() => simStageAdjusted.ventures.find((v) => v.id === selectedVentureId) ?? null, [simStageAdjusted.ventures, selectedVentureId]);

  function resetToBaseline() {
    setYear(2025 as any);
    selectVenture(null);
  }

  function downloadSnapshot() {
    downloadJson("cv-time-travel-snapshot.json", {
      year: Math.round(year),
      filters,
      layers,
      metrics: simStageAdjusted.metrics,
      selectedVentureId
    });
  }

  function jumpToChapter(chapterId: string) {
    const c = narrativeChapters.find((x) => x.id === chapterId);
    if (!c) return;
    setYear(c.year as any);

    // turn on requested layers
    if (c.layersOn?.length) {
      useAppStore.setState((s) => ({
        layers: Object.fromEntries(Object.entries(s.layers).map(([k, v]) => [k, c.layersOn!.includes(k as any)])) as any
      }));
    }

    // update camera target (MapView reads camera on init; after init we don't force camera to avoid fighting user)
    setCamera({ lng: c.camera.lng, lat: c.camera.lat, zoom: c.camera.zoom, bearing: c.camera.bearing ?? 0, pitch: c.camera.pitch ?? 0 });
  }

  // demo mode: auto story
  useEffect(() => {
    if (!demoMode) return;
    setStoryMode(true);
    jumpToChapter("c2025");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoMode]);

  return (
    <div className="app">
      <TopBar onDownloadState={downloadSnapshot} />

      <div className="shell">
        <FiltersPanel />

        <div className="mapWrap" aria-label="Map container">
          <ErrorBoundary>
            <div className="mapOverlay">
              <Legend />
              {selected ? (
                <div className="toast">
                  <VentureCard v={selected} onClose={() => selectVenture(null)} />
                </div>
              ) : null}
            </div>

            <MapView sim={simStageAdjusted} onSelectVenture={selectVenture} />
          </ErrorBoundary>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, minHeight: 0 }}>
          <MetricsPanel sim={simStageAdjusted} />
          <StoryMode onJump={jumpToChapter} />
          <CompareMode />
        </div>
      </div>

      <Timeline onReset={resetToBaseline} />
    </div>
  );
}
