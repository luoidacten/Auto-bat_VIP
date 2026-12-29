// MÁY ĐÁNH DÙNG CHUNG: lo phần né, chạy, giữ khoảng cách; mỗi tướng chỉ khai cách chọn chiêu.
// K = { cuLy(o), chon(o) → tên chiêu, vong: có thả diều không, tha(o): thả chiêu đang tích, giu(o, k): chiêu có hai kiểu thì lần này có giữ không, toi(o): điểm muốn đứng, khongDanh(o), giuXa(o): chiêu dùng khi địch bất tử }
import { goc, kc, lechGoc, diem, tiMau } from './toan.js';
import { COMBO } from './combo.js';
import { coDonKe } from './vaitro.js';
import { chonHuong, neBatTu, duongBan, ho, uoc, xaTuong, thoatChe, kcBai } from './ai.js';
export { xaTuong, thoatChe, uoc, ho, kcBai };

export function boiCanh(tran, u, d, thay, m) {
  const k = kc(u, d), h = goc(u, d), ban = duongBan(thay, m), khien = thay && !m.bo && (['gio', 'huc'].includes(thay.pha) || thay.c?.theThu);
  const ra = tran.daRa(u);                                                          // đòn đã ra rồi thì chiêu kế nối liền tay
  return { tran, u, d, thay, m, k, h, mep: k - d.r, mauU: tiMau(u), mauD: tiMau(d), ban, khien, truocKhien: khien && Math.abs(lechGoc(h + Math.PI, d.g)) < 1.3,
    co: t => ra && !(u.vai && t === 'p') && tran.dungDuoc(u, t), lai: t => ra && !!u.lai[t] && !u.cam, nhin: !!u.gt.danh.xuyenCot || !tran.biChan(u, d, 0.25), sat: !d.gt.danh.xa, ketD: d.choang > 0.25 || d.troi > 0.25 || !!d.bay, chamD: d.cham.length > 0,
    batTu: d.khoaMau > 0.2, lao: m.loi === 'laoVao', get lui() { return xaTuong(tran, u, h + Math.PI, 4); }, get tuongD() { return xaTuong(tran, d, h, 3.5); }, get so() { return tran.rnd(); },
    chet: (t, he = 1) => uoc(tran, u, d, t) * he > d.mau - (tran.nao?.[u.phe]?.gop(u, d) || 0), hoiD: t => (m.hoi[t] || 0) - tran.t };
}
/** Hướng thoáng nhất để lướt ra xa địch */
export function huongThoat(tran, u, d, dai) { const h = goc(u, d) + Math.PI; let tot = h, x = -9; for (let i = -4; i <= 4; i++) { const g = h + i * 0.35, l = Math.min(dai, xaTuong(tran, u, g, dai)), X = u.x + Math.sin(g) * l, Z = u.z + Math.cos(g) * l, O = tran.tamSan(u), s = Math.hypot(X - d.x, Z - d.z) - Math.hypot(X - O.x, Z - O.z) * 0.12; if (s > x) { x = s; tot = g; } } return tot; }

/** Yuki trượt băng: máy chọn hướng ngang hoặc ra xa để giữ cự ly; địch cận chiến đuổi thì để đường băng nằm giữa; không trượt về phía vực dưới 4 đv */
export function huongTruotY(o) {
  const { tran, u, d } = o, xaD = o.sat ? 5.6 : 6; let tot = o.h + Math.PI, x = -99; for (let i = 0; i < 16; i++) { const a = o.h + i * Math.PI / 8, l = Math.min(3.5, xaTuong(tran, u, a, 3.5)), p = diem(u, a, l), k = kc(p, d); let s = -Math.abs(k - xaD) - (3.5 - l) * 0.8 - Math.hypot(p.x - tran.tamSan(u).x, p.z) * 0.06; if (k < 3) s -= 3; if (tran.san.vuc && Math.min(tran.bien.w - Math.abs(p.x), tran.bien.h - Math.abs(p.z)) < 1.6) s -= 5; if (s > x) { x = s; tot = a; } } return tot;
}
/** Đứng yên ở đây có an toàn không: không đá sắp rơi, không lửa, không bãi nguy hiểm, không mép đang vỡ */
export const anToan = (tran, u) => !(tran.lua !== null && !(u.x > 100) && Math.hypot(u.x, u.z) > tran.lua - 0.6) && !tran.da.some(o => kc(o, u) < o.r + 0.6) && !tran.vat.some(v => v.nguy && (u.ben === undefined || (v.u - u.ben) % 2) && kcBai(v, u) < v.nguy + 0.3) && !(tran.sapVo && !(u.x > 100) && (Math.abs(u.x) > tran.sapVo.w - 0.4 || Math.abs(u.z) > tran.sapVo.h - 0.4)) && !(tran.song && Math.abs(u.z - tran.song.z) < tran.san.song.rong / 2 + 0.6);
/** Địch đang vung một chiêu (không tính đánh thường) mà mình đã kịp nhận ra */
export const dangRaChieu = o => !!o.thay && o.thay.ten !== 'danh' && ['tung', 'lao', 'dam', 'nem', 'tich'].includes(o.thay.pha);

