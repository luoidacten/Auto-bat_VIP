// HÌNH CỦA NGƯỜI MƯỢN TỪ CÕI CHẾT (js/sim/bong.js): Nô Lệ, Tử Ảnh là tướng thêm vào giữa trận nên hình cũng phải dựng thêm giữa trận; Tàn Hồn chỉ nhuộm màu.
import { THREE } from './toon.js';
import { nhan, kh } from './danchung.js';
const LM = 0x5fd08a, LMS = 0xc4ffd8;
/** Chỗ giữ số bên: không có gì để vẽ, chỉ để mọi vòng lặp theo số bên chạy bình thường. Đặt thật xa để không ai tính nhầm là đứng che */
const hinhTrong = u => ({ trong: true, u, x: 999, z: 999, g: 0, goc: Object.assign(new THREE.Object3D(), { visible: false }), m: { cao: 0, k: {}, bo: {} }, hh: {}, moCu: 0, capNhat() {}, nong: () => null, luotMuot() {}, bo() {} });
export class DanBong {
  constructor() { this.san = []; }
  /** Ai trong trận gọi được Tử Ảnh thì dựng sẵn mẫu của phe kia, lúc trỗi dậy khỏi khựng */
  chuan(tran, tao) { this.xoa(); for (const u of tran.tuong.slice(0, tran.soGoc)) if (u.id === 'lazarus' && u.capC.s4 > 0) for (const d of tran.dichs(u).slice(0, 2)) { const h = tao({ ...d, ben: u.ben + 2, g: 0 }); h.goc.visible = h.vong.visible = false; this.san.push({ id: d.id, phe: u.phe, h }); } }
  xoa() { for (const o of this.san) o.h.bo(); this.san = []; }
  /** Gọi trước khi đọc hinh[i]: thêm, thay hình cho khớp với danh sách tướng của trận */
  dongBo(tran, hinh, tao) {
    for (let i = tran.soGoc; i < tran.tuong.length; i++) {
      const u = tran.tuong[i], h = hinh[i]; if (h?.u === u) continue; h?.bo(); if (u.trong) { hinh[i] = hinhTrong(u); continue; }
      const k = this.san.findIndex(o => o.id === u.id && o.phe === u.phe), m = k >= 0 ? this.san.splice(k, 1)[0].h : null, H = hinh[i] = m || tao(u); H.u = u; H.t = u.ben; H.goc.visible = true; H.x = u.x; H.z = u.z; H.g = H.gt = u.g; H.moc = 0.7; if (m) m.m.khiNhanh?.(u.n);
    }
  }
}
const hon = (C, x, z, n = 12) => { C.he.vun(x, 0.7, z, n, [LM, LMS, 0x2f8a58], { toa: 1.8, len: 3, co: 0.1, song: 0.8 }); C.he.hinh('khoi', 0x2f8a58, x, 0.9, z, 1.7, { song: 0.5, no: 1, mo: 0.7 }); };
export const XL_BONG = {
  bongMoi(e, u, d, C) { C.keu('chuong'); C.keu('gam'); hon(C, e.x, e.z, 18); C.he.nutSan(e.x, e.z, 1.6); C.he.vong(e.x, e.z, 1.4, LM, { song: 0.5 }); C.chu(u, e.loai === 'anh' ? 'TỬ ẢNH' : 'NÔ LỆ', '#8ff0b4', 1.15); },
  bongTan(e, u, d, C) { C.keu(e.vi === 'het' ? 'khoi' : 'vo'); hon(C, e.x, e.z, 22); C.he.no(e.x, 1, e.z, LM, 1.5); for (let i = 0; i < 5; i++) { const s = nhan('tia', i % 2 ? LMS : LM, 0.4), a = kh(0, 6.28); C.he.them(s, 0.9, p => { s.position.set(e.x + Math.sin(a + p * 4) * 0.7 * (1 - p), 0.8 + p * 2.6, e.z + Math.cos(a + p * 4) * 0.7 * (1 - p)); s.material.opacity = 1 - p; }, i * 0.05); } },
  bongDay(e, u, d, C) { C.keu('chuong'); hon(C, u.x, u.z, 18); C.he.nutSan(u.x, u.z, 1.6); C.he.vong(u.x, u.z, 1.4, LM, { song: 0.5 }); const h = C.hinhCua(u.ben); if (h) h.moc = 0.7; C.to(u, 'TÀN HỒN', '#8ff0b4', 1); },
  bongSong(e, u, d, C) { C.keu('hoi'); C.keu('thang'); C.he.no(e.x, 1.1, e.z, 0xfff3c9, 2); C.he.vong(e.x, e.z, 2, 0xffe08a, { song: 0.6 }); C.he.vun(e.x, 0.6, e.z, 20, [0xffe08a, 0xffffff, LMS], { toa: 2, len: 4, co: 0.1, song: 1 }); C.to(u, 'SỐNG LẠI!', '#ffe08a', 1.2); },
};
