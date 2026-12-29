// Bài thử của PHAN_UNG_TUONG.md: bảy nút tính cách, tâm trạng, phản ứng riêng, người quen. Gọi từ kiem_tra.js, phần `tinh` (chia nhỏ: tinh1.3 … tinh3.3).
import { TranDau } from '../js/sim/sim.js';
import { DT, SAN, TUONG } from '../js/sim/data.js';
import { taoMay } from '../js/sim/ai.js';
import { kc, goc } from '../js/sim/toan.js';
import { TINH, NUT, TAM } from '../js/sim/tinhcach.js';
import { tinhCua, mocRut, chiuThua, giuViec, datTam } from '../js/sim/maytinh.js';
const DS_TUONG = Object.keys(TUONG), im = () => ({}), gan = (a, b, s = 0.02) => Math.abs(a - b) <= s;
const trong = (s, o = {}) => ({ ...s, cot: [], tuong: [], bui: undefined, thung: [], cong: [], phu: [], may: [], hai: null, song: null, chong: false, coThu: false, vong: null, thuLoi: false, dungNham: null, daiTrieu: false, chan: null, xuong: false, gio: false, laser: false, ho: undefined, mon: {}, ...o });
const BAI = trong(SAN.dau_truong_da), NEP = { ...BAI, cot: [{ x: -4, z: 5, r: 1.2 }, { x: 4, z: -5, r: 1.2 }, { x: -4, z: -5, r: 1.2 }, { x: 4, z: 5, r: 1.2 }], tuong: [{ x: -8, z: 0, nua: 2.5, day: 0.4, dx: 0, dz: 1 }, { x: 8, z: 0, nua: 2.5, day: 0.4, dx: 0, dz: 1 }] };
const dat = (u, x, z) => { u.x = u.x0 = x; u.z = u.z0 = z; }, chay = (t, g, f) => { const s = []; for (let i = 0; i < g / DT - 1e-6 && !t.xong; i++) { t.suKien = []; t.buoc(); s.push(...t.suKien); if (f?.(t)) break; } return s; };
/** Máy đánh tướng a, đối thủ do dk1 lái. bon: 2 đấu 2 (a, b, c, d) */
const dung = (a, { b = 'borg', san = NEP, dk1 = im, hat = 1, cap = 9, kho = 'vua', bon = null, them = {} } = {}) => { const ds = bon || [a, b], M = taoMay(kho); return new TranDau({ ben: ds.map(id => ({ id, cap, khongCan: true })), dieuKhien: [M, dk1, bon ? them.dk2 || taoMay(kho) : im, dk1].slice(0, ds.length), san, hat, ...them }); };
const viec = (t, i = 0) => t.tri?.[i & 1]?.nguoi.get(t.tuong[i].ben)?.viec;
export function thuTinh(bai, luot) {
const thu = (ten, f) => { if (!luot()) return; try { f(); } catch (e) { bai(ten + ': lỗi khi chạy', false, e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' ')); } };
thu('Bảy nút', () => {
  const sai = [...DS_TUONG.filter(k => !TINH[k]).map(k => 'thiếu ' + k), ...Object.entries(TINH).filter(([k, v]) => v.length !== 8 || v.slice(0, 7).some(x => x < 1 || x > 10 || x % 1) || !v[7]).map(([k]) => k)]; bai('Tính cách: đủ 81 tướng, mỗi tướng bảy nút 1–10', Object.keys(TINH).length === 81 && !sai.length, sai.join(' '));
  const o = id => { const t = dung(id); chay(t, 0.2); return t.tuong[0]; }, b = o('borg'), m = o('vesper'), e = o('sniper'); bai('Nút Liều, Gan, Kiên: Borg chỉ rút dưới 10% máu, Vesper từ 31%; Borg chịu thua thế 32%, Sniper 11%; Sniper giữ một việc 2 giây', gan(mocRut(b), 0.1) && gan(mocRut(m), 0.31) && gan(chiuThua(b), 0.68) && gan(chiuThua(e), 0.89) && gan(giuViec(e), 2), `${mocRut(b)} ${mocRut(m)} ${chiuThua(b)} ${chiuThua(e)} ${giuViec(e)}`);
});
thu('Thế 25% máu', () => {
  const r = {}, so = (id, f) => { let n = 0; for (let i = 0; i < 6; i++) { const t = dung(id, { hat: 11 + i }), [u, d] = t.tuong; t.t = 20; dat(u, -2, 0); dat(d, 2, 0); chay(t, 0.3); u.mau = 0.25 * u.mauMax; d.mau = 0.6 * d.mauMax; for (const k in u.hoi) u.hoi[k] = 0; if (f(t, u, d)) n++; } return r[id] = n; };
  const vao = (t, u, d) => { const k0 = kc(u, d), g0 = u.gayRa; chay(t, 2.5); return u.mau <= 0 || kc(u, d) < k0 - 0.8 || u.gayRa > g0; }, bien = (t, u, d) => { let khuat = false; chay(t, 5, () => khuat ||= !t.thay(d, u)); return khuat; };
  for (const id of ['borg', 'livor']) so(id, vao); for (const id of ['vesper', 'sniper']) so(id, bien); bai('25% máu, địch 60%, cách 4 đv: Borg, Livor đánh tiếp; Vesper, Sniper biến mất (6 lần mỗi tướng, cần 5)', Object.values(r).every(n => n >= 5), JSON.stringify(r));
});
thu('Không bao giờ rình', () => { const X = SAN.dau_truong_da, loi = []; for (const id of ['borg', 'arthur', 'mochi', 'hakari']) for (let i = 0; i < 2; i++) { const t = dung(id, { b: 'elara', san: X, hat: 30 + i, dk1: taoMay('vua') }); let r = 0; chay(t, 40, () => { if (viec(t) === 'rinh') r++; }); if (r) loi.push(id); } bai('Tướng có Rình từ 2 trở xuống không bao giờ vào trạng thái Rình', !loi.length, loi.join(' ')); });
thu('Tâm trạng', () => {
  const t = dung('kestrel', { san: BAI }), [u, d] = t.tuong; dat(u, -3, 0); dat(d, 3, 0); chay(t, 0.3); t.tru?.(u, 0); const m = u.mauMax; u.matMau = (u.matMau || 0) + 0.55 * m; const s = chay(t, 0.3); bai('Mất quá nửa máu trong 2 giây: Chùn, Gan −2 và Liều −2, sau 5 giây thì hết', u.tc.tam?.k === 'chun' && u.tc.n.gan === 2 && u.tc.n.lieu === 1 && s.some(e => e.k === 'tamTrang') && (chay(t, 5.2), u.tc.tam?.k !== 'chun'), `${u.tc.tam?.k} ${JSON.stringify(u.tc.n)}`);
  const q = dung('borg', { san: BAI }), [v, w] = q.tuong; dat(v, -3, 0); dat(w, 3, 0); chay(q, 0.3); v.matMau = (v.matMau || 0) + 0.55 * v.mauMax; chay(q, 0.3); bai('Tướng Liều từ 8 không chùn, đổi thành Hăng', v.tc.tam?.k === 'hang' && v.tc.n.gan === 10, JSON.stringify(v.tc.n));
  const a = dung('aurelion', { san: BAI }), [x, y] = a.tuong; dat(x, -4, 0); dat(y, 4, 0); chay(a, 0.3); y.mau = 0.5 * y.mauMax; const e = chay(a, 1); bai('Hơn địch 40% máu: Chắc thắng; Aurelion làm dáng một lần khi địch ở xa', x.tc.tam?.k === 'chac' && e.filter(z => z.k === 'lamDang').length === 1, `${x.tc.tam?.k} ${e.filter(z => z.k === 'lamDang').length}`);
  const c = dung('yamada', { them: { tinhDau: [{ tam: 'cay', thu: [1] }, null] } }), f = dung('jack', { them: { tinhDau: [{ tam: 'cay', thu: [1] }, null] } }); chay(c, 0.3); chay(f, 0.3); bai('Cay cú: Jack (Kiên 3) Đuổi +3, Kiên −2; Yamada (Kiên 9) thì Kiên +1, Rình +2', f.tuong[0].tc.n.duoi === 9 && f.tuong[0].tc.n.kien === 1 && c.tuong[0].tc.n.kien === 10 && c.tuong[0].tc.n.rinh === 8, `${JSON.stringify(f.tuong[0].tc.n)} ${JSON.stringify(c.tuong[0].tc.n)}`);
});
//<<THÊM TÍNH>>
}
