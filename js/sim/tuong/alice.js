// ALICE, ảo thuật gia. Luật theo THAY_DOI_1.md mục 3.3. Đủ Náo Nhiệt thì chiêu tự ra bản mạnh và trừ luôn: Phi Dao 15, Lướt Đâm 25, Ảo Ảnh 50.
// Chiêu cuối có ba tiết mục; tiết mục sắp ra được xét mỗi bước nên nút S4 lúc nào cũng hiện đúng hình.
import { DT } from '../data.js';
import { goc, kc, diem, tuSauLung } from '../toan.js';
import { hetDa, bac, luotQua, noTron, vungCham, truot, huongLuot, trongSan } from '../chieuchung.js';
import { taoAnh, cacAnh, doiCho, xaMepSan, diAnh } from '../aoanh.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
const MOC = [15, 25, 50], nao = (tr, u, n) => { const o = u.nho, cu = o.nao; o.nao = Math.max(cu, Math.min(o.van > tr.t ? 200 : 100, cu + n)); for (const m of MOC) if (cu < m && o.nao >= m) tr.bao('alMoc', { u: u.ben, moc: m }); };
const that = u => v => !v.phu && v.u === u.ben;
/** Ba tiết mục của chiêu cuối, chung hồi chiêu và mana */
const CHUNG4 = { phim: 'R', loai: 'phep', hoi: [100, 85, 70], mana: 100, tuThan: true, di: 0.4 }, S4 = {
  thoat: { ...CHUNG4, kieu: 'thoatHiemA', ten: 'Chương Trình Thoát Hiểm', tung: 0.15, so: [6, 8, 10], hoiM: [0.12, 0.16, 0.2], thu: 0.08 },
  hop: { ...CHUNG4, kieu: 'hopAo', ten: 'Hộp Mạo Hiểm', tung: 0.3, tamXa: 6.5, trong: 1.5, st: [420, 630, 840], smpt: 1.3, itNhat: [300, 450, 600], toiDa: [600, 900, 1200], toiDaPT: 1.5, thu: 0.15, liLuc: true },
  van: { ...CHUNG4, kieu: 'vanBienA', ten: 'Vạn Biến', tung: 0.15, giay: [6, 8, 10], thu: 0.08 } };
