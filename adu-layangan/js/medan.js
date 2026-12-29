// Angka dan bentuk tanah tanpa Three.js, supaya server memakai tanah yang sama persis
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, halus = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function derau2(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); }
export const JALAN = z => -58 + Math.sin(z * .018) * 9, SETAPAK = x => -6 + Math.sin(x * .07) * 5 + 4;
export const sawahDi = (x, z) => halus(x, 46, 50) * (1 - halus(x, 176, 182)) * halus(z, -152, -146) * (1 - halus(z, 60, 66));
export function tinggi(x, z) { // tanah bergelombang halus; rata di jalan dan sawah
  const d = Math.hypot(x, z + 20), g = (derau2(x * .045, z * .045) - .5) * .9 + (derau2(x * .13 + 9, z * .13) - .5) * .22, bukit = Math.pow(halus(d, 170, 320), 1.4) * (6 + derau2(x * .012, z * .012) * 22);
  const rt = Math.max(1 - halus(Math.abs(x - JALAN(z)), 3, 8), sawahDi(x, z)); return lerp(g, -.05, rt) + bukit * (1 - rt * .9);
}
