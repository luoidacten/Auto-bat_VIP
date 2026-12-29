// YUKI, Công Chúa của Tuyết. Luật theo DOT_12.md mục 3 và LOGIC_DOT_12.md mục 3. Càng nhiều tên băng trên người địch, mũi kế càng đau. Đánh thường là sát thương phép.
import { DT } from '../data.js';
import { goc, kc, kep, diem, xoayToi, xaDoan } from '../toan.js';
import { hetDa, bac, noTron, hen, trongSan, truot, khuat, huongLuot } from '../chieuchung.js';
import { nghiChung, huongThoat, huongTruotY, dangRaChieu, xaTuong } from '../maychung.js';
const TOI_DA = 5, CAU = 1.05;
/** Bão Tuyết của Băng Long: tụ từ nửa thanh trở lên mới có, mỗi con số đi từ [vừa đủ nửa thanh] tới [gần đầy]; `day` là khi tụ đủ 100% */
export const BAO = { tu: 0.5, r: [2.1, 3.6], giay: [2.4, 4], st: [0.2, 0.42], cham: [0.25, 0.45], nhip: 0.4, day: { r: 4.4, giay: 5, st: 0.6, cham: 0.55, theo: 0.9, bo: 0.3, rBo: 2.4, dong: 0.9 } };
/** Số Tên Băng đang cắm trên d */
export const soTen = (tr, d) => d.nho?.tenBang?.het > tr.t ? d.nho.tenBang.n : 0;
function gamTen(tr, u, d, n = 1) {
  if (d.mau <= 0 || !d.nho || d.vang > 0 || d.chanLuc === tr.t) return; const k = Math.min(TOI_DA, soTen(tr, d) + n); d.nho.tenBang = { n: k, het: tr.t + (u.n.tenNhon ? 6 : 4), tu: u.ben }; tr.bao('yuTen', { u: u.ben, d: d.ben, so: k });
  if (k >= TOI_DA && u.n.dongBangY && tr.t >= (d.nho.yuDong || 0) && !tr.mien(d)) { d.nho.yuDong = tr.t + 8; tr.troiChan(d, 0.7); tr.bao('yuDong', { u: u.ben, x: d.x, z: d.z, giay: 0.7 }); }
}
/** Mũi tên chạm tướng: con rồng rời tên bay vút lên, cuộn thành cơn bão. Bão lớn dần và đau dần tới lúc tan; tụ đủ 100% thì bão lê theo địch, cuối cùng rồng bổ xuống đóng băng */
function baoTuyet(tr, u, d, q, st, ma) {
  const day = q >= 1, k = Math.min(1, Math.max(0, (q - BAO.tu) / (1 - BAO.tu))), D = BAO.day, lay = ([a, b]) => a + (b - a) * k, R = day ? D.r : lay(BAO.r), giay = day ? D.giay : lay(BAO.giay), cham = day ? D.cham : lay(BAO.cham), tong = st * (day ? D.st : lay(BAO.st)), n = Math.round(giay / BAO.nhip);
  tr.bao('yuBaoLen', { u: u.ben, x: d.x, z: d.z, q, R, giay, day });
  tr.themVat({ loai: 'baoTuyetY', u: u.ben, x: d.x, z: d.z, r: R * 0.5, R, q, k, day, nguy: R * 0.5, nguyNang: 0.8 + 0.6 * k, song: giay, dat: false, moc: BAO.nhip, lan: 0, trongT: {}, buoc(t, v) {
    const p = Math.min(1, v.t / v.song); v.r = R * (0.5 + 0.5 * Math.min(1, p * 1.35)); v.nguy = v.r + 0.2; if (day && p > 0.72) v.nguyNang = 2;
    if (day) { const e = t.dichs(u).filter(e => !(e.vang > 0) && !(e.tang > 0) && kc(e, v) < R + 2.5).sort((a, b) => kc(a, v) - kc(b, v))[0], l = e ? kc(e, v) : 0; if (l > 0.3) { v.x += (e.x - v.x) / l * D.theo * DT; v.z += (e.z - v.z) / l * D.theo * DT; } }
    const trong = t.dichs(u).filter(e => !(e.vang > 0) && kc(e, v) < v.r + e.r * 0.4); for (const e of trong) if (!t.mien(e)) e.cham.push({ m: cham, t: 0.05 });
    if (v.t < v.moc || v.lan >= n) return; v.moc += BAO.nhip; const he = 0.6 + 0.8 * (v.lan++ + 0.5) / n;                                     // nhịp cuối đau hơn nhịp đầu hơn hai lần, cộng lại vẫn đúng phần đã chia
    for (const e of trong) { t.satThuong(u, e, tong / n * he, 'phep', { chieu: 's4', huong: goc(v, e), ma, boSuy: true }); t.bao('yuRet', { u: u.ben, x: e.x, z: e.z }); v.trongT[e.ben] = (v.trongT[e.ben] || 0) + 1; if (v.trongT[e.ben] % 3 === 0) gamTen(t, u, e); }
    for (const w of t.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && !w.chiDanh && kc(w, v) < v.r + w.r) t.danhVat(w, tong / n * he, u);
  }, tan(t, v) {
    t.bao('yuBaoTan', { u: u.ben, x: v.x, z: v.z, r: v.r, day }); if (!day) return; t.bao('yuBo', { u: u.ben, x: v.x, z: v.z, r: D.rBo });
    noTron(t, u, v.x, v.z, D.rBo, st * D.bo, { chieu: 's4', cuoi: true, sau: e => { t.choang(e, D.dong); t.bao('yuKhoi', { u: u.ben, x: e.x, z: e.z, d: e.ben, giay: D.dong }); gamTen(t, u, e); } });
  } });
}
/** Bắn một mũi vào địch gần nhất lúc đang ở trên trời */
function banXuong(tr, u, lech) {
  const ds = tr.dichs(u).filter(d => !(d.vang > 0) && tr.thay(u, d) && kc(u, d) - d.r <= 5).sort((a, b) => kc(u, a) - kc(u, b)), d = ds[0]; if (!d) return;
  u.g = goc(u, d); tr.banTen(u, { loai: 's3', hinh: 'tenBangY', roi: true, huong: goc(u, d) + lech, toc: 20, dai: 6.5, rong: 0.3, xuyenCot: true, loaiST: 'phep', chieu: 's3', st: 0.5 * u.cs.smvl * (1 + 0.05 * soTen(tr, d)), khiTrung: (t, _, e) => gamTen(t, u, e) });
}
/** Lá bùa dưới chân mọc thành trụ băng */
function mocTru(tr, u, p) {
  const c = u.gt.chieu.s3, st = tr.stChieu(u, 's3'), trong = u.mau > 0 && kc(u, p) <= c.vungXa + 0.05 && !(u.choang > 0) && !u.bay && !u.bat && !(u.vang > 0) && !u.trongBung;
  tr.bao('yuTru', { u: u.ben, x: p.x, z: p.z, r: c.vungXa, bay: trong });
  noTron(tr, u, p.x, p.z, c.vungXa, st, { chieu: 's3', sau: d => { gamTen(tr, u, d); const h = kc(p, d) > 0.25 ? goc(p, d) : goc(u, d); tr.day(d, h, 2, u); tr.hatTung(d, 0.6); } });
  if (u.n.truDung) tr.themVat({ loai: 'truBangY', u: u.ben, x: p.x, z: p.z, r: 0.75, song: 3, dat: false, can: { x: p.x, z: p.z, r: 0.75, cua: u.ben, chan: true } });
  if (trong) { tr.ngat(u, 'tb'); u.gay = { ten: 's3', c: { kieu: 'tuyetRoi', thu: 0.06, di: 0 }, t: 0, pha: 'bay', tu: { x: u.x, z: u.z }, ban: 0 }; }
}
/** Đường Băng dọc đoạn vừa trượt, tối đa một đường: Yuki và bạn chạy nhanh, địch bị chậm và bị chiêu đẩy thì trượt thêm 1 đv (sim.js đọc `tronTruot`) */
function raiBang(tr, u, tu, c) {
  for (const v of tr.vat) if (v.loai === 'duongBangY' && v.u === u.ben) v.het ??= 'tan'; tr.bao('yuTruot', { u: u.ben, x: tu.x, z: tu.z, huong: goc(tu, u) });
  return tr.themVat({ loai: 'duongBangY', u: u.ben, x: tu.x, z: tu.z, r: c.nuaBang, nua: c.nuaBang, doan: [tu.x, tu.z, tu.x, tu.z], tronTruot: true, nguy: c.nuaBang + 0.25, nguyNang: 0.5, song: u.n.sanTruotY ? 6 : c.giayBang, dat: false, buoc(t, v) {
    for (const q of t.tuong) { if (q.mau <= 0 || q.bay || q.cao > 0.3 || q.vang > 0 || xaDoan(q, ...v.doan) > v.nua + q.r * 0.4) continue; if ((q.ben - u.ben) % 2) { if (!t.mien(q)) q.cham.push({ m: 0.3, t: 0.03 }); } else { q.nhanh.push({ m: 0.3, t: 0.03 }); if (q === u && u.n.sanTruotY) u.nhanhDanh.yuBang = { m: 0.2, het: t.t + 0.05 }; } }
  } });
}
/** Hai dạng S3: khiên và trụ. Nhánh Hai Lá Bùa: mỗi dạng một lượt riêng */
function dungS3(tr, u, tru) {
  const n = u.nho; if (!u.n.haiLaBua) return tru; if (n.cdS3[tru ? 1 : 0] > 0) tru = !tru; n.cdS3[tru ? 1 : 0] = tr.hoiCua(u, 's3'); u.hoi.s3 = Math.max(0.4, Math.min(...n.cdS3)); return tru;
}
export default {
  id: 'yuki',
  so: {
    ten: 'Yuki', mau: 0x5ad8d0, mauChu: '#d8fbff',
    chiso: { mau: [1350, 155], smvl: [50, 2.6], giap: [23, 3.6], khang: [30, 1.5], tocDanh: [0.66, 2.5], tocChay: 3.4, tam: 6.2, mana: [320, 40] },
    danh: { tung: 0.22, thu: 0.2, xa: true, tocDan: 21, loai: 'phep' }, noiTai: { ten: 'Tên Băng' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'theCung', ten: 'Thế Cung', phim: 'Q', loai: 'phep', hoi: bac(10, 7), mana: 45, tung: 0.06, giay: 5, so: 3, mui: bac(0.45, 0.6), st: bac(0, 0), thu: 0.04, tuThan: true, di: 1 },
      s2: { kieu: 'bangHoa', ten: 'Băng Hóa', phim: 'E', loai: 'phep', hoi: bac(12, 9), mana: 55, tung: 0.03, truot: 3.5, truotGiay: 0.34, khiDai: 3.5, khiRong: 0.6, nuaBang: 0.6, giayBang: 4, dai: 8, rong: 0.3, tocDan: 19, st: bac(80, 220), smpt: 0.55, choang: bac(0.6, 0.9), be: bac(0.12, 0.24), thu: 0.16 },
      s3: { kieu: 'khienTru', ten: 'Khiên Băng · Trụ Băng', phim: 'F', loai: 'phep', giu: true, haiKieu: 'chạm nhanh là Khiên Băng chặn đạn, giữ rồi thả là Trụ Băng hất địch và đưa Yuki lên trời', hoi: bac(14, 11), mana: 50, tich: 0.25, cham: 0, thu: 0.05, tuThan: true, khien: bac(70, 200), giay: 3, vungXa: 2, bao: 1, st: bac(70, 190), smpt: 0.5 },
      s4: { kieu: 'bangLong', ten: 'Băng Long Vọng Nguyệt', phim: 'R', loai: 'phep', giu: true, luotDi: true, hoi: [110, 95, 80], mana: 100, tung: 0.04, lui: 3, tich: 2.5, cham: 1, dai: 16, rong: 0.6, rong0: 0.6, rong1: 1.2, tocDan: 27, st: [300, 400, 500], stDay: [700, 1000, 1300], smpt: 1, smptDay: 2.1, moiTen: 0.06, bao: 4, thu: 0.35, ne: true },
    },
  },
  tn: u => { const n = u.nho, r = []; if (n.the > 0) r.push({ n: n.the, max: u.n.bonDon ? 4 : 3, mau: '#8ff0ff' }); else if (u.cau) r.push({ chu: '❄', mau: '#2a9ab0' }); return r; },
  dauDich: (tr, u, d) => { const n = soTen(tr, d); return n ? [{ hinh: 'tenBang', n, max: TOI_DA, mau: '#5ad8d0' }] : []; },
  dau(u) { Object.assign(u.nho, { the: 0, theHet: 0, cauK: null, cdS3: [0, 0], tuS4: null, ngan: false }); if (u.n.nganMui) u.gt.chieu.s1.mui = u.gt.chieu.s1.mui.map(() => 0.4); },
  noi: {
    buoc(tr, u) {
      const n = u.nho; n.cdS3 ??= [0, 0]; for (const i of [0, 1]) n.cdS3[i] = Math.max(0, n.cdS3[i] - DT); if (n.the > 0 && tr.t > n.theHet) n.the = 0;
      let dinh = 0; const m = u.n.lanhThau ? 0.07 : 0.05; for (const d of tr.dichs(u)) { const k = soTen(tr, d); if (k && !tr.mien(d)) d.cham.push({ m: m * k, t: 0.03, tenBang: true }); dinh = Math.max(dinh, k); } if (dinh >= 3 && u.n.chanSao) u.nhanh.push({ m: 0.1, t: 0.02 });
      const K = n.cauK; if (K) { if (K.v <= 0 || K.t <= 0 || !u.khien.includes(K)) { n.cauK = null; u.cau = 0; const vo = K.v <= 0; tr.bao('yuVo', { u: u.ben, x: u.x, z: u.z, vo }); } else u.cau = CAU; } else u.cau = 0;
      const S = n.tuS4; if (S && u.gay !== S) { n.tuS4 = null; u.no = 0; u.hoi.s4 *= 0.5; tr.bao('yuMat', { u: u.ben, x: u.x, z: u.z }); }                 // đang tụ mà bị choáng, bị đẩy: mất phát, hoàn nửa hồi, không Suy Yếu
    },
    congST: (tr, u, d, { chieu }) => chieu === 'danh' || chieu === 'donPhep' ? 0.05 * soTen(tr, d) : 0,
    danh(tr, u, d, o) { if (u.n.xuyenBang && soTen(tr, d) >= TOI_DA) o.boGiap = Math.max(o.boGiap || 0, 0.2); },
    trungDanh(tr, u, d) { if (tr.t !== u.nho.loatT) gamTen(tr, u, d, 1); },
  },
  /** Thế Cung: ba mũi liền tay, cả loạt cắm hai Tên, đồ và Đòn Phép chỉ tính một lần */
  banDanh(tr, u, g, d) {
    const n = u.nho; if (!(n.the > 0)) { tr.banTen(u, { loai: 'thuong', st: u.cs.smvl, huong: g.khoa ? goc(u, d) : u.g, dich: g.khoa && !(d.tang > 0) ? d : null, toc: u.gt.danh.tocDan, dai: u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.12 }); return; }
    if (!u.n.nganMui) n.the--; const L = { trung: false }, st = u.cs.smvl * u.gt.chieu.s1.mui[Math.max(0, u.capC.s1 - 1)], khoa = g.khoa && !(d.tang > 0) ? d : null, h0 = g.khoa ? goc(u, d) : u.g; tr.bao('yuLoat', { u: u.ben, huong: h0 });
    const mui = i => { if (u.mau <= 0) return; tr.banTen(u, { loai: 's1', hinh: 'tenBangY', huong: (khoa && khoa.mau > 0 ? goc(u, khoa) : h0), dich: khoa, toc: 23, dai: u.cs.tam + 5, rong: 0.14, st: 0, stVat: st, loaiST: 'phep', khiTrung(t, _, e) {
      if (u.mu > 0) return t.trungDanh(u, e, st, 0);
      if (!L.trung) { L.trung = true; u.nho.loatT = t.t; t.trungDanh(u, e, st, goc(u, e)); u.nho.loatT = -1; gamTen(t, u, e, 2); } else { const chi = u.cs.chiMang > 0 && t.rnd() < u.cs.chiMang, ca = t.satThuong(u, e, st * (chi ? u.cs.satChi : 1), 'phep', { chieu: 'danh', huong: goc(u, e), chi, boGiap: u.n.xuyenBang && soTen(t, e) >= TOI_DA ? 0.2 : 0 }); if (u.cs.hutMau) t.hoiMau(u, ca * u.cs.hutMau, true); }
    } }); };
    mui(0); for (const i of [1, 2]) hen(tr, u, i * 0.075, () => mui(i));
  },
  kieu: {
    theCung(tr, u, g) { if (!hetDa(g)) return; const c = g.c, n = u.nho; n.the = u.n.bonDon ? 4 : c.so; n.theHet = tr.t + c.giay; u.hoi.danh = Math.min(u.hoi.danh, 0.05); tr.bao('yuThe', { u: u.ben, giay: c.giay }); tr.thuChieu(u, g); },
    bangHoa(tr, u, g, y) {
      const c = g.c, i = Math.max(0, u.capC.s2 - 1), muc = () => tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && tr.thay(u, d) && kc(u, d) - d.r <= c.dai).sort((a, b) => kc(u, a) - kc(u, b))[0], nham = d => { const t = kc(u, d) / c.tocDan * 0.7; return Math.atan2(d.x + d.vx * t - u.x, d.z + d.vz * t - u.z); };
      if (hetDa(g)) { g.h = huongLuot(u, y); g.t = 0; u.g = g.h; if (u.troi > 0 || u.camLuot > 0) g.pha = 'ban'; else { g.pha = 'truot'; tr.vuaLuot(u); g.bang = raiBang(tr, u, { x: u.x, z: u.z }, c); } }            // đang bị trói: không trượt được, chỉ bắn
      if (g.pha === 'truot') { u.xuyen = true; const xong = truot(tr, u, g, g.h, c.truot, c.truotGiay), D = g.bang.doan; D[2] = u.x; D[3] = u.z; g.bang.t = 0; const d = muc(); if (d && g.t > c.truotGiay * 0.55) u.g = xoayToi(u.g, nham(d), 16 * DT); if (!xong) return; u.xuyen = false; tr.nhich(u, 0, 0); g.pha = 'ban'; g.t = 0; }
      if (g.pha !== 'ban' || g.t < 0.1) return; const D = muc(); if (D) u.g = nham(D); tr.bao('yuBang', { u: u.ben, huong: u.g });
      tr.banTen(u, { loai: 's2', hinh: 'tenHoaY', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's2'), loaiST: 'phep', khiTrung(t, _, d) { if (d.mau <= 0) return; t.choang(d, c.choang[i]); if (!t.mien(d)) t.giamThu(d, 'bangHoaY', 0, c.be[i], 4); t.bao('yuKhoi', { u: u.ben, x: d.x, z: d.z, d: d.ben, giay: c.choang[i] }); gamTen(t, u, d); } }); tr.thuChieu(u, g);
    },
    khienTru(tr, u, g, y) {
      const c = g.c, n = u.nho; if (g.pha !== 'tich') return; if (y.giu && g.t < c.tich) return; const tru = dungS3(tr, u, g.t >= c.tich), i = Math.max(0, u.capC.s3 - 1);
      if (!tru) { const K = tr.taoKhien(u, c.khien[i] + 0.4 * u.cs.smpt + 0.05 * u.mauMax, c.giay); K.cau = true; n.cauK = K; u.cau = CAU; tr.bao('yuKhien', { u: u.ben, x: u.x, z: u.z, giay: c.giay }); return tr.thuChieu(u, g); }
      const p = { x: u.x, z: u.z }; tr.bao('yuBua', { u: u.ben, x: p.x, z: p.z, r: c.vungXa, giay: c.bao }); tr.themVat({ loai: 'buaTruY', u: u.ben, x: p.x, z: p.z, r: c.vungXa, nguy: c.vungXa + 0.25, nguyNang: 1.7, song: c.bao, dat: false, tan(t, v) { mocTru(t, u, { x: v.x, z: v.z }); } }); tr.thuChieu(u, g);
    },
    /** Đang lộn nhào trên trời: lái được bằng cần, chỗ đáp cách chỗ bật tối đa 3 đv */
    tuyetRoi(tr, u, g, y) {
      const dai = 1.6, so = u.n.lonThem ? 6 : 4, xa = u.n.lonThem ? 5 : 3, q = Math.min(1, g.t / dai); u.xuyen = true; khuat(u, Math.sin(Math.min(1, q * 1.12) * Math.PI) * 2.6 + 0.02); u.khongDay = true;
      const l = Math.hypot(y.mx || 0, y.mz || 0), h = y.ngamDat ?? (l > 0.2 ? Math.atan2(y.mx, y.mz) : null); if (h !== null && q < 0.96) { const s = xa / (dai * 0.85) * DT, p = { x: u.x + Math.sin(h) * s, z: u.z + Math.cos(h) * s }, k = kc(g.tu, p); if (k > xa) { const a = goc(g.tu, p); p.x = g.tu.x + Math.sin(a) * xa; p.z = g.tu.z + Math.cos(a) * xa; } const t = trongSan(tr, p, 0.55); u.x = t.x; u.z = t.z; }
      while (g.ban < so && g.t >= 0.28 + g.ban * (dai - 0.45) / (so - 1)) { g.ban++; banXuong(tr, u, 0); }
      if (q < 1) return; u.vang = 0; u.hienV = false; u.cao = 0; u.xuyen = false; u.khongDay = false; tr.nhich(u, 0, 0); tr.bao('yuDap', { u: u.ben, x: u.x, z: u.z }); tr.thuChieu(u, g);
    },
    bangLong(tr, u, g, y) {
      const c = g.c, n = u.nho; if (!g.lui) { g.lui = true; g.pha = 'lui'; g.t = 0; n.tuS4 = g; tr.bao('yuLui', { u: u.ben, x: u.x, z: u.z, huong: u.g }); } if (g.pha === 'lui') { if (truot(tr, u, g, u.g + Math.PI, c.lui, 0.24)) { g.pha = 'tich'; g.t = 0; u.no = c.tich + 0.6; tr.bao('yuTu', { u: u.ben, x: u.x, z: u.z, r: c.bao, giay: c.tich }); } return; } if (g.pha !== 'tich') return;
      if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, Math.PI / 3 * DT); for (const d of tr.dichs(u)) if (!(d.vang > 0 || tr.mien(d)) && kc(u, d) - d.r <= c.bao) d.cham.push({ m: 0.4, t: 0.05 });
      const q = Math.min(1, g.t / c.tich); if (q >= 1 && !g.day) { g.day = true; tr.bao('tichDay', { u: u.ben }); } if (y.huy) { u.gay = null; return; } if (y.giu && q < 1) return;
      const i = Math.max(0, u.capC.s4 - 1), nua = c.rong0 + (c.rong1 - c.rong0) * q, st = c.st[i] + (c.stDay[i] - c.st[i]) * q + (c.smpt + (c.smptDay - c.smpt) * q) * u.cs.smpt, ma = u.soChieu; n.tuS4 = null; u.no = 0.8;
      let daBao = q < BAO.tu; const ban = (tu, huong, dai, he, ve) => tr.banTen(u, { tu, loai: 's4', hinh: 'rongTuyet', q, nua, ve, xuyenCot: true, huong, toc: c.tocDan, dai, rong: nua, xuyen: true, st: 0, stVat: st * he, loaiST: 'phep', khiTrung(t, _, d, p) {
        const lech = Math.abs((d.x - p.x) * Math.cos(p.huong) - (d.z - p.z) * Math.sin(p.huong)), tam = lech <= nua * 0.5 + d.r * 0.35, dau = 1 + c.moiTen * soTen(t, d); t.bao('yuRong', { u: u.ben, x: d.x, z: d.z, huong: p.huong, tam, q }); t.satThuong(u, d, st * he * dau * (tam ? 1 : 0.6), 'phep', { chieu: 's4', huong: p.huong, ma, boSuy: true }); gamTen(t, u, d); if (!daBao && !ve) { daBao = p.rongLen = true; baoTuyet(t, u, d, q, st, ma); }                  // tên bay tiếp, còn rồng thì ở lại làm bão
      }, khiHet(t, _, d, p) { t.bao('yuTan', { u: u.ben, x: p.x, z: p.z }); if (u.n.rongQuay && !ve && u.mau > 0) { const x = p.x, z = p.z, l = p.di; hen(t, u, 0.12, () => ban({ x, z }, huong + Math.PI, l, he * 0.5, true)); } } });
      tr.bao('yuBan', { u: u.ben, x: u.x, z: u.z, huong: u.g, q, nua, dai: c.dai }); ban({ x: u.x, z: u.z }, u.g, c.dai, 1, false); tr.suyYeu(u, 1 + 2 * q, true); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'tenNhon', ten: 'Tên Nhọn', mota: 'Tên Băng cắm trên người địch 6s (gốc 4s)' }, { id: 'chanSao', ten: 'Chân Sáo', mota: '+10% tốc chạy khi có địch dính từ 3 Tên' }, { id: 'lanhThau', ten: 'Lạnh Thấu', mota: 'Mỗi Tên làm chậm 7% (gốc 5%)' }],
    6: [{ id: 'bonDon', ten: 'Bốn Đòn', mota: 'Thế Cung cường hóa 4 đòn' }, { id: 'sanTruotY', ten: 'Sân Trượt', mota: 'Đường Băng ở lại 6s; đánh thường khi đứng trên đó +20% tốc đánh' }, { id: 'truDung', ten: 'Trụ Đứng', mota: 'Trụ Băng ở lại 3s, chắn đường và chắn đạn địch' }],
    9: [{ id: 'xuyenBang', ten: 'Xuyên Băng', mota: 'Địch đủ 5 Tên: đòn thường bỏ qua 20% kháng phép' }, { id: 'lonThem', ten: 'Lộn Thêm', mota: 'Trên không bắn 6 mũi, đáp trong 5 đv' }, { id: 'dongBangY', ten: 'Đóng Băng', mota: 'Đủ 5 Tên thì trói 0.7s (mỗi mục tiêu 8s một lần)' }],
    12: [{ id: 'nganMui', ten: 'Ngàn Mũi', mota: 'Thế Cung không giới hạn số đòn trong 5s, mỗi mũi còn 40%' }, { id: 'haiLaBua', ten: 'Hai Lá Bùa', mota: 'Khiên Băng và Trụ Băng hồi chiêu riêng' }, { id: 'rongQuay', ten: 'Rồng Quay Đầu', mota: 'Mũi tên S4 tới cuối đường thì bay ngược lại, 50% sát thương' }],
  },
  dangO: (u, k) => k === 's3' && u.gay?.ten === 's3' && u.gay.t > 0.25 ? 'tru' : undefined,                                // giữ đủ lâu thì ô chiêu đổi sang hình Trụ Băng
  lenh: { ten: 'Lên trời đi!', hinh: '❄️', chieu: 's3', mota: 'Dậm bùa Trụ Băng' },
  may: { loi: ['thaDieu', 'canBang'], phep: ['tocBien', 'hoiMau'], nhanh: { 3: [0, 2], 6: [0, 1], 9: [0, 1], 12: [0, 1] } },
  nghi: nghiChung({
    vong: true, neKhien: 4.4, cuLy: o => o.d.gt.danh.xa ? 5.7 : 5.9 + (o.u.suy?.het > o.tran.t && o.u.suy.tu ? 0.8 : 0),
    /** Chọn dạng S3: 1 là Trụ (giữ), 0 là Khiên (chạm) */
    giu: (o, k) => k === 's3' ? !!o.m.yuTru : k === 's4',
    tha(o) {                                                                       // đang gồng: S3 giữ cho tới hết 0,25 giây; S4 thả khi đủ lực hoặc sắp bị cắt
      const g = o.u.gay, c = g.c; if (g.ten === 's3') return !o.m.yuTru || g.t >= c.tich; const dan = o.tran.dan.some(p => (p.u - o.u.ben) % 2 && !p.het && (p.choang || p.day) && kc(p, o.u) < 2.2), gap = dan || (o.sat && o.k < 2.7) || (dangRaChieu(o) && o.k < 4.5);
      const lech = Math.abs(Math.atan2(Math.sin(o.h - o.u.g), Math.cos(o.h - o.u.g))); return (gap && g.t > 0.12) || (g.t >= (o.m.yuDay ? c.tich : c.tich * BAO.tu + 0.05) && lech < 0.09) || g.t >= c.tich;
    },
    giua(o) { const g = o.u.gay; if (g.c?.kieu !== 'tuyetRoi') return {}; const h = huongThoat(o.tran, o.u, o.d, 3); return { mx: Math.sin(h), mz: Math.cos(h), ngamDat: h }; },
    chon(o) {
      const { u, d, k, mep, co, tran, m, mauU, mauD } = o, n = soTen(tran, d), vuc = tran.san.vuc, cc = o.ketD || (d.choang > 0.3), dan = tran.dan.some(p => (p.u - u.ben) % 2 && !p.het && p.loai !== 'thuong' && kc(p, u) < 4.6 && Math.cos(p.huong - goc(p, u)) > 0.75);
      if (co('s3')) {
        const lao = o.sat && k < 2.7 && !(d.choang > 0.6), ngatSan = dangRaChieu(o) && k < 3.2;
        if (lao && !ngatSan && !(u.troi > 0.9)) { m.yuTru = true; return 's3'; } if ((dan && o.so < 0.6) || (!o.sat && mauU < 0.6 && k < 7 && (d.gay || o.so < 0.05)) || (dangRaChieu(o) && !o.sat && k < 7.5 && o.so < 0.4)) { m.yuTru = false; return 's3'; }
        if (k < 2.2 && o.tuongD < 2.4 && !ngatSan) { m.yuTru = true; return 's3'; }
      }
      if (co('s2') && o.nhin && k < 8.2 && !o.rinh && (n >= 1 || k < 5 || d.gay || o.chamD || o.so < 0.05)) { o.y.ngamDat = huongTruotY(o); return 's2'; }
      if (co('s1') && mep < u.cs.tam + 0.2 && o.nhin && !o.rinh) return 's1';
      if (co('s4') && !o.rinh && k < 13 && k > 1.6 && (vuc ? o.lui > 3.6 : true)) { const day = (d.choang > 0.55 && k > 3) || (n >= 4 && k > 4.5) || (k > 7 && ['s2', 's3', 'p'].every(t => o.hoiD(t) > 1)), vua = (n >= 3 || cc || mauD < 0.45 || mauU < 0.4) && (!o.sat || k > 3.4); if (day || vua) { m.yuDay = day; return 's4'; } }
      return null;
    },
  }),
};
