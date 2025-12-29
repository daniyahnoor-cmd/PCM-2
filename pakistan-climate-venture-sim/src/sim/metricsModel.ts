import type { SimOutput, TopMetrics, VentureSeed, VentureSim, Year } from "../types";
import { clamp01 } from "../utils/clamp";
import { YEARS, sectorWeights } from "./constants";
import regions from "../data/regions.geojson";
import corridors from "../data/corridors.geojson";
import footprints from "../data/footprints.geojson";
import { cityAnchors } from "../data/cityAnchors";

/**
 * Deterministic diffusion model (simulated placeholders, NOT factual):
 *
 * 1) Each venture has a logistic growth curve for "scale" (0..1).
 * 2) Ventures can expand to new cities at specific years (weight splits influence).
 * 3) Region adoption is aggregated from venture scale + region type multipliers.
 * 4) Top metrics derive from adoption + sector weights using explainable formulas.
 *
 * This is designed to be easy to tweak:
 * - venture growth: ventures.json -> growth (k, x0) + maxScale
 * - region multipliers: in regionTypeMultipliers
 * - sector weights: constants.ts
 */

const regionTypeMultipliers: Record<string, number> = {
  URBAN: 1.0,
  INDUSTRIAL_CORRIDOR: 0.9,
  AGRI_BELT: 0.85,
  RURAL: 0.75,
  FRONTIER_RESILIENCE: 0.65
};

function logistic(year: number, k: number, x0: number) {
  // 1 / (1 + e^-k(y-x0))
  return 1 / (1 + Math.exp(-k * (year - x0)));
}

function stageFromScale(scale: number): VentureSim["stage"] {
  if (scale < 0.2) return "PILOT";
  if (scale < 0.45) return "EARLY_GROWTH";
  if (scale < 0.75) return "SCALE_UP";
  return "MATURE";
}

function ventureInstancesForYear(v: VentureSeed, year: Year) {
  // base instance always exists after startYear; expansions add extra "influence nodes"
  const nodes: Array<{ city: string; province: any; regionType: any; coord: [number, number]; weight: number }> = [];
  nodes.push({ city: v.baseCity, province: v.province, regionType: v.regionType, coord: v.baseCoord, weight: 1.0 });

  const ex = v.expansions ?? [];
  for (const e of ex) {
    if (year >= e.year) nodes.push({ city: e.city, province: e.province, regionType: e.regionType, coord: e.coord, weight: e.weight });
  }

  // normalize weights so total ~ 1 + expansions (we use weight as additional contributions)
  return nodes;
}

function computeVentureSim(v: VentureSeed, year: Year): VentureSim[] {
  if (year < v.startYear) return [];

  const base = clamp01(logistic(year, v.growth.k, v.growth.x0) * v.maxScale);

  const nodes = ventureInstancesForYear(v, year);
  const sims: VentureSim[] = nodes.map((n, idx) => {
    const scale = clamp01(base * (idx === 0 ? 1 : n.weight));
    const sw = sectorWeights[v.sector];

    // Explainable placeholder formulas (all tuned for demo feel)
    const investmentM = scale * (8 + 140 * sw.investment) * (1 + (year - 2025) / 18);
    const emissionsAvoidedKt = scale * (20 + 260 * sw.emissions) * (1 + (year - 2025) / 22);
    const jobs = Math.round(scale * (80 + 1100 * sw.jobs) * (1 + (year - 2025) / 14));

    const sim: VentureSim = {
      id: v.id + (idx ? `__${idx}` : ""),
      name: v.name + (idx ? ` · ${n.city}` : ""),
      sector: v.sector,
      stage: stageFromScale(scale),
      city: n.city,
      province: n.province,
      regionType: n.regionType,
      coord: n.coord,
      scale,
      investmentM,
      emissionsAvoidedKt,
      jobs,
      narrative: v.narrative,
      image: v.image
    };

    // Sector-specific proxies
    if (v.sector === "CLEAN_COOKING") sim.cleanCookingHH = Math.round(scale * 12000 * (1 + (year - 2025) / 10));
    if (v.sector === "EV_MOBILITY") sim.evUnits = Math.round(scale * 1800 * (1 + (year - 2025) / 12));
    if (v.sector === "CIRCULARITY_WASTE") sim.circularityPct = Math.round(scale * 55);
    if (v.sector === "ENERGY_EFFICIENCY") sim.efficiencyIndexContribution = Math.round(scale * 8);

    return sim;
  });

  return sims;
}

function buildVenturesGeojson(sims: VentureSim[]) {
  return {
    type: "FeatureCollection",
    features: sims.map((s) => ({
      type: "Feature",
      properties: {
        id: s.id,
        name: s.name,
        sector: s.sector,
        stage: s.stage,
        city: s.city,
        province: s.province,
        regionType: s.regionType,
        scale: s.scale,
        investmentM: s.investmentM,
        emissionsAvoidedKt: s.emissionsAvoidedKt,
        jobs: s.jobs
      },
      geometry: { type: "Point", coordinates: s.coord }
    }))
  } as GeoJSON.FeatureCollection<GeoJSON.Point, any>;
}

function buildCityAnchorsGeojson(year: Year, sims: VentureSim[]) {
  // ringIntensity is adoption around a city: sum of venture scales in nearby city anchors
  const byCity = new Map<string, number>();
  for (const s of sims) byCity.set(s.city, (byCity.get(s.city) ?? 0) + s.scale);

  return {
    type: "FeatureCollection",
    features: cityAnchors.map((c) => ({
      type: "Feature",
      properties: { city: c.city, ring: clamp01((byCity.get(c.city) ?? 0) / 1.2), year },
      geometry: { type: "Point", coordinates: c.coord }
    }))
  } as GeoJSON.FeatureCollection<GeoJSON.Point, any>;
}