const TIET = { tu: { hinh: '🎩', ten: 'Tùy tình huống', mota: 'Alice tự chọn tiết mục hợp nhất lúc bấm, nút S4 hiện sẵn hình' }, thoat: { hinh: '🎪', ten: 'Thoát Hiểm', mota: 'Một đàn Alice chạy tán loạn rồi cùng nổ, Alice thật tàng hình 3s và hồi máu' }, hop: { hinh: '🎁', ten: 'Hộp Mạo Hiểm', mota: 'Chui vào hộp: ai đánh hộp thì bị nhốt thay, không ai đánh thì đâm sau lưng' }, van: { hinh: '🃏', ten: 'Vạn Biến', mota: 'Mọi chiêu hồi ngay, Náo Nhiệt lên 200, ảo ảnh làm theo' } };
/** Tiết mục sẽ ra nếu bấm lúc này. Xét từ trên xuống, dừng ở dòng đúng đầu tiên */
function tietMuc(tr, u) {
  const chon = u.phai, ds = tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && tr.thay(u, d)), gan = Math.min(99, ...ds.map(d => kc(u, d))); if (chon === 'hop' && gan <= S4.hop.tamXa) return 'hop'; if (chon === 'thoat' || chon === 'van') return chon;
  if (u.mau < 0.4 * u.mauMax && gan <= 6) return 'thoat'; if (ds.some(d => !d.gt.danh.xa && kc(u, d) <= 3.2)) return 'hop'; const d = tr.dich(u);
  if (['s1', 's2', 's3'].filter(k => u.hoi[k] > 2).length >= 2 && d.mau > 0.5 * d.mauMax) return 'van'; return gan <= S4.hop.tamXa ? 'hop' : 'van';
}
/** Cộng SMPT trong vài giây */
function congPT(tr, u, giay, goc0 = 40, cap = 8) { const n = u.nho; if (n.pt) u.cs.smpt -= n.pt.v; n.pt = { v: goc0 + cap * u.cap, het: tr.t + giay }; u.cs.smpt += n.pt.v; }
/** Vạn Biến: Alice ra S1 hoặc S2 thì mọi ảo ảnh làm theo, 30% sát thương, mỗi lần một địch nhận tối đa 3 đòn */
function nhai(tr, u, k) {
  if (!(u.nho.van > tr.t)) return; const dem = new Map(), st = tr.stChieu(u, k) * 0.3 * (u.gt.can?.[1] ?? 1), trung = (t, d, h) => { const n = dem.get(d.ben) || 0; if (n >= 3 || d.mau <= 0 || d.vang > 0) return; dem.set(d.ben, n + 1); t.satThuong(u, d, st, 'phep', { chieu: 'mon', huong: h }); };
  for (const v of cacAnh(tr, u)) { const d = tr.ganNhat(u, v); if (d === u || d.mau <= 0) continue; v.chem = tr.t; v.g = goc(v, d); if (k === 's1') tr.banTen(u, { tu: v, loai: 'anhDao', hinh: 'daoA', huong: v.g, toc: 20, dai: 7, rong: 0.17, st: 0, stVat: st, khiTrung: (t, _, e, p) => trung(t, e, p.huong) }); else { v.lao = { h: v.g, di: 0, da: new Set(), trung }; tr.bao('alLuot', { u: u.ben, huong: v.g, x: v.x, z: v.z, dai: 4 }); } }
}
/** Ảo ảnh đang lướt theo Alice */
function laoTheo(t, u, v) { const L = v.lao; if (!L) return; const s = 24 * DT; diAnh(t, v, L.h, 24); L.di += s; for (const d of t.dichs(u)) if (!L.da.has(d) && kc(v, d) < d.r + 0.55) { L.da.add(d); L.trung(t, d, L.h); } if (L.di >= 4) v.lao = null; }
/** Pháo Giấy: ảo ảnh chết vì bất cứ lý do gì cũng nổ và làm chậm. Bị phá thì khán giả mới ồ lên */
function vo(tr, u, v, vi) {
  if (vi === 'rot') return; const van = u.nho.van > tr.t, pha = vi === 'vo', st = (40 + 8 * u.cap + 0.25 * u.cs.smpt) * (u.n.bayHoa ? 1.4 : 1) * (van ? 1.5 : 1); tr.bao('alNo', { u: u.ben, x: v.x, z: v.z, phu: !!v.phu, manh: van, lua: pha && !v.phu }); if (pha) nao(tr, u, v.phu ? 5 : u.n.khanGia ? 35 : 25);
  for (const d of tr.quetTrung(u, { x: v.x, z: v.z, r: 1.8 }, st, { quaCot: true }) || []) {
    const N = d.nho.alPhao, lap = N && tr.t - N < 1; if (!lap) d.nho.alPhao = tr.t; tr.satThuong(u, d, st * (lap ? 0.4 : 1), 'phep', { chieu: 'mon', huong: goc(v, d) }); tr.lamCham(d, 0.35, 1.5);                // vụ nổ thứ hai trở đi trong 1 giây còn 40%
    if (van && tr.t >= (d.nho.alVan || 0)) { d.nho.alVan = tr.t + 3; tr.choang(d, 0.5); } else if (u.n.bayHoa && tr.t >= (d.nho.alHoa || 0)) { d.nho.alHoa = tr.t + 1.5; tr.choang(d, 0.4); } if (u.n.nuCuoi && !v.phu) tr.bot(u, 's4', 8);
  }
  const d = tr.ganNhat(u, v); if (pha && u.n.phanKichA && !v.phu && d !== u && kc(v, d) < 3.4 && !(d.vang > 0)) { tr.bao('alDam', { u: u.ben, x: d.x, z: d.z, huong: goc(v, d) }); tr.satThuong(u, d, 0.7 * u.cs.smvl + 0.2 * u.cs.smpt, 'phep', { chieu: 'mon', huong: goc(v, d) }); }
}
/** Bắt Chước: ảo ảnh tự phóng dao hoặc lướt đâm bản thường, 15% sát thương. Một địch chịu tối đa 3 chiêu kiểu này mỗi giây */
function batChuoc(tr, u, v, d, k) {
  const ds = ['s2', 's1'].filter(q => u.capC[q] > 0 && u.gt.chieu[q].kieu === (q === 's1' ? 'phiDaoA' : 'luotDamA') && (q === 's1' ? k < 6.8 : k < 4.4)); if (!ds.length) return false; const q = ds[ds.length > 1 && tr.rnd() < 0.5 ? 1 : 0], st = tr.stChieu(u, q) * (u.n.chanThuc ? 0.25 : 0.15) * (u.gt.can?.[1] ?? 1);
  const trung = (t, e, h) => { const B = e.nho.alBc; if (e.mau <= 0 || e.vang > 0) return; if (!B || t.t - B.t > 1) e.nho.alBc = { t: t.t, n: 1 }; else if (++B.n > 3) return; t.satThuong(u, e, st, 'phep', { chieu: 'mon', huong: h }); }; v.chem = tr.t; v.g = goc(v, d);
  if (q === 's1') tr.banTen(u, { tu: v, loai: 'anhDao', hinh: 'daoA', huong: v.g, toc: 20, dai: 7, rong: 0.17, st: 0, stVat: st, khiTrung: (t, _, e, p) => trung(t, e, p.huong) }); else { v.lao = { h: v.g, di: 0, da: new Set(), trung }; tr.bao('alLuot', { u: u.ben, huong: v.g, x: v.x, z: v.z, dai: 4 }); } return true;
}
/** Máu của bóng: 10% máu hiện tại của Alice (người dùng 30/12/2026); bóng phụ còn mỏng hơn */
const MAU_BONG = 0.1, phuMau = u => Math.max(1, Math.min(0.04 * u.mauMax, MAU_BONG * u.mau));
function them(tr, u, o = {}) {
  const ds = cacAnh(tr, u).filter(that(u)); if (!o.phu && ds.length >= (u.n.phanThanA ? 3 : 2)) ds[0].song = ds[0].t;
  const v = taoAnh(tr, u, { mauMax: Math.max(1, MAU_BONG * u.mau * (u.n.benBi ? 1.5 : 1)), bc: 1 + 2 * tr.rnd(), vo: (t, w, vi) => vo(t, u, w, vi), tan: (t, w) => vo(t, u, w, 'tan'), buoc(t, w, d, k) { if (w.lao) return laoTheo(t, u, w); if ((w.bc -= DT) <= 0) { w.bc = 0.25; if (d.mau > 0 && !(d.vang > 0) && k < 6.8 && t.thay(u, d) && !t.biChan(w, d) && batChuoc(t, u, w, d, k)) w.bc = 3; } if (w.loanLuc && w.t >= w.loanLuc) w.kieu = 'tan'; }, chem: (t, w, d) => { if (u.n.chanThuc && !w.phu && !(d.vang > 0) && d.mau > 0) t.satThuong(u, d, 0.3 * u.cs.smvl, 'phep', { chieu: 'mon', huong: goc(w, d) }); }, ...o }); tr.bao('alAnh', { u: u.ben, x: v.x, z: v.z }); return v;
}
export default {
  id: 'alice', phai: TIET, chuPhai: ['Tiết mục Skill 4 hiệp này', 'đổi được mỗi hiệp'], chonPhai: () => 'tu',
  so: {
    ten: 'Alice', mau: 0xd070ff,
    chiso: { mau: [1400, 160], smvl: [52, 2.8], giap: [24, 3.6], khang: [30, 1.5], tocDanh: [0.66, 1.8], tocChay: 3.5, tam: 5.5, mana: [400, 48] },
    danh: { tung: 0.2, thu: 0.2, xa: true, tocDan: 20 }, noiTai: { ten: 'Náo Nhiệt' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'phiDaoA', ten: 'Phi Dao', phim: 'Q', loai: 'phep', hoi: bac(7, 5), mana: 45, tung: 0.18, dai: 7, rong: 0.17, tocDan: 20, so: [8, 10, 12, 14, 16], st: bac(70, 210), smpt: 0.55, thu: 0.16 },
      s2: { kieu: 'luotDamA', ten: 'Lướt Đâm', phim: 'E', loai: 'phep', luotDi: true, hoi: bac(12, 9), mana: 50, tung: 0.08, dai: 4, rong: 0.5, toc: 24, lung: 0.4, lungManh: 0.7, st: bac(70, 190), smpt: 0.5, thu: 0.14 },
      s3: { kieu: 'aoAnhA', ten: 'Ảo Ảnh', phim: 'F', hoi: bac(14, 10), mana: 55, tung: 0.18, tamDoi: 7, giay: 8, dai: 2, soVay: [4, 5, 5, 6, 7], thu: 0.06, tuThan: true, di: 0.5 },
s4: S4.hop,
      p: { kieu: 'tauThoat', ten: 'Tẩu Thoát', phim: 'Shift', hoi: [14], mana: 30, tung: 0.05, thu: 0.05, tuThan: true, di: 0.6 },
    },
  },
  tn: u => { const n = u.nho.nao; return [{ n: Math.min(10, Math.floor(n / 10)), max: 10, mau: n >= 50 ? '#ffe14d' : n >= 25 ? '#ff9ae8' : '#d070ff' }, ...(n > 100 ? [{ n: Math.floor((n - 100) / 10), max: 10, mau: '#ff6ab8' }] : [])]; },
