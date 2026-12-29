// MƯỜI VAI TRÒ và ĐÒN PHÉP. Số theo VAI_TRO_VA_TRANG_BI.md mục 1–3.
// Đòn Phép: phần sát thương phép cộng thêm vào đánh thường của tướng hệ phép. Không phải chiêu, không chí mạng (trừ khi ghi), hưởng xuyên phép và hút máu phép.
import { kc, tuSauLung } from './toan.js';
export const VAI = {
  xaVL: { ten: 'Xạ Thủ VL', hinh: '🏹', nhom: 'xa' }, xaPT: { ten: 'Xạ Thủ PT', hinh: '🔮', nhom: 'xa', pt: true },
  dauVL: { ten: 'Đấu Sĩ VL', hinh: '⚔️', nhom: 'dau' }, dauPT: { ten: 'Đấu Sĩ PT', hinh: '🩸', nhom: 'dau', pt: true },
  satVL: { ten: 'Sát Thủ VL', hinh: '🗡️', nhom: 'sat' }, satPT: { ten: 'Sát Thủ PT', hinh: '🌘', nhom: 'sat', pt: true },
  dauHH: { ten: 'Đấu Sĩ Hỗn Hợp', hinh: '👑', nhom: 'dau' },
  buff: { ten: 'SP Buff', hinh: '💚', nhom: 'sp', pt: true }, dps: { ten: 'SP DPS', hinh: '🪙', nhom: 'sp' }, tank: { ten: 'SP Tank', hinh: '🛡️', nhom: 'sp' },
  don: { ten: 'Pháp Sư Dồn Dame', hinh: '💥', nhom: 'phap', pt: true }, ria: { ten: 'Pháp Sư Cấu Rỉa', hinh: '🔥', nhom: 'phap', pt: true },
};
const XEP = {
  xaVL: 'kestrel elara zero percy raven jack chrono sniper minh', xaPT: 'mira vector seren aurelia helsa yuki',
  dauVL: 'yamada ryoma theron florian borg boran wukong kazuki clint harika hakari kurena batter classic khan', dauPT: 'luca death dracula galo gorm cassia livor', dauHH: 'aurelion arthur',
  satVL: 'vesper koda tsukiyo kip rinne loiminh zafir so7 lucy', satPT: 'grimm euclid cresia alice mirage dahlia phong', buff: 'olivia aria justus lyra victoria lan mochi', tank: 'valerius gideon ariston ratok regina augustus',
  dps: 'pactum', don: 'antony bachdiep caelus joker rannata belphegor', ria: 'ignatius roxie tesla july aurum lazarus',
};
export const VAI_TUONG = Object.fromEntries(Object.entries(XEP).flatMap(([v, ds]) => ds.split(' ').map(id => [id, v])));
/** Vai của tướng ở hiệp này: Tsukiyo đi nhẫn đạo Kỹ Thuật thì thành Sát Thủ PT */
/** Tsukiyo lắp từ hai chiêu sát thương màu tím trở lên thì tính là hệ phép */
const nhieuTim = p => { const a = String(p || '').split(','); return a.length < 2 ? a[0] === 'kyThuat' : [a[0], a[1], a[3]].filter(x => x === 'kyThuat').length > 1; };
export const vaiCua = (id, phai) => id === 'tsukiyo' && nhieuTim(phai) ? 'satPT' : VAI_TUONG[id];
/** Tướng này sống bằng sức mạnh phép (chọn bản SMPT của Cờ Lệnh, Huyết Giáp) */
export const laPT = (id, phai) => id !== 'victoria' && !!VAI[vaiCua(id, phai)]?.pt;

const tren = (tr, u, loai, p, them = 0) => tr.vat.some(v => v.loai === loai && v.u === u.ben && !v.het && kc(v, p) < v.r + them);
/** Mỗi tướng: st [gốc, mỗi cấp, hệ số SMPT] cho mọi đòn; cong: phần tính theo máu; he: nhân khi đạt điều kiện; chi: nhân khi chí mạng;
 *  ke: đòn kế sau chiêu (giữ 4 giây, moi: giây nghỉ, khi(k): chiêu nào tính); luc: đòn khi địch đang dính điều kiện `khi` */
