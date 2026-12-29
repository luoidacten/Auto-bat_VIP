// ĐỒ, PHÉP BỔ TRỢ, NHÁNH TIẾN HÓA, LỐI ĐÁNH, MỆNH LỆNH. Số lấy từ THIET_KE_TONG.md mục 5–7 và 6_TUONG_MAU.md.
// Nội tại viết ngay cạnh món đồ. tr: trận, u: người mang, d: địch.
//   danh(tr,u,d,o): trước khi tính một đòn đánh thường, sửa o.st / o.xuyen   trungDanh(tr,u,d,st): đòn đánh vừa trúng
//   trungChieu(tr,u,d,k,st): chiêu vừa trúng    biDanh(tr,u,tu,st): vừa bị đánh thường    buoc(tr,u,dt): mỗi bước
//   dungChieu(tr,u,k): vừa ra chiêu             dung(tr,u,d,ngam): bấm trang bị kích hoạt, trả về false nếu chưa bấm được
import { LUAT } from './data.js';
import { MON_MOI, HINH_MOI } from './domoi.js';
const kc = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), goc = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const nho = u => u.nho;                                      // chỗ ghi nhớ riêng của từng món, đầu hiệp về rỗng

export const MON = {
  // giày
  giayCuongNo: { ten: 'Giày Cuồng Nộ', gia: 1100, loai: 'giay', cs: { tocChay: 0.35, tocDanhPt: 0.3 } },
  giayPhapSu: { ten: 'Giày Pháp Sư', gia: 1100, loai: 'giay', cs: { tocChay: 0.35, xuyenPhepSo: 15 } },
  giayThep: { ten: 'Giày Thép', gia: 1100, loai: 'giay', cs: { tocChay: 0.35, giap: 25, giamDanh: 0.1 } },
  giayThuyNgan: { ten: 'Giày Thủy Ngân', gia: 1100, loai: 'giay', cs: { tocChay: 0.35, khang: 25, khangHU: 0.25 } },
  giayDinh: { ten: 'Giày Đinh', gia: 1100, loai: 'giay', cs: { tocChay: 0.35, khangDay: 0.15 }, mota: 'Đập tường choáng ngắn hơn 40%' },
  // đấu sĩ, sát thủ
  riuDoTe: { ten: 'Rìu Đồ Tể', gia: 2900, loai: 'vl', nhom: 'phaGiap', cs: { smvl: 35, mau: 300 }, mota: 'Đánh trúng: giảm 4% giáp địch, tối đa 6 lần, 6s', trungDanh(tr, u, d) { d.giamGiap = { n: Math.min(6, (d.giamGiap?.n || 0) + 1), t: 6 }; } },
  kiemSongSinh: { ten: 'Kiếm Song Sinh', gia: 2900, loai: 'vl', nhom: 'donKe', cs: { smvl: 35, tangToc: 15 }, mota: 'Dùng chiêu xong, đòn đánh kế +60% SMVL', dungChieu(tr, u) { nho(u).songSinh = true; }, danh(tr, u, d, o) { if (nho(u).songSinh) { o.st += 0.6 * u.cs.smvl; nho(u).songSinh = false; tr.kich(u, 'kiemSongSinh'); } } },
  huyetKiem: { ten: 'Huyết Kiếm', gia: 3000, loai: 'vl', cs: { smvl: 40, hutMau: 0.15 }, mota: 'Hút máu dư thành khiên, tối đa 200 +4% máu tối đa', hoiDu(tr, u, v) { tr.gopKhien(u, 'huyet', v, 200 + 0.04 * u.mauMax, 999); } },
  daoGam: { ten: 'Dao Găm Bóng Đêm', gia: 2800, loai: 'vl', cs: { smvl: 45, xuyenGiapSo: 15 }, mota: 'Đứng yên hoặc tàng hình quá 1.5s: đòn kế +70 +8/cấp', buoc(tr, u, dt) { const n = nho(u); n.yen = u.vx || u.vz ? 0 : (n.yen || 0) + dt; if (n.yen > 1.5) n.dao = true; }, danh(tr, u, d, o) { if (nho(u).dao) { o.st += 70 + 8 * u.cap; nho(u).dao = false; tr.kich(u, 'daoGam'); nho(u).yen = 0; } } },
  chuyPhaThanh: { ten: 'Chùy Phá Thành', gia: 2800, loai: 'vl', cs: { smvl: 30, mau: 250 }, mota: 'Chiêu của bạn làm địch đập tường: thêm 6% máu tối đa', dapTuong(tr, u, d) { tr.kich(u, 'chuyPhaThanh'); tr.satThuong(u, d, 0.06 * d.mauMax, 'vl', { chieu: 'mon' }); } },
  luoiHai: { ten: 'Lưỡi Hái Tàn Cuộc', gia: 3000, loai: 'vl', cs: { smvl: 45, tangToc: 10 }, mota: 'Địch dưới 35% máu: +12% sát thương', nhan(tr, u, d) { return d.mau < d.mauMax * 0.35 ? 1.12 : 1; } },
  // xạ thủ
  voCuc: { ten: 'Vô Cực Cung', gia: 3200, loai: 'xa', cs: { smvl: 50, chiMang: 0.25, satChi: 0.25 }, mota: 'Chí mạng ×2' },
  noGio: { ten: 'Nỏ Gió', gia: 2700, loai: 'xa', cs: { tocDanhPt: 0.35, chiMang: 0.2 }, mota: 'Cứ 3 đòn: đòn thứ ba thêm 50 +6/cấp phép', trungDanh(tr, u, d) { const n = nho(u); n.gio = (n.gio || 0) + 1; if (n.gio >= 3) { n.gio = 0; tr.kich(u, 'noGio'); tr.satThuong(u, d, 50 + 6 * u.cap, 'phep', { chieu: 'mon' }); } } },
  dietKhongLo: { ten: 'Cung Diệt Khổng Lồ', gia: 2900, loai: 'xa', cs: { smvl: 35, tocDanhPt: 0.2 }, mota: 'Đánh thường thêm 4% máu hiện tại của địch', danh(tr, u, d, o) { o.st += 0.04 * d.mau; } },
  xuyenTam: { ten: 'Tên Xuyên Tâm', gia: 3000, loai: 'xa', cs: { smvl: 35, chiMang: 0.2, xuyenGiap: 0.3 }, mota: '+30% xuyên giáp' },
  // pháp sư
  muDaiPhap: { ten: 'Mũ Đại Pháp', gia: 3300, loai: 'phep', cs: { smpt: 110, smptPt: 0.2 }, mota: 'Tổng SMPT +20%' },
  hukhong: { ten: 'Quyền Trượng Hư Không', gia: 2900, loai: 'phep', cs: { smpt: 75, xuyenPhep: 0.35 }, mota: '+35% xuyên phép' },
  matNa: { ten: 'Mặt Nạ Tro Tàn', gia: 2800, loai: 'phep', cs: { smpt: 65, mau: 300 }, mota: 'Chiêu đốt 1.5% máu tối đa mỗi giây, 3s', trungChieu(tr, u, d) { tr.dot(u, d, 'matNa', 0.015 * d.mauMax, 3, 'phep'); } },
  truongBang: { ten: 'Trượng Băng', gia: 2700, loai: 'phep', cs: { smpt: 65, mau: 300 }, mota: 'Chiêu làm chậm 25% trong 1s', trungChieu(tr, u, d) { tr.lamCham(d, 0.25, 1); } },
  tiengVong: { ten: 'Tiếng Vọng', gia: 2800, loai: 'phep', cs: { smpt: 75, tangToc: 20 }, mota: 'Mỗi 8s: chiêu trúng nổ thêm 70 +25% SMPT', trungChieu(tr, u, d) { if (tr.t < (nho(u).vong || 0)) return; nho(u).vong = tr.t + 8; tr.kich(u, 'tiengVong'); tr.satThuong(u, d, 70 + 0.25 * u.cs.smpt, 'phep', { chieu: 'mon' }); } },
  tramSao: { ten: 'Trâm Sao', gia: 2700, loai: 'phep', cs: { smpt: 70, tangToc: 15 }, mota: 'Hồi 60% mana đã tốn khi chiêu trúng', trungChieu(tr, u, d, k) { const n = nho(u); if (n.tram === u.soChieu) return; n.tram = u.soChieu; u.mana = Math.min(u.manaMax, u.mana + 0.6 * (u.heMana || 1) * (u.gt.chieu[k]?.manaTram ?? u.gt.chieu[k]?.mana ?? 0)); } },
  // đỡ đòn
  giapGai: { ten: 'Giáp Gai', gia: 2600, loai: 'thu', cs: { mau: 300, giap: 60 }, mota: 'Bị đánh thường: phản 15 +12% giáp phép, giảm 40% hồi máu kẻ đánh', biDanh(tr, u, tu) { tr.satThuong(u, tu, 15 + 0.12 * u.cs.giap, 'phep', { chieu: 'mon' }); tr.giamHoiMau(tu, 0.4, 3); } },
  aoTinhLinh: { ten: 'Áo Choàng Tinh Linh', gia: 2700, loai: 'thu', cs: { mau: 400, khang: 55, nhanHoi: 0.2 }, mota: 'Hồi máu và khiên nhận +20%' },
  traiTimNui: { ten: 'Trái Tim Núi', gia: 3000, loai: 'thu', cs: { mau: 700 }, mota: '5s không bị đánh: hồi 3% máu mỗi giây', buoc(tr, u, dt) { if (tr.t - u.biDanhLuc > 5) tr.hoiMau(u, 0.03 * u.mauMax * dt, true); } },
  aoLua: { ten: 'Áo Choàng Lửa', gia: 2700, loai: 'thu', cs: { mau: 400, giap: 45 }, mota: 'Đốt quanh người 20 +2/cấp phép mỗi giây', buoc(tr, u, dt) { const n = nho(u), ds = tr.dichs(u).filter(d => kc(u, d) - d.r <= 2.2); if (!ds.length) return; n.aoLua = (n.aoLua || 0) + dt; if (n.aoLua >= 0.5) { n.aoLua = 0; for (const d of ds) tr.satThuong(u, d, (20 + 2 * u.cap) / 2, 'phep', { chieu: 'mon' }); } } },
  khienPhuThuy: { ten: 'Khiên Phù Thủy', gia: 2700, loai: 'thu', cs: { mau: 350, khang: 45 }, mota: 'Mỗi 25s chặn 1 chiêu' },
  banThach: { ten: 'Đai Bàn Thạch', gia: 2700, loai: 'thu', cs: { mau: 350, giap: 30, khang: 30, khangDay: 0.2 }, mota: '+20% Kháng Đẩy; bị đẩy thì nhận khiên 100 +15/cấp +3% máu tối đa', biDay(tr, u) { tr.kich(u, 'banThach'); tr.taoKhien(u, 100 + 15 * u.cap + 0.03 * u.mauMax, 3, true); } },
  // trang bị kích hoạt
  dongHoCat: { ten: 'Đồng Hồ Cát', gia: 2600, loai: 'tb', hoi: 60, cs: { smpt: 60, giap: 35 }, mota: 'Bấm: hóa vàng 2s, không nhận sát thương, không bị đẩy', dung(tr, u) { tr.ngat(u, 'tb'); u.hoaVang = 2; } },
  guomTanBao: { ten: 'Gươm Tàn Bạo', gia: 2600, loai: 'tb', hoi: 30, cs: { smvl: 35, tocDanhPt: 0.2 }, mota: 'Bấm: chém 12% máu tối đa địch trong 4 đv, cướp 25% tốc chạy 2s', dung(tr, u, d) { if (kc(u, d) - d.r > 4 || d.mau <= 0) return false; tr.satThuong(u, d, 0.12 * d.mauMax, 'vl', { chieu: 'tb', huong: goc(u, d) }); tr.lamCham(d, 0.25, 2); u.nhanh.push({ m: 0.25, t: 2 }); } },
  daiTenLua: { ten: 'Đai Tên Lửa', gia: 2600, loai: 'tb', hoi: 25, cs: { smpt: 60, mau: 250 }, mota: 'Bấm: lướt 3 đv, bắn 5 tia lửa, tổng 120 +30% SMPT', dung(tr, u, d, g) { tr.luot(u, g, 3); if (kc(u, d) < 5.5) tr.satThuong(u, d, 120 + 0.3 * u.cs.smpt, 'phep', { chieu: 'tb', huong: goc(u, d) }); } },
  riuLoc: { ten: 'Rìu Lốc', gia: 2600, loai: 'tb', hoi: 12, cs: { smvl: 35, mau: 300 }, mota: 'Bấm: xoay rìu 2.2 đv, 90% SMVL, hồi 15% máu đã mất', dung(tr, u, d) { if (kc(u, d) - d.r <= 2.2) tr.satThuong(u, d, 0.9 * u.cs.smvl, 'vl', { chieu: 'tb', huong: goc(u, d) }); tr.hoiMau(u, 0.15 * (u.mauMax - u.mau), false, true); } },
  gangTu: { ten: 'Găng Từ Trường', gia: 2600, loai: 'tb', hoi: 30, cs: { mau: 350, giap: 40 }, mota: 'Bấm: kéo địch trong 5 đv lại 2.5 đv', dung(tr, u, d) { const k = kc(u, d); if (k - d.r > 5 || d.mau <= 0) return false; tr.day(d, goc(d, u), Math.min(2.5, Math.max(0.2, k - 1)), u); } },
  loiNguyen: { ten: 'Lời Nguyện', gia: 2600, loai: 'tb', hoi: 45, cs: { mau: 350, tangToc: 20 }, mota: 'Bấm: hồi 100 +15/cấp +7% máu tối đa. Võ Đài: cả đồng đội trong 5 đv', dung(tr, u) { for (const b of [u, ...tr.bans(u).filter(b => kc(u, b) <= 5)]) tr.hoiMau(b, 100 + 15 * u.cap + 0.07 * b.mauMax, false, true); } },
  khanThuyNgan: { ten: 'Khăn Thủy Ngân', gia: 2600, loai: 'tb', hoi: 45, khiChoang: true, cs: { smvl: 35, khang: 40 }, mota: 'Bấm được cả khi choáng: xóa mọi khống chế', dung(tr, u) { tr.giaiKC(u); } },
  phongThan: { ten: 'Cung Phong Thần', gia: 2600, loai: 'tb', hoi: 40, cs: { smvl: 30, chiMang: 0.2 }, mota: 'Bấm: lướt 3 đv rồi bắn 3 mũi tên, mỗi mũi 60% SMVL', dung(tr, u, d, g) { tr.luot(u, g, 3); for (let i = 0; i < 3; i++) tr.banTen(u, { loai: 'tb', huong: goc(u, d) + (i - 1) * 0.06, toc: 22 - i * 2, dai: 9, rong: 0.16, st: 0.6 * u.cs.smvl }); } },
  ...MON_MOI,
};
export const LOAI_MON = { giay: 'Giày', xa: 'Xạ thủ VL', xaPT: 'Xạ thủ PT', vl: 'Đấu sĩ VL', dauPT: 'Đấu sĩ PT', sat: 'Sát thủ VL', satPT: 'Sát thủ PT', phep: 'Pháp sư', buff: 'SP Buff', thu: 'SP Tank', tich: 'Tích số', song: 'Sinh tồn', tb: 'Kích hoạt' };
/** Mỗi nhóm chỉ mang được một món */
export const NHOM_MON = { donKe: 'đòn kế sau chiêu', tichTran: 'tích theo trận', giuMang: 'giữ mạng', phaGiap: 'phá giáp' };
const TEN_CS = { smvl: 'SMVL', smpt: 'SMPT', mau: 'máu', giap: 'giáp', khang: 'kháng phép', tangToc: 'tăng tốc chiêu', mana: 'mana', tocChay: 'tốc chạy', xuyenGiapSo: 'xuyên giáp', xuyenPhepSo: 'xuyên phép' }, PT = { tocDanhPt: 'tốc đánh', chiMang: 'chí mạng', hutMau: 'hút máu', hutPhep: 'hút máu phép', khangHU: 'kháng hiệu ứng', khangDay: 'kháng đẩy' };
export const moTaChiSo = cs => Object.entries(cs).map(([k, v]) => TEN_CS[k] ? `+${String(v).replace('.', ',')} ${TEN_CS[k]}` : PT[k] ? `+${Math.round(v * 100)}% ${PT[k]}` : k === 'giamDanh' ? '−10% sát thương đánh thường nhận' : '').filter(Boolean).join(', ');

