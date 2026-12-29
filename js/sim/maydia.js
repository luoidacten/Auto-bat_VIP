// MÁY ĐỌC ĐỊA HÌNH: chỗ nào đang hoặc sắp nguy hiểm, lối ra gần nhất, đường vòng qua vật cản. Chỉ đọc trận đấu; `chonHuong` trong ai.js hỏi file này.
// Trong lúc máy nghĩ, tran.vat chỉ còn thứ phe đó thấy (`Tri.quaMat`), nên không cần hỏi sương ở đây.
import { kc, hyp, goc, xaDoan } from './toan.js';
import { NS } from './nguyso.js';
import { VAI_TUONG } from './vaitro.js';

export const MD = { re: 1, le: 0.35, xaRa: 5, xaRaNhe: 3, nhe: 1, thoang: 4, thoangNang: 0.26, matBuoc: 1.2, duongLau: 0.4 };      // le: ra khỏi vùng thêm bao xa mới yên tâm; xaRa: lối ra xa hơn thế thì thôi
const thang = (x, z, h, l) => [x, z, x + Math.sin(h) * l, z + Math.cos(h) * l], tron = (v, r, nang) => [{ x: v.x, z: v.z, nguy: r, nguyNang: nang }], dai = (D, r, nang) => [{ x: (D[0] + D[2]) / 2, z: (D[1] + D[3]) / 2, doan: D, nguy: r, nguyNang: nang }];
/** Vật do chiêu tạo ra mà không tự khai `nguy`: mỗi loại trả về những vùng địch của nó nên tránh. Thêm chiêu đặt vật xuống sàn thì khai `nguy` trong vật, hoặc thêm một dòng ở đây */
export const VAT_NGUY = {
  hoDen: v => tron(v, 2.2, 1.6), nutHu: (v, u) => u.n.noCham ? tron(v, 1.9, 1.2) : null, bayGo: v => tron(v, 1.5, 1.6), demDeo: v => tron(v, 2.2, 0.8), khoiQua: v => tron(v, v.r, 0.8), truNuoc: v => tron(v, 2.5, 0.4), coV: v => tron(v, 2.6, 0.2),
  boomKM: v => tron(v.den, 2.4, 1.6), buaBayL: v => tron(v.den, 2.4, 1.4), phaoVeTinh: v => dai(thang(v.x, v.z, v.huong, v.dai), v.R + 0.3, 1.8), tayMoLZ: v => dai(thang(v.x, v.z, v.g, v.dai), v.rong + 0.3, 1.5),
  locCuon: v => dai(thang(v.x, v.z, v.g, 3.5), 1.2, 1.4), doanKyM: v => dai(thang(v.x, v.z, v.g, 5), v.r + 0.4, 1.6), loiMon: v => dai(thang(v.x, v.z, v.g, v.dai), v.nua + 0.3, 0.8),
  tuongRe: (v, u) => u.n.reGai ? dai([v.x - Math.sin(v.g) * v.r, v.z - Math.cos(v.g) * v.r, v.x + Math.sin(v.g) * v.r, v.z + Math.cos(v.g) * v.r], 0.9, 1.2) : null, cauVong: v => dai(v.doan, 0.9, 1.2), tuongKiem: v => dai([v.x - v.can.dx, v.z - v.can.dz, v.x + v.can.dx, v.z + v.can.dz], 0.85, 1.2),
  luoiDien: v => v.cap.filter(([a, b]) => !a.het && !b.het).flatMap(([a, b]) => dai([a.x, a.z, b.x, b.z], 0.8, 1.4)),
  vongRan: v => [{ x: v.x, z: v.z, nguy: 0.8, nguyNang: 0.8, vien: v.r }],
};
/** Khoảng cách từ p tới vùng nguy v: tròn thì tới tâm, dải (`doan`) thì tới trục, viền (`vien`) thì tới vành */
export const kcBai = (v, p) => v.tru?.(p) ? 99 : v.doan ? xaDoan(p, ...v.doan) : v.vien ? Math.abs(kc(p, v) - v.vien) : kc(p, v);
/** CÂN GIÁ VÀ LỢI khi bước vào một vùng chiêu, dùng chung cho mọi vùng (30/12/2026). Kết quả = giá − lợi; dưới 0,6 là "kệ nó": không bỏ chạy, không đi vòng, đi xuyên qua cũng được.
 *  Giá, số đo thật ở nguyso.js: st, kc, day là mỗi phần máu sắp mất (so với máu đang còn), mỗi giây khống chế, mỗi đv bị đẩy; o: tính là đứng trong mấy giây; chet: mất quá phần này của máu đang còn thì lợi gì cũng bỏ.
 *  Lợi: cuu cứu bạn, canh phá địch cứu nhau, ketLieu địch sắp gục, combo đang dở chuỗi chiêu; danh: kẻ mình cần đánh đang đứng trong vùng mà phải vào mới tới; mauD: nó càng ít máu càng đáng; hoTro: nó là hỗ trợ; nha: nó đứng trong vùng của chính nó để được lợi; daVao: đã lội vào rồi thì đánh cho xong, khỏi thò ra thụt vào; cung: vùng có khống chế nặng (hoặc chiêu nặng chưa đo được) thì vào đánh chỉ còn lợi mấy phần, vì bị choáng thì đánh được ai.
 *  yeuMinh: mình càng ít máu thì lợi bớt còn mấy phần; lieu: mỗi nấc Liều, Gan trên hoặc dưới 5 đổi lợi và giá bao nhiêu */
