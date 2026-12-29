// SỐ LIỆU 15 SÂN, chép từ bảng "Vị trí" của BAN_DO_MOI.md mục 6. Chỉ có số, không có luật. Sửa sân thì sửa ở đây.
// Tọa độ (x, z): giữa sân (0, 0), x dương bên phải, z dương gần người xem. Mọi sân đối xứng qua tâm.
// Viền: vuc bỏ trống = bốn phía là tường; true = bốn phía là vực; 'nua' = nửa sau tường, nửa trước vực; 'doc' = hai đầu trái phải là tường, trên dưới là vực.

/** Tường dài: tâm (x, z), nghiêng `doc` độ (dương: đầu phải chúc về phía người xem), dài 2·nua, dày 2·day.
 *  Kiểu: mặc định cao (chắn người, tầm nhìn, đạn); thap: chỉ chắn chân; nut: trúng 3 chiêu hoặc bị người đập vào thì vỡ; xoay: tự quay (rad/giây) */
export const tg = (x, z, doc, nua, o = {}) => { const g = doc * Math.PI / 180; return { x, z, dx: Math.cos(g), dz: Math.sin(g), nua, day: o.thap ? 0.28 : 0.36, ...o }; };
export const doi = (...ds) => ds.flatMap(w => [w, { ...w, x: -w.x, z: -w.z }]);                       // thêm bản đối xứng qua tâm sân
const hai = (...ds) => ds.flatMap(([x, z, ...q]) => [[x, z, ...q], [-x, -z, ...q]]);
const cot = (r, ds, o = {}) => ds.map(([x, z]) => ({ x, z, r, ...o }));
const VONG = 2 * Math.PI, NGANG = 0, DOC = 90, thap = { thap: true }, nut = { nut: 3 };
const be = ds => cot(0.75, ds), goc4 = (x, z) => [[-x, -z], [-x, z], [x, z], [x, -z]];

