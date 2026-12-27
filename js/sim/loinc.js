// LÕI NÂNG CẤP của Võ Đài (THIET_KE_TONG.md mục 9). Mỗi lõi chạy bằng các móc như món đồ trong do.js.
// bac: 1 Bạc, 2 Vàng, 3 Lăng Kính. ap(u): sửa số liệu lúc dựng tướng. Cờ u.n.<id> được sim.js đọc (bamRe, bongBida, songDau, tuongVoHinh).
import { hen } from './chieuchung.js';
import { kc } from './toan.js';
export const LOI_NC = {
  chanNhe: { ten: 'Chân Nhẹ', bac: 1, hinh: '🪶', mota: '+12% tốc chạy', ap(u) { u.cs.tocChay *= 1.12; } },
  daDay: { ten: 'Da Dày', bac: 1, hinh: '🐘', mota: '+300 máu', hop: 'gan', cs: { mau: 300 } },
  moHang: { ten: 'Mở Hàng', bac: 1, hinh: '🎬', mota: '6 giây đầu vòng +20% sát thương', nhan: tr => tr.t < 6 ? 1.2 : 1 },
  hutNhe: { ten: 'Hút Nhẹ', bac: 1, hinh: '🧃', mota: '+8% hút máu từ mọi nguồn', daGay(tr, u, d, ca) { tr.hoiMau(u, ca * 0.08, true); } },
  nhanhTay: { ten: 'Nhanh Tay', bac: 1, hinh: '⏱️', mota: '+20 tăng tốc chiêu', cs: { tangToc: 20 } },
  bamRe: { ten: 'Bám Rễ', bac: 1, hinh: '🌱', mota: '+20% Kháng Đẩy, miễn nhiễm đá lở, sét, dung nham và sóng', hop: 'gan', cs: { khangDay: 0.2 } },

  vuaDi: { ten: 'Vừa Đi Vừa Chém', bac: 2, hinh: '🥢', mota: 'Đòn đánh trúng giảm 0,4 giây hồi mọi chiêu', trungDanh(tr, u) { if (u.nho.vuaDi === tr.t) return; u.nho.vuaDi = tr.t; for (const k in u.gt.chieu) if (u.hoi[k] > 0 || u.luot[k]) tr.bot(u, k, 0.4); } },
  bongBida: { ten: 'Bóng Bida', bac: 2, hinh: '🎱', mota: 'Địch bị bạn đẩy mà va vào địch khác thì cả hai choáng 0,75 giây' },
  nhaGiaKim: { ten: 'Nhà Giả Kim', bac: 2, hinh: '⚗️', mota: 'Mua đồ rẻ hơn 20%' },
  timSat: { ten: 'Tim Sắt', bac: 2, hinh: '🫀', mota: 'Dưới 30% máu thì nhận khiên 25% máu tối đa, 1 lần mỗi vòng', hop: 'gan', biTrung(tr, u) { if (u.nho.timSat || u.mau <= 0 || u.mau > u.mauMax * 0.3) return; u.nho.timSat = true; tr.taoKhien(u, 0.25 * u.mauMax, 6); tr.bao('timSat', { u: u.ben }); } },
  bomHen: { ten: 'Bom Hẹn Giờ', bac: 2, hinh: '💣', mota: 'Chiêu cuối trúng ai thì gắn bom, 2 giây sau nổ 8% máu tối đa', trungChieu(tr, u, d, k) {
    if (k !== 's4') return; const m = u.soChieu + ':' + d.ben, B = u.nho.bomHen ??= new Set(); if (B.has(m)) return; B.add(m); tr.bao('bomGan', { u: d.ben, giay: 2 });
    hen(tr, u, 2, t => { if (d.mau <= 0) return; t.bao('bomNo', { u: d.ben, x: d.x, z: d.z }); t.satThuong(u, d, 0.08 * d.mauMax, 'phep', { chieu: 'mon' }); });
  } },
  dongLong: { ten: 'Đồng Lòng', bac: 2, hinh: '🤝', mota: 'Đứng gần đồng đội trong 4 đv thì cả hai +12% sát thương', buoc(tr, u) { for (const b of tr.bans(u)) if (kc(u, b) <= 4) u.dongLong = b.dongLong = tr.t; } },

  khongLo: { ten: 'Khổng Lồ', bac: 3, hinh: '🗿', mota: 'To gấp 1,4 lần, +35% máu, +30% Kháng Đẩy', hop: 'gan', ap(u) { u.mauMax = Math.round(u.mauMax * 1.35); u.mau = u.mauMax; u.khangDay += 0.3; u.r = 0.66; u.co = 1.4; } },
  songDau: { ten: 'Song Đấu', bac: 3, hinh: '👯', mota: 'S1 tự ra hai lần, lần hai 60% sát thương' },
  tuongVoHinh: { ten: 'Tường Vô Hình', bac: 3, hinh: '🧱', mota: 'Đẩy địch từ 2 đv trở lên thì tính như đập tường' },
  batTuDieu: { ten: 'Bất Tử Điểu', bac: 3, hinh: '🐦‍🔥', mota: 'Đòn chí tử thì hồi sinh với 35% máu, 1 lần mỗi 2 vòng',
    chet(tr, u) { const n = u.nhoTran, v = n.vong || 0; if (u.nho.btd || (n.btdVong !== undefined && v - n.btdVong < 2)) return false; n.btdVong = v; u.nho.btd = 1; return true; },
    buoc(tr, u) { if (u.nho.btd !== 1) return; u.nho.btd = 2; tr.giaiKC(u); u.dots = {}; u.mau = Math.max(u.mau, 0.35 * u.mauMax); u.mienST = Math.max(u.mienST, 1); tr.bao('btDieu', { u: u.ben, x: u.x, z: u.z }); } },
  haiPhep: { ten: 'Hai Phép', bac: 3, hinh: '🪄', mota: 'Mang thêm 1 phép bổ trợ' },
  haiBaoVat: { ten: 'Hai Bảo Vật', bac: 3, hinh: '🧰', mota: 'Mang thêm 1 trang bị kích hoạt' },
};
export const TEN_BAC = { 1: 'Bạc', 2: 'Vàng', 3: 'Lăng Kính' };
