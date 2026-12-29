// ROXIE & T-ZERO, thợ máy. Luật theo LAM_LAI.md mục 1 (bản cũ ở 6_TUONG_MAU.md mục 6).
// Bánh Răng là tài nguyên (u.mana). Nhặt đủ 5 cái được 1 Hợp Kim, giữ cả trận ở u.nhoTran.rxHK; tới mốc nào thì chiêu đổi hẳn ở mốc đó.
import { DT } from '../data.js';
import { goc, kc, diem, xoayToi } from '../toan.js';
import { hetDa, vung, quat, luotQua, noTron, bac, trongSan, diemNgam, baoVung, vungCham, nguyDoan } from '../chieuchung.js';
import { nghiChung, dangRaChieu } from '../maychung.js';

export const MOC = [3, 5, 8, 10, 15, 20, 25, 30, 35, 40], SO_U = 3, GOP_TU = 12, ROI = 1.5, HE_U = 0.5;      // HE_U: ụ và Đạn Cường Hóa đúng số tài liệu thì thắng gần hết từ cấp 9
export const hopKim = u => Math.floor(u.nhoTran?.rxHK || 0);
/** Đã tới mốc m chưa. Mốc 35 và 40 là Tiến Hóa Cuối: phải chọn nhánh cấp 12 mới mở */
export const moc = (u, m) => hopKim(u) >= m && (m < 35 || !!(u.n.loiKep || u.n.luoiLua || u.n.hopPandora));
const heMay = u => 1 + 0.01 * hopKim(u), uPhao = (tr, u) => tr.vat.filter(v => v.loai === 'uPhao' && v.u === u.ben && !v.het), capS = (u, k) => Math.max(1, u.capC[k] || 0) - 1;
const capR = u => Math.max(1, u.nho.capR || u.capC.s4) - 1, sieu = u => u.dang === 'sieuCo', lai = u => !!u.nho.cu;
/** Mọi chiêu của robot nhân thêm: Hợp Kim, mốc 30, khung nhỏ của Lõi Kép */
const heR = u => heMay(u) * (moc(u, 30) ? 1.25 : 1) * (u.nho.khung > 0 ? 0.4 : 1);

// ---------- bánh răng, Hợp Kim ----------
function roiBanh(tr, u, x, z) {
  const W = tr.bien.w - 0.8, H = tr.bien.h - 0.8; tr.themVat({
    loai: 'banhRang', u: u.ben, x: Math.max(-W, Math.min(W, x)), z: Math.max(-H, Math.min(H, z)), r: 0.35, song: 15, dat: false, buoc(t, v) {
      if (u.mau <= 0 || v.t < 0.25) return; const k = kc(u, v); if (v.hut || (u.n.tuTinh && k < 2.5)) { const s = Math.min(k, (v.hut ? 15 : 8) * DT); if (k > 0.1) { v.x += (u.x - v.x) / k * s; v.z += (u.z - v.z) / k * s; } }
      if (k < (lai(u) ? 1.15 : 0.9)) { v.het = 'nhat'; return themBanh(t, u, 1); } if (!v.hut) for (const d of t.dichs(u)) if (!(d.vang > 0) && kc(d, v) < 0.7) { v.het = 'giam'; return; }
    } });
}
/** Nhận bánh răng từ mọi nguồn: giữ đủ rồi vẫn đếm vào Gia Công */
export function themBanh(tr, u, so) { const T = u.nhoTran; u.mana = Math.min(u.manaMax, u.mana + so); T.rxLe = (T.rxLe || 0) + so; tr.bao('roNhat', { u: u.ben, so }); if (T.rxLe >= 5) { const k = Math.floor(T.rxLe / 5); T.rxLe -= 5 * k; themHK(tr, u, k); } }
export function themHK(tr, u, k) {
  const cu = MOC.map(m => moc(u, m)); u.nhoTran.rxHK = (u.nhoTran.rxHK || 0) + k; tr.bao('roHK', { u: u.ben, so: k, tong: hopKim(u) }); MOC.forEach((m, i) => { if (cu[i] || !moc(u, m)) return; tr.bao('roMoc', { u: u.ben, m });
    if ((m === 10 || m === 30) && u.vo?.rx) { u.vo.mauMax *= 1.25; u.vo.mau *= 1.25; lapBo(u); } });
}

// ---------- khống chế, khóa mục tiêu, Đạn Cường Hóa ----------
/** Mọi choáng của Roxie, ụ, robot lên một người cộng lại không quá 2,5 giây trong 6 giây */
function choangR(tr, u, d, s) { if (!d.nho || tr.mien(d)) return 0; const L = (d.nho.rxCh || []).filter(o => o[0] > tr.t - 6); s = Math.min(s, 2.5 - L.reduce((a, o) => a + o[1], 0)); d.nho.rxCh = L; if (s < 0.05) return 0; L.push([tr.t, s]); tr.choang(d, s); return s; }
function khoaMT(tr, u, d) { const n = u.nho; n.rxLan = (n.rxLan || 0) + 1; n.rxKhoa = (n.rxKhoa || []).filter(o => o.d !== d.ben); n.rxKhoa.push({ d: d.ben, het: tr.t + 4, lan: n.rxLan }); tr.bao('roKhoa', { u: u.ben, d: d.ben }); }
/** Tia năng lượng xuyên mọi thứ, dài 9 đv. Quả thứ tư trở đi trong 1 giây lên một người còn 40% */
function tiaCH(tr, u, p, g, he = 1) {
  const st = (bac(35, 105)[capS(u, 's1')] + 0.35 * u.cs.smpt) * heMay(u) * he * HE_U; tr.bao('roTia', { u: u.ben, x: p.x, z: p.z, huong: g, dai: 9, cao: p === u ? 1 : 0.6 });
  for (const d of tr.quetTrung(u, { x: p.x, z: p.z, g, dai: 9, rong: 0.32 }, st, { quaCot: true }) || []) { const n = d.nho, L = (n.rxTia || []).filter(t => t > tr.t - 1); L.push(tr.t); n.rxTia = L; if (tr.satThuong(u, d, st * (L.length > 3 ? 0.4 : 1), 'phep', { chieu: 'uPhao', huong: g }) && moc(u, 3) && tr.t >= (n.rxTC || 0) && choangR(tr, u, d, 0.4)) n.rxTC = tr.t + 3; }
}