export const PHEP = {
  tocBien: { ten: 'Tốc Biến', hoi: 60, khiBay: true, mota: 'Dịch chuyển 4 đv, dùng được khi đang bị đẩy bay', dung(tr, u, d, g) { if (tr.ngoai(u)) g = Math.atan2(-u.x, -u.z); u.bay = null; tr.luot(u, g, 4, true); } },
  neo: { ten: 'Neo Trọng Lực', hoi: 40, khiBay: true, mota: '1,5s không thể bị đẩy, kéo hay hất tung', dung(tr, u) { u.neo = 1.5; if (u.bay) { if (Math.abs(u.x) > tr.bien.w + 2 || Math.abs(u.z) > tr.bien.h + 2) return false; u.bay = null; tr.nhich(u, 0, 0); tr.bao('dungBay', { u: u.ben }); } } },
  hoiMau: { ten: 'Hồi Máu', hoi: 60, mota: 'Hồi 15% máu tối đa, +30% tốc chạy 1s', dung(tr, u) { tr.hoiMau(u, 0.15 * u.mauMax, false, true); u.nhanh.push({ m: 0.3, t: 1 }); } },
  laChan: { ten: 'Lá Chắn', hoi: 45, mota: 'Khiên 150 +20/cấp +7% máu tối đa trong 2,5s', dung(tr, u) { tr.taoKhien(u, 150 + 20 * u.cap + 0.07 * u.mauMax, 2.5, true); } },
  thieuDot: { ten: 'Thiêu Đốt', hoi: 50, tam: 6, mota: '80 +20/cấp sát thương chuẩn trong 5s, giảm 40% hồi máu', dung(tr, u, d) { if (kc(u, d) > 6.5 || d.mau <= 0) return false; tr.dot(u, d, 'thieu', (80 + 20 * u.cap) / 5, 5, 'chuan'); tr.giamHoiMau(d, 0.4, 5); } },
  kietSuc: { ten: 'Kiệt Sức', hoi: 50, tam: 6, mota: '2,5s địch chậm 30% và gây ít hơn 35% sát thương', dung(tr, u, d) { if (kc(u, d) > 6.5 || d.mau <= 0) return false; tr.lamCham(d, 0.3, 2.5); d.kiet = 2.5; } },
  thanhTay: { ten: 'Thanh Tẩy', hoi: 50, khiChoang: true, mota: 'Xóa khống chế, 1s kế miễn khống chế', dung(tr, u) { tr.giaiKC(u); u.mienKC = 1; } },
  xungLuc: { ten: 'Sóng Xung Lực', hoi: 40, mota: 'Đẩy địch trong 3 đv ra 3 đv', tam: 3, dung(tr, u) { for (const d of tr.dichs(u)) if (kc(u, d) - d.r <= 3 && d.mau > 0) tr.day(d, goc(u, d), 3, u); } },
};

