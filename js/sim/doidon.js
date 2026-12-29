// CÁCH ĐỔI ĐÒN LÚC GIÁP MẶT (AI_SUONG_MU.md mục 7): vào sau chiêu hụt rồi lùi, đếm lượt lướt, không đổi đòn đều khi đang thua, dụ chiêu, đối phó kẻ có Hồi Sinh.
// Chỉ chỉnh hướng đi của bước này khi máy của tướng không ra chiêu gì. Số ở `DOI` (triso.js). Địch lộ chiêu gì là do `Tri` ghi lúc nhìn thấy.
import { kc, tiMau } from './toan.js';
import { DOI } from './triso.js';
import { voiThat, cung, laKC } from './naodoi.js';
const K3 = ['s1', 's2', 's3'], coSt = c => !!c && !!(c.st || c.st0 || c.smvl || c.smpt);
export const chieuSan = (u, tre = 0.3) => K3.filter(k => u.gt.chieu[k] && u.capC[k] > 0 && (u.luot[k] ? u.luot[k].n > 0 : u.hoi[k] <= tre)).length;
/** Địch với tới mình xa nhất bao nhiêu bằng những chiêu máy nghĩ là đã hồi */
export const tamDoa = (T, h) => { const e = h.o; let r = e.cs.tam + 0.4; for (const k of K3) if (coSt(e.gt.chieu[k]) && e.capC[k] > 0 && (h.hoi[k] || 0) <= T.tr.t) r = Math.max(r, Math.min(DOI.tamToiDa, voiThat(e, k))); return r; };

export function doiDon(tran, T, u, m, q, h, y, chonHuong) {
  const t = tran.t, e = h.o, doi = !!tran.nhieu; let D = q.dd; if (!D || D.h !== h.ben) D = q.dd = { h: h.ben, vao: -9, lui: -9, ne: -9, du: 0, duT: -9, raT: h.raT ?? -9, thoat: T.conThoat(h), xet: 0 };
  const x = kc(u, e) - e.r, gan = !u.gt.danh.xa, san = chieuSan(u), the = q.the || 1, tam = u.cs.tam, ranh = !y.chieu && (!u.gay || u.gay.ten === 'danh') && cung(u) <= 0, ban = e.gay || cung(e) > 0.1 || e.anHoa > 0 || e.anVat > 0;
  if ((h.raT ?? -9) !== D.raT) { D.raT = h.raT; const c = e.gt.chieu[h.raK]; D.du = 0; if (c && (coSt(c) || laKC(c)) && x < 9) { D.xet = t + DOI.xet; D.mat0 = u.matMau || 0; } }
  if (D.xet && t >= D.xet) { D.xet = 0; if ((u.matMau || 0) - D.mat0 < DOI.hut * u.mauMax && cung(u) <= 0) { D.vao = t + DOI.vao[0] + tran.rnd() * (DOI.vao[1] - DOI.vao[0]); D.mo = true; D.ne = t - 5; } }          // chiêu ấy không trúng mình
  const con = T.conThoat(h); if (D.thoat && !con && san >= 2) { D.vao = Math.max(D.vao, t + DOI.vao[1]); D.mo = true; } D.thoat = con;
  if (D.vao > t) { if (ranh && x > tam + 0.25 && the > DOI.liLe && !(e.khoaMau > 0.3)) Object.assign(y, { mx: 0, mz: 0 }, chonHuong(tran, u, e, m, { cuLy: gan ? 0.6 : Math.max(1, tam - 0.6), toi: gan ? e : null, lao: true })); return; }
  if (D.mo) { D.mo = false; if (san <= 1 && the < DOI.hon && tiMau(e) > 0.3 && cung(e) < 0.2 && !(gan && e.gt.danh.xa)) D.lui = t + DOI.lui; }
  if (doi || !ranh || (gan && e.gt.danh.xa)) return; const R = tamDoa(T, h), xa = (c, o) => Object.assign(y, { mx: 0, mz: 0 }, chonHuong(tran, u, e, m, { cuLy: c, vong: m.vong, ...o }));
  if (D.lui > t) { if (x < R + 0.5) xa(R + 0.9); return; }
  if (the < DOI.thua && tiMau(u) < tiMau(e) - 0.1 && san < 2 && !ban) { if (t - D.ne > DOI.neLai) D.ne = t; if (t - D.ne < DOI.ne) { if (x < R + 0.4) xa(R + 0.8); return; } }                                              // đang thua thì không đổi đòn đều
  if (D.buocL > t) { xa(D.buoc > t ? Math.max(1, R - 1) : R + 1.4, {}); return; }
  if (T.K.vet >= 1 && san >= 2 && !ban && D.du < DOI.duToiDa && t - D.duT > DOI.duNghi && the < DOI.hon && R > tam + 1.2 && x > R - 0.3 && x < R + 1.6) { D.du++; D.duT = t; D.buoc = t + DOI.duVao; D.buocL = t + DOI.duVao + DOI.duRa; }
}
/** Còn Hồi Sinh: giết lần một bằng đòn nhỏ, giữ chiêu cuối cho lúc nó đứng dậy */
export const giuCuoi = (u, e, y) => { if (y.chieu === 's4' && e?.hoaHS && coSt(u.gt.chieu.s4) && tiMau(e) < DOI.hsGiu) delete y.chieu; };
/** Địch đang nằm chờ đứng dậy vì Hồi Sinh: đứng sẵn cạnh nó, giữ chiêu */
export function choDay(tran, u, d, m, chonHuong) { const c = u.gt.danh.xa ? Math.max(2, u.cs.tam - 1.5) : 1.3; return Math.abs(kc(u, d) - c) < 0.35 ? {} : { mx: 0, mz: 0, ...chonHuong(tran, u, d, m, { cuLy: c }) }; }
