// SỐ LIỆU CÁC SÂN. Chỉ có số, không có luật. Sửa sân thì sửa ở đây. Luật món riêng ở sanrieng.js, sanmoi.js; con số của món ở riengso.js.
//
// BA ĐIỀU PHẢI GIỮ (người dùng dặn 29/12/2026, sau khi chê bản đồ cũ là "một đống đồ vô nghĩa"):
//   1. Mỗi sân MỘT đặc trưng, nói được bằng một câu (`y`). Mọi bức tường, cây, hoa đều xếp để phục vụ đặc trưng đó. Không trộn đặc trưng của sân khác vào.
//   2. Bố cục cố định, có lý do: đặc trưng nằm chỗ hai bên phải gặp nhau, có 2–3 lối đi, ít tường nhưng to.
//      Rìa sân cũng phải có chỗ nấp: tường gắn sát viền chia lối ngoài thành từng khoang (dòng `// rìa`), đừng dồn hết tường vào giữa.
//   3. Ngẫu nhiên chỉ là BIẾN THỂ NHỎ (`chan`): lối này hiệp này đi được, hiệp sau bị chặn. Nguy hiểm chạy theo nhịp đều, nhìn là học được.
// Món chung mọi sân chỉ có hai Cây Sức Mạnh và một Hoa Sinh Mệnh; Đá Tỏa Sáng chỉ đặt ở sân có bụi rậm.
//
// Tọa độ (x, z): giữa sân (0, 0), x dương bên phải, z dương gần người xem. Mọi sân đối xứng qua tâm (Ngai: đối xứng gương trái phải).
// Viền: vuc bỏ trống = bốn phía là tường; true = bốn phía là vực; 'nua' = nửa sau tường, nửa trước vực; 'doc' = hai đầu trái phải là tường, trên dưới là vực.

/** Tường dài: tâm (x, z), nghiêng `doc` độ (dương: đầu phải chúc về phía người xem), dài 2·nua, dày 2·day.
 *  Kiểu: mặc định cao (chắn người, tầm nhìn, đạn); thap: chỉ chắn chân; nut: trúng 3 chiêu hoặc bị người đập vào thì vỡ; xoay: tự quay (rad/giây) */
export const tg = (x, z, doc, nua, o = {}) => { const g = doc * Math.PI / 180; return { x, z, dx: Math.cos(g), dz: Math.sin(g), nua, day: o.thap ? 0.28 : 0.36, ...o }; };
export const doi = (...ds) => ds.flatMap(w => [w, { ...w, x: -w.x, z: -w.z }]);                       // thêm bản đối xứng qua tâm sân
const soi = (...ds) => ds.flatMap(w => [w, { ...w, x: -w.x, dz: -w.dz }]);                              // thêm bản soi gương trái phải
const hai = (...ds) => ds.flatMap(([x, z, ...q]) => [[x, z, ...q], [-x, -z, ...q]]);
const cot = (r, ds, o = {}) => ds.map(([x, z]) => ({ x, z, r, ...o }));
/** Bốn góc đối xứng cả trái phải lẫn trên dưới */
const bon = (...ds) => ds.flatMap(w => [w, { ...w, x: -w.x, dz: -w.dz }, { ...w, z: -w.z, dz: -w.dz }, { ...w, x: -w.x, z: -w.z }]);
const NGANG = 0, DOC = 90, goc4 = (x, z) => [[-x, -z], [-x, z], [x, z], [x, -z]];

