// HAKARI, ngàn nhát chém. Luật theo DOT_7.md mục 6. Trúng liên tục thì Nhịp dồn lên 30, đứt 2 giây là mất sạch. Từ 10 và 20 Nhịp mỗi đòn thường chém kèm 1, 2 nhát phụ; trần tốc đánh riêng 3,5 (Vô Tận Trảm: 4).
import { DT } from '../data.js';
import { goc, kc, diem, lechGoc, xoayToi } from '../toan.js';
import { hetDa, bac, vung, quat, noTron, hen, phongToi, truot } from '../chieuchung.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
const DAY = 30, them = (tr, u, k = 1) => { const n = u.nho; n.nhipLuc = tr.t; const cu = n.nhip; n.nhip = Math.min(DAY, n.nhip + k); if (Math.floor(cu / 5) !== Math.floor(n.nhip / 5)) tr.bao('hkNhip', { u: u.ben, n: n.nhip }); };
/** Mọi nhát trúng đều đi qua đây: Nhịp, hồi máu, chảy máu */
function nhat(tr, u, d) { const n = u.nho; them(tr, u); if (u.n.cuongKiem) tr.hoiMau(u, 3 + 0.5 * u.cap, true); if (u.n.chemXe && ++n.xe >= 8) { n.xe = 0; tr.dot(u, d, 'chemXe', 20 / 3 + 4 / 3 * u.cap, 3, 'vl'); tr.bao('hkXe', { u: u.ben, x: d.x, z: d.z }); } if (n.voTan > tr.t && u.n.voTanH && n.keo < 3 && ++n.demV >= 8) { n.demV = 0; n.keo += 0.3; n.voTan += 0.3; u.no += 0.3; } }
export default {
  id: 'hakari',
  tap: [{ ten: 'Đủ 30 Nhịp', hinh: '🎵', lam: (tr, u) => them(tr, u, DAY) }],      // nút ở Đấu Tập
  so: {
    ten: 'Hakari', mau: 0x4ad8ff,
    chiso: { mau: [1450, 165], smvl: [56, 3.1], giap: [29, 3.7], khang: [31, 1.6], tocDanh: [0.8, 3], tocChay: 3.65, tam: 1.7, mana: [0, 0] },
    danh: { tung: 0.1, thu: 0.12, xa: false }, noiTai: { ten: 'Nhịp Trảm', moi: 0.035, tan: 2, phu: 0.15 }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'lienTram', ten: 'Liên Trảm', phim: 'Q', hoi: bac(8, 6), mana: 0, tung: 0.06, nhip: 0.125, so: 12, tam: 2.4, goc: 100, st: bac(9, 25), smvl: 0.11, thu: 0.08, di: 0.85 },
      s2: { kieu: 'apSat', ten: 'Áp Sát', phim: 'E', luotDi: true, hoi: bac(10, 7), mana: 0, tung: 0.03, dai: 4, st: bac(40, 120), smvl: 0.4, thu: 0.08 },
      s3: { kieu: 'gatDan', ten: 'Gạt Đạn', phim: 'F', hoi: bac(14, 10), mana: 0, tung: 0.03, giay: 1.5, tam: 2.4, goc: 170, st: bac(0, 0), thu: 0.08, tuThan: true, di: 0.9 },
      s4: { kieu: 'voTanTram', ten: 'Vô Tận Trảm', phim: 'R', hoi: [90, 75, 60], mana: 0, tung: 0.2, giay: 6, hut: 0.15, bong: [0.4, 0.55, 0.7], st: [0, 0, 0], thu: 0.05, tuThan: true, di: 0.5 },
    },
  },
  tn: u => [{ n: u.nho.nhip || 0, max: DAY, mau: u.nho.voTan > 0 || u.nho.nhip >= 20 ? '#ffffff' : '#4ad8ff' }],
  dau(u) { Object.assign(u.nho, { nhip: 0, nhipLuc: -9, td0: u.cs.tocDanh, voTan: 0, xe: 0, demV: 0, keo: 0 }); if (u.n.kiemDai) { u.cs.tam += 0.34; u.gt.chieu.s1.tam *= 1.2; } },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (n.voTan > tr.t) { n.nhip = DAY; n.nhipLuc = tr.t; } else if (n.voTan) { n.voTan = 0; tr.bao('hkHet', { u: u.ben }); } if (n.nhip && tr.t - n.nhipLuc > (u.n.giuNhip ? 3.5 : u.gt.noiTai.tan)) { if (n.nhip >= 5) tr.bao('hkDut', { u: u.ben }); n.nhip = 0; }
      u.tranTD = n.voTan > tr.t ? 4 : 3.5; u.cs.tocDanh = Math.min(u.tranTD, n.td0 * (1 + u.gt.noiTai.moi * n.nhip)); if (u.n.nheChan && n.nhip >= 10) u.nhanh.push({ m: 0.12, t: 0.01 });
    },
    trungDanh(tr, u, d) {
      nhat(tr, u, d); const so = u.nho.nhip >= 20 ? 2 : u.nho.nhip >= 10 ? 1 : 0; if (so) tr.bao('hkPhu', { u: u.ben, x: d.x, z: d.z, so, day: u.nho.nhip >= DAY });
      for (let i = 0; i < so && d.mau > 0; i++) if (tr.satThuong(u, d, u.gt.noiTai.phu * u.cs.smvl, 'vl', { chieu: 'mon', huong: goc(u, d) })) nhat(tr, u, d);
      if (u.nho.voTan > tr.t && d.mau > 0) { const st = u.gt.chieu.s4.bong[Math.max(0, u.capC.s4 - 1)] * u.cs.smvl; tr.bao('hkBong', { u: u.ben, x: d.x, z: d.z }); const ca = tr.satThuong(u, d, st, 'vl', { chieu: 'mon', huong: goc(u, d) }); tr.hoiMau(u, (ca + u.cs.smvl) * u.gt.chieu.s4.hut, true); if (u.n.voTanH) nhat(tr, u, d); }
    },
    giam(tr, u, tu, { chieu }) { return (u.gay?.pha === 'gat' && chieu === 'danh' && tu && !tu.gt.danh.xa ? 0.75 : 1) * (u.n.tamTinh && u.nho.nhip >= 20 ? 0.85 : 1); },
  },
  kieu: {
    lienTram(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.pha = 'dam'; g.t = c.nhip; g.n = 0; } if (g.pha !== 'dam') return; if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 7 * DT); if (g.t < c.nhip) return; g.t = 0; g.n++; const H = vung(u, { tam: c.tam, goc: c.goc }); let co = quat(tr, u, g, H, { sau: e => nhat(tr, u, e) });
      if (u.n.songKiem) for (const e of tr.quetTrung(u, { ...H, g: u.g + Math.PI }, 0, { vat: false }) || []) if (!co || !co.includes(e)) { co = [...co || [], e]; if (tr.gay(u, e, 's1', goc(u, e), 0.5)) nhat(tr, u, e); } tr.bao('hkChem', { u: u.ben, huong: u.g, n: g.n, tam: c.tam, trung: co, sau: !!u.n.songKiem }); if (g.n < c.so) return;
      if (u.n.baoKiem) { tr.bao('hkBao', { u: u.ben, r: 2.8 }); noTron(tr, u, u.x, u.z, 2.8, 60 + 0.5 * u.cs.smvl, { loai: 'vl', chieu: 's1', sau: e => nhat(tr, u, e) }); } tr.thuChieu(u, g);
    },
    apSat(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.t = 0; tr.bao('hkLuot', { u: u.ben, x: u.x, z: u.z, huong: u.g }); if (!g.lai && u.nho.nhip >= 10) tr.moLai(u, 's2', 3, { ...c, tung: 0.02 }); g.pha = kc(u, d) - d.r - u.r > c.dai + 0.3 || !tr.thay(u, d) || Math.abs(lechGoc(goc(u, d), u.g)) > 0.7 ? 'nhay' : 'lao'; }
      if (g.pha === 'nhay') return void (truot(tr, u, g, u.g, c.dai, 0.2) && tr.thuChieu(u, g)); if (g.pha !== 'lao') return; const r = phongToi(tr, u, g, d, 20, 0.35); if (r === false) return; if (r) { tr.bao('hkTrung', { u: u.ben, x: d.x, z: d.z, huong: u.g }); if (tr.gay(u, d, 's2', u.g)) { nhat(tr, u, d); if (u.n.khoaBuoc) tr.lamCham(d, 0.3, 1); } u.hoi.danh = 0; } tr.thuChieu(u, g);
    },
    gatDan(tr, u, g, y, d) {
      const c = g.c; if (hetDa(g)) { g.pha = 'gat'; g.t = 0; tr.bao('hkGat', { u: u.ben, giay: c.giay }); } if (g.pha !== 'gat') return; if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 7 * DT); const H = vung(u, { tam: c.tam, goc: c.goc }), st = u.n.phanDanH ? tr.dan.filter(p => (p.u - u.ben) % 2 && !p.het && !p.cung && Math.hypot(p.x - u.x, p.z - u.z) < c.tam) : null, n = tr.phaDan(u, H);
      if (n) { them(tr, u, 2 * n); tr.bao('hkManh', { u: u.ben, n }); if (st) for (const p of st) if (p.het) tr.banTen(u, { loai: 'phanH', hinh: 'manhThep', huong: goc(u, d), toc: 22, dai: 8, rong: 0.14, st: Math.max(20, (p.st || p.stVat || p.no?.st || 60) * 0.5), loaiST: 'vl', chieu: 'mon' }); } if (g.t >= c.giay || (g.t > 0.4 && y.chieu && y.chieu !== 's3')) tr.thuChieu(u, g);
    },
    voTanTram(tr, u, g, y, d) {
      if (!hetDa(g)) return; const n = u.nho, c = g.c; n.voTan = tr.t + c.giay; n.nhip = DAY; n.nhipLuc = tr.t; n.keo = 0; n.demV = 0; u.no = c.giay; tr.bao('hkVoTan', { u: u.ben, giay: c.giay }); u.hoi.danh = 0;
      if (u.n.tramAnh) for (let i = 0; i < 3; i++) hen(tr, u, 0.1 + i * 0.12, t => { if (u.mau <= 0) return; const h = goc(u, d) + (i - 1) * 0.9; t.bao('hkAnh', { u: u.ben, x: d.x, z: d.z, huong: h, n: i }); if (kc(u, d) < 5.5 && d.mau > 0 && !(d.vang > 0) && t.satThuong(u, d, 80 + 0.5 * u.cs.smvl, 'vl', { chieu: 's4', huong: h })) nhat(t, u, d); }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'kiemDai', ten: 'Kiếm Dài', mota: 'S1 và đòn thường +20% tầm' }, { id: 'chemXe', ten: 'Chém Xé', mota: 'Mỗi 8 nhát trúng gây chảy máu 3s' }, { id: 'nheChan', ten: 'Nhẹ Chân', mota: 'Đủ 10 Nhịp +12% tốc chạy' }],
    6: [{ id: 'songKiem', ten: 'Song Kiếm', mota: 'S1 chém cả phía sau, mạnh 50%' }, { id: 'giuNhip', ten: 'Giữ Nhịp', mota: 'Nhịp giữ được 3.5s' }, { id: 'khoaBuoc', ten: 'Khóa Bước', mota: 'S2 trúng làm chậm 30% 1s' }],
    9: [{ id: 'baoKiem', ten: 'Bão Kiếm', mota: 'S1 kết bằng một vòng xoay 360°' }, { id: 'cuongKiem', ten: 'Cuồng Kiếm', mota: 'Mỗi nhát trúng hồi 3 +0.5 mỗi cấp máu' }, { id: 'phanDanH', ten: 'Phản Đạn', mota: 'S3 dội đạn lại với 50% sát thương' }],
    12: [{ id: 'tramAnh', ten: 'Trảm Ảnh', mota: 'S4 mở bằng 3 dư ảnh lao chéo' }, { id: 'voTanH', ten: 'Vô Tận', mota: 'S4 kéo dài 0.3s mỗi 8 nhát trúng, tối đa +3s' }, { id: 'tamTinh', ten: 'Tâm Tĩnh', mota: 'Từ 20 Nhịp giảm 15% sát thương nhận' }],
  },
  lenh: { ten: 'Áp sát!', hinh: '⚔️', chieu: 's2', mota: 'Lướt dính vào địch' },
  may: { loi: ['laoVao', 'canBang', 'laoVao'], phep: ['thieuDot', 'tocBien'], nhanh: { 3: [2, 1], 6: [1, 2], 9: [1, 0], 12: [2, 1] } },
  /** Máy gặp Hakari: Nhịp gần 20 thì phải cắt ngay bằng đẩy, choáng hoặc lướt ra */
  gap(tran, u, d, m, y, di) {
    if (u.gay || (d.nho.nhip || 0) < 14 || d.nho.voTan > tran.t || kc(u, d) > 3.2 || m.bo) return; const C = u.gt.chieu, coC = f => ['s1', 's2', 's3', 'p'].find(k => C[k] && !C[k].giu && f(C[k]) && tran.dungDuoc(u, k));
    const k = coC(c => c.day || c.choang || c.nga) || (u.mau < 0.75 * u.mauMax && coC(c => c.luotDi)); if (k) { y.chieu = k; if (C[k].luotDi) y.ngamDat = huongThoat(tran, u, d, 4); } else if (u.gt.danh.xa || u.mau < 0.45 * u.mauMax) Object.assign(y, di(tran, u, d, m, { cuLy: 5, vong: m.vong }));
  },
  nghi: nghiChung({
    neKhien: 3, cuLy: () => 1.3,
    chon(o) {
      const { u, d, k, mep, co, tran } = o, n = u.nho, dan = tran.dan.some(p => (p.u - u.ben) % 2 && !p.cung && kc(p, u) < 3.4 && p.loai !== 'thuong');
      if (u.gay) return null; if (co('s3') && (dan || (o.ban && k < 7) || (d.gt.danh.xa && dangRaChieu(o) && k < 6 && k > 2))) return 's3'; if (co('s4') && mep < 2 && !o.rinh && (n.nhip >= 10 || o.mauU < 0.45) && !o.khien) return 's4';
      const conDay = Object.entries(d.gt.chieu).some(([t, c]) => (c.day || c.choang) && o.hoiD(t) <= 0); if (o.lai('s2') && mep > (conDay ? 2 : 1.4) && mep < 4.2) return 's2'; if (co('s2') && mep > 1.3 && mep < 4 && o.nhin) return 's2'; if (co('s1') && mep < 1.9) return 's1'; return null;
    },
  }),
};
