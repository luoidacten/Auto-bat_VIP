// TÍNH CÁCH ĐI VÀO VIỆC (PHAN_UNG_TUONG.md mục 1, 2): bảy nút của từng tướng cộng tâm trạng, rồi chỉnh điểm việc, thời gian đuổi, rình, mốc rút.
// Chỉ đổi thái độ của máy trong sương (maysuong.js, maydoi.js đọc). `u.tc` = { n: nút đang có hiệu lực, lech: phần lệch cố định cả hiệp, tam: tâm trạng }. Số ở tinhcach.js.
import { NUT, TC, TINH, TINH_TB, TAM, KIEU_NGAO } from './tinhcach.js';
import { tiMau, kep, kc, goc } from './toan.js';
import { gapQuen } from './nguoiquen.js';

/** Bộ tính cách của u, dựng một lần mỗi hiệp. dau: thứ mang từ hiệp trước sang (tran.tinhDau[u.ben]) */
export function tinhCua(tran, u) {
  if (u.tc) return u.tc; const tr = !!tran.tinhDau?.[u.ben]?.trung, G = !tr && TINH[u.idGoc || u.id] || TINH_TB, X = u.tc = { trung: tr, goc: G, n: {}, lech: {}, tam: null, nen: null, mat: [], guc: new Set(), thu: new Set() }, D = tran.tinhDau?.[u.ben];
  for (const k in D?.chinh || {}) X.lech[k] = kep(D.chinh[k], -TC.chinh, TC.chinh); if (D?.thu) X.thu = new Set(D.thu); X.han = u.id === 'yamada' ? D?.han ?? null : null; if (!tr) gapQuen(tran, u, X); NUT.forEach((k, i) => { X.n[k] = kep(G[i] + (X.lech[k] || 0), 1, 10); }); if (D?.tam) datTam(tran, u, D.tam, true); return X;
}
export function datTam(tran, u, k, nen = false) { const X = u.tc, T = TAM[k]; if (!T || X.tam?.k === k) { if (X.tam && T?.giay) X.tam.het = tran.t + T.giay; return; } if (nen) X.nen = k; if (T.giay && X.tam && !TAM[X.tam.k].giay) X.sau = X.tam.k; X.tam = { k, luc: tran.t, het: T.giay ? tran.t + T.giay : 1e9 }; tran.bao('tamTrang', { u: u.ben, tam: k }); }

