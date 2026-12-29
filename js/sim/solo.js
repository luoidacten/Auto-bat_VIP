// TRẬN SOLO: thắng trước 3 hiệp, mỗi hiệp có pha chuẩn bị. Chỉ có luật, không biết gì về hình.
import { MON, NHANH, LENH, DO_MAY, conCho } from './do.js';
import { MA } from './tuong/index.js';
import { boDo, bocTinh } from './mua.js';
import { ganNho, ghiNho } from './nhohiep.js';
export const HIEP = [{ cap: 3, moi: 3 }, { cap: 6, moi: 6 }, { cap: 9, moi: 9 }, { cap: 12, moi: 12 }, { cap: 15, moi: null }];
export const VANG_HIEP = 3000, VANG_THUA = 400, LUOT_LENH = 4, CACH_LENH = 6, GIAY_CHUAN_BI = 30;

export class Solo {
  /** ben: [{id, phep, may}, …]; may: true nếu máy tự mua đồ. san: một sân (đánh cả trận ở đó) hoặc danh sách sân (xepSan), mỗi hiệp sang sân kế tiếp */
  constructor(ben, rnd = Math.random, san = null, vao = true) { this.rnd = rnd; this.sans = Array.isArray(san) ? san : san ? [san] : []; this.san = this.sans[0] || null; this.hiep = 0; this.thang = [0, 0]; this.xong = null; this.ben = ben.map(b => ({ vang: 0, tui: [], moiMua: [], nhanh: {}, loi: 'canBang', lenh: ['tatTay', 'rutLui', 'rieng'], hoiPhep: 0, ...b })); if (vao) this.vaoChuanBi(null); }
  get cap() { return HIEP[this.hiep].cap; }
  /** Vàng thêm từ nhánh (Joker) và từ trong trận (Aurum) */
  vangThem(b) { const v = Object.entries(b.nhanh).reduce((q, [c, k]) => q + (NHANH[b.id][c][k]?.vang || 0), 0) + (b.nhoTran?.vangThem || 0); if (b.nhoTran) b.nhoTran.vangThem = 0; return v; }
  /** Sân của hiệp (hoặc vòng) thứ i, đếm từ 0 */
  sanHiep(i) { return this.sans.length ? this.sans[i % this.sans.length] : null; }
  vaoChuanBi(thua) { this.ben.forEach((b, i) => { b.vang += VANG_HIEP + (i === thua ? VANG_THUA : 0) + this.vangThem(b); b.moiMua = []; if (b.may) this.mayChuanBi(b); }); }
  gia(b, id) { const g = this.giaMua(b, id); return b.moiMua.includes(id) ? g : Math.round(g * 0.7); }                                   // giá bán lại
  giaMua(b, id) { return Math.round(MON[id].gia * (b.loiNC?.includes('nhaGiaKim') ? 0.8 : 1)); }                                     // Lõi Nhà Giả Kim: rẻ hơn 20%
  mua(b, id) { const g = this.giaMua(b, id); if (!conCho(b.tui, id, b.loiNC?.includes('haiBaoVat') ? 2 : 1) || b.vang < g) return false; b.vang -= g; b.tui.push(id); b.moiMua.push(id); return true; }
  ban(b, id) { const i = b.tui.indexOf(id); if (i < 0) return false; b.vang += this.gia(b, id); b.tui.splice(i, 1); b.moiMua = b.moiMua.filter(x => x !== id); if (MON[id].tich && b.nhoTran?.tich) delete b.nhoTran.tich[id]; return true; }                     // bán món tích số là mất phần đã tích
  /** Các mốc nhánh đã mở mà chưa chọn */
  nhanhCho(b) { return Object.keys(NHANH[b.id] || {}).map(Number).filter(c => c % 100 <= this.cap && b.nhanh[c] === undefined && this.moCay(b, c)); }
  /** Mốc 106, 109, 112 là cây phù thủy; 206, 209, 212 là cây của dạng ⭐, thay cây phù thủy khi đã chọn nhánh ⭐ ở cấp 3 (DOT_14) */
  moCay(b, c) { return c < 100 || Math.floor(c / 100) === (MA[b.id].cayHai?.(b) || 1); }
  chonNhanh(b, c, i) { if (c % 100 > this.cap || !this.moCay(b, c) || (NHANH[b.id][c][i].chiVoDai && !this.voDai) || (b.nhanh[c] !== undefined && c % 100 !== this.cap)) return false; b.nhanh[c] = i; return true; }     // chỉ đổi được nhánh của hiệp này
  mayChuanBi(b) { const D = DO_MAY[b.id]; if (MA[b.id]?.phai) b.phai = MA[b.id].chonPhai(this.voDai ? null : this.ben.find(x => x !== b)?.id, this.rnd()); for (const c of this.nhanhCho(b)) if (this.moCay(b, c)) b.nhanh[c] = MA[b.id]?.chonNhanh?.(c, { vd: !!this.voDai, dich: this.dichCua(b), san: this.san, rnd: this.rnd, b, ban: this.banCua?.(b) }) ?? D.nhanh[c][this.rnd() < 0.7 ? 0 : 1]; b.tinh ??= bocTinh(this.rnd); for (const id of this.nenMua(b, b.tinh)) this.mua(b, id); b.phep ??= this.san?.vuc && this.rnd() < 0.6 ? (this.rnd() < 0.5 ? 'neo' : 'tocBien') : D.phep[this.rnd() < 0.6 ? 0 : 1]; if (b.may) b.loi = D.loi[Math.floor(this.rnd() * D.loi.length)]; }
  /** Các đối thủ mà b sắp gặp */
  dichCua(b) { return this.ben.filter(x => x !== b); }
  /** Danh sách nên mua lúc này, xếp theo thứ tự */
  nenMua(b, tinh) { const i = this.ben.indexOf(b); return boDo(b, { hiep: this.hiep, cap: this.cap, vuc: !!this.san?.vuc, dich: this.dichCua(b), vd: !!this.voDai, thua: !this.voDai && this.thang[i] < this.thang[1 - i] }, tinh); }
  /** Hết hiệp: món lớn dần theo hiệp (Trượng Thời Đại) cộng một bậc */
  lonThem(b) { for (const id of b.tui) if (MON[id].moiHiep) { const n = (b.nhoTran ??= {}).tich ??= {}; n[id] = Math.min(MON[id].moiHiep, (n[id] || 0) + 1); } }
  /** Người chơi quên chọn thì lấy nhánh đầu tiên dùng được */
  chotNhanh() { for (const b of this.ben) for (const c of this.nhanhCho(b)) b.nhanh[c] = NHANH[b.id][c].findIndex(n => !n.chiVoDai || this.voDai); }
  /** Thông tin để dựng TranDau của hiệp này */
  benDau() { this.chotNhanh(); for (const b of this.ben) b.daThay = [...b.tui]; const r = this.ben.map(b => ({ id: b.id, phai: b.phai, cap: this.cap, do: [...b.tui], nhanh: Object.entries(b.nhanh).filter(([c]) => this.moCay(b, +c)).map(([c, i]) => NHANH[b.id][c][i].id), phep: b.phep, hoiPhep: b.hoiPhep, loi: b.loi, lenh: b.lenh, nhoTran: b.nhoTran ??= {} })); return this.voDai ? r : ganNho(this, r, [0, 1], [0, 1], [this.thang[1] >= 2, this.thang[0] >= 2]); }
  /** Ghi kết quả hiệp. Trả về true nếu cả trận đã xong. */
  ketHiep(tran) {
    ghiNho(this, tran, [0, 1], [0, 1]); const w = tran.xong.thang; tran.tuong.slice(0, 2).forEach((u, i) => { this.ben[i].hoiPhep = Math.max(0, u.hoi.phep - 30); });
    if (w === null) { this.ben.forEach(b => { b.moiMua = []; }); return false; }                                             // hòa: đánh lại, không cộng vàng
    this.ben.forEach(b => this.lonThem(b)); this.thang[w]++; if (this.thang[w] >= 3) { this.xong = { thang: w }; return true; }
    this.hiep = Math.min(HIEP.length - 1, this.hiep + 1); this.san = this.sanHiep(this.hiep); this.vaoChuanBi(1 - w); return false;
  }
}
/** Ra một mệnh lệnh cho tướng u trong trận. Trả về false nếu hết lượt hoặc chưa đủ 6 giây. */
export function raLenh(tran, u, k) {
  if (u.khoaCuoi && k === 'giuCuoi') { u.khoaCuoi = false; tran.bao('lenh', { u: u.ben, lenh: k, tat: true }); return true; }                                            // bấm lại để mở khóa
  if (u.luotLenh <= 0 || tran.t < u.lenhSau || u.guc || u.matLai) return false; u.luotLenh--; u.lenhSau = tran.t + CACH_LENH; if (k === 'giuCuoi') u.khoaCuoi = true; else { u.lenh = { k, het: tran.t + LENH[k].giay }; } if (k === 'tungCuoi') u.khoaCuoi = false; tran.bao('lenh', { u: u.ben, lenh: k }); return true;
}
