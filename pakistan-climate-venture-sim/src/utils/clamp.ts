export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}
export function clamp01(v: number) {
  return clamp(v, 0, 1);
}
