// NGẮM GIÚP NGƯỜI CHƠI: chạm nhanh thì chiêu bay vào ai, lướt đi hướng nào, đáp xuống đâu; khóa mục tiêu.
// Chỉ đọc trận, trả về hướng và độ xa để đưa vào ý định, nên chơi mạng không lệch. Chỗ người chơi kéo tay thì không đụng tới.
import { goc, kc, lechGoc } from './sim/toan.js';
import { vungNguy, kcBai } from './sim/maydia.js';
import { LUAT } from './sim/data.js';

/** Địch để tự ngắm: đang thấy thì là chính nó; khuất chưa quá 6 giây thì là chỗ thấy lần cuối; chưa thấy thì phía trước mặt */
export function dichNgam(tr, u, d = tr.dich(u)) {
  if (!tr.suong || tr.thay(u, d)) return d; const c = tr.suong.cuoi[u.phe].get(d.ben); return c && tr.t - c.t < 6 ? { x: c.x, z: c.z, vx: 0, vz: 0, r: d.r } : { x: u.x + Math.sin(u.g) * 5, z: u.z + Math.cos(u.g) * 5, vx: 0, vz: 0, r: d.r };
}
export const tamChieu = (u, c) => (c.xa || c.dai || c.tam || u.cs.tam) + (c.vungXa || 0) * 0.5;
const nhamDuoc = (tr, u, d) => d.mau > 0 && !(d.vang > 0) && !(d.hoaVang > 0) && tr.thay(u, d);
/** Chiêu này nên nhắm ai: kẻ bị khóa; không thì trong tầm lấy kẻ yếu máu nhất; ngoài tầm hết thì kẻ đang nhắm */
export function chonDich(tr, u, c) {
  const k = tr.biKhoa(u); if (k) return k; if (!tr.nhieu) return dichNgam(tr, u);
  const ds = tr.dichs(u).filter(d => nhamDuoc(tr, u, d) && kc(u, d) - d.r <= tamChieu(u, c)); return ds.length ? ds.reduce((a, b) => (b.mau / b.mauMax < a.mau / a.mauMax - 0.02 ? b : a)) : dichNgam(tr, u);
}
export const donDau = (u, d, c) => { if (!c?.tocDan) return goc(u, d); const t = kc(u, d) / c.tocDan; return Math.atan2(d.x + d.vx * t - u.x, d.z + d.vz * t - u.z); };
/** Chiêu bắn tới trước rồi giật mình ra sau: ngắm vào địch như chiêu đánh, không theo cần chạy */
const GIAT = new Set(['giatSung', 'luotChienThuat', 'buocNangC', 'mocXich', 'bangLong', 'khoiHoangKim', 'batLui', 'bayTroi', 'nhayLuiZ', 'giaDang7']);
/** Đứng yên mà bấm thì tự lùi ra xa địch (file tướng làm sẵn), hướng ngắm phải khớp */
const LUI_XA = new Set(['kiemHo', 'nhayLuiG']);
export const laLuot = c => !!c.luotDi && !GIAT.has(c.kieu);
const LECH = 0.42;                                                                    // cần chạy chỉ gần đúng về phía địch (lệch dưới 24°) thì lao thẳng vào địch luôn
/**
 * Chạm nhanh, không kéo: { g: hướng, xa: độ xa, keo: có coi như đang kéo tay không }.
 * can: [x, z] của cần chạy hoặc phím chạy, null nếu đang đứng yên.
 */
export function tuNgam(tr, u, c, can) {
  if (!laLuot(c)) { const d = chonDich(tr, u, c); return { g: donDau(u, d, c), xa: kc(u, d), keo: false }; }
  const k = tr.biKhoa(u); if (k) return { g: goc(u, k), xa: Math.min(c.xa || 99, kc(u, k)), keo: true };
  if (c.kieu === 'nhayLuiG' || (!can && LUI_XA.has(c.kieu))) return { g: goc(dichNgam(tr, u), u), xa: c.xa || 99, keo: false };
  const g = can ? Math.atan2(can[0], can[1]) : u.g, d = tr.dichs(u).filter(d => nhamDuoc(tr, u, d) && Math.abs(lechGoc(goc(u, d), g)) < LECH && kc(u, d) - d.r < tamChieu(u, c) + 1).sort((a, b) => kc(u, a) - kc(u, b))[0];
  return d ? { g: goc(u, d), xa: Math.min(c.xa || 99, kc(u, d)), keo: false, d } : { g, xa: c.xa || 99, keo: false };
}

/** Phép, đồ bấm nhanh: loại đi chuyển thì theo cần chạy, đứng yên thì theo hướng mặt; loại đánh thì về phía địch */
export function huongPhep(tr, u, P, can) { if (P?.id === 'tocBien' || P?.id === 'phongThan' || (P?.id === 'daiTenLua' && can)) return can ? Math.atan2(can[0], can[1]) : u.g; return goc(u, chonDich(tr, u, { xa: P?.tam || 6 })); }

