// MÓN RIÊNG VÀ NGUY HIỂM RIÊNG CỦA TỪNG SÂN (BAN_DO_MOI.md mục 5, 6). Số ở riengso.js, chỗ đặt ở bando.js, hình ở view/sanrieng.js, cách máy dùng ở mayrieng.js.
// Mỗi món là một hàm trong LUAT_RIENG: nhận (R, chỗ đặt), trả về một vật { k, buoc() … } để ở R.m[k]. Món phải bấm thì gọi R.themNut.
// Món nào cũng khai cho máy bốn điều (AI_SUONG_MU mục 6): trong(p) vùng trúng, sau: bấm xong mấy giây thì trúng, ai kích được, lợi gì. Vùng sắp nguy thì đặt vật `nguyDoan` để máy tự né.
import { DT, raiTuong } from './data.js';
import { kc, goc, hyp, kep, xaDoan, lechGoc } from './toan.js';
import { RG } from './riengso.js';
import { yenTay } from './monsan.js';
import { DOI } from './sandoi.js';
import { viecRieng } from './mayrieng.js';
import { LUAT_MOI } from './sanmoi.js';

export class SanRieng {
  constructor(tr) {
    this.tr = tr; this.k = tr.san.phong || 1; this.nut = []; this.m = {}; this.ds = []; tr.san = { ...tr.san, cot: [...tr.san.cot] }; tr.san.cotDoi ??= 0; const S = tr.san, L = { ...LUAT_RIENG, ...LUAT_MOI };
    for (const k in L) { const cho = S.mon[k] || S[k]; if (!cho) continue; const o = L[k](this, cho, S); if (o) { this.m[k] = o; this.ds.push(o); } }
    if (this.ds.length) (tr.viecSan ??= []).push(viecRieng);
  }
  /** Lúc này nguy hiểm của sân có chạm tới u không */
  dinh(u) { return u.mau > 0 && !u.bat && !(u.vang > 0) && !(u.vq && !u.vq.cot) && !(u.x > 100) && !u.n.bamRe && !u.hopKin; }
  trong(p) { const B = this.tr.bien; return Math.abs(p.x) < B.w - 0.3 && Math.abs(p.z) < B.h - 0.3; }
  danh(u, [a, b], ten, huong) { return this.tr.satThuong(null, u, a + b * u.cap, 'phep', { chieu: ten, huong }); }
  /** Dải sắp nguy hiểm trong `giay` giây, chỉ để máy né */
  bao(doan, nua, giay, o = {}) { return this.tr.themVat({ loai: 'nguyRieng', u: 0.5, dia: true, x: (doan[0] + doan[2]) / 2, z: (doan[1] + doan[3]) / 2, dat: false, doan, nguy: nua, nguyNang: 1.5, song: giay, ...o }); }
  baoTron(x, z, r, giay, o = {}) { return this.tr.themVat({ loai: 'nguyRieng', u: 0.5, dia: true, x, z, dat: false, nguy: r, nguyNang: 1.5, song: giay, ...o }); }
  /** Thêm, bớt cột tạm (đá lở nằm lại, kiện hàng): chặn người, đạn, tầm nhìn như cột thật */
  themCot(x, z, r, o = {}) { const S = this.tr.san, c = { x, z, r, tam: true, ...o }; S.cot.push(c); S.cotDoi++; for (const u of this.tr.tuong) if (u.mau > 0 && !u.bay && !u.bat && kc(u, c) < r + u.r) this.tr.nhich(u, 0, 0); return c; }
  boCot(c) { const S = this.tr.san; S.cot = S.cot.filter(q => q !== c); S.cotDoi++; }
  /** Tường cao mọc giữa hiệp (thân cây đổ) */
  themTuong(w) { const S = this.tr.san; S.tuong = [...(S.tuong || []), w]; S.cot.push(...raiTuong([w])); S.cotDoi++; for (const u of this.tr.tuong) if (u.mau > 0 && !u.bay && !u.bat) this.tr.nhich(u, 0, 0); return w; }
  /** Vật bị cột, tường mọc đè lên thì hỏng việc: chỗ này có vướng món nào không */
  vuong(x, z, le) { const tr = this.tr, X = tr.monSan, p = { x, z }; return [...X.ds, X.hoa, ...this.nut].some(o => kc(o, p) < le) || tr.san.xuatPhat.some(([a, b]) => hyp(a - x, b - z) < le); }
  /** Món phải bấm: { k, i, x, z, giu, hoi, sau, trong(p), goi(u) } */
  themNut(o) { const n = { luc: 0, p: 0, bam: {}, ...o }; this.nut.push(n); return n; }
  buocNut() {
    const tr = this.tr, t = tr.t; for (const n of this.nut) {
      n.p = 0; if (t < n.luc || n.khoa?.() || !this.trong(n)) { n.bam = {}; continue; } let ai = null;
      for (const u of tr.tuong) { const cu = n.bam[u.ben] || 0; if (!yenTay(tr, u) || kc(u, n) >= RG.nut.r + u.r * 0.5) { if (cu) { n.bam[u.ben] = 0; if (cu > 0.25 && cu < n.giu) tr.bao('rgDut', { u: u.ben, x: n.x, z: n.z }); } continue; } if (!cu) tr.bao('rgBam', { u: u.ben, not: n.k, x: n.x, z: n.z }); n.bam[u.ben] = cu + DT; n.p = Math.max(n.p, Math.min(1, (cu + DT) / n.giu)); if (cu + DT >= n.giu && (!ai || tr.rnd() < 0.5)) ai = u; }
      if (ai) { n.bam = {}; n.p = 0; n.luc = t + n.hoi; tr.bao('rgXong', { u: ai.ben, not: n.k, i: n.i, x: n.x, z: n.z, hoi: n.hoi }); n.goi(ai); }
    }
  }
  buoc() { this.buocNut(); for (const o of this.ds) o.buoc?.(); }
  // ---------- các chỗ luật chung gọi vào ----------
  /** Đá lở, sét vừa rơi xuống d */
  roi(d, H) { this.m.daNam?.roi(d, H); this.m.thuLoi?.roi(d, H); }
  /** Đập người vào tường: chỗ đó có chông đang dựng thì đau gấp mấy lần */
  heDap(u, v) { return this.m.chong?.dap(u, v) || 1; }
  /** Quãng đẩy nhân mấy (gió, sàn nghiêng) */
  heDay(u, huong) { let k = 1; for (const o of this.ds) if (o.heDay) k *= o.heDay(u, huong); return k; }
  /** Bấm chiêu lúc đang cầm Lõi Lửa: ném lõi thay cho ra chiêu */
  nem(u, y) { return this.m.loi?.nem(u, y) || false; }
}

