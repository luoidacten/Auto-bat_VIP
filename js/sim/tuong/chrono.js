// CHRONO & NEO, một tướng hai dạng. Luật theo THAY_DOI_1.md mục 3.2. Chrono bắn chậm, đau, xuyên giáp; Neo bắn nhanh, nhẹ, chạy nhanh. Mỗi dạng một băng đạn riêng, băng cất đi không tự nạp.
import { DT } from '../data.js';
import { goc, kc, diem, xoayToi, lechGoc } from '../toan.js';
import { hetDa, bac, vung, noTron, nem, truot, huongLuot, trongSan, hen } from '../chieuchung.js';
import { matDan, themDan, buocBang, hetDan } from '../bangdan.js';
import { taoAnh, doiCho } from '../aoanh.js';
import { nghiChung, huongThoat } from '../maychung.js';
const neo = u => u.dang === 'neo', MOC = [1, 3, 6, 9, 12, 15, 18], VIEN = { chrono: [5, 5, 6, 7, 8, 9, 10], neo: [12, 12, 14, 14, 16, 18, 20] };
/** Số viên một băng theo cấp tướng */
const soVien = (u, ai) => VIEN[ai][MOC.findLastIndex(m => u.cap >= m)] + (u.n.coDoi ? (ai === 'neo' ? 2 : 1) : 0);
const BO = {
  chrono: {
    s1: { kieu: 'dongNang', ten: 'Đạn Đồng Nặng', phim: 'Q', hoi: bac(7, 5), mana: 45, tung: 0.24, dai: 8, rong: 0.24, tocDan: 19, day: 1.5, st: bac(90, 250), smvl: 0.8, thu: 0.22 },
    s2: { kieu: 'lienXa', ten: 'Liên Xạ', phim: 'E', hoi: bac(13, 10), mana: 55, tung: 1.2, xaHet: 0.5, xa: 12, tocDan: 30, st: bac(10, 26), smvl: 0.45, thu: 0.12, di: 0.7, liLuc: true, tuThan: true },
    s3: { kieu: 'buocNang', ten: 'Bước Nặng', phim: 'F', luotDi: true, hoi: bac(12, 8), mana: 45, tung: 0.03, dai: 3.5, theoCap: { dai: bac(2.5, 3.5), giay: bac(2, 3.5) }, giay: 3.5, thu: 0.08, tuThan: true, st: bac(0, 0) },
  },
  neo: {
    s1: { kieu: 'haiVien', ten: 'Song Quang', phim: 'Q', hoi: bac(7, 5), mana: 45, tung: 0.1, dai: 7, rong: 0.16, tocDan: 24, st: bac(75, 205), smvl: 0.65, thu: 0.12, di: 0.5 },
    s2: { kieu: 'muaDanN', ten: 'Mưa Đạn', phim: 'E', hoi: bac(13, 10), mana: 55, tung: 0.12, tam: 8, goc: 40, so: bac(7, 10), st: bac(90, 250), smvl: 0.8, thu: 0.12, di: 0.6 },
    s3: { kieu: 'luotAnh', ten: 'Lướt Ảnh', phim: 'F', luotDi: true, hoi: bac(12, 8), mana: 45, tung: 0.02, dai: 6.5, theoCap: { dai: bac(5, 6.5) }, giay: 8, cho: 4, thu: 0.05, tuThan: true, st: bac(0, 0) },
  },
};
const VE_ANH = { kieu: 'veAnh', tung: 0.03, thu: 0.05, tuThan: true, di: 1 }, NO_CU = { kieu: 'noCu', tung: 0.05, thu: 0.05, tuThan: true, di: 1 }, DOI_SEN = { kieu: 'doiSen', tung: 0.02, thu: 0.04, tuThan: true, di: 1 };
/** Hai thế của chiêu cuối: [viên nặng, % SMVL], [viên nhẹ, % SMVL] theo cấp */
const SEN = { chrono: { nang: [45, 65, 85], nangSM: 0.16, nhe: [18, 27, 36], nheSM: 0.07, cuoi: [180, 270, 360], cuoiSM: 0.65 }, neo: { nang: [28, 42, 56], nangSM: 0.1, nhe: [25, 36, 47], nheSM: 0.09, cuoi: [130, 195, 260], cuoiSM: 0.5 } };
function boChieu(u, sang) { for (const k of ['s1', 's2', 's3']) { const c = u.gt.chieu[k] = { ...BO[sang || 'chrono'][k] }; for (const f in c.theoCap || {}) c[f] = c.theoCap[f][Math.max(0, u.capC[k] - 1)]; if (u.n.xuyenKhongC && k === 's3') c.dai *= 1.25; } }
/** Đổi thế: đổi bộ chiêu, băng đạn, nhịp bắn. Băng cất đi ngừng nạp, lần sau cầm lại nạp từ đầu */
function doiNguoiC(tr, u, sang) { const n = u.nho; u.bang.nap = 0; [u.bang, n.bangKia] = [n.bangKia, u.bang]; u.dang = sang; boChieu(u, sang); if (u.lai.s3?.c.kieu === 'noCu') delete u.lai.s3; tr.bao('chDoi', { u: u.ben, neo: !!sang }); }
const nam = (tr, u, o) => tr.banTen(u, { rong: 0.14, dai: u.cs.tam + (o.dich ? 5 : 0.5), ...o });
/** Một lần bóp cò. Neo bắn hai viên cách nhau 0,08 giây, viên sau không kích nội tại trang bị (cả hai tính là một lần đánh) */
function phat(tr, u, h, dich, he, laNeo) {
  const st = u.cs.smvl * he; if (!laNeo) return void nam(tr, u, { loai: 'thuong', hinh: 'danDongC', huong: h, st: st * 1.5, dich, toc: 19 }); nam(tr, u, { loai: 'thuong', hinh: 'danNeo', huong: h, st: st * 0.55, dich, toc: 27 });
  hen(tr, u, 0.08, t => { if (u.mau <= 0) return; const H = dich ? goc(u, dich) : h; nam(t, u, { loai: 'danPhu', hinh: 'danNeo', huong: H, st: 0, stVat: st * 0.55, dich, toc: 27, khiTrung(t2, _, d, p) { if (u.mu > 0) return; const chi = t2.rnd() < u.cs.chiMang, ca = t2.satThuong(u, d, st * 0.55 * (chi ? u.cs.satChi : 1), 'vl', { chieu: 'danh', huong: p.huong, chi }); if (ca && u.cs.hutMau) t2.hoiMau(u, ca * u.cs.hutMau, true); } }); t.bao('chBan', { u: u.ben, huong: H, neo: true }); });
}
/** Một vòng đạn quanh tâm p: mỗi địch chỉ ăn một viên của vòng này */
function vongDan(tr, u, p, { so, goc0, st, nang, dai = 9, day = 0, toc = 9 }) { const da = new Set(), ma = u.soChieu; for (let j = 0; j < so; j++) tr.banTen(u, { tu: p, loai: 's4', hinh: nang ? 'senDong' : 'senLam', huong: goc0 + j * 2 * Math.PI / so, toc, dai, rong: nang ? 0.24 : 0.15, xuyen: nang, st: 0, stVat: st, khiTrung(t, _, d, q) { if (da.has(d.ben)) return; da.add(d.ben); if (!t.satThuong(u, d, st, 'vl', { chieu: 's4', huong: q.huong, ma }) || !day) return; const D = u.nho.daySen ??= {}; if (t.t >= (D[d.ben] || 0)) { D[d.ben] = t.t + 1; t.day(d, q.huong, day, u); } } }); }
/** Một nhịp của Liên Hoa Thời Không, chạy nền nên vẫn đi lại và dùng S3 được */
function nhipSen(tr, u) {
  const n = u.nho, S = n.sen, i = S.i, T = SEN[S.neo ? 'neo' : 'chrono']; S.t += DT; u.no = Math.max(u.no, 0.1); if (S.neo) u.nhanh.push({ m: [0.1, 0.14, 0.18][i], t: 0.01 }); else u.cham.push({ m: 0.2, t: 0.02 });
  while (S.dot < S.tong && S.t >= S.dot * 0.5) {
    const k = S.dot++; if (u.choang > 0 || u.bay || u.bat || u.vang > 0) continue; const goc0 = S.g0 + k * 12 * Math.PI / 180, so = [8, 10, 12][i], ban = (p, he) => { vongDan(tr, u, p, { so, goc0, st: (T.nang[i] + T.nangSM * u.cs.smvl) * he, nang: true, day: S.neo ? 0 : 0.5 }); vongDan(tr, u, p, { so, goc0: goc0 + Math.PI / so, st: (T.nhe[i] + T.nheSM * u.cs.smvl) * he, nang: false }); tr.bao('chNhip', { u: u.ben, n: k, x: p.x, z: p.z, neo: S.neo, anh: he < 1 }); };
    ban({ x: u.x, z: u.z }, 1); if (S.anh && !S.anh.het) ban({ x: S.anh.x, z: S.anh.z }, 0.5);
  }
  if (S.t < S.dai) return; n.sen = null; delete u.lai.s4; if (S.anh) S.anh.het = 'tan'; const st = T.cuoi[i] + T.cuoiSM * u.cs.smvl; tr.bao('chNo', { u: u.ben, x: u.x, z: u.z, neo: S.neo });
  vongDan(tr, u, { x: u.x, z: u.z }, { so: S.neo ? [10, 15, 20][i] : 20, goc0: S.g0, st, nang: !S.neo, dai: 8, toc: 13 }); if (!S.neo) return void noTron(tr, u, u.x, u.z, 3, 0, { chieu: 's4', day: 3 });
  if (u.gay || u.choang > 0 || u.bay || u.bat || u.troi > 0) return; const d = tr.ganNhat?.(u, u) || tr.dich(u); u.gay = { ten: 's4', c: { kieu: 'tanHoa', dai: 3, thu: 0.05, di: 0 }, t: 0, pha: 'nhay', h: goc(d, u) };
}
export default {
  id: 'chrono',
  tap: [{ ten: 'Neo', hinh: '🔫', dang: neo, lam: (tr, u) => neo(u) || doiNguoiC(tr, u, 'neo') }, { ten: 'Chrono', hinh: '⏳', dang: u => !neo(u), lam: (tr, u) => neo(u) && doiNguoiC(tr, u, null) }],      // nút ở Đấu Tập
  so: {
    ten: 'Chrono & Neo', mau: 0x6ac0ff,
    chiso: { mau: [1400, 160], smvl: [59, 3.2], giap: [26, 3.8], khang: [30, 1.4], tocDanh: [0.68, 2.5], tocChay: 3.3, tam: 6, mana: [320, 40] },
    danh: { tung: 0.2, thu: 0.18, xa: true, tocDan: 19 }, noiTai: { ten: 'Hai Thời Đại' }, uuTien: ['s1', 's2', 's3'],
    chieu: { ...BO.neo, s4: { kieu: 'lienHoa', ten: 'Liên Hoa Thời Không', phim: 'R', hoi: [105, 90, 75], mana: 100, tung: 0.4, giay: [5, 5.5, 6], st: [45, 65, 85], smvl: 0.16, thu: 0.1, tuThan: true, di: 0.8, liLuc: true }, p: { kieu: 'chuyenTheC', ten: 'Chuyển Thế', phim: 'Shift', hoi: [4], mana: 0, tung: 0.03, r: 2.5, day: 1.5, thu: 0.05, tuThan: true, di: 0.9 } },
  },
  tn(u) { const c = neo(u) ? u.nho.bangKia : u.bang, e = neo(u) ? u.bang : u.nho.bangKia; return c && e ? [{ n: c.n, max: c.max, mau: neo(u) ? '#8a6a3a' : '#e0a04a' }, { n: Math.ceil(e.n / 2), max: Math.ceil(e.max / 2), mau: neo(u) ? '#6ac0ff' : '#3a6a8a' }] : []; },
  duocDanh: (tr, u) => !u.nho.sen && !hetDan(u),
  duoc(tr, u, k) { if (u.nho.sen) return k === 's3'; if (k === 's2' && !neo(u)) return !hetDan(u) && danhDau(tr, u).length > 0; return true; },
  dau(u) {
    const t = u.n.hoiNhip ? 0.8 : 1, n = u.nho, bang = (max, giay) => ({ n: max, max, giay, nap: 0, le: false }); Object.assign(n, { td0: u.cs.tocDanh, vet: [], moc: 0, giap: 0, giapP: 0, anh: null, doiLuc: 0, sen: null, senLuc: 0, tonLuc: 0 });
    n.bangKia = bang(soVien(u, 'chrono'), 2.2 * t); u.bang = bang(soVien(u, 'neo'), 1.4 * t); u.dang = 'neo'; boChieu(u, 'neo'); if (u.n.tuDoC) u.gt.chieu.p.hoi = [2];
  },
  banDanh(tr, u, g, d) { const h = g.khoa ? goc(u, d) : u.g, dich = g.khoa && !(d.tang > 0) ? d : null, N = neo(u); u.g = h; phat(tr, u, h, dich, 1, N); if (u.n.nghichLyC) phat(tr, u, h + 0.06, dich, 0.3, !N); tr.bao('chBan', { u: u.ben, huong: h, neo: N }); matDan(tr, u, N ? Math.min(2, u.bang.n) : 1); },
  /** Luca mặc bộ này thì lấy đúng dạng nạn nhân đang cầm */
  nhuDang(tr, u, d) { if (d.dang !== 'neo') doiNguoiC(tr, u, null); },
  noi: {
    buoc(tr, u) {
      const n = u.nho, N = neo(u); buocBang(tr, u); u.cs.tocDanh = Math.min(3, n.td0 * (N ? 1.2 : 0.75)); if (N) u.nhanh.push({ m: 0.08, t: 0.01 });
      if ((n.moc -= DT) <= 0) { n.moc = 0.1; n.vet.push({ x: u.x, z: u.z, mau: u.mau }); if (n.vet.length > 31) n.vet.shift(); }
      if (n.anh?.het) { n.anh = null; if (u.lai.s3?.c.kieu === 'veAnh') delete u.lai.s3; } if (n.anh && !u.lai.s3 && tr.t >= n.doiLuc && u.gay?.ten !== 's3') tr.moLai(u, 's3', Math.max(0.1, n.anh.song - n.anh.t), VE_ANH);
      if (n.sen) nhipSen(tr, u); if (n.sen?.anh && !u.lai.s4 && tr.t >= n.senLuc && u.gay?.ten !== 's4') tr.moLai(u, 's4', Math.max(0.1, n.sen.dai - n.sen.t), DOI_SEN);
    },
    nhan: (tr, u, d, { loai }) => { if (loai !== 'vl' || neo(u)) return 1; const g = d.cs.giap; return g > 0 ? (100 + g) / (100 + g * 0.8) : 1; },
    giam: (tr, u) => (u.nho.giap > tr.t ? 0.7 : 1) * (u.nho.giapP > tr.t ? 0.75 : 1) * (u.nho.sen && !u.nho.sen.neo ? 0.8 : 1) * (u.n.giaoThoaC && u.gay?.c?.kieu === 'lienXa' && u.gay.pha !== 'thu' ? 0.6 : 1),
    chet(tr, u) { if (!u.n.vongLap || u.nhoTran.vongLap) return false; u.nhoTran.vongLap = true; const V = u.nho.vet[0] || u, x = u.x, z = u.z, p = trongSan(tr, V); u.gay = null; u.bay = u.bat = null; u.quaMep = false; tr.giaiKC(u); u.dots = {}; u.mienST = 0.8; u.x = p.x; u.z = p.z; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; hen(tr, u, 0.02, () => { if (u.mau > 0) u.mau = Math.max(u.mau, 0.25 * u.mauMax); }); tr.bao('chLap', { u: u.ben, x, z, x1: u.x, z1: u.z }); return true; },
  },
  kieu: {
    dongNang(tr, u, g) { if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's1'); tr.banTen(u, { loai: 's1', hinh: 'danDongTo', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, xuyen: true, st: 0, stVat: st, khiTrung: (t, _, d, p) => { if (t.satThuong(u, d, st, 'vl', { chieu: 's1', huong: p.huong, ma: p.ma })) t.day(d, p.huong, c.day, u); } }); tr.bao('chBan', { u: u.ben, huong: u.g, to: true }); tr.thuChieu(u, g); },
    haiVien(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's1') / 2, dich = d.mau > 0 && !(d.vang > 0) && !(d.tang > 0) && tr.thay(u, d) && kc(u, d) < c.dai + 1 && Math.abs(lechGoc(goc(u, d), u.g)) < 0.7 ? d : null;
      for (const s of [-1, 1]) tr.banTen(u, { loai: 's1', hinh: 'danNeo', huong: u.g + s * 0.2, toc: c.tocDan, dai: c.dai + (dich ? 4 : 0), rong: c.rong, st: 0, stVat: st, khiBay(t, _, p) { if (dich && dich.mau > 0 && !(dich.vang > 0) && p.di > 0.8) p.huong = xoayToi(p.huong, goc(p, dich), 0.12); }, khiTrung: (t, _, e, p) => { if (t.satThuong(u, e, st, 'vl', { chieu: 's1', huong: p.huong, ma: p.ma })) t.lamCham(e, 0.3, 1); } }); tr.bao('chBan', { u: u.ben, huong: u.g, neo: true }); tr.thuChieu(u, g);
    },
    /** Liên Xạ: đánh dấu mọi địch trong 12 đv, ngắm 1,2 giây rồi xả hết băng, đạn tự tìm người có dấu; ra sau cột là thoát */
    lienXa(tr, u, g, y, d) {
      const c = g.c; if (g.pha === 'thu') return; u.mienKC = Math.max(u.mienKC, 0.05); u.khongDay = true;
      if (!g.dau) { g.dau = danhDau(tr, u); u.bang.nap = 0; g.dem = u.bang.n; tr.bao('chNgam', { u: u.ben, giay: c.tung, n: g.dem, xa: c.xa, dau: g.dau.map(e => e.cs ? { nguoi: e.ben } : { vat: e.id }) }); for (const e of g.dau) if (e.cs) e.nho.chNham = tr.t + c.tung + c.xaHet; }
      const con = g.dau.filter(e => e.mau > 0 && !e.het), dau = con[0] || d; u.g = xoayToi(u.g, goc(u, dau), 7 * DT);
      if (u.n.giaoThoaC && y.chieu === 's2' && !g.keo && g.t > 0.15) { g.keo = true; tr.bao('chieu', { u: u.ben, ten: 's2', lai: true }); tr.bao('chKeo', { u: u.ben, x: u.x, z: u.z, r: 6 }); for (const e of tr.dichs(u)) if (e.mau > 0 && !(e.vang > 0) && kc(u, e) <= 6) nem(tr, u, e, goc(e, u), Math.max(0.05, kc(u, e) - 1.7), { giay: 0.26 }); }
      if (g.pha === 'tung') { if (g.t < c.tung) return; g.pha = 'xa'; g.t = 0; g.n = 0; g.st = tr.stChieu(u, 's2'); }
      while (g.n < g.dem && g.t >= g.n * c.xaHet / g.dem) {                              // chia lần lượt cho các dấu còn sống, tướng đứng trước vật triệu hồi
        const e = con[g.n % Math.max(1, con.length)] || null, st = g.st; g.n++; matDan(tr, u); u.bang.nap = 0; const h = e ? goc(u, e) : u.g; tr.bao('chTich', { u: u.ben, huong: h, n: g.dem - g.n });
        tr.banTen(u, { loai: 's2', hinh: 'danDongC', huong: h + (tr.rnd() - 0.5) * 0.12, dich: e, toc: c.tocDan, dai: 40, rong: 0.2, st: 0, stVat: st, khiTrung: (t, _, q, p) => { if (t.satThuong(u, q, st, 'vl', { chieu: 's2', huong: p.huong, ma: p.ma }) && u.n.quaKhu) t.dot(u, q, 'chLua', 16 + 3 * u.cap, 2.5, 'vl'); } });
      }
      if (g.n >= g.dem) tr.thuChieu(u, g);
    },
    muaDanN(tr, u, g, y) {
      const c = g.c, so = c.so[Math.max(0, u.capC.s2 - 1)]; if (hetDa(g)) { g.pha = 'mua'; g.t = 0; g.n = 0; g.ma = u.soChieu; } if (g.pha !== 'mua') return; if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 3 * DT);
      while (g.n < so && g.t >= g.n * 0.42 / so) { g.n++; const H = vung(u, { tam: c.tam, goc: c.goc }), st = tr.stChieu(u, 's2') / so; tr.bao('chMua', { u: u.ben, huong: u.g, tam: c.tam, goc: c.goc }); for (const d of tr.quetTrung(u, H, st) || []) tr.satThuong(u, d, st, 'vl', { chieu: 's2', huong: goc(u, d), ma: g.ma, khienHe: 1.5 }); } if (g.n >= so) tr.thuChieu(u, g);
    },
    buocNang(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'nhay'; g.t = 0; g.h = huongLuot(u, y); g.cu = { x: u.x, z: u.z }; u.nho.giap = tr.t + c.giay; themDan(tr, u); tr.bao('chBuoc', { u: u.ben, x: u.x, z: u.z, huong: g.h }); }
      if (g.pha === 'nhay' && truot(tr, u, g, g.h, c.dai, 0.22)) { tr.thuChieu(u, g); if (u.n.vuNo) { u.nho.oNo = g.cu; tr.bao('chHen', { u: u.ben, x: g.cu.x, z: g.cu.z, r: 2.2, giay: 2.5 }); tr.moLai(u, 's3', 2.5, NO_CU); } }
    },
    noCu(tr, u, g) { if (!hetDa(g)) return; const p = u.nho.oNo; tr.thuChieu(u, g); if (!p) return; u.nho.oNo = null; tr.bao('chNoCu', { u: u.ben, x: p.x, z: p.z, r: 2.2 }); noTron(tr, u, p.x, p.z, 2.2, 50 + 8 * u.cap + 0.4 * u.cs.smvl, { loai: 'vl', chieu: 's3', day: 2 }); },
    luotAnh(tr, u, g, y) {
      const c = g.c, n = u.nho; if (hetDa(g)) {
        g.pha = 'nhay'; g.t = 0; g.h = huongLuot(u, y); u.hoi.s3 += c.cho; themDan(tr, u); tr.bao('chLuot', { u: u.ben, x: u.x, z: u.z, huong: g.h, dai: c.dai }); if (n.anh) n.anh.het = 'tan';
        n.anh = taoAnh(tr, u, { kieu: 'dung', song: c.giay, mauMax: 0, dangAnh: 'neo', tamDanh: 6, cuLy: 5, chem: (t, v, e) => { for (const s of [-1, 1]) t.banTen(u, { tu: v, loai: 'anhBan', hinh: 'danNeo', huong: goc(v, e) + s * 0.03, toc: 25, dai: 8, rong: 0.12, st: u.cs.smvl * 0.25 * 0.55, loaiST: 'vl', chieu: 'mon' }); } }); n.doiLuc = tr.t + 0.24 + 0.3;
      } if (g.pha === 'nhay' && truot(tr, u, g, g.h, c.dai, 0.24)) tr.thuChieu(u, g);
    },
    veAnh(tr, u, g) {
      if (!hetDa(g)) return; const n = u.nho, A = n.anh; tr.thuChieu(u, g); if (!A || A.het) return; const cu = { x: u.x, z: u.z }; if (!doiCho(tr, u, A)) return; n.doiLuc = tr.t + 2; u.nhanh.push({ m: 0.25, t: 1.5 }); tr.tangTocDanh(u, 'chVe', 0.25, 1.5); tr.bao('chVe', { u: u.ben, x: cu.x, z: cu.z, x1: u.x, z1: u.z });
      if (u.n.nghichAnhC) noTron(tr, u, u.x, u.z, 2, 0, { chieu: 'mon', sau: d => { if (tr.t >= (d.nho.chNghich || 0)) { d.nho.chNghich = tr.t + 6; tr.choang(d, 0.6); } } }); if (u.n.sinhTon && tr.t >= n.tonLuc) { const m = n.vet.at(-20) || n.vet[0]; if (m && m.mau > u.mau) { n.tonLuc = tr.t + 6; tr.hoiMau(u, 0.4 * (m.mau - u.mau)); } }
    },
    /** Thế đang cầm lúc bấm quyết định dạng: Chrono giữ đất, Neo cơ động với Ảnh Chiếu */
    lienHoa(tr, u, g) {
      if (!hetDa(g)) return; const N = neo(u), i = Math.max(0, u.capC.s4 - 1), dai = g.c.giay[i]; const S = u.nho.sen = { neo: N, i, t: 0, dot: 0, tong: 10 + i, dai, g0: u.g, anh: null }; tr.bao('chSen', { u: u.ben, giay: dai, neo: N });
      if (N) { S.anh = taoAnh(tr, u, { kieu: 'dung', song: dai + 0.2, mauMax: 0, dangAnh: 'neo', chieu4: true, tamDanh: 0 }); u.nho.senLuc = tr.t + 0.6; }
      const lung = tr.themVat({ loai: 'lungSen', cua: 'chrono', dangAnh: N ? null : 'neo', u: u.ben, x: u.x, z: u.z, g: u.g + Math.PI, r: 0.3, song: dai + 0.1, dat: false, vx: 0, vz: 0, buoc(t, v) { if (u.nho.sen !== S || u.mau <= 0) return void (v.het = 'tan'); v.g = u.g + Math.PI; v.x = u.x + Math.sin(v.g) * 0.42; v.z = u.z + Math.cos(v.g) * 0.42; v.vx = u.vx; v.vz = u.vz; if (S.t % 0.5 < DT) v.chem = t.t; } }); lung.g = u.g + Math.PI; tr.thuChieu(u, g);
    },
    doiSen(tr, u, g) { if (!hetDa(g)) return; const n = u.nho, A = n.sen?.anh; tr.thuChieu(u, g); if (!A || A.het) return; const cu = { x: u.x, z: u.z }; if (!doiCho(tr, u, A)) return; n.senLuc = tr.t + 1.5; tr.bao('chVe', { u: u.ben, x: cu.x, z: cu.z, x1: u.x, z1: u.z, sen: true }); },
    tanHoa(tr, u, g) { if (g.pha === 'nhay' && truot(tr, u, g, g.h, g.c.dai, 0.22)) tr.thuChieu(u, g); },
    chuyenTheC(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, sang = neo(u) ? null : 'neo'; doiNguoiC(tr, u, sang); if (u.n.dongBo) { themDan(tr, u); u.nho.bangKia.n = u.nho.bangKia.max; } else if (u.n.tuDoC) themDan(tr, u, 1); u.hoi.danh = Math.min(u.hoi.danh, 0.1);
      if (sang) u.nhanh.push({ m: 0.4, t: 1.5 }); else { u.nho.giapP = tr.t + 1; noTron(tr, u, u.x, u.z, c.r, 0, { chieu: 'mon', day: c.day }); } tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'coDoi', ten: 'Cò Đôi', mota: 'Băng Chrono thêm 1 viên, băng Neo thêm 2 viên' }, { id: 'hoiNhip', ten: 'Hồi Nhịp', mota: 'Nạp nhanh hơn 25%' }, { id: 'xuyenKhongC', ten: 'Xuyên Không', mota: 'S3 xa hơn 25%' }],
    6: [{ id: 'quaKhu', ten: 'Quá Khứ', mota: 'Liên Xạ gây thiêu' }, { id: 'nghichAnhC', ten: 'Nghịch Ảnh', mota: 'Đổi chỗ bằng S3 thì choáng 0.6s quanh 2 đv (mỗi địch 6s)' }, { id: 'dongBo', ten: 'Đồng Bộ', mota: 'P nạp đầy cả hai băng' }],
    9: [{ id: 'vuNo', ten: 'Vụ Nổ', mota: 'S3 của Chrono: bấm lại trong 2.5s thì chỗ cũ nổ, đẩy 2 đv' }, { id: 'sinhTon', ten: 'Sinh Tồn', mota: 'Đổi chỗ với ảo ảnh hồi 40% máu mất trong 2s (mỗi 6s)' }, { id: 'tuDoC', ten: 'Tự Do', mota: 'P hồi 2s, nạp ngay 1 viên' }],
    12: [{ id: 'nghichLyC', ten: 'Nghịch Lý', mota: 'Mỗi phát bắn cả hai loại, đạn phụ mạnh 30%' }, { id: 'vongLap', ten: 'Vòng Lặp', mota: 'Đòn chí tử thì tua về 3s trước với 25% máu (1 lần mỗi trận)' }, { id: 'giaoThoaC', ten: 'Giao Thoa', mota: 'Trong Liên Xạ giảm 40% sát thương; bấm lại S2 kéo địch trong 6 đv về trước nòng' }],
  },
  lenh: { ten: 'Đổi người!', hinh: '⌛', chieu: 'p', mota: 'Chrono và Neo đổi chỗ cầm súng' },
  may: { loi: ['canBang', 'thaDieu', 'laoVao'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 1], 6: [2, 0], 9: [0, 2], 12: [0, 1] } },
  /** Gặp Chrono & Neo: dính dấu ngắm cam thì ra sau cột; sen cam thì lùi, sen lam thì đứng ngoài khoảng giữa hai bông */
  gap(tran, u, d, m, y, di) {
    if (u.gay && u.gay.ten !== 'danh') return; const S = d.nho.sen, k = kc(u, d);
    if (u.nho.chNham > tran.t && d.gay?.c?.kieu === 'lienXa') { const C = tran.san.cot.map(c => { const h = goc(d, c); return { ...diem(c, h, c.r + u.r + 0.25), r: c.r }; }).filter(p => kc(p, u) < 4.2 && Math.abs(p.x) < tran.bien.w - 0.4 && Math.abs(p.z) < tran.bien.h - 0.4).sort((a, b) => kc(a, u) - kc(b, u))[0]; if (C) return void Object.assign(y, di(tran, u, d, m, { cuLy: k, toi: C })); }
    if (S && !S.neo && !(d.mau < 0.15 * d.mauMax) && k < 7.5) return void Object.assign(y, di(tran, u, d, m, { cuLy: 8.5 }));
    if (S?.neo && S.anh && !S.anh.het && k > 2.2) { const A = S.anh, h = goc(A, d), L = kc(A, d), q = (u.x - A.x) * Math.sin(h) + (u.z - A.z) * Math.cos(h); if (q > 0 && q < L && L > 2) { const s = lechGoc(goc(A, u), h) >= 0 ? 1 : -1; Object.assign(y, di(tran, u, d, m, { cuLy: k, toi: trongSan(tran, diem(u, h + s * Math.PI / 2, 2), 0.6) })); } }
  },
  nghi: nghiChung({
    vong: true, neKhien: 3.8, cuLy: o => { const S = o.u.nho.sen; return S ? (S.neo ? 4.6 : o.mauU < 0.3 ? 4 : 2.4) : neo(o.u) ? 4.9 : 5.7; },
    toi(o) { const S = o.u.nho.sen; if (!S?.neo || !S.anh || S.anh.het || o.k < 2.8) return null; return trongSan(o.tran, diem(o.d, goc(S.anh, o.d), 3.6), 0.7); },             // đứng bên kia để địch kẹt giữa hai bông sen
    giua: o => o.u.n.giaoThoaC && o.u.gay?.c?.kieu === 'lienXa' && !o.u.gay.keo && o.u.gay.t > 0.75 && o.k < 6 && o.k > 2.6 ? { chieu: 's2' } : {},
    chon(o) {
      const { u, d, k, co, tran, m } = o, n = u.nho, N = neo(u), b = u.bang, kia = n.bangKia, het = b.n <= 0 || b.nap > 0, nguy = o.sat && k < 2.5, canD = !d.gt.danh.xa;
      if (o.lai('s4') && n.sen?.anh && k < 2.5 && kc(n.sen.anh, d) > k + 1.2) return 's4'; if (o.lai('s3')) { const K = u.lai.s3.c.kieu; if (K === 'veAnh' && n.anh && (nguy || (o.mauU < 0.35 && k < 4)) && kc(n.anh, d) > k + 1.5) return 's3'; if (K === 'noCu' && n.oNo && kc(n.oNo, d) < 2) return 's3'; }
      if (n.sen) { if (co('s3') && nguy && N) { o.y.ngamDat = huongThoat(tran, u, d, 5); return 's3'; } return null; }
      const muonChrono = canD || k < 3.4 || (tran.san.vuc && Math.max(Math.abs(d.x) / tran.bien.w, Math.abs(d.z) / tran.bien.h) > 0.78);                       // dạng nào cho chiêu cuối
      if (co('s4') && k < 5 && !o.rinh && (o.mauD < 0.7 || o.mauU < 0.55 || o.ketD)) { if (muonChrono !== N) return 's4'; if (co('p')) return 'p'; if (o.mauU < 0.3 || o.mauD < 0.35) return 's4'; }
      if (co('p') && ((het && kia.n > kia.max * 0.4) || (N && nguy && k < 2.5 + d.r && !d.khongDay))) return 'p';
      if (co('p') && N && u.hoi.s2 <= 0.1 && kia.n >= 4 && k > 3.6 && k < 10 && o.nhin && !o.sat && u.mana > 60) { m.loLX = tran.t + 1; return 'p'; }
      if (co('s3') && nguy && o.lui > 1) { o.y.ngamDat = huongThoat(tran, u, d, N ? 5 : 2.5); return 's3'; }
      if (!N && co('s2') && o.nhin && b.n >= 4 && (k > 3.2 || o.ketD) && k < 11.5 && (o.ketD || o.chamD || m.loLX > tran.t || o.so < 0.06)) return 's2';
      if (co('s1') && o.nhin && k < (N ? 6.8 : 7.4) && !o.truocKhien) return 's1'; if (N && co('s2') && o.nhin && !o.truocKhien && k < 6.8) return 's2'; if (co('s3') && !N && het && k > 3) { o.y.ngamDat = o.h + 1.57 * m.vong; return 's3'; } return null;
    },
  }),
};
/** Mọi địch và vật triệu hồi của địch thấy được trong 12 đv, tối đa 6, tướng đứng trước */
function danhDau(tr, u) { const xa = BO.chrono.s2.xa; return [...tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && kc(u, d) <= xa && tr.thay(u, d)), ...tr.vat.filter(v => v.mauMax && (v.u - u.ben) % 2 && !v.het && !v.dia && kc(u, v) <= xa)].slice(0, 6); }
