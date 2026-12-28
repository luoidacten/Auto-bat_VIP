// TOÁN CHẮC CHẮN: thay các hàm lượng giác của trình duyệt bằng bản tự viết, chỉ dùng cộng trừ nhân chia và căn bậc hai.
// Mỗi trình duyệt tính Math.sin, Math.atan2… lệch nhau ở chữ số cuối. Chơi mạng thì mỗi máy tự tính cả trận, lệch một chút là lát sau hai trận khác hẳn nhau.
// File này phải được nạp TRƯỚC mọi file khác (dòng import đầu tiên). Cách tính theo thư viện fdlibm (Sun Microsystems, cho dùng tự do).
const S = [-1.66666666666666324348e-01, 8.33333333332248946124e-03, -1.98412698298579493134e-04, 2.75573137070700676789e-06, -2.50507602534068634195e-08, 1.58969099521155010221e-10];
const C = [4.16666666666666019037e-02, -1.38888888888741095749e-03, 2.48015872894767294178e-05, -2.75573143513906633035e-07, 2.08757232129817482790e-09, -1.13596475577881948265e-11];
const P1 = 1.57079632673412561417, P1T = 6.07710050650619224932e-11, P2 = 6.07710050630396597660e-11, P2T = 2.02226624879595063154e-21, NG = 6.36619772367581382433e-01, HAI_PI = 6.283185307179586;
const kSin = (x, y) => { const z = x * x, v = z * x, r = S[1] + z * (S[2] + z * (S[3] + z * (S[4] + z * S[5]))); return x - ((z * (0.5 * y - v * r) - y) - v * S[0]); };
const kCos = (x, y) => { const z = x * x, r = z * (C[0] + z * (C[1] + z * (C[2] + z * (C[3] + z * (C[4] + z * C[5]))))), h = 0.5 * z, w = 1 - h; return w + (((1 - w) - h) + (z * r - x * y)); };
/** sin (l = 0) hoặc cos (l = 1): rút góc về ±π/4 rồi tính đa thức */
function lg(x, l) {
  if (x > -0.785398 && x < 0.785398) return l ? kCos(x, 0) : x === 0 ? x : kSin(x, 0);
  if (!(x > -1e6 && x < 1e6)) { if (!(x - x === 0)) return NaN; x %= HAI_PI; }
  const n = Math.floor(x * NG + 0.5); let r = x - n * P1, w = n * P1T, a = r - w;
  if (a < 1e-5 && a > -1e-5) { const t = r; w = n * P2; r = t - w; w = n * P2T - ((t - r) - w); a = r - w; }
  const b = (r - a) - w; switch ((n & 3) + l & 3) { case 0: return kSin(a, b); case 1: return kCos(a, b); case 2: return -kSin(a, b); default: return -kCos(a, b); }
}
const AH = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01, 1.57079632679489655800], AL = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, 6.12323399573676603587e-17];
const A = [3.33333333333329318027e-01, -1.99999999998764832476e-01, 1.42857142725034663711e-01, -1.11111104054623557880e-01, 9.09088713343650656196e-02, -7.69187620504482999495e-02, 6.66107313738753120669e-02, -5.83357013379057348645e-02, 4.97687799461593236017e-02, -3.65315727442169155270e-02, 1.62858201153657823623e-02];
function atan(x) {
  if (x !== x) return x; const am = x < 0; if (am) x = -x; let k = -1; if (x > 1e18) return am ? -AH[3] : AH[3];
  if (x >= 0.4375) { if (x < 1.1875) { if (x < 0.6875) { k = 0; x = (2 * x - 1) / (2 + x); } else { k = 1; x = (x - 1) / (x + 1); } } else if (x < 2.4375) { k = 2; x = (x - 1.5) / (1 + 1.5 * x); } else { k = 3; x = -1 / x; } } else if (x < 1e-9) return am ? -x : x;
  const z = x * x, w = z * z, s = z * (A[0] + w * (A[2] + w * (A[4] + w * (A[6] + w * (A[8] + w * A[10]))))) + w * (A[1] + w * (A[3] + w * (A[5] + w * (A[7] + w * A[9]))));
  const r = k < 0 ? x - x * s : AH[k] - ((x * s - AL[k]) - x); return am ? -r : r;
}
const PI = 3.141592653589793, PIL = 1.2246467991473531772e-16, am0 = v => v === 0 && 1 / v < 0;
function atan2(y, x) {
  if (x !== x || y !== y) return NaN; if (y === 0) return x > 0 || (x === 0 && !am0(x)) ? y : am0(y) ? -PI : PI; if (x === 0) return y > 0 ? AH[3] : -AH[3];
  if (x === Infinity || x === -Infinity) { const g = y === Infinity || y === -Infinity ? (x > 0 ? PI / 4 : 3 * PI / 4) : x > 0 ? 0 : PI; return y < 0 ? -g : g; } if (y === Infinity || y === -Infinity) return y > 0 ? AH[3] : -AH[3];
  const z = atan((y < 0 ? -y : y) / (x < 0 ? -x : x)); if (x > 0) return y < 0 ? -z : z; const r = PI - (z - PIL); return y < 0 ? -r : r;
}
const asin = x => x > 1 || x < -1 || x !== x ? NaN : x === 1 ? AH[3] : x === -1 ? -AH[3] : atan2(x, Math.sqrt((1 - x) * (1 + x)));
/** Các hàm đã thay. Trong js/sim chỉ được dùng những hàm này và các hàm vốn đã chắc chắn (max, min, abs, sqrt, floor, ceil, round, sign, trunc, imul) */
export const CHAC = { sin: x => lg(+x, 0), cos: x => lg(+x, 1), tan: x => lg(+x, 0) / lg(+x, 1), atan: x => atan(+x), atan2: (y, x) => atan2(+y, +x), asin: x => asin(+x), acos: x => x > 1 || x < -1 || x !== x ? NaN : atan2(Math.sqrt((1 - x) * (1 + x)), +x), hypot: (...a) => { let s = 0; for (const v of a) s += v * v; return Math.sqrt(s); } };
export const GOC = {}; for (const k in CHAC) { GOC[k] = Math[k]; Math[k] = CHAC[k]; }
