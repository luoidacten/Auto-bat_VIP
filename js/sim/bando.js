// SỐ LIỆU CÁC SÂN. Chỉ có số, không có luật. Sửa sân thì sửa ở đây. Luật món riêng ở sanrieng.js, sanmoi.js; con số của món ở riengso.js.
//
// BA ĐIỀU PHẢI GIỮ (người dùng dặn 29/12/2026, sau khi chê bản đồ cũ là "một đống đồ vô nghĩa"):
//   1. Mỗi sân MỘT đặc trưng, nói được bằng một câu (`y`). Mọi bức tường, cây, hoa đều xếp để phục vụ đặc trưng đó. Không trộn đặc trưng của sân khác vào.
//   2. Bố cục cố định, có lý do: đặc trưng nằm chỗ hai bên phải gặp nhau, có 2–3 lối đi, ít tường nhưng to.
//      Rìa sân cũng phải có chỗ nấp: tường gắn sát viền chia lối ngoài thành từng khoang (dòng `// rìa`), đừng dồn hết tường vào giữa.
//   3. Mỗi lần sân xuất hiện một khác (người dùng dặn tiếp 29/12/2026): `chan` là lối hiệp này đi được, hiệp sau bị chặn; `truc` là các TRỤC BIẾN THỂ, mỗi trục bốc riêng đúng một kiểu.
//      Kiểu nào cũng có `id`, `ten` (hiện đầu hiệp; bỏ trống là kiểu "không có gì thêm"), `nang` là bốc hay gặp gấp mấy. Các trường còn lại đè lên sân; tuong, cot, bui, may thì nối thêm; mon thì gộp.
//      Ép kiểu để thử, để chụp hình: `{ ...SAN.x, ep: { ten_truc: 'id', chan: 0 } }`. Luật của các món trong biến thể nằm ở santhem.js, sanquai.js.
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
/** Kiểu "không có gì thêm" của một trục */
const KO = (o = {}) => ({ id: 'khong', ...o });
/** Cổng dịch chuyển ở bốn góc hoặc hai góc chéo, kèm một trong hai kiểu tường quây */
const congGoc = (id, goc, kieu, ten) => ({ id: id + kieu, ten, congDung: goc.flatMap(([a, b]) => [[17.7 * a, 12.7 * b], [-17.7 * a, -12.7 * b]]), tuong: goc.flatMap(([a, b]) => doi(kieu === 1 ? tg(17.3 * a, 9.5 * b, 0, 1.6) : tg(15.6 * a, 13.3 * b, 90, 1.5))) });
/** Cổng ở giữa mép trái và mép phải, ba kiểu tường quây */
const congBen = (x, id) => [{ id: id + 1, ten: 'Cổng kẹp giữa hai tường', tuong: bon(tg(x - 0.4, 2.9, 0, 1.6)) }, { id: id + 2, ten: 'Cổng sau tường chéo', tuong: doi(tg(x - 2, 4.1, 42, 1.6), tg(x - 0.6, -3, 0, 1.5)) }, { id: id + 3, ten: 'Cổng chỉ mở một phía', tuong: doi(tg(x - 0.4, -2.9, 0, 1.7), tg(x - 2.6, 4.4, 90, 1.5)) }].map(o => ({ ...o, congDung: [[-x, 0], [x, 0]] }));
const NGANG = 0, DOC = 90, goc4 = (x, z) => [[-x, -z], [-x, z], [x, z], [x, -z]];

