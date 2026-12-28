// BELPHEGOR, Đại Tội Lười Biếng. Luật theo DOT_17.md mục 3.
// Hai mặt trọng lực: u.dang = 'den' | 'trang', chiêu phụ đảo qua lại, S1 S2 S4 có hai bản dùng chung giờ hồi. Tầng Ì (u.nho.iB) lên khi không tự đi.
import { DT } from '../data.js';
import { goc, kc, diem, hyp, kep } from '../toan.js';
import { hetDa, bac, baoVung, nem, trongSan, diemNgam, nguyDoan, hen, hien, bayToi } from '../chieuchung.js';
import { nghiChung, huongThoat } from '../maychung.js';
const TRAN_I = 5, laTuong = d => !!d.nho && !!d.cs, hang = (u, k) => Math.max(0, u.capC[k] - 1);
/** Phần khác nhau giữa hai mặt của mỗi chiêu */
const DEN = {
  s1: { kieu: 'epB', ten: 'Ép', tung: 0.5, thu: 0.12, di: 0.3, xa: 8, vungXa: 2.2, tuThan: false, st: bac(60, 170), smpt: 0.55, choang: bac(0.6, 0.9) },
  s2: { kieu: 'hutB', ten: 'Hút', tung: 0.5, thu: 0.12, di: 0.2, dai: 8, rong: 0.8, st: bac(60, 170), smpt: 0.45 },
  s4: { kieu: 'hoDenB', ten: 'Hố Đen', tung: 0.3, bao: 0.7, thu: 0.15, di: 0, xa: 8, vungXa: 3.5, nhip: [20, 30, 40], st: [330, 500, 670], smpt: 1.05 },
};
const TRANG = {
  s1: { kieu: 'hatB', ten: 'Hất', tung: 0.25, thu: 0.12, di: 0.3, xa: 0, vungXa: 0, tuThan: true, st: bac(25, 65), smpt: 0.15, choang: null },
  s2: { kieu: 'dayB', ten: 'Đẩy', tung: 0.25, thu: 0.12, di: 0.2, dai: 6, rong: 0.8, st: bac(40, 110), smpt: 0.35 },
  s4: { kieu: 'hoTrangB', ten: 'Hố Trắng', tung: 0.15, bao: 0.35, thu: 0.15, di: 0, xa: 8, vungXa: 3.5, nhip: [20, 30, 40], st: [250, 375, 500], smpt: 0.85 },
};
const DA = { st: bac(50, 120), smpt: 0.35, bay: 0.8, cach: 0.35, r: 1.6 };
const XA_HUT = 3.6, CH_HUT = 0.7;                                                     // Hút: lôi địch về cách mình bấy nhiêu đv (pháp sư, không lôi sát người), choáng đủ lâu để Ép rơi trúng
const nho = u => { const n = u.nho; if (n.iB === undefined) Object.assign(n, { iB: 0, iT: 0, diB: false, iCS: 0, daoB: 0, daB: 0, daHe: 1, nemB: 0, goiB: 0, ngamB: null }); return n; };
const denB = u => u.dang !== 'trang';
/** Sát thương theo đúng bản chiêu đang tung, kể cả khi giữa chừng đã đảo màu */
const stB = (u, c, k) => c.st[hang(u, k)] + c.smpt * u.cs.smpt;
function doiMat(u, dang) { u.dang = dang; const B = dang === 'trang' ? TRANG : DEN; for (const k in B) if (u.gt.chieu[k]) { const c = u.gt.chieu[k] = { ...u.gt.chieu[k], ...B[k] }; if (k === 's1' && dang === 'den' && u.n.nangMi) c.vungXa = 2.6; if (k === 's4' && dang === 'den' && u.n.chanTroi) c.vungXa = 4.2; } }
function daoB(tr, u) { const n = nho(u); doiMat(u, denB(u) ? 'trang' : 'den'); n.daoB = tr.t + 4; u.hoi.p = tr.hoiCua(u, 'p'); tr.bao('beDao', { u: u.ben, den: denB(u) }); }
/** Chiêu đầu tiên sau khi đảo đau hơn 15%, tính cho cả lần dùng chiêu đó */
const heDao = (tr, u) => { const n = nho(u), co = n.daoB > tr.t; n.daoB = 0; return co ? 1.15 : 1; };
/** Choáng hay hất từ Belphegor lên một người: tối đa 2,5 giây trong 6 giây, quá thì chỉ làm chậm 30% */
function khongChe(tr, u, d, giay, hat) {
  if (!laTuong(d) || d.mau <= 0) return; const L = d.nho.beCC = (d.nho.beCC || []).filter(x => tr.t - x[0] < 6), con = 2.5 - L.reduce((s, x) => s + x[1], 0); if (con < 0.1) return tr.lamCham(d, 0.3, giay); const g = Math.min(con, giay); L.push([tr.t, g]); hat ? tr.hatTung(d, g) : tr.choang(d, g);
}
/** Đẩy có trần: trong 4 giây lần thứ hai của Đẩy còn 1,2 đv, lần thứ ba thôi; tổng cộng không quá 4,5 đv */
function dayB(tr, u, d, h, q, laS2) {
  if (!laTuong(d)) { if (d.deDay) { d.x += Math.sin(h) * q; d.z += Math.cos(h) * q; } return; } const L = d.nho.beDay = (d.nho.beDay || []).filter(x => tr.t - x[0] < 4), lan = L.filter(x => x[2]).length; if (laS2) q = lan > 1 ? 0 : lan ? Math.min(q, 1.2) : q; q = Math.min(q, 4.5 - L.reduce((s, x) => s + x[1], 0)); if (laS2) d.nho.beDayT = tr.t; if (q < 0.05) { if (laS2) L.push([tr.t, 0, true]); return; } L.push([tr.t, q, !!laS2]); d.nho.beDayT = tr.t; tr.day(d, h, q, u);
}
/** Uể Oải: đánh chậm, đi chậm, nhánh Lây Nhanh thì đánh yếu đi */
function ueOai(tr, u, d, giay) { if (!laTuong(d)) return; if (!(d.nho.beUe > tr.t)) tr.bao('beUe', { u: u.ben, d: d.ben }); d.nho.beUe = Math.max(d.nho.beUe || 0, tr.t + giay); d.nho.beUeTu = u.ben; }
/** Gây sát thương cho mọi người trong vùng H; he: hệ số chung */
function trungB(tr, u, H, st, k, sau, { cuoi } = {}) { for (const d of tr.quetTrung(u, H, st, { quaCot: true }) || []) { const h = H.dai ? H.g : kc(H, d) > 0.25 ? goc(H, d) : goc(u, d), ca = tr.satThuong(u, d, st, 'phep', { chieu: k, huong: h, cuoi }); if (ca) sau?.(d, h); } }
/** Ba (bốn) mảng đất: một mảng luôn nằm dưới chân địch gần nhất trong 4 đv, còn lại ngẫu nhiên, cách nhau ít nhất 1 đv, phải có sàn */
function chonManh(tr, u) {
  const so = u.n.bonTang ? 4 : 3, P = [], e = tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && kc(d, u) <= 4 && !tr.ngoai(d)).sort((a, b) => kc(a, u) - kc(b, u))[0]; if (e) P.push({ x: e.x, z: e.z });
  for (let i = 0; i < 60 && P.length < so; i++) { const p = diem(u, tr.rnd() * Math.PI * 2, 1.2 + 2.7 * tr.rnd()); if (Math.abs(p.x) > tr.san.w / 2 - 0.4 || Math.abs(p.z) > tr.san.h / 2 - 0.4 || tr.ngoai({ x: p.x, z: p.z, r: 0.5 })) continue; if (P.every(q => kc(p, q) >= (i > 40 ? 1 : 1.6))) P.push(p); } return P;
}
function epXuong(tr, u, p, r, st, giay) { tr.bao('beEp', { u: u.ben, x: p.x, z: p.z, r }); trungB(tr, u, { x: p.x, z: p.z, r }, st, 's1', d => { if (giay) khongChe(tr, u, d, giay); ueOai(tr, u, d, 2); }); }
/** Mặt kia đi kèm khi đủ 5 tầng Ì (Khỏi Cần Đảo): 35% sát thương, không khống chế, không đẩy */
const kemMat = u => u.n.khoiDao && u.nho.iB >= TRAN_I;
/** Kéo mọi thứ của phe kia về tâm hố */
function keoHo(tr, u, v, r) {
  for (const d of tr.dichs(u)) { const k = kc(d, v); if (d.mau <= 0 || k > r + d.r * 0.5 || k < 0.12 || d.vang > 0 || tr.mien(d) || d.neo > 0 || d.vungLuc > tr.t || d.vo?.nang) continue; d.trongHo = tr.t + 2 * DT; if (u.n.chanTroi && v.t < v.bao + 1) d.camLuot = Math.max(d.camLuot, 2 * DT); if (d.bay) continue; const s = Math.min(k, (k < 1.5 ? 4 : 2.6) * DT), h = goc(d, v); tr.nhich(d, Math.sin(h) * s, Math.cos(h) * s); }
  for (const w of tr.vat) if (w.mauMax && !w.dia && !w.can && (w.u - u.ben) % 2 && !w.het) { const k = kc(w, v); if (k < r && k > 0.2) { const h = goc(w, v); w.x += Math.sin(h) * 2.6 * DT; w.z += Math.cos(h) * 2.6 * DT; } }
  for (const p of tr.dan) if (p.loai === 'thuong' && (p.u - u.ben) % 2 && !p.het) { const k = kc(p, v); if (k < r) { p.dich = null; p.huong = goc(p, v); if (k < 0.5) p.het = true; } }
}
const mepCua = (tr, p) => tr.san.vuc ? Math.min(tr.bien.w - Math.abs(p.x), tr.bien.h - Math.abs(p.z)) : 9;
/** Sau lưng địch (theo hướng h) có vực hay tường trong q đv không */
function lungCo(tr, d, h, q) { for (let i = 0.5; i <= q; i += 0.5) { const p = diem(d, h, i); if (tr.san.vuc && tr.ngoai({ x: p.x, z: p.z, r: d.r })) return 'vuc'; if (tr.san.cot.some(c => kc(c, p) < c.r + d.r) || (!tr.san.vuc && (Math.abs(p.x) > tr.san.w / 2 - d.r || Math.abs(p.z) > tr.san.h / 2 - d.r))) return 'tuong'; } return null; }

