// MÁY TRONG SƯƠNG (AI_SUONG_MU.md mục 4–7): đang ở trạng thái nào, chọn việc lớn nào, đi đường nào, soi bụi ra sao. Chỉ hỏi `Tri` (trí nhớ), không đọc thẳng địch đang khuất.
// Giáp mặt rồi thì máy riêng của từng tướng đánh; file này chỉ chen vào khi khuất mắt, khi rút, khi đuổi quá hạn và khi có việc đáng làm hơn đánh.
import { phiaQuen, phatNguy, nguyDuong, vungNguy, giuDuong } from './maydia.js';
import { DT } from './data.js';
import { kc, goc, hyp, diem, lechGoc, xaDoan, kep, tiMau } from './toan.js';

import { VIEC, DUOI, SOI, MO, VUNG, DO_TIM } from './triso.js';
import { stTrong, voiThat } from './naodoi.js';
import { uoc, xaTuong } from './ai.js';
import { doiDon, giuCuoi } from './doidon.js';
import { MA } from './tuong/index.js';
import { doMo, heSoi } from './maynghi.js'; import { vaoRut, mucRut } from './mayrut.js';
import { phanUng, dayDiem } from './mayphan.js';
import { nut, capTinh, chinhDiem, chonViec, giuViec, mocRut, chiuThua, themDuoi, thieuChuoi, phatTrong, thaiDo } from './maytinh.js';
const K3 = ['s1', 's2', 's3'], K4 = ['s1', 's2', 's3', 's4'], K5 = [...K4, 'p'];
export const TEN_TT = { do: '🔍 Dò', truy: '👣 Truy', danh: '⚔ Đánh', rinh: '🌫 Rình', rut: '🏃 Rút', cho: '⏳ Lùi chờ hồi chiêu', loi: '🌳 Lấy lợi' };
const mauO = u => u.mau + u.khien.reduce((q, k) => q + k.v, 0), hoiGoc = (u, k) => { const h = u.gt.chieu[k]?.hoi; return h ? h[Math.min(h.length, u.capC[k] || 1) - 1] : 99; };
const sanU = (u, k, tre = 0) => { const c = u.gt.chieu[k]; return !!c && u.capC[k] > 0 && (u.luot[k] ? u.luot[k].n > 0 || u.luot[k].t < tre : u.hoi[k] <= tre) && u.mana >= c.mana && !(k === 's4' && u.khoaCuoi); };
/** Chiêu ném mò được tới xa `xa` đv: có đạn hoặc vùng, không lướt, không phải giữ, hồi không quá hoiMax */
export function chieuMo(tran, u, hoiMax, xa, ks = K3) { if (!tran.daRa(u)) return null; for (const k of ks) { const c = u.gt.chieu[k]; if (c && !c.luotDi && !c.giu && !c.tuThan && (c.tocDan || c.vungXa || (c.xa && c.vungR)) && hoiGoc(u, k) <= hoiMax && voiThat(u, k) >= xa && tran.dungDuoc(u, k)) return k; } return null; }
/** So thế: mình giết nó nhanh hơn hay nó giết mình nhanh hơn, tính cả chiêu đã hồi. Trên 1 là mình hơn */
export function soThe(tran, T, u, h) { const d = h.thay ? h.o : T.bong(h.ben), g = 4, gan = Object.assign(Object.create(d), { x: u.x + 1.6, z: u.z }), a = stTrong(tran, u, gan, g, k => sanU(u, k, 1)), b = stTrong(tran, gan, u, g, k => (h.hoi[k] || 0) <= tran.t + 1); return (a / Math.max(1, T.mauTin(h))) / Math.max(0.001, b / Math.max(1, mauO(u))); }

/** Bộ nhớ riêng của từng máy trong sương, nằm ở T.nguoi để màn hình xem máy nghĩ gì đọc được */
export const nguoiCua = (T, u) => { let q = T.nguoi.get(u.ben); if (!q) T.nguoi.set(u.ben, q = { ben: u.ben, viec: 'do', viecT: -9, nghiT: -9, tt: 'do', ds: [], soiDem: 0, nghiSoi: -9, boT: -9, dich: null, duong: [], xet: new Map(), nem: new Map() }); return q; };