/** Tầm với của chiêu k, tính từ mép người bị đánh */
const voi = (u, k) => { const c = u.lai[k]?.c || u.gt.chieu[k]; return c.tuThan && !c.tam && !c.vungR ? 9 : c.tam ? c.tam - 0.25 : c.dai ? c.dai - 0.6 : c.xa ? c.xa + (c.vungXa || 0) * 0.4 : c.vungR ? c.vungR - 0.4 : 9; };
/** Đan đòn thường: vừa ra chiêu xong mà địch còn trong tầm thì bồi một nhát rồi mới tới chiêu kế */
function danDon(o, K) {
  const { u, m, tran } = o, g = u.gay; if (g) { if (g.ten !== 'danh') m.vuaC = tran.t; else m.vuaC = 0; }
  const ke = coDonKe(tran, u) && o.mauD > 0.12 && !(u.gt.danh.xa && o.sat && o.mep < 1);                       // đang có Đòn Phép đau trong tay thì chờ lâu hơn một chút để đánh ra
  return m.vuaC > 0 && tran.t - m.vuaC < (ke ? 1.1 : 0.5) && o.mep <= u.cs.tam && u.hoi.danh <= (ke ? 0.35 : 0.12) && o.mauU > 0.25 && o.nhin && !o.truocKhien && !K.khongDanh?.(o) && !dangRaChieu(o);
}
/** Combo thuộc lòng: trả về bước đang tới lượt, 'danh' nghĩa là chờ bồi một nhát đánh thường */
function muaCombo(o) {
  const { u, d, m, tran, mep } = o, ten = b => Array.isArray(b) ? b[0] : b; let C = m.cb;
  if (C) {
    const g = u.gay; if (g && g !== C.gay && g.ten === ten(C.ds[C.i])) { C.gay = g; C.i++; C.het = tran.t + 1.1; }
    if (C.i >= C.ds.length || tran.t > C.het || u.choang > 0.1 || d.vang > 0 || o.truocKhien || mep > 7) { m.cbNghi = tran.t + (C.i > 1 ? 0.4 : 1.2); C = m.cb = null; }
  }
  if (!C) {
    if (!COMBO[u.id] || tran.t < (m.cbNghi || 0) || o.rinh || !o.nhin || o.truocKhien || o.batTu || dangRaChieu(o)) return null;
    const co = c => { let mana = 0; const so = {}; for (const b of c.ds) { const k = ten(b); if (k !== 'danh') so[k] = (so[k] || 0) + 1; } for (const k in so) { if (!o.co(k)) return false; mana += u.gt.chieu[k].mana * (u.luot[k] ? Math.min(so[k], u.luot[k].n) : 1); } return u.mana >= mana; };
    const c = COMBO[u.id].find(x => mep < voi(u, ten(x.ds[0])) && x.khi(o) && co(x)); if (!c) return null; if (tran.rnd() < (m.vung ?? 0.2)) { m.cbNghi = tran.t + 1.5; return null; } C = m.cb = { ds: c.ds, i: 0, het: tran.t + 1.2, gay: null };
  }
  for (; C.i < C.ds.length; C.i++) {
    const b = C.ds[C.i], k = ten(b);
    if (k === 'danh') { if (mep > u.cs.tam + 1 || u.hoi.danh > 0.22 || (u.bang && u.bang.n <= 0)) continue; return 'danh'; }
    if (!o.co(k) && !o.lai(k)) { if (u.hoi[k] > 0.25 || u.cam || (u.gt.chieu[k].mana > u.mana && !u.lai[k])) continue; return 'danh'; }
    if (mep > voi(u, k)) return 'danh'; if (Array.isArray(b)) o.y.ngamDat = b[1](o); return k;
  }
  return null;
}

