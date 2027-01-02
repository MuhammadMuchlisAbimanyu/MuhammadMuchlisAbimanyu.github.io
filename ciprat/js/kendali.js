// Papan ketik, tetikus, dan sentuhan menjadi satu keadaan: gerak (mx, mz), tombol (bit T), dan putaran pandangan.
import { T } from './aturan.js';
const TUTS = { Space: T.lompat, KeyC: T.jongkok, ShiftLeft: T.lari, ShiftRight: T.lari, KeyQ: T.intipKi, KeyE: T.intipKa, KeyR: T.isi, KeyF: T.tepuk, KeyG: T.balon, KeyT: T.asap, Digit1: T.satu, Digit2: T.dua };
export const sentuh = matchMedia('(pointer: coarse)').matches;
export class Kendali {
  constructor(kanvas, akar) {
    this.tuts = new Set; this.tb = 0; this.kunci = 0; this.klik = 0; this.dx = this.dy = 0; this.bahu = 0; this.aktif = false; this.stik = [0, 0]; this.kanvas = kanvas;
    addEventListener('keydown', e => { if (!this.aktif || /INPUT/.test(e.target.tagName)) return; if (e.code === 'Tab' || e.code === 'Space') e.preventDefault(); if (e.repeat) return; this.tuts.add(e.code); if (e.code in TUTS) this.klik |= TUTS[e.code]; if (e.code === 'KeyX') this.bahu ^= 1; });
    addEventListener('keyup', e => this.tuts.delete(e.code)); addEventListener('blur', () => this.lepas());
    addEventListener('mousemove', e => { if (this.aktif && document.pointerLockElement === kanvas) { this.dx += e.movementX; this.dy += e.movementY; } });
    addEventListener('mousedown', e => { if (!this.aktif || document.pointerLockElement !== kanvas) return; const b = e.button === 0 ? T.tembak : e.button === 2 ? T.bidik : 0; this.tb |= b; this.klik |= b & T.tembak; });
    addEventListener('mouseup', e => { this.tb &= ~(e.button === 0 ? T.tembak : e.button === 2 ? T.bidik : 0); });
    addEventListener('wheel', e => { if (this.aktif && document.pointerLockElement === kanvas) this.klik |= this.sj ? T.satu : T.dua; }, { passive: true }); addEventListener('contextmenu', e => e.preventDefault());
    if (sentuh) this.#sentuhan(akar);
  }
  #sentuhan(akar) {
    const tuas = akar.querySelector('#tuas'), kn = tuas.firstElementChild, kiri = akar.querySelector('#areaKiri'), kanan = akar.querySelector('#areaKanan');
    let id = null, ax = 0, ay = 0; const R = 52, lepas = e => { if (e.pointerId !== id) return; id = null; this.stik = [0, 0]; tuas.style.cssText = ''; kn.style.transform = ''; };
    kiri.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; kiri.setPointerCapture(id); ax = e.clientX; ay = e.clientY; tuas.style.cssText = `left:${ax}px;top:${ay}px;bottom:auto;opacity:1`; });
    kiri.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const x = e.clientX - ax, y = e.clientY - ay, l = Math.hypot(x, y), k = Math.min(1, l / R) / (l || 1); this.stik = [x * k, -y * k]; kn.style.transform = `translate(${x * k * R}px,${y * k * R}px)`; }); kiri.addEventListener('pointerup', lepas); kiri.addEventListener('pointercancel', lepas);
    const geser = el => { const P = new Map; el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); }); el.addEventListener('pointermove', e => { const a = P.get(e.pointerId); if (!a) return; this.dx += (e.clientX - a[0]) * 2.3; this.dy += (e.clientY - a[1]) * 2.3; a[0] = e.clientX; a[1] = e.clientY; }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => P.delete(e.pointerId)); }; geser(kanan);
    for (const b of akar.querySelectorAll('[data-t]')) { const t = T[b.dataset.t], tetap = 'tetap' in b.dataset; geser(b); b.addEventListener('pointerdown', () => { if (tetap) { this.kunci ^= t; b.classList.toggle('nyala', !!(this.kunci & t)); } else { this.tb |= t; this.klik |= t; b.classList.add('nyala'); } }); if (!tetap) for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { this.tb &= ~t; b.classList.remove('nyala'); }); }
    this.tetap = [...akar.querySelectorAll('[data-tetap]')]; akar.querySelector('#tGanti').addEventListener('pointerdown', () => { this.klik |= this.sj ? T.satu : T.dua; });
  }
  lepas() { this.tuts.clear(); this.tb = this.klik = this.kunci = 0; this.stik = [0, 0]; for (const b of this.tetap ?? []) b.classList.remove('nyala'); }
  /** keadaan satu langkah. Ketukan singkat di antara dua langkah tidak pernah hilang */
  ambil() {
    const k = this.tuts, a = (x, y) => (k.has(x) || k.has(y) ? 1 : 0); let mx = a('KeyD', 'ArrowRight') - a('KeyA', 'ArrowLeft'), mz = a('KeyW', 'ArrowUp') - a('KeyS', 'ArrowDown'), b = this.tb | this.kunci | this.klik; for (const t of k) b |= TUTS[t] ?? 0; this.klik = 0;
    const [x, y] = this.stik; if (x || y) { mx = x; mz = y; if (y > .75 && Math.hypot(x, y) > .97) b |= T.lari; } if (b & T.intipKi) this.bahu = 1; else if (b & T.intipKa) this.bahu = 0; if (this.bahu) b |= T.bahuKi; return { mx, mz, b };
  }
}