/** Mỗi nhịp nghĩ: xem có gì làm đổi tâm trạng rồi tính lại bảy nút. h: hồ sơ địch đang lo (Tri) */
export function capTinh(tran, T, u, h) {
  const X = tinhCua(tran, u), t = tran.t, G = X.goc, C = TAM.chun, tr0 = X.trung; if (X.t === t) return X; X.t = t;
  if (X.tam && X.tam.het <= t) { const s = X.sau; X.tam = null; X.sau = null; if (s) datTam(tran, u, s); }
  // vừa hạ gục, vừa mất bạn
  for (const e of tran.tuong) if (e.mau <= 0 && e !== u && !X.guc.has(e.ben)) { X.guc.add(e.ben); if (e.phe !== u.phe) { if (e.biTu?.[u.ben] > t - 2) datTam(tran, u, 'hang'); } else { if (X.n.ban > TAM.matBan.ban) datTam(tran, u, 'matBan'); if (u.id === 'yamada' && !tr0) { const [k] = Object.entries(e.biTu || {}).filter(([k]) => (k - u.ben) % 2).sort((a, b) => b[1] - a[1])[0] || []; if (k !== undefined) X.han = +k; } } }      // Yamada: kẻ hạ bạn là mục tiêu tới hết trận
  // người phải lo trước: kẻ Yamada đang báo thù, bạn diễn cũ của Dahlia
  const song = k => k !== null && k !== undefined && tran.tuong[k]?.mau > 0; if (X.han !== null && !song(X.han)) X.han = null; X.uuTien = X.han ?? Object.keys(X.voi || {}).map(Number).find(k => X.voi[k].loi && song(k)) ?? null;
  if (X.uuTien !== null && tran.nao && T.hs.get(X.uuTien)?.thay) tran.nao[u.phe].datRieng(u, tran.tuong[X.uuTien], 0.4);
  const V = h && X.voi?.[h.ben]; if (V && h.thay) V.tu ??= t; X.khongLui = !!V?.khongLui && V.tu !== undefined && t - V.tu < V.khongLui;                                                                // người quen: tính từ lúc gặp mặt
  // mất quá nửa máu trong 2 giây
  const M = X.mat, m = u.matMau || 0; M.push([t, m]); while (M[0][0] < t - C.trong) M.shift(); if (m - M[0][1] > C.mat * u.mauMax) { M.length = 0; datTam(tran, u, G[6] >= C.lieu ? 'hang' : 'chun'); }
  // hơn hẳn máu: chỉ tính theo máu mà máy tin là địch còn
  if (h?.gap && !h.chet) { const hon = tiMau(u) - T.mauTin(h) / h.o.mauMax; if (hon >= TAM.chac.hon && X.tam?.k !== 'cung' && !TAM[X.tam?.k]?.giay) datTam(tran, u, 'chac'); else if (X.tam?.k === 'chac' && hon < TAM.chac.thoi) { X.tam = null; if (X.nen) datTam(tran, u, X.nen); } }
  X.nhin = t - Math.max(u.biDanhLuc ?? 0, u.trungLuc ?? 0) > TC.nhin.giay;                                  // 15 giây chưa ai chạm ai: Tham +4 cho tới khi đánh nhau, để hai tướng cùng rình không đứng nhìn nhau mãi
  const Q = X.tam && TAM[X.tam.k], lanh = Q?.lanh && G[1] >= Q.tuKien, N = Q && (lanh ? Q.lanh : Q.nut), R = X.rieng;
  NUT.forEach((k, i) => { X.n[k] = kep(G[i] + (X.lech[k] || 0) + (N?.[k] || 0) + (Q?.thu && !lanh && h && X.thu.has(h.ben) ? Q.thu[k] || 0 : 0) + (R?.[k] || 0) + (V?.nut[k] || 0) + (X.nhin && k === 'tham' ? TC.nhin.tham : 0), 1, 10); }); return X;
}
const n = (u, k) => u.tc ? u.tc.n[k] : 5;
/** Điểm cộng vào việc theo nút k */
export const bac = (u, k) => (n(u, k) - 5) * TC.bac;
export const nut = n;
/** Máu còn bao nhiêu phần thì bắt đầu rút; thua thế tới mức nào thì chịu được; giữ một việc mấy giây; đuổi, rình mấy giây */
export const mocRut = u => kep(TC.rut[0] - TC.rut[1] * (n(u, 'lieu') - 5), TC.rut[2], TC.rut[3]);
export const chiuThua = u => 1 - Math.max(TC.chiu[2], TC.chiu[0] + TC.chiu[1] * (n(u, 'gan') - 5));
export const giuViec = u => TC.giu[0] + TC.giu[1] * (n(u, 'kien') - 5);
export const themDuoi = u => TC.duoi * (n(u, 'duoi') - 5);
export const themRinh = u => TC.rinh * (n(u, 'kien') - 5);
/** Điểm Đánh khi chưa đủ chuỗi chiêu: kiên nhẫn thì đợi, nóng vội thì vào luôn */
export const thieuChuoi = u => Math.max(0, 5 - n(u, 'kien')) * TC.thieuChuoi;
const LOI = new Set(['hoa', 'cay', 'suc', 'da', 'rune', 'bay', 'nhat', 'quai']), BUOC = new Set(['nap', 'nhay', 'pha']);
/** Cộng nút vào bảng điểm việc (đã xếp xong thì xếp lại) */
export function chinhDiem(u, ds) { const it = n(u, 'rinh') <= TC.khongRinh, kl = u.tc?.khongLui, r = it || kl ? ds.filter(x => !(it && x.k === 'rinh') && !(kl && x.k === 'rut')) : ds; for (const x of r) x.d += x.k === 'danh' ? bac(u, 'gan') : x.k === 'truy' ? bac(u, 'duoi') : x.k === 'rinh' ? bac(u, 'rinh') : LOI.has(x.k) ? bac(u, 'tham') : 0; return r.sort((a, b) => b.d - a.d); }
/** Hai việc sát điểm nhau thì đôi khi làm việc thứ hai, trừ việc né chết */
export const chonViec = (tran, ds) => ds[1] && ds[0].d - ds[1].d < TC.nhi.kem && !BUOC.has(ds[0].k) && !BUOC.has(ds[1].k) && tran.rnd() < TC.nhi.tile ? ds[1] : ds[0];
/** Rình từ 8: đi sát bụi và bóng tường. Trả về hàm phạt ô trống trải, hoặc null */
export function phatTrong(tran, T, u) {
  if (n(u, 'rinh') < TC.nap) return null; if (T.kinD !== T.dauL) { T.kinD = T.dauL; const K = T.kin = new Uint8Array(T.mx * T.mz); for (let c = 0; c < K.length; c++) { const x = c % T.mx, z = Math.floor(c / T.mx), o = T.pN(c); if (T.bui[T.cua(o.x, o.z)] >= 0) { K[c] = 1; continue; } for (let i = -2; i <= 2 && !K[c]; i++) for (let j = -2; j <= 2; j++) { const a = x + i, b = z + j; if (a > 1 && b > 1 && a < T.mx - 2 && b < T.mz - 2 && T.L[a + b * T.mx]) { K[c] = 1; break; } } } }
  const K = T.kin; return c => K[c] ? 0 : 0.7;
}
/** Lúc đang thấy địch mà không bận chiêu: đường cùng thì ném chiêu cuối sớm; tướng kiêu ngạo đang hơn hẳn thì làm dáng một lần. Trả về ý định thay thế, hoặc null */
export function thaiDo(tran, T, u, h, y, cuoiDuoc) {
  const X = u.tc, k = X.tam?.k, t = tran.t, e = h.o, V = X.voi?.[e.ben]; if (V?.nhuong && t - V.tu < V.nhuong && t - (u.biDanhLuc ?? -9) > 1) { delete y.chieu; y.danh = false; if (kc(u, e) < u.cs.tam + 1) return { ...y, mx: 0, mz: 0, ngam: goc(u, e) }; return y; }      // gặp người nhà: mấy giây đầu chỉ thủ if (k === 'cung' && cuoiDuoc && !y.chieu && T.mauTin(h) < TAM.cung.cuoi * e.mauMax && !(e.khoaMau > 0.2) && !e.hoaHS) { y.chieu = 's4'; y.giu = !!u.gt.chieu.s4.giu; }
  if (X.dang > t) return kc(u, e) < 4 ? null : { mx: 0, mz: 0, ngam: goc(u, e) };
  if (k === 'chac' && !X.dang && KIEU_NGAO.includes(u.idGoc || u.id) && kc(u, e) > TAM.chac.xa && !tran.dan.some(p => (p.u - u.ben) % 2)) { X.dang = t + TAM.chac.dang; tran.bao('lamDang', { u: u.ben }); return { mx: 0, mz: 0, ngam: goc(u, e) }; } return null;
}
