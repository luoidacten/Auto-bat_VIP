// ĐIỆN THOẠI LUÔN CHƠI NGANG. Chạm lần đầu thì mở toàn màn hình rồi khóa ngang. Máy nào không cho (iPhone, trang nhúng) mà đang cầm dọc
// thì tự xoay cả khung game 90 độ: mọi chỗ khác trong game cứ hỏi innerWidth, clientX, getBoundingClientRect như thường, file này đổi hộ.
// Phải là import đầu tiên của main.js, để các chỗ nghe 'resize' chạy sau khi đã xoay xong.
const CHAM = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1 && /Android|iPhone|iPad|Mobile/.test(navigator.userAgent), goc = (o, k) => Object.getOwnPropertyDescriptor(o, k)?.get;
const LAY_W = goc(window, 'innerWidth'), LAY_H = goc(window, 'innerHeight'), that = { w: () => LAY_W ? LAY_W.call(window) : document.documentElement.clientWidth, h: () => LAY_H ? LAY_H.call(window) : document.documentElement.clientHeight };
let xoay = false, tat = false, css = null; export const dangXoay = () => xoay;
if (CHAM && LAY_W) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, get: () => xoay ? that.h() : that.w() }); Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => xoay ? that.w() : that.h() });
  // khung xoay theo chiều kim đồng hồ: điểm (x, y) của game nằm ở (rộng thật − y, x) trên màn
  const X = goc(MouseEvent.prototype, 'clientX'), Y = goc(MouseEvent.prototype, 'clientY'), P = window.PointerEvent?.prototype;
  for (const O of [MouseEvent.prototype, P && goc(P, 'clientX') ? P : null]) if (O) { const x = goc(O, 'clientX') || X, y = goc(O, 'clientY') || Y; Object.defineProperty(O, 'clientX', { configurable: true, get() { return xoay ? y.call(this) : x.call(this); } }); Object.defineProperty(O, 'clientY', { configurable: true, get() { return xoay ? that.w() - x.call(this) : y.call(this); } }); }
  const R = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { const r = R.call(this); return xoay ? new DOMRect(r.top, that.w() - r.right, r.height, r.width) : r; };
}
/** Bản CSS cho khung đã xoay: vw, vh đổi chỗ, các điều kiện @media tính theo khung ngang, mép tai thỏ đổi bên */
async function cssXoay() {
  if (css !== null) return css; css = ''; const L = document.querySelector('link[rel=stylesheet]'); let s = await (await fetch(L.href)).text();
  const W = Math.max(that.w(), that.h()), H = Math.min(that.w(), that.h()), px = { 'max-width': v => W <= v, 'min-width': v => W >= v, 'max-height': v => H <= v, 'min-height': v => H >= v };
  s = s.replace(/@media([^{]*)\{/g, (m, dk) => /prefers/.test(dk) ? m : `@media ${dk.split(',').some(p => [...p.matchAll(/\(([\w-]+):([^)]+)\)/g)].every(([, k, v]) => k === 'orientation' ? v.trim() === 'landscape' : k === 'min-aspect-ratio' ? W / H >= v.split('/')[0] / v.split('/')[1] : px[k] ? px[k](parseFloat(v)) : true)) ? 'all' : 'not all'}{`);
  s = s.replace(/([\d.])(d?v[hw])\b/g, (m, a, k) => a + (k.endsWith('h') ? 'vw' : k === 'vw' ? 'dvh' : 'vh')).replace(/safe-area-inset-(top|right|bottom|left)/g, (m, k) => 'safe-area-inset-' + { top: 'right', right: 'bottom', bottom: 'left', left: 'top' }[k]).replace(/touch-action:pan-[xy]/g, 'touch-action:pan-x pan-y').replace(/url\((?!["']?(?:data:|https?:|\/))["']?([^"')]+)["']?\)/g, (m, u) => `url("${new URL(u, L.href)}")`);
  return css = s + 'html{overflow:hidden}body{position:fixed!important;left:0;top:0;width:100dvh!important;height:100vw!important;transform-origin:0 0;transform:translateX(100vw) rotate(90deg)}#ngang{display:none!important}';
}
const dangGo = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
/** Đang cầm dọc thì xoay khung, đã nằm ngang thì trả lại. Bàn phím đang mở làm màn thấp đi, lúc đó giữ nguyên */
async function xem() {
  if (!CHAM || !LAY_W || (dangGo() && document.getElementById('cssxoay'))) return; const can = !tat && that.h() > that.w(), L = document.querySelector('link[rel=stylesheet]'); let S = document.getElementById('cssxoay');
  if (can && !S) { const s = await cssXoay(); if (!s || document.getElementById('cssxoay')) return; S = document.createElement('style'); S.id = 'cssxoay'; S.textContent = s; document.head.append(S); }
  if (S) S.media = can ? 'all' : 'not all'; if (L) L.media = can ? 'not all' : 'all'; if (can !== xoay) { xoay = can; document.documentElement.classList.toggle('xoay', xoay); dispatchEvent(new Event('resize')); }
}
/** Người chơi tắt tự xoay trong Cài đặt */
export function datTuNgang(b) { tat = !b; xem(); }
/** Toàn màn hình và khóa ngang. Trình duyệt chỉ cho làm khi vừa có người chạm */
export async function toanManHinh() {
  const E = document.documentElement; if (!CHAM || tat) return; try { if (!document.fullscreenElement && !document.webkitFullscreenElement) await (E.requestFullscreen ? E.requestFullscreen({ navigationUI: 'hide' }) : E.webkitRequestFullscreen?.()); } catch { /* máy không cho */ }
  try { await screen.orientation.lock('landscape'); } catch { /* máy không cho: đã có khung tự xoay */ }
}
if (CHAM) {
  addEventListener('resize', e => { if (e.isTrusted) xem(); }); document.addEventListener('focusout', () => setTimeout(xem, 300)); screen.orientation?.addEventListener?.('change', () => setTimeout(xem, 60)); xem();
  let lan = 0; const dau = () => { if (lan++) return; toanManHinh(); }; document.addEventListener('pointerup', dau, { capture: true }); document.addEventListener('click', dau, { capture: true });
}
