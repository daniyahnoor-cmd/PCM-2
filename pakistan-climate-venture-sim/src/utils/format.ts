export function fmtInt(n: number) {
  return Math.round(n).toLocaleString();
}

export function fmtMoneyM(n: number) {
  const v = Math.max(0, n);
  if (v < 1000) return `${v.toFixed(0)}M`;
  return `${(v / 1000).toFixed(2)}B`;
}

export function fmtMt(n: number) {
  return `${n.toFixed(2)} Mt`;
}

export function fmtPct(n: number) {
  return `${n.toFixed(0)}%`;
}
