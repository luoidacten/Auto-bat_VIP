// MÁY LÀM VIỆC VỚI BỐN VẬT THỂ (AI_SUONG_MU.md mục 6): phá địch ăn hoa, ăn hoa, hái Cây Sự Sống, đánh Cây Sức Mạnh, bật Đá Tỏa Sáng, nằm chờ. Chấm điểm bằng `VIEC` (triso.js).
// Vật khuất trong sương thì chỉ nhớ lần thấy cuối; đến nơi mà cây trống trơn thì biết địch vừa ở quanh đây.
import { kc, goc, hyp, diem, tiMau, kep } from './toan.js';
import { VIEC, RINH } from './triso.js';
import { MS } from './monso.js';
import { xaTuong } from './ai.js';
import { themRinh } from './maytinh.js';
const K4 = ['s1', 's2', 's3', 's4'], K5 = [...K4, 'p'];
const dung0 = { mx: 0, mz: 0 }, trongLua = (tran, p) => tran.lua !== null && hyp(p.x, p.z) > tran.lua - 0.8;
const ngoaiSan = (tran, p) => (tran.mam && p.x * p.x + p.z * p.z > (tran.mam.r - 0.9) * (tran.mam.r - 0.9)) || Math.abs(p.x) > tran.bien.w - 0.6 || Math.abs(p.z) > tran.bien.h - 0.6;