function computeRegionProps(year: Year, sims: VentureSim[]) {
  // region adoption is influenced by:
  // - total venture scale in that province
  // - region type multiplier (frontier slower)
  // - time ramp (diffusion generally increases over time)
  const byProv = new Map<string, number>();
  for (const s of sims) byProv.set(s.province, (byProv.get(s.province) ?? 0) + s.scale);

  const timeRamp = clamp01((year - 2025) / 15);

  const features = (regions as any).features.map((f: any) => {
    const prov = f.properties.province as string;
    const rt = f.properties.regionType as string;
    const base = (byProv.get(prov) ?? 0) / 6; // normalize for seed size
    const adoption = clamp01(base * regionTypeMultipliers[rt] * (0.35 + 0.85 * timeRamp));
    const emissionsIntensityDrop = clamp01(adoption * 0.75);
    const efficiency = clamp01(adoption * 0.9);
    const jobsHotspot = clamp01(adoption * 0.85);

    return {
      ...f,
      properties: {
        ...f.properties,
        adoption,
        emissionsIntensityDrop,
        efficiency,
        jobsHotspot
      }
    };
  });

  return { type: "FeatureCollection", features } as any;
}

function computeTopMetrics(year: Year, sims: VentureSim[], regionsFc: any): TopMetrics {
  const activeVentures = sims.filter((s) => s.scale > 0.08).length;

  const investmentMobilizedM = sims.reduce((a, s) => a + s.investmentM, 0);
  const emissionsAvoidedMt = sims.reduce((a, s) => a + s.emissionsAvoidedKt, 0) / 1000;

  const cleanCookingHouseholds = sims.reduce((a, s) => a + (s.cleanCookingHH ?? 0), 0);
  const evAdoptionProxy = sims.reduce((a, s) => a + (s.evUnits ?? 0), 0);

  // circularity rate as a weighted average of circularity ventures
  const circularV = sims.filter((s) => s.sector === "CIRCULARITY_WASTE");
  const circularityRatePct =
    circularV.length === 0
      ? 0
      : circularV.reduce((a, s) => a + (s.circularityPct ?? 0) * s.scale, 0) /
        Math.max(0.001, circularV.reduce((a, s) => a + s.scale, 0));

  // energy efficiency index: region efficiency + efficiency venture contributions, capped to 100
  const regionalEff = (regionsFc.features as any[]).reduce((a, f) => a + (f.properties.efficiency ?? 0), 0) / regionsFc.features.length;
  const ventureEff = sims.reduce((a, s) => a + (s.efficiencyIndexContribution ?? 0), 0);

  const energyEfficiencyIndex = Math.max(0, Math.min(100, 18 + regionalEff * 70 + ventureEff * 0.25));

  // jobs: cumulative approximation by integrating over years (deterministic)
  // For demo, approximate cumulative as current jobs * (0.75 + (year-2025)/20)
  const greenJobsThisYear = sims.reduce((a, s) => a + s.jobs, 0);
  const greenJobsCumulative = Math.round(greenJobsThisYear * (0.75 + (year - 2025) / 18));

  return {
    year,
    activeVentures,
    investmentMobilizedM,
    emissionsAvoidedMt,
    energyEfficiencyIndex,
    greenJobsCumulative,
    greenJobsThisYear,
    cleanCookingHouseholds,
    evAdoptionProxy,
    circularityRatePct
  };
}

function spark(label: string, year: Year, compute: (y: Year) => number) {
  const values = YEARS.map((y) => ({ year: y, value: compute(y as Year) }));
  // keep series up to current year for charts (but still include full for consistency)
  return { label, values };
}

export function runSimulation(ventureSeeds: VentureSeed[], year: Year): SimOutput {
  const sims = ventureSeeds.flatMap((v) => computeVentureSim(v, year));

  const venturesGeojson = buildVenturesGeojson(sims);
  const regionsGeojson = computeRegionProps(year, sims);
  const cityAnchorsGeojson = buildCityAnchorsGeojson(year, sims);

  // footprints shown only after startYear; filter
  const footprintsFiltered = {
    ...(footprints as any),
    features: (footprints as any).features.filter((f: any) => year >= (f.properties.startYear ?? 9999))
  } as any;

  const metrics = computeTopMetrics(year, sims, regionsGeojson);

  // sparklines: recompute deterministically using same model at each year (seed size is small; ok)
  const computeAt = (y: Year) => {
    const sy = ventureSeeds.flatMap((v) => computeVentureSim(v, y));
    const ry = computeRegionProps(y, sy);
    return computeTopMetrics(y, sy, ry);
  };

  const sparklines = {
    investment: spark("Investment ($M)", year, (y) => computeAt(y).investmentMobilizedM),
    emissions: spark("Emissions avoided (MtCO2e)", year, (y) => computeAt(y).emissionsAvoidedMt),
    jobs: spark("Green jobs (this year)", year, (y) => computeAt(y).greenJobsThisYear),
    efficiency: spark("Efficiency index", year, (y) => computeAt(y).energyEfficiencyIndex)
  };

  return {
    ventures: sims,
    venturesGeojson,
    regionsGeojson,
    corridorsGeojson: corridors as any,
    footprintsGeojson: footprintsFiltered as any,
    cityAnchorsGeojson,
    metrics,
    sparklines
  };
}