export const DON_PHEP = {
  euclid: { st: u => u.nho.euBa ? [25, 5, u.n.luoiMong ? 0.55 : 0.4] : [6, 1, 0.12] },
  livor: { st: [8, 1.5, 0.15] },
  lazarus: { st: [5, 1, 0.1], he: (tr, u, d) => d.nho?.lzBi?.u === u.ben && d.nho.lzBi.t > tr.t ? 1.5 : 1 },                  // Búng Xương: đau gấp rưỡi lên kẻ đang bị linh đánh
  belphegor: { ke: { st: [25, 5, 0.4], moi: 2 } },
  cresia: { st: [5, 1, 0.1], ke: { st: [30, 6, 0.45], moi: 0, khi: k => k === 's3' } },
  // xạ thủ PT (đòn thứ ba của Mira, súng bắn theo của Aurelia nằm trong file tướng)
  mira: { st: [10, 2, 0.22] },
  vector: { st: [12, 2, 0.3], chi: 1.5 },
  seren: { st: [12, 2, 0.28], he: (tr, u, d) => (u.nho.dangTha || (d.nho.ngung > tr.t && d.choang > 0) ? 1.5 : 1) * (u.dang === 'sao' && kc(u, d) < (u.n.lanhDiaRong ? 6.5 : 5) ? 1.3 : 1) },
  aurelia: { st: [8, 1.5, 0.15] },
  helsa: { st: [8, 1, 0.15], cong: (tr, u, d) => (0.02 + 0.00008 * u.cs.smpt + (u.n.danBacH ? 0.008 : 0)) * (d.mauMax - d.mau), he: (tr, u) => u.nho.lonDau === tr.t ? 1.5 : 1 },
  yuki: { st: [8, 1.2, 0.18] },
  // đấu sĩ PT
  luca: { st: [10, 2, 0.18], he: (tr, u) => tren(tr, u, 'sanKhau', u) ? 1.4 : 1 },
  death: { st: [12, 2, 0.2], he: (tr, u) => u.nho.luoi === tr.t ? 1.3 : 1 },
  dracula: { st: [10, 2, 0.2], he: (tr, u) => tr.t - (u.nho.bamLuc ?? -9) < 1.5 ? 1.3 : 1 },      // đang bám thì không đánh thường được, nên tính cả 1,5 giây sau khi nhả
  galo: { st: u => u.dang === 'thu' ? [14, 2.5, 0.25] : [8, 1.5, 0.12] },
  cassia: { st: [8, 1.5, 0.15] },
  gorm: { st: [8, 1.5, 0.1], cong: (tr, u) => (u.n.rangNhon ? 0.012 : 0.008) * u.mauMax },
  // sát thủ PT
  alice: { st: [8, 1, 0.12], he: (tr, u, d) => tuSauLung(u.g, d.g) ? 2.5 : 1 },
  mirage: { st: [5, 1, 0.1], ke: { st: [40, 7, 0.55], moi: 0.5, luot: true } },
  dahlia: { st: [8, 1, 0.12], he: (tr, u, d) => d.cam > 0 ? 2 : 1 },
  phong: { st: u => (u.nho.gioT ?? 50) > 65 ? [12, 2, 0.28] : [6, 1, 0.12] },
  tsukiyo: { st: u => { const n = u.nho.dem?.kyThuat || 0; return n === 4 ? [20, 4, 0.4] : n > 1 ? [10, 2, 0.2] : [0, 0, 0]; } },      // Nhẫn Đạo: từ hai chiêu tím
  // pháp sư dồn dame
  bachdiep: { ke: { st: [25, 5, 0.4], moi: 2 } },
  caelus: { luc: { st: [30, 6, 0.5], moi: 3, khi: (tr, u, d) => d.choang > 0 || tren(tr, u, 'maTranC', d, d.r) } },
  joker: { ke: { st: [25, 5, 0.4], moi: 2, khi: k => k === 's1' } },
  mochi: { st: [5, 1, 0.1], he: (tr, u) => u.nho.anVung ? 2 : 1 },
  rannata: { ke: { st: [25, 5, 0.4], moi: 2 }, he: (tr, u, d) => tr.vat.some(v => v.loai === 'rayTau' && v.u === u.ben && !v.het && xaRay(v.doan, d) < 0.62) ? 1.3 : 1 },
  // pháp sư cấu rỉa (Ignatius đã có Hỏa Ấn, Tesla đã có Tích Điện, Aurum có bình pha)
  roxie: { st: [6, 1, 0.12], he: (tr, u) => tren(tr, u, 'uPhao', u, 4) ? 1.5 : 1 },
  tesla: { st: [5, 1, 0.08] },
  july: { st: [6, 1, 0.12], he: (tr, u, d) => tr.t - (d.nho.monLuc ?? -9) < 0.05 ? 2 : 1 },
  aurum: { st: [5, 1, 0.1] },
  // hỗ trợ
  lan: { st: [5, 1, 0.12] },
  olivia: { st: [0, 0, 0.25] },
  aria: { st: [4, 1, 0.08], he: (tr, u, d) => tren(tr, u, 'oktava', d, 1.6) ? 1.5 : 1 },
  justus: { st: [6, 1, 0.12], he: (tr, u, d) => tren(tr, u, 'phapTran', d, d.r * 0.5) ? 1.5 : 1 },
  lyra: { st: [6, 1, 0.12], he: (tr, u, d) => d.nho.trieu?.het > tr.t && d.nho.trieu.n >= 2 ? 1.5 : 1 },
};
function xaRay([x0, z0, x1, z1], p) { const dx = x1 - x0, dz = z1 - z0, l = dx * dx + dz * dz || 1, s = Math.max(0, Math.min(1, ((p.x - x0) * dx + (p.z - z0) * dz) / l)), x = x0 + dx * s - p.x, z = z0 + dz * s - p.z; return Math.sqrt(x * x + z * z); }
const tinh = (u, [a, b, c]) => a + b * u.cap + c * u.cs.smpt;

