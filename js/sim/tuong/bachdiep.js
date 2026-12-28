// BẠCH DIỆP, vạn kiếm. Luật theo DOT_6.md mục 3 (bản THAY_DOI_2: đánh trúng hồi mana, chiêu cuối ba thế). Càng trúng càng nhiều kiếm sau lưng; ngừng đánh thì kiếm rụng.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, truot, huongLuot, diemNgam, baoVung, noTron, hen, trongSan } from '../chieuchung.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
const themKiem = (tr, u, n) => { const cu = u.nho.kiem; u.nho.kiem = Math.max(0, Math.min(20, cu + n)); if (u.nho.kiem !== cu) tr.bao('bdKiem', { u: u.ben, n: u.nho.kiem, them: u.nho.kiem > cu }); };
/** Đánh thường phóng thêm mấy thanh từ sau lưng: cứ bốn Kiếm một thanh, tối đa 5. Thanh thứ hai trở đi trúng cùng người còn 60% */
export const kiemKem = k => Math.min(5, Math.ceil(k / 4)), stKem = u => 4 + 0.8 * u.cap + 0.05 * u.cs.smpt;
const themMana = (u, v) => { u.mana = Math.min(u.manaMax, u.mana + v); };
/** Đang đứng trong Lục Tinh Kiếm Trận của mình */
const trongLuc = (tr, u) => tr.vat.some(v => v.loai === 'lucTinh' && v.u === u.ben && !v.het && kc(u, v) < v.r);
export const THE_BD = ['luc', 'phong', 'thang'], HINH_THE = ['✡️', '🔒', '🕊️'];
const ganNhat = (tr, u, xa) => { let r = null, m = xa; for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && kc(u, d) - d.r < m) { m = kc(u, d) - d.r; r = d; } return r; };
/** Thế hợp nhất lúc này: cạn mana thì Thăng Hoa, đủ kiếm hoặc đông địch thì Lục Tinh, một địch ở gần thì Phong Ấn */
function theHop(tr, u) { const k = u.nho.kiem, so = tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && kc(u, d) < 7.5).length; if (k >= 12 || so >= 2) return 'luc'; if (u.mana - 0 < 0.4 * u.manaMax && k < 12) return 'thang'; return ganNhat(tr, u, 6) ? 'phong' : so ? 'luc' : 'thang'; }
export default {
  id: 'bachdiep',
  tap: [{ ten: 'Đủ 20 kiếm', hinh: '🗡', lam: (tr, u) => themKiem(tr, u, 20) }],      // nút ở Đấu Tập
  so: {
    ten: 'Bạch Diệp', mau: 0xbfe8ff,
    chiso: { mau: [1380, 160], smvl: [52, 2.8], giap: [24, 3.6], khang: [30, 1.5], tocDanh: [0.72, 2.2], tocChay: 3.45, tam: 4.8, mana: [420, 50] },
    danh: { tung: 0.18, thu: 0.18, xa: true, tocDan: 21 }, noiTai: { ten: 'Vạn Kiếm' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'loanTram', ten: 'Loạn Trảm', phim: 'Q', loai: 'phep', hoi: [0.6], mana: 25, tung: 0.08, dai: 7.5, rong: 0.16, tocDan: 24, st: bac(20, 48), smpt: 0.14, thu: 0.1, di: 0.6 },
      s2: { kieu: 'kiemTranB', ten: 'Kiếm Trận', phim: 'E', loai: 'phep', hoi: bac(12, 9), mana: 60, tung: 0.2, xa: 8, vungXa: 3, giay: 3, st: bac(90, 270), smpt: 0.7, thu: 0.16 },
      s3: { kieu: 'kiemHo', ten: 'Kiếm Hộ Pháp', phim: 'F', luotDi: true, hoi: bac(15, 11), mana: 50, tung: 0.03, dai: 4, st: bac(50, 150), giay: 2.5, thu: 0.05, tuThan: true },
      s4: { kieu: 'thienKiem', ten: 'Thiên Kiếm Trận', phim: 'R', loai: 'phep', giu: true, haiKieu: 'chạm: tự chọn thế hợp nhất; giữ: kéo sang trái, lên trên hoặc sang phải để chọn một trong ba thế', hoi: [100, 85, 70], mana: 100, tich: 0.3, cham: 0.3, tung: 0.2, xa: 7, vungXa: 5, bao: 0.8, st: [420, 630, 840], smpt: 1.3, choang: 1, stDam: [40, 60, 80], smptDam: 0.13, stTia: [18, 28, 38], smptTia: 0.14, thu: 0.22 },
    },
  },
  tn: u => [{ n: u.nho.kiem, max: 20, mau: u.nho.kiem >= 12 ? '#ffffff' : '#8fd8ff' }],
  dauMinh(tr, u) { const g = u.gay; return g?.c?.kieu === 'thienKiem' && g.pha === 'tich' && g.t >= g.c.tich ? [{ hinh: 'chonVK', ds: HINH_THE, sang: THE_BD.indexOf(g.the), q: 0 }] : []; },
  dau(u) { Object.assign(u.nho, { thang: 0, phepThem: 0, manaTram: 0, kiem: 0, dem: 0, chuoi: 0, tramLuc: -9, rung: 0, doGiap: 0, hai: 0, chanD: 0 }); if (u.n.tamXaB) u.cs.tam += 0.7; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, luc = trongLuc(tr, u), re = luc ? 0.7 : 1, goc0 = u.cs.smpt - n.phepThem, them = luc ? 0.2 * goc0 : 0; u.cs.smpt = goc0 + them; n.phepThem = them; if (tr.t - n.tramLuc > 2) n.chuoi = 0; u.gt.chieu.s1.mana = n.hai > tr.t ? 0 : Math.round((25 + (u.n.tietKiem ? 12 : 20) * n.chuoi) * re); u.gt.chieu.s2.mana = Math.round(60 * re); u.gt.chieu.s3.mana = Math.round(50 * re);
      if (!u.n.batDiet && n.kiem > 0 && tr.t - Math.max(u.biDanhLuc || 0, n.trungB || 0) > 5) { if ((n.rung += DT) >= 1) { n.rung = 0; themKiem(tr, u, -1); } } else n.rung = 0;
      if (u.n.kiemGiap && n.doGiap !== n.kiem) { u.cs.giap += 1.5 * (n.kiem - n.doGiap); u.cs.khang += 1.5 * (n.kiem - n.doGiap); n.doGiap = n.kiem; }
      if (u.n.kiemHoThan && n.kiem >= 10 && !(n.chanD > tr.t)) { const p = tr.dan.find(p => (p.u - u.ben) % 2 && !p.het && !p.cung && Math.hypot(p.x - u.x, p.z - u.z) < 1.6); if (p) { p.het = true; n.chanD = tr.t + 3; tr.bao('phaDan', { u: u.ben, x: p.x, z: p.z, huong: p.huong }); tr.bao('bdDo', { u: u.ben, x: p.x, z: p.z }); } }
    },
    nhan(tr, u, d, { loai, phu }) { return loai === 'phep' && !phu ? 1 + 0.015 * u.nho.kiem : 1; },
    giam(tr, u) { return trongLuc(tr, u) ? 0.75 : 1; },
    trungDanh(tr, u) { const n = u.nho; n.trungB = tr.t; themMana(u, 12); if (++n.dem >= (u.n.tuKiem ? 3 : 4)) { n.dem = 0; themKiem(tr, u, 1); } },
    trungChieu(tr, u) { const n = u.nho; n.trungB = tr.t; if (n.maTrung !== u.soChieu) { n.maTrung = u.soChieu; themKiem(tr, u, 1); } },
  },
  /** Vạn Kiếm: kiếm sau lưng bay theo mỗi đòn đánh thường. Thiên Vũ Thăng Hoa: mỗi đòn bắn thêm hai tia kiếm */
  banDanh(tr, u, g, d) {
    const k = kiemKem(u.nho.kiem); if (k) {
      const h = g.khoa ? goc(u, d) : u.g, dich = g.khoa && !(d.tang > 0) ? d : null, st = stKem(u), dem = {}; u.nho.phongB = { t: tr.t, so: k }; tr.bao('bdPhong', { u: u.ben, so: k, huong: h });
      for (let i = 0; i < k; i++) hen(tr, u, 0.03 + i * 0.045, () => { if (u.mau <= 0) return; tr.banTen(u, { loai: 'kiemSau', hinh: 'kiemSau', thu: i, tong: k, huong: dich && dich.mau > 0 ? goc(u, dich) : h, dich, toc: 22, dai: u.cs.tam + (dich ? 6 : 1), rong: 0.13, st: 0, stVat: st, khiTrung: (t, _, q, p) => { dem[q.ben] = (dem[q.ben] || 0) + 1; t.satThuong(u, q, st * (dem[q.ben] > 1 ? 0.6 : 1), 'phep', { chieu: 'kiemSau', huong: p.huong }); } }); });
    }
    if (u.nho.thang > tr.t) { const S = u.gt.chieu.s4, st = S.stTia[u.capC.s4 - 1] + S.smptTia * u.cs.smpt, h = g.khoa ? goc(u, d) : u.g; for (const s of [1, -1]) tr.banTen(u, { loai: 'tiaThang', hinh: 'kiemBang', huong: h + 0.16 * s, dich: g.khoa && !(d.tang > 0) ? d : null, toc: 23, dai: u.cs.tam + 3, rong: 0.14, st: 0, stVat: st, khiTrung: (t, _, q, p) => t.satThuong(u, q, st, 'phep', { chieu: 'tiaThang', huong: p.huong, khienHe: 1.3 }) }); }
    return false;
  },
  kieu: {
    loanTram(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho, so = Math.min(4, n.chuoi + 1), st = tr.stChieu(u, 's1'), huong = u.g, dem = { n: 0 }, ma = u.soChieu; n.chuoi = Math.min(3, n.chuoi + 1); n.tramLuc = tr.t; tr.bao('bdTram', { u: u.ben, so, huong });
      const ban = i => tr.banTen(u, { loai: 's1', ma, hinh: 'kiemBang', huong: huong + (i % 2 ? 0.045 : -0.045) * Math.min(1, i), toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, stVat: st, khiTrung: (t, _, d, p) => { if (dem.n < 4) themMana(u, 5); t.satThuong(u, d, st * (dem.n++ ? 0.6 : 1), 'phep', { chieu: 's1', huong: p.huong, ma, boGiap: u.n.xuyenGiapB ? 0.25 : 0 }); } });
      ban(0); for (let i = 1; i < so; i++) hen(tr, u, i * 0.07, () => { if (u.mau > 0) ban(i); }); tr.thuChieu(u, g);
    },
    kiemTranB(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), r = c.vungXa, st = tr.stChieu(u, 's2') / 6; tr.bao('bdTran', { u: u.ben, x: p.x, z: p.z, r });
      tr.themVat({ loai: 'tranKiem', u: u.ben, x: p.x, z: p.z, r, nguy: r + 0.2, nguyNang: 1, song: c.giay, dat: false, moc: 0.25, buoc(t, v) { const ds = t.dichs(u).filter(d => !(d.vang > 0) && kc(d, v) < r + d.r * 0.5); for (const d of ds) if (!t.mien(d)) { d.cham.push({ m: 0.25, t: 0.03 }); if (u.n.trongLuc && !(v.khoa & 1 << d.ben)) { v.khoa |= 1 << d.ben; d.camLuot = Math.max(d.camLuot, 1.2); } } if ((v.moc -= DT) > 0) return; v.moc = 0.5; v.nhip = (v.nhip || 0) + 1; t.quetTrung(u, { x: v.x, z: v.z, r }, st); for (const d of ds) { t.satThuong(u, d, st, 'phep', { chieu: 's2', huong: goc(v, d), boGiap: 0 }); if (u.n.hapNang) u.mana = Math.min(u.manaMax, u.mana + 8); } } }); tr.thuChieu(u, g);
    },
    kiemHo(tr, u, g, y, d) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = y.ngamDat ?? (y.keo || y.mx || y.mz ? huongLuot(u, y) : goc(d, u)); tr.taoKhien(u, tr.stChieu(u, 's3') + 6 * n.kiem + 0.04 * u.mauMax, c.giay); tr.bao('bdHo', { u: u.ben, huong: g.h, x: u.x, z: u.z, giay: c.giay }); if (u.n.bocPha && n.kiem >= 3) { themKiem(tr, u, -3); tr.bao('bdBoc', { u: u.ben, x: u.x, z: u.z }); noTron(tr, u, u.x, u.z, 2.3, 30 + 5 * u.cap, { chieu: 'mon', day: 2 }); } }
      if (g.pha === 'nhay' && truot(tr, u, g, g.h, c.dai, 0.22)) tr.thuChieu(u, g);
    },
    thienKiem(tr, u, g, y) {
      const c = g.c, n = u.nho, cap = u.capC.s4 - 1;
      if (g.pha === 'tich') {
        if (g.t >= c.tich) { const h = y.ngam ?? u.g, s = Math.sin(h), q = Math.cos(h); g.the = y.chuaKeo ? theHop(tr, u) : s < -0.6 ? 'luc' : s > 0.6 ? 'thang' : q < 0 ? 'phong' : theHop(tr, u); }                      // trái: Lục Tinh, lên: Phong Ấn, phải: Thăng Hoa
        if (y.giu && g.t < 4) return; if (g.t < c.tich) g.the = null; if (y.the) g.the = y.the; g.pha = 'tung'; g.t = 0; return;
      }
      if (!hetDa(g)) return; const the = g.the || theHop(tr, u), d = ganNhat(tr, u, 7) || tr.dich(u); u.g = d.mau > 0 ? goc(u, d) : u.g; tr.thuChieu(u, g); const xong = () => { if (u.n.kiemHai) n.hai = tr.t + 3; };
      if (the === 'thang') { n.thang = tr.t + 8; u.no = 8; themKiem(tr, u, 10); themMana(u, 0.4 * u.manaMax); tr.tangTocDanh(u, 'thangHoa', 0.7, 8); tr.bao('bdThang', { u: u.ben, giay: 8 }); return xong(); }
      if (the === 'phong' && kc(u, d) < 6.6 + d.r && !(d.vang > 0) && d.mau > 0) {
        const p = { x: (u.x + d.x) / 2, z: (u.z + d.z) / 2 }, r = 4, st = c.stDam[cap] + c.smptDam * u.cs.smpt, ma = u.soChieu; u.no = 4.5; baoVung(tr, u, p, r, 0.5, 0.6); tr.bao('bdVuc', { u: u.ben, x: p.x, z: p.z, r, giay: 4 });
        hen(tr, u, 0.5, t => {
          const trong = [u, ...t.dichs(u)].filter(q => q.mau > 0 && !(q.vang > 0) && kc(q, p) < r + q.r * 0.5);
          t.themVat({ loai: 'kiemVuc', u: u.ben, x: p.x, z: p.z, r, song: 4, dat: false, moc: 0.25, trong: trong.map(q => q.ben), buoc(t, v) {
            if (u.mau <= 0) return void (v.het = 'tan'); themMana(u, 35 * DT);
            for (const q of trong) { const k = kc(q, v), L = r - q.r; if (q.mau > 0 && k > L) { const h = goc(v, q); q.x = v.x + Math.sin(h) * L; q.z = v.z + Math.cos(h) * L; q.bay = null; } }
            if ((v.moc -= DT) > 0 || v.t > 3.7) return; v.moc = 0.5; const e = trong.find(q => q !== u && q.mau > 0 && !(q.vang > 0)); if (!e) return; const h = kc(e, { x: e.x0, z: e.z0 }) > 0.005 ? goc({ x: e.x0, z: e.z0 }, e) : e.g, o = { x: e.x, z: e.z, h };
            baoVung(t, u, o, 0.85, 0.35, 1); t.bao('bdDam', { u: u.ben, x: o.x, z: o.z, huong: h, tre: 0.35 }); hen(t, u, 0.35, w => { let co = false; for (const q of w.dichs(u)) if (q.mau > 0 && !(q.vang > 0) && kc(q, o) < 0.8 + q.r) { co = true; for (let j = 0; j < 2; j++) w.satThuong(u, q, st, 'phep', { chieu: 's4', huong: h, ma }); } if (co) themKiem(w, u, 1); });
          } });
        }); return xong();
      }
      const p = trongSan(tr, kc(u, d) > 7 ? diem(u, u.g, 7) : d), r = c.vungXa, k = n.kiem, st = tr.stChieu(u, 's4') * (1 + 0.025 * k); u.no = c.bao + 0.6; n.bay = tr.t + c.bao + 0.25; baoVung(tr, u, p, r, c.bao, 2.2); tr.bao('bdThien', { u: u.ben, x: p.x, z: p.z, r, giay: c.bao, so: k });
      hen(tr, u, c.bao, t => { t.bao('bdRoi', { u: u.ben, x: p.x, z: p.z, r, so: k }); noTron(t, u, p.x, p.z, r, st, { chieu: 's4', sau: d => t.choang(d, c.choang) }); if (!u.n.quyTong) themKiem(t, u, -Math.ceil(k / 2)); t.themVat({ loai: 'lucTinh', u: u.ben, x: p.x, z: p.z, r, song: 6, dat: false }); if (u.n.kiemHai) n.hai = t.t + 3; });
    },
  },
  nhanh: {
    3: [{ id: 'tuKiem', ten: 'Tụ Kiếm', mota: '3 đòn thường được 1 Kiếm' }, { id: 'tietKiem', ten: 'Tiết Kiệm', mota: 'S1 liên tiếp chỉ tăng 12 mana mỗi lần' }, { id: 'tamXaB', ten: 'Tầm Xa', mota: '+0.7 tầm đánh' }],
    6: [{ id: 'trongLuc', ten: 'Trọng Lực', mota: 'S2 cấm lướt 1.2s' }, { id: 'bocPha', ten: 'Bộc Phá', mota: 'S3 tiêu 3 Kiếm, đẩy 2 đv quanh mình' }, { id: 'hapNang', ten: 'Hấp Năng', mota: 'S2 trúng hồi 8 mana mỗi nhịp' }],
    9: [{ id: 'xuyenGiapB', ten: 'Xuyên Giáp', mota: 'S1 xuyên 25% kháng phép' }, { id: 'batDiet', ten: 'Bất Diệt', mota: 'Kiếm không rụng' }, { id: 'kiemHoThan', ten: 'Kiếm Hộ Thân', mota: 'Từ 10 Kiếm: chặn 1 viên đạn mỗi 3s' }],
    12: [{ id: 'kiemHai', ten: 'Kiếm Hải', mota: 'Sau S4, S1 miễn mana 3s' }, { id: 'quyTong', ten: 'Quy Tông', mota: 'S4 không mất Kiếm' }, { id: 'kiemGiap', ten: 'Kiếm Giáp', mota: 'Mỗi Kiếm +1.5 giáp và kháng phép' }],
  },
  lenh: { ten: 'Vạn kiếm!', hinh: '🗡️', chieu: 's4', mota: 'Trút hết kiếm xuống đầu địch' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'laChan'], nhanh: { 3: [0, 1], 6: [1, 2], 9: [0, 2], 12: [1, 0] } },
  gap(tran, u, d, m, y) { if (u.gt.danh.xa || m.bo || y.chieu) return; if (d.nho.kiem < 8 && kc(u, d) < 7) y.danh = true; },
  nghi: nghiChung({
    vong: true, neKhien: 3.5, tha: () => true, giu: () => false, cuLy: o => o.tran.vat.some(v => v.loai === 'kiemVuc' && v.u === o.u.ben && !v.het) ? 3.6 : trongLuc(o.tran, o.u) ? 4.2 : o.u.cs.tam - 0.1,
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, nguy = o.sat && k < 2.6;
      if (co('s3') && (nguy || (dangRaChieu(o) && o.mauU < 0.6 && k < 5)) && (o.lui > 1.2 || o.mauU < 0.4)) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; }
      if (co('s4') && k < 7.4 && !o.rinh) {
        const dong = tran.dichs(u).filter(q => q.mau > 0 && kc(u, q) < 7.5).length > 1, hetLuot = !['s1', 's2', 's3', 'p'].some(x => d.gt.chieu[x]?.luotDi && d.capC[x] !== 0 && d.hoi[x] <= 0.4), the = (n.kiem >= 12 || dong) && (o.ketD || o.chamD || n.kiem >= 16) ? 'luc' : n.kiem < 12 && u.mana < 0.36 * u.manaMax + 0 && k < 6 ? 'thang' : !dong && k < 5.6 && o.mauU > 0.5 && hetLuot && !(d.khongDay || tran.mien(d)) ? 'phong' : o.mauD < 0.35 && n.kiem >= 5 ? 'luc' : o.mauU < 0.3 ? (n.kiem >= 6 ? 'luc' : 'thang') : null;
        if (the) { o.y.the = the; o.y.xa = k; return 's4'; }
      }
      const du = u.hoi.s3 <= 0 && u.capC.s3 ? 50 : 0; if (co('s2') && k < 7 && u.mana - 60 >= du) { o.y.xa = Math.min(8, k + (nguy ? -0.6 : 0.7)); return 's2'; }
      if (co('s1') && o.nhin && k < 6.8 && !o.truocKhien && (o.mauD < 0.2 || (n.chuoi < 3 && u.mana - u.gt.chieu.s1.mana >= du + (n.chuoi ? 0 : 60)))) return 's1'; return null;
    },
  }),
};
