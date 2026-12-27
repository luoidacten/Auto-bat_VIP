// AVATAR 2D: mỗi tướng một tấm ảnh lưới 3 cột × 2 hàng, đặt ở anh/avatar/<id>.png
//   hàng trên: khỏe | bị thương | nguy kịch        hàng dưới: cùng ba mức máu đó nhưng đang nộ
// Chưa có ảnh thì dùng tạm hình chụp từ mẫu 3D.
export const NGUONG = [0.6, 0.25];
export const MAT_AVATAR = ['thuong', 'met', 'nguy', 'no', 'no2', 'no3'];
/** Đang ở biến thể nào (0..5). Nộ là lúc đang tung hoặc đang hưởng chiêu cuối. */
export function bienThe(u) {
  const p = u.mau / u.mauMax, no = u.no > 0 || u.gay?.ten === 's4';
  return (p > NGUONG[0] ? 0 : p > NGUONG[1] ? 1 : 2) + (no && !u.guc ? 3 : 0);
}
export const CO = 192;
/** Trả về 6 canvas cắt từ ảnh lưới, hoặc null nếu chưa có ảnh. */
export const CO_ANH = [];      // tên tướng đã có ảnh 2D được duyệt; chưa có thì dùng hình chụp từ mẫu 3D
export async function taiAvatar(id) {
  if (!CO_ANH.includes(id)) return null;
  const i = new Image(); i.src = `anh/avatar/${id}.png`; try { await i.decode(); } catch { return null; }
  const w = i.naturalWidth / 3, h = i.naturalHeight / 2, c = Math.min(w, h);
  return Array.from({ length: 6 }, (_, k) => { const v = document.createElement('canvas'); v.width = v.height = CO; const g = v.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, (k % 3) * w + (w - c) / 2, Math.floor(k / 3) * h + (h - c) / 2, c, c, 0, 0, CO, CO); return v; });
}
