// DIỆP THANH PHONG, người điều gió. Luật theo DOT_6.md mục 2. Thước Gió nằm trong ô mana: dưới 35 Thuận, 35–65 Bão Hòa, trên 65 Nghịch.
import { DT } from '../data.js';
import { goc, kc, kep, diem } from '../toan.js';
import { hetDa, bac, luotQua, truot, huongLuot, noTron, diemNgam, hien, trongSan, vungCham, hen } from '../chieuchung.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
import { xaMepSan } from '../aoanh.js';
export const GIO = u => u.mana < 35 ? 0 : u.mana <= 65 ? 1 : 2;                                     // 0 thuận, 1 bão hòa, 2 nghịch
const doi = (tr, u, n) => { const cu = GIO(u); u.mana = u.n.tuyetAnh ? 90 : kep(u.mana + n, 0, 100); const m = GIO(u); if (m !== cu) tr.bao('tpDoi', { u: u.ben, gio: m }); };
/** Vũ Phong (tự thêm theo góp ý người chơi): ba chiêu khác nhau trong 4 giây thì gió nở thành Phong Hoa; chiêu nối ra nhanh gấp đôi */
function vuPhong(tr, u, k) {
  const n = u.nho; if (k !== 's1' && k !== 's2' && k !== 's3') return; if (tr.t - (n.vuLuc ?? -9) > 4) n.vu = []; const noi = n.vu.length > 0 && !n.vu.includes(k); if (!noi) n.vu = []; n.vu.push(k); n.vuLuc = tr.t; n.vuNhanh = noi; tr.bao('tpNhip', { u: u.ben, n: n.vu.length, gio: GIO(u) });
}
function phongHoa(tr, u) {
  const n = u.nho, d = tr.dich(u), m = GIO(u), T = u.gt.noiTai; if (n.vu.length < 3 || u.gay?.pha === 'tung' || u.gay?.pha === 'lao' || u.gay?.pha === 'nhay') return; n.vu = []; const p = d.mau > 0 && kc(u, d) < 4.2 && !(d.vang > 0) ? { x: d.x, z: d.z } : { x: u.x, z: u.z };
  tr.bao('tpHoa', { u: u.ben, x: p.x, z: p.z, r: T.hoaR, gio: m }); noTron(tr, u, p.x, p.z, T.hoaR, (T.hoaSt + T.hoaCap * u.cap + 0.3 * u.cs.smpt) * (m === 2 ? 1.35 : 1), { chieu: 'mon', sau: q => { if (m === 1) tr.hatTung(q, 0.35); if (m === 0) tr.lamCham(q, 0.35, 1.5); } }); if (m === 0) tr.hoiMau(u, 0.04 * u.mauMax); for (const k of ['s1', 's2', 's3']) tr.bot(u, k, T.hoaHoi); u.nhanh.push({ m: 0.2, t: 1.5 });
}
/** Ru ngủ: đứng im, bị chiêu hoặc đòn đánh thì tỉnh */
function ngu(tr, u, d, giay, them = 0) { if (d.mau <= 0 || tr.mien(d)) return; if (u.n.loiRu) giay += 0.6; tr.choang(d, giay); if (!(d.choang > 0)) return; d.nho.ngu = { tu: tr.t + 0.12, het: tr.t + d.choang, them }; tr.bao('tpNgu', { u: u.ben, giay: d.choang }); }
export default {
  id: 'phong',
  so: {
    ten: 'Diệp Thanh Phong', mau: 0x7ad0b0, nl: { ten: 'Thước Gió', mau: '#a8f0d0' },
    chiso: { mau: [1420, 163], smvl: [54, 2.9], giap: [26, 3.7], khang: [31, 1.6], tocDanh: [0.68, 2], tocChay: 3.45, tam: 4.8, mana: [100, 0], hoiNL: 0, nlDau: 50 },
    danh: { tung: 0.2, thu: 0.18, xa: true, tocDan: 19 }, noiTai: { ten: 'Thước Gió', hoaR: 2.6, hoaSt: 45, hoaCap: 9, hoaHoi: 1.5, mota: 'Vũ Phong: ba chiêu khác nhau trong 4 giây thì gió nở thành Phong Hoa' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'toanPhong', ten: 'Toàn Phong Quy', phim: 'Q', loai: 'phep', hoi: bac(7, 5), mana: 0, tung: 0.16, dai: 7, rong: 0.45, st: bac(65, 185), smpt: 0.5, thu: 0.12 },
      s2: { kieu: 'batDien', ten: 'Bát Diện Phong Trận', phim: 'E', loai: 'phep', hoi: bac(9, 7), mana: 0, tung: 0.12, r: 3, st: bac(60, 180), smpt: 0.45, thu: 0.16, tuThan: true },
      s3: { kieu: 'meTung', ten: 'Mê Tung', phim: 'F', loai: 'phep', hoi: bac(14, 10), mana: 0, tung: 0.06, xa: 5, vungXa: 3.5, st: bac(80, 220), smpt: 0.6, thu: 0.08 },
      s4: { kieu: 'gioRu', ten: 'Gió Đưa Giấc', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 0, tung: 0.3, xa: 7, vungXa: 4, giay: 5, st: [200, 300, 400], smpt: 0.7, thu: 0.2 },
      p: { kieu: 'nghichChuyen', ten: 'Nghịch Chuyển', phim: 'Shift', hoi: [14], mana: 0, tung: 0.03, thu: 0.05, tuThan: true },
    },
  },
  tn: u => [{ chu: ['🌿', '🌫', '🌪'][GIO(u)], mau: ['#7af0a8', '#e8f4ff', '#ff7a6a'][GIO(u)], n: 0, max: 0 }, ...[0, 1].map(i => ({ n: (u.nho.vu?.length || 0) > i ? 1 : 0, max: 1, mau: '#c8ffd8' }))],
  duoc: (tr, u, k) => k === 's3' && GIO(u) && (u.troi > 0 || u.camLuot > 0) ? false : !(k === 'p' && u.choang > 0 && GIO(u) !== 1),
  dau(u) { Object.assign(u.nho, { vu: [], vuLuc: -9, vuNhanh: false, chanNghi: 0, voHan: 0, tamGoc: u.cs.tam, khangGoc: u.khangDay || 0 }); u.gt.thoat = 'p'; if (u.n.tuyetAnh) u.mana = 90; },
  noi: {
    dungChieu(tr, u, k) { vuPhong(tr, u, k); },
    buoc(tr, u) { const m = GIO(u), n = u.nho, g = u.gay; if (g?.c && g.pha === 'tung' && n.vuNhanh && !g.vu) { g.vu = true; n.vuNhanh = false; g.t = Math.max(g.t, g.c.tung * 0.5); } phongHoa(tr, u); if (n.vu.length && tr.t - n.vuLuc > 4) n.vu = []; if (m === 0) u.nhanh.push({ m: u.n.thuanChieu ? 0.2 : 0.12, t: 0.01 }); u.cs.tam = m === 2 ? Math.min(n.tamGoc, 2.5) : n.tamGoc; u.khangDay = n.khangGoc + (u.n.tamBao && m === 1 ? 0.5 : 0); },
    nhan(tr, u, d, { chieu, phu }) { let h = GIO(u) === 2 ? (u.n.tanBao ? 1.22 : 1.15) : 1; const N = d.nho.ngu; if (N && !phu && chieu !== 's4' && tr.t > N.tu) { if (tr.t < N.het) { h *= 1 + N.them; d.choang = Math.min(d.choang, 0.08); tr.bao('tpTinh', { u: d.ben, x: d.x, z: d.z }); } d.nho.ngu = null; } return h; },
    giam(tr, u) { return u.n.tamBao && GIO(u) === 1 ? 0.88 : 1; },
    chan(tr, u, tu, { chieu }) { if (chieu !== 'danh' || GIO(u) !== 0 || u.nho.chanNghi > tr.t) return false; u.nho.chanNghi = tr.t + (u.n.phongHo ? 8 : 12); tr.bao('tpChan', { u: u.ben, huong: goc(u, tu) }); return true; },
    trungDanh(tr, u, d) { if (GIO(u) !== 1 || d.nho.meNghi > tr.t) return; const M = d.nho.meP = { n: (d.nho.meP?.het > tr.t ? d.nho.meP.n : 0) + 1, het: tr.t + 5 }; tr.bao('tpMe', { u: u.ben, n: M.n }); if (M.n >= 4) { d.nho.meP = null; d.nho.meNghi = tr.t + 10; ngu(tr, u, d, 0.9); } },
  },
  kieu: {
    toanPhong(tr, u, g) {
      const c = g.c; if (hetDa(g)) {
        const m = g.gio = GIO(u), st = tr.stChieu(u, 's1'); doi(tr, u, -18); tr.bao('tpLoc', { u: u.ben, gio: m, huong: u.g });
        tr.banTen(u, { loai: 's1', hinh: 'locP', gio: m, huong: u.g, toc: [10, 19, 20][m], dai: m === 2 ? 4.5 : c.dai, rong: c.rong, st: 0, stVat: st, khiTrung: (t, _, d, p) => { const ca = t.satThuong(u, d, st, 'phep', { chieu: 's1', huong: p.huong, ma: p.ma }); if (!ca) return; if (m === 0) { t.troiChan(d, u.n.xuyenThauP ? 1.2 : 0.8); if (u.n.xuyenThauP) t.day(d, p.huong, 0.8, u); } if (m === 1) t.hatTung(d, 0.4); if (m === 2 && u.n.voHan && !(u.nho.voHan > t.t)) { u.nho.voHan = t.t + 7; t.traLuot(u, 's1'); } } });
        if (m !== 2 || u.troi > 0 || u.camLuot > 0) return tr.thuChieu(u, g); g.pha = 'lao'; g.t = 0;
      }
      if (g.pha === 'lao' && luotQua(tr, u, g, { dai: 4, toc: 18, rong: 0.7, dung: true }, d => { tr.gay(u, d, 's1', u.g, 0.4); tr.bao('tpChem', { u: u.ben, huong: u.g }); })) tr.thuChieu(u, g);
    },
    batDien(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, m = GIO(u), st = tr.stChieu(u, 's2'); doi(tr, u, 18); tr.thuChieu(u, g);
      if (m === 2) { if (kc(u, d) < 5.6 && d.mau > 0 && !(d.vang > 0) && tr.thay(u, d) && !(u.troi > 0) && !(u.camLuot > 0)) { const p = trongSan(tr, diem(d, d.g + Math.PI, 1.15)); hien(tr, u, p.x, p.z); u.g = goc(u, d); tr.bao('tpLung', { u: u.ben, huong: u.g }); tr.gay(u, d, 's2', u.g, 1.3); if (u.n.locKep) tr.moLai(u, 's2', 2, { kieu: 'locKepP', tung: 0.06, thu: 0.12, tuThan: true }); } else { tr.bao('tpVong', { u: u.ben, x: u.x, z: u.z, r: c.r, gio: m }); noTron(tr, u, u.x, u.z, c.r, st, { chieu: 's2' }); } return; }
      tr.bao('tpVong', { u: u.ben, x: u.x, z: u.z, r: c.r, gio: m }); noTron(tr, u, u.x, u.z, c.r, st, { chieu: 's2', day: m ? 1.5 : 2.5, sau: q => { if (m) tr.lamCham(q, 0.4, 1.5); } });
      if (m === 0) tr.themVat({ loai: 'manGio', u: u.ben, x: u.x, z: u.z, r: 1.7, song: 2, dat: false, buoc(t, v) { v.x = u.x; v.z = u.z; if (u.mau <= 0) v.het = 'tan'; const n = t.phaDan(u, { x: u.x, z: u.z, r: v.r }); if (n && u.n.phanHoiP) for (let i = 0; i < Math.min(n, 3); i++) t.banTen(u, { loai: 'phanP', chieu: 'mon', hinh: 'laTruc', huong: goc(u, t.dich(u)), toc: 20, dai: 9, rong: 0.16, st: 40 + 6 * u.cap, loaiST: 'phep' }); } });
    },
    locKepP(tr, u, g, y, d) { if (!hetDa(g)) return; tr.bao('tpVong', { u: u.ben, x: u.x, z: u.z, r: 2, gio: 2 }); if (kc(u, d) < 2.2 + d.r && d.mau > 0 && !(d.vang > 0)) tr.hatTung(d, 0.4); tr.thuChieu(u, g); },
    meTung(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { const m = g.gio = GIO(u); if (m === 0) { const p = diemNgam(tr, u, g, 0); vungCham(tr, u, p, { loai: 'suongP', r: c.vungXa, giay: 3, m: 0.35, them: (t, d) => t.cheMat(d, 2.4, 0.06) }); tr.bao('tpSuong', { u: u.ben, x: p.x, z: p.z }); return tr.thuChieu(u, g); } g.pha = m === 1 ? 'nhay' : 'lao'; g.t = 0; g.h = huongLuot(u, y); if (m === 1) tr.anThan(u, 1); else u.g = y.ngam ?? u.g; tr.bao('tpLuot', { u: u.ben, gio: m, x: u.x, z: u.z, huong: m === 1 ? g.h : u.g, dai: m === 1 ? 4 : 5 }); }
      if (g.pha === 'nhay' && truot(tr, u, g, g.h, 4, 0.22)) tr.thuChieu(u, g);
      if (g.pha === 'lao' && luotQua(tr, u, g, { dai: 5, toc: 22, rong: 0.7 }, d => { tr.gay(u, d, 's3', u.g); tr.bao('tpSet', { u: u.ben, x: d.x, z: d.z }); })) tr.thuChieu(u, g);
    },
    gioRu(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), r = c.vungXa, st = tr.stChieu(u, 's4') / 10; u.no = c.giay; tr.bao('tpRu', { u: u.ben, x: p.x, z: p.z, r, giay: c.giay }); if (u.n.longQuyen) noTron(tr, u, p.x, p.z, 1.8, 40 + 8 * u.cap, { chieu: 'mon', sau: d => tr.hatTung(d, 0.8) });
      tr.themVat({ loai: 'dongCo', u: u.ben, x: p.x, z: p.z, r, nguy: r + 0.2, nguyNang: 1.6, song: c.giay, dat: false, moc: 0.5, o: {}, da: 0, xong: false, buoc(t, v) { const trong = d => !(d.vang > 0) && kc(d, v) < r + d.r * 0.5; v.moc -= DT; for (const d of t.dichs(u)) { v.o[d.ben] ??= 0; if (trong(d)) { if (!t.mien(d)) d.cham.push({ m: 0.4, t: 0.03 }); v.o[d.ben] += DT; if (v.o[d.ben] >= 1.8 && !(v.da & 1 << d.ben) && !t.mien(d)) { v.da |= 1 << d.ben; ngu(t, u, d, 1.2, 0.4); } } else v.o[d.ben] = Math.max(0, v.o[d.ben] - DT * 0.5); } if (v.moc <= 0) { v.moc = 0.5; for (const d of t.dichs(u)) if (trong(d)) t.satThuong(u, d, st, 'phep', { chieu: 's4', huong: goc(v, d) }); } } }); tr.thuChieu(u, g);
    },
    nghichChuyen(tr, u, g, y, d) {
      if (hetDa(g)) { const m = g.gio = GIO(u); if (u.n.hoiTho) tr.hoiMau(u, 0.06 * u.mauMax); tr.bao('tpNghich', { u: u.ben, gio: m }); if (m === 1) { tr.giaiKC(u); noTron(tr, u, u.x, u.z, 2.4, 0.01, { chieu: 'mon', day: 1.5 }); return tr.thuChieu(u, g); } g.pha = 'nhay'; g.t = 0; g.h = m === 0 ? goc(u, d) : y.ngamDat ?? goc(u, d) + Math.PI; if (m === 0) { u.mana = 80; } else { if (!u.n.tuyetAnh) u.mana = 20; tr.taoKhien(u, 80 + 12 * u.cap + 0.05 * u.mauMax, 3); } tr.bao('tpDoi', { u: u.ben, gio: GIO(u) }); if (u.troi > 0) return tr.thuChieu(u, g); }
      if (g.pha === 'nhay' && ((g.gio === 0 && kc(u, d) < 1.3) || truot(tr, u, g, g.h, 3, 0.18))) tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'thuanChieu', ten: 'Thuận Chiều', mota: 'Thuận +20% tốc chạy' }, { id: 'tanBao', ten: 'Tàn Bạo', mota: 'Nghịch +22% sát thương' }, { id: 'phongHo', ten: 'Phong Hộ', mota: 'Chặn đòn hồi 8s' }],
    6: [{ id: 'xuyenThauP', ten: 'Xuyên Thấu', mota: 'Lốc Thuận cuốn đi, giữ chân 1.2s' }, { id: 'phanHoiP', ten: 'Phản Hồi', mota: 'Màn gió dội đạn, 40 +6/cấp mỗi viên' }, { id: 'locKep', ten: 'Lốc Kép', mota: 'Đâm sau lưng xong, dùng lại S2 để hất tung 0.4s' }],
    9: [{ id: 'hoiTho', ten: 'Hơi Thở', mota: 'P hồi 6% máu' }, { id: 'voHan', ten: 'Vô Hạn', mota: 'S1 Nghịch trúng thì hồi ngay (mỗi 7s)' }, { id: 'tamBao', ten: 'Tâm Bão', mota: 'Bão Hòa giảm 12% sát thương nhận, +50% Kháng Đẩy' }],
    12: [{ id: 'tuyetAnh', ten: 'Tuyệt Ảnh', mota: 'Khóa gió ở Nghịch' }, { id: 'longQuyen', ten: 'Long Quyển', mota: 'S4 có vòi rồng giữa vùng, hất tung 0.8s' }, { id: 'loiRu', ten: 'Lời Ru', mota: 'Ngủ dài thêm 0.6s' }],
  },
  lenh: { ten: 'Đổi gió!', hinh: '🍃', chieu: 'p', mota: 'Nghịch Chuyển ngay' },
  may: { loi: ['canBang', 'thaDieu', 'laoVao'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [1, 0], 6: [2, 0], 9: [1, 0], 12: [1, 2] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.4, cuLy: o => GIO(o.u) === 2 ? 2.2 : 4.6,
    chon(o) {
      const { u, d, k, co, tran } = o, m = GIO(u), nguy = o.sat && k < 2.6 && o.mauU < 0.6, muon = nguy ? 0 : o.mauD < 0.55 || (o.mauU > o.mauD + 0.15) ? 2 : 1, lon = dangRaChieu(o), ngu = d.nho.ngu?.het > tran.t;
      if (ngu && m === 2 && co('s2') && k < 5) return 's2'; if (co('s4') && o.nhin && k < 6.6 && !o.rinh && (o.ketD || o.chamD || o.mauD < 0.7)) { o.y.xa = k; return 's4'; }
      if (co('p')) { if (m === 1 && (u.choang > 0.4 || (nguy && lon))) return 'p'; if (m === 0 && muon === 2 && k < 4.6 && k > 1.6) return 'p'; if (m === 2 && nguy && o.mauU < 0.4) { o.y.ngamDat = huongThoat(tran, u, d, 3); return 'p'; } }
      if (m === 0) { if (co('s2') && k < 3 && (o.sat || o.tuongD < 2.6 || (tran.san.vuc && xaMepSan(tran, d) < 2.6))) return 's2'; if (co('s1') && o.nhin && k < 6 && muon !== 2) return 's1'; if (co('s3') && nguy) { o.y.xa = Math.min(k, 2); return 's3'; } if (co('s2') && k < 3.1) return 's2'; if (co('s1') && o.nhin && k < 6) return 's1'; }
      if (m === 1) { if (co('s2') && k < 3 && (muon === 2 || nguy)) return 's2'; if (co('s1') && o.nhin && k < 6.2 && !(muon === 2 && u.hoi.s2 < 1)) return 's1'; if (co('s3') && nguy) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; } if (co('s2') && muon === 2 && k < 5) return 's2'; }
      if (m === 2) { if (co('s2') && k < 5.4 && !(tran.san.vuc && xaMepSan(tran, d) < 1.4)) return 's2'; if (co('s3') && o.nhin && k > 1.8 && k < 5 && !o.truocKhien) return 's3'; if (co('s1') && o.nhin && k < 4.4 && !o.truocKhien) return 's1'; } return null;
    },
  }),
};
