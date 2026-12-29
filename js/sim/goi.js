// GÓI TRẠNG THÁI: đổi một trận Solo hoặc Võ Đài (giữa hai hiệp) thành dữ liệu thuần để gửi qua mạng, và dựng lại y nguyên.
// Dùng cho chơi mạng: ai rớt mạng thì vào lại bằng gói này, và đầu mỗi hiệp mọi máy cùng mở một gói để chắc chắn giống nhau.
import { Solo } from './solo.js';
import { VoDai } from './vodai.js';
import { SAN, sanVoDai } from './data.js';
/** Những gì một người tự chọn trong lúc chuẩn bị */
const RIENG = ['vang', 'tui', 'moiMua', 'nhanh', 'loi', 'lenh', 'phep', 'phai', 'loiNC', 'moiLoi', 'phep2', 'chinh'];
export const chep = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
/** nhoTran có một bảng khóa bằng chính nhoTran của người khác (Hồ Sơ của Minh): đổi thành số thứ tự */
const goiNho = (S, n) => { const { mhHoSo, ...con } = n || {}; if (mhHoSo) con.mhHoSo = [...mhHoSo].map(([k, v]) => [S.ben.findIndex(b => b.nhoTran === k), v]).filter(([i]) => i >= 0); return con; };
export function goi(S) {
  const r = { hiep: S.hiep, thang: S.thang, xong: S.xong, sans: S.sans.map(s => s.id), ben: S.ben.map(b => ({ ...b, nhoTran: goiNho(S, b.nhoTran) })) };
  if (S.voDai) Object.assign(r, { vong: S.vong, kho: S.kho, cap2: S.cap2.map(({ a, b, ma }) => ({ a, b, ma })), doi: S.doi.map(({ ben, ...d }) => d) }); return chep(r);
}
export function moGoi(r) {
  r = chep(r); const { doi, sans: ds, ...con } = r, sans = ds.map(k => doi ? sanVoDai(SAN[k]) : SAN[k]), S = Object.assign(Object.create(doi ? VoDai.prototype : Solo.prototype), con, { sans, san: sans[(doi ? r.vong : r.hiep) % sans.length], rnd: () => { throw Error('chưa gieo hạt'); } });
  for (const b of S.ben) { const H = b.nhoTran.mhHoSo; if (H) b.nhoTran.mhHoSo = new Map(H.map(([i, v]) => [S.ben[i].nhoTran, v])); } if (doi) { S.voDai = true; S.doi = doi.map((d, i) => ({ ...d, ben: S.ben.slice(i * 2, i * 2 + 2) })); } return S;
}
/** Phần của một tướng gửi đi khi bấm "Vào hiệp" */
export const goiBen = b => chep({ ...Object.fromEntries(RIENG.map(k => [k, b[k]])), tich: b.nhoTran?.tich });
export function nhanBen(b, r) { for (const k of RIENG) if (r[k] !== undefined) b[k] = chep(r[k]); if (r.moiLoi === null) b.moiLoi = null; const N = b.nhoTran ??= {}; if (r.tich) N.tich = chep(r.tich); }
/** Dấu vân tay của trận đang đánh: hai máy tính giống nhau thì ra cùng một số */
const kho = new Float64Array(1), byte = new Uint32Array(kho.buffer);
export function vanTay(tran) { let h = 0x811c9dc5; const v = x => { kho[0] = x || 0; h = Math.imul(h ^ byte[0], 0x01000193); h = Math.imul(h ^ byte[1], 0x01000193) ^ h >>> 13; }; v(tran.t); v(tran.dan.length); v(tran.vat.length); for (const u of tran.tuong) { v(u.x); v(u.z); v(u.g); v(u.mau); v(u.mana); v(u.gayRa); } for (const p of tran.dan) { v(p.x); v(p.z); } for (const o of tran.vat) { v(o.x); v(o.z); } return h >>> 0; }
