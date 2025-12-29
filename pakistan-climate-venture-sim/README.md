# Pakistan Climate Venture Time‑Travel Simulator (2025 → 2040)

A Vercel‑deployable **React + TypeScript + Vite** app using **MapLibre GL JS** with **free OpenStreetMap raster tiles** (no tokens, no env vars).  
All data is local JSON/GeoJSON and metrics are **simulated placeholders**.

## Run locally
```bash
npm install
npm run dev
```

## Build / Preview
```bash
npm run build
npm run preview
```

## Deploy to Vercel
- Import this repo in Vercel
- Framework: Vite
- Build command: `npm run build`
- Output: `dist`
- No environment variables required

## Customize data
- `src/data/ventures.json` – venture nodes, growth + expansions
- `src/data/regions.geojson` – simplified provinces (swap with real boundaries later)
- `src/data/corridors.geojson` – diffusion corridors lines
- `src/data/narrativeChapters.ts` – story chapters (camera + text + layers)
- `src/sim/metricsModel.ts` – deterministic diffusion model + formulas
