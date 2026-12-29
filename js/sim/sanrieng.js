// ĐẶC TRƯNG CỦA TỪNG SÂN: mỗi sân một luật duy nhất. Số ở riengso.js, chỗ đặt ở bando.js, hình ở view/sanrieng.js, cách máy né và dùng ở mayrieng.js. Bảy sân sau nằm ở sanmoi.js.
// Mỗi đặc trưng là một hàm trong LUAT_RIENG: nhận (R, chỗ đặt, sân), trả về { k, buoc() … } để ở R.m[k]. Tên hàm trùng tên trường trong `mon` hoặc ngay trong sân.
// Khai cho máy: vùng sắp nguy thì đặt vật bằng R.bao / R.baoTron để máy tự né; cả sân sắp nguy thì cho hàm `nap()` chỉ chỗ an toàn; sàn kéo người thì cho hàm `keo(p)`.
import { DT, raiTuong } from './data.js';
import { kc, goc, hyp, xaDoan } from './toan.js';
import { RG } from './riengso.js';
import { datVong } from './bando.js';
import { viecRieng } from './mayrieng.js';
import { LUAT_MOI } from './sanmoi.js';
import { LUAT_THEM } from './santhem.js';
import { LUAT_QUAI } from './sanquai.js';

export class SanRieng {
  constructor(tr) {
    this.tr = tr; this.m = {}; this.ds = []; tr.san = { ...tr.san, cot: [...tr.san.cot] }; tr.san.cotDoi ??= 0; const S = tr.san, L = { ...LUAT_RIENG, ...LUAT_MOI, ...LUAT_THEM, ...LUAT_QUAI };
    for (const k in L) { const cho = S.mon[k] || S[k]; if (!cho) continue; const o = L[k](this, cho, S); if (o) { this.m[k] = o; this.ds.push(o); } }
    this.coKeo = this.ds.some(o => o.keo); if (this.ds.length) (tr.viecSan ??= []).push(viecRieng);
  }
  /** Lúc này nguy hiểm của sân có chạm tới u không */
  dinh(u) { return u.mau > 0 && !u.bat && !(u.vang > 0) && !(u.vq && !u.vq.cot) && !(u.x > 100) && !u.n.bamRe && !u.hopKin; }
  /** Như trên nhưng chỉ khi chân chạm đất */
  datChan(u) { return this.dinh(u) && !u.bay && !(u.cao > 0.4) && !(u.vuot > this.tr.t); }
  /** Bo đã khép mấy phần: 0 là chưa, 1 là hết cỡ. Đặc trưng nào cũng đọc số này để mạnh dần lên */
  get gat() { const tr = this.tr; if (tr.sanYen) return 0; return Math.max(tr.nacVo ? tr.nacVo / (tr.san.voCo || tr.L.voCo).length : 0, tr.san.vongLua && tr.lua !== null ? Math.min(1, (tr.t - tr.L.luaTu) / tr.L.luaGiay) : 0); }
  trong(p, le = 0.3) { const B = this.tr.bien; return Math.abs(p.x) < B.w - le && Math.abs(p.z) < B.h - le; }
  /** Sân gây sát thương: `st` là phần máu tối đa (0.12 = 12%), bo thu thì đau thêm, một lần không quá RG.tran */
  danh(u, st, ten, huong, loai = 'phep') { return this.tr.satThuong(null, u, Math.min(RG.tran, st * (1 + RG.thu.dau * this.gat)) * u.mauMax, loai, { chieu: ten, huong }); }
  /** Dải sắp nguy hiểm trong `giay` giây, chỉ để máy né */
  bao(doan, nua, giay, o = {}) { return this.tr.themVat({ loai: 'nguyRieng', u: 0.5, dia: true, x: (doan[0] + doan[2]) / 2, z: (doan[1] + doan[3]) / 2, dat: false, doan, nguy: nua, nguyNang: 1.5, song: giay, ...o }); }
  baoTron(x, z, r, giay, o = {}) { return this.tr.themVat({ loai: 'nguyRieng', u: 0.5, dia: true, x, z, dat: false, nguy: r, nguyNang: 1.5, song: giay, ...o }); }
  /** Thêm, bớt cột tạm (thùng gỗ rơi): chặn người, đạn, tầm nhìn như cột thật */
  themCot(x, z, r, o = {}) { const S = this.tr.san, c = { x, z, r, tam: true, ...o }; S.cot.push(c); S.cotDoi++; for (const u of this.tr.tuong) if (u.mau > 0 && !u.bay && !u.bat && kc(u, c) < r + u.r) this.tr.nhich(u, 0, 0); return c; }
  boCot(c) { const S = this.tr.san; S.cot = S.cot.filter(q => q !== c); S.cotDoi++; }
  /** Tường cao mọc giữa hiệp (thân cây đổ) */
  themTuong(w) { const S = this.tr.san; S.tuong = [...(S.tuong || []), w]; S.cot.push(...raiTuong([w])); S.cotDoi++; for (const u of this.tr.tuong) if (u.mau > 0 && !u.bay && !u.bat) this.tr.nhich(u, 0, 0); return w; }
  buoc() {
    const tr = this.tr; if (!this.daBao) { this.daBao = true; const c = tr.san.bt, bv = Object.entries(tr.san.bv || {}).filter(([, o]) => o.ten); if (bv.length) tr.bao('rgBien', { ds: bv.map(([truc, o]) => ({ truc, id: o.id, ten: o.ten })) }); if (c && (c.ds || tr.san.dungNham)) tr.bao('rgChan', { ten: c.ten, ds: c.ds ? c.ds.map(w => [w.x, w.z]) : c.chim.map(i => [tr.san.dungNham[i].x, tr.san.dungNham[i].z]) }); }
    if (!this.daThu && this.gat > 0 && this.ds.length) { this.daThu = true; tr.bao('rgThu', { ten: this.ds[0].k }); }
    for (const o of this.ds) o.buoc?.();
    if (this.coKeo) for (const u of tr.tuong) if (this.datChan(u) && !u.neoCung && !(u.neo > 0)) { const k = this.keo(u); if (k && (k.x || k.z)) tr.nhich(u, k.x * DT, k.z * DT); }
  }
  /** Sàn, gió đang kéo p đi mấy đv mỗi giây */
  keo(p) { let x = 0, z = 0; for (const o of this.ds) { const k = o.keo?.(p); if (k) { x += k.x; z += k.z; } } return { x, z }; }
  /** Ngắm đón đầu phải cộng thêm bao nhiêu đv mỗi giây: địch bị sàn chở đi, đạn bị gió thổi lệch */
  lech(d, dan) { const k = this.keo(d); if (dan) for (const o of this.ds) { const g = o.dan?.(); if (g) { k.x -= g.x; k.z -= g.z; } } return k; }
  // ---------- các chỗ luật chung gọi vào ----------
  /** Đập người vào tường: tường đang mọc chông thì đau gấp mấy lần */
  heDap(u, v) { this.m.chong?.dap(u, v); return 1; }
  /** Quãng đẩy nhân mấy (gió, sàn nghiêng) */
  heDay(u, huong) { let k = 1; for (const o of this.ds) if (o.heDay) k *= o.heDay(u, huong); return k; }
}

