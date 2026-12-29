// GRIMM, Đồ Tể. Luật theo DOT_18.md mục 3. Vô hình khi không ai ở gần, lần theo dấu chân máu của kẻ thấp máu, lao ra làm con mồi hoảng sợ.
// Hai loại tàng hình: Ngoài Tầm Mắt (địch vào 4,5 đv là thấy) và tàng hình thật từ S3, P (đứng sát cũng không thấy).
import { goc, kc, diem, tuSauLung, lechGoc } from '../toan.js';
import { hetDa, bac, phongToi, hien, diemNgam, nguyDoan, noTron, trongSan, khuat } from '../chieuchung.js';
import { nghiChung, huongThoat, dangRaChieu } from '../maychung.js';

const MU = 2, GAN = 4.5, CHO = 1.5, DOT = { tam: 5, so: 0.8, nghi: 6 }, laTuong = d => !!d?.nho && !!d.cs && d.ben !== undefined, hang = (u, k) => Math.max(0, u.capC[k] - 1), tamThay = u => u.n.apSatG ? 3.5 : GAN;
/** Địch đang dính hiệu ứng xấu nào không */
export const coXau = d => d.choang > 0 || !!d.hoangS || d.troi > 0 || d.tung > 0 || d.cam > 0 || d.mu > 0 || d.cham?.length > 0 || Object.keys(d.dots || {}).length > 0 || !!d.giamGiap || !!d.giamHoi || !!d.suy || Object.values(d.thuGiam || {}).some(o => o.giap > 0 || o.khang > 0);
/** Tướng địch thấp máu nhất còn sống đã mất bao nhiêu phần máu */
export const khatMau = (tr, u) => Math.max(0, ...tr.dichs(u).filter(d => d.mau > 0 && !d.khach).map(d => 1 - d.mau / d.mauMax));
const sanDK = (tr, u) => !!u.nho.grSan && (u.tang > 0 || tr.t < u.nho.grDK), DOTKICH = { kieu: 'dotKichG', ten: 'Đột Kích', thu: 0.14, di: 0, tuThan: true, tam: 5 };
/** Vào tàng hình. that: từ S3, P */
function an(tr, u, t, that) { const n = u.nho; if (u.loLuc > tr.t) return false; const moi = !(u.tang > 0); if (that) n.grThat = Math.max(n.grThat, tr.t + t); u.tangGan = n.grThat > tr.t ? 0.01 : tamThay(u); if (!moi) { u.tang = Math.max(u.tang, t); if (that) n.grSan = true; return true; } tr.anThan(u, t); if (!(u.tang > 0)) return false; n.grSan = true; tr.bao('grTan', { u: u.ben, x: u.x, z: u.z, that: !!that }); return true; }
function lao(tr, u, d) { const n = u.nho; n.grSan = false; n.grDK = 0; tr.hienHinh(u); n.grHL = u.hienLuc; n.grRanh = tr.t; u.gay = { ten: 's3', c: DOTKICH, t: 0, pha: 'lao', muc: d, xa: 0 }; tr.bao('grLao', { u: u.ben, d: d.ben, huong: goc(u, d) }); }

