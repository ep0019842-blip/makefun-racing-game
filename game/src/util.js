/** Small number helpers shared by the race, the draw, and the menus. */

export function clamp(value, lo, hi) {
  return value < lo ? lo : value > hi ? hi : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smooth(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function wrap(value, length) {
  if (length <= 0) return 0;
  let v = value % length;
  if (v < 0) v += length;
  return v;
}

export function mixHex(a, b, t) {
  const pa = hexRgb(a);
  const pb = hexRgb(b);
  const u = clamp(t, 0, 1);
  const r = Math.round(lerp(pa[0], pb[0], u));
  const g = Math.round(lerp(pa[1], pb[1], u));
  const bl = Math.round(lerp(pa[2], pb[2], u));
  return `rgb(${r},${g},${bl})`;
}

export function hexRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--.---';
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  const whole = Math.floor(s);
  const ms = Math.floor((s - whole) * 1000);
  return `${m}:${String(whole).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
}

export function ordinal(place) {
  const n = place + 1;
  const mod = n % 100;
  if (mod >= 11 && mod <= 13) return `${n}TH`;
  const tail = n % 10;
  if (tail === 1) return `${n}ST`;
  if (tail === 2) return `${n}ND`;
  if (tail === 3) return `${n}RD`;
  return `${n}TH`;
}