// ---------- ụ súng ----------
function phaU(tr, u, v, vi = 'no') { if (!v.het) v.het = vi; if (!moc(u, 3) || u.mau <= 0) return; tr.bao('roNo', { u: u.ben, x: v.x, z: v.z, r: 2 }); noTron(tr, u, v.x, v.z, 2, (bac(60, 160)[capS(u, 's1')] + 0.3 * u.cs.smpt) * heMay(u), { chieu: 'uPhao' }); }
/** Một nhịp của ụ (kể cả ụ nhỏ đi theo, he 0,6): ưu tiên kẻ bị Khóa Mục Tiêu, mỗi lần khóa bắn một Đạn Cường Hóa khi kẻ đó vào tầm */
function banU(t, u, w) {
  const tam = u.n.nongDai ? 7.5 : 6, n = u.nho, sat = t.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && kc(w, d) - d.r <= tam && t.thay(w, d)); let khoa = null;
  for (const K of n.rxKhoa || []) { const d = sat.find(d => d.ben === K.d); if (!d || K.het < t.t) continue; khoa ??= d; if (w.khoaL?.[K.d] !== K.lan && !w.tia) { (w.khoaL ??= {})[K.d] = K.lan; w.tia = { d, t: 0.15 }; } }
  const d = khoa || sat.filter(d => !t.biChan(w, d)).sort((a, b) => kc(w, a) - kc(w, b))[0]; if (moc(u, 30) && (w.tuTia = (w.tuTia ?? 5) - DT) <= 0 && d && !w.tia) { w.tuTia = 5; w.tia = { d, t: 0.15 }; }
  if (w.tia) { w.g = goc(w, w.tia.d); if ((w.tia.t -= DT) <= 0) { w.giat = t.t; tiaCH(t, u, w, w.g, w.he); w.tia = null; } return; }
  if ((w.ban -= DT) > 0 || !d) return; w.ban = moc(u, 3) ? 1 / 1.35 : 1; w.g = goc(w, d); w.giat = t.t; if (t.biChan(w, d)) return;
  t.banTen(u, { tu: w, loai: 'uPhao', hinh: 'phaoNho', huong: w.g, dich: d, toc: 17, dai: tam + 3, rong: 0.15, st: (bac(10, 30)[capS(u, 's1')] + 0.16 * u.cs.smpt) * heMay(u) * w.he * HE_U, loaiST: 'phep' });
}
export function dungU(tr, u, p) {
  const ds = uPhao(tr, u), het = moc(u, 35), q = trongSan(tr, p, 0.6), mau = (300 + 45 * u.cap + 0.25 * u.cs.smpt) * heMay(u) * (u.n.deVung ? 1.25 : 1);
  if (het && ds.length >= GOP_TU) { const v = ds.sort((a, b) => kc(a, q) - kc(b, q))[0]; v.he += 0.5; v.mauMax += 0.5 * mau; v.mau += 0.5 * mau; v.gop = (v.gop || 0) + 1; tr.bao('roGop', { u: u.ben, x: v.x, z: v.z }); return v; }
  if (!het && ds.length >= SO_U) phaU(tr, u, ds[0]);
  const v = tr.themVat({ loai: 'uPhao', u: u.ben, x: q.x, z: q.z, g: u.g, r: 0.45, mauMax: mau, giap: 20, song: het ? 0 : 20, ban: 0.55, he: 1, buoc(t, w) { if (u.mau <= 0) return void (w.het = 'tan'); if (w.t > 0.4) banU(t, u, w); }, vo(t, w, vi) { if (vi !== 'rot') phaU(t, u, w, 'vo'); }, tan(t, w) { phaU(t, u, w, 'tan'); } }); if (tr.chamVat(v)) tr.nhich(v, 0, 0); return v;
}
/** Mốc 15: ụ nhỏ lon ton theo sau, bắn 60%, không ai phá được */
const uTheo = (tr, u) => tr.themVat({ loai: 'uTheo', u: u.ben, x: u.x - Math.sin(u.g), z: u.z - Math.cos(u.g), g: u.g, r: 0.25, dat: false, ban: 1, he: 0.6, buoc(t, w) { if (u.mau <= 0 || !moc(u, 15)) return void (w.het = 'tan'); const p = diem(u, u.g + 2.4, 1.15), k = kc(w, p); if (k > 0.05) { const s = Math.min(k, (k > 4 ? 14 : 2.6 + k * 2.2) * DT), h = goc(w, p); w.x += Math.sin(h) * s; w.z += Math.cos(h) * s; } banU(t, u, w); } });

// ---------- boom ----------
/** Boom bay vòng cung tới p rồi nổ. con: còn nổ mấy lần (mốc 30 nảy thêm hai), he: phần sát thương; lần nảy không choáng, không đẩy nhưng vẫn khóa mục tiêu */
function nemBoom(tr, u, tu, p, { con = 1, he = 1, h, chinh = true, nho = false }) {
  const giay = 0.26 + 0.035 * kc(tu, p), r = nho ? 1.4 : moc(u, 5) ? 2.8 : 2; baoVung(tr, u, p, r, giay, 1.6);
  tr.themVat({ loai: 'boomKM', u: u.ben, x: tu.x, z: tu.z, tu: { x: tu.x, z: tu.z }, den: p, r: 0.2, nho, song: giay, dat: false, buoc(t, v) { const q = Math.min(1, v.t / giay); v.x = v.tu.x + (p.x - v.tu.x) * q; v.z = v.tu.z + (p.z - v.tu.z) * q; }, tan(t) {
    if (u.mau <= 0) return; t.bao('roNo', { u: u.ben, x: p.x, z: p.z, r, boom: true }); const st = (bac(70, 200)[capS(u, 's2')] + 0.5 * u.cs.smpt) * he;
    noTron(t, u, p.x, p.z, r, st, { chieu: 's2', day: chinh ? 1.5 : 0, sau: d => { if (d.chanLuc === t.t) return; if (chinh) choangR(t, u, d, 0.6); if (nho) return; khoaMT(t, u, d); if (moc(u, 15)) { t.giamThu(d, 'rxBoom', 0.25, 0.25, 4); u.nho.rxDon = true; } } });
    if (moc(u, 5) && !nho) vungCham(t, u, p, { loai: 'dauRX', r, giay: 3, m: 0.4 }); if (con > 1) nemBoom(t, u, p, trongSan(t, diem(p, h, 2.5)), { con: con - 1, he: 0.6, h, chinh: false });
  } });
}