export default {
  id: 'grimm',
  tap: [{ ten: 'Tàng hình', hinh: '🩸', lam(tr, u) { an(tr, u, 1.5, true); }, dang: u => u.tang > 0 }, { ten: 'Địch còn 40% máu', hinh: '👣', lam(tr, u) { const d = tr.dich(u); d.mau = Math.min(d.mau, d.mauMax * 0.4); } }],
  so: {
    ten: 'Grimm', mau: 0x8c1c2b, mauChu: '#ff6a7c',
    chiso: { mau: [1430, 163], smvl: [54, 2.9], giap: [26, 3.6], khang: [31, 1.6], tocDanh: [0.7, 2.2], tocChay: 3.55, tam: 1.8, mana: [340, 42] },
    danh: { tung: 0.2, thu: 0.24, xa: false, loai: 'phep' }, noiTai: { ten: 'Tử Thần Máu' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'huyetAnhKich', ten: 'Huyết Ảnh Kích', phim: 'Q', loai: 'phep', hoi: bac(8, 5.5), mana: 45, tung: 0.2, dai: 7, toc: 17, rong: 0.5, no: 1.5, st: bac(85, 245), smpt: 0.75, thu: 0.12, di: 0.5 },
      s2: { kieu: 'huyetAnhSat', ten: 'Huyết Ảnh Sát', phim: 'E', loai: 'phep', hoi: bac(12, 9), mana: 50, tung: 0.2, tam: 2.6, st: bac(65, 185), smpt: 0.55, choang: 0.8, nhanh: bac(0.3, 0.45), thu: 0.16, di: 0.6 },
      s3: { kieu: 'huyetAnhBo', ten: 'Huyết Ảnh Bộ', phim: 'F', loai: 'phep', luotDi: true, giuTang: true, luot: 2, cach: 0.4, hoi: bac(14, 10), mana: 40, tung: 0.1, xa: 5, an: 1.2, thu: 0.05 },
      p: { kieu: 'aoBongToi', ten: 'Áo Choàng Bóng Tối', phim: 'Shift', loai: 'phep', giuTang: true, hoi: [15], mana: 25, tung: 0.12, an: 1.5, nhanh: 0.2, tuThan: true, thu: 0.05, di: 0.8 },
      s4: { kieu: 'doatMenhG', ten: 'Đoạt Mệnh', phim: 'R', loai: 'phep', hoi: [95, 80, 65], mana: 100, tung: 0.25, dai: 7, bay: 0.2, rong: 0.8, st: [150, 225, 300], smpt: 0.45, mat: [0.2, 0.27, 0.34], thu: 0.25, di: 0 },
    },
  },
  tn(u) { return u.nho.grKM === undefined ? [] : [{ chu: String(Math.round(u.nho.grKM * 30)), mau: u.nho.grSan && (u.tang > 0 || u.nho.grCon) ? '#ff4a60' : '#7a4a50' }]; },
  duoc(tr, u, k) { return !(k === 'p' && u.nho.grAo > tr.t); },
  dau(u) { Object.assign(u.nho, { grSan: false, grDK: 0, grThat: 0, grRanh: 0, grXa: 0, grHL: u.hienLuc || 0, grAo: 0, grKM: 0, grVet: [], grTruoc: {}, grHut: null, grBi: false, grGay: 0, grDoat: false, grGoc: u.cs.tam, grLap: 0, grBuoc: 0, grCon: false }); },
  /** Dấu chân máu: mất dấu địch thì lần theo dấu mới nhất nó để lại, kể cả khi nó tàng hình */
  vet(tr, u, d) { const ds = u.nho.grVet; for (let i = ds.length - 1; i >= 0; i--) if (ds[i].d === d.ben && tr.t >= ds[i].luc) return { x: ds[i].x, z: ds[i].z }; return null; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, T = tr.t; if (n.grVet === undefined || u.mau <= 0) return; const ds = tr.dichs(u).filter(d => d.mau > 0 && laTuong(d)), g = u.gay, gayRa = u.gayRa > n.grGay + 0.01; n.grGay = u.gayRa;
      n.grKM = Math.min(25 / 30, khatMau(tr, u)); const nhanh = Math.min(0.2, 0.25 * khatMau(tr, u)); if (nhanh > 0) u.nhanh.push({ m: nhanh, t: 0.01 }); if (u.tang > 0 && u.n.buocEmG) u.nhanh.push({ m: 0.12, t: 0.01 });
      if (n.grDoat && g?.c?.kieu !== 'doatMenhG') { n.grDoat = false; u.hoi.s4 *= 0.5; }                                          // bị choáng trong lúc lấy đà Đoạt Mệnh
      // dấu chân máu
      if (T >= n.grBuoc) { n.grBuoc = T + 0.3; n.grVet = n.grVet.filter(v => v.het > T); for (const d of tr.dichs(u)) { const con = d.mau / d.mauMax; if (d.mau <= 0 || !laTuong(d) || con >= (u.n.muiThinh ? 0.85 : 0.7) || d.bay || d.cao > 0.2 || d.rot) continue; const c = n.grTruoc[d.ben]; if (c && kc(c, d) < 0.55) continue; n.grTruoc[d.ben] = { x: d.x, z: d.z }; const mat = Math.min(1, (0.85 - con) / 0.8), v = { d: d.ben, x: d.x, z: d.z, g: c ? goc(c, d) : d.g, luc: T + 0.5, het: T + 0.5 + 2 + 4 * mat, dam: 0.35 + 0.65 * mat, ben: (c ? n.grLe = !n.grLe : false) }; n.grVet.push(v); if (n.grVet.length > 60) n.grVet.shift(); } }
      // hiện hình: do ra đòn, do trúng đòn, do bị soi
      if (n.grBi && u.tang > 0) tr.hienHinh(u); if (gayRa || n.grBi || (g?.ten === 'danh')) n.grRanh = T; n.grBi = false;
      if (u.hienLuc !== n.grHL) { n.grHL = u.hienLuc; n.grRanh = Math.max(n.grRanh, T); n.grThat = 0; if (!g || g.pha === 'thu' || g.ten === 'danh') n.grDK = T + CHO; }
      // Ngoài Tầm Mắt
      const gan = ds.some(d => kc(d, u) < tamThay(u)); if (gan) n.grXa = T; const that = n.grThat > T; u.tangGan = that ? 0.01 : tamThay(u);
      if (u.tang > 0 && !that) { if (gan) { n.grDK = T + CHO; const s = n.grSan; tr.hienHinh(u); n.grHL = u.hienLuc; n.grSan = s; n.grRanh = Math.max(n.grRanh, T - 0.6); tr.bao('grThay', { u: u.ben }); } else u.tang = Math.max(u.tang, 0.3); }
      else if (u.tang > 0 && that && !gan) u.tang = Math.max(u.tang, 0.3);
      else if (!(u.tang > 0) && ds.length && (!g || g.pha === 'thu') && !(u.choang > 0) && T - n.grXa >= 1 && T - n.grRanh >= 1.5) an(tr, u, 0.5, false);
      if (!ds.length && u.tang > 0) tr.hienHinh(u);
      n.grCon = T < n.grDK; if (!(u.tang > 0) && T >= n.grDK) n.grSan = false; u.cs.tam = sanDK(tr, u) ? DOT.tam : n.grGoc;
    },
    /** Khát Máu và Mổ Vết Thương. Chiêu cuối giữ đúng con số trong tài liệu nên không cộng */
    congST(tr, u, d, { chieu }) { if (chieu === 's4' || !laTuong(d)) return 0; return Math.min(0.25, 0.3 * khatMau(tr, u)) + (u.capC.s3 > 0 && coXau(d) ? bac(0.1, 0.18)[hang(u, 's3')] : 0); },
    danh(tr, u, d, o) { o.st += 0.25 * u.cs.smpt; },
    biTrung(tr, u, tu, ca, chieu) { if (tu && ca > 0 && tu.phe !== u.phe && !['dot', 'lua', 'vo'].includes(chieu)) u.nho.grBi = true; },
    daGay(tr, u, d, ca, chieu, loai) {
      if (!laTuong(d) || !(ca > 0)) return; const n = u.nho; if (u.capC.s1 > 0 && (loai === 'phep' || chieu === 's4')) { const H = n.grHut, dau = !H || H.ma !== u.soChieu || H.chieu !== chieu || tr.t - H.t > 0.6 || H.d === d.ben; if (dau) n.grHut = { ma: u.soChieu, chieu, d: d.ben, t: tr.t }; tr.hoiMau(u, ca * (dau ? (u.n.khatPhep ? 0.2 : 0.15) : 0.05), true); }
      if (d.mau <= 0 && !d.khach) { tr.traLuot(u, 's3'); tr.traLuot(u, 's3'); tr.bao('grGiet', { u: u.ben, d: d.ben, x: d.x, z: d.z }); }
    },
  },
  banDanh(tr, u, g, d) {
    if (g.khoa && laTuong(d) && sanDK(tr, u) && !(u.troi > 0) && kc(u, d) - d.r <= DOT.tam + 0.6 && !tr.biChan(u, d, 0.2)) { lao(tr, u, d); return; }
    if (u.n.daoMo && laTuong(d) && d.mau < 0.4 * d.mauMax) tr.tangTocDanh(u, 'grMo', 0.25, 1.2); return false;
  },
  kieu: {
    /** Đột Kích: lao ra từ bóng tối, con mồi hoảng sợ bỏ chạy */
    dotKichG(tr, u, g) {
      const n = u.nho, d = g.muc; if (g.pha !== 'lao') return; const r = phongToi(tr, u, g, d, 22, 0.45); if (r === null) return tr.thuChieu(u, g); if (!r) return; const h = goc(u, d);
      const so = tr.t >= (d.nho.grSoNghi || 0); tr.trungDanh(u, d, u.cs.smvl + 35 + 7 * u.cap + 0.5 * u.cs.smpt, h); if (d.mau > 0) { if (so && tr.hoangSo(u, d, u.n.bongDe ? 1.1 : DOT.so)) d.nho.grSoNghi = tr.t + (u.n.bongDe ? 4 : DOT.nghi); else if (!tr.mien(d)) tr.lamCham(d, 0.3, 1); } tr.bao('grVo', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: h, so }); tr.thuChieu(u, g);
    },
    huyetAnhKich(tr, u, g) {
      g.grKhuat ??= !tr.dichs(u).some(d => d.mau > 0 && laTuong(d) && tr.thay(d, u));              // phóng từ chỗ không ai thấy: trúng thì mù
      if (!hetDa(g)) return; const c = g.c, he = g.lai ? 0.6 : 1, st = tr.stChieu(u, 's1') * he, r = u.n.khoiLon ? 2 : c.no, n = u.nho, khuat = g.grKhuat; n.grAo = tr.t + 1; nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(u.g) * c.dai, u.z + Math.cos(u.g) * c.dai], 0.6, 0.45, 1.3);
      tr.banTen(u, { loai: 's1', chieu: 's1', hinh: 'khoiMau', huong: u.g, toc: c.toc, dai: c.dai, rong: c.rong, st: 0, khiHet: (t, a, d0, p) => {
        t.bao('grNo', { u: a.ben, x: p.x, z: p.z, r }); let bao = false; const co = t.quetTrung(a, { x: p.x, z: p.z, r }, st, { quaCot: true }) || []; for (const d of co) { const kc2 = u.n.huyetBao && (d.choang > 0 || d.hoangS || d.troi > 0 || d.tung > 0), ca = t.satThuong(a, d, st * (kc2 ? 1.25 : 1), 'phep', { chieu: 's1', huong: goc(a, d) }); if (ca && kc2 && laTuong(d)) bao = true; if (ca && khuat && laTuong(d) && d.mau > 0) t.lamMu(d, MU); } if (bao) t.bot(a, 's1', 1.5);
      } });
      tr.bao('grPhong', { u: u.ben, huong: u.g }); if (u.n.haiKhoi && !g.lai) tr.moLai(u, 's1', 3, { ...c, kieu: 'huyetAnhKich', ten: 'Khối Thứ Hai', tung: 0.14 }); tr.thuChieu(u, g);
    },
    huyetAnhSat(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, i = hang(u, 's2'), st = tr.stChieu(u, 's2'); const co = noTron(tr, u, u.x, u.z, c.tam, st, { loai: 'phep', chieu: 's2', sau: d => { if (d.mau > 0) { tr.choang(d, c.choang); if (u.n.locXuong && !tr.mien(d)) tr.giamThu(d, 'grLoc', 0, 0.2, 3); } } }); u.nhanh.push({ m: c.nhanh[i], t: 2 }); tr.bao('grXoay', { u: u.ben, r: c.tam, trung: !!co?.length }); tr.thuChieu(u, g);
    },
    huyetAnhBo(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho, p = diemNgam(tr, u, g), x = u.x, z = u.z; hien(tr, u, p.x, p.z); tr.vuaLuot(u); an(tr, u, c.an, true); if (u.n.tanDem) { n.grSan = true; n.grDK = tr.t + 3; } u.hoi.danh = Math.min(u.hoi.danh, 0.08); tr.bao('grDich', { u: u.ben, x, z, x1: u.x, z1: u.z }); tr.thuChieu(u, g);
    },
    aoBongToi(tr, u, g) { if (!hetDa(g)) return; an(tr, u, g.c.an, true); u.nhanh.push({ m: g.c.nhanh, t: g.c.an }); u.hoi.danh = Math.min(u.hoi.danh, 0.08); tr.bao('grAo', { u: u.ben, x: u.x, z: u.z }); tr.thuChieu(u, g); },
    /** Đoạt Mệnh: thành luồng máu bay thẳng, không thể bị chọn, xuyên mọi thứ */
    doatMenhG(tr, u, g) {
      const c = g.c, n = u.nho, i = hang(u, 's4'); if (g.pha === 'tung' && !g.grB) { g.grB = true; n.grDoat = !g.lai; nguyDoan(tr, u, [u.x, u.z, u.x + Math.sin(u.g) * c.dai, u.z + Math.cos(u.g) * c.dai], 0.9, c.tung + 0.1, 2.4); tr.bao('grDa', { u: u.ben, huong: u.g, dai: c.dai, giay: c.tung }); }
      if (hetDa(g)) {
        n.grDoat = false; const gh = trongSanDi(tr, u, u.g, c.dai); g.dich = gh; g.tu = { x: u.x, z: u.z }; g.pha = 'bay'; g.t = 0; g.trung = new Set(); if (u.tang > 0) tr.hienHinh(u); tr.bao('grBay', { u: u.ben, x: u.x, z: u.z, x1: gh.x, z1: gh.z, huong: u.g });
      }
      if (g.pha !== 'bay') return; const q = Math.min(1, g.t / c.bay), x0 = u.x, z0 = u.z; khuat(u, 0.2, 0.06); u.xuyen = true; u.x = g.tu.x + (g.dich.x - g.tu.x) * q; u.z = g.tu.z + (g.dich.z - g.tu.z) * q; u.x0 = u.x; u.z0 = u.z;
      const st = tr.stChieu(u, 's4'), L = Math.hypot(u.x - x0, u.z - z0), co = tr.quetTrung(u, { x: x0, z: z0, g: u.g, dai: L + 0.5, rong: c.rong }, st, { quaCot: true }) || []; for (const d of co) if (!g.trung.has(d)) { g.trung.add(d); const mat = d.mauMax - d.mau, v = u.vang; u.vang = 0; const ca = tr.satThuong(u, d, st + c.mat[i] * mat / (u.gt.can ? u.gt.can[1] : 1), 'chuan', { chieu: 's4', huong: u.g }); u.vang = v; tr.bao('grCat', { u: u.ben, d: d.ben, x: d.x, z: d.z, huong: u.g }); if (ca && d.mau <= 0 && laTuong(d)) g.giet = true; }
      if (q < 1) return; u.xuyen = false; u.vang = 0; u.cao = 0; tr.nhich(u, 0, 0); if (g.giet && u.n.lienHoan && !g.lai) tr.moLai(u, 's4', 5, { ...c, kieu: 'doatMenhG', ten: 'Đoạt Mệnh lần hai' }); tr.bao('grDap', { u: u.ben, x: u.x, z: u.z }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'khoiLon', ten: 'Khối Lớn', mota: 'S1 nổ rộng 1.5→2 đv' }, { id: 'buocEmG', ten: 'Bước Êm', mota: 'Tàng hình thì +12% tốc chạy' }, { id: 'muiThinh', ten: 'Mũi Thính', mota: 'Dấu Chân Máu hiện từ dưới 85% máu' }],
    6: [{ id: 'khatPhep', ten: 'Khát Phép', mota: 'Hút máu phép 15→20%' }, { id: 'apSatG', ten: 'Áp Sát', mota: 'Địch phải vào 3.5 đv mới thấy Grimm' }, { id: 'daoMo', ten: 'Dao Mổ', mota: 'Đòn thường lên kẻ dưới 40% máu nhanh hơn 25%' }],
    9: [{ id: 'huyetBao', ten: 'Huyết Bạo', mota: 'S1 trúng kẻ đang bị khống chế: +25% sát thương, giảm 1.5s hồi' }, { id: 'bongDe', ten: 'Bóng Đè', mota: 'Hoảng sợ 0.8→1.1s, lặp lại được sau 4s' }, { id: 'locXuong', ten: 'Lóc Xương', mota: 'S2 giảm 20% kháng phép 3s' }],
    12: [{ id: 'haiKhoi', ten: 'Hai Khối Máu', mota: 'S1 dùng lại được một lần trong 3s, sát thương 60%' }, { id: 'tanDem', ten: 'Tan Vào Đêm', mota: 'S3 cho Đột Kích ngay, dù địch đang nhìn' }, { id: 'lienHoan', ten: 'Đoạt Mệnh Liên Hoàn', mota: 'S4 kết liễu thì dùng lại được trong 5s, tối đa một lần' }],
  },
  lenh: { ten: 'Đoạt mạng!', hinh: '🔪', chieu: 's4', mota: 'Bay thẳng bằng Đoạt Mệnh' },
  may: { loi: ['laoVao', 'canBang'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 1, 2], 6: [0, 1, 2], 9: [0, 1, 2], 12: [0, 1, 2] } },
  /** Gặp Grimm: thấy hắn giơ dao lấy đà Đoạt Mệnh thì bước ngang */
  gap(tran, u, d, m, y) { if (u.gay || d.gay?.c?.kieu !== 'doatMenhG' || d.gay.pha !== 'tung') return; const h = goc(d, u), b = Math.sign(lechGoc(h, d.g)) || 1; y.mx = Math.sin(h + b * 1.57); y.mz = Math.cos(h + b * 1.57); for (const k of ['p', 's2', 's3', 's1']) if (u.gt.chieu[k]?.luotDi && tran.dungDuoc(u, k)) { y.chieu = k; y.ngamDat = y.ngam = h + b * 1.57; return; } },
  nghi: nghiChung({
    cuLy: o => 1.3,
    toi(o) {
      const { u, d, k, h, m, tran } = o, n = u.nho; if (u.gay) return null;
      if (u.tang > 0 || n.grSan) { if (k > 8.5 || k < 4.6) return null; const lung = tuSauLung(h, d.g, 150); if (lung) return null; const b = Math.sign(lechGoc(h, d.g)) || 1; return tran.t - (m.grV ??= tran.t) < 3 ? trongSan(tran, diem(d, d.g + b * 2.2, 5.2), 0.6) : null; } m.grV = null;
      if (m.grRut > tran.t) { if (k > 5.4 && tran.t - n.grRanh < 1.6) return diem(u, h + Math.PI / 2 * (m.vong || 1), 2); return diem(u, huongThoat(tran, u, d, 4), 3); }
      if (o.mauD > 0.5 && !o.ketD && u.hoi.s1 > 1.2 && u.hoi.s2 > 1.5 && k < 4 && !(m.grRutN > tran.t) && !n.grSan) { m.grRut = tran.t + 2.6; m.grRutN = tran.t + 8; } return null;
    },
    khongDanh: o => (o.m.grRut > o.tran.t && o.k > 2.2) || (o.u.tang > 0.15 && !o.u.nho.grSan),
    chon(o) {
      const { u, d, k, h, mep, co, lai, tran, mauU, mauD, y, m } = o, n = u.nho, sanK = sanDK(tran, u), an2 = u.tang > 0, hoang = !!d.hoangS, st4 = co('s4') || lai('s4') ? tran.stChieu(u, 's4') * (u.gt.can?.[1] || 1) + u.gt.chieu.s4.mat[hang(u, 's4')] * (d.mauMax - d.mau) : 0;
      if ((co('s4') || lai('s4')) && mep < 6 && !o.batTu && mauD < 0.62 && (Math.min(st4, 0.65 * d.mauMax) >= d.mau * 0.97 || (mauD < 0.4 && (o.ketD || hoang)))) return 's4';
      if (co('s4') && dangRaChieu(o) && o.thay.ten === 's4' && k < 3 && mauD < 0.7) return 's4';
      if (sanK && mep < DOT.tam && !(u.hoi.danh > 0.3)) return null;                                                        // sắp Đột Kích thì đừng phí chiêu
      if ((co('s1') || lai('s1')) && o.nhin && mep < 6 && !o.batTu && !(an2 && mep > 5) && (hoang || o.ketD || mep < 3.5 || mauD < 0.35 || (mep > 3.6 && !tran.thay(d, u)))) return 's1';
      if (co('s2') && mep < 2.1 && !hoang && !(d.choang > 0.15) && !o.batTu) return 's2';
      if (co('p') && !an2 && !n.grSan && ((mauU < 0.3 && k < 4) || (mauU >= 0.3 && k < 5 && u.hoi.s1 > 0.8 && !m.grRut))) return 'p';
      if (co('s3') && !an2 && !sanK) { const luot = u.luot.s3?.n || 0; if (mauU < 0.32 && k < 4 && !o.ketD) { y.ngamDat = huongThoat(tran, u, d, 5); y.xaDat = 5; return 's3'; } if ((luot > 1 || mauD < 0.35) && k > 3 && k < 8 && mauU > 0.35 && o.so < 0.35) { y.ngamDat = h; y.xaDat = Math.max(0.8, Math.min(5, k - 1.4)); return 's3'; } if (m.grRut > tran.t && k < 3 && luot > 0 && mauD > 0.5) { y.ngamDat = huongThoat(tran, u, d, 5); y.xaDat = 5; return 's3'; } }
      return null;
    },
  }),
};
/** Điểm cuối của Đoạt Mệnh: xa nhất trên đường bay mà đứng được */
function trongSanDi(tr, u, h, dai) { const p = { r: u.r, x: u.x, z: u.z, ben: u.ben, phe: u.phe }; for (let s = dai; s > 0; s -= 0.15) { p.x = u.x + Math.sin(h) * s; p.z = u.z + Math.cos(h) * s; const v = tr.chamVat(p); if (!v || Math.hypot(v.x - p.x, v.z - p.z) < 0.2) return { x: p.x, z: p.z }; } return { x: u.x, z: u.z }; }
