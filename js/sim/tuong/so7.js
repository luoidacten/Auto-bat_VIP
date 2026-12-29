// SỐ 7, Sát Thủ Lưỡi Kéo. Luật theo DOT_18.md mục 1.
// Bộ chiêu chỉnh lại theo lời người dùng (29/12/2026): kéo không cầm trên tay mà bay theo hai ngón tay chỉ; nấp thành đồ vật ngớ ngẩn; kéo tách đôi kẹp hai bên;
// Ma Đao tách thành xích, thành lốc, thành bầy én thép chui vào người rồi nổ ra; chiêu cuối bao vây rồi đâm vào từ mọi hướng.
// Hai vũ khí, mỗi thứ một bộ ba chiêu: Kéo tích Vết Cắt, Ma Đao xuyên giáp và rải mảnh. Đổi về Kéo thì mọi mảnh bay về, xuyên qua người địch.
// n.the: 'keo' | 'dao'. Mảnh trên sàn ở n.b7san, mảnh găm trên người ở n.b7gam, mảnh đang bay về ở n.b7bay (phần hình đọc thẳng ba danh sách này).
import { DT } from '../data.js';
import { goc, kc, diem, lechGoc, xoayToi } from '../toan.js';
import { hetDa, bac, quat, vung, luotQua, huongLuot, trongSan, nguyDoan, keoVe } from '../chieuchung.js';
import { nghiChung, huongThoat, dangRaChieu } from '../maychung.js';
import { taoAnh } from '../aoanh.js';
const laTuong = d => !!d.nho && !!d.cs && d.ben !== undefined, hang = (u, k) => Math.max(0, u.capC[k] - 1);
export const MANH = { toiDa: 30, gam: 5, trung: 15, giay: 6, toc: 17 }, XOAY7 = { giay: 1, nhip: 0.25, r: 1.15 }, VONG7 = { r: 4.3, giay: 4, nhip: 0.5, manh: 28 };
const BO7 = {
  keo: {
    s1: { kieu: 'phiKeo7', ten: 'Ngự Kéo', phim: 'Q', loai: 'vl', hoi: bac(8, 5.5), mana: 0, tung: 0.14, xa: 7, st: bac(35, 95), smvl: 0.2, stX: bac(12, 32), smvlX: 0.06, thu: 0.1, di: 0.8 },
    s2: { kieu: 'giaDang7', ten: 'Không Thấy Ta', phim: 'E', luotDi: true, giuTang: true, tuThan: true, hoi: bac(13, 10), mana: 0, tung: 0.05, lui: 2.5, bay: 0.2, an: 3, thu: 0.05 },
    s3: { kieu: 'tachKeo7', ten: 'Tách Đôi', phim: 'F', loai: 'vl', giu: true, hoi: bac(12, 8.5), mana: 0, tich: 1.6, cham: 0.3, xa: 6, rong: 0.75, doi: 2.8, st: bac(50, 130), stMax: bac(110, 290), smvl: 0.5, smvlMax: 1.1, choang: 0.5, choangMax: 0.9, thu: 0.32 },
  },
  dao: {
    s1: { kieu: 'xichDao7', ten: 'Xích Đao', phim: 'Q', loai: 'vl', hoi: bac(8, 6), mana: 0, tung: 0.24, dai: 5.5, rong: 0.45, troi: 1.2, choang: 0.5, gan: 2, st: bac(60, 170), smvl: 0.7, thu: 0.22 },
    s2: { kieu: 'maDaoBo7', ten: 'Gió Tanh', phim: 'E', loai: 'vl', luotDi: true, hoi: bac(12, 9), mana: 0, tung: 0.06, dai: 4, toc: 19, rong: 0.6, loc: 2.2, stL: bac(8, 20), smvlL: 0.05, r: 2, st: bac(50, 140), smvl: 0.5, thu: 0.06 },
    s3: { kieu: 'vanDao7', ten: 'Bầy Én Thép', phim: 'F', loai: 'vl', hoi: bac(10, 7), mana: 0, tung: 0.4, dai: 9, rong: 0.6, tocDan: 22, st: bac(50, 140), smvl: 0.5, no: 1.3, cho: 0.5, thu: 0.2, di: 0.4 },
  },
};
/** Số mảnh trên sàn */
export const soManh = u => u.nho.b7san?.length || 0;
const giuManh = u => u.n.daoDai7 ? 9 : MANH.giay, tongManh = n => n.b7san.length + Object.values(n.b7gam).reduce((s, o) => s + o.n, 0);
/** Đang cầm Kéo hay Ma Đao; nhánh Sát Thủ Số Một thì cầm cả hai */
const haiTay = (tr, u) => u.nho.b7hai > tr.t, coKeo = (tr, u) => u.nho.the === 'keo' || haiTay(tr, u);
const XUYEN = { boGiap: 1, boKhien: true };
function giaiPhong(tr, u, v) { const n = u.nho; if (n.b7s4) return; if (u.n.nhoRa7 && u.mau < 0.35 * u.mauMax) v *= 2; const cu = u.mana; u.mana = Math.min(u.manaMax, u.mana + v); if (cu < u.manaMax && u.mana >= u.manaMax) tr.bao('b7Day', { u: u.ben }); }
function dayVK(u, the) { const n = u.nho; n.the = the; for (const k of ['s1', 's2', 's3']) u.gt.chieu[k] = { ...BO7[the][k] }; delete u.lai.s2; }
/** Đổi vũ khí: hồi chiêu của hai bên đếm riêng, bên đang cất vẫn chạy */
function doiVK(tr, u, the) { const n = u.nho; if (n.the === the) return; for (const k of ['s1', 's2', 's3']) { const h = u.hoi[k]; u.hoi[k] = n.b7cat[k] || 0; n.b7cat[k] = h; } dayVK(u, the); tr.bao('b7Doi', { u: u.ben, the }); }
function raiManh(tr, u, p) { const n = u.nho, q = trongSan(tr, p, 0.15); while (tongManh(n) >= MANH.toiDa) { if (!n.b7san.length) return; n.b7san.shift(); } n.b7san.push({ id: ++n.b7so, x: q.x, z: q.z, het: tr.t + giuManh(u), g: tr.rnd() * 6.28 }); }
function gamManh(tr, u, d) { const n = u.nho; if (!laTuong(d)) return; const o = n.b7gam[d.ben] ??= { n: 0, het: 0 }; if (o.n < MANH.gam) { if (tongManh(n) >= MANH.toiDa) n.b7san.shift(); o.n++; } o.het = tr.t + giuManh(u); }
const stManh = u => (8 + u.cap + 0.04 * u.cs.smvl) * (u.n.muaManh7 ? 1.3 : 1);
/** Thu mọi mảnh về tay. Trả về số mảnh vừa thu */
function thuManh(tr, u, giay = 0) {
  const n = u.nho, lan = ++n.b7lan, them = (x, z, tu) => n.b7bay.push({ x, z, lan, tu, toc: giay ? Math.max(MANH.toc, Math.hypot(x - u.x, z - u.z) / giay) : MANH.toc }); let so = 0; n.b7luot[lan] = { dem: {}, gp: false };
  for (const m of n.b7san) { them(m.x, m.z); so++; } n.b7san = [];
  for (const b in n.b7gam) { const o = n.b7gam[b], d = tr.tuong[b]; for (let i = 0; i < o.n; i++) { them(d.x, d.z, +b); so++; } } n.b7gam = {};
  if (so) { n.b7ke = true; tr.bao('b7Thu', { u: u.ben, so }); } return so;
}
/** Mảnh đang bay về: mỗi bước gom sát thương theo từng người rồi gây một lần */
function bayVe(tr, u) {
  const n = u.nho; if (!n.b7bay.length) return; const gom = {};
  for (const m of n.b7bay) {
    const L = n.b7luot[m.lan], k = kc(m, u), s = Math.min(k, m.toc * DT), h = goc(m, u); m.toc += 26 * DT; m.x += Math.sin(h) * s; m.z += Math.cos(h) * s; if (k < 0.45) m.het = true;
    for (const d of tr.dichs(u)) { if (d.mau <= 0 || d.vang > 0 || (m.da || 0) & 1 << d.ben || !(m.tu === d.ben || kc(m, d) < d.r + 0.28)) continue; m.da = (m.da || 0) | 1 << d.ben; if ((L.dem[d.ben] = (L.dem[d.ben] || 0) + 1) > MANH.trung) continue; (gom[d.ben] ??= { d, n: 0, L, h }).n++; }
  }
  n.b7bay = n.b7bay.filter(m => !m.het);
  for (const b in gom) { const { d, n: so, L, h } = gom[b]; if (!tr.satThuong(u, d, stManh(u) * so, 'vl', { chieu: 'p', huong: h, ...XUYEN })) continue; if (!L.gp && laTuong(d)) { L.gp = true; giaiPhong(tr, u, 9); } tr.bao('b7ManhTrung', { u: u.ben, x: d.x, z: d.z, so }); }
}
/** Thêm Vết Cắt; đủ ba thì Cắt Đứt. phi: đợt Phi Kéo đang bay, tối đa ba lần Cắt Đứt */
function vetCat(tr, u, d, so = 1, phi) {
  if (!laTuong(d) || d.mau <= 0) return; const n = u.nho, o = n.b7vet[d.ben] ??= { n: 0, het: 0 }; if (o.het <= tr.t) o.n = 0; o.n += so; o.het = tr.t + (u.n.tiaGon7 ? 8 : 5); if (o.n < 3) { tr.bao('b7Vet', { u: u.ben, d: d.ben, so: o.n }); return; }
  if (phi) { if (phi.dut >= 3) { o.n = 2; return; } phi.dut++; } o.n -= 3; if (d.khien.some(k => k.v > 0)) tr.bao('voKhien', { u: d.ben }); d.khien = [];
  tr.satThuong(u, d, 40 + 7 * u.cap + 0.25 * u.cs.smvl, 'chuan', { chieu: 'catDut7', huong: goc(u, d) }); tr.lamCham(d, 0.35, 1.5); const khoa = tr.t >= (n.b7khoa[d.ben] || 0); if (khoa) { n.b7khoa[d.ben] = tr.t + 4; tr.camLang(d, 1.5); }
  tr.hoiMau(u, (u.n.caoSach7 ? 0.09 : 0.03) * u.mauMax); tr.bao('b7Dut', { u: u.ben, d: d.ben, x: d.x, z: d.z, khoa });
}
/** Trúng tướng bằng đồ của Kéo: tích Giải Phóng và Vết Cắt */
const trungKeo = (tr, u, d, phi) => { if (!laTuong(d)) return; giaiPhong(tr, u, 4); vetCat(tr, u, d, 1, phi); };

