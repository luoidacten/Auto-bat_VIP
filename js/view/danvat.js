// Gom hình đạn (DAN), hình vật trên sân (VAT) và hình ô chiêu từ file của từng tướng.
import { VE } from './tuong/index.js';
import { HINH } from './giaodien.js';
import { THREE } from './toon.js';
import { BAN, DICH } from './hieuung.js';
import { mangSan } from './danchung.js';
import { VAT_ANH } from './aoanh.js';
import { VAT_DIA } from './diahinh.js'; import { VAT_MON } from './monsan.js'; import { VAT_QUAI } from './quai.js';
const matDan = (w, dt) => Math.min(1, w.t * 6) * Math.min(1, Math.max(0, (w.song - w.t) * 3));
/** Vật dùng chung: vòng báo trước cú giáng, nền đất nứt làm chậm */
const CHUNG = {
  baoVung(C, v) { const vb = C.he.vungBao({ kieu: 2, dai: v.r, mau: v.u % 2 ? DICH : BAN }); vb.dat(v.x, v.z, 0, 0, v.r); return { g: new THREE.Group(), cap: (dt, w) => vb.dat(w.x, w.z, 0, Math.min(1, w.t / w.song), w.r), tat: () => vb.tat() }; },
  nutDat(C, v) { const m = mangSan(v.r, 0x6b5a4a, 0x2f2620, { mo: 0.42 }); C.he.nutSan(v.x, v.z, v.r * 1.7); return { g: m.g, cap: (dt, w) => m.dat(matDan(w)) }; },
};
export const DAN = {}, VAT = { ...CHUNG, ...VAT_ANH, ...VAT_DIA, ...VAT_MON, ...VAT_QUAI };
for (const id in VE) { Object.assign(DAN, VE[id].dans); Object.assign(VAT, VE[id].vat); for (const k in VE[id].icon) HINH[k] = `<svg viewBox="0 0 48 48" stroke-linejoin="round" stroke-linecap="round">${VE[id].icon[k]}</svg>`; }
