// PACTUM (MAMMON): Đại Tội Lòng Tham, SP DPS. Gom Vật Sở Hữu suốt trận, càng nhiều càng may; chia vận may cho đồng đội.
// Chí Mạng Kép và kẹt chiêu chạy nhờ ba móc trong sim.js: u.loc (quay chí mạng đòn thường), u.chiChieu (chiêu cũng chí mạng được), u.vanRui.
// Người dùng chê chiêu cuối chán và cả bộ quá yếu (29/12/2026): Tất Tay giờ gọi Mammon trồi lên từ kho báu, hai bàn tay vơ địch vào miệng kho,
// móc túi từng nhịp rồi bóp nát; sau đó Pactum hiện nguyên hình ác quỷ suốt Giờ Vàng.
// Hai số ngẫu nhiên của đòn kế (pcRo) bốc sẵn ngay sau đòn trước, nên màu đồng xu trên tay luôn báo đúng kết quả, và tự đổi khi tỉ lệ đổi.
import { DT } from '../data.js';
import { hyp, kc, goc, lechGoc, kep, diem } from '../toan.js';
import { bac, hetDa, noTron, trongSan, hien, diemNgam } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
const CHIA = 8, bacS = (u, k, a, b) => a + (b - a) * (Math.max(1, u.capC[k]) - 1) / 4;
export const vatSH = u => u.nhoTran?.pcVat || 0;
/** Bậc của Đồng Xu Mammon: đồng, bạc, vàng, đen */
export const bacXu = u => { const v = vatSH(u); return v >= 90 ? 3 : v >= 50 ? 2 : v >= 20 ? 1 : 0; };
const nhip = u => [6.5, 5.5, 5.5, 4.5][bacXu(u)];
/** Kho Mammon: mở miệng, số nhịp móc túi, lúc bóp, tốc độ hút (đv mỗi giây) */
export const KHO = { mo: 0.6, nhip: 0.42, so: 4, bop: 0.55, hut: 2.4 };
export const laQuy = (tr, u) => u.nho.pcQuy > tr.t;
export const themVatSH = (tr, u, n, vi) => { if (!u || u.mau <= 0 || u.id !== 'pactum') return; const cu = bacXu(u); u.nhoTran.pcVat = vatSH(u) + n; tr.bao('pcVat', { u: u.ben, n, vi, len: bacXu(u) > cu ? bacXu(u) : 0 }); };
const song = p => p && p.mau > 0, gan = (p, u) => p === u || kc(p, u) <= CHIA;
/** Người có đang nhận Chia Lãi không: ra khỏi 8 đv thì còn 2 giây, Pactum chết là mất ngay */
const coChia = (tr, p, u) => u !== p && song(p) && u.nho.pcChia > tr.t;
export function tiLe(tr, p, u, d) {
  const n = u.nho, minh = u === p; let t = u.cs.chiTho ?? u.cs.chiMang;
  if (minh) t += 0.003 * vatSH(p) + (p.n.coPhan && !tr.bans(p).length ? 0.05 : 0); else if (coChia(tr, p, u)) t += (p.n.coPhan ? 0.18 : 0.12) + 0.001 * vatSH(p);
  if (n.pcDT > tr.t) t += n.pcDTm; if (n.pcGio > tr.t) t += n.pcGioC; const N = song(p) && p.nho.pcNo; if (N && d && N.d === d.ben && gan(p, u)) t += bacS(p, 's2', 0.2, 0.35); return t;
}
export const vanMay = (tr, p, u, t = 0) => (song(p) && (u === p || coChia(tr, p, u)) && !(p.nho.pcXui > tr.t) ? 0.1 + 0.0015 * vatSH(p) : 0) + Math.max(0, t - 1);
/** Đòn kế của u lên d là gì: 0 thường, 1 chí mạng, 2 Kép. Không đụng vào ngẫu nhiên nên phần hình gọi thoải mái */
export function xemDon(tr, u, d) {
  const n = u.nho, p = n.pcP; if (!p || !n.pcRo) return 0; const t = tiLe(tr, p, u, d), vm = vanMay(tr, p, u, t);
  if (u === p && n.pcMat === 'sap' && bacXu(u) < 3) return 0; const ngua = n.pcNgua; if (!(ngua || n.pcChac || n.pcRo[0] < t)) return 0;
  return n.pcRo[1] < vm || n.pcGio > tr.t || (n.pcDT > tr.t && n.pcKep) || ngua > 1 ? 2 : 1;
}
/** Móc u.loc: một đòn đánh thường vừa trúng tướng */
function locDon(tr, u, d, o) {
  const n = u.nho, p = n.pcP; let q = xemDon(tr, u, d); if (o.chi && !q) q = n.pcRo[1] < vanMay(tr, p, u) ? 2 : 1; const du = Math.max(0, vanMay(tr, p, u, tiLe(tr, p, u, d)) - 1);
  n.pcRo = [tr.rnd(), tr.rnd()]; if (u === p && n.pcMat === 'sap') { themVatSH(tr, u, 1, 'sap'); n.pcMat = null; } n.pcNgua = 0; n.pcChac = false; if (u === p && n.pcMat === 'ngua') n.pcMat = null; if (q) sauChi(tr, p, u, d, q);
  return { chi: q, he: q > 1 ? 1.5 * (1 + du) : 1 };
}
/** Móc u.chiChieu: chiêu cũng chí mạng được. Pactum luôn có (trừ chiêu cuối), đồng đội phải đang được Đầu Tư */
function chiChieu(tr, u, d, k) {
  const n = u.nho, p = n.pcP; if (!p || (u === p ? k === 's4' : !(n.pcDT > tr.t))) return 0; const t = tiLe(tr, p, u, d); if (tr.rnd() >= t) return 0; const q = tr.rnd() < vanMay(tr, p, u, t) || n.pcGio > tr.t || (n.pcDT > tr.t && n.pcKep) ? 2 : 1; sauChi(tr, p, u, d, q); return q;
}
function sauChi(tr, p, u, d, q) {
  const n = u.nho; if (q > 1) n.pcKep = false; if (!song(p)) return; const P = p.nho, k = u === p ? 'pcLuc' : 'pcHoa'; if ((u === p || coChia(tr, p, u) || n.pcDT > tr.t || n.pcGio > tr.t) && !(P[k] > tr.t)) { P[k] = tr.t + 2; themVatSH(tr, p, 1, u === p ? 'chi' : 'hoaHong'); if (u !== p) tr.bao('pcHoaHong', { u: p.ben, b: u.ben }); }
  if (q > 1) { tr.bao('pcKep', { u: u.ben, d: d.ben }); if (p.n.coTuc && !(P.pcCoT > tr.t)) { const ban = tr.bans(p).length; if (ban ? u !== p : true) { P.pcCoT = tr.t + 2; for (const b of ban ? [p, u] : [p]) tr.hoiMau(b, b.mauMax * (ban ? 0.03 : 0.02), 'chieu'); } } }
}
/** Vận Rủi lên mọi địch quanh p */
function gieoRui(tr, u, p) { for (const e of tr.dichs(u)) if (e.mau > 0 && kc(e, p) - e.r <= 2 && !((e.nho.pcRuiL ?? -9) > tr.t) && !tr.mien(e)) { e.vanRui = tr.t + 3; e.nho.pcRuiL = tr.t + 6; tr.bao('pcRui', { u: u.ben, d: e.ben }); } }
/** Xu rơi trên sàn, văng về phía Pactum hoặc bạn đứng gần hơn */
function xuRoi(tr, u, d, i) {
  const b = tr.bans(u).find(e => kc(e, d) < kc(u, d) + 2), h = goc(d, b || u) + (tr.rnd() - 0.5) * 1.3 + (i ? (tr.rnd() < 0.5 ? 1.5 : -1.5) : 0), p = trongSan(tr, diem(d, h, 1.5 + d.r), 0.5); tr.bao('pcVang', { u: u.ben, x: d.x, z: d.z, x1: p.x, z1: p.z });
  tr.themVat({ loai: 'xuRoi', u: u.ben, x: p.x, z: p.z, tx: d.x, tz: d.z, r: 0.3, song: 4.3, dat: false, buoc(t, v) {
    if (v.t < 0.3) return; for (const e of t.tuong) { if (!(e.mau > 0) || e.trongBung) continue; const minh = e === u, ban = !((e.ben - u.ben) % 2); if (kc(e, v) > e.r + v.r + 0.12 + (ban && u.n.nhatNhanh ? 1.2 : 0)) continue;
      if (!ban) { v.het = 'giam'; return; } v.het = 'nhat'; themVatSH(t, u, 1, 'xu'); if (minh) t.bot(u, 's1', 2); else if (e.nho.pcP) e.nho.pcChac = true; t.bao('pcNhat', { u: e.ben, x: v.x, z: v.z }); return; }
  } });
}
const heDT = (tr, u, b) => b === u ? (u.n.haiHopDong && !tr.bans(u).length ? 0.95 : 0.75) : 1;
function dauTu(tr, u, b) { const k = heDT(tr, u, b), m = bacS(u, 's2', 0.2, 0.35) * k; Object.assign(b.nho, { pcDT: tr.t + 5, pcDTm: m, pcKep: true, pcCho: u.ben }); b.nhanh.push({ m: 0.15 * k, t: 5 }); tr.tangTocDanh(b, 'dauTuPC', m, 5); tr.troLuc(b, 'dauTuPC', 0.12 * k, 5); u.nho.pcDTb = b.ben; tr.bao('pcDauTu', { u: u.ben, b: b.ben }); }
function chuyenGK(tr, u, d) {
  if (tr.voPhep?.(d, u, u.soChieu)) return tr.bao('chanChieu', { u: d.ben }); const lau = u.n.kheUocVV ? 12 : 5; u.nho.pcNo = { d: d.ben, t: 0, het: lau, tra: 0, can: u.n.dieuKhoan ? 7 : 5, he: u.n.dieuKhoan ? 7 / 4 : 5 / 3, ma: -1 };
  d.nhanh.push({ m: 0.15, t: lau }); tr.tangTocDanh(d, 'giaoKeoPC', 0.15, lau); tr.bao('pcGiaoKeo', { u: u.ben, d: d.ben, giay: lau });
}
/** Hết giờ vay: đòi nợ */
function sietNo(tr, u, N) {
  const d = tr.tuong[N.d]; u.nho.pcNo = null; if (!d || d.mau <= 0) return; const xa = kc(u, d) > 9; if (u.n.tichThu && d.khien.length) { d.khien = []; tr.bao('voKhien', { u: d.ben }); }
  const st = tr.stChieu(u, 's2') * (xa ? 0.5 : 1) * (1 + (u.n.kheUocVV ? 0.6 * kep((N.t - 5) / 7, 0, 1) : 0)); tr.bao('pcSiet', { u: u.ben, d: d.ben, xa }); tr.satThuong(u, d, st, 'vl', { chieu: 's2', huong: goc(u, d), ma: -7 }); delete d.nhanhDanh.giaoKeoPC; tr.lamCham(d, u.n.laiCao ? 0.4 : 0.3, 2.5); tr.chamTocDanh(d, 0.3, 2.5); themVatSH(tr, u, 1, 'no');
}
function gioVang(tr, u, b, giay) { const i = Math.max(1, u.capC.s4) - 1; b.nho.pcGio = tr.t + giay; b.nho.pcGioC = [0.15, 0.2, 0.25][i]; tr.tangTocDanh(b, 'gioVangPC', [0.3, 0.4, 0.5][i], giay); tr.bao('pcGioVang', { u: b.ben, giay }); }
let maK = 0;
function thaXuTo(tr, u, p, lan = 0) {
  const c = u.gt.chieu.s4, thang = tr.rnd() < Math.min(0.9, 0.5 + vanMay(tr, u, u, tiLe(tr, u, u))), st = tr.stChieu(u, 's4');
  const i = Math.max(1, u.capC.s4) - 1, doi = t => [u, ...t.bans(u)].filter(b => b.mau > 0), trong = (t, v) => t.dichs(u).filter(e => e.mau > 0 && !(e.vang > 0) && kc(e, v) < v.r + e.r * 0.4);
  tr.themVat({ loai: 'khoMammon', u: u.ben, x: p.x, z: p.z, r: c.vungXa, thang, ma: ++maK, moc: 0, song: KHO.mo + KHO.nhip * KHO.so + KHO.bop, nguy: c.vungXa + 0.3, nguyNang: 3, dat: false, buoc(t, v) {
    if (v.t < KHO.mo) return; for (const e of trong(t, v)) if (!t.mien(e)) { e.cham.push({ m: 0.45, t: 0.05 }); const k = kc(e, v); if (k > 0.35 && !e.bay && !e.bat && !e.khongDay) t.nhich(e, (v.x - e.x) / k * KHO.hut * DT, (v.z - e.z) / k * KHO.hut * DT); }
    if (v.moc >= KHO.so || v.t < KHO.mo + v.moc * KHO.nhip) return; v.moc++; const ds = []; for (const e of trong(t, v)) { const ca = t.satThuong(u, e, c.moc[i] + c.mocVL * u.cs.smvl, 'vl', { chieu: 's4', huong: goc(e, v), ma: 'pck' + v.ma + '_' + v.moc }); if (ca > 0) { ds.push(e.ben); for (const b of doi(t)) t.gopKhien(b, 'mammon', ca * 0.7, 0.25 * b.mauMax, 6); } } if (ds.length) themVatSH(t, u, ds.length, 'moc'); t.bao('pcMoc', { u: u.ben, x: v.x, z: v.z, ds, lan: v.moc });
  }, tan(t, v) {
    noTron(t, u, v.x, v.z, v.r, st * (thang ? 1 : 0.75), { chieu: 's4', sau: e => t.choang(e, thang ? 0.9 : 0.4) }); t.bao('pcXuTo', { u: u.ben, x: v.x, z: v.z, r: v.r, thang });
    const giay = thang ? 7 : u.n.nhaCai ? 6 : 4; if (thang) themVatSH(t, u, 3, 'thang'); for (const b of doi(t)) gioVang(t, u, b, giay); if (u.mau > 0) { u.nho.pcQuy = t.t + giay; u.nhanh.push({ m: 0.2, t: giay }); u.no = giay; t.bao('pcHoaQuy', { u: u.ben, giay }); } if (thang) return;
    u.nho.pcXui = t.t + 4; if (!lan) u.hoi.s4 *= 0.6;
    if (u.n.nhaCai && !lan) t.themVat({ loai: 'hen', u: u.ben, x: v.x, z: v.z, song: 2, dat: false, tan: q => { if (u.mau > 0) { const e = q.dich(u); thaXuTo(q, u, e && e.mau > 0 && kc(e, u) < 10 ? trongSan(q, e) : { x: v.x, z: v.z }, 1); } } });
  } });
}
/** Đầu Tư cho ai: bạn trong hướng ngắm; chạm nhanh hoặc máy thì bạn gần nhất đang đánh được; không có thì chính mình */
function nguoiNhan(tr, u, y) { const ds = tr.bans(u).filter(b => !b.trongBung && kc(b, u) - b.r <= 7); if (!ds.length) return u; if (u.nguoi && y?.ngam !== undefined && y.keo !== false) return ds.find(b => Math.abs(lechGoc(goc(u, b), y.ngam)) < 0.45) || u; return ds[0]; }
export default {
  id: 'pactum',
  tap: [{ ten: '+20 Vật Sở Hữu', hinh: '🪙', lam: (tr, u) => themVatSH(tr, u, 20, 'thu') }, { ten: 'Giờ Vàng', hinh: '✨', lam: (tr, u) => gioVang(tr, u, u, 6) }, { ten: 'Hiện nguyên hình', hinh: '😈', lam: (tr, u) => { gioVang(tr, u, u, 7); u.nho.pcQuy = tr.t + 7; tr.bao('pcHoaQuy', { u: u.ben, giay: 7 }); } }],
  so: {
    ten: 'Pactum', mau: 0x1fa37a, mauChu: '#4fe0b0', chiso: { mau: [1430, 162], smvl: [56, 3], giap: [25, 3.8], khang: [30, 1.4], tocDanh: [0.66, 0.025], tocChay: 3.35, tam: 5.8, mana: [340, 42] },
    danh: { tung: 0.24, thu: 0.34, xa: true, tocDan: 17 }, noiTai: { ten: 'Đại Tội: Lòng Tham' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'dongXuLan', ten: 'Đồng Xu Lăn', phim: 'Q', loai: 'vl', hoi: bac(6.5, 4.5), mana: 35, tung: 0.22, thu: 0.22, dai: 7, rong: 0.26, tocDan: 14, st: bac(70, 180), smvl: 0.7 },
      s2: { kieu: 'giaoKeoPC', ten: 'Giao Kèo · Đầu Tư', phim: 'E', loai: 'vl', giu: true, haiKieu: 'chạm: cho địch vay rồi siết nợ; giữ: đầu tư vào mình hoặc đồng đội', hoi: bac(14, 10), mana: 50, tich: 0.28, cham: 0.2, tung: 0.16, thu: 0.24, xa: 7, xaD: 6, st: bac(90, 230), smvl: 0.7 },
      s3: { kieu: 'hetVan', ten: 'Hết Vận Rồi', phim: 'F', loai: 'vl', luotDi: true, tuThan: true, hoi: bac(15, 11), mana: 45, tung: 0.14, thu: 0.2, bien: 0.12, xa: 7, khien: bac(90, 230), smvlK: 0.5 },
      s4: { kieu: 'tatTay', ten: 'Tất Tay', phim: 'R', loai: 'vl', hoi: [110, 95, 80], mana: 100, tung: 0.34, thu: 0.3, liLuc: true, xa: 8, vungXa: 3.2, vungR: 3.2, moc: [35, 55, 75], mocVL: 0.15, st: [260, 390, 520], smvl: 0.9 },
    },
  },
  tn: u => [{ chu: String(vatSH(u)), mau: ['#e8a868', '#dfe6f0', '#ffd23a', '#ffb81c'][bacXu(u)] }],
  dauMinh: (tr, u) => [{ hinh: 'xuPC', mat: u.nho.pcXoay > 0 ? 'xoay' : u.nho.pcMat, bac: bacXu(u), ke: xemDon(tr, u, tr.dich(u)) }],
  /** Đồng đội thấy đòn kế của mình; con nợ thấy số phải trả; ai dính Vận Rủi thì có xúc xắc nứt */
  dauDich(tr, u, d) { const N = u.nho.pcNo, r = []; if (N?.d === d.ben) r.push({ hinh: 'noPC', tra: N.tra, can: N.can, q: 1 - N.t / N.het }); if (d.vanRui > tr.t) r.push({ hinh: 'ruiPC', q: (d.vanRui - tr.t) / 3 }); return r; },
  dauBan(tr, p, b) { return b.nho.pcP === p && coChia(tr, p, b) ? [{ hinh: 'chiaPC', ke: xemDon(tr, b, tr.dich(b)), dt: b.nho.pcDT > tr.t }] : []; },
  duoc(tr, u, k) { if (k === 's2' && u.n.haiHopDong && u.hoi.s2 <= 0) return (u.nho.pcGKh || 0) <= tr.t || (u.nho.pcDTh || 0) <= tr.t; return true; },
  banDanh(tr, u, g, d) {
    const ke = xemDon(tr, u, d), dich = g.khoa && !(d.tang > 0) ? d : null, huong = dich ? goc(u, d) : u.g; u.g = huong; tr.bao('pcBung', { u: u.ben, ke }); tr.banTen(u, { loai: 'thuong', hinh: ke > 1 ? 'xuKepPC' : ke ? 'xuVangPC' : 'xuXamPC', st: u.cs.smvl, huong, dich, toc: 17, dai: u.cs.tam + (dich ? 5 : 0.5), rong: 0.12 });
    if (laQuy(tr, u)) for (const l of [0.17, -0.17]) tr.banTen(u, { loai: 'an', hinh: 'xuVangPC', st: 0.35 * u.cs.smvl, huong: huong + l, toc: 17, dai: u.cs.tam + 1, rong: 0.14 });
  },
  /** Mua Mạng: trả 15 Vật Sở Hữu để cứu mình hoặc bạn */
  giuMang(tr, b, u) { if (!b.n.muaMang || b.nho.pcMM || vatSH(b) < 15 || u.mau <= 0 || !gan(b, u) || (b.mau <= 0 && b !== u)) return false; b.nho.pcMM = true; b.nhoTran.pcVat -= 15; u.mau = Math.max(u.mau, u.mauMax * 0.15 + 1); u.mienST = 0.75; tr.bao('pcMuaMang', { u: u.ben, p: b.ben }); return true; },
  noi: {
    batDau(u) { Object.assign(u.nho, { pcP: u, pcToi: 8, pcMat: null }); },
    buoc(tr, u) {
      const n = u.nho; if (!n.pcP) { n.pcP = u; n.pcToi = 8; } if (!u.loc) { u.loc = locDon; u.chiChieu = chiChieu; } n.pcRo ??= [tr.rnd(), tr.rnd()];
      if (n.pcCS !== u.cs) { n.pcCS = u.cs; n.pcDa = 0; } const v = vatSH(u); if (v !== n.pcDa) { u.cs.smvl += 0.4 * (v - n.pcDa); n.pcDa = v; }
      for (const b of tr.bans(u)) { const m = b.nho; if (!m.pcP) { m.pcP = u; m.pcRo = [tr.rnd(), tr.rnd()]; b.loc = locDon; b.chiChieu = chiChieu; } if (kc(b, u) <= CHIA) m.pcChia = tr.t + 2; }
      // Đồng Xu Mammon: nảy khỏi mũ, xoay nửa giây rồi mới hiện mặt
      if (n.pcXoay > 0) { if ((n.pcXoay -= DT) <= 0) { const ngua = n.pcSap && u.n.goGac ? true : tr.rnd() < 0.5 + vanMay(tr, u, u) / 2, k = bacXu(u) > 1 ? 2 : 1; n.pcSap = !ngua; n.pcMat = ngua ? 'ngua' : 'sap'; n.pcNgua = ngua ? k : 0; for (const b of tr.bans(u)) if (b.nho.pcP) b.nho.pcNgua = ngua && kc(b, u) <= CHIA ? k : 0; tr.bao('pcMat', { u: u.ben, ngua, kep: k > 1 }); } }
      else if ((n.pcToi = Math.min(n.pcToi, nhip(u)) - DT) <= 0) { n.pcToi = nhip(u); n.pcXoay = 0.5; n.pcMat = null; n.pcNgua = 0; for (const b of tr.bans(u)) b.nho.pcNgua = 0; tr.bao('pcTung', { u: u.ben }); }
      const N = n.pcNo; if (N) { const d = tr.tuong[N.d]; if (!d || d.mau <= 0) n.pcNo = null; else if (N.tra >= N.can - 1e-6) { n.pcNo = null; themVatSH(tr, u, 1, 'no'); tr.bao('pcTraDu', { u: u.ben, d: d.ben }); } else if ((N.t += DT) >= N.het) sietNo(tr, u, N); }
      if (n.pcDTb !== undefined && !(tr.tuong[n.pcDTb].nho.pcDT > tr.t)) { n.pcDTb = undefined; themVatSH(tr, u, 1, 'dauTu'); }
      for (const e of tr.tuong) if (e.mau <= 0 && !e.khach && !e.trong && (e.ben - u.ben) % 2 && !n['pcHa' + e.ben]) { n['pcHa' + e.ben] = true; themVatSH(tr, u, 3, 'ha'); }
    },
    /** Con nợ đánh trúng Pactum là đang trả nợ: 5 đòn thường hoặc 3 chiêu */
    giam(tr, u, tu, { chieu }) { const N = u.nho.pcNo; if (N && tu?.ben === N.d) { if (chieu === 'danh') { N.tra++; tr.bao('pcTra', { u: u.ben, con: N.can - N.tra }); } else if (chieu in tu.gt.chieu && N.ma !== tu.soChieu) { N.ma = tu.soChieu; N.tra += N.he; tr.bao('pcTra', { u: u.ben, con: N.can - N.tra }); } } return 1; },
  },
  kieu: {
    dongXuLan(tr, u, g, y) {
      if (y.ngam !== undefined && g.pha === 'tung') u.g = y.ngam; if (!hetDa(g)) return; const c = g.c; tr.bao('pcGat', { u: u.ben });
      for (let i = 0; i < (u.n.haiXu ? 2 : 1); i++) tr.banTen(u, { loai: 's1', hinh: 'xuLanPC', huong: u.g + i * 0.09, toc: c.tocDan * (i ? 0.86 : 1), dai: c.dai, rong: c.rong, st: 0, stVat: tr.stChieu(u, 's1') * (i ? 0.4 : 1), khiTrung: (t, _, d, p) => { t.satThuong(u, d, t.stChieu(u, 's1') * (i ? 0.4 : 1), 'vl', { chieu: 's1', huong: p.huong, ma: p.ma }); if (u.mau > 0) xuRoi(t, u, d, i); } });
      tr.thuChieu(u, g);
    },
    giaoKeoPC(tr, u, g, y, d) {
      const c = g.c, n = u.nho; if (y.ngam !== undefined && g.pha !== 'thu') u.g = y.ngam;
      if (g.pha === 'tich') { if (y.giu && g.t < c.tich) return; const e = tr.dichs(u).filter(e => e.mau > 0 && tr.thay(u, e) && !(e.tang > 0) && kc(u, e) - e.r <= c.xaD).sort((a, b) => u.nguoi && y.ngam !== undefined ? Math.abs(lechGoc(goc(u, a), y.ngam)) - Math.abs(lechGoc(goc(u, b), y.ngam)) : (a === d ? -1 : b === d ? 1 : 0))[0]; let dt = g.t >= c.tich || !e; if (u.n.haiHopDong) { if (dt && n.pcDTh > tr.t && e) dt = false; else if (!dt && n.pcGKh > tr.t) dt = true; } g.dt = dt; g.ai = dt ? nguoiNhan(tr, u, y) : e; g.pha = 'kyPC'; g.t = 0; if (g.ai !== u) u.g = goc(u, g.ai); tr.bao('pcKy', { u: u.ben, d: g.ai.ben, dt }); return; }
      if (g.pha !== 'kyPC' || g.t < c.tung) return; const a = g.ai; if (g.dt) dauTu(tr, u, a.mau > 0 ? a : u); else if (a.mau > 0) chuyenGK(tr, u, a);
      if (u.n.haiHopDong) { const h = tr.hoiCua(u, 's2'); n[g.dt ? 'pcDTh' : 'pcGKh'] = tr.t + h; u.hoi.s2 = Math.max(0.6, Math.min(h, (n[g.dt ? 'pcGKh' : 'pcDTh'] || 0) - tr.t)); } tr.thuChieu(u, g);
    },
    hetVan(tr, u, g, y, d) {
      const c = g.c; if (y.ngam !== undefined && g.pha === 'tung') { u.g = y.ngam; g.keo = y.keo !== false; }
      if (hetDa(g)) {
        const bs = tr.bans(u).filter(b => kc(b, u) <= 7), nh = e => Math.abs(lechGoc(goc(u, e), u.g)); let ai = null, p = null;
        const ban = (u.nguoi ? bs.find(b => g.keo && nh(b) < 0.38) : bs.find(b => b.mau < 0.5 * b.mauMax && tr.dichs(u).some(e => kc(e, b) < 2.8))), e = tr.dichs(u).filter(e => e.mau > 0 && tr.thay(u, e) && kc(u, e) - e.r <= 5 && (!u.nguoi || !g.keo || nh(e) < 0.5)).sort((a, b) => kc(u, a) - kc(u, b))[0];
        if (ban) { const f = tr.dich(ban); ai = ban; p = trongSan(tr, diem(ban, f ? goc(f, ban) + 0.7 : ban.g + Math.PI / 2, ban.r + u.r + 0.35), u.r); }
        else if (e && !y.cho) { const s = e.g + Math.PI, thu = [s, s + 0.9, s - 0.9, s + 1.6, s - 1.6]; for (const a of thu) { const q = diem(e, a, e.r + u.r + 0.75), k = trongSan(tr, q, u.r + (tr.san.vuc ? 0.5 : 0)); if (hyp(q.x - k.x, q.z - k.z) < 0.25) { p = k; break; } } p ??= trongSan(tr, diem(e, goc(e, { x: 0, z: 0 }), e.r + u.r + 0.75), u.r); }
        else p = trongSan(tr, diem(u, u.g, Math.min(4, Math.max(1.5, g.xa))), u.r + (tr.san.vuc ? 0.5 : 0));
        g.pha = 'bienPC'; g.t = 0; g.den = p; g.ban = ai; g.dichE = !ai && e; for (const q of tr.dan) if (q.dich === u) q.dich = null; u.mienST = Math.max(u.mienST, c.bien); gieoRui(tr, u, u); tr.bao('pcGap', { u: u.ben, x: u.x, z: u.z }); return;
      }
      if (g.pha === 'bienPC' && g.t >= c.bien) { hien(tr, u, g.den.x, g.den.z); gieoRui(tr, u, u); if (g.dichE) u.g = goc(u, g.dichE); if (g.ban?.mau > 0) { g.ban.nhanh.push({ m: 0.25, t: 1.5 }); tr.taoKhien(g.ban, c.khien[u.capC.s3 - 1] + c.smvlK * u.cs.smvl, 3); } tr.taoKhien(u, (c.khien[u.capC.s3 - 1] + c.smvlK * u.cs.smvl) * (g.ban ? 0.5 : 0.7), 3); tr.bao('pcMo', { u: u.ben, x: u.x, z: u.z, b: g.ban ? g.ban.ben : null }); tr.thuChieu(u, g); }
    },
    tatTay(tr, u, g, y) { if (y.ngam !== undefined && g.pha === 'tung') { u.g = y.ngam; if (y.xa) g.xa = Math.min(g.c.xa, y.xa); } if (!hetDa(g)) return; const p = diemNgam(tr, u, g); tr.bao('pcTatTay', { u: u.ben, x: p.x, z: p.z }); thaXuTo(tr, u, p); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'laiCao', ten: 'Lãi Cao', mota: 'Siết nợ làm chậm 40% thay vì 30%' }, { id: 'coPhan', ten: 'Cổ Phần', mota: 'Chia Lãi cho đồng đội 18% chí mạng thay vì 12%. Solo: Pactum +5% chí mạng' }, { id: 'nhatNhanh', ten: 'Nhặt Nhạnh', mota: 'Nhặt được xu từ xa hơn 1,2 đv' }],
    6: [{ id: 'dieuKhoan', ten: 'Điều Khoản Nhỏ', mota: 'Địch phải đánh trúng 7 đòn hoặc 4 chiêu mới trả đủ nợ' }, { id: 'coTuc', ten: 'Cổ Tức', mota: 'Đồng đội gây Chí Mạng Kép thì cả hai hồi 3% máu tối đa, mỗi 2s. Solo: Kép của Pactum hồi 2%' }, { id: 'goGac', ten: 'Gỡ Gạc', mota: 'Đồng xu ra SẤP thì lần tung kế chắc chắn NGỬA' }],
    9: [{ id: 'tichThu', ten: 'Tịch Thu', mota: 'Siết nợ xóa mọi giáp ảo của địch rồi mới gây sát thương' }, { id: 'haiHopDong', ten: 'Hai Hợp Đồng', mota: 'Giao Kèo và Đầu Tư hồi riêng. Solo: Đầu Tư lên mình nhận 95% thay vì 75%' }, { id: 'haiXu', ten: 'Hai Xu', mota: 'Đồng Xu Lăn bật hai xu, xu thứ hai 40% sát thương, rơi ra hai chỗ' }],
    12: [{ id: 'kheUocVV', ten: 'Khế Ước Vĩnh Viễn', mota: 'Giao Kèo kéo dài tới khi địch trả đủ hoặc 12s; càng lâu siết càng đau, tối đa +60%' }, { id: 'nhaCai', ten: 'Nhà Cái', mota: 'Tất Tay THUA thì Giờ Vàng vẫn dài 6s, và Mammon tự mở kho thêm một lần sau 2s' }, { id: 'muaMang', ten: 'Mua Mạng', mota: 'Pactum hoặc đồng đội trong 8 đv nhận đòn chí tử: trả 15 Vật Sở Hữu để giữ 15% máu và miễn sát thương 0,75s. Mỗi hiệp một lần' }],
  },
  lenh: { ten: 'Cho nó vay', hinh: '📜', chieu: 's2', mota: 'Ký Giao Kèo với địch rồi bắn dồn' },
  may: { loi: ['tranhCanh', 'canBang'], phep: ['tocBien', 'thanhTay'], nhanh: { 3: [1, 2], 6: [0, 2], 9: [0, 2], 12: [0, 2] } },
  /** Địch của Pactum: bị cho vay thì lao vào trả nợ hoặc lùi hẳn ra; dính Vận Rủi thì xả bằng một đòn thường */
  gap(tran, u, d, m, y, di) {
    if (u.vanRui > tran.t && y.chieu && y.chieu !== 's4' && u.hoi.danh < 0.5) y.chieu = null; const N = d.nho.pcNo; if (N?.d === u.ben && !u.gay) { const con = N.het - N.t; if (!u.gt.danh.xa || con > 2.5) Object.assign(y, di(tran, u, d, m, { cuLy: Math.max(1, u.cs.tam - 0.3) })); else if (con < 1.6 && kc(u, d) > 6.5) Object.assign(y, di(tran, u, d, m, { cuLy: 10 })); return; }
    const x = tran.vat.find(v => v.loai === 'xuRoi' && !v.het && v.u === d.ben && kc(v, u) < 1.6); if (x && !u.gay && u.mau > 0.3 * u.mauMax) Object.assign(y, di(tran, u, d, m, { cuLy: 1, toi: x }));
  },
  nghi: nghiChung({
    vong: true, neKhien: 4.8, cuLy: o => o.tran.bans(o.u).length ? 5.4 : 5.5, giu: (o, k) => k === 's2' && !!o.y.pcGiu, tha: o => o.u.gay.t > 0.32,
    toi(o) { const { u, tran, d } = o, x = tran.vat.filter(v => v.loai === 'xuRoi' && !v.het && v.u === u.ben && kc(v, u) < 3.4).sort((a, b) => kc(a, u) - kc(b, u))[0]; if (!x || o.mauU < 0.35 || kc(x, d) < (d.gt.danh.xa ? 1 : 1.7) || (tran.san.vuc && Math.min(tran.bien.w - Math.abs(x.x), tran.bien.h - Math.abs(x.z)) < 1)) { const b = tran.bans(u)[0]; return b && kc(b, u) > 7.2 ? { x: (b.x + u.x) / 2, z: (b.z + u.z) / 2 } : null; } return { x: x.x, z: x.z }; },
    chon(o) {
      const { u, d, k, co, y, tran, mauU } = o, C = u.gt.chieu, b = tran.bans(u)[0], canh = !d.gt.danh.xa, kk = k - d.r; y.pcGiu = false;
      if (co('s3')) { if (b && b.mau < 0.5 * b.mauMax && kc(b, u) < 7 && tran.dichs(u).some(e => kc(e, b) < 2.6)) return 's3'; if (kk < 2.4 && !(d.nho.pcRuiL > tran.t) && !(d.choang > 0) && (d.gay || canh || mauU < 0.5)) return 's3'; }
      if (co('s4') && kk < 7.4 && (d.choang > 0.3 || d.troi > 0.3 || d.cham.length || d.gay || mauU < 0.6 || o.mauD < 0.6) && (mauU > 0.12 || b)) return 's4';
      if (co('s2')) { const gk = kk < C.s2.xaD - 0.2 && !(canh && kk < 2.3) && !u.nho.pcNo; if (b && kc(b, u) < 7 && !(b.choang > 0) && tran.dichs(b).some(e => kc(e, b) - e.r <= b.cs.tam + 0.6) && !(b.nho.pcDT > tran.t) && !(gk && d.mau < 0.4 * d.mauMax)) { y.pcGiu = true; return 's2'; } if (gk && (!u.n.haiHopDong || !(u.nho.pcGKh > tran.t))) return 's2'; if (kk < u.cs.tam + 0.3 && !b && (canh && kk < 2.3 || u.nho.pcNo)) { y.pcGiu = true; return 's2'; } }
      if (co('s1') && kk < C.s1.dai - 0.7 && o.nhin) return 's1'; return null;
    },
    giuXa: () => null,
  }),
};
