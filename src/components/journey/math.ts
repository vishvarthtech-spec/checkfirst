export const TAU = Math.PI * 2;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (v: number) => {
  const c = clamp(v);
  return c * c * c * (c * (c * 6 - 15) + 10);
};
export const damp = (a: number, b: number, rate: number, dt: number) => mix(a, b, 1 - Math.exp(-rate * dt));
/** Deterministic 0..1 noise, so every visit looks the same. */
export function rand(i: number, salt = 0) {
  const s = Math.sin(i * 127.1 + salt * 311.7 + 17.3) * 43758.5453;
  return s - Math.floor(s);
}
