// MÁY ĐA NGHI: chưa thấy ai nhưng nghi có người thì ném chiêu hồi nhanh, bắn vài phát vào bụi, góc khuất đáng ngờ nhất xem có trúng ai không.
// Nghi nhiều hay ít là nút thứ tám của tính cách (`nghi` ở tinhcach.js). Chỉ dựa vào bản đồ nghi ngờ của `Tri`, không đọc chỗ đứng thật; trúng rồi mới biết, như người chơi thấy số sát thương nhảy lên.
import { kc, goc } from './toan.js';
import { nut } from './maytinh.js';

/** tu: Nghi từ mấy mới bắn thăm dò; khuat: khuất mấy giây mới bắt đầu ngờ; nhip: [cách nhau mấy giây ở Nghi 5, bớt mỗi bậc]; hoi: [chiêu hồi tối đa mấy giây thì được đem ra thử, thêm mỗi bậc];
 *  xs: [chỗ ấy phải đáng ngờ từ mức nào, bớt mỗi bậc]; giuMana: chừa lại mấy phần mana; danh: Nghi từ mấy thì tướng bắn xa bắn thường vào chỗ nghi; danhNhip: cách nhau mấy giây; r: vòng quanh chỗ nấp; cho: chờ mấy giây xem trúng không; tru: không trúng ai thì chỗ ấy bớt đáng ngờ còn mấy phần */
export const NGHI = { tu: 4, khuat: [2.2, 0.2], nhip: [6, 0.8], hoi: [7, 0.8], xs: [0.16, 0.022], giuMana: 0.4, danh: 7, danhNhip: 1.3, r: 1.7, cho: 1, tru: 0.35 };
const theo = ([a, b], n) => a + b * (n - 5);
/** Nút Nghi nhân vào các mốc soi bụi: nghi nhiều thì chỗ hơi ngờ cũng soi */
export const heSoi = u => { const n = nut(u, 'nghi'); return n >= 5 ? 1 - (n - 5) * 0.1 : 1 + (5 - n) * 0.3; };

/** Lúc không thấy ai: trả về ý định bắn thăm dò, hoặc null. ds: những chỗ nấp của sân; chieuMo: tìm chiêu ném mò được */
export function doMo(tran, T, u, q, ds, chieuMo) {
  const t = tran.t, D = q.mo ??= { luc: t - 3, danh: t, cho: null }, n = nut(u, 'nghi');
  if (D.cho) {                                                                                       // chờ xem phát vừa rồi có trúng ai không
    const c = D.cho; for (const h of T.hs.values()) if (!h.chet && !h.thay && h.o.biTu?.[u.ben] > c.t) { T.dat(h, c.x, c.z); h.gap = true; q.nghiT = -9; q.duongP = null; D.trung = (D.trung || 0) + 1; T.loi('thay', u, c); tran.bao('nghiTrung', { u: u.ben, x: c.x, z: c.z }); D.cho = null; return null; }
    if (t > c.t + NGHI.cho) { for (const h of T.hs.values()) if (!h.thay && !h.chet) for (let i = 0; i < T.n; i++) if (h.G[i] > 0) { const p = T.o(i); if (kc(p, c) < NGHI.r) h.G[i] *= NGHI.tru; } D.cho = null; }
  }
  if (u.tc?.trung || n < NGHI.tu || u.tang > 0 || (u.gay && u.gay.ten !== 'danh') || t < 2) return null; const danh = n >= NGHI.danh && u.gt.danh.xa && (!u.bang || (u.bang.n > u.bang.max / 2 && !(u.bang.nap > 0))) && u.hoi.danh <= 0 && t - D.danh > NGHI.danhNhip, chieu = t - D.luc > theo([NGHI.nhip[0], -NGHI.nhip[1]], n); if (!danh && !chieu || D.xet > t) return null; D.xet = t + 0.25;
  let r = null, x = Math.max(0.03, theo([NGHI.xs[0], -NGHI.xs[1]], n)); const lau = Math.max(0.8, NGHI.khuat[0] - NGHI.khuat[1] * (n - 5));
  for (const p of ds) { const k = kc(u, p); if (k > 10 || k < 1.5 || T.nhinO(T.cua(p.x, p.z))) continue; for (const h of T.hs.values()) { if (h.thay || h.chet || t - h.t < lau) continue; const s = T.trong(h, p.x, p.z, NGHI.r); if (s > x) { x = s; r = p; } } }
  if (!r) return null; const k = kc(u, r), thoang = !tran.biChan(u, r, 0.1), g = goc(u, r);
  if (chieu) { const c = chieuMo(tran, u, theo(NGHI.hoi, n), k), C = c && u.gt.chieu[c]; if (C && u.mana - (C.mana || 0) >= NGHI.giuMana * u.manaMax && (thoang || !C.tocDan || C.xuyenCot)) { D.luc = t; D.lan = (D.lan || 0) + 1; D.cho = { t, x: r.x, z: r.z }; tran.bao('nghiNgo', { u: u.ben, x: r.x, z: r.z }); return { chieu: c, ngamDat: g, xaDat: k }; } }
  if (danh && thoang && k < u.cs.tam + 0.8) { D.danh = t; D.danhLan = (D.danhLan || 0) + 1; D.cho ??= { t, x: r.x, z: r.z }; return { danh: true, danhKhong: true, ngam: g }; } return null;
}