/** Địch mình lo lúc này: đang thấy thì người đang nhắm, không thì kẻ có vùng nghi đáng tới nhất */
function chonHS(tran, T, u, that) { const h0 = T.hs.get(that.ben), hU = u.tc?.uuTien !== null && T.hs.get(u.tc?.uuTien); if (h0?.thay) return h0; if (hU && !hU.chet && ![...T.hs.values()].some(h => h.thay)) return hU; let r = null, x = -1e9; for (const h of T.hs.values()) { if (h.chet) continue; if (h.thay) return h; const v = T.vung(h, u), s = v.p * VUNG.xs - kc(u, v) * VUNG.xa; if (s > x) { x = s; r = h; } } return r || h0; }

/** Chấm điểm các việc lớn (mục 6). Trả về danh sách xếp từ cao xuống thấp */
function chamViec(tran, T, u, m, q, h) {
  const t = tran.t, V = VIEC, pU = tiMau(u), khuat = h.thay ? 0 : t - h.t, thay = h.thay, pD = T.mauTin(h) / h.o.mauMax, san = K5.filter(k => sanU(u, k, 0.6)).length, the = q.the = soThe(tran, T, u, h), r = [], them = (k, d, o = {}) => r.push({ k, d, ...o });
  if (thay) { let s = V.danh.goc + (the > 1.2 ? V.danh.hon : 0) + (san >= 3 ? V.danh.du : thieuChuoi(u)) + (!T.conThoat(h) && K5.some(k => (h.hoi[k] || 0) > t + 1) ? V.danh.phi : 0); if (h.o.khoaMau > 0.3) s += V.danh.batTu; if (san < 2) s += V.danh.het; if (q.boT > t) s -= 45; them('danh', s); }
  else if (h.gap) them('truy', V.truy.goc + (pD < 0.35 ? V.truy.yeu : 0) + (!T.conThoat(h) ? V.truy.hetThoat : 0) + (pU < 0.4 ? V.truy.minhYeu : 0) + V.truy.lau * Math.max(0, khuat - V.truy.lauSau));
  const vang = [...T.hs.values()].some(x => x.thay) ? 0 : Math.min(...[...T.hs.values()].filter(x => !x.chet).map(x => t - x.t)); them('do', V.do.goc + V.do.giay * Math.min(8, vang) + (pU < 0.4 ? V.do.yeu : 0));
  if (h.gap && (thay || khuat < 9)) them('rut', V.rut.goc + (pU < mocRut(u) ? V.rut.mau : 0) + (san === 0 && !(tran.lua !== null && tran.lua < 7) ? V.rut.het * (u.tc?.trung ? 1 : mucRut(u, m.loi) / 2) : 0) + (pD < 0.25 ? V.rut.chung : 0) + (the < chiuThua(u) ? 10 : 0) - (thay ? 0 : 3 * khuat));
  for (const f of tran.viecSan || []) f(tran, T, u, m, q, h, them); return dayDiem(u, chinhDiem(u, r));
}
const LOI_BAO = new Set(['rinh', 'rut', 'hoa']), TT = { danh: 'danh', truy: 'truy', rut: 'rut', rinh: 'rinh', do: 'do' };