/** Món: sang = Đá Tỏa Sáng, suc = Cây Sức Mạnh, hoa = Hoa Sinh Mệnh. `chan`: các biến thể, mỗi hiệp bốc "không chặn gì" hoặc đúng một nhóm */
const SONG_NHO = { tu: 9, moi: 11, bao: 1.5, rong: 5, toc: 16, pt: 0.07, cham: 0.4, giay: 1.5 };
export const SAN_GOC = [
  // Vòng tường trong có bốn cửa chéo góc, ôm lấy hoa. Muốn vào giữa phải qua cửa, mà đứng sát tường thì ăn chông.
  { id: 'dau_truong_da', ten: 'Đấu Trường Đá', y: 'Tường nào cũng giấu chông: lại gần là chông bật ra, bị đẩy vào thì càng đau', w: 40, h: 30, vongLua: true, chong: true,
    vien: bon(tg(11.2, 14.7, NGANG, 2.2), tg(19.7, 11.4, DOC, 1.7)),                                                    // chông gắn ở tường bao ngoài
    cot: cot(0.9, goc4(13.5, 9.5)), tuong: [...doi(tg(0, -6.5, NGANG, 3.5)), ...doi(tg(-8.5, 0, DOC, 3)),
      ...bon(tg(-6.8, -12.7, DOC, 2), tg(-17.5, -5.2, NGANG, 2.2))],                                   // rìa: khoang có mái che quanh cổng ra và quanh cây
    chan: [{ ten: 'Chặn hai góc chéo', ds: doi(tg(-6, -4.75, -35, 2.6)) }, { ten: 'Chặn hai góc chéo', ds: doi(tg(-6, 4.75, 35, 2.6)) }],
    truc: {
      gai: [KO(), { id: 'bay1', ten: 'Bẫy chông dưới đất ở bốn cửa', bayGai: [...goc4(6.1, 4.8), ...hai([-11.6, -7])] }, { id: 'bay2', ten: 'Bẫy chông dưới đất ở lối ngoài', bayGai: hai([-11.3, 0], [-3.7, -9.3], [3.7, -9.3], [-5.2, 0]) }, { id: 'cua', ten: 'Chông đổi thành cưa máy', chong: null, vien: null, cuaTuong: true }],
      da: [{ id: 'roi', ten: 'Đá rơi từng cụm', giang: ['da'] }, { id: 'lan', ten: 'Đá tảng lăn qua sân', daLan: true }],
    },
    mon: { hoa: [[0, 0]], suc: hai([0, -11]) }, xuatPhat: hai([-15.5, 0]) },
  // Sáu cây khổng lồ quây một bãi trống. Đánh đổ cây nào thì đè người, rồi thân cây thành tường mới: càng đánh lâu rừng càng đổi hình.
  { id: 'rung_co_thu', ten: 'Rừng Cổ Thụ', y: 'Chặt cây khổng lồ cho đổ đè địch, thân cây nằm lại thành tường; thân cây cũng chặt được', w: 40, h: 30, vongLua: true, coThu: true,
    cot: cot(1.2, hai([0, -6.5], [-8.5, 4], [-7.5, -7]), { coThu: true }),
    tuong: doi(tg(0.4, -12.5, DOC, 2.2, { thanCay: true, nut: 3 }), tg(-17.4, -5.4, NGANG, 2.2, { thanCay: true, nut: 3 }), tg(-17.8, 9.8, NGANG, 1.9, { thanCay: true, nut: 3 })),      // rìa: cây đổ từ trước
    bui: [...cot(1.8, hai([-4, -10.6], [-12.7, 1.4])), ...cot(1.5, hai([-3.4, 2.4])), ...cot(1.7, hai([-15, -10], [-11, 10.6]))],
    chan: [{ ten: 'Cây đổ chắn lối giữa', ds: doi(tg(-3.75, -6.75, 4, 2.2, { thanCay: true, nut: 3 })) }, { ten: 'Cây đổ chắn lối bên', ds: doi(tg(-4.25, 5.25, 16.4, 2.8, { thanCay: true, nut: 3 })) }],
    truc: {
      bui: [KO(), { id: 'them', ten: 'Rừng rậm thêm bụi', bui: cot(1.4, hai([-4.7, -3.9], [-7.6, 0.2], [-16.8, -12.4], [-12, 6.4])) }],
      goc: [{ id: 'ba', ten: 'Gốc cây to ở giữa và cạnh Cây Sức Mạnh', cot: [{ x: 0, z: 0, r: 1.8, gocTo: true }, ...cot(1.4, hai([-7.4, 12.7]), { gocTo: true })] }, { id: 'mot', ten: 'Gốc cây to giữa sân', cot: [{ x: 0, z: 0, r: 1.8, gocTo: true }] }, { id: 'lon', ten: 'Gốc cây khổng lồ giữa sân', cot: [{ x: 0, z: 0, r: 2.9, gocTo: true }], mon: { hoa: hai([0, 4.1]) } }],
    },
    mon: { sang: hai([-14.5, 6.2]), hoa: hai([0, 3.6]), suc: hai([-4.5, 12]) }, xuatPhat: hai([-16.5, 0]) },
  // Hai vòng tường lồng nhau. Mỗi nhịp hai vòng quay ngược chiều một nấc: chỗ đang là cửa thành tường, chỗ đang là tường thành cửa.
  { id: 'me_cung_nguyet', ten: 'Mê Cung Nguyệt Thạch', y: 'Hai vòng tường quay một nấc theo nhịp, cửa thành tường, tường thành cửa', w: 40, h: 30, vongLua: true, cot: [],
    vong: [{ r: 10, so: 6, nua: 3.6, nac: 30 }, { r: 5, so: 4, nua: 2.35, nac: -45 }],
    tuong: [...doi(tg(-15, -6.5, DOC, 2), tg(-15, 6.5, DOC, 2)), ...bon(tg(-13.2, -11.9, NGANG, 2.2), tg(-6.2, -13.1, DOC, 1.7))],      // rìa: hành lang bốn góc
    truc: {
      xoay: [{ id: 'cua', ten: 'Cửa đá xoay giữa sân', tuong: [tg(0, 0, DOC, 1.9, { xoay: 0.42 })], mon: { hoa: hai([0, 3.3]) } }, KO()],
      gai: [KO(), { id: 'bay1', ten: 'Bẫy chông ở hành lang', bayGai: goc4(5.6, 5) }, { id: 'bay2', ten: 'Bẫy chông ở lối ngoài', bayGai: hai([-12.6, 0], [0, -11.8], [-10.2, -8.8]) }],
      tat: [1, 2].flatMap(k => [congGoc('bon', [[1, 1], [1, -1]], k, 'Cổng không gian ở bốn góc'), congGoc('cheoA', [[1, 1]], k, 'Cổng không gian ở hai góc chéo'), congGoc('cheoB', [[1, -1]], k, 'Cổng không gian ở hai góc chéo')]),
      an: [KO(), { id: 'an', ten: 'Tường ẩn hiện theo nhịp', tuong: bon(tg(5.3, 5.3, 45, 1.25, { an: 0 })).map((w, i) => ({ ...w, an: i % 2 })) }],
    },
    mon: { hoa: [[0, 0]], suc: hai([0, -7.6]) }, xuatPhat: hai([-17, 0]) },
  // Hai dải mây chẻ đảo làm ba. Chạy qua là mây sụp sau lưng: chặn được kẻ đuổi, cũng cắt luôn đường về. Chỉ có cầu đá giữa là chắc chân.
  { id: 'dao_thien_khong', ten: 'Đảo Thiên Không', y: 'Dải mây rộng sụp dây chuyền sau lưng bạn, chỉ cầu đá giữa là chắc', w: 40, h: 30, vuc: true, voCo: [[16.5, 12.5], [13, 10], [10, 8], [7.8, 6]],
    cot: cot(0.9, goc4(12, 6)), tuong: [...doi(tg(0, -7, NGANG, 2.5)), ...bon(tg(-14.4, -10.2, NGANG, 2.2), tg(-3.1, -12.6, DOC, 1.6))],      // rìa
    chan: [{ ten: 'Cầu đá bị chặn', ds: doi(tg(-6.5, 0, DOC, 1.35)) }],
    truc: { cong: congBen(18.3, 'cong'), loxo: [KO(), { id: 'co', ten: 'Lò xo mây', may: cot(0.75, hai([-10.6, 1.9], [-1.9, -5])) }],
      // Mây dày: đứng vào là khuất như bụi rậm. `lo` là đám nằm đè lên ô mây hay sụp, máy không chọn làm chỗ nằm chờ
      mayBui: [KO(), { id: 'dat', ten: 'Mây dày làm bụi nấp', bui: cot(1.7, hai([-16, 5.4], [-11, -2.4], [-10.8, 11.6])) }, { id: 'che', ten: 'Mây dày che kín chỗ sàn lở', bui: cot(2.5, hai([-6.5, -8.5], [-6.5, 4.4], [-6.5, 12.6]), { lo: true }) }] },
    mon: { mong: [-12.6, -8.5, -4.4, 4.4, 8.5, 12.6].flatMap(z => [[-6.5, z], [6.5, z]]), hoa: [[0, 0]], suc: hai([0, -10.5]) }, xuatPhat: hai([-15.5, 0]) },
  // Bốn cột dựng thành ô vuông giữa sân. Rào điện nối các cột theo ba hình lần lượt: hai bên, trên dưới, chéo. Phải canh nhịp mà qua.
  { id: 'den_sam_set', ten: 'Đền Sấm Sét', y: 'Bốn cột nối rào điện đổi hình theo nhịp, canh lúc tắt mà qua', w: 40, h: 30, vongLua: true, thuLoi: true,
    cot: cot(0.9, [[-8, -7], [8, -7], [8, 7], [-8, 7]], { thuLoi: true }), tuong: doi(tg(0, -11, NGANG, 3), tg(-13, -4.2, DOC, 2), tg(-13, 4.2, DOC, 2), tg(-12.6, -10.6, NGANG, 2.4)).concat(bon(tg(-6, -13.1, DOC, 1.7), tg(-17.9, -7.4, NGANG, 1.9))),      // rìa: hành lang quanh đền
    giang: ['set'], chan: [{ ten: 'Cửa giữa bị chặn', ds: doi(tg(-13, 0, DOC, 1.75)) }],
    truc: {
      set: [KO(), { id: 'them', ten: 'Sét đánh dồn dập', giang: ['setDay'] }],
      tuong: [KO(), { id: 'them', ten: 'Thêm tường trong đền', tuong: doi(tg(-4.6, 0, DOC, 1.6), tg(0, -4.4, NGANG, 1.6)) }],
      loxo: [KO(), { id: 'co', ten: 'Lò xo bốn góc', may: cot(0.75, goc4(16.6, 11.4)) }],
    },
    mon: { hoa: [[0, 0]], suc: hai([-13, 10.5]) }, xuatPhat: hai([-16.8, 0]) },
  // Dung nham dâng ngập cả sân theo nhịp. Năm tảng đá là chỗ duy nhất đứng được: ai giữ đá giữa thì giữ luôn hoa.
  { id: 'mieng_hoa_son', ten: 'Miệng Hỏa Sơn', y: 'Dung nham dâng ngập sân, phải giành chỗ đứng trên đá', w: 36, h: 26, vuc: true, voCo: [[15, 11], [12.6, 9.2], [10.4, 7.6], [8.4, 6.2]],
    dungNham: [{ x: 0, z: 0, r: 3.1 }, ...cot(2, [[-10, -7], [10, 7], [-10, 7], [10, -7]])],
    cot: cot(0.9, goc4(5.6, 5.6)), tuong: [...doi(tg(-6.4, 0, DOC, 1.6)), ...bon(tg(-5.4, -10.4, NGANG, 1.9), tg(-14.6, -4.6, DOC, 1.7))],      // rìa
    giang: ['lua'], chan: [{ ten: 'Hai tảng đá đã chìm', chim: [1, 2] }, { ten: 'Hai tảng đá đã chìm', chim: [3, 4] }],
    truc: {
      cau: [KO(), { id: 'vat', ten: 'Dung nham dâng thì cầu đá hiện, có vật chắn', cauAn: { vat: true } }, { id: 'trong', ten: 'Dung nham dâng thì cầu đá hiện', cauAn: { vat: false } }, { id: 'muc', ten: 'Vực Mực: giây 20 dung nham dâng và không rút nữa', nang: 1.5, dungNham: null, vucMuc: { r0: 8.6, r1: 4.6 }, voCo: [] }],
    },
    mon: { hoa: [[0, 0]], suc: hai([0, -9.6]) }, xuatPhat: hai([-14.5, 0]) },
  // Sóng thần quét dọc sân, lần từ biển dưới, lần từ biển trên. Thùng hàng nằm ngang so le thành những chỗ nấp, giữa sân thì trống trơn.
  { id: 'ben_cang_bao_to', ten: 'Bến Cảng Bão Tố', y: 'Sóng thần quét qua theo nhịp, nấp sau thùng hàng', w: 40, h: 30, vuc: 'doc', daiTrieu: true, voCo: [[20, 12.6], [20, 10.4], [20, 8.4], [20, 6.6]],
    cot: [], tuong: doi(tg(-5.4, -4.6, NGANG, 2.3), tg(-12.4, 4.6, NGANG, 2.3), tg(-13.4, -9, NGANG, 2.3), tg(4.6, -10, NGANG, 2.3), tg(-12.6, 11, NGANG, 2.3), tg(-18, -3.4, NGANG, 1.9)),      // hai bức cuối: rìa
    chan: [{ ten: 'Thùng hàng chắn lối giữa', ds: doi(tg(-9.6, 0, DOC, 2)) }, { ten: 'Thùng hàng chắn lối ngoài', ds: doi(tg(-9.2, -9, DOC, 2)) }],
    truc: {
      song: [KO(), { id: 'nho', ten: 'Có thêm sóng nhỏ quét ngang', song: SONG_NHO }], tau: [KO(), { id: 'co', ten: 'Tàu giao thương ném đồ lên bến', tauHang: true }],
      tuong: [KO(), { id: 'them', ten: 'Thêm thùng hàng', tuong: doi(tg(-7.6, 7.6, NGANG, 1.8), tg(-1.6, -13, NGANG, 1.7)) }],
    },
    mon: { hoa: [[0, 0]], suc: hai([0, -7.4]) }, xuatPhat: hai([-16.5, 0]) },
  // Sân 2 đấu 2: Ấn ở giữa. Phe nào chiếm được thì tượng khổng lồ sau ngai chém giúp một nhát.
  { id: 'ngai_vo_than', ten: 'Ngai Võ Thần', y: 'Chiếm Ấn giữa sân thì tượng khổng lồ chém giúp', w: 50, h: 34, vuc: 'nua', vongLua: true, voCo: [], voDai: true, an: { x: 0, z: 3.9, r: 2.2 },
    cot: [...cot(1, [[-10.8, -7.4], [10.8, -7.4]]), ...cot(0.9, [[-8.5, 8.6], [8.5, 8.6]])],
    tuong: [...soi(tg(-16, -7.4, DOC, 3)), tg(0, -6.4, NGANG, 3.4), ...soi(tg(-21.4, 6.2, NGANG, 2.6), tg(-15.4, 10.6, DOC, 2.4), tg(-22, -10.6, NGANG, 2.4), tg(-6.4, 13.6, NGANG, 1.9))],      // rìa: hai cánh và mép vực trước
    chan: [{ ten: 'Hai lối vào Ấn bị chặn', ds: soi(tg(-7, -1.4, 60, 2.3)) }],
    truc: { kiem: [{ id: 'co', nang: 2, kiemAn: true }, { id: 'voChu', ten: 'Ngai vàng vô chủ: không có thanh kiếm', an: null, mon: { tuongVo: null } }] },
    mon: { tuongVo: [[-5.3, -14.5], [5.3, -14.5]], hoa: [[0, 13]], suc: [[-12.4, 2.4], [12.4, 2.4]] }, xuatPhat: [[-18.5, -2], [18.5, -2], [-18.5, 2], [18.5, 2]] },
];
/** Bảy sân mới. Sân nào dựng xong luật và hình thì ghi tên vào DA_XONG ở data.js */
const HO_BEN = hai([9.4, 0]);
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
    truc: { loc: [KO(), { id: 'co', ten: 'Lốc xoáy cuốn người', locXoay: true }], bui: [KO(), { id: 'them', ten: 'Đồi mọc thêm bụi', bui: cot(1.5, hai([-12.6, -3.2], [-8.4, 8.4], [-1.6, -11], [-16.8, 6.4], [-3.2, 2.6])) }] },
    mon: { hoa: [[0, 0]], suc: hai([0, -9]) }, xuatPhat: hai([-16.5, 0]) },
  // Boong tàu nghiêng hết mạn này tới mạn kia: ai cũng trượt, thùng rượu lăn qua. Lan can giữ người lại, chỗ lan can gãy thì rơi xuống biển.
  { id: 'tau_lucas', ten: 'Con Tàu Lucas', y: 'Tàu lắc giữa bão: nghiêng là trượt, thùng rượu to cuốn người đi, pháo địch dội lên boong', w: 44, h: 20, vuc: 'doc', voCo: [[18.4, 10], [15, 10], [11.8, 10], [9, 10]],
    cot: cot(0.8, hai([-10.4, 0])), tuong: [...doi(tg(-3, 4.2, NGANG, 2.4), tg(-13.4, -3.4, NGANG, 2.3)), ...doi(tg(0, 9.4, NGANG, 8, { thap: true }), tg(-18, 9.4, NGANG, 3.6, { thap: true }), tg(18, 9.4, NGANG, 3.6, { thap: true }))],
    chan: [{ ten: 'Lan can đã vá', ds: doi(tg(-11.2, 9.4, NGANG, 2.9, { thap: true })) }, { ten: 'Lan can đã vá', ds: doi(tg(11.2, 9.4, NGANG, 2.9, { thap: true })) }],
    tauLac: true, giang: ['phao'], truc: { song: [KO(), { id: 'nho', ten: 'Có thêm sóng nhỏ quét boong', song: SONG_NHO }], kich: [KO(), { id: 'co', ten: 'Cướp biển sẽ nhảy lên tàu', phucKich: true }] },
    mon: { nghieng: [[-17, 0], [-6.8, 0], [6.8, 0], [17, 0]], hoa: [[0, 0]], suc: hai([-11, 6.2]) }, xuatPhat: hai([-19.6, 0]) },
  // Hai bệ rune trên dưới cách đều hai bên, thay phiên sáng. Mỗi bệ có tường quây ba phía, bốn cửa: vào cửa nào là lộ cửa đó.
  { id: 'dao_rune', ten: 'Đảo Rune', y: 'Hai bệ rune thay phiên sáng, phe nào đứng một mình 2,5 giây thì được phép', w: 40, h: 30, vongLua: true, cot: [],
    tuong: [...doi(tg(0, -5.4, NGANG, 3.2)), ...bon(tg(7, 9.4, DOC, 2.2), tg(-13.4, -7.2, DOC, 2.3), tg(-16.9, -11.6, NGANG, 2.2))],      // hai bộ cuối: rìa
    chan: [{ ten: 'Cửa trong bị chặn', ds: bon(tg(5.1, 6.4, 26.6, 1.8)) }, { ten: 'Cửa ngoài bị chặn', ds: bon(tg(7, 13.3, DOC, 1.35)) }],
    truc: { an: [KO(), { id: 'an', ten: 'Tường rune ẩn hiện theo nhịp', tuong: [...doi(tg(-6.6, 0, DOC, 1.8, { an: 0 })), ...bon(tg(9.8, 5, NGANG, 1.5, { an: 1 }))] }], cong: congBen(18.5, 'cong') },
    mon: { rune: [[0, -9.4], [0, 9.4]], hoa: [[0, 0]], suc: hai([-11.5, 0]) }, xuatPhat: hai([-16.5, 0]) },
  // Cỏ cao phủ gần kín sân, chừa một lối mòn ở giữa. Hai cánh đồng lớn nằm chéo, mỗi cánh một chum lửa; hai cánh nhỏ ở hai góc kia. Đánh đổ chum là cả cánh đồng cháy lan,
  // nhưng CẢ HIỆP CHỈ CHÁY MỘT LẦN rồi cỏ mọc lại hết (người dùng dặn 29/12/2026): phải chọn đúng lúc mà đốt.
  { id: 'dong_co_gvant', ten: 'Đồng Cỏ Gvant', y: 'Cỏ cao khắp nơi giấu người; đánh đổ chum lửa thì cỏ cháy lan, cả hiệp chỉ một lần', w: 40, h: 30, vongLua: true, cot: cot(0.9, hai([-13.6, -10.6])),
    bui: cot(2.25, hai([-12.2, -6.2], [-9.4, -8.6], [-9.2, -5], [-6.2, -7.4], [-6, -3.8], [-3, -5.8], [0.2, -7.4], [-10.6, -11.8], [-6.7, -11.2], [0, -11.4], [3.2, -8.6], [3.4, -5.4], [-15.2, -5.4], [-12.6, -3.2],
      [9.5, -8.2], [9.8, -11.8], [12.6, -5.8], [16.2, -7.6], [16.6, -11.6], [12.8, -12.8])),
    tuong: doi(tg(-9.4, 4.4, -20, 2.6), tg(-2.6, 8.6, NGANG, 2.4), tg(-17.4, 5.2, NGANG, 1.9), tg(-7.4, -12.9, DOC, 1.7), tg(-17.7, -7.8, NGANG, 1.7), tg(3.6, -12.6, DOC, 1.9)),      // bốn bức cuối: rìa
    chan: [{ ten: 'Lối giữa cánh đồng bị rào', ds: doi(tg(-4.9, 5.9, 48, 1.6)) }, { ten: 'Lối ngoài bị rào', ds: doi(tg(-7.6, 11.8, DOC, 2.4)) }],
    truc: { troi: [KO({ nang: 3 }), { id: 'de', ten: 'Đàn dê hoang đang tới', nang: 3, danThu: 'de' }, { id: 'dinhMenh', ten: 'NGÀY ĐỊNH MỆNH', nang: 1.5, danThu: 'quy', dinhMenh: true, mon: { hoa: null } }] },
    mon: { chum: hai([-3.4, -10.4]), sang: hai([-14.6, 0.6]), hoa: [[0, 0]], suc: hai([-13, 9.6]) }, xuatPhat: hai([-17, -2.4]) },
  // Quả cầu pha lê giữa sân quét hai tia đối nhau như kim đồng hồ. Tường quanh sân cản tia: đi theo bóng tường hoặc chạy vòng cùng chiều kim.
  { id: 'hoc_vien', ten: 'Học Viện Pháp Thuật', y: 'Hai tia từ cầu pha lê quét vòng như kim đồng hồ, tường cản được tia', w: 40, h: 30, vongLua: true, laser: true,
    cot: cot(1.2, [[0, 0]], { phaLe: true }), tuong: [...doi(tg(7, 5.5, -52, 2.3), tg(0, 9.5, NGANG, 2.6), tg(13.5, 0, DOC, 2.2)), ...doi(tg(-7, 5.5, 52, 2.3)), ...bon(tg(-15.6, -7.6, NGANG, 2.4), tg(-5.4, -12.9, DOC, 1.7))],      // hai bộ cuối: rìa, dãy kệ sách sát tường
    chan: [{ ten: 'Lối chéo trong bị chặn', ds: bon(tg(4.1, 8.4, -36.3, 1.45)) }, { ten: 'Lối chéo ngoài bị chặn', ds: bon(tg(11, 2.95, -16.3, 2.2)) }],
    songNL: { soi: true, cam: true }, truc: { tia: [KO(), { id: 'tat', ten: 'Tia lúc tắt lúc bật', laser: { tat: true } }, { id: 'thap', ten: 'Bốn tia chữ thập', laser: { so: 4 } }], sach: [KO(), { id: 'co', ten: 'Sách ma thuật bay lạc vào sân', sachMa: true }] },
    mon: { hoa: [[0, 12.4]], suc: [[-9, -11.4], [9, -11.4]] }, xuatPhat: hai([-16.8, 0]) },
  // Đảo hình khuyên, giữa là giếng gió. Gió thổi thì nhảy vào là bay vèo sang bờ kia, gió lặng thì cái giếng chỉ là vực.
  { id: 'dao_latter', ten: 'Đảo Nổi Latter', y: 'Giếng gió giữa đảo: gió thổi thì nhảy vào bay sang bờ kia, gió lặng thì là vực', w: 40, h: 30, vuc: true, voCo: [[17, 12.6], [14, 11], [11.6, 9.6], [10, 8.6]], ho: { r: 5 },
    cot: [], tuong: [...bon(tg(9.6, 6.4, 40, 2.3)), ...doi(tg(13.6, 0, DOC, 2)), ...bon(tg(-16.4, -9.4, NGANG, 1.9), tg(-2.6, -12.7, DOC, 1.6))],      // hai bộ cuối: rìa
    chan: [{ ten: 'Lối vòng quanh giếng bị chặn', ds: doi(tg(0, 8.2, DOC, 1.9)) }, { ten: 'Lối ngoài bị chặn', ds: bon(tg(12.4, 11.6, DOC, 3)) }],
    truc: {
      gio: [KO({ nang: 2 }), { id: 'hut', ten: 'Gió hút: giếng kéo người vào', ho: { r: 5, hut: true } }, { id: 'lang', ten: 'Ngày không gió', ho: { r: 5, lang: true } }],
      ho: [KO({ nang: 2 }), ['haiBen', 'Thêm hố hai bên', HO_BEN], ['bonGoc', 'Thêm hố bốn góc', goc4(10, 10.8)], ['cheoA', 'Thêm hố hai góc chéo', hai([10, 10.8])], ['cheoB', 'Thêm hố hai góc chéo', hai([10, -10.8])], ['benCheo', 'Thêm bốn hố', [...HO_BEN, ...hai([10, 10.8])]], ['tatCa', 'Sáu hố khắp đảo', [...HO_BEN, ...goc4(10, 10.8)]]].map(o => Array.isArray(o) ? { id: o[0], ten: o[1], hoNho: o[2] } : o),
    },
    mon: { hoa: [[0, 11.8]], suc: [[-6.5, -11.4], [6.5, -11.4]] }, xuatPhat: hai([-16.6, 0]) },
  // Sương không giấu được ai lâu: năm giây một lần máy quét lộ hết. Tường xếp thành phòng thí nghiệm có cửa bốn phía, cổng ở bốn góc để đổi chỗ ngay sau khi bị lộ.
  { id: 'vien_cong_nghe', ten: 'Viện Công Nghệ Cao', y: 'Cứ 5 giây máy quét lộ hết mọi người: bị lộ thì đổi chỗ bằng cổng, lò xo', w: 40, h: 30, vongLua: true, mayQuet: true,
    cot: cot(0.9, goc4(12.4, 3.4), { may: true }), tuong: [...doi(tg(-5.6, 0, DOC, 2.1), tg(0, -8.2, NGANG, 2.7)), ...bon(tg(-9.4, -7, -38, 2.2), tg(-15.7, -8.6, NGANG, 1.9), tg(-5.8, -13.2, DOC, 1.6))],      // hai bộ cuối: rìa
    congDung: [[-17.6, -12.4], [17.6, 12.4], [-17.6, 12.4], [17.6, -12.4]], may: cot(0.75, goc4(10.4, 11.6)),
    chan: [{ ten: 'Cửa trên dưới bị khóa', ds: bon(tg(4.6, 8.2, 0, 1.5)) }, { ten: 'Cửa bên bị khóa', ds: bon(tg(6.4, 4.2, 52, 1.9)) }],
    truc: { phao: [{ id: 'co', ten: 'Pháo laser công phá băng qua sân', nang: 2, phaoLaser: true }, KO()], song: [KO(), { id: 'co', ten: 'Sóng áp chế: câm lặng cả sân', songNL: { cam: true } }] },
    mon: { hoa: [[0, 0]], suc: hai([0, -11.4]) }, xuatPhat: hai([-16.8, 0]) },
  // Đảo của quỷ: ai cũng nấp được trong Vùng Hư Ảnh, đổi lại mắt kém đi. Bão bóng đêm tới thì cả hai bên cùng mù.
  { id: 'dao_quy', ten: 'Đảo Quỷ', y: 'Vào Vùng Hư Ảnh là được ngụy trang nhưng nhìn gần; bão bóng đêm làm mù tất cả theo nhịp', w: 40, h: 30, vuc: true, voCo: [[17, 12.6], [14, 10.6], [11, 8.6], [8, 6.4]], baoDem: true,
    cot: cot(0.8, goc4(11.6, 4.4), { cayQuy: true }), tuong: [...doi(tg(-5.6, -3.6, 32, 2.3), tg(0, -8.8, NGANG, 2.3), tg(-10.8, 8.6, -24, 2.2)), ...bon(tg(-16.6, -8.4, NGANG, 1.8), tg(-4.4, -13.1, DOC, 1.5))],      // rìa
    chan: [{ ten: 'Lối giữa bị chặn', ds: doi(tg(-7.6, 1.4, DOC, 1.6)) }, { ten: 'Lối trên bị chặn', ds: doi(tg(-6.6, -9.4, 60, 1.7)) }],
    truc: { cho: [
      { id: 'hai', ten: 'Hư ảnh hai bên', huAnh: hai([-9.6, -1.4, 2.6]), thucVat: [...hai([-3.4, -6, 'nam'], [-13.6, 3, 'an'], [-6.8, 5.4, 'nam'])] },
      { id: 'tren', ten: 'Hư ảnh trên dưới', huAnh: hai([0, -5.8, 2.4], [-14.2, -11, 1.9]), thucVat: [...hai([-8.6, -6.6, 'an'], [-10, 1, 'nam'], [-2.8, 5.2, 'an'])] },
      { id: 'giua', ten: 'Hư ảnh lớn giữa đảo', huAnh: [[0, 0, 3.6], ...hai([-12.6, -5, 1.9])], thucVat: [...hai([-8.4, 4.6, 'nam'], [-7.4, -6.4, 'nam'], [-13.6, 11, 'an'])] },
      { id: 'bon', ten: 'Hư ảnh bốn góc', huAnh: goc4(9, 6.6).map(([x, z]) => [x, z, 2.1]), thucVat: [...hai([-10.4, 0, 'an'], [-2.6, -4.6, 'nam'], [-13.4, -11, 'nam'])] },
      { id: 'cheo', ten: 'Hư ảnh nằm chéo', huAnh: hai([-5, 3, 2.3], [-13, 8.6, 2.1]), thucVat: [...hai([-9.2, -4.4, 'nam'], [-2.4, 6.6, 'an'], [-13.8, -4.6, 'an'], [-7.8, 11.4, 'nam'])] },
    ] },
    mon: { hoa: [[0, 0]], suc: hai([-7.6, 13]) }, xuatPhat: hai([-16.4, 0]) },
];
/** Phóng sân Solo cho Võ Đài: vị trí nhân PHONG, tường dài ra; cột, bụi, vật thể, vùng nguy hiểm giữ nguyên cỡ */
export const PHONG = 1.15;
/** Mọi chỗ đặt `ds` trong sân nhân k lần. Trường mới có tọa độ thì thêm vào đây */
export function phongTo(s, k) { return { ...phongPhan(s, k), w: s.w * k, h: s.h * k }; }
function phongPhan(s, k) {
  const Q = ds => ds?.map(([x, z, ...q]) => [x * k, z * k, ...q]), P = o => ({ ...o, x: o.x * k, z: o.z * k }), W = o => ({ ...P(o), nua: o.nua * k }), r = { ...s };
  for (const f of ['cot', 'may', 'bui', 'dungNham']) if (s[f]) r[f] = s[f].filter(c => !c.w).map(P); for (const f of ['tuong', 'bang', 'vien']) if (s[f]) r[f] = s[f].map(W); for (const f of ['thung', 'cong', 'phu', 'xuatPhat', 'congDung', 'bayGai', 'hoNho', 'huAnh', 'thucVat']) if (s[f]) r[f] = Q(s[f]);
  if (s.vucMuc) r.vucMuc = { ...s.vucMuc, r0: s.vucMuc.r0 * k, r1: s.vucMuc.r1 * k }; if (s.truc) r.truc = Object.fromEntries(Object.entries(s.truc).map(([t, ds]) => [t, ds.map(o => phongPhan(o, k))]));
  if (s.vong) r.vong = s.vong.map(v => ({ ...v, r: v.r * k, nua: v.nua * k })); if (s.chan) r.chan = s.chan.map(c => c.ds ? { ...c, ds: c.ds.map(W) } : c); if (s.mon) r.mon = Object.fromEntries(Object.entries(s.mon).map(([m, ds]) => [m, ds && Q(ds)])); if (s.voCo) r.voCo = s.voCo.map(p => p.map(v => v * k)); if (s.an) r.an = P(s.an); if (s.ho) r.ho = { ...s.ho, r: s.ho.r * k }; return r;
}
/** Bức tường thứ i của vòng v, ở góc a (rad): nằm tiếp tuyến với vòng tròn */
export const datVong = (w, a) => { const c = Math.cos(a), s = Math.sin(a); w.a = a; w.x = w.R * c; w.z = w.R * s; w.dx = -s; w.dz = c; return w; };
/** Biến thể của hiệp này: bốc một nhóm lối đi để chặn (hoặc không chặn gì), và nấc quay lúc đầu của các vòng tường. rai: hàm rải tường thành cột nhỏ */
export function bienThe(san, rnd, rai) {
  if (!san.chan && !san.vong && !san.truc) return san; const r = { ...san }, them = [];
  if (san.truc) {
    r.bv = {}; for (const k in san.truc) {
      const D = san.truc[k], v0 = rnd() * D.reduce((s, o) => s + (o.nang || 1), 0); let v = v0, c = D[D.length - 1]; for (const o of D) if ((v -= o.nang || 1) < 0) { c = o; break; } const e = san.ep?.[k]; if (e) c = D.find(o => o.id === e) || c; r.bv[k] = c;
      for (const f in c) { if (['id', 'ten', 'nang'].includes(f)) continue; if (f === 'mon') r.mon = { ...r.mon, ...c.mon }; else if (f === 'tuong') them.push(...c.tuong); else if (['cot', 'bui', 'may'].includes(f)) r[f] = [...(r[f] || []), ...c[f]]; else r[f] = c[f]; }
    }
  }
  if (san.chan) { const i0 = Math.floor(rnd() * (san.chan.length + 1)), i = san.ep?.chan ?? i0, c = san.chan[i - 1] || null; r.bt = c; if (c?.ds) them.push(...c.ds.map(w => ({ ...w, chanLoi: true }))); if (c?.chim && r.dungNham) r.dungNham = san.dungNham.map((d, j) => c.chim.includes(j) ? { ...d, chim: true } : d); }
  if (san.vong) san.vong.forEach((v, i) => { const n = rnd() < 0.5 ? 0 : v.nac * Math.PI / 180; for (let j = 0; j < v.so; j++) them.push(datVong({ vg: i, R: v.r, nua: v.nua, day: 0.36 }, n + j * 2 * Math.PI / v.so)); });
  if (them.length) { r.tuong = [...(san.tuong || []), ...them]; r.cot = [...r.cot, ...rai(them)]; } return r;
}
