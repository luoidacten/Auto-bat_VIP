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
  // vòng lửa: từ giây 60, thu từ góc sân về bán kính 4 trong 40 giây (BAN_DO_MOI mục 1.2)
  luaTu: 60, luaR0: null, luaR1: 4, luaGiay: 40, luaMau: 0.03, luaNhip: 0.25,
  // cuối hiệp: từ giây 90, mọi sát thương +10% mỗi 3 giây
  dietTu: 90, dietMoi: 3, dietThem: 0.1, dietHoi: 0.4, tranKhien: 0.5, tranGiamHoi: 0.6, tranCuoi: 0.65, phaKhien: 0.35,      // từ giây 90 hồi máu và khiên mới còn 40%; tổng khiên trên một người tối đa nửa máu
  // đá lở (tài liệu chỉ ghi "có báo trước, choáng 0,5 giây", các số còn lại tự chọn)
  // sàn vực: 5 giây đầu có rào sáng; từ giây 60 rìa vỡ từng mảng, báo trước 1,5 giây
  raoGiay: 5, voTu: 60, voMoi: 6.5, voBao: 1.5, voMau: 0.15, voCo: [[14, 10], [12, 8], [10, 7], [8, 6], [6, 5]],
  hqSau: 3, hqNhanh: 0.3, hqHet: 0.5,         // Hành Quân
  mayQuang: 7, mayGiay: 0.5, mayHoi: 6,
  daTu: 12, daMoi: 9, daBao: 1.2, daR: 1.25, daChoang: 0.5, daLech: 1.8,
};

