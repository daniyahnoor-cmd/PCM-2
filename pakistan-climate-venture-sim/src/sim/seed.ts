import venturesRaw from "../data/ventures.json";
import type { VentureSeed } from "../types";

export const venturesSeed: VentureSeed[] = venturesRaw as any;

// Province polygon proxies (lightweight rectangles, demo-safe).
export const regionsGeojson = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", properties: { id: "Punjab", name: "Punjab" }, geometry: { type: "Polygon", coordinates: [[[70.8, 27.7],[75.7,27.7],[75.7,33.2],[70.8,33.2],[70.8,27.7]]] } },
    { type: "Feature", properties: { id: "Sindh", name: "Sindh" }, geometry: { type: "Polygon", coordinates: [[[66.2, 23.2],[70.7,23.2],[70.7,28.6],[66.2,28.6],[66.2,23.2]]] } },
    { type: "Feature", properties: { id: "Khyber Pakhtunkhwa", name: "Khyber Pakhtunkhwa" }, geometry: { type: "Polygon", coordinates: [[[69.0, 31.0],[72.8,31.0],[72.8,35.8],[69.0,35.8],[69.0,31.0]]] } },
    { type: "Feature", properties: { id: "Balochistan", name: "Balochistan" }, geometry: { type: "Polygon", coordinates: [[[60.9, 24.0],[69.6,24.0],[69.6,32.2],[60.9,32.2],[60.9,24.0]]] } },
    { type: "Feature", properties: { id: "Gilgit-Baltistan", name: "Gilgit-Baltistan" }, geometry: { type: "Polygon", coordinates: [[[72.7, 34.1],[76.9,34.1],[76.9,37.3],[72.7,37.3],[72.7,34.1]]] } }
  ]
} as const;

export const corridorsGeojson = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", properties: { id: "c1", name: "Karachi ↔ Hyderabad ↔ Sukkur", kind: "LOGISTICS" }, geometry: { type: "LineString", coordinates: [[67.01,24.86],[68.37,25.38],[68.86,27.71]] } },
    { type: "Feature", properties: { id: "c2", name: "Lahore ↔ Faisalabad ↔ Multan", kind: "MANUFACTURING" }, geometry: { type: "LineString", coordinates: [[74.35,31.55],[73.09,31.41],[71.47,30.20]] } },
    { type: "Feature", properties: { id: "c3", name: "Islamabad ↔ Peshawar ↔ Mardan", kind: "INNOVATION" }, geometry: { type: "LineString", coordinates: [[73.05,33.68],[71.57,34.01],[72.04,34.20]] } }
  ]
} as const;

export const cityAnchorsGeojson = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", properties: { id: "Karachi", name: "Karachi" }, geometry: { type: "Point", coordinates: [67.01, 24.86] } },
    { type: "Feature", properties: { id: "Lahore", name: "Lahore" }, geometry: { type: "Point", coordinates: [74.35, 31.55] } },
    { type: "Feature", properties: { id: "Islamabad", name: "Islamabad" }, geometry: { type: "Point", coordinates: [73.05, 33.68] } },
    { type: "Feature", properties: { id: "Peshawar", name: "Peshawar" }, geometry: { type: "Point", coordinates: [71.57, 34.01] } },
    { type: "Feature", properties: { id: "Quetta", name: "Quetta" }, geometry: { type: "Point", coordinates: [66.99, 30.18] } }
  ]
} as const;