/** Món: sang = Đá Tỏa Sáng, suc = Cây Sức Mạnh, hoa = Hoa Sinh Mệnh. `chan`: các biến thể, mỗi hiệp bốc "không chặn gì" hoặc đúng một nhóm */
export const SAN_GOC = [
  // Vòng tường trong có bốn cửa chéo góc, ôm lấy hoa. Muốn vào giữa phải qua cửa, mà đứng sát tường thì ăn chông.
  { id: 'dau_truong_da', ten: 'Đấu Trường Đá', y: 'Vòng tường trong mọc chông theo nhịp, đừng đứng tựa tường', w: 40, h: 30, vongLua: true, chong: true,
    cot: cot(0.9, goc4(13.5, 9.5)), tuong: [...doi(tg(0, -6.5, NGANG, 3.5, { chong: 0 })), ...doi(tg(-8.5, 0, DOC, 3, { chong: 1 })),
      ...bon(tg(-6.8, -12.7, DOC, 2), tg(-17.5, -5.2, NGANG, 2.2))],                                   // rìa: khoang có mái che quanh cổng ra và quanh cây
    chan: [{ ten: 'Chặn hai góc chéo', ds: doi(tg(-6, -4.75, -35, 2.6)) }, { ten: 'Chặn hai góc chéo', ds: doi(tg(-6, 4.75, 35, 2.6)) }],
    mon: { hoa: [[0, 0]], suc: hai([0, -11]) }, xuatPhat: hai([-15.5, 0]) },
  // Sáu cây khổng lồ quây một bãi trống. Đánh đổ cây nào thì đè người, rồi thân cây thành tường mới: càng đánh lâu rừng càng đổi hình.
  { id: 'rung_co_thu', ten: 'Rừng Cổ Thụ', y: 'Đánh chiêu cho cây khổng lồ đổ đè địch, thân cây nằm lại thành tường', w: 40, h: 30, vongLua: true, coThu: true,
    cot: cot(1.2, hai([0, -6.5], [-8.5, 4], [-7.5, -7]), { coThu: true }),
    tuong: doi(tg(0.4, -12.5, DOC, 2.2, { thanCay: true }), tg(-17.4, -5.4, NGANG, 2.2, { thanCay: true }), tg(-17.8, 9.8, NGANG, 1.9, { thanCay: true })),      // rìa: cây đổ từ trước
    bui: [...cot(1.8, hai([-4, -10.6], [-12.7, 1.4])), ...cot(1.5, hai([-3.4, 2.4])), ...cot(1.7, hai([-15, -10], [-11, 10.6]))],
    chan: [{ ten: 'Cây đổ chắn lối giữa', ds: doi(tg(-3.75, -6.75, 4, 2.2, { thanCay: true })) }, { ten: 'Cây đổ chắn lối bên', ds: doi(tg(-4.25, 5.25, 16.4, 2.8, { thanCay: true })) }],
    mon: { sang: hai([-14.5, 6.2]), hoa: [[0, 0]], suc: hai([-4.5, 12]) }, xuatPhat: hai([-16.5, 0]) },
  // Hai vòng tường lồng nhau. Mỗi nhịp hai vòng quay ngược chiều một nấc: chỗ đang là cửa thành tường, chỗ đang là tường thành cửa.
  { id: 'me_cung_nguyet', ten: 'Mê Cung Nguyệt Thạch', y: 'Hai vòng tường quay một nấc theo nhịp, cửa thành tường, tường thành cửa', w: 40, h: 30, vongLua: true, cot: [],
    vong: [{ r: 10, so: 6, nua: 3.6, nac: 30 }, { r: 5, so: 4, nua: 2.35, nac: -45 }],
    tuong: [...doi(tg(-15, -6.5, DOC, 2), tg(-15, 6.5, DOC, 2)), ...bon(tg(-13.2, -11.9, NGANG, 2.2), tg(-6.2, -13.1, DOC, 1.7))],      // rìa: hành lang bốn góc
    mon: { hoa: [[0, 0]], suc: hai([0, -7.6]) }, xuatPhat: hai([-17, 0]) },
  // Hai dải mây chẻ đảo làm ba. Chạy qua là mây sụp sau lưng: chặn được kẻ đuổi, cũng cắt luôn đường về. Chỉ có cầu đá giữa là chắc chân.
  { id: 'dao_thien_khong', ten: 'Đảo Thiên Không', y: 'Chạy qua mây là mây sụp sau lưng, chỉ cầu đá giữa là chắc', w: 40, h: 30, vuc: true, voCo: [[16.5, 12.5], [13, 10], [10, 8], [7.8, 6]],
    cot: cot(0.9, goc4(12, 6)), tuong: [...doi(tg(0, -7, NGANG, 2.5)), ...bon(tg(-14.4, -10.2, NGANG, 2.2), tg(-3.1, -12.6, DOC, 1.6))],      // rìa
    chan: [{ ten: 'Cầu đá bị chặn', ds: doi(tg(-6.5, 0, DOC, 1.35)) }],
    mon: { mong: [-12.7, -9.6, -6.5, -3.4, 3.4, 6.5, 9.6, 12.7].flatMap(z => [[-6.5, z], [6.5, z]]), hoa: [[0, 0]], suc: hai([0, -10.5]) }, xuatPhat: hai([-15.5, 0]) },
  // Bốn cột dựng thành ô vuông giữa sân. Rào điện nối các cột theo ba hình lần lượt: hai bên, trên dưới, chéo. Phải canh nhịp mà qua.
  { id: 'den_sam_set', ten: 'Đền Sấm Sét', y: 'Bốn cột nối rào điện đổi hình theo nhịp, canh lúc tắt mà qua', w: 40, h: 30, vongLua: true, thuLoi: true,
    cot: cot(0.9, [[-8, -7], [8, -7], [8, 7], [-8, 7]], { thuLoi: true }), tuong: doi(tg(0, -11, NGANG, 3), tg(-13, -4.2, DOC, 2), tg(-13, 4.2, DOC, 2), tg(-12.6, -10.6, NGANG, 2.4)).concat(bon(tg(-6, -13.1, DOC, 1.7), tg(-17.9, -7.4, NGANG, 1.9))),      // rìa: hành lang quanh đền
    chan: [{ ten: 'Cửa giữa bị chặn', ds: doi(tg(-13, 0, DOC, 1.75)) }],
    mon: { hoa: [[0, 0]], suc: hai([-13, 10.5]) }, xuatPhat: hai([-16.8, 0]) },
  // Dung nham dâng ngập cả sân theo nhịp. Năm tảng đá là chỗ duy nhất đứng được: ai giữ đá giữa thì giữ luôn hoa.
  { id: 'mieng_hoa_son', ten: 'Miệng Hỏa Sơn', y: 'Dung nham dâng ngập sân, phải giành chỗ đứng trên đá', w: 36, h: 26, vuc: true, voCo: [[15, 11], [12.6, 9.2], [10.4, 7.6], [8.4, 6.2]],
    dungNham: [{ x: 0, z: 0, r: 3.1 }, ...cot(2, [[-10, -7], [10, 7], [-10, 7], [10, -7]])],
    cot: cot(0.9, goc4(5.6, 5.6)), tuong: [...doi(tg(-6.4, 0, DOC, 1.6)), ...bon(tg(-5.4, -10.4, NGANG, 1.9), tg(-14.6, -4.6, DOC, 1.7))],      // rìa
    chan: [{ ten: 'Hai tảng đá đã chìm', chim: [1, 2] }, { ten: 'Hai tảng đá đã chìm', chim: [3, 4] }],
    mon: { hoa: [[0, 0]], suc: hai([0, -9.6]) }, xuatPhat: hai([-14.5, 0]) },
  // Sóng thần quét dọc sân, lần từ biển dưới, lần từ biển trên. Thùng hàng nằm ngang so le thành những chỗ nấp, giữa sân thì trống trơn.
  { id: 'ben_cang_bao_to', ten: 'Bến Cảng Bão Tố', y: 'Sóng thần quét qua theo nhịp, nấp sau thùng hàng', w: 40, h: 30, vuc: 'doc', daiTrieu: true, voCo: [[20, 12.6], [20, 10.4], [20, 8.4], [20, 6.6]],
    cot: [], tuong: doi(tg(-5.4, -4.6, NGANG, 2.3), tg(-12.4, 4.6, NGANG, 2.3), tg(-13.4, -9, NGANG, 2.3), tg(4.6, -10, NGANG, 2.3), tg(-12.6, 11, NGANG, 2.3), tg(-18, -3.4, NGANG, 1.9)),      // hai bức cuối: rìa
    chan: [{ ten: 'Thùng hàng chắn lối giữa', ds: doi(tg(-9.6, 0, DOC, 2)) }, { ten: 'Thùng hàng chắn lối ngoài', ds: doi(tg(-9.2, -9, DOC, 2)) }],
    mon: { hoa: [[0, 0]], suc: hai([0, -7.4]) }, xuatPhat: hai([-16.5, 0]) },
  // Sân 2 đấu 2: Ấn ở giữa. Phe nào chiếm được thì tượng khổng lồ sau ngai chém giúp một nhát.
  { id: 'ngai_vo_than', ten: 'Ngai Võ Thần', y: 'Chiếm Ấn giữa sân thì tượng khổng lồ chém giúp', w: 50, h: 34, vuc: 'nua', vongLua: true, voCo: [], voDai: true, an: { x: 0, z: 3.9, r: 2.2 },
    cot: [...cot(1, [[-10.8, -7.4], [10.8, -7.4]]), ...cot(0.9, [[-8.5, 8.6], [8.5, 8.6]])],
    tuong: [...soi(tg(-16, -7.4, DOC, 3)), tg(0, -6.4, NGANG, 3.4), ...soi(tg(-21.4, 6.2, NGANG, 2.6), tg(-15.4, 10.6, DOC, 2.4), tg(-22, -10.6, NGANG, 2.4), tg(-6.4, 13.6, NGANG, 1.9))],      // rìa: hai cánh và mép vực trước
    chan: [{ ten: 'Hai lối vào Ấn bị chặn', ds: soi(tg(-7, -1.4, 60, 2.3)) }],
    mon: { tuongVo: [[-5.3, -14.5], [5.3, -14.5]], hoa: [[0, 13]], suc: [[-12.4, 2.4], [12.4, 2.4]] }, xuatPhat: [[-18.5, -2], [18.5, -2], [-18.5, 2], [18.5, 2]] },
];
/** Bảy sân mới. Sân nào dựng xong luật và hình thì ghi tên vào DA_XONG ở data.js */
export const SAN_THEM = [
  // Hai băng chuyền chạy ngược chiều trên dung nham, dải thép giữa đứng yên. Đứng lì trên băng là bị chở tới đầu băng rồi rơi. Muốn đổi băng phải qua khe giữa hai bức tường.
  { id: 'xuong_co_khi', ten: 'Xưởng Cơ Khí', y: 'Hai băng chuyền chạy ngược nhau trên dung nham, lúc tăng tốc lúc dừng hẳn; thùng rơi xuống trôi theo', w: 40, h: 22, vuc: true, xuong: true, voCo: [[17, 11], [14, 11], [11, 11], [8.5, 11]],
    cot: [], tuong: [...doi(tg(-7, 0, NGANG, 2.6), tg(0, -9.8, DOC, 0.95)), ...bon(tg(-9.6, -10.6, NGANG, 3.4, { thap: true }))],      // hai lối mép: lan can thấp giữ người khỏi rớt, vách giữa chia đôi lối
    chan: [{ ten: 'Lối cuối băng bị chặn', ds: doi(tg(-14.4, 0, NGANG, 1.5)) }, { ten: 'Lối giữa hẹp lại', ds: doi(tg(-3.2, 0, NGANG, 1.2)) }],
    mon: { hoa: [[0, 0]], suc: hai([-11.3, 0]) }, xuatPhat: hai([-17.6, 0]) },
  // Gió đổi hướng đều đặn, thổi cả người lẫn đạn. Tường gãy góc và bốn cối xay: hướng gió nào cũng có chỗ khuất gió để nép, nhìn cánh cối là biết gió mạnh hay yếu. Hàng rào thấp chỉ chắn chân.
  { id: 'doi_gio', ten: 'Đồi Gió', y: 'Gió đổi hướng theo vòng, thổi người, bẻ đường đạn; nép sau tường, sau cối xay thì khuất gió', w: 40, h: 26, vuc: 'doc', gio: true, voCo: [[20, 11], [20, 9.2], [20, 7.6], [20, 6.2]],
    cot: [...cot(1.35, hai([-10.8, -8.4], [-5.2, 9.4]), { coi: true }), ...cot(0.8, hai([-12, 1.2], [1.6, 5.2], [-15.8, 9.6]), { tang: true })],
    tuong: doi(tg(-7, -3, DOC, 2.5), tg(-4.2, -5.5, NGANG, 2.8), tg(-13, 5.4, NGANG, 2.4), tg(-17.8, 2.4, NGANG, 1.7), tg(-15.4, -6.2, DOC, 2, { thap: true }), tg(-5.6, -10.8, DOC, 1.7, { thap: true }), tg(-10.6, 10.6, 24, 1.9, { thap: true })),      // ba bức cuối: hàng rào
    chan: [{ ten: 'Lối giữa bị chặn', ds: doi(tg(-7, 2.2, DOC, 1.9)) }, { ten: 'Lối trên bị chặn', ds: doi(tg(-9.6, -5.5, NGANG, 1.9)) }],
    mon: { hoa: [[0, 0]], suc: hai([0, -9]) }, xuatPhat: hai([-16.5, 0]) },
  // Boong tàu nghiêng hết mạn này tới mạn kia: ai cũng trượt, thùng rượu lăn qua. Lan can giữ người lại, chỗ lan can gãy thì rơi xuống biển.
  { id: 'tau_lucas', ten: 'Con Tàu Lucas', y: 'Tàu nghiêng là trượt, thùng rượu lăn qua; coi chừng chỗ lan can gãy', w: 44, h: 20, vuc: 'doc', voCo: [[18.4, 10], [15, 10], [11.8, 10], [9, 10]],
    cot: cot(0.8, hai([-10.4, 0])), tuong: [...doi(tg(-3, 4.2, NGANG, 2.4), tg(-13.4, -3.4, NGANG, 2.3)), ...doi(tg(0, 9.4, NGANG, 8, { thap: true }), tg(-18, 9.4, NGANG, 3.6, { thap: true }), tg(18, 9.4, NGANG, 3.6, { thap: true }))],
    chan: [{ ten: 'Lan can đã vá', ds: doi(tg(-11.2, 9.4, NGANG, 2.9, { thap: true })) }, { ten: 'Lan can đã vá', ds: doi(tg(11.2, 9.4, NGANG, 2.9, { thap: true })) }],
    mon: { nghieng: [[-17, 0], [-6.8, 0], [6.8, 0], [17, 0]], hoa: [[0, 0]], suc: hai([-11, 6.2]) }, xuatPhat: hai([-19.6, 0]) },
  // Hai bệ rune trên dưới cách đều hai bên, thay phiên sáng. Mỗi bệ có tường quây ba phía, bốn cửa: vào cửa nào là lộ cửa đó.
  { id: 'dao_rune', ten: 'Đảo Rune', y: 'Hai bệ rune thay phiên sáng, phe nào đứng một mình 2,5 giây thì được phép', w: 40, h: 30, vongLua: true, cot: [],
    tuong: [...doi(tg(0, -5.4, NGANG, 3.2)), ...bon(tg(7, 9.4, DOC, 2.2), tg(-13.4, -7.2, DOC, 2.3), tg(-16.9, -11.6, NGANG, 2.2))],      // hai bộ cuối: rìa
    chan: [{ ten: 'Cửa trong bị chặn', ds: bon(tg(5.1, 6.4, 26.6, 1.8)) }, { ten: 'Cửa ngoài bị chặn', ds: bon(tg(7, 13.3, DOC, 1.35)) }],
    mon: { rune: [[0, -9.4], [0, 9.4]], hoa: [[0, 0]], suc: hai([-11.5, 0]) }, xuatPhat: hai([-16.5, 0]) },
  // Cỏ cao phủ gần kín sân, chừa một lối mòn ở giữa. Hai cánh đồng lớn nằm chéo, mỗi cánh một chum lửa; hai cánh nhỏ ở hai góc kia. Đánh đổ chum là cả cánh đồng cháy lan,
  // nhưng CẢ HIỆP CHỈ CHÁY MỘT LẦN rồi cỏ mọc lại hết (người dùng dặn 29/12/2026): phải chọn đúng lúc mà đốt.
  { id: 'dong_co_gvant', ten: 'Đồng Cỏ Gvant', y: 'Cỏ cao khắp nơi giấu người; đánh đổ chum lửa thì cỏ cháy lan, cả hiệp chỉ một lần', w: 40, h: 30, vongLua: true, cot: cot(0.9, hai([-13.6, -10.6])),
    bui: cot(2.25, hai([-12.2, -6.2], [-9.4, -8.6], [-9.2, -5], [-6.2, -7.4], [-6, -3.8], [-3, -5.8], [0.2, -7.4], [-10.6, -11.8], [-6.7, -11.2], [0, -11.4], [3.2, -8.6], [3.4, -5.4], [-15.2, -5.4], [-12.6, -3.2],
      [9.5, -8.2], [9.8, -11.8], [12.6, -5.8], [16.2, -7.6], [16.6, -11.6], [12.8, -12.8])),
    tuong: doi(tg(-9.4, 4.4, -20, 2.6), tg(-2.6, 8.6, NGANG, 2.4), tg(-17.4, 5.2, NGANG, 1.9), tg(-7.4, -12.9, DOC, 1.7), tg(-17.7, -7.8, NGANG, 1.7), tg(3.6, -12.6, DOC, 1.9)),      // bốn bức cuối: rìa
    chan: [{ ten: 'Lối giữa cánh đồng bị rào', ds: doi(tg(-4.9, 5.9, 48, 1.6)) }, { ten: 'Lối ngoài bị rào', ds: doi(tg(-7.6, 11.8, DOC, 2.4)) }],
    mon: { chum: hai([-3.4, -10.4]), sang: hai([-14.6, 0.6]), hoa: [[0, 0]], suc: hai([-13, 9.6]) }, xuatPhat: hai([-17, -2.4]) },
  // Quả cầu pha lê giữa sân quét hai tia đối nhau như kim đồng hồ. Tường quanh sân cản tia: đi theo bóng tường hoặc chạy vòng cùng chiều kim.
  { id: 'hoc_vien', ten: 'Học Viện Pháp Thuật', y: 'Hai tia từ cầu pha lê quét vòng như kim đồng hồ, tường cản được tia', w: 40, h: 30, vongLua: true, laser: true,
    cot: cot(1.2, [[0, 0]], { phaLe: true }), tuong: [...doi(tg(7, 5.5, -52, 2.3), tg(0, 9.5, NGANG, 2.6), tg(13.5, 0, DOC, 2.2)), ...doi(tg(-7, 5.5, 52, 2.3)), ...bon(tg(-15.6, -7.6, NGANG, 2.4), tg(-5.4, -12.9, DOC, 1.7))],      // hai bộ cuối: rìa, dãy kệ sách sát tường
    chan: [{ ten: 'Lối chéo trong bị chặn', ds: bon(tg(4.1, 8.4, -36.3, 1.45)) }, { ten: 'Lối chéo ngoài bị chặn', ds: bon(tg(11, 2.95, -16.3, 2.2)) }],
    mon: { hoa: [[0, 12.4]], suc: [[-9, -11.4], [9, -11.4]] }, xuatPhat: hai([-16.8, 0]) },
  // Đảo hình khuyên, giữa là giếng gió. Gió thổi thì nhảy vào là bay vèo sang bờ kia, gió lặng thì cái giếng chỉ là vực.
  { id: 'dao_latter', ten: 'Đảo Nổi Latter', y: 'Giếng gió giữa đảo: gió thổi thì nhảy vào bay sang bờ kia, gió lặng thì là vực', w: 40, h: 30, vuc: true, voCo: [[17, 12.6], [14, 11], [11.6, 9.6], [10, 8.6]], ho: { r: 5 },
    cot: [], tuong: [...bon(tg(9.6, 6.4, 40, 2.3)), ...doi(tg(13.6, 0, DOC, 2)), ...bon(tg(-16.4, -9.4, NGANG, 1.9), tg(-2.6, -12.7, DOC, 1.6))],      // hai bộ cuối: rìa
    chan: [{ ten: 'Lối vòng quanh giếng bị chặn', ds: doi(tg(0, 8.2, DOC, 1.9)) }, { ten: 'Lối ngoài bị chặn', ds: bon(tg(12.4, 11.6, DOC, 3)) }],
    mon: { hoa: [[0, 11.8]], suc: [[-6.5, -11.4], [6.5, -11.4]] }, xuatPhat: hai([-16.6, 0]) },
];
/** Phóng sân Solo cho Võ Đài: vị trí nhân PHONG, tường dài ra; cột, bụi, vật thể, vùng nguy hiểm giữ nguyên cỡ */
export const PHONG = 1.15;
/** Mọi chỗ đặt `ds` trong sân nhân k lần. Trường mới có tọa độ thì thêm vào đây */
export function phongTo(s, k) {
  const Q = ds => ds?.map(([x, z, ...q]) => [x * k, z * k, ...q]), P = o => ({ ...o, x: o.x * k, z: o.z * k }), W = o => ({ ...P(o), nua: o.nua * k }), r = { ...s, w: s.w * k, h: s.h * k };
  for (const f of ['cot', 'may', 'bui', 'dungNham']) if (s[f]) r[f] = s[f].filter(c => !c.w).map(P); for (const f of ['tuong', 'bang']) if (s[f]) r[f] = s[f].map(W); for (const f of ['thung', 'cong', 'phu', 'xuatPhat']) if (s[f]) r[f] = Q(s[f]);
  if (s.vong) r.vong = s.vong.map(v => ({ ...v, r: v.r * k, nua: v.nua * k })); if (s.chan) r.chan = s.chan.map(c => c.ds ? { ...c, ds: c.ds.map(W) } : c); if (s.mon) r.mon = Object.fromEntries(Object.entries(s.mon).map(([m, ds]) => [m, Q(ds)])); if (s.voCo) r.voCo = s.voCo.map(p => p.map(v => v * k)); if (s.an) r.an = P(s.an); if (s.ho) r.ho = { ...s.ho, r: s.ho.r * k }; return r;
}
/** Bức tường thứ i của vòng v, ở góc a (rad): nằm tiếp tuyến với vòng tròn */
export const datVong = (w, a) => { const c = Math.cos(a), s = Math.sin(a); w.a = a; w.x = w.R * c; w.z = w.R * s; w.dx = -s; w.dz = c; return w; };
/** Biến thể của hiệp này: bốc một nhóm lối đi để chặn (hoặc không chặn gì), và nấc quay lúc đầu của các vòng tường. rai: hàm rải tường thành cột nhỏ */
export function bienThe(san, rnd, rai) {
  if (!san.chan && !san.vong) return san; const r = { ...san }, them = [];
  if (san.chan) { const i = Math.floor(rnd() * (san.chan.length + 1)), c = san.chan[i - 1] || null; r.bt = c; if (c?.ds) them.push(...c.ds.map(w => ({ ...w, chanLoi: true }))); if (c?.chim) r.dungNham = san.dungNham.map((d, j) => c.chim.includes(j) ? { ...d, chim: true } : d); }
  if (san.vong) san.vong.forEach((v, i) => { const n = rnd() < 0.5 ? 0 : v.nac * Math.PI / 180; for (let j = 0; j < v.so; j++) them.push(datVong({ vg: i, R: v.r, nua: v.nua, day: 0.36 }, n + j * 2 * Math.PI / v.so)); });
  if (them.length) { r.tuong = [...(san.tuong || []), ...them]; r.cot = [...san.cot, ...rai(them)]; } return r;
}
