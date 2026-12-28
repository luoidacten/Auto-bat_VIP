// AUGUSTUS, Paladin (đừng nhầm Aurelion, Aurelia, Aurum). Luật theo DOT_16.md mục 2.
// Đức Tin thay mana: bị đánh thì đầy, càng nhiều càng cứng. Mọi chiêu tính theo song giáp (giáp + kháng phép) lúc trúng. Khiên Phép chặn trọn một chiêu.
import { DT } from '../data.js';
import { goc, kc, diem, kep, xoayToi } from '../toan.js';
import { bac, diemNgam, trongSan, noTron, bayToi, baoVung } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
const VO_PHEP = 15;
/** Giáp cộng kháng phép ngay lúc này: đồ, Đức Tin, Tôi Luyện, Thánh Địa đều tính */
export const songGiap = (tr, u) => u.cs.giap + u.cs.khang + 2 * tr.thuThem(u);
const thanhDia = u => u.nho.agDia && !u.nho.agDia.het ? u.nho.agDia : null;
const tra = (u, v) => { if (!thanhDia(u)) u.mana = Math.max(0, u.mana - v); };
const nhanTin = (tr, u, v) => { const n = u.nho; if (!(tr.t - n.agTu < 1)) { n.agTu = tr.t; n.agNhan = 0; } const w = Math.min(v, 20 - n.agNhan); if (w <= 0) return; n.agNhan += w; u.mana = Math.min(u.manaMax, u.mana + w); };
/** Choáng và khiêu khích lên một người cộng lại tối đa 2,5 giây trong 6 giây, quá thì thành chậm */
function giuChan(tr, u, d, giay, kieu) {
  const L = (d.nho.agKC || []).filter(o => tr.t - o.t < 6), con = 2.5 - L.reduce((s, o) => s + o.g, 0), g = Math.min(giay, con); d.nho.agKC = L; if (g < 0.15) return tr.lamCham(d, 0.3, giay);
  if (kieu === 'khieu' ? tr.khieuKhich(u, d, g) : (tr.choang(d, g), d.choang > 0)) L.push({ t: tr.t, g });
}
const lopNoi = (tr, u) => tr.khienPhep(u, 'agNoi', Infinity, voLop('agNoi')), voLop = ten => (t, u) => { nhanTin(t, u, 8); if (ten === 'agNoi') u.nho.agPhep = VO_PHEP; if (u.n.khienVong) t.hoiMau(u, 0.05 * u.mauMax); };
function toiLuyen(tr, u, ma) { const n = u.nho; if (n.agMa === ma || n.agLan >= 6) return; n.agMa = ma; n.agLan++; const v = u.n.toiHaiLua ? 0.9 : 0.6; u.nhoTran.agToi = +((u.nhoTran.agToi || 0) + v).toFixed(2); u.cs.giap += v; u.cs.khang += v; tr.bao('auToi', { u: u.ben, tong: u.nhoTran.agToi }); }
/** Khiên bay tới đâu thì dừng: tường, cột, mép sân */
function choDung(tr, u, dai) { let p = diem(u, u.g, 1); for (let i = 1; i <= dai; i += 0.25) { const q = diem(u, u.g, i); if (Math.abs(q.x) > tr.bien.w - 0.5 || Math.abs(q.z) > tr.bien.h - 0.5 || tr.san.cot.some(c => kc(c, q) < c.r + 0.45)) break; p = q; } return trongSan(tr, p); }