export default {
  id: 'belphegor',
  tap: [{ ten: 'Đảo đen / trắng', hinh: '☯️', lam: (tr, u) => daoB(tr, u), dang: u => u.dang === 'trang' }, { ten: 'Đủ 5 tầng Ì', hinh: '😴', lam: (tr, u) => { nho(u).iB = TRAN_I; } }, { ten: 'Có sẵn đá trên đầu', hinh: '🪨', lam: (tr, u) => { nho(u).daHe = 1; u.nho.daB = u.n.bonTang ? 4 : 3; tr.moLai(u, 's1', 6, NEM(u)); } }],
  so: {
    ten: 'Belphegor', mau: 0x8a7fb0, mauChu: '#b9aee6',
    chiso: { mau: [1450, 160], smvl: [52, 2.8], giap: [27, 3.6], khang: [31, 1.5], tocDanh: [0.62, 1.8], tocChay: 2.9, tam: 5.5, mana: [440, 50] },
    danh: { tung: 0.24, thu: 0.24, xa: true, tocDan: 14 }, noiTai: { ten: 'Đại Tội: Lười Biếng' }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { ...DEN.s1, phim: 'Q', loai: 'phep', hoi: bac(8, 5.5), mana: 45 },
      s2: { ...DEN.s2, phim: 'E', loai: 'phep', hoi: bac(8, 5), mana: 35, luot: 2, cach: 0.6, theoCap: { luot: [2, 2, 3, 3, 4] } },
      s3: { kieu: 'doiChoB', ten: 'Đổi Chỗ Nằm', phim: 'F', loai: 'phep', luotDi: true, hoi: bac(15, 11), mana: 40, luot: 2, cach: 0.5, tung: 0.12, thu: 0.08, xaLuot: 4.5, st: bac(0, 0) },
      s4: { ...DEN.s4, phim: 'R', loai: 'phep', hoi: [115, 100, 85], mana: 100 },
      p: { kieu: 'daoTrongLucB', ten: 'Trọng Lực Đảo', phim: 'Shift', hoi: [2.5], mana: 0, tung: 0.01, thu: 0.02, tuThan: true, di: 1, giuTang: true },
    },
  },
  dangO(u, k) { return k === 'p' && !denB(u) ? 'trang' : undefined; },
  mauO: (u, k) => k === 's3' ? null : denB(u) ? '#3a3450' : '#d9d2ec',
  tn(u) { const n = Math.floor(u.nho.iB || 0); return [{ n, max: TRAN_I, mau: denB(u) ? '#8a7fb0' : '#f0ebe0' }]; },
  dauDich(tr, u, d) { return d.nho?.beUe > tr.t ? [{ hinh: 'ueB' }] : []; },
  dau(u) { const n = nho(u); u.noiGhe = true; if (u.n.nguNuong) n.iB = 3; doiMat(u, 'den'); },
  /** Đảo màu được cả khi đang báo chiêu nên xử ở đây chứ không đi qua đường tung chiêu */
  ep(tr, u, y) {
    const n = nho(u); n.diB = !!(y.mx || y.mz) && !(u.choang > 0) && !u.bay && !(u.troi > 0); n.ngamB = y.mx || y.mz ? Math.atan2(y.mx || 0, y.mz || 0) : null;
    if (y.chieu === 'p' && u.capC.p > 0 && !(u.hoi.p > 0) && !(u.choang > 0) && !u.bay && !(u.cam > 0) && !u.trongBung) { daoB(tr, u); return { ...y, chieu: undefined }; } return null;
  },
  noi: {
    congST: (tr, u, d, { phu }) => 0.03 * Math.floor(u.nho.iB || 0),
    giam: (tr, u) => 1 - 0.02 * Math.floor(u.nho.iB || 0),
    /** Bị Đẩy mà đập tường: nhánh Đập Vào Đâu Đó, Vụ Nổ Lớn */
    dapTuong(tr, u, d) { const n = d.nho; if (!(tr.t - (n.beDayT ?? -9) < 0.9)) return; n.beDayT = -9; if (u.n.dapDauDo && !n.beSong) tr.satThuong(u, d, 50 + 8 * u.cap + 0.25 * u.cs.smpt, 'phep', { chieu: 'tuong', huong: d.g }); if (n.beSong && u.n.vuNoLon) khongChe(tr, u, d, 0.6); n.beSong = false; },
    buoc(tr, u) {
      const n = u.nho; if (n.iB === undefined) return; const cu = Math.floor(n.iB);
      if (n.diB && !u.gay) { n.iT = Math.min(0, n.iT) - DT; if (n.iT <= -0.5) { n.iT += 0.5; n.iB = Math.max(0, n.iB - 1); } } else { n.iT = Math.max(0, n.iT) + DT; if (n.iT >= 1 - 1e-9) { n.iT = 0; n.iB = Math.min(TRAN_I, n.iB + 1); } }
      if (n.iB !== cu) tr.bao('beI', { u: u.ben, so: n.iB }); const cs = 3 * n.iB; if (cs !== n.iCS) { u.cs.tangToc += cs - n.iCS; n.iCS = cs; }
      if (u.n.goiEm && n.iB >= TRAN_I && tr.t >= n.goiB) { n.goiB = tr.t + 8; tr.taoKhien(u, 60 + 10 * u.cap + 0.25 * u.cs.smpt, 6); }
      const can = u.n.layNhanh ? 1.5 : 2.5; for (const d of tr.dichs(u)) { const m = d.nho; if (kc(d, u) <= 5) { if ((m.beO = (m.beO || 0) + DT) >= can) ueOai(tr, u, d, 0.15); } else m.beO = 0; if (m.beUe > tr.t && m.beUeTu === u.ben) { tr.chamTocDanh(d, 0.15, 0.1); if (!(d.nho.beChamT > tr.t)) { d.nho.beChamT = tr.t + 0.36; tr.lamCham(d, 0.1, 0.4); } if (u.n.layNhanh) d.yeu = { m: Math.max(0.15, d.yeu?.het > tr.t ? d.yeu.m : 0), het: tr.t + 0.1 }; } }
      if (u.lai.s1?.c.kieu === 'nemDaB' || u.gay?.c?.kieu === 'nemDaB' || n.nemB > tr.t) u.hoi.s1 = tr.hoiCua(u, 's1'); else if (n.daB) { n.daB = 0; tr.bao('beRot', { u: u.ben }); }
    },
  },
  kieu: {
    daoTrongLucB(tr, u, g) { if (!hetDa(g)) return; daoB(tr, u); tr.thuChieu(u, g); },
    epB(tr, u, g) {
      const c = g.c, r = c.vungXa; if (!g.p) { g.p = trongSan(tr, diemNgam(tr, u, g)); g.heB = heDao(tr, u); baoVung(tr, u, g.p, r, c.tung, 1.5); tr.bao('beRung', { u: u.ben, x: g.p.x, z: g.p.z, r, giay: c.tung }); } if (!hetDa(g)) return;
      const st = stB(u, c, 's1') * g.heB, p = g.p; epXuong(tr, u, p, r, st, c.choang[hang(u, 's1')]); if (u.n.epHaiLan) { baoVung(tr, u, p, r, 1, 1.1); hen(tr, u, 1, t => epXuong(t, u, p, r, st * 0.5, 0)); }
      if (kemMat(u)) { const P = chonManh(tr, u); tr.bao('beBat', { u: u.ben, ds: P.map(q => [q.x, q.z]), so: 0 }); for (const q of P) trungB(tr, u, { x: q.x, z: q.z, r: 0.75 }, 0.35 * stB(u, TRANG.s1, 's1') * g.heB, 's1'); } tr.thuChieu(u, g);
    },
    hatB(tr, u, g) {
      const c = g.c; if (!g.P) { g.P = chonManh(tr, u); g.heB = heDao(tr, u); for (const p of g.P) baoVung(tr, u, p, 0.8, c.tung, 1.1); } if (!hetDa(g)) return; const st = stB(u, c, 's1') * g.heB, da = new Set(), n = nho(u);
      for (const p of g.P) trungB(tr, u, { x: p.x, z: p.z, r: 0.8 }, st, 's1', d => { if (da.has(d)) return; da.add(d); khongChe(tr, u, d, 0.6, true); ueOai(tr, u, d, 2); });
      tr.bao('beBat', { u: u.ben, ds: g.P.map(q => [q.x, q.z]), so: g.P.length }); n.daB = g.P.length; n.daHe = g.heB; tr.moLai(u, 's1', 6, NEM(u));
      if (kemMat(u)) { const e = tr.dich(u), p = e.mau > 0 && kc(e, u) < 8 ? { x: e.x, z: e.z } : diem(u, u.g, 3); epXuong(tr, u, p, u.n.nangMi ? 2.6 : 2.2, 0.35 * stB(u, DEN.s1, 's1') * g.heB, 0); } tr.thuChieu(u, g);
    },
    /** Ném lần lượt các tảng đá đang lơ lửng */
    nemDaB(tr, u, g) {
      if (!hetDa(g)) return; const n = nho(u), p = trongSan(tr, diemNgam(tr, u, g)), so = n.daB, r = g.c.vungXa, trung = {}, st = (DA.st[hang(u, 's1')] + DA.smpt * u.cs.smpt) * n.daHe; n.nemB = tr.t + (so - 1) * DA.cach + 0.05;
      for (let i = 0; i < so; i++) hen(tr, u, 0.01 + i * DA.cach, t => { n.daB = Math.max(0, n.daB - 1); t.bao('beNem', { u: u.ben, i: so - 1 - i, x: p.x, z: p.z, r, giay: DA.bay }); baoVung(t, u, p, r, DA.bay, 1.3); hen(t, u, DA.bay, q => { q.bao('beDaRoi', { u: u.ben, x: p.x, z: p.z, r }); for (const d of q.quetTrung(u, { x: p.x, z: p.z, r }, st, { quaCot: true }) || []) { const lan = trung[d.ben] || 0; trung[d.ben] = lan + 1; q.satThuong(u, d, st * (lan ? 0.7 : 1), 'phep', { chieu: 's1', huong: kc(p, d) > 0.2 ? goc(p, d) : goc(u, d) }); } }); }); tr.thuChieu(u, g);
    },
    hutB(tr, u, g) {
      const c = g.c; if (!g.heB) { g.heB = heDao(tr, u); nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(u.g) * c.dai, u.z + Math.cos(u.g) * c.dai], c.rong, c.tung, 1.7); tr.bao('beNgoac', { u: u.ben, huong: u.g, dai: c.dai, rong: c.rong, giay: c.tung }); } if (!hetDa(g)) return;
      const st = stB(u, c, 's2') * g.heB; tr.bao('beHut', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai, rong: c.rong });
      for (const d of tr.quetTrung(u, { x: u.x, z: u.z, g: u.g, dai: c.dai, rong: c.rong }, st, { quaCot: true }) || []) {
        const moi = !(d.nho?.beHut > tr.t); if (!tr.satThuong(u, d, moi ? st : st * 0.5, 'phep', { chieu: 's2', huong: goc(d, u) })) continue; ueOai(tr, u, d, 2); if (!moi || d.mau <= 0) continue; if (d.nho) d.nho.beHut = tr.t + 4;               // cùng một người: 4 giây mới bị kéo lại
        const h = goc(d, u); let q = Math.min(6, kc(d, u) - XA_HUT); if (q < 0.15) { khongChe(tr, u, d, CH_HUT); continue; } for (let i = 0.3; i < q; i += 0.3) { const e = diem(d, h, i); if (tr.san.vuc && tr.ngoai({ x: e.x, z: e.z, r: d.r })) { q = i; break; } } khongChe(tr, u, d, CH_HUT + 0.16 + 0.03 * q); nem(tr, u, d, h, q, { giay: 0.16 + 0.03 * q }); if (u.n.dinhGhe) tr.lamCham(d, 0.3, 2);
      }
      if (kemMat(u)) trungB(tr, u, { x: u.x, z: u.z, g: u.g, dai: 6, rong: 0.8 }, 0.35 * stB(u, TRANG.s2, 's2') * g.heB, 's2'); tr.thuChieu(u, g);
    },
    dayB(tr, u, g) {
      const c = g.c; if (!g.heB) { g.heB = heDao(tr, u); nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(u.g) * c.dai, u.z + Math.cos(u.g) * c.dai], c.rong, c.tung, 1.4); } if (!hetDa(g)) return; const st = stB(u, c, 's2') * g.heB, h = u.g;
      tr.bao('beDay', { u: u.ben, x: u.x, z: u.z, huong: h, dai: c.dai, rong: c.rong }); trungB(tr, u, { x: u.x, z: u.z, g: h, dai: c.dai, rong: c.rong }, st, 's2', d => { ueOai(tr, u, d, 2); dayB(tr, u, d, h, 2.5, true); });
      if (kemMat(u)) trungB(tr, u, { x: u.x, z: u.z, g: h, dai: 8, rong: 0.8 }, 0.35 * stB(u, DEN.s2, 's2') * g.heB, 's2'); tr.thuChieu(u, g);
    },
    doiChoB(tr, u, g) {
      if (!hetDa(g)) return; let q = g.c.xaLuot; const cu = { x: u.x, z: u.z }; for (; q > 0.4; q -= 0.2) { const p = diem(u, u.g, q); if (Math.abs(p.x) < tr.san.w / 2 - u.r && Math.abs(p.z) < tr.san.h / 2 - u.r && !tr.ngoai({ x: p.x, z: p.z, r: u.r })) break; }
      const p = diem(u, u.g, Math.max(0, q)); hien(tr, u, p.x, p.z); tr.bao('beCho', { u: u.ben, x: cu.x, z: cu.z, x1: u.x, z1: u.z }); const d = tr.dich(u); if (d.mau > 0) u.g = goc(u, d); tr.thuChieu(u, g);
    },
    hoDenB(tr, u, g) {
      const c = g.c; if (!g.p) { g.p = trongSan(tr, diemNgam(tr, u, g)); g.heB = heDao(tr, u); baoVung(tr, u, g.p, c.vungXa, c.tung, 2); } if (!hetDa(g)) return; const R = c.vungXa, p = g.p, i = hang(u, 's4'), nhip = (c.nhip[i] + 0.07 * u.cs.smpt) * g.heB, st = stB(u, c, 's4') * g.heB;
      tr.themVat({ loai: 'hoDenB', u: u.ben, x: p.x, z: p.z, r: R, song: c.bao + 3.02, bao: c.bao, nguy: R + 0.3, nguyNang: 2.4, dat: false, dem: 0, buoc(t, v) {
        if (v.t < v.bao) return; if (!v.mo) { v.mo = true; t.bao('beHo', { u: u.ben, id: v.id, x: v.x, z: v.z, r: R }); } keoHo(t, u, v, R); if (v.t - v.bao >= (v.dem + 1) * 0.5 - 1e-9 && v.dem < 6) { v.dem++; trungB(t, u, { x: v.x, z: v.z, r: R }, nhip, 's4', d => ueOai(t, u, d, 2), { cuoi: true }); }
        if (v.dem >= 6 && !v.noB) { v.noB = true; t.bao('beNo', { u: u.ben, x: v.x, z: v.z, r: R, den: true }); trungB(t, u, { x: v.x, z: v.z, r: R }, st, 's4', d => khongChe(t, u, d, 0.7), { cuoi: true }); v.het = 'no'; }
      } }); tr.thuChieu(u, g);
    },
    hoTrangB(tr, u, g) {
      const c = g.c; if (!g.p) { g.p = trongSan(tr, diemNgam(tr, u, g)); g.heB = heDao(tr, u); baoVung(tr, u, g.p, c.vungXa, c.tung, 1.6); } if (!hetDa(g)) return; const R = c.vungXa, p = g.p, i = hang(u, 's4'), nhip = (c.nhip[i] + 0.07 * u.cs.smpt) * g.heB, st = stB(u, c, 's4') * g.heB, QD = [1.2, 0.9, 0.6, 0.3, 0.3, 0.3];
      tr.themVat({ loai: 'hoTrangB', u: u.ben, x: p.x, z: p.z, r: R, song: c.bao + 3.02, bao: c.bao, nguy: R + 0.3, nguyNang: 1.8, dat: false, dem: 0, buoc(t, v) {
        if (v.t < v.bao) return; if (!v.mo) { v.mo = true; t.bao('beHo', { u: u.ben, id: v.id, x: v.x, z: v.z, r: R, trang: true }); } for (const q of t.dan) if (q.loai === 'thuong' && (q.u - u.ben) % 2 && !q.het && kc(q, v) < R) { q.het = true; t.bao('beHatDan', { u: u.ben, x: q.x, z: q.z, huong: goc(v, q) }); }
        if (v.t - v.bao >= v.dem * 0.5 && v.dem < 6) { const q = QD[v.dem++]; t.bao('beSong', { u: u.ben, x: v.x, z: v.z, r: R, m: q / 1.2 }); trungB(t, u, { x: v.x, z: v.z, r: R }, nhip, 's4', (d, h) => { ueOai(t, u, d, 2); dayB(t, u, d, h, q); }, { cuoi: true }); }
        if (v.t - v.bao >= 3 - 1e-9 && !v.noB) {
          v.noB = true; t.bao('beNo', { u: u.ben, x: v.x, z: v.z, r: 4.5 }); trungB(t, u, { x: v.x, z: v.z, r: 4.5 }, st, 's4', (d, h) => { if (laTuong(d)) d.nho.beSong = true; dayB(t, u, d, h, 3); }, { cuoi: true }); v.het = 'no';
          if (u.n.vuNoLon && u.mau > 0 && !u.bay && kc(u, v) < 4.7) { const e = t.dich(u), h = u.nho.ngamB ?? huongThoat(t, u, e, 5), q = trongSan(t, diem(u, h, Math.min(6, 5)), 0.6); u.gay = { ten: 's4', c: { kieu: 'bayGheB', ten: 'Bay Ghế', tung: 0, thu: 0.05, di: 0, liLuc: true, denB: q }, t: 0, pha: 'tung', lai: true }; }
        }
      } }); tr.thuChieu(u, g);
    },
    /** Vụ Nổ Lớn: ghế bị chính Hố Trắng hất bay tới chỗ đã chọn */
    bayGheB(tr, u, g) { if (g.xongB) return; if (!g.moB) { g.moB = true; tr.bao('beBay', { u: u.ben, x: g.c.denB.x, z: g.c.denB.z }); } if (bayToi(tr, u, g, g.c.denB, 0.42, 1.2)) { g.xongB = true; tr.thuChieu(u, g); } },
  },
  nhanh: {
    3: [{ id: 'nangMi', ten: 'Nặng Mi Mắt', mota: 'Ép rộng 2.6 đv thay vì 2.2' }, { id: 'daToHon', ten: 'Đá To Hơn', mota: 'Vùng rơi mỗi tảng đá 2 đv thay vì 1.6' }, { id: 'nguNuong', ten: 'Ngủ Nướng', mota: 'Đầu hiệp có sẵn 3 tầng Ì' }],
    6: [{ id: 'dinhGhe', ten: 'Dính Ghế', mota: 'Địch bị Hút xong chậm 30% trong 1.5s' }, { id: 'dapDauDo', ten: 'Đập Vào Đâu Đó', mota: 'Đẩy làm địch đập tường: thêm 50 +8/cấp +25% SMPT' }, { id: 'layNhanh', ten: 'Lây Nhanh', mota: 'Uể Oải sau 1.5s, và giảm 15% sát thương gây ra' }],
    9: [{ id: 'epHaiLan', ten: 'Ép Hai Lần', mota: '1s sau Ép, vùng đó ép thêm một lần 50% sát thương, không choáng' }, { id: 'bonTang', ten: 'Bốn Tảng', mota: 'Hất bật 4 mảng đất, ném 4 tảng đá' }, { id: 'goiEm', ten: 'Gối Êm', mota: 'Đủ 5 tầng Ì: mỗi 8s nhận giáp ảo 60 +10/cấp +25% SMPT' }],
    12: [{ id: 'chanTroi', ten: 'Chân Trời Sự Kiện', mota: 'Hố Đen rộng 4.2 đv, 1s đầu địch trong hố không lướt được' }, { id: 'vuNoLon', ten: 'Vụ Nổ Lớn', mota: 'Hố Trắng nổ thì hất luôn cả mình bay 5 đv theo hướng đang bấm đi, sóng lớn làm địch đập tường thì choáng 0.6s' }, { id: 'khoiDao', ten: 'Khỏi Cần Đảo', mota: 'Đủ 5 tầng Ì thì S1, S2 kèm luôn mặt kia ở 35% sát thương' }],
  },
  lenh: { ten: 'Mở hố!', hinh: '🕳️', chieu: 's4', mota: 'Mở Hố Đen vào địch, hoặc Hố Trắng quanh mình khi bị áp sát' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1, 2], 6: [0, 1, 2], 9: [0, 1, 2], 12: [0, 1, 2] } },
  /** Gặp Belphegor: hết hai lượt dịch chuyển thì nó chậm nhất sân, lao vào; còn đủ chiêu thì đánh xa đứng ngoài 8,5 đv */
  gap(tran, u, d, m, y, di) { if (u.gay || m.bo) return; const k = kc(u, d), het = d.luot?.s3 && d.luot.s3.n === 0; if (!het && u.cs.tam > 6.4 && k < 7 && !(d.choang > 0.3)) di(tran, u, d, m, { cuLy: Math.min(8.6, u.cs.tam + 0.3), vong: m.vong }); },
  nghi: nghiChung({
    cuLy: o => o.m.beXa > 2 ? 6 : 6.4,
    /** Nằm yên trừ khi địch ra xa quá lâu, đứng sát vực, hoặc đang nằm trong vùng nguy hiểm */
    dungYen(o) {
      const { u, d, tran, k, m } = o, dt = Math.min(0.3, tran.t - (m.beLuc ?? tran.t)); m.beLuc = tran.t; m.beXa = k > 8.3 || (k > 5.2 && !o.nhin) ? (m.beXa || 0) + dt : Math.max(0, (m.beXa || 0) - 2 * dt);
      if (mepCua(tran, u) < 2.2) return false; if (tran.vat.some(v => v.nguy && (v.u - u.ben) % 2 && !v.het && (v.doan ? trongDoan(u, v) : kc(u, v) < v.nguy + u.r))) return false; if (tran.lua && hyp(u.x - (tran.lua.x || 0), u.z - (tran.lua.z || 0)) > (tran.lua.r ?? 99) - 1.6) return false; if (tran.da?.some(q => kc(q, u) < (q.r || 1.2) + 1)) return false; return m.beXa < 2;
    },
    toi(o) { return mepCua(o.tran, o.u) < 2.2 ? diem(o.u, goc(o.u, { x: 0, z: 0 }), 2.5) : null; },
    chon(o) {
      const { u, d, k, co, lai, mauU, mauD, tran, y } = o, n = nho(u), den = denB(u), h = goc(u, d), kcd = d.choang > 0.25 || d.troi > 0.3, L = u.luot.s2, luot = L ? L.n : 0, dayDuoc = (d.nho.beDay || []).filter(x => tran.t - x[0] < 4 && x[2]).length < 1, ho = tran.vat.find(v => v.loai === 'hoDenB' && v.u === u.ben && !v.het), trongH = ho && kc(d, ho) < ho.r + 0.3, lung = k < 6.4 ? lungCo(tran, d, h, 2.6) : null, muon = lung || k < 2.6 ? 'trang' : 'den';
      const hutDuoc = den && co('s2') && k > 4 && k < 7.8 && !(d.nho.beHut > tran.t) && !kcd && !trongH, khoNe = d.gay || mauD < 0.4 || !['s1', 's2', 's3', 'p'].some(q => d.gt.chieu[q]?.luotDi && d.capC[q] > 0 && o.hoiD(q) < 0.3);      // còn hút được thì để dành Ép: hút trước, Ép ngay sau
      const ngam = (q, x = k) => { y.ngamDat = h; y.xaDat = x; return q; };
      if (lai('s1') && !o.batTu && k < 9.2) { const con = u.lai.s1.t; if (kcd || trongH || (d.gay && d.gay.c?.tung > 0.3) || con < 1.1) return ngam('s1'); }
      if (co('s4') && !o.batTu) { if (den && k < 8 && (kcd || (mauD < 0.6 && !['s1', 's2', 's3', 'p'].some(q => d.gt.chieu[q]?.luotDi && d.capC[q] > 0 && o.hoiD(q) < 0.4)))) return ngam('s4'); if (mauU < 0.4 && k < 3) { if (den && co('p')) return 'p'; if (!den) return ngam('s4', 0.1); } }
      if (co('s2') && !o.batTu && !(trongH && !den)) {
        if (!den && k < 6 && (k < 2.8 || lung) && dayDuoc) return ngam('s2'); if (den && muon === 'trang' && co('p') && dayDuoc && !trongH) return 'p';
        if (hutDuoc && (co('s1') || lai('s1') || co('s4') ? khoNe || tran.rnd() < 0.08 : luot > 2 && u.hoi.s1 > 2.5 && khoNe)) return ngam('s2');
      }
      if (co('s3') && k < 2.1 && !lai('s1') && !(co('s2') && !den)) { const L3 = u.luot.s3?.n || 0; if (L3 > 0) { let tot = null, dm = -9; for (let i = 0; i < 12; i++) { const g2 = i * Math.PI / 6, p = diem(u, g2, 4.5); if (Math.abs(p.x) > tran.san.w / 2 - 0.6 || Math.abs(p.z) > tran.san.h / 2 - 0.6 || mepCua(tran, p) < 2.2) continue; const s = Math.min(6.5, kc(p, d)) + (lungCo(tran, d, goc(p, d), 2.5) ? 1.2 : 0) + 0.1 * mepCua(tran, p); if (s > dm) { dm = s; tot = g2; } } if (tot !== null) { y.ngamDat = tot; return 's3'; } } }
      if (co('s1') && !lai('s1') && !o.batTu) { if (!den && k < 4.2) return 's1'; if (den && k < 8.6 && !hutDuoc && (kcd || trongH || d.gay || (k < 6.5 && tran.rnd() < 0.12))) return ngam('s1', Math.min(8, k)); }
      if (co('p') && !lai('s1') && !trongH && (den ? k < 2.4 && (co('s1') || (co('s2') && dayDuoc)) : k > 3.4 && !lung && (co('s1') || luot > 1))) return 'p'; return null;
    },
  }),
};
const NEM = u => ({ kieu: 'nemDaB', ten: 'Ném Đá', loai: 'phep', tung: 0.12, thu: 0.1, di: 0.6, xa: 9, vungXa: u.n.daToHon ? 2 : DA.r });
const trongDoan = (u, v) => { const [a, b, c, d] = v.doan, L = hyp(c - a, d - b) || 1, s = kep(((u.x - a) * (c - a) + (u.z - b) * (d - b)) / L, 0, L); return hyp(u.x - a - (c - a) / L * s, u.z - b - (d - b) / L * s) < v.nguy + u.r * 0.5; };