/** Vật trên sân đếm đòn trúng: mọi đạn, chiêu quét, đòn thường ngắm vào đều gọi `trung(u, danh)` */
export function bia(R, o, them) { return o.v = R.tr.themVat({ u: 0.5, dia: true, dat: false, x: o.x, z: o.z, r: o.r + 0.25, mauMax: 1, don: true, khongDap: true, oMS: o, laCot: o.c, mon: (t, v, u, danh) => { if (u?.cs && !u.khach) o.trung(u, danh); }, ...them }); }
/** Nhịp chung: 0 nghỉ, 1 đang báo, 2 đang chạy. Trả về số trạng thái vừa bước vào, hoặc undefined */
export function nhip(tr, o, S) {
  if (o.tt === 0) { if (tr.sanYen || tr.t < (o.luc ??= S.tu) - S.bao) return; o.luc += Math.max(S.moi * (1 - RG.thu.nhanh * tr.rieng.gat), S.bao + S.giay + 0.8); o.lan++; o.tt = 1; o.t = 0; return 1; }
  o.t += DT; if (o.tt === 1 && o.t >= S.bao) { o.tt = 2; o.t = 0; return 2; } if (o.tt === 2 && o.t >= S.giay) { o.tt = 0; return 0; }
}
export const haiDau = (w, le = 0) => [w.x - w.dx * (w.nua + le), w.z - w.dz * (w.nua + le), w.x + w.dx * (w.nua + le), w.z + w.dz * (w.nua + le)];