// ---------- T-Zero, Siêu Chiến Cơ ----------
const RB = { mau: [900, 1400, 1900], thu: [60, 80, 100], dam: [50, 80, 110], gat: [8, 12, 16], no: [200, 300, 400], ten: [80, 120, 160] };
const mauRobot = u => (RB.mau[capR(u)] + 0.7 * u.cs.smpt) * heMay(u) * (moc(u, 10) ? 1.25 : 1) * (moc(u, 30) ? 1.25 : 1) * (u.n.bocThep ? 1.15 : 1) * (sieu(u) ? 1.4 : 1);
function boRobot(u) {
  const R = heR(u), C = (ds, k) => ({ loai: 'phep', mana: 0, st: ds.map(x => x * R), smpt: k * R }), m10 = moc(u, 10), p = { kieu: 'tuHuy', ten: 'Tự Hủy', phim: 'Shift', hoi: [8], mana: 0, tung: 0.3, thu: 0.1, tuThan: true };
  if (sieu(u)) return {
    s1: { kieu: 'scRaiTham', ten: 'Rải Thảm', phim: 'Q', hoi: [5], tung: 0.15, dai: 7, toc: 11, rong: 0.6, r: 1.5, luotDi: true, thu: 0.1, ...C([60, 95, 130], 0.2) }, s2: { kieu: 'scBaoTL', ten: 'Bão Tên Lửa', phim: 'E', hoi: [7], tung: 0.2, tam: 11, so: 8, tuThan: true, thu: 0.15, di: 0.7, ...C([40, 60, 80], 0.12) },
    s3: { kieu: 'scTangLuc', ten: 'Tăng Lực', phim: 'F', hoi: [6], tung: 0.1, dai: 7, toc: 20, rong: 0.6, luotDi: true, thu: 0.1, ...C([60, 95, 130], 0.2) }, s4: { kieu: 'scVeTinh', ten: 'Pháo Vệ Tinh', phim: 'R', hoi: [1], tung: 0.25, dai: 10, rong: 1.25, thu: 0.2, bao: 1.2, ...C([500, 750, 1000], 1.5) }, p };
  return {
    s1: { kieu: 'tzLua', ten: m10 ? 'Vòng Lửa' : 'Phun Lửa', phim: 'Q', hoi: [5], tung: 0.22, tam: m10 ? 3.2 : 4, goc: m10 ? 360 : 70, giay: 1, thu: 0.15, di: 0.6, tuThan: m10, ...C([110, 170, 230], 0.45) }, s2: { kieu: 'tzTenLua', ten: 'Tên Lửa Vai', phim: 'E', hoi: [7], tung: 0.25, xa: 8, vungXa: 2.5, so: m10 ? 5 : 3, thu: 0.2, ...C([50, 80, 110], 0.2) },
    s3: { kieu: 'tzHuc', ten: 'Húc', phim: 'F', hoi: [8], tung: 0.25, dai: 4, rong: 0.7, toc: 15, day: 2.5, luotDi: true, thu: 0.25, ...C([80, 130, 180], 0.35) }, s4: { ...u.nho.cu.chieu.s4 }, p };
}
function lapBo(u) {
  const S = sieu(u), gat = S || moc(u, 10); u.gt.chieu = boRobot(u); u.gt.danh = gat ? { tung: 0.02, thu: 0.02, xa: true, tocDan: 26, loai: 'phep' } : { tung: 0.3, thu: 0.3, xa: false, loai: 'phep' };
  u.cs.tam = gat ? 6 : 2.2; u.cs.tocDanh = gat ? 2 : 1 / 1.3; u.cs.tocChay = S ? 4.2 : 3.2;
}
function vaoRobot(tr, u) {
  const n = u.nho; if (n.cu) return; if (n.rxXa) { n.rxXa = false; u.cs.tam -= 3; } tr.giaiKC(u); u.dots = {}; n.capR = Math.max(1, u.capC.s4); n.khung = 0; n.nhiet = 0; n.gatHet = 0; n.gatDem = 0; n.mauLen = u.mau; n.giao = tr.t; n.may = { ten: 4, xung: 9, u: 5 };
  n.cu = { chieu: u.gt.chieu, danh: u.gt.danh, tam: u.cs.tam, toc: u.cs.tocChay, nhip: u.cs.tocDanh, capC: u.capC, hoi: { ...u.hoi }, luot: u.luot, thoat: u.gt.thoat, luc: tr.t }; u.luot = {}; u.gt.thoat = null; u.dang = moc(u, 40) ? 'sieuCo' : 'tzero'; n.veTinh = sieu(u) ? 1 : 0;
  u.capC = { s1: n.capR, s2: n.capR, s3: n.capR, s4: n.capR, p: 1 }; lapBo(u); Object.assign(u.hoi, { danh: 0.3, s1: 0.3, s2: 0.5, s3: 0.8, p: 1, s4: 1 }); lapVo(u, mauRobot(u)); tr.bao('doiBo', { u: u.ben, dang: u.dang }); tr.bao('roLen', { u: u.ben, gia: Math.round(giaMau(u) * n.mauLen) });
}
function lapVo(u, m) { const t = RB.thu[capR(u)]; u.vo = { rx: true, mau: m, mauMax: m, giap: t, khang: t, khangDay: 0.4, rot: !sieu(u), no: (t2, w, roi) => raRobot(t2, w, { roi: !!roi }) }; u.nho.voCu = m; }
const giaMau = u => u.n.gheEm ? 0.6 : 0.8;
/** Robot nổ. roi: rớt vực, không nổ. he: Tự Hủy 1,5. im: cất robot êm, không trả giá (Đấu Tập) */
function raRobot(tr, u, { roi = false, he = 1, im = false } = {}) {
  const n = u.nho, c = n.cu; if (!c) return; const x = u.x, z = u.z, st = (RB.no[capR(u)] + 0.55 * u.cs.smpt) * heR(u) * he, no = () => { tr.bao('roNoLon', { u: u.ben, x, z, r: 3.5 }); noTron(tr, u, x, z, 3.5, st, { chieu: 'p' }); };
  if (!roi && !im && u.n.loiKep && !(n.khung > 0)) { no(); n.khung = 5; u.phong = 0.7; lapBo(u); lapVo(u, 0.3 * mauRobot(u)); tr.bao('roKhung', { u: u.ben }); return; }                       // Lõi Kép: còn khung nhỏ chạy thêm 5 giây rồi mới trả giá
  const qua = tr.t - c.luc; n.cu = null; n.khung = 0; u.vo = null; u.dang = null; u.phong = 1; u.gay = null; u.bay = null; u.khongDay = false; u.xuyen = false; tr.giaiKC(u); u.gt.chieu = c.chieu; u.gt.danh = c.danh; u.gt.thoat = c.thoat; u.cs.tam = c.tam; u.cs.tocChay = c.toc; u.cs.tocDanh = c.nhip; u.capC = c.capC; u.luot = c.luot;
  for (const k of ['s1', 's2', 's3', 'p']) { u.hoi[k] = Math.max(0, (c.hoi[k] || 0) - qua); const L = u.luot[k]; if (L) { L.t -= qua; while (L.n < L.max && L.t <= 0) { L.n++; L.t += tr.hoiCua(u, k); } if (L.n >= L.max) L.t = 0; u.hoi[k] = L.n > 0 ? 0 : L.t; } } u.hoi.s4 = tr.hoiCua(u, 's4'); u.hoi.danh = 0.3;
  tr.bao('doiBo', { u: u.ben, dang: null }); if (im) return; u.mienST = Math.max(u.mienST, 0.5);
  if (!roi) { no(); const p = trongSan(tr, u, 0.7); u.x = p.x; u.z = p.z; tr.luot(u, goc(tr.dich(u), u), 3); const q = trongSan(tr, u, 0.6); u.x = q.x; u.z = q.z; tr.bao('roBatRa', { u: u.ben, x, z, x1: u.x, z1: u.z }); }
  u.mau = Math.max(1, Math.min(u.mau, u.mau - giaMau(u) * n.mauLen)); u.cham.push({ m: 0.4, t: 3, tuMinh: true }); tr.suyYeu(u, 3, true); tr.bao('roTraGia', { u: u.ben, v: Math.round(giaMau(u) * n.mauLen) });
}
/** Mỗi bước lúc ngồi trong máy: Gatling và nhiệt, máy tự bắn (mốc 25, 30), Bảo Trì */
function trongMay(tr, u, d) {
  const n = u.nho, S = sieu(u), M = n.may, V = u.vo; if (S) { u.vuot = tr.t + 0.1; u.khongDay = true; if (!(n.veTinh > 0)) u.hoi.s4 = Math.max(u.hoi.s4, 1); } else u.hoi.s4 = Math.max(u.hoi.s4, 1);
  if (V.mau < n.voCu - 0.5) n.giao = tr.t; if (u.n.baoTri && tr.t - n.giao > 3 && !(n.khung > 0)) V.mau = Math.min(V.mauMax, V.mau + 0.03 * V.mauMax * DT); n.voCu = V.mau; if (n.khung > 0 && (n.khung -= DT) <= 0) { n.khung = 1e-6; return raRobot(tr, u); }
  const bia = n.gatD, dang = tr.t < n.gatHet && bia && bia.mau > 0 && !(bia.vang > 0) && !bia.het && !u.choang; n.nhiet = S ? 1 : Math.max(0, Math.min(1, n.nhiet + (dang ? DT / 3 : -DT / 1.5)));
  if (dang) { u.g = u.gay && u.gay.ten !== 'danh' ? u.g : xoayToi(u.g, goc(u, bia), 12 * DT); n.gatDem += 8 * (1 + 0.6 * n.nhiet) * DT; while (n.gatDem >= 1) { n.gatDem--; const nong = n.nhiet >= 0.999; tr.banTen(u, { loai: 'gatling', hinh: S ? 'danGatDoi' : nong ? 'danGatNong' : 'danGat', huong: goc(u, bia) + (tr.rnd() - 0.5) * 0.12, toc: 27, dai: 7.4, rong: 0.14, st: (RB.gat[capR(u)] + 0.04 * u.cs.smpt) * heR(u) * (S ? 2 : 1), loaiST: 'phep', khiTrung(t, _, e) { if (nong) t.dot(u, e, 'gatlingRX', 0.02 * e.mauMax, 1, 'phep'); } }); } }
  if (d.mau <= 0) return;
  if (moc(u, 25)) { if ((M.ten -= DT) <= 0 && kc(u, d) < 13 && tr.thay(u, d)) { M.ten = 4; banTL(tr, u, d, (RB.ten[capR(u)] + 0.3 * u.cs.smpt) * heR(u), 0.5); } if ((M.xung -= DT) <= 0 && kc(u, d) < 3.2) { M.xung = 9; tr.bao('roXung', { u: u.ben, x: u.x, z: u.z, r: 3 }); for (const e of tr.quetTrung(u, { x: u.x, z: u.z, r: 3 }, 0, { quaCot: true, vat: false }) || []) choangR(tr, u, e, 0.5); } }
  if (moc(u, 30) && (M.u -= DT) <= 0) { M.u = 5; const g = tr.rnd() * 6.283, p = trongSan(tr, diem(d, g, 2.5 + tr.rnd() * 2), 0.8); dungU(tr, u, p); tr.bao('roDungU', { u: u.ben, x: p.x, z: p.z, roi: true }); }
}
/** Tên lửa dò tìm: bay chậm, bám người, bị cột chặn */
const banTL = (tr, u, d, st, lech = 0) => tr.banTen(u, { loai: 'tenLuaRX', hinh: 'tenLuaRX', huong: goc(u, d) + lech, dich: d, toc: 10, dai: 18, rong: 0.22, st, loaiST: 'phep' });
/** Một quả rơi từ trời xuống p sau `giay` giây. dem: sổ chung đếm số quả một người đã ăn */
function quaRoi(tr, u, p, { giay, r, st, chieu, tran = 9, dem = {}, cham, hinh = 'tenLua' }) {
  tr.themVat({ loai: 'quaRoiRX', u: u.ben, x: p.x, z: p.z, r: 0.2, nguy: r + 0.2, nguyNang: 1.2, R: r, hinhQ: hinh, song: giay, dat: false, tan(t) { t.bao('roNo', { u: u.ben, x: p.x, z: p.z, r, nhe: true }); for (const d of t.quetTrung(u, { x: p.x, z: p.z, r }, st, { quaCot: true }) || []) { if ((dem[d.ben] = (dem[d.ben] || 0) + 1) > tran) continue; if (t.satThuong(u, d, st, 'phep', { chieu, huong: goc(p, d) }) && cham) t.lamCham(d, ...cham); } } });
}
/** Lưới Lửa: hai ụ cách nhau dưới 5 đv nối dây điện */
function luoiLua(tr, u) {
  const n = u.nho; if ((n.dayT = (n.dayT || 0) - DT) > 0) return; n.dayT = 0.1; n.dayN = ((n.dayN || 0) + 1) % 4; const ds = uPhao(tr, u), st = (60 + 10 * u.cap + 0.25 * u.cs.smpt) * heMay(u);
  for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) { const a = ds[i], b = ds[j], k = kc(a, b); if (k > 5 || k < 0.3) continue; if (!n.dayN) tr.bao('roDay', { u: u.ben, x: a.x, z: a.z, x1: b.x, z1: b.z }); for (const d of tr.quetTrung(u, { x: a.x, z: a.z, g: goc(a, b), dai: k, rong: 0.25 }, 0, { quaCot: true, vat: false }) || []) if (tr.t >= (d.nho.rxDay || 0)) { d.nho.rxDay = tr.t + 1.5; if (tr.satThuong(u, d, st, 'phep', { chieu: 'uPhao', huong: goc(a, b) })) tr.lamCham(d, 0.3, 1); } }
}
/** Đấu Tập: chỉnh số Hợp Kim rồi gọi máy */
const tapHK = v => (tr, u) => { u.nhoTran.rxHK = 0; themHK(tr, u, v); if (v >= 35 && !moc(u, 35)) { u.n.luoiLua = true; tr.bao('roMoc', { u: u.ben, m: v }); } u.mana = u.manaMax; };
const tapGoi = v => (tr, u) => { if (lai(u)) { const cung = sieu(u) === !!v; raRobot(tr, u, { im: true }); if (cung) return; } if (v) tapHK(v)(tr, u); u.capC.s4 = Math.max(1, u.capC.s4); tr.bao('roDap', { u: u.ben, x: u.x, z: u.z, r: 3 }); vaoRobot(tr, u); };

