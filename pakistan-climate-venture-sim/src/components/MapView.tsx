import React, { useEffect, useMemo, useRef } from "react";
import maplibregl, { Map, Popup } from "maplibre-gl";
import type { SimOutput } from "../types";
import { useAppStore } from "../state/store";
import { sectorColorHsl } from "../data/sectorMeta";
import { prefersReducedMotion } from "../utils/a11y";

const OSM_TILES = "https://{a-c}.tile.openstreetmap.org/{z}/{x}/{y}.png";

type Props = {
  sim: SimOutput;
  onSelectVenture: (id: string | null) => void;
};

function colorRamp(v: number) {
  // 0..1 -> rgba string
  const a = 0.10 + 0.55 * v;
  const h = 200 - v * 120; // blue -> green -> orange
  return `hsla(${h}, 85%, 55%, ${a})`;
}

export function MapView({ sim, onSelectVenture }: Props) {
  const mapRef = useRef<Map | null>(null);
  const mapEl = useRef<HTMLDivElement | null>(null);
  const popupRef = useRef<Popup | null>(null);

  const layers = useAppStore((s) => s.layers);
  const selectedId = useAppStore((s) => s.selectedVentureId);
  const setCamera = useAppStore((s) => s.setCamera);
  const camera = useAppStore((s) => s.camera);
  const reducedMotion = useAppStore((s) => s.reducedMotion);

  const effectiveReduced = reducedMotion || prefersReducedMotion();

  // init map once
  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapEl.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: [OSM_TILES],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors"
          }
        },
        layers: [
          { id: "osm", type: "raster", source: "osm" }
        ]
      } as any,
      center: [camera.lng, camera.lat],
      zoom: camera.zoom,
      bearing: camera.bearing,
      pitch: camera.pitch,
      minZoom: 3,
      maxZoom: 12
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");

    map.on("moveend", () => {
      const c = map.getCenter();
      setCamera({ lng: c.lng, lat: c.lat, zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() });
    });

    map.on("load", () => {
      // sources
      map.addSource("regions", { type: "geojson", data: sim.regionsGeojson as any });
      map.addSource("corridors", { type: "geojson", data: sim.corridorsGeojson as any });
      map.addSource("ventures", { type: "geojson", data: sim.venturesGeojson as any, cluster: true, clusterRadius: 50, clusterMaxZoom: 8 } as any);
      map.addSource("footprints", { type: "geojson", data: sim.footprintsGeojson as any });
      map.addSource("cities", { type: "geojson", data: sim.cityAnchorsGeojson as any });

      // layers: regions fill (adoption / emissions / efficiency / jobs)
      map.addLayer({
        id: "regions-fill",
        type: "fill",
        source: "regions",
        paint: {
          "fill-color": ["interpolate", ["linear"], ["get", "adoption"], 0, "rgba(80,120,255,0.08)", 1, "rgba(0,255,160,0.25)"],
          "fill-outline-color": "rgba(255,255,255,0.18)"
        }
      });

      map.addLayer({
        id: "regions-outline",
        type: "line",
        source: "regions",
        paint: { "line-color": "rgba(255,255,255,0.18)", "line-width": 1 }
      });

      // corridors
      map.addLayer({
        id: "corridors-line",
        type: "line",
        source: "corridors",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "rgba(255,255,255,0.35)",
          "line-width": 2
        }
      });

      // corridors animated dashed (visual energy)
      map.addLayer({
        id: "corridors-dash",
        type: "line",
        source: "corridors",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "rgba(120,180,255,0.75)",
          "line-width": 2,
          "line-dasharray": [1.5, 2.5]
        }
      });

      // footprints
      map.addLayer({
        id: "footprints-fill",
        type: "fill",
        source: "footprints",
        paint: {
          "fill-color": "rgba(255,255,255,0.07)",
          "fill-outline-color": "rgba(255,255,255,0.22)"
        }
      });

      // city rings
      map.addLayer({
        id: "city-rings",
        type: "circle",
        source: "cities",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["get", "ring"], 0, 2, 1, 26],
          "circle-color": "rgba(46,229,157,0.10)",
          "circle-stroke-color": "rgba(46,229,157,0.38)",
          "circle-stroke-width": 1
        }
      });

      // ventures clusters
      map.addLayer({
        id: "venture-clusters",
        type: "circle",
        source: "ventures",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "rgba(120,180,255,0.22)",
          "circle-stroke-color": "rgba(255,255,255,0.28)",
          "circle-stroke-width": 1,
          "circle-radius": ["interpolate", ["linear"], ["get", "point_count"], 1, 14, 25, 22, 60, 30]
        }
      });
      map.addLayer({
        id: "venture-cluster-count",
        type: "symbol",
        source: "ventures",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-font": ["Open Sans Regular", "Arial Unicode MS Regular"],
          "text-size": 12
        },
        paint: { "text-color": "rgba(255,255,255,0.9)" }
      });

      // individual venture points
      map.addLayer({
        id: "venture-points",
        type: "circle",
        source: "ventures",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["get", "scale"], 0, 4, 1, 12],
          "circle-color": ["case",
            ["has", "sector"],
            ["to-color", ["get", "color"]],
            "rgba(255,255,255,0.9)"
          ],
          "circle-stroke-color": ["case", ["==", ["get", "id"], selectedId ?? ""], "rgba(255,255,255,0.95)", "rgba(0,0,0,0.35)"],
          "circle-stroke-width": ["case", ["==", ["get", "id"], selectedId ?? ""], 2.4, 1.2],
          "circle-opacity": 0.95
        }
      });

      // click cluster -> zoom in
      map.on("click", "venture-clusters", (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ["venture-clusters"] });
        const clusterId = features[0].properties?.cluster_id;
        const source: any = map.getSource("ventures");
        source.getClusterExpansionZoom(clusterId, (err: any, zoom: number) => {
          if (err) return;
          map.easeTo({ center: (features[0].geometry as any).coordinates, zoom, duration: effectiveReduced ? 0 : 650 });
        });
      });

      map.on("click", "venture-points", (e) => {
        const f = e.features?.[0] as any;
        if (!f) return;
        const id = f.properties?.id as string;
        onSelectVenture(id);

        const coords = (f.geometry as any).coordinates as [number, number];
        popupRef.current?.remove();
        const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 14 })
          .setLngLat(coords)
          .setHTML(`<div style="font-weight:800;font-size:12px;margin-bottom:4px;">${f.properties?.name ?? "Venture"}</div><div style="font-size:11px;opacity:0.8;">Click card for details</div>`);
        popup.addTo(map);
        popupRef.current = popup;
      });

      map.on("mouseenter", "venture-points", () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", "venture-points", () => (map.getCanvas().style.cursor = ""));
      map.on("mouseenter", "venture-clusters", () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", "venture-clusters", () => (map.getCanvas().style.cursor = ""));
    });

    mapRef.current = map;

    return () => {
      popupRef.current?.remove();
      popupRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // update sources when sim changes (year/filters)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    const setData = (id: string, data: any) => {
      const src: any = map.getSource(id);
      if (src) src.setData(data);
    };

    setData("regions", sim.regionsGeojson);
    setData("corridors", sim.corridorsGeojson);
    setData("footprints", sim.footprintsGeojson);
    setData("cities", sim.cityAnchorsGeojson);

    // decorate venture features with color to keep expression simple
    const colored = {
      ...sim.venturesGeojson,
      features: sim.venturesGeojson.features.map((f: any) => ({
        ...f,
        properties: { ...f.properties, color: sectorColorHsl(f.properties.sector, 0.92) }
      }))
    };
    setData("ventures", colored);

    // update layer visibility based on toggles
    const vis = (on: boolean) => (on ? "visible" : "none");
    const setVis = (id: string, on: boolean) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", vis(on));
    };

    setVis("venture-clusters", layers.VENTURES);
    setVis("venture-cluster-count", layers.VENTURES);
    setVis("venture-points", layers.VENTURES);

    setVis("corridors-line", layers.CORRIDORS);
    setVis("corridors-dash", layers.CORRIDORS);

    setVis("city-rings", layers.CITY_RINGS);

    setVis("footprints-fill", layers.INFRA_OVERLAYS);

    // regions fill uses different metric: adoption / emissions / efficiency / jobs
    if (map.getLayer("regions-fill")) {
      let prop = "adoption";
      if (layers.EMISSIONS) prop = "emissionsIntensityDrop";
      else if (layers.EFFICIENCY) prop = "efficiency";
      else if (layers.JOBS) prop = "jobsHotspot";
      else if (layers.ADOPTION) prop = "adoption";

      map.setPaintProperty("regions-fill", "fill-color", [
        "interpolate",
        ["linear"],
        ["get", prop],
        0,
        "rgba(80,120,255,0.08)",
        1,
        "rgba(0,255,160,0.25)"
      ]);
      map.setLayoutProperty("regions-fill", "visibility", vis(layers.ADOPTION || layers.EMISSIONS || layers.EFFICIENCY || layers.JOBS));
    }
  }, [sim, layers, selectedId, effectiveReduced]);

  return <div ref={mapEl} className="map" aria-label="Map of Pakistan" />;
}
