// GALO, kẻ nghiện độc dược. Luật theo DOT_7.md mục 4 (bản THAY_DOI_2: độc giảm hồi máu, dạng thú có Khát Tủy). Dạng người trả máu để rải độc, dạng thú cắn nát kẻ đã ngấm độc. Hai dạng hồi chiêu riêng, chỉ chung chiêu cuối.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, vung, quat, noTron, hen, baoVung, diemNgam, trongSan, truot, huongLuot, phongToi, vungCham, bayToi } from '../chieuchung.js';
import { nghiChung, huongThoat, dangRaChieu } from '../maychung.js';
export const doc = (tr, d) => d.nho.txG && d.nho.txG.het > tr.t ? d.nho.txG.n : 0;
const thu = u => u.dang === 'thu';
function ganDoc(tr, u, d, n) { if (d.mau <= 0 || d.vang > 0) return; const k = Math.min(6, doc(tr, d) + n); d.nho.txG = { n: k, het: tr.t + 5 }; tr.dot(u, d, 'xuong', (3 + 0.6 * u.cap) * k * (u.n.anDa ? 1.35 : 1), 5, 'phep'); tr.giamHoiMau(d, 0.08 * k, 5); tr.bao('gaDoc', { u: u.ben, n: k }); }
/** Khát Tủy: 12% sát thương gây ra, thêm 0,4% cho mỗi 1% máu đã mất, tối đa 45% (Thợ Săn 60%) */
export const khatTuy = (tr, u) => { const v = Math.min(0.45, 0.12 + 0.4 * (1 - u.mau / u.mauMax)); return u.nho.san > tr.t ? Math.min(0.6, v * 1.5) : v; };
const traMau = (tr, u, p = 0.03) => { u.mau = Math.max(1, u.mau * (1 - p)); };
const NGUOI = {
  s1: { kieu: 'loDoc', ten: 'Lọ Độc', phim: 'Q', loai: 'phep', hoi: bac(5, 4), mana: 0, tung: 0.14, xa: 6, vungXa: 1.8, st: bac(60, 180), smpt: 0.5, thu: 0.14 },
  s2: { kieu: 'bomKhi', ten: 'Bom Khí', phim: 'E', loai: 'phep', hoi: bac(11, 8), mana: 0, tung: 0.16, xa: 6, vungXa: 2.5, giay: 3, cham: 0.3, st: bac(70, 210), smpt: 0.5, thu: 0.14 },
  s3: { kieu: 'nhayLuiG', ten: 'Nhảy Lùi', phim: 'F', luotDi: true, hoi: bac(13, 10), mana: 0, tung: 0.02, dai: 4, st: bac(0, 0), thu: 0.05, tuThan: true },
  s4: { kieu: 'daiDich', ten: 'Đại Dịch', phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 0, tung: 0.3, vungR: 4.5, giay: 5, st: [420, 630, 840], smpt: 1.3, thu: 0.2, tuThan: true },
  p: { kieu: 'quaLieu', ten: 'Quá Liều!', phim: 'Shift', hoi: [30], mana: 0, tung: 0.3, giay: 12, thu: 0.05, tuThan: true },
};
const THU = {
  s1: { kieu: 'songTrao', ten: 'Song Trảo', phim: 'Q', loai: 'phep', hoi: bac(4, 3), mana: 0, tung: 0.12, nhip: 0.16, so: 2, tam: 2.2, goc: 110, st: bac(92, 212), smpt: 0.5, thu: 0.14, di: 0.7 },
  s2: { kieu: 'ngoamCan', ten: 'Ngoạm Cắn', phim: 'E', loai: 'phep', luotDi: true, hoi: bac(8, 6), mana: 0, tung: 0.12, dai: 4, st: bac(118, 258), smpt: 0.6, thu: 0.18 },
  s3: { kieu: 'hongXung', ten: 'Hống Xung Phong', phim: 'F', loai: 'phep', luotDi: true, hoi: bac(12, 9), mana: 0, tung: 0.18, tam: 3, goc: 80, choang: 0.5, st: bac(66, 166), smpt: 0.25, thu: 0.12 },
  s4: { kieu: 'thoSanG', ten: 'Thợ Săn Tối Thượng', phim: 'R', hoi: [100, 85, 70], mana: 0, tung: 0.2, giay: 8, ket: [0.08, 0.11, 0.14], st: [0, 0, 0], thu: 0.1, tuThan: true, di: 0.6 },
  p: { kieu: 'veNguoi', ten: 'Tru Rồi Trở Lại', phim: 'Shift', hoi: [30], mana: 0, tung: 0.12, thu: 0.1, tuThan: true },
};
function hoaThu(tr, u) {
  const n = u.nho; n.cdN = { s1: u.hoi.s1, s2: u.hoi.s2, s3: u.hoi.s3, luc: tr.t }; u.dang = 'thu'; for (const k of ['s1', 's2', 's3', 's4', 'p']) u.gt.chieu[k] = { ...THU[k] }; u.gt.danh = { tung: 0.16, thu: 0.18, xa: false }; u.cs.tam = n.tam0 - 2.9; u.cs.giap += 15; u.cs.khang += 15; const c = n.cdT, q = c ? tr.t - c.luc : 99; for (const k of ['s1', 's2', 's3']) u.hoi[k] = c ? Math.max(0, c[k] - q) : 0.1;
  n.thuHet = u.n.chimera ? 1e9 : tr.t + (u.n.benBi ? 15 : 12); n.pLuc = tr.t; u.hoi.p = u.n.chimera ? 6 : 1.5; tr.taoKhien(u, 100 + 15 * u.cap + 0.06 * u.mauMax, 6); tr.bao('gaThu', { u: u.ben, giay: n.thuHet - tr.t });
}
function veNguoi(tr, u, som) {
  const n = u.nho; if (!thu(u)) return; n.cdT = { s1: u.hoi.s1, s2: u.hoi.s2, s3: u.hoi.s3, luc: tr.t }; u.dang = null; for (const k of ['s1', 's2', 's3', 's4', 'p']) u.gt.chieu[k] = { ...NGUOI[k] }; delete u.lai.s2; if (u.n.noAxit) u.gt.chieu.s4.tuThan = true; u.gt.danh = { tung: 0.2, thu: 0.2, xa: true, tocDan: 18 }; u.cs.tam = n.tam0; u.cs.giap -= 15; u.cs.khang -= 15; const c = n.cdN, q = tr.t - c.luc; for (const k of ['s1', 's2', 's3']) u.hoi[k] = Math.max(0, c[k] - q); u.hoi.p = Math.max(2, 30 - (tr.t - n.pLuc)) * 100 / (100 + u.cs.tangToc); n.san = 0; if (!som && !u.n.giamSoc) tr.lamCham(u, 0.25, 1.5); tr.bao('gaNguoi', { u: u.ben, som: !!som });
}
export default {
  id: 'galo',
  tap: [{ ten: 'Hóa thú', hinh: '🐺', dang: thu, lam: (tr, u) => thu(u) ? veNguoi(tr, u, true) : hoaThu(tr, u) }],      // nút ở Đấu Tập
  so: {
    ten: 'Galo', mau: 0x7ae04a, nl: { ten: 'Máu', mau: '#ff6a6a' },
    chiso: { mau: [1480, 168], smvl: [57, 3.1], giap: [28, 3.7], khang: [31, 1.6], tocDanh: [0.67, 2], tocChay: 3.5, tam: 4.5, mana: [0, 0] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 18 }, noiTai: { ten: 'Tiêu Xương' }, uuTien: ['s1', 's2', 's3'], chieu: NGUOI,
  },
  tn: u => thu(u) ? [{ chu: u.n.chimera ? '🐺' : `🐺 ${Math.max(0, Math.ceil(u.nho.thuCon || 0))}`, mau: '#7ae04a', n: 0, max: 0 }] : [{ chu: '🧪', mau: '#a8ff7a', n: 0, max: 0 }],
  duoc: (tr, u, k) => !(k === 'p' && thu(u) && !u.n.chimera && tr.t - u.nho.pLuc < 1),
  nhuDang(tr, u, d) { if (d.dang === 'thu') { u.dang = 'thu'; u.nho.thuHet = 1e9; for (const k of ['s1', 's2', 's3']) u.gt.chieu[k] = { ...THU[k] }; } },
  dau(u) { Object.assign(u.nho, { tam0: u.cs.tam, cdN: null, cdT: null, thuHet: 0, san: 0, batTuG: false, vet: 0, mo: true }); if (u.n.noAxit) u.gt.chieu.s4.tuThan = true; },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (n.mo) { n.mo = false; if (u.n.chimera) hoaThu(tr, u); } if (thu(u)) { n.thuCon = n.thuHet - tr.t; u.nhanh.push({ m: 0.08 + (n.san > tr.t ? 0.35 : 0), t: 0.01 }); if (tr.t >= n.thuHet && !u.gay) veNguoi(tr, u, false); if (u.n.hoaChat && tr.t > n.vet && Math.hypot(u.vx, u.vz) > 1) { n.vet = tr.t + 0.4; vungCham(tr, u, { x: u.x, z: u.z }, { loai: 'vetAxit', r: 0.8, giay: 2, m: 0.2 }); } }
      if (u.n.hapThu && tr.vat.some(v => ['khiDoc', 'suongG'].includes(v.loai) && v.u === u.ben && !v.het && kc(v, u) < v.r)) { n.hap = (n.hap || 0) + DT; if (n.hap >= 0.5) { n.hap = 0; tr.hoiMau(u, 0.0075 * u.mauMax, true); } }
    },
    nhan(tr, u, d, { loai }) { const n = doc(tr, d), t = loai === 'vl' ? d.cs.giap : loai === 'phep' ? d.cs.khang : 0; return (n && t > 0 ? (100 + t) / (100 + t * (1 - 0.03 * n)) : 1) * (u.n.chimera ? 0.85 : 1); },
    trungDanh(tr, u, d) { ganDoc(tr, u, d, 1); },
    daGay(tr, u, d, ca) { if (!thu(u) || !(ca > 0) || u.mau <= 0 || d === u) return; const v = tr.hoiMau(u, ca * khatTuy(tr, u), true); u.nho.tuyT = (u.nho.tuyT || 0) + ca; if (u.nho.tuyT > 90) { u.nho.tuyT = 0; tr.bao('gaHut', { u: u.ben, x: d.x, z: d.z, manh: u.mau < 0.35 * u.mauMax }); } },
    chet(tr, u) { if (!u.n.batTuG || !thu(u) || u.nho.batTuG || u.n.chimera) return false; u.nho.batTuG = true; veNguoi(tr, u, true); u.gay = null; u.mienST = 0.8; hen(tr, u, 0.02, () => { if (u.mau > 0) u.mau = Math.max(u.mau, 0.15 * u.mauMax); }); tr.bao('gaSong', { u: u.ben }); return true; },
  },
  kieu: {
    // --- dạng người ---
    loDoc(tr, u, g) { if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), st = tr.stChieu(u, 's1'), bay = 0.2 + kc(u, p) * 0.04; traMau(tr, u); baoVung(tr, u, p, c.vungXa, bay, 1); tr.bao('gaNem', { u: u.ben, x: u.x, z: u.z, x1: p.x, z1: p.z, giay: bay, r: c.vungXa }); hen(tr, u, bay, t => { t.bao('gaVo', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); noTron(t, u, p.x, p.z, c.vungXa, st, { chieu: 's1', sau: d => ganDoc(t, u, d, 2) }); }); tr.thuChieu(u, g); },
    bomKhi(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g), st = tr.stChieu(u, 's2') / 6; traMau(tr, u); let dau = true; tr.bao('gaNem', { u: u.ben, x: u.x, z: u.z, x1: p.x, z1: p.z, giay: 0.3, r: c.vungXa, bom: true });
      hen(tr, u, 0.3, t => { t.bao('gaKhi', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); const v = vungCham(t, u, p, { loai: 'khiDoc', r: c.vungXa, giay: c.giay, m: c.cham }), cu = v.buoc; v.moc = 0.1; v.nguyNang = 0.9; v.buoc = (q, w) => { cu(q, w); if ((w.moc -= DT) > 0) return; w.moc = 0.5; const ds = q.quetTrung(u, { x: w.x, z: w.z, r: w.r }, st, { quaCot: true }) || [], moi = dau; if (ds.length) { dau = false; w.dem = (w.dem || 0) + 1; } for (const d of ds) { q.satThuong(u, d, st, 'phep', { chieu: 's2', huong: goc(w, d) }); if (moi && u.n.thanKinh) q.camLang(d, 0.8); if (w.dem % 2) ganDoc(q, u, d, 1); } }; }); tr.thuChieu(u, g);
    },
    nhayLuiG(tr, u, g, y, d) { const c = g.c; if (hetDa(g)) { traMau(tr, u); g.pha = 'nhay'; g.t = 0; g.h = y.ngamDat ?? (y.keo ? y.ngam : goc(d, u)); tr.bao('khoiMo', { u: u.ben, x: u.x, z: u.z, r: 1.8 }); vungCham(tr, u, { x: u.x, z: u.z }, { loai: 'khoiG', r: 1.8, giay: 1.2, m: 0.1, them: (t, e) => t.cheMat(e, 2, 0.1) }); if (kc(u, d) < 2.4) { tr.lamMu(d, 1); ganDoc(tr, u, d, 1); } } if (g.pha === 'nhay' && truot(tr, u, g, g.h, c.dai, 0.24)) tr.thuChieu(u, g); },
    daiDich(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's4'); u.no = 1.5; tr.thuChieu(u, g); traMau(tr, u, 0.1); if (u.n.noAxit) { tr.bao('gaNoLon', { u: u.ben, x: u.x, z: u.z, r: 3.5 }); return void noTron(tr, u, u.x, u.z, 3.5, st, { chieu: 's4', day: 2.5, sau: d => { ganDoc(tr, u, d, 6); tr.giamHoiMau(d, 0.6, 5); } }); }
      const p = { x: u.x, z: u.z }; let vao = 0, moc = 0.5; tr.bao('gaDich', { u: u.ben, x: p.x, z: p.z, r: c.vungR }); tr.themVat({ loai: 'suongG', u: u.ben, x: p.x, z: p.z, r: c.vungR, nguy: c.vungR + 0.2, nguyNang: 1.4, song: c.giay, dat: false, buoc(t, v) { const ds = t.dichs(u).filter(d => !(d.vang > 0) && !t.mien(d) && kc(d, v) < v.r + d.r * 0.5); for (const d of ds) if (!(vao & 1 << d.ben)) { vao |= 1 << d.ben; ganDoc(t, u, d, 6); } if ((moc -= DT) > 0) return; moc = 0.5; for (const d of ds) { t.satThuong(u, d, st / 10, 'phep', { chieu: 's4', huong: goc(v, d) }); ganDoc(t, u, d, 0); t.giamHoiMau(d, 0.6, 1); } } });
    },
    quaLieu(tr, u, g) { if (!hetDa(g)) return; tr.thuChieu(u, g); hoaThu(tr, u); },
    // --- dạng thú ---
    songTrao(tr, u, g, y) { const c = g.c; if (hetDa(g)) { g.pha = 'dam'; g.t = c.nhip; g.n = 0; } if (g.pha !== 'dam' || g.t < c.nhip) return; g.t = 0; if (y.ngam !== undefined) u.g = y.ngam; g.n++; const co = quat(tr, u, g, vung(u, { tam: c.tam, goc: c.goc }), { he: 1 / c.so, sau: d => ganDoc(tr, u, d, 1) }); tr.bao('gaCao', { u: u.ben, huong: u.g, n: g.n, tam: c.tam, trung: co }); if (g.n >= c.so) tr.thuChieu(u, g); },
    ngoamCan(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { if (kc(u, d) - d.r > c.dai + 0.6 || !tr.thay(u, d)) { g.pha = 'nhay'; g.t = 0; g.h = u.g; } else { g.pha = 'lao'; g.t = 0; } tr.bao('gaLao', { u: u.ben, huong: u.g }); } if (g.pha === 'nhay') return void (truot(tr, u, g, g.h, c.dai, 0.24) && tr.thuChieu(u, g)); if (g.pha !== 'lao') return; const r = phongToi(tr, u, g, d, 17, 0.45); if (r === false) return;
      if (r) { const k = doc(tr, d), du = k >= 6; if (u.n.hamRang) d.khien = []; const san = u.nho.san > tr.t, ca = tr.gay(u, d, 's2', u.g, (du ? 1.5 : 1) * (san ? 1.4 : 1)); if (ca && san) u.hoi.s2 = Math.min(u.hoi.s2, 2); if (du && ca) d.nho.txG = null, delete d.dots.xuong; tr.bao('gaNgoam', { u: u.ben, x: d.x, z: d.z, du, huong: u.g }); if (ca && san && d.mau > 0 && !d.batTu && !(d.khoaMau > 0) && d.mau < u.gt.chieu.s4.ket[Math.max(0, u.capC.s4 - 1)] * d.mauMax) { tr.bao('gaKet', { u: u.ben, x: d.x, z: d.z }); tr.satThuong(u, d, d.mau * 3 + 200, 'chuan', { chieu: 'mon', huong: u.g, xuyenKhien: true }); } if (ca && u.n.quangQuat && d.mau > 0) tr.moLai(u, 's2', 2, { kieu: 'quangG', tung: 0.1, thu: 0.14 }); } tr.thuChieu(u, g);
    },
    quangG(tr, u, g, y, d) { if (!hetDa(g)) return; tr.bao('gaCao', { u: u.ben, huong: u.g, n: 3, tam: 2.4, trung: true }); if (kc(u, d) < 2.4 + d.r && d.mau > 0 && !(d.vang > 0)) tr.day(d, u.g, 3, u); tr.thuChieu(u, g); },
    hongXung(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { const H = vung(u, { tam: c.tam, goc: c.goc }), co = tr.quetTrung(u, H, 0); tr.bao('gaHong', { u: u.ben, huong: u.g, tam: c.tam, trung: co }); if (u.n.tanDiet) tr.phaDan(u, { ...H, tam: 4, goc: 120 }); for (const e of co || []) tr.choang(e, u.n.tanDiet ? 0.8 : c.choang); g.pha = 'vo'; g.t = 0; g.p = trongSan(tr, diem(u, u.g, co ? Math.min(4, Math.max(0.3, kc(u, co[0]) - 1.1)) : 4)); }
      if (g.pha === 'vo' && bayToi(tr, u, g, g.p, 0.3, 0.9)) { tr.bao('gaVoXuong', { u: u.ben, x: u.x, z: u.z }); if (kc(u, d) < 1.9 + d.r && d.mau > 0 && !(d.vang > 0)) { tr.gay(u, d, 's3', goc(u, d)); ganDoc(tr, u, d, 1); } tr.thuChieu(u, g); }
    },
    thoSanG(tr, u, g) { if (!hetDa(g)) return; u.nho.san = tr.t + g.c.giay; u.no = g.c.giay; u.hoi.s2 = 0; if (!u.n.chimera) u.nho.thuHet = Math.max(u.nho.thuHet, tr.t + g.c.giay); tr.bao('gaSan', { u: u.ben, giay: g.c.giay }); tr.thuChieu(u, g); },
    veNguoi(tr, u, g) { if (!hetDa(g)) return; tr.bao('gaTru', { u: u.ben, x: u.x, z: u.z, r: 3 }); noTron(tr, u, u.x, u.z, 3, 0, { chieu: 'mon', sau: d => tr.choang(d, 0.6) }); tr.thuChieu(u, g); if (!u.n.chimera) veNguoi(tr, u, true); },
  },
  nhanh: {
    3: [{ id: 'anDa', ten: 'Ăn Da', mota: 'Độc mạnh hơn 35%' }, { id: 'benBi', ten: 'Bền Bỉ', mota: 'Dạng thú kéo dài 15s' }, { id: 'hoaChat', ten: 'Hóa Chất', mota: 'Thú chạy để lại vệt axit chậm 20%' }],
    6: [{ id: 'thanKinh', ten: 'Thần Kinh', mota: 'Bom Khí câm lặng 0.8s' }, { id: 'hamRang', ten: 'Hàm Răng', mota: 'Ngoạm Cắn phá khiên' }, { id: 'giamSoc', ten: 'Giảm Sốc', mota: 'Hết dạng thú không bị chậm' }],
    9: [{ id: 'hapThu', ten: 'Hấp Thu', mota: 'Đứng trong khí của mình hồi 1.5% máu mỗi giây' }, { id: 'quangQuat', ten: 'Quăng Quật', mota: 'Ngoạm trúng thì dùng lại để quăng địch 3 đv' }, { id: 'tanDiet', ten: 'Tận Diệt', mota: 'Hống phá đạn, choáng 0.8s' }],
    12: [{ id: 'chimera', ten: 'Chimera', mota: 'Luôn ở dạng thú, giảm 15% sát thương gây ra' }, { id: 'noAxit', ten: 'Nổ Axit', mota: 'S4 dạng người thành tự nổ 3.5 đv, đẩy 2.5 đv' }, { id: 'batTuG', ten: 'Bất Tử', mota: 'Dạng thú nhận đòn chí tử thì về dạng người với 15% máu (1 lần mỗi hiệp)' }],
  },
  lenh: { ten: 'Uống đi!', hinh: '🧪', chieu: 'p', mota: 'Uống thuốc hóa thú' },
  may: { loi: ['canBang', 'laoVao', 'thaDieu'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [1, 0], 6: [1, 0], 9: [2, 1], 12: [2, 0] } },
  /** Gặp Galo: vừa hóa thú thì thả diều, đang ngấm từ 4 tầng độc thì lùi cho tan */
  gap(tran, u, d, m, y, di) { if (m.bo || u.gay || !u.gt.danh.xa) return; const t = d.dang === 'thu'; if (t ? kc(u, d) < 5 : doc(tran, u) >= 4 && kc(u, d) < 6) di(tran, u, d, m, { cuLy: t ? 5.4 : 6.4, vong: m.vong }); },
  nghi: nghiChung({
    vong: true, neKhien: 3.4, canChien: o => thu(o.u), cuLy: o => thu(o.u) ? 1.3 : 4.5,
    chon(o) {
      const { u, d, k, mep, co, tran } = o, n = doc(tran, d);
      if (thu(u)) { if (co('s2') && o.lai('s2')) return 's2'; if (o.lai('s2')) return 's2'; if (co('s4') && k < 6 && (o.mauD < 0.5 || o.mauU < 0.4)) return 's4'; if (co('s3') && mep < 3.2 && mep > 0.2 && o.nhin && !o.ketD) return 's3'; if (co('s2') && mep < 4 && o.nhin && (n >= 6 || o.mauD < 0.3 || mep > 2.4 || (n < 4 && u.hoi.s1 > 1))) return 's2'; if (co('s1') && mep < 1.9) return 's1'; if (co('p') && u.n.chimera && mep < 2.4) return 'p'; if (co('p') && !u.n.chimera && u.nho.thuHet - tran.t < 1.2 && mep < 2.2) return 'p'; return null; }
      if (co('p') && k < 6.5 && (n >= 5 || (n >= 4 && u.hoi.s1 > 1 && u.hoi.s2 > 1) || (o.mauU < 0.35 && k < 5.5) || (o.sat && k < 2.2 && u.hoi.s3 > 1))) return 'p'; if (co('s3') && o.sat && k < 2.5 && o.lui > 1.2) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's3'; }
      if (co('s4') && k < 6 && !o.rinh && (o.mauD < 0.7 || o.mauU < 0.55) && k < 3.3) return 's4'; if (co('s1') && k < 6.2) return 's1'; if (co('s2') && k < 6 && o.mauU > 0.35) return 's2'; return null;
    },
  }),
};
