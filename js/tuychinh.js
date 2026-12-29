// TÙY CHỈNH CỦA NGƯỜI CHƠI: chỗ, cỡ, độ mờ của nút chạm (riêng cho cầm ngang và cầm dọc) và phím bấm trên máy tính. Lưu trong trình duyệt.
const lay = (k, m) => { try { return JSON.parse(localStorage.getItem(k)) ?? m; } catch { return m; } }, cat = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* không lưu được thì thôi */ } };

// ---------- nút chạm ----------
export const TX = 60, TY = 54;                                                       // tâm nút đánh tính từ góc phải dưới
// chỗ mặc định của từng nút quanh nút đánh: [góc (độ, 180 = sang trái, 90 = lên trên), khoảng cách, cỡ]
// Xếp kiểu Liên Quân, gọn vào góc cho đỡ che sân: vòng trong là bốn chiêu ôm sát nút đánh, vòng ngoài là các nút phụ, mỗi nút nằm ở kẽ giữa hai chiêu và cách chúng 8–9 điểm
export const CHO = { s1: [188, 90, 50], s2: [151.5, 90, 50], s3: [115, 90, 50], s4: [77, 91, 54], p: [133.2, 137, 44], phep: [96.5, 138, 44], phep2: [115, 161, 44], tb: [169.8, 137, 44], tb2: [151.5, 161, 44] };
/** Mọi nút kéo được trong màn chỉnh. can tính từ góc trái dưới, còn lại từ góc phải dưới */
export const MAC_DINH = { danh: { x: TX, y: TY, co: 74 }, can: { x: 94, y: 84, co: 122 }, huy: { x: 217, y: 241, co: 50 }, khoa: { x: 26, y: 208, co: 40 }, ...Object.fromEntries(Object.entries(CHO).map(([k, [g, r, co]]) => [k, { x: TX - Math.cos(g * Math.PI / 180) * r, y: TY + Math.sin(g * Math.PI / 180) * r, co }])) };
export const TEN_NUT = { danh: 'Đánh thường', can: 'Cần chạy', huy: 'Vùng hủy chiêu', khoa: 'Ảnh địch để khóa', s1: 'Chiêu 1', s2: 'Chiêu 2', s3: 'Chiêu 3', s4: 'Chiêu cuối', p: 'Chiêu phụ', phep: 'Phép bổ trợ', phep2: 'Phép thứ hai', tb: 'Trang bị', tb2: 'Trang bị thứ hai' };
const NUT = lay('ab_nut', {});                                                       // { ngang: { s1: {x, y, k} … }, doc: {…}, mo, moCan }
const huong = () => innerWidth >= innerHeight ? 'ngang' : 'doc';
/** Một điểm trong bảng CHO bằng bao nhiêu điểm ảnh (cùng công thức với --u trong style.css) */
export const donVi = () => Math.max(0.8, Math.min(1.5, Math.min(innerWidth, innerHeight) * 0.002564));
/** Chỗ và cỡ đang dùng của một nút, luôn nằm gọn trong màn */
export function choNut(k) {
  const m = MAC_DINH[k], d = NUT[huong()]?.[k], co = m.co * (d?.k || 1), u = donVi(), n = co / 2 + 2, W = innerWidth / u, H = innerHeight / u; if (!d) return { x: m.x, y: m.y, co };
  return { x: Math.max(n, Math.min(W - n, d.x)), y: Math.max(n, Math.min(H - n, d.y)), co };
}
export const heNut = k => NUT[huong()]?.[k]?.k || 1, moNut = () => NUT.mo ?? 1, moCan = () => NUT.moCan ?? 0.42;
export function datNut(k, v) { const h = NUT[huong()] ||= {}, m = MAC_DINH[k]; h[k] = { x: m.x, y: m.y, k: 1, ...h[k], ...v }; cat('ab_nut', NUT); }
export function datMo(v, can) { NUT[can ? 'moCan' : 'mo'] = v; cat('ab_nut', NUT); }
export function xoaNut() { delete NUT[huong()]; delete NUT.mo; delete NUT.moCan; cat('ab_nut', NUT); }
export const daSuaNut = () => !!NUT[huong()] || NUT.mo !== undefined || NUT.moCan !== undefined;

// ---------- phím ----------
/** Mỗi việc có một mã gốc; người chơi gán phím nào thì phím ấy được đổi về mã gốc trước khi vào trận */
export const VIEC = [['KeyW', 'Chạy lên'], ['KeyS', 'Chạy xuống'], ['KeyA', 'Chạy trái'], ['KeyD', 'Chạy phải'], ['Danh', 'Đánh thường (thêm cho chuột trái)'], ['KeyQ', 'Chiêu 1'], ['KeyE', 'Chiêu 2'], ['KeyF', 'Chiêu 3'], ['KeyR', 'Chiêu cuối'], ['ShiftLeft', 'Chiêu phụ (thêm cho chuột phải)'], ['Space', 'Phép bổ trợ'], ['KeyC', 'Phép thứ hai'], ['Digit1', 'Trang bị, mệnh lệnh 1'], ['Digit2', 'Trang bị hai, mệnh lệnh 2'], ['Digit3', 'Mệnh lệnh 3'], ['Digit4', 'Mệnh lệnh 4'], ['KeyT', 'Khóa mục tiêu (thêm cho chuột giữa)'], ['Tab', 'Giữ để xem bảng chỉ số'], ['KeyG', 'Đổi tướng đang chỉ đạo'], ['KeyP', 'Tạm dừng']];
const GAN = lay('ab_phim', {});                                                      // mã gốc → phím đang gán
const dangGan = g => GAN[g] ?? (g === 'Danh' ? '' : g);
/** Phím vật lý → mã gốc. Phím gốc đã nhường cho việc khác thì không còn tác dụng */
export function maGoc(ma) { const g = VIEC.find(([v]) => dangGan(v) === ma); if (g) return g[0]; return VIEC.some(([v]) => v === ma) ? '' : ma; }
export const phimCua = g => dangGan(g);
const TEN_PHIM = { ShiftLeft: 'Shift', ShiftRight: 'Shift phải', ControlLeft: 'Ctrl', ControlRight: 'Ctrl phải', AltLeft: 'Alt', AltRight: 'Alt phải', Space: 'Space', Enter: 'Enter', Tab: 'Tab', CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
export const tenMa = m => !m ? '' : TEN_PHIM[m] || m.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Số ');
/** Tên phím hiện trên nút, theo mã gốc hoặc theo chữ ghi trong bộ chiêu ('Q', 'Shift') */
const TU_CHU = { Shift: 'ShiftLeft', Space: 'Space' };
export const tenPhim = g => tenMa(dangGan(TU_CHU[g] || (/^\d$/.test(g) ? 'Digit' + g : g.length === 1 ? 'Key' + g : g)));
/** Gán phím; phím đang thuộc việc khác thì hai việc đổi phím cho nhau */
export function ganPhim(g, ma) { const cu = dangGan(g), kia = VIEC.find(([v]) => v !== g && dangGan(v) === ma)?.[0]; GAN[g] = ma; if (kia) GAN[kia] = cu; cat('ab_phim', GAN); return kia; }
export function xoaPhim() { for (const k in GAN) delete GAN[k]; cat('ab_phim', GAN); }
