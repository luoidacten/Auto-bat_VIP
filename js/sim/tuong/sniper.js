// SNIPER, xạ thủ bám tường. Luật theo DOT_10.md mục 1 (bản sửa 26/12/2026). Đứng cạnh tường, cột, Dấu Cộng hay bụi cây là tàng hình; tự xây chỗ nấp, tự trồng bụi, bắn xuyên qua tất cả.
import { DT } from '../data.js';
import { goc, kc, kep, diem, xoayToi, trongVung, xaDoan, lechGoc } from '../toan.js';
import { hetDa, bac, vung, quat, trongSan, diemNgam, truot, noTron, bayToi, hen, nguyDoan } from '../chieuchung.js';
import { nghiChung, xaTuong, anToan } from '../maychung.js';
const DAY = 0.2;
const tuong = (tr, u) => tr.vat.filter(v => v.loai === 'dauCong' && v.u === u.ben && !v.het);
/** Chỗ tựa gần p nhất: tường, cột, cánh Dấu Cộng. Mép vực không phải chỗ tựa. { k, x, z, nx, nz } */
export function choTua(tr, u, p) {
  let t = null; const R = u.r, xet = (x, z, nx, nz) => { const k = Math.hypot(p.x - x, p.z - z); if (!t || k < t.k) t = { k, x, z, nx, nz }; };
  if (!tr.san.vuc) { const W = tr.bien.w - R, H = tr.bien.h - R; xet(-W, p.z, 1, 0); xet(W, p.z, -1, 0); xet(p.x, -H, 0, 1); xet(p.x, H, 0, -1); }
  for (const c of tr.san.cot) { const l = kc(c, p) || 1, nx = (p.x - c.x) / l, nz = (p.z - c.z) / l; xet(c.x + nx * (c.r + R), c.z + nz * (c.r + R), nx, nz); }
  for (const v of tr.vat) { const c = v.can; if (v.loai !== 'dauCong' || v.u !== u.ben || v.het) continue; for (const [dx, dz] of [[c.dx, c.dz], [c.dz, -c.dx]]) { const s = kep((p.x - v.x) * dx + (p.z - v.z) * dz, -c.nua, c.nua), qx = v.x + dx * s, qz = v.z + dz * s, l = Math.hypot(p.x - qx, p.z - qz) || 1, nx = (p.x - qx) / l, nz = (p.z - qz) / l; xet(qx + nx * (DAY + R), qz + nz * (DAY + R), nx, nz); } }
  for (const b of tr.san.bui || []) { const l = kc(b, p) || 1, trong = l <= b.r; xet(trong ? p.x : b.x + (p.x - b.x) / l * b.r, trong ? p.z : b.z + (p.z - b.z) / l * b.r, (p.x - b.x) / l, (p.z - b.z) / l); }
  return t;
}
/** Chiêu lửa: chạm vào Bụi Lùm thì bụi cháy */
const LUA = new Set(['cauLua', 'daiCau', 'vongLuaI', 'tzLua', 'hoaCau', 'baoLua', 'phiDaoK', 'lienThich', 'rangBuoc']);
function gapLua(t, v) {
  if (t.lua !== null && Math.hypot(v.x, v.z) > t.lua) return true;
  if (t.dan.some(p => !p.het && (p.hinh === 'chuThapK' || LUA.has(t.tuong[p.u].gt.chieu[p.loai]?.kieu)) && kc(p, v) < v.r + p.rong + 0.2)) return true;
  return t.tuong.some(q => { const g = q.gay, c = g?.c; return c && (LUA.has(c.kieu) || (g.hoa && c.kieu !== 'phongTram')) && !['tung', 'tich'].includes(g.pha) && kc(q, v) < v.r + (c.tam || c.vungR || 2.2); });
}
/** Bụi Lùm: thêm vào danh sách bụi của trận nên luật ẩn nấp của Rừng Cổ Thụ chạy y nguyên cho mọi tướng */
function mocBui(tr, u, p) {
  const c = u.gt.chieu.p, b = { x: p.x, z: p.z, r: c.vungXa, tam: true }, bo = t => { const ds = (t.san.bui || []).filter(q => q !== b); t.san = { ...t.san, bui: ds.length ? ds : undefined }; };
  tr.san = { ...tr.san, bui: [...tr.san.bui || [], b] }; tr.bao('snMoc', { u: u.ben, x: p.x, z: p.z, r: b.r });
  tr.themVat({ loai: 'buiLumS', u: u.ben, x: p.x, z: p.z, r: b.r, song: c.giay, dat: false, buoc(t, v) { if (!v.chay && gapLua(t, v)) { v.chay = t.t; v.song = Math.min(v.song, v.t + 0.9); bo(t); t.bao('snChay', { u: u.ben, x: v.x, z: v.z, r: v.r }); } if (v.het) bo(t); }, tan: bo });
}
/** Bắn một phát xuyên mọi thứ theo hướng u.g. Trả về true nếu trúng tướng địch */
function xuyen(tr, u, ten, dai, he, them = {}) {
  const H = vung(u, { dai, rong: them.rong || 0.28 }), S = d => tr.stChieu(u, ten) * he * (ten === 's1' && u.n.sanDau && kc(u, d) > 9 ? 1.25 : 1), co = tr.quetTrung(u, H, S(tr.dich(u)), { quaCot: true }), dau = co ? co[0] : tr.dich(u);
  tr.bao('snBan', { u: u.ben, ten, x: u.x, z: u.z, huong: u.g, dai, trung: co, phu: !!them.phu });
  for (const d of co || []) { tr.satThuong(u, d, S(d), 'vl', { chieu: ten, huong: u.g, xuyenKhien: true }); const day = ten === 's4' ? u.gt.chieu.s4.day : u.n.danGhim && !them.phu ? 2 : 0; if (day) tr.day(d, u.g, day, u); }
  if (ten === 's1' && u.n.danNo && !them.phu) { const s = kep((dau.x - u.x) * Math.sin(u.g) + (dau.z - u.z) * Math.cos(u.g), 1, dai), p = trongSan(tr, diem(u, u.g, s), 0.1); tr.bao('snNo', { u: u.ben, x: p.x, z: p.z, r: 1.5 }); noTron(tr, u, p.x, p.z, 1.5, tr.stChieu(u, 's1') * 0.3, { loai: 'vl', chieu: 's1' }); }
  return co;
}
/** Ngắm: súng xoay theo địch, tới 0,3 giây cuối thì khóa hướng. Trả về true khi bóp cò */
function ngam(tr, u, g, y, toc) { const con = g.c.tung - g.t; if (con > g.c.khoa) { if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, toc * DT); } else if (!g.khoaH) { g.khoaH = true; tr.bao('snKhoa', { u: u.ben, ten: g.ten, x: u.x, z: u.z, huong: u.g }); } return hetDa(g); }
export default {
  id: 'sniper',
  so: {
    ten: 'Sniper', mau: 0x7a8a5a,
    chiso: { mau: [1350, 155], smvl: [62, 3.5], giap: [23, 3.6], khang: [30, 1.3], tocDanh: [0.55, 1.5], tocChay: 3.3, tam: 6.8, mana: [320, 40] },
    danh: { tung: 0.24, thu: 0.26, xa: true, tocDan: 34 }, noiTai: { ten: 'Hòa Vào Tường', bamCho: 0.4, gan: 1, roi: 1, hoiTang: 6 }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      s1: { kieu: 'phatXuyen', ten: 'Phát Xuyên', phim: 'Q', ne: true, giuTang: true, hoi: bac(8, 6), mana: 50, tung: 0.8, khoa: 0.3, dai: 14, rong: 0.28, st: bac(100, 280), smvl: 1.05, thu: 0.3, di: 0 },
      s2: { kieu: 'dauCongS', ten: 'Dấu Cộng', phim: 'E', hoi: bac(18, 14), mana: 60, tung: 0.18, xa: 5, vungXa: 2, nua: 2, giay: 6, thu: 0.14 },
      s3: { kieu: 'giatSung', ten: 'Giật Súng', phim: 'F', luotDi: true, hoi: bac(13, 10), mana: 40, tung: 0.12, tam: 2.5, goc: 80, day: 1.5, lui: 4, st: bac(60, 180), smvl: 0.5, thu: 0.14 },
      s4: { kieu: 'dinhMenh', ten: 'Phát Bắn Định Mệnh', phim: 'R', ne: true, hoi: [110, 95, 80], mana: 100, tung: 1.5, khoa: 0.3, dai: 30, rong: 0.36, day: 3, st: [700, 1000, 1300], smvl: 2.2, thu: 0.5, di: 0 },
      p: { kieu: 'buiLum', ten: 'Bụi Lùm', phim: 'Shift', hoi: [16], mana: 0, tung: 0.12, xa: 4, vungXa: 1.8, moc: 0.4, giay: 7, thu: 0.1, tuThan: true, di: 0.5 },
    },
  },
  tn: u => { const n = u.nho; return [n.an ? { chu: '🍃', mau: '#2f7a2a' } : { chu: n.cho > 0 ? String(Math.ceil(n.cho)) : '⌖', mau: n.cho > 0 ? '#8a8a94' : '#4a7a1a' }]; },
  dau(u) { Object.assign(u.nho, { bam: false, an: false, ganT: 0, xaT: 0, hoiAn: 0, cho: 0, banT: -9, banO: null, ngamTen: null, phat: 0 }); u.tangGan = 2.5; if (u.n.ngamNhanh) u.gt.chieu.s1.tung = 0.5; },
  noi: {
    buoc(tr, u) {
      const n = u.nho, N = u.gt.noiTai, g = u.gay, yen = !u.bay && !u.bat && !u.rot && !(u.vx || u.vz) && !(u.vang > 0) && !(g && ['truot', 'nhay'].includes(g.pha)), q = !u.bay && !u.bat && !u.rot && !(u.vang > 0) ? choTua(tr, u, u) : null, gan = !!q && q.k < N.gan;
      n.bam = yen && gan && q.k < 0.25 && !tr.trongBui(u); if (n.bam) { n.nx = q.nx; n.nz = q.nz; } n.ganT = gan ? n.ganT + DT : 0; n.cho = Math.max(0, n.hoiAn - tr.t);
      // Hòa Vào Tường: ở gần chỗ nấp đủ lâu thì tàng hình, đi dọc tường vẫn giữ; ra tay, trúng đòn hoặc rời tường quá 1 giây thì lộ và bắt đầu hồi
      if (n.an) { n.xaT = gan ? 0 : n.xaT + DT; if (n.xaT > N.roi) tr.hienHinh(u); if (u.tang > 0) u.tang = Math.max(u.tang, 0.12); else { n.an = false; n.hoiAn = tr.t + (u.n.nguyTrang ? 4 : N.hoiTang); tr.bao('snHien', { u: u.ben, x: u.x, z: u.z }); } }
      else if (gan && !g && u.mau > 0 && n.cho <= 0 && n.ganT >= (u.n.choQuen ? 0.15 : N.bamCho)) { tr.anThan(u, 0.2); if (u.tang > 0) { n.an = true; n.xaT = 0; tr.bao('snBam', { u: u.ben, x: u.x, z: u.z }); } }
      if (n.ngamTen && g?.ten !== n.ngamTen) { u.hoi[n.ngamTen] *= 0.5; tr.bao('snMat', { u: u.ben }); n.ngamTen = null; }                     // đang ngắm mà bị choáng, bị đẩy: mất phát, hoàn nửa hồi
    },
    biTrung(tr, u, tu, ca) { if (ca > 0 && tu && tu.phe !== u.phe && u.nho.an) tr.hienHinh(u); },
  },
  /** Địch mất dấu: tiến về bức tường gần chỗ thấy lần cuối rồi rà dọc theo tường */
  timDau(tr, u, m, ai) { if (!m.bong || (ai.gt.danh.xa && kc(ai, m.bong) < 3.2)) return null; const q = choTua(tr, u, m.bong); if (!q) return null; const s = Math.sin(m.timT * 0.9) * Math.min(3.5, m.timT); return trongSan(tr, { x: q.x + q.nx * 0.6 + q.nz * s, z: q.z + q.nz * 0.6 - q.nx * s }, 0.5); },
  /** Đòn thường đầu tiên từ chỗ tàng hình (nhánh Ngụy Trang) */
  banDanh(tr, u, g, d) { const phuc = u.n.nguyTrang && u.nho.an; tr.banTen(u, { loai: 'thuong', st: u.cs.smvl * (phuc ? 1.2 : 1), huong: g.khoa ? goc(u, d) : u.g, dich: g.khoa && !(d.tang > 0) ? d : null, toc: u.gt.danh.tocDan, dai: u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.12 }); },
  kieu: {
    buiLum(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, p = diemNgam(tr, u, g, 0); for (const v of tr.vat) if (v.loai === 'buiLumS' && v.u === u.ben && !v.het) { v.het = 'tan'; v.tan(tr, v); }
      tr.bao('snHat', { u: u.ben, x0: u.x, z0: u.z, x: p.x, z: p.z, r: c.vungXa, giay: c.moc }); hen(tr, u, c.moc, t => mocBui(t, u, p)); tr.thuChieu(u, g);
    },
    phatXuyen(tr, u, g, y) {
      if (g.pha === 'tung') { u.nho.ngamTen = 's1'; if (!g.khoaH && u.nho.an && g.c.tung - g.t <= g.c.khoa + DT && tr.rnd() < 0.55) { const X = diem(u, u.g, g.c.dai); nguyDoan(tr, u, [u.x, u.z, X.x, X.z], g.c.rong, g.c.khoa, 1.4); } } if (!ngam(tr, u, g, y, 5)) return; u.nho.ngamTen = null; const he = (u.n.ngamNhanh ? 0.88 : 1) * (u.n.nguyTrang && u.nho.an ? 1.2 : 1); tr.hienHinh(u); u.nho.banT = tr.t; u.nho.banO = { x: u.x, z: u.z }; xuyen(tr, u, 's1', g.c.dai, he);
      if (u.n.danKep && ++u.nho.phat % 3 === 0) { const h = u.g; tr.themVat({ loai: 'henS', u: u.ben, x: u.x, z: u.z, song: 0.18, dat: false, tan(t) { if (u.mau <= 0) return; const c = u.g; u.g = h; xuyen(t, u, 's1', g.c.dai, he * 0.5, { phu: true }); u.g = c; } }); } tr.thuChieu(u, g);
    },
    dauCongS(tr, u, g) {
      if (!hetDa(g)) return; for (const v of tr.vat) if (v.loai.startsWith('dauCong') && v.u === u.ben) v.het ??= 'tan';
      const c = g.c, d = tr.dich(u), p = diemNgam(tr, u, g, 1), h = u.g + Math.PI / 4, giay = u.n.tuongDay ? 9 : c.giay, nghi = { gai: 0, day: 0 }; tr.bao('snDung', { u: u.ben, x: p.x, z: p.z, huong: h, x0: u.x, z0: u.z });
      const hai = [0, 1].map(i => tr.themVat({ loai: i ? 'dauCongP' : 'dauCong', u: u.ben, x: p.x, z: p.z, r: c.nua, g: h, song: giay, dat: false, thayQua: true, can: { x: p.x, z: p.z, nua: c.nua, day: DAY, dx: 0, dz: 0, chan: true }, buoc(t, v) {
        if (u.n.dauCongXoay) v.g += 0.55 * DT; const C = v.can, a = v.g + i * Math.PI / 2; C.dx = Math.sin(a); C.dz = Math.cos(a);
        for (const o of t.dan) { if (o.u === u.ben || o.het || o.cung || o.xuyenCot) continue; const w = q => [(q.x - v.x) * C.dx + (q.z - v.z) * C.dz, (q.x - v.x) * C.dz - (q.z - v.z) * C.dx], A = w({ x: o.x0, z: o.z0 }), B = w(o); if (Math.min(Math.abs(A[0]), Math.abs(B[0])) < C.nua + 0.1 && (Math.abs(B[1]) < DAY + 0.05 || A[1] * B[1] < 0)) { o.het = true; t.bao('tenCam', { id: o.id, x: o.x, z: o.z, huong: o.huong, loai: o.loai }); } }
        if (d.mau <= 0 || d.vang > 0 || xaDoan(d, v.x - C.dx * C.nua, v.z - C.dz * C.nua, v.x + C.dx * C.nua, v.z + C.dz * C.nua) > d.r + DAY + 0.07) return;
        if (u.n.tuongGai && t.t >= nghi.gai) { nghi.gai = t.t + 1; t.bao('snGai', { u: u.ben, x: d.x, z: d.z }); t.satThuong(u, d, 40 + 8 * u.cap, 'vl', { chieu: 's2' }); }
        if (u.n.dauCongXoay && t.t >= nghi.day && !d.bay) { nghi.day = t.t + 1.2; const m = (d.x - v.x) * C.dz - (d.z - v.z) * C.dx, l = (d.x - v.x) * C.dx + (d.z - v.z) * C.dz, s = Math.sign(m) || 1; if (s * l > 0) return; t.day(d, Math.atan2(C.dz * s, -C.dx * s), 1, u); }        // chỉ đẩy kẻ đứng phía cánh đang quét tới
      } })); hai[0].can.dx = Math.sin(h); hai[0].can.dz = Math.cos(h); hai[1].can.dx = Math.cos(h); hai[1].can.dz = -Math.sin(h);
      for (const o of [u, d]) if (!o.bay && !o.bat) tr.nhich(o, 0, 0); tr.thuChieu(u, g);
    },
    giatSung(tr, u, g) {
      const c = g.c; if (hetDa(g)) {
        tr.bao('snGiat', { u: u.ben, x: u.x, z: u.z, huong: u.g }); quat(tr, u, g, vung(u, { tam: c.tam, goc: c.goc }), { sau: (d, h) => tr.day(d, h, c.day, u) }); g.h = u.g + Math.PI; g.t = 0; g.pha = 'truot';
        if (u.n.doiOBan) { const d = tr.dich(u); let tot = null, x = -9; for (let i = 0; i < 28; i++) { const p = trongSan(tr, diem(u, i * 0.898, 1.6 + i % 4 * 1.35), u.r + 0.02), q = choTua(tr, u, p); if (!q || q.k > 1.6 || kc(u, q) > 6) continue; const s = kc(q, d) - kc(q, u) * 0.6 - Math.abs(lechGoc(goc(u, q), g.h)) * 0.8; if (s > x) { x = s; tot = q; } } if (tot) { g.p = { x: tot.x, z: tot.z }; g.pha = 'nhay'; } }
      }
      if (g.pha === 'nhay' && bayToi(tr, u, g, g.p, 0.3, 1)) { u.nho.ganT = 1; return tr.thuChieu(u, g); } if (g.pha === 'truot' && truot(tr, u, g, g.h, c.lui, 0.24)) tr.thuChieu(u, g);
    },
    dinhMenh(tr, u, g, y) { if (g.pha === 'tung') { if (!g.moDau) { g.moDau = true; tr.bao('snToi', { u: u.ben, giay: g.c.tung }); } u.nho.ngamTen = 's4'; u.no = 0.3; } if (!ngam(tr, u, g, y, 3)) return; u.nho.ngamTen = null; if (!xuyen(tr, u, 's4', g.c.dai, 1, { rong: g.c.rong }) && u.n.khongTruot) u.hoi.s4 *= 0.5; tr.thuChieu(u, g); },
  },
  nhanh: {
    3: [{ id: 'ngamNhanh', ten: 'Ngắm Nhanh', mota: 'Phát Xuyên ngắm 0.5s, −12% sát thương' }, { id: 'danNo', ten: 'Đạn Nổ', mota: 'Phát Xuyên nổ thêm 1.5 đv 30%, sượt qua cũng ăn' }, { id: 'choQuen', ten: 'Chỗ Quen', mota: 'Hòa Vào Tường chỉ cần đứng 0.15s' }],
    6: [{ id: 'danGhim', ten: 'Đạn Ghim', mota: 'Phát Xuyên đẩy 2 đv' }, { id: 'tuongGai', ten: 'Tường Gai', mota: 'Chạm Dấu Cộng nhận 40 +8/cấp mỗi 1s' }, { id: 'doiOBan', ten: 'Đổi Ổ Bắn', mota: 'Giật Súng bật tới chỗ bám gần nhất trong 6 đv' }],
    9: [{ id: 'danKep', ten: 'Đạn Kép', mota: 'Mỗi Phát Xuyên thứ 3 bắn thêm viên 50%' }, { id: 'tuongDay', ten: 'Tường Dày', mota: 'Dấu Cộng tồn tại 9s' }, { id: 'nguyTrang', ten: 'Ngụy Trang', mota: 'Hòa Vào Tường hồi 4s; phát bắn đầu từ lúc tàng hình +20% sát thương' }],
    12: [{ id: 'dauCongXoay', ten: 'Dấu Cộng Xoay', mota: 'Chữ thập quay chậm, đẩy 1 đv kẻ bị quét' }, { id: 'sanDau', ten: 'Săn Đầu', mota: 'Phát Xuyên trúng ở trên 9 đv: +25%' }, { id: 'khongTruot', ten: 'Không Trượt', mota: 'Phát Bắn Định Mệnh trượt thì hoàn 50% hồi' }],
  },
  lenh: { ten: 'Bắn!', hinh: '🎯', chieu: 's1', mota: 'Ngắm bắn Phát Xuyên ngay' },
  may: { loi: ['canBang', 'thaDieu'], phep: ['tocBien', 'kietSuc'], nhanh: { 3: [0, 2, 1], 6: [0, 2], 9: [2, 0], 12: [1, 0] } },
  nghi: nghiChung({
    vong: true, neKhien: 3.6, quaKhien: true, cuLy: o => 6.9,
    khongDanh: o => o.u.nho.an && o.u.hoi.s1 < 2.6 && o.k > 3,                  // đang tàng hình thì để dành phát đầu cho Phát Xuyên
    dungYen: o => { const n = o.u.nho; if (n.banO && o.tran.t - n.banT < 6 && kc(o.u, n.banO) < 2) return false; return (n.bam || (n.ganT > 0 && o.m.oBan && kc(o.u, o.m.oBan) < 0.5)) && !o.ban && o.k > 3.6 && o.k < 9.5 && !(o.tran.san.vuc && Math.min(o.tran.bien.w - Math.abs(o.u.x), o.tran.bien.h - Math.abs(o.u.z)) < 1.6) && anToan(o.tran, o.u) && (o.nhin || !!o.u.gay || o.u.hoi.s1 < 1.2) && !o.tran.dan.some(p => p.u !== o.u.ben && p.no && kc(p, o.u) < 3); },
    toi(o) {
      const { tran, u, d, m } = o, n = u.nho; if (n.banO && m.banCu !== n.banT) { m.banCu = n.banT; m.oBanHet = 0; } if (o.k < 3 || (m.oBan && tran.t < m.oBanHet && kc(m.oBan, d) > 3.4)) return o.k < 3 ? null : m.oBan; m.oBan = null; m.oBanHet = tran.t + 0.9; let x = -6;
      const ds = tran.san.cot.flatMap(c => Array.from({ length: 8 }, (_, i) => diem(c, i * 0.785, c.r + u.r))); if (!tran.san.vuc) for (let i = 0; i < 14; i++) { const W = tran.bien.w - u.r, H = tran.bien.h - u.r, q = tran.rnd() * 2 - 1; ds.push(i % 2 ? { x: q * W, z: i % 4 === 1 ? H : -H } : { x: i % 4 ? W : -W, z: q * H }); }
      for (const v of tuong(tran, u)) for (let i = 0; i < 4; i++) ds.push(diem(v, v.g + Math.PI / 4 + i * Math.PI / 2, 0.95));
      for (const b of tran.san.bui || []) ds.push({ x: b.x, z: b.z }, diem(b, o.h + Math.PI, b.r * 0.5));
      for (const p of ds) { const l = kc(p, d); if (l < 4 || l > 10 || (n.banO && tran.t - n.banT < 6 && kc(p, n.banO) < 2.4)) continue; if (tran.san.vuc && Math.min(tran.bien.w - Math.abs(p.x), tran.bien.h - Math.abs(p.z)) < 1.8) continue; if (tran.lua !== null && Math.hypot(p.x, p.z) > tran.lua - 0.8) continue; const s = -Math.abs(l - 7.6) * 0.8 - kc(p, u) * 0.75 - (tran.biChan({ x: p.x, z: p.z, ben: u.ben }, d, 0.1) ? 2.5 : 0) - Math.max(0, kc(u, p) - l) * 1.5 - (Math.abs(lechGoc(goc(u, p), o.h)) < 0.6 ? 2 : 0); if (s > x) { x = s; m.oBan = p; } } return m.oBan;
    },
    giuXa: o => null,
    chon(o) {
      const { u, d, k, co, tran, thay } = o, ap = ['lao', 'nhay', 'truot', 'huc'].includes(d.gay?.pha), thang = Math.hypot(d.vx, d.vz) < 0.6 || Math.abs(Math.sin(lechGoc(Math.atan2(d.vx, d.vz), o.h))) < 0.35;
      if (co('s3') && k < 2.9 && (o.sat || o.lui > 1)) return 's3';
      if (co('s2') && k > 2.2 && k < 8 && !tuong(tran, u).length && (o.sat ? k < 5.2 : o.so < 0.12) && (ap || o.so < 0.3)) { o.y.ngamDat = o.h; o.y.xaDat = Math.min(5, Math.max(1.3, Math.min(k - 1, 2.1))); return 's2'; }
      if (co('p') && !u.nho.an && u.nho.cho < 0.8 && k > 3 && !(tran.san.bui || []).some(b => kc(b, u) < b.r + 1)) { const q = choTua(tran, u, u); if (!q || q.k > 2.6 || (o.sat && k < 5.5 && o.so < 0.3)) { o.y.ngamDat = o.h + Math.PI; o.y.xaDat = k < 5 ? 1.6 : 0.6; return 'p'; } }
      if (k < 4) return co('s1') && o.ketD && k > 2.4 ? 's1' : null;
      if (co('s4') && !o.rinh && k > 5 && (o.ketD || o.chamD || ((u.nho.bam || u.nho.an) && (o.chet('s4') || o.mauD < 0.6))) && !ap) return 's4';
      if (co('s1') && k < 14 && (o.ketD || dangBan(thay) || thang || u.nho.an || !o.nhin || o.so < 0.15)) return 's1'; return null;
    },
  }),
};
const dangBan = g => !!g && g.ten !== 'danh' && ['tung', 'tich', 'dam'].includes(g.pha);