// Nhánh tiến hóa: ap(u) sửa số liệu riêng của tướng đó (u.gt đã là bản sao); cờ u.n.<id> được sim.js đọc
export const NHANH = {
  valerius: {
    3: [{ id: 'phanXa', ten: 'Phản Xạ Binh Nghiệp', mota: 'Khiên đỡ được đòn thì S1, S2 giảm 1s hồi' }, { id: 'xungKich', ten: 'Xung Kích', mota: '+20% tốc chạy khi tiến về phía địch' }, { id: 'khienGai', ten: 'Khiên Gai', mota: 'Đang giơ khiên thì phản 40% sát thương đã chặn' }],
    6: [{ id: 'khienHuc', ten: 'Khiên Húc Phá Trận', mota: 'S1 thành lướt húc 4 đv, đẩy 1,6 đv', ap(u) { Object.assign(u.gt.chieu.s1, { kieu: 'hucLao', dai: 4, rong: 0.55, toc: 16, day: 1.6, goc: 0, tam: 0 }); } }, { id: 'khienPhan', ten: 'Khiên Phản Kích', mota: 'Cú húc cộng 30% sát thương đã chặn' }, { id: 'hoVe', ten: 'Hộ Vệ', mota: 'Đồng minh sau lưng 3 đv nhận ít hơn 15% sát thương', chiVoDai: true }],
    9: [{ id: 'apChe', ten: 'Áp Chế Tuyệt Đối', mota: 'Cú húc đẩy thêm 1,5 đv, đập tường thì câm lặng thêm 1,5s', ap(u) { if (u.gt.chieu.s3.day) u.gt.chieu.s3.day += 1.5; } }, { id: 'batKhuat', ten: 'Bất Khuất', mota: 'Dưới 25% máu nhận khiên 150 +20/cấp +6% máu tối đa (hồi 45s)' }, { id: 'chienY', ten: 'Chiến Ý', mota: 'Trong chiêu cuối, đòn đánh choáng 0,4s (mỗi 1,5s)' }],
    12: [{ id: 'diaChan', ten: 'Địa Chấn', mota: 'Chiêu phụ nện khiên, vết nứt 4,5 đv hất tung 0,75s', ap(u) { Object.assign(u.gt.chieu.p, { kieu: 'diaChan', tung: 0.25, dai: 4.5, rong: 0.6, tuThan: false, tam: 0 }); } }, { id: 'dauSi', ten: 'Đấu Sĩ Trảm Sát', mota: 'Vứt khiên, kiếm hai tay: +25% tốc đánh, +15% sát thương; S3 thành lướt chém 4 đv, mất giảm sát thương', ap(u) { u.gt.noiTai.giam = 0; Object.assign(u.gt.chieu.s3, { kieu: 'hucLao', dai: 4, rong: 0.6, toc: 18, tung: 0.12, day: 0, choang: 0, goc: 0 }); delete u.gt.chieu.s3.huc; } }, { id: 'yChi', ten: 'Ý Chí Bất Diệt', mota: 'Đòn chí tử thì giữ 1 máu, miễn sát thương 1s (1 lần mỗi hiệp)' }],
  },
  elara: {
    3: [{ id: 'boPhap', ten: 'Bộ Pháp Tinh Linh', mota: 'Tốc chạy khi chạy ra xa địch tăng từ 20% lên 35%', ap(u) { u.gt.noiTai.nhanhLui = 0.35; } }, { id: 'ungNhan', ten: 'Ưng Nhãn', mota: '+0,6 tầm đánh', ap(u) { u.cs.tam += 0.6; } }, { id: 'thanToc', ten: 'Thần Tốc', mota: 'S1 bắn 4 mũi', ap(u) { u.gt.chieu.s1.so = 4; } }],
    6: [{ id: 'bangVinh', ten: 'Băng Vĩnh Cửu', mota: 'S3 chậm 60% trong 2s', ap(u) { Object.assign(u.gt.chieu.s3, { cham: 0.6, chamGiay: 2 }); } }, { id: 'xuyenPha', ten: 'Xuyên Phá', mota: 'S2 chưa kéo đầy cũng xuyên tường, sát thương +12%', ap(u) { const c = u.gt.chieu.s2; c.xuyenCot = true; c.st = c.st.map(x => x * 1.12); c.smvl = (c.smvl || 0) * 1.12; } }, { id: 'thuanPhong', ten: 'Thuận Phong', mota: 'S3 hồi lại S1' }],
    9: [{ id: 'laRoi', ten: 'Lá Rơi', mota: 'Lượt né hồi sau 7s thay vì 10s, né xong +25% tốc chạy 1,5s', ap(u) { u.gt.noiTai.neHoi = 7; } }, { id: 'trungKhi', ten: 'Tiễn Trùng Khí', mota: 'Sau S1 bắn thêm mũi gió 60% SMVL, đẩy 2 đv' }, { id: 'duMuc', ten: 'Du Mục', mota: 'Tích S2 không bị chậm', ap(u) { u.gt.chieu.s2.cham = 0; } }],
    12: [{ id: 'huKhong', ten: 'Mũi Tên Hư Không', mota: 'S2 tích đầy hút địch trong 2,5 đv về đường bay' }, { id: 'muaBang', ten: 'Mưa Băng', mota: 'S3 để vùng mưa 3 đv, chậm 50% 2,5s' }, { id: 'khongLoi', ten: 'Không Lối Thoát', mota: 'Nhắm Chuẩn kéo dài 6s thay vì 4s, đòn thường lên kẻ bị nhắm xuyên cột', ap(u) { u.gt.noiTai.nham.giay = 6; } }],
  },
};