export const nghiChung = K => (tran, u, d, thay, m) => {
  const o = boiCanh(tran, u, d, thay, m), y = {}, xa = u.gt.danh.xa && !K.canChien?.(o); o.y = y;
  if (xa && Math.min(tran.bien.w - Math.abs(u.x), tran.bien.h - Math.abs(u.z)) < 1.3 && tran.rnd() < 0.05) m.vong *= -1;
  if (d.an) { const k = K.an?.(o); if (k) y.chieu = k; return Object.assign(y, chonHuong(tran, u, d, m, { cuLy: 6, vong: m.vong })); }                     // không thấy địch: chạy vòng
  if (neBatTu(d, m) && !(u.khoaMau > 0)) { if (u.gay?.pha === 'tich') y.giu = o.k > 2.4; else y.chieu = K.giuXa?.(o); if (!y.chieu) delete y.chieu; return Object.assign(y, chonHuong(tran, u, d, m, { cuLy: 9, vong: m.vong })); }
  const rinh = o.rinh = m.loi === 'rinhRap' && !ho(tran, m) && !(d.bang?.nap > 0.4);     // địch đang nạp đạn là lúc hở
  if (m.loi === 'rinhRap' && !xa) { if (rinh && o.k > 2.6 && !u.gay && !(u.tang > 0)) return chonHuong(tran, u, d, m, { cuLy: 6.8, vong: m.vong, tranhDuong: !!o.ban }); if (!m.vaoLuc) m.vaoLuc = tran.t; if (tran.t - m.vaoLuc > 5) m.vaoLuc = 0; }
  if (d.gay?.pha === 'bam' && !u.gay && !m.bo) { const k = ['s1', 's2', 's3', 'p'].find(t => o.co(t) && u.gt.chieu[t].day && !(u.gt.chieu[t].tung > 0.4)); if (k) { y.chieu = k; y.giu = !!u.gt.chieu[k].giu; return Object.assign(y, chonHuong(tran, u, d, m, { cuLy: 1 })); } }      // bị bám lưng: dùng chiêu đẩy gỡ ra
  if (u.gay && K.giua) Object.assign(y, K.giua(o));                                 // đang giữa chiêu mà bấm tiếp được: phóng giáo, bật khỏi tường…
  if (u.gay?.pha === 'tich') y.giu = K.tha ? !K.tha(o) : u.gay.t < u.gay.c.tich;
  else if (tran.daRa(u)) { const c = !y.chieu && muaCombo(o), k = c ? c !== 'danh' && c : (!o.truocKhien || K.quaKhien) && !danDon(o, K) && K.chon(o); if (k) { y.chieu = k; y.giu = K.giu ? !!K.giu(o, k) : !!u.gt.chieu[k]?.giu; } }
  y.danh = !y.chieu && !o.truocKhien && !K.khongDanh?.(o);
  const toi = K.toi?.(o), lanh = tran.t - tran.trungCuoi;
  const cuLy = u.vai?.muon && (['s1', 's2', 's3'].every(k => u.hoi[k] > 0.6) || o.k < 2.6) ? 1.3 : K.cuLy(o) - (xa ? Math.min(2, Math.max(0, lanh - 4)) : 0) + (xa && m.loi === 'laoVao' ? -0.9 : xa && m.loi === 'thaDieu' ? 0.4 : 0);
  if (K.dungYen?.(o)) return y;                                                    // đang cắm chốt: đứng im mà bắn
  return Object.assign(y, chonHuong(tran, u, d, m, { cuLy, toi, vong: K.vong && xa ? m.vong : 0, tranhDuong: !!o.ban && o.k > 3, tranhNon: o.truocKhien ? K.neKhien || 3.6 : 0 }));
};
