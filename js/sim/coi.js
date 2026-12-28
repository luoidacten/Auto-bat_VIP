// CÕI RIÊNG: một đấu trường khác hẳn, nằm rất xa sân thật (x từ 200 trở đi) nên người, đạn, vùng của hai bên tự nhiên không với tới nhau.
// Dùng cho Thiên Lao của Euclid. V là vật giữ cõi: {x, z (tâm cõi), nua (nửa cạnh), ngoai: {x, z} (chỗ cái hộp nhỏ còn lại trên sân thật), trong: [số bên]}.
// Ai đứng ở đâu chỉ cần nhìn tọa độ: tr.coiTai(p) trả về cõi chứa p, hoặc null nếu p ở sân thật. Người trong cõi không dính vòng lửa, đá lở, sóng, vực của sân thật.
import { kep } from './toan.js';
export const COI_X = 200, COI_CACH = 60;
/** Sân tạm của cõi: phẳng, không cột, không bụi, không vực. Rộng để phép kẹp vào sân trong file tướng không kéo ai về sân thật */
export const sanCoi = san => ({ ...san, w: 2000, h: 2000, cot: [], tuong: null, thung: null, cong: null, phu: null, bui: null, vuc: false, may: [], hai: null, song: null, vongLua: false });
const doiVat = (v, dx, dz) => { v.x += dx; v.z += dz; v.x0 = v.x; v.z0 = v.z; if (v.can && v.can.x !== undefined) { v.can.x += dx; v.can.z += dz; } if (v.doan) v.doan = [v.doan[0] + dx, v.doan[1] + dz, v.doan[2] + dx, v.doan[3] + dz]; };
/** Gắn vào TranDau */
export const COI = {
  /** Cõi chứa điểm p, null là sân thật */
  coiTai(p) { if (!(p.x > 100) || !this.cois.length) return null; for (const V of this.cois) if (Math.abs(p.x - V.x) < COI_CACH / 2) return V; return null; },
  cungCoi(a, b) { return !this.cois.length || this.coiTai(a) === this.coiTai(b); },
  /** Chạy f với sân của lớp đang chứa p */
  theoCoi(p, f) {
    const V = this.coiTai(p); if (!V || this.sanThat) return f(); this.sanThat = [this.san, this.bien]; this.san = V.sanC; this.bien = V.bienC;
    try { return f(); } finally { if (this.sanThat) { [this.san, this.bien] = this.sanThat; this.sanThat = null; } }
  },
  /** Tâm sân của người đứng ở p */
  tamSan(p) { return this.coiTai(p) || GOC; },
  /** Chỗ mở cõi cho người ben */
  choCoi: ben => ({ x: COI_X + COI_CACH * ben, z: 0 }),
  /** Kéo ds vào cõi V: giữ nguyên chỗ đứng tương đối quanh cái hộp */
  vaoCoi(V, ds) {
    V.sanC = sanCoi(this.sanThat ? this.sanThat[0] : this.san); V.bienC = { w: 1000, h: 1000 }; V.trong = ds.map(u => u.ben); this.cois.push(V); const dx = V.x - V.ngoai.x, dz = V.z - V.ngoai.z;
    for (const u of ds) { this.dungChuyen(u); this.dat(u, u.x + dx, u.z + dz); }
    for (const p of this.dan) if (p.dich && ds.includes(p.dich)) p.dich = null;                                   // đạn đang đuổi ở ngoài thì mất dấu
    if (this.nhieu) for (const u of this.tuong) u.muc = null;
  },
  /** Hết cõi: ai còn trong đó về lại quanh cái hộp, đồ đạc đặt trong cõi đi theo ra */
  raCoi(V) {
    if (!this.cois.includes(V)) return; const giu = this.sanThat; if (giu) { [this.san, this.bien] = giu; this.sanThat = null; }
    const o = this.tuong.filter(u => this.coiTai(u) === V), dx = V.ngoai.x - V.x, dz = V.ngoai.z - V.z, vat = this.vat.filter(v => v !== V && !v.het && this.coiTai(v) === V), dan = this.dan.filter(p => this.coiTai(p) === V); this.cois = this.cois.filter(q => q !== V);
    for (const u of o) { if (u.mau > 0) this.dungChuyen(u); this.dat(u, u.x + dx, u.z + dz); } for (const v of vat) doiVat(v, dx, dz); for (const p of dan) p.het = true;
    if (this.nhieu) for (const u of this.tuong) u.muc = null;
  },
  dungChuyen(u) { this.ngat(u, 'coi'); u.gay = u.bay = u.bat = null; u.quaMep = u.xuyen = u.khongDay = false; u.cao = 0; u.vq = null; u.vx = u.vz = 0; },
  dat(u, x, z) { u.x = x; u.z = z; const v = this.chamVat(u); if (v) { u.x = v.x; u.z = v.z; } u.x0 = u.x; u.z0 = u.z; },
  /** Mỗi bước: ai chết thì cõi tan ngay; chiêu nào lỡ đưa người ra vào sai lớp thì đưa về đúng chỗ */
  soatCoi() {
    for (const V of [...this.cois]) {
      if (V.trong.some(i => this.tuong[i].mau <= 0)) { V.tanCoi(); continue; }
      for (const u of this.tuong) { const co = V.trong.includes(u.ben), o = this.coiTai(u) === V; if (co === o) continue; const s = co ? 1 : -1, x = u.x + s * (V.x - V.ngoai.x), z = u.z + s * (V.z - V.ngoai.z); this.dungChuyen(u); if (co) this.dat(u, kep(x, V.x - V.nua, V.x + V.nua), kep(z, V.z - V.nua, V.z + V.nua)); else this.dat(u, x, z); }
    }
  },
  /** Vách cõi và cột dựng trong cõi */
  chamCoi(u, V) {
    const R = u.r; let { x, z } = u, nx = 0, nz = 0, vat = null;
    if (!u.bayLa) for (const { can: c, het } of this.can) { if (het || c.cua === u.ben || (this.doi2 && (c.cua - u.ben) % 2 === 0)) continue; const s = c.nua ? kep((x - c.x) * c.dx + (z - c.z) * c.dz, -c.nua, c.nua) : 0, qx = c.x + (c.nua ? c.dx * s : 0), qz = c.z + (c.nua ? c.dz * s : 0), d = Math.sqrt((x - qx) ** 2 + (z - qz) ** 2), m = (c.day || c.r) + R; if (d < m) { nx = d > 1e-6 ? (x - qx) / d : 1; nz = d > 1e-6 ? (z - qz) / d : 0; x = qx + nx * m; z = qz + nz * m; vat = 'can'; } }
    const m = V.nua - R, px = x - V.x, pz = z - V.z; if (Math.abs(px) > m) { nx = -Math.sign(px); nz = 0; x = V.x - nx * m; vat = 'tuong'; } if (Math.abs(pz) > m) { nx = 0; nz = -Math.sign(pz); z = V.z - nz * m; vat = 'tuong'; }
    return vat && { x, z, nx, nz, vat, w: null };
  },
};
const GOC = { x: 0, z: 0 };
