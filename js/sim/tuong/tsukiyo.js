// TSUKIYO, nhẫn giả ba nhánh. Luật theo DOT_3.md mục 6 (bản THAY_DOI_2: chọn nhẫn đạo riêng cho từng chiêu, 81 cách ghép).
import { DT, TUONG } from '../data.js';
import { VAI_TUONG } from '../vaitro.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, vung, bac, noTron, luotQua, hien, trongSan, diemNgam, baoVung, vungCham } from '../chieuchung.js';
import { dongDoi, laoDen } from '../dongdoi.js';
import { nghiChung, huongThoat, xaTuong } from '../maychung.js';
const PHAI = {
  kyThuat: { ten: 'Kỹ Thuật', hinh: '🔮', mau: '#b07aff', mota: 'Phép, giữ xa. Hai chiêu tím trở lên: phi tiêu và nhát chém thêm sát thương phép.', chieu: {
    s1: { kieu: 'hoaCau', ten: 'Hỏa Cầu', phim: 'Q', loai: 'phep', hoi: bac(8, 6), mana: 35, tung: 0.2, dai: 7.5, rong: 0.35, tocDan: 13, vungR: 2.5, st: bac(80, 220), smpt: 0.6, thu: 0.18 },
    s2: { kieu: 'bayTroi', ten: 'Bẫy Trói', phim: 'E', loai: 'phep', luotDi: true, hoi: bac(11, 8), mana: 40, tung: 0.08, lui: 3.5, giay: 1.2, st: bac(60, 180), smpt: 0.5, thu: 0.12 },
    s3: { kieu: 'theThanT', ten: 'Thế Thân', phim: 'F', hoi: bac(15, 11), mana: 40, tung: 0.04, giay: 2, xa: 6, thu: 0.05, tuThan: true, di: 1 },
    s4: { kieu: 'hacNguyet', ten: 'Hắc Nguyệt', phim: 'R', loai: 'phep', hoi: [90, 75, 60], mana: 0, tung: 0.3, xa: 7, bao: 1.2, vungXa: 5, st: [550, 825, 1100], smpt: 1.65, choang: 1.2, mu: 2, thu: 0.2 } } },
  tatSat: { ten: 'Tất Sát', hinh: '⚔️', mau: '#ff5a6a', mota: 'Vật lý, dồn chết nhanh. Hai chiêu đỏ trở lên: mỗi 4 giây một đòn ném ba phi tiêu.', chieu: {
    s1: { kieu: 'loanTieu', ten: 'Loạn Vũ Phi Tiêu', phim: 'Q', hoi: bac(8, 6), mana: 35, tung: 0.12, giay: 5, nhanh: 0.6, st: bac(20, 44), smvl: 0.08, so: 2, thu: 0.08, tuThan: true },
    s2: { kieu: 'tamTrong', ten: 'Tam Trọng Trảm', phim: 'E', hoi: bac(11, 8), mana: 40, tung: 0.1, giay: 5, thu: 0.06, st: bac(0, 0), tuThan: true, di: 0.7 },
    s3: { kieu: 'yenMac', ten: 'Yên Mạc', phim: 'F', hoi: bac(15, 11), mana: 40, tung: 0.08, giay: 4, vungR: 3.5, thu: 0.06, tuThan: true, di: 0.6 },
    s4: { kieu: 'huyenAnh', ten: 'Huyền Ảnh', phim: 'R', hoi: [90, 75, 60], mana: 0, tung: 0.3, giay: 6, theoCap: { giay: [6, 7, 8] }, them: 0.6, st: [0, 0, 0], thu: 0.1, tuThan: true } } },
  anThan: { ten: 'Ẩn Thân', hinh: '🌪️', mau: '#5fd6b0', mota: 'Cơ động, phá đạn. Hai chiêu xanh trở lên: mỗi 12 giây né một đòn thường.', chieu: {
    s1: { kieu: 'thuanTram', ten: 'Thuấn Trảm', phim: 'Q', luotDi: true, luot: 3, hoi: bac(8, 6), mana: 25, tung: 0.06, dai: 4.5, rong: 0.5, toc: 30, st: bac(60, 180), smvl: 0.6, thu: 0.12 },
    s2: { kieu: 'songNhan', ten: 'Song Nhận', phim: 'E', hoi: bac(11, 8), mana: 40, tung: 0.14, tam: 3, goc: 80, st: bac(50, 150), smvl: 0.45, thu: 0.16 },
    s3: { kieu: 'phanPhao', ten: 'Phản Pháo', phim: 'F', hoi: bac(15, 11), mana: 40, tung: 0.03, giay: 1.5, giam: 0.6, theoCap: { giam: bac(0.6, 0.8) }, choang: 0.8, di: 0.6, thu: 0.08, tuThan: true },
    s4: { kieu: 'songAnh', ten: 'Song Ảnh', phim: 'R', hoi: [90, 75, 60], mana: 0, tung: 0.3, giay: 12, so: [1, 1, 2], phan: 0.5, st: [0, 0, 0], thu: 0.1, tuThan: true } } },
};
export const THU_TU = Object.keys(PHAI), O_PHAI = ['s1', 's2', 's3', 's4'];
/** 'kyThuat' = cả bốn chiêu một màu; 'kyThuat,tatSat,anThan,kyThuat,s2' = từng chiêu, phần thứ năm là chiêu mà Vô Song đổi */
export const tachPhai = p => { const a = String(p || '').split(','), v = i => PHAI[a[i]] ? a[i] : PHAI[a[0]] ? a[0] : 'kyThuat'; return O_PHAI.map((_, i) => v(a.length > 1 ? i : 0)); };
const vsO = p => { const k = String(p || '').split(',')[4]; return O_PHAI.includes(k) ? k : 's1'; };
export const phaiO = (u, k) => tachPhai(u.phai)[O_PHAI.indexOf(k)] || null;
/** Mỗi màu có mấy chiêu, và màu chính (nhiều nhất) */
export const demPhai = p => { const d = { kyThuat: 0, tatSat: 0, anThan: 0 }; for (const x of tachPhai(p)) d[x]++; return d; };
export const phaiChinh = u => { const t = tachPhai(u.phai), d = demPhai(u.phai); return t.reduce((a, b) => d[b] > d[a] ? b : a); };
export const thuongPhai = p => { const d = demPhai(p), ba = THU_TU.every(k => d[k]); return [...THU_TU.filter(k => d[k] > 1).map(k => ({ k, n: d[k] === 4 ? 2 : 1 })), ...(ba ? [{ k: 'toan', n: 1 }] : [])]; };
/** Lắp chiêu của nhẫn đạo p vào ô k, tính luôn các nhánh có đổi số */
function lap(u, k, p) {
  const c = structuredClone(PHAI[p].chieu[k]); if (u.n.lanToaT && k === 's1') { if (c.vungR) c.vungR *= 1.25; if (c.so) c.so = 3; if (c.luot) c.dai *= 1.25; }
  if (k === 's4') { if (u.n.thuanNiem) { if (c.bao) c.bao *= 0.6; else c.hoi = c.hoi.map(x => x * 0.8); } if (u.n.duAm) { if (p === 'tatSat') c.theoCap.giay = c.theoCap.giay.map(x => x + 2); if (p === 'anThan') c.giay += 2; } }
  if (c.theoCap && u.capC?.[k]) for (const q in c.theoCap) { const a = c.theoCap[q]; c[q] = a[Math.min(a.length, u.capC[k]) - 1]; } u.gt.chieu[k] = c; if (k === 's1') { if (c.luot) u.luot.s1 = { n: u.hoi.s1 > 0 ? 2 : 3, max: 3, t: u.hoi.s1 || 0, nghi: 0 }; else delete u.luot.s1; }
}
function vaoPhai(u, phai) { u.phai = phai || 'kyThuat'; const t = tachPhai(u.phai); O_PHAI.forEach((k, i) => lap(u, k, t[i])); }
const xong3 = (tr, u) => { const n = u.nho; if (u.n.batDietT) tr.hoiMau(u, 0.08 * u.mauMax); if (u.n.hauThu) n.hau = true; };
const bonus = (u, k) => { const d = u.nho.dem?.[k] || 0; return d === 4 ? 2 : d > 1 ? 1 : 0; };
const tieuBay = (tr, u, d, st, tre, i) => tr.themVat({ loai: 'hen', u: u.ben, x: d.x, z: d.z, song: tre, dat: false, tan(t) { if (d.mau <= 0 || d.vang > 0) return; t.bao('tsTieu', { u: u.ben, i }); t.satThuong(u, d, st, 'vl', { chieu: 's1', huong: goc(u, d) }); } });
const noHoa = (u, c, st) => ({ r: c.vungR, st, loai: 'phep', chieu: 's1', sau: (t, _, d) => t.dot(u, d, 'hoaT', 8 + 2 * u.cap + 0.08 * u.cs.smpt, 3, 'phep') });
/** Bộ ghép mẫu cho máy, theo kiểu đối thủ */
const GHEP = { cham: 'kyThuat,kyThuat,anThan,kyThuat,s1', gion: 'tatSat,tatSat,tatSat,tatSat,s3', dan: 'anThan,tatSat,anThan,tatSat,s1', lao: 'anThan,kyThuat,kyThuat,kyThuat,s1' };
export default {
  id: 'tsukiyo', phai: PHAI, ghepPhai: true, vaoPhai: u => vaoPhai(u, u.phai),
  chuPhai: ['Nhẫn đạo từng chiêu', 'mỗi chiêu một màu, đổi được mỗi hiệp'],
  chonPhai(dich, so = Math.random()) { const v = VAI_TUONG[dich] || '', c = TUONG[dich]; if (so < 0.12) return Object.values(GHEP)[Math.floor(so * 33) % 4]; if (v === 'tank' || c?.chiso.tocChay < 3.35) return GHEP.cham; if (/^(xa|sat)/.test(v)) return v[0] === 's' && !c?.danh?.xa ? GHEP.lao : so < 0.55 ? GHEP.gion : GHEP.dan; return c?.danh?.xa ? so < 0.55 ? GHEP.dan : GHEP.gion : so < 0.65 ? GHEP.lao : GHEP.cham; },
  so: {
    ten: 'Tsukiyo', mau: 0x6b6bd6, nl: { ten: 'Nội Năng', mau: '#8a8aff' },
    chiso: { mau: [1450, 165], smvl: [58, 3.2], giap: [29, 3.7], khang: [31, 1.6], tocDanh: [0.72, 2.5], tocChay: 3.55, tam: 5, mana: [100, 0], hoiNL: 10, nlDau: 100 },
    danh: { tung: 0.18, thu: 0.2, xa: true, tocDan: 20 }, noiTai: { ten: 'Thích Ứng', gan: 0.2 }, uuTien: ['s1', 's2', 's3'], chieu: structuredClone(PHAI.kyThuat.chieu),
  },
  mauO: (u, k) => PHAI[phaiO(u, k)]?.mau,
  tn: u => [...tachPhai(u.phai).map(p => ({ n: 1, max: 1, mau: PHAI[p].mau })), ...(u.nho.tam > 0 ? [{ n: u.nho.tam, max: 3, mau: '#ff5a6a' }] : [])],
  dau(u) { Object.assign(u.nho, { tam: 0, tamHet: 0, loan: 0, nem: 0, loanMo: false, the: 0, phan: 0, huyen: 0, td0: u.cs.tocDanh, hau: false, dem: demPhai(u.phai), neLuc: 0, tsLuc: 0, cuoiP: null, toan: null, toc: 0, chuyen: vsO(u.phai) }); },
  noi: {
    buoc(tr, u) {
      const n = u.nho, d = tr.dich(u), v = u.gay?.ten === 'danh', c1 = u.gt.chieu.s1; if (!v) u.gt.danh.xa = kc(u, d) - d.r > 1.6 || !(d.mau > 0) || d.vang > 0; u.cs.tocDanh = Math.min(2.5, n.td0 * (n.loan > tr.t ? 1 + (c1.nhanh || 0.6) : 1));
      if (n.toc > tr.t) u.nhanh.push({ m: 0.35, t: 0.01 }); if (n.huyen > tr.t) u.nhanh.push({ m: 0.4, t: 0.01 }); if (n.tam > 0 && tr.t > n.tamHet) n.tam = 0;
      if (n.loanMo && tr.t >= n.loan) { n.loanMo = false; const so = Math.min(8, Math.floor(n.nem / 2)), st = n.stTieu; n.nem = 0; if (so && d.mau > 0 && !(d.vang > 0)) { tr.bao('tsXa', { u: u.ben, so }); for (let i = 0; i < so; i++) tr.banTen(u, { loai: 'tieuTim', hinh: 'tieuTs', huong: goc(u, d) + (i - (so - 1) / 2) * 0.22, dich: d, toc: 17, dai: 14, rong: 0.12, st, loaiST: 'vl', chieu: 's1' }); } }
      if (n.khoi && !n.khoi.het && kc(u, n.khoi) < n.khoi.r && !v && !(u.hienLuc > tr.t - 0.5)) { if (!(u.tang > 0)) tr.anThan(u, 0.12); else u.tang = 0.12; }
    },
    nhan: (tr, u, d, { phu }) => u.n.huyenThiet && !phu ? 1.12 : 1,
    congST: (tr, u, d, { chieu }) => u.nho.toan && u.nho.toan.k === chieu && u.nho.toan.het > tr.t ? 0.12 : 0,
    /** Toàn Giác: đủ ba màu mà dùng chiêu khác màu chiêu ngay trước trong 3 giây */
    dungChieu(tr, u, k) { const n = u.nho, p = phaiO(u, k); if (!p) return; const T = THU_TU.every(q => n.dem[q] > 0); if (T && n.cuoiP && n.cuoiP.p !== p && tr.t - n.cuoiP.t < 3) { n.toan = { k, het: tr.t + 2.5 }; u.mana = Math.min(u.manaMax, u.mana + 15); tr.bao('tsToan', { u: u.ben, phai: p }); } n.cuoiP = { p, t: tr.t }; },
    danh(tr, u, d, o) {
      const n = u.nho; if (!u.gt.danh.xa) o.st *= 1 + u.gt.noiTai.gan; if (n.hau) { n.hau = false; o.st *= 1.5; }
      if (n.tam > 0) { n.tam--; if (n.tam === 2) tr.lamCham(d, 0.4, 1.5); if (n.tam === 1) { let bo = 150 + 10 * u.cap; for (const q of d.khien) { const h = Math.min(q.v, bo); q.v -= h; bo -= h; } if (d.khien.some(q => q.v <= 0)) { d.khien = d.khien.filter(q => q.v > 0); tr.bao('voKhien', { u: d.ben }); } } if (n.tam === 0) { o.chi = true; o.themChi = Math.max(0, 2 - u.cs.satChi); } if (u.n.phaGiapT) o.boGiap = 0.3; tr.bao('tsTam', { u: u.ben, x: d.x, z: d.z, con: n.tam }); }
    },
    trungDanh(tr, u, d, ca) {
      const n = u.nho, c1 = u.gt.chieu.s1; u.mana = Math.min(u.manaMax, u.mana + 8); if (n.loan > tr.t && c1.so) for (let i = 0; i < c1.so; i++) { n.nem++; tieuBay(tr, u, d, n.stTieu, 0.07 + i * 0.07, i); }
      const B = bonus(u, 'tatSat'); if (B && tr.t >= n.tsLuc) { n.tsLuc = tr.t + 4; tr.bao('tsBa', { u: u.ben, x: d.x, z: d.z, xa: u.gt.danh.xa }); tr.themVat({ loai: 'hen', u: u.ben, x: d.x, z: d.z, song: 0.1, dat: false, tan(t) { if (d.mau > 0 && !(d.vang > 0)) t.satThuong(u, d, u.cs.smvl * 0.5 * B, 'vl', { chieu: 'mon', huong: goc(u, d) }); } }); }
      if (n.huyen > tr.t) { tr.lamCham(d, 0.3, 1); tr.themVat({ loai: 'hen', u: u.ben, x: d.x, z: d.z, song: 0.16, dat: false, tan(t) { if (d.mau <= 0) return; t.bao('tsHuyen', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, ca * 0.6, 'chuan', { chieu: 'mon' }); if (d.mau <= 0 && n.huyen > t.t) { n.huyen += 4; u.no += 4; } } }); }
    },
    trungChieu(tr, u, d, k) { const n = u.nho; if ((k === 's1' || k === 's2') && n.hoanMa !== u.soChieu + k) { n.hoanMa = u.soChieu + k; u.mana = Math.min(u.manaMax, u.mana + 12 + (k === 's1' && u.n.tamPhap ? 15 : 0)); } },
    giam: (tr, u, tu, { chieu }) => u.nho.phan > tr.t && chieu !== 'lua' ? 1 - (u.gt.chieu.s3.giam || 0.6) : 1,
    chan(tr, u, tu, { chieu }) {
      const n = u.nho; if (!tu || chieu === 'lua') return false;
      if (n.phan > tr.t && chieu === 'danh' && !tu.gt.danh.xa && !n.daPhan && kc(u, tu) < 3.4) { n.daPhan = true; tr.choang(tu, 0.8); tr.bao('tsDo', { u: u.ben, x: tu.x, z: tu.z, huong: goc(u, tu) }); xong3(tr, u); return true; }
      if (n.the > tr.t) {
        n.the = 0; const p = { x: u.x, z: u.z }; let tot = null, x = -99; for (let i = 0; i < 12; i++) { const q = trongSan(tr, diem(u, i * Math.PI / 6, 6)), s = kc(q, tu) * 0.7 + kc(q, u) * 0.6 - Math.hypot(q.x, q.z) * 0.1 - (tr.vat.some(v => v.nguy && (v.u - u.ben) % 2 && kc(v, q) < v.nguy) ? 4 : 0); if (s > x && !tr.san.cot.some(c => kc(c, q) < c.r + 0.5)) { x = s; tot = q; } }
        tr.bao('tsThe', { u: u.ben, ...p }); if (tot) hien(tr, u, tot.x, tot.z); u.g = goc(u, tu); u.gay = null; vungCham(tr, u, p, { loai: 'khoiGo', r: 2.4, giay: 1, m: 0.15, them: (t, e) => t.lamMu(e, 0.15) }); if (kc(p, tu) < 2.4) tr.lamMu(tu, 1); xong3(tr, u); return true;
      }
      const B = bonus(u, 'anThan'); if (B && chieu === 'danh' && tr.t >= n.neLuc && !(u.choang > 0)) { n.neLuc = tr.t + (B > 1 ? 6 : 12); tr.bao('tsNe', { u: u.ben, huong: goc(tu, u) }); return true; } return false;
    },
  },
  kieu: {
    hoaCau(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.bao('tsAn', { u: u.ben, phai: 'kyThuat' }); tr.banTen(u, { loai: 's1', hinh: 'hoaCau', huong: u.g, toc: c.tocDan, dai: Math.min(c.dai, Math.max(2, g.xa + 0.6)), rong: c.rong, st: 0, no: noHoa(u, c, tr.stChieu(u, 's1')) }); tr.thuChieu(u, g); },
    bayTroi(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, x = u.x, z = u.z, st = tr.stChieu(u, 's2'); tr.bao('tsAn', { u: u.ben, phai: 'kyThuat' }); tr.luot(u, u.g + Math.PI, c.lui);
      tr.themVat({ loai: 'bayGo', u: u.ben, x, z, r: 0.9, song: 5, dat: false, buoc(t, v) { const d = t.dichs(u).find(e => e.mau > 0 && !(e.vang > 0) && kc(e, v) <= v.r + e.r); if (v.t < 0.12 || !d) return; v.het = 'no'; const ca = t.satThuong(u, d, st, 'phep', { chieu: 's2', huong: goc(u, d), boGiap: u.n.phaGiapT ? 0.3 : 0 }); if (ca) t.troiChan(d, c.giay); t.bao('tsBay', { u: u.ben, x: v.x, z: v.z }); } }); tr.thuChieu(u, g);
    },
    theThanT(tr, u, g) { if (!hetDa(g)) return; u.nho.the = tr.t + g.c.giay; tr.bao('tsThuThe', { u: u.ben, giay: g.c.giay }); tr.thuChieu(u, g); },
    hacNguyet(tr, u, g) {
      const c = g.c; if (!hetDa(g)) return; const p = diemNgam(tr, u, g), st = tr.stChieu(u, 's4'); u.no = c.bao + 0.5; tr.bao('tsNguyet', { u: u.ben, x: p.x, z: p.z, r: c.vungXa, giay: c.bao }); baoVung(tr, u, p, c.vungXa, c.bao, 2.2);
      tr.themVat({ loai: 'hen', u: u.ben, x: p.x, z: p.z, song: c.bao, dat: false, tan(t) { t.bao('tsNo', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); noTron(t, u, p.x, p.z, c.vungXa, st, { chieu: 's4', sau: d => { t.choang(d, c.choang); t.lamMu(d, c.mu); } }); if (u.n.duAm) vungCham(t, u, p, { loai: 'nguyetAm', r: c.vungXa, giay: 2, m: 0.35 }); } }); tr.thuChieu(u, g);
    },
    loanTieu(tr, u, g) { if (!hetDa(g)) return; const n = u.nho; tr.bao('tsAn', { u: u.ben, phai: 'tatSat' }); n.loan = tr.t + g.c.giay; n.loanMo = true; n.nem = 0; n.stTieu = tr.stChieu(u, 's1'); u.hoi.danh = 0; tr.thuChieu(u, g); },
    tamTrong(tr, u, g) { if (!hetDa(g)) return; tr.bao('tsAn', { u: u.ben, phai: 'tatSat' }); u.nho.tam = 3; u.nho.tamHet = tr.t + g.c.giay; u.hoi.danh = 0; tr.thuChieu(u, g); },
    yenMac(tr, u, g) { if (!hetDa(g)) return; const c = g.c; u.nho.khoi = vungCham(tr, u, { x: u.x, z: u.z }, { loai: 'yenMac', r: c.vungR, giay: c.giay, m: 0.05, them: (t, e) => t.lamMu(e, 0.15) }); tr.bao('tsKhoi', { u: u.ben, x: u.x, z: u.z, r: c.vungR }); xong3(tr, u); tr.thuChieu(u, g); },
    huyenAnh(tr, u, g) { if (!hetDa(g)) return; u.nho.huyen = tr.t + g.c.giay; u.no = g.c.giay; tr.bao('tsAnh', { u: u.ben, giay: g.c.giay, hai: true }); tr.thuChieu(u, g); },
    thuanTram(tr, u, g) { if (hetDa(g)) { g.pha = 'lao'; g.t = 0; u.nho.toc = tr.t + 1.5; tr.bao('tsLuot', { u: u.ben, huong: u.g, dai: g.c.dai }); } if (g.pha === 'lao' && luotQua(tr, u, g, g.c, d => tr.gay(u, d, 's1', u.g))) tr.thuChieu(u, g); },
    songNhan(tr, u, g) { if (!hetDa(g)) return; const c = g.c, st = tr.stChieu(u, 's2') * (u.n.phaGiapT ? 1.15 : 1), co = tr.quetTrung(u, vung(u, { tam: c.tam, goc: c.goc }), st); tr.bao('tsX', { u: u.ben, huong: u.g, trung: co }); for (const d of co || []) tr.satThuong(u, d, st, 'chuan', { chieu: 's2', huong: goc(u, d) }); tr.thuChieu(u, g); },
    /** Thủ thế: đòn cận chiến đầu tiên bị gạt và choáng (ở noi.chan), đạn bay vào thì chém ngược về kẻ bắn */
    phanPhao(tr, u, g) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'quay'; g.t = 0; n.phan = tr.t + c.giay; n.daPhan = false; tr.bao('tsPhao', { u: u.ben, giay: c.giay }); } if (g.pha !== 'quay') return;
      for (const p of tr.dan) if ((p.u - u.ben) % 2 && !p.het && !p.cung && kc(p, u) < 1.7) { p.het = true; const e = tr.tuong[p.u], st = (p.st || p.no?.st || p.stVat || 60 + 10 * u.cap) * 0.7; tr.bao('tsChem', { u: u.ben, x: p.x, z: p.z, huong: goc(u, e) }); if (e?.mau > 0) tr.banTen(u, { tu: { x: p.x, z: p.z }, loai: 'danPhan', hinh: 'tieuTs', huong: goc(p, e), dich: e, toc: 20, dai: 16, rong: 0.16, st, loaiST: p.loaiST || 'vl', chieu: 's3' }); if (!g.dan) { g.dan = true; xong3(tr, u); } }
      if (g.t >= c.giay || n.daPhan) { n.phan = 0; tr.thuChieu(u, g); }
    },
    /** Song Ảnh: phân thân có máu, tự đánh, tự dùng Skill 1 đang lắp */
    songAnh(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, so = c.so[Math.max(0, u.capC.s4 - 1)], c1 = { ...u.gt.chieu.s1 }, p1 = phaiO(u, 's1'), he = c.phan; u.no = c.giay; tr.bao('tsAnh', { u: u.ben, giay: c.giay });
      for (let i = 0; i < so; i++) {
        const h = u.g + (so > 1 ? (i ? 0.7 : -0.7) : 0), q = trongSan(tr, diem(u, h, 1)), st1 = tr.stChieu(u, 's1') * he * (p1 === 'tatSat' ? 1 : 1); let chieu = 0.5 + i * 0.7, loan = 0;
        const v = dongDoi(tr, u, { loai: 'anhNhan', so: i, x: q.x, z: q.z, g: h, r: 0.45, mau: u.mauMax * he, giap: u.cs.giap * he, song: c.giay, toc: () => 5, da: 0.16, nhip: () => (loan > tr.t ? 0.45 : 0.8), tam: () => p1 === 'kyThuat' ? 4.2 : 0.6,
          danh(t, w, d) { w.chem = t.t; const k = goc(w, d); if (kc(w, d) - d.r < 1.6) { t.bao('tsAnhChem', { u: u.ben, id: w.id, x: d.x, z: d.z }); t.satThuong(u, d, u.cs.smvl * he, 'vl', { chieu: 'mon', huong: k }); } else t.banTen(u, { tu: w, loai: 'tieuAnh', hinh: 'tieuTs', huong: k, dich: d, toc: 20, dai: 7, rong: 0.12, st: u.cs.smvl * he, loaiST: 'vl', chieu: 'mon' }); if (loan > t.t) for (let j = 0; j < 2; j++) tieuBay(t, u, d, st1, 0.08 + j * 0.07, j); },
          truoc(t, w, d) {
            if ((chieu -= DT) > 0 || w.viec || !(d.mau > 0) || d.vang > 0 || !t.thay(u, d) || kc(w, d) > 6.5) return false; const k = goc(w, d); w.g = k; chieu = c1.hoi[0] * (c1.luot ? 0.5 : 1);
            if (p1 === 'kyThuat') { t.bao('tsAnhS', { u: u.ben, x: w.x, z: w.z, phai: p1 }); t.banTen(u, { tu: w, loai: 'hoaAnh', hinh: 'hoaCau', huong: k, toc: c1.tocDan, dai: Math.min(c1.dai, kc(w, d) + 0.6), rong: c1.rong, st: 0, no: noHoa(u, c1, st1) }); w.viec = { ten: 'vung', t: 0, da: true }; } else if (p1 === 'tatSat') { loan = t.t + c1.giay; t.bao('tsAnhS', { u: u.ben, x: w.x, z: w.z, phai: p1 }); }
            else { t.bao('tsAnhL', { u: u.ben, x: w.x, z: w.z, huong: k }); w.chem = t.t; laoDen(t, w, () => diem(d, k, 1), 26, { lau: 0.3, trung: (z, _, e) => z.satThuong(u, e, st1, 'vl', { chieu: 's1', huong: k }) }); } return true;
          },
          tan(t, w) { if (u.n.duAm) vungCham(t, u, w, { loai: 'nguyetAm', r: 2.4, giay: 2, m: 0.35 }); } });
        laoDen(tr, v, t => { const d = t.dich(u); return kc(u, d) < 7 ? diem(d, goc(d, v), 1.2) : diem(u, h, 3); }, 16, { lau: 0.4 });
      } tr.thuChieu(u, g);
    },
    doiPhai(tr, u, g) { if (!hetDa(g)) return; const k = u.nho.chuyen, t = tachPhai(u.phai), i = O_PHAI.indexOf(k); t[i] = THU_TU[(THU_TU.indexOf(t[i]) + 1) % 3]; u.phai = [...t, k].join(','); lap(u, k, t[i]); u.nho.dem = demPhai(u.phai); if (k === 's3') u.nho.the = u.nho.phan = 0; delete u.lai[k]; tr.bao('tsAn', { u: u.ben, phai: t[i], doi: u.gt.chieu[k].ten }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'tuonTrao', ten: 'Tuôn Trào', mota: 'Hồi 14 Nội Năng mỗi giây thay vì 10', ap(u) { u.gt.chiso.hoiNL = 14; } }, { id: 'amTieu', ten: 'Ám Tiêu', mota: 'Phi tiêu tầm 6 đv', ap(u) { u.cs.tam += 1; } }, { id: 'nhanBo', ten: 'Nhẫn Bộ', mota: '+8% tốc chạy', ap(u) { u.cs.tocChay *= 1.08; } }],
    6: [{ id: 'tamPhap', ten: 'Tâm Pháp', mota: 'S1 trúng hoàn 15 Nội Năng' }, { id: 'hauThu', ten: 'Hậu Thủ', mota: 'S3 kích hoạt xong, đòn đánh kế +50%' }, { id: 'lanToaT', ten: 'Lan Tỏa', mota: 'S1 rộng, xa hoặc nhiều hơn 25%' }],
    9: [{ id: 'thuanNiem', ten: 'Thuấn Niệm', mota: 'Hắc Nguyệt bung nhanh hơn 40%; hai chiêu cuối kia hồi nhanh hơn 20%' }, { id: 'phaGiapT', ten: 'Phá Giáp', mota: 'S2 bỏ qua 30% giáp hoặc kháng phép (Song Nhận: +15%)' }, { id: 'duAm', ten: 'Dư Âm', mota: 'S4 dài thêm 2s, hoặc để lại vùng chậm 2s' }],
    12: [{ id: 'voSong', ten: 'Vô Song', mota: 'Chiêu phụ (hồi 8s): đổi một chiêu chọn trước sang nhẫn đạo kế tiếp', ap(u) { u.gt.chieu.p = { kieu: 'doiPhai', ten: 'Vô Song', phim: 'Shift', hoi: [8], mana: 0, tung: 0.1, thu: 0.06, di: 0.8, tuThan: true }; u.hoi.p = 0; u.capC.p = 1; } }, { id: 'huyenThiet', ten: 'Huyền Thiết', mota: '+12% sát thương mọi loại' }, { id: 'batDietT', ten: 'Bất Diệt', mota: 'S3 thành công hồi 8% máu' }],
  },
  lenh: { ten: 'Phòng thân!', hinh: '🍃', chieu: 's3', mota: 'Dùng chiêu phòng thân đang lắp' },
  may: { loi: ['canBang', 'rinhRap', 'thaDieu'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 2], 6: [2, 1], 9: [0, 1], 12: [1, 2] } },
  /** Gặp Tsukiyo: S1 đỏ thì giữ xa 5 giây; S3 xanh đang thủ thế thì ngừng tay */
  gap(tran, u, d, m, y, di) { if (m.bo || u.gay) return; const n = d.nho; if (n.phan > tran.t && kc(u, d) < 7) { y.danh = false; delete y.chieu; if (!u.gt.danh.xa) di(tran, u, d, m, { cuLy: 3.4, vong: m.vong }); return; } if (n.loan > tran.t && kc(u, d) < 5 && !u.gt.danh.xa && u.mau < 0.6 * u.mauMax) di(tran, u, d, m, { cuLy: 5.8, vong: m.vong }); },
  nghi: nghiChung({
    canChien: o => phaiO(o.u, 's1') !== 'kyThuat' && phaiO(o.u, 's2') !== 'kyThuat', vong: true, neKhien: 3.4,
    cuLy(o) { const { u, tran } = o, a = phaiO(u, 's1'), b = phaiO(u, 's2'), n = u.nho; if (a === 'kyThuat' || (b === 'kyThuat' && a !== 'anThan')) return 4.8; if (n.loan > tran.t || n.tam > 0 || n.huyen > tran.t) return 1.5; if (b === 'kyThuat') return u.luot.s1?.n > 1 || o.mauD < 0.4 ? 1.8 : 4.4; return a === 'anThan' ? (u.luot.s1?.n > 0 || o.mauD < 0.4 || !o.sat ? 1.6 : 3.4) : o.mauD < 0.35 || !o.sat ? 1.5 : 3.6; },
    an: () => null,
    chon(o) {
      const { u, d, mep, k, co, tran, thay } = o, n = u.nho, P = tachPhai(u.phai), giu = u.hoi.s3 <= 0 && u.capC.s3 > 0 && o.mauU < 0.8 ? 40 : 0, du = c => u.mana - u.gt.chieu[c].mana >= giu, dangDanh = thay && thay.ten !== 'danh' && ['tung', 'lao', 'dam', 'nem', 'tich'].includes(thay.pha), L = u.luot.s1;
      const T = {
        s3: () => co('s3') && (P[2] === 'kyThuat' ? k < 6 && (dangDanh || (o.sat && k < 2.4 && o.mauU < 0.8)) : P[2] === 'tatSat' ? k < 5 && (o.mauU < 0.6 || dangDanh || (k < 3.6 && (P[0] === 'tatSat' && u.hoi.s1 <= 0 || P[1] === 'tatSat' && u.hoi.s2 <= 0) && u.mana >= 80)) : tran.dan.some(p => (p.u - u.ben) % 2 && !p.cung && kc(p, u) < 3.2 && (p.loai !== 'thuong' || o.mauU < 0.5)) || (thay?.ten === 'danh' && thay.pha === 'tung' && !d.gt.danh.xa && k < 2.8 && o.so < 0.25) || (dangDanh && k < 3.4)),
        s4: () => co('s4') && !o.rinh && (P[3] === 'kyThuat' ? k < 7.4 && (o.ketD || (o.chamD && o.mauD < 0.6)) && (o.y.xa = k, true) : P[3] === 'tatSat' ? k < 4 && (n.loan > tran.t || n.tam > 1 || o.mauD < 0.6) : k < 6 && (o.mauD < 0.8 || o.mauU < 0.6)),
        s2: () => co('s2') && du('s2') && (P[1] === 'kyThuat' ? k < 2.6 && o.lui > 2 : P[1] === 'tatSat' ? k < (P[0] === 'kyThuat' ? 5 : 3.4) && !(n.tam > 0) : mep < 2.6),
        s1: () => { if (!co('s1') || !du('s1')) return false; if (P[0] === 'kyThuat') return o.nhin && k < 7.4 && !o.truocKhien && (o.y.xa = k, true); if (P[0] === 'tatSat') return k < 5 && o.nhin; if (L.n >= 2 && mep > 1 && mep < 4.2 && !dangDanh && (P[1] !== 'kyThuat' || o.mauD < 0.6 || k > 3)) return true; if (L.n >= 1 && k < 2.6 && (dangDanh || o.mauU < 0.4) && o.sat) { o.y.ngamDat = huongThoat(tran, u, d, 4.5); return true; } return L.n >= 1 && o.mauD < 0.25 && mep < 4; },
      };
      const ds = ['s3', 's4', 's2', 's1'], toan = n.cuoiP && tran.t - n.cuoiP.t < 3 && THU_TU.every(q => n.dem[q] > 0); if (toan) ds.sort((a, b) => (P[O_PHAI.indexOf(a)] === n.cuoiP.p) - (P[O_PHAI.indexOf(b)] === n.cuoiP.p)); for (const c of ds) if (T[c]()) return c;
      if (co('p') && u.hoi[n.chuyen] > 2.5 && k > 3) return 'p'; return null;
    },
  }),
};
