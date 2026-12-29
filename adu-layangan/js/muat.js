import { T } from './bantu.js';
import { GLTFLoader } from '../pustaka/three.min.js';
const WARNA = ['rumput', 'tanah', 'kayu', 'kulit', 'genteng', 'dinding', 'daun', 'awan'], DATA = ['rumput_n', 'tanah_n', 'kayu_n', 'kulit_n', 'genteng_n', 'dinding_n', 'kain_n', 'pori_n'];
export async function muatSemua(renderer, lapor) {
  const tl = new T.TextureLoader(), tex = {}, n = WARNA.length + DATA.length + 1; let s = 0; const maju = () => lapor('Memuat bahan', ++s / n * .3), an = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const satu = async (nama, w) => { const t = await tl.loadAsync(new URL(`../aset/${nama}.webp`, import.meta.url).href); if (w) t.colorSpace = T.SRGBColorSpace; if (nama !== 'awan' && nama !== 'daun') t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = an; tex[nama] = t; maju(); };
  const gl = n => new GLTFLoader().loadAsync(new URL(`../aset/${n}.glb`, import.meta.url).href), [glb, orang] = await Promise.all([gl('tangan'), gl('orang'), ...WARNA.map(a => satu(a, true)), ...DATA.map(a => satu(a, false))]); maju(); tex.tangan = glb; tex.orang = orang; return tex;
}
