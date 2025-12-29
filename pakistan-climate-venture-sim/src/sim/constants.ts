import type { Sector } from "../types";

export const YEARS = Array.from({ length: 2040 - 2025 + 1 }, (_, i) => 2025 + i);

export const sectorWeights: Record<Sector, { adoption: number; jobs: number; emissions: number; investment: number }> = {
  EV_MOBILITY: { adoption: 1.0, jobs: 0.9, emissions: 1.0, investment: 1.0 },
  CIRCULARITY_WASTE: { adoption: 0.8, jobs: 0.8, emissions: 0.7, investment: 0.8 },
  CLEAN_COOKING: { adoption: 0.9, jobs: 0.7, emissions: 0.9, investment: 0.6 },
  AGRI_WATER: { adoption: 0.9, jobs: 0.8, emissions: 0.6, investment: 0.7 },
  RENEWABLE_ENERGY: { adoption: 1.0, jobs: 0.8, emissions: 1.1, investment: 1.0 },
  ENERGY_EFFICIENCY: { adoption: 1.0, jobs: 0.7, emissions: 0.95, investment: 0.9 },
  GREEN_CONSTRUCTION: { adoption: 0.85, jobs: 0.9, emissions: 0.8, investment: 0.85 },
  CLIMATE_IOT_DATA: { adoption: 0.8, jobs: 0.6, emissions: 0.55, investment: 0.65 }
};
