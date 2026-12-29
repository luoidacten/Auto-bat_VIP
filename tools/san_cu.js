// SÂN CỠ CŨ (trước BAN_DO_MOI, 29/12/2026): 22 × 16. Chỉ dùng cho bài kiểm tra luật và công cụ, vì nhiều bài đo theo tọa độ của các sân này. Game không dùng tới.
import { raiTuong, LUAT } from '../js/sim/data.js'; import { tg, doi } from '../js/sim/bando.js';
const rai = s => { if (s.tuong) s.cot = [...s.cot.filter(c => !c.w), ...raiTuong(s.tuong)]; return s; }, NHIP_CU = { luaTu: 45, luaR0: 13.6, luaR1: 2.6, dietTu: 75, voTu: 45, mayQuang: 5 }, VO_CU = [[10, 7], [9, 7], [8, 6], [7, 5], [6, 4], [5, 4]];

// Đấu Trường Đá: 22 × 16 đv, 4 cột
export const SAN_DA = {
  luat: NHIP_CU, voCo: VO_CU, id: 'dau_truong_da', ten: 'Đấu Trường Đá', w: 22, h: 16, vongLua: true,
  hai: { loai: 'da', tu: LUAT.daTu, moi: LUAT.daMoi, bao: LUAT.daBao, r: LUAT.daR, lech: LUAT.daLech, choang: LUAT.daChoang },
  cot: [[-5, -3.2], [5, -3.2], [-5, 3.2], [5, 3.2]].map(([x, z]) => ({ x, z, r: 0.8 })),
  tuong: doi(tg(0, 3.7, 0, 1.5, { nut: 3 })), phu: [[0, 0]],
  xuatPhat: [[-7.5, 0], [7.5, 0]],
};