export const LOI_DANH = {
  canBang: { ten: 'Cân bằng', mota: 'Đổi chiêu khi có lợi' }, laoVao: { ten: 'Lao vào', mota: 'Rút ngắn khoảng cách, xả chiêu sớm' }, thaDieu: { ten: 'Thả diều', mota: 'Giữ mép tầm đánh, vừa lùi vừa bắn' },
  rinhRap: { ten: 'Rình rập', mota: 'Chờ địch dùng chiêu thủ hoặc chiêu né rồi mới vào' }, sanMep: { ten: 'Săn mép', mota: 'Đứng phía trong, tìm góc đẩy địch vào tường' }, vaoRut: { ten: 'Vào – Rút – Vào lại', mota: 'Tung hết chiêu thì rút ra ngoài, chờ hồi rồi vào đợt nữa' },
};
export const LENH = {
  tatTay: { ten: 'Tất tay!', hinh: '📣', giay: 4, mota: '4s chỉ tiến và xả chiêu, không né' }, rutLui: { ten: 'Rút lui!', hinh: '🏃', giay: 3, mota: '3s chạy ra xa, giữ chiêu' }, giuCuoi: { ten: 'Giữ chiêu cuối!', hinh: '✋', giay: 999, mota: 'Khóa chiêu cuối tới khi bấm lại' },
  tungCuoi: { ten: 'Tung chiêu cuối!', hinh: '⚡', giay: 5, mota: 'Dùng ngay khi hợp lệ' }, veGiua: { ten: 'Về giữa sân!', hinh: '🧭', giay: 3, mota: 'Tránh mép và tường' }, dungTB: { ten: 'Dùng trang bị!', hinh: '🧪', giay: 3, mota: 'Kích hoạt món trang bị ngay' }, rieng: { ten: 'Lệnh riêng', hinh: '🎭', giay: 3, mota: '' },
};
export const LENH_RIENG = { valerius: { ten: 'Giơ khiên!', hinh: '🛡', chieu: 's3', mota: 'Giơ khiên ngay khi hồi xong' }, elara: { ten: 'Kéo căng dây!', hinh: '🎯', chieu: 's2', mota: 'Kéo cung và chờ đầy mới bắn' } };