/** Điều phe mình biết về từng cây, từng đá */
function nhoMon(tran, T) {
  const t = tran.t, M = T.mon ??= new Map(), d = [...T.hs.values()].find(h => !h.chet && !h.thay); for (const o of tran.monSan.ds) {
    let r = M.get(o); if (!r) M.set(o, r = { co: false, con: 0, luc: o.S.tu, t: -9 }); if (o.het) { r.co = false; r.luc = 1e9; continue; }
    if (T.S.thayDiem(T.phe, o)) { if (r.co && !o.co && t - r.t > 0.8 && d) T.vet(o.x, o.z, kep(3.4 * (t - r.t), 2, 8), 1); if (o.co) r.luc = 0; else if (r.co || !r.luc) r.luc = t - r.t < 0.8 ? o.luc : t + o.S.lai; r.co = o.co; r.con = o.con; r.t = t; }      // tưởng còn mà tới nơi đã trống: có người vừa đi qua
    else if (!r.co && t >= r.luc) { r.co = true; r.con = o.S.luot || 1; r.t = -9; }
  } return M;
}
/** Đi tới rồi đánh thường vào cây hoặc đá */
function danhMon(o, ten) {
  return (tran, T, u, m, q, d, h, y, chonHuong, diToi) => {
    if (!o.co && T.S.thayDiem(T.phe, o)) { q.nghiT = -9; return null; } const v = o.v, tam = Math.min(u.cs.tam, o.k === 'suc' ? MS.suc.gan - v.r - 0.1 : 99), k = kc(u, v) - v.r; q.toi = { x: v.x, z: v.z }; const r = { ...y, mon: ten, vatDanh: v };
    if (k <= tam - 0.08 && (!u.gt.danh.xa || !tran.biChan(u, v))) return { ...r, ...dung0, danh: true, danhKhong: true, ngam: goc(u, v), chieu: undefined }; if (r.chieu && !h.thay) delete r.chieu;
    return { ...r, danh: false, danhKhong: false, ...diToi(tran, T, u, m, q, d, diem(v, goc(v, u), Math.max(v.r + u.r + 0.12, Math.min(v.r + tam - 0.5, 4))), chonHuong) };
  };
}
const nhatQua = f => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => { if (f.lay || f.het < tran.t) { q.nghiT = -9; return null; } q.toi = { x: f.x, z: f.z }; const r = { ...y, mon: 'nhặt quả' }; if (u.gt.chieu[r.chieu]?.luotDi) delete r.chieu; return { ...r, ...dung0, ...diToi(tran, T, u, m, q, d, f, chonHuong) }; };
/** Đạn sắp trúng mình không */
const danToi = (tran, u) => tran.dan.some(p => { if (p.u % 2 === u.phe || p.huong === undefined) return false; const dx = u.x - p.x, dz = u.z - p.z, s = Math.sin(p.huong), c = Math.cos(p.huong), doc = dx * s + dz * c; return doc > 0 && doc < 5 && Math.abs(dx * c - dz * s) < u.r + 0.4; });
function anHoa(tran, T, u, m, q, d, h, y, chonHuong, diToi) {
  const H = tran.monSan.hoa, k = kc(u, H), no = H.tt === 'no'; q.toi = { x: H.x, z: H.z }; const r = { ...y, mon: 'ăn hoa', danh: false, danhKhong: false, chieu: undefined };
  const e = h.thay ? h.o : null; if (e && kc(u, e) - e.r < Math.max(e.cs.tam, 3.5) && (u.anHoa || 0) < 2.4 || danToi(tran, u)) { q.nghiT = -9; q.boHoa = tran.t + 1.2; return null; }                       // địch tới hoặc có đạn bay lại: bỏ ngay
  if (!no && k < 4.5) { if (!q.choHoa || kc(u, q.choHoa) > 6) { let b = null, x = 1e9; for (const p of [...(tran.san.bui || []).filter(b => !b.lo), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => diem(H, i * 0.785, 3.6))]) { if (kc(p, H) > 5.5 || ngoaiSan(tran, p) || T.L[T.oN(p.x, p.z)]) continue; const s = kc(u, p) - (p.r ? 4 : 0) + kc(p, T.diem(h)) * -0.15; if (s < x) { x = s; b = p; } } q.choHoa = b || H; } return { ...r, ...dung0, ...(kc(u, q.choHoa) > 0.6 ? diToi(tran, T, u, m, q, d, q.choHoa, chonHuong) : {}) }; }      // hoa chưa nở: nấp gần đó mà canh
  if (k < 0.55 || (k < 0.85 && u.anHoa > 0)) return { ...r, ...dung0 }; return { ...r, ...dung0, ...diToi(tran, T, u, m, q, d, H, chonHuong) };
}
/** Nằm chờ ở chỗ khuất gần món địch sắp tới */
const nap = H => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => {
  if (h.thay && (kc(u, h.o) < Math.max(u.cs.tam, 4) || h.o.anHoa > 0)) { q.nghiT = -9; return null; } if (!q.rinhP || q.rinhP.H !== H) { let b = null, x = 1e9; for (const p of [...(T.nap || []), ...(tran.san.bui || []).filter(b => !b.lo)]) { const l = kc(p, H); if (l < 2.6 || l > 6.5 || ngoaiSan(tran, p) || trongLua(tran, p)) continue; const s = kc(u, p) + Math.abs(l - 4.5) * 1.5 - (p.r || p.bui !== undefined ? 3 : 0); if (s < x) { x = s; b = p; } } q.rinhP = { ...(b || diem(H, goc(H, u), 4.5)), H }; q.rinhT = null; }
  if (kc(u, q.rinhP) < 0.6) { q.rinhT ??= tran.t; if (tran.t - q.rinhT > Math.max(1, RINH.toiDa + themRinh(u))) { q.rinhNghi = tran.t + 8; q.nghiT = -9; } return { ...y, mon: 'rình', ...dung0, danh: false, danhKhong: false, chieu: undefined }; } return { ...y, mon: 'rình', ...dung0, danh: false, danhKhong: false, ...diToi(tran, T, u, m, q, d, q.rinhP, chonHuong) };
};
/** Phá: chạy thẳng tới kẻ đang ăn, vào tầm thì để máy của tướng đánh */
const pha = H => (tran, T, u, m, q, d, h, y, chonHuong, diToi) => { const e = tran.dichs(u).find(e => e.anHoa > 0); if (!e) { q.nghiT = -9; return null; } if (kc(u, e) - e.r <= u.cs.tam + 0.2 && !tran.biChan(u, e)) return { ...y, mon: 'phá hoa', danh: true }; if (y.chieu) return { ...y, mon: 'phá hoa' }; return { ...y, mon: 'phá hoa', ...dung0, ...diToi(tran, T, u, m, q, d, e, chonHuong) }; };

