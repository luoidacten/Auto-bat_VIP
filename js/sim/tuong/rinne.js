// RINNE, kiếm lượt xuyên tường. Luật theo DOT_14.md mục 3. Đâm vào tường, bật ra, xuyên qua người, rồi lại đâm vào tường phía bên kia. Phù thủy: Nhà Hát Tiên Cá; nhánh ⭐ Song Tấu gọi Hiệp Sĩ Nhạc Trưởng ra đánh cùng.
import { DT } from '../data.js';
import { goc, kc, kep, diem, xoayToi, lechGoc } from '../toan.js';
import { hetDa, bac, vung, quat, hen, trongSan, luotQua, khuat, noTron, baoVung } from '../chieuchung.js';
import { dongDoi, laoDen } from '../dongdoi.js';
import { thieuNu, themOUe, dayRa, HOA } from '../ngoc.js';
const S1 = { kieu: 'kiemLuot', ten: 'Kiếm Lượt', phim: 'Q', luotDi: true, hoi: bac(7, 5), mana: 0, tung: 0.08, dai: 5, rong: 0.55, toc: 21, st: bac(60, 180), smvl: 0.6, thu: 0.12, ne: true };
const nhacCong = (tr, u) => tr.vat.filter(v => v.loai === 'nhacCong' && v.u === u.ben && !v.het), kiemCua = (tr, u) => tr.vat.filter(v => v.loai === 'kiemCam' && v.u === u.ben && !v.het);
export const hiepSi = (tr, u) => tr.vat.find(v => v.loai === 'hiepSi' && v.u === u.ben && !v.het);
const capSo = (u, a, b, k = 's1') => a + (b - a) * (Math.max(1, u.capC[k]) - 1) / 4;
/** Cắm một bức tường kiếm tại p, bề ngang vuông góc với hướng h */
function camTuong(tr, u, p, h, st, hs = false) {
  const q = trongSan(tr, p, 0.35), c = g => ({ dx: Math.cos(g), dz: -Math.sin(g) }); tr.bao('riTuong', { u: u.ben, x: q.x, z: q.z, huong: h, hs });
  dayRa(tr, tr.themVat({ loai: 'tuongKiem', u: u.ben, x: q.x, z: q.z, g: h, r: 0.2, song: 2.5, dat: false, hs, da: {}, can: { x: q.x, z: q.z, ...c(h), nua: 1, day: 0.15 }, buoc(t, v) {
    const w = v.can; for (const d of t.dichs(u)) { if (v.da[d.ben] || d.mau <= 0 || d.vang > 0) continue; const s = kep((d.x - w.x) * w.dx + (d.z - w.z) * w.dz, -w.nua, w.nua), k = Math.hypot(d.x - w.x - w.dx * s, d.z - w.z - w.dz * s);
      if (k < d.r + w.day + 0.07) { v.da[d.ben] = true; t.bao('riCham', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, st, 'vl', { chieu: 's2', huong: goc(v, d) }); } } } }));
}
/** Cắm một thanh kiếm lẻ: chỉ Rinne bật được từ nó, địch và đạn đi xuyên qua. Rơi ra ngoài hoặc vào tường thì dời vào trong, cách mép 0,5 đv */
function camKiem(tr, u, p, h, bat = true) {
  const ds = kiemCua(tr, u); if (ds.length >= 3) ds[0].het = 'vo'; const q = trongSan(tr, p, 0.5), v = tr.chamVat({ ...q, r: 0.5, ben: u.ben, vq: u.vq }) || q; tr.bao('riKiem', { u: u.ben, x: v.x, z: v.z }); return tr.themVat({ loai: 'kiemCam', u: u.ben, x: v.x, z: v.z, g: h, r: 0.3, song: 4, dat: false, bat });
}
/** Rút Kiếm: mọi thanh bay về Rinne, xuyên qua địch */
function rutKiem(tr, u) { const st = capSo(u, 25, 65) + 0.15 * u.cs.smvl; for (const v of kiemCua(tr, u)) { v.het = 'rut'; const k = kc(v, u); if (k > 0.4) tr.banTen(u, { tu: v, loai: 'kiemVe', hinh: 'kiemVe', huong: goc(v, u), toc: 22, dai: k + 0.3, rong: 0.35, st, loaiST: 'vl', chieu: 's1', xuyen: true, xuyenCot: true }); } }
/** Song Kiếm Hợp Bích: hai người cùng trúng một địch trong 0,5 giây */
function hopBich(tr, u, d, ai) { const n = u.nho; if (!u.n.songKiemHB || n.loaiN !== 'song') return; const H = n.hb[d.ben] ??= { r: -9, h: -9, nghi: 0 }; H[ai] = tr.t; if (tr.t < H.nghi || Math.abs(H.r - H.h) > 0.5) return; H.nghi = tr.t + 3; H.r = -9; tr.bao('riHop', { u: u.ben, x: d.x, z: d.z }); tr.satThuong(u, d, 0.05 * d.mauMax, 'vl', { chieu: 'mon' }); }
/** Hiệp sĩ đánh trúng d */
function hsDanh(tr, u, d, st, huong) { const ca = tr.satThuong(u, d, st, 'vl', { chieu: 'hiepSi', huong }); if (ca) { if (u.n.chungHoiTho) tr.hoiMau(u, 0.2 * ca, 'chieu'); hopBich(tr, u, d, 'h'); } return ca; }
const nhip = (tr, u) => u.n.nhipNhanhR ? 1.8 : 2.5;
/** Thêm một nhạc công. theo: đi theo vật này (hiệp sĩ) */
function themNhac(tr, u, p, i, so, theo = null) {
  tr.themVat({ loai: 'nhacCong', u: u.ben, so: i, x: p.x, z: p.z, r: 0.42, mauMax: 200 + 25 * u.cap, giap: u.cs.giap * 0.5, moc: 1 + i * nhip(tr, u) / so, khongCuop: true, theo, buoc(q, v) {
    if (u.mau <= 0 || (theo && theo.het)) return void (v.het = 'tat'); const e = q.dich(u); v.g = xoayToi(v.g, goc(v, e), 4 * DT); if (theo) { const t = trongSan(q, diem(theo, theo.g + Math.PI + (i ? 0.9 : -0.9), 1.5), 0.6); v.toi = t; } if (v.toi) { const k = kc(v, v.toi), s = Math.min(k, (theo ? 5 : 15) * DT), h = goc(v, v.toi); v.x += Math.sin(h) * s; v.z += Math.cos(h) * s; if (k < 0.05) v.toi = null; }
    if ((v.moc -= DT) > 0) return; v.moc = nhip(q, u); v.dan = q.t; if (e.mau <= 0 || e.vang > 0 || !q.thay(u, e) || kc(v, e) > 9) return; q.banTen(u, { tu: v, loai: 'songDan', hinh: 'songDan', huong: goc(v, e), toc: 6.5, dai: 8.5, rong: 0.6, st: 30 + 5 * u.cap, loaiST: 'phep', chieu: 'nhac', xuyenCot: true });
  }, vo(q, v) { q.bao('riNhacVo', { u: u.ben, x: v.x, z: v.z }); } });
}
/** Gọi Hiệp Sĩ Nhạc Trưởng ra bên cạnh */
function goiHiepSi(tr, u) {
  const d = tr.dich(u), p = trongSan(tr, diem(u, goc(u, d) + 0.7, 1.4), 0.7), st = 80 + 15 * u.cap + 0.4 * u.cs.smvl; u.no = 1.2; tr.bao('riGoi', { u: u.ben, x: p.x, z: p.z });
  const K = dongDoi(tr, u, { loai: 'hiepSi', x: p.x, z: p.z, r: 0.6, mau: 0.45 * u.mauMax * (u.n.giapTru ? 1.5 : 1), giap: u.cs.giap, song: u.n.khongRoi ? 24 : 16, khongCuop: true, deDay: true, lon: true, tam: 2.6, da: 0.26, toc: () => 4.3, nhip: () => 1.4,
    danh(t, v, e) { v.dem = (v.dem || 0) + 1; hsDanh(t, u, e, 0.45 * u.cs.smvl, goc(v, e)); }, cho: (t, v, e) => kc(v, u) > 4 ? { x: u.x, z: u.z } : null,
    truoc(t, v) { const D = v.day; if (!D) return false; const s = Math.min(D.con, 11 * DT), x = D.dx * s, z = D.dz * s; if (t.san.vuc && !t.coTuong({ x: v.x + x, z: v.z + z })) { v.x += x; v.z += z; } else t.nhich(v, x, z); if ((D.con -= s) <= 1e-4) v.day = null; return true; }, vo(t, v, vi) { t.bao('riHSTan', { u: u.ben, x: v.x, z: v.z, vi }); } });
  K.g = goc(K, d); noTron(tr, u, p.x, p.z, 3, 0.001, { loai: 'vl', chieu: 'hiepSi', sau: e => { hsDanh(tr, u, e, st, goc(p, e)); tr.choang(e, 0.5); } }); if (u.n.danNhacTheo) for (let i = 0; i < 2; i++) themNhac(tr, u, trongSan(tr, diem(p, i * Math.PI, 1), 0.6), i, 2, K);
}
export default thieuNu({
  id: 'rinne', ngoc: 30, saoId: 'songTauR', tenSao: 'Song Tấu', goi: goiHiepSi,
  so: {
    ten: 'Rinne', mau: 0x6fb8ff,
    chiso: { mau: [1450, 165], smvl: [60, 3.3], giap: [28, 3.7], khang: [31, 1.6], tocDanh: [0.74, 2.8], tocChay: 3.65, tam: 1.6, mana: [0, 0] },
    danh: { tung: 0.16, thu: 0.2, xa: false }, noiTai: { ten: 'Hồi Phục' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: S1,
      s2: { kieu: 'tuongKiemS', ten: 'Tường Kiếm', phim: 'E', hoi: bac(12, 9), mana: 0, tung: 0.12, xa: 7, st: bac(40, 120), smvl: 0.3, thu: 0.1 },
      s3: { kieu: 'gatNuoc', ten: 'Gạt Nước', phim: 'F', hoi: bac(13, 10), mana: 0, tung: 0.04, giay: 0.8, tamXa: 2.4, st: bac(60, 180), smvl: 0.5, thu: 0.14, tuThan: true, di: 0.7, theThu: true },
      s4: { kieu: 'kiemVuC', ten: 'Kiếm Vũ Chiều Tà', phim: 'R', hoi: [90, 75, 60], mana: 0, tung: 0.25, tam: 5, nhip: 0.21, so: 6, st: [450, 675, 900], smvl: 1.7, thu: 0.2, tuThan: true },
    },
  },
  tn: u => { const L = u.lai.s1, m = u.n.bacThangKiem ? 4 : 3; return [{ n: L ? m - (u.nho.luotK?.n || 0) : 0, max: m, mau: '#6fb8ff' }]; },
  duoc: (tr, u, k) => k !== 'p' || !!hiepSi(tr, u),
  dau(u) {
    Object.assign(u.nho, { luotK: null, chuoi: false, nhat2: false, hb: {}, doThay: false }); if (u.vai || u.nho.loaiN !== 'song') return; if (u.n.vaoNhipSom) u.nho.oue = 40;
    u.gt.chieu.p = { kieu: 'hoanViR', ten: 'Hoán Vị', phim: 'Shift', hoi: [6], mana: 0, tung: 0.04, r: 2, thu: 0.1, tuThan: true, mota: 'Đổi chỗ với hiệp sĩ, cả hai cùng chém quanh chỗ mới' }; if (u.n.hoanViLT) { u.gt.chieu.p.luot = 2; u.luot.p = { n: 2, max: 2, t: 0, nghi: 0 }; }
  },
  /** Đỡ Thay: hiệp sĩ tan thay cho Rinne */
  giuMang(tr, b, u) { const K = b === u && b.n.doThayR && !b.nho.doThay && !b.vai && hiepSi(tr, u); if (!K) return false; b.nho.doThay = true; K.het = 'tan'; tr.bao('riHSTan', { u: u.ben, x: K.x, z: K.z, vi: 'do' }); hen(tr, u, 0.02, t => { if (u.mau > 0) u.mau = Math.max(u.mau, 0.15 * u.mauMax); }); return true; },
  noi: {
    buoc(tr, u) { const n = u.nho; if (n.loaiN === 'song' && hiepSi(tr, u)) n.khoaT = tr.t + 0.05; if (n.chuoi && !u.lai.s1 && u.gay?.ten !== 's1') { n.chuoi = false; if (u.n.rutKiem) rutKiem(tr, u); } },      // hiệp sĩ còn trên sân thì thanh ngừng tăng
    giam: (tr, u, tu, { chieu }) => (u.n.voAnhBo && u.gay?.pha === 'lao' ? 0.5 : 1) * (u.gay?.pha === 'gat' && chieu !== 'danh' && tu ? 0.6 * (hiepSi(tr, u) ? 0.5 : 1) : 1),
    biTrung(tr, u, tu, ca) { const K = tu && u.gay?.pha === 'gat' && hiepSi(tr, u); if (!K) return; K.mau -= ca; tr.bao('riDo', { u: u.ben, x: K.x, z: K.z }); if (K.mau <= 0) { K.het = 'vo'; K.vo(tr, K, 'do'); } },
    chan(tr, u, tu, { chieu, huong }) { if (u.gay?.pha !== 'gat' || chieu !== 'danh') return false; tr.bao('riNe', { u: u.ben, huong }); if (!u.gay.tra) traDon(tr, u, u.gay, tu); return true; },
    trungChieu(tr, u, d, k, ca) { if (k === 's1' && u.nho.nhat2) return; tr.hoiMau(u, (u.n.thanBat ? 0.035 : 0.02) * u.mauMax + (k === 's1' && u.n.khongHoiTiec && u.mau < 0.3 * u.mauMax ? 0.15 * ca : 0), 'chieu'); themOUe(tr, u, 2); hopBich(tr, u, d, 'r'); },
    trungDanh(tr, u, d) { hopBich(tr, u, d, 'r'); },
  },
  kieu: {
    kiemLuot(tr, u, g) {
      const c = g.c, n = u.nho, K = hiepSi(tr, u), max = u.n.bacThangKiem ? 4 : 3;
      if (hetDa(g)) {
        g.pha = 'lao'; g.t = 0; if (!g.lai || !n.luotK) n.luotK = { n: 0, h: null }; const S = n.luotK; g.nhip = u.n.doiNhip && S.h !== null && Math.abs(lechGoc(u.g, S.h)) > Math.PI / 2 ? 1.2 : 1; S.h = u.g; S.n++; n.chuoi = true; tr.bao('riLuot', { u: u.ben, x: u.x, z: u.z, huong: u.g, n: S.n });
        if (K && S.n === 1 && u.n.banhXeDH) { const h = u.g, dich = trongSan(tr, diem(K, h, 7), 0.8), st = capSo(u, 60, 160) + 0.4 * u.cs.smvl; tr.bao('riBanhHS', { u: u.ben, id: K.id }); laoDen(tr, K, () => dich, 13, { trung: (t, v, e) => { if (hsDanh(t, u, e, st, h)) t.day(e, h, 1.5, u); } }); }
      } if (g.pha !== 'lao') return; const S = n.luotK, sx = Math.sin(u.g), sz = Math.cos(u.g);
      const het = luotQua(tr, u, g, c, d => {
        const he = (S.n > 1 ? u.n.bacThangKiem ? 0.75 : 0.65 : 1) * g.nhip, h = u.g; if (!tr.gay(u, d, 's1', h, he)) return; tr.bao('riChem', { u: u.ben, x: d.x, z: d.z, huong: h, n: S.n });
        if (u.n.luotKepR) hen(tr, u, 0.1, t => { n.nhat2 = true; t.satThuong(u, d, t.stChieu(u, 's1') * he * 0.4, 'vl', { chieu: 's1', huong: h }); n.nhat2 = false; });
        if (u.n.kiemSac) camKiem(tr, u, diem(d, h, 1.5), h); else if (u.n.rutKiem) { kiemCua(tr, u).filter(v => !v.bat).forEach(v => { v.het = 'vo'; }); camKiem(tr, u, d, h, false); }
        if (K && K.viec?.ten !== 'lao') laoDen(tr, K, () => d, 17, { trung: (t, v, e) => { hsDanh(t, u, e, capSo(u, 25, 65) + 0.25 * u.cs.smvl, goc(v, e)); t.bao('riHSChem', { u: u.ben, x: e.x, z: e.z, huong: v.g }); } });
      });
      const dap = q => kc(u, q) < u.r + q.r + 0.2 && (q.x - u.x) * sx + (q.z - u.z) * sz > -0.1, kiem = kiemCua(tr, u).find(v => v.bat && dap(v)), hs = K && g.di > 0.5 && dap(K) ? K : null; if (!het && !kiem && !hs) return; u.xuyen = false;
      const v = kiem || hs ? { nx: -sx, nz: -sz, vat: 'kiem' } : tr.chamVat({ x: u.x + sx * 0.14, z: u.z + sz * 0.14, r: u.r, ben: u.ben, vq: u.vq }), cham = v && v.vat !== 'mep' && -(sx * v.nx + sz * v.nz) > 0.3; if (kiem) { kiem.het = 'vo'; if (u.n.bienKiem) tr.bot(u, 's4', 1); } tr.thuChieu(u, g);
      if (cham && S.n < max) { tr.bao('riDap', { u: u.ben, x: u.x - v.nx * u.r, z: u.z - v.nz * u.r, nx: v.nx, nz: v.nz, kiem: !!kiem }); tr.moLai(u, 's1', 1.2, { ...c, tung: u.n.khongHoiTiec && u.mau < 0.3 * u.mauMax ? 0.02 : 0.15 }); u.gay = null; }
    },
    tuongKiemS(tr, u, g, y, d) {
      if (!hetDa(g)) return; const p = trongSan(tr, diem(u, u.g, Math.max(1, g.xa))), st = tr.stChieu(u, 's2'), e = tr.dichs(u).filter(q => q.mau > 0 && !(q.vang > 0) && kc(p, q) < 2.2).sort((a, b) => kc(p, a) - kc(p, b))[0], h = e ? goc(u, e) : u.g; camTuong(tr, u, e ? diem(e, h, 1.4) : p, h, st);
      if (hiepSi(tr, u)) camTuong(tr, u, e ? diem(e, h + Math.PI, 1.4) : diem(p, h + Math.PI, 2.8), h, st, true); if (u.n.bienKiem) for (let i = 0; i < 3; i++) camKiem(tr, u, diem(e || p, h + Math.PI / 2 + i * 2.094, 1.5), h); tr.thuChieu(u, g);
    },
    gatNuoc(tr, u, g, y, d) { if (hetDa(g)) { g.pha = 'gat'; g.t = 0; tr.bao('riGat', { u: u.ben, giay: g.c.giay }); } if (g.pha !== 'gat') return; if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 8 * DT); if (g.t >= g.c.giay) { if (!g.tra) traDon(tr, u, g, d); tr.thuChieu(u, g); } },
    kiemVuC(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { themOUe(tr, u, 30); tr.bao('riVuDau', { u: u.ben, x: d.x, z: d.z }); if (d.mau <= 0 || d.vang > 0 || kc(u, d) - d.r > c.tam || !tr.thay(u, d)) return tr.thuChieu(u, g); g.pha = 'vu'; g.t = c.nhip; g.n = 0; g.a0 = goc(d, u); g.d = d; u.no = c.nhip * c.so + 0.5; }
      if (g.pha !== 'vu') return; d = g.d; khuat(u); u.vang = Math.max(u.vang, 0.05); if (g.t < c.nhip) return; g.t = 0; if (g.n >= c.so || d.mau <= 0) { u.vang = 0; u.hienV = false; if (u.n.khucDaoDau) u.hoi.s1 = u.hoi.s2 = 0; tr.bao('riVuCuoi', { u: u.ben, x: d.x, z: d.z }); return tr.thuChieu(u, g); }
      const a = g.a0 + g.n * Math.PI * 5 / 6, p0 = trongSan(tr, diem(d, a, 2.2)), p1 = trongSan(tr, diem(d, a + Math.PI, 2)); g.n++; u.x = u.x0 = p1.x; u.z = u.z0 = p1.z; tr.nhich(u, 0, 0); u.g = goc(p0, p1); tr.bao('riVu', { u: u.ben, x0: p0.x, z0: p0.z, x1: p1.x, z1: p1.z, n: g.n, huong: u.g }); if (d.vang > 0 || kc(p0, d) >= 3.2) return; tr.gay(u, d, 's4', u.g, 1 / c.so);
      const K = hiepSi(tr, u); if (K) { if (K.viec?.ten !== 'lao') laoDen(tr, K, () => d, 18, {}); hsDanh(tr, u, d, tr.stChieu(u, 's4') * 0.4 / c.so, u.g + 1.2); tr.bao('riHSChem', { u: u.ben, x: d.x, z: d.z, huong: u.g + 1.2 }); if (g.n === c.so) tr.hatTung(d, 0.6); }
    },
    hoanViR(tr, u, g) { if (!hetDa(g)) return; const K = hiepSi(tr, u); if (!K) return tr.thuChieu(u, g); const a = { x: u.x, z: u.z }, b = { x: K.x, z: K.z }, st = 40 + 8 * u.cap + 0.3 * u.cs.smvl; u.x = u.x0 = b.x; u.z = u.z0 = b.z; K.x = K.x0 = a.x; K.z = K.z0 = a.z; K.viec = null; tr.nhich(u, 0, 0); tr.nhich(K, 0, 0); tr.bao('riDoi', { u: u.ben, x: a.x, z: a.z, x1: b.x, z1: b.z }); noTron(tr, u, u.x, u.z, g.c.r, st, { loai: 'vl', chieu: 'p' }); noTron(tr, u, K.x, K.z, g.c.r, 0.001, { loai: 'vl', chieu: 'hiepSi', sau: e => hsDanh(tr, u, e, st, goc(K, e)) }); u.g = goc(u, tr.dich(u)); tr.thuChieu(u, g); },
  },
  ai: {
    cuLy: o => o.co('s1') || o.u.lai.s1 ? 2.6 : 1.4, quaKhien: true,
    chon(o) {
      const { u, d, k, co, tran, mep } = o, sau = o.tuongD, San = tran.san, K = hiepSi(tran, u), sac = !!u.n.kiemSac, sapDay = u.nho.loaiN === 'song' && !K && u.nho.oue > 82 && o.mauU > 0.35; if (o.lai('s1')) return 's1'; if (co('s3') && k < 3 && ((o.thay?.ten === 'danh' && o.so < 0.5) || (o.thay && o.thay.ten !== 'danh' && o.so < 0.35))) return 's3';
      if (K && co('p') && ((o.mauU < 0.55 && k < 2.6 && kc(K, d) > 2.4) || (k > 3.2 && kc(K, d) < 2) || (k < 2 && kc(K, d) < 2.6 && o.so < 0.08))) return 'p';
      if (co('s4') && mep < 4.6 && !o.rinh && !sapDay && (o.chet('s4', K ? 1.5 : 1.1) || o.mauD < 0.55 || o.mauU < 0.4)) return 's4'; const tuong = tran.vat.some(v => ((v.loai === 'tuongKiem' && v.song - v.t > 0.4) || (v.loai === 'kiemCam' && v.bat) || v === K) && v.u === u.ben && kc(v, d) < 2.4);
      if (co('s2') && k < 6 && k > 1 && u.hoi.s1 < 0.3 && sau > 2.5 && (!sac || u.n.bienKiem || o.so < 0.1)) return 's2'; if (co('s1') && mep < (sac ? 3.4 : 3.6) && o.nhin && !(San.vuc && !tuong && !sac && sau < 3) && (tuong || (sac && !dangNe(o)) || sau < 4.4 - mep * 0.4 || u.hoi.s2 > 2.5 || mep > 2.2)) return 's1'; return null;
    },
  },
  // ---------- NHÀ HÁT TIÊN CÁ ----------
  pt: {
    ten: 'Nhà Hát Tiên Cá',
    chieu: {
      s1: { kieu: 'banhXe', ten: 'Bánh Xe', phim: 'Q', luotDi: true, hoi: [5], tung: 0.18, dai: 9, rong: 0.65, toc: 13, day: 2, st: bac(90, 250), smvl: 0.6, thu: 0.18, ne: true },
      s2: { kieu: 'daiKiemR', ten: 'Đại Kiếm', phim: 'E', hoi: [8], tung: 0.45, dai: 4, rong: 0.8, st: bac(120, 320), smvl: 0.9, thu: 0.25 },
      s3: { kieu: 'caoTrao', ten: 'Khúc Cao Trào', phim: 'F', loai: 'phep', hoi: [14], tung: 0.6, r: 4, choang: 0.7, st: bac(80, 220), thu: 0.3, tuThan: true },
      s4: { kieu: 'manCuoi', ten: 'Màn Cuối Không Khán Giả', phim: 'R', hoi: [30], tung: 0.6, tam: 6, goc: 360, so: 3, nhip: 0.6, st: [160, 240, 320], smvl: 0.55, choang: 0.8, thu: 0.2, tuThan: true, liLuc: true },
      p: { kieu: 'vungDua', ten: 'Vung Đũa', phim: 'Shift', hoi: [8], tung: 0.1, thu: 0.15, tuThan: true },
    },
    tieu: (tr, u) => u.n.chapNhan ? 0.01 : HOA.tieu,
    tn: u => [{ chu: `🎻${u.nho.soNhac ?? 0}`, mau: '#6fb8ff', n: 0, max: 0 }],
    vao(tr, u) {
      u.cs.tocChay *= 3 / 3.65; u.cs.tam = 2.6; u.gt.danh = { tung: 0.24, thu: 0.24, xa: false }; if (u.n.lanDoi) u.gt.chieu.s1.luot = 2; const so = u.nho.maxNhac = u.n.themGhe ? 5 : 4, X = Math.min(6.5, tr.bien.w * 0.7), Z = Math.min(5, tr.bien.h * 0.7);
      for (let i = 0; i < so; i++) themNhac(tr, u, i < 4 ? { x: i & 1 ? X : -X, z: i & 2 ? Z : -Z } : { x: 0, z: -Z }, i, so);
    },
    noi: { buoc(tr, u) { u.nho.soNhac = nhacCong(tr, u).length; if (u.n.duongRayNuoc && tr.vat.some(v => v.loai === 'vetNuoc' && v.u === u.ben && !v.het && trenVet(v, u))) u.nhanh.push({ m: 0.4, t: 0.03 }); }, nhan: (tr, u, d, { chieu }) => (chieu === 'danh' ? 1.25 : 1) * (chieu === 's2' && u.n.luoiNang && d.mau < 0.4 * d.mauMax ? 1.25 : 1) },
    kieu: {
      banhXe(tr, u, g, y, d) {
        const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.di = 0; g.bat = 0; g.trung = {}; g.tu = { x: u.x, z: u.z }; u.khongDay = true; tr.bao('riBanh', { u: u.ben, huong: u.g }); } if (g.pha !== 'lao') return;
        const vet = () => { const k = kc(g.tu, u); if (u.n.duongRayNuoc && k > 0.4) tr.themVat({ loai: 'vetNuoc', u: u.ben, x: (g.tu.x + u.x) / 2, z: (g.tu.z + u.z) / 2, g: goc(g.tu, u), r: k / 2, song: 3, dat: false }); g.tu = { x: u.x, z: u.z }; };
        const s = Math.min(c.toc * DT, c.dai - g.di), sx = Math.sin(u.g), sz = Math.cos(u.g), v = tr.nhich(u, sx * s, sz * s); g.di += s; u.xuyen = true; for (const w of tr.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && !(g.daVat ??= new Set()).has(w.id) && kc(u, w) < 1.3) { g.daVat.add(w.id); tr.danhVat(w, tr.stChieu(u, 's1'), u); }
        for (const e of tr.dichs(u)) if ((g.trung[e.ben] || 0) <= g.bat && e.mau > 0 && !(e.vang > 0) && kc(u, e) < u.r + e.r + 0.35) { const he = g.trung[e.ben] ? 0.5 : 1; g.trung[e.ben] = g.bat + 1; tr.bao('riBanhTrung', { u: u.ben, x: e.x, z: e.z }); if (tr.gay(u, e, 's1', u.g, he)) tr.day(e, u.g, c.day, u); }
        if (v && -(sx * v.nx + sz * v.nz) > 0.4) { vet(); if (g.bat >= (u.n.batNhieu ? 2 : 1)) g.di = c.dai; else { g.bat++; const m = sx * v.nx + sz * v.nz; u.g = Math.atan2(sx - 2 * m * v.nx, sz - 2 * m * v.nz); if (Math.abs(m) > 0.85) u.g = goc(u, d); g.di = Math.min(g.di, c.dai - 4); tr.bao('riDap', { u: u.ben, x: u.x - v.nx * u.r, z: u.z - v.nz * u.r, nx: v.nx, nz: v.nz }); } }
        if (g.di >= c.dai - 1e-6) { vet(); u.xuyen = false; tr.thuChieu(u, g); }
      },
      daiKiemR(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.bao('riBo', { u: u.ben, huong: u.g, dai: c.dai }); if (quat(tr, u, g, vung(u, { dai: c.dai, rong: c.rong })) && u.n.vucSau) tr.hoiMau(u, 0.08 * u.mauMax); tr.thuChieu(u, g); },
      caoTrao(tr, u, g) {
        const c = g.c, ds = nhacCong(tr, u); if (u.n.giaoHuong && !g.keo && g.t > 0.25) { g.keo = true; const o = ds.length ? { x: ds.reduce((s, v) => s + v.x, 0) / ds.length, z: ds.reduce((s, v) => s + v.z, 0) / ds.length } : u; for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && !tr.mien(d) && !d.khongDay && kc(d, o) > 0.6) tr.day(d, goc(d, o), Math.min(1.5, kc(d, o)), u); }
        if (!hetDa(g)) return; const st = tr.stChieu(u, 's3'); for (const v of [...ds, u]) tr.bao('riTrao', { u: u.ben, x: v.x, z: v.z, r: v === u ? 2.6 : c.r }); for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && [...ds, u].some(v => kc(v, d) < (v === u ? 2.6 : c.r) + d.r) && tr.satThuong(u, d, st, 'phep', { chieu: 's3', huong: goc(u, d) })) tr.choang(d, c.choang); tr.thuChieu(u, g);
      },
      /** Ba vòng sóng lan ra 6 đv, mỗi vòng có một khe hở 60° */
      manCuoi(tr, u, g) {
        const c = g.c; if (!g.bao) { g.bao = true; g.khe = tr.rnd() * 6.283; u.no = 3; baoVung(tr, u, u, c.tam, c.tung, 1.4); tr.bao('riMan', { u: u.ben, x: u.x, z: u.z, r: c.tam, giay: c.tung }); } if (hetDa(g)) { g.pha = 'song'; g.t = c.nhip; g.n = 0; } if (g.pha !== 'song' || g.t < c.nhip) return; if (g.n >= c.so) return tr.thuChieu(u, g); g.t = 0; const cuoi = ++g.n === c.so, st = tr.stChieu(u, 's4'), ma = u.soChieu, khe = g.khe + g.n * 2.2;
        tr.themVat({ loai: 'vongSongR', u: u.ben, x: u.x, z: u.z, g: khe, khe, r: 0.3, song: 0.95, dat: false, da: 0, cuoi, buoc(t, v) { if (u.mau <= 0) return void (v.het = 'tan'); const r0 = v.r; v.r = 0.3 + (c.tam - 0.3) * Math.min(1, v.t / 0.9); for (const d of t.dichs(u)) { if (v.da & 1 << d.ben || d.mau <= 0) continue; const k = kc(v, d); if (k > v.r + d.r * 0.5 || (k < r0 - d.r - 0.2)) continue; v.da |= 1 << d.ben; if (Math.abs(lechGoc(goc(v, d), khe)) < Math.PI / 6) { t.bao('riKhe', { u: d.ben }); continue; } if (d.vang > 0) continue; if (t.satThuong(u, d, st, 'vl', { chieu: 's4', huong: goc(v, d), ma })) { t.lamCham(d, 0.3, 1); if (cuoi) t.choang(d, c.choang); } } } });
      },
      vungDua(tr, u, g) { if (!hetDa(g)) return; const d = tr.dich(u); let ds = nhacCong(tr, u); if (ds.length < u.nho.maxNhac) { const so = [0, 1, 2, 3, 4].find(i => !ds.some(v => v.so === i)); themNhac(tr, u, trongSan(tr, diem(u, u.g, 1.2), 0.7), so, u.nho.maxNhac); ds = nhacCong(tr, u); } const a0 = tr.rnd() * 6.283; ds.forEach((v, i) => { v.toi = trongSan(tr, diem(d, a0 + i * 6.283 / ds.length, 4), 0.7); }); tr.bao('riDua', { u: u.ben, x: d.x, z: d.z }); tr.thuChieu(u, g); },
    },
    ai: { cuLy: () => 2, chon(o) { const { u, d, k, co, tran, mep } = o, gan = nhacCong(tran, u).filter(v => kc(v, d) < 3.9).length; if (co('s4') && mep < 4 && (gan >= 2 || o.ketD || o.mauD < 0.4)) return 's4'; if (co('p') && ((gan < 2 && k < 9) || u.nho.soNhac < u.nho.maxNhac - 1)) return 'p'; if (co('s3') && (mep < 2.4 || gan) && !o.ketD) return 's3'; if (co('s2') && mep < 3.4 && (o.ketD || o.so < 0.25)) return 's2'; if (co('s1') && k > 1.4 && k < 8 && (o.nhin || k < 3)) return 's1'; return null; } },
  },
  /** Đối thủ: thấy vòng sóng đang lan mà khe hở gần thì chạy vào khe */
  gapRieng(tran, u, d, m, y, di) { const v = tran.vat.find(q => q.loai === 'vongSongR' && (q.u - u.ben) % 2 && !q.het && q.r < kc(q, u)); if (!v) return; const k = kc(v, u), l = lechGoc(v.khe, goc(v, u)); if (k < 6.5 && Math.abs(l) * k < 3.2) Object.assign(y, di(tran, u, d, m, { cuLy: 1, toi: diem(v, v.khe, k) })); },
  nhanh: {
    3: [{ id: 'luotKepR', ten: 'Lượt Kép', mota: 'Mỗi lượt lao chém 2 nhát, nhát sau 40%' }, { id: 'kiemSac', ten: 'Kiếm Sắc', mota: 'Lượt lao trúng tướng cắm một thanh kiếm sau lưng địch; Kiếm Lượt chạm kiếm là bật tiếp như chạm tường (tối đa 3 thanh, 4s)' }, { id: 'songTauR', ten: '⭐ Song Tấu', mota: 'Không hóa phù thủy. Ngọc đầy thì gọi Hiệp Sĩ Nhạc Trưởng ra đánh cùng 16s, mỗi chiêu của Rinne gọi một động tác của hiệp sĩ' }],
    6: [{ id: 'voAnhBo', ten: 'Vô Ảnh Bộ', mota: 'Đang lao giảm 50% sát thương nhận' }, { id: 'bacThangKiem', ten: 'Bậc Thang Kiếm', mota: 'Kiếm Lượt tối đa 4 lượt; lượt sau gây 75% thay vì 65%' }, { id: 'thuyLuc', ten: 'Thủy Lực', mota: 'Gạt Nước chém trả choáng 0,5s và làm Kiếm Lượt hồi ngay' }],
    9: [{ id: 'thanBat', ten: 'Thân Bất Hoại', mota: 'Nội tại hồi 3,5%' }, { id: 'rutKiem', ten: 'Rút Kiếm', mota: 'Hết chuỗi lao, mọi thanh kiếm bay về Rinne xuyên địch: mỗi thanh 25→65 +15% SMVL' }, { id: 'doiNhip', ten: 'Đổi Nhịp', mota: 'Đổi hướng lao hơn 90° giữa hai lượt: +20% sát thương lượt đó' }],
    12: [{ id: 'khongHoiTiec', ten: 'Không Hối Tiếc', mota: 'Dưới 30% máu, Kiếm Lượt không khựng và hút máu 15%' }, { id: 'bienKiem', ten: 'Biển Kiếm', mota: 'Tường Kiếm cắm luôn 3 thanh kiếm quanh địch; mỗi lần bật từ kiếm giảm 1s hồi chiêu cuối' }, { id: 'khucDaoDau', ten: 'Khúc Dạo Đầu', mota: 'Chiêu cuối kết thúc thì Kiếm Lượt và Tường Kiếm hồi ngay' }],
  },
  cayPT: {
    6: [{ id: 'themGhe', ten: 'Thêm Ghế', mota: '5 nhạc công' }, { id: 'luoiNang', ten: 'Lưỡi Nặng', mota: 'Đại Kiếm đánh địch dưới 40% máu: +25% sát thương' }, { id: 'batNhieu', ten: 'Bật Nhiều Lần', mota: 'Bánh Xe bật tường 2 lần' }],
    9: [{ id: 'nhipNhanhR', ten: 'Nhịp Nhanh', mota: 'Nhạc công đánh sóng âm mỗi 1,8s' }, { id: 'vucSau', ten: 'Vực Sâu', mota: 'Đại Kiếm trúng hồi 8% máu' }, { id: 'lanDoi', ten: 'Lăn Đôi', mota: 'Bánh Xe có 2 lượt' }],
    12: [{ id: 'giaoHuong', ten: 'Giao Hưởng', mota: 'Khúc Cao Trào kéo địch 1,5 đv về giữa trước khi nổ' }, { id: 'chapNhan', ten: 'Chấp Nhận Bóng Tối', mota: 'Tự mất máu còn 1% mỗi giây' }, { id: 'duongRayNuoc', ten: 'Đường Ray Nước', mota: 'Bánh Xe để vệt nước 3s, phù thủy đứng trên đó +40% tốc chạy' }],
  },
  caySao: {
    6: [{ id: 'giapTru', ten: 'Giáp Trụ', mota: 'Hiệp sĩ +50% máu' }, { id: 'vaoNhipSom', ten: 'Vào Nhịp Sớm', mota: 'Vào hiệp với 40 Ô Uế' }, { id: 'chungHoiTho', ten: 'Chung Hơi Thở', mota: 'Hiệp sĩ gây sát thương thì hồi cho Rinne 20%' }],
    9: [{ id: 'banhXeDH', ten: 'Bánh Xe Đồng Hành', mota: 'Lượt lao đầu, hiệp sĩ lăn bánh xe cùng hướng: 60→160 +40% SMVL, đẩy 1,5 đv' }, { id: 'hoanViLT', ten: 'Hoán Vị Liên Tục', mota: 'Hoán Vị có 2 lượt' }, { id: 'doThayR', ten: 'Đỡ Thay', mota: 'Rinne chịu đòn chí tử khi hiệp sĩ còn: hiệp sĩ tan, Rinne còn 15% máu, mỗi hiệp một lần' }],
    12: [{ id: 'danNhacTheo', ten: 'Dàn Nhạc Theo Cùng', mota: 'Hiệp sĩ kéo theo 2 nhạc công' }, { id: 'songKiemHB', ten: 'Song Kiếm Hợp Bích', mota: 'Rinne và hiệp sĩ cùng trúng một địch trong 0,5s: thêm 5% máu tối đa của địch, mỗi 3s một lần' }, { id: 'khongRoi', ten: 'Không Rời', mota: 'Hiệp sĩ ở lại 24s' }],
  },
  /** Sàn vực: Kiếm Sắc. Sàn nhiều tường: Lượt Kép. Còn lại Song Tấu */
  chonNhanh: (c, { san, rnd }) => c !== 3 || rnd() < 0.25 ? undefined : san?.vuc ? 1 : san?.tuong?.length ? 0 : 2,
  lenh: { ten: 'Lao đi!', hinh: '🗡️', chieu: 's1', mota: 'Dùng Kiếm Lượt ngay' },
  may: { loi: ['canBang', 'laoVao', 'rinhRap'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [1, 2], 6: [1, 0], 9: [0, 1], 12: [1, 2], 106: [0, 1], 109: [0, 1], 112: [1, 0], 206: [0, 1], 209: [0, 1], 212: [1, 2] } },
});
const trenVet = (v, u) => { const s = kep((u.x - v.x) * Math.sin(v.g) + (u.z - v.z) * Math.cos(v.g), -v.r, v.r); return Math.hypot(u.x - v.x - Math.sin(v.g) * s, u.z - v.z - Math.cos(v.g) * s) < 0.9; };
/** Địch vừa có chiêu né sẵn vừa đang đứng ngoài 3 đv: lượt đầu dễ trượt */
const dangNe = o => o.mep > 2.8 && Object.entries(o.d.gt.chieu).some(([k, c]) => c.luotDi && o.hoiD(k) < 0.3) && o.so < 0.7;
/** Chém trả của Gạt Nước: một nhát về phía kẻ vừa đánh */
function traDon(tr, u, g, d) { g.tra = true; const c = u.gt.chieu.s3; if (d && kc(u, d) - d.r <= c.tamXa) u.g = goc(u, d); tr.bao('riTra', { u: u.ben, huong: u.g, tam: c.tamXa }); quat(tr, u, g, vung(u, { tam: c.tamXa, goc: 140 }), { ten: 's3', sau: q => { if (u.n.thuyLuc) { tr.choang(q, 0.5); u.hoi.s1 = 0; } } }); }