export default {
  id: 'augustus',
  tap: [{ ten: 'Đầy Đức Tin', hinh: '✨', lam: (tr, u) => { u.mana = 100; } }, { ten: 'Mở Thánh Địa', hinh: '🌅', chieu: 's4', dang: u => !!thanhDia(u) }, { ten: 'Khiên Phép', hinh: '🛡️', lam: (tr, u) => lopNoi(tr, u) }],
  so: {
    ten: 'Augustus', mau: 0xe9edf2, mauChu: '#8fe6c4', nl: { ten: 'Đức Tin', mau: '#58d6a4', vach: [40] },
    chiso: { mau: [1580, 178], smvl: [64, 3.3], giap: [36, 4.2], khang: [33, 2], tocDanh: [0.62, 1.5], tocChay: 3.4, tam: 2.2, mana: [100, 0], hoiNL: 2, nlDau: 40 },
    danh: { tung: 0.3, thu: 0.26 }, noiTai: { ten: 'Thánh Thể' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'chuyXich', ten: 'Chùy Xích', phim: 'Q', loai: 'phep', giu: true, haiKieu: 'chạm: quét một vòng, đẩy lùi; giữ: quay chùy rồi thả để ném', hoi: bac(7, 5), mana: 0, ton: 15, tonNem: 25, tich: 1.2, cham: 0.2, xa: 7, tam: 2.6, day: 1.5, st: bac(45, 115), smpt: 0.25, stQ: bac(12, 30), stN: bac(70, 190), smptN: 0.45, vungXa: 1.5, thu: 0.24, tuThan: false },
      s2: { kieu: 'dungTruoc', ten: 'Đứng Trước Ta', phim: 'E', loai: 'phep', hoi: bac(14, 10), mana: 0, ton: 25, tung: 0.16, tam: 3, tuThan: true, khien: bac(60, 160), khieu: bac(1, 1.5), thu: 0.16, di: 0.3 },
      s3: { kieu: 'khienDan', ten: 'Khiên Dẫn Lối', phim: 'F', loai: 'phep', hoi: bac(16, 12), mana: 0, ton: 30, tung: 0.2, dai: 7, rong: 0.5, luotDi: true, st: bac(50, 130), smpt: 0.2, choang: 0.8, vungR: 2, thu: 0.22 },
      s4: { kieu: 'banPhuocA', ten: 'Ban Phước Thần Thánh', phim: 'R', loai: 'phep', hoi: [120, 105, 90], mana: 0, tung: 0.4, tam: 4, tuThan: true, vungR: 5, song: [7, 8, 9], st: [180, 280, 380], choang: 1.2, giap: [50, 75, 100], ban: [20, 30, 40], thu: 0.3, di: 0 },
    },
  },
  tn(u) { const r = []; if (u.nhoTran?.agToi) r.push({ chu: '+' + Math.floor(u.nhoTran.agToi), mau: '#e8c08a' }); return r; },
  duoc(tr, u, k) { const c = u.gt.chieu[k]; if (k === 's2' && u.nho.agKhien) return false; return !!thanhDia(u) || !(c.ton > 0) || u.mana >= c.ton; },
  dau(u) {
    const T = u.nhoTran.agToi || 0; u.cs.giap += T; u.cs.khang += T; Object.assign(u.nho, { agTu: -9, agNhan: 0, agPhep: 0, agChuy: 0, agLan: 0, agMa: -1, agDia: null, agKhien: null, agYen: 0, agHoi: 0, agMoi: null, agGay: -9 }); if (u.n.vungTam) u.mana = 80;
    if (u.n.xichDai) Object.assign(u.gt.chieu.s1, { tam: 3.1, xa: 8 }); u.kPhep = [{ ten: 'agNoi', het: Infinity, vo: voLop('agNoi') }];
  },
  duTN(u) { u.mana = Math.max(u.mana, 60); },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (n.agTu === undefined) return; if (!u.kPhep?.some(o => o.ten === 'agNoi') && (n.agPhep -= DT) <= 0) lopNoi(tr, u);
      if (n.agChuy > 0) n.agChuy -= DT; const D = thanhDia(u), i = Math.max(0, u.capC.s4 - 1); if (D) u.mana = u.manaMax;
      tr.congThu(u, 'ducTin', Math.floor(u.mana / 10 + 1e-6) * (1.5 + 0.15 * u.cap), 0.05); if (D) tr.congThu(u, 'thanhDia', u.gt.chieu.s4.giap[i], 0.05);
      // Hồi Phục: cả hai yên 4 giây thì đổi Đức Tin lấy máu
      const cho = u.n.banTayAm ? 3 : 4, yen = b => tr.t - Math.max(b.biDanhLuc ?? -9, b.nho.agGay ?? -9, b.trungLuc ?? -9) >= cho; if (tr.t < cho || !yen(u) || u.mana < 5 || u.gay) { n.agHoi = 0; n.agMoi = null; return; }
      const ban = tr.bans(u).filter(b => b !== u && b.mau > 0 && b.mau < b.mauMax && kc(b, u) < 5 && yen(b)).sort((a, b) => a.mau / a.mauMax - b.mau / b.mauMax)[0]; if (!ban && u.mau >= u.mauMax - 1) { n.agMoi = null; return; }
      n.agMoi = ban ? ban.ben : u.ben; n.agHoi += DT; if (n.agHoi < 0.5 - 1e-9) return; n.agHoi -= 0.5; const v = (20 + 2 * u.cap + 0.12 * songGiap(tr, u)) / 2 * (u.n.banTayAm ? 1.3 : 1); u.mana = Math.max(0, u.mana - 5); if (u.mau < u.mauMax) tr.hoiMau(u, v, 'chieu'); if (ban) tr.hoiMau(ban, v, 'chieu'); tr.bao('auHoi', { u: u.ben, d: ban ? ban.ben : null });
    },
    nhan(tr, u) { u.nho.agGay = tr.t; return 1; },
    /** Bị đánh thì thêm Đức Tin: đòn thường 3, chiêu 8 (mỗi chiêu một lần trong nửa giây) */
    giam(tr, u, tu, { chieu }) {
      if (!tu || tu === u) return 1; const n = u.nho; if (!chieu || chieu === 'danh') { nhanTin(tr, u, 3); if (u.n.gaiThanh && u.khien.some(k => k.ag && k.v > 0)) tr.satThuong(u, tu, 0.1 * songGiap(tr, u), 'phep', { chieu: 'mon' }); }
      else if (chieu in tu.gt.chieu && (n.agTin !== tu.ben + chieu || tr.t - n.agTinT > 0.5)) { n.agTin = tu.ben + chieu; n.agTinT = tr.t; nhanTin(tr, u, 8); } return 1;
    },
    /** Chùy Thánh */
    trungDanh(tr, u, d) { const n = u.nho, D = u.n.phanTruyen && thanhDia(u); if (n.agChuy > 0 && !D) return; const nhe = n.agChuy > 0; if (!nhe) n.agChuy = u.n.nhipChuy ? 3.5 : 5; tr.satThuong(u, d, (20 + 4 * u.cap + 0.2 * songGiap(tr, u)) * (nhe ? 0.6 : 1), 'phep', { chieu: 'an', huong: u.g }); tr.bao('auChuy', { u: u.ben, x: d.x, z: d.z }); },
    chet(tr, u) { const D = u.nho.agDia; if (D) D.het = 'tan'; return false; },
  },
  /** Cùng Một Đức Tin: một lần mỗi hiệp giữ mạng cho bạn đứng trong Thánh Địa (Solo thì cho mình) */
  giuMang(tr, b, u) { const D = thanhDia(b); if (!b.n.cungDucTin || b.nho.agCuu || !D || b.mau <= 0 || kc(D, u) > D.r || (tr.doi2 && u === b)) return false; b.nho.agCuu = true; u.mienST = Math.max(u.mienST || 0, 1); tr.bao('auCuu', { u: u.ben }); return true; },
  kieu: {
    chuyXich(tr, u, g, y, d) {
      const c = g.c; if (y.ngam !== undefined && g.pha !== 'thu') u.g = xoayToi(u.g, y.ngam, 8 * DT); const quay = c.tam;
      if (g.pha === 'tich') {
        if (y.giu && g.t >= 0.25 && !g.nem) { if (!thanhDia(u) && u.mana < c.tonNem) { g.pha = 'quetA'; g.t = 0; return; } g.nem = true; g.nh = 0; tr.bao('auQuay', { u: u.ben }); }
        if (g.nem && (g.nh += DT) >= 0.4 - 1e-9) { g.nh -= 0.4; const st = c.stQ[u.capC.s1 - 1] + 0.05 * songGiap(tr, u), V = { x: u.x, z: u.z, r: quay }; let co = false; for (const e of tr.quetTrung(u, V, st) || []) if (tr.satThuong(u, e, st, 'phep', { chieu: 's1', huong: goc(u, e) })) co = true; if (co) toiLuyen(tr, u, u.soChieu); tr.bao('agVong', { u: u.ben, r: quay, co }); }
        if (y.giu && g.t < c.tich) return; if (!g.nem) { g.pha = 'quetA'; g.t = 0; return; }
        g.he = g.t < 0.4 ? 0.7 : 0.7 + 0.3 * kep((g.t - 0.4) / 0.4, 0, 1); g.du = g.t >= 0.8; g.pha = 'nemA'; g.t = 0; if (y.xa) g.xa = Math.min(c.xa, y.xa); g.den = diemNgam(tr, u, g); g.bay = 0.16 + kc(u, g.den) * 0.03; baoVung(tr, u, g.den, c.vungXa, g.bay, 1.3); tr.bao('auguNem', { u: u.ben, x: g.den.x, z: g.den.z, r: c.vungXa, giay: g.bay }); return;
      }
      if (g.pha === 'quetA' && g.t >= 0.14) {
        const st = tr.stChieu(u, 's1') + 0.15 * songGiap(tr, u), V = { x: u.x, z: u.z, r: quay }; let co = false; tr.bao('auQuet', { u: u.ben, x: u.x, z: u.z, r: quay });
        for (const e of tr.quetTrung(u, V, st) || []) if (tr.satThuong(u, e, st, 'phep', { chieu: 's1', huong: goc(u, e) })) { co = true; if (!(e.nho.agDay > tr.t)) { e.nho.agDay = tr.t + 4; tr.day(e, goc(u, e), c.day, u); } } if (co) toiLuyen(tr, u, u.soChieu); tra(u, c.ton); return tr.thuChieu(u, g);
      }
      if (g.pha === 'nemA' && g.t >= g.bay) {
        const p = g.den, st = (c.stN[u.capC.s1 - 1] + c.smptN * u.cs.smpt + 0.25 * songGiap(tr, u)) * g.he; let co = false; tr.bao('auGiang', { u: u.ben, x: p.x, z: p.z, r: c.vungXa });
        noTron(tr, u, p.x, p.z, c.vungXa, st, { chieu: 's1', sau: e => { co = true; tr.lamCham(e, 0.4, 1); if (u.n.giangToi && g.du && kc(e, p) < 0.7 + e.r * 0.5) giuChan(tr, u, e, 0.5); } }); if (co) toiLuyen(tr, u, u.soChieu); tra(u, c.tonNem); tr.thuChieu(u, g);
      }
    },
    dungTruoc(tr, u, g) {
      if (g.pha !== 'tung' || g.t < g.c.tung) return; const c = g.c, i = u.capC.s2 - 1, v = c.khien[i] + 0.4 * songGiap(tr, u), ban = u.n.loiThe && tr.bans(u).filter(b => b !== u && b.mau > 0 && kc(b, u) < 5).sort((a, b) => kc(a, u) - kc(b, u))[0];
      const k = tr.taoKhien(u, v * (u.n.loiThe && !tr.doi2 ? 1.2 : 1), 4); k.ag = true; if (ban) tr.taoKhien(ban, v * 0.5, 4); tr.bao('auCam', { u: u.ben, x: u.x, z: u.z, r: c.tam }); for (const e of tr.dichs(u)) if (kc(e, u) < c.tam + e.r && !(e.tang > 0) && !(e.vang > 0)) giuChan(tr, u, e, c.khieu[i], 'khieu'); tra(u, c.ton); tr.thuChieu(u, g);
    },
    khienDan(tr, u, g, y) {
      const c = g.c, n = u.nho; if (g.pha === 'tung') {
        if (y.ngam !== undefined) u.g = y.ngam; if (g.t < c.tung) return; const p = choDung(tr, u, Math.min(c.dai, y.keo || !u.nguoi ? Math.max(2, Math.min(c.dai, g.xa + 0.6)) : c.dai)), st = tr.stChieu(u, 's3'), da = new Set(), dai = kc(u, p); tra(u, c.ton); g.den = p; n.agKhien = true;
        tr.banTen(u, { loai: 's3', hinh: 'khienAug', huong: u.g, toc: 14, dai: Math.max(0.6, dai), rong: c.rong, st, loaiST: 'phep', xuyen: true, xuyenCot: true, khiBay(t, _, q) { for (const b of t.bans(u)) if (b !== u && b.mau > 0 && !da.has(b.ben) && kc(b, q) < c.rong + b.r) { da.add(b.ben); t.khienPhep(b, 'agKhien', t.t + 4, voLop('agKhien')); } }, khiHet() { n.agKhien = null; } });
        g.pha = 'choA'; g.t = 0; return;
      }
      if (g.pha === 'choA') { if (g.t < 0.15) return; g.pha = 'bayA'; g.t = 0; g.bay = 0.18 + kc(u, g.den) / 16; baoVung(tr, u, g.den, c.vungR, g.bay, 1.4); tr.bao('auNhay', { u: u.ben, x: u.x, z: u.z, x1: g.den.x, z1: g.den.z, giay: g.bay }); }
      if (g.pha === 'bayA' && bayToi(tr, u, g, g.den, g.bay, 1.5)) { n.agKhien = null; tr.bao('auDap', { u: u.ben, x: u.x, z: u.z, r: c.vungR }); for (const e of tr.quetTrung(u, { x: u.x, z: u.z, r: c.vungR }, 0) || []) if (e.chanLuc !== tr.t) giuChan(tr, u, e, c.choang); tr.khienPhep(u, 'agKhien', tr.t + 4, voLop('agKhien')); tr.thuChieu(u, g); }
    },
    banPhuocA(tr, u, g) {
      const c = g.c, i = u.capC.s4 - 1; if (g.pha !== 'tung' || g.t < c.tung) return; const st = c.st[i] + 0.5 * songGiap(tr, u), giay = c.song[i]; tr.bao('auPhuoc', { u: u.ben, x: u.x, z: u.z, r: c.vungR, giay });
      for (const e of tr.quetTrung(u, { x: u.x, z: u.z, r: c.tam }, st, { quaCot: true }) || []) if (tr.satThuong(u, e, st, 'phep', { chieu: 's4', huong: goc(u, e) })) giuChan(tr, u, e, c.choang);
      const nhom = tr.doi2 ? tr.bans(u).filter(b => b !== u && b.mau > 0) : [u]; for (const b of [u, ...tr.bans(u)]) if (b.mau > 0 && kc(b, u) < c.vungR) tr.giaiKC(b); for (const b of nhom) { tr.congThu(b, 'banPhuocA', c.ban[i], giay); b.nhanh.push({ m: 0.2, t: giay }); }
      u.nho.agDia = tr.themVat({ loai: 'thanhDia', u: u.ben, x: u.x, z: u.z, r: c.vungR, song: giay, dat: false, buoc(t, v) { if (u.n.thanhLuySong) { v.x = u.x; v.z = u.z; } for (const b of new Set([u, ...t.bans(u)])) if (b.mau > 0 && kc(b, v) < v.r) b.mienKC = Math.max(b.mienKC, 0.05); } }); u.mana = u.manaMax; tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'xichDai', ten: 'Xích Dài', mota: 'Tầm quay 2.6 thành 3.1 đv, tầm ném 7 thành 8 đv' }, { id: 'banTayAm', ten: 'Bàn Tay Ấm', mota: 'Hồi Phục mạnh hơn 30%, bắt đầu sau 3s' }, { id: 'vungTam', ten: 'Vững Tâm', mota: 'Đầu hiệp có 80 Đức Tin' }],
    6: [{ id: 'nhipChuy', ten: 'Nhịp Chùy', mota: 'Chùy Thánh mỗi 3.5s thay vì 5s' }, { id: 'loiThe', ten: 'Lời Thề', mota: 'Khiên của Đứng Trước Ta trao cho đồng đội gần nhất 50%. Solo: khiên +20%' }, { id: 'toiHaiLua', ten: 'Tôi Hai Lửa', mota: 'Tôi Luyện cho +0.9 thay vì +0.6' }],
    9: [{ id: 'giangToi', ten: 'Giáng Tội', mota: 'Giữ chùy đủ 0.8s thì choáng 0.5s kẻ ở giữa chỗ chùy rơi' }, { id: 'khienVong', ten: 'Khiên Vọng', mota: 'Khiên Phép vỡ thì hồi 5% máu tối đa cho người mang' }, { id: 'gaiThanh', ten: 'Gai Thánh', mota: 'Đang có khiên của Đứng Trước Ta: kẻ đánh thường chịu lại 10% song giáp' }],
    12: [{ id: 'phanTruyen', ten: 'Phán Truyền', mota: 'Trong Thánh Địa mọi đòn thường đều có Chùy Thánh, 60% phần cộng thêm' }, { id: 'cungDucTin', ten: 'Cùng Một Đức Tin', mota: 'Một lần mỗi hiệp: bạn trong Thánh Địa nhận đòn chí tử thì còn 1 máu, miễn sát thương 1s. Solo: cho chính mình' }, { id: 'thanhLuySong', ten: 'Thành Lũy Sống', mota: 'Thánh Địa đi theo Augustus' }],
  },
  lenh: { ten: 'Đứng sau ta!', hinh: '🛡️', chieu: 's2', mota: 'Dựng khiên, khiêu khích địch ở gần' },
  may: { loi: ['laoVao', 'canBang'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 2], 6: [0, 2], 9: [0, 2], 12: [0, 1] } },
  /** Gặp Augustus: thả chiêu nhỏ phá Khiên Phép trước chiêu cuối; Thánh Địa mở thì ra ngoài mà chờ */
  gap(tran, u, d, m, y, di) {
    if (y.chieu === 's4' && d.kPhep?.length && ['s1', 's2', 's3'].some(k => u.capC[k] > 0 && u.hoi[k] < 1.5)) delete y.chieu; const D = d.nho.agDia; if (u.gay || !D || D.het) return;
    if (kc(u, D) < D.r + 0.4 && u.mau < 0.75 * u.mauMax && !(u.kk)) { const g = kc(D, u) > 0.1 ? goc(D, u) : goc(d, u); Object.assign(y, { mx: Math.sin(g), mz: Math.cos(g) }); }
  },
  nghi: nghiChung({
    cuLy(o) { const { u } = o; return u.kPhep?.length || u.nho.agDia || u.mana >= 40 ? 1.3 : 2; }, quaKhien: true, giu(o, k) { return k === 's1' ? !!o.y.giuA : false; },
    /** Đang quay chùy: đủ 0,8 giây thì thả, địch sắp chạy ra thì thả sớm */
    tha(o) { const g = o.u.gay; if (!g.nem && !o.m.giuA) return true; return g.t >= 0.85 || (g.t > 0.5 && o.k > 4 && o.k < 7) || o.k > 6.4; },
    chon(o) {
      const { u, d, k, mep, co, mauU, mauD, tran } = o, D = thanhDia(u), tin = D ? 100 : u.mana, ban = tran.bans(u).some(b => b !== u && b.mau > 0 && (b.choang > 0 || b.troi > 0)), sap = d.gay && d.gay.ten !== 'danh'; if (o.batTu) return null; o.m.giuA = false;
      if (co('s4') && k < 3.6 && (mauU < 0.6 || sap || ban || mauD < 0.35)) return 's4';
      if (co('s2') && mep < 2.5 && !(d.nho.kkNghi > tran.t) && !o.ketD && (sap || ['s1', 's2', 's3'].some(q => d.capC[q] > 0 && d.hoi[q] < 0.8))) return 's2';
      if (co('s3') && k > 2.6 && k < 7 && !o.ketD && (tin >= 55 || k > 4) && !(tran.san.vuc && Math.min(tran.bien.w - Math.abs(d.x), tran.bien.h - Math.abs(d.z)) < 0.8)) return 's3';
      if (co('s1')) { if (mep < 2.1 && !(o.ketD || d.kk)) return 's1'; if ((o.ketD || d.kk || (k > 2.6 && k < 6.2 && (tin > 55 || d.gay))) && tin >= 25) { o.m.giuA = o.y.giuA = true; return 's1'; } if (mep < 2.1) return 's1'; }
      return null;
    },
  }),
};
