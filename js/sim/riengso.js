// SỐ LIỆU CÁC MÓN VÀ NGUY HIỂM RIÊNG CỦA TỪNG SÂN (BAN_DO_MOI.md mục 5, 6). Chỉ có số. Luật ở sanrieng.js, chỗ đặt ở `mon` của từng sân (bando.js).
// st: [gốc, thêm mỗi cấp]. giu: đứng yên bấm mấy giây; hoi: bấm xong mấy giây sau mới bấm lại được; bao: báo trước mấy giây.
export const RG = {
  /** false là tắt hết món riêng của sân */
  bat: true,
  /** Món phải bấm: đứng yên trong r đv */
  nut: { r: 1 },
  /** Đấu Trường: hàng chông chân tường trên, dưới; đá lở nằm lại thành cột */
  chong: { giu: 0.6, bao: 0.8, dung: 4, hoi: 16, rong: 1.5, x: 0.375, st: [60, 8], troi: 0.6, dap: 2 },
  daNam: { giay: 6, r: 0.6 },
  /** Địa hình khó, dùng cho nhiều sân. cua: mở, đóng xen kẽ, bao: rung báo trước khi đóng; lay: m chậm; gai: m chậm, đau mỗi `nhip`; dong: đv mỗi giây; tron: quán tính (nhỏ là trượt lâu), day: bị đẩy xa thêm */
  cuaSap: { mo: 7, dong: 5, bao: 1, len: 0.25, st: [40, 4] },
  lay: { m: 0.3 }, gai: { m: 0.35, st: [20, 3], nhip: 0.5, day: 0.34 }, dong: { toc: 1.5 }, tron: { em: 2.4, day: 1.35 },
  /** Rừng: Cổ Thụ Nghiêng đổ sau `can` chiêu; Hoa Nuốt */
  coThu: { can: 8, nut: 5, bao: 1.2, dai: 9, rong: 2, mau: 0.22, choang: 1, day: 0.5 },
  hoaNuot: { r: 1.5, cho: 0.6, st: [50, 5], troi: 0.8, ngu: 8, con: 3, lai: 20, than: 0.4 },
  /** Mê Cung: công tắc trăng, Trăng Tròn */
  trang: { giu: 0.8, xoay: 0.6, st: [50, 5], day: 2, khoa: 6, hoi: 12 },
  trangTron: { tu: 40, giay: 8, bao: 3 },
  /** Đền: cột thu lôi hút sét trong `hut` đv, phóng tia sang cột gần nhất */
  thuLoi: { hut: 3, bao: 0.5, rong: 1.2, st: [120, 12], choang: 0.8, dai: [30, 50], daiBao: 1 },
  /** Đảo Thiên Không, Đảo Latter: sàn mây mỏng */
  mong: { r: 1.3, dung: 0.8, rung: 1, tan: 5 },
  /** Hỏa Sơn: sông dung nham giữa sân, hai tảng đá nguội là lối qua; Lõi Lửa ném tay */
  songNham: { tu: 20, moi: 20, bao: 2, giay: 5, nua: 1, st: [60, 6], nhip: 0.5, da: 1.3 },
  loi: { tu: 15, nhat: 0.6, cham: 0.15, xa: 6, bay: 0.45, r: 2, st: [100, 10], day: 3, giu: 8, roi: 1, lai: 20 },
  /** Bến Cảng: Đại Triều quét dọc sân, nấp sau vật cao trong `che` đv thì không sao; cần cẩu thả kiện hàng */
  daiTrieu: { tu: 30, moi: 20, bao: 2.5, toc: 15, st: [80, 8], day: 3, che: 2 },
  cau: { giu: 1, xa: 9, bao: 1.2, r: 1, st: [110, 10], choang: 0.8, nam: 8, hoi: 20 },
  /** Ngai: chiếm Ấn thì tượng chém. itNguoi: phe ít người đứng hơn chỉ cần giữ chừng này giây */
  tuongVo: { bao: 1.2, dai: 20, rong: 2.5, st: [120, 12], day: 3, mo: 10, lai: 14, giu: 2, itNguoi: 1.2 },
};
/** Điểm máy chấm cho việc dùng bẫy trên sân (AI_SUONG_MU mục 6: gốc 20, +50 khi địch đang hoặc sắp vào vùng trúng) nằm ở VIEC.bay; đây là phần riêng: dv mỗi đv phải đi, nap: tránh Đại Triều, nhat: nhặt Lõi Lửa */
export const BAY = { dv: -3, xa: 7, nap: 95, nhat: 44, nhatXa: 6, nem: [2.2, 7.5], an: 62, anDv: -2 };
