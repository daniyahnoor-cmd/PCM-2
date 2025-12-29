import type { Sector } from "../types";

export const sectorMeta: Record<Sector, { label: string; short: string; hue: number }> = {
  EV_MOBILITY: { label: "EV & Mobility", short: "EV", hue: 200 },
  CIRCULARITY_WASTE: { label: "Circularity & Waste", short: "Circularity", hue: 40 },
  CLEAN_COOKING: { label: "Clean Cooking", short: "Cooking", hue: 15 },
  AGRI_WATER: { label: "Agriculture & Water", short: "Agri/Water", hue: 120 },
  RENEWABLE_ENERGY: { label: "Renewable Energy", short: "RE", hue: 55 },
  ENERGY_EFFICIENCY: { label: "Energy Efficiency", short: "Efficiency", hue: 170 },
  GREEN_CONSTRUCTION: { label: "Green Construction / Materials", short: "Build", hue: 260 },
  CLIMATE_IOT_DATA: { label: "Climate Data / IoT Systems", short: "IoT", hue: 300 }
};

export function sectorColorHsl(sector: Sector, a = 0.9) {
  const h = sectorMeta[sector]?.hue ?? 210;
  return `hsla(${h}, 85%, 60%, ${a})`;
}
