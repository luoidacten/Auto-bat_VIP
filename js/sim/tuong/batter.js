// BATTER, cầu thủ đánh bóng. Luật theo DOT_9.md mục 2. Chịu đòn lấy Lực, rồi trả lại bằng một gậy; đạn bay tới cũng đánh ngược về.
import { DT } from '../data.js';
import { goc, kc, diem, lechGoc, xoayToi, trongVung } from '../toan.js';
import { hetDa, bac, vung, quat, ganTuong, trongSan, luotQua } from '../chieuchung.js';
import { nghiChung, dangRaChieu, xaTuong } from '../maychung.js';
export const luc = u => u.n.phutBu && u.mau < 0.3 * u.mauMax ? 5 : u.nho.luc?.n || 0;
function themLuc(tr, u, n) { const L = u.nho.luc ??= { n: 0, t: 0 }; L.n = Math.min(5, L.n + n); L.t = 6; tr.bao('baLuc', { u: u.ben, n: L.n }); }
/** Vung gậy trúng quả bóng đang bay về: bắn lại, mạnh hơn 1,4 lần */
function danhBong(tr, u, H) {
  for (const p of tr.dan) if (p.u === u.ben && p.hinh === 'bongVe' && !p.het && trongVung(H, { x: p.x, z: p.z, r: 0.3 })) { p.het = true; const d = tr.dich(u), h = d.mau > 0 && !(d.vang > 0) && tr.thay(u, d) && Math.abs(lechGoc(goc(p, d), u.g)) < 0.9 ? goc(p, d) : u.g; tr.bao('baKeng', { u: u.ben, x: p.x, z: p.z, huong: h, lai: true }); banBong(tr, u, { x: p.x, z: p.z }, h, p.goc0 * 1.4, true); }
}
function banBong(tr, u, tu, huong, st, lai = false) {
  tr.banTen(u, { tu, loai: 's2', chieu: 's2', hinh: 'bongChay', huong, toc: lai ? 22 : 17, dai: lai ? 11 : 8, rong: 0.22, st, lai,
    khiBay(t, _, p) { if (!u.n.bongXoay) return; const d = t.dich(u); if (d.mau > 0 && !(d.vang > 0) && !p.trung && t.thay(u, d)) p.huong = xoayToi(p.huong, goc(p, d), 0.035); },
    khiTrung(t, _, d) { t.choang(d, u.n.bongNang ? 0.8 : 0.4); t.bao('baTrung', { u: u.ben, x: d.x, z: d.z, huong }); if (u.n.truotGon && !u.lai.s2) t.moLai(u, 's2', 3, { kieu: 'truotGonB', tung: 0.02, dai: 5, toc: 17, rong: 0.4, thu: 0.08, luotDi: true, tuThan: true }); },
    khiHet(t, _, d, p) {                                                      // chạm tường hay cột thì nảy về phía người đánh
      if (p.trung || lai) return; const cot = t.san.cot.some(q => kc(q, p) < q.r + 0.3), tuong = !t.san.vuc && (Math.abs(p.x) > t.san.w / 2 - 0.3 || Math.abs(p.z) > t.san.h / 2 - 0.3); if (!cot && !tuong) return; const q = trongSan(t, diem(p, p.huong + Math.PI, 0.45), 0.2); t.bao('baNay', { u: u.ben, x: p.x, z: p.z, huong: p.huong });
      t.banTen(u, { tu: q, loai: 's2', chieu: 's2', hinh: 'bongVe', huong: goc(q, u), toc: 10, dai: 14, rong: 0.22, st: st * 0.5, goc0: st, xuyenCot: true, khiBay(t2, _u, w) { w.huong = goc(w, u); if (kc(w, u) < 0.55) { w.het = true; t2.bot(u, 's2', 1); t2.bao('baChup', { u: u.ben }); } } });
    } });
}
export default {
  id: 'batter',
  tap: [{ ten: 'Đủ 5 Lực', hinh: '⚾', lam: (tr, u) => themLuc(tr, u, 5) }],      // nút ở Đấu Tập
  so: {
    ten: 'Batter', mau: 0x1f3fa8,
    chiso: { mau: [1550, 172], smvl: [63, 3.5], giap: [32, 3.9], khang: [31, 1.7], tocDanh: [0.62, 2], tocChay: 3.45, tam: 2, mana: [0, 0] },
    danh: { tung: 0.2, thu: 0.24, xa: false }, noiTai: { ten: 'Dồn Lực' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'vungGayB', ten: 'Vung Gậy', phim: 'Q', giu: true, hoi: bac(8, 6), mana: 0, tich: 1.5, cham: 0.3, tam: 3, goc: 110, day: 2, st: bac(90, 250), smvl: 0.9, thu: 0.24 },
      s2: { kieu: 'tuNemB', ten: 'Tự Ném Tự Đánh', phim: 'E', hoi: bac(9, 7), mana: 0, tung: 0.26, dai: 8, rong: 0.22, tocDan: 17, st: bac(70, 190), smvl: 0.6, thu: 0.16, di: 0.4 },
      s3: { kieu: 'danhBatB', ten: 'Đánh Bật', phim: 'F', hoi: bac(13, 10), mana: 0, tung: 0.03, giay: 0.8, day: 1.5, tiLe: 0.7, theoCap: { tiLe: bac(0.7, 1) }, st: bac(0, 0), thu: 0.1, tuThan: true, di: 0.6, theThu: true },
      s4: { kieu: 'homeRunB', ten: 'Home Run', phim: 'R', hoi: [90, 75, 60], mana: 0, tung: 0.8, tam: 3.5, goc: 140, day: 6, tuong: 0.12, st: [520, 760, 1000], smvl: 1.9, thu: 0.35, ne: true },
    },
  },
  tn: u => [{ n: luc(u), max: 5, mau: luc(u) >= 5 ? '#ffe14a' : '#7fb0ff' }],
  dau(u) { Object.assign(u.nho, { luc: { n: 0, t: 0 }, lucT: -1, homeT: -9 }); const C = u.gt.chieu; if (u.n.matTinh) C.s1.goc = 140; if (u.n.ngoiSaoB) C.s4.tung = 0.5; },
  noi: {
    buoc(tr, u) { const L = u.nho.luc; if (L.n > 0 && (L.t -= DT) <= 0) L.n = 0; if (u.gay?.ten === 'danh' && u.gay.da && !u.gay.bong) { u.gay.bong = true; danhBong(tr, u, vung(u, { tam: 2.6, goc: 130 })); } },
    giam: (tr, u) => (u.gay?.ten === 's4' && u.gay.pha === 'tung' ? 0.6 : 1) * (u.n.gangTay && luc(u) >= 3 ? 0.9 : 1),
    chan(tr, u, tu, { chieu }) {
      const g = u.gay; if (g?.pha !== 'bat' || !(chieu === 'danh' || chieu in tu.gt.chieu) || kc(u, tu) > 4.2) return false; if (!g.hat) { g.hat = true; themLuc(tr, u, u.n.batBongB ? 3 : 1); const h = goc(u, tu); u.g = h; tr.bao('baBat', { u: u.ben, x: tu.x, z: tu.z, huong: h, gan: true }); tr.day(tu, h, g.c.day, u); } return true;
    },
    biTrung(tr, u, tu, ca, chieu) { const n = u.nho; if (!tu || !(chieu === 'danh' || chieu in tu.gt.chieu) || tr.t < n.lucT || u.mau <= 0) return; n.lucT = tr.t + 0.25; themLuc(tr, u, 1); },
    dapTuong(tr, u, d) { if (tr.t - u.nho.homeT < 1.4) { u.nho.homeT = -9; tr.bao('baDap', { u: u.ben, x: d.x, z: d.z }); tr.satThuong(u, d, u.gt.chieu.s4.tuong * d.mauMax, 'vl', { chieu: 'mon', cuoi: true }); } },
  },
  kieu: {
    vungGayB(tr, u, g, y) {
      const c = g.c; if (g.pha === 'tich') {
        if (y.huy) { u.gay = null; u.hoi.s1 *= 0.5; tr.bao('huy', { u: u.ben, ten: 's1' }); return; } if (y.ngam !== undefined) u.g = y.ngam; if ((y.giu && g.t < c.tich) || g.t < 0.16) return;
        g.pha = 'vung'; g.t = 0; g.L = luc(u); u.nho.luc.n = 0; tr.bao('baVung', { u: u.ben, huong: u.g, luc: g.L, tam: c.tam, goc: c.goc });
      }
      if (g.pha !== 'vung' || g.t < 0.07) return; const H = vung(u, { tam: c.tam, goc: c.goc }), L = g.L; danhBong(tr, u, H);
      quat(tr, u, g, H, { he: (1 + 0.1 * L) * (u.n.gaySat ? 1.18 : 1), huong: u.g, sau: d => {
        let h = u.g; if (u.n.danhChuan && L >= 5) { let x = 99; for (let i = -6; i <= 6; i++) { const a = u.g + i * Math.PI / 36, l = xaTuong(tr, d, a, 8) + Math.abs(i) * 0.02; if (l < x) { x = l; h = a; } } }       // tự chỉnh hướng về tường gần nhất trong 30°
        tr.bao('baKeng', { u: u.ben, x: d.x, z: d.z, huong: h, luc: L }); tr.day(d, h, c.day + 0.4 * L, u); if (u.n.chayGon) u.nhanh.push({ m: 0.35, t: 2 }); } }); tr.thuChieu(u, g);
    },
    tuNemB(tr, u, g) { if (!hetDa(g)) return; const st = tr.stChieu(u, 's2'), n = u.n.baBong ? 3 : 1; tr.bao('baDanh', { u: u.ben, x: u.x, z: u.z, huong: u.g }); for (let i = 0; i < n; i++) { const l = n === 1 ? 0 : i - 1; banBong(tr, u, { x: u.x, z: u.z }, u.g + l * 0.24, st * (l ? 0.4 : 1)); } tr.thuChieu(u, g); },
    truotGonB(tr, u, g, y, d) { if (hetDa(g)) { g.pha = 'lao'; g.t = 0; u.g = goc(u, d); g.dai = Math.max(0.5, Math.min(g.c.dai, kc(u, d) - d.r - u.r - 0.3)); tr.bao('baTruot', { u: u.ben, huong: u.g }); } if (g.pha === 'lao' && luotQua(tr, u, g, { ...g.c, dai: g.dai })) tr.thuChieu(u, g); },
    danhBatB(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.pha = 'bat'; g.t = 0; tr.bao('baThe', { u: u.ben, giay: c.giay }); } if (g.pha !== 'bat') return; if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 9 * DT);
      for (const p of tr.dan) {
        if (p.u === u.ben || p.het || p.cung || kc(p, u) > 1.35 + p.rong) continue; p.het = true; const st = (p.st || p.no?.st || 0) * c.tiLe, h = goc(p, d); u.g = h; tr.bao('baBat', { u: u.ben, x: p.x, z: p.z, huong: h });
        if (!g.duoc) { g.duoc = true; themLuc(tr, u, u.n.batBongB ? 3 : 1); } tr.banTen(u, { tu: { x: p.x, z: p.z }, loai: 's3', chieu: 's3', hinh: 'bongBat', huong: h, toc: Math.max(15, p.toc * 1.15), dai: 13, rong: Math.max(0.2, Math.min(0.5, p.rong)), st, loaiST: p.loaiST || p.no?.loai || (p.loai === 'thuong' ? d.gt.danh.loai : null) || 'vl' });
      }
      if (g.t >= c.giay) tr.thuChieu(u, g);
    },
    homeRunB(tr, u, g, y) {
      const c = g.c; if (g.pha !== 'tung') return; if (!g.chi) { g.chi = true; u.no = c.tung + 0.5; tr.bao('baChi', { u: u.ben, giay: c.tung }); } if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, (g.t < c.tung - 0.2 ? 5 : 1.2) * DT); if (g.t < c.tung) return;
      const H = vung(u, { tam: c.tam, goc: c.goc }); tr.bao('baHome', { u: u.ben, huong: u.g, tam: c.tam, goc: c.goc }); danhBong(tr, u, H); quat(tr, u, g, H, { huong: u.g, sau: d => { u.nho.homeT = tr.t; tr.bao('baHomeTrung', { u: u.ben, x: d.x, z: d.z, huong: u.g }); tr.day(d, u.g, c.day, u); } }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'matTinh', ten: 'Mắt Tinh', mota: 'Vung Gậy rộng 140°' }, { id: 'gaySat', ten: 'Gậy Sắt', mota: 'Vung Gậy +18% sát thương' }, { id: 'chayGon', ten: 'Chạy Gôn', mota: 'Vung Gậy trúng: +35% tốc chạy 2s' }],
    6: [{ id: 'bongXoay', ten: 'Bóng Xoáy', mota: 'Bóng bay cong theo địch' }, { id: 'batBongB', ten: 'Bắt Bóng', mota: 'Đánh Bật thành công +3 Lực' }, { id: 'truotGon', ten: 'Trượt Gôn', mota: 'Bóng trúng, bấm lại để trượt tới 5 đv' }],
    9: [{ id: 'danhChuan', ten: 'Đánh Chuẩn', mota: 'Đủ 5 Lực: hướng đẩy tự chỉnh về tường gần nhất trong 30°' }, { id: 'gangTay', ten: 'Găng Tay', mota: 'Có từ 3 Lực: giảm 10% sát thương nhận vào' }, { id: 'bongNang', ten: 'Bóng Nặng', mota: 'Bóng làm choáng 0.8s' }],
    12: [{ id: 'ngoiSaoB', ten: 'Ngôi Sao', mota: 'Home Run chỉ cần chuẩn bị 0.5s' }, { id: 'baBong', ten: 'Ba Bóng', mota: 'Đánh ra 3 quả hình quạt, hai quả bên 40% sát thương' }, { id: 'phutBu', ten: 'Phút Bù Giờ', mota: 'Dưới 30% máu luôn có đủ 5 Lực' }],
  },
  lenh: { ten: 'Vung đi!', hinh: '⚾', chieu: 's1', mota: 'Vung gậy đẩy địch ngay' },
  may: { loi: ['canBang', 'laoVao'], phep: ['thieuDot', 'tocBien', 'xungLuc'], nhanh: { 3: [1, 0], 6: [1, 0], 9: [0, 2], 12: [2, 0] } },
  nghi: nghiChung({
    neKhien: 3.6, cuLy: o => o.u.gay?.pha === 'tich' ? 1.9 : 1.8,
    toi(o) { const { u, d, tran, k } = o; if (k > 5.5 || (u.hoi.s1 > 1.2 && u.gay?.pha !== 'tich' && u.gay?.ten !== 's4') || luc(u) < 2) return null; const w = ganTuong(tran, d); return w.k > 4.5 ? null : { x: d.x + w.nx * 1.8, z: d.z + w.nz * 1.8 }; },              // vòng vào phía trong, để địch ở phía tường
    tha(o) { const { u, k, mep } = o, L = luc(u), g = u.gay; if (g.ten !== 's1') return true; return mep < 2.8 && !o.truocKhien && (o.tuongD < 2 + 0.4 * L || L >= 4 || g.t > 0.7 || o.mauD < 0.25) || g.t > 1.4; },
    giuXa: o => null,
    chon(o) {
      const { u, d, k, mep, co, lai, tran, thay } = o, L = luc(u);
      if (co('s3') && (tran.dan.some(p => (p.u - u.ben) % 2 && !p.cung && !p.het && kc(p, u) < 4 && (p.st > 80 || p.no || p.day) && Math.abs(lechGoc(p.huong, goc(p, u))) < 0.4 && o.so < 0.5) || (dangRaChieu(o) && k < 4 && o.so < 0.35) || (thay?.ten === 'danh' && k < 2.6 && o.so < 0.06))) return 's3';
      if (lai('s2') && mep > 1.6) return 's2'; if (co('s4') && mep < 2.8 && !o.rinh && (o.ketD || (o.hoiD('s3') > 0.8 && o.mauD < 0.75) || o.mauD < 0.4 || o.tuongD < 3)) return 's4';
      if (co('s1') && mep < 2.7 && (L >= 3 || o.tuongD < 2 + 0.4 * L || o.mauD < 0.25 || o.ketD || o.so < 0.03)) return 's1'; if (co('s2') && o.nhin && k > 1.8 && k < 7.8 && (k > 2.8 || o.ketD || o.so < 0.05)) return 's2'; return null;
    },
  }),
};
