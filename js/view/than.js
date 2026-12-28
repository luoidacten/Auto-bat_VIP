// THÂN NGƯỜI: khung, đầu, tay chân, bàn tay theo giải phẫu. Không phụ thuộc hiệu ứng để mẫu nào cũng dùng được.
import { THREE, luoi, cau, khoi, ongCong, doSang } from './toon.js';
import { dungKhung } from './rig.js';
/** Chân dài thêm so với số khai trong file tướng, để dáng người thanh hơn */
export const CHAN_DAI = 1.1;
const toi = (c, k = 0.72) => { const m = new THREE.Color(c).multiplyScalar(k); m.goc = c; return m; };
/** { gan, k, chat, kh }: gan(khớp, [[hình, màu, {p,r,s}]], tùy chọn). Hình có thể là hàm nhận độ dài thật của đốt tay, đốt chân */
export function moNguoi(khung, vien) {
  const { hongY = 0.74, dui = 0.34, ong = 0.33, tay = 0.27, cang = 0.25 } = khung, C = CHAN_DAI, kh = dungKhung({ ...khung, hongY: hongY + (dui + ong) * (C - 1), dui: dui * C, ong: ong * C }, vien), { k, chat } = kh, dai = { v: tay, k: cang, d: dui, g: ong };
  return { kh, k, chat, gan: (j, ds, o) => { const m = luoi(ds.map(([g, ...r]) => [typeof g === 'function' ? g(dai[j[0]]) : g, ...r]), chat, o); if (/^[dg][tp]$/.test(j)) m.geometry.scale(1, C, 1); k[j].add(m); return m; } };
}
/** Đầu trần: cổ, sọ, hàm, mũi, tai. nu: mặt thon hơn */
export const dauTran = (DA, { nu = false, tai = 'thuong', ham = 1, mui = null } = {}) => {
  doSang({ [DA]: 3 }); const f = y => Math.sqrt(Math.max(0, 1 - ((y - 0.236) / 0.236) ** 2)), V = [[0.012, 0.03, 0.03, 0.118 - (nu ? 0 : 0.004)]];
  for (const y of [0.03, 0.06, 0.1, 0.15, 0.2, 0.26, 0.32, 0.38, 0.43, 0.462]) { const t = Math.max(0, (0.2 - y) / 0.17), h = nu ? 1 - 0.36 * t ** 1.5 : (1 - 0.17 * t ** 2) * (0.96 + 0.04 * ham), sau = Math.max(0, 0.16 - y) * (nu ? 0.75 : 0.62), rz = 0.216 * f(y) - sau * 0.5; V.push([y, 0.209 * f(y) * h * (t > 0 ? 1 + (ham - 1) * 0.6 : 1), rz, 0.012 + sau * 0.5, 0, nu ? 2 : 2 + 0.5 * Math.min(1, t)]); }
  return [
    [khoi(nu ? [[-0.075, 0.075, 0.062, -0.012], [-0.03, 0.054, 0.052, -0.01], [0.04, 0.05, 0.05, -0.004], [0.13, 0.056, 0.058, 0]] : [[-0.075, 0.115, 0.085, -0.014], [-0.03, 0.086, 0.078, -0.012], [0.04, 0.08, 0.076, -0.006], [0.13, 0.085, 0.082, 0]], { n: 14, m: 2 }), DA],
    [khoi(V, { n: 24, m: 2 }), DA],
    [khoi(nu ? [[0.145, 0.006, 0.006, 0.222], [0.158, 0.013, 0.013, 0.228], [0.176, 0.01, 0.012, 0.224], [0.215, 0.005, 0.006, 0.214]] : [[0.148, 0.01, 0.008, 0.222], [0.162, 0.021, 0.02, 0.23], [0.185, 0.016, 0.018, 0.226], [0.235, 0.01, 0.01, 0.214]], { n: 8, m: 2 }), mui ?? DA],
    ...(tai === 'thuong' ? [1, -1].flatMap(s => [[khoi([[0.165, 0.008, 0.012, 0.004], [0.185, 0.014, 0.022, 0], [0.22, 0.016, 0.032, -0.008], [0.25, 0.013, 0.027, -0.012], [0.266, 0.006, 0.012, -0.012]], { n: 10, m: 2 }), DA, { p: [0.211 * s, 0, -0.004], r: [0, 0.32 * s, -0.05 * s] }], [cau(0.016, 8, 6), toi(DA, 0.8), { p: [0.222 * s, 0.216, -0.004], s: [0.5, 1.2, 0.8] }]])
      : tai === 'nhon' ? [1, -1].map(s => [khoi([[-0.05, 0.012, 0.022], [0, 0.017, 0.036], [0.06, 0.013, 0.031, -0.004], [0.13, 0.008, 0.018, -0.012], [0.19, 0.002, 0.004, -0.022]], { n: 10, m: 2 }), DA, { p: [0.215 * s, 0.225, -0.01], r: [-0.25, 0, -0.95 * s] }]) : []),
  ];
};
/** Bàn tay nắm hờ: ngón cuộn quanh trục Z nên cầm được chuôi kiếm, báng súng; tay không thì như đang thả lỏng. s: 1 tay trái, -1 tay phải */
export const banTay = (s, co, mau) => { const r = 0.0135 * co, X = x => x * s * co, Y = y => y * co, d = [mau]; return [
  [khoi([[0.018, 0.026, 0.03], [-0.012, 0.028, 0.038, 0.002], [-0.05, 0.022, 0.046, 0.002], [-0.082, 0.017, 0.045, 0.002], [-0.098, 0.01, 0.036, 0.002]].map(([y, a, b, c = 0]) => [y * co, a * co, b * co, c * co, X(0.018), 2.6]), { n: 12, m: 2 }), ...d],
  ...[0, 1, 2, 3].map(i => { const z = (0.036 - i * 0.0225) * co, q = [0.96, 1.06, 1, 0.84][i]; return [ongCong([[X(0.022), Y(-0.082), z], [X(0.012), Y(-0.082 - 0.027 * q), z], [X(-0.016), Y(-0.086 - 0.022 * q), z], [X(-0.031), Y(-0.074), z], [X(-0.022), Y(-0.052), z]], r, r * 0.82, { n: 6, m: 6 }), ...d]; }),
  [ongCong([[X(0.012), Y(-0.018), Y(0.036)], [X(-0.016), Y(-0.03), Y(0.053)], [X(-0.03), Y(-0.05), Y(0.047)], [X(-0.031), Y(-0.07), Y(0.036)]], r * 1.25, r * 0.95, { n: 6, m: 5 }), ...d]]; };
