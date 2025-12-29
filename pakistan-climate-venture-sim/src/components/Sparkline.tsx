import React, { useMemo } from "react";
import type { SparkSeries } from "../types";

export function Sparkline({ series, valueYear }: { series: SparkSeries; valueYear: number }) {
  const { d } = useMemo(() => {
    const pts = series.values;
    if (!pts.length) return { d: "" };
    const xs = pts.map((p) => p.year);
    const ys = pts.map((p) => p.value);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);

    const W = 120, H = 26, pad = 2;
    const x = (yr: number) => pad + ((yr - minX) / Math.max(1e-9, (maxX - minX))) * (W - pad * 2);
    const y = (v: number) => {
      const t = (v - minY) / Math.max(1e-9, (maxY - minY));
      return H - pad - t * (H - pad * 2);
    };

    const path = pts.map((p, i) => `${i ? "L" : "M"} ${x(p.year).toFixed(2)} ${y(p.value).toFixed(2)}`).join(" ");
    return { d: path };
  }, [series]);

  const current = series.values.find((p) => p.year === valueYear)?.value ?? series.values.at(-1)?.value ?? 0;

  return (
    <svg width={120} height={26} viewBox="0 0 120 26" role="img" aria-label={`${series.label} sparkline`}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth={1.8} opacity={0.85} />
      <circle cx={118} cy={13} r={0} />
      <title>{`${series.label}: ${current.toFixed(2)}`}</title>
    </svg>
  );
}
