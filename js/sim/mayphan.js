// PHẢN ỨNG CỦA MÁY (PHAN_UNG_TUONG.md mục 3, 5): nhận ra tình huống, tra phản ứng của tướng (phanung.js), rồi làm: tung chiêu ghi trong đó và giữ một thái độ vài giây.
// maysuong.js gọi mỗi nhịp nghĩ, sau khi đã chọn việc. Việc né chết (nấp bẫy, nhảy vực, phá hoa) luôn đứng trước. Chỉ hỏi `Tri`, không đọc địch đang khuất.
import { kc, goc, diem, hyp, tiMau } from './toan.js';
import { CHUNG, RIENG, GIAY } from './phanung.js';
import { TC } from './tinhcach.js';
import { voiThat } from './naodoi.js';
import { xaTuong } from './ai.js';
import { anToan } from './maychung.js';
const dung0 = { mx: 0, mz: 0 }, K5 = ['s1', 's2', 's3', 's4', 'p'], BUOC = new Set(['nap', 'nhay', 'pha']);
/** Bậc ưu tiên: tình huống sau phải cao hơn mới cắt được cái đang làm */
const BAC = { M: 0, T: 1, C: 2, B: 2.5, L: 3, Y: 4 }, CHU = new Set(Object.keys(BAC));
export const TEN_TH = { M: 'mở hiệp', T: 'mất dấu', L: 'bị đánh lén', Y: 'sắp gục', C: 'địch sắp chết', B: 'cứu bạn', thayTruoc: 'thấy trước', batTu: 'địch bất tử', cuoiHut: 'địch hết chiêu cuối', hetChieu: 'mình hết chiêu', haiYeu: 'hai bên cùng yếu', sapVuc: 'bị dồn mép', lua: 'vòng lửa', dichChay: 'địch bỏ chạy', haiDich: 'thấy một trong hai' };
/** Đọc một câu phản ứng: "s3< s1 khuat:3" thành danh sách chiêu và thái độ. Dấu sau chiêu: > về phía địch, < ra xa, b về bạn, c về giữa sân, x sang ngang, ? chỗ nghi, + giữ lâu */
const kho = new Map();
export function doc(cau) {
  let r = kho.get(cau); if (r) return r; r = { chieu: [], the: null, giay: 0 }; for (const x of cau.split(' ')) { const c = /^(s[1-4]|p)([><bcx?]?)(\+?)$/.exec(x); if (c) r.chieu.push({ k: c[1], d: c[2], giu: !!c[3] }); else if (x) { const [t, g] = x.split(':'); r.the = t; if (g) r.giay = +g; } } kho.set(cau, r); return r;
}
/** Cột của bảng tình huống chung: nút cao nhất, bằng nhau thì từ trái sang */
const cot = u => { const n = u.tc.n, v = [Math.max(n.gan, n.lieu), Math.max(n.kien, n.rinh), n.tham, n.ban]; return v.indexOf(Math.max(...v)); };