/** Bàn tay mở: ngón trỏ và ngón giữa duỗi, hai ngón sau cong nhẹ, cho người làm phép bằng cử chỉ */
export const tayMo = (s, co, mau) => { const r = 0.0125 * co, X = x => x * s * co, Y = y => y * co, d = [mau]; return [banTay(s, co, mau)[0],
  ...[0, 1, 2, 3].map(i => { const z = (0.036 - i * 0.0225) * co, zx = (0.044 - i * 0.03) * co, L = [0.088, 0.098, 0.08, 0.06][i], g = [0.1, 0.14, 0.42, 0.62][i]; return [ongCong([[X(0.018), Y(-0.08), z], [X(0.018 - g * 0.022), Y(-0.086 - L * 0.45), (z + zx) / 2], [X(0.018 - g * 0.075), Y(-0.086 - L * (0.95 - g * 0.3)), zx]], r, r * 0.68, { n: 7, m: 6 }), ...d]; }),
  [ongCong([[X(0.014), Y(-0.016), Y(0.034)], [X(-0.004), Y(-0.036), Y(0.062)], [X(-0.012), Y(-0.074), Y(0.072)]], r * 1.25, r * 0.82, { n: 7, m: 5 }), ...d]]; };
/** Tâm báng súng trong tọa độ bàn tay [y, z]: nòng theo +Z, báng theo −Y, cẳng tay nối vào từ phía sau */
export const BANG = [-0.052, 0.05];
/** Bàn tay cầm súng: lòng tay ôm sau báng, ba ngón quấn quanh báng, ngón trỏ ở cò, ngón cái dọc thân súng */
export const tayCo = (s, co, mau) => { const r = 0.0128 * co, [cy, cz] = BANG, ng = Math.tan(0.24), P = (x, y, z) => [x * s, cy + y, cz + y * ng + z], d = [mau]; return [
  [khoi([[0.03, 0.02, 0.024, -0.012], [0.012, 0.031 * co, 0.034 * co, -0.008], [-0.025, 0.034 * co, 0.034 * co, -0.006, s * 0.006], [-0.065, 0.031 * co, 0.03 * co, -0.014, s * 0.008], [-0.1, 0.024 * co, 0.024 * co, -0.022, s * 0.008], [-0.118, 0.012, 0.012, -0.025, s * 0.006]].map(v => [v[0], v[1], v[2], v[3], v[4] || 0, 2.5]), { n: 14, m: 2 }), ...d],
  ...[0, 1, 2].map(i => { const y = -0.012 - i * 0.0245 * co, q = [1, 0.97, 0.88][i]; return [ongCong([P(0.026, y, -0.04), P(0.037 * q, y, -0.004), P(0.029 * q, y, 0.036 * q), P(-0.002, y, 0.05 * q), P(-0.03 * q, y, 0.036 * q), P(-0.036 * q, y, 0.01)], r, r * 0.84, { n: 7, m: 6 }), ...d]; }),
  [ongCong([P(0.028, 0.016, -0.036), P(0.037, 0.024, 0.0), P(0.033, 0.027, 0.036), P(0.012, 0.024, 0.058), P(-0.008, 0.022, 0.056)], r, r * 0.8, { n: 7, m: 6 }), ...d],
  [ongCong([P(0.0, 0.03, -0.052), P(-0.024, 0.03, -0.036), P(-0.037, 0.022, -0.004), P(-0.036, 0.016, 0.03)], r * 1.25, r * 0.95, { n: 7, m: 6 }), ...d]]; };
