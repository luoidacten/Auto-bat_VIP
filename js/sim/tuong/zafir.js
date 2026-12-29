// ZAFIR, Thợ Săn Quỷ Quyệt. Luật theo DOT_16.md mục 9.
// 1,6 giây không đánh, không trúng đòn thì tan vào cát (cháy, độc, lửa không tính; chiêu trượt không làm lộ); ném S2 là tàng hình ngay. Đòn đầu tiên từ bóng tối là Vồ Mồi. Nanh nhặt được giữ tới hết trận (nằm ở u.nhoTran).
import { goc, kc, diem, tuSauLung, lechGoc } from '../toan.js';
import { hetDa, bac, quat, vung, bayToi, phongToi, hen, nguyDoan, diemNgam, baoVung } from '../chieuchung.js';
import { nghiChung, huongThoat, dangRaChieu } from '../maychung.js';
import { taoAnh, diAnh } from '../aoanh.js';
const TAN = { cho: 1.6, lau: 8, hoi: 0.015, hoiMat: 0.03, hoiGiay: 4, nhanh: 0.2 }, choTan = u => u.n.mauLanh ? 1 : TAN.cho, NGUONG = [0.12, 0.15, 0.18], hang = (u, k) => Math.max(0, u.capC[k] - 1), laTuong = d => !!d.nho && !!d.cs && d.ben !== undefined, sau = (d, xa = 1.05) => diem(d, d.g + Math.PI, xa);
/** Số Nanh đang có, giữ qua các hiệp */
export const nanhZ = u => u.nhoTran?.zfNanh || 0;
/** Con Mồi đang bị Cuộc Săn Đêm đánh dấu */
export const moiZ = (tr, u) => u.nho.zfMoi && u.nho.zfMoi.t > tr.t ? tr.tuong[u.nho.zfMoi.ben] : null;
const nguongZ = u => Math.min(0.2, NGUONG[hang(u, 's4')] + (u.n.nanhCuoi ? Math.min(0.05, nanhZ(u) * 0.001) : 0));
function capHut(u) { const n = u.nho, h = u.n.vongNanh ? Math.min(0.1, 0.02 * Math.floor(nanhZ(u) / 10)) : 0; u.cs.hutMau = (u.cs.hutMau || 0) + h - (n.zfHut || 0); n.zfHut = h; }
function themNanh(tr, u, v) { u.nhoTran.zfNanh = nanhZ(u) + v; u.cs.smvl += v; capHut(u); tr.bao('zfNanh', { u: u.ben, so: nanhZ(u), them: v }); }
/** Vào tàng hình. kieu: 'tan' (Tan Vào Cát), 'vung' (vùng tối S2), 'san' (Cuộc Săn Đêm) */
function an(tr, u, t, kieu) {
  const n = u.nho, moi = !(u.tang > 0); if (!moi) { u.tang = Math.max(u.tang, t); return true; } if (u.loLuc > tr.t || n.zfLo > tr.t) return false; tr.anThan(u, t); if (!(u.tang > 0)) return false;
  n.zfKieu = kieu; n.zfTu = tr.t; n.zfVetT = tr.t + 1; tr.bao('zfTan', { u: u.ben, x: u.x, z: u.z, kieu });
  if (u.n.aoAnhHM && tr.t > (n.zfAnh || 0)) { n.zfAnh = tr.t + 2; const h = Math.hypot(u.vx || 0, u.vz || 0) > 0.6 ? Math.atan2(u.vx, u.vz) : u.g; taoAnh(tr, u, { song: 2, mau: 0.08, g: h, lao: true, buoc(t2, v) { diAnh(t2, v, h, u.cs.tocChay); } }); } return true;
}
const cong = u => 40 + 8 * u.cap + 0.35 * u.cs.smvl;
/** Sát thương Cắn Cổ lên d, chưa trừ giáp */
const canST = (tr, u, d, he = 1) => (tr.stChieu(u, 's4') * (1 + 0.5 * Math.min(1, (1 - d.mau / d.mauMax) / 0.75))) * he;
function danhDau(tr, u, d, he = 1) { const n = u.nho; n.zfMoi = { ben: d.ben, t: tr.t + 3.5, he, an: true }; n.zfCan = n.zfXong = false; an(tr, u, 3.5, 'san'); tr.moLai(u, 's4', 3.5, { kieu: 'canCoZ', ten: 'Cắn Cổ', tung: 0.4, thu: 0.16, tuThan: true, tuDo: true, di: 0.7 }); tr.bao('zfMoi', { u: u.ben, d: d.ben, x: d.x, z: d.z, giay: 3.5 }); }