/** Giữ nút đánh mà không tự lái: tướng đánh gần tự bước tới địch đang ở ngay ngoài tầm, khỏi chém gió. Đã khóa ai thì đi theo người đó, đánh xa cũng vậy */
export function tuApSat(tr, u, y) {
  const K = tr.biKhoa(u); if (y.danh && K) {
    const k = kc(u, K) - K.r, duoc = k <= u.cs.tam && (!u.gt.danh.xa || !tr.biChan(u, K)); if (!duoc) { y.danhKhong = false; if (!y.mx && !y.mz && (!u.gay || u.gay.da)) { const h = goc(u, K); y.mx = Math.sin(h); y.mz = Math.cos(h); } } return;
  }
  if (y.danh && !y.mx && !y.mz && tr.monSan && (!u.gay || u.gay.da)) {                                       // không có địch gần: giữ nút đánh thì tự bước tới Cây Sức Mạnh đang ở ngay ngoài tầm
    const e = tr.dich(u); if (e.mau <= 0 || !tr.thay(u, e) || kc(u, e) - e.r > u.cs.tam + 3) { let o = null, x = u.cs.tam + 2.6; for (const q of tr.monSan.ds) { const l = kc(u, q) - q.v.r; if (q.co && l < x && (!tr.suong || tr.suong.thayDiem(u.phe, q))) { x = l; o = q; } } if (o && x > u.cs.tam - 0.05 && !(y.ngam !== undefined && Math.cos(y.ngam - goc(u, o)) < 0)) { const h = goc(u, o); y.mx = Math.sin(h); y.mz = Math.cos(h); y.danhKhong = false; return; } }
  }
  const d = tr.dich(u); if (!y.danh || y.mx || y.mz || u.gt.danh.xa || (u.gay && !u.gay.da) || d.mau <= 0 || d.vang > 0 || !tr.thay(u, d)) return; const k = kc(u, d) - d.r, h = goc(u, d); if (k < u.cs.tam - 0.1 || k > u.cs.tam + 3) return;
  if (y.ngam !== undefined && Math.cos(y.ngam - h) < 0) return; y.mx = Math.sin(h); y.mz = Math.cos(h); if (k > u.cs.tam) y.danhKhong = false;
}

// ---------- khóa mục tiêu ----------
/** Địch có thể khóa lúc này (đang thấy, còn trong tầm khóa), gần xếp trước */
export const khoaDuoc = (tr, u, xa = LUAT.khoaXa - 1) => tr.dichs(u).filter(d => d.mau > 0 && !d.khach && tr.thay(u, d) && kc(u, d) < xa).sort((a, b) => kc(u, a) - kc(u, b));
/** Kéo nút đánh về hướng g: địch nào gần hướng đó nhất (lệch dưới 45°), không có thì null */
export const khoaTheoHuong = (tr, u, g) => khoaDuoc(tr, u).map(d => [d, Math.abs(lechGoc(goc(u, d), g)) + kc(u, d) * 0.015]).filter(q => q[1] < 0.95).sort((a, b) => a[1] - b[1])[0]?.[0] || null;
/** Bấm khóa ở điểm p (chuột): địch gần chuột nhất trong 3 đv, không thì địch gần mình nhất. Đang khóa đúng người đó thì bỏ khóa. Trả về số gửi cho luật, null nếu không có ai */
export function khoaTai(tr, u, p) { const ds = khoaDuoc(tr, u), d = (p && ds.filter(d => kc(p, d) < 3).sort((a, b) => kc(p, a) - kc(p, b))[0]) || ds[0]; return d ? (u.nhamKhoa?.d === d.ben ? -1 : d.ben) : u.nhamKhoa ? -1 : null; }

// ---------- bóng mờ chỗ đáp ----------
/** Chiêu lướt đi được bao xa, ngược hướng thì âm. null: chiêu này không đáp theo hướng ngắm (đi theo xác, theo tàu, tua giờ…) thì không vẽ bóng */
const QUANG = { doiCotT: null, doiXacLZ: null, tamTram: null, baoVeR: null, bamTuong: null, mocXich: null, kichNo: null, tuaLaiS: null, diemDanh: null, lenTau: null, hetVan: 4, hoaNoi: 4, hongXung: 4, buocToiA: 5.2, vuongDaoA: 5.2, batLui: -4, bayTroi: -3.5, nhayLuiZ: -3, giaDang7: -2.5, bangLong: -3, khoiHoangKim: -2.2, buocNangC: -3, giatSung: -4, luotChienThuat: -3 };
export const quangLuot = (u, c, xa) => { if (!c.luotDi || QUANG[c.kieu] === null) return null; const q = QUANG[c.kieu]; if (typeof q === 'function') return q(u, c, xa); if (q !== undefined) return q; if (c.xa) return Math.min(c.xa, xa ?? c.xa); return c.xaLuot ?? c.dai ?? null; };
/** Đi `dai` đv theo hướng g từ chỗ u thì dừng ở đâu. bay: nhảy qua đầu, xuyên vật cản. xau: '' | 'vuc' | 'tuong' | 'chay' */
export function choDap(tr, u, g, dai, bay = false) {
  const p = Object.create(u); p.x = u.x; p.z = u.z; p.vuot = tr.t + 1; if (dai < 0) { g += Math.PI; dai = -dai; } const s = Math.sin(g), c = Math.cos(g), B = 0.15; let di = 0, dung = false;
  if (bay) tr.nhich(p, s * dai, c * dai); else for (; di < dai; di += B) { const q = Math.min(B, dai - di), v = tr.nhich(p, s * q, c * q); if (v && -(s * v.nx + c * v.nz) > 0.7) { dung = true; break; } }
  p.vuot = 0; const xau = tr.ngoai(p) || (tr.chamVat(p)?.vat === 'mep') ? 'vuc' : dung && di < dai - 0.5 ? 'tuong' : vungNguy(tr, u, { px: 0.01 }, p, 0).some(v => (v.nguyNang ?? 1) >= 0.6 && kcBai(v, p) < v.nguy) || tr.da.some(o => kc(o, p) < o.r) || (tr.lua !== null && Math.hypot(p.x, p.z) > tr.lua) ? 'chay' : '';
  return { x: p.x, z: p.z, xau };
}
