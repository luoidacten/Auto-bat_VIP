// ẢNH VẼ của từng tướng: splash, avatar 6 biến thể theo từng dạng, ô chiêu. Ảnh nhỏ do tools/anh.py làm từ bộ ảnh gốc.
// Tướng nào chưa có ảnh thì mọi hàm trả về null, chỗ gọi dùng hình vẽ cũ hoặc hình chụp từ mẫu 3D.
import { BO_ANH } from './boanh.js';
import { MO_TA } from './mota.js';
import { CO } from './avatar.js';
/** Đã có splash vẽ; ksp là có ô chiêu nhưng chưa có splash, khi đó dùng ảnh chụp từ mẫu 3D */
export const coAnh = id => !!BO_ANH[id] && !BO_ANH[id].ksp;
/** Đã có đủ 6 avatar vẽ; tướng mới có splash thì avatar vẫn chụp từ mẫu 3D */
export const coAv = id => !!BO_ANH[id] && !BO_ANH[id].khuyet;
export const splash = id => coAnh(id) ? `anh/splash/${id}.webp` : null;
/** Kiểu nền cho một ô cắt từ splash mà vẫn giữ khuôn mặt trong khung */
export const TAM = {};                                                               // ảnh nền tạm chụp từ mẫu 3D cho tướng chưa có splash
export const nenSplash = id => { if (!coAnh(id) && TAM[id]) return `background-image:url(${TAM[id]});background-position:50% 25%`; const B = coAnh(id) && BO_ANH[id]; return B ? `background-image:url(anh/splash/${id}.webp);background-position:${B.mat[0]}% ${B.mat[1]}%` : ''; };
const CHUNG = new Map(); for (const id in BO_ANH) for (const k in BO_ANH[id].chieu) if (k !== 'nt' && k !== 'ngocCho') CHUNG.set(k, id);      // Luca mượn chiêu của ai thì lấy hình của người đó
/** Ô chiêu đã vẽ. kieu có thể kèm dạng: 'kiemQuyet:AB' */
export function choO(id, kieu) {
  let B = BO_ANH[id], i = B?.chieu[kieu]; if (i === undefined) { const g = kieu.split(':')[0]; i = B?.chieu[g]; if (i === undefined) { id = CHUNG.get(kieu) || CHUNG.get(g); B = BO_ANH[id]; i = B?.chieu[kieu] ?? B?.chieu[g]; } }
  return i === undefined ? null : { id, i, so: B.so };
}
const KHO_O = new Map();
/** Ô chiêu để vẽ lên canvas: { a, x, y, w, h }; ảnh chưa tải xong thì trả về null */
export function oAnh(id, kieu) {
  const o = choO(id, kieu); if (!o) return null; let a = KHO_O.get(o.id); if (!a) { KHO_O.set(o.id, a = new Image()); a.src = `anh/chieu/${o.id}.webp`; } if (!a.complete || !a.naturalWidth) return null; const w = a.naturalWidth / o.so; return { a, x: w * o.i, y: 0, w, h: a.naturalHeight };
}
export function oVe(id0, kieu) {
  const o = choO(id0, kieu), id = o?.id, i = o?.i, B = o; return !o ? null : `<i class="ac" style="background-image:url(anh/chieu/${id}.webp);background-size:${B.so * 100}% 100%;background-position:${B.so > 1 ? i / (B.so - 1) * 100 : 0}% 0"></i>`;
}
/** Mô tả chiêu theo tên, lấy từ tài liệu thiết kế */
export function moTa(id, ten) { const M = MO_TA[id]; if (!M || !ten) return ''; if (M[ten]) return M[ten]; const t = ten.toLowerCase(), k = Object.keys(M).find(q => q.toLowerCase() === t) || Object.keys(M).find(q => q.toLowerCase().startsWith(t) || t.startsWith(q.toLowerCase())); return k ? M[k] : ''; }

const DANG = { pt: 'phuthuy', sao: 'sao', neo: 'neo' };                               // tên dạng trong luật → tên tệp avatar
const dangCo = (id, d) => DANG[d] && BO_ANH[id]?.dang.includes(DANG[d]) ? DANG[d] : '';
/** Nạp 6 biến thể vào kho (kho[id] và kho[id:dạng]). Mảng trong kho được thay tại chỗ nên bảng máu tự đổi theo */
export async function napAvatar(kho, id, dang = '') {
  const f = dangCo(id, dang), khoa = f ? `${id}:${dang}` : id; if (!BO_ANH[id] || kho[khoa]?.ve) return kho[khoa]; const i = new Image(); i.src = `anh/avatar/${id}${f ? '_' + f : ''}.webp`; try { await i.decode(); } catch { return kho[khoa]; }
  const w = i.naturalWidth / 3, h = i.naturalHeight / 2, ds = Array.from({ length: 6 }, (_, k) => { const v = document.createElement('canvas'); v.width = v.height = CO; const g = v.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, k % 3 * w, (k / 3 | 0) * h, w, h, 0, 0, CO, CO); return v; }); ds.ve = true; return kho[khoa] = ds;
}
export const napDu = (kho, id) => Promise.all(['', ...Object.keys(DANG).filter(d => dangCo(id, d))].map(d => napAvatar(kho, id, d)));
/** Bộ avatar đúng dạng hiện tại của tướng */
export const avatarCua = (kho, u) => kho[u.dang ? `${u.id}:${u.dang}` : u.id] || kho[u.id] || kho[u.idGoc];