/** Vật trên sân đếm đòn trúng: mọi đạn, chiêu quét, đòn thường ngắm vào đều gọi `trung(u, danh)` */
export function bia(R, o, them) { return o.v = R.tr.themVat({ u: 0.5, dia: true, dat: false, x: o.x, z: o.z, r: o.r + 0.25, mauMax: 1, don: true, khongDap: true, oMS: o, laCot: o.c, mon: (t, v, u, danh) => { if (u?.cs && !u.khach) o.trung(u, danh); }, ...them }); }
const giua = (a, b, s) => ({ x: a.x + (b.x - a.x) * s, z: a.z + (b.z - a.z) * s });

const LUAT_RIENG = {
  // ---------- Đấu Trường Đá ----------
  chong(R, cho) {
    const tr = R.tr, S = RG.chong, X = S.x * tr.san.w, o = { k: 'chong', X, hang: [-1, 1].map(s => ({ s, tt: 0, t: 0, da: new Set() })) }, trong = (p, s, le = 0) => Math.abs(p.x) < X + 0.2 && tr.bien.h - p.z * s < S.rong + (p.r || 0) * 0.4 + le;
    cho.forEach(([x, z], i) => { const h = o.hang[z > 0 ? 1 : 0]; R.themNut({ k: 'chong', i, x, z, giu: S.giu, hoi: S.hoi, sau: S.bao, trong: p => trong(p, h.s, 0.3), khoa: () => h.tt > 0, goi: u => { h.tt = 1; h.t = 0; h.da = new Set(); const zz = h.s * (tr.bien.h - S.rong / 2); R.bao([-X, zz, X, zz], S.rong / 2 + 0.45, S.bao + S.dung, { nguyNang: 1.2 }); tr.bao('rgChongBao', { u: u.ben, s: h.s, giay: S.bao }); } }); });
    const chich = (u, h) => { h.da.add(u.ben); tr.bao('rgChongTrung', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'chong', h.s > 0 ? Math.PI : 0); tr.troiChan(u, S.troi); };
    o.dap = (u, v) => { if (v.vat !== 'tuong' || v.w || Math.abs(v.nz) < 0.9) return 1; const h = o.hang[v.nz < 0 ? 1 : 0]; return h.tt === 2 && Math.abs(u.x) < X + 0.2 ? S.dap : 1; };
    o.buoc = () => { for (const h of o.hang) { if (!h.tt) continue; h.t += DT; if (h.tt === 1) { if (h.t >= S.bao) { h.tt = 2; h.t = 0; tr.bao('rgChongLen', { s: h.s }); } continue; } tr.chu = null; for (const u of tr.tuong) if (!h.da.has(u.ben) && R.dinh(u) && !(u.cao > 0.5) && trong(u, h.s)) chich(u, h); if (h.t >= S.dung) { h.tt = 0; tr.bao('rgChongXuong', { s: h.s }); } } };
    return o;
  },
  // ---------- địa hình khó của nhiều sân ----------
  /** Cửa sập: tường mọc lên hạ xuống theo giờ, mọi cửa trong sân cùng nhịp nên hai bên như nhau */
  cuaSap(R) {
    const tr = R.tr, S = RG.cuaSap, W = tr.san.tuong.filter(w => w.cua), o = { k: 'cuaSap', W, dong: false, t: S.mo * 0.4 }, dat = d => { o.dong = d; o.t = 0; for (const w of W) w.vo = !d; tr.san.cot = tr.san.cot.filter(c => !c.w?.cua); if (d) tr.san.cot.push(...raiTuong(W)); tr.san.cotDoi++; }; dat(false); o.t = S.mo * 0.4;
    o.buoc = () => { o.t += DT; if (o.dong) { if (o.t >= S.dong) { dat(false); tr.bao('rgCuaMo', { ds: W.map(w => [w.x, w.z]) }); } return; } if (!o.baoR && o.t >= S.mo - S.bao) { o.baoR = true; tr.bao('rgCuaBao', { ds: W.map(w => [w.x, w.z]) }); } if (o.t < S.mo) return; o.baoR = false; dat(true); tr.bao('rgCuaDong', { ds: W.map(w => [w.x, w.z]) }); tr.chu = null; for (const u of tr.tuong) { if (!R.dinh(u) || u.bay) continue; const w = W.find(w => { const l = (u.x - w.x) * w.dx + (u.z - w.z) * w.dz, n = (u.x - w.x) * w.dz - (u.z - w.z) * w.dx; return Math.abs(l) < w.nua + 0.2 && Math.abs(n) < w.day + u.r * 0.6; }); if (w) { R.danh(u, S.st, 'cuaSap'); tr.bao('rgCuaKep', { u: u.ben, x: u.x, z: u.z }); tr.nhich(u, 0, 0); } } };
    return o;
  },
  lay(R, cho) { const tr = R.tr, m = RG.lay.m, o = { k: 'lay', ds: cho }; o.buoc = () => { for (const u of tr.tuong) if (R.dinh(u) && !u.bay && !(u.cao > 0.3) && !(u.vuot > tr.t) && cho.some(q => kc(u, q) < q.r)) { u.cham.push({ m, t: 0.05 }); u.trongHo = tr.t + 0.06; } }; return o; },
  gai(R, cho) {
    const tr = R.tr, S = RG.gai, o = { k: 'gai', ds: cho, n: {} }; for (const w of cho) tr.themVat({ loai: 'gaiSan', u: 0.5, dia: true, dat: false, x: w.x, z: w.z, doan: [w.x - w.dx * w.nua, w.z - w.dz * w.nua, w.x + w.dx * w.nua, w.z + w.dz * w.nua], nguy: S.day + 0.35, nguyNang: 0.7 });
    o.buoc = () => { tr.chu = null; for (const u of tr.tuong) { const n = o.n[u.ben] = Math.max(0, (o.n[u.ben] || 0) - DT); if (!R.dinh(u) || u.cao > 0.6 || u.vuot > tr.t || !cho.some(w => xaDoan(u, w.x - w.dx * w.nua, w.z - w.dz * w.nua, w.x + w.dx * w.nua, w.z + w.dz * w.nua) < S.day + u.r * 0.5)) continue; u.cham.push({ m: S.m, t: 0.05 }); if (n > 0) continue; o.n[u.ben] = S.nhip; tr.bao('rgGai', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'gaiSan'); } }; return o;
  },
  dong(R, cho) { const tr = R.tr, o = { k: 'dong', ds: cho, trong: (p, w) => Math.abs((p.x - w.x) * w.dx + (p.z - w.z) * w.dz) < w.nua && Math.abs((p.x - w.x) * w.dz - (p.z - w.z) * w.dx) < w.rong }; o.buoc = () => { for (const u of tr.tuong) { if (!R.dinh(u) || u.bay || u.cao > 0.3 || u.vuot > tr.t || u.neoCung) continue; const w = cho.find(w => o.trong(u, w)); if (w) tr.nhich(u, w.dx * (w.toc || RG.dong.toc) * DT, w.dz * (w.toc || RG.dong.toc) * DT); } }; return o; },
  tron(R, cho) {
    const tr = R.tr, S = RG.tron, o = { k: 'tron', ds: cho, v: {} }, trong = u => cho.some(q => kc(u, q) < q.r); o.heDay = u => trong(u) ? S.day : 1;
    o.buoc = () => { for (const u of tr.tuong) { const v = o.v[u.ben]; if (!R.dinh(u) || u.bay || u.cao > 0.3 || u.vuot > tr.t || u.troi > 0 || !trong(u)) { o.v[u.ben] = null; continue; } if (!v) { o.v[u.ben] = { x: u.vx, z: u.vz }; continue; } const e = S.em * DT, dx = v.x - u.vx, dz = v.z - u.vz; v.x += (u.vx - v.x) * e; v.z += (u.vz - v.z) * e; if (hyp(dx, dz) > 0.05) tr.nhich(u, dx * DT, dz * DT); } }; return o;
  },
  daNam(R) {
    const tr = R.tr, S = RG.daNam, o = { k: 'daNam', ds: [] };
    o.roi = (d, H) => { if (H.loai !== 'da' || R.vuong(d.x, d.z, 1.7) || !R.trong(d)) return; const c = R.themCot(d.x, d.z, S.r, { het: tr.t + S.giay, id: d.id }); o.ds.push(c); tr.bao('rgDaNam', { id: d.id, x: d.x, z: d.z, r: S.r, giay: S.giay }); };
    o.buoc = () => { for (const c of o.ds) if (tr.t >= c.het) { c.xong = true; R.boCot(c); tr.bao('rgDaVo', { id: c.id, x: c.x, z: c.z }); } if (o.ds.some(c => c.xong)) o.ds = o.ds.filter(c => !c.xong); }; return o;
  },
  // ---------- Rừng Cổ Thụ ----------
  coThu(R, _, san) {
    const tr = R.tr, S = RG.coThu, c = tr.san.cot.find(q => q.coThu), o = { k: 'coThu', c, x: c.x, z: c.z, r: c.r, dem: 0, ma: {}, tt: 0, t: 0, g: 0, dai: 0 }; bia(R, o, { loai: 'coThuNghieng' });
    /** Dải cây sẽ đè nếu đổ về hướng g */
    o.dai1 = g => { let l = 0; const d = [Math.sin(g), Math.cos(g)], p = s => ({ x: o.x + d[0] * (o.r + s), z: o.z + d[1] * (o.r + s) }); while (l < S.dai && R.trong(p(l + 0.25))) l += 0.25; const a = p(-0.2), b = p(l); return { l, doan: [a.x, a.z, b.x, b.z], d }; };
    o.trung = (u, danh) => { if (danh || tr.trieu || o.tt || o.ma[u.ben] === u.soChieu) return; o.ma[u.ben] = u.soChieu; o.dem++; tr.bao('rgCtTrung', { u: u.ben, x: o.x, z: o.z, n: o.dem, nut: o.dem >= S.nut, g: goc(u, o) }); if (o.dem < S.can) return; o.tt = 1; o.t = 0; o.g = goc(u, o); const D = o.D = o.dai1(o.g); o.dai = D.l; R.bao(D.doan, S.rong / 2 + 0.3, S.bao, { nguyNang: 2.4 }); tr.bao('rgCtDo', { u: u.ben, x: o.x, z: o.z, g: o.g, dai: D.l, r: o.r, rong: S.rong, giay: S.bao }); };
    o.trong = (p, g) => xaDoan(p, ...o.dai1(g).doan) < S.rong / 2 + 0.3;
    o.buoc = () => { if (o.tt !== 1 || (o.t += DT) < S.bao) return; o.tt = 2; o.v.mauMax = 0; const D = o.D; tr.chu = null; tr.bao('rgCtDe', { x: o.x, z: o.z, g: o.g, dai: D.l, r: o.r }); for (const u of tr.tuong) if (R.dinh(u) && xaDoan(u, ...D.doan) < S.rong / 2 + u.r * 0.5) { tr.satThuong(null, u, S.mau * u.mauMax, 'phep', { chieu: 'coThu', huong: o.g }); tr.choang(u, S.choang); }
      let L = D.l; const X = tr.monSan; for (const q of [...X.ds, X.hoa]) { const s = (q.x - o.x) * D.d[0] + (q.z - o.z) * D.d[1], n = Math.abs((q.x - o.x) * D.d[1] - (q.z - o.z) * D.d[0]); if (s > 0 && n < 1.7) L = Math.min(L, s - o.r - 1.7); } if (L > 1.2) { const m = o.r + L / 2; o.w = R.themTuong({ x: o.x + D.d[0] * m, z: o.z + D.d[1] * m, dx: D.d[0], dz: D.d[1], nua: L / 2, day: S.day, thanCay: true }); } };
    return o;
  },
  hoaNuot(R, cho) {
    const tr = R.tr, S = RG.hoaNuot, o = { k: 'hoaNuot', ds: [] };
    const moc = q => { q.tt = 'thuc'; q.t = 0; q.v = tr.themVat({ loai: 'hoaNuot', u: 0.5, dia: true, x: q.x, z: q.z, r: S.than, mauMax: S.con, don: true, khongDap: true, can: { x: q.x, z: q.z, r: S.than }, nguy: S.r + 0.25, nguyNang: 0.9, q, vo: () => { q.tt = 'chet'; q.luc = tr.t + S.lai; tr.bao('rgHnChet', { i: q.i, x: q.x, z: q.z }); } }); };
    o.ds = cho.map(([x, z], i) => ({ i, x, z, tt: 'thuc', t: 0, v: null })); o.ds.forEach(moc);
    const ngoam = q => { q.tt = 'ngu'; q.t = 0; q.v.nguy = 0; tr.chu = null; const ds = tr.tuong.filter(u => R.dinh(u) && kc(u, q) < S.r + u.r * 0.5); tr.bao('rgHnNgoam', { i: q.i, x: q.x, z: q.z, n: ds.length }); for (const u of ds) { if (u.bay) u.bay = null; R.danh(u, S.st, 'hoaNuot', goc(q, u)); tr.troiChan(u, S.troi); } };
    o.buoc = () => { for (const q of o.ds) { q.t += DT; if (q.tt === 'chet') { if (tr.t >= q.luc && !tr.tuong.some(u => u.mau > 0 && kc(u, q) < 1)) { moc(q); tr.bao('rgHnMoc', { i: q.i, x: q.x, z: q.z }); } continue; } if (q.tt === 'ngu') { if (q.t >= S.ngu) { q.tt = 'thuc'; q.t = 0; q.v.nguy = S.r + 0.25; tr.bao('rgHnThuc', { i: q.i, x: q.x, z: q.z }); } continue; }
      const u = tr.tuong.find(u => R.dinh(u) && !(u.tang > 0) && kc(u, q) < S.r); if (q.tt === 'thuc' && u) { if (tr.tuong.some(u => u.bay && R.dinh(u) && kc(u, q) < S.r)) { ngoam(q); continue; } q.tt = 'ha'; q.t = 0; tr.bao('rgHnHa', { i: q.i, x: q.x, z: q.z, giay: S.cho }); } else if (q.tt === 'ha' && (q.t >= S.cho || tr.tuong.some(u => u.bay && R.dinh(u) && kc(u, q) < S.r))) ngoam(q); } };
    return o;
  },
  // ---------- Mê Cung Nguyệt Thạch ----------
  trang(R, cho) {
    const tr = R.tr, S = RG.trang, C = tr.dia.xoay, o = { k: 'trang', t: -1, C, goc: C.map(w => w.xoay) }, trong = p => C.some(w => kc(p, w) < w.nua + 0.4);
    const goi = u => { o.t = 0; o.da = new Set(); for (const n of R.nut) if (n.k === 'trang') n.luc = tr.t + S.hoi; C.forEach((w, i) => { w.xoay = Math.sign(o.goc[i]) * Math.PI / 2 / S.xoay; }); tr.bao('rgTrangXoay', { u: u.ben, giay: S.xoay, khoa: S.khoa }); };
    cho.forEach(([x, z], i) => R.themNut({ k: 'trang', i, x, z, giu: S.giu, hoi: S.hoi, sau: 0, trong, goi }));
    o.buoc = () => { if (o.t < 0) return; o.t += DT; if (o.t < S.xoay) { tr.chu = null; for (const w of C) for (const u of tr.tuong) { if (o.da.has(u.ben) || !R.dinh(u)) continue; const l = (u.x - w.x) * w.dx + (u.z - w.z) * w.dz, n = (u.x - w.x) * w.dz - (u.z - w.z) * w.dx; if (Math.abs(l) > w.nua + 0.2 || Math.abs(n) > w.day + u.r + 0.22) continue; o.da.add(u.ben); const s = Math.sign(l || 1) * Math.sign(w.xoay || 1), g = Math.atan2(-w.dz * s, w.dx * s); tr.bao('rgTrangQuet', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'congXoay', g); tr.day(u, g, S.day); } }
      else if (o.t < S.xoay + S.khoa) { if (!o.dung) { o.dung = true; for (const w of C) w.xoay = 0; tr.bao('rgTrangKhoa', { giay: S.khoa }); } } else { C.forEach((w, i) => { w.xoay = o.goc[i]; }); o.t = -1; o.dung = false; tr.bao('rgTrangMo', {}); } };
    return o;
  },
  trangTron(R) { const tr = R.tr, S = RG.trangTron, o = { k: 'trangTron', tt: 0 }; o.buoc = () => { if (o.tt === 0 && tr.t >= S.tu - S.bao) { o.tt = 1; tr.bao('rgTrangBao', { giay: S.bao }); } else if (o.tt === 1 && tr.t >= S.tu) { o.tt = 2; tr.nhinXuyen = tr.t + S.giay; tr.bao('rgTrangSang', { giay: S.giay }); } else if (o.tt === 2 && tr.t >= tr.nhinXuyen) { o.tt = 3; tr.bao('rgTrangTan', {}); } }; return o; },
  // ---------- Đền Sấm Sét ----------
  thuLoi(R) {
    const tr = R.tr, S = RG.thuLoi, o = { k: 'thuLoi', dot: 0, cot: tr.san.cot.filter(c => c.thuLoi).map((c, i) => ({ k: 'cotLoi', i, c, x: c.x, z: c.z, r: c.r, nap: false, t: 0, cho: null })) }, C = o.cot;
    /** Tia sẽ nhảy sang cột nào: gần nhất, bằng nhau thì theo hướng đòn đánh g */
    o.ke = (a, g, bo) => { let r = null, x = 1e9; for (const b of C) { if (b === a || bo?.has(b.i)) continue; const s = kc(a, b) + (g === null ? 0 : Math.abs(lechGoc(goc(a, b), g)) * 0.05); if (s < x - 1e-6) { x = s; r = b; } } return r; };
    const nap = a => { if (a.nap || a.cho) return; a.nap = true; a.v.mauMax = 1; tr.bao('rgTlNap', { i: a.i, x: a.x, z: a.z }); }, phong = (a, g, bo) => { const b = o.ke(a, g, bo); a.nap = false; a.v.mauMax = 0; if (!b) return; a.cho = { b, t: 0, g: goc(a, b), bo: new Set([...bo, a.i]) }; R.bao([a.x, a.z, b.x, b.z], S.rong / 2 + 0.35, S.bao, { nguyNang: 2.2 }); tr.bao('rgTlBao', { i: a.i, x: a.x, z: a.z, x1: b.x, z1: b.z, giay: S.bao }); };
    for (const a of C) { a.trung = () => { if (a.nap) phong(a, tr.t === a.danhT ? a.danhG : null, new Set()); }; bia(R, a, { loai: 'cotThuLoi', mon: (t, v, u) => { if (!u?.cs || !a.nap) return; a.danhT = tr.t; a.danhG = goc(u, a); a.trung(); } }); a.v.mauMax = 0; }
    o.trong = (p, a, g) => { const b = o.ke(a, g); return !!b && xaDoan(p, a.x, a.z, b.x, b.z) < S.rong / 2 + 0.3; };
    o.roi = (d, H) => { if (H.loai !== 'set') return; let r = null, x = S.hut; for (const a of C) { const k = kc(a, d); if (k <= x) { x = k; r = a; } } if (r) nap(r); };
    o.buoc = () => { if (o.dot < S.dai.length && tr.t >= S.dai[o.dot] - S.daiBao && !o.baoD) { o.baoD = true; tr.bao('rgDaiLoiBao', { giay: S.daiBao, ds: C.map(a => [a.x, a.z]) }); } if (o.dot < S.dai.length && tr.t >= S.dai[o.dot]) { o.dot++; o.baoD = false; tr.bao('rgDaiLoi', { ds: C.map(a => [a.x, a.z]) }); C.forEach(nap); }
      for (const a of C) { const q = a.cho; if (!q || (q.t += DT) < S.bao) continue; a.cho = null; const b = q.b; tr.chu = null; tr.bao('rgTlPhong', { x: a.x, z: a.z, x1: b.x, z1: b.z }); for (const u of tr.tuong) if (R.dinh(u) && xaDoan(u, a.x, a.z, b.x, b.z) < S.rong / 2 + u.r * 0.5) { R.danh(u, S.st, 'thuLoi', q.g); tr.choang(u, S.choang); } if (b.nap) phong(b, q.g, q.bo); } };
    return o;
  },
  // ---------- Đảo Thiên Không, Đảo Latter ----------
  mong(R, cho) {
    const tr = R.tr, S = RG.mong, o = { k: 'mong', ds: cho.map(([x, z], i) => ({ i, x, z, r: S.r, tt: 0, t: 0, dung: 0 })) }; tr.ho ??= [];
    o.buoc = () => { for (const q of o.ds) { if (!R.trong(q)) { if (q.h) { q.h.mo = false; } q.tt = 9; continue; } if (q.tt === 0) { if (tr.tuong.some(u => R.dinh(u) && !u.bay && !(u.cao > 0.4) && kc(u, q) < S.r)) q.dung += DT; else if (q.dung > 0) q.dung = Math.max(0, q.dung - DT * 0.25); if (q.dung >= S.dung) { q.tt = 1; q.t = 0; R.baoTron(q.x, q.z, S.r + 0.35, S.rung, { nguyNang: 3 }); tr.bao('rgMoRung', { i: q.i, x: q.x, z: q.z, giay: S.rung }); } } else if (q.tt === 1) { if ((q.t += DT) >= S.rung) { q.tt = 2; q.t = 0; q.h ??= (tr.ho.push(q.h = { x: q.x, z: q.z, r: S.r, mo: false }), q.h); q.h.mo = true; tr.san.cotDoi++; tr.bao('rgMoTan', { i: q.i, x: q.x, z: q.z, giay: S.tan }); for (const u of tr.tuong) if (R.dinh(u) && !u.bay && !(u.cao > 0.4) && kc(u, q) < S.r - 0.05) tr.rotDai(u); } } else if (q.tt === 2 && (q.t += DT) >= S.tan) { q.tt = 0; q.t = q.dung = 0; q.h.mo = false; tr.san.cotDoi++; tr.bao('rgMoHien', { i: q.i, x: q.x, z: q.z }); } } };
    return o;
  },
  // ---------- Miệng Hỏa Sơn ----------
  songNham(R, _, san) {
    const tr = R.tr, S = RG.songNham, da = san.mon.hoa.map(([x, z]) => ({ x, z })), o = { k: 'songNham', da, tt: 0, t: 0, lan: 0, nhip: {} }, anToan = p => da.some(q => kc(q, p) < S.da);
    o.trong = p => Math.abs(p.x) < S.nua + 0.15 && !anToan(p); o.anToan = anToan;
    o.buoc = () => { if (o.tt === 0) { if (!tr.sanYen && tr.t >= S.tu + o.lan * S.moi - S.bao) { o.lan++; o.tt = 1; o.t = 0; const H = tr.bien.h; R.bao([0, -H, 0, H], S.nua + 0.25, S.bao + S.giay, { nguyNang: 1.6, tru: anToan }); tr.bao('rgSnBao', { giay: S.bao }); } return; } o.t += DT; if (o.tt === 1) { if (o.t >= S.bao) { o.tt = 2; o.t = 0; o.nhip = {}; tr.bao('rgSnChay', { giay: S.giay }); } return; }
      tr.chu = null; for (const u of tr.tuong) { const n = o.nhip[u.ben] = Math.max(0, (o.nhip[u.ben] || 0) - DT); if (n > 0 || !R.dinh(u) || u.bay || u.cao > 0.4 || u.vuot > tr.t || Math.abs(u.x) >= S.nua || anToan(u)) continue; o.nhip[u.ben] = S.nhip; tr.bao('rgSnBong', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'songNham'); } if (o.t >= S.giay) { o.tt = 0; tr.bao('rgSnTat', {}); } };
    return o;
  },
  loi(R, cho) {
    const tr = R.tr, S = RG.loi, o = { k: 'loi', ds: cho.map(([x, z], i) => ({ k: 'loi', i, x, z, co: false, luc: S.tu })) };
    const no = (x, z, q) => { tr.bao('rgLoNo', { x, z, r: S.r }); q.luc = tr.t + S.lai; tr.chu = null; for (const u of tr.tuong) if (R.dinh(u) && kc(u, { x, z }) < S.r + u.r * 0.5) { const g = kc(u, { x, z }) > 0.1 ? goc({ x, z }, u) : u.g + Math.PI; R.danh(u, S.st, 'loiLua', g); tr.day(u, g, S.day); } }, bo = u => { const q = u.loiLua; u.loiLua = null; return q; };
    o.nem = (u, y) => { if (!u.loiLua || u.gay || u.bay || u.bat || u.choang > 0 || u.cam > 0 || u.mau <= 0) return false; const q = bo(u), d = tr.dich(u), g = y.ngam ?? goc(u, d), xa = kep(y.xa ?? (tr.thay(u, d) ? kc(u, d) : S.xa), 1.2, S.xa), B = tr.san, x = u.x + Math.sin(g) * xa, z = u.z + Math.cos(g) * xa; u.g = g; u.loiNem = tr.t + 0.35; tr.hienHinh(u); u.raLuc = tr.t; R.baoTron(x, z, S.r + 0.2, S.bay, { nguyNang: 2.4 }); tr.bao('rgLoNem', { u: u.ben, x: u.x, z: u.z, x1: x, z1: z, giay: S.bay, r: S.r }); tr.themVat({ loai: 'loiBay', u: 0.5, dia: true, dat: false, x, z, song: S.bay, tan: () => no(x, z, q) }); return true; };
    o.buoc = () => { for (const q of o.ds) { if (!q.co) { if (tr.t >= q.luc && R.trong(q)) { q.co = true; tr.bao('rgLoCo', { i: q.i, x: q.x, z: q.z }); } continue; } if (!R.trong(q)) { q.co = false; q.luc = 1e9; continue; } const ds = tr.tuong.filter(u => R.dinh(u) && !u.khach && !u.loiLua && !u.bay && !(u.choang > 0) && !(u.loiNem > tr.t) && kc(u, q) < S.nhat + u.r); if (!ds.length) continue; ds.sort((a, b) => kc(a, q) - kc(b, q)); const u = ds.length > 1 && Math.abs(kc(ds[0], q) - kc(ds[1], q)) < 0.03 && tr.rnd() < 0.5 ? ds[1] : ds[0]; q.co = false; q.luc = 1e9; u.loiLua = q; u.loiT = 0; u.loiCham = null; tr.hienHinh(u); tr.bao('rgLoNhat', { u: u.ben, i: q.i, x: q.x, z: q.z, giay: S.giu }); }
      for (const u of tr.tuong) { if (!u.loiLua) continue; if (u.mau <= 0 || u.choang > 0 || u.hoangS) { const q = bo(u), x = u.x, z = u.z; R.baoTron(x, z, S.r + 0.2, S.roi, { nguyNang: 2.4 }); tr.bao('rgLoRoi', { u: u.ben, x, z, giay: S.roi, r: S.r }); tr.themVat({ loai: 'loiRoi', u: 0.5, dia: true, dat: false, x, z, song: S.roi, tan: () => no(x, z, q) }); continue; } if ((u.loiT += DT) >= S.giu) { no(u.x, u.z, bo(u)); continue; } if (u.loiCham && u.cham.includes(u.loiCham)) u.loiCham.t = 0.1; else u.cham.push(u.loiCham = { m: S.cham, t: 0.1 }); } };
    return o;
  },
  // ---------- Bến Cảng Bão Tố ----------
  daiTrieu(R) {
    const tr = R.tr, S = RG.daiTrieu, o = { k: 'daiTrieu', tt: 0, t: 0, lan: 0, s: tr.rnd() < 0.5 ? 1 : -1, z: 0 };
    /** Điểm p có vật cao che phía sóng tới không */
    o.che = (p, s = o.s) => tr.biChan(p, { x: p.x, z: p.z + s * S.che, ben: p.ben }, 0);
    o.buoc = () => { if (o.tt === 0) { if (!tr.sanYen && tr.t >= S.tu + o.lan * S.moi - S.bao) { if (o.lan++) o.s = -o.s; o.tt = 1; o.t = 0; tr.bao('rgDtBao', { s: o.s, giay: S.bao }); } return; } o.t += DT; if (o.tt === 1) { if (o.t >= S.bao) { o.tt = 2; o.t = 0; o.da = new Set(); o.z = o.s * (tr.san.h / 2 + 1.5); tr.bao('rgDtToi', { s: o.s, giay: (tr.san.h + 3) / S.toc }); } return; }
      const z0 = o.z; o.z -= o.s * S.toc * DT; tr.chu = null; for (const u of tr.tuong) { if (o.da.has(u.ben) || !R.dinh(u) || (u.z - z0) * o.s > 0.3 || (u.z - o.z) * o.s < 0) continue; o.da.add(u.ben); if (o.che(u)) { tr.bao('rgDtChe', { u: u.ben, x: u.x, z: u.z }); continue; } const g = o.s > 0 ? Math.PI : 0; tr.bao('rgDtTrung', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'daiTrieu', g); tr.day(u, g, S.day); } if (o.z * o.s < -(tr.san.h / 2 + 1.5)) o.tt = 0; };
    return o;
  },
  cau(R, cho) {
    const tr = R.tr, S = RG.cau, o = { k: 'cau', roi: [], hang: [] }, voi = (u, n) => tr.dichs(u).filter(d => tr.thay(u, d) && kc(d, n) < S.xa).sort((a, b) => kc(a, u) - kc(b, u))[0];
    cho.forEach(([x, z], i) => { const n = R.themNut({ k: 'cau', i, x, z, giu: S.giu, hoi: S.hoi, sau: S.bao, trong: p => kc(p, n) < S.xa, goi: u => { const d = voi(u, n), v = d ? { x: d.x + d.vx * 0.5, z: d.z + d.vz * 0.5 } : u.nguoi && u.ngamXa ? { x: u.x + Math.sin(u.g) * u.ngamXa, z: u.z + Math.cos(u.g) * u.ngamXa } : { x: n.x, z: n.z - Math.sign(n.z) * 5 }, k = kc(v, n), l = Math.min(1, S.xa / (k || 1)), B = tr.bien, p = { x: kep(n.x + (v.x - n.x) * l, -B.w + 1.2, B.w - 1.2), z: kep(n.z + (v.z - n.z) * l, -B.h + 1.2, B.h - 1.2) }; R.baoTron(p.x, p.z, S.r + 0.45, S.bao, { nguyNang: 2.4 }); o.roi.push({ ...p, t: 0, i: n.i, id: ++tr.soDan }); tr.bao('rgCauTha', { u: u.ben, i: n.i, id: tr.soDan, x: p.x, z: p.z, x0: n.x, z0: n.z, giay: S.bao, r: S.r }); } }); });
    o.buoc = () => { for (const q of o.roi) if ((q.t += DT) >= S.bao) { q.xong = true; tr.chu = null; tr.bao('rgCauRoi', { id: q.id, x: q.x, z: q.z, giay: S.nam }); for (const u of tr.tuong) if (R.dinh(u) && Math.max(Math.abs(u.x - q.x), Math.abs(u.z - q.z)) < S.r + u.r * 0.5) { R.danh(u, S.st, 'cauHang'); tr.choang(u, S.choang); } if (!R.vuong(q.x, q.z, 1.9)) o.hang.push(R.themCot(q.x, q.z, 1.05, { het: tr.t + S.nam, id: q.id })); else tr.bao('rgHangVo', { id: q.id, x: q.x, z: q.z }); } if (o.roi.some(q => q.xong)) o.roi = o.roi.filter(q => !q.xong);
      for (const c of o.hang) if (tr.t >= c.het || Math.abs(c.x) > tr.bien.w || Math.abs(c.z) > tr.bien.h) { c.xong = true; R.boCot(c); tr.bao('rgHangVo', { id: c.id, x: c.x, z: c.z }); } if (o.hang.some(c => c.xong)) o.hang = o.hang.filter(c => !c.xong); };
    return o;
  },
  // ---------- Ngai Võ Thần ----------
  tuongVo(R, cho) {
    const tr = R.tr, S = RG.tuongVo, o = { k: 'tuongVo', ds: cho.map(([x, z], i) => ({ i, x, z, t: -1 })) }, A = tr.doi?.an; if (A) A.mo = S.mo; o.S = S;
    /** Phe này cần đứng mấy giây mới chiếm được Ấn */
    o.giu = phe => { const n = p => tr.tuong.filter(u => u.phe === p && u.mau > 0 && !u.khach).length; return n(phe) < n(1 - phe) ? S.itNguoi : S.giu; };
    o.goi = phe => { const ds = tr.tuong.filter(d => d.phe !== phe && d.mau > 0 && tr.tuong.some(u => u.phe === phe && u.mau > 0 && tr.thay(u, d))).sort((a, b) => kc(a, A) - kc(b, A)), d = ds[0]; if (!d) return false; const q = [...o.ds].sort((a, b) => kc(a, d) - kc(b, d))[0], g = goc(q, d); q.t = 0; q.g = g; q.doan = [q.x, q.z, q.x + Math.sin(g) * S.dai, q.z + Math.cos(g) * S.dai]; q.phe = phe; R.bao(q.doan, S.rong / 2 + 0.3, S.bao, { nguyNang: 2.4 }); tr.bao('rgTvBao', { i: q.i, x: q.x, z: q.z, g, dai: S.dai, rong: S.rong, giay: S.bao, phe }); return true; };
    o.buoc = () => { for (const q of o.ds) { if (q.t < 0 || (q.t += DT) < S.bao) continue; q.t = -1; tr.chu = null; tr.bao('rgTvChem', { i: q.i, x: q.x, z: q.z, g: q.g, dai: S.dai }); for (const u of tr.tuong) if (R.dinh(u) && xaDoan(u, ...q.doan) < S.rong / 2 + u.r * 0.5) { R.danh(u, S.st, 'tuongVo', q.g); tr.day(u, q.g, S.day); } } };
    return o;
  },
};
