// LIVOR (Leviathan), Đại Tội Đố Kỵ. Luật theo DOT_16.md mục 3.
// 29/12/2026: người dùng thấy quá mạnh nên máu chảy nhanh hơn một chút (1,5 → 2%, rắn 2,5 → 3,2%), sát thương hạ ở canbang.js.
// Người dùng chê quá yếu (28/12/2026): Khế Ước chảy chậm còn một nửa, acid, Của Ta, Trườn và Ăn Mòn mạnh hơn.
// Máu luôn chảy, chỉ gây sát thương mới sống. Ăn Mòn làm tan giáp, S2 cướp đúng thứ địch hơn mình, S4 hiện nguyên hình rắn quái.
import { DT } from '../data.js';
import { goc, kc, lechGoc, xoayToi } from '../toan.js';
import { hetDa, bac, canPha, truot } from '../chieuchung.js';
import { nghiChung, huongThoat, dangRaChieu } from '../maychung.js';
/** Khế Ước Ác Quỷ: phần máu tối đa mất mỗi giây, lúc là người và lúc là Leviathan */
export const CHAY = [0.02, 0.032];
export const RAN = 'leviathan', laRan = u => u.dang === RAN;
const tangMax = u => laRan(u) ? 10 : 6, tangGiay = u => u.n.anToiXuong ? 6 : 4;
export const tangMon = (tr, d) => d.nho.lvMon?.het > tr.t ? d.nho.lvMon.n : 0;
/** Năm thứ đem ra so: giáp, kháng phép, tốc đánh, tốc chạy, giáp ảo */
export function soKe(tr, u, d) {
  const th = b => tr.thuThem(b), td = b => b.cs.tocDanh * tr.heDanh(b), tc = b => (b.cs.tocChay || b.gt.chiso.tocChay) * (1 + b.nhanh.reduce((s, o) => s + o.m, 0));
  return [d.cs.giap + th(d) > u.cs.giap + th(u) + 0.5, d.cs.khang + th(d) > u.cs.khang + th(u) + 0.5, td(d) > td(u) + 0.005, tc(d) > tc(u) + 0.02, tr.tongKhien(d) > tr.tongKhien(u) + 1];
}
/** Đặt tầng Ăn Mòn */
function monThem(tr, u, d, n = 1) {
  if (d.mau <= 0 || !d.nho || !d.cs || d.chanLuc === tr.t) return; const cu = tangMon(tr, d), m = Math.min(tangMax(u), Math.max(cu, 0) + n); d.nho.lvMon = { n: Math.max(cu, m), het: tr.t + tangGiay(u), u: u.ben, nhip: d.nho.lvMon?.het > tr.t ? d.nho.lvMon.nhip : 0.5 }; tr.bao('lvMon', { u: u.ben, d: d.ben, n: m });
  if (u.n.voVun && m >= 6 && !(d.nho.lvVun > tr.t)) { d.nho.lvVun = tr.t + 8; tr.satThuong(u, d, 0.06 * d.mauMax, 'phep', { chieu: 'an' }); tr.bao('lvVun', { u: u.ben, d: d.ben }); }
}
/** Acid chạm vào d: nửa giây một nhát, một giây một tầng, đứng trong hai vùng cũng chỉ ăn một lần */
function acidCham(tr, u, d, m = u.gt.chieu.s1.cham) {
  const N = d.nho; if (!N) return; if (!tr.mien(d)) d.cham.push({ m, t: 0.05 }); if (tr.t - (N.lvAcT ?? -9) >= 0.5 - 1e-6) { N.lvAcT = tr.t; tr.satThuong(u, d, tr.stChieu(u, 's1'), 'phep', { chieu: 's1', ma: 'lv' + Math.floor(tr.t * 2) }); } if (tr.t - (N.lvTgT ?? -9) >= 1 - 1e-6) { N.lvTgT = tr.t; monThem(tr, u, d); }
}
const rAcid = u => laRan(u) ? 4 : u.gt.chieu.s1.vungR;
function vungAcid(tr, u) {
  const c = u.gt.chieu.s1; return u.nho.lvAcid = tr.themVat({ loai: 'acidLv', u: u.ben, x: u.x, z: u.z, r: rAcid(u), nguy: rAcid(u) + 0.2, nguyNang: 0.8, song: c.giay, dat: false, vet: 0, buoc(t, v) {
    if (u.mau <= 0) { v.het = 'tan'; return; } v.x = u.x; v.z = u.z; v.r = rAcid(u); v.nguy = v.r + 0.2; for (const d of t.dichs(u)) if (!(d.vang > 0) && kc(d, v) < v.r + d.r * 0.4) acidCham(t, u, d); for (const w of t.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && kc(w, v) < v.r + w.r && !(w.lvT > t.t)) { w.lvT = t.t + 0.5; t.danhVat(w, t.stChieu(u, 's1'), u); }
    if (u.gay?.pha === 'truon' && (v.vet -= DT) <= 0) { v.vet = 0.22; vungNho(t, u, u.x, u.z, 0.62, 2, 'vetAcid', true); }
  } });
}
function vungNho(tr, u, x, z, r, giay, loai, day) { return tr.themVat({ loai, u: u.ben, x, z, r, nguy: r + 0.1, nguyNang: 0.5, song: giay, dat: false, buoc(t, v) { for (const d of t.dichs(u)) if (!(d.vang > 0) && kc(d, v) < v.r + d.r * 0.4) { if (day) acidCham(t, u, d); else { if (!t.mien(d)) d.cham.push({ m: 0.25, t: 0.05 }); if (!(v.da ??= new Set()).has(d.ben)) { v.da.add(d.ben); monThem(t, u, d); } } } } }); }
/** Cướp chỉ số: địch mất bao nhiêu mình được bấy nhiêu, thứ nào địch hơn thì mạnh gấp rưỡi */
function cuop(tr, u, d) {
  const c = u.gt.chieu.s2, i = Math.max(0, u.capC.s2 - 1), S = soKe(tr, u, d), he = k => S[k] ? 1.5 : 1, n = u.nho, R = laRan(u), giay = (R ? Math.max(0.5, n.lvDang) : 5) + (tangMon(tr, d) >= 6 ? 2 : 0), lan = (n.lvLan[d.ben] = R ? (n.lvLan[d.ben] || 0) + 1 : 1); if (R && lan > 2) return 0; const ten = 'livor' + (R ? lan : 1);
  const pG = c.cGiap[i] * he(0), pK = c.cGiap[i] * he(1), tD = c.cDanh[i] * he(2), tC = c.cChay[i] * he(3), vG = d.cs.giap * pG, vK = d.cs.khang * pK; tr.giamThu(d, ten, pG, pK, giay); tr.congThu(u, ten + '_' + d.ben, (vG + vK) / 2, giay); tr.chamTocDanh(d, tD, giay); tr.tangTocDanh(u, ten, tD, giay); tr.lamCham(d, tC, Math.min(giay, 5)); u.nhanh.push({ m: tC, t: giay });
  let kh = 0; const pA = c.cKhien[i] + (S[4] ? 0.15 : 0); for (const k of d.khien) if (k.t > 0 && k.v > 0) { const v = k.v * pA; k.v -= v; kh += v; } if (kh > 1) tr.taoKhien(u, kh, 4); const hon = S.filter(Boolean).length; n.lvMau = d.gt.mau; n.lvManh = tr.t + giay; tr.bao('lvCuop', { u: u.ben, d: d.ben, so: S.map(Boolean), kh: Math.round(kh) }); return hon;
}
function dungS2(tr, u, r, st, them = 0) {
  tr.bao('lvHit', { u: u.ben, x: u.x, z: u.z, r }); let hon = 0, co = false; for (const d of tr.quetTrung(u, { x: u.x, z: u.z, r }, st, { quaCot: true }) || []) if (tr.satThuong(u, d, st + them, 'phep', { chieu: 's2', huong: goc(d, u) }) && d.chanLuc !== tr.t) { co = true; monThem(tr, u, d); hon = Math.max(hon, cuop(tr, u, d)); } if (u.n.khongTraL && hon) tr.bot(u, 's2', hon); return co;
}
function tatTruon(tr, u, g) { u.xuyen = false; if (g.nh) g.nh.t = 0; tr.bao('lvNgoi', { u: u.ben, x: u.x, z: u.z }); }
function hetRan(tr, u) { const n = u.nho; u.dang = null; u.cs.tam = n.lvTam; u.r = n.lvR; n.lvDang = 0; delete u.nhanhDanh.lvRan; for (const o of u.nhanh) if (o.lv) o.t = 0; for (const d of tr.tuong) if (d.nho.lvMon?.n > 6) d.nho.lvMon.n = 6; tr.bao('lvVe', { u: u.ben, x: u.x, z: u.z }); }