// Đảo Thiên Không: mép vực, bị đẩy ra ngoài là rớt. Bốn bệ mây ở gần mép bật người về giữa sân.
export const SAN_DAO = {
  luat: NHIP_CU, voCo: VO_CU, id: 'dao_thien_khong', ten: 'Đảo Thiên Không', w: 22, h: 16, vuc: true,
  cot: [[-3.4, -4], [3.4, 4]].map(([x, z]) => ({ x, z, r: 0.75 })),
  may: [[-9.4, 5.6], [9.4, -5.6], [9.4, 5.6], [-9.4, -5.6]].map(([x, z]) => ({ x, z, r: 0.75 })),
  tuong: doi(tg(3.9, -2.9, 0, 1.3)), cong: [[-5.6, -4.6], [5.6, 4.6]],
  xuatPhat: [[-7, 0], [7, 0]],
};
// Đền Sấm Sét: có tường, sét giáng gần từng tướng, báo trước 1 giây (sát thương tự chọn)
export const SAN_DEN = {
  luat: NHIP_CU, voCo: VO_CU, id: 'den_sam_set', ten: 'Đền Sấm Sét', w: 22, h: 16, vongLua: true,
  hai: { loai: 'set', tu: 10, moi: 7, bao: 1, r: 1.3, lech: 1.6, st: 70, stCap: 6 },
  cot: [[0, -4.6], [0, 4.6], [-6, 0], [6, 0]].map(([x, z]) => ({ x, z, r: 0.75 })),
  tuong: doi(tg(3.5, 3.1, 45, 1.35), tg(3.5, -3.1, -45, 1, { thap: true })), phu: [[0, 0]],
  xuatPhat: [[-8.5, 0], [8.5, 0]],
};
// Miệng Hỏa Sơn: vực, sàn nhỏ, dung nham phun ở ba chỗ: gần mỗi tướng một chỗ và một chỗ bất kỳ
export const SAN_LUA = {
  luat: NHIP_CU, id: 'mieng_hoa_son', ten: 'Miệng Hỏa Sơn', w: 18, h: 13, vuc: true, voCo: [[8, 5.5], [7, 5], [6, 4.5], [5, 4]],
  hai: { loai: 'dungNham', tu: 8, moi: 8, bao: 1.2, r: 1.4, lech: 2.2, them: 1, st: 80, stCap: 7 },
  cot: [[0, -3.6], [0, 3.6]].map(([x, z]) => ({ x, z, r: 0.8 })),
  tuong: doi(tg(3.8, 2.6, 25, 1.1, { thap: true })), thung: [[-3.9, 2.4], [3.9, -2.4]],
  may: [[-7.6, 4.8], [7.6, -4.8], [7.6, 4.8], [-7.6, -4.8]].map(([x, z]) => ({ x, z, r: 0.75 })),      // luồng khí nóng, bật vào trong như bệ mây (tự thêm: thiếu nó thì tướng đánh xa thua 95%)
  xuatPhat: [[-6, 0], [6, 0]],
};
// Bến Cảng Bão Tố: vực, sóng quét ngang một dải sàn: 60 sát thương, chậm 40% trong 1,5 giây, không đẩy
export const SAN_CANG = {
  luat: NHIP_CU, voCo: VO_CU, id: 'ben_cang_bao_to', ten: 'Bến Cảng Bão Tố', w: 22, h: 16, vuc: true,
  song: { tu: 12, moi: 11, bao: 1.5, rong: 5, toc: 16, st: 60, cham: 0.4, giay: 1.5 },
  cot: [[-5, -3.2], [5, -3.2], [-5, 3.2], [5, 3.2]].map(([x, z]) => ({ x, z, r: 0.8 })),
  tuong: doi(tg(0, 3.9, 0, 1.6)), thung: [[-2.6, 1.7], [2.6, -1.7], [7.4, 4.6], [-7.4, -4.6]],
  may: [[-9.4, 5.6], [9.4, -5.6]].map(([x, z]) => ({ x, z, r: 0.75 })),      // vòi nước, bật vào trong như bệ mây (tự thêm)
  xuatPhat: [[-7, 0], [7, 0]],
};
// Rừng Cổ Thụ: có tường. Gốc cây chắn đạn, bụi rậm che người đứng trong (luật ở sim.js, hàm thay). Bố cục đối xứng qua tâm.
export const SAN_RUNG = {
  luat: NHIP_CU, voCo: VO_CU, id: 'rung_co_thu', ten: 'Rừng Cổ Thụ', w: 22, h: 16, vongLua: true,
  cot: [[0, 0, 1], [-4.4, -2.7, 0.7], [4.4, 2.7, 0.7], [-1.9, 4.3, 0.6], [1.9, -4.3, 0.6], [-7.7, 4.6, 0.65], [7.7, -4.6, 0.65]].map(([x, z, r]) => ({ x, z, r })),
  tuong: doi(tg(1.1, 2.9, 16, 1.25, { thap: true }), tg(-7, -2, 80, 1.1, { thap: true })), phu: [[-4.6, 5.6], [4.6, -5.6]],
  bui: [[-4.7, 1.9, 1.35], [4.7, -1.9, 1.35], [2.3, 5.9, 1.3], [-2.3, -5.9, 1.3]].map(([x, z, r]) => ({ x, z, r })),
  xuatPhat: [[-8.5, 0], [8.5, 0]],
};
// Ngai Võ Thần: chỉ có ở Võ Đài. Nửa sau (z < 0) là tường, nửa trước (z > 0) là vực. Giữa sân có Ấn Võ Thần. Hai luồng gió ở góc trước là tự thêm như các sân vực khác.
export const SAN_NGAI = {
  luat: NHIP_CU, id: 'ngai_vo_than', ten: 'Ngai Võ Thần', w: 30, h: 22, vuc: 'nua', vongLua: true, voCo: [], voDai: true, an: { x: 0, z: 2.4, r: 1.7 },
  cot: [[-6.4, -4.6, 0.95], [6.4, -4.6, 0.95], [-5, 5, 0.8], [5, 5, 0.8]].map(([x, z, r]) => ({ x, z, r })),
  tuong: [tg(-9.6, -4.6, 90, 1.7), tg(9.6, -4.6, 90, 1.7), tg(0, -3.8, 0, 1.9, { nut: 3 }), tg(-9, 4.4, 30, 1.3, { thap: true }), tg(9, 4.4, -30, 1.3, { thap: true })],
  may: [[-12.8, 8.8], [12.8, 8.8]].map(([x, z]) => ({ x, z, r: 0.8 })), hoa: [[0, -7.4], [0, 7.4]],
  xuatPhat: [[-10, -1.5], [10, -1.5], [-10, 1.5], [10, 1.5]],
};
// Mê Cung Nguyệt Thạch (tự thêm theo yêu cầu "tường dài mới"): tường đá trăng ngoằn ngoèo, cổng đá xoay giữa sân, hai cổng dịch chuyển
export const SAN_ME = {
  luat: NHIP_CU, voCo: VO_CU, id: 'me_cung_nguyet', ten: 'Mê Cung Nguyệt Thạch', w: 22, h: 16, vongLua: true, cot: [],
  tuong: [tg(0, 0, 90, 1.9, { xoay: 0.42 }), ...doi(tg(-4.7, -3.6, 0, 1.9), tg(-6.4, 2.6, 90, 1.7), tg(1.2, 4.7, 90, 1.2, { nut: 3 }), tg(4.4, 0.6, 0, 1, { thap: true }))],
  cong: [[-9.2, 6], [9.2, -6]], phu: [[-3.4, 4.6], [3.4, -4.6]],
  xuatPhat: [[-8.5, 0], [8.5, 0]],
};
export const SAN = Object.fromEntries([SAN_DA, SAN_RUNG, SAN_ME, SAN_DAO, SAN_DEN, SAN_LUA, SAN_CANG, SAN_NGAI].map(s => [s.id, { ...rai(s), voCo: s.voCo || VO_CU, luat: NHIP_CU }]));