/** Có tình huống nào vừa xảy ra không */
function nhanRa(c) {
  const { tran, T, u, q, h } = c, t = tran.t, X = u.tc, D = X.da ??= {}, moi = (k, cach) => t - (D[k] ?? -99) > cach, pU = tiMau(u), thay = h.thay, thayCu = X.thayCu; let r = null; X.thayCu = thay;
  const xet = (k, cach, dk) => { if (!r && moi(k, cach) && dk()) r = k; };
  // vừa thấy lại sau khi khuất bao lâu, cho từng địch
  for (const x of T.hs.values()) { const V = (X.v ??= new Map()).get(x.ben) || { thay: false, tu: -99, khuat: 9 }; if (x.thay && !V.thay) { V.tu = t; V.khuat = t - (V.cuoi ?? 0); } if (x.thay) V.cuoi = t; V.thay = x.thay; X.v.set(x.ben, V); }
  const lo = [...T.hs.values()].find(x => { const b = u.biTu?.[x.ben]; if (!(b > t - 0.35) || t < 3 || x.chet) return false; const V = X.v.get(x.ben); return x.thay ? V.khuat > 1.5 && b - V.tu < 0.6 : t - (V.cuoi ?? 0) > 1; });
  if (pU > 0.45) D.Y0 = false; if (!D.Y0 && pU < 0.3 && h.gap && (thay || t - h.t < 3)) { D.Y0 = true; return 'Y'; }
  const n = tran.nao?.[u.phe], [b] = tran.bans(u); if (b && n) xet('B', 4, () => (n.gan[b.ben] && ((n.keu[b.ben] || 0) >= 2 || tiMau(b) < 0.3)) && kc(u, b) < 14);
  if (lo) xet('L', 5, () => { c.kLen = lo.o; return true; }); if (thay) xet('C', 4, () => T.mauTin(h) < 0.25 * h.o.mauMax);
  if (t < 0.4) xet('M', 99, () => !thay); if (thayCu && !thay && h.gap && !h.chet) xet('T', 5, () => true); if (r) return r;
  if (tran.lua !== null && !D.lua) { r = 'lua'; return r; }
  if (!thay) return null; const e = h.o, k = kc(u, e), pD = T.mauTin(h) / e.mauMax, san = K5.filter(k => u.gt.chieu[k] && u.capC[k] > 0 && u.hoi[k] <= 0.6 && u.mana >= u.gt.chieu[k].mana).length, B = tran.bien;
  if (tran.san.vuc && k < 4) xet('sapVuc', 5, () => Math.min(B.w - Math.abs(u.x), B.h - Math.abs(u.z)) < 1.5 && hyp(u.x, u.z) > hyp(e.x, e.z)); xet('batTu', 3, () => e.khoaMau > 0.7);
  if ((h.hoi.s4 || 0) > t + 5 && X.s4T !== h.hoi.s4) { X.s4T = h.hoi.s4; xet('cuoiHut', 5, () => true); } xet('thayTruoc', 6, () => !thayCu && !tran.thay(e, u) && k > 4); xet('haiYeu', 6, () => pU < 0.35 && pD < 0.35);
  xet('hetChieu', 6, () => san === 0 && k < 9); xet('dichChay', 5, () => pD > 0.5 && k > Math.max(4.5, u.cs.tam + 1) && hyp(e.vx, e.vz) > 1.5 && Math.cos(Math.atan2(e.vx, e.vz) - goc(u, e)) > 0.6);
  if (tran.nhieu) xet('haiDich', 8, () => { const s = [...T.hs.values()].filter(x => !x.chet); return s.length > 1 && s.filter(x => x.thay).length === 1; }); return r;
}
/** Lấy câu phản ứng của tướng cho tình huống k; không có riêng thì theo bảng chung */
function cauCua(c, k) { const B = RIENG[c.u.idGoc || c.u.id], R = CHU.has(k) && B && k in B ? B[k] : CHUNG[k]?.[cot(c.u)]; return (typeof R === 'function' ? R(c) : R) || null; }

