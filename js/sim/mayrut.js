// VÀO – RÚT – VÀO LẠI: tung hết bộ chiêu thì lùi ra ngoài tầm địch, chờ hồi rồi vào đợt nữa, thay vì đứng chịu đòn tay không.
// Tính cách quyết định rõ tới đâu: sát thủ, pháp sư dồn sát thương và người kiên nhẫn rút hẳn; người lì, người nóng ở lại đổi đòn; còn lại lùi một nhịp ngắn. Linh hoạt: địch sắp chết thì quay lại kết liễu, bị bám sát thì vừa lùi vừa đánh, hết đường lui thì đánh trả.
import { kc, goc, tiMau, lechGoc } from './toan.js';
import { VAI, VAI_TUONG } from './vaitro.js';
import { nut, mocRut } from './maytinh.js';
import { thoang } from './maydia.js';
import { cung } from './naodoi.js';
import { tamDoa } from './doidon.js';

/** goc: mức theo nhóm vai (0 ở lại, 1 lùi vừa, 2 rút rõ); riêng `don` là pháp sư dồn sát thương; kien, gan, lieu: mỗi bậc lệch khỏi 5 đổi bao nhiêu; ro, vua: từ mức nào; vua3: chiêu ra cách đây dưới mấy giây thì tính là vừa đánh xong; dai: rút lâu nhất mấy giây [vừa, rõ]; nghi: vào lại rồi thì mấy giây sau mới được rút nữa;
 *  het: chiêu còn hồi trên mấy giây mới tính là đã hết; san: còn dưới mấy giây thì coi như sắp có; them: đứng ngoài tầm địch thêm mấy đv; cho4: còn chiêu cuối thì nán lại thêm mấy giây; kl: địch còn dưới mấy phần máu thì khỏi rút [vừa, rõ] */
export const VR = { goc: { sat: 2, don: 2, xa: 1, ria: 1, dau: 1, sp: 0.8 }, kien: 0.16, gan: -0.12, lieu: -0.12, ro: 1.6, vua: 0.55, vua3: 4, dai: [2.6, 6], nghi: 2.5, het: 1.2, san: 0.8, them: 0.9, kl: [0.2, 0.14], tranh: 1.35, ket: 1.4, cho4: 0.8 };
/** Tướng mà cách tính chung ra chưa đúng nết */
const RIENG_VR = { vesper: 2, zafir: 2, tsukiyo: 2, kazuki: 2, borg: 0, hakari: 0, livor: 0, khan: 0, boran: 0, valerius: 0, gideon: 0 };
const K3 = ['s1', 's2', 's3'], NHO = new WeakMap(), coSt = c => { if (!c) return false; let r = NHO.get(c); if (r === undefined) NHO.set(c, r = Object.keys(c).some(k => /^(st|smvl|smpt)/.test(k) && c[k])); return r; };      // chiêu có gây sát thương, kể cả khi số nằm ở st1, stNo…
const con = (u, k) => u.luot[k] ? (u.luot[k].n > 0 ? 0 : u.luot[k].t || 0) : Math.max(0, u.hoi[k] || 0);

/** 0 ở lại đổi đòn, 1 lùi một nhịp, 2 rút hẳn */
export function mucRut(u, loi) {
  if (loi === 'laoVao' || u.tc?.trung) return 0; if (loi === 'vaoRut') return 2; const id = u.idGoc || u.id; if (RIENG_VR[id] !== undefined) return RIENG_VR[id];
  const v = VAI_TUONG[id], N = VR.goc, x = (N[v] ?? N[VAI[v]?.nhom] ?? 1) + VR.kien * (nut(u, 'kien') - 5) + VR.gan * (nut(u, 'gan') - 5) + VR.lieu * (nut(u, 'lieu') - 5); return x >= VR.ro ? 2 : x >= VR.vua ? 1 : 0;
}
/** Địch chết được ngay trong hai nhịp đánh, hoặc còn ít máu quá: không rút nữa */
const ketLieu = (u, e, h, T, muc) => { const m = T.mauTin(h); return !(e.khoaMau > 0.2) && (m < VR.kl[muc - 1] * e.mauMax || m < 2.2 * u.cs.smvl * 100 / (100 + Math.max(0, e.cs.giap))); };

