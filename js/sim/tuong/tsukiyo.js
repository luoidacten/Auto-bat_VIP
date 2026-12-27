// TSUKIYO, nhẫn giả ba nhánh. Luật theo DOT_3.md mục 6. Mỗi hiệp chọn một nhẫn đạo cho cả bốn chiêu.
import { DT, TUONG } from '../data.js';
import { VAI_TUONG } from '../vaitro.js';
import { goc, kc, diem, xoayToi } from '../toan.js';
import { hetDa, vung, bac, quat, noTron, luotQua, hien, trongSan, diemNgam, baoVung, vungCham } from '../chieuchung.js';
import { nghiChung, huongThoat, xaTuong } from '../maychung.js';
const PHAI = {
  kyThuat: { ten: 'Kỹ Thuật', hinh: '🔮', mau: '#b07aff', mota: 'Phép, giữ xa. Hỏa Cầu, Bẫy Trói, Thế Thân, Hắc Nguyệt. Hợp khi gặp kẻ nặng và chậm.', chieu: {
    s1: { kieu: 'hoaCau', ten: 'Hỏa Cầu', phim: 'Q', loai: 'phep', hoi: bac(8, 6), mana: 35, tung: 0.2, dai: 7, rong: 0.35, tocDan: 13, vungR: 2, st: bac(80, 220), smpt: 0.6, smvl: 0.35, thu: 0.18 },
    s2: { kieu: 'bayTroi', ten: 'Bẫy Trói', phim: 'E', loai: 'phep', luotDi: true, hoi: bac(11, 8), mana: 40, tung: 0.08, lui: 3.5, giay: 1.2, st: bac(60, 180), smpt: 0.5, smvl: 0.3, thu: 0.12 },
    s3: { kieu: 'theThanT', ten: 'Thế Thân', phim: 'F', hoi: bac(15, 11), mana: 40, tung: 0.04, giay: 1.5, xa: 5, thu: 0.05, tuThan: true, di: 1 },
    s4: { kieu: 'hacNguyet', ten: 'Hắc Nguyệt', phim: 'R', loai: 'phep', hoi: [90, 75, 60], mana: 0, tung: 0.3, xa: 7, bao: 1.2, vungXa: 4, st: [300, 450, 600], smpt: 0.9, smvl: 0.4, choang: 1, thu: 0.2 } } },
  tatSat: { ten: 'Tất Sát', hinh: '⚔️', mau: '#ff5a6a', mota: 'Vật lý, dồn chết nhanh. Loạn Vũ Phi Tiêu, Tam Trọng Trảm, Yên Mạc, Huyền Ảnh. Hợp khi gặp kẻ giòn.', chieu: {
    s1: { kieu: 'loanTieu', ten: 'Loạn Vũ Phi Tiêu', phim: 'Q', hoi: bac(8, 6), mana: 35, tung: 0.12, giay: 4, nhanh: 0.5, st: bac(20, 44), so: 2, thu: 0.08, tuThan: true },
    s2: { kieu: 'tamTrong', ten: 'Tam Trọng Trảm', phim: 'E', hoi: bac(11, 8), mana: 40, tung: 0.1, thu: 0.06, st: bac(20, 60), smvl: 0.2, tuThan: true, di: 0.7 },
    s3: { kieu: 'yenMac', ten: 'Yên Mạc', phim: 'F', hoi: bac(15, 11), mana: 40, tung: 0.08, giay: 3, vungR: 3, thu: 0.06, tuThan: true, di: 0.6 },
    s4: { kieu: 'huyenAnh', ten: 'Huyền Ảnh', phim: 'R', hoi: [90, 75, 60], mana: 0, tung: 0.3, giay: 6, them: 0.35, st: [0, 0, 0], thu: 0.1, tuThan: true } } },
  anThan: { ten: 'Ẩn Thân', hinh: '🌪️', mau: '#5fd6b0', mota: 'Cơ động, phá đạn. Thuấn Trảm hai lượt, Song Nhận, Phản Pháo, Song Ảnh. Hợp khi gặp kẻ bắn đạn.', chieu: {
    s1: { kieu: 'thuanTram', ten: 'Thuấn Trảm', phim: 'Q', luotDi: true, luot: 2, hoi: bac(8, 6), mana: 35, tung: 0.06, dai: 4.5, rong: 0.5, toc: 30, st: bac(60, 180), smvl: 0.6, thu: 0.12 },
    s2: { kieu: 'songNhan', ten: 'Song Nhận', phim: 'E', hoi: bac(11, 8), mana: 40, tung: 0.14, tam: 3, goc: 80, st: bac(50, 150), smvl: 0.4, thu: 0.16 },
    s3: { kieu: 'phanPhao', ten: 'Phản Pháo', phim: 'F', hoi: bac(15, 11), mana: 40, tung: 0.03, giay: 1.2, giam: 0.5, di: 0.6, thu: 0.08, tuThan: true },
    s4: { kieu: 'songAnh', ten: 'Song Ảnh', phim: 'R', hoi: [90, 75, 60], mana: 0, tung: 0.3, giay: 8, phan: [0.4, 0.5, 0.6], st: [0, 0, 0], thu: 0.1, tuThan: true } } },
};
const THU_TU = Object.keys(PHAI);
/** Gắn bộ chiêu của một nhẫn đạo, tính luôn các nhánh có đổi số */
function vaoPhai(u, phai) {
  u.phai = PHAI[phai] ? phai : 'kyThuat'; const c = structuredClone(PHAI[u.phai].chieu); if (u.n.lanToaT) { if (c.s1.vungR) c.s1.vungR *= 1.25; if (c.s1.so) c.s1.so = 3; if (c.s1.luot) c.s1.dai *= 1.25; } if (u.n.thuanNiem && c.s4.bao) c.s4.bao *= 0.6; if (u.n.duAm) { if (u.phai === 'tatSat') c.s4.giay += 2; if (u.phai === 'anThan') c.s4.giay += 2; }
  Object.assign(u.gt.chieu, c); u.luot = {}; if (c.s1.luot && u.hoi.s1 !== undefined) u.luot.s1 = { n: u.hoi.s1 > 0 ? 1 : 2, max: 2, t: u.hoi.s1, nghi: 0 };
}
const xong3 = (tr, u) => { const n = u.nho; if (u.n.batDietT) tr.hoiMau(u, 0.08 * u.mauMax); if (u.n.hauThu) n.hau = true; };
export default {
  id: 'tsukiyo', phai: PHAI, vaoPhai: u => vaoPhai(u, u.phai),
  chonPhai(dich, so = Math.random()) { const v = VAI_TUONG[dich], xa = TUONG[dich]?.danh?.xa; if (so < 0.2) return THU_TU[Math.floor(so * 15) % 3]; return v === 'tank' ? 'kyThuat' : xa ? (so < 0.6 ? 'anThan' : 'tatSat') : so < 0.6 ? 'kyThuat' : 'tatSat'; },
  so: {
    ten: 'Tsukiyo', mau: 0x6b6bd6, nl: { ten: 'Nội Năng', mau: '#8a8aff' },
    chiso: { mau: [1450, 165], smvl: [58, 3.2], giap: [29, 3.7], khang: [31, 1.6], tocDanh: [0.72, 2.5], tocChay: 3.55, tam: 5, mana: [100, 0], hoiNL: 10, nlDau: 100 },
    danh: { tung: 0.18, thu: 0.2, xa: true, tocDan: 20 }, noiTai: { ten: 'Phi Tiêu, Song Đao', gan: 0.2 }, uuTien: ['s1', 's2', 's3'], chieu: structuredClone(PHAI.kyThuat.chieu),
  },
  tn: u => { const n = u.nho; return n.tam > 0 ? [{ n: n.tam, max: 3, mau: '#ff5a6a' }] : []; },
  dau(u) { Object.assign(u.nho, { tam: 0, loan: 0, the: 0, phan: 0, huyen: 0, td0: u.cs.tocDanh, hau: false }); },
  noi: {
    buoc(tr, u) {
      const n = u.nho, d = tr.dich(u), v = u.gay?.ten === 'danh'; if (!v) u.gt.danh.xa = kc(u, d) - d.r > 1.6 || !(d.mau > 0) || d.vang > 0; u.cs.tocDanh = Math.min(2.5, n.td0 * (n.loan > tr.t ? 1 + u.gt.chieu.s1.nhanh || 1.5 : 1));
      if (n.khoi && !n.khoi.het && kc(u, n.khoi) < n.khoi.r && !v && !(u.hienLuc > tr.t - 0.5)) { if (!(u.tang > 0)) tr.anThan(u, 0.12); else u.tang = 0.12; }
    },
    nhan(tr, u, d, { phu }) { return u.n.huyenThiet && !phu ? 1.12 : 1; },
    danh(tr, u, d, o) {
      const n = u.nho; if (!u.gt.danh.xa) o.st *= 1 + u.gt.noiTai.gan; if (n.hau) { n.hau = false; o.st *= 1.5; }
      if (n.tam > 0) { n.tam--; const c = u.gt.chieu.s2; if (d.khien.length) { d.khien = []; tr.bao('voKhien', { u: d.ben }); } o.st = (o.st + (c.st?.[u.capC.s2 - 1] || 0) + (u.n.phaGiapT ? 0.3 * o.st : 0)) * 1.5; tr.lamCham(d, 0.3, 1.5); tr.bao('tsTam', { u: u.ben, x: d.x, z: d.z, con: n.tam }); }
    },
    trungDanh(tr, u, d, ca) {
      const n = u.nho; u.mana = Math.min(u.manaMax, u.mana + 5); if (n.loan > tr.t && u.phai === 'tatSat') { const c = u.gt.chieu.s1, st = c.st[u.capC.s1 - 1]; for (let i = 0; i < c.so; i++) tr.themVat({ loai: 'hen', u: u.ben, x: d.x, z: d.z, song: 0.07 + i * 0.07, dat: false, tan(t) { if (d.mau <= 0 || d.vang > 0) return; t.bao('tsTieu', { u: u.ben, i }); t.satThuong(u, d, st, 'vl', { chieu: 's1', huong: goc(u, d) }); } }); }
      if (n.huyen > tr.t) tr.themVat({ loai: 'hen', u: u.ben, x: d.x, z: d.z, song: 0.16, dat: false, tan(t) { if (d.mau <= 0) return; t.bao('tsHuyen', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, ca * (u.gt.chieu.s4.them || 0.35), 'chuan', { chieu: 'mon' }); } });
    },
    trungChieu(tr, u, d, k) { const n = u.nho; if (k === 's1' && u.n.tamPhap && n.hoanMa !== u.soChieu && u.phai !== 'tatSat') { n.hoanMa = u.soChieu; u.mana = Math.min(u.manaMax, u.mana + 15); } },
    giam(tr, u, tu, { chieu }) { return u.nho.phan > tr.t && chieu !== 'lua' ? 1 - (u.gt.chieu.s3.giam || 0.5) : 1; },
    biTrung(tr, u, tu, ca, chieu) { const n = u.nho; if (n.phan > tr.t && !n.daPhan && tu) { n.daPhan = true; xong3(tr, u); } },
    chan(tr, u, tu, { chieu }) {
      const n = u.nho; if (!(n.the > tr.t) || !tu || chieu === 'lua') return false; n.the = 0; const p = { x: u.x, z: u.z }; let tot = null, x = -9; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = trongSan(tr, diem(u, a, 5)), s = kc(q, tu) * 0.7 + kc(q, u) * 0.6 - Math.hypot(q.x, q.z) * 0.1; if (s > x && !tr.san.cot.some(c => kc(c, q) < c.r + 0.5)) { x = s; tot = q; } }
      tr.bao('tsThe', { u: u.ben, ...p }); if (tot) hien(tr, u, tot.x, tot.z); u.g = goc(u, tu); u.gay = null; if (kc(p, tu) < 2.4) tr.lamMu(tu, 1); xong3(tr, u); return true;
    },
  },
  kieu: {
    hoaCau(tr, u, g) { if (!hetDa(g)) return; const c = g.c; tr.bao('tsAn', { u: u.ben, phai: u.phai }); tr.banTen(u, { loai: 's1', hinh: 'hoaCau', huong: u.g, toc: c.tocDan, dai: Math.min(c.dai, Math.max(2, g.xa + 0.6)), rong: c.rong, st: 0, no: { r: c.vungR, st: tr.stChieu(u, 's1'), loai: 'phep', chieu: 's1', sau: (t, _, d) => t.dot(u, d, 'hoaT', 8 + 2 * u.cap + 0.08 * u.cs.smpt, 3, 'phep') } }); tr.thuChieu(u, g); },
    bayTroi(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, x = u.x, z = u.z, st = tr.stChieu(u, 's2'); tr.bao('tsAn', { u: u.ben, phai: u.phai }); tr.luot(u, u.g + Math.PI, c.lui);
      tr.themVat({ loai: 'bayGo', u: u.ben, x, z, r: 0.9, song: 5, dat: false, buoc(t, v) { const d = t.dich(u); if (v.t < 0.12 || d.mau <= 0 || d.vang > 0 || kc(d, v) > v.r + d.r) return; v.het = 'no'; const ca = t.satThuong(u, d, st * (u.n.phaGiapT ? 1.15 : 1), 'phep', { chieu: 's2', huong: goc(u, d) }); if (ca) t.troiChan(d, c.giay); t.bao('tsBay', { u: u.ben, x: v.x, z: v.z }); } }); tr.thuChieu(u, g);
    },
    theThanT(tr, u, g) { if (!hetDa(g)) return; u.nho.the = tr.t + g.c.giay; tr.bao('tsThuThe', { u: u.ben, giay: g.c.giay }); tr.thuChieu(u, g); },
    hacNguyet(tr, u, g) {
      const c = g.c; if (!hetDa(g)) return; const p = diemNgam(tr, u, g), st = tr.stChieu(u, 's4'); u.no = c.bao + 0.5; tr.bao('tsNguyet', { u: u.ben, x: p.x, z: p.z, r: c.vungXa, giay: c.bao }); baoVung(tr, u, p, c.vungXa, c.bao, 2.2);
      tr.themVat({ loai: 'hen', u: u.ben, x: p.x, z: p.z, song: c.bao, dat: false, tan(t) { t.bao('tsNo', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); noTron(t, u, p.x, p.z, c.vungXa, st, { chieu: 's4', sau: d => t.choang(d, c.choang) }); if (u.n.duAm) vungCham(t, u, p, { loai: 'nguyetAm', r: c.vungXa, giay: 2, m: 0.35 }); } }); tr.thuChieu(u, g);
    },
    loanTieu(tr, u, g) { if (!hetDa(g)) return; tr.bao('tsAn', { u: u.ben, phai: u.phai }); u.nho.loan = tr.t + g.c.giay; u.hoi.danh = 0; tr.thuChieu(u, g); },
    tamTrong(tr, u, g) { if (!hetDa(g)) return; tr.bao('tsAn', { u: u.ben, phai: u.phai }); u.nho.tam = 3; u.hoi.danh = 0; tr.thuChieu(u, g); },
    yenMac(tr, u, g) { if (!hetDa(g)) return; const c = g.c; u.nho.khoi = tr.themVat({ loai: 'yenMac', u: u.ben, x: u.x, z: u.z, r: c.vungR, song: c.giay, dat: false }); tr.bao('tsKhoi', { u: u.ben, x: u.x, z: u.z, r: c.vungR }); xong3(tr, u); tr.thuChieu(u, g); },
    huyenAnh(tr, u, g) { if (!hetDa(g)) return; u.nho.huyen = tr.t + g.c.giay; u.no = g.c.giay; tr.bao('tsAnh', { u: u.ben, giay: g.c.giay }); tr.thuChieu(u, g); },
    thuanTram(tr, u, g) { if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('tsLuot', { u: u.ben, huong: u.g, dai: g.c.dai }); } if (g.pha === 'lao' && luotQua(tr, u, g, g.c, d => tr.gay(u, d, 's1', u.g))) tr.thuChieu(u, g); },
    songNhan(tr, u, g) { if (!hetDa(g)) return; const c = g.c, H = vung(u, { tam: c.tam, goc: c.goc }), co = tr.quetTrung(u, H, tr.stChieu(u, 's2')); tr.bao('tsX', { u: u.ben, huong: u.g, trung: co }); for (const d of co || []) { const st = tr.stChieu(u, 's2') / 2, h = goc(u, d); tr.satThuong(u, d, st * (u.n.phaGiapT ? 1.15 : 1), 'vl', { chieu: 's2', huong: h }); tr.satThuong(u, d, st, 'chuan', { chieu: 's2', huong: h }); } tr.thuChieu(u, g); },
    phanPhao(tr, u, g) { const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'quay'; g.t = 0; n.phan = tr.t + c.giay; n.daPhan = false; tr.bao('tsPhao', { u: u.ben, giay: c.giay }); } if (g.pha !== 'quay') return; if (tr.phaDan(u, { x: u.x, z: u.z, r: 1.9 }) && !n.daPhan) { n.daPhan = true; xong3(tr, u); } if (g.t >= c.giay) tr.thuChieu(u, g); },
    songAnh(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, he = c.phan[u.capC.s4 - 1], p = diem(u, u.g + 1.4, 1.2); u.no = c.giay; tr.bao('tsAnh', { u: u.ben, giay: c.giay }); let hoi = 0.4;
      tr.themVat({ loai: 'anhNhan', anh: true, u: u.ben, x: p.x, z: p.z, g: u.g, r: 0.5, song: c.giay, dat: false, buoc(t, v) { const d = t.dich(u), k = kc(v, d); hoi -= DT; if (d.mau <= 0) return; v.g = goc(v, d); if (k > 1.5) { const s = Math.min(k - 1.4, 5 * DT); v.x += Math.sin(v.g) * s; v.z += Math.cos(v.g) * s; } else if (hoi <= 0 && !(d.vang > 0)) { hoi = 0.85; v.chem = t.t; t.bao('tsAnhChem', { u: u.ben, id: v.id, x: d.x, z: d.z }); t.satThuong(u, d, u.cs.smvl * he * 1.2, 'vl', { chieu: 'mon', huong: v.g }); } }, tan(t, v) { if (u.n.duAm) vungCham(t, u, v, { loai: 'nguyetAm', r: 2.4, giay: 2, m: 0.35 }); } }); tr.thuChieu(u, g);
    },
    doiPhai(tr, u, g) { if (!hetDa(g)) return; const i = THU_TU.indexOf(u.phai); vaoPhai(u, THU_TU[(i + 1) % 3]); u.nho.the = u.nho.phan = 0; u.lai = {}; tr.bao('tsAn', { u: u.ben, phai: u.phai, doi: true }); tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'tuonTrao', ten: 'Tuôn Trào', mota: 'Hồi 14 Nội Năng mỗi giây thay vì 10', ap(u) { u.gt.chiso.hoiNL = 14; } }, { id: 'amTieu', ten: 'Ám Tiêu', mota: 'Phi tiêu tầm 6 đv', ap(u) { u.cs.tam += 1; } }, { id: 'nhanBo', ten: 'Nhẫn Bộ', mota: '+8% tốc chạy', ap(u) { u.cs.tocChay *= 1.08; } }],
    6: [{ id: 'tamPhap', ten: 'Tâm Pháp', mota: 'S1 trúng hoàn 15 Nội Năng (Tất Sát: Loạn Vũ rẻ hơn 15)', ap(u) { if (u.phai === 'tatSat') u.gt.chieu.s1.mana -= 15; } }, { id: 'hauThu', ten: 'Hậu Thủ', mota: 'S3 kích hoạt xong, đòn đánh kế +50%' }, { id: 'lanToaT', ten: 'Lan Tỏa', mota: 'S1 rộng, xa hoặc nhiều hơn 25%' }],
    9: [{ id: 'thuanNiem', ten: 'Thuấn Niệm', mota: 'Hắc Nguyệt bung nhanh hơn 40%; hai chiêu cuối kia hồi nhanh hơn 20%', ap(u) { const c = u.gt.chieu.s4; if (!c.bao) c.hoi = c.hoi.map(x => x * 0.8); } }, { id: 'phaGiapT', ten: 'Phá Giáp', mota: 'S2 mạnh thêm, bỏ qua khoảng 30% giáp hoặc kháng phép' }, { id: 'duAm', ten: 'Dư Âm', mota: 'S4 dài thêm 2s, hoặc để lại vùng chậm 2s' }],
    12: [{ id: 'voSong', ten: 'Vô Song', mota: 'Thêm chiêu phụ: đổi nhẫn đạo giữa hiệp (hồi 10s)', ap(u) { u.gt.chieu.p = { kieu: 'doiPhai', ten: 'Vô Song', phim: 'Shift', hoi: [10], mana: 0, tung: 0.1, thu: 0.06, di: 0.6, tuThan: true }; u.hoi.p = 0; u.capC.p = 1; } }, { id: 'huyenThiet', ten: 'Huyền Thiết', mota: '+12% sát thương mọi loại' }, { id: 'batDietT', ten: 'Bất Diệt', mota: 'S3 thành công hồi 8% máu' }],
  },
  lenh: { ten: 'Phòng thân!', hinh: '🍃', chieu: 's3', mota: 'Dùng chiêu phòng thân của nhẫn đạo' },
  may: { loi: ['canBang', 'rinhRap', 'thaDieu'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 2], 6: [2, 1], 9: [0, 1], 12: [1, 2] } },
  nghi: nghiChung({
    canChien: o => o.u.phai !== 'kyThuat', vong: true, neKhien: 3.4,
    cuLy: o => { const { u, tran } = o; return u.phai === 'kyThuat' ? 4.6 : u.phai === 'tatSat' ? (u.nho.loan > tran.t || u.nho.tam > 0 || o.mauD < 0.35 || !o.sat ? 1.5 : 3.6) : u.luot.s1?.n > 0 || o.mauD < 0.4 || !o.sat ? 1.6 : 3.4; },
    an: () => null,
    chon(o) {
      const { u, d, mep, k, co, tran, thay, m } = o, n = u.nho, giu = u.hoi.s3 <= 0 && o.mauU < 0.75 ? 40 : 0, du = c => u.mana - u.gt.chieu[c].mana >= giu, dangDanh = thay && thay.ten !== 'danh' && ['tung', 'lao', 'dam', 'nem', 'tich'].includes(thay.pha);
      if (u.phai === 'kyThuat') {
        if (co('s3') && (dangDanh || (o.sat && k < 2.4 && o.mauU < 0.8)) && k < 5) return 's3'; if (co('s4') && k < 7.4 && !o.rinh && (o.ketD || (o.chamD && o.mauD < 0.6))) { o.y.xa = k; return 's4'; }
        if (co('s2') && k < 2.6 && du('s2') && o.lui > 2) return 's2'; if (co('s1') && o.nhin && k < 7 && du('s1') && !o.truocKhien) { o.y.xa = k; return 's1'; } if (co('p') && o.mauD < 0.3 && u.hoi.s1 > 2) return 'p'; return null;
      }
      if (u.phai === 'tatSat') {
        if (co('s4') && k < 4 && !o.rinh && (n.loan > tran.t || o.mauD < 0.6)) return 's4'; if (co('s3') && k < 5 && (o.mauU < 0.6 || dangDanh)) return 's3';
        if (co('s1') && k < 5 && o.nhin && du('s1')) return 's1'; if (co('s2') && k < 3.4 && du('s2') && !(n.tam > 0)) return 's2'; if (co('p') && u.hoi.s1 > 3 && u.hoi.s2 > 3) return 'p'; return null;
      }
      if (co('s3') && (tran.dan.some(p => (p.u - u.ben) % 2 && !p.cung && kc(p, u) < 3.2 && p.loai !== 'thuong') || (dangDanh && k < 3.4) || (o.mauU < 0.4 && k < 2.4))) return 's3'; if (co('s4') && k < 5 && !o.rinh && (o.mauD < 0.75 || o.mauU < 0.6)) return 's4';
      if (co('s2') && mep < 2.6 && du('s2')) return 's2'; if (co('s1') && du('s1')) { const L = u.luot.s1; if (L.n === 2 && mep > 1 && mep < 4.2 && !dangDanh) return 's1'; if (L.n === 1 && k < 2.6 && (dangDanh || o.mauU < 0.4) ) { o.y.ngamDat = huongThoat(tran, u, d, 4.5); return 's1'; } if (L.n >= 1 && o.mauD < 0.25 && mep < 4) return 's1'; } return null;
    },
  }),
};
