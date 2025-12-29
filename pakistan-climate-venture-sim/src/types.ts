export type Year = number;

export type Sector =
  | "EV_MOBILITY"
  | "CIRCULARITY_WASTE"
  | "CLEAN_COOKING"
  | "AGRI_WATER"
  | "RENEWABLE_ENERGY"
  | "ENERGY_EFFICIENCY"
  | "GREEN_CONSTRUCTION"
  | "CLIMATE_IOT_DATA";

export type VentureStage = "PILOT" | "EARLY_GROWTH" | "SCALE_UP" | "MATURE";

export type Province =
  | "Punjab"
  | "Sindh"
  | "Khyber Pakhtunkhwa"
  | "Balochistan"
  | "Gilgit-Baltistan"
  | "AJK"
  | "ICT";

export type RegionType =
  | "URBAN"
  | "RURAL"
  | "INDUSTRIAL_CORRIDOR"
  | "AGRI_BELT"
  | "FRONTIER_RESILIENCE";

export type LayerToggle =
  | "VENTURES"
  | "ADOPTION"
  | "EMISSIONS"
  | "EFFICIENCY"
  | "JOBS"
  | "INFRA_OVERLAYS"
  | "CORRIDORS"
  | "CITY_RINGS";

export type VentureSeed = {
  id: string;
  name: string;
  sector: Sector;
  baseCity: string;
  province: Province;
  regionType: RegionType;
  baseCoord: [number, number]; // [lng, lat]
  startYear: Year;
  maxScale: number; // 0..1 (relative)
  growth: { k: number; x0: number };
  image: string; // /public/images/*
  narrative: string;
  expansions?: Array<{
    year: Year;
    city: string;
    coord: [number, number];
    province: Province;
    regionType: RegionType;
    weight: number; // 0..1 share of influence
  }>;
};

export type VentureSim = {
  id: string;
  name: string;
  sector: Sector;
  stage: VentureStage;
  city: string;
  province: Province;
  regionType: RegionType;
  coord: [number, number];
  scale: number; // 0..1
  investmentM: number; // simulated $M
  emissionsAvoidedKt: number; // simulated ktCO2e/yr
  jobs: number;
  cleanCookingHH?: number;
  evUnits?: number;
  circularityPct?: number;
  efficiencyIndexContribution?: number;
  narrative: string;
  image: string;
};

export type TopMetrics = {
  year: Year;
  activeVentures: number;
  investmentMobilizedM: number;
  emissionsAvoidedMt: number;
  energyEfficiencyIndex: number; // 0..100
  greenJobsCumulative: number;
  greenJobsThisYear: number;
  cleanCookingHouseholds: number;
  evAdoptionProxy: number;
  circularityRatePct: number;
};

export type SparkSeries = {
  label: string;
  values: Array<{ year: Year; value: number }>;
};

export type SimOutput = {
  ventures: VentureSim[];
  venturesGeojson: GeoJSON.FeatureCollection<GeoJSON.Point, any>;
  regionsGeojson: GeoJSON.FeatureCollection<GeoJSON.Polygon | GeoJSON.MultiPolygon, any>;
  corridorsGeojson: GeoJSON.FeatureCollection<GeoJSON.LineString, any>;
  footprintsGeojson: GeoJSON.FeatureCollection<GeoJSON.Polygon, any>;
  cityAnchorsGeojson: GeoJSON.FeatureCollection<GeoJSON.Point, any>;
  metrics: TopMetrics;
  sparklines: {
    investment: SparkSeries;
    emissions: SparkSeries;
    jobs: SparkSeries;
    efficiency: SparkSeries;
  };
};