export default {
  id: 'zafir', lung: true,
  tap: [{ ten: 'Tan vào cát', hinh: '🌫️', lam(tr, u) { u.nho.zfLo = 0; an(tr, u, 0.5, 'tan'); }, dang: u => u.tang > 0 }, { ten: 'Thêm 10 Nanh', hinh: '🦷', lam: (tr, u) => themNanh(tr, u, 10) }],
  so: {
    ten: 'Zafir', mau: 0x4f79c4, mauChu: '#8fb4ff',
    chiso: { mau: [1460, 166], smvl: [62, 3.4], giap: [28, 3.6], khang: [30, 1.6], tocDanh: [0.74, 2.8], tocChay: 3.65, tam: 1.7, mana: [300, 36] },
    danh: { tung: 0.18, thu: 0.22, xa: false }, noiTai: { ten: 'Tan Vào Cát' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'vuotBao', ten: 'Vuốt Báo', phim: 'Q', loai: 'vl', hoi: bac(6, 4), mana: 25, tung: 0.12, tam: 2.5, goc: 115, nhip: 0.17, st: bac(30, 80), smvl: 0.38, thu: 0.14, di: 0.5 },
      s2: { kieu: 'manDemZ', ten: 'Màn Đêm Lạnh', phim: 'E', loai: 'vl', giuTang: true, hoi: bac(14, 10), mana: 45, tung: 0.14, xa: 6, vungXa: 2.5, bay: 0.3, lam: bac(0.35, 0.45), giay: 4, st: bac(60, 180), smvl: 0.55, thu: 0.08, di: 0.7 },
      s3: { kieu: 'baoVoZ', ten: 'Báo Vồ', phim: 'F', loai: 'vl', luotDi: true, hoi: bac(13, 9), mana: 40, tung: 0.12, xa: 5, vungR: 1.2, bay: 0.34, st: bac(50, 150), smvl: 0.5, choang: 0.6, thu: 0.1 },
      s4: { kieu: 'sanDemZ', ten: 'Cuộc Săn Đêm', phim: 'R', loai: 'vl', giuTang: true, hoi: [110, 95, 80], mana: 100, tung: 0.3, tam: 9, tuThan: true, st: [300, 450, 600], smvl: 1.3, thu: 0.05, di: 0.6 },
    },
  },
  tn(u) { const n = u.nho, r = [{ chu: String(nanhZ(u)), mau: '#8a7f68' }]; if (n.zfRanh === undefined) return []; return r; },
  dauMinh(tr, u) { return moiZ(tr, u) ? [{ hinh: 'nanhZF', so: nanhZ(u) }] : []; },
  dauDich(tr, u, d) { return moiZ(tr, u) === d ? [{ hinh: 'vuotZF' }] : []; },
  duoc(tr, u, k) { return k !== 's4' || tr.dichs(u).some(d => d.mau > 0 && !(d.vang > 0) && kc(u, d) - d.r <= u.gt.chieu.s4.tam); },
  dau(u) { Object.assign(u.nho, { zfRanh: 0, zfBi: false, zfGay: 0, zfHien: u.hienLuc || 0, zfKieu: null, zfTu: 0, zfHoiCon: TAN.hoiGiay, zfLo: 0, zfVo: 0, zfNanhT: 0, zfMoi: null, zfDem: {}, zfDau: {}, zfHut: 0, zfVet: null, zfVetT: 0, zfHoi: 0 }); u.tangGan = u.n.buocEm ? 1 : 1.5; u.cs.smvl += nanhZ(u); capHut(u); },
  /** Máy tìm Zafir: đi theo vệt cát mới nhất nó để lại */
  timDau(tr, u) { return u.nho.zfVet; },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (n.zfRanh === undefined || u.mau <= 0) return; const bi = n.zfBi, gay = u.gayRa > n.zfGay + 0.01; n.zfBi = false; n.zfGay = u.gayRa; if (bi || gay) n.zfRanh = tr.t; if (gay) n.zfHoiCon = TAN.hoiGiay;
      const M = n.zfMoi, moi = moiZ(tr, u), c = u.gay?.c;
      if (bi && u.tang > 0) { n.zfTrung = true; tr.hienHinh(u); n.zfLo = tr.t + (M ? 0.3 : 0.6); }
      if (u.hienLuc !== n.zfHien) { n.zfHien = u.hienLuc; n.zfKieu = null; if (!n.zfTrung) { if (M && u.gay && u.gay.ten !== 's4') M.an = false; if (u.gay?.ten === 'danh') u.gay.zfVo = true; else n.zfVo = tr.t + 2; n.zfRanh = Math.max(n.zfRanh, tr.t - 0.5); } n.zfTrung = false; }
      // Cuộc Săn Đêm: thấy Con Mồi ở mọi nơi, chạy nhanh về phía nó
      if (M && !moi && c?.kieu !== 'canCoZ') { n.zfMoi = null; delete u.lai.s4; if (!n.zfXong) u.hoi.s4 *= 0.6; tr.bao('zfHetSan', { u: u.ben }); }
      if (moi) { moi.loRo = tr.t + 0.05; if (moi.tang > 0) tr.soi(moi, 0.05); if (moi.mau <= 0) { n.zfMoi = null; delete u.lai.s4; if (!n.zfXong) u.hoi.s4 *= 0.6; } else { if (M.an && tr.t > n.zfLo) an(tr, u, Math.max(0.05, M.t - tr.t), 'san'); chayToi(u, moi, 0.4); } }
      if (n.zfCan && c?.kieu !== 'canCoZ') { n.zfCan = false; if (!n.zfXong) { u.hoi.s4 *= 0.5; n.zfMoi = null; tr.bao('zfHut', { u: u.ben, ngat: true }); } }
      if (u.n.danhHoi) for (const d of tr.dichs(u)) if (d.mau > 0 && d.mau < 0.4 * d.mauMax) { d.loRo = tr.t + 0.05; chayToi(u, d, 0.12); }
      if (!tr.dichs(u).some(d => d.mau > 0)) { if (u.tang > 0) { n.zfTrung = true; tr.hienHinh(u); } themTranZ(tr, u); return; }
      // Tan Vào Cát
      if (n.zfKieu === 'tan') { if (tr.t - n.zfTu >= TAN.lau) { n.zfTrung = true; n.zfRanh = tr.t; tr.hienHinh(u); } else if (u.tang > 0) { u.tang = 0.5; u.nhanh.push({ m: TAN.nhanh, t: 0.05 }); if (n.zfHoiCon > 0 && tr.t >= n.zfHoi) { n.zfHoi = tr.t + 0.5; n.zfHoiCon -= 0.5; tr.hoiMau(u, 0.5 * (TAN.hoi * u.mauMax + TAN.hoiMat * (u.mauMax - u.mau)), true); } } }
      else if (!(u.tang > 0)) { n.zfKieu = null; if (!M && (!u.gay || u.gay.pha === 'thu') && !(u.choang > 0) && tr.t - n.zfRanh >= choTan(u)) an(tr, u, 0.5, 'tan'); }
      if (u.tang > 0 && tr.t >= n.zfVetT) { n.zfVetT = tr.t + 3; n.zfVet = { x: u.x, z: u.z }; tr.bao('zfVet', { x: u.x, z: u.z, huong: u.g }); }
      themTranZ(tr, u);
    },
    danh(tr, u, d, o) { const n = u.nho; n.zfDang = false; if (!laTuong(d) || !(u.gay?.zfVo || n.zfVo > tr.t)) return; n.zfVo = 0; n.zfDang = true; const lung = tuSauLung(goc(u, d), d.g); o.st = (o.st + cong(u)) * (lung ? 1.25 : 1); n.zfLung = lung; },
    trungDanh(tr, u, d) {
      const n = u.nho; if (u.nhanhDanh.zfS1) delete u.nhanhDanh.zfS1; if (!n.zfDang) return; n.zfDang = false; tr.lamCham(d, 0.3, 1); if (u.n.gamGiap) tr.giamThu(d, 'zfGam', 0.2, 0, 3); tr.bao('zfVo', { u: u.ben, d: d.ben, x: d.x, z: d.z, lung: n.zfLung });
      if (tr.t >= n.zfNanhT) { n.zfNanhT = tr.t + (u.n.themSan ? 6 : 8); themNanh(tr, u, 1); }
    },
    biTrung(tr, u, tu, ca, chieu) { if (tu && ca > 0 && tu.phe !== u.phe && !['dot', 'lua', 'vo'].includes(chieu)) u.nho.zfBi = true; },
    daGay(tr, u, d) { if (laTuong(d)) u.nho.zfDau[d.ben] = tr.t; },
  },
  kieu: {
    vuotBao(tr, u, g) {
      const c = g.c, cao = i => { const co = quat(tr, u, g, vung(u, { tam: u.n.vuotDai ? 3 : c.tam, goc: c.goc }), { sau: d => { if (laTuong(d)) { if (d.mau < 0.5 * d.mauMax && d.mau > 0) tr.satThuong(u, d, 0.2 * tr.stChieu(u, 's1'), 'vl', { chieu: 's1' }); g.dem = (g.dem || 0) + 1; } } }); tr.bao('zfCao', { u: u.ben, lan: i, tam: u.n.vuotDai ? 3 : c.tam, trung: !!co?.length }); };
      if (hetDa(g)) { cao(0); g.pha = 'cao'; g.t = 0; return; }
      if (g.pha === 'cao' && g.t >= c.nhip) { cao(1); if (g.dem >= 2) { tr.tangTocDanh(u, 'zfS1', 1, 1.5); u.hoi.danh = Math.min(u.hoi.danh, 0.05); } tr.thuChieu(u, g); }
    },
    manDemZ(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, xa = g.xa < 0.6 ? 0.01 : g.xa, p = diemNgam(tr, u, { ...g, xa }, 0.01), st = tr.stChieu(u, 's2'), cham = c.lam[hang(u, 's2')], dai = u.n.demDai ? 6 : c.giay; baoVung(tr, u, p, c.vungXa, c.bay, 1.1); tr.bao('zfNem', { u: u.ben, x: p.x, z: p.z, x0: u.x, z0: u.z, r: c.vungXa, giay: c.bay }); an(tr, u, 1.2, 'vung');
      hen(tr, u, c.bay, t => {
        t.bao('zfDem', { u: u.ben, x: p.x, z: p.z, r: c.vungXa }); for (const d of t.quetTrung(u, { ...p, r: c.vungXa }, st, { quaCot: true }) || []) if (t.satThuong(u, d, st, 'vl', { chieu: 's2', huong: goc(u, d) })) t.lamCham(d, cham, 1.5);
        t.themVat({ loai: 'demZF', u: u.ben, x: p.x, z: p.z, r: c.vungXa, song: dai, dat: false, nguy: c.vungXa, nguyNang: 0.35, con: u.n.demDai ? 4 : 2, dang: false, buoc(t2, v) {
          const n = u.nho, trong = u.mau > 0 && kc(u, v) < v.r; if (v.dang && !(u.tang > 0)) v.dang = false;
          if (trong && !v.dang && v.con > 0 && (!u.gay || u.gay.pha === 'thu') && t2.t - (u.hienLuc || -9) > 0.35 && an(t2, u, 1.5, 'vung')) { v.dang = true; v.con--; } if (trong && v.dang && n.zfKieu !== 'tan') u.tang = Math.max(u.tang, 1.5);
          for (const d of t2.dichs(u)) if (d.mau > 0 && kc(d, v) < v.r) { t2.cheMat(d, 2.5, 0.1); if (!(d.mu > 0)) t2.lamMu(d, 0.4); else if (!t2.mien(d)) d.mu = Math.max(d.mu, 0.2); }         // trong vùng tối: mù, đánh thường trượt
        } });
      }); tr.thuChieu(u, g);
    },
    baoVoZ(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) {
        g.zfAn = u.tang > 0; const gan = d.mau > 0 && !(d.vang > 0) && y.keo !== true && kc(u, d) - d.r <= c.xa + 0.2 && (tr.thay(u, d) || moiZ(tr, u) === d); g.den = gan ? diem(d, goc(d, u), d.r + u.r * 0.55) : diemNgam(tr, u, g); u.g = goc(u, gan ? d : g.den); g.bay = c.bay * Math.max(0.55, Math.min(1, kc(u, g.den) / 4)); g.pha = 'bay'; g.t = 0; baoVung(tr, u, g.den, c.vungR, g.bay, 1.5); tr.bao('zfNhay', { u: u.ben, x: u.x, z: u.z, x1: g.den.x, z1: g.den.z, giay: g.bay, tuAn: !!g.zfAn });
      }
      if (g.pha !== 'bay' || !bayToi(tr, u, g, g.den, g.bay, 1.15)) return; const st = tr.stChieu(u, 's3') * (c.he || 1), n = u.nho; let trung = false; tr.bao('zfDap', { u: u.ben, x: u.x, z: u.z, r: c.vungR });
      for (const e of tr.quetTrung(u, { x: u.x, z: u.z, r: c.vungR }, st, { quaCot: true }) || []) if (tr.satThuong(u, e, st, 'vl', { chieu: 's3', huong: goc(u, e) })) { if (g.zfAn) tr.choang(e, c.choang); if (laTuong(e)) { trung = true; if (e.mau < 0.4 * e.mauMax && !g.lai) g.hoan = true; } }
      if (g.hoan) u.hoi.s3 *= 0.5; if (g.zfAn) n.zfVo = tr.t + 1.5; if (trung && u.n.voKep && !g.lai) tr.moLai(u, 's3', 2, { ...c, kieu: 'baoVoZ', ten: 'Vồ Kép', xa: 3, he: 0.5, tung: 0.06 }); u.hoi.danh = Math.min(u.hoi.danh, 0.08); tr.thuChieu(u, g);
    },
    sanDemZ(tr, u, g, y, d) {
      if (!hetDa(g)) return; const c = g.c, duoc = e => e.mau > 0 && !(e.vang > 0) && kc(u, e) - e.r <= c.tam + 0.6, e = duoc(d) && y.ngam === undefined ? d : tr.dichs(u).filter(duoc).sort((a, b) => Math.abs(lechGoc(goc(u, a), u.g)) - Math.abs(lechGoc(goc(u, b), u.g)))[0];
      if (e) danhDau(tr, u, e); else { u.hoi.s4 = 3; u.mana = Math.min(u.manaMax, u.mana + c.mana); } tr.thuChieu(u, g);
    },
    canCoZ(tr, u, g) {
      const n = u.nho, m = n.zfMoi ? tr.tuong[n.zfMoi.ben] : null; if (!m) { u.gay = null; return; }
      if (!g.zfBat) { if (kc(u, m) - m.r > 3.5) { u.gay = null; u.lai.s4 = { ...g.L, t: Math.max(0.05, n.zfMoi.t - tr.t) }; tr.bao('zfXa', { u: u.ben }); return; } g.zfBat = true; n.zfCan = true; n.zfMoi.t = Math.max(n.zfMoi.t, tr.t + 0.9); tr.bao('zfRinh', { u: u.ben, d: m.ben, giay: g.c.tung }); nguyDoan(tr, u, [u.x, u.z, m.x, m.z], 0.8, g.c.tung, 2.6); }
      if (g.pha === 'tung' && m.mau > 0) u.g = goc(u, m); if (hetDa(g)) { if (m.mau <= 0 || kc(u, m) - m.r > 5) return hutZ(tr, u, g); g.pha = 'vo'; g.t = 0; tr.bao('zfLao', { u: u.ben, d: m.ben }); }
      if (g.pha !== 'vo') return; const r = phongToi(tr, u, g, m, 26, 0.4); if (r === null) return hutZ(tr, u, g); if (!r) return;
      n.zfXong = true; const he = n.zfMoi.he, st = canST(tr, u, m, he), h = goc(u, m); tr.hienHinh(u); tr.bao('zfCan', { u: u.ben, d: m.ben, x: m.x, z: m.z, huong: h }); tr.satThuong(u, m, st, 'vl', { chieu: 's4', huong: h, cuoi: true });
      if (m.mau > 0 && !(m.vang > 0) && !(m.mienST > 0) && !(m.hoaVang > 0) && !(m.khoaMau > 0) && !m.batTu && m.mau < nguongZ(u) * m.mauMax) tr.satThuong(u, m, (m.mau + m.khien.reduce((s, k) => s + k.v, 0)) * 3 + 50, 'chuan', { chieu: 'tuong', xuyenKhien: true });
      n.zfMoi = null; const chet = m.mau <= 0; if (chet) { themNanh(tr, u, 3); tr.hoiMau(u, 0.2 * u.mauMax); u.hoi.s4 *= 0.6; tr.bao('zfDiet', { u: u.ben, d: m.ben, x: m.x, z: m.z }); n.zfLo = 0; n.zfTrung = true; an(tr, u, 2, 'vung'); }
      if (u.n.chuaSonLam) { const ke = chet && tr.doi2 && he === 1 && tr.dichs(u).find(e => e !== m && e.mau > 0 && !(e.vang > 0) && kc(u, e) - e.r <= 9); if (ke) { tr.thuChieu(u, g); danhDau(tr, u, ke, 0.6); return; } if (!tr.doi2) tr.tangTocDanh(u, 'zfChua', 0.25, 5); }
      tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'vuotDai', ten: 'Vuốt Dài', mota: 'Vuốt Báo tầm 2.5→3 đv' }, { id: 'buocEm', ten: 'Bước Êm', mota: 'Địch chỉ thấy bóng mờ trong 1 đv thay vì 1.5' }, { id: 'themSan', ten: 'Thèm Săn', mota: 'Vồ Mồi cho Nanh cách nhau 6s thay vì 8s' }],
    6: [{ id: 'gamGiap', ten: 'Gặm Giáp', mota: 'Vồ Mồi giảm 20% giáp trong 3s' }, { id: 'demDai', ten: 'Đêm Dài', mota: 'Vùng tối kéo dài 6s, tàng hình lại được 4 lần' }, { id: 'vongNanh', ten: 'Vòng Nanh', mota: 'Mỗi 10 Nanh: +2% hút máu, tối đa +10%' }],
    9: [{ id: 'voKep', ten: 'Vồ Kép', mota: 'Báo Vồ trúng tướng thì trong 2s nhảy được lần nữa 3 đv, 50% sát thương' }, { id: 'mauLanh', ten: 'Máu Lạnh', mota: 'Tan Vào Cát sau 1s thay vì 1.6s' }, { id: 'danhHoi', ten: 'Đánh Hơi', mota: 'Địch dưới 40% máu hiện vị trí ở mọi nơi, +12% tốc chạy về phía nó' }],
    12: [{ id: 'chuaSonLam', ten: 'Chúa Sơn Lâm', mota: 'Kết liễu xong thì đánh dấu ngay kẻ khác, cắn lần hai 60% sát thương. Solo: cắn trúng thì +25% tốc đánh 5s' }, { id: 'aoAnhHM', ten: 'Ảo Ảnh Hoang Mạc', mota: 'Vào tàng hình thì để lại một bóng giả đi tiếp hướng cũ 2s' }, { id: 'nanhCuoi', ten: 'Nanh Cuối', mota: 'Mỗi Nanh thêm 0.1% ngưỡng kết liễu, tối đa +5%' }],
  },
  lenh: { ten: 'Săn đi!', hinh: '🐆', chieu: 's4', mota: 'Đánh dấu Con Mồi, hoặc cắn khi đã áp sát' },
  may: { loi: ['canBang', 'laoVao'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 2], 6: [0, 1, 2], 9: [0, 1], 12: [0, 2] } },
  /** Gặp Zafir: thấy nó hạ người sắp cắn thì dùng ngay chiêu lướt */
  gap(tran, u, d, m, y) { if (u.gay || d.gay?.c?.kieu !== 'canCoZ' || d.gay.pha !== 'tung' || d.nho.zfMoi?.ben !== u.ben) return; for (const k of ['s1', 's2', 's3', 'p']) if (u.gt.chieu[k]?.luotDi && tran.dungDuoc(u, k)) { y.chieu = k; y.ngamDat = y.ngam = huongThoat(tran, u, d, 4); return; } },
  nghi: nghiChung({
    cuLy: o => o.u.tang > 0 ? 1 : 1.3,
    toi(o) {
      const { u, d, k, m, tran } = o, n = u.nho; if (u.gay) return null; if (u.tang > 0) { if (k > 8 || (k < 1.7 && tuSauLung(o.h, d.g, 140))) return null; const q = sau(d, 0.95); if (k < 3.4 && !tuSauLung(o.h, d.g, 170) && tran.t - n.zfTu < 5) { const b = Math.sign(lechGoc(o.h, d.g)) || 1; return diem(d, d.g + b * Math.PI * 0.62, 1.9); } return q; }
      const cho = tran.t - n.zfRanh, tan = choTan(u); if (cho > 0.4 && k > 3.4 && (o.sat || k > 7) && o.mauD > 0.3) return diem(u, o.h + Math.PI * (k < 5 ? 0.85 : 0.5) * (m.vong || 1), 2);
      if (m.zfRut > tran.t && k < 6) return diem(u, huongThoat(tran, u, d, 4), 3); if (o.sat && !o.ketD && o.mauD > 0.4 && u.hoi.s1 > 1 && u.hoi.s3 > 2 && k < 3 && !(m.zfRutN > tran.t)) { m.zfRut = tran.t + tan + 0.2; m.zfRutN = tran.t + 6; } return null;
    },
    khongDanh: o => { const n = o.u.nho; return (o.u.tang > 0.1 && !(tuSauLung(o.h, o.d.g, 150) && o.mep < 1.5) && o.k > (o.u.tangGan || 1.5) + 0.1 && o.tran.t - n.zfTu < (n.zfKieu === 'tan' ? 5 : 1.6)) || (n.zfMoi && o.u.tang > 0 && o.tran.t < n.zfMoi.t - 1.2 && o.mep > 1.7); },
    chon(o) {
      const { u, d, k, mep, co, lai, tran, mauU, mauD, m } = o, n = u.nho, lung = tuSauLung(o.h, d.g, 150), an = u.tang > 0, giap = 100 / (100 + Math.max(0, d.cs.giap)), C = u.gt.chieu;
      if (lai('s4') && n.zfMoi && mep < 3.3) { const st = Math.min(0.65 * d.mauMax, canST(tran, u, d, n.zfMoi.he) * giap * (u.gt.can?.[1] || 1)); if (d.mau - st < nguongZ(u) * d.mauMax * 0.95 || n.zfMoi.t - tran.t < 0.9) return 's4'; }
      if (lai('s3') && mep > 0.8 && mep < 2.8) return 's3';
      if (co('s4') && k < 8.6 && !o.batTu && (mauD < 0.5 || (mauD < 0.65 && (co('s1') || co('s3'))) || (mauU < 0.35 && mauD < 0.8))) return 's4';
      if (an) return co('s3') && mep > 0.7 && mep < 4.7 && !dangRaChieu(o) && (lung || k > 3 || tran.t - n.zfTu > 2.5) ? 's3' : null;
      if (co('s1') && mep < (u.n.vuotDai ? 2.8 : 2.3) && (u.hoi.danh > 0.12 || o.ketD || mep > 1.6)) return 's1';
      if (co('s3') && mep > 1.3 && mep < 4.7 && (mauD < 0.4 || o.ketD || !o.sat || o.co('s1'))) return 's3';
      if (co('s2') && !o.batTu) { if (mauU < 0.6 && mep < 3 && u.hoi.s1 > 0.6) { o.y.xaDat = 0.1; m.zfRut = tran.t + 2; return 's2'; } if (mauU >= 0.6 && k < 6.2 && k > 1 && (!o.sat || u.hoi.s3 > 1)) return 's2'; }
      void C; return null;
    },
  }),
};
/** Chạy nhanh hơn khi hướng chạy đang chĩa về phía d */
function chayToi(u, d, m) { const v = Math.hypot(u.vx || 0, u.vz || 0); if (v > 0.3 && Math.abs(lechGoc(Math.atan2(u.vx, u.vz), goc(u, d))) < 1) u.nhanh.push({ m, t: 0.05 }); }
/** Kẻ vừa ngã mà Zafir có góp tay trong 10 giây thì được 3 Nanh */
function themTranZ(tr, u) { const n = u.nho; for (const d of tr.tuong) if (d.phe !== u.phe && !d.khach && !d.trong) { if (d.mau > 0) n.zfDem[d.ben] = false; else if (!n.zfDem[d.ben]) { n.zfDem[d.ben] = true; if (tr.t - (n.zfDau[d.ben] ?? -99) < 10) themNanh(tr, u, 3); } } }
function hutZ(tr, u, g) { const n = u.nho; n.zfXong = true; n.zfMoi = null; u.xuyen = false; tr.bao('zfHut', { u: u.ben }); tr.thuChieu(u, g); }