/** Nạp "đòn kế sau chiêu". k: chiêu vừa dùng; k rỗng: vừa lướt hoặc đổi chỗ */
export function napDonKe(tr, u, k) { const K = DON_PHEP[u.idGoc]?.ke; if (!K || tr.t < (u.nho.dpNghi || 0) || (K.luot ? k !== undefined : k === undefined || (K.khi && !K.khi(k)))) return; u.nho.dpHet = tr.t + 4; }
/** Đang có sẵn một Đòn Phép đau: máy nên đánh thường một cái trước khi ra chiêu kế */
export const coDonKe = (tr, u) => u.nho.dpHet > tr.t || u.nho.phuPhep > tr.t;
/** Đánh thường vừa trúng tướng d: cộng Đòn Phép của tướng và của đồ thành một lần sát thương phép */
export function donPhep(tr, u, d, o, chi, huong) {
  if (o.khongPhep || d.mau <= 0 || u.vo) return 0;
  const D = DON_PHEP[u.idGoc], n = u.nho; let st = 0, manh = false;
  if (D) {
    if (D.st) st = tinh(u, typeof D.st === 'function' ? D.st(u) : D.st); if (D.cong) st += D.cong(tr, u, d);
    if (n.dpHet > tr.t) { st += tinh(u, D.ke.st); n.dpHet = 0; n.dpNghi = tr.t + D.ke.moi; manh = true; }
    if (D.luc && tr.t >= (n.dpNghi || 0) && D.luc.khi(tr, u, d)) { st += tinh(u, D.luc.st); n.dpNghi = tr.t + D.luc.moi; manh = true; }
    if (st && D.he) { const h = D.he(tr, u, d); st *= h; if (h > 1.25) manh = true; }
    if (chi && (D.chi || u.loc)) st *= D.chi || 1.3; if (u.gt.can) st *= u.gt.can[1];
  }
  if (o.phep) { st += o.phep; manh = true; } if (u.lu?.het > tr.t) st += u.lu.st;
  for (const m of u.mon) if (m.donPhep) { const s = m.donPhep(tr, u, d, st); if (s > 0) { st += s; if (m.dau) manh = true; } }
  if (!(st > 0)) return 0; if (manh) tr.bao('donPhep', { u: u.ben, d: d.ben, x: d.x, z: d.z });
  return tr.satThuong(u, d, st, 'phep', { chieu: 'donPhep', huong });
}
