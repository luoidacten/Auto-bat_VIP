// FLORIAN, kiếm sĩ tứ ấn. Gốc là DOT_2.md mục 2; người dùng làm lại 29/12/2026: S4 lấy đà rồi đâm một nhát, trúng mới vào Vũ Điệu Hoa Hồng;
// phá ấn hồi máu nhiều hơn, Tứ Ấn hồi lâu gấp đôi. Nhịp múa giữ nguyên bản cũ: phá ấn là Kiếm Vũ có lại NGAY (từng bắt chờ 1,8 giây, người dùng chê mất độ mượt).
import { goc, kc, diem, lechGoc, kep } from '../toan.js';
import { hetDa, bac, khuat, canPha, trongSan, luotQua, nguyDoan } from '../chieuchung.js';
import { nghiChung, xaTuong } from '../maychung.js';
const Q = Math.PI / 2;
const con = (u, tr) => u.nho.an && u.nho.an.het > tr.t ? u.nho.an : null;
/** Ấn còn sáng gần phía h nhất, lệch quá `lech` thì coi như không có (-1) */
const anGan = (a, h, lech = 9) => { let t = -1; if (a) a.con.forEach((c, i) => { const l = Math.abs(lechGoc(i * Q, h)); if (c && l < lech) { lech = l; t = i; } }); return t; };
/** le: chỉ hiện một ấn ở phía đó (ấn lẻ của nội tại); không ghi thì đủ bốn */
export function datAn(tr, u, giay, le = -1) { u.nho.an = { het: tr.t + giay, con: [0, 1, 2, 3].map(i => le < 0 || i === le ? 1 : 0), le: le >= 0 }; tr.themVat({ loai: 'tuAn', u: u.ben, x: 0, z: 0, song: giay, dat: false, an: u.nho.an, buoc(t, v) { const d = t.dich(u); v.x = d.x; v.z = d.z; if (u.nho.an !== v.an || !v.an.con.some(Boolean) || d.mau <= 0) v.het = 'tan'; } }); tr.bao('flAn', { u: u.ben, le: le >= 0 }); }
/** Đang trong Vũ Điệu Hoa Hồng */
export const dangMua = (tr, u) => u.nho.kich > tr.t;
/** Trúng từ phía p: phá ấn gần phía đó nhất (lệch tới 80 độ vẫn tính). Phá ấn là Kiếm Vũ hồi ngay, múa tiếp không ngắt */
export function phaAn(tr, u, d, p) {
  const a = con(u, tr), n = u.nho; if (!a || d.mau <= 0) return; const i = anGan(a, goc(d, p), 1.4); if (i < 0) return; a.con[i] = 0; const conLai = a.con.filter(Boolean).length, N = u.gt.noiTai;
  tr.bao('flPha', { u: u.ben, huong: i * Q, con: conLai }); tr.satThuong(u, d, N.anSt + N.anCap * u.cap, 'chuan', { chieu: 'mon' }); const mua = dangMua(tr, u); for (const k in u.gt.chieu) if (k !== 'p') tr.bot(u, k, 0.5); n.laoLuc = 0; u.hoi.danh = Math.min(u.hoi.danh, 0.25); tr.hoiMau(u, N.hoiAn * u.mauMax); u.nhanh.push({ m: 0.15, t: 1.2 }); n.anMoi = tr.t + N.anNghi;
  if (u.n.chuanXac) u.nhanh.push({ m: 0.25, t: 2 }); if (u.n.tuHuyetF) tr.dot(u, d, 'huyetF', 0.01 * d.mauMax, 3, 'vl'); if (a.le) return; if (conLai) return;
  if (u.n.batTuKhuc && tr.t >= (n.khuc || 0)) { n.khuc = tr.t + 12; u.mienST = Math.max(u.mienST, 0.8); }
  if (!mua) tr.bot(u, 's1', (u.n.sanKhau ? 0.75 : 0.5) * tr.hoiCua(u, 's1'));
  else { u.hoi.s1 = 0; const h = goc(u, d), c4 = u.gt.chieu.s4, i4 = Math.max(1, u.capC.s4) - 1, st = c4.stX[i4] + c4.smvlX * u.cs.smvl; tr.bao('flXuyen', { u: u.ben, huong: h, dai: 8 }); tr.satThuong(u, d, st, 'chuan', { chieu: 's4', huong: h }); tr.hoiMau(u, c4.hoiMau[i4] * u.mauMax); if (n.kich - tr.t > 0.5) datAn(tr, u, n.kich - tr.t); }
}
/** Nhát đâm trúng: hoa nở, đủ bốn ấn, Kiếm Vũ gần như liên tục */
function vaoMua(tr, u, d) { const n = u.nho, c = u.gt.chieu.s4; n.kich = tr.t + c.giay; n.laoLuc = 0; u.no = c.giay; if (tr.doi2) { u.muc = d; u.mucLuc = tr.t + 1; } u.nhanh.push({ m: 0.15, t: c.giay }); datAn(tr, u, c.giay); tr.bao('flKich', { u: u.ben, d: d.ben, giay: c.giay }); }
export default {
  id: 'florian',
  so: {
    ten: 'Florian', mau: 0xe0e0ff,
    chiso: { mau: [1450, 165], smvl: [61, 3.4], giap: [30, 3.8], khang: [31, 1.7], tocDanh: [0.72, 2.5], tocChay: 3.55, tam: 1.75, mana: [300, 36] },
    danh: { tung: 0.2, thu: 0.22, xa: false }, noiTai: { ten: 'Kiếm Vũ', moi: 5, them: 3, anSt: 10, anCap: 2.5, anNghi: 3.5, hoiAn: 0.022, mota: 'Mỗi 5 giây đòn đánh thường kế lao tới địch, đáp đúng phía có ấn. Phá ấn hồi 2,2% máu và có Kiếm Vũ lại ngay. Cứ vài giây lộ một ấn lẻ' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'tuAnF', ten: 'Tứ Ấn', phim: 'Q', hoi: bac(18, 12), mana: 40, tung: 0.16, dai: 7, rong: 0.35, tocDan: 17, st: bac(60, 180), smvl: 0.5, giay: 5, thu: 0.16 },
      s2: { kieu: 'phanAnh', ten: 'Phân Ảnh', phim: 'E', hoi: bac(10, 7), mana: 50, tung: 0.18, dai: 6.5, rong: 0.6, st: bac(70, 190), smvl: 0.6, thu: 0.16 },
      s3: { kieu: 'theThuF', ten: 'Thế Thủ', phim: 'F', theThu: true, hoi: bac(15, 11), mana: 50, tung: 0.01, giay: 0.9, tam: 4, st: bac(60, 180), smvl: 0.3, choang: 1, di: 0.3, thu: 0.12, tuThan: true },
      s4: { kieu: 'kiemThe', ten: 'Vũ Điệu Hoa Hồng', phim: 'R', luotDi: true, liLuc: true, hoi: [90, 75, 60], mana: 100, tung: 0.65, khoa: 0.16, dai: 7, toc: 30, rong: 0.75, giay: 6, hoiMau: [0.08, 0.1, 0.12], st: [260, 390, 520], smvl: 1.3, stX: [110, 165, 220], smvlX: 0.6, thu: 0.2 },
      p: { kieu: 'luotF', ten: 'Lướt', phim: 'Shift', luotDi: true, hoi: [0.5], mana: 0, tung: 0.02, dai: 2.2, thu: 0.1 },
    },
  },
  tap: [{ ten: 'Vũ Điệu Hoa Hồng', hinh: '🌹', lam: (tr, u) => vaoMua(tr, u, tr.dich(u)), dang: u => u.nho.muaCon > 0 }],
  tn: u => u.nho.muaCon > 0 ? [{ chu: Math.ceil(u.nho.muaCon) + 's', mau: '#ff8fb0' }] : [{ n: u.nho.sanLao ? 1 : 0, max: 1, mau: '#ffffff' }],
  dau(u) { Object.assign(u.nho, { anMoi: 2, laoLuc: 0.5, kich: 0, muaCon: 0, sau: 0, tam0: u.cs.tam, thu: 0 }); },
  duoc: (tr, u, k) => k !== 'p' || u.nho.sau > tr.t,
  noi: {
    dungChieu(tr, u, k) { u.nho.sau = k === 'p' ? 0 : tr.t + 1.7; },
    buoc(tr, u) { const n = u.nho, d = tr.dich(u); n.muaCon = Math.max(0, n.kich - tr.t); if (!con(u, tr) && tr.t >= n.anMoi && d.mau > 0 && !(d.vang > 0) && kc(u, d) < 7 && tr.thay(u, d)) { n.anMoi = tr.t + 9; datAn(tr, u, 7, (anGan({ con: [1, 1, 1, 1] }, goc(d, u)) + (tr.rnd() < 0.5 ? 1 : 3)) % 4); } n.sanLao = tr.t >= n.laoLuc; u.cs.tam = n.tam0 + (n.sanLao && !(u.troi > 0) ? u.gt.noiTai.them * (u.n.vuBo ? 1.25 : 1) : 0); },
    danh(tr, u, d, o) {
      const n = u.nho; if (!n.sanLao) return; n.sanLao = false; n.laoLuc = tr.t + (n.kich > tr.t ? 0.9 : u.gt.noiTai.moi); u.cs.tam = n.tam0; o.st += 10 + 2 * u.cap + 0.1 * u.cs.smvl; const x = u.x, z = u.z, i = anGan(con(u, tr), goc(d, u)), h = i < 0 ? goc(d, u) : i * Q;        // có ấn thì múa sang đúng phía ấn
      if (d.mau !== undefined && !(u.troi > 0) && (i >= 0 || kc(u, d) > 1.5)) { const p = trongSan(tr, diem(d, h, d.r + u.r + 0.2), 0.55); u.x = p.x; u.z = p.z; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; u.g = goc(u, d); } if (u.gay) u.gay.mua = 'kiemVu'; tr.bao('flLao', { u: u.ben, x, z, x1: u.x, z1: u.z, huong: Math.hypot(u.x - x, u.z - z) > 0.2 ? Math.atan2(u.x - x, u.z - z) : u.g, dai: Math.hypot(u.x - x, u.z - z) });
      if (u.n.nhipHoan) { u.mienST = Math.max(u.mienST, 0.3); u.mienKC = Math.max(u.mienKC, 0.3); } n.dam = true;
    },
    trungDanh(tr, u, d) { const n = u.nho; if (n.dam) { n.dam = false; phaAn(tr, u, d, u); } else if (u.n.songKiem) tr.satThuong(u, d, 0.35 * u.cs.smvl, 'vl', { chieu: 'mon' }); },
    chan(tr, u, tu, { chieu, huong }) {
      const n = u.nho; if (!(n.thu > tr.t) || !tu) return false; if (n.do) return true; n.do = true; tr.bao('flDo', { u: u.ben, huong: goc(u, tu) }); if (kc(u, tu) - tu.r > u.gt.chieu.s3.tam) return true;
      if (u.n.hoiMa) { const p = diem(tu, tu.g + Math.PI, 1.1); u.x = p.x; u.z = p.z; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; } u.g = goc(u, tu); tr.gay(u, tu, 's3', u.g); tr.choang(tu, u.n.phanDon ? 1.4 : 1); n.laoLuc = 0; if (u.n.khaiMan) u.hoi.s1 = Math.max(0, u.hoi.s1 - 3); return true;
    },
  },
  kieu: {
    tuAnF(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.banTen(u, { loai: 's1', hinh: 'hoaBac', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's1'), khiTrung: (t, _, d) => { if (d.mau > 0 && !t.mien(d)) datAn(t, u, c.giay); } }); tr.thuChieu(u, g); },
    phanAnh(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, h = goc(u, d), co = d.mau > 0 && !(d.vang > 0) && kc(u, d) - d.r <= c.dai && Math.abs(lechGoc(h, u.g)) < 0.9, D = co ? d : diem(u, u.g, 4), p = diem(D, co ? h : u.g, 2.6); tr.bao('flAnh', { u: u.ben, x: p.x, z: p.z, huong: h + Math.PI, dai: 4.4 });
      if (co) tr.themVat({ loai: 'hen', u: u.ben, x: p.x, z: p.z, song: 0.14, dat: false, tan(t) { const q = { x: p.x, z: p.z }; if (kc(q, d) > 3.6 || d.vang > 0) return; t.gay(u, d, 's2', goc(q, d)); phaAn(t, u, d, q); if (u.n.trungDiep) { t.day(d, goc(q, d), 1, u); t.bao('flNo', { u: u.ben, x: d.x, z: d.z }); } } }); tr.thuChieu(u, g);
    },
    theThuF(tr, u, g) { const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'thuThe'; g.t = 0; n.thu = tr.t + c.giay; n.do = false; } if (g.pha !== 'thuThe') return; canPha(u); if (g.t < c.giay && !n.do) return; if (!n.do) u.hoi.s3 *= 0.75; else if (g.t < 0.12) return; n.thu = n.do ? tr.t + 0.15 : 0; tr.thuChieu(u, g); },
    /** Lấy đà 0,65 giây, xoay theo chỗ ngắm tới lúc khóa hướng, rồi lao thẳng một nhát. Trúng tướng mới vào Vũ Điệu; hụt thì trả lại 40% hồi chiêu */
    kiemThe(tr, u, g, y, d) {
      const c = g.c; if (g.pha === 'tung') {
        if (!g.bao) { g.bao = true; tr.bao('flDa', { u: u.ben, giay: c.tung }); } if (g.t < c.tung - c.khoa) { if (u.nguoi) { if (y.ngam !== undefined) u.g = y.ngam; } else if (d.mau > 0 && tr.thay(u, d)) u.g = goc(u, { x: d.x + d.vx * 0.22, z: d.z + d.vz * 0.22 }); }
        else if (!g.khoaH) { g.khoaH = true; const p = diem(u, u.g, c.dai); nguyDoan(tr, u, [u.x, u.z, p.x, p.z], c.rong, c.khoa + c.dai / c.toc, 2); tr.bao('flKhoa', { u: u.ben, huong: u.g, dai: c.dai, giay: c.khoa }); }
        if (g.t < c.tung) return; g.pha = 'lao'; g.t = 0; tr.bao('flPhong', { u: u.ben, x: u.x, z: u.z, huong: u.g, dai: c.dai });
      }
      if (g.pha !== 'lao') return; canPha(u); const st = tr.stChieu(u, 's4'); if (!luotQua(tr, u, g, c, e => { if (tr.satThuong(u, e, st, 'vl', { chieu: 's4', huong: u.g })) g.trung ??= e; })) return;
      if (g.trung?.mau > 0) vaoMua(tr, u, g.trung); else if (!g.trung) { u.hoi.s4 *= 0.6; tr.bao('flHut', { u: u.ben }); } u.g = g.trung ? goc(u, g.trung) : u.g; tr.thuChieu(u, g);
    },
    luotF(tr, u, g) { if (!hetDa(g)) return; u.mienST = Math.max(u.mienST, 0.2); tr.luot(u, u.g, g.c.dai); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'vuBo', ten: 'Vũ Bước', mota: 'Kiếm Vũ và Lướt xa hơn 25%', ap(u) { u.gt.chieu.p.dai *= 1.25; } }, { id: 'chuanXac', ten: 'Chuẩn Xác', mota: 'Phá ấn: +25% tốc chạy 2s' }, { id: 'khaiMan', ten: 'Khai Màn', mota: 'Thế Thủ thành công thì Tứ Ấn hồi bớt 3s' }],
    6: [{ id: 'trungDiep', ten: 'Trùng Điệp', mota: 'Phân Ảnh nổ khi tan, đẩy 1 đv' }, { id: 'tuHuyetF', ten: 'Tử Huyệt', mota: 'Phá ấn: chảy máu 1% máu tối đa mỗi giây, 3s' }, { id: 'hoiMa', ten: 'Hồi Mã', mota: 'Thế Thủ thành công thì lướt ra sau lưng địch' }],
    9: [{ id: 'caoTrao', ten: 'Cao Trào', mota: 'Vũ Điệu Hoa Hồng dài 8s', ap(u) { u.gt.chieu.s4.giay = 8; } }, { id: 'phanDon', ten: 'Phản Đòn Hoàn Mỹ', mota: 'Thế Thủ choáng 1,4s' }, { id: 'nhipHoan', ten: 'Nhịp Hoàn Hảo', mota: 'Kiếm Vũ miễn sát thương và khống chế khi lao' }],
    12: [{ id: 'sanKhau', ten: 'Sân Khấu', mota: 'Phá đủ 4 ấn ngoài Vũ Điệu: Tứ Ấn hồi lại 75% thay vì 50%' }, { id: 'songKiem', ten: 'Song Kiếm', mota: 'Đánh thường thêm một nhát 35%' }, { id: 'batTuKhuc', ten: 'Bất Tử Khúc', mota: 'Phá trọn 4 ấn: miễn sát thương 0,8s (mỗi 12s)' }],
  },
  lenh: { ten: 'Thế thủ!', hinh: '🛡', chieu: 's3', mota: 'Dựng kiếm đỡ đòn ngay' },
  may: { loi: ['canBang', 'rinhRap', 'laoVao'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [1, 0], 6: [1, 2], 9: [0, 1], 12: [0, 1] } },
  nghi: nghiChung({
    cuLy: o => o.u.nho.sanLao ? 2.4 : 1.6,
    toi(o) { const { u, d, tran } = o, a = con(u, tran); if (!a || u.gay || o.k > 5 || u.nho.sanLao) return null; let t = null, x = 9; for (let i = 0; i < 4; i++) if (a.con[i] && xaTuong(tran, d, i * Q, 2) > 1.2) { const l = Math.abs(lechGoc(i * Q, goc(d, u))); if (l < x) { x = l; t = i; } } return t === null || x < 0.6 ? null : diem(d, goc(d, u) + kep(lechGoc(t * Q, goc(d, u)), -0.9, 0.9), 2); },
    chon(o) {
      const { u, d, thay, k, mep, co, tran } = o, n = u.nho, a = con(u, tran);
      if (co('s3') && thay && k < 4.4 && !o.ketD && ((thay.ten !== 'danh' && ['tung', 'lao', 'tich'].includes(thay.pha) && (thay.pha !== 'tich' || thay.t > 0.8)) || (thay.ten === 'danh' && o.mauU < 0.6 && tran.rnd() < 0.12))) return 's3';
      if (co('s4') && k < 5.6 && o.nhin && !o.rinh && xaTuong(tran, u, o.h, 3) > 1.2 && (o.ketD || (d.gay && k < 4.4) || (k < 3.6 && (o.mauD < 0.7 || o.mauU < 0.5)))) return 's4'; if (co('s1') && o.nhin && k < 6.2 && (!a || a.le)) return 's1';
      if (co('s2') && k < 5.6 && (a && !n.sanLao ? anGan(a, goc(u, d), 1.4) >= 0 : mep > 1.4 || o.ketD || o.mauD < 0.3)) return 's2';
      if (co('p') && a && !n.sanLao && anGan(a, goc(d, u), 1.2) < 0 && a.con.some(Boolean) && k < 3.4) { const g = o.h + 1.15 * o.m.vong; if (xaTuong(tran, u, g, 2.4) > 2) { o.y.ngamDat = g; return 'p'; } } if (co('p') && k > 3 && k < 6 && xaTuong(tran, u, o.h, 2.4) > 2) return 'p'; return null;
    },
  }),
};