import { tg, doi, SAN_GOC, SAN_THEM, PHONG } from './bando.js'; import { moRong } from './bandokho.js';                                  // số liệu 15 sân nằm ở bando.js
/** Tường cao rải thêm chuỗi cột nhỏ (`w` trỏ về bức tường) vào `cot`, để mọi luật về tầm nhìn và đường đạn chạy sẵn. Va chạm thì tính theo đoạn thẳng cho mượt */
export function raiTuong(tuong) { return tuong.flatMap(w => { if (w.thap) return []; const L = w.nua - w.day * 0.4, n = Math.max(1, Math.ceil(2 * L / 0.42)); return Array.from({ length: n + 1 }, (_, i) => { const l = -L + 2 * L * i / n; return { x: w.x + w.dx * l, z: w.z + w.dz * l, r: w.day, w, l }; }); }); }
const rai = s => { if (s.tuong) s.cot = [...s.cot.filter(c => !c.w), ...raiTuong(s.tuong)]; return s; };
/** Các sân đang chơi được. Sân của SAN_THEM thêm vào đây khi đã có luật và hình */
const DA_XONG = [];
export const SAN = Object.fromEntries([...SAN_GOC, ...SAN_THEM.filter(s => DA_XONG.includes(s.id))].map(s => [s.id, rai(moRong(s))]));
export const SAN_DA = SAN.dau_truong_da;
export { tg, doi };
/** Thứ tự sân của một trận: `dau` là sân mở màn (người chơi chọn, không có thì bốc), mỗi hiệp sau sang một sân khác, hết danh sách thì quay vòng. Còn chọn được thì sân có vực và sân có tường xen kẽ nhau */
export function xepSan(rnd, { dau = null, cam = [], voDai = false } = {}) {
  const con = Object.keys(SAN).filter(k => (voDai || !SAN[k].voDai) && k !== dau && !cam.includes(k)), r = dau ? [dau] : [];
  while (con.length) { const hop = r.length ? con.filter(k => !!SAN[k].vuc !== !!SAN[r.at(-1)].vuc) : con, D = hop.length ? hop : con, k = D[Math.floor(rnd() * D.length)]; con.splice(con.indexOf(k), 1); r.push(k); }
  return r.map(k => voDai ? sanVoDai(SAN[k]) : SAN[k]);
}
/** Sân Solo phóng to cho Võ Đài: vị trí và chiều dài tường nhân PHONG; cột, bụi, vật thể, vùng nguy hiểm giữ nguyên cỡ. Mỗi bên hai người đứng ở z ±1,5 quanh chỗ cũ */
export function sanVoDai(s) {
  if (s.voDai) return s; const k = PHONG, Q = ds => ds?.map(([x, z, ...q]) => [x * k, z * k, ...q]), P = o => ({ ...o, x: o.x * k, z: o.z * k }), [[x0, z0], [x1, z1]] = s.xuatPhat.map(p => p.map(v => v * k));
  return rai({ ...s, w: s.w * k, h: s.h * k, voDai: true, phong: k, cot: s.cot.filter(c => !c.w).map(P), tuong: s.tuong?.map(w => ({ ...P(w), nua: w.nua * k })), thung: Q(s.thung), cong: Q(s.cong), phu: Q(s.phu), may: s.may?.map(P), bui: s.bui?.map(P), lay: s.lay?.map(P), tron: s.tron?.map(P), gai: s.gai?.map(w => ({ ...P(w), nua: w.nua * k })), dong: s.dong?.map(w => ({ ...P(w), nua: w.nua * k })), bang: s.bang?.map(b => ({ ...P(b), nua: b.nua * k })), mon: s.mon && Object.fromEntries(Object.entries(s.mon).map(([m, ds]) => [m, Q(ds)])), voCo: s.voCo?.map(p => p.map(v => v * k)), ho: s.ho && { ...s.ho, r: s.ho.r + 1, rong: s.ho.rong.map(r => r + 1) }, xuatPhat: [[x0, z0 - 1.5], [x1, z1 - 1.5], [x0, z0 + 1.5], [x1, z1 + 1.5]] });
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
    chiso: { mau: [1400, 160], smvl: [54, 3], giap: [26, 3.8], khang: [30, 1.4], tocDanh: [0.68, 3], tocChay: 3.3, tam: 7.8, mana: [320, 40] },
    danh: { tung: 0.24, thu: 0.22, xa: true, tocDan: 19 },
    noiTai: { ten: 'Phong Thái Tinh Linh', nhanh: 0.08, nhanhLui: 0.2, giamCham: 0.4, neHoi: 10, nham: { giay: 4, hoi: 5, them: [0.08, 0.1, 0.12, 0.14, 0.16] } },
    uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'lien', ten: 'Liên Xạ', phim: 'Q', hoi: [7, 6.5, 6, 5.5, 5], mana: 40, tung: 0.1, so: 3, nhip: 0.12, lui: 0.12, dai: 8.8, rong: 0.18, tocDan: 21, st: [15, 22, 30, 37, 45], smvl: 0.4, thu: 0.22 },
      s2: {
        kieu: 'keo', ten: 'Kéo Căng Dây', phim: 'E', giu: true, hoi: [12, 11, 10, 9, 8], mana: 60,
        tich: 1.5, cham: 0.4, dai: 12, rong: 0.3, tocDan: 34, st: [70, 110, 150, 190, 230], smvl: 1, day: 2, thu: 0.3,
      },
      s3: { kieu: 'nhay', ten: 'Sao Băng Lùi', phim: 'F', hoi: [14, 13, 12, 11, 10], mana: 50, tung: 0.05, lui: 3.5, bay: 0.4, no: 0.18, tam: 4.6, goc: 70, st: [60, 90, 120, 150, 180], smvl: 0.4, cham: 0.4, chamGiay: 1.5, thu: 0.2 },
      s4: { kieu: 'thantien', ten: 'Thần Tiễn', phim: 'R', hoi: [90, 75, 60], mana: 100, tung: 0.6, dai: 30, rong: 0.6, tocDan: 24, st: [450, 675, 900], smvl: 1.6, xaThem: [0.04, 0.4], choang: [0.5, 1.25], xaNhat: 16, thu: 0.4 },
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
