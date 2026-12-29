// MÁY ĐÁNH THEO CẶP (Võ Đài, 2 đấu 2). Chạy sau khi máy của từng tướng đã nghĩ xong: sửa lại đường đi và chiêu cho hợp với đồng đội.
import { kc, goc, diem, lechGoc } from './toan.js';
import { layNao, phanMau, cung, laKC, laDay, gayKC, coGo, voiThat, conDanh, kcLon } from './naodoi.js';
import { uoc, xaTuong } from './ai.js';
import { nut } from './maytinh.js';
import { TC } from './tinhcach.js';
const CUNG = ['choang', 'troi', 'hat', 'camLang'];                                    // tên trường khống chế trong bảng số của chiêu
const coKC = c => CUNG.some(k => k in c);
/** Chiêu cứu đồng đội: tướng nào, chiêu nào, khi nào (b: đồng đội, pB: phần máu còn lại, sat: có địch áp sát đồng đội) */
const CUU = {
  olivia: [['s4', (u, b, pB) => pB < 0.35], ['s2', (u, b, pB, sat) => pB < 0.7 && sat && kc(u, b) < 5], ['s1', (u, b, pB, sat) => (pB < 0.75 || b.choang > 0.4 || b.troi > 0.4) && sat && kc(u, b) < 7.6, true]],
  justus: [['s2', (u, b, pB, sat) => kc(u, b) < 5 && (b.choang > 0.5 || b.troi > 0.6 || (pB < 0.5 && sat))]],
  lyra: [['s3', (u, b, pB, sat) => pB < 0.6 && sat]],
  lan: [['s4', (u, b, pB, sat) => kc(u, b) < 4.6 && (pB < 0.32 || (b.choang > 0.6 && sat && pB < 0.6))]],
};
/** Vật vùng của phe mình mà địch đang đứng trong: đừng đẩy nó ra */
const vungTa = (tran, u, d) => tran.vat.find(v => !v.het && (v.u - u.ben) % 2 === 0 && v.r >= 1.5 && v.loai !== 'nguyDoan' && !v.moi && kc(v, d) < v.r);
const soDay = (u, c, k) => Array.isArray(c.day) ? c.day[Math.max(0, u.capC[k] - 1)] : c.day || 0;
/** Chỗ hồi máu nhặt được ngay: bông hoa kiểu cũ, hoặc quả xanh đang nằm mà phe mình thấy */
const hoaCua = (tran, u) => (tran.monSan ? tran.monSan.quaCua(u.phe) : tran.doi.hoa);
/** Hướng đi của đội có trí nhớ riêng (m.mT). Dùng chung với hướng tướng tự nghĩ thì hướng cũ bị giữ 0,4 giây, lệnh của đội mất hiệu lực gần nửa thời gian */
const huongDoi = chon => (tran, u, d, m, o) => { const q = m.mT ??= Object.assign(Object.create(m), { h: null, giuHuong: 0, luc: tran.t }), dt = tran.t - q.luc; q.luc = tran.t; q.giuHuong -= dt; if (o.lao || dt > 0.35) q.giuHuong = 0; if (dt > 0.35) q.h = null; return chon(tran, u, d, q, o); };
export function doiNgu(tran, u, d, m, y, chonHuong) {
  if (tran.phoiHop?.[u.phe] === 'cu') return doiNguCu(tran, u, d, m, y, chonHuong);
  if (!tran.phoiHop || tran.phoiHop[u.phe] !== 'chung') chonHuong = huongDoi(chonHuong);
  const n = layNao(tran, u.phe), S = tran.doi, [b] = tran.bans(u), pU = phanMau(u), ds = tran.dichs(u), ganNhat = p => ds.reduce((x, e) => Math.min(x, kc(e, p)), 99), ran = !u.gay || u.gay.ten === 'danh', lenh = m.lenh;
  if (!n) return viecChung(tran, u, d, m, y, chonHuong);
  n.cap(); if (m.hoiD !== n.hoiD) { m.hoiD = n.hoiD; m.hoi = n.hoiCua(d); }                                      // chiêu địch đã lộ: nhớ chung một sổ
  if (u.gay?.pha === 'tich' && u.gt.danh.xa && n.lenh?.k === 'cungRut') { y.giu = false; return; }                // đang kéo cung mà có lệnh rút: bắn luôn rồi rút
  if (u.gay?.pha === 'tich' || lenh === 'rutLui' || lenh === 'veGiua') return;
  const v = n.viec[u.ben] || {}, L = n.lenh, ct = n.ct, the = n.the, k = kc(u, d), xa = u.gt.danh.xa, keuU = n.keu[u.ben] || 0, keuB = b ? n.keu[b.ben] || 0 : 0, thu = n.thu || {};
  const di = (p, o = {}) => { Object.assign(y, { mx: 0, mz: 0 }, chonHuong(tran, u, d, m, { cuLy: 0, toi: p, ...o })); if (y.chieu && u.gt.chieu[y.chieu]?.luotDi && kc(u, p) < 2) delete y.chieu; }, xaDich = (cuLy, vong = 0) => Object.assign(y, { mx: 0, mz: 0 }, chonHuong(tran, u, d, m, { cuLy, vong }));
  if (!lenh && !thu.loc) loc(tran, u, d, b, n, y, v, ds);
  // 1. cứu bạn: xét trước mọi việc của đội, trừ khi mình kết liễu được ngay
  const tinhB = nut(u, 'ban'), kl = tinhB < TC.cuuHet && d.mau > 0 && d.mau < uocNhanh(tran, u, d), hoa = b && !thu.cuu && !(tinhB <= TC.cuuTien && kc(u, b) > TC.tien && n.gan[b.ben] !== d) && (keuB >= (tinhB >= 8 ? 1 : tinhB <= 3 ? 3 : 2) || (keuB >= 1 && ((L?.k === 'baoVe' && L.b === b) || (!thu.go1 && v.bk && b.gt.danh.xa && n.gan[b.ben] && !n.gan[b.ben].gt.danh.xa && kc(n.gan[b.ben], b) < 2.8 && (phanMau(b) < 0.9 || ct === 'baoKe' || n.sat > 0))))) && !kl && cuuDuoc(tran, u, b, n, keuB);
  if (b && ran && !lenh && !kl) {
    const sat = ds.some(e => kc(e, b) < 3.4); for (const [q, khi, ngam] of CUU[u.id] || []) if (tran.dungDuoc(u, q) && khi(u, b, phanMau(b), sat)) { y.chieu = q; delete y.ngamDat; if (ngam) { y.ngamDat = goc(u, b); m.lech = 0; y.giu = y.datCau = m.olDat = false; } u.nho.cuuLuc = tran.t; break; }
    for (const o of ['tb', 'tb2']) if (['loiNguyen', 'thanhLuy', 'dongHoAnHue', 'tuVaDanLoi'].includes(u[o]?.id) && kc(u, b) < 5 && (keuB >= 2 || phanMau(b) < 0.45) && tran.duocDo(u, o) && !(n.doB > tran.t - 1)) { y[o] = true; n.doB = tran.t; }        // hai người không cùng bấm một lúc
    const e = n.gan[b.ben]; if (hoa && e && !(b.nho.cuuLuc > tran.t - 0.4)) {
      if (u.phep?.id === 'kietSuc' && kc(u, e) < 5.5 && tran.duocDo(u, 'phep') && phanMau(b) < 0.55) { n.datRieng(u, e, 0.4); if (u.muc === e) y.phep = true; } if (u.tb?.id === 'gangTu' && kc(u, e) - e.r < 4.8 && kc(u, e) > 2 && !xa && tran.duocDo(u, 'tb') && !tran.biChan(u, e)) { n.datRieng(u, e, 0.6); if (u.muc === e) { y.tb = true; y.huongDo = goc(u, e); } }
      const coCuu = y.chieu && u.nho.cuuLuc === tran.t; if (!coCuu && cung(e) < 0.35) { const q = n.chonGo(u, e, b, keuB >= 3); if (q) { n.datRieng(u, e, 0.7); if (u.muc === e) { y.chieu = q; y.giu = !!u.gt.chieu[q].giu; y.ngamDat = goc(u, e); m.lech = 0; n.goLuc = tran.t; } } }
      if (!y.chieu && e !== d && !xa && kc(u, e) < 7) n.datRieng(u, e, 0.8);                                      // không có gì để gỡ thì quay sang đánh kẻ đang bám bạn
    }
  }
  // 2. vòng hồn, hoa, Ấn
  if (b && ran && (L?.k === 'cungRut' || L?.k === 'baoVe') && lamLenh(tran, u, d, b, n, m, y, v, L, di, xaDich)) { delete y.mon; u.viec = the; return; }      // lệnh rút, lệnh bảo vệ đứng trên mọi việc vặt trong sân
  if (viecChung(tran, u, d, m, y, chonHuong, n) || y.mon) return; if (!ran || !b) return;
  u.viec = the;
  // 3. mình đang được cứu: chạy về phía bạn, vòng ra sau lưng bạn, vẫn bắn khi lùi
  const e0 = n.gan[u.ben]; if (!thu.chay && keuU >= 2 && e0 && (xa || pU < 0.35) && phanMau(b) > pU && the !== 'vao') { const p = diem(b, goc(e0, b), 1.9); if (kc(u, p) > 0.9 && kc(b, e0) > 1.2) return di(p); }
  // 3b. đổi người chịu đòn: ai sống được ít hơn mà đang bị nhắm thì rút hẳn ra ngoài tầm (tiện đường thì ghé hoa), để địch phải quay sang bạn hoặc đuổi theo trong lúc bạn đánh thoải mái
  const biU = n.bi[u.ben] || 0, biB = n.bi[b.ben] || 0, sU = n.song1(u), sB = n.song1(b), ne = n.ne[u.ben] || 0;
  if (!thu.mat && e0 && !kl && cung(b) < 0.4 && phanMau(d) > 0.15) {
    if (!(ne > tran.t) && biU > 0 && biU >= biB && pU < (thu.mat2 || 0.5) && sU < (thu.tl || 0.6) * sB && (xa || !thu.chiXa) && kc(u, b) < 8 && !(n.neNghi?.[u.ben] > tran.t)) { n.ne[u.ben] = tran.t + 3; (n.neNghi ??= {})[u.ben] = tran.t + (thu.nghi || 6); n.soNe = (n.soNe || 0) + 1; }
    if (n.ne[u.ben] > tran.t && biU > 0) {
      const f = hoaCua(tran, u).filter(f => (f.co || f.luc - tran.t < 1) && kc(u, f) < 8 && Math.cos(lechGoc(goc(u, f), goc(u, e0))) < 0.5).sort((p, q) => kc(u, p) - kc(u, q))[0], xaDu = kc(b, e0) + 4.5;
      if (u.gt.chieu[y.chieu]?.luotDi && Math.cos(lechGoc(goc(u, d), goc(u, b))) < 0.5) delete y.chieu; if (f) return di(f); if (kc(u, e0) < xaDu) return di(diem(b, goc(e0, b), 5)); return xaDich(Math.max(6.5, u.cs.tam), m.vong);
    }
  }
  // 3c. Búa và Đe: địch quay lưng chạy cả hai thì người gần đuổi, người xa chạy ra chặn đầu
  { const s = Math.hypot(d.vx, d.vz), lung = w => s > 1.5 && (d.vx * (d.x - w.x) + d.vz * (d.z - w.z)) / (s * (kc(w, d) || 1)) > 0.35, ku = kc(u, d), kb = kc(b, d); if (!thu.deBua && b.muc === d && the !== 'rut' && pU > 0.3 && ku > kb + 0.2 && ku < 11 && !(xa && ku - d.r < u.cs.tam) && lung(u) && lung(b)) { const t = Math.max(0.8, Math.min(2, ku / (u.cs.tocChay || 3) * 0.7)), e = lechGoc(goc(d, u), Math.atan2(-d.vx, -d.vz)) < 0 ? -1 : 1, B = tran.bien, kep = (x, m) => Math.max(-m, Math.min(m, x)); u.viec = 'chặn đầu'; return di({ x: kep(d.x + d.vx * t + d.vz / s * e * 1.2, B.w - 1), z: kep(d.z + d.vz * t - d.vx / s * e * 1.2, B.h - 1) }); } }
  // 3d. chỉ thấy một địch: người bảo kê đứng về phía ô nghi nhất của kẻ còn lại
  if (!thu.chanKhuat && n.khuatD === 1 && v.bk && the !== 'vao' && !kl) { const T = tran.tri?.[u.phe], h = T && [...T.hs.values()].find(h => !h.chet && !h.thay && h.gap), P = h && T.diem(h); if (P && kc(P, b) < 12 && kc(P, b) > 1) { u.viec = 'chắn kẻ rình'; return di(diem(b, goc(b, P), 2.3)); } }
  n.hung[u.ben] = !thu.hung && biU === 0 && pU > 0.3 && the !== 'rut' && kc(u, b) < 8;                              // không ai nhắm mình: bỏ rình rập, vào đánh hết sức
  // 4. theo lệnh và thế của đội
  if (L && lamLenh(tran, u, d, b, n, m, y, v, L, di, xaDich)) return;
  if (!thu.gorm && b.id === 'gorm' && b.nho.bung) { const p = diem(b, b.g, 3); if (kc(u, p) > 2.2) return di(diem(p, goc(p, u), 1.4)); }                                                                                         // bạn đang nuốt địch: đứng sẵn chỗ nó sẽ rơi xuống
  if (the === 'rut' && !thu.rut && !(tran.t - n.theLuc > 2.6)) { const trau = u.mau * (100 + u.cs.giap) > b.mau * (100 + b.cs.giap), c = y.chieu && u.gt.chieu[y.chieu]; if (c?.luotDi) delete y.chieu; const ve = kc(u, b) > 3.5 && ganNhat(b) > 2.5; return ve ? di(b) : xaDich(trau ? 5.2 : 6.6, xa ? m.vong : 0); }
  if (the === 'cho' && !thu.cho) {                                                                                  // chưa có tín hiệu: người mở không lao vào một mình
    const c = y.chieu && u.gt.chieu[y.chieu]; if (c?.luotDi && !kl && k > 3 && n.goLuc !== tran.t) delete y.chieu; if (!xa && k < 6.2 && k > 2.9 && ct !== 'duPhat') return kc(u, b) > 5 ? di(b) : xaDich(5.6, m.vong * 0.6); if (ct === 'duPhat' && !v.bk && !v.mo && k < 6.5) return xaDich(7);
  }
  if ((the === 'cho' || the === 'vao') && !thu.xa && !kl && kc(u, b) > 7 && k > 3 && k < kc(b, d) && n.goLuc !== tran.t) { const c = y.chieu && u.gt.chieu[y.chieu]; if (c?.luotDi) delete y.chieu; return di(b); }                                      // bạn còn ở xa thì chờ
  if (the === 'vao' && !thu.tre && v.st && !v.mo && !xa && tran.t - n.vaoLuc < 0.35 && u.gt.chieu[y.chieu]?.luotDi && !kl) delete y.chieu;                                    // người gây sát thương vào sau một nhịp
  if (!thu.kep && !xa && !b.gt.danh.xa && (ct === 'kep' || ct === 'donMot') && n.muc === d && kc(b, d) < 4 && k < 3.6 && k >= kc(b, d) - 0.1) { const a = goc(d, u), z = goc(d, b), l = lechGoc(a, z); if (Math.abs(l) < 1.5 && !y.chieu) { const t = z + Math.sign(l || 1) * 2.2; return di(diem(d, a + Math.max(-0.9, Math.min(0.9, lechGoc(t, a))), Math.max(1.5, u.cs.tam))); } }
  if (!thu.bk && v.bk && (ct === 'baoKe' || keuB === 1)) {                                                          // người bảo kê đứng giữa bạn và kẻ nguy hiểm nhất, lệch một bên để không chắn đường đạn
    const e = n.gan[b.ben] || ds.slice().sort((p, q) => kc(p, b) - kc(q, b))[0]; if (!e) return; const l = kc(e, b); if (kc(u, b) > 6) return di(b);
    if (xa || u.id === 'olivia') { if (l > 2.6 && k > 2.6 && !y.chieu) return di(diem(b, goc(b, e) + (lechGoc(goc(b, u), goc(b, e)) < 0 ? -1.7 : 1.7), 2.6)); } else if (l > 4.4 && l < 9 && !y.chieu && k > u.cs.tam + 1) return di(diem(diem(b, goc(b, e), Math.min(2.6, l * 0.5)), goc(b, e) + 1.57, 0.7));
  }
}
/** Sát thương ra được ngay trong khoảng nửa giây: chiêu sắp dùng, hoặc hai nhát thường */
function uocNhanh(tran, u, d) { const k0 = kc(u, d) - d.r; let x = k0 < u.cs.tam + 0.2 ? u.cs.smvl * 100 / (100 + Math.max(0, d.cs.giap)) : 0; for (const k of ['s1', 's2', 's3', 'p']) if (tran.dungDuoc(u, k) && voiThat(u, k) > k0) x = Math.max(x, uoc(tran, u, d, k) || 0); return x * 0.9; }
/** Khi nào không cứu (mục 5): xét trước mọi lần cứu, để đừng chết đôi */
function cuuDuoc(tran, u, b, n, muc) {
  const pU = phanMau(u), mep = tran.san.vuc ? Math.min(tran.bien.w - Math.abs(b.x), tran.bien.h - Math.abs(b.z)) : 9; if (pU < 0.25 && kc(u, b) < 9 && !u.gt.danh.xa) return false; if (muc < 3 && b.mon?.some(m => m.nhom === 'giuMang') && !(b.nho.daKen || b.nho.daHuyetG) && phanMau(b) < 0.2) return false; return !(mep < 1.4 && !u.gt.danh.xa && kc(u, b) > 3);
}
/** Lọc chiêu máy vừa chọn: khống chế nối đuôi, không đẩy địch ra khỏi tay bạn, không phí chiêu cuối, giữ lại một chiêu gỡ */
function loc(tran, u, d, b, n, y, v, ds) {
  const q = y.chieu, c = q && u.gt.chieu[q]; if (!c || (CUU[u.id] || []).some(x => x[0] === q)) return; const bay = c.tocDan ? kc(u, d) / c.tocDan : 0, giet = (uoc(tran, u, d, q) || 0) * 0.9 > d.mau;
  const kc2 = gayKC(u, q); if (kc2 && !giet && d.ccTu !== undefined && d.ccTu !== u.ben && (d.ccTu - u.ben) % 2 === 0 && Math.max(d.choang, d.troi) > (c.tung || c.tich || 0) + bay + 0.18) { delete y.chieu; return; }
  if (b && kc2 && !giet && b.muc === d) {                                                                         // bạn đang tung khống chế: nối sau, đừng cùng lúc
    const g = b.gay; if ((g?.c && g.ten !== 'danh' && g.pha !== 'thu' && gayKC(b, g.ten, 1)) || tran.dan.some(p => p.u === b.ben && gayKC(b, p.loai, 1)) || (b.nho.kcLuc > tran.t - 0.35 && !(cung(d) > 0))) { delete y.chieu; return; }
  }
  if (b && kc2 && !giet && kc(b, d) > 7 && kcLon(u, q) && (n.keu[u.ben] || 0) < 2 && phanMau(u) > 0.3) { delete y.chieu; return; }                                                              // bạn không nối được: giữ khống chế lớn, trừ khi để tự cứu
  if (b && n.khuatD && c.luotDi && !giet && (v.bk || v.mo) && kc(u, d) > 4) { delete y.chieu; return; }                                                                                          // còn một địch chưa biết ở đâu: chưa xả chiêu lướt
  if (b && c.luotDi && !giet && kc(u, d) > 3 && kc(u, b) > 6.8 && kc(d, b) > kc(u, b) - 1) { delete y.chieu; return; }                                                                            // bạn còn ở xa: không lao vào một mình
  if (!b) return; const g = b.gay, bs4 = g && g.ten === 's4' && b.muc === d && g.pha !== 'thu';
  if (q === 's4' && !c.tuThan && !giet && d.mau < 0.1 * d.mauMax && uocNhanh(tran, u, d) > d.mau) { delete y.chieu; y.danh = true; return; }                                                   // còn chút máu thì đánh thường, đừng ném chiêu cuối
  if (bs4 && q === 's4' && !c.tuThan && (uoc(tran, b, d, 's4') || 0) * 0.85 > d.mau) { delete y.chieu; return; }                                                                                   // bạn đã nhận phần kết liễu
  if (laDay(c) && !giet && !c.luotDi) {
    const x = soDay(u, c, q), h = goc(u, d), den = diem(d, h, x), tuong = xaTuong(tran, d, h, x + 0.2) < x, V = vungTa(tran, u, d);
    if (V && !tuong && kc(den, V) > V.r && ds.length) { delete y.chieu; return; } if (phanMau(d) < 0.2 && !tuong && kc(den, b) > b.cs.tam + 1.5 && kc(d, b) < b.cs.tam + 1) { delete y.chieu; return; }
  }
  if (v.bk && coGo(u, q) && !giet && n.ct === 'baoKe' && n.the !== 'vao' && (n.keu[b.ben] || 0) < 1 && ds.some(e => kc(e, b) < 7)) { const con = ['s1', 's2', 's3', 'p'].filter(k => k !== q && coGo(u, k) && n.san(u, k, 0.5)).length; if (!con && b.gt.danh.xa) delete y.chieu; }                  // luôn để dành một chiêu gỡ cho bạn
}
/** Lệnh đội đè lên việc đang làm. Trả về true nếu đã lo xong đường đi */
function lamLenh(tran, u, d, b, n, m, y, v, L, di, xaDich) {
  const k = kc(u, d), an = Math.min(tran.bien.w - Math.abs(u.x), tran.bien.h - Math.abs(u.z)) > 1; if (n.keu[u.ben] >= 3 && phanMau(u) < 0.2) return false;
  if (L.k === 'cungVao') { m.bo = true; if (!v.mo && tran.t - L.luc < 0.4) return false; if (!y.chieu && k > u.cs.tam + d.r + 0.4 && an) { di(diem(d, goc(d, u), Math.max(1.4, u.cs.tam * 0.8))); return true; } return false; }
  if (L.k === 'cungRut') { delete y.chieu; if (kc(u, b) > 3.2) di(b); else xaDich(u.mau > b.mau ? 6 : 7.5); return true; }
  if (L.k === 'baoVe' && L.b === b) { if (kc(u, b) > 3.5) { di(b); return true; } return false; }
  if (L.k === 'kepNo') { const a = goc(d, u), z = goc(d, b), l = lechGoc(a, z), het = tran.t - L.luc > 2.2 || Math.abs(l) > 1.55; if (!het) { if (u.gt.chieu[y.chieu]?.luotDi) delete y.chieu; di(diem(d, a + Math.sign(l || (u.ben > b.ben ? 1 : -1)) * 0.7, Math.max(3.2, Math.min(k, 5)))); return true; } return false; }
  if (L.k === 'lamMoi') { if (L.b === u) { delete y.chieu; if (k > 3.4) di(diem(d, goc(d, u), 3)); else xaDich(3.4, m.vong); return true; } if (n.dung.filter(x => x.t > L.luc).length < 2) { if (u.gt.chieu[y.chieu]?.luotDi) delete y.chieu; xaDich(Math.max(7, u.cs.tam + 1)); return true; } return false; }
  if (L.k === 'noiCuoi') { const c = x => laKC(x.gt.chieu.s4) || laDay(x.gt.chieu.s4) ? 1 : 0, truoc = c(u) !== c(b) ? c(u) > c(b) : u.ben < b.ben, s = truoc || b.gay?.ten === 's4' || b.hoi.s4 > 1 || tran.t - L.luc > 2.2; if (s && (!u.gay || u.gay.ten === 'danh') && tran.dungDuoc(u, 's4')) { const g = u.gt.chieu.s4; if (g.tuThan || k - d.r < voiThat(u, 's4')) { y.chieu = 's4'; y.giu = !!g.giu; } else { di(d); return true; } } return false; }
  return false;
}
/** Chỗ đứng để cứu: mép vòng phía địch, lấy thân che vòng. Đứng giữa thì địch áp vào là đứng luôn trong vòng, tiến độ dừng */
function choDung(u, h, ds, che) {
  const gan = che ? ds.filter(e => kc(e, h) < 6) : []; if (!gan.length) return kc(u, h) < h.r * 0.5 ? { x: u.x, z: u.z } : h;
  let x = 0, z = 0; for (const e of gan) { const g = goc(h, e), w = 1 / Math.max(0.6, kc(e, u)) * (e.gt.danh.xa ? 0.35 : 1); x += Math.sin(g) * w; z += Math.cos(g) * w; }
  const p = diem(h, Math.atan2(x, z), h.r - 0.35); return kc(u, p) < 0.25 ? { x: u.x, z: u.z } : p;
}
/** Không thấy địch nào: vẫn cứu bạn, hái hoa, giữ Ấn; còn lại thì đi tìm cùng nhau, không tách quá 7 đv */
export function doiNguKhuat(tran, u, d, m, y, chonHuong) {
  chonHuong = huongDoi(chonHuong);
  const n = layNao(tran, u.phe), [b] = tran.bans(u); if (n) { n.cap(); if (m.hoiD !== n.hoiD) { m.hoiD = n.hoiD; m.hoi = n.hoiCua(d); } }
  const L = n?.lenh; if (b && (L?.k === 'cungRut' || (L?.k === 'baoVe' && L.b === b))) { delete y.chieu; delete y.mon; Object.assign(y, { mx: 0, mz: 0 }, kc(u, b) > 3.2 ? chonHuong(tran, u, d, m, { cuLy: 0, toi: b }) : {}); return; }      // không thấy địch cũng phải nghe lệnh đội
  if (viecChung(tran, u, d, m, y, chonHuong, n) || y.mon) return;
  if (b && !y.chieu && kc(u, b) > 7) Object.assign(y, { mx: 0, mz: 0 }, chonHuong(tran, u, d, m, { cuLy: 0, toi: b }));
}
/** Việc đáng để lội qua vùng chiêu (SO.loi trong maydia.js) */
const VIEC_DANG = { 'cứu bạn': 'cuu', 'canh vòng': 'canh', 'chặn vòng': 'canh' };
/** Mẹo cứu bạn: thả vùng này lên vòng hồn cho địch ngại bước vào, rồi lao vào cứu */
const VUNG_CUU = { olivia: 's3', minh: 's1', bachdiep: 's2', death: 's3', galo: 's2', justus: 's4' };
/** Vòng hồn, hoa, Ấn: việc ai cũng làm, có bộ não thì biết nhường nhau. Trả về true nếu đã lo xong đường đi */
function viecChung(tran, u, d, m, y, chonHuong, n = null) {
  const S = tran.doi, [b] = tran.bans(u), pU = phanMau(u), ds = tran.dichs(u), ganNhat = p => ds.reduce((x, e) => Math.min(x, kc(e, p)), 99), ran = !u.gay || u.gay.ten === 'danh', L = n?.lenh?.k, thu = n?.thu || {};
  const di = (p, o = {}, ten = '') => { u.viec = ten; if (o.lao) m.giuHuong = 0; if (VIEC_DANG[ten]) u.quyet = { k: VIEC_DANG[ten], het: tran.t + 0.35 }; Object.assign(y, { mx: 0, mz: 0 }, chonHuong(tran, u, d, m, { cuLy: 0, toi: p, ...o })); if (y.chieu && u.gt.chieu[y.chieu]?.luotDi && kc(u, p) < 2) delete y.chieu; return true; };
  // cứu đồng đội đang nằm
  const h = tran.phoiHop?.[u.phe] !== false && S.hon.find(h => h.phe === u.phe && !h.het); if (h && ran && L !== 'boMang' && !(b && b.dangCuu > 0)) {
    const con = Math.max(0, kc(u, h) - h.r * 0.6), den = con / u.cs.tocChay, ganH = ds.filter(e => kc(e, h) < 4.2 && cung(e) < 0.8), so = ganH.length, voi = ds.some(e => kc(e, u) < (e.gt.danh.xa ? e.cs.tam : 3)), ep = L === 'cuuDay', trong = ds.some(e => kc(e, h) < h.r);
    const kip = den < h.t - 0.1 && (h.t > 3.5 || h.dem > 0.4 || den < h.t * 0.5), yeu = pU < (thu.pYeu || (n ? 0.12 : 0.25)) && voi && !ep && h.dem < 2;
    if (kip && !yeu && (nut(u, 'ban') > TC.cuuTien || !so || ep || den < 1)) {
      const vao = !so || h.dem > 1 || (so === 1 && pU > (n ? thu.pCuu1 || 0.15 : 0.28)) || (so === 2 && pU > (n ? thu.pCuu || 0.25 : 0.6)) || ep;
      if (n && trong && kc(u, h) < 6 && !thu.dayHon) { const e = ds.find(e => kc(e, h) < h.r), q = e && cung(e) < 0.3 && n.chonGo(u, e, h, true); if (q) { n.datRieng(u, e, 0.7); if (u.muc === e) { y.chieu = q; y.giu = !!u.gt.chieu[q].giu; y.ngamDat = goc(u, e); m.lech = 0; } } }         // địch đứng trong vòng thì phải đẩy nó ra trước
      const H = n && !thu.gianh && S.hon.find(x => x.phe !== u.phe && !x.het), E = H && ds[0]; if (E && !y.chieu && kc(E, H) < H.r && H.dem > 0.4 && cung(E) < 0.2) { const q = n.chonGo(u, E, H, true); if (q) { y.chieu = q; y.giu = !!u.gt.chieu[q].giu; y.ngamDat = goc(u, E); m.lech = 0; } }      // hai bên cùng đang cứu bạn: khống chế địch rồi mới đứng vòng
      { const q = n && vao && so && !y.chieu && VUNG_CUU[u.id], c = q && u.gt.chieu[q]; if (c && !u.gay && tran.daRa(u) && tran.dungDuoc(u, q) && kc(u, h) < c.xa + 0.8 && den < 2.2) { y.chieu = q; y.giu = false; y.ngamDat = goc(u, h); y.xaDat = Math.min(c.xa, kc(u, h)); m.lech = 0; u.viec = 'thả vùng che vòng'; } }
      if (vao) { if (kc(u, h) < h.r && ds.length && ganNhat(u) < 5 && !y.phep && u.phep?.id === 'laChan' && tran.duocDo(u, 'phep')) y.phep = true; return di(choDung(u, h, ds, n && !thu.mepVong), { lao: !!n && !thu.nhat }, 'cứu bạn'); }                 // đã quyết cứu thì đi thẳng: chạy hay đứng thì địch cũng bám sát như nhau
      if (n && !thu.keoXa && !b && h.t > 5 && so && kc(u, h) < 5) { const e = ganH[0]; return di(diem(h, goc(e, h) + 0.8 * m.vong, 6.5)); }                                                            // địch còn đông: kéo nó ra xa vòng rồi quay lại
    }
  }
  // chặn địch cứu nhau: một người canh vòng, một người ép
  const hd = n && !thu.canh && S.hon.find(h => h.phe !== u.phe && !h.het); if (hd && ran && ds.length) {
    const e = ds[0], cuu = kc(e, hd) < hd.r, canh = !b || (u.gt.danh.xa !== b.gt.danh.xa ? u.gt.danh.xa : kc(u, hd) < kc(b, hd)) || L === 'chanCuu' && kc(u, hd) <= kc(b, hd);
    if (cuu && hd.dem > 1.2 && cung(e) < 0.2) { const q = n.chonGo(u, e, diem(hd, goc(e, u), 0.1), true); if (q && !(b && b.gay && b.gay.ten !== 'danh' && coGo(b, b.gay.ten))) { y.chieu = q; y.giu = !!u.gt.chieu[q].giu; y.ngamDat = goc(u, e); m.lech = 0; u.viec = 'đẩy khỏi vòng ' + q; return false; } }
    if (cuu && !thu.vaoVong && pU > 0.2 && kc(u, hd) < 7 && (!b || kc(u, hd) - (u.gt.danh.xa ? 0 : 2.5) <= kc(b, hd) - (b.gt.danh.xa ? 0 : 2.5))) { const g = goc(hd, e), p = diem(hd, g + (lechGoc(goc(hd, u), g) < 0 ? -1.7 : 1.7), 0.9); return di(kc(u, hd) < hd.r - 0.2 ? { x: u.x, z: u.z } : p, { lao: true }, 'chặn vòng'); }      // hết chiêu đẩy thì bước vào vòng: có địch đứng trong là tiến độ dừng
    const k = kc(u, hd), xaE = kc(e, hd); if (canh && phanMau(e) > 0.15 && xaE < 9 && pU > 0.3 && hd.t > 0.6) {                                       // hạ được một người: một người canh sát vòng, người kia ép
      const gan = b && !thu.canhGan ? 1.7 : u.gt.danh.xa ? 3.2 : 1.6; if (k > gan && (gan < 2 || !(kc(u, e) - e.r < u.cs.tam))) return di(diem(hd, goc(hd, e) + (u.gt.danh.xa ? Math.PI : 0), 1), { lao: xaE < 3.5 }, 'canh vòng'); }
  }
  // hoa: người ít máu hơn hái trước
  const lay = L === 'layHoa' && !(b && phanMau(b) < pU); if ((pU < (n ? 0.8 : 0.72) || lay) && ran) { const f = hoaCua(tran, u).filter(f => f.co || f.luc - tran.t < 1).sort((p, q) => kc(u, p) - kc(u, q))[0]; if (f) { const k = kc(u, f), nhuong = n && b && !lay && phanMau(b) < pU - 0.05 && phanMau(b) < 0.8 && kc(b, f) < 7; if (!nhuong && k < (lay ? 20 : pU < 0.5 ? 9 : n ? thu.hoaR || 4 : 4) && (k < ganNhat(f) + 0.5 || pU < 0.35 || lay) && !(n && n.the === 'vao' && !lay && phanMau(d) < 0.35) && !(tran.lua !== null && Math.hypot(f.x, f.z) > tran.lua - 0.6)) return di(f); } }
  // Ấn Võ Thần: người gần hơn trong cặp vào giữ, khi không bị dí
  const A = S.an; if (A && ran && tran.t > A.mo - 1.2 && !(u.anT > 2) && pU > 0.35 && !(b && kc(b, A) < kc(u, A) - 0.3 && b.mau > 0.35 * b.mauMax)) { const k = kc(u, A), g = ganNhat(A); if (k < 7 && (g > 2.6 || k < A.r) && (kc(u, d) > 2.4 || k < A.r + 1)) return di(k < A.r * 0.5 ? { x: u.x, z: u.z } : A); }
  return false;
}
function doiNguCu(tran, u, d, m, y, chonHuong) {
  const S = tran.doi, [b] = tran.bans(u), pU = u.mau / u.mauMax, ds = tran.dichs(u), ganNhat = p => ds.reduce((x, e) => Math.min(x, kc(e, p)), 99), ran = !u.gay || u.gay.ten === 'danh', lenh = m.lenh;
  if (u.gay?.pha === 'tich' || lenh === 'rutLui' || lenh === 'veGiua') return;
  const c0 = y.chieu && u.gt.chieu[y.chieu];
  // đồng đội vừa khống chế người này rồi: chờ còn 0,2 giây mới nối tiếp, trừ khi đòn này kết liễu được
  if (c0 && !lenh && d.ccTu !== undefined && d.ccTu !== u.ben && (d.ccTu - u.ben) % 2 === 0 && coKC(c0) && Math.max(d.choang, d.troi) > (c0.tung || 0) + 0.2 && d.mau > 0.2 * d.mauMax) delete y.chieu;
  if (b && ran && !lenh) {
    const pB = b.mau / b.mauMax, sat = ds.some(e => kc(e, b) < 3.4);
    for (const [k, khi, ngam] of CUU[u.id] || []) if (tran.dungDuoc(u, k) && khi(u, b, pB, sat)) { y.chieu = k; delete y.ngamDat; if (ngam) { y.ngamDat = goc(u, b); m.lech = 0; y.giu = y.datCau = m.olDat = false; } break; }
    if (pB < 0.5 && kc(u, b) < 5) for (const o of ['tb', 'tb2']) if (u[o]?.id === 'loiNguyen' && tran.duocDo(u, o)) y[o] = true;
  }
  const di = (p, o = {}) => { Object.assign(y, { mx: 0, mz: 0 }, chonHuong(tran, u, d, m, { cuLy: 0, toi: p, ...o })); if (y.chieu && u.gt.chieu[y.chieu]?.luotDi && kc(u, p) < 2) delete y.chieu; };
  // 1. cứu đồng đội đang nằm
  const h = S.hon.find(h => h.phe === u.phe && !h.het); if (h && ran) {
    const den = Math.max(0, kc(u, h) - h.r * 0.6) / u.cs.tocChay, n = ds.filter(e => kc(e, h) < 4.2 && !(e.choang > 0.8)).length;
    if (den < h.t - 0.1 && (!n || h.dem > 1 || (n === 1 && pU > 0.28) || (n === 2 && pU > 0.6))) return di(kc(u, h) < h.r * 0.5 ? { x: u.x, z: u.z } : h);
  }
  // 2. yếu máu thì đi hái hoa
  if (pU < 0.72 && ran) { const f = S.hoa.filter(f => f.co || f.luc - tran.t < 1).sort((p, q) => kc(u, p) - kc(u, q))[0]; if (f) { const k = kc(u, f); if (k < 9 && (k < ganNhat(f) + 0.5 || pU < 0.35) && !(tran.lua !== null && Math.hypot(f.x, f.z) > tran.lua - 0.6)) return di(f); } }
  // 3. Ấn Võ Thần: người gần hơn trong cặp vào giữ, khi không bị dí
  const A = S.an; if (A && ran && tran.t > A.mo - 1.2 && !(u.anT > 2) && pU > 0.35 && !(b && kc(b, A) < kc(u, A) - 0.3 && b.mau > 0.35 * b.mauMax)) { const k = kc(u, A), g = ganNhat(A); if (k < 7 && (g > 2.6 || k < A.r) && (kc(u, d) > 2.4 || k < A.r + 1)) return di(k < A.r * 0.5 ? { x: u.x, z: u.z } : A); }
  // 4. hỗ trợ đứng sau lưng đồng đội 3 đv
  if (u.id === 'olivia' && b && ran && !tran.vat.some(v => v.loai === 'thanhLe' && v.u === u.ben && !v.het) && kc(u, d) > 2.6) di(diem(b, goc(d, b), 3));
}
