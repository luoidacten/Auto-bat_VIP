// Bài thử của PHAN_UNG_TUONG.md: bảy nút tính cách, tâm trạng, phản ứng riêng, người quen. Gọi từ kiem_tra.js, phần `tinh` (chia nhỏ: tinh1.3 … tinh3.3).
import { TranDau } from '../js/sim/sim.js';
import { DT, SAN, TUONG } from '../js/sim/data.js';
import { taoMay } from '../js/sim/ai.js';
import { kc, goc } from '../js/sim/toan.js';
import { TINH, NUT, TAM } from '../js/sim/tinhcach.js';
import { tinhCua, mocRut, chiuThua, giuViec, datTam } from '../js/sim/maytinh.js';
import { RIENG, CHUNG } from '../js/sim/phanung.js';
import { doc, THAI_DO } from '../js/sim/mayphan.js';
import { Solo } from '../js/sim/solo.js';
import { VoDai } from '../js/sim/vodai.js';
import { goi, moGoi } from '../js/sim/goi.js';
import { Tri } from '../js/sim/tri.js';
import { mucRut } from '../js/sim/mayrut.js';
import { kcLon } from '../js/sim/naodoi.js';
const DS_TUONG = Object.keys(TUONG), im = () => ({}), gan = (a, b, s = 0.02) => Math.abs(a - b) <= s;
const trong = (s, o = {}) => ({ ...s, cot: [], tuong: [], bui: undefined, thung: [], cong: [], phu: [], may: [], hai: null, song: null, chong: false, coThu: false, vong: null, thuLoi: false, dungNham: null, daiTrieu: false, chan: null, xuong: false, gio: false, laser: false, ho: undefined, truc: null, giang: null, vien: null, songNL: null, mayQuet: null, baoDem: null, tauLac: false, congDung: undefined, mon: {}, ...o });
const BAI = trong(SAN.dau_truong_da), NEP = { ...BAI, cot: [{ x: -4, z: 5, r: 1.2 }, { x: 4, z: -5, r: 1.2 }, { x: -4, z: -5, r: 1.2 }, { x: 4, z: 5, r: 1.2 }], tuong: [{ x: -8, z: 0, nua: 2.5, day: 0.4, dx: 0, dz: 1 }, { x: 8, z: 0, nua: 2.5, day: 0.4, dx: 0, dz: 1 }] };
const dat = (u, x, z) => { u.x = u.x0 = x; u.z = u.z0 = z; }, chay = (t, g, f) => { const s = []; for (let i = 0; i < g / DT - 1e-6 && !t.xong; i++) { t.suKien = []; t.buoc(); s.push(...t.suKien); if (f?.(t)) break; } return s; };
/** Máy đánh tướng a, đối thủ do dk1 lái. bon: 2 đấu 2 (a, b, c, d) */
const dung = (a, { b = 'borg', san = NEP, dk1 = im, hat = 1, cap = 9, kho = 'vua', bon = null, them = {} } = {}) => { const ds = bon || [a, b], M = taoMay(kho); return new TranDau({ ben: ds.map(id => ({ id, cap, khongCan: true })), dieuKhien: [M, dk1, bon ? them.dk2 || taoMay(kho) : im, dk1].slice(0, ds.length), san, hat, ...them }); };
const viec = (t, i = 0) => t.tri?.[i & 1]?.nguoi.get(t.tuong[i].ben)?.viec;
export function thuTinh(bai, luot) {
const thu = (ten, f) => { if (!luot()) return; try { f(); } catch (e) { bai(ten + ': lỗi khi chạy', false, e.message + ' ' + (e.stack || '').split('\n').slice(1, 4).join(' ')); } };
thu('Bảy nút', () => {
  const sai = [...DS_TUONG.filter(k => !TINH[k]).map(k => 'thiếu ' + k), ...Object.entries(TINH).filter(([k, v]) => v.length !== 9 || v.slice(0, 8).some(x => x < 1 || x > 10 || x % 1) || !v[8]).map(([k]) => k)]; bai('Tính cách: đủ 81 tướng, mỗi tướng tám nút 1–10', Object.keys(TINH).length === 81 && !sai.length, sai.join(' '));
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
thu('Bảng phản ứng', () => {
  const sai = [], K = ['M', 'T', 'L', 'Y', 'C', 'B'], xet = (id, k, cau) => { if (cau === null || cau === undefined) return; if (typeof cau !== 'string') return sai.push(`${id}.${k} không phải câu`); for (const x of cau.split(' ')) { const c = /^(s[1-4]|p)([><bcx?]?)(\+?)$/.exec(x); if (c ? id !== '*' && !TUONG[id].chieu[c[1]] : !/^[a-z]+(:[0-9.]+)?$/.test(x) || !THAI_DO.has(x.split(':')[0])) sai.push(`${id}.${k}: ${x}`); } doc(cau); };
  for (const id of DS_TUONG) { const R = RIENG[id]; if (!R) { sai.push('thiếu ' + id); continue; } for (const k of K) if (!(k in R)) sai.push(`${id} thiếu ${k}`); for (const k in R) if (typeof R[k] !== 'function') xet(id, k, R[k]); }
  for (const id of DS_TUONG.filter(id => Object.values(RIENG[id] || {}).some(f => typeof f === 'function'))) { const t = dung(null, { bon: [id, 'aria', 'borg', 'dracula'] }); chay(t, 0.2); const T = t.tri[0], u = t.tuong[0]; for (const e of [1, 3]) for (const q of [0.1, 0.5, 1]) { u.mau = q * u.mauMax; t.tuong[1].mau = 0.3 * t.tuong[1].mauMax; const c = { tran: t, T, u, q: { the: 1 }, h: T.hs.get(e), m: {}, P: null }; for (const k of K) if (typeof RIENG[id][k] === 'function') xet(id, k, RIENG[id][k](c)); for (const k in CHUNG) for (const f of CHUNG[k]) xet('*', k, typeof f === 'function' ? f(c) : f); } }
  bai('Phản ứng riêng: đủ 81 tướng, đủ sáu tình huống, chỉ gọi chiêu tướng có và thái độ máy hiểu', Object.keys(RIENG).length === 81 && !sai.length, sai.slice(0, 8).join(' | '));
});
/** Đang thấy nhau rồi địch khuất sau một bức tường */
const CHE = { ...BAI, tuong: [{ x: 4, z: 2, nua: 3, day: 0.4, dx: 0, dz: 1 }], mon: { hoa: [[0, -4]] } };
const mat = (id, o = {}) => { const t = dung(id, { b: 'borg', san: CHE, ...o }), [u, d] = t.tuong; t.t = 9; dat(u, -2, 1); dat(d, 3, 1); for (const k in u.hoi) u.hoi[k] = 0; chay(t, 0.4); dat(d, 5.5, 2); return [t, u, d]; };
thu('Mất dấu địch', () => {
  const r = {}, dem = (id, f, o) => { let n = 0; for (let i = 0; i < 10; i++) if (f(...mat(id, { hat: 50 + i, ...o }))) n++; r[id] = n; };
  dem('lazarus', t => chay(t, 3).some(e => e.k === 'phanUng' && e.th === 'T') && t.vat.some(v => v.u === 0 && /LZ/.test(v.loai))); dem('belphegor', (t, u) => { chay(t, 0.6); const x = u.x, z = u.z; chay(t, 2.5); return kc(u, { x, z }) < 0.8; });
  dem('arthur', (t, u) => { const H = t.monSan.hoa; let toi = false; chay(t, 4.5, () => toi ||= kc(u, H) < 2.6); return toi; }); dem('grimm', (t, u, d) => { const k0 = kc(u, d); chay(t, 2.5); return kc(u, d) < k0 - 1.5; });
  bai('Mất dấu địch: Lazarus cho linh đi, Belphegor nằm yên, Arthur về giữ hoa, Grimm lần theo (10 lần mỗi tướng, cần 7; mỗi lần có 85% làm theo phản ứng riêng)', Object.values(r).every(n => n >= 7), JSON.stringify(r));
});
thu('Mochi và bạn', () => {
  let n = 0; for (let i = 0; i < 10; i++) { const t = dung(null, { bon: ['mochi', 'valerius', 'borg', 'elara'], san: BAI, hat: 70 + i, them: { dk2: im } }), [u, , b] = [t.tuong[0], t.tuong[1], t.tuong.find(x => x.phe === 0 && x.ben)]; const d = t.dichs(u)[0]; t.t = 20; for (const e of t.dichs(u)) dat(e, 8, -5); dat(u, -2, 0); dat(d, 2, 0); dat(b, -7, 0); chay(t, 0.3); u.mau = 0.25 * u.mauMax; const k0 = kc(u, b); chay(t, 2.5); if (kc(u, b) < Math.max(2.6, k0 - 1.5)) n++; } bai('Mochi còn 25% máu thì chạy về phía bạn (10 lần, cần 8)', n >= 8, n);
});
thu('Cứu bạn', () => {
  const r = {}; for (const id of ['khan', 'olivia', 'regina', 'death', 'livor']) { let n = 0; for (let i = 0; i < 6; i++) { const t = dung(null, { bon: [id, 'borg', 'valerius', 'ryoma'], san: BAI, hat: 90 + i, them: { dk2: im } }), u = t.tuong[0], b = t.bans(u)[0], [d, e] = t.dichs(u); t.t = 20; dat(u, -3, -2); dat(b, 2, 4); dat(d, 0, -3); dat(e, 3.5, 4); chay(t, 0.4); b.mau = 0.25 * b.mauMax; b.biDanhLuc = t.t; b.biTu = { [e.ben]: t.t }; const s = chay(t, 1); if (s.some(x => x.k === 'phanUng' && x.u === 0 && x.th === 'B') || u.tc.pu?.k === 'B') n++; } r[id] = n; }
  bai('Võ Đài, bạn còn 25% máu: Khan, Olivia, Regina bỏ việc tới cứu trong 1 giây; Death, Livor thì không', ['khan', 'olivia', 'regina'].every(k => r[k] >= 4) && !r.death && !r.livor, JSON.stringify(r));
});
thu('Không tự rớt vực', () => {
  const X = Object.values(SAN).find(s => s.vuc === true || s.vuc === 'ca') || Object.values(SAN).find(s => s.vuc), rot = []; for (const [i, id] of ['florian', 'kip', 'hakari', 'zafir', 'cassia', 'kurena', 'wukong', 'grimm', 'tsukiyo', 'so7'].entries()) { const t = dung(id, { b: 'justus', san: X, hat: 5 + i }), [u, d] = t.tuong; t.t = 6; let pha = 0; chay(t, 16, () => { if (t.t > 10 && !pha) { pha = 1; u.mau = 0.28 * u.mauMax; } if (t.t > 15 && pha === 1) { pha = 2; d.mau = 0.2 * d.mauMax; u.mau = 0.7 * u.mauMax; } return u.rot || u.mau <= 0; }); if (u.rot || u.mau <= 0) rot.push(id); }
  bai('Đấu với địch đứng yên trên sân vực: không tướng nào tự rớt vì phản ứng của mình', !rot.length, `${X?.ten}: ${rot.join(' ')}`);
});
thu('Không nhìn nhau mãi', () => {
  const r = []; for (let i = 0; i < 4; i++) { const t = dung('belphegor', { b: 'sniper', san: SAN.dau_truong_da, hat: 40 + i, dk1: taoMay('vua') }); let lau = 0, cuoi = 0; chay(t, 60, () => { const c = Math.max(...t.tuong.map(u => Math.max(u.biDanhLuc ?? 0, u.trungLuc ?? 0))); if (c > cuoi) { lau = Math.max(lau, c - cuoi); cuoi = c; } }); r.push(+Math.max(lau, t.xong ? 0 : t.t - cuoi).toFixed(1)); }
  bai('Belphegor gặp Sniper: không quá 25 giây liền mà chưa ai chạm ai (sau 15 giây cả hai Tham +4)', r.every(x => x <= 25), r.join(' '));
});
thu('Nhớ giữa các hiệp', () => {
  const S = new Solo([{ id: 'jack', may: true }, { id: 'percy', may: true }], () => 0.4, SAN.dau_truong_da), het = (w, chet) => { const t = new TranDau({ ben: S.benDau(), dieuKhien: [im, im], san: SAN.dau_truong_da, hat: 3 }); if (chet !== null) { t.tuong[chet].mau = 0; t.tuong[chet].biTu = { [1 - chet]: 5 }; } t.xong = { thang: w }; S.ketHiep(t); return S.benDau(); };
  const a = het(1, 0), b = het(1, 0), c = moGoi(goi(S)); c.rnd = () => 0.4; const e = c.benDau(), t = new TranDau({ ben: e, dieuKhien: [taoMay('vua'), im], san: BAI, hat: 4 }); chay(t, 0.3);
  bai('Nhớ qua hiệp: thua hai hiệp thì vào hiệp ba với Đường cùng, nhớ ai đã hạ mình hai lần; địch thắng hai hiệp liền thì Hăng; gói mạng giữ nguyên', !a[0].tinhDau.tam && b[0].tinhDau.tam === 'cung' && b[0].tinhDau.thu[0] === 1 && b[1].tinhDau.tam === 'hang' && JSON.stringify(e.map(x => x.tinhDau)) === JSON.stringify(b.map(x => x.tinhDau)) && t.tuong[0].tc.tam?.k === 'cung' && t.tuong[0].tc.n.lieu > TINH.jack[6], JSON.stringify([a[0].tinhDau, b[0].tinhDau, b[1].tinhDau]));
  const d = het(0, 1); bai('Hạ lại được kẻ thù thì hết thù', !d[0].tinhDau.thu.length, JSON.stringify(d[0].tinhDau));
  const V = new VoDai([['yamada', 'elara'], ['borg', 'zero'], ['ryoma', 'vesper'], ['theron', 'percy']], () => 0.4, SAN.dau_truong_da, { tay: false }), C = V.cap2[0], P = V.soCap(C), x = V.tranNgam(C, { hat: 5 }), y = x.tuong.findIndex(u => u.id === 'yamada'); if (y >= 0) { const g = (y & 1 ^ 1) + 2; x.tuong[y].mau = 0; x.tuong[y].biTu = { [g]: 9 }; x.xong = { thang: 1 - (y & 1) }; V.ghi(C, x); const o = V.benTran(C)[y].tinhDau; bai('Võ Đài: Yamada nhớ kẻ đã hạ mình ở vòng trước, đúng chỗ ngồi của kẻ đó', o.han === g, JSON.stringify([P, y, g, o])); }
});
thu('Thói quen của địch', () => {
  const thoi = p => ({ boi: 0, san: 'dau_truong_da', phia: p, nup: [1] }), tao = (kho, L) => { const t = new TranDau({ ben: [{ id: 'borg', cap: 9 }, { id: 'elara', cap: 9, thoi: L }], dieuKhien: [im, im], san: SAN.dau_truong_da, hat: 1 }); return new Tri(t, 0, kho).quen[1]; };
  const k = tao('kho', [thoi(1), thoi(1)]), v = tao('vua', [thoi(1), thoi(1)]), d = tao('de', [thoi(1), thoi(1)]), l = tao('kho', [thoi(1), thoi(-1)]); bai('Nhớ thói quen: Khó biết địch hai hiệp liền chạy một phía và bụi nó hay rình, Vừa chỉ nhớ hiệp trước, Dễ không nhớ', k?.phia === 1 && k.nup[1] && v?.phia === 0 && v.nup[1] && !d && l.phia === 0, JSON.stringify([k, v, d, l]));
  // địch biến mất sau tường: phe nhớ thói quen dồn vùng nghi về đúng phía nó hay chạy
  const lech = p => { const t = new TranDau({ ben: [{ id: 'borg', cap: 9, khongCan: true }, { id: 'elara', cap: 9, khongCan: true, thoi: p ? [thoi(p), thoi(p)] : [] }], dieuKhien: [taoMay('kho'), im], san: { ...BAI, id: 'dau_truong_da' }, hat: 9 }), [u, d] = t.tuong; t.t = 9; dat(u, -6, 0); dat(d, 0, 0); chay(t, 0.3); const T = t.tri[0], h = T.hs.get(1); h.thay = false; T.dat(h, 0, 0); let s = 0; for (let i = 0; i < 8; i++) { T.ta = [u]; T.lan(h); } for (let c = 0; c < T.n; c++) s += h.G[c] * T.o(c).z; return s; };
  const a = lech(0), b = lech(1), c = lech(-1); bai('Địch hai hiệp liền chạy một phía: máy Khó nghi nghiêng về phía đó', Math.sign(b - a) === -Math.sign(c - a) && Math.abs(b - c) > 0.6, [a, b, c].map(x => x.toFixed(2)).join(' '));
});
thu('Người quen', () => {
  const nut = (bon, i = 0) => { const t = dung(null, { bon, san: BAI }); for (const u of t.tuong) tinhCua(t, u); return t.tuong[i].tc; }, loi = [];
  if (nut(['percy', 'borg', 'elara', 'justus']).n.ban !== 10) loi.push('Percy cùng Elara'); if (nut(['gorm', 'borg', 'livor', 'justus']).n.ban !== 1) loi.push('hai Đại Tội'); if (nut(['alice', 'borg', 'luca', 'justus']).n.ban !== 10) loi.push('Alice cùng Luca'); const D = nut(['dahlia', 'borg', 'joker', 'mirage']); if (D.n.ban !== Math.max(1, TINH.dahlia[5] - 3) || !D.voi[3]?.loi || D.voi[1]) loi.push('Dahlia');
  const H = dung('helsa', { b: 'dracula', san: BAI }), [u, d] = H.tuong; H.t = 6; dat(u, -3, 0); dat(d, 3, 0); chay(H, 0.4); if (u.tc.n.duoi !== Math.min(10, TINH.helsa[2] + 3)) loi.push('Helsa đuổi ' + u.tc.n.duoi); const A = dung('arthur', { b: 'aurelion', san: BAI }), [x, y] = A.tuong; A.t = 6; dat(x, -3, 0); dat(y, 3, 0); chay(A, 0.4); x.mau = 0.2 * x.mauMax; let rut = 0; chay(A, 3, () => { if (viec(A) === 'rut') rut++; }); if (rut || !x.tc.khongLui) loi.push('Arthur rút ' + rut);
  const E = dung('elara', { b: 'percy', san: BAI }), [e, p] = E.tuong; E.t = 6; dat(e, -2.5, 0); dat(p, 2.5, 0); const s = chay(E, 1.7).filter(q => q.u === 0 && (q.k === 'chieu' || q.k === 'danh')).length, s2 = chay(E, 2.5).length, sau = E.tuong[1].mau < E.tuong[1].mauMax; if (s || !sau) loi.push(`Elara gặp Percy ${s} ${sau}`);
  const G = dung('borg', { b: 'borg', san: BAI }); for (const q of G.tuong) tinhCua(G, q); if (G.tuong.some(q => NUT.reduce((k, n, i) => k + (q.tc.lech[n] ? 1 : 0), 0) !== 1)) loi.push('hai Borg'); bai('Người quen: gia đình Elara, Alice và Luca, Dahlia, Helsa, Đại Tội, Arthur và Aurelion, hai bản của cùng một tướng', !loi.length, loi.join(' | '));
});
thu('Chặn hướng quen', () => {
  // địch khuất sau bức tường dài, hai đầu tường đều ra được; hai hiệp trước nó luôn ra một đầu
  let n = 0; const o = []; for (let i = 0; i < 10; i++) { const p = i % 2 ? 1 : -1, th = { boi: 0, san: 'x', phia: p, nup: [] }, t = new TranDau({ ben: [{ id: 'borg', cap: 9, khongCan: true, tinhDau: { trung: true } }, { id: 'elara', cap: 9, khongCan: true, thoi: [th, th] }], dieuKhien: [taoMay('kho'), im], san: { ...BAI, tuong: [{ x: 1, z: 0, nua: 3.2, day: 0.5, dx: 0, dz: 1 }] }, hat: 30 + i }), [u, d] = t.tuong; t.t = 9; dat(u, -5, 0); dat(d, -1.5, 0); chay(t, 0.15); dat(d, 3, 0); chay(t, 2.6); if (u.z * -p > 0.8) n++; o.push((u.z * -p).toFixed(1)); }
  bai('Địch hai hiệp liền thoát một phía: hiệp ba máy Khó ra chặn đúng phía đó (10 lần, cần 6)', n >= 6, o.join(' '));
});
// Hai người trong sương (AI_SUONG_MU.md mục 8, bài thử 10–13). Tính cách đặt về 5 để chỉ đo luật chung
const M2 = taoMay('vua');
const dung2 = (bon, san, hat, dk) => { const t = new TranDau({ ben: bon.map(id => ({ id, cap: 9, khongCan: true, tinhDau: { trung: true } })), dieuKhien: [M2, dk || im, taoMay('vua'), im], san, hat, doi2: true }); t.t = 9; return t; };
thu('Võ Đài: chặn đầu', () => {
  // địch bỏ chạy thẳng ra xa cả hai người: phải có một người ở phía trước mặt nó, không phải cả hai theo sau lưng
  let n = 0; const o = []; for (let i = 0; i < 10; i++) { const t = dung2(['ryoma', 'elara', 'borg', 'percy'], BAI, 50 + i, () => ({ mx: 1, mz: 0 })), [a, d, b, e] = t.tuong; dat(a, -5, 0.4); dat(b, -7, i % 2 ? 2 : -2); dat(d, -2.5, 0); dat(e, 11, 7); d.mau = 0.45 * d.mauMax; let ok = false; chay(t, 2.6, () => { const w = [a, b].map(u => t.tuong[u.ben]); if (w.some(u => u.viec === 'chặn đầu')) ok = true; return ok; }); if (ok) n++; o.push(ok ? 1 : 0); }
  bai('Võ Đài, địch chạy: một người đuổi, một người chặn đầu (10 lần, cần 7)', n >= 7, o.join(' '));
});
thu('Võ Đài: thiếu một địch', () => {
  // chỉ thấy một địch, kẻ kia khuất sau tường phía z dương: người bảo kê đứng lệch về phía đó
  const san = { ...BAI, tuong: [{ x: 0, z: 3.4, nua: 5, day: 0.5, dx: 1, dz: 0 }] }, L = []; for (let i = 0; i < 10; i++) { const t = dung2(['valerius', 'borg', 'elara', 'percy'], san, 80 + i), [v, d, x, p] = t.tuong; dat(v, -4, -0.5); dat(x, -5, 0.5); dat(d, 3.5, -3); dat(p, 0, 1.6); chay(t, 0.25); dat(p, 1, 6); chay(t, 1.6); L.push(+(t.tuong[0].viec === 'chắn kẻ rình' || t.tuong[0].z - t.tuong[2].z > 0.3)); }
  bai('Võ Đài, chỉ thấy một địch: người bảo kê đứng về phía ô nghi của kẻ còn lại (10 lần, cần 7)', L.reduce((a, b) => a + b) >= 7, L.join(' '));
});
thu('Võ Đài: kẻ lao vào một mình', () => {
  // A lao vào giữa hai người, B đứng xa sau lưng A: cả hai đánh A
  let n = 0; const o = []; for (let i = 0; i < 10; i++) { const t = dung2(['ryoma', 'borg', 'zero', 'elara'], BAI, 20 + i), [a, A, b, B] = t.tuong; dat(a, -3, 1.2); dat(b, -4.5, -1.5); dat(A, -1, 0); dat(B, 6.5, 0); let qua = 0, dem = 0; chay(t, 2, () => { if (A.mau <= 0) return true; dem++; if (a.muc === B || b.muc === B) qua++; }); const ok = qua < 0.2 * dem && A.mau < A.mauMax * 0.9; if (ok) n++; o.push((qua / dem).toFixed(1)); }
  bai('Võ Đài, một địch lao vào một mình: cả hai đánh kẻ đó, không chạy qua nó để tới kẻ đứng xa (10 lần, cần 8)', n >= 8, o.join(' '));
});
thu('Võ Đài: giữ khống chế lớn', () => {
  // có khống chế lớn mà bạn cách trên 7 đv thì không tung; bạn đứng gần thì tung
  const thuK = xa => { let n = 0; for (let i = 0; i < 6; i++) { const t = dung2(['lyra', 'borg', 'zero', 'elara'], BAI, 60 + i), [g, d, b, e] = t.tuong; let c = 0; for (const k in g.hoi) g.hoi[k] = 0; chay(t, 4, () => { g.mau = g.mauMax; b.mau = b.mauMax; if (!g.gay) dat(g, -2, -1); dat(b, xa ? -10.5 : -2, xa ? -6 : 1.5); dat(d, 2, 0); dat(e, 11, 7); d.mau = 0.5 * d.mauMax; if (g.gay && g.gay.ten !== 'danh' && kcLon(g, g.gay.ten)) c++; }); if (c) n++; } return n; };
  const a = thuK(true), b = thuK(false); bai('Võ Đài, bạn cách trên 7 đv thì không phí khống chế lớn; bạn ở gần thì tung', a <= 1 && b >= 4, `xa ${a}/6, gần ${b}/6`);
});
thu('Võ Đài: oẳn tù tì và lời báo', () => {
  const V = SAN.dau_truong_da, t = dung2(['ryoma', 'elara', 'valerius', 'zero'], V, 5, taoMay('vua')); const s = chay(t, 14), L = new Set(s.filter(e => e.k === 'loiBao').map(e => e.ky)); bai('Lời báo cho đồng đội có ít nhất ba loại trong 14 giây đầu; đội có câu thắng', L.size >= 3 && !!t.nao[0].cau, [...L].join(' ') + ' | ' + t.nao[0]?.cau);
});
thu('Võ Đài: Vương Quốc đóng khi chủ gục', () => {
  // lỗi cũ: chủ gục thì vùng mất mà người bên trong vẫn bị coi là đang ở trong, mù và đứng im tới hết trận
  const t = new TranDau({ ben: ['aurelion', 'borg', 'valerius', 'elara'].map(id => ({ id, cap: 11, khongCan: true, tinhDau: { trung: true } })), dieuKhien: [() => Y, im, im, im], san: BAI, hat: 5, doi2: true }); let Y = {}; t.t = 9; const [u, d, b, e] = t.tuong; dat(u, 0, 0); dat(d, 2, 0.3); dat(b, -1.5, 1); dat(e, 3, -1); chay(t, 0.1); u.nho.chon = null; u.mana = 1e4; for (const k in u.hoi) u.hoi[k] = 0; Y = { chieu: 's4', ngam: Math.PI / 2 }; chay(t, 1.2); const trong = !!d.vq; Y = {}; t.satThuong(d, u, 1e7, 'chuan'); chay(t, 0.3);
  bai('Vương Quốc của Aurelion: chủ gục thì mọi người bên trong ra ngoài, lại thấy nhau', trong && u.mau <= 0 && !d.vq && !b.vq && t.thay(d, b) && t.thay(b, d), `${trong} ${u.mau} ${!!d.vq} ${!!b.vq}`);
});
thu('Đa Nghi', () => {
  // địch vừa chui vào bụi rồi đứng im trong đó; người đa nghi ném thử chiêu vào, kẻ vô tư thì không
  const SB = trong(SAN.dau_truong_da, { bui: [{ x: 3, z: 3, r: 1.5 }, { x: 3, z: -3, r: 1.5 }] }), r = {}, chi = [];
  for (const id of ['minh', 'raven', 'yuki', 'caelus', 'borg', 'mochi']) { let n = 0, tr = 0; for (let i = 0; i < 4; i++) { const t = dung(id, { b: 'theron', san: SB, hat: 21 + i, kho: 'kho' }), [u, d] = t.tuong; t.sanYen = true; t.t = 20; dat(u, -2.5, 0); dat(d, 3, 3); chay(t, 0.1); const T = t.tri[0], h = T.hs.get(1); T.dat(h, 3, 3); h.gap = true; chay(t, 7, () => t.thay(u, d) || d.biTu?.[0]); const M = T.nguoi.get(0)?.mo; n += (M?.lan || 0) + (M?.danhLan || 0); if (d.biTu?.[0]) tr++; } r[id] = n; chi.push(`${id} ${n} phát, trúng ${tr}/4`); r[id + 'T'] = tr; }
  bai('Đa Nghi: Minh, Raven, Yuki, Caelus ném thử vào bụi đáng ngờ, có phát trúng; Borg, Mochi không bao giờ', ['minh', 'raven', 'yuki', 'caelus'].filter(k => r[k] >= 2).length >= 3 && r.minhT + r.ravenT + r.yukiT + r.caelusT >= 2 && !r.borg && !r.mochi, chi.join(' · '));
  const t = dung('borg', { them: { tinhDau: [{ chinh: { nghi: 2 } }] } }); bai('Huấn luyện viên chỉnh được nút Nghi', tinhCua(t, t.tuong[0]).n.nghi === TINH.borg[7] + 2);
});
thu('Vào, rút, vào lại', () => {
  const dem = (id, o = {}, b = 'theron') => { let lui = 0, xa = 0, lai = 0, ve = 0; for (let i = 0; i < 3; i++) { const t = dung(id, { b, san: BAI, hat: 31 + i, cap: 9, kho: 'kho', dk1: taoMay('vua'), them: o.them }), [u, d] = t.tuong; t.sanYen = true; t.t = 5; d.tap = u.tap = { khongChet: true }; dat(u, -3, 0); dat(d, 3, 0); let luc = null, x0 = 0, daXa = false; for (let k = 0; k < 22 * 60; k++) { t.suKien = []; t.lua = null; if (u.mau < 0.6 * u.mauMax) u.mau = 0.8 * u.mauMax; d.mau = Math.max(d.mau, (o.mau || 0.7) * d.mauMax); if (o.mau) d.mau = o.mau * d.mauMax; t.buoc(); const e = t.suKien.find(e => e.k === 'luiHoi' && e.u === 0); if (e) { lui++; luc = t.t; x0 = kc(u, d); daXa = false; } if (luc !== null) { if (!daXa && kc(u, d) > x0 + 1.5) { daXa = true; xa++; } if (t.t - luc > 0.6 && t.suKien.some(q => q.k === 'chieu' && q.u === 0 && ['s1', 's2', 's3', 's4'].includes(q.ten)) && kc(u, d) < 9) { lai++; luc = null; } } } } return { lui, xa, lai }; };
  const v = dem('vesper'), z = dem('zafir'), k = dem('tsukiyo'), r = dem('ryoma'), b = dem('borg'), h = dem('hakari'), yeu = dem('vesper', { mau: 0.1 }), T = x => `${x.lui}/${x.xa}/${x.lai}`, ds = [v, z, k];
  bai('Vào – Rút – Vào lại: Vesper, Zafir, Tsukiyo hết chiêu thì rút ra xa rồi quay lại; Borg, Hakari ở lại; địch sắp chết thì khỏi rút', ds.every(x => x.lui >= 1) && ds.reduce((s, x) => s + x.lui, 0) >= 9 && ds.reduce((s, x) => s + x.lai, 0) >= 6 && ds.reduce((s, x) => s + x.xa, 0) >= 5 && !b.lui && !h.lui && !yeu.lui, `lui/xa/lai: vesper ${T(v)} zafir ${T(z)} tsukiyo ${T(k)} ryoma ${T(r)} borg ${T(b)} hakari ${T(h)} địch yếu ${T(yeu)}`);
  const m = {}; for (const id of DS_TUONG) { const t = dung(id); tinhCua(t, t.tuong[0]); (m[mucRut(t.tuong[0], 'canBang')] ??= []).push(id); } bai('Mức rút chia đều: có đủ ba kiểu, chọn lối đánh Vào – Rút thì ai cũng rút, Lao vào thì không ai rút', [0, 1, 2].every(i => m[i]?.length >= 10) && mucRut({ id: 'borg' }, 'vaoRut') === 2 && mucRut({ id: 'vesper' }, 'laoVao') === 0, [0, 1, 2].map(i => `${i}: ${m[i]?.join(' ')}`).join(' | '));
});
//<<THÊM TÍNH>>
}
