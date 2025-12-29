import type { LayerToggle, Year } from "../types";

export type Chapter = {
  id: string;
  title: string;
  year: Year;
  text: string;
  camera: { lng: number; lat: number; zoom: number; bearing?: number; pitch?: number };
  layersOn?: LayerToggle[];
};

export const narrativeChapters: Chapter[] = [
  {
    id: "c2025",
    title: "2025 · Baseline (Pilots + early anchors)",
    year: 2025,
    text:
      "A few pilots cluster in major cities. Diffusion is uneven: urban anchors first, while rural + frontier resilience zones are mostly untouched.",
    camera: { lng: 69.35, lat: 30.35, zoom: 4.2, bearing: 0, pitch: 0 },
    layersOn: ["VENTURES", "ADOPTION", "CORRIDORS", "CITY_RINGS", "INFRA_OVERLAYS"]
  },
  {
    id: "c2030",
    title: "2030 · Acceleration (corridors wake up)",
    year: 2030,
    text:
      "Industrial corridors start carrying scale—mobility, energy, and retrofits move along logistics lines. Adoption begins to show up outside the biggest metros.",
    camera: { lng: 71.8, lat: 30.8, zoom: 5.0, bearing: 8, pitch: 20 },
    layersOn: ["VENTURES", "ADOPTION", "EFFICIENCY", "CORRIDORS", "CITY_RINGS", "INFRA_OVERLAYS"]
  },
  {
    id: "c2035",
    title: "2035 · Systems shift (industry + agri belts)",
    year: 2035,
    text:
      "Maturity shows in industrial + agricultural belts: efficiency rises, emissions intensity drops, and jobs stack up. The map starts to feel networked.",
    camera: { lng: 72.4, lat: 31.6, zoom: 5.4, bearing: -10, pitch: 25 },
    layersOn: ["VENTURES", "ADOPTION", "EMISSIONS", "EFFICIENCY", "JOBS", "CORRIDORS", "CITY_RINGS", "INFRA_OVERLAYS"]
  },
  {
    id: "c2040",
    title: "2040 · Embedded climate-smart infrastructure",
    year: 2040,
    text:
      "Nationwide diffusion: low-carbon manufacturing, green construction, and IoT water/land management become normal. Frontier zones catch up through resilience investments.",
    camera: { lng: 70.5, lat: 31.0, zoom: 4.7, bearing: 0, pitch: 15 },
    layersOn: ["VENTURES", "ADOPTION", "EMISSIONS", "EFFICIENCY", "JOBS", "CORRIDORS", "CITY_RINGS", "INFRA_OVERLAYS"]
  }
];