/** Đường đi có né bụi đáng ngờ. Trả về hướng đi cho bước này */
function diToi(tran, T, u, m, q, d, p, chonHuong) {
  if (T.tr.t - (q.duongT ?? -9) > 0.45 || !q.duongP || kc(q.duongP, p) > 1) { const cu = q.duongP; q.duongT = tran.t; q.duongP = { x: p.x, z: p.z }; const kia = kc(p, d) < 4 ? phiaQuen(T, d.ben, u, p) : null, nguy = phatNguy(T, nguyDuong(tran, u, m, p)), ph = [kia, nguy, phatBui(tran, T, u, q, p)].filter(Boolean); q.phat = ph.length > 1 ? c => { let s = 0; for (const f of ph) s += f(c); return s; } : ph[0] || null; q.duong = giuDuong(T, tran, u, cu && kc(cu, p) < 2 ? q.duong : null, T.duong(u, p, q.phat), q.phat, q); }
  const c = T.moc(u, q.duong, q.phat); if (kc(u, p) < 0.35) return { mx: 0, mz: 0 };
  // chân vẫn bước mà 1,6 giây chưa ra khỏi vòng 1,3 đv: đang do dự giữa hai lối, thôi cân nhắc mà theo thẳng đường đã vạch một lúc
  const o = q.cho; if (!o || kc(u, o) > 1.3 || tran.t - o.luc > 0.3) q.cho = { x: u.x, z: u.z, t: tran.t, luc: tran.t }; else o.luc = tran.t; if (tran.t - q.cho.t > 0.9 && kc(u, p) < 1.8 && tran.chamVat({ x: p.x, z: p.z, r: u.r, ben: u.ben })) return { mx: 0, mz: 0 };      // chỗ cần tới nằm trong cột: đứng cạnh là tới rồi
  if (tran.t - q.cho.t > 1.6 && kc(u, p) > 1.8) { q.lieu = tran.t + 1.4; q.cho = null; }
  if (q.lieu > tran.t && c && kc(u, c) > 0.2) { const e = diem(u, goc(u, c), 0.8); if (!tran.da.some(k => kc(k, e) < k.r + 0.5) && !vungNguy(tran, u, m, e, 0).some(v => (v.nguyNang ?? 1) >= 1.4)) { const h = goc(u, c); return { mx: Math.sin(h), mz: Math.cos(h) }; } }
  return { mx: 0, mz: 0, ...chonHuong(tran, u, d, m, { cuLy: 0, toi: c, daVach: true }) };
}
/** Khả năng địch trong bụi i, đã trừ chỗ vừa soi */
const nghiBui = (tran, T, i) => (T.daSoi.get(i) || -9) > tran.t - T.K.nho ? 0 : T.trongBui(i);
/** Bụi có khả năng từ 10% trở lên mà chưa soi: đi lệch cách mép 2,5 đv (mục 5.1) */
function phatBui(tran, T, u, q, p) {
  const B = tran.san.bui, kin = phatTrong(tran, T, u); if (!B) return kin; const yeu = (u.mau < SOI.yeu * u.mauMax ? 0.5 : 1) * heSoi(u), ds = []; for (let i = 0; i < B.length; i++) { if (kc(p, B[i]) < B[i].r + 0.6 || kc(u, B[i]) < B[i].r + 0.4) continue; const s = nghiBui(tran, T, i); if (s >= SOI.m1 * yeu) ds.push({ b: B[i], n: 1.5 + Math.min(4, s * 10) }); }
  return ds.length ? c => { const o = T.pN(c); let g = kin ? kin(c) : 0; for (const { b, n } of ds) { const k = hyp(o.x - b.x, o.z - b.z) - b.r; if (k < SOI.le) g = Math.max(g, n * (1 - Math.max(0, k) / (SOI.le + 0.6))); } return g; } : kin;
}
/** Có cần soi bụi nào trên đường sắp đi không */
function canSoi(tran, T, u, q, h, p) {
  const B = tran.san.bui; if (!B || q.nghiSoi > tran.t) return -1; const yeu = (u.mau < SOI.yeu * u.mauMax ? 0.5 : 1) * heSoi(u), phi = T.conChieu(h) <= 1, xa = Math.min(5.5, kc(u, p)), g = goc(u, p), e = diem(u, g, xa); let r = -1, x = 0;
  for (let i = 0; i < B.length; i++) { const b = B[i], l = xaDoan(b, u.x, u.z, e.x, e.z) - b.r; if (l > SOI.quanh || kc(u, b) > 8) continue; const s = nghiBui(tran, T, i); if (s < (phi ? SOI.m3 : SOI.m2) * yeu || s <= x) continue; let c = q.xet.get(i); if (!c || c.het < tran.t) q.xet.set(i, c = { nho: tran.rnd() < T.K.soi, het: tran.t + 4 }); if (c.nho) { x = s; r = i; } } return r;
}
/** Soi bụi: ném chiêu rẻ vào nửa bụi xa mình, không có thì áp tới mép nhìn rồi lùi. Trả về null nếu xong hoặc bỏ */
function soiBui(tran, T, u, m, q, d, chonHuong) {
  const s = q.soi, b = tran.san.bui[s.i], t = tran.t, con = T.trongBui(s.i); if (t > s.het || con < 0.03) { T.daSoi.set(s.i, t); q.soi = null; q.soiDem++; q.soiLuc = t; if (q.soiDem >= SOI.soCho) { q.soiDem = 0; q.nghiSoi = t + SOI.nghi; } return null; }
  if (s.nem && t < s.nem + 0.7) return { mx: 0, mz: 0 }; if (s.nem && !s.tru) { s.tru = true; for (const h of T.hs.values()) if (!h.thay && !h.chet) for (let c = 0; c < T.n; c++) if (T.bui[c] === s.i) h.G[c] *= 0.25; }                                     // ném rồi mà không trúng ai: bớt nghi
  if (!s.nem && (q.nem.get(s.i) ?? -9) < t - SOI.cachNem) { const p = diem(b, goc(u, b), b.r * 0.4), k = chieuMo(tran, u, SOI.nem, kc(u, p)); if (k && !tran.biChan(u, b, 0.1)) { s.nem = t; q.nem.set(s.i, t); return { mx: 0, mz: 0, chieu: k, ngamDat: goc(u, p), xaDat: kc(u, p) }; } }
  if (!s.p) { let r = null, x = 1e9; for (let i = 0; i < 8; i++) { const g = i * Math.PI / 4, p = diem(b, g, b.r + SOI.mep), c = T.oN(p.x, p.z); if (T.L[c] || Math.abs(p.x) > tran.san.w / 2 - 0.6 || Math.abs(p.z) > tran.san.h / 2 - 0.6) continue; const v = kc(u, p) + 1.2 * Math.cos(lechGoc(g, goc(b, u))); if (v < x) { x = v; r = p; } } s.p = r || { x: b.x, z: b.z }; }                      // lệch sang phía lối thoát của nó
  const gan = kc(u, s.p) < 0.4; if (gan) s.toi ??= t; if (s.toi && t - s.toi > 0.3) return { mx: 0, mz: 0, ...chonHuong(tran, u, d, m, { cuLy: 0, toi: diem(b, goc(b, u), b.r + 2.6) }) }; return diToi(tran, T, u, m, q, d, s.p, chonHuong);
}

