// KAZUKI, song kiếm vô niệm. Luật theo DOT_3.md mục 5.
import { DT } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, vung, bac, quat, noTron, luotQua, canPha, trongSan } from '../chieuchung.js';
import { nghiChung, xaTuong } from '../maychung.js';
const nhip = (u, tr) => u.nho.nhip.filter(o => o.het > tr.t).slice(-2).map(o => o.k).join('');
function ghi(tr, u, k) { const n = u.nho; n.nhip = n.nhip.filter(o => o.het > tr.t).slice(-1); n.nhip.push({ k }); for (const o of n.nhip) o.het = tr.t + u.gt.noiTai.nho; tr.bao('kaNhip', { u: u.ben, chu: nhip(u, tr) }); }
const y = (u, v) => { u.nho.yk = Math.min(5, u.nho.yk + v); };
export default {
  id: 'kazuki',
  so: {
    ten: 'Kazuki', mau: 0x9ad0ff, nl: { ten: 'Ý Niệm', mau: '#9ad0ff' },
    chiso: { mau: [1450, 165], smvl: [60, 3.4], giap: [30, 3.8], khang: [31, 1.7], tocDanh: [0.75, 3], tocChay: 3.55, tam: 1.6, mana: [100, 0], hoiNL: 5, nlDau: 100 },
    danh: { tung: 0.18, thu: 0.22, xa: false }, noiTai: { ten: 'Song Kiếm', trai: 0.85, phai: 1.25, nho: 2 }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'taTram', ten: 'Tả Trảm', phim: 'Q', luot: 3, cach: 0.12, hoi: bac(5, 4), mana: 6, tung: 0.08, tam: 2.2, goc: 90, st: bac(45, 125), smvl: 0.4, di: 0.4, thu: 0.14 },
      s2: { kieu: 'huuTram', ten: 'Hữu Trảm', phim: 'E', luot: 3, cach: 0.12, hoi: bac(7, 5), mana: 9, tung: 0.12, tam: 2.6, goc: 150, st: bac(60, 160), smvl: 0.55, di: 0.3, thu: 0.18 },
      s3: { kieu: 'kiemQuyet', ten: 'Kiếm Thế Quyết', phim: 'F', hoi: bac(7, 5), mana: 22, tung: 0.12, st: bac(70, 190), smvl: 0.6, toc: 26, rong: 0.55, dai: 4, thu: 0.2 },
      s4: { kieu: 'tramVuc', ten: 'Vạn Cảnh Trảm Vực', phim: 'R', luotDi: true, hoi: [90, 75, 60], mana: 0, tung: 0.3, dai: 6, rong: 0.6, toc: 32, vungR: 3, giay: 4, st: [300, 450, 600], smvl: 1.1, no: [250, 375, 500], noSmvl: 0.8, thu: 0.2 },
      p: { kieu: 'nghichTram', ten: 'Nghịch Trảm', phim: 'Shift', theThu: true, hoi: [14], mana: 0, tung: 0.01, giay: 0.6, khung: 0.4, st0: 60, stCap: 10, smvl: 0.4, choang: 0.8, thu: 0.12, tuThan: true },
    },
  },
  tn: u => [{ n: u.nho.yk, max: 5, mau: '#dff2ff' }],
  dau(u) { Object.assign(u.nho, { nhip: [], yk: 0, thu: 0 }); },
  duoc: (tr, u, k) => k !== 's3' || !!u.n.iaido || nhip(u, tr).length === 2,
  noi: {
    danh(tr, u, d, o) { o.st *= u.gay?.dem ? u.gt.noiTai.phai : u.gt.noiTai.trai; },
    chan(tr, u, tu, { chieu }) {
      const n = u.nho; if (!(n.thu > tr.t) || !tu || chieu === 'lua') return false; if (n.do) return true; n.do = true; n.dich = tu; tr.bao('kaDo', { u: u.ben, huong: goc(u, tu) }); u.hoi.s3 = 0; y(u, 2); if (kc(u, tu) > 5.5 || tu.vang > 0) return true;
      const h = goc(u, tu), p = trongSan(tr, diem(tu, h, 1.3)); tr.gay(u, tu, 'p', h); tr.choang(tu, u.gt.chieu.p.choang); u.x = p.x; u.z = p.z; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; u.g = goc(u, tu); if (u.n.tramKhi) chuX(tr, u, u.g); return true;
    },
  },
  kieu: {
    taTram(tr, u, g) { if (!hetDa(g)) return; const c = g.c, H = vung(u, { tam: c.tam, goc: c.goc }); gatDan(tr, u, H); ghi(tr, u, 'A'); tr.bao('kaTram', { u: u.ben, huong: u.g, phai: false, trung: quat(tr, u, g, H) }); tr.thuChieu(u, g); },
    huuTram(tr, u, g) { if (!hetDa(g)) return; const c = g.c, H = vung(u, { tam: c.tam, goc: c.goc }); if (u.n.tramDan) gatDan(tr, u, H); ghi(tr, u, 'B'); tr.bao('kaTram', { u: u.ben, huong: u.g, phai: true, trung: quat(tr, u, g, H) }); tr.thuChieu(u, g); },
    kiemQuyet(tr, u, g, yd, d) {
      const c = g.c, n = u.nho; if (hetDa(g)) {
        g.the = u.n.iaido ? 'II' : nhip(u, tr) || 'AA'; n.nhip = []; const loan = n.yk >= 5; if (loan) n.yk = 0; y(u, 1); if (u.n.hopNhatK) tr.bot(u, 's4', 5); if (u.n.quyNhat) tr.moLai(u, 's3', 1.6, { kieu: 'quyNhat', tung: 0.06, toc: 28, dai: 4, rong: 0.55, thu: 0.14, luotDi: true });
        if (loan && kc(u, d) - d.r < 3.4 && d.mau > 0 && !(d.vang > 0)) { g.pha = 'loan'; g.t = 0.16; g.n = 0; tr.bao('kaLoan', { u: u.ben }); tr.choang(d, 0.9); return; } tr.bao('kaThe', { u: u.ben, the: g.the, huong: u.g });
        if (g.the === 'BB' || g.the === 'II') { g.pha = 'lao'; g.t = 0; }
        else { const H = { AA: { x: u.x, z: u.z, r: 2.8 }, AB: vung(u, { dai: 4.5, rong: 0.4 }), BA: vung(u, { tam: 2.9, goc: 120 }) }[g.the]; if (g.the === 'AB' && u.n.phaGiapK) for (const d of tr.quetTrung(u, H, 0, { vat: false }) || []) { if (d.khien.length) tr.bao('voKhien', { u: d.ben }); d.khien = []; }
          quat(tr, u, g, H, { sau(t) { if (g.the === 'AB') { tr.choang(t, 0.7); if (u.n.phaGiapK) t.giamGiap = { n: 3.75, t: 3 }; } if (g.the === 'BA') { tr.giamHoiMau(t, 0.4, 3); if (u.n.huyetTram) tr.dot(u, t, 'huyetK', 0.012 * t.mauMax, 3, 'vl'); } } }); return tr.thuChieu(u, g); }
      }
      if (g.pha === 'lao' && luotQua(tr, u, g, { ...c, dai: g.the === 'II' ? 5 : c.dai }, t => tr.gay(u, t, 's3', u.g))) tr.thuChieu(u, g);
      if (g.pha === 'loan' && g.t >= 0.16) { g.t = 0; g.n++; if (d.mau > 0 && !(d.vang > 0) && kc(u, d) < 4.2) { u.g = goc(u, d); tr.bao('kaNhat', { u: u.ben, n: g.n, x: d.x, z: d.z }); tr.gay(u, d, 's3', u.g + g.n, 1.8 / 5); } if (g.n >= 5) tr.thuChieu(u, g); }
    },
    quyNhat(tr, u, g) { if (hetDa(g)) { g.pha = 'lao'; g.t = 0; tr.bao('kaThe', { u: u.ben, the: 'QN', huong: u.g }); } if (g.pha === 'lao' && luotQua(tr, u, g, g.c, t => tr.gay(u, t, 's3', u.g, 0.5))) tr.thuChieu(u, g); },
    tramVuc(tr, u, g, yd, d) {
      const c = g.c; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.tam = null; u.no = 1.2; tr.bao('kaThe', { u: u.ben, the: 'S4', huong: u.g }); } if (g.pha !== 'lao') return; canPha(u); if (!luotQua(tr, u, g, c, t => { g.tam = { x: t.x, z: t.z }; })) return;
      const p = g.tam || diem(u, u.g, -1.5), st = tr.stChieu(u, 's4') / 16; let nhipV = 0, da = 0; tr.bao('kaVuc', { u: u.ben, x: p.x, z: p.z, r: c.vungR });
      tr.themVat({ loai: 'tramVuc', u: u.ben, x: p.x, z: p.z, r: c.vungR, nguy: c.vungR, nguyNang: 1.4, song: c.giay + 0.05, dat: false, tan(t, v) { const n = c.no[u.capC.s4 - 1] + c.noSmvl * u.cs.smvl; t.bao('kaTra', { u: u.ben, x: p.x, z: p.z, r: c.vungR }); noTron(t, u, p.x, p.z, c.vungR, n, { loai: 'vl', chieu: 's4' }); }, buoc(t, v) {
        if ((nhipV += DT) < 0.25) return; nhipV = 0; for (const d of t.quetTrung(u, { x: v.x, z: v.z, r: c.vungR }, st, { quaCot: true }) || []) { if (!t.mien(d)) d.camLuot = Math.max(d.camLuot, 0.3); t.satThuong(u, d, st, 'vl', { chieu: 's4', huong: goc(v, d) }); if (u.n.doanKhong && !(da & 1 << d.ben) && d.mau < 0.4 * d.mauMax) { da |= 1 << d.ben; t.choang(d, 0.8); } }
      } }); tr.thuChieu(u, g);
    },
    nghichTram(tr, u, g) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'thuThe'; g.t = 0; n.thu = tr.t + c.giay; n.do = false; } if (g.pha === 'khung') { if (g.t >= c.khung) tr.thuChieu(u, g); return; } if (g.pha !== 'thuThe') return;
      if (n.do) { if (g.t > 0.08) { n.thu = tr.t + 0.1; tr.thuChieu(u, g); } return; } if (g.t >= c.giay) { n.thu = 0; g.pha = 'khung'; g.t = 0; tr.bao('kaHut', { u: u.ben }); }
    },
  },
  nhanh: {
    3: [{ id: 'tinhTam', ten: 'Tĩnh Tâm', mota: 'Hồi 7 Ý Niệm mỗi giây thay vì 5', ap(u) { u.gt.chiso.hoiNL = 7; } }, { id: 'keoNhip', ten: 'Kéo Dài Nhịp', mota: 'Nhịp nhớ 3s thay vì 2s', ap(u) { u.gt.noiTai.nho = 3; } }, { id: 'kiemPhong', ten: 'Kiếm Phong', mota: 'Tả Trảm và Hữu Trảm xa hơn 20%', ap(u) { u.gt.chieu.s1.tam *= 1.2; u.gt.chieu.s2.tam *= 1.2; } }],
    6: [{ id: 'phaGiapK', ten: 'Phá Giáp', mota: 'Thế AB phá khiên, trừ 15% giáp trong 3s' }, { id: 'huyetTram', ten: 'Huyết Trảm', mota: 'Thế BA chảy máu 1,2% máu tối đa mỗi giây, 3s' }, { id: 'thauThi', ten: 'Thấu Thị', mota: 'Nghịch Trảm hồi 10s', ap(u) { u.gt.chieu.p.hoi = [10]; } }],
    9: [{ id: 'tramKhi', ten: 'Trảm Khí', mota: 'Nghịch Trảm thành công phóng chữ X bay 6 đv' }, { id: 'quyNhat', ten: 'Quy Nhất', mota: 'Sau Kiếm Thế Quyết dùng lại để lướt chém thêm 50%' }, { id: 'tramDan', ten: 'Trảm Đạn', mota: 'Tả Trảm, Hữu Trảm chém tan đạn, mỗi viên hồi 8 Ý Niệm' }],
    12: [{ id: 'iaido', ten: 'Iaido', mota: 'Kiếm Thế Quyết không cần nhịp, luôn lướt xuyên 5 đv', ap(u) { u.gt.chieu.s3.luotDi = true; } }, { id: 'doanKhong', ten: 'Đoạn Thời Không', mota: 'Địch dưới 40% máu trong Trảm Vực bị choáng 0,8s (1 lần)' }, { id: 'hopNhatK', ten: 'Hợp Nhất', mota: 'Mỗi Kiếm Thế Quyết giảm 5s hồi chiêu cuối' }],
  },
  lenh: { ten: 'Đỡ đòn!', hinh: '⚔️', chieu: 'p', mota: 'Vào thế Nghịch Trảm ngay' },
  may: { loi: ['canBang', 'laoVao', 'rinhRap'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [0, 2], 6: [0, 1], 9: [1, 2], 12: [2, 1] } },
  nghi: nghiChung({
    cuLy: o => 1.45, neKhien: 3.4,
    chon(o) {
      const { u, d, mep, k, co, tran, thay } = o, n = u.nho, C = u.gt.chieu, chu = nhip(u, tran), du = u.mana >= C.s3.mana;
      if (co('p') && thay && k < 4.6 && !o.ketD && ((thay.ten !== 'danh' && ['tung', 'lao', 'dam', 'nem'].includes(thay.pha) && tran.rnd() < 0.5) || (thay.ten === 'danh' && thay.t > 0.06 && !thay.da && o.sat && tran.rnd() < 0.05))) return 'p';
      if (co('s4') && k < 6 && !o.rinh && (o.mauD < 0.6 || o.ketD || o.mauU < 0.4) && xaTuong(tran, u, o.h, 5) > k * 0.6) return 's4'; if (o.lai('s3') && k < 4 && (o.mauU > 0.25 || o.mauD < 0.25)) return 's3';
      if (co('s3')) { if (u.n.iaido) { if (mep < 4.4) return 's3'; } else { const t = { AA: 2.4, AB: 4.1, BA: 2.5, BB: 3.6 }[chu]; if (mep < t) return 's3'; } }
      const capS3 = u.hoi.s3 < 1.6 && !u.n.iaido, muon = !capS3 ? null : mep > 2.4 ? 'BB' : thay && thay.ten !== 'danh' ? 'AB' : d.cs.hutMau > 0.1 || d.gt.noiTai.tang ? 'BA' : o.mauD < 0.5 ? 'AB' : 'AA';
      const ke = muon && (chu.length ? muon[chu.slice(-1) === muon[0] ? 1 : 0] : muon[0]), vua = kk => mep < C[kk].tam - 0.2;
      if (ke === 'A' && co('s1') && (vua('s1') || (chu && mep > 3 && false)) && u.mana - C.s1.mana >= (capS3 ? C.s3.mana : 0)) return 's1'; if (ke === 'B' && co('s2') && vua('s2') && (u.mana - C.s2.mana >= C.s3.mana || chu.length === 1)) return 's2';
      if (co('s1') && vua('s1') && (du && u.mana > 36 || chu.length === 1 || u.luot.s1?.n > 1)) return 's1'; if (co('s2') && vua('s2') && (u.mana > 40 || chu.length === 1 || u.luot.s2?.n > 1)) return 's2'; return null;
    },
  }),
};
/** Tả Trảm luôn gạt đạn nhỏ; có Trảm Đạn thì chém tan mọi viên và hồi Ý Niệm */
function gatDan(tr, u, H) {
  let s = 0; if (u.n.tramDan) { for (const p of tr.dan) if ((p.u - u.ben) % 2 && !p.het && kc(p, u) < H.tam + 0.4) { p.het = true; s++; tr.bao('phaDan', { u: u.ben, x: p.x, z: p.z, huong: p.huong }); } u.mana = Math.min(u.manaMax, u.mana + 8 * s); } else tr.phaDan(u, H);
}
function chuX(tr, u, h) { tr.banTen(u, { loai: 'p', hinh: 'chuXKiem', huong: h, toc: 18, dai: 6, rong: 0.6, st: tr.stChieu(u, 'p') * 0.6, xuyen: true }); }
