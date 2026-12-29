// SÂN RỘNG VÀ KHÓ HƠN (người dùng yêu cầu 29/12/2026): nới mọi vị trí của bando.js ra `k` lần rồi thêm địa hình. bando.js giữ nguyên số của tài liệu, muốn quay lại sân cũ thì đặt k = 1 và bỏ KHO.
// Tọa độ ở đây là tọa độ SAU khi nới (sân thường 40 × 30: x từ −20 tới 20, z từ −15 tới 15).
//   tuong: tường thêm (tg như bando.js); cua: cửa sập, tự đóng mở theo giờ; gai: hàng bụi gai, đi qua thì đau và chậm; lay: vũng lầy, chậm và lướt ngắn lại; tron: sàn trơn, chạy bị trượt; dong: dòng chảy, băng tải kéo người theo (dx, dz)
import { tg, doi } from './bando.js';
const N = 0, D = 90, thap = { thap: true }, nut = { nut: 3 }, cua = { cua: true };
const hai = (...ds) => ds.flatMap(([x, z, ...q]) => [[x, z, ...q], [-x, -z, ...q]]), tron2 = (...ds) => hai(...ds).map(([x, z, r]) => ({ x, z, r })), soi = (...ds) => ds.flatMap(w => [w, { ...w, x: -w.x, dz: -w.dz }]), dong2 = (...ds) => ds.flatMap(o => [o, { ...o, x: -o.x, z: -o.z, dx: -o.dx, dz: -o.dz }]);
/** Món bỏ khỏi mọi sân: chỉ giữ một loại cây là Cây Sức Mạnh (người dùng 29/12/2026). Luật Cây Sự Sống vẫn còn trong monsan.js */
export const BO_MON = ['song'];
export const RONG = { chung: 1.25, tuong: 1.15, mieng_hoa_son: 4 / 3, ngai_vo_than: 1.15 };
export const KHO = {
  dau_truong_da: {
    tuong: doi(tg(-15.6, -5.4, D, 2.2), tg(-13.4, -7.9, N, 2.4), tg(-13.6, 9.4, N, 2.2), tg(-5.8, -4, 45, 1.5, thap), tg(-16.2, 4.6, D, 1.6, thap)),
    cua: doi(tg(-9.4, 0, D, 2.1, cua)), gai: doi(tg(-6.3, 6.6, N, 1.5), tg(-2.6, -10.2, 90, 1.3)),
  },
  rung_co_thu: {
    tuong: doi(tg(-6.9, -0.9, D, 1.5), tg(-13.2, 12, 20, 1.8, thap)), cot: tron2([-17.2, 7.4, 0.8], [-6, -12.4, 0.8], [-9.8, 12.6, 0.7], [-13.6, -7.4, 0.7]),
    bui: tron2([-3.6, -12.6, 1.4], [-12.4, 5.2, 1.5], [-18, -2.6, 1.3]), lay: tron2([-6.6, -9, 2], [-3.4, 4.6, 1.7], [-16.6, 11.4, 1.8]), gai: doi(tg(-10.4, -9.4, 35, 1.8), tg(-6.4, 10.6, N, 1.7), tg(-17.4, -6, 60, 1.4)),
  },
  me_cung_nguyet: {
    tuong: doi(tg(-14.8, -7.4, D, 2), tg(-15.4, 8.8, N, 1.9), tg(-7.2, 11.9, D, 1.7), tg(-1.4, -5.4, N, 1.6, thap), tg(-17.8, 1.8, N, 1.2)), cua: doi(tg(-5.2, -9.4, D, 1.7, cua), tg(-11.8, 1.3, D, 1.4, cua)), gai: doi(tg(-2.4, 11.6, N, 1.4)),
  },
  dao_thien_khong: {
    tuong: doi(tg(-16.6, 5, D, 1.8), tg(-9.2, -3.6, D, 1.5), tg(-11.6, 12, N, 1.7, thap), tg(-3.4, -11.4, 60, 1.4, thap)), tron: tron2([-1.8, 9.6, 2.1], [-12.6, 7.6, 1.9]), mon: { mong: hai([-6.8, 11.4], [-17, -5.4]) },
  },
  den_sam_set: {
    tuong: doi(tg(-14.6, -6.4, N, 2.2), tg(-10.8, 11.4, D, 1.8), tg(-17.6, 4.8, 45, 1.5), tg(-3.6, -5.4, -45, 1.4, thap)), cua: doi(tg(-7.2, -9.4, 50, 1.8, cua), tg(-7.4, 7.4, -45, 1.8, cua)), gai: doi(tg(-13.4, -11.6, N, 1.6)),
  },
  mieng_hoa_son: {
    tuong: doi(tg(-12.6, -5.4, D, 1.7), tg(-4.6, 5.2, N, 1.4), tg(-9.4, -9.4, N, 1.5, thap)), lay: tron2([-10.4, 7.8, 1.8], [-4.8, -8.4, 1.6]), gai: doi(tg(-14.6, 3.4, 60, 1.3)),
  },
  ben_cang_bao_to: {
    tuong: doi(tg(-15, 5.2, D, 2), tg(-12.4, -3.2, N, 1.6), tg(-16.6, -5.6, D, 1.5), tg(-6.2, 12, D, 1.5)), tron: tron2([-6.4, 8.8, 1.9], [-9.6, -9.4, 1.9]), dong: dong2({ x: 0, z: -4.4, dx: 1, dz: 0, nua: 5, rong: 0.9 }),
  },
  ngai_vo_than: {
    tuong: soi(tg(-19.6, 3.6, N, 1.9), tg(-6.4, 11.4, 35, 1.6, thap), tg(-21, -4.6, D, 1.8, thap)), cua: soi(tg(-6.4, -1.2, 60, 2, cua), tg(-10.6, 4.6, D, 1.7, cua)), gai: soi(tg(-16.6, -1.4, 70, 1.5), tg(-14.8, 11.6, N, 1.6)),
  },
};
/** Sân của tài liệu → sân đang chơi */
export function moRong(s) {
  const K = KHO[s.id] || {}, k = RONG[s.id] || RONG.chung, kt = RONG.tuong, Q = ds => ds?.map(([x, z, ...q]) => [x * k, z * k, ...q]), P = o => ({ ...o, x: o.x * k, z: o.z * k }), chan = v => Math.round(v * k / 2) * 2, W = o => ({ ...P(o), nua: o.nua * kt }), mon = Object.fromEntries(Object.entries(s.mon).filter(([m]) => !BO_MON.includes(m)).map(([m, ds]) => [m, [...Q(ds), ...(K.mon?.[m] || [])]]));
  return { ...s, w: chan(s.w), h: chan(s.h), ...(K.cua ? { cuaSap: true } : {}), cot: [...s.cot.map(P), ...(K.cot || [])], tuong: s.tuong || K.tuong || K.cua ? [...(s.tuong || []).map(W), ...(K.tuong || []), ...(K.cua || [])] : undefined, bui: s.bui || K.bui ? [...(s.bui || []).map(P), ...(K.bui || [])] : undefined, gai: K.gai, lay: K.lay, tron: K.tron, dong: K.dong,
    thung: Q(s.thung), cong: Q(s.cong), phu: Q(s.phu), may: s.may?.map(P), bang: s.bang?.map(W), voCo: s.voCo?.map(p => p.map(v => v * k)), xuatPhat: Q(s.xuatPhat), an: s.an && P(s.an), ho: s.ho && { ...s.ho, r: s.ho.r * kt, rong: s.ho.rong.map(r => r * kt) }, mon };
}
