// ĐẤU TẬP: sân tập để thử cơ chế. Chỉ có luật, không biết gì về hình.
//  - BanTap: như trận Solo nhưng vàng vô hạn, cấp và nhánh đổi thoải mái, sắm đồ cho cả hai bên.
//  - dieuKhienTap: bọc bộ điều khiển để ép tung chiêu, tự hồi máu, không hồi chiêu.
//  - dsBien, bienHinh: nút biến hình và nạp đầy của từng tướng. Nút riêng khai ở `tap` trong file tướng: { ten, hinh, lam(tr, u), dang?(u), chieu?, canLai?(u) }.
import { DT } from './data.js';
import { goc, kc } from './toan.js';
import { NHANH, MON, DO_MAY } from './do.js';
import { MA } from './tuong/index.js';
import { Solo, HIEP } from './solo.js';
export const CAP_TAP = [3, 6, 9, 12, 15], O_CHIEU = ['s1', 's2', 's3', 's4', 'p'];
const MAU_HOI = 3;                                                                   // giây không trúng đòn thì tự hồi đầy

export class BanTap extends Solo {
  constructor(ids, san, cap = 9, kieu = 'yen') {
    super(ids.map(id => ({ id })), Math.random, san, false); this.tap = true; this.sanYen = true; this.datCap(cap);
    this.ben.forEach((b, i) => { b.vang = 1e6; b.phep = DO_MAY[b.id].phep[0]; b.tap = { khongChet: true, khongHoi: false, tuHoi: i === 1, kieu: i ? kieu : 'may' }; if (MA[b.id]?.phai) b.phai = MA[b.id].chonPhai(ids[1 - i], Math.random()); });
  }
  get cap() { return this.capT; }
  datCap(c) { this.capT = c; this.hiep = Math.max(0, HIEP.findIndex(h => h.cap >= c)); }
  /** Miễn phí: chỉ còn luật hết ô, trùng nhóm */
  mua(b, id) { const v = b.vang, r = super.mua(b, id); b.vang = v; return r; }
  ban(b, id) { const v = b.vang, r = super.ban(b, id); b.vang = v; return r; }
  gia() { return 0; }
  giaMua() { return 0; }
  /** Đổi nhánh lúc nào cũng được, bấm lại nhánh đang chọn là bỏ */
  chonNhanh(b, c, i) { if (c % 100 > this.cap || !this.moCay(b, c) || NHANH[b.id][c][i].chiVoDai) return false; if (b.nhanh[c] === i) delete b.nhanh[c]; else b.nhanh[c] = i; return true; }
  /** Không tự chọn hộ: để trống là đấu không nhánh. Nhánh trên cấp đang tập thì chưa có tác dụng */
  chotNhanh() {}
  benDau() { for (const b of this.ben) b.nhoTran = {}; return super.benDau().map((o, i) => ({ ...o, nhanh: Object.entries(this.ben[i].nhanh).filter(([c]) => c % 100 <= this.cap && this.moCay(this.ben[i], +c)).map(([c, k]) => NHANH[o.id][c][k].id) })); }
  /** Trận vừa dựng xong: gắn các công tắc vào hai tướng */
  gan(tran) { tran.sanYen = this.sanYen; tran.tuong.forEach((u, i) => { u.tap = this.ben[i].tap; u.dungYen = u.tap.kieu === 'yen'; }); }
}

/** Mọi nút biến hình, nạp đầy của tướng u. Nút cuối luôn là chiêu cuối */
export function dsBien(u) {
  const nl = u.gt.nl && u.manaMax && !u.gt.khongNap ? [{ ten: `Đầy ${u.gt.nl.ten}`, hinh: '🔋', lam(tr, x) { x.mana = x.manaMax; } }] : [], rieng = MA[u.idGoc]?.tap || NAP[u.idGoc] || [];
  return [...rieng, ...(rieng.some(o => /Nộ|Bể Máu/.test(o.ten)) || u.idGoc === 'dracula' || u.idGoc === 'galo' ? [] : nl), { ten: u.gt.chieu.s4?.ten || 'Chiêu cuối', hinh: '⭐', chieu: 's4' }];
}
/** Tướng không có dạng khác mà có thứ phải tích: nút nạp đầy ngay, chỉ đụng tới sổ riêng của tướng đó */
const nap = (ten, hinh, lam) => ({ ten, hinh, lam }), NAP = {
  zero: [nap('Sẵn viên Ám Sát', '🎯', (tr, u) => { u.nho.cuong = true; tr.bao('zeDu', { u: u.ben }); })],
  kazuki: [nap('Đủ 5 Ý Niệm', '💭', (tr, u) => { u.nho.yk = 5; })],
  ryoma: [nap('Đủ 3 Kiếm Khí', '⚔', (tr, u) => { u.nho.kk = 3; })],
  caelus: [nap('Đầy Điểm Thời Gian', '⏳', (tr, u) => { u.nho.diem = 100; tr.bao('caDay', { u: u.ben }); })],
  alice: [nap('Náo Nhiệt 50', '🎪', (tr, u) => { u.nho.nao = Math.max(50, u.nho.nao); }), nap('Náo Nhiệt 100', '🎆', (tr, u) => { u.nho.nao = Math.max(100, u.nho.nao); })],
  luca: [{ ten: 'Mượn vai địch', hinh: '🎭', chieu: 's4', dang: u => !!u.vai, lam(tr, u) { if (!u.vai) u.nho.nao = 100; } }],
  death: [nap('Đủ 2 oan hồn', '👻', (tr, u) => { u.nho.hon = 2; })],
};

