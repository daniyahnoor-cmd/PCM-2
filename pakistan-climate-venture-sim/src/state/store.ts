import { create } from "zustand";
import type { LayerToggle, Province, RegionType, Sector, VentureStage, Year } from "../types";

export type FiltersState = {
  sectors: Sector[];
  provinces: Province[];
  regionTypes: RegionType[];
  stages: VentureStage[];
  urbanRural: Array<"URBAN" | "RURAL">;
  search: string;
};

export type CompareState = {
  enabled: boolean;
  yearA: Year;
  yearB: Year;
};

export type AppState = {
  year: Year;
  isPlaying: boolean;
  speed: 1 | 2 | 4;
  storyMode: boolean;
  demoMode: boolean;
  reducedMotion: boolean;

  layers: Record<LayerToggle, boolean>;
  filters: FiltersState;

  compare: CompareState;

  selectedVentureId: string | null;

  camera: { lng: number; lat: number; zoom: number; bearing: number; pitch: number };

  setYear: (y: Year) => void;
  setPlaying: (v: boolean) => void;
  setSpeed: (s: 1 | 2 | 4) => void;
  setStoryMode: (v: boolean) => void;
  setDemoMode: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;

  toggleLayer: (k: LayerToggle) => void;
  setLayer: (k: LayerToggle, v: boolean) => void;

  setFilters: (patch: Partial<FiltersState>) => void;
  resetFilters: () => void;

  setCompare: (patch: Partial<CompareState>) => void;

  selectVenture: (id: string | null) => void;

  setCamera: (patch: Partial<AppState["camera"]>) => void;
};

const defaultFilters: FiltersState = {
  sectors: [],
  provinces: [],
  regionTypes: [],
  stages: [],
  urbanRural: [],
  search: ""
};

export const useAppStore = create<AppState>((set, get) => ({
  year: 2025,
  isPlaying: false,
  speed: 1,
  storyMode: false,
  demoMode: false,
  reducedMotion: false,

  layers: {
    VENTURES: true,
    ADOPTION: true,
    EMISSIONS: false,
    EFFICIENCY: true,
    JOBS: false,
    INFRA_OVERLAYS: true,
    CORRIDORS: true,
    CITY_RINGS: true
  },

  filters: defaultFilters,

  compare: { enabled: false, yearA: 2025, yearB: 2040 },

  selectedVentureId: null,

  camera: { lng: 69.35, lat: 30.35, zoom: 4.2, bearing: 0, pitch: 0 },

  setYear: (y) => set({ year: Math.max(2025, Math.min(2040, Math.round(y))) }),
  setPlaying: (v) => set({ isPlaying: v }),
  setSpeed: (s) => set({ speed: s }),
  setStoryMode: (v) => set({ storyMode: v }),
  setDemoMode: (v) => set({ demoMode: v }),
  setReducedMotion: (v) => set({ reducedMotion: v }),

  toggleLayer: (k) => set((st) => ({ layers: { ...st.layers, [k]: !st.layers[k] } })),
  setLayer: (k, v) => set((st) => ({ layers: { ...st.layers, [k]: v } })),

  setFilters: (patch) => set((st) => ({ filters: { ...st.filters, ...patch } })),
  resetFilters: () => set({ filters: defaultFilters }),

  setCompare: (patch) => set((st) => ({ compare: { ...st.compare, ...patch } })),

  selectVenture: (id) => set({ selectedVentureId: id }),

  setCamera: (patch) => set({ camera: { ...get().camera, ...patch } })
}));