export const SO = { st: 12, kc: 1.5, day: 0.3, o: 1.5, min: 0.12, tran: 1.3, chet: 0.6, yeu: 0.15, loi: { cuu: 1.9, canh: 1.5, ketLieu: 1.3, combo: 0.35, danh: 0.45, mauD: 0.9, hoTro: 0.25, nha: 0.25, daVao: 0.3, cung: 0.15 }, yeuMinh: 0.45, lieu: 0.12, gia: 0.05 };
const thayD = (tran, u, d) => tran.tri?.[u.phe] ? tran.tri[u.phe].hs.get(d.ben)?.thay : tran.thay(u, d), HO_TRO = new Set(['buff', 'dps']);
/** Bước vào vùng v (thiếu v thì tính chung) lúc này được gì */
export function loiIch(tran, u, m, v, cung = false) {
  const L = SO.loi, d = m.cua; let l = u.quyet?.het > tran.t ? L[u.quyet.k] || 0 : 0; if (m.cb) l = Math.max(l, L.combo); if (!d || d.mau <= 0 || !thayD(tran, u, d)) return l; const x = kc(u, d), pd = d.mau / d.mauMax;
  if (pd < 0.15 && x < u.cs.tam + 3 && !(d.khoaMau > 0.2)) l = Math.max(l, L.ketLieu);
  if (v && kcBai(v, d) < v.nguy + (u.gt.danh.xa ? 0 : u.cs.tam - 0.4) && (!u.gt.danh.xa || x - d.r > u.cs.tam - 0.3)) l = Math.max(l, (L.danh + L.mauD * (1 - pd) + (HO_TRO.has(VAI_TUONG[d.id]) ? L.hoTro : 0) + (v.u === d.ben ? L.nha : 0) + (!cung && kcBai(v, u) < v.nguy ? L.daVao : 0)) * (cung ? L.cung : 1));
  return l;
}
export function doSo(tran, u, m, loai, khai = 1, v = null) {
  const n = NS[loai], do_ = n && n[0] + n[1] + n[2] + n[3] > 0, con = Math.max(0.01, (u.mau + u.khien.reduce((s, k) => s + k.v, 0)) / u.mauMax), mat = do_ ? (n[1] + n[0] * SO.o) / con : 0; if (mat > SO.chet) return Math.max(khai, 1.6);
  if (!do_ && con < SO.yeu) return khai; const gia = do_ ? mat * SO.st + (tran.mien?.(u) ? 0 : n[2] * SO.kc + n[3] * SO.day) : khai, T = u.tc?.n, L = T ? (T.gan + T.lieu) / 2 - 5 : 0;
  return Math.max(SO.min, Math.min(khai * SO.tran, gia * (1 - SO.gia * L) - loiIch(tran, u, m, v, do_ ? n[2] > 0.3 : khai >= 1.4) * (1 + SO.lieu * L) * (SO.yeuMinh + (1 - SO.yeuMinh) * Math.min(1, con * 1.4))));
}
/** Mọi vùng nguy của địch và của sân mà máy đã kịp nhận ra (m.px là phản xạ, m.bo là lần này nó bỏ lỡ), trong khoảng `tam` quanh điểm `gan` */
export function vungNguy(tran, u, m, gan = u, tam = 2.5) {
  const R = [], kip = m.px || 0.25, nho = {}, them = (v, loai) => { const g = v.nguyNang ?? 1, trongV = m.cua && kcBai(v, m.cua) < v.nguy + 2 ? v : null, n = trongV ? doSo(tran, u, m, loai, g, trongV) : nho[loai + g] ??= doSo(tran, u, m, loai, g); R.push(n === g ? v : Object.assign(Object.create(v), { nguyNang: n })); };
  for (const v of tran.vat) {
    if (v.het || !((v.u - u.ben) % 2)) continue;
    if (v.nguy) { if ((v.loai !== 'nguyDoan' || (v.t > kip && !m.bo)) && kcBai(v, gan) < v.nguy + tam) v.dia ? R.push(v) : them(v, v.loai); continue; }
    const f = VAT_NGUY[v.loai]; if (!f || v.t < kip || (m.bo && v.t < 0.8)) continue; const ds = f(v, tran.tuong[v.u]); if (ds) for (const q of ds) if ((q.u = v.u, true) && kcBai(q, gan) < q.nguy + tam) them(q, v.loai);
  } return R;
}
const trong = (v, p, le) => kcBai(v, p) < v.nguy + le;
/** Chỗ an toàn gần nhất đi thẳng tới được, trong các chỗ ngang nhau thì lấy chỗ gần `muon`. Không có thì null */
export function loiRa(tran, u, bai, da, R, muon) {
  const T = tran.tri?.[u.phe], xa = bai.some(v => (v.nguyNang ?? 1) >= MD.nhe) || da.length ? MD.xaRa : MD.xaRaNhe, p = { r: u.r, ben: u.ben, vq: u.vq || null, x: 0, z: 0 }; let tot = null, x = 1e9, vong = 0;
  for (let r = 0.5; r <= xa; r += 0.5) {
    for (let i = 0; i < 16; i++) {
      const h = i * Math.PI / 8 + (u.ben % 2 ? Math.PI : 0); p.x = u.x + Math.sin(h) * r; p.z = u.z + Math.cos(h) * r; if (hyp(p.x, p.z) > R - 0.3 && hyp(u.x, u.z) <= R) continue;
      if (bai.some(v => trong(v, p, MD.le)) || da.some(o => kc(o, p) < o.r + 0.45)) continue; const c = tran.chamVat(p); if (c && hyp(c.x - p.x, c.z - p.z) > 0.08) continue; if (T && !(u.x > 100) && !u.vq && !T.thong(u, p, null, 99)) continue;
      const l = r + kc(p, muon) * 0.25; if (l < x) { x = l; tot = { x: p.x, z: p.z }; }
    }
    if (tot && ++vong > 1) break;
  } return tot;
}
/** Giá phải trả khi đường đi băng qua vùng nguy, cho `Tri.duong` và `Tri.thong` */
export const phatNguy = (T, bai) => bai.length ? c => { let s = 0; const p = T.pN(c); for (const v of bai) { const l = v.nguy + 0.3 - kcBai(v, p); if (l > 0) s += 3 + l * 2; } return s; } : null;
/** Vùng nguy đáng đi vòng quanh cả đoạn đường tới p (không tính vùng trùm lên chính p) */
export const nguyDuong = (tran, u, m, p) => { const giua = { x: (u.x + p.x) / 2, z: (u.z + p.z) / 2 }, l = kc(u, p) / 2; return vungNguy(tran, u, m, giua, l + 2.5).filter(v => (v.nguyNang ?? 1) >= 0.6 && !trong(v, p, 0)); };
/** Địch đang khuất mà mấy hiệp trước cứ chạy về một phía: phạt nhẹ các ô ở phía ngược lại, để hai đường vòng ngang nhau thì chọn đường chặn đầu nó */
export function phiaQuen(T, ben, u, e) { const h = T.hs.get(ben), ph = h && !h.thay && T.quen[ben]?.phia, x = e.x - u.x, z = e.z - u.z; return ph ? c => { const p = T.pN(c); return ((p.x - e.x) * z - (p.z - e.z) * x) * ph < 0 ? 0.4 : 0; } : null; }
/** Vừa vạch lại đường mà đường mới bắt quay ngược: còn đi được đường cũ thì theo đường cũ thêm một lúc. Thiếu chỗ này thì gặp hai lối dài ngang nhau là máy đi tới đi lui mãi. `o` giữ lúc đổi đường lần cuối (o.doiD) */
export function giuDuong(T, tran, u, cu, moi, phat, o) {
  if (!cu?.length || !moi?.length || cu === moi) return moi; const b = T.moc(u, moi, phat), a = T.moc(u, cu, null); if (!a || !b || kc(u, a) < 0.4 || !T.thong(u, a, null, 99)) { return moi; }
  if ((a.x - u.x) * (b.x - u.x) + (a.z - u.z) * (b.z - u.z) >= 0) return moi; if (tran.t - (o.doiD ?? -9) < 3) return cu; o.doiD = tran.t; return moi;
}
/** Đường thẳng tới e bị tường, cột, lỗ, vùng nguy chắn thì trả về điểm rẽ kế tiếp trên đường vòng; đi thẳng được thì null */
export function reVong(tran, u, e, m, bai) {
  const T = tran.tri?.[u.phe]; if (!T || !MD.re || u.x > 100 || u.vq || kc(u, e) < 0.8) return null;
  const kia = phiaQuen(T, m.cua?.ben, u, e), nang = bai.filter(v => (v.nguyNang ?? 1) >= 0.6 && !trong(v, e, 0));
  const pn = phatNguy(T, nang), phat = pn && kia ? c => pn(c) + kia(c) : pn || kia;
  if (T.thong(u, e, phat, 2.5)) { m.dq = null; return null; }
  const q = m.dq; if (!q || tran.t - q.t > MD.duongLau || kc(q.p, e) > 1.2) { m.dq = { t: tran.t, p: { x: e.x, z: e.z }, doiD: q?.doiD, D: null }, m.dq.D = giuDuong(T, tran, u, q && kc(q.p, e) < 2 ? q.D : null, T.duong(u, e, phat), phat, m.dq); } const r = T.moc(u, m.dq.D, phat); return r && kc(u, r) > 0.25 ? r : null;
}
/** Từ u đi theo hướng h được bao xa thì vướng (tối đa MD.thoang), đọc lưới có sẵn nên rất nhẹ */
export function thoang(T, u, h) { const s = Math.sin(h), c = Math.cos(h); for (let l = 0.75; l < MD.thoang; l += 0.5) if (T.L[T.oN(u.x + s * l, u.z + c * l)]) return l; return MD.thoang; }
/** Đi thử 1,2 đv theo hướng h, va đâu trượt đó: trả về chỗ tới nơi và quãng bị mất */
export function diThu(tran, u, h, p) { const s = Math.sin(h) * 0.4, c = Math.cos(h) * 0.4; p.x = u.x; p.z = u.z; for (let i = 0; i < 3; i++) { p.x += s; p.z += c; const v = tran.chamVat(p); if (v) { p.x = v.x; p.z = v.z; } } return Math.max(0, 1.2 - hyp(p.x - u.x, p.z - u.z)); }