/** Những chỗ nấp của sân: bụi, sau tường, sau cột to */
function dsNap(tran, T) { if (T.napD === T.dauL) return T.nap; T.napD = T.dauL; const r = (tran.san.bui || []).map((b, i) => ({ x: b.x, z: b.z, bui: i, lo: b.lo })).filter(b => !b.lo), them = p => { if (Math.abs(p.x) < tran.san.w / 2 - 1 && Math.abs(p.z) < tran.san.h / 2 - 1 && !T.L[T.oN(p.x, p.z)]) r.push(p); }; for (const w of tran.san.tuong || []) if (!w.vo && !w.thap) for (const s of [-1, 1]) for (const l of [-0.55, 0.55]) them({ x: w.x + w.dx * w.nua * l + w.dz * s * (w.day + 0.8), z: w.z + w.dz * w.nua * l - w.dx * s * (w.day + 0.8) }); for (const c of tran.san.cot) if (!c.w && c.r > 0.6) for (let i = 0; i < 4; i++) them(diem(c, i * Math.PI / 2 + 0.78, c.r + 0.8)); for (const o of tran.rieng?.m.huAnh?.ds || []) them({ x: o.x, z: o.z }); return T.nap = r; }
/** Chạy trốn (mục 4.2): cắt tầm nhìn trước, vừa khuất thì đổi hướng một lần */
function rut(tran, T, u, m, q, d, h, chonHuong) {
  const t = tran.t, e = h.thay ? h.o : T.diem(h), cu = q.nap; if (h.thay) q.bam = t; if (cu && !h.thay && !cu.doi && t - q.bam > 0.25) { q.nap = null; q.napCu = cu; q.doi = true; }
  if (!q.nap || (h.thay && t - q.nap.luc > 1.2) || (kc(u, q.nap) < 0.5 && h.thay)) {
    let r = null, x = -1e9; const [b] = nut(u, 'ban') >= 7 ? tran.bans(u) : [], B = b && b.mau > 0 && diem(b, goc(e, b), 1.7); for (const p of B && !T.L[T.oN(B.x, B.z)] ? [...dsNap(tran, T), { ...B, ban: true }] : dsNap(tran, T)) { const k = kc(u, p), ke = kc(e, p); let s = (p.ban ? 7 : 0) + Math.min(9, ke) * 0.7 - k * 0.75 + (tran.biChan(e, p, 0.05) || p.bui !== undefined ? 3 : 0) - (xaDoan(e, u.x, u.z, p.x, p.z) < 2.6 && k > 1 ? 8 : 0) - (ke < k ? 3 : 0); if (q.napCu && kc(q.napCu, p) < 3.5) s -= 6; if (T.quen?.tron && p.bui !== undefined && T.quen.tron === p.bui) s -= 3; if (tran.lua !== null && hyp(p.x, p.z) > tran.lua - 1) s -= 20; if (k < 1.2 && h.thay) s -= 5; if (s > x) { x = s; r = p; } }
    if (!r) return chonHuong(tran, u, d, m, { cuLy: 11, vong: m.vong }); q.nap = { ...r, luc: t, doi: !!q.doi }; q.duongP = null; if (r.bui !== undefined && T.quen) T.quen.tron = r.bui;
  }
  if (h.thay && kc(u, h.o) < 2.6 && kc(u, q.nap) > 2) return chonHuong(tran, u, d, m, { cuLy: 11, vong: m.vong }); return diToi(tran, T, u, m, q, d, q.nap, chonHuong);
}