const LUAT_RIENG = {
  // ---------- Đấu Trường Đá: tường nào cũng giấu chông, lại gần là bật ----------
  chong(R) {
    const tr = R.tr, S = RG.chong, o = { k: 'chong', ds: [...tr.san.tuong.filter(w => !w.thap), ...(tr.san.vien || []).map(w => ({ ...w, day: 0.3, vien: true }))].map((w, i) => ({ i, w, D: haiDau(w), tt: 0, t: 0, da: new Set() })) }, xa = q => q.w.day + S.ra, gan = (q, u) => xaDoan(u, ...q.D) - q.w.day;
    for (const q of o.ds) R.bao(q.D, q.w.day + S.gan + 0.35, 1e9, { nguyNang: 1 });                         // máy ngại đứng sát tường, chứ không cấm
    const dam = (q, u, manh) => { q.da.add(u.ben); tr.bao('rgChongTrung', { u: u.ben, i: q.i, x: u.x, z: u.z, manh }); tr.chu = null; R.danh(u, manh ? S.dap : S.st, 'chong', goc(q.w, u), S.loai); tr.troiChan(u, S.troi); }, bat = q => { q.tt = 2; q.t = 0; q.da.clear(); tr.bao('rgChongLen', { i: q.i, x: q.w.x, z: q.w.z }); };
    /** Bị đẩy vào tường: chông bật ngay và đâm sâu */
    o.dap = (u, v) => { if (tr.sanYen) return; const q = v.w ? o.ds.find(q => q.w === v.w) : o.ds.find(q => q.w.vien && gan(q, u) < 1); if (!q || q.tt === 3 || q.da.has(u.ben) && q.tt === 2) return; if (q.tt !== 2) bat(q); dam(q, u, true); };
    o.trong = p => o.ds.some(q => (q.tt === 1 || q.tt === 2) && xaDoan(p, ...q.D) < xa(q) + (p.r || 0) * 0.4);
    o.buoc = () => { for (const q of o.ds) {
      q.t += DT; if (q.tt === 0) { if (tr.sanYen) continue; if (!tr.tuong.some(u => R.dinh(u) && !(u.cao > 0.8) && gan(q, u) < S.gan + u.r * 0.5)) continue; q.tt = 1; q.t = 0; R.bao(q.D, xa(q) + 0.35, S.bao + S.dung, { nguyNang: 1.6 }); tr.bao('rgChongBao', { i: q.i, x: q.w.x, z: q.w.z, giay: S.bao }); }
      else if (q.tt === 1) { if (q.t >= S.bao) bat(q); } else if (q.tt === 2) { for (const u of tr.tuong) if (!q.da.has(u.ben) && R.dinh(u) && !(u.cao > 0.8) && xaDoan(u, ...q.D) < xa(q) + u.r * 0.35) dam(q, u, false); if (q.t >= S.dung) { q.tt = 3; q.t = 0; tr.bao('rgChongXuong', { i: q.i }); } } else if (q.t >= S.nghi * (1 - RG.thu.nhanh * R.gat)) { q.tt = 0; q.t = 0; }
    } };
    return o;
  },
  // ---------- Rừng Cổ Thụ: cây khổng lồ đánh đổ được ----------
  coThu(R) {
    const tr = R.tr, S = RG.coThu, O = { k: 'coThu', ds: [], can: () => S.can - (R.gat > 0 ? 1 : 0) };                       // vòng lửa khép thì cây đã xém, bớt một chiêu là đổ
    for (const c of tr.san.cot.filter(q => q.coThu)) {
      const o = { k: 'coThu', i: O.ds.length, c, x: c.x, z: c.z, r: c.r, dem: 0, ma: {}, tt: 0, t: 0, g: 0, dai: 0 }; O.ds.push(o); bia(R, o, { loai: 'coThuNghieng' });
      /** Dải cây sẽ đè nếu đổ về hướng g */
      o.dai1 = g => { let l = 0; const d = [Math.sin(g), Math.cos(g)], p = s => ({ x: o.x + d[0] * (o.r + s), z: o.z + d[1] * (o.r + s) }); while (l < S.dai && R.trong(p(l + 0.25))) l += 0.25; const a = p(-0.2), b = p(l); return { l, doan: [a.x, a.z, b.x, b.z], d }; };
      o.trung = (u, danh) => { if (tr.trieu || o.tt) return; if (danh) o.dem += S.danh; else { if (o.ma[u.ben] === u.soChieu) return; o.ma[u.ben] = u.soChieu; o.dem++; } tr.bao('rgCtTrung', { u: u.ben, i: o.i, x: o.x, z: o.z, n: o.dem, nut: o.dem >= O.can() - 1, g: goc(u, o) }); if (o.dem < O.can()) return; o.tt = 1; o.t = 0; o.g = goc(u, o); const D = o.D = o.dai1(o.g); o.dai = D.l; R.bao(D.doan, S.rong / 2 + 0.3, S.bao, { nguyNang: 2.4 }); tr.bao('rgCtDo', { u: u.ben, i: o.i, x: o.x, z: o.z, g: o.g, dai: D.l, r: o.r, rong: S.rong, giay: S.bao }); };
      o.trong = (p, g) => xaDoan(p, ...o.dai1(g).doan) < S.rong / 2 + 0.3;
      o.buoc = () => { if (o.tt !== 1 || (o.t += DT) < S.bao) return; o.tt = 2; o.v.mauMax = 0; const D = o.D; tr.chu = null; tr.bao('rgCtDe', { i: o.i, x: o.x, z: o.z, g: o.g, dai: D.l, r: o.r }); for (const u of tr.tuong) if (R.dinh(u) && xaDoan(u, ...D.doan) < S.rong / 2 + u.r * 0.5) { R.danh(u, S.mau, 'coThu', o.g, 'vl'); tr.choang(u, S.choang); }
        let L = D.l; const X = tr.monSan; for (const q of [...X.ds, X.hoa]) { const s = (q.x - o.x) * D.d[0] + (q.z - o.z) * D.d[1], n = Math.abs((q.x - o.x) * D.d[1] - (q.z - o.z) * D.d[0]); if (s > 0 && n < 1.7) L = Math.min(L, s - o.r - 1.7); } if (L > 1.2) { const m = o.r + L / 2; o.w = R.themTuong({ x: o.x + D.d[0] * m, z: o.z + D.d[1] * m, dx: D.d[0], dz: D.d[1], nua: L / 2, day: S.day, thanCay: true, nut: 3, con: 3 }); } };
    }
    O.buoc = () => { for (const o of O.ds) o.buoc(); }; return O;
  },
  // ---------- Mê Cung Nguyệt Thạch: các vòng tường quay từng nấc ----------
  vong(R, cho) {
    const tr = R.tr, S = { ...RG.vong, giay: RG.vong.xoay }, W = tr.san.tuong.filter(w => w.vg !== undefined), o = { k: 'vong', W, ds: cho, tt: 0, t: 0, lan: 0 }, nac = w => cho[w.vg].nac * Math.PI / 180;
    /** Góc của bức w sau nấc quay sắp tới */
    o.den = w => (w.a0 ?? w.a) + nac(w);
    o.buoc = () => {
      const q = nhip(tr, o, S); if (q === 1) tr.bao('rgVongBao', { giay: S.bao }); else if (q === 2) { for (const w of W) w.a0 = w.a; tr.bao('rgVongXoay', { giay: S.xoay }); }
      if (o.tt !== 2 && q !== 0) return; const p = q === 0 ? 1 : Math.min(1, o.t / S.xoay), e = p * p * (3 - 2 * p); for (const w of W) datVong(w, w.a0 + nac(w) * e); for (const c of tr.san.cot) if (c.w?.vg !== undefined) { c.x = c.w.x + c.w.dx * c.l; c.z = c.w.z + c.w.dz * c.l; }
      for (const u of tr.tuong) if (u.mau > 0 && !u.bay && !u.bat && !(u.x > 100)) tr.nhich(u, 0, 0); if (q === 0) { for (const w of W) w.a0 = undefined; tr.san.cotDoi++; tr.bao('rgVongXong', {}); }
    };
    return o;
  },
  // ---------- Đảo Thiên Không: mây sụp sau lưng ----------
  mong(R, cho) {
    const tr = R.tr, S = RG.mong, o = { k: 'mong', ds: cho.map(([x, z], i) => ({ i, x, z, r: S.r, tt: 0, t: 0, dung: 0 })) }, trungRoi = q => { for (const u of tr.tuong) if (R.datChan(u) && kc(u, q) < S.r - 0.05) tr.rotDai(u); };
    o.buoc = () => { for (const q of o.ds) {
      if (!R.trong(q, -0.4)) { if (q.h) q.h.mo = false; q.tt = 9; continue; } if (q.tt === 0) { if (tr.sanYen) continue; if (tr.tuong.some(u => R.datChan(u) && kc(u, q) < S.r)) q.dung += DT; else if (q.dung > 0) q.dung = Math.max(0, q.dung - DT * 0.15); if (q.dung >= S.dung * (1 - S.thu * R.gat)) { q.tt = 1; q.t = 0; R.baoTron(q.x, q.z, S.r + 0.35, S.rung, { nguyNang: 3 }); tr.bao('rgMoRung', { i: q.i, x: q.x, z: q.z, giay: S.rung }); } }
      else if (q.tt === 1) { if ((q.t += DT) >= S.rung) { q.tt = 2; q.t = 0; q.h ??= (tr.ho.push(q.h = { x: q.x, z: q.z, r: S.r, mo: false }), q.h); q.h.mo = true; tr.san.cotDoi++; tr.bao('rgMoTan', { i: q.i, x: q.x, z: q.z, giay: S.tan }); trungRoi(q); if (!q.lan) for (const p of o.ds) if (p !== q && p.tt === 0 && kc(p, q) < S.ke) { p.dung = 99; p.lan = true; } } }
      else if (q.tt === 2 && (q.t += DT) >= S.tan * (1 + S.thu * R.gat)) { q.tt = 0; q.t = q.dung = 0; q.lan = false; q.h.mo = false; tr.san.cotDoi++; tr.bao('rgMoHien', { i: q.i, x: q.x, z: q.z }); } } };
    return o;
  },
  // ---------- Đền Sấm Sét: rào điện nối bốn cột ----------
  thuLoi(R) {
    const tr = R.tr, S0 = RG.thuLoi, S = { ...S0, giay: S0.dung, moi: S0.bao + S0.dung + S0.nghi }, C = tr.san.cot.filter(c => c.thuLoi).map((c, i) => ({ i, c, x: c.x, z: c.z, r: c.r })), HINH = [[[0, 3], [1, 2]], [[0, 1], [3, 2]], [[0, 2], [1, 3]]], dau = Math.floor(tr.rnd() * 3), o = { k: 'thuLoi', cot: C, tt: 0, t: 0, lan: 0, hoi: {} };
    /** Các đoạn điện của lần thứ n (0: lần đang hoặc sắp chạy) */
    o.tia = (n = 0) => HINH[(o.lan - 1 + n + dau + 3) % 3].map(([a, b]) => [C[a], C[b]]); o.trong = p => o.tia().some(([a, b]) => xaDoan(p, a.x, a.z, b.x, b.z) < S.rong / 2 + 0.3);
    o.buoc = () => {
      const q = nhip(tr, o, S), T = q !== undefined || o.tt === 2 ? o.tia() : null; if (q === 1) { for (const [a, b] of T) R.bao([a.x, a.z, b.x, b.z], S.rong / 2 + 0.4, S.bao + S.dung, { nguyNang: 2.2 }); tr.bao('rgTlBao', { giay: S.bao, ds: T.map(([a, b]) => [a.x, a.z, b.x, b.z]) }); } else if (q === 2) { o.hoi = {}; tr.bao('rgTlBat', { ds: T.map(([a, b]) => [a.x, a.z, b.x, b.z]) }); } else if (q === 0) tr.bao('rgTlTat', {});
      if (o.tt !== 2) return; tr.chu = null; for (const u of tr.tuong) { if ((o.hoi[u.ben] = Math.max(0, (o.hoi[u.ben] || 0) - DT)) > 0 || !R.dinh(u) || !T.some(([a, b]) => xaDoan(u, a.x, a.z, b.x, b.z) < S.rong / 2 + u.r * 0.4)) continue; o.hoi[u.ben] = S.nhip; tr.bao('rgTlGiat', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'thuLoi'); tr.choang(u, S.choang); }
    };
    return o;
  },
  // ---------- Miệng Hỏa Sơn: dung nham ngập sân, chỉ mặt đá là khô ----------
  dungNham(R, cho) {
    const tr = R.tr, S = RG.dungNham, da = cho.filter(d => !d.chim), o = { k: 'dungNham', da, chim: cho.filter(d => d.chim), tt: 0, t: 0, lan: 0, nhip: {} }; const CA = tr.san.cauAn, G = cho.filter(d => d.x || d.z).sort((a, b) => Math.atan2(a.z, a.x) - Math.atan2(b.z, b.x)), T = cho.find(d => !d.x && !d.z);
    /** Cầu đá chỉ hiện lúc dung nham dâng: hình chữ nhật nối bốn tảng đá góc và hai đường chéo qua tảng giữa */
    o.cau = CA && G.length === 4 ? [...G.map((d, i) => [d.x, d.z, G[(i + 1) % 4].x, G[(i + 1) % 4].z]), ...G.map(d => [d.x, d.z, T.x, T.z])] : []; o.vat = []; const tren = (p, le) => o.tt === 2 && o.cau.some(c => xaDoan(p, ...c) < RG.cauAn.rong / 2 - le);
    const datVat = () => { if (!CA?.vat) return; for (const c of o.cau.slice(4)) o.vat.push(R.themCot(c[0] * 0.56 + c[2] * 0.44, c[1] * 0.56 + c[3] * 0.44, 0.55, { vatCau: true })); for (const c of o.cau.slice(0, 4)) { const g = Math.atan2(c[2] - c[0], c[3] - c[1]); o.vat.push(R.themCot((c[0] + c[2]) / 2 + Math.cos(g) * 0.5, (c[1] + c[3]) / 2 - Math.sin(g) * 0.5, 0.5, { vatCau: true })); } }, goVat = () => { for (const c of o.vat) R.boCot(c); o.vat = []; };
    o.an = p => da.some(d => kc(d, p) < d.r && R.trong(d, 0)) || tren(p, 0); o.trong = p => !o.an(p);
    o.nap = () => o.tt === 0 && tr.t < (o.luc ?? S.tu) - S.bao - 1 ? null : { lan: o.tt === 0 ? o.lan + 1 : o.lan, den: o.tt === 1 ? S.bao - o.t : o.tt === 0 ? S.bao + 1 : 0, co: true, an: p => da.some(d => kc(d, p) < d.r - 0.35 && R.trong(d, 0)) || tren(p, 0.3), cho: u => da.filter(d => R.trong(d, 0)).map(d => { const k = kc(u, d), l = Math.max(0, Math.min(k, d.r - 0.8)); return { x: d.x + (u.x - d.x) / (k || 1) * l, z: d.z + (u.z - d.z) / (k || 1) * l, da: d }; }) };
    o.buoc = () => {
      const q = nhip(tr, o, S); if (q === 1) tr.bao('rgDnBao', { giay: S.bao }); else if (q === 2) { o.nhip = {}; datVat(); tr.bao('rgDnDang', { giay: S.giay }); } else if (q === 0) { goVat(); tr.bao('rgDnRut', {}); }
      if (o.tt !== 2) return; tr.chu = null; for (const u of tr.tuong) { const n = o.nhip[u.ben] = Math.max(0, (o.nhip[u.ben] || 0) - DT); if (n > 0 || !R.datChan(u) || o.an(u)) continue; o.nhip[u.ben] = S.nhip; tr.bao('rgDnBong', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'dungNham'); }
    };
    return o;
  },
  // ---------- Bến Cảng Bão Tố: sóng thần ----------
  daiTrieu(R) {
    const tr = R.tr, S = RG.daiTrieu, o = { k: 'daiTrieu', tt: 0, t: 0, lan: 0, s: tr.rnd() < 0.5 ? 1 : -1, z: 0 };
    /** Điểm p có vật cao che phía sóng tới không */
    o.che = (p, s = o.s) => tr.biChan(p, { x: p.x, z: p.z + s * S.che, ben: p.ben }, 0);
    o.nap = () => o.tt === 0 ? null : { lan: o.lan, den: o.tt === 1 ? S.bao - o.t : 0, an: p => o.che(p), cho: u => tr.san.cot.filter(c => !(c.w && (c.l > c.w.nua - 0.8 || c.l < -c.w.nua + 0.8))).map(c => ({ x: c.x, z: c.z - o.s * (c.r + u.r + 0.12), r: u.r, ben: u.ben })).filter(p => R.trong(p, 0.7) && !tr.chamVat(p) && o.che(p)) };
    o.buoc = () => { if (o.tt === 0) { if (!tr.sanYen && tr.t >= (o.luc ??= S.tu) - S.bao) { o.luc += S.moi * (1 - RG.thu.nhanh * R.gat); if (o.lan++) o.s = -o.s; o.tt = 1; o.t = 0; tr.bao('rgDtBao', { s: o.s, giay: S.bao }); } return; } o.t += DT; if (o.tt === 1) { if (o.t >= S.bao) { o.tt = 2; o.t = 0; o.da = new Set(); o.z = o.s * (tr.san.h / 2 + 1.5); tr.bao('rgDtToi', { s: o.s, giay: (tr.san.h + 3) / S.toc }); } return; }
      const z0 = o.z; o.z -= o.s * S.toc * DT; tr.chu = null; for (const u of tr.tuong) { if (o.da.has(u.ben) || !R.dinh(u) || (u.z - z0) * o.s > 0.3 || (u.z - o.z) * o.s < 0) continue; o.da.add(u.ben); if (o.che(u)) { tr.bao('rgDtChe', { u: u.ben, x: u.x, z: u.z }); continue; } const g = o.s > 0 ? Math.PI : 0; tr.bao('rgDtTrung', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'daiTrieu', g); tr.day(u, g, S.day); } if (o.z * o.s < -(tr.san.h / 2 + 1.5)) o.tt = 0; };
    return o;
  },
  // ---------- Ngai Võ Thần: tượng chém giúp phe giữ Ấn ----------
  tuongVo(R, cho) {
    const tr = R.tr, S = RG.tuongVo, o = { k: 'tuongVo', ds: cho.map(([x, z], i) => ({ i, x, z, t: -1 })) }, A = tr.doi?.an; if (A) A.mo = S.mo; o.S = S; o.thu = () => 1 - RG.thu.nhanh * R.gat;
    /** Phe này cần đứng mấy giây mới chiếm được Ấn */
    o.giu = phe => { const n = p => tr.tuong.filter(u => u.phe === p && u.mau > 0 && !u.khach).length; return n(phe) < n(1 - phe) ? S.itNguoi : S.giu; };
    o.goi = phe => { const ds = tr.tuong.filter(d => d.phe !== phe && d.mau > 0 && tr.tuong.some(u => u.phe === phe && u.mau > 0 && tr.thay(u, d))).sort((a, b) => kc(a, A) - kc(b, A)), d = ds[0]; if (!d) return false; const q = [...o.ds].sort((a, b) => kc(a, d) - kc(b, d))[0], g = goc(q, d); q.t = 0; q.g = g; q.doan = [q.x, q.z, q.x + Math.sin(g) * S.dai, q.z + Math.cos(g) * S.dai]; q.phe = phe; R.bao(q.doan, S.rong / 2 + 0.3, S.bao, { nguyNang: 2.4 }); tr.bao('rgTvBao', { i: q.i, x: q.x, z: q.z, g, dai: S.dai, rong: S.rong, giay: S.bao, phe }); return true; };
    o.buoc = () => { for (const q of o.ds) { if (q.t < 0 || (q.t += DT) < S.bao) continue; q.t = -1; tr.chu = null; tr.bao('rgTvChem', { i: q.i, x: q.x, z: q.z, g: q.g, dai: S.dai }); for (const u of tr.tuong) if (R.dinh(u) && xaDoan(u, ...q.doan) < S.rong / 2 + u.r * 0.5) { R.danh(u, S.st, 'tuongVo', q.g, S.loai); tr.day(u, q.g, S.day); } } };
    return o;
  },
};
export { hyp };
