// SỐ LIỆU. Lấy từ THIET_KE_TONG.md và 6_TUONG_MAU.md. Muốn chỉnh cân bằng thì chỉnh ở đây.
export const DT = 1 / 60;

export const LUAT = {
  banKinhTuong: 0.5,          // 1 đv = bề ngang một tướng
  manaHoi: 6, manaHoiPt: 0.01,          // tướng dùng mana hồi 1% mana tối đa mỗi giây (đợt 16), tài nguyên riêng thì dùng hoiNL hoặc 6
  suyDanh: 0.25, suyCham: 0.15,          // Suy Yếu
  choangTuong: 0.5, choangMoiDv: 0.1, choangToiDa: 1,
  satThuongTuong: 40, satThuongTuongCap: 10, hoiDapTuong: 4,
  truVungTu: 2, truVungGiay: 2, truVungGiam: 0.5,
  gocTruot: 0.35,             // đẩy gần song song với tường thì trượt theo tường, không tính là đập
  hoiDauS4: 8,                // chiêu cuối vào hiệp còn hồi 8 giây
  noiSau: 0.05, buocDanh: 2.6,         // chiêu kế cắt được phần thu của đòn trước sau 0,05 giây; đánh gần thì bước tới 2,6 đv/giây lúc vung
  hoaTrong: 0.1,              // cùng gục trong 0,1 giây là hòa
  // vòng lửa: từ giây 45, thu từ góc sân về bán kính 2,6 trong 40 giây
  luaTu: 45, luaR0: 13.6, luaR1: 2.6, luaGiay: 40, luaMau: 0.03, luaNhip: 0.25,
  // cuối hiệp: từ giây 75, mọi sát thương +10% mỗi 3 giây
  dietTu: 75, dietMoi: 3, dietThem: 0.1, dietHoi: 0.4, tranKhien: 0.5, tranGiamHoi: 0.6, tranCuoi: 0.65, phaKhien: 0.35,      // từ giây 75 hồi máu và khiên mới còn 40%; tổng khiên trên một người tối đa nửa máu
  // đá lở (tài liệu chỉ ghi "có báo trước, choáng 0,5 giây", các số còn lại tự chọn)
  // sàn vực: 5 giây đầu có rào sáng; từ giây 45 rìa vỡ từng mảng, báo trước 1,5 giây
  raoGiay: 5, voTu: 45, voMoi: 6.5, voBao: 1.5, voMau: 0.15, voCo: [[10, 7], [9, 7], [8, 6], [7, 5], [6, 4], [5, 4]],
  mayQuang: 5, mayGiay: 0.5, mayHoi: 6,
  daTu: 12, daMoi: 9, daBao: 1.2, daR: 1.25, daChoang: 0.5, daLech: 1.8,
};

/** Tường dài: đoạn thẳng tâm (x, z), nghiêng `do` độ so với trục ngang, dài 2·nua, dày 2·day.
 *  Kiểu: mặc định cao (chắn người, tầm nhìn, đạn); thap: chỉ chắn chân, chiêu lướt nhảy qua được; nut: tường nứt, trúng 3 chiêu hoặc bị người đập vào thì vỡ; xoay: cổng đá tự quay (rad/giây) */
const tg = (x, z, doc, nua, o = {}) => { const g = doc * Math.PI / 180; return { x, z, dx: Math.cos(g), dz: Math.sin(g), nua, day: o.thap ? 0.28 : 0.36, ...o }; };
const doi = (...ds) => ds.flatMap(w => [w, { ...w, x: -w.x, z: -w.z }]);                       // thêm bản đối xứng qua tâm sân
/** Tường cao rải thêm chuỗi cột nhỏ (`w` trỏ về bức tường) vào `cot`, để mọi luật về tầm nhìn và đường đạn chạy sẵn. Va chạm thì tính theo đoạn thẳng cho mượt */
export function raiTuong(tuong) { return tuong.flatMap(w => { if (w.thap) return []; const L = w.nua - w.day * 0.4, n = Math.max(1, Math.ceil(2 * L / 0.42)); return Array.from({ length: n + 1 }, (_, i) => { const l = -L + 2 * L * i / n; return { x: w.x + w.dx * l, z: w.z + w.dz * l, r: w.day, w, l }; }); }); }
const rai = s => { if (s.tuong) s.cot = [...s.cot.filter(c => !c.w), ...raiTuong(s.tuong)]; return s; };