// ---------- Ngự Kéo: kéo xoay tít như cái đĩa, bay tới chỗ ngón tay chỉ, chỉ lại được hai lần rồi mới về tay ----------
export const NGU7 = { lan: 2, giay: 1, giay2: 0.8, he: 0.7, toc: 19, xa: 8 };
function phiKeo(tr, u, dich, he = 1, phu = false) {
  const c = BO7.keo.s1, n = u.nho, i = hang(u, 's1'), F = { dut: 0 }, stD = (c.st[i] + c.smvl * u.cs.smvl) * he, stX = (c.stX[i] + c.smvlX * u.cs.smvl) * he;
  const v = tr.themVat({ loai: 'keo7', u: u.ben, x: u.x + Math.sin(goc(u, dich)) * 0.4, z: u.z + Math.cos(goc(u, dich)) * 0.4, dich, pha: 'di', lan: phu ? 0 : NGU7.lan, phu, r: 0.4, dat: false, nguy: 1.2, nguyNang: 1.1, buoc(t, v) {
    const danh = (p, r, st, o) => { for (const w of t.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && !o.has(w) && kc(p, w) < r + w.r) { o.add(w); t.danhVat(w, st, u); } for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && !o.has(d.ben) && kc(p, d) < r + d.r) { o.add(d.ben); if (t.satThuong(u, d, st, 'vl', { chieu: 's1', huong: goc(p, d) })) trungKeo(t, u, d, F); } };
    const veTay = vi => { v.het = vi; if (n.b7keo === v) { n.b7keo = null; if (u.lai.s1?.c.kieu === 'chiTay7') delete u.lai.s1; } }; if (u.mau <= 0) return veTay('tan');
    if (v.pha === 'di') { v.daD ??= new Set(); const h = goc(v, v.dich), k = kc(v, v.dich), s = Math.min(k, NGU7.toc * DT), p = { x: v.x + Math.sin(h) * s, z: v.z + Math.cos(h) * s, r: 0.2 }, cot = t.chamVat(p); if (!cot) { v.x = p.x; v.z = p.z; } danh(v, 0.65, stD * (v.chi ? NGU7.he : 1), v.daD); if (cot || k - s < 0.02) { v.pha = 'xoay'; v.tX = 0; v.tN = v.daD.size ? XOAY7.nhip : 0; v.nguy = XOAY7.r + 0.35; t.bao('b7Xoay', { u: u.ben, x: v.x, z: v.z }); } return; }
    if (v.pha === 'xoay') { v.tX += DT; v.tN -= DT; for (const p of t.dan) if ((p.u - u.ben) % 2 && !p.het && !p.cung && !p.cuoi && p.loai !== 's4' && kc(p, v) < XOAY7.r) { p.het = true; t.bao('phaDan', { u: u.ben, x: p.x, z: p.z, huong: p.huong }); } if (v.tN <= 0) { v.tN = XOAY7.nhip; danh(v, XOAY7.r, stX, new Set()); } if (v.tX >= (v.chi ? NGU7.giay2 : NGU7.giay) || v.goi) { v.pha = 've'; v.daV = new Set(); v.nguy = 0.9; if (!phu && u.lai.s1?.c.kieu === 'chiTay7') delete u.lai.s1; } return; }
    const h = goc(v, u), k = kc(v, u), s = Math.min(k, 17 * DT); v.x += Math.sin(h) * s; v.z += Math.cos(h) * s; danh(v, 0.6, stD * (v.chi ? NGU7.he : 1), v.daV); if (k < 0.6) veTay('ve');
  } }); if (!phu) { n.b7keo = v; choChi(tr, u, v); } tr.bao('b7Phi', { u: u.ben, huong: goc(u, dich), phu }); return v;
}
/** Còn lượt chỉ tay thì mở lại ô Skill 1 */
function choChi(tr, u, v) { if (v.lan > 0 && u.nho.the === 'keo') tr.moLai(u, 's1', 3, { kieu: 'chiTay7', ten: 'Chỉ Tay', tung: 0.02, thu: 0.04, di: 1, xa: NGU7.xa, tuDo: true, tuThan: true }); }
/** Điểm kéo bay tới: chạm thì vượt qua địch một chút, kéo ngắm thì đúng chỗ chỉ */
const diemKeo = (tr, u, g, dai) => trongSan(tr, diem(u, u.g, Math.max(1.2, Math.min(dai, (g.xa ?? kc(u, tr.dich(u))) + (g.coKeo ? 0 : 0.5)))), 0.4);
// ---------- Không Thấy Ta ----------
export const DO_GIA7 = ['chauCay', 'thungGo', 'banhBao', 'hopRac', 'dua'];
function hetGia(tr, u, vi) { const n = u.nho; if (!n.b7gia) return; n.b7gia = null; u.anHinh = false; if (vi !== 'danh' && u.tang > 0) tr.hienHinh(u); tr.bao('b7HetGia', { u: u.ben, x: u.x, z: u.z, vi }); }
const keoBay = u => !!u.nho.b7keo && !u.nho.b7keo.het;
// ---------- Vạn Nhận Quy Tông ----------
function thuDao(tr, u) {
  const S = u.nho.b7s4; if (!S || S.pha !== 1) return; S.pha = 2; S.t = 0; delete u.lai.s4; const i = hang(u, 's4'), tong = [180, 270, 360][i] + 0.6 * u.cs.smvl; S.manh = Array.from({ length: VONG7.manh }, (_, j) => { const a = j / VONG7.manh * 6.283; return { x: S.x + Math.sin(a) * VONG7.r, z: S.z + Math.cos(a) * VONG7.r, tre: 0.2 + (j % 7) * 0.02, da: 0 }; }); S.dem = {}; S.moi = tong / 10; const moi = tr.dichs(u).filter(d => d.mau > 0 && !(d.vang > 0) && kc(d, S) < VONG7.r + 2.5).sort((a, b) => kc(a, S) - kc(b, S))[0]; S.tam = moi ? { x: moi.x, z: moi.z } : { x: S.x, z: S.z }; S.moiB = moi ? moi.ben : null; nguyDoan(tr, u, [S.tam.x - 0.1, S.tam.z, S.tam.x + 0.1, S.tam.z], 1.9, 0.6, 2); tr.bao('b7ThuDao', { u: u.ben, x: S.x, z: S.z });
}
function buocS4(tr, u) {
  const n = u.nho, S = n.b7s4; if (!S) return; if (u.mau <= 0) { n.b7s4 = null; return; } S.t += DT; u.no = Math.max(u.no || 0, 0.2); const i = hang(u, 's4');
  if (S.pha === 1) {
    const trong = kc(u, S) < VONG7.r; if (trong) u.mienST = Math.max(u.mienST || 0, 0.05); if ((S.nhip -= DT) <= 0) { S.nhip = VONG7.nhip; const st = [20, 30, 40][i] + 0.08 * u.cs.smvl; for (const d of tr.quetTrung(u, { x: S.x, z: S.z, r: VONG7.r }, st, { quaCot: true }) || []) if (tr.satThuong(u, d, st, 'vl', { chieu: 's4', huong: goc(S, d), ...XUYEN }) && laTuong(d) && !(S.da & 1 << d.ben)) { S.da |= 1 << d.ben; tr.choang(d, 0.8); } }
    for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && !tr.mien(d) && kc(d, S) < VONG7.r) { d.moMat = tr.t + 0.15; d.cham.push({ m: 0.3, t: 0.05 }); } if (S.t >= VONG7.giay) thuDao(tr, u); return;
  }
  if (S.pha === 2) {
    // vây quanh mục tiêu, khựng lại một nhịp rồi cùng đâm vào giữa
    const moi = S.moiB !== null ? tr.tuong[S.moiB] : null; if (S.t < 0.32 && moi?.mau > 0) { S.tam.x += (moi.x - S.tam.x) * 0.3; S.tam.z += (moi.z - S.tam.z) * 0.3; }
    S.manh.forEach((m, j) => { if (m.het) return; const a = j / S.manh.length * 6.283; if (S.t < 0.55) { const X = S.tam.x + Math.sin(a) * 2.3, Z = S.tam.z + Math.cos(a) * 2.3; m.x += (X - m.x) * 0.16; m.z += (Z - m.z) * 0.16; return; } if (!m.dam) { m.dam = true; if (!j) tr.bao('b7Dam', { u: u.ben, x: S.tam.x, z: S.tam.z }); } const h = a + Math.PI; m.h = h; m.x += Math.sin(h) * 26 * DT; m.z += Math.cos(h) * 26 * DT; m.di = (m.di || 0) + 26 * DT; if (m.di > 3.2) m.het = true;
      for (const d of tr.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && !(m.da & 1 << d.ben) && kc(m, d) < d.r + 0.4) { m.da |= 1 << d.ben; if ((S.dem[d.ben] = (S.dem[d.ben] || 0) + 1) <= 10) { tr.satThuong(u, d, S.moi, 'vl', { chieu: 's4', huong: h, ...XUYEN }); if (S.dem[d.ben] === 1) tr.bao('b7ManhTrung', { u: u.ben, x: d.x, z: d.z, so: 8 }); } } });
    if (S.manh.every(m => m.het) || S.t > 1.2) { S.pha = 3; S.t = 0; tr.moLai(u, 's4', 3, { kieu: 'nhatCuoi7', ten: 'Nhát Cuối', tung: 0.2, dai: 6, toc: 30, rong: 0.75, thu: 0.24, luotDi: true, tuDo: true }); tr.bao('b7Tu', { u: u.ben }); } return;
  }
  if (S.pha === 3 && !u.lai.s4 && u.gay?.c?.kieu !== 'nhatCuoi7') xongS4(tr, u);
}
function xongS4(tr, u) { const n = u.nho; n.b7s4 = null; u.mana = 0; if (u.n.soMot7) { n.b7hai = tr.t + 6; tr.bao('b7Hai', { u: u.ben, giay: 6 }); } tr.bao('b7Het', { u: u.ben }); }

