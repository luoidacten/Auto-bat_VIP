// ĐẶC TRƯNG CỦA BẢY SÂN MỚI, cùng kiểu với sanrieng.js: mỗi sân một luật. Số ở riengso.js, chỗ đặt ở bando.js, hình ở view/sanmoi.js, máy ở maymoi.js.
import { DT, LUAT } from './data.js';
import { kc, goc, hyp, xaDoan } from './toan.js';
import { RG } from './riengso.js';
import { nhip, bia } from './sanrieng.js';
const TAU = Math.PI * 2;

/** Bị sàn ép vào mép vực quá `giay` giây thì rơi. ep(u): u có đang bị ép không. Có rào sáng, có sàn lấp thì không rơi */
const epMep = (R, o, giay, ep) => { const tr = R.tr; for (const u of tr.tuong) { const c = o.mep[u.ben] || 0; if (tr.t < LUAT.raoGiay || tr.lap.length || !R.datChan(u) || u.neoCung || u.neo > 0 || !ep(u)) { if (c) o.mep[u.ben] = Math.max(0, c - DT * 2); continue; } if (!c) tr.bao('rgMepEp', { u: u.ben, giay }); if ((o.mep[u.ben] = c + DT) >= giay) { o.mep[u.ben] = 0; tr.rotDai(u); } } };
/** Cột đang di chuyển: đẩy ai đứng chắn đường, và cứ nửa giây báo máy vẽ lại đường đi */
const xeCot = (R, o, ds) => { const tr = R.tr; for (const c of ds) for (const u of tr.tuong) if (u.mau > 0 && !u.bay && !u.bat && !(u.x > 100) && kc(u, c) < c.r + u.r) tr.nhich(u, 0, 0); if ((o.veLai = (o.veLai || 0) + DT) > 0.5) { o.veLai = 0; tr.san.cotDoi++; } };