// Đấu Trường Đá: 22 × 16 đv, 4 cột
export const SAN_DA = {
  id: 'dau_truong_da', ten: 'Đấu Trường Đá', w: 22, h: 16, vongLua: true,
  hai: { loai: 'da', tu: LUAT.daTu, moi: LUAT.daMoi, bao: LUAT.daBao, r: LUAT.daR, lech: LUAT.daLech, choang: LUAT.daChoang },
  cot: [[-5, -3.2], [5, -3.2], [-5, 3.2], [5, 3.2]].map(([x, z]) => ({ x, z, r: 0.8 })),
  tuong: doi(tg(0, 3.7, 0, 1.5, { nut: 3 })), phu: [[0, 0]],
  xuatPhat: [[-7.5, 0], [7.5, 0]],
};

// Đảo Thiên Không: mép vực, bị đẩy ra ngoài là rớt. Bốn bệ mây ở gần mép bật người về giữa sân.
export const SAN_DAO = {
  id: 'dao_thien_khong', ten: 'Đảo Thiên Không', w: 22, h: 16, vuc: true,
  cot: [[-3.4, -4], [3.4, 4]].map(([x, z]) => ({ x, z, r: 0.75 })),
  may: [[-9.4, 5.6], [9.4, -5.6], [9.4, 5.6], [-9.4, -5.6]].map(([x, z]) => ({ x, z, r: 0.75 })),
  tuong: doi(tg(3.9, -2.9, 0, 1.3)), cong: [[-5.6, -4.6], [5.6, 4.6]],
  xuatPhat: [[-7, 0], [7, 0]],
};
// Đền Sấm Sét: có tường, sét giáng gần từng tướng, báo trước 1 giây (sát thương tự chọn)
export const SAN_DEN = {
  id: 'den_sam_set', ten: 'Đền Sấm Sét', w: 22, h: 16, vongLua: true,
  hai: { loai: 'set', tu: 10, moi: 7, bao: 1, r: 1.3, lech: 1.6, st: 70, stCap: 6 },
  cot: [[0, -4.6], [0, 4.6], [-6, 0], [6, 0]].map(([x, z]) => ({ x, z, r: 0.75 })),
  tuong: doi(tg(3.5, 3.1, 45, 1.35), tg(3.5, -3.1, -45, 1, { thap: true })), phu: [[0, 0]],
  xuatPhat: [[-8.5, 0], [8.5, 0]],
};
// Miệng Hỏa Sơn: vực, sàn nhỏ, dung nham phun ở ba chỗ: gần mỗi tướng một chỗ và một chỗ bất kỳ
export const SAN_LUA = {
  id: 'mieng_hoa_son', ten: 'Miệng Hỏa Sơn', w: 18, h: 13, vuc: true, voCo: [[8, 5.5], [7, 5], [6, 4.5], [5, 4]],
  hai: { loai: 'dungNham', tu: 8, moi: 8, bao: 1.2, r: 1.4, lech: 2.2, them: 1, st: 80, stCap: 7 },
  cot: [[0, -3.6], [0, 3.6]].map(([x, z]) => ({ x, z, r: 0.8 })),
  tuong: doi(tg(3.8, 2.6, 25, 1.1, { thap: true })), thung: [[-3.9, 2.4], [3.9, -2.4]],
  may: [[-7.6, 4.8], [7.6, -4.8], [7.6, 4.8], [-7.6, -4.8]].map(([x, z]) => ({ x, z, r: 0.75 })),      // luồng khí nóng, bật vào trong như bệ mây (tự thêm: thiếu nó thì tướng đánh xa thua 95%)
  xuatPhat: [[-6, 0], [6, 0]],
};
// Bến Cảng Bão Tố: vực, sóng quét ngang một dải sàn: 60 sát thương, chậm 40% trong 1,5 giây, không đẩy
export const SAN_CANG = {
  id: 'ben_cang_bao_to', ten: 'Bến Cảng Bão Tố', w: 22, h: 16, vuc: true,
  song: { tu: 12, moi: 11, bao: 1.5, rong: 5, toc: 16, st: 60, cham: 0.4, giay: 1.5 },
  cot: [[-5, -3.2], [5, -3.2], [-5, 3.2], [5, 3.2]].map(([x, z]) => ({ x, z, r: 0.8 })),
  tuong: doi(tg(0, 3.9, 0, 1.6)), thung: [[-2.6, 1.7], [2.6, -1.7], [7.4, 4.6], [-7.4, -4.6]],
  may: [[-9.4, 5.6], [9.4, -5.6]].map(([x, z]) => ({ x, z, r: 0.75 })),      // vòi nước, bật vào trong như bệ mây (tự thêm)
  xuatPhat: [[-7, 0], [7, 0]],
};
// Rừng Cổ Thụ: có tường. Gốc cây chắn đạn, bụi rậm che người đứng trong (luật ở sim.js, hàm thay). Bố cục đối xứng qua tâm.
export const SAN_RUNG = {
  id: 'rung_co_thu', ten: 'Rừng Cổ Thụ', w: 22, h: 16, vongLua: true,
  cot: [[0, 0, 1], [-4.4, -2.7, 0.7], [4.4, 2.7, 0.7], [-1.9, 4.3, 0.6], [1.9, -4.3, 0.6], [-7.7, 4.6, 0.65], [7.7, -4.6, 0.65]].map(([x, z, r]) => ({ x, z, r })),
  tuong: doi(tg(1.1, 2.9, 16, 1.25, { thap: true }), tg(-7, -2, 80, 1.1, { thap: true })), phu: [[-4.6, 5.6], [4.6, -5.6]],
  bui: [[-4.7, 1.9, 1.35], [4.7, -1.9, 1.35], [2.3, 5.9, 1.3], [-2.3, -5.9, 1.3]].map(([x, z, r]) => ({ x, z, r })),
  xuatPhat: [[-8.5, 0], [8.5, 0]],
};
// Ngai Võ Thần: chỉ có ở Võ Đài. Nửa sau (z < 0) là tường, nửa trước (z > 0) là vực. Giữa sân có Ấn Võ Thần. Hai luồng gió ở góc trước là tự thêm như các sân vực khác.
export const SAN_NGAI = {
  id: 'ngai_vo_than', ten: 'Ngai Võ Thần', w: 30, h: 22, vuc: 'nua', vongLua: true, voCo: [], voDai: true, an: { x: 0, z: 2.4, r: 1.7 },
  cot: [[-6.4, -4.6, 0.95], [6.4, -4.6, 0.95], [-5, 5, 0.8], [5, 5, 0.8]].map(([x, z, r]) => ({ x, z, r })),
  tuong: [tg(-9.6, -4.6, 90, 1.7), tg(9.6, -4.6, 90, 1.7), tg(0, -3.8, 0, 1.9, { nut: 3 }), tg(-9, 4.4, 30, 1.3, { thap: true }), tg(9, 4.4, -30, 1.3, { thap: true })],
  may: [[-12.8, 8.8], [12.8, 8.8]].map(([x, z]) => ({ x, z, r: 0.8 })), hoa: [[0, -7.4], [0, 7.4]],
  xuatPhat: [[-10, -1.5], [10, -1.5], [-10, 1.5], [10, 1.5]],
};
// Mê Cung Nguyệt Thạch (tự thêm theo yêu cầu "tường dài mới"): tường đá trăng ngoằn ngoèo, cổng đá xoay giữa sân, hai cổng dịch chuyển
export const SAN_ME = {
  id: 'me_cung_nguyet', ten: 'Mê Cung Nguyệt Thạch', w: 22, h: 16, vongLua: true, cot: [],
  tuong: [tg(0, 0, 90, 1.9, { xoay: 0.42 }), ...doi(tg(-4.7, -3.6, 0, 1.9), tg(-6.4, 2.6, 90, 1.7), tg(1.2, 4.7, 90, 1.2, { nut: 3 }), tg(4.4, 0.6, 0, 1, { thap: true }))],
  cong: [[-9.2, 6], [9.2, -6]], phu: [[-3.4, 4.6], [3.4, -4.6]],
  xuatPhat: [[-8.5, 0], [8.5, 0]],
};
export const SAN = Object.fromEntries([SAN_DA, SAN_RUNG, SAN_ME, SAN_DAO, SAN_DEN, SAN_LUA, SAN_CANG, SAN_NGAI].map(s => [s.id, rai(s)]));
/** Thứ tự sân của một trận: `dau` là sân mở màn (người chơi chọn, không có thì bốc), mỗi hiệp sau sang một sân khác, hết danh sách thì quay vòng. Còn chọn được thì sân có vực và sân có tường xen kẽ nhau */
export function xepSan(rnd, { dau = null, cam = [], voDai = false } = {}) {
  const con = Object.keys(SAN).filter(k => (voDai || !SAN[k].voDai) && k !== dau && !cam.includes(k)), r = dau ? [dau] : [];
  while (con.length) { const hop = r.length ? con.filter(k => !!SAN[k].vuc !== !!SAN[r.at(-1)].vuc) : con, D = hop.length ? hop : con, k = D[Math.floor(rnd() * D.length)]; con.splice(con.indexOf(k), 1); r.push(k); }
  return r.map(k => voDai ? sanVoDai(SAN[k]) : SAN[k]);
}
/** Sân Solo phóng to cho Võ Đài (khoảng 30 × 22). Cột, bụi, bệ bật, mốc vỡ giãn ra theo */
export function sanVoDai(s) {
  if (s.voDai) return s; const k = 30 / 22, Q = ds => ds?.map(([x, z]) => [x * k, z * k]), P = o => ({ ...o, x: o.x * k, z: o.z * k, r: o.r * 1.15 }), [[x0, z0], [x1, z1]] = s.xuatPhat.map(p => p.map(v => v * k));
  return rai({ ...s, w: s.w * k, h: s.h * k, voDai: true, phong: k, cot: s.cot.filter(c => !c.w).map(P), tuong: s.tuong?.map(w => ({ ...w, x: w.x * k, z: w.z * k, nua: w.nua * k, day: w.day * 1.1 })), thung: Q(s.thung), cong: Q(s.cong), phu: Q(s.phu), may: s.may?.map(P), bui: s.bui?.map(P), voCo: (s.voCo || LUAT.voCo).map(p => p.map(v => v * k)), song: s.song && { ...s.song, rong: s.song.rong * 1.2 }, xuatPhat: [[x0, z0 - 1.5], [x1, z1 - 1.5], [x0, z0 + 1.5], [x1, z1 + 1.5]] });
}