// Thói quen của máy: lối đánh, phép, nhánh hay chọn. Mua đồ gì thì xem mua.js
export const DO_MAY = { valerius: { loi: ['canBang', 'laoVao', 'sanMep'], phep: ['laChan', 'thieuDot'], nhanh: { 3: [1, 0], 6: [0, 1], 9: [0, 1], 12: [2, 0] } }, elara: { loi: ['canBang', 'thaDieu', 'rinhRap'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 2], 6: [0, 2], 9: [1, 0], 12: [1, 2] } } };
/** Hình tạm của món đồ và phép bổ trợ */
export const HINH_DO = { giayCuongNo: '👢', giayPhapSu: '🥿', giayThep: '🥾', giayThuyNgan: '👟', giayDinh: '⛸️', riuDoTe: '🪓', kiemSongSinh: '⚔️', huyetKiem: '🩸', daoGam: '🗡️', chuyPhaThanh: '🔨', luoiHai: '🌙', voCuc: '🏹', noGio: '💨', dietKhongLo: '🎯', xuyenTam: '📍', muDaiPhap: '🎩', hukhong: '🌌', matNa: '🎭', truongBang: '❄️', tiengVong: '🔔', tramSao: '🌟', giapGai: '🌵', aoTinhLinh: '🧥', traiTimNui: '💗', aoLua: '🔥', khienPhuThuy: '🔮', banThach: '🪨', dongHoCat: '⏳', guomTanBao: '🔪', daiTenLua: '🚀', riuLoc: '🌪️', gangTu: '🧲', loiNguyen: '🕊️', khanThuyNgan: '🧣', phongThan: '🪽', tocBien: '🌀', neo: '⚓', hoiMau: '💚', laChan: '🛡️', thieuDot: '🔥', kietSuc: '🥀', thanhTay: '✊', xungLuc: '💥', ...HINH_MOI };
export const O_MON = { giay: 1, thuong: 4, tb: 1 };
/** Còn chỗ cho món này không */
export function conCho(tui, id, soTB = O_MON.tb) { const l = MON[id].loai, N = MON[id].nhom; if (N && tui.some(x => x !== id && MON[x].nhom === N)) return false; const n = tui.filter(x => l === 'giay' || l === 'tb' ? MON[x].loai === l : MON[x].loai !== 'giay' && MON[x].loai !== 'tb').length; return !tui.includes(id) && n < (l === 'giay' ? O_MON.giay : l === 'tb' ? soTB : O_MON.thuong); }
