// MINH, Wisdom, Hunter số 10. Luật theo DOT_12.md mục 4 và LOGIC_DOT_12.md mục 4. Hiệp đầu quan sát, hiệp sau biết hết: thanh Dữ Liệu riêng cho từng địch, giáp đổi theo loại sát thương phải nhận.
import { DT } from '../data.js';
import { goc, kc, diem, xaDoan } from '../toan.js';
import { hetDa, bac, vung, noTron, hen, baoVung, diemNgam, trongSan, truot } from '../chieuchung.js';
import { nghiChung, dangRaChieu, xaTuong } from '../maychung.js';
import { laPT } from '../vaitro.js';
const MOC = [25, 50, 75, 100], CHAN = [[70, 8, 12], [90, 11, 20], [110, 14, 30]];
/** Hồ sơ của Minh về địch d: v là phần trăm Dữ Liệu, nhan là sát thương từng loại đã nhận từ người đó */
const hs = (u, d) => (u.nho.hoSo ??= new Map()).get(d) || (u.nho.hoSo.set(d, { v: 0, dem: 0, nhan: { vl: 0, phep: 0 }, giam: 0, maGiam: null, sc: d.soChieu }), u.nho.hoSo.get(d));
export const duLieu = (u, d) => u.nho.hoSo?.get(d)?.v || 0;
const mocCua = v => MOC.filter(m => v >= m - 1e-6).length;
function them(tr, u, d, v, im) {
  if (!d.nho || !d.gt) return; const h = hs(u, d), cu = mocCua(h.v); h.v = Math.min(100, h.v + v * (u.n.ghiChep && !im ? 1.25 : 1)); (u.nhoTran.mhHoSo ??= new Map()).set(d.nhoTran, h.v); const m = mocCua(h.v); if (m > cu && !im) tr.bao('mhMoc', { u: u.ben, d: d.ben, moc: m, x: u.x, z: u.z }); else if (!im) tr.bao('mhSo', { u: u.ben, d: d.ben, so: v });
}
const thayCD = (u, d) => duLieu(u, d) >= 50;
/** Loại sát thương chính của tướng d, khi chưa đủ dữ kiện */
const loaiChinh = d => laPT(d.idGoc, d.phai) ? 'phep' : 'vl';
// ---------- giáp ----------
/** Địch đang đánh Minh nhiều nhất trong 10 giây; chưa ai đánh thì lấy địch nhiều Dữ Liệu nhất */
function keDanh(tr, u) { const n = u.nho, tong = new Map(); for (const o of n.so) if (tr.t - o.t <= 10) tong.set(o.d, (tong.get(o.d) || 0) + o.v); let r = null, x = 0; for (const [d, v] of tong) if (d.mau > 0 && v > x) { x = v; r = d; } if (!r) for (const d of tr.dichs(u)) if (!r || duLieu(u, d) > duLieu(u, r)) r = d; return r; }
function chonLoai(tr, u) {
  const n = u.nho; n.so = n.so.filter(o => tr.t - o.t <= 10); let vl = 0, ph = 0; for (const o of n.so) { if (o.loai === 'vl') vl += o.v; else if (o.loai === 'phep') ph += o.v; }
  const d = keDanh(tr, u); n.loaiG = vl + ph < 100 || Math.abs(vl - ph) < 1e-6 ? (d ? loaiChinh(d) : 'vl') : vl > ph ? 'vl' : 'phep';
}
function capNhatGiap(tr, u) {
  const n = u.nho; if ((n.xetG -= DT) <= 0) { n.xetG = 5; chonLoai(tr, u); } if ((n.xetK -= DT) <= 0) { n.xetK = 0.25; const d = keDanh(tr, u); n.bacG = d ? Math.max(0, mocCua(duLieu(u, d)) - 1) : 0; }
  const v = n.bacG ? CHAN[n.bacG - 1][2] : 0; if (n.cong.v !== v || n.cong.loai !== n.loaiG) { const o = n.cong, k = l => l === 'vl' ? 'giap' : 'khang'; u.cs[k(o.loai)] -= o.v; u.cs[k(n.loaiG)] += v; n.cong = { loai: n.loaiG, v }; if (v && o.loai !== n.loaiG) tr.bao('mhDoi', { u: u.ben, loai: n.loaiG }); }
  n.hoiG = Math.max(0, n.hoiG - DT); if (n.lopG && (n.lopG.v <= 0 || n.lopG.t <= 0)) { tr.bao('mhTat', { u: u.ben, x: u.x, z: u.z, loai: n.lopG.loai, vo: n.lopG.v <= 0 }); n.lopG = null; }
}
/** Bật lớp chắn ngay trước khi đòn đúng loại chạm vào */
function batGiap(tr, u) { const n = u.nho, [a, b] = CHAN[n.bacG - 1], k = tr.taoKhien(u, a + b * u.cap, 4); k.loai = n.loaiG; u.khien.splice(u.khien.indexOf(k), 1); u.khien.unshift(k); n.lopG = k; n.hoiG = 20; tr.bao('mhGiap', { u: u.ben, x: u.x, z: u.z, loai: k.loai }); }
// ---------- bẫy ----------
const bayCua = (tr, u) => tr.vat.filter(v => v.loai === 'bayM' && v.u === u.ben && !v.het);
function noBay(tr, u, v) {
  if (v.het) return; v.het = 'no'; const c = u.gt.chieu.s2, st = tr.stChieu(u, 's2'); tr.bao('mhNo', { u: u.ben, x: v.x, z: v.z, r: c.vungXa });
  noTron(tr, u, v.x, v.z, c.vungXa, st, { loai: 'vl', chieu: 's2', sau: d => {
    if (d.mau <= 0) return; tr.soi(d, 3); if (tr.t >= (d.nho.mhTroi || 0) && !tr.mien(d) && !(d.mienCung > 0)) { d.nho.mhTroi = tr.t + 5; tr.troiChan(d, c.troi); } tr.camLang(d, c.troi); tr.suyYeu(d, 2); them(tr, u, d, 10); tr.bao('mhDinh', { u: u.ben, x: d.x, z: d.z, giay: c.troi });
  } });
  if (u.n.dayChuyen) for (const w of bayCua(tr, u)) if (w !== v && kc(w, v) < 2.5) w.bao ??= tr.t + 0.12;
}
function datBay(tr, u, p, san) {
  const c = u.gt.chieu.s2, ds = bayCua(tr, u); while (ds.length >= c.toiDa[Math.max(0, u.capC.s2 - 1)]) ds.shift().het = 'thu';
  const bao = u.n.bayNhanh ? 0.35 : c.bao; if (!san) tr.bao('mhDat', { u: u.ben, x: p.x, z: p.z, x0: u.x, z0: u.z });
  return tr.themVat({ loai: 'bayM', an: true, u: u.ben, x: p.x, z: p.z, r: 0.6, song: 45, bao: null, buoc(t, v) {
    if (v.bao === null && v.t > 0.35 && t.dichs(u).some(d => !(d.vang > 0) && !(d.cao > 0.6) && kc(d, v) <= 0.6)) v.bao = t.t + bao; if (v.bao !== null && !v.keu) { v.keu = true; v.nguy = c.vungXa + 0.25; v.nguyNang = 1.6; t.bao('mhKeu', { u: u.ben, x: v.x, z: v.z, r: c.vungXa, giay: bao }); }
    if (v.bao !== null && t.t >= v.bao) noBay(t, u, v);
  }, quet(t, v) { v.bao ??= t.t + bao; } });
}
export default {
  id: 'minh',
  tap: [{ ten: 'Đủ 100 Dữ Liệu', hinh: '📊', lam(tr, u) { them(tr, u, tr.dich(u), 100); } }],      // nút ở Đấu Tập docHoi: thayCD,
  so: {
    ten: 'Minh', mau: 0x2f6b52, mauChu: '#b8f0c8',
    chiso: { mau: [1380, 158], smvl: [50, 2.8], giap: [24, 3.6], khang: [30, 1.4], tocDanh: [0.6, 2], tocChay: 3.35, tam: 6.3, mana: [320, 40] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 30 }, noiTai: { ten: 'Phân Tích Kẻ Thù' }, uuTien: ['s2', 's1', 's3'],
    chieu: {
      s1: { kieu: 'luuDanM', ten: 'Lựu Đạn Nhiễu Loạn', phim: 'Q', hoi: bac(14, 11), mana: 55, tung: 0.18, xa: 7, vungXa: 2, giay: 2, cam: 1.2, cham: 0.25, be: bac(0.12, 0.2), st: bac(70, 200), smvl: 0.6, thu: 0.14 },
      s2: { kieu: 'bayCongNghe', ten: 'Bẫy Công Nghệ', phim: 'E', luot: 3, cach: 0.35, hoi: bac(12, 8), mana: 30, tung: 0.1, xa: 4, vungXa: 1.5, toiDa: [5, 5, 6, 6, 7], bao: 0.5, troi: 0.9, st: bac(60, 180), smvl: 0.5, thu: 0.08, di: 0.7 },
      s3: { kieu: 'luotChienThuat', ten: 'Lướt Chiến Thuật', phim: 'F', luotDi: true, luot: 3, cach: 1.5, hoi: bac(12, 9), mana: 25, tung: 0.03, lui: 3, tam: 4, goc: 60, cham: 0.35, them: bac(15, 35), heChi: bac(0.1, 0.2), st: bac(0, 0), thu: 0.04 },
      s4: { kieu: 'phuongAnCuoi', ten: 'Phương Án Cuối', phim: 'R', hoi: [110, 95, 80], mana: 100, tung: 0.6, tuThan: true, tamXa: 12, so: 4, nhip: 0.9, truoc: 0.7, r: 1.3, st: [130, 195, 260], smvl: 0.55, du: [150, 225, 300], duSmvl: 0.5, thu: 0.15, di: 0.4 },
    },
  },
  tn(u) { const n = u.nho, r = []; if (n.bacG) r.push({ chu: n.lopG ? '⬢' : n.hoiG > 0 ? String(Math.ceil(n.hoiG)) : '⬡', mau: n.loaiG === 'vl' ? '#e07a10' : '#8a4ad8' }); if (n.cuong > 0) r.push({ n: n.cuong, max: u.n.lenDan ? 4 : 3, mau: '#7af0b0' }); return r; },
  dauDich(tr, u, d) { const v = duLieu(u, d); return v > 0 ? [{ hinh: 'matDuLieu', v, moc: mocCua(v), mau: '#ff4a4a' }] : []; },
  dau(u) {
    Object.assign(u.nho, { hoSo: null, so: [], loaiG: 'vl', bacG: 0, cong: { loai: 'vl', v: 0 }, hoiG: 0, lopG: null, xetG: 0, xetK: 0, cuong: 0, chiDem: 0, mo: true }); u.cs.chiMang = Math.min(1, u.cs.chiMang + 0.5); u.cs.satChi += 1.4 + 0.02 * u.cap - 1.75;
  },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (n.cong === undefined) Object.assign(n, { so: [], loaiG: 'vl', bacG: 0, cong: { loai: 'vl', v: 0 }, hoiG: 0, lopG: null, xetG: 0, xetK: 0, cuong: 0, chiDem: 0 });                     // Luca mượn bộ này thì chưa có sổ
      if (n.mo) { n.mo = false; const S = u.nhoTran.mhHoSo; if (S) for (const d of tr.tuong) if ((d.ben - u.ben) % 2 && S.has(d.nhoTran)) { const v = S.get(d.nhoTran) * (u.n.hoSoCu ? 0.75 : 0.5); them(tr, u, d, v, true); } if (u.n.banCo) for (let i = 0; i < 3; i++) { const p = trongSan(tr, { x: (u.ben % 2 ? 1 : -1) * tr.bien.w * (0.12 + 0.7 * tr.rnd()), z: (tr.rnd() * 2 - 1) * tr.bien.h * 0.85 }, 0.8), s = tr.chamVat({ ...p, r: 0.4 }) || p; datBay(tr, u, { x: s.x, z: s.z }, true); } }
      for (const d of tr.dichs(u)) { const h = hs(u, d); if (d.soChieu > h.sc) { if (kc(u, d) <= 10 && tr.thay(u, d)) them(tr, u, d, 5 * Math.min(2, d.soChieu - h.sc)); } h.sc = d.soChieu; }
      capNhatGiap(tr, u);
    },
    congST(tr, u, d, { phu }) { const h = duLieu(u, d); return (h >= 100 ? 0.1 : 0) + (u.n.giuKhoang && !phu && kc(u, d) > 5 ? 0.1 : 0); },
    /** Đòn sắp chạm: đúng loại thì bật lớp chắn trước rồi mới tính */
    giam(tr, u, tu, { loai, chieu }) {
      const n = u.nho; if (!tu || tu.phe === u.phe) return 1; const phu = ['mon', 'dot', 'tb', 'donPhep', 'chia'].includes(chieu), h = hs(u, tu); let k = 1;
      if (n.bacG && n.hoiG <= 0 && !n.lopG && loai === n.loaiG && !phu) batGiap(tr, u); if (h.v >= 25 && loai !== 'chuan') { const L = h.nhan.vl + h.nhan.phep < 1 ? loaiChinh(tu) : h.nhan.vl >= h.nhan.phep ? 'vl' : 'phep'; if (loai === L) k *= 0.92; }
      if (h.v >= 100 && chieu in tu.gt.chieu) { if (tr.t >= h.giam) { h.giam = tr.t + 12; h.maGiam = tu.soChieu + chieu; tr.bao('mhBiet', { u: u.ben, x: u.x, z: u.z }); } if (h.maGiam === tu.soChieu + chieu) k *= 0.6; } return k;
    },
    biTrung(tr, u, tu, ca, chieu, loai) { if (!tu || tu.phe === u.phe || !ca) return; const n = u.nho; n.so.push({ t: tr.t, d: tu, v: ca, loai }); if (loai !== 'chuan') hs(u, tu).nhan[loai] += ca; if (n.so.length > 240) n.so.splice(0, 60); },
    danh(tr, u, d, o) {
      const n = u.nho, h = hs(u, d), c = u.gt.chieu.s3, i = Math.max(0, u.capC.s3 - 1); if (h.v >= 75 && ++h.dem % 3 === 0) { o.chi = true; o.boGiap = Math.max(o.boGiap || 0, 0.2); tr.bao('mhYeu', { u: u.ben, x: d.x, z: d.z }); }
      if (n.cuong > 0) { n.cuong--; o.st += c.them[i]; o.themChi = c.heChi[i]; }
      const x0 = u.x, z0 = u.z; o.sau = (t, _, e, ca, chi) => {
        if (chi) { if (u.n.truLuong && ++n.chiDem % 5 === 0) t.traLuot(u, 's3'); if (u.n.danXuyenM) { const g = Math.atan2(e.x - x0, e.z - z0), q = diem(e, g, 3); for (const b of t.dichs(u)) if (b !== e && !(b.vang > 0) && xaDoan(b, e.x, e.z, q.x, q.z) < b.r + 0.35) t.satThuong(u, b, o.st * 0.4, 'vl', { chieu: 'danh', huong: g, chi: true }); } }
        if (u.n.ketLuan && e.mau > 0 && duLieu(u, e) >= 100 && e.mau < 0.1 * e.mauMax && !(e.khoaMau > 0) && !e.batTu) { t.bao('mhKet', { u: u.ben, x: e.x, z: e.z }); t.satThuong(u, e, e.mau * 3 + 200, 'chuan', { chieu: 'mon' }); }
      };
    },
    trungDanh(tr, u, d) { const n = u.nho; if (n.hoiG > 0) n.hoiG = Math.max(0, n.hoiG - 1); them(tr, u, d, 1.5); },
  },
  kieu: {
    luuDanM(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, i = Math.max(0, u.capC.s1 - 1), p = diemNgam(tr, u, g, 0.8), st = tr.stChieu(u, 's1'), bay = 0.24 + kc(u, p) * 0.045; baoVung(tr, u, p, c.vungXa, bay, 1.1); tr.bao('mhNem', { u: u.ben, x: u.x, z: u.z, x1: p.x, z1: p.z, giay: bay, r: c.vungXa });
      hen(tr, u, bay, t => {
        t.bao('mhNhieu', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); let dau = true; noTron(t, u, p.x, p.z, c.vungXa, st, { loai: 'vl', chieu: 's1', sau: d => { if (d.mau <= 0) return; if (!t.mien(d)) t.giamThu(d, 'luuDanM', c.be[i], c.be[i], 4); t.lamCham(d, c.cham, 1.5); if (dau || t.doi2) them(t, u, d, 4); dau = false; } });
        const da = {}; t.themVat({ loai: 'vungNhieuM', u: u.ben, x: p.x, z: p.z, r: c.vungXa, nguy: c.vungXa + 0.15, nguyNang: 0.9, song: c.giay, dat: false, buoc(q, v) { for (const d of q.dichs(u)) if (!(d.vang > 0) && !q.mien(d) && kc(d, v) < v.r + d.r * 0.4 && (da[d.ben] || 0) < c.cam) { da[d.ben] = (da[d.ben] || 0) + DT; q.camLang(d, 0.06); } } });
      }); tr.thuChieu(u, g);
    },
    bayCongNghe(tr, u, g) { if (!hetDa(g)) return; const p0 = diemNgam(tr, u, g, 0), s = tr.chamVat({ ...p0, r: 0.35 }) || p0; datBay(tr, u, { x: s.x, z: s.z }); tr.thuChieu(u, g); },
    luotChienThuat(tr, u, g, y) {
      const c = g.c, n = u.nho; if (hetDa(g)) {
        g.pha = 'lui'; g.t = 0; g.h = y.huongLui ?? u.g + Math.PI; const cu = { x: u.x, z: u.z }; n.cuong = u.n.lenDan ? 4 : 3; tr.bao('mhLuoi', { u: u.ben, x: u.x, z: u.z, huong: u.g, tam: c.tam });
        const H = vung(u, { tam: c.tam, goc: c.goc }); for (const d of tr.quetTrung(u, H, 0, { vat: false }) || []) { tr.lamCham(d, c.cham, 1.5); them(tr, u, d, 4); tr.bao('mhVuong', { u: u.ben, x: d.x, z: d.z }); }
        if (u.n.luoiDien && u.luot.s2?.n > 0 && u.capC.s2 > 0) { const L = u.luot.s2; if (L.n === L.max) L.t = tr.hoiCua(u, 's2'); L.n--; datBay(tr, u, cu); }
      }
      if (g.pha === 'lui' && truot(tr, u, g, g.h, c.lui, 0.18)) tr.thuChieu(u, g);
    },
    phuongAnCuoi(tr, u, g, y, d) {
      const c = g.c; if (g.pha === 'tung' && !g.bao) { g.bao = true; u.no = 1.4; tr.bao('mhKinh', { u: u.ben, d: d.ben, giay: c.tung }); } if (!hetDa(g)) return; tr.thuChieu(u, g);
      if (d.mau <= 0 || kc(u, d) > c.tamXa + d.r) { u.hoi.s4 *= 0.5; tr.bao('mhTruot', { u: u.ben }); return; }
      tr.soi(d, 5); them(tr, u, d, 25); for (const v of bayCua(tr, u)) if (kc(v, d) < 2) noBay(tr, u, v); const so = c.so + (u.n.moPhong && duLieu(u, d) >= 50 ? 1 : 0), st = tr.stChieu(u, 's4'), ma = u.soChieu; tr.bao('mhGoi', { u: u.ben, d: d.ben, so });
      tr.themVat({ loai: 'phuongAnM', u: u.ben, x: d.x, z: d.z, song: so * c.nhip + 1, dat: false, k: 0, cho: 0, trung: {}, buoc(t, v) {
        if (d.mau <= 0) return void (v.het = 'tan'); if ((v.cho -= DT) > 0 || v.k >= so) return; v.cho = c.nhip; const cuoi = ++v.k === so, p = trongSan(t, { x: d.x + (d.vx || 0) * c.truoc, z: d.z + (d.vz || 0) * c.truoc }, 0.3);                                              // chỉ đọc hướng và tốc độ đang thấy, không đọc ý định
        t.bao('mhVong', { u: u.ben, x: p.x, z: p.z, r: c.r, giay: c.truoc, cuoi }); t.themVat({ loai: 'vongDoM', u: u.ben, x: p.x, z: p.z, r: c.r, cuoi, nguy: c.r + 0.6, nguyNang: 2.2, song: c.truoc, dat: false, tan(q, w) { q.bao('mhBan', { u: u.ben, x: w.x, z: w.z, r: c.r, cuoi }); const he = cuoi ? u.cs.satChi : 1; for (const e of q.quetTrung(u, { x: w.x, z: w.z, r: c.r }, st * he, { quaCot: true }) || []) { if (!q.satThuong(u, e, st * he, 'vl', { chieu: 's4', huong: goc(w, e), chi: cuoi, ma })) continue; if ((v.trung[e.ben] = (v.trung[e.ben] || 0) + 1) < so || e.mau <= 0) continue; q.bao('mhDu', { u: u.ben, x: e.x, z: e.z }); q.satThuong(u, e, c.du[Math.max(0, u.capC.s4 - 1)] + c.duSmvl * u.cs.smvl, 'vl', { chieu: 's4', huong: goc(w, e), ma }); } } });
      } });
    },
  },
  nhanh: {
    3: [{ id: 'ghiChep', ten: 'Ghi Chép', mota: 'Dữ Liệu nhận thêm 25%' }, { id: 'bayNhanh', ten: 'Bẫy Nhanh', mota: 'Bẫy báo trước còn 0.35s' }, { id: 'lenDan', ten: 'Lên Đạn', mota: 'Lướt Chiến Thuật cường hóa 4 đòn' }],
    6: [{ id: 'hoSoCu', ten: 'Hồ Sơ Cũ', mota: 'Giữ 75% Dữ Liệu qua hiệp (gốc 50%)' }, { id: 'dayChuyen', ten: 'Dây Chuyền', mota: 'Bẫy nổ kích bẫy khác cách dưới 2.5 đv' }, { id: 'danXuyenM', ten: 'Đạn Xuyên', mota: 'Đòn chí mạng trúng cả kẻ đứng sau 40%', motaVD: true }],
    9: [{ id: 'moPhong', ten: 'Mô Phỏng', mota: 'Địch đủ 50% Dữ Liệu: S4 bắn thêm 1 phát' }, { id: 'luoiDien', ten: 'Lưới Điện', mota: 'S3 để lại 1 bẫy ở chỗ cũ, tốn 1 bẫy' }, { id: 'giuKhoang', ten: 'Giữ Khoảng Cách', mota: 'Địch cách trên 5 đv: +10% sát thương' }],
    12: [{ id: 'ketLuan', ten: 'Kết Luận', mota: '100% Dữ Liệu và địch dưới 10% máu: đòn thường kết liễu' }, { id: 'banCo', ten: 'Bàn Cờ Của Ta', mota: 'Hiệp bắt đầu với 3 bẫy đặt sẵn phía sân mình' }, { id: 'truLuong', ten: 'Trừ Lương', mota: 'Mỗi 5 đòn chí mạng hồi 1 lượt S3' }],
  },
  lenh: { ten: 'Rải bẫy', hinh: '🪤', chieu: 's2', mota: 'Đặt một bẫy' },
  may: { loi: ['thaDieu', 'canBang', 'rinhRap'], phep: ['tocBien', 'hoiMau'], nhanh: { 3: [2, 0], 6: [0, 1], 9: [2, 1], 12: [2, 0] } },
  nghi: nghiChung({
    vong: true, neKhien: 4.4, cuLy(o) { const G = o.u.nho; return G.lopG && G.lopG.v > 40 ? 5.2 : G.bacG && G.hoiG > 0 && G.hoiG < 3 ? 5.5 : o.d.gt.danh.xa ? 5.8 : 6.1; },
    chon(o) {
      const { u, d, k, co, tran, m, mauU, mauD } = o, L3 = u.luot.s3, L2 = u.luot.s2, hoi = t => thayCD(u, d) ? d.hoi[t] || 0 : o.hoiD(t), ds = bayCua(tran, u), xaBay = p => ds.reduce((x, v) => Math.min(x, kc(v, p)), 99), nguy = (o.sat && k < 2.9) || (dangRaChieu(o) && k < 3.4);
      if (co('s3') && k < (o.sat ? 3.1 : 2.6) && (L3.n > 1 || mauU < 0.45 || k < 2) && (nguy || tran.t - (m.mhLui ?? -9) > 3)) {                              // lùi sao cho có bẫy nằm giữa hai người
        let tot = null, x = -9; for (const a of [0, 0.5, -0.5, 1, -1]) { const h = o.h + Math.PI + a, l = Math.min(3, xaTuong(tran, u, h, 3)), p = diem(u, h, l); let s = l - Math.abs(a) * 0.4; for (const v of ds) if (xaDoan(v, d.x, d.z, p.x, p.z) < 0.9 && kc(v, p) > 0.8) s += 1.5; if (s > x) { x = s; tot = h; } }
        if (x > 1.2) { m.mhLui = tran.t; o.y.huongLui = tot; return 's3'; }
      }
      if (co('s4') && k < 11.5 && !o.rinh && (o.ketD || o.chamD || xaBay(d) < 2 || mauD < 0.4 || o.so < 0.02) && (mauD < 0.8 || mauU < 0.5)) return 's4';
      if (co('s1') && k < 7 && o.nhin && !o.rinh && (k < 4.4 || o.chamD || o.ketD || !!d.gay || o.so < 0.06)) return 's1';
      if (co('s2') && L2 && !nguy && u.mana > 70 && tran.t > (m.mhDat || 0)) {
        const c = u.gt.chieu.s2, day = ds.length >= c.toiDa[Math.max(0, u.capC.s2 - 1)], hon = tran.doi2 && tran.doi?.hon.find(h => h.phe !== u.phe && !h.het && kc(h, u) < 5.5), lui = o.h + Math.PI, B = tran.bans(u).find(b => b.gt.danh.xa && kc(b, u) < 5);
        const cho = [hon && { p: hon, s: 3 }, (d.choang > 0.6 || d.troi > 0.6) && k < 4.6 && { p: d, s: 2.6 }, o.sat && k < 5.5 && k > 2.4 && { p: diem(u, o.h, Math.min(2, k * 0.45)), s: 2 }, { p: diem(u, lui + (tran.rnd() - 0.5) * 1.6, 2), s: 1 }, ...tran.san.cot.filter(q => !q.w && kc(q, u) < 5).slice(0, 2).map(q => ({ p: diem(q, goc(q, u) + 0.7, q.r + 0.9), s: 1.1 })), B && { p: diem(B, goc(B, d), 1.4), s: 1.4 }].filter(Boolean);
        let t = null; for (const q of cho) { const p = trongSan(tran, q.p, 0.6); if (kc(p, u) > 4 || xaBay(p) < 1.7) continue; if (!t || q.s > t.s) t = { p, s: q.s }; }
        if (t && !(day && t.s < 2) && (L2.n > 1 || t.s >= 2)) { m.mhDat = tran.t + (tran.t < 12 ? 1.6 : 2.6); o.y.ngamDat = goc(u, t.p); o.y.xaDat = kc(u, t.p); return 's2'; }
      }
      if (co('s3') && L3.n === L3.max && u.nho.cuong <= 0 && k < 6.4 && k > 3 && o.lui > 3 && o.nhin && hoi('s4') > 0 && o.so < 0.05) return 's3';
      return null;
    },
  }),
};