// chiso: [cấp 1, tăng mỗi cấp]; tocDanh tăng theo %
// chiêu: kieu là cách chạy trong sim.js; hoi, st là mảng theo cấp chiêu
export const TUONG = {
  valerius: {
    ten: 'Valerius', mau: 0x5aa9ff,
    chiso: { mau: [1590, 145], smvl: [62, 3.4], giap: [36, 4.2], khang: [32, 2], tocDanh: [0.68, 2], tocChay: 3.6, tam: 1.7, mana: [300, 40] },
    danh: { tung: 0.3, thu: 0.32, xa: false },
    noiTai: { ten: 'Công Thủ', giam: 0.06, tang: 3, st0: 20, stCap: 1 },
    uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'quet', ten: 'Chém Vòng Cung', phim: 'Q', hoi: [7, 6.5, 6, 5.5, 5], mana: 40, tung: 0.15, tam: 2.5, goc: 130, st: [95, 122, 149, 179, 210], smvl: 0.7, cham: 0.2, chamGiay: 1, thu: 0.3 },
      s2: { kieu: 'dam', ten: 'Đâm Thẳng', phim: 'E', hoi: [9, 8.5, 8, 7.5, 7], mana: 50, tung: 0.2, dai: 5, rong: 0.35, st: [80, 110, 140, 170, 200], smvl: 0.8, mauMat: 0.08, thu: 0.35 },
      s3: {
        kieu: 'khien', ten: 'Khiên Chắn', phim: 'F', hoi: [14, 13, 12, 11, 10], mana: 60,
        gio: 1, giam: 0.6, gocDo: 150, chamKhiGio: 0.3,
        huc: 2.5, tocHuc: 17, rong: 0.55, st: [60, 95, 130, 165, 200], smvl: 0.6, day: 2.5, choang: 0.5, cam: 1, thu: 0.35,
      },
      s4: { kieu: 'battu', ten: 'Chiến Thần Bất Tử', phim: 'R', hoi: [90, 75, 60], mana: 100, tung: 0.5, giay: [4, 4.5, 5], nhanh: 0.3, them: [0.25, 0.35, 0.45], tra: 0.6, traMax: [0.25, 0.3, 0.35], vungXa: 3.5, thu: 0.1, tuThan: true, liLuc: true },
      p: { kieu: 'xoay', ten: 'Cuồng Phong', phim: 'Shift', hoi: [10], mana: 30, tung: 0.1, tam: 2.4, st0: 40, stCap: 8, smvl: 0.4, nhanh: 0.45, nhanhGiay: 1.5, cham: 0.3, chamGiay: 1, thu: 0.2, tuThan: true },
    },
  },
  elara: {
    ten: 'Elara', mau: 0x7ad67a,
    chiso: { mau: [1400, 160], smvl: [54, 3], giap: [26, 3.8], khang: [30, 1.4], tocDanh: [0.68, 3], tocChay: 3.3, tam: 6.2, mana: [320, 40] },
    danh: { tung: 0.24, thu: 0.22, xa: true, tocDan: 19 },
    noiTai: { ten: 'Phong Thái Tinh Linh', nhanh: 0.08, nhanhLui: 0.2, giamCham: 0.4, neHoi: 10, nham: { giay: 4, hoi: 5, them: [0.08, 0.1, 0.12, 0.14, 0.16] } },
    uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'lien', ten: 'Liên Xạ', phim: 'Q', hoi: [7, 6.5, 6, 5.5, 5], mana: 40, tung: 0.1, so: 3, nhip: 0.12, lui: 0.12, dai: 7.5, rong: 0.18, tocDan: 21, st: [15, 22, 30, 37, 45], smvl: 0.4, thu: 0.22 },
      s2: {
        kieu: 'keo', ten: 'Kéo Căng Dây', phim: 'E', giu: true, hoi: [12, 11, 10, 9, 8], mana: 60,
        tich: 1.5, cham: 0.4, dai: 12, rong: 0.3, tocDan: 34, st: [70, 110, 150, 190, 230], smvl: 1, day: 2, thu: 0.3,
      },
      s3: { kieu: 'nhay', ten: 'Sao Băng Lùi', phim: 'F', hoi: [14, 13, 12, 11, 10], mana: 50, tung: 0.05, lui: 3.5, bay: 0.4, no: 0.18, tam: 4.6, goc: 70, st: [60, 90, 120, 150, 180], smvl: 0.4, cham: 0.4, chamGiay: 1.5, thu: 0.2 },
      s4: { kieu: 'thantien', ten: 'Thần Tiễn', phim: 'R', hoi: [90, 75, 60], mana: 100, tung: 0.6, dai: 30, rong: 0.6, tocDan: 24, st: [450, 675, 900], smvl: 1.6, xaThem: [0.04, 0.4], choang: [0.5, 1.25], xaNhat: 14, thu: 0.4 },
      p: { kieu: 'non', ten: 'Tên Hình Nón', phim: 'Shift', hoi: [10], mana: 30, tung: 0.08, tam: 3.4, goc: 60, st0: 30, stCap: 6, smvl: 0.35, day: 1.6, thu: 0.25 },
    },
  },
};

/** Cấp từng chiêu ở một cấp tướng: mỗi cấp 1 điểm; S4 lên ở 6, 11, 15; ba chiêu thường học đủ trước rồi mới dồn theo thứ tự ưu tiên. */
export function capChieu(cap, uuTien) {
  const r = { s1: 0, s2: 0, s3: 0, s4: 0, p: 1 };
  for (let c = 1; c <= cap; c++) {
    if (c === 6 || c === 11 || c === 15) { r.s4++; continue; }
    const k = uuTien.find(k => !r[k]) || uuTien.find(k => r[k] < Math.min(5, Math.ceil(c / 2)));
    if (k) r[k]++;
  }
  return r;
}