export default {
  id: 'so7',
  tap: [{ ten: 'Đổi vũ khí', hinh: '✂️', dang: u => u.nho.the === 'dao', lam: (tr, u) => doiVK(tr, u, u.nho.the === 'dao' ? 'keo' : 'dao') }, { ten: 'Rải 15 mảnh', hinh: '🗡️', lam(tr, u) { for (let i = 0; i < 15; i++) raiManh(tr, u, diem(u, i * 2.4, 1 + i * 0.22)); } }],
  so: {
    ten: 'Số 7', mau: 0xf2708a, mauChu: '#ff9db0', nl: { ten: 'Giải Phóng', mau: '#c94bd8', vach: [100] },
    chiso: { mau: [1460, 166], smvl: [61, 3.4], giap: [28, 3.6], khang: [30, 1.6], tocDanh: [0.76, 2.8], tocChay: 3.7, tam: 3, mana: [100, 0], hoiNL: 0, nlDau: 0 },
    danh: { tung: 0.15, thu: 0.2, xa: false }, noiTai: { ten: 'Song Nhận' }, uuTien: ['s1', 's3', 's2'],
    chieu: {
      ...BO7.keo,
      s4: { kieu: 'vanNhan7', ten: 'Vạn Nhận Quy Tông', phim: 'R', loai: 'vl', tuThan: true, vungR: 3.6, hoi: [30, 30, 30], mana: 100, tung: 0.35, thu: 0.1, st: [180, 270, 360], smvl: 0.6 },
      p: { kieu: 'doiVK7', ten: 'Đổi Vũ Khí', phim: 'Shift', loai: 'vl', tuDo: true, tuThan: true, hoi: [1.5], mana: 0, tung: 0.06, tam: 2.2, goc: 170, st0: 18, stCap: 3, smvl: 0.2, thu: 0.05, di: 0.9 },
    },
  },
  tn(u) { const n = u.nho; return n.b7san ? [{ chu: String(tongManh(n)), mau: n.the === 'dao' ? '#c58bff' : '#8a7a9c' }] : []; },
  dauDich(tr, u, d) { const o = u.nho.b7vet?.[d.ben]; return o && o.het > tr.t && o.n > 0 ? [{ hinh: 'vetCat7', so: o.n }] : []; },
  /** Giả làm đồ vật: ai đi sát mới nhận ra */
  timDau(tr, u) { return u.nho.b7gia ? { x: u.nho.b7gia.x, z: u.nho.b7gia.z } : null; },
  duoc(tr, u, k) { const n = u.nho; if (n.b7s4) return false; return !(n.the === 'keo' && (k === 's1' || k === 's3') && keoBay(u)); },
  duocDanh: (tr, u) => !(u.nho.the === 'keo' && keoBay(u)) && u.nho.b7s4?.pha !== 2 && u.nho.b7s4?.pha !== 3,
  /** Đang ngự kéo thì bấm đánh là gọi kéo về; đang trong chiêu cuối thì bấm đánh là thu đao sớm, rồi Nhát Cuối */
  ep(tr, u, y) {
    const n = u.nho; if (!n.b7san || u.vai || u.choang > 0) return; const S = n.b7s4;
    if (S?.pha === 3 && y.danh && !y.chieu && u.lai.s4 && (u.nguoi || y.danhKhong !== undefined)) return { ...y, danh: false, chieu: 's4' };
    if (S?.pha === 1 && S.t > 1 && y.danhKhong && y.danh && !u.gay && !tr.dichs(u).some(d => d.mau > 0 && kc(u, d) - d.r <= u.cs.tam)) thuDao(tr, u);
    if (n.the === 'keo' && n.b7keo?.pha === 'xoay' && y.danh && y.danhKhong && n.b7keo.tX > 0.15) n.b7keo.goi = true;
  },
  nhuDang(tr, u, d) { dayVK(u, d.the === 'dao' ? 'dao' : 'keo'); },
  dau(u) { Object.assign(u.nho, { the: 'keo', b7cat: { s1: 0, s2: 0, s3: 0 }, b7san: [], b7gam: {}, b7bay: [], b7luot: {}, b7lan: 0, b7so: 0, b7vet: {}, b7khoa: {}, b7dem: { keo: 0, dao: 0 }, b7demT: { keo: -9, dao: -9 }, b7ke: false, b7nhay: 0, b7keo: null, b7loc: 0, b7cuong: 0, b7s4: null, b7hai: 0, b7tam: 1.6, b7tamK: u.cs.tam, b7gia: null, b7locN: 0, b7en: [], b7guc: {}, b7tich: null, b7lao: null }); dayVK(u, 'keo'); if (u.n.tayQuen7) u.gt.chieu.p.hoi = [1]; },
  noi: {
    buoc(tr, u) {
      const n = u.nho; if (!n.b7san) return; if (!n.b7kho) n.b7kho = tr.themVat({ loai: 'khoManh7', u: u.ben, x: 0, z: 0, r: 0.1, dat: false }); for (const k in n.b7cat) n.b7cat[k] = Math.max(0, n.b7cat[k] - DT);
      if (n.b7san.length) n.b7san = n.b7san.filter(m => m.het > tr.t); for (const b in n.b7gam) if (n.b7gam[b].het <= tr.t || tr.tuong[b].mau <= 0) delete n.b7gam[b];
      bayVe(tr, u); buocS4(tr, u); if (u.mau <= 0) return;
      for (const d of tr.tuong) if (d.phe !== u.phe && !d.khach && d.mau <= 0 && !n.b7guc[d.ben]) { n.b7guc[d.ben] = true; if (d.hanTu === u.ben) giaiPhong(tr, u, 25); }
      const xaD = n.b7dem.dao === 2 && tr.t - n.b7demT.dao < 2 ? 4 : n.b7dem.dao === 3 && tr.t - n.b7demT.dao < 2 ? 3.2 : 2.2; u.cs.tam = n.the === 'keo' ? (n.b7gia ? 5.5 : n.b7nhay > tr.t ? 5.2 : n.b7tamK) : haiTay(tr, u) ? Math.max(3, xaD) : xaD;
      if (n.the === 'keo' && u.n.maiKeo7) tr.tangTocDanh(u, 'b7Mai', 0.12, 0.1); if (u.n.nganLuoi7 && n.b7san.length >= 5) u.nhanh.push({ m: Math.min(0.2, 0.04 * Math.floor(n.b7san.length / 5)), t: 0.01 });
      if (u.gay?.ten === 'danh' && !u.gay.b7) { const T = tr.t - n.b7demT[n.the] > 2 ? 0 : n.b7dem[n.the]; u.gay.b7 = true; u.gay.dem = n.b7nhay > tr.t && n.the === 'keo' ? 7 : n.the === 'keo' ? T : 3 + T; }      // phần hình chọn dáng đánh theo số này
      if (n.b7lao) { const L = n.b7lao, s = Math.min(L.con, 13 * DT); tr.nhich(u, Math.sin(L.h) * s, Math.cos(L.h) * s); L.con -= s; if (L.con <= 1e-4 || u.choang > 0) n.b7lao = null; }
      // đang giả làm đồ vật: nhích từng bước nhỏ; ra đòn, trúng đòn, hết giờ thì lộ
      if (n.b7gia) { u.cham.push({ m: 0.45, t: 0.01 }); u.tangGan = 1.5; if (!(u.tang > 0) || tr.t >= n.b7gia.het || u.choang > 0) hetGia(tr, u, u.tang > 0 ? 'gio' : 'lo'); else if (u.gay && !['s2'].includes(u.gay.ten)) hetGia(tr, u, 'danh'); }
      // lốc mảnh vỡ: cuốn địch lại gần rồi băm
      if (n.b7loc > tr.t && n.the === 'dao' && (n.b7locN -= DT) <= 0) { n.b7locN = 0.4; const c = BO7.dao.s2, i = hang(u, 's2'), st = c.stL[i] + c.smvlL * u.cs.smvl; for (const d of tr.quetTrung(u, { x: u.x, z: u.z, r: c.r }, st, { quaCot: true }) || []) if (tr.satThuong(u, d, st, 'vl', { chieu: 's2', huong: goc(u, d), ...XUYEN }) && !tr.mien(d) && laTuong(d) && kc(u, d) > 1) { const h = goc(d, u); tr.nhich(d, Math.sin(h) * 0.22, Math.cos(h) * 0.22); } }
      // én thép nằm trong người: nửa giây sau nổ từ trong ra
      if (n.b7en.length) n.b7en = n.b7en.filter(e => { const d = tr.tuong[e.d]; if (d.mau <= 0) return false; if (tr.t < e.luc) return true; tr.bao('b7NoTrong', { u: u.ben, d: d.ben, x: d.x, z: d.z, r: BO7.dao.s3.no }); tr.satThuong(u, d, e.st, 'vl', { chieu: 's3', huong: e.h, ...XUYEN }); for (const q of tr.dichs(u)) if (q !== d && q.mau > 0 && kc(q, d) < BO7.dao.s3.no + q.r) tr.satThuong(u, q, e.st * 0.5, 'vl', { chieu: 's3', huong: goc(d, q), ...XUYEN }); return false; });
      // lốc mảnh vỡ: phản đạn, trừ chiêu cuối
      if (n.b7loc > tr.t) for (const p of tr.dan) if ((p.u - u.ben) % 2 && !p.het && !p.cung && p.loai !== 's4' && p.chieu !== 's4' && kc(p, u) < 1.35) { p.het = true; const chu = tr.tuong[p.u], st = (p.st || p.no?.st || p.stVat || 0) * 0.5; tr.bao('b7Phan', { u: u.ben, x: p.x, z: p.z }); if (st > 0) tr.banTen(u, { tu: { x: p.x, z: p.z }, loai: 's2', hinh: 'manhPhan7', chieu: 's2', huong: chu ? goc(p, chu) : p.huong + Math.PI, toc: 18, dai: 14, rong: 0.2, st, loaiST: p.loaiST || 'vl' }); }
      // đang giữ Kéo Hủy Diệt mà bị choáng thì trả nửa hồi
      if (n.b7tich && u.gay !== n.b7tich) { if (n.b7tich.pha === 'tich') u.hoi.s3 *= 0.5; n.b7tich = null; }
    },
    biTrung(tr, u, tu, ca, chieu) { if (u.nho.b7gia && tu && ca > 0 && tu.phe !== u.phe && !['dot', 'lua', 'vo'].includes(chieu)) hetGia(tr, u, 'lo'); },
  },
  /** Mỗi vũ khí một chuỗi đòn, đứt quá 2 giây thì về đầu */
  banDanh(tr, u, g, d) {
    const n = u.nho; if (!n.b7san) return false; const the = n.the, hai = haiTay(tr, u); if (n.b7nhay > tr.t && the === 'keo' && !keoBay(u)) { n.b7nhay = 0; const h0 = g.khoa ? goc(u, d) : u.g; phiKeo(tr, u, trongSan(tr, diem(u, h0, g.khoa ? Math.min(7, kc(u, d) + 0.5) : 5), 0.4)); return; }
    if (tr.t - n.b7demT[the] > 2) n.b7dem[the] = 0; const i = n.b7dem[the], cuoi = the === 'keo' ? 3 : 4; n.b7dem[the] = (i + 1) % cuoi; n.b7demT[the] = tr.t; const h = g.khoa ? goc(u, d) : u.g; u.g = h;
    const xa = the === 'dao' && i === 2; if (the === 'dao' && i === 3) n.b7lao = { h, con: Math.min(1.5, g.khoa ? Math.max(0, kc(u, d) - d.r - u.r - 0.1) : 1.5) }; const trung = g.khoa && d.mau > 0 && !d.het && !(d.vang > 0) && tr.trongTam(u, d, 0.7); tr.bao('b7Danh', { u: u.ben, the, i, trung, hai, xa, dai: g.khoa ? kc(u, d) : 2.6 });
    let he = the === 'keo' ? [0.92, 0.92, 1.4][i] : 0.7 * [1, 1, 1.2, 1.4][i]; if (hai && the === 'dao') he /= 0.7; if (trung) { if (n.b7ke) { he *= 1.5; n.b7ke = false; } if (n.b7cuong > 0) { he *= 1.25; n.b7cuong--; } }
    if (the === 'dao' || hai) raiManh(tr, u, trung ? diem(d, h + (tr.rnd() - 0.5) * 2, 0.5 + tr.rnd() * 0.5) : diem(u, h, xa ? 3.6 : 1.9)); if (!trung) return;
    tr.trungDanh(u, d, u.cs.smvl * he, h, { ...(the === 'dao' || hai ? XUYEN : {}), sau: (t, _, e, ca) => { if (!ca) return; if (coKeo(t, u)) { if (the === 'keo') gamManh(t, u, e); trungKeo(t, u, e); } } });
  },
  kieu: {
    phiKeo7(tr, u, g) { if (!hetDa(g)) return; const p = diemKeo(tr, u, g, g.c.xa); phiKeo(tr, u, p); if (u.n.haiKeo7) phiKeo(tr, u, trongSan(tr, { x: 2 * u.x - p.x, z: 2 * u.z - p.z }, 0.4), 0.5, true); tr.thuChieu(u, g); },
    /** Chỉ Tay: hai ngón chỉ đâu, kéo đổi hướng lao tới đó */
    chiTay7(tr, u, g) { if (!g.b7k) { g.b7k = true; const d = tr.dich(u); if (!g.coNgam && d.mau > 0) u.g = goc(u, d); } if (!hetDa(g)) return; const v = u.nho.b7keo; if (v && !v.het && v.lan > 0) { v.lan--; v.chi = true; v.dich = diemKeo(tr, u, g, NGU7.xa); v.pha = 'di'; v.daD = new Set(); v.nguy = 1.2; const h = goc(v, v.dich); nguyDoan(tr, u, [v.x, v.z, v.dich.x, v.dich.z], 0.75, kc(v, v.dich) / NGU7.toc + 0.1, 1); tr.bao('b7Chi', { u: u.ben, x: v.x, z: v.z, x1: v.dich.x, z1: v.dich.z, huong: h }); choChi(tr, u, v); } tr.thuChieu(u, g); },
    /** Không Thấy Ta: ném khói, lùi lại rồi hóa thành một món đồ. Đánh thường từ trong đó là kéo lao ra từ đống đồ */
    giaDang7(tr, u, g, y) {
      const c = g.c, n = u.nho; if (hetDa(g)) { const d = tr.dich(u); g.pha = 'lui'; g.t = 0; g.di = 0; g.h = y.ngamDat ?? (y.keo ? y.ngam : (d.mau > 0 && kc(u, d) < 9 ? goc(u, d) + Math.PI : y.mx || y.mz ? Math.atan2(y.mx || 0, y.mz || 0) : u.g + Math.PI)); u.g = g.h + Math.PI; tr.bao('b7Khoi', { u: u.ben, x: u.x, z: u.z }); }
      if (g.pha !== 'lui') return; const s = Math.min(c.lui * DT / c.bay, c.lui - g.di); g.di += s; u.vuot = tr.t + 0.03; tr.nhich(u, Math.sin(g.h) * s, Math.cos(g.h) * s); if (g.di < c.lui - 1e-6) return;
      const p = { x: u.x, z: u.z }; if (!(u.loLuc > tr.t)) { tr.anThan(u, c.an); u.tangGan = 1.5; } n.b7nhay = tr.t + c.an + 1; n.b7dem.keo = 0; u.hoi.danh = Math.min(u.hoi.danh, 0.1); if (u.tang > 0) { const loaiGia = DO_GIA7[tr.rnd() * DO_GIA7.length | 0]; n.b7gia = { het: tr.t + c.an, x: p.x, z: p.z }; u.anHinh = true; tr.themVat({ loai: 'doGia7', u: u.ben, x: u.x, z: u.z, r: 0.45, gia: loaiGia, dat: false, buoc(t, v) { v.x = u.x; v.z = u.z; if (!n.b7gia) v.het = 'tan'; } }); tr.bao('b7Gia', { u: u.ben, x: u.x, z: u.z, gia: loaiGia }); } tr.thuChieu(u, g);
    },
    /** Tách Đôi: giữ thì kéo phình to, thả thì chẻ làm hai lưỡi khổng lồ từ hai bên kẹp vào chỗ ngắm */
    tachKeo7(tr, u, g, y) {
      const c = g.c, n = u.nho; if (g.pha !== 'tich') return; n.b7tich = g; if (y.huy) { u.gay = null; n.b7tich = null; u.hoi.s3 *= 0.5; tr.bao('huy', { u: u.ben, ten: g.ten }); return; }
      if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 8 * DT); if (y.xa !== undefined) g.xa = Math.min(c.xa, y.xa); const p = Math.min(1, g.t / c.tich); if (p >= 1 && !g.day) { g.day = true; tr.bao('tichDay', { u: u.ben }); } if ((y.giu && g.t < c.tich + 0.6) || g.t < 0.2) return;
      const i = hang(u, 's3'), st = ((c.st[i] + (c.stMax[i] - c.st[i]) * p) + (c.smvl + (c.smvlMax - c.smvl) * p) * u.cs.smvl) / 2, O = trongSan(tr, diem(u, u.g, Math.max(1.4, g.xa ?? 4)), 0.4), h = u.g, X = Math.cos(h), Z = -Math.sin(h), r = c.rong * (1 + 0.35 * p), dem = {}, cho = 0.16, bay = 0.26;
      nguyDoan(tr, u, [O.x - X * c.doi, O.z - Z * c.doi, O.x + X * c.doi, O.z + Z * c.doi], r + 0.1, cho + bay, 1.7); n.b7tich = null; tr.bao('b7Tach', { u: u.ben, x: O.x, z: O.z, huong: h, p, doi: c.doi, r, cho, bay });
      tr.themVat({ loai: 'kepKeo7', u: u.ben, x: O.x, z: O.z, r, nguy: r + 0.4, nguyNang: 1.4, dat: false, huong: h, p, doi: c.doi, cho, bay, tt: 0, da: [new Set(), new Set()], buoc(t, v) {
        v.tt += DT; if (v.tt < cho) return; const q = Math.min(1, (v.tt - cho) / bay), l = c.doi * (1 - q) - 0.35 * q; [1, -1].forEach((e, j) => { const a = { x: O.x + X * l * e, z: O.z + Z * l * e }; if (p < 1 && t.san.cot.some(w => kc(w, a) < w.r)) return; for (const w of t.vat) if (w.mauMax && (w.u - u.ben) % 2 && !w.het && !v.da[j].has(w) && kc(a, w) < r + w.r) { v.da[j].add(w); t.danhVat(w, st, u); }
          for (const d of t.dichs(u)) if (d.mau > 0 && !(d.vang > 0) && !v.da[j].has(d.ben) && kc(a, d) < r + d.r) { v.da[j].add(d.ben); if (!t.satThuong(u, d, st, 'vl', { chieu: 's3', huong: h + Math.PI / 2 * -e })) continue; trungKeo(t, u, d); if ((dem[d.ben] = (dem[d.ben] || 0) + 1) === 2 && laTuong(d) && d.mau > 0) { t.choang(d, c.choang + (c.choangMax - c.choang) * p); if (p >= 1) vetCat(t, u, d); t.bao('b7Kep', { u: u.ben, d: d.ben, x: d.x, z: d.z, p }); } } }); if (q >= 1) v.het = 'tan'; } }); tr.thuChieu(u, g);
    },
    /** Xích Đao: mảnh thép nối thành xích dài quất thẳng, móc người đầu tiên lôi về */
    xichDao7(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho, hut = []; n.b7san = n.b7san.filter(m => { if (hut.length < 10 && kc(m, u) < 3) { hut.push(m); return false; } return true; });
      const so = hut.length, st = tr.stChieu(u, 's1') * (1 + 0.04 * so), dai = c.dai + 0.1 * so; let moc = null; tr.bao('b7Tram', { u: u.ben, huong: u.g, dai, so, manh: hut.map(m => [m.x, m.z]) });
      for (const d of (tr.quetTrung(u, vung(u, { dai, rong: c.rong }), st) || []).sort((a, b) => kc(a, u) - kc(b, u))) { const gan = kc(u, d) - d.r <= c.gan; if (!tr.satThuong(u, d, st, 'vl', { chieu: 's1', huong: u.g, ...XUYEN })) continue; if (gan) tr.troiChan(d, c.troi); else if (!moc && laTuong(d) && d.mau > 0 && !tr.mien(d)) { moc = d; tr.choang(d, c.choang); keoVe(tr, u, d); tr.bao('b7Moc', { u: u.ben, d: d.ben, x: d.x, z: d.z }); } else tr.choang(d, c.choang); } tr.thuChieu(u, g);
    },
    maDaoBo7(tr, u, g, y) {
      const c = g.c, n = u.nho; if (hetDa(g)) { u.g = huongLuot(u, y); g.pha = 'lao'; g.t = 0; g.di = 0; n.b7loc = tr.t + c.loc; n.b7locN = 0.25; n.b7cuong = 3; tr.bao('b7Bo2', { u: u.ben, huong: u.g, giay: c.loc }); }
      if (g.pha !== 'lao') return; if (luotQua(tr, u, g, { dai: c.dai, toc: c.toc, rong: c.rong }, d => tr.satThuong(u, d, tr.stChieu(u, 's2'), 'vl', { chieu: 's2', huong: u.g, ...XUYEN }))) { if (n.the === 'dao') tr.moLai(u, 's2', Math.max(0.3, n.b7loc - tr.t), { kieu: 'bienAnh7', ten: 'Lướt Biến Ảnh', tung: 0.02, dai: 4, toc: 21, thu: 0.05, luotDi: true, tuThan: true, tuDo: true }); tr.thuChieu(u, g); }
    },
    bienAnh7(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { u.g = huongLuot(u, y); g.pha = 'lao'; g.t = 0; g.di = 0; const v = taoAnh(tr, u, { song: 2, kieu: 'dung', b7: true }); v.mau = v.mauMax = 1; tr.bao('b7Anh', { u: u.ben, x: u.x, z: u.z, huong: u.g }); }
      if (g.pha === 'lao' && luotQua(tr, u, g, { dai: c.dai, toc: c.toc, rong: 0.5 })) tr.thuChieu(u, g);
    },
    vanDao7(tr, u, g, y) {
      const c = g.c, n = u.nho; if (g.pha !== 'tung') return; if (!g.b7) { g.b7 = true; g.so = thuManh(tr, u, c.tung * 0.9); n.b7ke = false; } if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 5 * DT); if (g.t < c.tung) return;
      const so = g.so, st = tr.stChieu(u, 's3') * (1 + Math.min(0.75, 0.05 * so)), h = u.g, x0 = u.x, z0 = u.z; tr.bao('b7Phong', { u: u.ben, huong: h, so, dai: c.dai });
      tr.banTen(u, { loai: 's3', hinh: 'vanDao7', huong: h, toc: c.tocDan, dai: c.dai, rong: c.rong, st: 0, stVat: st, xuyen: true, so, khiTrung(t, _, d, p) { if (t.satThuong(u, d, st * 0.6, 'vl', { chieu: 's3', huong: p.huong, ma: p.ma, ...XUYEN }) && laTuong(d) && d.mau > 0) { n.b7en.push({ d: d.ben, luc: t.t + c.cho, st: st * 0.4, h: p.huong }); t.bao('b7Chui', { u: u.ben, d: d.ben, x: d.x, z: d.z, giay: c.cho }); } },
        khiBay(t, _, p) { if (!u.n.daoTran7 || !so) return; const moi = c.dai / Math.min(so, 15); p.b7 ??= 0; while (p.b7 < Math.min(so, 15) && p.di >= moi * (p.b7 + 0.5)) { p.b7++; raiManh(t, u, { x: x0 + Math.sin(h) * moi * p.b7, z: z0 + Math.cos(h) * moi * p.b7 }); } } }); tr.thuChieu(u, g);
    },
    doiVK7(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, n = u.nho, H = vung(u, { tam: u.n.xeDoi7 ? 3 : c.tam, goc: c.goc }), veKeo = n.the === 'dao'; doiVK(tr, u, veKeo ? 'keo' : 'dao'); if (veKeo) thuManh(tr, u);
      const st = tr.stChieu(u, 'p'), co = quat(tr, u, g, H, { ten: 'p', sau: d => { tr.lamCham(d, 0.25, 1); } }); tr.bao('b7Xe', { u: u.ben, tam: H.tam, the: n.the, trung: !!co }); void st;
      if (u.n.xeDoi7 && co?.length) for (const k of ['s1', 's2', 's3']) { tr.bot(u, k, 1); n.b7cat[k] = Math.max(0, n.b7cat[k] - 1); } if (u.n.xeDoi7 && co?.length) tr.bot(u, 's4', 1); tr.thuChieu(u, g);
    },
    vanNhan7(tr, u, g) { if (!hetDa(g)) return; const n = u.nho; if (n.the === 'keo') doiVK(tr, u, 'dao'); n.b7s4 = { pha: 1, t: 0, x: u.x, z: u.z, nhip: 0, da: 0 }; tr.themVat({ loai: 'vongDao7', u: u.ben, x: u.x, z: u.z, r: VONG7.r, nguy: VONG7.r + 0.2, nguyNang: 1.6, dat: false, song: VONG7.giay + 6, buoc(t, v) { if (n.b7s4?.pha !== 1) { v.nguy = 0; v.pha2 = true; } if (!n.b7s4 || n.b7s4.pha === 3) v.het = 'tan'; } }); tr.bao('b7Mo', { u: u.ben, x: u.x, z: u.z, r: VONG7.r, giay: VONG7.giay }); tr.moLai(u, 's4', VONG7.giay, { kieu: 'thuSom7', ten: 'Thu Đao', tung: 0.01, thu: 0.02, tuThan: true, tuDo: true }); tr.thuChieu(u, g); },
    thuSom7(tr, u, g) { if (!hetDa(g)) return; thuDao(tr, u); tr.thuChieu(u, g); },
    nhatCuoi7(tr, u, g, _, d) {
      const c = g.c, i = hang(u, 's4'); if (g.pha === 'tung' && !g.b7) { g.b7 = true; if (!g.coNgam && d.mau > 0) u.g = goc(u, d); tr.bao('b7Cuoi', { u: u.ben, huong: u.g, cho: c.tung }); } if (hetDa(g)) { g.pha = 'lao'; g.t = 0; g.di = 0; tr.bao('b7Lao', { u: u.ben, huong: u.g, dai: c.dai }); }
      if (g.pha !== 'lao') return; if (luotQua(tr, u, g, { dai: c.dai, toc: c.toc, rong: c.rong }, e => { if (tr.satThuong(u, e, [120, 180, 240][i] + 0.6 * u.cs.smvl, 'vl', { chieu: 's4', huong: u.g, ...XUYEN })) { tr.choang(e, 0.6); tr.bao('b7Trung', { u: u.ben, d: e.ben, x: e.x, z: e.z, huong: u.g }); } })) { tr.thuChieu(u, g); xongS4(tr, u); }
    },
  },
  nhanh: {
    3: [{ id: 'maiKeo7', ten: 'Mài Kéo', mota: 'Đòn thường Kéo +12% tốc đánh' }, { id: 'daoDai7', ten: 'Đao Dài', mota: 'Mảnh Đao giữ 9s thay vì 6s' }, { id: 'tayQuen7', ten: 'Tay Quen', mota: 'Đổi Vũ Khí hồi 1s thay vì 1.5s' }],
    6: [{ id: 'tiaGon7', ten: 'Tỉa Gọn', mota: 'Vết Cắt giữ 8s thay vì 5s' }, { id: 'muaManh7', ten: 'Mưa Mảnh', mota: 'Thu mảnh gây thêm 30% sát thương' }, { id: 'xeDoi7', ten: 'Xẻ Đôi', mota: 'Xẻ Gió rộng 3 đv, trúng tướng thì mọi chiêu bớt 1s hồi' }],
    9: [{ id: 'caoSach7', ten: 'Cạo Sạch', mota: 'Cắt Đứt hồi 9% máu tối đa thay vì 3%' }, { id: 'nganLuoi7', ten: 'Ngàn Lưỡi', mota: 'Mỗi 5 mảnh trên sàn: +4% tốc chạy, tối đa +20%' }, { id: 'nhoRa7', ten: 'Nhớ Ra Rồi', mota: 'Dưới 35% máu, Giải Phóng tích gấp đôi' }],
    12: [{ id: 'haiKeo7', ten: 'Hai Cây Kéo', mota: 'Ngự Kéo phóng thêm cây thứ hai về phía ngược lại, 50% sát thương' }, { id: 'daoTran7', ten: 'Đao Trận', mota: 'Bầy Én Thép bay xong, mảnh không mất mà cắm lại dọc đường bay' }, { id: 'soMot7', ten: 'Sát Thủ Số Một', mota: 'Sau chiêu cuối, 6s cầm cả hai vũ khí: đòn thường vừa thêm Vết Cắt vừa rải mảnh, vừa xuyên giáp' }],
  },
  lenh: { ten: 'Quy tông!', hinh: '✂️', chieu: 's4', mota: 'Mở Vạn Nhận Quy Tông khi đủ 100% Giải Phóng' },
  may: { loi: ['laoVao', 'canBang'], phep: ['tocBien', 'thieuDot'], nhanh: { 3: [0, 2], 6: [0, 1, 2], 9: [0, 1, 2], 12: [0, 1, 2] } },
  /** Gặp Số 7: đang trong vòng kéo xoay thì bước ngang ra; trong vòng S4 thì chạy ra */
  gap(tran, u, d, m, y) { const S = d.nho.b7s4; if (S?.pha !== 1 || kc(u, S) > VONG7.r || u.gay || u.choang > 0) return; for (const k of ['s1', 's2', 's3', 'p']) if (u.gt.chieu[k]?.luotDi && tran.dungDuoc(u, k)) { y.chieu = k; y.ngamDat = y.ngam = goc(S, u); return; } },
  nghi: nghiChung({
    cuLy(o) { const n = o.u.nho; if (n.b7s4?.pha === 1) return 1.5; if (o.mauU < 0.4 && o.u.hoi.s2 > 0.5 && (n.b7cat?.s2 || 0) > 0.5 && !o.ketD) return 3.4; return n.the === 'dao' ? 1.9 : keoBay(o.u) ? 4.2 : 2.7; },
    toi(o) { const S = o.u.nho.b7s4; return S?.pha === 1 && kc(o.u, S) > VONG7.r - 0.9 ? { x: S.x, z: S.z } : null; },
    khongDanh: () => false,
    giu: (o, k) => k === 's3' && o.u.nho.the === 'keo', tha: o => { const g = o.u.gay, c = g.c, p = Math.min(1, g.t / c.tich); return p >= 1 || (o.mep < c.xa && ((!o.ketD && g.t > 0.7) || (o.ketD && (o.d.choang || 0) < 0.55) || o.sat || o.mep > c.xa - 0.8)); },
    chon(o) {
      const { u, d, k, mep, co, lai, tran, mauU, mauD, m, ban } = o, n = u.nho, S = n.b7s4; if (S) { if (S.pha === 3 && lai('s4') && (mep < 5.2 || u.lai.s4.t < 0.5) && !o.batTu) return 's4'; if (S.pha === 1 && lai('s4') && S.t > 2.5 && kc(d, S) < 3.4 && mauD < 0.35) return 's4'; return null; }
      if (co('s4') && k < 3.4 && !o.batTu && (mauD > 0.12 || mauU < 0.3)) return 's4'; const san = soManh(u), giua = n.b7san?.filter(q => kc(q, u) > mep * 0.6 && Math.abs(lechGoc(goc(u, q), o.h)) < 0.45 && kc(q, u) > k - 0.6).length || 0;
      if (n.the === 'keo') {
        const K = n.b7keo; if (lai('s1') && K?.lan > 0 && !o.batTu && kc(K, d) > (K.pha === 'xoay' ? 1.35 : 2.4) && kc(d, u) < NGU7.xa && (K.pha === 'xoay' ? K.tX > 0.12 : K.pha === 've')) { const v = 0.22, X = d.x + (d.vx || 0) * v, Z = d.z + (d.vz || 0) * v; o.y.ngamDat = goc(u, { x: X, z: Z }); o.y.xaDat = Math.max(1, Math.hypot(X - u.x, Z - u.z)); return 's1'; }
        if (co('s2') && !keoBay(u) && ((mauU < 0.45 && mep < 2.4 && !o.ketD) || (mep < 1.6 && u.hoi.s1 > 1.5 && !o.ketD))) { o.y.ngamDat = huongThoat(tran, u, d, 3); return 's2'; }
        if (n.b7gia && mauU > 0.3 && mep > 5) return null; if (co('s1') && mep > 0.4 && mep < 6.4 && o.nhin) return 's1'; if (co('s3') && mep < 5 && o.nhin && (o.ketD || d.cam > 0.3 || d.troi > 0.2 || (o.chamD && mep < 4) || dangRaChieu(o))) return 's3';
        if (co('p') && !keoBay(u) && mep < 5 && !(m.b7doi > tran.t) && u.hoi.s1 > 1 && (n.b7cat.s1 < 0.4 || n.b7cat.s2 < 0.4 || n.b7cat.s3 < 0.4)) { m.b7doi = tran.t + 1.6; return 'p'; } return null;
      }
      if (lai('s2') && ((mauU < 0.35 && mep < 2.5) || mep > 3.2)) { o.y.ngamDat = mauU < 0.35 ? huongThoat(tran, u, d, 4) : o.h; return 's2'; }
      if (co('s2') && ((ban && k < 7) || (mep > 1.8 && mep < 4) || (mauU < 0.35 && mep < 2)) && !dangRaChieu(o)) { o.y.ngamDat = mauU < 0.35 && !ban ? huongThoat(tran, u, d, 4) : o.h; return 's2'; }
      if (co('s1') && mep < 5 && o.nhin) return 's1'; if (co('s3') && san + 2 >= (mauD < 0.3 ? 3 : 7) && mep < 7.5 && o.nhin) return 's3';
      if (co('p') && !(m.b7doi > tran.t) && (giua >= 5 || (u.hoi.s1 > 1 && n.b7dem.dao === 0 && (n.b7cat.s1 < 0.5 || d.khien.some(q => q.v > 40))))) { m.b7doi = tran.t + 1.6; return 'p'; } return null;
    },
  }),
};