/** Chỗ đứng nhìn được rộng nhất quanh đây, tránh sát bụi */
function choRong(c) { const { tran, T, u } = c, H = [0, 1, 2, 3, 4, 5, 6, 7], xet = p => { let s = 0; for (const i of H) s += Math.min(8, xaTuong(tran, { r: u.r, ben: u.ben, x: p.x, z: p.z }, i * Math.PI / 4, 8)); for (const b of tran.san.bui || []) if (kc(b, p) < b.r + 2) s -= 6; return s - kc(u, p) * 1.5; }; let r = { x: u.x, z: u.z }, x = xet(r) + 3; for (const i of H) for (const l of [2.5, 5]) { const p = diem(u, i * Math.PI / 4, l); if (Math.abs(p.x) > tran.bien.w - 1.5 || Math.abs(p.z) > tran.bien.h - 1.5 || T.L[T.oN(p.x, p.z)] || !anToan(tran, { ...p, ben: u.ben })) continue; const s = xet(p); if (s > x) { x = s; r = p; } } return r; }
/** Hướng lướt an toàn gần góc g nhất: không rớt vực, không đâm tường, không đáp vào chỗ nguy hiểm */
export function huongAn(tran, u, g, dai) {
  for (const l of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6]) { const a = g + l, x = xaTuong(tran, u, a, dai); if (x < Math.min(dai, 1.6)) continue; const p = diem(u, a, Math.min(x, dai)); if (tran.san.vuc && (Math.abs(p.x) > tran.bien.w - 0.9 || Math.abs(p.z) > tran.bien.h - 0.9)) continue; if (tran.ho.some(o => o.mo && kc(p, o) < o.r + 0.6) || !anToan(tran, { x: p.x, z: p.z, ben: u.ben })) continue; return a; } return null;
}
const nhamCua = c => c.P.e?.mau > 0 && c.T.hs.get(c.P.e.ben)?.thay ? c.P.e : c.h.thay ? c.h.o : c.T.diem(c.h);
/** Ngắm chiêu: trả về { g, xa } hoặc null nếu chưa với tới, false nếu không dùng được */
function ngamChieu(c, o) {
  const { tran, T, u, P } = c, C = u.gt.chieu[o.k], e = nhamCua(c), [b] = tran.bans(u), O = tran.tamSan(u), lui = ['lui', 'khuat', 'ban', 'cay', 'xa'].includes(P.the), D = o.d || (C.luotDi && !C.tuThan ? lui ? '<' : '>' : '');
  if (C.tuThan && !C.luotDi && !o.d) return { g: goc(u, e), xa: kc(u, e) }; let g = goc(u, e), xa = kc(u, e);
  if (D === '<') g += Math.PI; else if (D === 'x') g += Math.PI / 2 * c.m.vong; else if (D === 'c') { g = goc(u, O); xa = kc(u, O); } else if (D === 'b') { if (!b) return false; g = goc(u, b); xa = kc(u, b); } else if (P.k === 'M' && !c.h.thay) { g = goc(u, O); xa = Math.min(kc(u, O), voiThat(u, o.k)); }
  if (C.luotDi) { const dai = Math.min(C.dai || C.xa || C.tam || 3.5, 7), a = huongAn(tran, u, g, D === '>' ? Math.min(dai, Math.max(1, xa - 1)) : dai); return a === null ? false : { g: a, xa: D === '>' ? xa : dai }; }
  if (D === '' || D === '?') { const v = voiThat(u, o.k), r = c.P.k === 'M' ? 99 : v + (D ? 5 : 0.6); if (xa > r) return null; if (D) xa = Math.min(xa, v); if (C.tocDan && !C.xuyenTuong && c.P.k !== 'M' && !D && tran.biChan(u, e, 0.1)) return null; } return { g, xa };
}
/** Các thái độ có đường đi riêng. Trả về hướng đi, hoặc null thì để việc đang làm lo */
const toi = (c, p) => kc(c.u, p) < 0.4 ? { ...dung0, ngam: goc(c.u, nhamCua(c)) } : { ...dung0, ...c.diToi(c.tran, c.T, c.u, c.m, c.q, c.d, p, c.chonHuong) };
const yen = c => anToan(c.tran, c.u) ? { ...dung0, ngam: goc(c.u, nhamCua(c)) } : { ...dung0, ...c.chonHuong(c.tran, c.u, c.d, c.m, { cuLy: Math.max(3, kc(c.u, c.d)), vong: c.m.vong }) };
const DI = {
  lui: c => ({ ...dung0, ...c.chonHuong(c.tran, c.u, c.d, c.m, { cuLy: Math.max(c.u.cs.tam + 0.6, 6.5), vong: c.m.vong }) }),
  xa: c => ({ ...dung0, ...c.chonHuong(c.tran, c.u, c.d, c.m, { cuLy: Math.max(c.u.cs.tam + 2, 9), vong: c.m.vong }) }),
  khuat: c => ({ ...dung0, ...c.rut() }),
  ban: c => { const [b] = c.tran.bans(c.u); return b ? toi(c, diem(b, goc(nhamCua(c), b), 1.7)) : DI.lui(c); },
  dung: yen,
  giu: c => { const N = c.P.neo ??= { x: c.u.x, z: c.u.z }; return kc(c.u, N) > 1.6 ? toi(c, N) : c.h.thay && c.y.mx !== undefined && kc({ x: c.u.x + (c.y.mx || 0), z: c.u.z + (c.y.mz || 0) }, N) < 1.6 ? null : yen(c); },
  goc: c => { const p = c.P.dich ??= choRong(c); return kc(c.u, p) < 0.5 ? yen(c) : toi(c, p); },
  vong: c => { const e = nhamCua(c), r = Math.max(5, Math.min(7, c.u.cs.tam)), p = diem(e, goc(e, c.u) + 0.8 * c.m.vong, r); if (c.T.L[c.T.oN(p.x, p.z)] || Math.abs(p.x) > c.tran.bien.w - 1.2 || Math.abs(p.z) > c.tran.bien.h - 1.2) { c.m.goc.vong *= -1; return yen(c); } return toi(c, p); },
  hoa: c => { const H = c.tran.monSan?.hoa; return H && H.tt !== 'het' ? kc(c.u, H) < 1.6 ? yen(c) : toi(c, H) : DI.san(c); },
  ria: c => { const B = c.tran.bien, P = c.P, s = P.s ??= c.u.z >= 0 ? 1 : -1, ben = P.xs ??= -Math.sign(c.u.x) || 1, z = s * (B.h - (c.tran.san.vuc ? 2.6 : 1.8)); if (Math.abs(c.u.z - z) < 1.5) P.ra = true; return toi(c, { x: P.ra ? ben * B.w * 0.55 : c.u.x * 0.8, z }); },
  san: c => { const O = c.tran.tamSan(c.u); return kc(c.u, O) < 1.8 ? yen(c) : toi(c, O); },
  rinh: c => { let p = c.P.dich; if (!p) { let x = 1e9; const e = nhamCua(c); for (const o of c.dsNap()) { const s = kc(c.u, o) - (o.bui !== undefined ? 3 : 0) + (kc(o, e) < 3 ? 5 : 0); if (s < x && !(c.tran.lua !== null && hyp(o.x, o.z) > c.tran.lua - 1)) { x = s; p = o; } } c.P.dich = p ||= choRong(c); } return kc(c.u, p) < 0.5 ? yen(c) : toi(c, p); },
  toi: c => toi(c, nhamCua(c)),
  che: c => { const [b] = c.tran.bans(c.u), e = nhamCua(c); return b ? toi(c, diem(b, goc(b, e), Math.min(1.6, kc(b, e) / 2))) : null; },
};
const YEN = new Set(['dung', 'giu', 'rinh', 'goc', 'hoa', 'san']);
/** Thái độ nào đẩy điểm việc nào */
const DAY = { danh: { danh: 60, truy: 60 }, cuu: { danh: 60 }, toi: { truy: 60, danh: 30 }, cay: { loi: 45, danh: -20 }, khuat: { rut: 70 }, lui: { rut: 20 }, do: { do: 40 }, thoi: { truy: -60, do: 20 }, rinh: { danh: -25 } };
const LOI = new Set(['hoa', 'cay', 'suc', 'da', 'rune']);
export function dayDiem(u, ds) { const P = u.tc?.pu, D = P && DAY[P.the]; if (!D) return ds; for (const x of ds) x.d += D[x.k] ?? (LOI.has(x.k) ? D.loi || 0 : 0); return ds.sort((a, b) => b.d - a.d); }