export default {
  id: 'livor',
  tap: [{ ten: 'Hiện nguyên hình', hinh: '🐍', chieu: 's4', dang: laRan }, { ten: 'Địch đủ 6 tầng', hinh: '🧪', lam: (tr, u) => monThem(tr, u, tr.dich(u), 6) }, { ten: 'Địch có giáp ảo', hinh: '🛡️', lam: (tr, u) => tr.taoKhien(tr.dich(u), 600, 8) }],
  so: {
    ten: 'Livor', mau: 0x8bd13a, mauChu: '#b4f05a',
    chiso: { mau: [1480, 168], smvl: [54, 2.9], giap: [29, 3.8], khang: [32, 1.8], tocDanh: [0.7, 2.5], tocChay: 3.5, tam: 1.8, mana: [0, 0] },
    danh: { tung: 0.2, thu: 0.2, loai: 'phep' }, noiTai: { ten: 'Đại Tội: Đố Kỵ' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'vungAcidL', ten: 'Vùng Acid', phim: 'Q', loai: 'phep', hoi: bac(9, 6), mana: 0, tung: 0.14, tuThan: true, tam: 2.8, vungR: 2.8, giay: 3, cham: 0.25, st: bac(14, 38), smpt: 0.12, thu: 0.1, di: 1 },
      s2: { kieu: 'cuaTa', ten: 'Của Ta', phim: 'E', loai: 'phep', hoi: bac(14, 10), mana: 0, tung: 0.35, tuThan: true, tam: 3.5, st: bac(85, 225), smpt: 0.55, cGiap: bac(0.1, 0.18), cDanh: bac(0.1, 0.2), cChay: bac(0.08, 0.14), cKhien: bac(0.4, 0.7), thu: 0.12, di: 0.5 },
      s3: { kieu: 'truonL', ten: 'Trườn', phim: 'F', loai: 'phep', hoi: bac(13, 9), mana: 0, tung: 0.08, giay: bac(1.5, 2.5), nhanhT: bac(0.4, 0.6), giam: bac(0.4, 0.6), tuThan: true, st: bac(30, 90), smpt: 0.25, stC: bac(40, 120), smptC: 0.3, can: 1.5, thu: 0.14, di: 1 },
      s4: { kieu: 'hienHinh', ten: 'Hiện Nguyên Hình', phim: 'R', loai: 'phep', hoi: [110, 95, 80], mana: 0, tung: 0.6, tuThan: true, tam: 4, liLuc: true, giay: [8, 9, 10], st: [150, 225, 300], smpt: 0.5, them: [0.2, 0.25, 0.3], nhanhD: [0.3, 0.4, 0.5], thu: 0.2, di: 0 },
    },
  },
  tn(u) { const r = []; if (u.nho.lvDang > 0) r.push({ chu: Math.ceil(u.nho.lvDang) + 's', mau: '#b4f05a' }); return r; },
  dauDich(tr, u, d) { const n = tangMon(tr, d), S = d === tr.ganNhat(u, u) ? soKe(tr, u, d) : null, r = []; if (n) r.push({ hinh: 'anMon', n, q: (d.nho.lvMon.het - tr.t) / tangGiay(u) }); if (S?.some(Boolean)) r.push({ hinh: 'soKe', ds: S }); return r; },
  dau(u) { u.cs.hutMau = 0; u.cs.hutPhep = 0; Object.assign(u.nho, { lvAcid: null, lvDang: 0, lvTam: u.cs.tam, lvR: u.r, lvLan: {}, lvNhip: 0, lvMau: 0, lvManh: -9, lvHut: 0, lvSong: false }); if (u.n.acidDac) u.gt.chieu.s1.cham = 0.35; if (u.n.tayDai) u.gt.chieu.s2.tam = 4.2; if (u.n.daTron) u.gt.chieu.s3.giay = u.gt.chieu.s3.giay.map(x => x + 0.5); },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (n.lvLan === undefined || u.mau <= 0) return; for (const d of tr.dichs(u)) d.nho.lvTruoc = d.mau + tr.tongKhien(d);
      // Khế Ước Ác Quỷ: từ giây thứ 3 máu tự chảy, không bao giờ xuống dưới 10%
      if (tr.t > 3 && !tr.sanYen && !(u.vang > 0) && !(u.hoaVang > 0) && u.gay?.ten !== 's4') { const san = 0.1 * u.mauMax; if (u.mau > san) u.mau = Math.max(san, u.mau - CHAY[laRan(u) ? 1 : 0] * u.mauMax * DT); }
      for (const d of tr.tuong) { const M = d.nho.lvMon; if (!M || M.u !== u.ben || d.mau <= 0) continue; if (M.het <= tr.t) { d.nho.lvMon = null; continue; } const p = M.n * (u.n.chiConTa && laRan(u) ? 0.04 : 0.03); tr.giamThu(d, 'anMon', p, p, 0.05); if ((M.nhip -= DT) <= 1e-9) { M.nhip += 0.5; tr.satThuong(u, d, M.n * (0.003 + 0.0003 * u.cs.smpt / 100) * d.mauMax * 0.5, 'phep', { chieu: 'dot' }); } }
      if (laRan(u)) { u.hoi.s4 = tr.hoiCua(u, 's4'); n.lvDang -= DT; if (n.lvDang <= 0) { hetRan(tr, u); if (n.lvSong) { n.lvSong = false; } } }
      if (n.lvCuu > 0 && (n.lvCuu -= DT) <= 0 && u.mau < 0.15 * u.mauMax) { u.khoaMau = 0; u.mau = 0; }
    },
    nhan(tr, u, d, { chieu }) { let k = 1; if (laRan(u) && chieu !== 'mon') k *= 1 + u.gt.chieu.s4.them[u.capC.s4 - 1]; if (u.n.themMuon && d.cs && d.nho && soKe(tr, u, d).filter(Boolean).length >= 3) k *= 1.1; return k; },
    giam: (tr, u) => u.gay?.pha === 'truon' ? 1 - u.gt.chieu.s3.giam[u.capC.s3 - 1] : 1,
    /** Hồi máu bằng đúng sát thương địch thật sự mất */
    daGay(tr, u, d, ca, chieu) { if (u.mau <= 0 || d === u) return; const that = Math.min(ca, d.nho?.lvTruoc ?? ca), phu = u.nho.lvLuc === tr.t && u.nho.lvAi !== d.ben; u.nho.lvLuc = tr.t; u.nho.lvAi ??= d.ben; if (!phu) u.nho.lvAi = d.ben; const v = that * (d.loai ? 0.3 : phu ? 0.5 : 1); if (v > 0) { tr.hoiMau(u, v, true); if (chieu !== 'dot') tr.bao('lvHut', { u: u.ben, d: d.ben, v }); } },
    trungDanh(tr, u, d) { monThem(tr, u, d); if (laRan(u)) for (const e of tr.dichs(u)) if (e !== d && kc(u, e) < u.cs.tam + e.r && Math.abs(lechGoc(goc(u, e), u.g)) < 0.785) { tr.satThuong(u, e, u.cs.smvl + 0.15 * u.cs.smpt, 'phep', { chieu: 'an', huong: u.g }); monThem(tr, u, e); } },
    chet(tr, u) { const n = u.nho; if (!u.n.kheUocMoi || !laRan(u) || n.lvDa) return false; n.lvDa = true; n.lvCuu = 2.5; u.khoaMau = 2.5; tr.bao('lvKheUoc', { u: u.ben }); return true; },
  },
  kieu: {
    vungAcidL(tr, u, g) { if (!hetDa(g)) return; const A = u.nho.lvAcid; if (A && !A.het) A.het = 'thay'; vungAcid(tr, u); tr.bao('lvAcidRa', { u: u.ben, x: u.x, z: u.z, r: rAcid(u) }); tr.thuChieu(u, g); },
    cuaTa(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, A = u.nho.lvAcid, hut = A && !A.het; let them = 0, r = c.tam; if (hut) { r = Math.max(r, 4.5); them = tr.stChieu(u, 's1') * Math.max(0, Math.floor((A.song - A.t) / 0.5)); A.het = 'hut'; }
      dungS2(tr, u, r, tr.stChieu(u, 's2'), them); tr.moLai(u, 's2', 4, { kieu: 'gioCuaTa', ten: 'Giờ Là Của Ta', phim: 'E', tung: 0.05, lui: 4, bay: 0.28, luotDi: true, thu: 0.08 }); tr.thuChieu(u, g);
    },
    gioCuaTa(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = y.ngamDat ?? (y.keo === true ? y.ngam : goc(tr.ganNhat(u, u), u)); u.g = g.h + Math.PI; tr.bao('lvLui', { u: u.ben, x: u.x, z: u.z }); vungNho(tr, u, u.x, u.z, 1.5, 2, 'vungLv'); }
      if (g.pha === 'nhay') { u.cao = 0.9 * Math.sin(Math.PI * Math.min(1, g.t / c.bay)); u.xuyen = true; if (truot(tr, u, g, g.h, c.lui, c.bay)) { u.cao = 0; u.xuyen = false; tr.thuChieu(u, g); } }
    },
    truonL(tr, u, g, y, d) {
      const c = g.c, i = u.capC.s3 - 1; if (hetDa(g)) { g.pha = 'truon'; g.t = 0; g.da = new Set(); g.giay = c.giay[i]; g.nh = { m: c.nhanhT[i], t: g.giay, lv: false }; u.nhanh.push(g.nh); if (u.n.lotDaL) { u.troi = 0; tr.hoiMau(u, 0.06 * (u.mauMax - u.mau), 'chieu'); } tr.bao('lvTruon', { u: u.ben, x: u.x, z: u.z }); }
      if (g.pha === 'truon') {
        u.xuyen = true; u.cham = []; if (y.mx || y.mz) u.g = xoayToi(u.g, Math.atan2(y.mx, y.mz), 10 * DT); const st = tr.stChieu(u, 's3'); for (const e of tr.dichs(u)) if (!g.da.has(e.ben) && !(e.vang > 0) && kc(e, u) < 0.75 + e.r) { g.da.add(e.ben); if (tr.satThuong(u, e, st, 'phep', { chieu: 's3', huong: u.g })) monThem(tr, u, e); }
        const can = (y.danh || y.canL) && g.t > 0.25 && kc(u, d) < u.cs.tam + c.can + d.r && !(d.vang > 0) && !(d.tang > 0); if (y.chieu === 's2' && g.t > 0.1 && (u.lai.s2 || tr.dungDuoc(u, 's2'))) { tatTruon(tr, u, g); u.gay = null; return; } if (!can && g.t < g.giay) return; tatTruon(tr, u, g); if (!can) return tr.thuChieu(u, g); g.pha = 'can'; g.t = 0; u.g = goc(u, d); g.dich = d;
      }
      if (g.pha === 'can') {
        const e = g.dich; u.g = goc(u, e); if (kc(u, e) > u.r + e.r + 0.35) tr.nhich(u, Math.sin(u.g) * 14 * DT, Math.cos(u.g) * 14 * DT); if (g.t < 0.14) return; tr.bao('lvCan', { u: u.ben, d: e.ben, x: e.x, z: e.z, huong: u.g });
        if (kc(u, e) < u.cs.tam + e.r + 0.6 && tr.satThuong(u, e, u.cs.smvl + c.stC[i] + (0.15 + c.smptC) * u.cs.smpt, 'phep', { chieu: 's3', huong: u.g, ma: u.soChieu + 0.5 })) { monThem(tr, u, e, 2); tr.bot(u, 's2', 2); if (u.n.nocL) tr.giamHoiMau(e, 0.4, 3); } tr.thuChieu(u, g);
      }
    },
    hienHinh(tr, u, g) {
      const c = g.c, n = u.nho, i = u.capC.s4 - 1; canPha(u); u.khongDay = false; if (g.pha !== 'tung') return; if (!g.bao) { g.bao = true; tr.bao('lvLot', { u: u.ben, x: u.x, z: u.z, giay: c.tung }); } if (g.t < c.tung) return;
      u.dang = RAN; n.lvDang = c.giay[i]; n.lvLan = {}; n.lvTam = u.cs.tam; n.lvR = u.r; u.cs.tam = 3; u.r = n.lvR * 1.45; tr.nhich(u, 0, 0); tr.tangTocDanh(u, 'lvRan', c.nhanhD[i], c.giay[i]); u.nhanh.push({ m: 0.2, t: c.giay[i], lv: true }); tr.bao('lvHien', { u: u.ben, x: u.x, z: u.z, r: c.tam }); const st = tr.stChieu(u, 's4');
      for (const d of tr.quetTrung(u, { x: u.x, z: u.z, r: c.tam }, st, { quaCot: true }) || []) if (tr.satThuong(u, d, st, 'phep', { chieu: 's4', huong: goc(u, d) })) monThem(tr, u, d, 3); if (u.n.taHon) dungS2(tr, u, u.gt.chieu.s2.tam, tr.stChieu(u, 's2')); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'acidDac', ten: 'Acid Đặc', mota: 'Vùng Acid làm chậm 35% thay vì 25%' }, { id: 'tayDai', ten: 'Tay Dài', mota: 'Của Ta rộng 4.2 đv thay vì 3.5' }, { id: 'daTron', ten: 'Da Trơn', mota: 'Trườn kéo dài thêm 0.5s' }],
    6: [{ id: 'anToiXuong', ten: 'Ăn Tới Xương', mota: 'Tầng Ăn Mòn kéo dài 6s' }, { id: 'themMuon', ten: 'Thèm Muốn', mota: 'Địch hơn mình từ 3 thứ trở lên: +10% sát thương lên nó' }, { id: 'nocL', ten: 'Nọc', mota: 'Cú cắn khi Trườn giảm 40% hồi máu của địch trong 3s' }],
    9: [{ id: 'voVun', ten: 'Vỡ Vụn', mota: 'Đủ 6 tầng: gây thêm 6% máu tối đa, mỗi địch cách nhau 8s' }, { id: 'khongTraL', ten: 'Không Trả', mota: 'Của Ta hồi nhanh hơn 1s cho mỗi thứ địch hơn mình mà cướp được' }, { id: 'lotDaL', ten: 'Lột Da', mota: 'Trườn xóa làm chậm, trói và hồi 6% máu đã mất' }],
    12: [{ id: 'chiConTa', ten: 'Chỉ Còn Mỗi Ta', mota: 'Dạng Leviathan: mỗi tầng Ăn Mòn giảm 4% giáp và kháng phép' }, { id: 'taHon', ten: 'Ta Hơn Ngươi', mota: 'Hiện ra Leviathan thì cướp ngay một lần, miễn phí' }, { id: 'kheUocMoi', ten: 'Khế Ước Mới', mota: 'Dạng Leviathan mà máu chạm 0: sống tiếp 2.5s, hồi trên 15% thì sống luôn. Mỗi hiệp một lần' }],
  },
  lenh: { ten: 'Của ta!', hinh: '🐍', chieu: 's2', mota: 'Hút và cướp chỉ số địch ở gần' },
  may: { loi: ['laoVao'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 2], 6: [0, 2], 9: [0, 1, 2], 12: [1, 2] } },
  /** Gặp Livor: thả diều; đủ 6 tầng thì rời ra; đã thành rắn quái thì chạy cho máu nó tự chảy */
  gap(tran, u, d, m, y, di) {
    if (u.gay || d.gay?.ten === 's4') return; const n = tangMon(tran, u), xa = u.gt.danh.xa; if (laRan(d) && (xa || u.mau < 0.6 * u.mauMax) && kc(u, d) < 5.5) Object.assign(y, di(tran, u, d, m, { cuLy: 7, vong: m.vong })); else if (n >= 6 && !xa && u.mau < 0.5 * u.mauMax && kc(u, d) < 3.6 && !y.chieu) Object.assign(y, di(tran, u, d, m, { cuLy: 5 }));
  },
  nghi: nghiChung({
    cuLy: o => o.u.gay?.pha === 'truon' ? 0.4 : 1.1, quaKhien: true, canChien: () => true,
    giua(o) { const g = o.u.gay; if (g.pha === 'truon') { const chay = Object.values(o.d.gt.chieu).some(c => c.luotDi) && o.d.hoi.s3 <= 0; return g.t > 0.35 && o.mep < 1.5 && (!chay || g.t > 0.8) ? { canL: true, danh: true } : null; } return null; },
    an: o => o.co('s1') && o.mauU > 0.3 ? null : undefined,
    chon(o) {
      const { u, d, k, mep, co, lai, tran, mauU, mauD } = o, S = soKe(tran, u, d), hon = S.filter(Boolean).length, tang = tangMon(tran, d), R = laRan(u), lon = d.gay && d.gay.ten !== 'danh' && dangRaChieu?.(o), A = u.nho.lvAcid, acid = A && !A.het; if (o.batTu) return lai('s2') ? 's2' : null;
      if (co('s4') && !R && k < 3.8 && mauU < 0.62 && mauU > 0.13 && (co('s1') || co('s2') || mauU < 0.4)) return 's4';
      if (lai('s2') && !R && (mauU < 0.35 || (lon && mep < 2.5 && mauU < 0.7)) && o.lui > 2) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's2'; }
      if (co('s1') && (mep < 3 || (co('s3') && k < 7))) return 's1';
      if (co('s3') && ((k > 2.8 && k < 7.5) || (lon && mep < 3) || (mauU < 0.3 && mep < 2)) && !(o.mepSan < 1.2)) return 's3';
      if (co('s2') && k < u.gt.chieu.s2.tam + d.r * 0.6 && (S[4] || hon >= 3 || tang >= 6 || R || (u.nho.lvCho = (u.nho.lvCho || 0) + 0.12) > 3 || (acid && A.song - A.t < 1))) { u.nho.lvCho = 0; return 's2'; }
      void mauD; return null;
    },
  }),
};