/** Đuổi quá hạn (mục 4.1): 3 giây không gần thêm mà không có hai lý do để đuổi tiếp thì bỏ */
function xetDuoi(tran, T, u, q, h) {
  const t = tran.t; if (!h.thay) { q.duoi = null; return; } const d = h.o, k = kc(u, d) - d.r, v = hyp(d.vx, d.vz), chay = v > 1.5 && Math.cos(lechGoc(Math.atan2(d.vx, d.vz), goc(u, d))) > 0.25; if (k < u.cs.tam + 0.6 || !chay || d.gay) { q.duoi = null; return; }
  const D = q.duoi ??= { k, t }, han = DUOI.han + themDuoi(u); if (k < D.k - 0.5) { D.k = k; D.t = t; } if (t - D.t < han) return; const li = [tiMau(d) < 0.4, u.cs.tocChay > d.cs.tocChay + 0.05 || K5.some(x => u.gt.chieu[x]?.luotDi && sanU(u, x, 0.5)), !T.conThoat(h), xaTuong(tran, d, goc(u, d), 4) < 3.5].filter(Boolean).length;
  if ((li >= 2 && t - D.t < han * 2 && u.mau > DUOI.yeu * u.mauMax) || tran.lua !== null) return; q.boT = t + DUOI.nghi; q.duoi = null; q.nghiT = -9;
}
/** Dồn: chạy lệch về phía lối thoát của kẻ đang chạy, để nó chỉ còn hướng ra góc hoặc mép */
function don(tran, u, d) { const g = Math.atan2(d.vx, d.vz), a = xaTuong(tran, d, g + 0.9, 6), b = xaTuong(tran, d, g - 0.9, 6), s = Math.abs(a - b) < 0.6 ? 0 : a > b ? 1 : -1, p = diem(d, g, Math.min(2.2, kc(u, d) * 0.35)); return diem(p, g + Math.PI / 2 * s, s ? 1.1 : 0); }

