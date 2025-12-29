import React, { useMemo } from "react";
import type { SparkSeries } from "../types";

export function Sparkline({ series, height = 32 }: { series: SparkSeries; height?: number }) {
  const { path, min, max } = useMemo(() => {
    const values = series.values.map((d) => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const w = 120;
    const h = height;

    const pts = series.values.map((d, i) => {
      const x = (i / Math.max(1, series.values.length - 1)) * w;
      const yNorm = max === min ? 0.5 : (d.value - min) / (max - min);
      const y = h - yNorm * (h - 6) - 3;
      return [x, y] as const;
    });

    const d = pts
      .map((p, i) => (i === 0 ? `M ${p[0].toFixed(2)} ${p[1].toFixed(2)}` : `L ${p[0].toFixed(2)} ${p[1].toFixed(2)}`))
      .join(" ");

    return { path: d, min, max };
  }, [series, height]);

  return (
    <svg width="120" height={height} role="img" aria-label={series.label}>
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2" opacity="0.9" />
      <path d={`M 0 ${height - 1} L 120 ${height - 1}`} stroke="currentColor" opacity="0.18" />
      <title>{`${series.label} (${min.toFixed(2)} → ${max.toFixed(2)})`}</title>
    </svg>
  );
}
