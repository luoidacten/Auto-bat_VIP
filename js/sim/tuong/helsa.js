// HELSA, nữ thợ săn ác ma. Luật theo DOT_11.md mục 1, thêm cắt hồi máu, khóa máu tối đa và Diệt Quỷ (người dùng yêu cầu 26/12/2026). Dấu Tà Ma nằm ở d.nho.dauHs, Săn Đêm tự chạy theo đồng hồ n.sanLuc.
import { goc, kc, diem, lechGoc } from '../toan.js';
import { hetDa, bac, noTron, truot, hen, baoVung, diemNgam, huongLuot, trongSan } from '../chieuchung.js';
import { nghiChung, dangRaChieu, anToan, xaTuong } from '../maychung.js';
const cuoi = (tr, u) => u.nho.s4 > tr.t, coDau = (tr, u, d) => { const D = d.nho.dauHs; return D && D.u === u.ben && D.het > tr.t ? D : null; }, bacC = (u, k, a) => a[Math.max(0, u.capC[k] - 1)];
/** Còn dưới bao nhiêu phần máu thì Helsa kết liễu luôn */
const nguong = (tr, u) => u.capC.s2 > 0 ? Math.min(u.n.hanhQuyetH ? 0.12 : 0.08, 0.04 + 0.0001 * u.cs.smpt) + (cuoi(tr, u) ? bacC(u, 's4', [0.04, 0.06, 0.08]) : 0) : 0;
/** Diệt Quỷ: địch dưới nửa máu, rồi dưới một phần tư. Cộng thêm vào mọi nguồn khác */
const DIET = [null, { khoa: 0.1, cat: 0.1 }, { khoa: 0.3, cat: 0.25 }];
/** Hồi máu và giáp ảo bị cắt [thường, trong Không Khoan Nhượng]: còn dấu trên người, trúng Phán Quyết hoặc dấu nổ */
const CAT = { dau: [0.3, 0.45], chieu: [0.45, 0.6] }, KHOA = { moi: [0.07, 0.12], tran: 0.25, giay: 10 };
function catHS(tr, u, d, loai, giay) { const m = CAT[loai][cuoi(tr, u) ? 1 : 0]; tr.giamHoiMau(d, m, giay); tr.giamTaoKhien(d, m, giay); }
/** Chiêu trúng: khóa thêm một phần máu tối đa */
function khoaHS(tr, u, d) { if (d.mau <= 0) return; const cu = d.khoaTD?.m || 0, m = tr.khoaToiDa(d, KHOA.moi[cuoi(tr, u) ? 1 : 0], KHOA.giay, KHOA.tran); tr.bao('hsKhoa', { u: u.ben, d: d.ben, m, them: m > cu + 1e-6, x: d.x, z: d.z }); }
function dietQuy(tr, u, d) {
  const p = d.mau / d.mauMax, b = p < 0.25 ? 2 : p < 0.5 ? 1 : 0, n = d.nho; if (b) { const Q = d.dietQ ||= {}; Q.khoa = DIET[b].khoa; Q.cat = DIET[b].cat; Q.bac = b; Q.het = tr.t + 0.06; }
  if (b > (n.dqBac || 0) && !(n.dqBao?.[b] > tr.t)) { (n.dqBao ||= {})[b] = tr.t + 8; tr.bao('hsDiet', { u: u.ben, d: d.ben, bac: b, x: d.x, z: d.z }); } n.dqBac = b;
}
/** Dấu hết giờ: nổ lại một phần những gì Helsa đã gây ra */
function noDau(tr, u, d) {
  const D = d.nho.dauHs; if (!D) return; d.nho.dauHs = null; if (d.mau <= 0) return; const st = D.gom * ((d.mau < 0.5 * d.mauMax ? 0.4 : 0.25) + (cuoi(tr, u) ? 0.15 : 0)) * (u.n.anLay && !tr.doi2 ? 1.2 : 1); tr.bao('hsVo', { u: u.ben, d: d.ben, x: d.x, z: d.z, to: st > 150 }); catHS(tr, u, d, 'chieu', 4); khoaHS(tr, u, d); if (st < 1) return;
  tr.satThuong(u, d, st, 'phep', { chieu: 'mon' }); if (u.n.anLay) for (const e of tr.dichs(u)) if (e !== d && kc(e, d) < 2 + e.r) tr.satThuong(u, e, st * 0.5, 'phep', { chieu: 'mon' });
}
function danDau(tr, u, d) { if (coDau(tr, u, d)) noDau(tr, u, d); if (d.mau <= 0) return; d.nho.dauHs = { u: u.ben, het: tr.t + 5, gom: 0, m: bacC(u, 's1', bac(0.08, 0.14)) }; catHS(tr, u, d, 'dau', 0.1); tr.bao('hsDau', { u: u.ben, d: d.ben, giay: 5 }); }
export default {
  id: 'helsa',
  so: {
    ten: 'Helsa', mau: 0xa0305a,
    chiso: { mau: [1360, 156], smvl: [52, 2.7], giap: [24, 3.6], khang: [30, 1.5], tocDanh: [0.67, 2.5], tocChay: 3.4, tam: 5.8, mana: [320, 40] },
    danh: { tung: 0.17, thu: 0.3, xa: true, tocDan: 24 }, noiTai: { ten: 'Thợ Săn Ác Ma, Diệt Quỷ' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'dauTaMa', ten: 'Dấu Tà Ma', phim: 'Q', loai: 'phep', hoi: bac(10, 8), mana: 50, tung: 0.16, dai: 8, rong: 0.3, tocDan: 18, st: bac(60, 180), smpt: 0.5, cham: 0.25, thu: 0.12, di: 0.6 },
      s2: { kieu: 'phanQuyetHs', ten: 'Phán Quyết', phim: 'E', loai: 'phep', hoi: bac(12, 9), mana: 55, tung: 0.18, xa: 7, vungXa: 1.8, st: bac(70, 210), smpt: 0.55, giam: bac(0.15, 0.25), thu: 0.14, di: 0.5 },
      s3: { kieu: 'nhaoLon', ten: 'Nhào Lộn', phim: 'F', luotDi: true, tuThan: true, hoi: bac(10, 7), mana: 40, tung: 0.02, dai: 3, thu: 0.04, them: bac(15, 35), smpt: 0 },
      s4: { kieu: 'khongKhoan', ten: 'Không Khoan Nhượng', phim: 'R', tuThan: true, hoi: [100, 85, 70], mana: 100, tung: 0.3, giay: 8, nhanh: [0.3, 0.4, 0.5], thu: 0.1, di: 0.6 },
      p: { kieu: 'voHinhH', ten: 'Vô Hình', phim: 'Shift', tuThan: true, giuTang: true, hoi: [24], mana: 0, tung: 0.04, giay: 2, thu: 0.04, di: 1 },
    },
  },
  tn: u => [{ n: u.nho.lon?.n || 0, max: 4, mau: '#ffe2ea' }],
  /** Máu tối đa đang bị khóa và bậc Diệt Quỷ, hiện trên đầu địch */
  dauDich(tr, u, d) { const m = tr.khoaMax(d); return m > 0 ? [{ hinh: 'timQuy', bac: d.dietQ?.het > tr.t ? d.dietQ.bac : 0, m, dau: !!coDau(tr, u, d) }] : []; },
  dau(u) { Object.assign(u.nho, { sanLuc: 8, sanDon: 0, s4: 0, lon: null, tungBui: false, ket: null }); },
  /** Viên đạn mang theo lời dặn lúc bóp cò: đòn Săn Đêm, đòn sau Nhào Lộn */
  banDanh(tr, u, g, d) {
    const n = u.nho, h = g.khoa ? goc(u, d) : u.g, them = {}, san = n.sanDon > tr.t; u.g = h;
    if (san) { n.sanDon = 0; them.san = true; } const L = n.lon; if (L && L.het > tr.t) { them.lonH = true; if (L.dau) { them.dauH = them.chi = true; L.dau = false; } if (--L.n <= 0) n.lon = null; }
    const dan = o => tr.banTen(u, { huong: h, dich: g.khoa && !(d.tang > 0) ? d : null, toc: u.gt.danh.tocDan * (san ? 1.4 : 1), dai: u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.12, ...o });
    dan({ loai: 'thuong', hinh: san ? 'thanhGiaHs' : 'vienBacHs', st: u.cs.smvl, o: them }); tr.bao('hsBan', { u: u.ben, huong: h, san, lon: !!them.lonH });
    if (u.n.haiKhauH) dan({ loai: 'phuHs', chieu: 'danh', hinh: 'vienBacHs', huong: h + 0.05 * (g.dem ? 1 : -1), st: 0.3 * u.cs.smvl });
  },
  noi: {
    buoc(tr, u) {
      const n = u.nho, bui = !!tr.trongBui(u); if (cuoi(tr, u)) u.hoi.s3 = Math.min(u.hoi.s3, 3); if (n.lon && n.lon.het <= tr.t) n.lon = null;
      if (n.sanLuc <= 8 && !n.daSan && n.tungBui && !bui) n.sanLuc = tr.t; n.tungBui = bui;                                    // bước ra khỏi bụi: Săn Đêm tới sớm
      if (tr.t >= n.sanLuc && !u.gay && !(u.tang > 0) && !(u.choang > 0) && !u.bay && !(u.loLuc > tr.t)) { n.daSan = true; n.sanLuc = tr.t + (u.n.demVoTan ? 8 : 12); n.sanDon = tr.t + 4; tr.anThan(u, 1.5); tr.bao('hsSan', { u: u.ben, x: u.x, z: u.z }); }
      if (u.n.bongDemH) { if (n.tangCu && !(u.tang > 0)) u.nhanh.push({ m: 0.25, t: 1.5 }); n.tangCu = u.tang > 0; }
      for (const d of tr.dichs(u)) { if (d.mau > 0) dietQuy(tr, u, d); const D = d.nho.dauHs; if (D?.u === u.ben) { if (tr.t >= D.het) noDau(tr, u, d); else catHS(tr, u, d, 'dau', 0.1); } if (u.n.duoiCung && d.mau < 0.5 * d.mauMax) tr.tangTocDanh(u, 'duoiCung', 0.2, 0.05); }
      if (n.ket) { const d = n.ket; n.ket = null; if (d.mau > 0 && !(d.vang > 0)) { const kh = d.khien.reduce((s, k) => s + k.v, 0), x = d.x, z = d.z; tr.satThuong(u, d, 3 * d.mau + kh + 50, 'chuan', { chieu: 'mon' }); if (d.mau <= 0) tr.bao('hsKet', { u: u.ben, d: d.ben, x, z }); } }
    },
    nhan(tr, u, d, { chieu }) { if (chieu === 'tuong') return 1; const D = coDau(tr, u, d); return (1 + Math.min(0.12, Math.max(0, d.mauMax - u.mauMax) * 0.0001)) * (D ? 1 + D.m : 1); },
    danh(tr, u, d, o) { const c = u.gt.can?.[1] || 1; if (o.san) o.phep = (o.phep || 0) + (40 + 6 * u.cap + 0.3 * u.cs.smpt) * c; if (o.lonH) o.phep = (o.phep || 0) + (bacC(u, 's3', u.gt.chieu.s3.them || [15]) + 0.12 * u.cs.smpt) * c; if (o.dauH) u.nho.lonDau = tr.t; if (o.san) o.sau = () => { tr.choang(d, 0.6); if (u.n.phucKichH) tr.giamThu(d, 'phucKichH', 0, 0.15, 4); tr.bao('hsGhim', { u: u.ben, d: d.ben, x: d.x, z: d.z }); }; },
    daGay(tr, u, d, ca, chieu) { if (d === u) return; const D = coDau(tr, u, d); if (D) D.gom += ca; if (d.mau > 0 && d.mau < nguong(tr, u) * d.mauMax && !d.batTu && !(d.khoaMau > 0)) u.nho.ket = d; },
    trungChieu(tr, u) { const n = u.nho; if (n.sanLuc > tr.t && n.maSan !== u.soChieu) { n.maSan = u.soChieu; n.sanLuc -= u.n.demVoTan ? 2.5 : 2; } },
  },
  kieu: {
    dauTaMa(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, da = new Set(), n = cuoi(tr, u) ? 3 : 1; for (let i = 0; i < n; i++) tr.banTen(u, { loai: 's1', hinh: 'anQuyHs', huong: u.g + (i - (n - 1) / 2) * 0.24, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, khiTrung(t, _, d) { if (da.has(d.ben)) return; da.add(d.ben); const ca = t.satThuong(u, d, t.stChieu(u, 's1'), 'phep', { chieu: 's1', huong: goc(u, d) }); if (!ca) return; t.lamCham(d, u.n.anSau ? 0.4 : c.cham, 1.5); danDau(t, u, d); khoaHS(t, u, d); } });
      tr.bao('hsAn', { u: u.ben, huong: u.g, n }); tr.thuChieu(u, g);
    },
    phanQuyetHs(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g, 0.8), st = tr.stChieu(u, 's2'), r = cuoi(tr, u) ? 2.6 : c.vungXa, m = bacC(u, 's2', c.giam), giay = 0.2 + kc(u, p) * 0.042; baoVung(tr, u, p, r, giay, 1.4); tr.bao('hsBom', { u: u.ben, x: u.x, z: u.z, x1: p.x, z1: p.z, r, giay });
      hen(tr, u, giay, t => { t.bao('hsNo', { u: u.ben, x: p.x, z: p.z, r }); noTron(t, u, p.x, p.z, r, st, { chieu: 's2', sau: d => { t.giamThu(d, 'phanQuyetHs', m, m, 4); catHS(t, u, d, 'chieu', 4); khoaHS(t, u, d); if (u.n.banAn && coDau(t, u, d)) t.camLang(d, 0.7); } }); }); tr.thuChieu(u, g);
    },
    nhaoLon(tr, u, g, y, d) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.h = huongLuot(u, y); g.pha = 'lon'; g.t = 0; g.toi = d.mau > 0 && Math.abs(lechGoc(g.h, goc(u, d))) < 1.05; tr.bao('hsLon', { u: u.ben, huong: g.h }); }
      if (g.pha !== 'lon' || !truot(tr, u, g, g.h, c.dai, 0.24)) return; n.lon = { n: u.n.tayNhanh ? 4 : 3, het: tr.t + 5, dau: true }; u.hoi.danh = 0; u.g = goc(u, d); if (g.toi || cuoi(tr, u)) tr.anThan(u, 1); tr.thuChieu(u, g);
    },
    khongKhoan(tr, u, g) { if (!hetDa(g)) return; const c = g.c; u.nho.s4 = tr.t + c.giay; u.no = c.giay; u.hoi.danh = 0; tr.tangTocDanh(u, 'khongKhoan', bacC(u, 's4', c.nhanh), c.giay); tr.bao('hsMat', { u: u.ben, giay: c.giay }); tr.thuChieu(u, g); },
    voHinhH(tr, u, g) { if (!hetDa(g)) return; if (u.n.manSuong) { u.cham = []; u.troi = 0; } tr.anThan(u, g.c.giay); u.nhanh.push({ m: 0.2, t: g.c.giay }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'anSau', ten: 'Ấn Sâu', mota: 'Dấu Tà Ma làm chậm 40%' }, { id: 'bongDemH', ten: 'Quen Bóng Tối', mota: 'Ra khỏi tàng hình: +25% tốc chạy 1.5s' }, { id: 'danBacH', ten: 'Đạn Bạc', mota: 'Đòn Phép thêm 0.8% máu đã mất của địch' }],
    6: [{ id: 'anLay', ten: 'Ấn Lây', mota: 'Dấu nổ đau hơn 20%', motaVD: 'Dấu nổ lan 2 đv, 50% sát thương' }, { id: 'phucKichH', ten: 'Phục Kích', mota: 'Đòn Săn Đêm giảm 15% kháng phép 4s' }, { id: 'tayNhanh', ten: 'Tay Nhanh', mota: 'Nhào Lộn cường hóa 4 đòn' }],
    9: [{ id: 'banAn', ten: 'Bản Án', mota: 'Phán Quyết trúng kẻ có dấu: câm lặng 0.7s' }, { id: 'manSuong', ten: 'Màn Sương', mota: 'Vô Hình xóa làm chậm và trói' }, { id: 'duoiCung', ten: 'Đuổi Cùng', mota: 'Địch dưới 50% máu: +20% tốc đánh' }],
    12: [{ id: 'hanhQuyetH', ten: 'Hành Quyết', mota: 'Ngưỡng kết liễu tối đa 12%' }, { id: 'demVoTan', ten: 'Đêm Vô Tận', mota: 'Săn Đêm hồi 8s, chiêu trúng giảm 2.5s' }, { id: 'haiKhauH', ten: 'Hai Khẩu', mota: 'Mỗi đòn bắn thêm viên phụ 30% sát thương' }],
  },
  lenh: { ten: 'Ẩn mình!', hinh: '🌒', chieu: 'p', mota: 'Tàng hình ngay' },
  may: { loi: ['thaDieu', 'canBang', 'rinhRap'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [2, 0], 6: [2, 1], 9: [2, 0], 12: [2, 0] } },
  nghi: nghiChung({
    vong: true, neKhien: 4,
    cuLy: o => o.u.tang > 0.4 && o.k < 4 ? 6 : 5.4,
    // đang tan vào bóng tối thì vòng sang chỗ khác đã rồi mới bóp cò
    khongDanh: o => o.u.nho.sanDon > o.tran.t && o.u.tang > 0.7 && o.k > 2.6,
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, D = coDau(tran, u, d), lon = n.lon?.het > tran.t;
      const an = h => { const l = xaTuong(tran, u, h, 3), p = { ...diem(u, h, l), r: u.r }; return l > 1.6 && anToan(tran, p) && (!tran.san.vuc || Math.min(tran.bien.w - Math.abs(p.x), tran.bien.h - Math.abs(p.z)) > 1.4); };
      if (co('p') && n.sanLuc - tran.t > 2 && !(u.tang > 0) && ((k < 2.8 && o.sat && !o.ketD) || (o.mauU < 0.3 && k < 4.5))) return 'p';
      if (u.tang > 0.3 && n.sanDon > tran.t) return null;
      if (co('s4') && k < 7 && (o.mauD < 0.7 || o.mauU < 0.4) && u.hoi.s1 < 3) return 's4';
      if (co('s3') && !lon && !o.rinh) {
        const ngang = [Math.PI / 2 * o.m.vong, -Math.PI / 2 * o.m.vong].map(q => o.h + q), vao = k > 3.4 && k < 7.4 && !(o.sat && o.mauU < 0.5) && (o.mauD < 0.2 || o.ketD || cuoi(tran, u)), ds = vao ? [o.h, ...ngang] : k < 3.2 && o.sat ? [o.h + Math.PI * 0.75 * o.m.vong, o.h - Math.PI * 0.75 * o.m.vong, ...ngang] : D && k < u.cs.tam + 1.2 ? ngang : [];
        const h = ds.find(an); if (h !== undefined) { o.y.ngamDat = h; return 's3'; }
      }
      if (co('s1') && k < 7.4 && o.nhin && !D) return 's1';
      if (co('s2') && k < 7.6 && (D || o.ketD || o.chamD || dangRaChieu(o) || u.hoi.s1 > 3)) return 's2';
      return null;
    },
  }),
};
