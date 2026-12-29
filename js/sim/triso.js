// SỐ LIỆU CỦA MÁY TRONG SƯƠNG (AI_SUONG_MU.md). Chỉ có số, sửa ở đây là đổi cách máy tìm, đuổi, rút, soi bụi. Chưa đấu thử nên cứ coi là khởi điểm.
/** Mục 9: trí nhớ và phản xạ theo độ khó. giu: giữ bản đồ nghi ngờ mấy giây; vet: đọc được dấu vết nào (0 đạn, 1 thêm cây và đá, 2 tất cả); soi: tỉ lệ nhớ soi bụi; nho: nhớ chỗ đã soi; mau: đoán máu (0 giữ số cũ, 1 cộng hồi, 2 cộng cả quả cây); quen: nhớ thói quen mấy hiệp */
export const TRI_KHO = {
  de: { giu: 3, vet: 0, soi: 0.5, nho: 1, mau: 0, quen: 0 },
  vua: { giu: 6, vet: 1, soi: 0.8, nho: 2, mau: 1, quen: 1 },
  kho: { giu: 12, vet: 2, soi: 0.95, nho: 3, mau: 2, quen: 9 },
};
/** Mục 3: khả năng lan lệch về phía nào, nhân mấy */
export const LAN = { nhip: 0.25, huong: 2, huongGiay: 2.5, bui: 2.5, cay: 2, hoa: 2, quen: 1.5, phia: 2.4, ganDich: 0.3, yeu: 0.4, tron: 0.3, vet: 0.75 };
/** Chấm vùng 3 × 3 ô: khả năng × xs − quãng đường × xa − nguy hiểm */
export const VUNG = { xs: 100, xa: 2, nguy: 12, hep: 6 };
/** Vùng nghi đã rộng quá `rong` đv thì hết manh mối: đi xem chỗ lâu chưa nhìn (moi điểm mỗi giây, tối đa toiDa giây), ưu tiên phía giữa sân */
export const DO_TIM = { rong: 9, moi: 1.4, toiDa: 9, xs: 160, xa: 0.4, giua: 0.35 };
/** Mục 6: điểm của từng việc lớn */
export const VIEC = {
  doi: 15, giu: 1, nhip: 0.5,
  pha: { goc: 90, tre: -40 },
  danh: { goc: 50, hon: 20, du: 15, phi: 20, batTu: -30, het: -15 },
  truy: { goc: 45, yeu: 25, hetThoat: 10, minhYeu: -20, lau: -8, lauSau: 3 },
  hoa: { goc: 40, vang: 30, vangGiay: 5, thua: 20, rong: 25, biThay: -50, gio: 15 },
  do: { goc: 35, giay: 5, yeu: -20 },
  cay: { goc: 30, can: 25, vang: 10, dv: -3 },
  suc: { goc: 25, chieu: 12, cuoi: 20, mau: 10, dv: -3, nguy: -25 },
  da: { goc: 20, bui: 25, hoa: 15, dv: -3 },
  rinh: { goc: 20, toi: 25, du: 15, biThay: -30 },
  bay: { goc: 20, trung: 50 },
  rune: { goc: 106, minh: 20, dich: 25, dv: -2, yeu: -30 },
  nhay: { goc: 78 },
  /** Món của biến thể (maythem.js) */
  them: { nhat: { goc: 60, dv: -3, xa: 10, yeu: 28 }, cong: { xa: 9, yeu: 0.45, tron: 100, tat: 56, dv: -2 }, quai: { goc: 60, dv: -3, xa: 5.5 }, acQuy: { goc: 68, cuoi: 45, yeu: -20, vuong: -14 }, huAnh: { goc: 58, dv: -2, giay: 4 } },
  rut: { goc: 20, mau: 40, het: 20, chung: -20 },
};
/** Mục 4: đuổi, rút, rình */
export const DUOI = { han: 3, nghi: 3, yeu: 0.3, xaBan: 7, gocTuong: 2.2 };
export const RINH = { toiDa: 5 };
/** Mục 5: soi bụi. m1, m2, m3: mốc khả năng; le: đi lệch cách mép bụi; toiDa: giây cho một chỗ; soCho: tối đa mấy chỗ liền; nem: hồi chiêu tối đa của chiêu được ném vào bụi */
export const SOI = { m1: 0.10, m2: 0.25, m3: 0.60, yeu: 0.4, le: 2.5, quanh: 4, toiDa: 2, soCho: 3, nghi: 6, nem: 6, cachNem: 6, mep: 0.8 };
/** Mục 7: đổi đòn. xet: chờ mấy giây mới biết chiêu địch hụt; hut: mất dưới mấy phần máu thì coi là hụt; vao: đánh mấy giây rồi lùi; hon, thua, liLe: so thế; ne: giữ xa mấy giây khi đang thua, neLai: bao lâu mới được giữ xa lần nữa; du…: dụ chiêu */
export const DOI = { xet: 0.7, hut: 0.035, vao: [1.5, 2.5], lui: 1, hon: 1.4, thua: 0.75, liLe: 0.6, ne: 2.5, neLai: 9, tamToiDa: 6.5, duToiDa: 2, duNghi: 1.5, duVao: 0.3, duRa: 0.35, hsGiu: 0.35 };
/** Mục 7: bắn mò khi địch vừa khuất */
export const MO = { rong: 3, hoi: 8, cuoiXs: 0.6 };