/** Dọn chiêu đang dở để đổi dạng cho sạch */
function don(tr, u) { tr.giaiKC(u); if (u.gay) { u.gay = null; u.khongDay = false; } u.bay = null; u.xuyen = false; u.cao = 0; }
/** Bấm một nút. Trả về 'lai' nếu phải dựng lại trận mới làm được (đang là phù thủy mà muốn về thiếu nữ) */
export function bienHinh(tr, u, B) {
  if (!B || u.mau <= 0 || tr.xong || u.trongBung || u.phanQ || u.nho.keo) return false; if (B.canLai?.(u)) return 'lai';
  if (B.lam) { don(tr, u); B.lam(tr, u); } if (B.chieu) epChieu(tr, u, B.chieu); return true;
}
/** Điều kiện riêng để chiêu của vài tướng bấm được: ép chiêu thì nạp sẵn */
export const DIEU_KIEN = {
  ariston: (u, k) => { if (k === 's4') u.nho.duc = 100; }, luca: (u, k) => { if (k === 's4' && !u.vai) u.nho.nao = 100; }, aria: (u, k) => { if (k === 's4') u.nho.bai = 99; },
  roxie: (u, k, tr) => { if (k !== 's4' || u.dang) return; u.nho.manh = 3; for (const v of tr.vat) if (v.loai === 'tzero' && v.u === u.ben && !v.het) v.het = 'tat'; }, kazuki: (u, k, tr) => { if (k === 's3') u.nho.nhip = ['A', 'A'].map(x => ({ k: x, het: tr.t + 3 })); },
};
/** Bắt u tung chiêu k ngay, nhắm vào địch: bỏ qua hồi chiêu, tài nguyên, cấp chiêu. Xa quá thì tự chạy lại gần rồi mới tung */
export function epChieu(tr, u, k) { if (u.mau <= 0 || !u.gt.chieu[k]) return false; DIEU_KIEN[u.id]?.(u, k, tr); u.capC[k] = Math.max(1, u.capC[k] || 0); u.epC = { k, t: 0 }; return true; }
function sanChieu(u, k) { const L = u.luot[k]; if (L) { L.n = L.max; L.t = L.nghi = 0; } u.hoi[k] = 0; const c = u.gt.chieu[k]; if (c && u.mana < c.mana) u.mana = Math.min(u.manaMax, c.mana); }

/** Bọc bộ điều khiển của một bên. Đọc công tắc ở u.tap mỗi bước nên bật tắt giữa trận được */
export function dieuKhienTap(goc0) {
  let mau = null, luc = 0, quay = Math.random() * 6.28;
  return (tr, u) => {
    const T = u.tap || {}, d = tr.dich(u); let y = T.kieu === 'yen' ? {} : T.kieu === 'chay' ? chay(tr, u, quay += 0.9 * DT) : goc0(tr, u);
    if (mau !== null && u.mau < mau - 0.5) luc = tr.t; if (T.tuHoi && u.mau > 0 && u.mau < u.mauMax && tr.t - luc > MAU_HOI) u.mau = Math.min(Math.max(u.mau, u.mauMax * (1 - tr.khoaMax(u))), u.mau + 0.7 * u.mauMax * DT); mau = u.mau;
    if (T.khongHoi) { for (const k of O_CHIEU) if (k in u.gt.chieu && !u.gay?.ten?.startsWith?.(k)) sanChieu(u, k); for (const k of ['phep', 'phep2', 'tb', 'tb2']) if (u.hoi[k]) u.hoi[k] = 0; if (!u.gt.nl) u.mana = u.manaMax; }
    const E = u.epC; if (E) {
      const c = u.gt.chieu[E.k]; E.t += DT; if (!c || E.t > 2.5 || (E.da && u.gay?.ten !== E.k)) u.epC = null;
      else { y = { ...y, danh: false, ngam: goc(u, d), xa: kc(u, d), chieu: undefined, nham: undefined }; if (u.gay?.ten === E.k) { E.da = true; E.giu = (E.giu || 0) + DT; } else if (!u.gay || tr.daRa(u)) { sanChieu(u, E.k); if (E.k === 's4' && u.gt.nl && u.mana < 50) u.mana = Math.min(u.manaMax, 50); y.chieu = E.k; if (E.t > 0.1 && kc(u, d) > 2) { y.mx = Math.sin(goc(u, d)); y.mz = Math.cos(goc(u, d)); } } y.giu = !!c.giu && (E.giu || 0) < Math.max(0.75, (c.tich || 0) + 0.1); y.dangGiu = y.giu ? { [E.k]: true } : {}; }
    }
    return y;
  };
}
/** Địch chạy vòng quanh giữa sân, để tập ngắm mục tiêu di động */
function chay(tr, u, g) { const R = 0.45, p = { x: Math.sin(g) * tr.bien.w * R, z: Math.cos(g) * tr.bien.h * R }, h = goc(u, p); return kc(u, p) < 0.3 ? {} : { mx: Math.sin(h), mz: Math.cos(h) }; }