export const LUAT_MOI = {
  // ---------- Xưởng Cơ Khí: hai băng chuyền ngược chiều, thùng gỗ rơi xuống trôi theo ----------
  xuong(R) {
    const tr = R.tr, S = RG.xuong, N = S.nhip, W = tr.san.w / 2, CHO = [[0.76, 0.3], [0.46, 0.7], [0.76, 0.7], [0.46, 0.3]], o = { k: 'xuong', kien: [], roi: [], lan: 0, dau: Math.floor(tr.rnd() * 12), luc: S.tu, mep: {}, tt: 0, t: 0, he: 1, lucN: N.tu, lanN: tr.rnd() < 0.5 ? 0 : 1 };
    /** Đứng trên băng, hay trên lối thép đứng yên (giữa sân, mép trên, mép dưới) */
    o.tren = p => Math.abs(p.z) >= S.giua && Math.abs(p.z) <= S.ngoai; o.toc = () => Math.min(S.toiDa, S.toc * (1 + S.thu * R.gat) * o.he);
    /** Nhịp đang (hoặc sắp) tới: băng tăng tốc hay dừng hẳn */
    o.nhanh = () => o.lanN % 2 === 0;
    /** Băng nửa dưới (z > 0) chạy sang trái, nửa trên chạy sang phải */
    o.keo = p => o.tren(p) ? { x: (p.z > 0 ? -1 : 1) * o.toc(), z: 0 } : null;
    /** Tâm từng khoang của một thùng */
    o.khoang = k => Array.from({ length: k.n }, (_, i) => { const l = (i - (k.n - 1) / 2) * S.khoang; return { x: k.x + (k.doc ? 0 : l), z: k.z + (k.doc ? l : 0) }; });
    o.buoc = () => {
      if (!tr.sanYen) { if (o.tt === 0 && tr.t >= o.lucN - N.bao) { o.tt = 1; o.t = 0; tr.bao('rgXuNhipBao', { nhanh: o.nhanh(), giay: N.bao }); } else if (o.tt) { o.t += DT; if (o.tt === 1 && o.t >= N.bao) { o.tt = 2; o.t = 0; tr.bao('rgXuNhip', { nhanh: o.nhanh(), giay: N.giay }); } else if (o.tt === 2 && o.t >= N.giay) { o.tt = 0; o.lanN++; o.lucN = tr.t + (N.moi - N.giay) * (1 - RG.thu.nhanh * R.gat); tr.bao('rgXuNhipHet', {}); } } }
      const dich = o.tt === 2 ? o.nhanh() ? N.nhanh : 0 : 1; o.he += Math.max(-DT * 4, Math.min(DT * 4, dich - o.he));
      if (!tr.sanYen && tr.t >= o.luc - S.bao) { const m = o.lan++ + o.dau, [a, b] = CHO[m % 4], [n, doc = false] = S.loai[m % 3]; o.luc += S.moi * (1 - RG.thu.nhanh * R.gat); for (const s of [1, -1]) { const x = s * a * W, z = s * (S.giua + (S.ngoai - S.giua) * b), k = { x, z, n, doc, t: 0 }; if (Math.abs(x) > tr.bien.w - 1 || o.kien.some(c => o.khoang(c).some(p => o.khoang(k).some(q => Math.abs(p.z - q.z) < 1.9 && Math.abs(p.x - q.x - s * o.toc() * S.bao / 2) < 1.9 + o.toc() * S.bao / 2)))) continue; o.roi.push(k); for (const q of o.khoang(k)) R.baoTron(q.x, q.z, S.r + 0.5, S.bao, { nguyNang: 2 }); tr.bao('rgXuBao', { x, z, n, doc, r: S.r + 0.35, giay: S.bao }); } }
      for (const q of o.roi) { if ((q.t += DT) < S.bao) continue; q.xong = true; const D = o.khoang(q); tr.chu = null; tr.bao('rgXuRoi', { x: q.x, z: q.z, n: q.n, doc: q.doc }); for (const u of tr.tuong) if (R.dinh(u) && D.some(p => kc(u, p) < S.r + 0.35 + u.r * 0.4)) { R.danh(u, S.st, 'xuong', goc(q, u), S.lo); tr.choang(u, S.choang); } o.kien.push({ ...q, C: D.map(p => R.themCot(p.x, p.z, S.r, { kien: true })) }); } if (o.roi.some(q => q.xong)) o.roi = o.roi.filter(q => !q.xong);
      const v = o.toc() * DT; for (const c of o.kien) { const d = (c.z > 0 ? -1 : 1) * v; c.x += d; for (const q of c.C) q.x += d; if (Math.abs(c.x) > tr.bien.w + 0.2) { c.roi = true; for (const q of c.C) R.boCot(q); tr.bao('rgXuRot', { x: c.x, z: c.z, n: c.n, doc: c.doc, h: c.z > 0 ? -1 : 1 }); } } if (o.kien.some(c => c.roi)) o.kien = o.kien.filter(c => !c.roi); if (o.kien.length && v) xeCot(R, o, o.kien.flatMap(c => c.C));
      epMep(R, o, S.mep, u => { const k = o.keo(u); return k && u.x * k.x > 0 && Math.abs(u.x) > tr.bien.w - u.r * 0.6 - 0.06; });
    };
    return o;
  },
  // ---------- Đồi Gió: gió đổi hướng theo vòng, thổi người và đạn ----------
  gio(R) {
    const tr = R.tr, S = RG.gio, V4 = [[0, -1], [1, 0], [0, 1], [-1, 0]], dau = tr.rnd() < 0.5 ? 0 : 2, quay = tr.rnd() < 0.5 ? 1 : 3, o = { k: 'gio', lan: 0, t: 0, doi: 0 };
    /** Hướng gió lần thứ n kể từ lần này. Lần đầu luôn thổi ngang giữa hai bên để không ai được lợi trước */
    o.huong = (n = 0) => V4[(dau + (o.lan + n) * quay) % 4]; o.khuat = p => { const [x, z] = o.huong(); return tr.biChan(p, { x: p.x - x * S.che, z: p.z - z * S.che, ben: p.ben }, 0); };
    o.keo = p => { if (o.khuat(p)) return null; const [x, z] = o.huong(); const m = S.keo * (1 + S.thu * R.gat); return { x: x * m, z: z * m }; }; o.dan = () => { const [x, z] = o.huong(); return { x: x * S.dan, z: z * S.dan }; };
    o.heDay = (u, g) => { if (o.khuat(u)) return 1; const [x, z] = o.huong(), c = Math.sin(g) * x + Math.cos(g) * z; return 1 + c * (c > 0 ? S.xuoi : S.nguoc); };
    o.buoc = () => { const moi = S.moi * (1 - RG.thu.nhanh * R.gat); o.t += DT; if (!o.doi && o.t >= moi - S.bao) { o.doi = 1; const [x, z] = o.huong(1); tr.bao('rgGioBao', { x, z, giay: S.bao }); } if (o.t >= moi) { o.lan++; o.t = 0; o.doi = 0; const [x, z] = o.huong(); tr.bao('rgGioDoi', { x, z }); } const [x, z] = o.huong(); for (const p of tr.dan) if (!p.dich && !(p.x > 100)) { p.x += x * S.dan * DT; p.z += z * S.dan * DT; } };
    return o;
  },
  // ---------- Con Tàu Lucas: boong nghiêng, thùng rượu lăn ----------
  nghieng(R, cho) {
    const tr = R.tr, S = RG.nghieng, z1 = tr.san.h / 2 * 0.94 - 0.28 - S.r, o = { k: 'nghieng', tt: 0, t: 0, lan: 0, s: tr.rnd() < 0.5 ? 1 : -1, v: 0, mep: {}, day1: z1 }; o.thung = cho.map(([x], i) => ({ i, da: new Set(), quay: 0, c: R.themCot(x, -o.s * z1, S.r, { ruou: true }) }));
    /** Đang nghiêng mấy phần (0–1), êm lúc đầu và lúc cuối */
    o.muc = () => o.tt === 2 ? Math.min(1, o.t / 0.5, (S.giay - o.t) / 0.4) : 0; o.keo = () => o.tt === 2 ? { x: 0, z: o.s * S.truot * (1 + S.thu * R.gat) * Math.max(0, o.muc()) } : null; o.con = q => Math.abs(q.c.x) < tr.bien.w; o.cuon = [];
    o.buoc = () => {
      const q = nhip(tr, o, S); if (q === 1) { if (o.lan > 1) o.s = -o.s; for (const b of o.thung) if (o.con(b)) R.bao([b.c.x, b.c.z, b.c.x, o.s * z1], S.r + 0.45, S.bao + 2.7, { nguyNang: 1.8 }); tr.bao('rgNgBao', { s: o.s, giay: S.bao }); } else if (q === 2) { o.v = 0; for (const b of o.thung) b.da.clear(); tr.bao('rgNgNghieng', { s: o.s, giay: S.giay }); }
      for (const b of o.thung) if (!b.mat && !o.con(b)) { b.mat = true; R.boCot(b.c); } if (o.tt !== 2) { for (const u of tr.tuong) u.cuonB = null; return; } o.v = Math.min(S.lan, o.v + 11 * DT); const L = o.thung.filter(b => !b.mat && b.c.z * o.s < z1 - 0.01); tr.chu = null;
      for (const b of L) { const c = b.c, z0 = c.z; c.z = o.s * Math.min(z1, c.z * o.s + o.v * DT); b.quay += (c.z - z0) / S.r; if (c.z * o.s >= z1 - 0.01) tr.bao('rgNgDung', { x: c.x, z: c.z }); for (const u of tr.tuong) if (!b.da.has(u.ben) && R.dinh(u) && kc(u, c) < S.r + u.r + 0.12 && (u.z - c.z) * o.s > -0.3) { b.da.add(u.ben); const g = o.s > 0 ? 0 : Math.PI; tr.bao('rgNgTrung', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'nghieng', g, S.loai); if (u.mienCung > 0 || u.neo > 0 || u.khongDay || tr.mien(u)) continue; tr.choang(u, 0.35); u.cuonB = { b, t: S.cuon, g }; } }
      // thùng cuốn người theo: dính vào mặt trước thùng tới khi thùng dừng, hoặc quá `cuon` giây
      for (const u of tr.tuong) { const C = u.cuonB; if (!C) continue; const c = C.b.c; if ((C.t -= DT) <= 0 || u.mau <= 0 || C.b.mat || c.z * o.s >= z1 - 0.01 || !R.dinh(u)) { u.cuonB = null; if (u.mau > 0) tr.day(u, C.g, S.day); continue; } tr.nhich(u, (c.x - u.x) * Math.min(1, DT * 6), c.z + o.s * (S.r + u.r) - u.z); } if (L.length) xeCot(R, o, L.map(b => b.c)); else if (o.veLai) { o.veLai = 0; tr.san.cotDoi++; }
      epMep(R, o, S.mep, u => u.z * o.s > tr.bien.h - u.r * 0.6 - 0.06 && o.muc() > 0.5);
    };
    return o;
  },
  // ---------- Đảo Rune: hai bệ thay phiên sáng, đứng một mình đủ lâu thì được phép ----------
  rune(R, cho) {
    const tr = R.tr, S = RG.rune, LOAI = ['hoa', 'phong', 'tho', 'nguyet'], d0 = tr.rnd() < 0.5 ? 0 : 1, d1 = Math.floor(tr.rnd() * 4), o = { k: 'rune', ds: [...cho, [0, 0]].map(([x, z], i) => ({ i, x, z, r: S.r })), giua: false, tt: 0, t: 0, lan: 0, phe: -1, giuT: 0 };
    /** Bệ và loại rune của lần này (lúc nghỉ: của lần sắp tới) */
    o.be = () => o.giua ? o.ds[2] : o.ds[((o.tt ? o.lan - 1 : o.lan) + d0) % 2]; o.loai = () => LOAI[((o.tt ? o.lan - 1 : o.lan) + d1) % 4];
    o.trao = phe => { for (const u of tr.tuong) { if (u.mau <= 0) continue; if (o.loai() === 'nguyet') { if (u.phe !== phe) u.loRo = Math.max(u.loRo || 0, tr.t + S.nguyet); continue; } if (u.phe !== phe || u.khach) continue; if (o.loai() === 'hoa') tr.troLuc(u, 'rune', S.hoa, S.dai); else if (o.loai() === 'phong') u.nhanh.push({ m: S.phong, t: S.dai }); else tr.taoKhien(u, S.tho * u.mauMax, S.dai, true); } };
    o.buoc = () => {
      if (!o.giua && tr.lua !== null && tr.lua < S.vaoGiua) { if (o.tt) tr.bao('rgRuTat', o.be()); o.giua = true; o.tt = 0; o.phe = -1; o.giuT = 0; o.luc = tr.t + S.bao + 1; tr.bao('rgRuGiua', {}); }                       // lửa sắp nuốt hai bệ: bệ giữa sân trồi lên thay
      const q = nhip(tr, o, S), b = o.be(); if (q === 1) tr.bao('rgRuBao', { x: b.x, z: b.z, loai: o.loai(), giay: S.bao }); else if (q === 2) { o.phe = -1; o.giuT = 0; tr.bao('rgRuSang', { x: b.x, z: b.z, loai: o.loai() }); } else if (q === 0) tr.bao('rgRuTat', { x: b.x, z: b.z }); if (o.tt !== 2) return;
      const P = [false, false]; for (const u of tr.tuong) if (R.datChan(u) && !u.khach && kc(u, b) < S.r + 0.1) P[u.phe] = true; if (P[0] && P[1]) return; const p = P[0] ? 0 : P[1] ? 1 : -1; if (p < 0) { o.giuT = Math.max(0, o.giuT - DT * 0.5); return; } if (p !== o.phe) { o.phe = p; o.giuT = 0; } if ((o.giuT += DT) < S.giu) return;
      const l = o.loai(); o.trao(p); tr.bao('rgRuNhan', { u: tr.tuong.find(u => u.phe === p && u.mau > 0 && kc(u, b) < S.r + 0.1)?.ben ?? p, x: b.x, z: b.z, loai: l, phe: p }); o.tt = 0; o.phe = -1; o.giuT = 0;
    };
    return o;
  },
  // ---------- Đồng Cỏ Gvant: đánh đổ chum lửa thì cỏ cháy lan, cả hiệp một lần; bo thu thì cỏ mọc rộng ra ----------
  chum(R, cho) {
    const tr = R.tr, S = RG.chum, B = tr.san.bui = tr.san.bui.map(b => ({ ...b, r0: b.r, chay: 0, t: 0 })), O = { k: 'chum', bui: B, ds: [], nhip: {} };
    const dot = b => { b.chay = 1; b.t = 0; b.lan = false; b.r = 0; R.baoTron(b.x, b.z, b.r0 + 0.3, S.chay, { nguyNang: 2.4 }); tr.bao('rgCoChay', { x: b.x, z: b.z, r: b.r0 }); };
    /** Các bụi sẽ cháy theo nếu đốt chum c */
    O.vung = c => { const da = [B.reduce((a, b) => kc(b, c) < kc(a, c) ? b : a)]; for (const b of da) for (const n of B) if (!da.includes(n) && kc(b, n) < S.xa) da.push(n); return da; };
    cho.forEach(([x, z], i) => { const o = { k: 'chum', i, x, z, r: S.r, lua: true, t: 0 }; O.ds.push(o); o.c = R.themCot(x, z, S.r, { tam: true, chum: true }); bia(R, o, { loai: 'chumLua' }); o.trung = u => { if (!o.lua) return; for (const c of O.ds) { c.lua = false; c.v.mauMax = 0; c.do = c === o; } const b = O.vung(o)[0]; tr.bao('rgChDo', { u: u.ben, i, x, z, x1: b.x, z1: b.z }); if (!b.chay) { dot(b); for (const n of B) if (n !== b && !n.chay && kc(n, b) < S.xa) R.baoTron(n.x, n.z, n.r0 + 0.3, S.lan, { nguyNang: 1.4 }); } }; });
    O.buoc = () => {
      tr.chu = null; const to = 1 + S.thu * R.gat;
      for (const b of B) { if (!b.chay) { b.r = b.r0 * to; continue; } b.t += DT; if (b.chay === 1) { if (!b.lan && b.t >= S.lan) { b.lan = true; for (const n of B) if (!n.chay && kc(n, b) < S.xa) dot(n); } if (b.t >= S.chay) { b.chay = 2; b.t = 0; tr.bao('rgCoTan', { x: b.x, z: b.z, r: b.r0 }); } } else if (b.t >= S.moc && !O.hetCo) { b.chay = 0; b.r = b.r0; tr.bao('rgCoMoc', { x: b.x, z: b.z, r: b.r0 }); } }
      for (const u of tr.tuong) { const n = O.nhip[u.ben] = Math.max(0, (O.nhip[u.ben] || 0) - DT); if (n > 0 || !R.datChan(u) || !B.some(b => b.chay === 1 && kc(b, u) < b.r0)) continue; O.nhip[u.ben] = S.nhip; tr.bao('rgCoBong', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'chum'); }
    };
    O.gan = () => O.ds.filter(o => o.lua); /** Ngày Định Mệnh: mọi bụi cháy cùng lúc và không mọc lại */ O.chayHet = () => { O.hetCo = true; for (const c of O.ds) { c.lua = false; c.v.mauMax = 0; } for (const b of B) if (b.chay !== 1) dot(b); }; return O;
  },
  // ---------- Học Viện: hai tia (hoặc bốn tia chữ thập) quét vòng, tường cản được; có hiệp tia lúc tắt lúc bật ----------
  laser(R, cho) {
    const tr = R.tr, S = RG.laser, L = tr.san.cot.find(c => c.phaLe), o = { k: 'laser', g: 0, chieu: tr.rnd() < 0.5 ? 1 : -1, bat: 0, hoi: {}, tia: [], v: [] }, so = cho.so || 2, w = () => TAU / (S.vong * (so > 2 ? S.thap : 1)) * (1 + S.thu * R.gat); Object.assign(o, { so, nghi: false, tatT: 0 });
    /** Tia hướng g đi được bao xa thì chạm tường */
    o.dai = g => { const x = Math.sin(g), z = Math.cos(g), S0 = tr.san; let l = Math.min(S0.w / 2 / (Math.abs(x) + 1e-6), S0.h / 2 / (Math.abs(z) + 1e-6)); for (const c of S0.cot) { if (c === L || c.w) continue; const s = c.x * x + c.z * z, n = Math.abs(c.x * z - c.z * x); if (s > 0 && n < c.r) l = Math.min(l, s - Math.sqrt(c.r * c.r - n * n)); } for (const q of S0.tuong) { if (q.vo || q.thap) continue; const D = x * q.dz - z * q.dx; if (Math.abs(D) < 1e-6) continue; const s = (q.x * q.dz - q.z * q.dx) / D, v = (q.x * z - q.z * x) / D; if (s > 0 && Math.abs(v) < q.nua + 0.1) l = Math.min(l, s - q.day); } return Math.max(L.r, l); };
    /** Còn mấy giây thì tia quét tới p; có tường che thì vô hạn */
    o.con = p => { if (!o.bat || (o.nghi && S.tat.nghi - o.tatT > 2)) return 99; const g = Math.atan2(p.x, p.z); if (o.dai(g) < hyp(p.x, p.z) - 0.5) return 99; let r = 99; for (let i = 0; i < so; i++) { const n = i * TAU / so; let d = (g - o.g - n) * o.chieu % TAU; if (d < 0) d += TAU; r = Math.min(r, d / w()); } return r + (o.bat === 1 ? S.tu - tr.t : 0); };
    /** Chỗ khuất tia gần u: sát lưng từng bức tường, phía xa tâm sân */
    o.nap = null; o.cho = u => { const r = []; for (const q of tr.san.tuong) { if (q.vo || q.thap) continue; const s = Math.sign(q.x * q.dz - q.z * q.dx) || 1; for (const l of [-0.5, 0, 0.5]) { const p = { x: q.x + q.dx * q.nua * l + s * q.dz * (q.day + 0.75), z: q.z + q.dz * q.nua * l - s * q.dx * (q.day + 0.75), r: u.r, ben: u.ben }; if (o.con(p) === 99 && !tr.chamVat(p)) r.push(p); } } return r; };
    o.doan = g => { const x = Math.sin(g), z = Math.cos(g), l = o.dai(g); return [x * L.r, z * L.r, x * l, z * l]; };
    o.buoc = () => {
      if (tr.sanYen) return; if (!o.bat && tr.t >= S.tu - S.bao) { o.bat = 1; tr.bao('rgLzBao', { giay: S.bao, chieu: o.chieu }); for (let i = 0; i < so * 2; i++) o.v.push(R.bao([0, 0, 0, 1], S.rong / 2 + 0.45, 1e6, { nguyNang: i < so ? 2.4 : 1.6 })); } if (o.bat === 1 && tr.t >= S.tu) { o.bat = 2; tr.bao('rgLzSang', {}); } if (!o.bat) return;
      if (o.bat === 2 && cho.tat) { o.tatT += DT; if (!o.nghi && o.tatT >= S.tat.bat) { o.nghi = true; o.tatT = 0; tr.bao('rgLzTat', {}); for (const v of o.v) v.nguy = 0; } else if (o.nghi) { if (!o.sapBat && o.tatT >= S.tat.nghi - S.tat.bao) { o.sapBat = true; tr.bao('rgLzBao', { giay: S.tat.bao, chieu: o.chieu, lai: true }); for (const v of o.v) v.nguy = S.rong / 2 + 0.45; } if (o.tatT >= S.tat.nghi) { o.nghi = o.sapBat = false; o.tatT = 0; tr.bao('rgLzSang', {}); } } }
      if (o.bat === 2 && !o.nghi) o.g += o.chieu * w() * DT;
      o.tia = Array.from({ length: so }, (_, i) => o.doan(o.g + i * TAU / so)); for (let i = 0; i < so * 2; i++) { const v = o.v[i], g = o.g + (i % so) * TAU / so + (i >= so ? o.chieu * w() * S.truoc * 1.6 : 0); v.doan = i < so ? o.tia[i] : o.doan(g); v.x = (v.doan[0] + v.doan[2]) / 2; v.z = (v.doan[1] + v.doan[3]) / 2; } if (o.bat !== 2 || o.nghi) return; tr.chu = null;
      for (const u of tr.tuong) { const n = o.hoi[u.ben] = Math.max(0, (o.hoi[u.ben] || 0) - DT); if (n > 0 || !R.dinh(u) || u.cao > 1.6 || !o.tia.some(q => xaDoan(u, ...q) < S.rong / 2 + u.r * 0.4)) continue; o.hoi[u.ben] = S.nhip; tr.bao('rgLzTrung', { u: u.ben, x: u.x, z: u.z }); R.danh(u, S.st, 'laser'); }
    };
    return o;
  },
  // ---------- Đảo Nổi Latter: giếng gió giữa đảo ----------
  ho(R, cho) {
    const tr = R.tr, S = RG.ho, h = { x: 0, z: 0, r: cho.r, mo: true }, o = { k: 'ho', h, tt: 1, t: 0, r: cho.r, con: () => o.tt === 2 ? thoi() - o.t : 0 }, thoi = () => S.thoi * (1 - S.thu * R.gat); tr.ho.push(h);
    const phong = (u, x, z) => { const l = hyp(x, z) || 1, q = l + cho.r + S.dap; tr.ngat(u, 'bat'); u.bay = null; u.quaMep = false; u.x = u.x0 = x; u.z = u.z0 = z; u.bat = { dx: -x / l, dz: -z / l, q, t: 0, giay: S.giay }; tr.bao('rgLoBay', { u: u.ben, x, z, x1: -x / l * (cho.r + S.dap), z1: -z / l * (cho.r + S.dap) }); };
    /** Bị đẩy xuống giếng đúng lúc gió thổi thì được hất lên bờ bên kia. Trả về true là đã cứu */
    o.cuuRot = u => { if (o.tt !== 2 || hyp(u.x, u.z) > cho.r + 0.6) return false; const g = u.bay ? Math.atan2(-u.bay.dx, -u.bay.dz) : Math.atan2(u.x, u.z); phong(u, Math.sin(g) * cho.r, Math.cos(g) * cho.r); return true; };
    if (cho.lang) { o.buoc = () => {}; return o; }                                                       // Ngày không gió: giếng chỉ là vực
    if (cho.hut) return hutGieng(R, o, cho, thoi);
    o.buoc = () => {
      o.t += DT; if (o.tt === 1 && o.t >= (o.dau ? S.lang * (1 - S.thu * R.gat) : S.tu)) { o.tt = 2; o.t = 0; o.dau = true; tr.bao('rgLoThoi', { giay: S.thoi }); } else if (o.tt === 2) { if (!o.sap && o.t >= thoi() - S.bao) { o.sap = true; tr.bao('rgLoSap', { giay: S.bao }); } if (o.t >= thoi()) { o.tt = 1; o.t = 0; o.sap = false; tr.bao('rgLoLang', {}); } }
      if (o.tt === 2) for (const u of tr.tuong) { if (!R.datChan(u) || u.neo > 0) continue; const l = hyp(u.x, u.z); if (l < cho.r + u.r * 0.6 + 0.1 && (l < cho.r || u.x * u.vx + u.z * u.vz < -0.7 * l)) phong(u, u.x, u.z); }
    };
    return o;
  },
};
/** Gió Hút: thay vì thổi người bay qua, giếng kéo mọi người vào lòng. Bám sau tường thì đỡ bị kéo; rơi vào là chết */
function hutGieng(R, o, cho, thoi) {
  const tr = R.tr, S = RG.ho, H = S.hut; o.hut = true; o.cuuRot = () => false; o.con = () => 0;
  o.keo = p => { if (o.tt !== 2) return null; const l = hyp(p.x, p.z); if (l > H.r + cho.r || l < 0.1) return null; const che = tr.biChan(p, { x: 0, z: 0, ben: p.ben }, 0) ? 0.35 : 1, k = H.keo * che * (1 - 0.6 * (l - cho.r) / H.r) * (1 + S.thu * R.gat); return { x: -p.x / l * k, z: -p.z / l * k }; };
  o.buoc = () => {
    if (tr.sanYen) return; o.t += DT; if (o.tt === 1) { const L = o.dau ? S.lang * (1 - S.thu * R.gat) : S.tu; if (!o.sap && o.t >= L - S.bao) { o.sap = true; tr.bao('rgHutBao', { giay: S.bao }); } if (o.t >= L) { o.tt = 2; o.t = 0; o.dau = true; o.sap = false; tr.bao('rgHut', { giay: thoi() }); } } else if (o.t >= thoi()) { o.tt = 1; o.t = 0; tr.bao('rgLoLang', {}); }
    if (o.tt === 2) for (const u of tr.tuong) if (R.datChan(u) && !u.neoCung && !(u.neo > 0) && hyp(u.x, u.z) < cho.r + u.r * 0.6 + 0.05) { o.mep ??= {}; if ((o.mep[u.ben] = (o.mep[u.ben] || 0) + DT) > 0.7) { o.mep[u.ben] = 0; tr.rotDai(u); } else if (o.mep[u.ben] <= DT * 1.5) tr.bao('rgMepEp', { u: u.ben, giay: 0.7 }); } else if (o.mep?.[u.ben]) o.mep[u.ben] = Math.max(0, o.mep[u.ben] - DT * 2);
  };
  return o;
}
export { hyp };
