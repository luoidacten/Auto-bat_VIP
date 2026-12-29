// SỐ LIỆU BỐN VẬT THỂ CÓ Ở MỌI SÂN (BAN_DO_MOI.md mục 4). Chỉ có số. Luật ở monsan.js, chỗ đặt ở `mon` của từng sân (bando.js).
export const MS = {
  /** Cây Sự Sống: trúng một đòn thì rụng quả; xanh hồi máu và mana, vàng cho Sức Mạnh giữ cả trận */
  song: { tu: 10, lai: 25, xanh: 4, vang: 1, r: 2, nam: 8, hoi: 0.03, mana: 0.03, tran: 10, them: 0.01, nhat: 0.45, than: 0.42 },
  /** Đá Tỏa Sáng: trúng một đòn thì soi sáng cho phe vừa đánh */
  sang: { tu: 10, lai: 20, r: 8, giay: 6, than: 0.45 },
  /** Cây Sức Mạnh: ba lượt, chỉ ăn đòn đánh thường, đứng xa bao nhiêu cũng được miễn trong tầm đánh. Mỗi lượt hồi máu, giáp ảo, mana theo % tối đa để người đang thua lật kèo (29/12/2026) */
  suc: { tu: 15, luot: 3, lai: 35, bot: 0.25, hoi: 0.07, khien: 0.06, mana: 0.12, giap: 12, toc: 0.08, giay: 5, chong: 3, than: 0.42 },
  /** Hoa Sinh Mệnh: nụ hiện, nở, đứng yên ăn; hs là Hồi Sinh */
  hoa: { nu: 25, no: 35, r: 1, an: 3, hoi: 0.2, hoiGiay: 3, cung: 5, hsCho: 2, hsMau: 0.3, hsTre: 0.15, hsTreTu: 90 },
};