duoc: (tr, u, k) => k !== 'p' || cacAnh(tr, u).length > 0,
  /** Dải ruy băng trên đầu người bị dao đánh dấu: Alice sẽ hiện sau lưng người này */
  dauDich: (tr, u, d) => d.nho.alDau > tr.t && u.hopKin ? [{ hinh: 'ruyBangA', n: d.nho.alDau - tr.t }] : [],
  dau(u) { Object.assign(u.nho, { nao: 0, van: 0, pt: null, tiet: null }); },
  noi: {
    trungDanh(tr, u) { nao(tr, u, 6); }, trungChieu(tr, u, d, k) { if (u.nho.maTrung !== u.soChieu) { u.nho.maTrung = u.soChieu; nao(tr, u, 6); } },
    buoc(tr, u) {
      const n = u.nho; if (n.conMau) { u.mau = Math.max(u.mau, n.conMau); n.conMau = 0; } if (n.pt && tr.t >= n.pt.het) { u.cs.smpt -= n.pt.v; n.pt = null; } if (n.van && tr.t >= n.van) { n.van = 0; n.nao = Math.min(100, n.nao); tr.bao('alHetVan', { u: u.ben }); }
      if (u.hopKin && u.gay?.pha !== 'hop') { u.hopKin = null; u.khongDay = false; }
      if (u.gay?.ten !== 's4') { const t = tietMuc(tr, u); if (t !== n.tiet) { n.tiet = t; u.gt.chieu.s4 = u.vai ? { ...S4[t], mana: 0, hoi: [99, 99, 99], st: S4[t].st?.map(x => x * 0.6) } : S4[t]; } }
    },
    chet(tr, u) { const n = u.nho, v = u.n.thoatHiem && !n.thoat && cacAnh(tr, u).filter(that(u)).sort((a, b) => kc(b, tr.dich(u)) - kc(a, tr.dich(u)))[0]; if (!v) return false; n.thoat = true; u.gay = u.bay = null; tr.giaiKC(u); u.dots = {}; doiCho(tr, u, v); v.het = 'vo'; tr.bao('alNo', { u: u.ben, x: v.x, z: v.z }); n.conMau = 0.1 * u.mauMax; u.mienST = Math.max(u.mienST, 0.4); tr.bao('alThoat', { u: u.ben }); return true; },
  },
  kieu: {
    phiDaoA(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho, manh = n.nao >= 15, st = tr.stChieu(u, 's1') * (manh ? 0.6 : 1), xa = u.n.sacLem ? 1.25 : 1, dem = new Map(), so = manh ? c.so[Math.max(0, u.capC.s1 - 1)] : 1; if (manh) n.nao -= 15; tr.bao('alPhi', { u: u.ben, huong: u.g, manh });
      for (let i = 0; i < so; i++) tr.banTen(u, { loai: 's1', hinh: 'daoA', huong: u.g + i * 2 * Math.PI / so, toc: c.tocDan * xa, dai: c.dai * xa, rong: c.rong, st: 0, stVat: st, khiTrung: (t, _, d, p) => {
        const lan = dem.get(d.ben) || 0; if (lan >= 2) return; dem.set(d.ben, lan + 1); if (t.satThuong(u, d, st, 'phep', { chieu: 's1', huong: p.huong, ma: p.ma }) && u.n.hoanViA && !u.lai.s1 && !lan) t.moLai(u, 's1', 2.2, { kieu: 'hienDaoA', luotDi: true, tung: 0.05, thu: 0.06, tuThan: true }); } });
      nhai(tr, u, 's1'); tr.thuChieu(u, g);
    },
    hienDaoA(tr, u, g, y, d) { if (!hetDa(g)) return; const x = u.x, z = u.z, p = diem(d, goc(u, d), 1.3); u.x = p.x; u.z = p.z; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; u.g = goc(u, d); tr.bao('hienRa', { u: u.ben, x, z, x1: u.x, z1: u.z }); tr.thuChieu(u, g); },
    luotDamA(tr, u, g) {
      const n = u.nho; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.tu = { x: u.x, z: u.z }; g.manh = n.nao >= 25; if (g.manh) n.nao -= 25; tr.bao('alLuot', { u: u.ben, huong: u.g, x: u.x, z: u.z, dai: g.c.dai }); nhai(tr, u, 's2'); }
      if (g.pha !== 'lao' || !luotQua(tr, u, g, g.c, d => { const lung = tuSauLung(u.g, d.g); tr.gay(u, d, 's2', u.g, lung ? 1 + (g.manh ? g.c.lungManh : g.c.lung) : 1); if (lung) { tr.bao('alLung', { u: u.ben, x: d.x, z: d.z }); if (g.manh) tr.choang(d, 0.6); } if (u.n.boCau) { tr.camLang(d, 0.8); tr.bao('alBoCau', { u: u.ben, x: d.x, z: d.z }); } })) return;
      if (g.manh) { them(tr, u, { ...g.tu, song: 3.5 }); tr.anThan(u, 1.2); } tr.thuChieu(u, g);
    },
    aoAnhA(tr, u, g, y, d) {
      const c = g.c, n = u.nho; if (g.pha === 'nhay') { if (truot(tr, u, g, g.h, c.dai, 0.18)) tr.thuChieu(u, g); return; } if (!hetDa(g)) return; const cho = { x: d.x, z: d.z }, cu = { x: u.x, z: u.z };
      if (n.nao >= 50 && kc(u, d) < c.tamDoi + 0.5 && tr.thay(u, d) && doiCho(tr, u, d)) {
        const so = c.soVay[Math.max(0, u.capC.s3 - 1)]; n.nao -= 50; tr.bao('alDoi', { u: u.ben, x: cho.x, z: cho.z }); for (let i = 0; i < so; i++) them(tr, u, { ...diem(d, i * 2 * Math.PI / so + 0.6, 1.5), mauMax: phuMau(u), song: 4, phu: true, kieu: 'toi', cuLy: 1.3, loanLuc: 2, huongT: i * 2 * Math.PI / so + 0.6 });
        tr.lamCham(d, 0.3, 2); if (u.n.khoiAo) vungCham(tr, u, cu, { loai: 'khoiHong', r: 2.2, giay: 2.5, m: 0.4 }); u.g = goc(u, d); tr.anThan(u, 1.5); return tr.thuChieu(u, g);
      }
      them(tr, u, { ...diem(u, u.g + 0.5, 0.8), song: c.giay, kieu: 'toi', cuLy: 2.2 }); tr.anThan(u, 1); if (u.troi > 0) return tr.thuChieu(u, g); g.pha = 'nhay'; g.t = 0; g.h = huongLuot(u, y);
    },
    /** 🎪 Một đàn Alice túa ra từ chiếc mũ, Alice thật tàng hình. Tấn công thì hết tàng hình, tốc chạy và SMPT vẫn còn */
    thoatHiemA(tr, u, g) { if (!hetDa(g)) return; const i4 = Math.max(0, u.capC.s4 - 1), so = g.c.so[i4]; tr.hoiMau(u, g.c.hoiM[i4] * u.mauMax); tr.bao('alTua', { u: u.ben, x: u.x, z: u.z }); for (let i = 0; i < so; i++) them(tr, u, { ...diem(u, u.g + i * 2 * Math.PI / so, 0.5), mauMax: phuMau(u), song: 4, phu: true, kieu: 'tan', huongT: u.g + i * 2 * Math.PI / so, toc: u.cs.tocChay * 1.15 }); u.nhanh.push({ m: 0.5, t: 3 }); congPT(tr, u, 5); tr.thuChieu(u, g); tr.anThan(u, 3); },
    /** 🎁 Dao đánh dấu người gần nhất rồi Alice chui vào hộp. Ai đánh trúng hộp thì vào thay; không ai đánh thì Alice hiện sau lưng người bị đánh dấu */
    hopAo(tr, u, g) {
      const c = g.c, i = Math.max(0, u.capC.s4 - 1), h = g.pha;
      if (h === 'tung') {
        if (g.d === undefined) { g.d = tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && kc(u, d) <= c.tamXa + 0.3).sort((a, b) => kc(a, u) - kc(b, u))[0] || null; if (g.d) { g.d.nho.alDau = tr.t + c.tung + c.trong + 0.1; tr.bao('alDao', { u: u.ben, d: g.d.ben, x: u.x, z: u.z }); } }
        if (!hetDa(g)) return; g.pha = 'hop'; g.t = 0; tr.giaiKC(u); u.khongDay = true; u.vx = u.vz = 0; tr.bao('alHop', { u: u.ben, x: u.x, z: u.z });
        g.v = tr.themVat({ loai: 'hopAo', u: u.ben, x: u.x, z: u.z, r: 0.8, song: c.trong + 0.9, dat: false, ma: 0 });
        u.hopKin = (tu, luong, k) => { if (g.trung || g.pha !== 'hop') return; g.v.lac = tr.t; if (tu && tu.mau > 0 && (tu.ben - u.ben) % 2 && !tr.tam && (k === 'danh' || k in tu.gt.chieu) && luong > 0) g.trung = { tu, luong: luong * (tu.gt.can?.[1] ?? 1) }; }; return;
      }
      if (h !== 'hop') return; u.vx = u.vz = 0; const xong = () => { u.hopKin = null; u.khongDay = false; };
      if (g.trung) {
        const { tu, luong } = g.trung, cho = { x: u.x, z: u.z }, cung = tr.mien(tu) || tu.khongDay, st = Math.min(Math.max(2 * luong, c.itNhat[i] + u.cs.smpt), c.toiDa[i] + c.toiDaPT * u.cs.smpt); xong(); if (!cung) doiCho(tr, u, tu); u.g = goc(u, tu); g.v.mo = tr.t; g.v.song = g.v.t + 0.9;
        tr.bao('alNhot', { u: u.ben, d: tu.ben, ...cho, doi: !cung }); tr.satThuong(u, tu, st, 'phep', { chieu: 's4', huong: u.g }); if (!cung && tu.mau > 0) { tr.day(tu, u.g, 2.5, u); tr.choang(tu, 1); } return tr.thuChieu(u, g);
      }
      if (g.t < c.trong) return; const d = g.d, cu = { x: u.x, z: u.z }; xong(); g.v.mo = tr.t; g.v.song = g.v.t + 0.9;
      if (!d || d.mau <= 0 || d.vang > 0 || kc(u, d) > 12) { u.hoi.s4 *= 0.5; tr.bao('alRong', { u: u.ben, ...cu }); return tr.thuChieu(u, g); }
      const p = trongSan(tr, diem(d, d.g + Math.PI, 1.2)); u.x = p.x; u.z = p.z; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; u.g = goc(u, d); tr.bao('alRong', { u: u.ben, ...cu, d: d.ben }); tr.bao('hienRa', { u: u.ben, ...cu, x1: u.x, z1: u.z }); if (tr.satThuong(u, d, tr.stChieu(u, 's4'), 'phep', { chieu: 's4', huong: u.g })) tr.choang(d, 1.2); tr.bao('alKiem', { u: u.ben, d: d.ben, x: d.x, z: d.z }); tr.thuChieu(u, g);
    },
    /** 🃏 Mọi chiêu hồi ngay, Náo Nhiệt tràn lên 200, ảo ảnh diễn theo */
    vanBienA(tr, u, g) { if (!hetDa(g)) return; const n = u.nho, giay = g.c.giay[Math.max(0, u.capC.s4 - 1)]; for (const k of ['s1', 's2', 's3', 'p']) u.hoi[k] = 0; n.van = tr.t + giay; n.nao = 200; congPT(tr, u, giay, 60, 10); tr.bao('alVan', { u: u.ben, giay }); tr.thuChieu(u, g); },
    tauThoat(tr, u, g, y, d) { if (!hetDa(g)) return; const v = cacAnh(tr, u).sort((a, b) => kc(b, d) - kc(a, d))[0], cu = { x: u.x, z: u.z }; if (v) { doiCho(tr, u, v); if (u.n.khoiAo) vungCham(tr, u, cu, { loai: 'khoiHong', r: 2.2, giay: 2.5, m: 0.4 }); } tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'khanGia', ten: 'Khán Giả', mota: 'Ảo ảnh bị phá cho +35 Náo Nhiệt' }, { id: 'sacLem', ten: 'Sắc Lẹm', mota: 'S1 xa và nhanh hơn 25%' }, { id: 'benBi', ten: 'Bền Bỉ', mota: 'Ảo ảnh +50% máu' }],
    6: [{ id: 'bayHoa', ten: 'Bẫy Hoa Lửa', mota: 'Ảo ảnh nổ mạnh hơn 40%, choáng 0.4s' }, { id: 'khoiAo', ten: 'Khói Ảo Thuật', mota: 'Đổi chỗ để lại khói chậm 40%' }, { id: 'hoanViA', ten: 'Hoán Vị', mota: 'S1 trúng, dùng lại để hiện ra sau lưng chỗ dao cắm' }],
    9: [{ id: 'boCau', ten: 'Bồ Câu', mota: 'S2 thả đàn chim, câm lặng 0.8s' }, { id: 'phanKichA', ten: 'Phản Kích', mota: 'Ảo ảnh bị phá thì đâm trả một nhát' }, { id: 'chanThuc', ten: 'Chân Thực', mota: 'Ảo ảnh đánh thường 30% sát thương, chiêu bắt chước 25%' }],
    12: [{ id: 'phanThanA', ten: 'Phân Thân', mota: 'Giữ được 3 ảo ảnh, Tẩu Thoát hồi 6s', ap(u) { u.gt.chieu.p.hoi = [6]; } }, { id: 'nuCuoi', ten: 'Nụ Cười', mota: 'Ảo ảnh nổ trúng địch thì S4 hồi nhanh hơn 8s' }, { id: 'thoatHiem', ten: 'Đổi Mạng', mota: 'Đòn chí tử: đổi mạng với một ảo ảnh, còn 10% máu (1 lần mỗi hiệp)' }],
  },
  lenh: { ten: 'Màn ảo thuật!', hinh: '🎩', chieu: 's3', mota: 'Thả ảo ảnh hoặc đổi chỗ ngay' },
  may: { loi: ['canBang', 'thaDieu', 'rinhRap'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [0, 2], 9: [0, 1], 12: [0, 2] } },
  /** Gặp Alice: thấy hộp sọc tím thì đừng đánh vào, lùi ra; sắp hết giờ mà mình đeo ruy băng thì lướt đi. Đèn sân khấu bật thì lùi. Máy càng dễ càng hay đánh nhầm hộp */
  gap(tran, u, d, m, y, di) {
    if (u.gay && u.gay.ten !== 'danh') return; const n = d.nho;
    if (d.hopKin) {
      if (m.hopG !== d.gay) { m.hopG = d.gay; m.hopNham = tran.rnd() < Math.min(0.8, m.vung * 1.8); } if (m.hopNham && kc(u, d) < 5) return; delete y.chieu; y.danh = false; Object.assign(y, di(tran, u, d, m, { cuLy: 4.5, vong: m.vong }));
      if (n.van !== undefined && u.nho.alDau > tran.t && d.gay?.pha === 'hop' && d.gay.t > d.gay.c.trong - 0.35) { const k = ['p', 's3', 's2', 's1'].find(q => u.gt.chieu[q]?.luotDi && tran.dungDuoc(u, q)); if (k) { y.chieu = k; y.ngamDat = huongThoat(tran, u, d, 4); } } return;
    }
    if (n.van > tran.t && kc(u, d) < 6 && d.mau > 0.2 * d.mauMax) Object.assign(y, di(tran, u, d, m, { cuLy: 6.8, vong: m.vong }));
  },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, cuLy: o => o.u.tang > 0 ? (o.mauU < 0.35 ? 7 : 4) : 5,
    chon(o) {
      const { u, d, k, co, tran, m } = o, n = u.nho, ds = cacAnh(tran, u), nguy = o.sat && k < 2.6, lo = xaMepSan(tran, u), loD = xaMepSan(tran, d);
      if (co('p') && ds.length && (nguy || (dangRaChieu(o) && k < 3.6)) && ds.some(v => kc(v, d) > k + 1.5)) return 'p';
if (co('s4') && !o.rinh) { const t = n.tiet; if (t === 'thoat' && (o.sat || o.mauU < 0.3)) return 's4'; if (t === 'hop' && (dangRaChieu(o) || (o.sat && k < 2.8 && o.thay) || o.ketD || (o.mauD < 0.6 && (o.hoiD('s3') > 0.4 || o.hoiD('s2') > 0.4)))) return 's4'; if (t === 'van' && ds.length && o.mauU > 0.4 && k < 8) return 's4'; }
      if (co('s3')) { if (n.nao >= 50) { if (k < 7 && (lo + 1.2 < loD || (nguy && k < 2) || o.mauD < 0.4)) return 's3'; } else if (!ds.some(v => !v.phu)) { o.y.ngamDat = o.sat && k < 4 ? huongThoat(tran, u, d, 2) : o.h + 1.4 * m.vong; return 's3'; } }
      if (co('s2') && o.nhin) { if (nguy && o.lui > 1.5 && n.nao >= 25) { o.y.ngamDat = huongThoat(tran, u, d, 4); return 's2'; } if (o.mep < 3.8 && !o.truocKhien && (tuSauLung(o.h, d.g) || o.ketD || o.mauD < 0.3 || (n.nao >= 25 && !o.sat))) return 's2'; }
      if (o.lai('s1') && (o.mauD < 0.35 || !o.sat) && k > 2.5 && o.mauU > 0.4) return 's1'; if (co('s1') && o.nhin && k < 6.7 && !(n.nao >= 38 && n.nao < 65 && u.hoi.s3 < 3 && lo + 1.2 < loD && o.mauD > 0.3)) return 's1'; return null;             // gần đủ 50 mà địch đứng chỗ tốt hơn thì để dành cho màn đổi chỗ
    },
  }),
};