export default {
  id: 'roxie',
  tap: [{ ten: 'Ngồi lái T-Zero', hinh: '🤖', dang: u => u.dang === 'tzero', lam: tapGoi(0) }, { ten: 'Siêu Chiến Cơ', hinh: '🚀', dang: u => u.dang === 'sieuCo', lam: tapGoi(40) }, { ten: '0 Hợp Kim', hinh: '🔩', lam: tapHK(0) }, { ten: '10 Hợp Kim', hinh: '🔧', lam: tapHK(10) }, { ten: '20 Hợp Kim', hinh: '⚙️', lam: tapHK(20) }, { ten: '30 Hợp Kim', hinh: '🛠️', lam: tapHK(30) }, { ten: '40 Hợp Kim', hinh: '🏆', lam: tapHK(40) }],      // nút ở Đấu Tập
  so: {
    ten: 'Roxie', mau: 0xffb030, nl: { ten: 'Bánh Răng', mau: '#ffb030', vach: [0.3] },
    chiso: { mau: [1400, 165], smvl: [58, 3], giap: [28, 3.9], khang: [30, 1.5], tocDanh: [0.63, 1.5], tocChay: 3.35, tam: 5, mana: [10, 0], hoiNL: 0, nlDau: 3 },
    danh: { tung: 0.22, thu: 0.24, xa: true, tocDan: 18 }, noiTai: { ten: 'Bánh Răng Cơ Giới' }, uuTien: ['s1', 's2', 's3'], thoat: 's3',
    chieu: {
      s1: { kieu: 'datU', ten: 'Đặt Ụ Súng', phim: 'Q', loai: 'phep', luot: 3, hoi: bac(10, 7), mana: 1, tung: 0.12, xa: 4, tuThan: true, thu: 0.12, di: 0.8 },
      s2: { kieu: 'boomKhoa', ten: 'Boom Khóa Mục Tiêu', phim: 'E', loai: 'phep', hoi: bac(11, 8), mana: 0, tung: 0.15, xa: 7, vungXa: 2, st: bac(70, 200), smpt: 0.5, choang: 0.6, day: 1.5, thu: 0.15, di: 0.5 },
      s3: { kieu: 'batNgo', ten: 'Bất Ngờ Chưa', phim: 'F', loai: 'phep', hoi: bac(14, 10), mana: 0, tung: 0.05, lui: 3, bay: 0.32, tam: 2, st: bac(80, 240), smpt: 0.4, choang: 0.7, thu: 0.15, tuThan: true },
      s4: { kieu: 'goiTZ', ten: 'Thiết Vệ T-Zero', phim: 'R', loai: 'phep', hoi: [70, 60, 50], mana: 3, tung: 0.6, st: [200, 300, 400], smpt: 0.7, vungXa: 3, day: 2, thu: 0.2, tuThan: true, liLuc: true },
      p: { kieu: 'namCham', ten: 'Nam Châm', phim: 'Shift', hoi: [8], mana: 0, tung: 0.12, vungR: 6, thu: 0.1, di: 0.9, tuThan: true },
    },
  },
  dauDich: (tr, u, d) => { const o = u.nho.rxKhoa?.find(o => o.d === d.ben && o.het > tr.t); return o ? [{ hinh: 'khoaRX', con: o.het - tr.t }] : []; },
  tn: u => [{ chu: String(hopKim(u)), mau: '#2f8fd8' }, { n: Math.floor(u.nhoTran.rxLe || 0), max: 5, mau: '#8fd8ff' }],
  duTN(u) { u.mana = Math.max(u.mana, 5); },
  dau(u) {
    const T = u.nhoTran; if (T.rxHK === undefined) T.rxHK = Math.round(Math.max(0, u.cap - 3) * 10 / 3); else T.rxHK += 2;                     // trận lẻ cấp cao thì coi như đã đánh các hiệp trước; từ hiệp 2 của trận thật thì +2
    Object.assign(u.nho, { roi: ROI, capR: 0, cu: null, khung: 0, rxKhoa: [], rxDon: false, rxXa: false, trungB: 0 }); u.manaMax = u.n.tuiDo ? 14 : 10; u.mana = 3;
  },
  duoc(tr, u, k) { if (lai(u)) return k === 's4' ? sieu(u) && u.nho.veTinh > 0 : true; return true; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, d = tr.dich(u); n.roi = (n.roi ?? ROI) - DT; if (n.roi <= 0) { n.roi = ROI; const g = tr.rnd() * 6.283, k = 1.2 + tr.rnd() * 1.8; roiBanh(tr, u, u.x + Math.sin(g) * k, u.z + Math.cos(g) * k); }
      if (n.bCu !== u.mana) { n.bCu = u.mana; n.nhanh ??= { m: 0, t: 1e9 }; n.nhanh.m = 0.01 * u.mana; if (!u.nhanh.includes(n.nhanh)) u.nhanh.push(n.nhanh); u.nhanhDanh.banhRang = { m: 0.02 * u.mana, het: 1e9 }; }
      const L = n.cu?.luot || u.luot, C = n.cu?.chieu || u.gt.chieu; if (!u.vai) for (const [k, m] of [['s3', 30], ['s2', 35]]) if (moc(u, m) && !L[k]) { L[k] = { n: 1, max: 3, t: tr.hoiCua(u, k), nghi: 0 }; C[k] = { ...C[k], luot: 3 }; }
      if (moc(u, 15) && !(n.theo && !n.theo.het)) n.theo = uTheo(tr, u); if (u.n.luoiLua) luoiLua(tr, u); if (u.vo?.rx) trongMay(tr, u, d);
    },
    congST: (tr, u, d, { chieu }) => 0.015 * u.mana + (chieu in u.gt.chieu ? 0.008 * hopKim(u) : 0),
    trungChieu(tr, u, d) { const n = u.nho; if (d.cs && !d.loai && tr.t >= (n.trungB || 0)) { n.trungB = tr.t + 1; themBanh(tr, u, 1); } },
    daGay(tr, u, d) { u.nho.giao = tr.t; if (d.mau <= 0 && d !== u && d.cs && !d.nho.rxDaDem) { d.nho.rxDaDem = true; themBanh(tr, u, 5); } },
    danh(tr, u, d, o) { if (u.vo?.rx) { o.st = (RB.dam[capR(u)] + 0.25 * u.cs.smpt) * heR(u); tr.bao('tzDam', { u: u.ben, x: u.x, z: u.z, huong: u.g, trung: true }); } },
  },
  /** Gatling: mỗi lần "đánh" là giữ cò thêm nửa giây, đạn do trongMay bắn. Ngoài máy: sau Boom (mốc 15) đòn kế là Đạn Cường Hóa */
  banDanh(tr, u, g, d) {
    const n = u.nho; if (u.vo?.rx && u.gt.danh.xa) { if (g.khoa) { n.gatHet = tr.t + 0.56; n.gatD = d; } return true; } if (u.vo?.rx) return false;
    if (u.n.suaTaiCho) for (const v of tr.vat) if (v.loai === 'uPhao' && v.u === u.ben && !v.het && v.mau < v.mauMax && kc(u, v) < u.cs.tam) { v.mau = Math.min(v.mauMax, v.mau + 0.15 * v.mauMax); tr.bao('roSua', { u: u.ben, x: v.x, z: v.z }); break; }
    const xa = n.rxXa; if (xa) { n.rxXa = false; u.cs.tam -= 3; } if (n.rxDon) { n.rxDon = false; u.g = g.khoa ? goc(u, d) : u.g; tiaCH(tr, u, u, u.g); return true; }
    if (xa) { tr.banTen(u, { loai: 'thuong', st: u.cs.smvl, huong: g.khoa ? goc(u, d) : u.g, dich: g.khoa && !(d.tang > 0) ? d : null, toc: 22, dai: 13, rong: 0.12 }); return true; } return false;
  },
  kieu: {
    datU(tr, u, g) { if (!hetDa(g)) return; const p = diemNgam(tr, u, g, 0.9); dungU(tr, u, p); tr.bao('roDungU', { u: u.ben, x: p.x, z: p.z }); tr.thuChieu(u, g); },
    boomKhoa(tr, u, g, y) { if (g.pha === 'tung' && y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 10 * DT); if (!hetDa(g)) return; const p = diemNgam(tr, u, g, 0.8); nemBoom(tr, u, u, p, { con: moc(u, 30) ? 3 : 1, h: u.g }); tr.thuChieu(u, g); },
    batNgo(tr, u, g) {
      const c = g.c, n = u.nho; if (hetDa(g)) {
        g.pha = 'nhay'; g.t = 0; const x = u.x, z = u.z, h = u.g, st = tr.stChieu(u, 's3'); tr.bao('nhay', { u: u.ben, huong: u.g });
        tr.themVat({ loai: 'hopQua', u: u.ben, x, z, r: 0.4, nguy: c.tam, song: 0.4, dat: false, tan(t) { if (u.mau <= 0) return; t.bao('roNo', { u: u.ben, x, z, r: c.tam, qua: true }); noTron(t, u, x, z, c.tam, st, { chieu: 's3', sau: d => choangR(t, u, d, c.choang) }); if (moc(u, 35)) dungU(t, u, { x, z }); if (u.n.hopPandora) for (const l of [-1.9, 0, 1.9]) nemBoom(t, u, { x, z }, trongSan(t, diem({ x, z }, h + l, 2)), { he: 0.4, chinh: false, nho: true, h }); } });
        if (moc(u, 8)) { tr.giaiKC(u); u.mienKC = Math.max(u.mienKC, 1); tr.taoKhien(u, bac(60, 160)[capS(u, 's3')] + 0.35 * u.cs.smpt + 6 * hopKim(u), 3); tr.anThan(u, 1); } if (moc(u, 20)) { u.nhanh.push({ m: 0.35, t: 2.5 }); if (!n.rxXa) { n.rxXa = true; u.cs.tam += 3; } }
      }
      if (g.pha !== 'nhay') return; const s = c.lui * DT / c.bay; tr.nhich(u, -Math.sin(u.g) * s, -Math.cos(u.g) * s); if (g.t >= c.bay) { tr.bao('dapDat', { u: u.ben }); tr.thuChieu(u, g); }
    },
    namCham(tr, u, g) { if (!hetDa(g)) return; let k = 0; for (const v of tr.vat) if (v.loai === 'banhRang' && v.u === u.ben && !v.het && kc(u, v) < g.c.vungR) { v.hut = true; k++; } tr.bao('roHut', { u: u.ben, r: g.c.vungR, so: k }); tr.thuChieu(u, g); },
    goiTZ(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c; u.no = 1.5; tr.bao('roGoi', { u: u.ben, sieu: moc(u, 40) }); tr.bao('roDap', { u: u.ben, x: u.x, z: u.z, r: c.vungXa }); noTron(tr, u, u.x, u.z, c.vungXa, tr.stChieu(u, 's4'), { chieu: 's4', day: c.day }); tr.thuChieu(u, g); if (u.mau > 0) vaoRobot(tr, u);
    },
    // --- lúc ngồi trong T-Zero ---
    tuHuy(tr, u, g) { if (hetDa(g)) { u.gay = null; raRobot(tr, u, { he: 1.5 }); } },
    tzLua(tr, u, g, y) {
      const c = g.c, tron = c.goc >= 360; if (y.ngam !== undefined && g.pha !== 'thu' && !tron) u.g = xoayToi(u.g, y.ngam, 3 * DT); if (hetDa(g)) { g.pha = 'phun'; g.t = 0; g.n = 0; } if (g.pha !== 'phun') return;
      if (g.n < 4 && g.t >= g.n * 0.25) { g.n++; tr.bao('tzLua', { u: u.ben, x: u.x, z: u.z, huong: u.g, tron }); quat(tr, u, g, tron ? { x: u.x, z: u.z, r: c.tam } : vung(u, { tam: c.tam, goc: c.goc }), { he: 0.25 }); } if (g.t >= c.giay) tr.thuChieu(u, g);
    },
    tzTenLua(tr, u, g) { if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g, 1), st = tr.stChieu(u, 's2'); tr.bao('roPhong', { u: u.ben, so: c.so }); for (let i = 0; i < c.so; i++) { const a = i * 2.4 + tr.rnd(), l = i ? 0.7 + tr.rnd() * 0.7 : 0; quaRoi(tr, u, trongSan(tr, diem(p, a, l)), { giay: 0.6 + i * 0.13, r: 1.3, st, chieu: 's2', cham: [0.3, 1] }); } tr.thuChieu(u, g); },
    tzHuc(tr, u, g) {
      if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('tzHuc', { u: u.ben, x: u.x, z: u.z, huong: u.g }); }
      if (g.pha === 'lao' && luotQua(tr, u, g, { ...g.c, dung: true }, d => { tr.bao('tzTrung', { u: u.ben, x: d.x, z: d.z, huong: u.g }); if (tr.gay(u, d, 's3', u.g)) { tr.day(d, u.g, g.c.day, u); if (moc(u, 10)) choangR(tr, u, d, 0.5); } })) tr.thuChieu(u, g);
    },
    // --- Siêu Chiến Cơ ---
    scRaiTham(tr, u, g) {
      const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.n = 0; g.dem = {}; g.st = tr.stChieu(u, 's1'); tr.bao('scBay', { u: u.ben, x: u.x, z: u.z, huong: u.g }); } if (g.pha !== 'lao') return; const xong = luotQua(tr, u, g, { ...g.c, rong: -9 });
      while (g.n < 6 && (g.di >= (g.n + 0.5) * c.dai / 6 || xong)) { g.n++; const p = trongSan(tr, diem(u, u.g, xong ? (g.n - 6) * 0.2 : 0), 0.2); quaRoi(tr, u, p, { giay: 0.42, r: c.r, st: g.st, chieu: 's1', tran: 3, dem: g.dem, hinh: 'boom' }); } if (xong) tr.thuChieu(u, g);
    },
    scBaoTL(tr, u, g) { if (!hetDa(g)) return; const c = g.c, ds = tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && tr.thay(u, d)), st = tr.stChieu(u, 's2'); tr.bao('roPhong', { u: u.ben, so: c.so }); if (ds.length) for (let i = 0; i < c.so; i++) banTL(tr, u, ds[i % ds.length], st, (i - 3.5) * 0.3); tr.thuChieu(u, g); },
    scTangLuc(tr, u, g) {
      const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.n = 0; tr.bao('scBay', { u: u.ben, x: u.x, z: u.z, huong: u.g, nhanh: true }); } if (g.pha !== 'lao') return; const xong = luotQua(tr, u, g, c, d => tr.gay(u, d, 's3', u.g));
      while (g.n < 5 && g.di >= g.n * 1.5) { g.n++; vungCham(tr, u, { x: u.x, z: u.z }, { loai: 'luaPhanLuc', r: 0.95, giay: 2, m: 0.4, them: (t, d) => t.dot(u, d, 'phanLucRX', (20 + 8 * u.nho.capR + 0.08 * u.cs.smpt) * heR(u), 0.6, 'phep') }); } if (xong) tr.thuChieu(u, g);
    },
    /** Tia trắng từ trời quét dọc 10 đv sau 1,2 giây báo trước; mỗi người trúng một lần */
    scVeTinh(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, h = u.g, a = { x: u.x, z: u.z }, st = tr.stChieu(u, 's4'), b = diem(a, h, c.dai), da = {}; u.nho.veTinh = 0; nguyDoan(tr, u, [a.x, a.z, b.x, b.z], c.rong, c.bao + 0.8, 2.4);
      tr.themVat({ loai: 'phaoVeTinh', u: u.ben, x: a.x, z: a.z, huong: h, dai: c.dai, R: c.rong, bao: c.bao, song: c.bao + 0.8, dat: false, buoc(t, v) { const q = (v.t - c.bao) / 0.75; if (q < 0) return; const p = diem(a, h, Math.min(1, q) * c.dai); v.tx = p.x; v.tz = p.z; for (const d of t.quetTrung(u, { x: p.x, z: p.z, r: c.rong }, st * 0.1, { quaCot: true }) || []) if (!da[d.ben]) { da[d.ben] = 1; t.satThuong(u, d, st, 'phep', { chieu: 's4', huong: h }); t.bao('roVeTinhTrung', { u: u.ben, d: d.ben, x: d.x, z: d.z }); } } }); tr.bao('roNham', { u: u.ben }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'bocThep', ten: 'Bọc Thép', mota: 'Robot +15% máu' }, { id: 'deVung', ten: 'Đế Vững', mota: 'Ụ +25% máu' }, { id: 'tuTinh', ten: 'Từ Tính', mota: 'Nhặt bánh răng từ 2,5 đv' }],
    6: [{ id: 'baoTri', ten: 'Bảo Trì', mota: 'Đứng ngoài giao tranh 3s, robot hồi 3% máu mỗi giây' }, { id: 'nongDai', ten: 'Nòng Dài', mota: 'Tầm bắn của ụ 6 → 7,5 đv' }, { id: 'kipNhanh', ten: 'Kíp Nhanh', mota: 'Boom Khóa Mục Tiêu giảm 2s hồi', ap(u) { const c = u.gt.chieu.s2; c.hoi = c.hoi.map(x => x - 2); } }],
    9: [{ id: 'gheEm', ten: 'Ghế Phóng Êm', mota: 'Robot nổ thì mất 60% máu lúc lên thay vì 80%' }, { id: 'suaTaiCho', ten: 'Sửa Tại Chỗ', mota: 'Mỗi đòn đánh thường sửa 15% máu một ụ trong tầm' }, { id: 'tuiDo', ten: 'Túi Đồ Nghề', mota: 'Giữ tối đa 14 bánh răng thay vì 10' }],
    12: [{ id: 'loiKep', ten: 'Lõi Kép', mota: 'Robot nổ xong còn khung nhỏ chạy thêm 5s, 40% sát thương, rồi mới trả giá. Mở mốc 35, 40' }, { id: 'luoiLua', ten: 'Lưới Lửa', mota: 'Hai ụ cách nhau dưới 5 đv nối dây điện: 60 +10/cấp +25% SMPT, chậm 30%. Mở mốc 35, 40' }, { id: 'hopPandora', ten: 'Hộp Pandora', mota: 'Hộp quà bắn ra 3 boom nhỏ, mỗi quả 40% Boom Khóa Mục Tiêu. Mở mốc 35, 40' }],
  },
  lenh: { ten: 'Gọi T-Zero!', hinh: '🤖', chieu: 's4', mota: 'Gọi robot ngay khi đủ 3 bánh răng' },
  may: { loi: ['canBang', 'thaDieu', 'canBang'], phep: ['kietSuc', 'tocBien'], nhanh: { 3: [1, 0], 6: [1, 0], 9: [0, 1], 12: [1, 0] } },
  /** Gặp Roxie: bị khóa mục tiêu thì chạy ra khỏi tầm ụ; vừa rơi khỏi robot thì dồn vào */
  gap(tran, u, d, m, y, di) {
    if (u.gay && u.gay.ten !== 'danh') return; const K = d.nho.rxKhoa?.find(o => o.d === u.ben && o.het > tran.t + 0.4), us = K && uPhao(tran, d).filter(v => kc(u, v) < 6.4 && v.khoaL?.[u.ben] !== K.lan); if (us?.length > 1 && m.loi !== 'laoVao') { const v = us[0], h = goc(v, u); return void Object.assign(y, { mx: Math.sin(h), mz: Math.cos(h) }); }
    if (d.dang === 'sieuCo' && !u.gt.danh.xa && u.mau < 0.6 * u.mauMax && !(d.vo?.mau < 0.25 * d.vo?.mauMax)) Object.assign(y, di(tran, u, d, m, { cuLy: 7, vong: m.vong }));
  },
  nghi: nghiChung({
    vong: true, canChien: o => !!o.u.vo?.rx && !o.u.gt.danh.xa, neKhien: 4, cuLy: o => o.u.vo?.rx ? (o.u.gt.danh.xa ? 5 : 1.5) : o.u.suy?.het > o.tran.t ? 6.2 : 4.9,
    toi(o) { const { u, tran, d, k } = o; let v = null, x = 5; for (const b of tran.vat) if (b.loai === 'banhRang' && b.u === u.ben) { const l = kc(b, u) - (kc(b, d) - 3) * 0.3; if (l < x && kc(b, d) > (o.sat && !u.vo ? 2.6 : 1.5) && !(tran.san.vuc && Math.min(tran.bien.w - Math.abs(b.x), tran.bien.h - Math.abs(b.z)) < 1.1)) { x = l; v = b; } } return v && (u.vo?.rx ? kc(v, u) < 2.5 && u.gt.danh.xa : !o.sat || k > 2.8) ? v : null; },
    giuXa: o => o.u.vo?.rx ? null : o.co('s3') && o.k < 3 ? 's3' : null,
    chon(o) {
      const { u, d, k, mep, co, tran } = o, n = u.nho;
      if (u.vo?.rx) {
        const V = u.vo.mau / u.vo.mauMax; if (co('p') && V < 0.15 && k < 3.2 && !(n.khung > 0)) return 'p';
        if (sieu(u)) { if (co('s4') && k < 9 && (o.ketD || o.chamD || V < 0.4 || o.so < 0.02)) return 's4'; if (co('s2') && k < 10) return 's2'; if (co('s1') && k < 6.5) return 's1'; if (co('s3') && (k < 2.6 || (k > 6 && o.so < 0.05))) { if (k < 2.6) o.y.ngamDat = o.h + Math.PI; return 's3'; } return null; }
        if (co('s3') && mep > 1.2 && mep < 3.6 && o.nhin && !u.gt.danh.xa) return 's3'; if (co('s2') && k < 8.5) return 's2'; if (co('s1') && mep < (moc(u, 10) ? 2.7 : 3.2)) return 's1'; if (co('s3') && mep < 3 && o.nhin) return 's3'; return null;
      }
      const us = uPhao(tran, u), trong = us.filter(v => kc(v, d) < 6).length, de = u.capC.s4 && u.hoi.s4 < 8 ? 3 : 0;
      if (co('s4') && k < 9 && (o.mauU <= 0.6 || (dangRaChieu(o) && k < 5) || tran.t > 14) && !(o.mauU < 0.2 && o.hoiD('s4') <= 0)) return 's4';
      if (co('s3') && ((o.sat && k < 2.5) || (u.suy?.het > tran.t && k < 5)) && o.lui > 1.2) return 's3';
      if (co('p') && tran.vat.filter(v => v.loai === 'banhRang' && v.u === u.ben && !v.het && kc(v, u) < 6).length >= 4) return 'p';
      if (co('s1') && u.mana - 1 >= de && us.length < (moc(u, 35) ? 15 : SO_U) && k < 9.5) { const i = us.length % 3; o.y.ngamDat = o.h + [0.7, -0.7, 0][i]; o.y.xa = k > 6 ? 3.6 : 1.8 + i * 0.3; return 's1'; }
      if (co('s2') && k < 7.6 && (trong >= 2 || !us.length || o.sat || (u.luot.s2?.n || 0) > 1) && (o.ketD || o.chamD || k < 5 || o.so < 0.08)) return 's2'; return null;
    },
  }),
};
