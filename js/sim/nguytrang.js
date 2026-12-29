// NGỤY TRANG (lời người dùng 29/12/2026): tên chung của kiểu tàng hình "lại gần thì thấy". Tàng hình thật (tangGan gần 0) không tính.
//  - Vòng tím dưới chân: địch bước vào trong vòng là thấy. Mỗi tướng một cỡ (`u.tangGan`, không khai thì 2 đv).
//  - Có kẻ ngụy trang ở gần, dù chưa vào vòng: con mắt hiện trên đầu người đang bị lại gần.
//  - Kẻ ngụy trang bị thấy: chấm than trên đầu chính nó.
// Chỉ đọc trạng thái, không sửa gì, nên phần hình và phần máy đều gọi được.
import { kc } from './toan.js';
export const NT = { macDinh: 2, that: 0.5, them: 3.5, it: 5.5 };        // tàng hình mà `tangGan` dưới `that` là tàng hình thật; con mắt hiện khi còn cách bán kính lộ `them` đv, ít nhất `it` đv
/** Bán kính bị lộ. 0 là không ngụy trang */
export const vongLo = u => { if (!(u.tang > 0)) return 0; const r = u.tangGan || NT.macDinh; return r > NT.that ? r : 0; };
/** Kẻ ngụy trang của phe kia mà u cảm thấy đang ở gần. Trả về bán kính của vòng nghi, 0 là không có ai */
export function coMat(tr, u) { let m = 0; if (u.mau > 0) for (const d of tr.tuong) { if (d.phe === u.phe || !(d.mau > 0) || d.vang > 0) continue; const r = vongLo(d); if (!r) continue; const R = Math.max(NT.it, r + NT.them); if (R > m && kc(u, d) < R) m = R; } return m; }
/** u đang ngụy trang mà có kẻ phe kia thấy được */
export const biThay = (tr, u) => vongLo(u) > 0 && tr.tuong.some(d => d.phe !== u.phe && d.mau > 0 && tr.thay(d, u));