/** Bốn món chung ở mọi sân: sang = Đá Tỏa Sáng, song = Cây Sự Sống, suc = Cây Sức Mạnh, hoa = Hoa Sinh Mệnh (nhiều chỗ thì mỗi hiệp bốc một) */
export const SAN_GOC = [
  { id: 'dau_truong_da', ten: 'Đấu Trường Đá', y: 'Tường có chông bật lên', w: 32, h: 24, vongLua: true, daNam: true,
    hai: { loai: 'da', tu: 12, moi: 9, bao: 1.2, r: 1.25, lech: 1.8, choang: 0.5 },
    cot: cot(0.9, goc4(7.5, 4.8)), tuong: doi(tg(0, 5.6, NGANG, 2.5, nut)), phu: hai([0, 8.6]),
    mon: { chong: hai([-3.6, 9]), sang: hai([-4, 0]), song: hai([-12.5, 8.5]), hoa: [[0, 0]], suc: hai([5.5, 9]) },
    xuatPhat: hai([-11, 0]) },
  { id: 'rung_co_thu', ten: 'Rừng Cổ Thụ', y: 'Cây lớn giữa sân đánh đổ được', w: 32, h: 24, vongLua: true, coThu: true,
    cot: [{ x: 0, z: 0, r: 1.3, coThu: true }, ...cot(0.9, hai([-7.2, -4.8], [-11, 7.2])), ...cot(0.8, hai([-3, 6.8]))],
    tuong: doi(tg(2, 4.2, 16, 1.8, thap), tg(-10.5, -3.4, 80, 1.7, thap)),
    bui: [...cot(1.8, hai([-7, 2.6])), ...cot(1.7, hai([3.6, 9.2], [-13, -8.6]))],
    mon: { hoaNuot: hai([-3.6, -3.4]), sang: hai([-13, 2.8]), song: hai([-7.5, -9]), hoa: hai([0, 9.2]), suc: hai([8, -5.6]) },
    xuatPhat: hai([-11, 0]) },
  { id: 'me_cung_nguyet', ten: 'Mê Cung Nguyệt Thạch', y: 'Ba cổng đá xoay, công tắc đóng mở', w: 32, h: 24, vongLua: true, trangTron: true, cot: [],
    tuong: [tg(0, 0, DOC, 2.75, { xoay: VONG / 15 }), ...doi(tg(-4.6, 5.6, NGANG, 2, { xoay: VONG / 15 }), tg(-7, -5.4, NGANG, 3), tg(-9.4, 4.6, DOC, 2.5), tg(-6.4, -0.9, NGANG, 1.7, thap), tg(-2.2, -9, DOC, 1.8, nut))],
    cong: hai([-13.6, 9.4]), phu: hai([-13, -8.6]),
    mon: { trang: hai([-13.6, -3.2]), sang: hai([-4, -2.9]), song: hai([-6.6, 9.6]), hoa: hai([0, 6.4]), suc: hai([3.4, -2.6]) },
    xuatPhat: hai([-11, 0]) },
  { id: 'dao_thien_khong', ten: 'Đảo Thiên Không', y: 'Mảng sàn mây sụp khi đứng lâu', w: 32, h: 24, vuc: true, voCo: [[14, 10], [12, 8], [10, 7], [8, 6], [6, 5]],
    cot: cot(0.9, hai([-5, -6])), tuong: doi(tg(-5.6, 4.2, NGANG, 2.2)), cong: hai([-9.2, -7.4]), may: be(goc4(14, 9.4)),
    mon: { mong: hai([-2.6, -2.6], [1.2, -9], [-9.6, -3.6]), sang: hai([0, -6.4]), song: hai([-10, 7.6]), hoa: [[0, 0]], suc: hai([6, -0.8]) },
    xuatPhat: hai([-11, 0]) },
  { id: 'den_sam_set', ten: 'Đền Sấm Sét', y: 'Cột tích sét, phóng điện nối nhau', w: 32, h: 24, vongLua: true, thuLoi: true,
    hai: { loai: 'set', tu: 10, moi: 7, bao: 1, r: 1.3, lech: 1.6, st: 70, stCap: 6 },
    cot: cot(0.9, [[0, -7], [-9, 0], [0, 7], [9, 0]], { thuLoi: true }), tuong: doi(tg(5.4, 4.7, 45, 2.3), tg(5.4, -4.7, -45, 1.8, thap)), phu: hai([-4.2, -9.4]),
    mon: { sang: hai([-12.6, 6.6]), song: hai([-12.5, -8.6]), hoa: [[0, 0]], suc: hai([-4, 0]) },
    xuatPhat: hai([-13, 0]) },
  { id: 'mieng_hoa_son', ten: 'Miệng Hỏa Sơn', y: 'Sông dung nham chẻ đôi sân, ném Lõi Lửa', w: 26, h: 18, vuc: true, songNham: true, voCo: [[11, 7.5], [9, 6], [7, 5]],
    hai: { loai: 'dungNham', tu: 8, moi: 8, bao: 1.2, r: 1.4, lech: 2.2, them: 2, st: 80, stCap: 7 },
    cot: cot(0.9, hai([0, -5.6])), tuong: doi(tg(-5.6, -3.8, 25, 1.8, thap)), thung: hai([-5.8, 3.6]), may: be(goc4(11.2, 6.8)),
    mon: { loi: hai([-2.6, 6.6]), sang: hai([-3.4, 0]), song: hai([-8.4, 6.2]), hoa: hai([0, 2.2]), suc: hai([-6.2, 0]) },
    xuatPhat: hai([-9.5, 0]) },
  { id: 'ben_cang_bao_to', ten: 'Bến Cảng Bão Tố', y: 'Đại triều đẩy, cần cẩu thả hàng', w: 32, h: 24, vuc: true, daiTrieu: true, voCo: [[14, 10], [12, 8], [10, 7], [8, 6], [6, 5]],
    song: { tu: 12, moi: 11, bao: 1.5, rong: 5, toc: 16, st: 60, cham: 0.4, giay: 1.5 },
    cot: cot(0.9, goc4(7.4, 4.6)), tuong: doi(tg(0, 6, NGANG, 2.5)), thung: hai([-3.8, 2.6], [-10.8, -7]), may: be([[-14, 8.6], [14, -8.6], [-14, -9], [14, 9]]),
    mon: { cau: hai([-4.4, -9.4]), sang: hai([-4, 0]), song: hai([-10.6, 8.2]), hoa: [[0, 0]], suc: hai([1, -9.4]) },
    xuatPhat: hai([-11, 0]) },
  { id: 'ngai_vo_than', ten: 'Ngai Võ Thần', y: 'Chiếm Ấn thì tượng chém giúp', w: 44, h: 30, vuc: 'nua', vongLua: true, voCo: [], voDai: true, an: { x: 0, z: 3.4, r: 2.2 },
    cot: [...cot(1, [[-9.4, -6.4], [9.4, -6.4]]), ...cot(0.9, [[-7.4, 7.4], [7.4, 7.4]])],
    tuong: [tg(-14, -6.4, DOC, 2.7), tg(14, -6.4, DOC, 2.7), tg(-13, 6.4, 30, 2.1, thap), tg(13, 6.4, -30, 2.1, thap), tg(0, -5.6, NGANG, 3, nut)],
    may: cot(0.8, [[-19.4, 12.4], [19.4, 12.4]]),
    mon: { tuongVo: [[-4.6, -12.6], [4.6, -12.6]], sang: [[-7.4, -11], [7.4, -11]], song: [[-18, -10.6], [18, -10.6]], hoa: [[0, 11.4]], suc: [[-8.6, 0.6], [8.6, 0.6]] },
    xuatPhat: [[-15, -2], [15, -2], [-15, 2], [15, 2]] },
];
/** Bảy sân mới. Sân nào dựng xong luật và hình thì đưa vào SAN ở data.js */
export const SAN_THEM = [
  { id: 'doi_gio', ten: 'Đồi Gió', y: 'Gió đẩy mọi người', w: 32, h: 24, vuc: 'doc', voCo: [[16, 10], [16, 8], [16, 6]],
    gio: { tu: 8, moi: 14, bao: 1.5, giay: 5 },
    cot: cot(0.9, hai([-11.6, -6.6])), tuong: [...doi(tg(-6.4, -4.6, NGANG, 2), tg(-6.4, 4.6, NGANG, 2), tg(0, -9.2, NGANG, 2.5, thap)), tg(0, 0, NGANG, 3.5, { xoay: VONG / 12, coi: true })],
    bui: cot(1.4, hai([-3.6, -7])), may: be(hai([-14, -9.8])),
    mon: { dieu: hai([-10.6, 8.8]), sang: hai([-4.4, 8.4]), song: hai([-13.4, 5.4]), hoa: hai([0, 5.4]), suc: hai([7.5, -7.6]) },
    xuatPhat: hai([-12, 0]) },
  { id: 'dao_rune', ten: 'Đảo Rune', y: 'Năm đá cổ ngữ phát hiệu ứng ngẫu nhiên', w: 32, h: 24, vuc: true, voCo: [[14, 10], [12, 8], [10, 7], [8, 6]],
    cot: [{ x: 0, z: 0, r: 0.9, rune: 0 }, ...hai([-6.6, -5.6], [-6.6, 5.6]).map(([x, z], i) => ({ x, z, r: 0.8, rune: i + 1 }))],
    tuong: doi(tg(-3.6, 0, DOC, 1.5), tg(0, 8, NGANG, 2, thap)), may: be(goc4(14, 9.4)),
    mon: { sang: hai([-11, 8.6]), song: hai([-11.4, -3.6]), hoa: hai([0, 4.6]), suc: hai([6, -9.6]) },
    xuatPhat: hai([-12, 0]) },
  { id: 'dong_co_gvant', ten: 'Đồng Cỏ Gvant', y: 'Đốt cỏ, lửa lan từ bụi này sang bụi kia', w: 32, h: 24, vongLua: true,
    cot: cot(0.8, hai([-6.6, -5.2], [-10.4, 2.2], [-3.4, 7.6], [-13, -3.8], [-3.8, -0.6])),
    tuong: doi(tg(-1.4, -5.6, NGANG, 1.8), tg(-9.4, 7, DOC, 1.5)),
    bui: [...cot(2.2, [[0, 0]]), ...cot(1.9, hai([-7.6, -1.8])), ...cot(2, hai([-4.6, 3.4], [-3.2, -9.2], [-12.8, 6.4], [-10.8, -8])), ...cot(1.8, hai([-6.6, 9.6]))],
    mon: { chum: hai([-8.6, -10.6]), vong: hai([-5.8, 6.4]), sang: hai([-13.6, 3]), song: hai([-14, 9.8]), hoa: [[0, 0]], suc: hai([1.4, -10]) },
    xuatPhat: hai([-12.6, 0]) },
  { id: 'tau_lucas', ten: 'Con Tàu Lucas', y: 'Sàn nghiêng, đại bác bắn ngang boong', w: 40, h: 18, vuc: 'doc', voCo: [[16, 9], [12, 9], [8, 9]],
    nghieng: { tu: 10, moi: 13, bao: 1.5, giay: 3 }, lanCan: 5,
    cot: [...cot(1.1, [[0, 0]]), ...cot(0.9, hai([-11, 0]))], tuong: doi(tg(-6, -3.4, DOC, 1.7), tg(-6, 4.4, NGANG, 1.7, thap)),
    thung: hai([-9, 5.6], [-3, -6.6]), may: be(hai([-12, 7.6])),
    mon: { bac: hai([-14.6, -7.2], [-3.2, 7.2]), sang: hai([-8.4, -6.4]), song: hai([-17, 5.6]), hoa: hai([0, 4.4]), suc: hai([-3.4, 1.4]) },
    xuatPhat: hai([-15, 0]) },
  { id: 'hoc_vien', ten: 'Học Viện', y: 'Laser từ trần rạch xuống sàn, bật qua gương', w: 32, h: 24, vongLua: true,
    laser: { tu: 10, moi: 9, bao: 1.2 },
    cot: cot(1.1, [[0, 0]], { phaLe: true }),
    tuong: [...doi(tg(-7, 4.6, NGANG, 2.2), tg(-8.4, -9, NGANG, 1.7, thap)), ...doi(tg(-8.6, -5.4, 45, 1.3, { guong: true }), tg(-3.6, -3.4, -45, 1.3, { guong: true }), tg(-2.6, 8.4, 45, 1.3, { guong: true }))],
    mon: { sang: hai([-5, 0]), song: hai([-12.6, 9]), hoa: hai([0, 5.6]), suc: hai([-1.4, -9.6]) },
    xuatPhat: hai([-12, 0]) },
  { id: 'xuong_co_khi', ten: 'Xưởng Cơ Khí', y: 'Băng chuyền chở người vào máy dập', w: 32, h: 24, vongLua: true,
    bang: [{ x: 0, z: -6, nua: 10, rong: 1, chieu: 1 }, { x: 0, z: 6, nua: 10, rong: 1, chieu: -1 }],
    cot: cot(0.9, hai([-10.4, 3])), tuong: doi(tg(-5.6, -2.4, NGANG, 2.3)), thung: hai([-7.4, -9.8]), noiHoi: true,
    mon: { dap: [[-5, -6, 0], [5, -6, 1], [5, 6, 0], [-5, 6, 1]], dao: hai([-13.4, -4.4]), sang: hai([-4, 0]), song: hai([-13, 9]), hoa: [[0, 0]], suc: [[0, -9.6], [0, 9.6]] },
    xuatPhat: hai([-12, 0]) },
  { id: 'dao_latter', ten: 'Đảo Nổi Latter', y: 'Hố lớn giữa đảo, thỉnh thoảng thổi ngược', w: 32, h: 24, vuc: true, voCo: [], ho: { r: 4.6, rong: [6, 7.4, 8.8], moi: 9 },
    cot: cot(0.9, goc4(9.6, 5.6)), tuong: doi(tg(-5.4, -9, DOC, 1.7, nut)), may: be(goc4(14, 9.4)),
    mon: { sang: hai([0, -9.8]), song: hai([-12.4, 3.2]), hoa: hai([0, -7.4]), suc: hai([-9.4, -9.4]) },
    xuatPhat: hai([-12.6, 0]) },
];
/** Phóng sân Solo cho Võ Đài: vị trí nhân PHONG, tường dài ra, còn cột, bụi, vật thể, vùng nguy hiểm giữ nguyên cỡ (BAN_DO_MOI mục 1.1 ghi 1,25; sân Solo đã nới thêm 1,25 lần nên ở đây còn 1,15) */
export const PHONG = 1.15;
