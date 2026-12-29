// SỐ LIỆU ĐẶC TRƯNG CỦA TỪNG SÂN. Chỉ có số. Luật ở sanrieng.js, sanmoi.js; chỗ đặt ở bando.js.
// st: PHẦN MÁU TỐI ĐA mất đi (0.12 = 12%), từ 1% tới 25% (người dùng dặn 29/12/2026: mọi sát thương của sân đều theo % máu). loai: 'phep' (mặc định), 'vl', 'chuan'. tu: lần đầu ở giây mấy; moi: mấy giây một nhịp; bao: báo trước mấy giây. Mọi đặc trưng chạy theo nhịp đều để người chơi học được.
export const RG = {
  /** false là tắt hết đặc trưng của sân */
  bat: true,
  /** Trần sát thương một lần của sân, kể cả khi bo đã thu */
  tran: 0.25,
  /** Bo càng thu thì đặc trưng của sân càng mạnh (tính lúc bo khép hết). nhanh: nhịp ngắn đi mấy phần; dau: đau thêm mấy phần */
  thu: { nhanh: 0.35, dau: 0.3 },
  /** Đấu Trường: tường nào cũng giấu chông. Lại gần mặt tường dưới `gan` đv thì `bao` giây sau chông bật ra dài `ra` đv, đứng `dung` giây rồi thụt vào nghỉ `nghi` giây. Bị đẩy vào thì bật ngay, đau `dap` */
  chong: { gan: 0.75, bao: 0.5, dung: 1.3, nghi: 2.6, ra: 1.45, st: 0.12, dap: 0.2, loai: 'vl', troi: 0.6 },
  /** Cưa máy chạy quanh từng bức tường (thay cho chông) */
  cua: { tu: 3, r: 0.62, toc: 3.4, st: 0.08, loai: 'vl', hoi: 0.8, day: 1.2 },
  /** Bẫy chông dưới đất: giẫm lên thì `bao` giây sau chông đâm lên */
  bayGai: { r: 1.1, bao: 0.45, dung: 0.9, nghi: 4, st: 0.1, loai: 'vl', troi: 0.7 },
  /** Thứ từ trên trời rơi xuống. cum: rơi thành cụm quanh một người (và một cụm đối xứng); moi người một phát, thêm `them` phát bừa. Trường khác: r bán kính, lech lệch tối đa khỏi người */
  giang: {
    da: { loai: 'da', tu: 9, moi: 11, bao: 1.2, r: 1.25, cum: 5, xa: 2.6, st: 0.1, lo: 'vl', choang: 0.4 },
    set: { loai: 'set', tu: 11, moi: 8, bao: 1, r: 1.3, lech: 1.6, them: 1, st: 0.09, choang: 0.25 },
    setDay: { loai: 'set', tu: 6, moi: 4.5, bao: 0.9, r: 1.3, lech: 1.4, them: 4, st: 0.09, choang: 0.25 },
    lua: { loai: 'dungNham', tu: 8, moi: 8, bao: 1.2, r: 1.4, lech: 2.2, them: 2, st: 0.1 },
    phao: { loai: 'phao', tu: 10, moi: 10, bao: 1.4, r: 1.7, lech: 2.4, them: 3, tre: 0.25, st: 0.14, lo: 'vl', day: 2 },
    thien: { loai: 'dungNham', tu: 1e9, moi: 1e9, bao: 1.1, r: 1.5, lech: 1.2, them: 0, st: 0.12 },
  },
  /** Đá tảng lăn: hai tảng đối xứng, lăn thẳng tới khi đâm vào tường thì vỡ */
  daLan: { tu: 9, moi: 10, bao: 1.5, toc: 9, r: 1.15, st: 0.15, loai: 'vl', day: 3.5, choang: 0.3 },
  /** Cổng đứng: đứng trong vòng `giu` giây là sang cổng kia, rồi cả hai cổng nghỉ `nghi` giây */
  congDung: { r: 1, giu: 0.5, nghi: 10 },
  /** Tường ẩn hiện: hai nhóm thay phiên. hien: đứng mấy giây; an: biến mất mấy giây; bao: nhấp nháy trước khi hiện */
  tuongAn: { hien: 6, an: 4.5, bao: 1.2 },
  /** Hỏa Sơn, cầu đá hiện khi dung nham dâng: rong là bề rộng cầu */
  cauAn: { rong: 2 },
  /** Hỏa Sơn, Vực Mực: từ giây `tu` dung nham dâng luôn; bàn đá giữa sập nhỏ dần từ giây `co0` tới `co1`. Rơi xuống là chết */
  vucMuc: { tu: 20, bao: 4, co0: 26, co1: 75, nac: 5 },
  tauHang: { tu: 10, moi: 20, bao: 1.2, qua: 7, so: 3, r: 0.9, giu: 14, st: 0.05, hoi: 0.14, mana: 0.35, khien: 0.14, luc: 0.15, lucGiay: 7 },
  /** Thanh kiếm giữa Ngai: phần thưởng thêm cho phe chiếm Ấn */
  kiemAn: { khien: 0.15, luc: 0.1, giap: 18, danh: 0.15, chay: 0.1, giay: 8 },
  locXoay: { tu: 8, r: 1.3, hut: 4.4, keo: 2.6, toc: 2.3, st: 0.1, cuon: 1.1, nem: 3.5, hoi: 5 },
  phucKich: { tu: 14, moi: 24, so: 3, toiDa: 6 },
  danThu: { de: { tu: 13, moi: 22, bao: 2.2, toc: 10, nua: 2.6, dan: 9, st: 0.14, loai: 'vl', day: 3 }, quy: { tu: 11, moi: 12, bao: 1.6, toc: 15, nua: 3.2, dan: 13, st: 0.16, loai: 'phep', day: 3 } },
  /** Ngày Định Mệnh. mau: máu ác quỷ gấp mấy lần máu trung bình của các tướng */
  dinhMenh: { quyTu: 6, quyMoi: 7, quySo: 2, quyToiDa: 6, chuTu: 20, bao: 2.5, mau: 3.2, giay: 25, luc: 0.25, khien: 0.25, danh: 0.3, chay: 0.15 },
  /** Quái trung lập. mau: phần máu trung bình của các tướng; st: phần máu mất mỗi đòn; thuong: hạ được thì hồi mấy phần máu */
  quai: { cuop: { mau: 0.22, st: 0.06, toc: 2.9, tam: 1.1, nhip: 1.3, bao: 0.45, r: 0.45, thuong: 0.06 }, quyNho: { mau: 0.14, st: 0.05, toc: 3.3, tam: 1, nhip: 1.2, bao: 0.4, r: 0.4, thuong: 0.05 } },
  songNL: { tu: 14, moi: 20, bao: 2.5, toc: 13, cam: 1.3, lo: 2.5 },
  sachMa: { tu: 7, moi: 9, giu: 14, r: 0.9, hoi: 0.12, khien: 0.12, bot: 3, nhanh: 0.35, giay: 4 },
  hoNho: { r: 1.55 },
  mayQuet: { moi: 5, lo: 1.1, bao: 0.8 },
  phaoLaser: { tu: 9, moi: 11, bao: 1.8, giay: 0.9, rong: 2.6, st: 0.2, nhip: 0.45 },
  huAnh: { giu: 5, nhin: 5.2, nghi: 1.2 },
  baoDem: { tu: 14, moi: 18, bao: 2.2, giay: 4.5, nhin: 3 },
  thucVat: { nam: { r: 0.55, cham: 0.9, no: 2.4, giay: 3.5, st: 0.025, nhip: 0.5, lai: 13 }, an: { r: 0.6, tam: 1.9, bao: 0.55, st: 0.12, loai: 'vl', troi: 0.9, nghi: 6, dem: 3, ngu: 11 } },
  /** Rừng: cây khổng lồ đổ sau `can` lần trúng chiêu, từ `nut` lần thì kêu răng rắc */
  coThu: { danh: 0.5, can: 3, nut: 2, bao: 1.2, dai: 8, rong: 2, mau: 0.2, choang: 0.8, day: 0.5 },
  /** Mê Cung: các vòng tường quay một nấc trong `xoay` giây */
  vong: { tu: 10, moi: 10, bao: 1.5, xoay: 1.2 },
  /** Đảo Thiên Không: ô mây. dung: có người giẫm bấy nhiêu giây thì lung lay `rung` giây rồi sụp `tan` giây */
  mong: { r: 2.35, dung: 0.45, rung: 1.15, tan: 7, thu: 0.5, lan: 0.55, ke: 4.4 },
  /** Đền: rào điện nối cột theo ba hình lần lượt */
  thuLoi: { tu: 8, bao: 1.3, dung: 3.5, nghi: 2.7, rong: 1, st: 0.1, choang: 0.6, nhip: 1.5 },
  /** Hỏa Sơn: dung nham ngập cả sân trừ mặt đá */
  dungNham: { tu: 18, moi: 22, bao: 2.5, giay: 5, st: 0.045, nhip: 0.5 },
  /** Bến Cảng: sóng thần quét dọc sân, luân phiên từ hai phía; nấp sau vật cao trong `che` đv thì không sao */
  daiTrieu: { tu: 14, moi: 14, bao: 2.2, toc: 15, st: 0.2, day: 6, che: 2 },
  /** Ngai: chiếm Ấn thì tượng chém. itNguoi: phe ít người đứng hơn chỉ cần giữ chừng này giây */
  tuongVo: { bao: 1.2, dai: 22, rong: 2.5, st: 0.18, loai: 'chuan', day: 3, mo: 10, lai: 14, giu: 2, itNguoi: 1.2 },
  /** Xưởng: băng nằm từ `giua` tới `ngoai`, còn lại là lối thép đứng yên. thu: bo khép hết thì băng nhanh thêm mấy phần. nhip: cứ `moi` giây băng lại tăng tốc hoặc dừng hẳn trong `giay` giây, xen kẽ nhau. loai: thùng dài mấy khoang, true là nằm ngang băng */
  xuong: { toc: 1.7, giua: 1.6, ngoai: 8.4, toiDa: 3.9, thu: 0.6, tu: 5, moi: 4.5, bao: 1.3, r: 0.95, khoang: 1.7, loai: [[1], [3], [2, true]], st: 0.11, lo: 'vl', choang: 0.4, mep: 0.9, nhip: { tu: 10, moi: 10, bao: 1.5, giay: 3.5, nhanh: 2.1 } },
  gio: { moi: 10, bao: 2, keo: 0.8, dan: 2.2, xuoi: 0.35, nguoc: 0.3, che: 3, thu: 1 },
  nghieng: { tu: 9, moi: 12, bao: 1.5, giay: 4, truot: 2, lan: 7, r: 1.1, st: 0.12, loai: 'vl', cuon: 1.4, day: 1.5, mep: 0.9, thu: 0.5 },
  rune: { tu: 9, moi: 17, bao: 2, giay: 12, r: 2, giu: 2.5, dai: 8, hoa: 0.2, phong: 0.25, tho: 0.12, nguyet: 5, vaoGiua: 12.5 },
  chum: { r: 0.6, xa: 4.2, lan: 0.8, chay: 4, moc: 9, thu: 0.25, st: 0.03, nhip: 0.5 },
  laser: { tu: 7, bao: 2, vong: 24, rong: 0.55, st: 0.1, nhip: 1.6, truoc: 0.5, thu: 0.6, tat: { bat: 7, nghi: 4.5, bao: 1.2 }, thap: 1.6 },
  ho: { tu: 6, thoi: 7, lang: 5, bao: 1.2, giay: 0.85, dap: 1.3, thu: 0.4, hut: { r: 11, keo: 2.5 } },
};
/** Điểm máy chấm: dv mỗi đv phải đi, xa: xa quá thì thôi, nap: chạy về chỗ an toàn khi sân sắp nguy hiểm (hơn mọi việc khác) */
export const BAY = { dv: -3, xa: 7, nap: 95 };