/** Đạn bay ra từ sương sắp trúng mình: bước ngang */
function neDan(tran, u, m) { if (m.bo) return null; for (const p of tran.dan) { if (p.u % 2 === u.phe || p.u % 1 || p.huong === undefined) continue; const dx = u.x - p.x, dz = u.z - p.z, s = Math.sin(p.huong), c = Math.cos(p.huong), doc = dx * s + dz * c, ngang = dx * c - dz * s, toc = p.toc || p.v || 12; if (doc < 0 || doc > toc * 0.75 || Math.abs(ngang) > u.r + 0.55) continue; const k = ngang >= 0 ? 1 : -1, g = p.huong + Math.PI / 2 * k; return xaTuong(tran, u, g, 1.4) > 1 ? g : g + Math.PI; } return null; }

/** Chọn đích đi tìm: vừa khuất thì đón đầu theo hướng chạy, lâu hơn thì vùng nghi đáng tới nhất */
function dichTim(tran, T, u, q, h) {
  const t = tran.t, khuat = t - h.t, v = hyp(h.vx, h.vz); if (khuat < 2.2 && v > 1.2) { const den = kc(u, h) / Math.max(2.5, u.cs.tocChay), s = Math.min(6, v * (khuat + kep(den * 0.55, 0.5, 1.1))); let p = { x: h.x, z: h.z }; for (let i = 0.5; i <= s; i += 0.5) { const n = { x: h.x + h.vx / v * i, z: h.z + h.vz / v * i }; if (T.L[T.oN(n.x, n.z)] || Math.abs(n.x) > tran.san.w / 2 - 0.6 || Math.abs(n.z) > tran.san.h / 2 - 0.6) break; p = n; } return p; }
  if (!tran.doi2 && khuat > 4 && u.tc?.nhin && !(q.giuaN > t)) { const O = tran.tamSan(u); if (kc(u, O) < 3 && t - (q.giuaD ??= t) > 5) { q.giuaN = t + 10; q.giuaD = null; } else return q.dich = { x: O.x, z: O.z, h: h.ben, luc: t, p: 0 }; }                 // lâu quá chưa chạm nhau thì cùng về giữa sân, khỏi đi vòng tránh mặt mãi
  if (T.rong(h) > DO_TIM.rong && khuat > 3) { const cu = q.dich; if (cu?.xaXoi && kc(u, cu) > 1.5 && !T.nhinO(T.cua(cu.x, cu.z)) && t - cu.luc < 9 && !(tran.lua !== null && hyp(cu.x, cu.z) > tran.lua)) return cu; const z = T.vungDo(h, u); return q.dich = { x: z.x, z: z.z, h: h.ben, luc: t, p: z.p, xaXoi: true }; }
  const bo = (p, c) => T.bui[c] >= 0 && (T.daSoi.get(T.bui[c]) || -9) > t - T.K.nho, z = T.vung(h, u, bo), cu = q.dich; if (cu && cu.h === h.ben && t - cu.luc < 1.6 && kc(u, cu) > 1.2 && !T.nhinO(T.cua(cu.x, cu.z)) && kc(cu, z) > 2 && T.trong(h, cu.x, cu.z, 1.5) > z.p * 0.7) return cu; return q.dich = { x: z.x, z: z.z, h: h.ben, luc: t, p: z.p };
}