/** Mọi thái độ máy hiểu được, cho bài thử soát bảng */
export const THAI_DO = new Set([...Object.keys(DI), ...Object.keys(DAY)]);
/** Nhịp nghĩ: bắt đầu hoặc làm tiếp một phản ứng. Trả về ý định thay thế, hoặc null */
export function phanUng(c) {
  const { tran, T, u, m, q, h, y } = c, t = tran.t, X = u.tc; if (X.trung) return null; const k = nhanRa(c); let P = X.pu; if (P && (t > P.het || (X.nhin && YEN.has(P.the)) || (P.k === 'M' && h.thay && !P.chieu.length) || (P.k === 'T' && h.thay) || (P.k === 'C' && (h.chet || t - h.t > 1)))) { P = X.pu = null; q.nghiT = -9; }
  if (k) {
    X.da[k] = t; const bac = x => x === 'B' ? (u.tc.n.ban >= 8 ? 5 : u.tc.n.ban <= TC.cuuTien ? 0.3 : BAC.B) : x === 'C' && u.tc.n.lieu >= 8 ? 4.5 : BAC[x] ?? 0.5;
    if ((!P || bac(k) > bac(P.k)) && tran.rnd() < TC.rieng[T.kho]) { c.k = k; const cau = cauCua(c, k); if (cau) { const R = doc(cau); P = X.pu = { k, the: R.the, chieu: R.chieu, i: 0, luc: t, het: t + (R.giay || GIAY[k] || 2), cho: null, e: k === 'B' ? tran.nao[u.phe].gan[tran.bans(u)[0].ben] : c.kLen || null }; q.nghiT = -9; q.ep = true; const n = u.tc.n.gan; tran.bao('phanUng', { u: u.ben, th: k, kieu: n <= 3 ? 'hoang' : n >= 8 ? 'cuoi' : 'quay' }); } }
  }
  if (!P || BUOC.has(q.viec)) return null; c.P = P; const g = u.gay, ban = g && g.ten !== 'danh'; let r = null; if (ban) { const di = DI[P.the]?.(c); return di ? { ...y, mx: di.mx, mz: di.mz } : null; }      // đang tung chiêu: chỉ lo đôi chân
  if (P.cho && ((g && g.ten === P.cho) || t - P.choT > 0.5)) { P.i++; P.cho = null; P.xaT = 0; }
  if (P.k === 'B' && P.e && P.the !== 'thoi') { if (!(P.e.mau > 0)) P.het = t; else if (P.the === 'cuu' && T.hs.get(P.e.ben)?.thay) { tran.nao[u.phe].datRieng(u, P.e, 0.6); u.nho.cuuT = t; } }
  if (!P.cho && P.i < P.chieu.length && tran.daRa(u) && !(h.thay && nhamCua(c).khoaMau > 0.3)) {
    const o = P.chieu[P.i]; if (!tran.dungDuoc(u, o.k)) P.i++; else { const a = ngamChieu(c, o); if (a === false) P.i++; else if (a) { const C = u.gt.chieu[o.k]; r = { chieu: o.k, giu: o.giu || (C.haiKieu ? false : !!C.giu), ngamDat: a.g, ngam: a.g, xaDat: a.xa, keo: !C.luotDi && (!!o.d || !h.thay), danh: false }; m.goc.lech = 0; P.cho = o.k; P.choT = t; } else { P.xaT ||= t; if (t - P.xaT > 1.3) { P.i++; P.xaT = 0; } } }
  }
  const di = DI[P.the]?.(c); if (!di && !r) return null; const o = { ...y, ...(di || {}) }; if (di) { o.mon = 'phản ứng'; if (!r && u.gt.chieu[o.chieu]?.luotDi) delete o.chieu; if (y.ngam !== undefined && h.thay) o.ngam = y.ngam; } if (r) Object.assign(o, r); return o;
}
