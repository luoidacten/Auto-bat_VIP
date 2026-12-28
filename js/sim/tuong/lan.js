// LAN, Lời Nguyện Vô Danh. Luật theo DOT_12.md mục 2 và LOGIC_DOT_12.md mục 2.
// Không mana, chỉ có một xấp bùa. Mỗi lá ném ra ghi một chữ (T nổ, K trói, S sinh), đủ ba chữ thì ghép thành một lá Ứng Biến theo bảng mười công thức.
import { DT } from '../data.js';
import { goc, kc, kep, diem, lechGoc } from '../toan.js';
import { hetDa, bac, noTron, hen, baoVung, trongSan } from '../chieuchung.js';
import { nghiChung, dangRaChieu, xaTuong } from '../maychung.js';
const KHOA = 4, CAM_BAN = new Set(['TTT', 'TTK', 'KKK', 'TKK', 'KKS']), CAY = new Set(['SSS', 'KSS', 'TSS']);
const TEN = { TTT: 'Bùa Nén', TTK: 'Bùa Chấn', TTS: 'Bùa Phản', TKS: 'Bùa Tam Hợp', KKK: 'Bùa Phong Ấn', TKK: 'Bùa Mù', KKS: 'Song Rễ', SSS: 'Cổ Thụ', KSS: 'Cây Canh', TSS: 'Cây Bắn' }, TAT_CA = Object.keys(TEN);
export const congThuc = chu => [...chu].sort((a, b) => 'TKS'.indexOf(a) - 'TKS'.indexOf(b)).join('');
export const tenCongThuc = ct => TEN[ct];
const soBua = u => Math.min(9, 3 + Math.floor(u.cap / 3) + Math.floor((u.cs.mana || 0) / 300)), giaTri = u => 60 + 12 * u.cap + 0.45 * u.cs.smpt, so = u => (u.nho.chu ??= [], u.nho), phan = q => q.mau / q.mauMax;
const trongTran = (u, p = u) => { const T = u.nho.phapTran; return T && !T.het && kc(T, p) < T.r + 0.2 ? T : null; };
// ---------- khống chế: mỗi địch chỉ dính choáng hoặc trói của Lan một lần mỗi 4 giây ----------
function khongChe(tr, u, d, giay, choang) {
  if (d.mau <= 0 || !d.nho || tr.mien(d)) return false; if ((d.nho.lanKhoa || 0) > tr.t) { tr.lamCham(d, 0.3, giay); return false; } if (d.mienCung > 0) return false;
  if (choang) tr.choang(d, giay); else tr.troiChan(d, giay); d.nho.lanKhoa = tr.t + KHOA; tr.bao('lnKhoa', { u: u.ben, d: d.ben, x: d.x, z: d.z, giay, choang: !!choang }); return true;
}
// ---------- ném bùa lẻ ----------
function ghiChu(tr, u, c) { const n = so(u); n.chu.push(c); if (n.chu.length > (u.n.bonChu ? 4 : 3)) n.chu.shift(); n.chuLuc = tr.t; const g = u.n.tayNhanh ? 0.35 : 0.5; for (const k of ['s1', 's2', 's3']) u.hoi[k] = g; tr.bao('lnChu', { u: u.ben, chu: c }); }
function trungBua(tr, u, trung) { const n = u.nho; if (!u.n.chuanLi) return; n.lien = trung ? (n.lien || 0) + 1 : 0; if (n.lien >= 3) { n.lien = 0; n.khongTon = true; tr.bao('lnChuan', { u: u.ben }); } }
/** Người chơi: bấm nhanh thì chọn hộ, còn không thì lấy người gần chỗ đang ngắm nhất. Máy: người máy đã chọn */
function chonNham(tr, u, g, y, tam, choBan, tuChon) {
  if (y.nham) return y.nham.q ? (y.nham.q.mau > 0 ? y.nham : { p: { x: u.x, z: u.z } }) : y.nham; const minh = [u, ...tr.bans(u).filter(b => !b.trongBung && kc(u, b) < tam + 1)], dich = tr.dichs(u).filter(d => !(d.vang > 0) && tr.thayMo(u, d) && kc(u, d) < tam + d.r + 0.4);
  if (y.keo === false) return tuChon(minh, dich); const h = y.ngam ?? u.g, xa = Math.min(tam, y.xa ?? g.xa ?? tam), p = diem(u, h, xa), ds = []; if (choBan) for (const q of minh) if (kc(q, p) < (q === u ? 1 : 1.4)) ds.push({ q, k: kc(q, p) - 0.15 }); for (const q of dich) if (kc(q, p) < 1.5) ds.push({ q, k: kc(q, p) });
  if (!ds.length) for (const q of [...dich, ...(choBan ? minh.slice(1) : [])]) if (Math.abs(lechGoc(goc(u, q), h)) < 0.16) ds.push({ q, k: 9 + kc(u, q) }); ds.sort((a, b) => a.k - b.k); return ds[0] ? { q: ds[0].q } : { p, huong: h };
}
/** Bùa đặt lên bạn mạnh hơn đặt lên mình: tướng hỗ trợ phải đáng tiền khi có đồng đội. Solo không có bạn nên không đổi gì */
const choBanBe = (u, q) => q === u ? 1 : 1.4;
/** Bùa Hồi Phục lên bạn hoặc mình */
function chuaBan(tr, u, q) {
  const c = u.gt.chieu.s3, i = Math.max(0, u.capC.s3 - 1), lien = q.nho.lanHoi > tr.t, v = (c.hoiMau[i] + 0.22 * u.cs.smpt + 0.03 * q.mauMax) * (lien ? 0.6 : 1) * choBanBe(u, q); q.nho.lanHoi = tr.t + 4; tr.hoiMau(q, v); tr.congThu(q, 'lanS3', c.thuBan[i], 3); if (u.n.buaAm) q.nhanh.push({ m: 0.15, t: 1.5 }); if (u.n.chiaPhan && q !== u) tr.hoiMau(u, v * 0.5); tr.bao('lnHoi', { u: u.ben, q: q.ben, x: q.x, z: q.z });
}
/** Lá bùa bay theo bạn rồi gọi xong */
const guiBan = (tr, u, q, hinh, xong, toc = 17) => q === u ? xong(tr) : tr.banTen(u, { loai: 's3', hinh, huong: goc(u, q), toc, dai: 14, rong: 0.16, st: 0, dich: q, xuyenCot: true, khiBay(t, _, p) { if (p.het || kc(p, q) > q.r + 0.35) return; p.het = true; if (q.mau > 0) xong(t); } });
// ---------- Ứng Biến ----------
/** Khiên bùa: vỡ hoặc hết giờ thì nổ từ chỗ người mang đang đứng. Người mang chết: không nổ */
function khienBua(tr, u, q, ct, X) {
  const K = tr.taoKhien(q, (X * (ct === 'TTS' ? 1 : 0.9) + 0.06 * q.mauMax) * choBanBe(u, q), 4); if (K.v <= 0) return;
  tr.themVat({ loai: 'khienBuaL', ct, q: q.ben, u: u.ben, x: q.x, z: q.z, r: 0.9, song: 6, dat: false, buoc(t, v) {
    v.x = q.x; v.z = q.z; if (q.mau <= 0) { v.het = 'tan0'; return; } if (K.v > 0 && K.t > 0 && q.khien.includes(K)) return; v.het = 'no'; t.bao('lnKhienNo', { u: u.ben, x: q.x, z: q.z, ct });
    if (ct === 'TTS') noTron(t, u, q.x, q.z, 2.5, X * 0.8, { chieu: 'p' }); else for (const d of t.quetTrung(u, { x: q.x, z: q.z, r: 2.5 }, X * 0.2, { quaCot: true }) || []) { t.day(d, kc(q, d) > 0.2 ? goc(q, d) : q.g, 2, u); khongChe(t, u, d, 0.5, true); }
  } });
}
function lenBan(tr, u, q, ct, X) {
  tr.bao('lnBan', { u: u.ben, q: q.ben, x: q.x, z: q.z, ct }); khienBua(tr, u, q, ct, X); if (ct === 'TTS') { tr.troLuc(q, 'lanTTS', 0.12, 4); tr.bao('lnTro', { u: u.ben, q: q.ben, so: 2, giay: 4 }); } else { q.mienKC = Math.max(q.mienKC, 1.5); tr.troLuc(q, 'lanTKS', 0.06, 4); tr.bao('lnTro', { u: u.ben, q: q.ben, so: 1, giay: 4 }); }
}
const cuaCay = (tr, u) => tr.vat.filter(v => (v.loai === 'cayL' || v.loai === 'reL') && v.u === u.ben && !v.het);
/** Chỗ trống cho cây mới: tối đa hai, Song Rễ tính là một */
function donCay(tr, u) { const ds = cuaCay(tr, u), nhom = [...new Set(ds.map(v => v.nhom))]; while (nhom.length >= 2) { const x = nhom.shift(); for (const v of ds) if (v.nhom === x) v.het = 'thu'; } return ++tr.soDan; }
const mauCay = u => (300 + 40 * u.cap) * (u.n.reSau ? 1.6 : 1), themGio = u => u.n.reSau ? 2 : 0;
function trongCay(tr, u, p, ct, X) {
  const nhom = donCay(tr, u), R = ct === 'SSS' ? 3 : ct === 'KSS' ? 2.5 : 6; tr.bao('lnCay', { u: u.ben, x: p.x, z: p.z, ct, r: R }); const s = tr.chamVat({ x: p.x, z: p.z, r: 0.45 }) || p;
  return tr.themVat({ loai: 'cayL', ct, nhom, u: u.ben, x: s.x, z: s.z, r: 0.45, vungR: R, mauMax: mauCay(u), song: { SSS: 8, KSS: 5, TSS: 6 }[ct] + themGio(u), dat: false, nguy: ct === 'KSS' ? R + 0.3 : ct === 'SSS' ? R : 0, nguyNang: ct === 'KSS' ? 1.2 : 0.35, da: {}, xai: {}, cho: 0.7, buoc(t, v) {
    if (v.t < 0.3) return; const w = t.tuong[v.u], minh = [w, ...t.bans(w)].filter(q => q.mau > 0 && kc(q, v) <= R + q.r * 0.4), dich = t.dichs(w).filter(d => !(d.vang > 0) && kc(d, v) <= R + d.r * 0.4);
    if (ct === 'SSS') {
      for (const d of dich) if (!t.mien(d)) d.cham.push({ m: 0.25, t: 0.03 });
      for (const q of minh) { t.congThu(q, 'lanCay', 15, 0.1); if (!v.xai[q.ben]) { v.xai[q.ben] = true; t.taoKhien(q, X * 0.6 + 0.05 * q.mauMax, 4); t.giaiKC(q); t.bao('lnXoa', { u: u.ben, q: q.ben, x: q.x, z: q.z }); } } if ((v.cho -= DT) <= 0) { v.cho = 0.5; for (const q of minh) t.hoiMau(q, 0.009 * q.mauMax, 'chieu'); }
    } else if (ct === 'KSS') { for (const d of dich) if (!v.da[d.ben]) { v.da[d.ben] = true; khongChe(t, w, d, 0.9, false); t.bao('lnCanh', { u: u.ben, x: v.x, z: v.z, x1: d.x, z1: d.z }); } }
    else {
      for (const q of minh) t.troLuc(q, 'lanTSS', 0.06, 0.1); if ((v.cho -= DT) > 0) return; const d = dich.sort((a, b) => kc(a, v) - kc(b, v)).find(e => t.thay(w, e)); if (!d) return; v.cho = 1.5; const yeu = minh.filter(q => phan(q) < 0.6 && phan(q) < phan(d)).sort((a, b) => phan(a) - phan(b))[0]; v.ban = t.t;
      t.bao('lnBanCay', { u: u.ben, x: v.x, z: v.z, huong: goc(v, yeu || d) }); if (yeu) t.banTen(w, { tu: v, loai: 'p', hinh: 'hatCayS', huong: goc(v, yeu), toc: 13, dai: 14, rong: 0.16, st: 0, dich: yeu, xuyenCot: true, khiBay(q, _, p) { if (p.het || kc(p, yeu) > yeu.r + 0.35) return; p.het = true; if (yeu.mau > 0) { q.hoiMau(yeu, X * 0.25 + 0.02 * yeu.mauMax); q.bao('lnHoi', { u: u.ben, q: yeu.ben, x: yeu.x, z: yeu.z }); } } });
      else t.banTen(w, { tu: v, loai: 'p', hinh: 'hatCayT', huong: goc(v, d), toc: 14, dai: 7.5, rong: 0.16, st: 0, no: { r: 1, st: X * 0.3, chieu: 'p', sau(q, _, e) { if (e.mau > 0 && !q.mien(e)) q.giamHoiMau(e, 1, 1); } } });
    }
  }, vo(t, v) { t.bao('lnDo', { u: v.u, x: v.x, z: v.z }); } });
}
/** Song Rễ: hai rễ bò, mỗi rễ tìm địch gần nhất mà rễ kia chưa chọn */
function songRe(tr, u, p, X) {
  const nhom = donCay(tr, u), cap = []; tr.bao('lnRe', { u: u.ben, x: p.x, z: p.z });
  for (const phia of [1, -1]) { const q = trongSan(tr, diem(p, u.g + Math.PI / 2 * phia, 0.7), 0.5); cap.push(tr.themVat({ loai: 'reL', nhom, u: u.ben, x: q.x, z: q.z, r: 0.35, g: u.g, mauMax: mauCay(u) / 2, song: 5 + themGio(u), dat: false, nguy: 1.1, nguyNang: 0.9, buoc(t, v) {
    if (v.t < 0.25 + (phia < 0 ? 0.2 : 0)) return; const w = t.tuong[v.u], kia = cap.find(o => o !== v), ds = t.dichs(w).filter(d => !(d.vang > 0)).sort((a, b) => kc(a, v) - kc(b, v)), d = v.muc = ds.find(e => kia?.het || kia?.muc !== e) || ds[0]; if (!d) return;
    const h = goc(v, d), s = 4.3 * DT; v.g = h; v.x += Math.sin(h) * s; v.z += Math.cos(h) * s; const b = t.chamVat({ x: v.x, z: v.z, r: 0.3 }); if (b) { v.x = b.x; v.z = b.z; }
    if (kc(v, d) < d.r + 0.4) { v.het = 'no'; t.bao('lnQuan', { u: u.ben, x: d.x, z: d.z }); t.satThuong(w, d, X * 0.4, 'phep', { chieu: 'p', huong: h }); khongChe(t, w, d, 0.8, false); }
  }, vo(t, v) { t.bao('lnDo', { u: v.u, x: v.x, z: v.z }); } })); }
}
const BK = { TTT: 2.5, TTK: 1.6, TTS: 1.6, TKS: 1.6, KKK: 1.4, TKK: 1.4 };
/** Lá bùa lớn nổ xuống sàn hoặc trúng địch */
function noBua(tr, u, p, ct, X) {
  const r = BK[ct], he = { TTT: 1.6, TTK: 1.1, TTS: 0.9, TKS: 0.8, KKK: 0.5, TKK: 0.7 }[ct]; tr.bao('lnNo', { u: u.ben, x: p.x, z: p.z, r, ct });
  noTron(tr, u, p.x, p.z, r, X * he, { chieu: 'p', sau(d) {
    if (d.mau <= 0) return; const co = !tr.mien(d);
    if (ct === 'TTK') { tr.day(d, kc(p, d) > 0.6 ? goc(p, d) : goc(u, d), 2, u); khongChe(tr, u, d, 0.6, true); } else if (ct === 'TTS' && co) { d.camKhien = tr.t + 2.5; tr.giamHoiMau(d, 1, 2.5); tr.bao('lnCam', { u: u.ben, d: d.ben, x: d.x, z: d.z, giay: 2.5 }); }
    else if (ct === 'TKS') { khongChe(tr, u, d, 0.5, true); if (co) tr.giamHoiMau(d, 0.5, 4); } else if (ct === 'KKK') { khongChe(tr, u, d, 1.2, true); tr.cheMat(d, 3, 3); hen(tr, u, 1.2, t => t.camLang(d, 1)); } else if (ct === 'TKK') { khongChe(tr, u, d, 0.8, true); tr.cheMat(d, 3, 2); }
  } });
  if (ct === 'TTT' && u.n.songNen) hen(tr, u, 0.45, t => { t.bao('lnNo', { u: u.ben, x: p.x, z: p.z, r, ct }); noTron(t, u, p.x, p.z, r, X * 0.8, { chieu: 'p' }); });
}
function buaChay(tr, u, p) { const st = 15 + 3 * u.cap; tr.themVat({ loai: 'luaBuaL', u: u.ben, x: p.x, z: p.z, r: 1.6, nguy: 1.7, nguyNang: 0.7, song: 2, dat: false, moc: 0.5, buoc(t, v) { if ((v.moc -= DT) > 0) return; v.moc = 0.5; for (const d of t.dichs(u)) if (!(d.vang > 0) && kc(d, v) < v.r + d.r * 0.4) t.satThuong(u, d, st * 0.5, 'phep', { chieu: 'dot' }); } }); }
// ---------- máy: quyết định công thức trước, rồi mới ném ba lá ----------
const dem = (s, c) => { let k = 0; for (const x of s) if (x === c) k++; return k; }, hop = (chu, ct) => ['T', 'K', 'S'].every(c => dem(chu, c) <= dem(ct, c));
/** Điểm của từng công thức lúc này: { ct, s, nham } hoặc null nếu không ném được */
function chamDiem(o, ct) {
  const { tran: tr, u, d, k, m } = o, minh = [u, ...tr.bans(u).filter(b => kc(u, b) < 7 && !b.trongBung)], b = minh[1], yeu = minh.reduce((x, q) => phan(q) < phan(x) ? q : x, u), pY = phan(yeu), ds = tr.dichs(u).filter(e => !(e.vang > 0)), sat = ds.find(e => !e.gt.danh.xa && kc(e, u) < 3.1), tam = 6.5 + (u.n.thuocKe ? 2 : 0), X = giaTri(u), khoa = (d.nho.lanKhoa || 0) > tr.t + 0.4, trong = k < tam + 0.9 && !(d.vang > 0) && !(d.khoaMau > 0.2);
  const lao = dangRaChieu(o), to = lao && (o.thay.ten === 's4' || o.thay.pha === 'tich'), gio = 0.16 + 0.035 * k, dan = { p: trongSan(tr, { x: d.x + (d.vx || 0) * gio * 0.7, z: d.z + (d.vz || 0) * gio * 0.7 }, 0.4) }, ganY = ds.some(e => kc(e, yeu) < 3.6), E = tr.san.vuc && !tr.coTuong(d) ? Math.min(tr.bien.w - Math.abs(d.x), tr.bien.h - Math.abs(d.z)) : 9, hon = tr.doi?.hon.find(h => h.phe === u.phe && !h.het), cay = c => cuaCay(tr, u).some(v => v.ct === c);
  const R = (s, nham) => nham ? { ct, s, nham } : null, khienD = d.khien.reduce((s, q) => s + q.v, 0), hoi = khienD > 0.07 * d.mauMax || d.cs.hutMau + d.cs.hutPhep > 0.12, bungNo = b && b.gt.danh.xa && !ganY;
  switch (ct) {
    case 'TTT': return R(1.7 + (X * 1.6 * 0.72 > d.mau ? 3 : 0) + (o.ketD ? 0.9 : 0) + (ds.length > 1 && kc(ds[0], ds[1]) < 3 ? 0.7 : 0), trong && dan);
    case 'TTK': return R(1.1 + (sat ? 2 : 0) + (E < 2.4 && kc(u, d) > 0.8 ? 2.6 : o.tuongD < 2 ? 0.9 : 0) - (khoa ? 0.7 : 0), trong && dan);
    case 'TTS': { const a = trong && hoi ? 2.7 : trong ? 0.7 : 0, q = bungNo || (b && phan(u) > phan(b)) ? b : u, c = 1.5 + (bungNo ? 1.4 : 0) + (phan(q) < 0.65 ? 0.6 : 0) + (k < 7 ? 0.2 : -1); return a > c ? R(a, dan) : R(c, { q }); }
    case 'TKS': { const c = 1 + (pY < 0.6 && ganY ? 2.1 : ganY ? 0.7 : 0) + (yeu !== u && yeu.choang > 0.3 ? 1 : 0); return R(c, { q: yeu }); }
    case 'KKK': return R(1.1 + (k < 6 && o.hoiD('s4') < 0.5 && phan(d) < 0.8 ? 0.7 : 0) + (to ? 3 : 0) + (phan(d) < 0.3 ? 0.7 : 0) - (khoa ? 2 : 0), trong && dan);
    case 'TKK': return R(1.5 + (lao ? 0.8 : 0) + (d.gt.danh.xa ? 0.5 : 0) - (khoa ? 1.2 : 0), trong && dan);
    case 'KKS': return R(1 + (d.gt.danh.xa && k > 4 ? 0.9 : 0) + (ds.length > 1 ? 0.4 : 0) - (khoa ? 0.8 : 0), k < 9 && { p: diem(u, goc(u, d), Math.min(2, k * 0.4)) });
    case 'SSS': return R(hon ? 4.4 : cay('SSS') ? -1 : pY < 0.45 ? 3.2 : pY < 0.7 ? 1.7 : 0.4, hon ? { p: { x: hon.x, z: hon.z } } : { q: yeu });
    case 'KSS': return R(cay('KSS') ? 0 : 0.8 + (phan(u) >= phan(d) && !d.gt.danh.xa && k > 2.8 ? 1.2 : 0) + (sat ? 0.4 : 0), { p: trongSan(tr, diem(u, goc(u, d), Math.min(2.2, k * 0.4)), 0.8) });
    default: return R(cay('TSS') ? 0.2 : 1.6 + (bungNo ? 0.5 : 0) + (k < 7 ? 0.2 : -0.8), { p: trongSan(tr, diem(b && bungNo ? b : u, goc(d, u), 1.6), 0.8) });
  }
}
function keHoach(o, chu) { let t = null; for (const ct of TAT_CA) { if (!hop(chu, ct)) continue; const r = chamDiem(o, ct); if (!r) continue; r.s += (o.tran.rnd() - 0.5) * 0.7 + (o.m.lanCT === ct ? 0.8 : 0); if (!t || r.s > t.s) t = r; } return t; }
export default {
  id: 'lan', linhCam: (tr, u, d) => kc(u, d) <= 5,
  so: {
    ten: 'Lan', mau: 0xa8623e, mauChu: '#ffd9b0', nl: { ten: 'Bùa', mau: '#e8b84a' },
    chiso: { mau: [1200, 136], smvl: [48, 2.6], giap: [23, 3.6], khang: [31, 1.7], tocDanh: [0.64, 1.6], tocChay: 3.35, tam: 5.2, mana: [3, 0], hoiNL: 0, nlDau: 3 },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 18, loai: 'phep' }, noiTai: { ten: 'Bùa Chú' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'buaNo', ten: 'Bùa Nổ', phim: 'Q', loai: 'phep', hoi: [0.5], mana: 1, tung: 0.1, dai: 6.5, rong: 0.18, tocDan: 17, vungNo: 1.2, st: bac(40, 110), smpt: 0.35, thu: 0.1, di: 0.8 },
      s2: { kieu: 'buaTroi', ten: 'Bùa Trói', phim: 'E', loai: 'phep', hoi: [0.5], mana: 1, tung: 0.1, dai: 6.5, rong: 0.2, tocDan: 17, troi: bac(0.5, 0.9), st: bac(30, 80), smpt: 0.25, thu: 0.1, di: 0.8 },
      s3: { kieu: 'buaHoi', ten: 'Bùa Hồi Phục', phim: 'F', loai: 'phep', hoi: [0.5], mana: 1, tung: 0.1, xa: 6.5, dai: 6.5, rong: 0.2, tocDan: 17, hoiMau: bac(30, 85), thuBan: bac(8, 16), st: bac(25, 65), smpt: 0.2, thu: 0.1, di: 0.8 },
      s4: { kieu: 'loiNguyenL', ten: 'Lời Nguyện Không Tên', phim: 'R', loai: 'phep', hoi: [110, 95, 80], mana: 0, tung: 0.6, vungR: 5, giay: 6, tuThan: true, st: [300, 450, 600], smpt: 1.1, hoiM: [0.14, 0.17, 0.2], thu: 0.15, di: 0.4 },
      p: { kieu: 'ungBien', ten: 'Ứng Biến', phim: 'Shift', loai: 'phep', hoi: [0.3], mana: 0, tung: 0.16, xa: 6.5, st0: 60, stCap: 12, smpt: 0.45, thu: 0.12, di: 0.7 },
    },
  },
  tn(u) { const n = u.nho; return [{ n: Math.floor(u.mana + 1e-6), max: u.manaMax, mau: n.khongTon ? '#fff2a0' : '#e8b84a' }]; },
  /** Ba chữ đang giữ, nổi trên đầu Lan cho cả hai bên cùng đọc */
  dauMinh: (tr, u) => u.nho.chu?.length ? [{ hinh: 'chuLan', chu: u.nho.chu }] : [],
  dauDich: (tr, u, d) => (d.nho?.lanKhoa || 0) > tr.t ? [{ hinh: 'khoaLan', con: d.nho.lanKhoa - tr.t, max: KHOA, mau: '#6aa0ff' }] : [],
  duoc: (tr, u, k) => k !== 'p' || (u.nho.chu?.length || 0) >= 3,
  dau(u) { Object.assign(u.nho, { chu: [], chuLuc: 0, lien: 0, khongTon: false, phapTran: null, yen: null }); u.manaMax = u.mana = soBua(u); if (u.n.netDam) u.gt.chieu.s1.vungNo = 1.6; if (u.n.thuocKe) u.gt.chieu.p.xa = 8.5; },
  /** Lời Nguyện Giữ Được: đứng trong pháp trận thì đòn chí tử không giết được, mỗi người một lần */
  giuMang(tr, b, u) { const T = u && b.n.giuDuoc ? trongTran(b, u) : null; if (!T || (b.nho.giuL ??= {})[u.ben] || u.mau <= 0) return false; b.nho.giuL[u.ben] = true; tr.taoKhien(u, giaTri(b), 4); tr.bao('lnGiu', { u: b.ben, q: u.ben, x: u.x, z: u.z }); return true; },
  noi: {
    buoc(tr, u) {
      const n = so(u); if (n.chu.length && tr.t - n.chuLuc > 12) { n.chu = []; tr.bao('lnMat', { u: u.ben }); } if (u.idGoc !== 'lan' && !(u.manaMax <= 9)) return;
      const T = trongTran(u); if (u.mana < u.manaMax) { const cu = Math.floor(u.mana + 1e-6); u.mana = Math.min(u.manaMax, u.mana + DT / 2.2 * (100 + u.cs.tangToc) / 100 * (T ? 3 : 1)); if (Math.floor(u.mana + 1e-6) > cu) tr.bao('lnLa', { u: u.ben }); } for (const k of ['s1', 's2', 's3']) u.gt.chieu[k].mana = n.khongTon ? 0 : 1;
      if (u.n.vungYen) for (const q of [u, ...tr.bans(u)]) { const Y = n.yen ??= {}, co = kc(u, q) <= 3; if (co && !Y[q.ben]) { Y[q.ben] = (1 - q.cs.khangHU) * 0.25; q.cs.khangHU += Y[q.ben]; } else if (!co && Y[q.ben]) { q.cs.khangHU -= Y[q.ben]; Y[q.ben] = 0; } }
    },
  },
  kieu: {
    buaNo(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's1'); let co = false; u.nho.khongTon = false; ghiChu(tr, u, 'T'); tr.banTen(u, { loai: 's1', hinh: 'buaT', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, no: { r: c.vungNo, st, chieu: 's1', sau() { co = true; } }, khiHet: t => trungBua(t, u, co) }); tr.thuChieu(u, g);
    },
    buaTroi(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's2'), giay = c.troi[Math.max(0, u.capC.s2 - 1)]; u.nho.khongTon = false; ghiChu(tr, u, 'K');
      tr.banTen(u, { loai: 's2', hinh: 'buaK', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st, loaiST: 'phep', khiTrung(t, _, d, p) { p.co = true; if (d.mau <= 0) return; khongChe(t, u, d, giay, false); t.cheMat(d, 3, 1.5); }, khiHet: (t, _, d, p) => trungBua(t, u, !!p.co) }); tr.thuChieu(u, g);
    },
    buaHoi(tr, u, g, y) {
      if (!hetDa(g)) return; const c = g.c, i = Math.max(0, u.capC.s3 - 1), st = tr.stChieu(u, 's3'), N = chonNham(tr, u, g, g.nham ? { nham: g.nham } : y, c.xa, true, minh => ({ q: minh.reduce((a, b) => phan(b) < phan(a) ? b : a) })); u.nho.khongTon = false; ghiChu(tr, u, 'S');
      if (N.q && N.q.phe === u.phe) { if (N.q !== u) u.g = goc(u, N.q); guiBan(tr, u, N.q, 'buaS', t => chuaBan(t, u, N.q)); return tr.thuChieu(u, g); } if (N.q) u.g = goc(u, N.q);
      tr.banTen(u, { loai: 's3', hinh: 'buaS', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st, loaiST: 'phep', khiTrung(t, _, d, p) { p.co = true; if (d.mau <= 0 || t.mien(d)) return; t.congThu(d, 'lanS3x', -c.thuBan[i], 3); t.giamHoiMau(d, 0.4, 3); }, khiHet: (t, _, d, p) => trungBua(t, u, !!p.co) }); tr.thuChieu(u, g);
    },
    ungBien(tr, u, g, y) {
      const n = so(u); if (!g.ghep) { g.ghep = true; tr.bao('lnGhep', { u: u.ben, ct: congThuc(n.chu.slice(0, 3)) }); } if (!hetDa(g)) return; tr.thuChieu(u, g); if (n.chu.length < 3) return;
      const ct = congThuc(n.chu.splice(0, 3)), X = giaTri(u), tam = g.c.xa, choBan = !CAM_BAN.has(ct), N = chonNham(tr, u, g, g.nham ? { nham: g.nham } : y, tam, choBan, (minh, dich) => ct === 'TTS' ? { q: minh[1] || u } : ct === 'TKS' || ct === 'SSS' ? { q: minh.reduce((a, b) => phan(b) < phan(a) ? b : a) } : ct === 'TSS' ? { p: { x: u.x, z: u.z } } : dich[0] ? { q: dich[0] } : { p: diem(u, u.g, 3) });
      const ban = N.q && N.q.phe === u.phe ? N.q : null; if (!(ban === u)) u.g = N.q ? goc(u, N.q) : kc(u, N.p) > 0.3 ? goc(u, N.p) : u.g; n.vuaUB = tr.t; n.vuaCT = ct; tr.bao('lnUng', { u: u.ben, ct, ban: ban ? ban.ben : null, huong: u.g });
      if (ban && (ct === 'TTS' || ct === 'TKS')) return void guiBan(tr, u, ban, 'buaLon', t => lenBan(t, u, ban, ct, X), u.n.thuocKe ? 24 : 17);
      let p = N.q || N.p; const k = kc(u, p); p = trongSan(tr, k > tam ? diem(u, goc(u, p), tam) : { x: p.x, z: p.z }, 0.4); if (ban && CAY.has(ct) && ban !== u) p = trongSan(tr, diem(p, goc(ban, u), 0.9), 0.5); else if (CAY.has(ct) && kc(u, p) < 0.6) p = trongSan(tr, diem(u, u.g + Math.PI, 0.9), 0.5);
      if (ct === 'KKS' && N.q) p = trongSan(tr, diem(u, goc(u, N.q), Math.max(0.6, Math.min(k, tam) - 1.8)), 0.4);          // rễ mọc trước mặt địch rồi mới bò tới, để còn kịp né
      const bay = (0.16 + 0.035 * Math.min(k, tam)) / (u.n.thuocKe ? 1.4 : 1); if (BK[ct]) baoVung(tr, u, p, BK[ct], bay, 1.3); tr.themVat({ loai: 'buaBayL', ct, u: u.ben, x: u.x, z: u.z, tu: { x: u.x, z: u.z }, den: p, r: 0.3, song: bay, dat: false, buoc(t, v) { const q = Math.min(1, v.t / bay); v.x = v.tu.x + (p.x - v.tu.x) * q; v.z = v.tu.z + (p.z - v.tu.z) * q; }, tan(t) { if (u.n.buaChay && ct.includes('T')) buaChay(t, u, p); if (CAY.has(ct)) trongCay(t, u, p, ct, X); else if (ct === 'KKS') songRe(t, u, p, X); else noBua(t, u, p, ct, X); } });
    },
    loiNguyenL(tr, u, g) {
      const c = g.c; if (g.pha === 'tung' && !g.bao) { g.bao = true; u.no = c.tung + c.giay; tr.bao('lnGuong', { u: u.ben, x: u.x, z: u.z, r: c.vungR, giay: c.tung }); } if (!hetDa(g)) return; const st = tr.stChieu(u, 's4'); u.mana = u.manaMax; tr.thuChieu(u, g); tr.bao('lnMo', { u: u.ben, x: u.x, z: u.z, r: c.vungR, giay: c.giay });
      u.nho.phapTran = tr.themVat({ loai: 'phapTranL', u: u.ben, x: u.x, z: u.z, r: c.vungR, song: c.giay, dat: false, da: {}, buoc(t, v) {
        if (u.mau <= 0) { v.het = 'tan0'; t.bao('lnTat', { u: u.ben, x: v.x, z: v.z }); return; } const con = v.song - v.t; v.nguy = con < 1.1 ? v.r + 0.4 : 0; v.nguyNang = 1.5;
        for (const q of [u, ...t.bans(u)]) if (!v.da[q.ben] && kc(q, v) <= v.r) { v.da[q.ben] = true; t.giaiKC(q); q.mienCung = Math.max(q.mienCung, 3); t.bao('lnVao', { u: u.ben, q: q.ben, x: q.x, z: q.z }); }
      }, tan(t, v) { u.no = 0; t.bao('lnDong', { u: u.ben, x: v.x, z: v.z, r: v.r }); noTron(t, u, v.x, v.z, v.r, st, { chieu: 's4' }); for (const q of [u, ...t.bans(u)]) if (q.mau > 0 && kc(q, v) <= v.r + 0.2) t.hoiMau(q, st * 0.5 + c.hoiM[Math.max(0, u.capC.s4 - 1)] * q.mauMax); } });
    },
  },
  nhanh: {
    3: [{ id: 'netDam', ten: 'Nét Đậm', mota: 'Bùa Nổ nổ rộng 1.6 đv' }, { id: 'tayNhanh', ten: 'Tay Nhanh', mota: 'Hai lần ném bùa cách nhau 0.35s' }, { id: 'buaAm', ten: 'Bùa Ấm', mota: 'Bùa Hồi Phục thêm 15% tốc chạy 1.5s' }],
    6: [{ id: 'buaChay', ten: 'Bùa Cháy', mota: 'Ứng Biến có chữ T để lại lửa 2s' }, { id: 'reSau', ten: 'Rễ Sâu', mota: 'Cây +60% máu, đứng thêm 2s' }, { id: 'chiaPhan', ten: 'Chia Phần', mota: 'Bùa Hồi Phục lên bạn cũng hồi Lan 50%', motaVD: true }],
    9: [{ id: 'chuanLi', ten: 'Chuẩn Từng Li', mota: 'Trúng 3 lần liền thì bùa kế không tốn lá' }, { id: 'thuocKe', ten: 'Thước Kẻ', mota: 'Ứng Biến xa thêm 2 đv, bay nhanh hơn 40%' }, { id: 'vungYen', ten: 'Vùng Yên', mota: 'Lan và đồng minh trong 3 đv bị khống chế ngắn hơn 25%' }],
    12: [{ id: 'songNen', ten: 'Song Bùa Nén', mota: 'T T T nổ hai lần, lần hai 50%' }, { id: 'bonChu', ten: 'Bốn Chữ', mota: 'Giữ được 4 chữ, Ứng Biến dùng 3 và giữ lại chữ cuối' }, { id: 'giuDuoc', ten: 'Lời Nguyện Giữ Được', mota: 'Trong S4, đòn chí tử chỉ còn 1 máu và cho khiên, mỗi người 1 lần' }],
  },
  lenh: { ten: 'Giữ lấy họ!', hinh: '📜', chieu: 's4', mota: 'Mở Lời Nguyện Không Tên' },
  may: { loi: ['thaDieu', 'canBang'], phep: ['hoiMau', 'laChan'], nhanh: { 3: [0, 1], 6: [0, 1], 9: [1, 0], 12: [0, 1] } },
  /** Máy gặp Lan: hết bùa là lúc vào */
  gap(tran, u, d, m, y, di) { if (u.gay && u.gay.ten !== 'danh') return; if (d.mana < 1 && !trongTran(d) && !u.gt.danh.xa && u.mau > 0.35 * u.mauMax && kc(u, d) > 2 && kc(u, d) < 8 && m.lenh !== 'rutLui') Object.assign(y, di(tran, u, d, m, { cuLy: 1.3 })); },
  nghi: nghiChung({
    vong: true, neKhien: 4, cuLy(o) { const la = Math.floor(o.u.mana + 1e-6); return trongTran(o.u) ? 4.6 : la < 1 && o.sat ? 6.4 : o.d.gt.danh.xa ? 5.2 : 5.6; },
    toi(o) { const u = o.u, T = u.nho.phapTran; if (T && !T.het && T.song - T.t > 0.4) { const k = kc(u, T); return k > 3.4 ? T : null; } if (o.mauU < 0.5) { const c = cuaCay(o.tran, u).find(v => v.ct === 'SSS'); if (c && kc(u, c) > 2) return c; } return null; },
    an(o) { const e = Object.getPrototypeOf(o.d); if (e?.tang > 0 && kc(o.u, e) < 5 && o.co('s2') && o.u.mana >= 1) { o.y.ngamDat = goc(o.u, e); return 's2'; } return null; },
    chon(o) {
      const { u, d, k, co, tran, m, mauU } = o, n = so(u), la = Math.floor(u.mana + 1e-6), T = trongTran(u), chu = n.chu.slice(0, 3), giao = k < 7.4; if (chu.length >= 3) m.duLuc ??= tran.t; else m.duLuc = null;
      if (co('s4') && giao && !T && ((la < 2 && (mauU < 0.8 || o.mauD < 0.7)) || (dangRaChieu(o) && o.thay.ten === 's4' && k < 6) || (mauU < 0.35 && k < 5)) && k < 6.6) return 's4';
      if (chu.length >= 3 && co('p')) { const P = keHoach(o, chu); if (P && (P.s > 0.9 || tran.t - m.duLuc > 1.2) && (giao || tran.t - m.duLuc > 2.6)) { o.y.nham = P.nham; if (P.nham.p) { o.y.ngamDat = goc(u, P.nham.p); } m.lanCT = null; return 'p'; } return null; }
      if (!(k < 9) || (la < 2 && mauU > 0.4 && !T) || la < 1) return null; if (tran.t < (m.lanNghi || 0)) return null;
      const P = keHoach(o, chu); if (!P) return null; m.lanCT = P.ct; const thieu = ['T', 'K', 'S'].filter(c => dem(P.ct, c) > dem(chu, c)), trong = k < 6.3 && o.nhin && !(d.khoaMau > 0.2), yeu = [u, ...tran.bans(u).filter(b => kc(u, b) < 6.5)].reduce((a, b) => phan(b) < phan(a) ? b : a);
      const thu = c => c === 'T' ? co('s1') && trong && 's1' : c === 'K' ? co('s2') && trong && 's2' : co('s3') && 's3', uu = thieu.sort((a, b) => (b === 'K' ? (o.ketD || (d.nho.lanKhoa || 0) > tran.t ? -1 : 2) : b === 'S' ? (phan(yeu) < 0.7 ? 3 : 0.5) : 1) - (a === 'K' ? (o.ketD || (d.nho.lanKhoa || 0) > tran.t ? -1 : 2) : a === 'S' ? (phan(yeu) < 0.7 ? 3 : 0.5) : 1));
      for (const c of uu) { const q = thu(c); if (!q) continue; if (q === 's3') { if (phan(yeu) < 0.9 || !trong) o.y.nham = { q: yeu }; else o.y.nham = { q: d }; } m.lanNghi = tran.t + 0.25; return q; } return null;
    },
  }),
};
