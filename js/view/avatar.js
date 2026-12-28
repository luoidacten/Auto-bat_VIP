// AVATAR: 6 biến thể của một tướng, xếp theo lưới 3 cột × 2 hàng (ảnh nạp ở anh.js)
//   hàng trên: khỏe | bị thương | nguy kịch        hàng dưới: cùng ba mức máu đó nhưng đang nộ
// Chưa có ảnh vẽ thì dùng hình chụp từ mẫu 3D.
export const NGUONG = [0.6, 0.25];
export const MAT_AVATAR = ['thuong', 'met', 'nguy', 'no', 'no2', 'no3'];
/** Đang ở biến thể nào (0..5). Nộ là lúc đang tung hoặc đang hưởng chiêu cuối. */
export function bienThe(u) {
  const p = u.mau / u.mauMax, no = u.no > 0 || u.gay?.ten === 's4';
  return (p > NGUONG[0] ? 0 : p > NGUONG[1] ? 1 : 2) + (no && !u.guc ? 3 : 0);
}
export const CO = 192;
