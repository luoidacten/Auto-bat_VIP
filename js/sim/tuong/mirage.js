// MIRAGE, bậc thầy hoán vị. Luật theo DOT_5.md mục 2. Găm dao, đặt hộp dưới chân mình, búng tay đổi chỗ.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, luotQua, noTron, vungCham, diemNgam, trongSan } from '../chieuchung.js';
import { taoAnh, cacAnh, doiCho, diAnh, xaMepSan, kepSan } from '../aoanh.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
const benR = u => u.n.ranRoi ? 1.5 : 1, voA = (t, v, vi) => { if (vi !== 'rot') t.bao('miVo', { u: v.u, x: v.x, z: v.z }); };
/** Hộp mà máy có thể kịp chạy vào để búng tay */
const hopMay = o => { const h = hopGan(o.tran, o.u, o.u); return h && kc(h, o.u) < 1.2 + 3.3 * (h.song - h.t) ? h : null; };
/** Hộp gần điểm p nhất, của Mirage hay của phân thân đều được */
const hopGan = (tr, u, p) => tr.vat.filter(v => v.loai === 'hopTu' && v.u === u.ben && !v.het).sort((a, b) => kc(a, p) - kc(b, p))[0] || null;
/** Choáng của hai Mirage nối nhau trong 2 giây thì cái sau chỉ còn nửa. ai: 0 là Mirage, số khác là phân thân */
function choangM(tr, u, d, giay, ai) { const C = d.nho.miCh; if (C && C.ai !== ai && C.het > tr.t) giay *= 0.5; d.nho.miCh = { ai, het: tr.t + 2 }; tr.choang(d, giay); }
/** Đổi chỗ với nạn nhân bị găm dao. ai: Mirage hoặc phân thân */
function hoan(tr, u, d, ai = u, he = 1) {
  const ok = doiCho(tr, ai, d); tr.bao('miBung', { u: u.ben, ok, x: ai.x, z: ai.z }); if (!ok) return false; if (ai === u) { tr.vuaLuot(u); u.nho.gam = 0; } choangM(tr, u, d, u.gt.chieu.s2.choang * he, ai === u ? 0 : ai.id); if (u.n.camLangM) tr.camLang(d, (0.8 + u.gt.chieu.s2.choang) * he); ai.g = goc(ai, d); return true;
}
/** Ảo Ấn nổ khi trúng chiêu */
function noAn(tr, u, d, he = 1) { if (!(d.nho.aoAn > tr.t) || d.mau <= 0) return; d.nho.aoAn = 0; tr.bao('miNoAn', { u: u.ben, x: d.x, z: d.z }); tr.satThuong(u, d, (25 + 5 * u.cap + 0.2 * u.cs.smpt) * he, 'phep', { chieu: 'mon' }); if (u.n.aoAnM) { tr.bot(u, 's1', 1); tr.bot(u, 's2', 1); } }
/** Đặt hộp hẹn giờ. st, chieu: null là hộp của phân thân */
function datHop(tr, u, p, he, ai) {
  const c = u.gt.chieu.s3, st = tr.stChieu(u, 's3') * he * (ai ? u.gt.can?.[1] ?? 1 : 1); tr.bao('miDat', { u: u.ben, x: p.x, z: p.z });
  return tr.themVat({ loai: 'hopTu', u: u.ben, x: p.x, z: p.z, r: c.vungXa, nguy: c.vungXa + 0.2, nguyNang: 0.8, song: c.bao, dat: false, tan(t, v) { t.bao('miHop', { u: u.ben, x: v.x, z: v.z, r: v.r }); noTron(t, u, v.x, v.z, v.r, st, { chieu: ai ? 'mon' : 's3', sau: d => { choangM(t, u, d, c.choang * he, ai); if (ai) noAn(t, u, d, he); } }); if (u.n.noKep) vungCham(t, u, v, { loai: 'khoiHong', r: 2.6, giay: 2.5, m: 0.4 }); } });
}
/** PHÂN THÂN HOÀN HẢO: một Mirage thứ hai tự đi, tự đánh, có đủ S1 S2 S3 với hồi chiêu riêng, he là phần hiệu quả. Hai người chung một mưu: đứng hai phía của địch, hộp của ai cũng dùng được */
function phanThan(tr, u, j, he) {
  const c = u.gt.chieu.s4, i = Math.max(0, u.capC.s4 - 1), C = u.gt.chieu, can = () => u.gt.can?.[1] ?? 1, cd = { s1: 0, s2: 0.2, s3: 0 }, dau = (t, d, st, loai, h) => t.satThuong(u, d, st * he * can(), loai, { chieu: 'mon', huong: h });
  const hoc = (t, k) => u.capC[k] > 0 && cd[k] <= 0, tieu = (t, v, k) => { cd[k] = t.hoiCua(u, k); v.ke = t.t + 4; v.chem = t.t; v.anMat = 0; };
  return taoAnh(tr, u, { ...diem(u, u.g + (j ? -1.57 : 1.57), 1.3), mau: c.mauA[i] * benR(u), song: c.giay[i], kieu: 'tu', cuLy: 4.6, tamDanh: 5.8, guong: true, thanh: true, lon: true, mong: 1.15, nhip0: 1 / u.cs.tocDanh, gam: 0, ke: 0, lan: 0, vo: voA,
    tan: (t, v) => { t.bao('miVo', { u: u.ben, x: v.x, z: v.z }); if (u.n.vuNoM) { t.bao('miHop', { u: u.ben, x: v.x, z: v.z, r: 3 }); noTron(t, u, v.x, v.z, 3, 150 + 0.5 * u.cs.smpt, { chieu: 'mon' }); } },
    /** Đánh thường, kèm Đòn Phép và Ảo Ấn. Hiệu ứng đồ khi đánh trúng tính một nửa: cứ hai đòn mới kích một lần */
    chem: (t, v, d) => { if (t.biChan(v, d) || v.anMat > t.t) return; t.banTen(u, { tu: v, loai: 'phanM', hinh: 'baiM', huong: goc(v, d), dich: d.tang > 0 ? null : d, toc: 19, dai: 10, rong: 0.12, st: 0, stVat: u.cs.smvl * he, khiTrung: (t, _, d, p) => {
      if (d.mau <= 0 || d.vang > 0) return; const ke = v.ke > t.t, o = { st: u.cs.smvl }; v.ke = 0; if (v.lan++ % 2) for (const m of u.mon) m.danh?.(t, u, d, o); if (!dau(t, d, o.st, 'vl', p.huong)) return; dau(t, d, ke ? 40 + 7 * u.cap + 0.55 * u.cs.smpt : 5 + u.cap + 0.1 * u.cs.smpt, 'phep', p.huong); d.nho.aoAn = t.t + u.gt.noiTai.giay; t.bao('miAn', { u: u.ben }); } }); },
    buoc(t, v, d, k) {
      if (u.mau <= 0) { v.het = 'vo'; return voA(t, v, 'vo'); } for (const q in cd) cd[q] -= DT; const D = v.nhay, hop = hopGan(t, u, v), vuc = t.san.vuc;
      if (D) { diAnh(t, v, D.h, 15); D.di += 15 * DT; v.g = D.h; if (!D.da && kc(v, d) < d.r + 0.75 && d.mau > 0 && !(d.vang > 0)) { D.da = true; const st = t.stChieu(u, 's1'); t.bao('miDau', { u: u.ben, x: d.x, z: d.z }); noAn(t, u, d, he); t.themVat({ loai: 'dauGuong', u: u.ben, x: d.x, z: d.z, song: 2, dat: false, buoc(q, w) { w.x = d.x; w.z = d.z; if (d.mau <= 0) w.het = 'tan'; }, tan(q) { if (d.mau <= 0) return; q.bao('miDauNo', { u: u.ben, x: d.x, z: d.z }); dau(q, d, st, 'phep', d.g); } }); } if (D.di >= C.s1.dai || (vuc && xaMepSan(t, v) < 0.6)) v.nhay = null; return; }
      const thay = t.thay(u, d) && !(d.vang > 0), gam = v.gam > t.t;
      if (gam && hop && kc(hop, v) < hop.r - 0.7 && kc(hop, d) > hop.r + 0.6 && hop.song - hop.t < 0.42) { v.gam = 0; v.chem = t.t; hoan(t, u, d, v, he); return; }                          // hộp sắp nổ: búng tay đưa địch vào giữa hộp
      if (gam && !hop && hoc(t, 's3') && v.gam - t.t > 2) { tieu(t, v, 's3'); datHop(t, u, { x: v.x, z: v.z }, he, v.id); return; }
      if (hoc(t, 's1') && k < 5 && ((k < 2.5 && !d.gt.danh.xa) || (d.gay?.c && d.gay.ten !== 'danh' && d.gay.t < 0.16 && t.rnd() < 0.12))) { tieu(t, v, 's1'); const h = goc(d, v) + (t.rnd() - 0.5) * 1.2; v.nhay = { h, di: 0 }; v.anMat = t.t + 0.9; taoAnh(t, u, { x: v.x, z: v.z, mau: 0.2 * benR(u), song: 3, vo: voA }); t.bao('miTan', { u: u.ben, huong: h, x: v.x, z: v.z, dai: C.s1.dai, giay: 0.9 }); return; }
      if (hoc(t, 's2') && thay && k < 7.4 && k > 1.2 && !t.biChan(v, d) && !(v.anMat > t.t)) { tieu(t, v, 's2'); const st = t.stChieu(u, 's2'); t.banTen(u, { tu: v, loai: 'phanM', hinh: 'daoSoi', huong: goc(v, d) + (t.rnd() - 0.5) * 0.1, toc: C.s2.tocDan, dai: C.s2.dai + (u.n.tamXaM ? 2 : 0), rong: C.s2.rong, st: 0, stVat: st * he, khiTrung: (q, _, e, p) => { if (e.mau <= 0 || !dau(q, e, st, 'phep', p.huong)) return; noAn(q, u, e, he); if (v.het) return; v.gam = q.t + C.s2.cam; q.bao('miGam', { u: u.ben, giay: C.s2.cam, phan: true }); } }); return; }
      if (hoc(t, 's3') && thay && d.choang > 0.5 && k < 7 && !gam) { tieu(t, v, 's3'); datHop(t, u, { x: d.x, z: d.z }, he, v.id); return; }
      const g1 = goc(u, d), P = gam && hop && kc(hop, v) < 3.5 ? hop : kepSan(t, diem(d, kc(u, d) > 0.5 ? g1 + (j ? 0.7 : 0) : v.g, 4.7), 1), kP = kc(v, P); let h = goc(v, P); if (P !== hop && Math.abs(goc(d, v) - goc(d, P)) > 0.6 && k < 5.6) h = goc(d, v) + (Math.sin(goc(d, P) - goc(d, v)) > 0 ? 1.4 : -1.4) * (k < 3.6 ? 0.7 : 1);      // đi vòng sang phía bên kia địch, không cắt ngang mặt nó
      if (kP > 0.4) diAnh(t, v, h, u.cs.tocChay);
    } });
}
export default {
  id: 'mirage',
  so: {
    ten: 'Mirage', mau: 0xc9a0ff, nl: { ten: 'Náo Nhiệt', mau: '#e0a8ff' },
    chiso: { mau: [1380, 160], smvl: [55, 3], giap: [26, 3.8], khang: [30, 1.5], tocDanh: [0.65, 1.6], tocChay: 3.5, tam: 5.4, mana: [100, 0], hoiNL: 6, nlDau: 60 },
    danh: { tung: 0.22, thu: 0.2, xa: true, tocDan: 19 }, noiTai: { ten: 'Hiện Diện', giay: 5 }, uuTien: ['s2', 's3', 's1'],
    chieu: {
      s1: { kieu: 'tanAnhM', ten: 'Tàn Ảnh', phim: 'Q', luotDi: true, hoi: bac(13, 10), mana: 20, tung: 0.04, dai: 3, rong: 0.55, toc: 15, giay: 1.2, st: bac(60, 180), smpt: 0.4, thu: 0.05, loai: 'phep' },
      s2: { kieu: 'daoGuong', ten: 'Phi Dao Hoán Vị', phim: 'E', loai: 'phep', hoi: bac(11, 8), mana: 25, tung: 0.2, dai: 8, rong: 0.2, tocDan: 20, cam: 3, choang: 0.6, st: bac(60, 180), smpt: 0.45, thu: 0.16 },
      s3: { kieu: 'hopTu', ten: 'Hộp Tử Thần', phim: 'F', loai: 'phep', hoi: bac(14, 10), mana: 30, tung: 0.12, xa: 7, vungXa: 2.8, bao: 2, choang: 0.9, st: bac(110, 310), smpt: 0.85, thu: 0.12 },
      s4: { kieu: 'phanThanM', ten: 'Phân Thân Hoàn Hảo', phim: 'R', hoi: [110, 95, 80], mana: 50, tung: 0.3, giay: [10, 12, 14], mauA: [0.6, 0.7, 0.8], he: 0.85, doi: 3, st: [0, 0, 0], thu: 0.1, tuThan: true, di: 0.4 },
      p: { kieu: 'bienAnh', ten: 'Biến Ảnh', phim: 'Shift', hoi: [12], mana: 0, tung: 0.05, thu: 0.05, tuThan: true, di: 0.7 },
    },
  },
  tn: () => [],
  dau(u) { Object.assign(u.nho, { an: 0, gam: 0, tan: 0 }); },
  noi: {
    buoc(tr, u) { const n = u.nho; if (n.tan > tr.t) { if (u.gay?.ten !== 's1' && u.gay) n.tan = 0; else { u.vang = Math.max(u.vang, 0.03); u.hienV = true; } } if (u.n.thoatHiemM && !n.thoat && u.mau < 0.25 * u.mauMax && u.mau > 0 && !u.bay) { n.thoat = true; tr.luot(u, huongThoat(tr, u, tr.dich(u), 4), 4); tr.anThan(u, 1.5); tr.bao('miVo', { u: u.ben, x: u.x, z: u.z }); } },
    trungDanh(tr, u, d) { d.nho.aoAn = tr.t + u.gt.noiTai.giay; tr.bao('miAn', { u: u.ben }); },
    trungChieu(tr, u, d) { noAn(tr, u, d); },
  },
  kieu: {
    tanAnhM(tr, u, g) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; n.tan = tr.t + c.giay; taoAnh(tr, u, { mau: 0.2 * benR(u), song: 3, vo: voA }); tr.bao('miTan', { u: u.ben, huong: u.g, x: u.x, z: u.z, dai: c.dai, giay: c.giay }); }
      if (g.pha !== 'lao') return; if (u.n.guongPhan) { const bn = tr.phaDan(u, { x: u.x, z: u.z, r: 1.7 }); for (let i = 0; i < Math.min(3, bn); i++) tr.banTen(u, { loai: 'phanM', chieu: 'mon', hinh: 'manhGuong', huong: goc(u, tr.dich(u)) + (i - 1) * 0.12, toc: 22, dai: 9, rong: 0.16, st: 25 + 5 * u.cap, loaiST: 'phep' }); }
      if (luotQua(tr, u, g, c, d => { const st = tr.stChieu(u, 's1'); tr.bao('miDau', { u: u.ben, x: d.x, z: d.z }); tr.themVat({ loai: 'dauGuong', u: u.ben, x: d.x, z: d.z, song: 2, dat: false, buoc(t, v) { v.x = d.x; v.z = d.z; if (d.mau <= 0) v.het = 'tan'; }, tan(t, v) { if (d.mau <= 0) return; t.bao('miDauNo', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, st, 'phep', { chieu: 's1', huong: d.g }); } }); })) tr.thuChieu(u, g);
    },
    daoGuong(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c; tr.banTen(u, { loai: 's2', hinh: 'daoSoi', huong: u.g, toc: c.tocDan, dai: c.dai + (u.n.tamXaM ? 2 : 0), rong: c.rong, st: tr.stChieu(u, 's2'), loaiST: 'phep', khiTrung: (t, _, d) => { if (d.mau <= 0 || d.chanLuc === t.t) return; u.nho.gam = t.t + c.cam; t.bao('miGam', { u: u.ben, giay: c.cam }); t.moLai(u, 's2', c.cam, { kieu: 'bungTay', tung: 0.08, thu: 0.14, tuThan: true }); } }); tr.thuChieu(u, g);
    },
    bungTay(tr, u, g, y, d) { if (!hetDa(g)) return; if (u.nho.gam > tr.t - 0.1) hoan(tr, u, d); tr.thuChieu(u, g); },
    hopTu(tr, u, g) {
      if (!hetDa(g)) return; u.nho.hop = datHop(tr, u, diemNgam(tr, u, g, 0), 1, 0); tr.thuChieu(u, g);
    },
    phanThanM(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, giay = c.giay[Math.max(0, u.capC.s4 - 1)], hai = u.n.songPhan; u.no = giay; for (const v of u.nho.phan || []) if (!v.het) v.song = v.t; tr.bao('miPhan', { u: u.ben, giay }); u.nho.phan = hai ? [0, 1].map(j => phanThan(tr, u, j, 0.5)) : [phanThan(tr, u, 0, c.he)];
      tr.moLai(u, 's4', giay, { kieu: 'doiPhan', tung: 0.05, thu: 0.06, tuThan: true, di: 0.8 }); tr.thuChieu(u, g);
    },
    doiPhan(tr, u, g, y, d) { if (!hetDa(g)) return; const ds = (u.nho.phan || []).filter(v => !v.het), v = ds.sort((a, b) => kc(b, d) - kc(a, d))[0]; if (v) { doiCho(tr, u, v); const doi = u.gt.chieu.s4.doi || 3, con = v.song - v.t - doi; if (con > 0.5) tr.themVat({ loai: 'hen', u: u.ben, x: u.x, z: u.z, song: doi, dat: false, tan(t) { if (!v.het && u.mau > 0) t.moLai(u, 's4', con, { kieu: 'doiPhan', tung: 0.05, thu: 0.06, tuThan: true, di: 0.8 }); } }); } tr.thuChieu(u, g); },
    bienAnh(tr, u, g, y, d) {
      if (!hetDa(g)) return; const ds = cacAnh(tr, u).filter(v => !v.guong), v = ds.sort((a, b) => kc(b, d) + xaMepSan(tr, b) * 0.4 - kc(a, d) - xaMepSan(tr, a) * 0.4)[0];
      if (v) doiCho(tr, u, v); else { taoAnh(tr, u, { ...trongSan(tr, diem(u, u.g + Math.PI, 0.9)), mau: 0.25 * benR(u), song: 6, vo: voA }); tr.bao('alAnh', { u: u.ben, x: u.x, z: u.z }); u.hoi.p = Math.min(u.hoi.p, 1.2); u.nho.pLai = true; } if (v) u.nho.pLai = false; tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'thangHoa', ten: 'Thăng Hoa', mota: 'Hồi 8 Náo Nhiệt mỗi giây', ap(u) { u.gt.chiso.hoiNL = 8; } }, { id: 'tamXaM', ten: 'Tầm Xa', mota: 'Dao bay 10 đv' }, { id: 'ranRoi', ten: 'Rắn Rỏi', mota: 'Ảo ảnh +50% máu' }],
    6: [{ id: 'camLangM', ten: 'Câm Lặng', mota: 'Đổi chỗ xong địch bị câm lặng thêm 0.8s' }, { id: 'noKep', ten: 'Nổ Kép', mota: 'S3 để khói chậm 40% trong 2.5s' }, { id: 'rongMo', ten: 'Rộng Mở', mota: 'S1 lướt 4.5 đv', ap(u) { u.gt.chieu.s1.dai = 4.5; } }],
    9: [{ id: 'guongPhan', ten: 'Gương Phản Đạn', mota: 'Đang lướt S1 thì đạn địch vỡ thành mảnh gương bay ngược lại' }, { id: 'vuNoM', ten: 'Vụ Nổ', mota: 'Phân thân hết giờ nổ 3 đv: 150 +50% SMPT' }, { id: 'aoAnM', ten: 'Ảo Ấn', mota: 'Nổ ấn giảm 1s hồi S1, S2' }],
    12: [{ id: 'songPhan', ten: 'Song Phân Thân', mota: 'S4 tạo 2 phân thân, mỗi con 50% hiệu quả' }, { id: 'thoatHiemM', ten: 'Thoát Hiểm', mota: 'Dưới 25% máu: lùi 4 đv, tàng hình 1.5s (1 lần mỗi hiệp)' }, { id: 'vinhHang', ten: 'Vĩnh Hằng', mota: '+15 tăng tốc chiêu', ap(u) { u.cs.tangToc += 15; } }],
  },
  lenh: { ten: 'Đổi chỗ!', hinh: '🪞', chieu: 's2', mota: 'Ném dao gương, trúng thì đổi chỗ' },
  may: { loi: ['canBang', 'thaDieu', 'rinhRap'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [0, 1], 9: [2, 1], 12: [2, 1] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => { const h = hopMay(o); return h && o.u.nho.gam > o.tran.t ? 4.4 : 5; },
    toi: o => { const h = hopMay(o); return h && o.u.nho.gam > o.tran.t && o.u.lai.s2 ? h : null; },                    // đã găm dao và đặt hộp: đứng trong hộp chờ búng tay
    dungYen: o => { const h = hopMay(o); return !!(h && o.u.nho.gam > o.tran.t && o.u.lai.s2 && kc(h, o.u) < 0.6 && !(o.sat && o.k < 1.6)); },
    chon(o) {
      const { u, d, k, co, tran } = o, n = u.nho, h = hopMay(o), gam = n.gam > tran.t && !!u.lai.s2, nguy = o.sat && k < 2.5, con = h ? h.song - h.t : 9, lo = xaMepSan(tran, u), loD = xaMepSan(tran, d);
      if (gam && o.lai('s2')) { const trongHop = h && kc(h, u) < h.r - 0.6 && kc(h, d) > h.r + 0.8; if (trongHop && con < 0.5) return 's2'; if (!h && n.gam - tran.t < 0.5 && (lo + 1 < loD || u.hoi.s3 > 0) && !(tran.san.vuc && lo > loD)) return 's2'; if (co('s3') && !h && n.gam - tran.t > 2) { o.y.xa = 0; return 's3'; } }
      if (co('s1') && (nguy || dangRaChieu(o)) && k < 5) { if (nguy) o.y.ngamDat = huongThoat(tran, u, d, 3); return 's1'; }
      if (o.lai('s4') && nguy && (n.phan || []).some(v => !v.het && kc(v, d) > k + 1.5)) return 's4'; if (co('p') && ((nguy && cacAnh(tran, u).some(v => !v.guong && kc(v, d) > k + 1)) || (!cacAnh(tran, u).length && k > 4 && !n.pLai))) return 'p';
      if (co('s4') && k < 8 && !o.rinh && ((u.hoi.s2 > 1.5 && u.hoi.s3 > 1.5) || o.mauU < 0.4 || o.mauD < 0.35)) return 's4'; if (co('s2') && o.nhin && k < 7.4 && !o.truocKhien) return 's2';
      if (co('s3') && !gam && k < 7 && (o.ketD || (u.hoi.s2 > 3.5 && o.chamD) || (o.sat && k < 3.4 && u.hoi.s2 > 2.5))) { o.y.xa = o.ketD ? k : 0; return 's3'; } return null;
    },
  }),
};
