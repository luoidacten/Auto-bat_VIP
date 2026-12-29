// SỐ LIỆU ĐẶC TRƯNG CỦA TỪNG SÂN. Chỉ có số. Luật ở sanrieng.js, sanmoi.js; chỗ đặt ở bando.js.
// st: [gốc, thêm mỗi cấp]. tu: lần đầu ở giây mấy; moi: mấy giây một nhịp; bao: báo trước mấy giây. Mọi đặc trưng chạy theo nhịp đều để người chơi học được.
export const RG = {
  /** false là tắt hết đặc trưng của sân */
  bat: true,
  /** Bo càng thu thì đặc trưng của sân càng mạnh (tính lúc bo khép hết). nhanh: nhịp ngắn đi mấy phần; dau: đau thêm mấy phần */
  thu: { nhanh: 0.35, dau: 0.3 },
  /** Đấu Trường: hai cặp tường trong thay phiên mọc chông ở cả hai mặt. ra: chông đâm xa mặt tường mấy đv; dap: bị đẩy vào chông thì đau gấp mấy */
  chong: { tu: 7, moi: 7.5, bao: 1.2, dung: 3.5, ra: 0.95, st: [60, 8], troi: 0.6, dap: 2 },
  /** Rừng: cây khổng lồ đổ sau `can` lần trúng chiêu, từ `nut` lần thì kêu răng rắc */
  coThu: { can: 3, nut: 2, bao: 1.2, dai: 8, rong: 2, mau: 0.2, choang: 0.8, day: 0.5 },
  /** Mê Cung: các vòng tường quay một nấc trong `xoay` giây */
  vong: { tu: 10, moi: 10, bao: 1.5, xoay: 1.2 },
  /** Đảo Thiên Không: ô mây. dung: có người giẫm bấy nhiêu giây thì lung lay `rung` giây rồi sụp `tan` giây */
  mong: { r: 1.6, dung: 0.5, rung: 1, tan: 6, thu: 0.5 },
  /** Đền: rào điện nối cột theo ba hình lần lượt */
  thuLoi: { tu: 8, bao: 1.3, dung: 3.5, nghi: 2.7, rong: 1, st: [70, 8], choang: 0.6, nhip: 1.5 },
  /** Hỏa Sơn: dung nham ngập cả sân trừ mặt đá */
  dungNham: { tu: 18, moi: 22, bao: 2.5, giay: 5, st: [45, 5], nhip: 0.5 },
  /** Bến Cảng: sóng thần quét dọc sân, luân phiên từ hai phía; nấp sau vật cao trong `che` đv thì không sao */
  daiTrieu: { tu: 14, moi: 14, bao: 2.2, toc: 15, st: [60, 7], day: 3.5, che: 2 },
  /** Ngai: chiếm Ấn thì tượng chém. itNguoi: phe ít người đứng hơn chỉ cần giữ chừng này giây */
  tuongVo: { bao: 1.2, dai: 22, rong: 2.5, st: [120, 12], day: 3, mo: 10, lai: 14, giu: 2, itNguoi: 1.2 },
  /** Xưởng: băng nằm từ `giua` tới `ngoai`, còn lại là lối thép đứng yên. thu: bo khép hết thì băng nhanh thêm mấy phần. nhip: cứ `moi` giây băng lại tăng tốc hoặc dừng hẳn trong `giay` giây, xen kẽ nhau. loai: thùng dài mấy khoang, true là nằm ngang băng */
  xuong: { toc: 1.7, giua: 1.6, ngoai: 8.4, toiDa: 3.9, thu: 0.6, tu: 5, moi: 4.5, bao: 1.3, r: 0.95, khoang: 1.7, loai: [[1], [3], [2, true]], st: [70, 8], choang: 0.4, mep: 0.9, nhip: { tu: 10, moi: 10, bao: 1.5, giay: 3.5, nhanh: 2.1 } },
  gio: { moi: 10, bao: 2, keo: 0.8, dan: 2.2, xuoi: 0.35, nguoc: 0.3, che: 3, thu: 1 },
  nghieng: { tu: 9, moi: 12, bao: 1.5, giay: 4, truot: 2, lan: 7, r: 0.75, st: [80, 9], day: 2.5, mep: 0.9, thu: 0.5 },
  rune: { tu: 9, moi: 17, bao: 2, giay: 12, r: 2, giu: 2.5, dai: 8, hoa: 0.2, phong: 0.25, tho: 0.12, nguyet: 5, vaoGiua: 12.5 },
  chum: { r: 0.6, xa: 4.2, lan: 0.8, chay: 4, moc: 9, thu: 0.25, st: [26, 3], nhip: 0.5 },
  laser: { tu: 7, bao: 2, vong: 24, rong: 0.55, st: [65, 7], nhip: 1.6, truoc: 0.5, thu: 0.6 },
  ho: { tu: 6, thoi: 7, lang: 5, bao: 1.2, giay: 0.85, dap: 1.3, thu: 0.4 },
};
/** Điểm máy chấm: dv mỗi đv phải đi, xa: xa quá thì thôi, nap: chạy về chỗ an toàn khi sân sắp nguy hiểm (hơn mọi việc khác) */
export const BAY = { dv: -3, xa: 7, nap: 95 };