/** Hai người cùng đi tìm (mục 8): người trâu đi trước 3 đv, người bắn đi sau lệch một bên; địch vừa chạy khuất thì người ở xa hơn vòng ra chặn đầu chứ không chạy theo lưng bạn */
function chiaTim(tran, T, u, q, h, p) {
  const [b] = tran.bans(u), qB = b && T.nguoi.get(b.ben); if (!b || (qB?.viec !== 'do' && qB?.viec !== 'truy') || kc(u, b) > 9) return p; const kU = kc(u, p), kB = kc(b, p), v = hyp(h.vx, h.vz), gon = o => T.L[T.oN(o.x, o.z)] || Math.abs(o.x) > tran.san.w / 2 - 1 || Math.abs(o.z) > tran.san.h / 2 - 1 ? p : o;
  if (q.viec === 'truy' && tran.t - h.t < 2.5 && v > 1.2) return kU > kB + 0.3 ? gon({ x: p.x + h.vx / v * 3.5, z: p.z + h.vz / v * 3.5 }) : p;
  const V = tran.nao?.[u.phe]?.viec, truoc = V?.[b.ben]?.mo || V?.[b.ben]?.bk, sau = V?.[u.ben]?.st && !V[u.ben].mo; if (!truoc || !sau || kU < 3 || kU > kB + 2) return p; const g = goc(p, b), s = lechGoc(goc(p, u), g) < 0 ? -1 : 1; return gon({ x: b.x + Math.sin(g) * 2.6 + Math.cos(g) * s * 1.5, z: b.z + Math.cos(g) * 2.6 - Math.sin(g) * s * 1.5 });
}
const O0 = (tran, u) => { const o = tran.tamSan(u); return { x: o.x, z: o.z }; };
/** Mỗi nhịp nghĩ 0,1 giây. y0: ý định của máy riêng (khi đang thấy địch). Trả về ý định đã sửa */
export function nghiSuong(tran, T, u, m, d, that, y0, chonHuong) {
  // hướng đang giữ khi đi làm việc riêng tách khỏi hướng của máy đánh, không thì hai bên giành nhau và đi lạc
  const t = tran.t, q = nguoiCua(T, u), h = chonHS(tran, T, u, that), thay = h.thay, V = VIEC, tich = u.gay && u.gay.ten !== 'danh'; capTinh(tran, T, u, h); xetDuoi(tran, T, u, q, h); q.h = h.ben;
  const mat = q.viec === 'danh' && !thay, thayMoi = thay && !q.thayT; q.thayT = thay; if (t - q.nghiT >= V.nhip || mat || thayMoi) {
    q.nghiT = t; const ds = q.ds = chamViec(tran, T, u, m, q, h), cu = ds.find(x => x.k === q.viec), doi = !cu || thayMoi || q.ep || (ds[0].k !== q.viec && ds[0].d > cu.d + V.doi && t - q.viecT >= V.giu * giuViec(u)), moi = doi ? chonViec(tran, ds) : ds[0]; q.ep = false; if (doi) { if (q.viec !== moi.k) { q.viec = moi.k; if (LOI_BAO.has(moi.k)) T.loi(moi.k, u, u); q.viecT = t; q.soi = null; q.duongP = null; q.nap = null; q.doi = false; } } q.o = ds.find(x => x.k === q.viec);
  }
  q.tt = q.viec === 'do' && !thay && T.rong(h) < VUNG.hep ? 'truy' : TT[q.viec] || 'loi'; const k = q.viec, y = { ...y0 }; if (thay) { giuCuoi(u, h.o, y); if (!tich) { const c = u.gt.chieu.s4, r = thaiDo(tran, T, u, h, y, !!c && !c.luotDi && sanU(u, 's4') && tran.dungDuoc(u, 's4') && kc(u, h.o) - h.o.r <= voiThat(u, 's4') && !tran.biChan(u, h.o, 0.2)); if (r) return r; } }
  const mD = q.mD && q.mD.goc === m ? q.mD : (q.mD = Object.assign(Object.create(m), { goc: m, h: null, giuHuong: 0, luc: t })); mD.giuHuong -= t - mD.luc; mD.luc = t;
  if (!m.lenh && tran.t > 0.05) { const r = phanUng({ tran, T, u, m: mD, q, d, h, y, chonHuong, diToi, rut: () => rut(tran, T, u, mD, q, d, h, chonHuong), dsNap: () => dsNap(tran, T) }); if (r) return r; }
  if (tich) { const r = q.o?.lam?.(tran, T, u, mD, q, d, h, y, chonHuong, diToi); if (r) { y.mx = r.mx; y.mz = r.mz; } return y; } if (q.o?.lam) { const r = q.o.lam(tran, T, u, mD, q, d, h, y, chonHuong, diToi); if (r) return r; }
  if (k === 'rut' && tiMau(u) >= mocRut(u)) { const r = vaoRut(tran, T, u, mD, q, h, y, chonHuong, () => rut(tran, T, u, mD, q, d, h, chonHuong)); if (r) { q.tt = 'cho'; return r; } }      // rút vì hết chiêu chứ không phải vì sắp chết
  if (k === 'rut') { const r = rut(tran, T, u, mD, q, d, h, chonHuong); if (y.chieu && u.gt.chieu[y.chieu]?.luotDi && Math.cos(lechGoc(Math.atan2(r.mx || 0, r.mz || 0), goc(u, h.thay ? h.o : T.diem(h)))) > 0.3) delete y.chieu; return { ...y, mx: 0, mz: 0, ...r }; }
  if (k !== 'rut' || q.vr?.pha === 'rut') { const r = vaoRut(tran, T, u, mD, q, h, y, chonHuong, () => rut(tran, T, u, mD, q, d, h, chonHuong)); if (r) { q.tt = 'cho'; return r; } }
  if (thay) {
    if (k === 'danh') { const e = h.o, x = kc(u, e) - e.r; if (e === that && !u.gt.danh.xa && !y.chieu && q.duoi && t - q.duoi.t > 0.25 && x > u.cs.tam + 1.5 && !tran.biChan(u, e, 0.2)) Object.assign(y, { mx: 0, mz: 0 }, chonHuong(tran, u, d, mD, { cuLy: 0, toi: don(tran, u, e) })); q.dich = null; doiDon(tran, T, u, m, q, h, y, chonHuong); return y; }
    if (q.boT > t || k === 'do') { const O = tran.tamSan(u); if (kc(u, h.o) - h.o.r > u.cs.tam + 0.5) { if (u.gt.chieu[y.chieu]?.luotDi) delete y.chieu; Object.assign(y, diToi(tran, T, u, mD, q, d, kc(u, O) > 2.6 ? O : diem(O, goc(O, h.o) + Math.sin(t * 0.9 + u.ben) * 1.5, 1.9), chonHuong)); } return y; }
    return y;
  }
  // không thấy ai: né đạn, bắn mò, soi bụi, đi tìm
  y.danh = y.danhKhong = false; const ne = neDan(tran, u, m); if (ne !== null) return { ...y, mx: Math.sin(ne), mz: Math.cos(ne) };
  const khuat = t - h.t; if (h.gap && khuat < 1.1 && khuat > m.px && q.moT !== h.t && T.rong(h) < MO.rong + khuat * 2) { q.moT = h.t; const p0 = T.diem(h), p = { x: p0.x + h.vx * 0.25, z: p0.z + h.vz * 0.25 }, xa = kc(u, p), yeu = T.mauTin(h); let c = chieuMo(tran, u, MO.hoi, xa); const s4 = u.gt.chieu.s4; if (s4 && p0.p >= MO.cuoiXs && chieuMo(tran, u, 999, xa, ['s4']) && (uoc(tran, u, d, 's4') || 0) > yeu) c = 's4'; if (c && !tran.biChan(u, p, 0.1)) return { ...y, mx: 0, mz: 0, chieu: c, ngamDat: goc(u, p), xaDat: xa }; }
  { const r = MA[u.id]?.suongTim?.(tran, u, T, h, khuat); if (r) return { ...y, mx: 0, mz: 0, ...r }; }                 // tướng có chiêu dò: Radar của Vector, quạ của Raven
  { const r = doMo(tran, T, u, q, dsNap(tran, T), chieuMo); if (r) return { ...y, ...diToi(tran, T, u, mD, q, d, q.toi || O0(tran, u), chonHuong), ...r }; }                 // đa nghi: bắn thử vào chỗ đáng ngờ
  if (q.soi) { const r = soiBui(tran, T, u, mD, q, d, chonHuong); if (r) return { ...y, ...r }; }
  const p = tran.doi2 ? chiaTim(tran, T, u, q, h, dichTim(tran, T, u, q, h)) : dichTim(tran, T, u, q, h); q.toi = p; if (q.soiLuc && t - q.soiLuc > SOI.nghi) q.soiDem = 0; const i = canSoi(tran, T, u, q, h, p); if (i >= 0 && !q.soi) { q.soi = { i, het: t + SOI.toiDa + Math.max(0, kc(u, tran.san.bui[i]) - 3) / u.cs.tocChay }; q.duongP = null; const r = soiBui(tran, T, u, mD, q, d, chonHuong); if (r) return { ...y, ...r }; }
  return { ...y, ...diToi(tran, T, u, mD, q, d, p, chonHuong) };
}