export function viecMon(tran, T, u, m, q, h, them) {
  const X = tran.monSan, V = VIEC, t = tran.t, pU = tiMau(u), pM = u.manaMax && !u.gt.nl ? u.mana / u.manaMax : 1, M = nhoMon(tran, T), H = X.hoa, thay = [...T.hs.values()].some(x => x.thay && !x.chet), hs = [...T.hs.values()].filter(x => !x.chet), vang = hs.length ? Math.min(...hs.map(x => t - x.t)) : 9, ban = tran.bans(u).filter(b => b.mau > 0), qB = ban.map(b => T.nguoi.get(b.ben)).filter(Boolean);
  // chia cây: Sự Sống cho người ít máu hơn, Sức Mạnh cho người có chiêu cuối đang hồi lâu hơn
  const [bC] = tran.doi2 ? tran.bans(u) : [], nhuong = o => !!bC && kc(bC, o) < 7 && (o.k === 'song' ? tiMau(bC) < pU - 0.1 : o.k === 'suc' && bC.capC.s4 > 0 && bC.hoi.s4 > (u.capC.s4 > 0 ? u.hoi.s4 : 0) + 4);
  const chung = (k, o) => qB.some(z => z.o?.k === k && z.o.vatM === o), ganDich = p => Math.min(99, ...hs.map(x => kc(x.thay ? x.o : T.diem(x), p))), hopLe = o => !ngoaiSan(tran, o) && !trongLua(tran, o) && !chung(o.k, o) && !nhuong(o);
  // hoa: phá địch đang ăn, hoặc tự ăn
  const an = tran.dichs(u).find(e => e.anHoa > 0); if (an) { const xa = Math.max(0, kc(u, an) - Math.max(u.cs.tam, 3)) / u.cs.tocChay; them('pha', V.pha.goc + (xa > MS.hoa.an - an.anHoa ? V.pha.tre : 0), { lam: pha(H) }); }
  const conHoa = H.tt === 'no' || (H.tt === 'nu' && H.luc - t < 7.5), daCo = u.hoaHS || ngoaiSan(tran, H) || trongLua(tran, H); if (conHoa && !daCo && !an && !(q.boHoa > t) && !chung('hoa', H) && !(ban.length && ban.some(b => b.anHoa > 0))) {
    const ket = hs.some(x => x.thay && (x.o.choang > 1.5 || x.o.troi > 1.5 || x.o.hsCho > 0.5)) || hs.length < tran.dichs(u).length || (tran.nhieu && tran.tuong.some(e => e.phe !== u.phe && e.mau <= 0));
    them('hoa', V.hoa.goc + (vang >= V.hoa.vangGiay ? V.hoa.vang : 0) + (pU < 0.6 ? V.hoa.thua : 0) + (ket ? V.hoa.rong : 0) + (thay && !ket ? V.hoa.biThay : 0) + (u.anHoa > 0 ? 15 : 0) + (vang > 2 ? V.hoa.gio : 0) - Math.max(0, kc(u, H) - 10), { lam: anHoa, vatM: H });
  }
  // Cây Sự Sống và quả đang nằm
  const can = pU < 0.5 || pM < 0.5 ? V.cay.can : pU < 0.75 ? V.cay.can / 2 : 0, sm = u.nhoTran?.sucManh || 0; let b = null; for (const f of X.qua) { if (f.lay || !T.S.thayDiem(T.phe, f) || trongLua(tran, f) || chung('cay', f)) continue; const k = kc(u, f); if (k > (f.vang ? 8 : 7) || (f.vang && pU < 0.4 && thay)) continue; const s = V.cay.goc + can + (f.vang && sm < MS.song.tran ? V.cay.vang + 12 : 0) + 14 + V.cay.dv * k; if (!b || s > b.s) b = { s, f }; } if (b) them('cay', b.s, { lam: nhatQua(b.f), vatM: b.f });
  let c = null; for (const [o, r] of M) { if (o.k !== 'song' || !r.co || !hopLe(o)) continue; const s = V.cay.goc + can + (sm < MS.song.tran ? V.cay.vang : 0) + (t > 10 && t < 16 && !thay ? 12 : 0) + V.cay.dv * Math.max(0, kc(u, o) - 2); if (!c || s > c.s) c = { s, o }; } if (c && !b) them('cay', c.s, { lam: danhMon(c.o, 'hái cây'), vatM: c.o });
  // Cây Sức Mạnh: đánh lúc vừa phí hết chiêu
  let g = null; const lan = K5.filter(k => u.gt.chieu[k] && u.capC[k] > 0 && k !== 's4' && u.hoi[k] > 4).length, cuoi = u.gt.chieu.s4 && u.capC.s4 > 0 && u.hoi.s4 > 4; for (const [o, r] of M) { if (o.k !== 'suc' || !r.co || !hopLe(o)) continue; const s = V.suc.goc + V.suc.chieu * lan + (cuoi ? V.suc.cuoi : 0) + (pU < 0.6 ? V.suc.mau : 0) + V.suc.dv * Math.max(0, kc(u, o) - 2) + (ganDich(o) < 5 && q.the < 0.9 ? V.suc.nguy : 0) + (r.con === 1 && thay && ganDich(o) < 4 ? 12 : 0); if (!g || s > g.s) g = { s, o }; } if (g && (lan || cuoi || pU < 0.6)) them('suc', g.s, { lam: danhMon(g.o, 'cây sức mạnh'), vatM: g.o });
  // Đá Tỏa Sáng: khi nghi địch nấp bụi gần đó, hoặc sắp ăn hoa
  let e = null; if (!thay) for (const [o, r] of M) { if (o.k !== 'sang' || !r.co || !hopLe(o)) continue; const B = tran.san.bui || [], ng = hs.some(x => { const p = T.diem(x); return kc(p, o) < o.S.r && (B.some(z => kc(z, p) < z.r + 1) || p.p > 0.2); }), s = V.da.goc + (ng ? V.da.bui : 0) + (conHoa && !daCo && kc(o, H) < o.S.r + 1 ? V.da.hoa : 0) + V.da.dv * Math.max(0, kc(u, o) - 2); if (!e || s > e.s) e = { s, o }; } if (e) them('da', e.s, { lam: danhMon(e.o, 'bật đá'), vatM: e.o });
  // Rình: địch đang cần hoa hoặc cần máu mà mình đang hơn
  if (!thay && !(q.rinhNghi > t) && !ban.length) { const x = hs[0]; if (x) { const ho = H.tt === 'no' && !ngoaiSan(tran, H) ? H : null, ho2 = !ho && T.mauTin(x) < 0.45 * x.o.mauMax ? [...M].filter(([o, r]) => o.k === 'song' && r.co && hopLe(o)).sort((a, c) => kc(a[0], T.diem(x)) - kc(c[0], T.diem(x)))[0]?.[0] : null, D = ho || ho2; if (D) them('rinh', V.rinh.goc + V.rinh.toi * (kc(T.diem(x), D) < 12 ? 1 : 0.4) + (K5.filter(k => u.capC[k] > 0 && u.hoi[k] <= 0.6).length >= 4 ? V.rinh.du : 0) + (q.the > 1.35 ? 8 : -6), { lam: nap(D), vatM: D }); } }
}