/** Gọi mỗi nhịp nghĩ khi không bận tung chiêu. Trả về ý định thay thế, hoặc null nếu cứ đánh như thường. nap(): đường tới chỗ nấp */
export function vaoRut(tran, T, u, m, q, h, y, chonHuong, nap) {
  const t = tran.t, e = h.o, D = q.vr ??= { pha: 'vao', tu: -9, vao: -9, da: 0, soLan: 0 }, muc = mucRut(u, m.loi), ve = () => { D.pha = 'vao'; D.vao = t; q.nap = null; q.nghiT = -9; return null; };
  if (!muc || h.chet || e.mau <= 0 || u.dang || u.vai || u.x > 100 || (tran.lua !== null && tran.lua < 7)) { if (D.pha === 'rut') ve(); return null; }
  const co = K3.filter(k => u.gt.chieu[k] && u.capC[k] > 0), dam = co.filter(k => coSt(u.gt.chieu[k])), ds = dam.length > 1 ? dam : co; if (ds.length < 2) return null; if (ds.some(k => tran.hoiCua(u, k) - con(u, k) < VR.vua3)) D.da = t;
  const x = kc(u, e) - e.r;
  if (D.pha === 'vao') {
    // vừa đánh xong một đợt chiêu, không còn chiêu nào, địch vẫn khỏe và còn đánh được mình
    if (!h.thay || t - D.vao < VR.nghi || t - D.da > 0.2 || y.chieu || ds.some(k => con(u, k) <= VR.het && u.mana >= (u.gt.chieu[k].mana || 0)) || cung(u) > 0) return null; const s4 = u.gt.chieu.s4; if (coSt(s4) && u.capC.s4 > 0 && con(u, 's4') <= 0 && u.mana >= (s4.mana || 0) && !u.khoaCuoi && x < 6 && muc < 2 && t - (D.cho4 ??= t) < VR.cho4) return null; D.cho4 = null;
    if (ketLieu(u, e, h, T, muc) || cung(e) > 0.35 || u.khoaMau > 0.3 || x > tamDoa(T, h) + 1) return null; if (muc === 1 && (q.the || 1) > VR.tranh && T.conChieu(h) <= 1) return null;                 // đang hơn hẳn mà địch cũng hết chiêu: ở lại ăn tiếp
    if (tran.doi2 && tran.nao?.[u.phe]?.the === 'vao' && muc < 2) return null; D.pha = 'rut'; D.tu = t; D.ket = 0; D.soLan++; D.nap = muc === 2 && nut(u, 'rinh') >= 7 && !tran.doi2; q.nap = null; tran.bao('luiHoi', { u: u.ben });
  }
  const dai = (muc === 2 ? VR.dai[1] : VR.dai[0]) * (tran.doi2 ? 0.6 : 1), san = ds.filter(k => con(u, k) <= VR.san && u.mana >= (u.gt.chieu[k].mana || 0)).length, can = muc === 2 ? Math.max(2, ds.length - 1) : Math.ceil(ds.length / 2);
  if ((h.thay && ketLieu(u, e, h, T, muc)) || (san >= can && tiMau(u) >= mocRut(u)) || t - D.tu > dai || (h.thay && cung(e) > 0.5)) return ve();
  if (!h.thay) { const r = nap(); return { ...y, danh: false, danhKhong: false, ...(r || { mx: 0, mz: 0 }) }; }                                                        // đã khuất mắt nhau: nấp đợi chiêu, chưa đi tìm vội
  const lui = goc(e, u), sat = x < e.cs.tam + 0.6; if (sat && x < 2.4 && thoang(T, u, lui) < VR.ket && thoang(T, u, lui + 0.8) < VR.ket && thoang(T, u, lui - 0.8) < VR.ket) { if (!D.ket) D.ket = t; if (t - D.ket > 0.35) return ve(); } else D.ket = 0;                      // bị dồn vào góc: quay lại đánh trả
  const o = { ...y }; if (o.chieu) { const c = u.gt.chieu[o.chieu]; if (c?.luotDi && !(o.ngamDat !== undefined && Math.cos(lechGoc(o.ngamDat, lui)) > 0.2)) delete o.chieu; }                                                                       // lướt thì chỉ được lướt ra
  if (!o.chieu && muc === 2 && x < e.cs.tam + 1.2 && !u.gay && tran.daRa(u) && u.gt.chieu.p?.luotDi && !u.gt.chieu.p.giu && tran.dungDuoc(u, 'p') && thoang(T, u, lui) > 2.5) { o.chieu = 'p'; o.giu = false; o.ngamDat = lui; o.xaDat = u.gt.chieu.p.xa || 4; m.goc.lech = 0; }      // còn chiêu lướt phụ thì lướt ra cho dứt
  if (!o.chieu) o.danh = kc(u, e) - e.r <= u.cs.tam && !tran.biChan(u, e, 0.1);                                                                                     // bị bám sát hoặc còn trong tầm bắn: vừa lùi vừa đánh thường
  const R = Math.max(tamDoa(T, h) + VR.them, u.gt.danh.xa ? u.cs.tam - 0.3 : 0), n = D.nap && !sat ? nap() : null; return Object.assign(o, { mx: 0, mz: 0 }, n || (x < R ? chonHuong(tran, u, e, m, { cuLy: R + e.r + 0.4, vong: m.vong }) : {}));
}
