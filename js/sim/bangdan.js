// BĂNG ĐẠN: luật chung cho tướng dùng súng (DOT_4). Hết đạn thì tự nạp, hai bên đều nhìn thấy số đạn.
// u.bang = { n: còn, max, giay: thời gian nạp, nap: đang nạp còn bao lâu, le: nạp từng viên một }
import { DT } from './data.js';
export const lapBang = (u, max, giay, le = false) => { u.bang = { n: max, max, giay, nap: 0, le }; };
/** Bắt đầu nạp (đang nạp rồi thì thôi) */
export function napBang(tr, u) { const b = u.bang; if (b.nap > 0 || b.n >= b.max) return; b.nap = b.giay; tr.bao('napDan', { u: u.ben, giay: b.giay, le: b.le }); }
/** Thêm n viên ngay. Đầy băng thì khỏi nạp nữa */
export function themDan(tr, u, n = 99) { const b = u.bang; b.n = Math.min(b.max, b.n + n); if (b.n >= b.max || !b.le) b.nap = 0; tr.bao('themDan', { u: u.ben, n: b.n }); }
/** Bắn mất n viên */
export function matDan(tr, u, n = 1) { const b = u.bang; b.n = Math.max(0, b.n - n); if (b.n <= 0 || b.le) napBang(tr, u); }
/** Gọi mỗi bước. xong(): vừa nạp xong. Lâu không bắn mà băng dưới nửa thì cũng tự nạp */
export function buocBang(tr, u, xong) {
  const b = u.bang; if (b.nap > 0) { if ((b.nap -= DT) <= 0) { b.nap = 0; b.n = b.le ? b.n + 1 : b.max; tr.bao('napXong', { u: u.ben, n: b.n }); xong?.(); if (b.le) napBang(tr, u); } }
  else if (b.n <= 0 || (b.n < b.max * 0.5 && u.nghi > 2.5)) napBang(tr, u);
}
export const hetDan = u => u.bang.n <= 0 || (u.bang.nap > 0 && !u.bang.le);
