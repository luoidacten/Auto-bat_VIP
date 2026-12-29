// HÌNH CỦA SƯƠNG MÙ: làm tối chỗ phe mình không thấy, giấu người, vật, đạn, hiệu ứng của địch ở đó, đặt ảnh đại diện ở chỗ thấy lần cuối.
// Chỉ đọc trận đấu. Lưới sáng nửa đv, mỗi giây tính lại 10–15 lần từ các con mắt của phe mình, giữa hai lần thì chuyển dần nên mép sáng trôi mượt.
import { THREE, SW, NHE } from './toon.js';
import { TN, tamChe } from '../sim/suong.js'; import { bienThe } from './avatar.js'; import { avatarCua } from './anh.js';
const LE = 2, N = 256, K = N / (Math.PI * 2);
const CO = 96;
export class SuongVe {
  constructor(scene) { this.s = scene; this.phe = null; this.caSan = false; this.anh = new Map(); scene.onBeforeRender = () => { SW.bat.value = this.dang ? 1 : 0; }; scene.onAfterRender = () => { SW.bat.value = 0; }; }
  dung(tran, phe, avs) {
    this.xoa(); this.tran = tran; this.phe = phe; this.avs = avs; this.dang = !!tran.suong && phe !== null; if (!tran.suong) return; const S = tran.san, w = Math.round((S.w + LE * 2) * 2), h = Math.round((S.h + LE * 2) * 2);
    if (this.w !== w || this.h !== h) { this.w = w; this.h = h; this.tex?.dispose(); this.d = new Uint8Array(w * h); this.tex = new THREE.DataTexture(this.d, w, h, THREE.RedFormat); this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter; this.tex.unpackAlignment = 1; this.dich = new Float32Array(w * h); this.dangV = new Float32Array(w * h); }
    this.ox = -(S.w / 2 + LE); this.oz = -(S.h / 2 + LE); SW.anh.value = this.tex; SW.khung.value.set(this.ox, this.oz, 1 / (S.w + LE * 2), 1 / (S.h + LE * 2)); this.nhip = 0; this.dau = true;
  }
  /** Avatar của địch ở chỗ thấy cuối: đúng biến thể (lành, bị thương, sắp gục) lúc còn nhìn thấy, không lộ máu thật bây giờ */
  nhoMat(tran) { const N = this.matC ??= new Map(); tran.tuong.forEach((u, i) => { if (u.phe !== this.nhin && !u.guc && !u.trong && this.thayU(u)) N.set(i, { bt: bienThe(u), p: u.mau / u.mauMax, id: u.id, a: avatarCua(this.kho, u) }); }); for (const v of tran.vat) if (v.ao && !v.het && this.thayP(v)) { const u = tran.tuong[v.u]; N.set('v' + v.id, { bt: bienThe(u), p: u.mau / u.mauMax, id: u.id, a: avatarCua(this.kho, u) }); } }
  xoa() { this.matC = null; for (const o of this.anh.values()) this.s.remove(o.s); this.anh.clear(); this.tran = null; this.dang = false; }
  /** Phe đang nhìn; null là thấy cả sân (hết trận, hoặc người xem bật "cả sân") */
  get nhin() { return !this.tran?.suong || this.phe === null || this.tran.xong || this.caSan ? null : this.phe; }
  thayU(u) { const p = this.nhin; if (p === null || u.phe === p) return true; return this.tran.tuong.some(q => q.phe === p && q.mau > 0 && this.tran.thay(q, u)); }
  thayP(p) { return this.nhin === null || this.tran.suong.thayDiem(this.phe, p); }
  /** Vật của địch: thấy một điểm của nó là thấy. Vật của sân và của phe mình thì luôn thấy */
  thayV(v) { const p = this.nhin; if (p === null || v.dia || !(v.u >= 0) || v.u % 1 || v.u % 2 === p) return true; if (this.thayP(v)) return true; const D = v.doan; if (D) return this.thayP({ x: D[0], z: D[1] }) || this.thayP({ x: D[2], z: D[3] }) || this.thayP({ x: (D[0] + D[2]) / 2, z: (D[1] + D[3]) / 2 }); const r = v.r || 0; return r > 1.2 && [0, 1, 2, 3].some(i => this.thayP({ x: v.x + Math.sin(i * 1.571) * r * 0.9, z: v.z + Math.cos(i * 1.571) * r * 0.9 })); }
  /** Sự kiện này có phải của địch ở chỗ mình không thấy không: hiệu ứng, tiếng của nó phải giấu đi */
  anSuKien(e, u) { const p = this.nhin; if (p === null || !u || u.phe === p || this.thayU(u)) return false; return !(e.x !== undefined && this.thayP(e)) && !(e.x1 !== undefined && this.thayP({ x: e.x1, z: e.z1 })); }
  /** Khoảng cách tới vật che gần nhất theo từng hướng quanh con mắt e */
  tia(e) {
    const R = this.R ??= new Float32Array(N), tr = this.tran, r = e.r; R.fill(r + 1);
    const tron = c => { const x = c.x - e.x, z = c.z - e.z, k = Math.hypot(x, z); if (k > r + c.r || k < c.r) return; const a = Math.atan2(x, z), b = Math.asin(Math.min(1, c.r / k)), i0 = Math.ceil((a - b) * K), i1 = Math.floor((a + b) * K); for (let i = i0; i <= i1; i++) { const g = i / K - a, s = k * Math.cos(g) - Math.sqrt(Math.max(0, c.r * c.r - (k * Math.sin(g)) ** 2)), j = (i % N + N) % N; if (s < R[j]) R[j] = s; } };
    const thanh = w => { const X = e.x - w.x, Z = e.z - w.z; if (Math.abs(X) + Math.abs(Z) > (r + w.nua) * 1.5) return; const a = w.dx * X + w.dz * Z, b = w.dx * Z - w.dz * X, D = Math.min(w.day || 0.4, 0.5); for (let j = 0; j < N; j++) { const g = j / K, s = Math.sin(g), c = Math.cos(g), va = w.dx * s + w.dz * c, vb = w.dx * c - w.dz * s; let t0 = 0, t1 = 99; for (const [p, v, m] of [[a, va, w.nua], [b, vb, D]]) { if (Math.abs(v) < 1e-6) { if (Math.abs(p) > m) t1 = -1; continue; } let u = (-m - p) / v, q = (m - p) / v; if (u > q) [u, q] = [q, u]; if (u > t0) t0 = u; if (q < t1) t1 = q; } if (t0 <= t1 && t0 < R[j]) R[j] = t0; } };
    for (const c of tr.san.cot) if (!c.w) tron(c); for (const w of tr.san.tuong || []) if (!w.vo && !w.thap) thanh(w); for (const v of tr.can) if (!v.het && v.can.chan && !(v.thayQua && v.u % 2 === this.phe)) v.can.nua ? thanh(v.can) : tron(v.can);
    for (const v of tr.suong.cacChe()) for (let j = 0; j < N; j++) { const g = j / K, q = tamChe(this.phe, e, Math.sin(g), Math.cos(g), v); if (q < R[j]) R[j] = q; } return R;
  }
  tinh(hinh) {
    const D = this.dich, w = this.w, h = this.h, tr = this.tran, S = tr.suong, ox = this.ox, oz = this.oz; D.fill(S.sang[this.phe] > tr.t ? 1 : 0); if (S.sang[this.phe] > tr.t) return;
    for (const e0 of S.mat(this.phe)) {
      const H = e0.o.cs && hinh[e0.o.ben], e = { x: H ? H.x : e0.x, z: H ? H.z : e0.z, r: e0.r }, R = this.tia(e), i0 = Math.max(0, Math.floor((e.x - e.r - ox) * 2)), i1 = Math.min(w - 1, Math.ceil((e.x + e.r - ox) * 2)), j0 = Math.max(0, Math.floor((e.z - e.r - oz) * 2)), j1 = Math.min(h - 1, Math.ceil((e.z + e.r - oz) * 2));
      for (let j = j0; j <= j1; j++) { const z = oz + (j + 0.5) / 2 - e.z; for (let i = i0; i <= i1; i++) { const x = ox + (i + 0.5) / 2 - e.x, k = Math.hypot(x, z); if (k > e.r + 0.2) continue; const g = Math.atan2(x, z) * K, a = Math.floor(g), f = g - a, q = R[(a + N) % N] * (1 - f) + R[(a + 1 + N) % N] * f, v = Math.min(1, (e.r + 0.2 - k) / 0.9) * Math.max(0, Math.min(1, (q + 0.9 - k) / 0.6)); if (v > D[j * w + i]) D[j * w + i] = v; } }
    }
    for (const b of tr.san.bui || []) { if (tr.tuong.some(u => u.phe === this.phe && u.mau > 0 && (Math.hypot(u.x - b.x, u.z - b.z) < b.r))) continue; this.dia(b.x, b.z, b.r, (v, k) => Math.min(v, k < b.r - 0.4 ? 0.62 : 0.8)); }
    for (const d of S.den) if (d.phe === this.phe) this.dia(d.x, d.z, d.r, (v, k) => Math.max(v, Math.min(1, (d.r - k) / 0.8)));
  }
  dia(x, z, r, f) { const D = this.dich, w = this.w; for (let j = Math.max(0, Math.floor((z - r - this.oz) * 2)); j <= Math.min(this.h - 1, (z + r - this.oz) * 2); j++) for (let i = Math.max(0, Math.floor((x - r - this.ox) * 2)); i <= Math.min(w - 1, (x + r - this.ox) * 2); i++) { const k = Math.hypot(this.ox + (i + 0.5) / 2 - x, this.oz + (j + 0.5) / 2 - z); if (k < r) D[j * w + i] = f(D[j * w + i], k); } }
  capNhat(tran, hinh, dt, vatHinh, he) {
    if (!tran.suong || this.tran !== tran) return; const p = this.nhin; this.dang = p !== null;
    // giấu vật và đạn của địch
    for (const o of vatHinh.values()) { const v = o.v, an = p !== null && !this.thayV(v); if (an) { o.g.visible = false; o.sw = true; } else if (o.sw) { o.g.visible = true; o.sw = false; } }
    for (const q of tran.dan) { const o = he.ten.get(q.id); if (o) o.g.visible = p === null || q.u % 2 === p || this.thayP(q); }
    this.capAnh(tran, dt); if (p === null) return;
    if ((this.nhip -= dt) <= 0 || this.dau) { this.nhip = NHE ? 0.12 : 0.066; this.tinh(hinh); } const V = this.dangV, D = this.dich, d = this.d, k = this.dau ? 1 : 1 - Math.exp(-11 * dt); this.dau = false; for (let i = 0; i < V.length; i++) { V[i] += (D[i] - V[i]) * k; d[i] = V[i] * 255; } this.tex.needsUpdate = true;
  }
  /** Ảnh đại diện tròn viền đỏ nằm ở chỗ thấy địch lần cuối, mờ dần trong 6 giây, có số giây bên dưới */
  capAnh(tran, dt) {
    const p = this.nhin, C = p === null ? null : tran.suong.cuoi[p], con = new Set(); if (C) this.nhoMat(tran);
    if (C) for (const [k, c] of C) {
      const lau = tran.t - c.t; if (lau < 0.12 || lau > TN.anh || (c.ao ? tran.vat.some(v => 'v' + v.id === k && !v.het && this.thayP(v)) : this.thayU(tran.tuong[k]))) continue; con.add(k); let o = this.anh.get(k);
      if (!o) { const cv = document.createElement('canvas'); cv.width = CO; cv.height = CO * 1.3; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 7; s.center.set(0.5, 0.35); this.s.add(s); this.anh.set(k, o = { s, t, cv, giay: -1 }); }
      const g = Math.ceil(TN.anh - lau); if (g !== o.giay) { o.giay = g; this.veAnh(o.cv.getContext('2d'), c, k, Math.floor(lau)); o.t.needsUpdate = true; } o.s.position.set(c.x, 0.25, c.z); o.s.scale.set(1.5, 1.95, 1); o.s.material.opacity = Math.min(1, (TN.anh - lau) / 3.5) * 0.95;
    }
    for (const [k, o] of this.anh) if (!con.has(k)) { this.s.remove(o.s); o.t.dispose(); o.s.material.dispose(); this.anh.delete(k); }
  }
  veAnh(g, c, k, giay) {
    const R = CO / 2 - 5, m = CO / 2; g.clearRect(0, 0, CO, CO * 1.3); g.save(); g.beginPath(); g.arc(m, m, R, 0, 7); g.fillStyle = '#2a1016'; g.fill(); g.clip(); const M = this.matC?.get(k), a = M?.a?.[M.bt] || M?.a?.[0] || this.avs?.(c, k); if (a) g.drawImage(a, m - R, m - R, 2 * R, 2 * R); g.fillStyle = 'rgba(40,20,40,.28)'; g.fillRect(0, 0, CO, CO); g.restore();
    g.lineWidth = 6; g.strokeStyle = '#14121f'; g.beginPath(); g.arc(m, m, R + 1, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#5a1a22'; g.beginPath(); g.arc(m, m, R - 1, 0, 7); g.stroke(); g.strokeStyle = '#ff3b3b'; g.beginPath(); g.arc(m, m, R - 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.03, M?.p ?? 1)); g.stroke(); g.font = '900 24px "Segoe UI",Roboto,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#14121f'; g.strokeText(giay + 's', m, CO * 1.15); g.fillStyle = '#fff'; g.fillText(giay + 's', m, CO * 1.15);
  }
}