/** Đặt súng vào tay sao cho báng (tọa độ [y, z] của súng) nằm gọn trong lòng tay. doTay: chỗ tay kia đỡ thân súng, hoặc 'mot' là súng lục bắn một tay, ti: báng tì vào đâu so với vai phải [vào trong, cao, xa] */
export function camSung(k, j, g, [y, z], doTay, ti = [0.05, -0.1, 0.23]) { const c = g.scale.y; const S = k[j].userData; S.sung = true; S.vat = g; if (typeof doTay === 'string') { S.kieu = doTay; doTay = null; } if (doTay) S.ti = ti; g.position.set(0, BANG[0] - y * c, BANG[1] - z * c); if (doTay) k[j].userData.nam = [0, g.position.y + doTay[0] * c, g.position.z + doTay[1] * c]; k[j].add(g); return g; }
/** Tay chân theo giải phẫu: vai tròn, bắp tay, cẳng tay thuôn, đùi, bắp chân, cổ chân, giày có đế. Trả về bảng khớp → khối để gán hoặc nối thêm */
export const tayChan = ({ ao, tay = ao, gang, da, quan, ong = quan, giay, to = 1, chanTo = 1, vai = null, sung = '', mo = '' }) => { const r = 0.062 * to, c = 0.092 * chanTo, b = {}, cb = Math.max(0, to - 1) * 0.5, tran = q => q === da; if (da !== undefined) doSang({ [da]: 3 });
  for (const s of ['t', 'p']) { const q = s === 't' ? 1 : -1, ct = Math.sqrt(to) * 1.12, cc = Math.sqrt(chanTo);
    b['v' + s] = [[L => khoi([[0.075, r * 0.55, r * 0.6, 0, -q * r * 0.35], [0.045, r * 1.2, r * 1.2, 0, -q * r * 0.12], [0, r * 1.42, r * 1.4], [-0.05, r * (1.36 + cb), r * 1.36], [-0.1, r * 1.12, r * 1.16]], { n: 14, m: 2 }), vai ?? ao],
      [L => khoi([[-0.02, r * 1.28, r * 1.3], [-0.3 * L, r * 1.2, r * 1.26], [-0.55 * L, r * (1.1 + cb), r * (1.16 + cb), 0.005], [-0.82 * L, r * 0.92, r * 0.94, 0.002], [-L, r * 0.9, r * 0.92], [-L - 0.035, r * 0.6, r * 0.62]], { n: 14, m: 2 }), ao]];
    b['k' + s] = [[L => khoi([[0.035, r * 0.6, r * 0.62], [0, r * 0.93, r * 0.95], [-0.2 * L, r * (1.04 + cb), r * (1.06 + cb), 0.003], [-0.45 * L, r * (0.96 + cb * 0.5), r * 0.98, 0.003], [-0.75 * L, r * 0.75, r * 0.78], [-L - 0.012, r * 0.62, r * 0.68]], { n: 14, m: 2 }), tay ?? da]];
    if (!tran(tay ?? da)) b['k' + s].push([L => khoi([[-0.8 * L, r * 0.8, r * 0.83], [-0.815 * L, r * 0.88, r * 0.91], [-0.95 * L, r * 0.86, r * 0.89], [-0.97 * L, r * 0.72, r * 0.76]], { n: 14, m: 1 }), toi(tay ?? da, 0.78)]);      // cổ tay áo
    b['t' + s] = (sung.includes(s) ? tayCo : mo.includes(s) ? tayMo : banTay)(q, ct, gang ?? da);
    if (gang !== undefined && gang !== da) b['k' + s].push([L => khoi([[-0.66 * L, r * 1.02, r * 1.04], [-0.7 * L, r * 1.06, r * 1.08], [-0.9 * L, r * 0.8, r * 0.84], [-L - 0.014, r * 0.68, r * 0.74]], { n: 14, m: 2 }), gang]);                // ống găng
    b['d' + s] = [[L => khoi([[0.075, c * 0.7, c * 0.75], [0.03, c * 1.12, c * 1.15, -0.004], [-0.1 * L, c * 1.17, c * 1.2, -0.002], [-0.4 * L, c * 1.04, c * 1.1, 0.006], [-0.72 * L, c * 0.86, c * 0.9, 0.006], [-0.95 * L, c * 0.78, c * 0.8, 0.004], [-L - 0.03, c * 0.6, c * 0.62]], { n: 16, m: 2 }), quan]];
    b['g' + s] = [[L => khoi([[0.04, c * 0.55, c * 0.58, 0.004], [0, c * 0.8, c * 0.83, 0.008], [-0.1 * L, c * 0.77, c * 0.8, 0.002], [-0.3 * L, c * 0.8, c * 0.86, -0.012], [-0.58 * L, c * 0.66, c * 0.7, -0.009], [-0.86 * L, c * 0.5, c * 0.54, -0.002], [-L - 0.015, c * 0.52, c * 0.58]], { n: 16, m: 2 }), ong]];
    if (ong !== quan && !tran(ong)) b['g' + s].push([L => khoi([[-0.03 * L, c * 0.86, c * 0.9, 0.006], [-0.045 * L, c * 0.95, c * 0.99, 0.004], [-0.13 * L, c * 0.93, c * 0.97, 0], [-0.15 * L, c * 0.8, c * 0.84, 0]], { n: 16, m: 1 }), toi(ong, 1.25)]);                         // cổ ủng
    const W = 0.052 * cc; b['b' + s] = [[khoi([[-0.098, W * 0.5, 0.02, 0.0], [-0.085, W * 0.86, 0.042, 0.004], [-0.04, W * 0.98, 0.058, 0.012], [0.02, W * 1.0, 0.05, 0.004], [0.08, W * 1.12, 0.036, -0.012], [0.14, W * 1.1, 0.028, -0.02], [0.185, W * 0.86, 0.022, -0.026], [0.208, W * 0.4, 0.012, -0.03]], { n: 14, m: 2, truc: 'z' }), giay],
      [khoi([[-0.103, W * 0.62, 0.012, -0.058, 0, 3], [-0.09, W * 0.98, 0.013, -0.058, 0, 3], [0.02, W * 1.02, 0.012, -0.058, 0, 3], [0.1, W * 1.22, 0.012, -0.058, 0, 3], [0.18, W * 1.0, 0.012, -0.057, 0, 3], [0.218, W * 0.5, 0.01, -0.055, 0, 3]], { n: 12, m: 1, truc: 'z' }), tran(giay) ? giay : toi(giay, 0.55)]];
  } return b; };
export const ganHet = (gan, b) => { for (const j in b) gan(j, b[j]); };
