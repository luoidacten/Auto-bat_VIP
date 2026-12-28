// ICON VẼ của trang bị, phép, Lõi, mệnh lệnh, chiến thuật. Ảnh gộp anh/do.webp và bảng chỗ bodo.js do tools/icondo.py làm.
// Món nào chưa có hình thì trả về biểu tượng cũ, nên thêm món mới vẫn chạy được ngay.
import { BO_DO, COT, HANG } from './bodo.js';
import { HINH_DO, LENH, LENH_RIENG } from '../sim/do.js';
import { TUONG } from '../sim/data.js';
import { hinhO } from './giaodien.js';

export function icon(id, tam = '') { const n = BO_DO[id]; return n === undefined ? tam : `<i class="ido" style="background-position:${n % COT / (COT - 1) * 100}% ${Math.floor(n / COT) / (HANG - 1) * 100}%"></i>`; }
/** Trang bị hoặc phép bổ trợ */
export const iconDo = id => icon(id, HINH_DO[id] || '');
/** Mệnh lệnh: lệnh gọi chiêu thì dùng chính hình chiêu của tướng đó, dùng trang bị thì dùng hình món ấy */
const CHUNG = { dungTB: 'haiBaoVat', giuCuoi: 'dungLai', cungVao: 'tatTay', cungRut: 'rutLui', baoVe: 'bugVe' };
export function iconLenh(u, k, p) {
  const o = k === 'tungCuoi' ? 's4' : k === 'rieng' ? LENH_RIENG[u?.id]?.chieu : null, c = o && u && (u.gt || TUONG[u.id]).chieu[o]; if (c) return hinhO(u.id, c.kieu);
  if (k === 'dungTB' && u?.tb) return iconDo(u.tb.id || u.tb); return icon(CHUNG[k] || k, p?.hinh || LENH[k]?.hinh || '');
}
