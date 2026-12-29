// LUẬT ĐẤU. Không biết gì về hình ảnh: nhận ý định của hai bên, chạy từng bước 1/60 giây, trả ra danh sách sự kiện.
// Quy ước: góc 0 nhìn về +Z, hướng = (sin a, cos a). Tâm sân là (0,0).
import './chac.js';                                   // phải đứng đầu: hàm lượng giác giống nhau trên mọi trình duyệt
import { DiaHinh, DH, chanDoan } from './diahinh.js';
import { DT, LUAT, SAN_DA, TUONG, capChieu, raiTuong } from './data.js';
import { MON, PHEP, NHANH } from './do.js';
import { LOI_NC } from './loinc.js';
import { donPhep, napDonKe, laPT } from './vaitro.js';
import { kc, goc, lechGoc, kep, xoayToi, trongVung, hyp, xaDoan, tamKeo } from './toan.js';
import { MA } from './tuong/index.js';                 // luật riêng của từng tướng
import { BONG } from './bong.js';                      // khách: tướng thứ ba, thứ tư đứng dậy giữa trận (chiêu cuối của Lazarus)
import { COI } from './coi.js';                        // đấu trường riêng nằm xa sân thật (Thiên Lao của Euclid)
import { gayKC } from './naodoi.js';                   // chiêu nào có khống chế: Elara không né được
import { Suong } from './suong.js'; import { Tri } from './tri.js';                    // sương mù ở sân kiểu mới
import { SanDoi, LUAT_DOI, dungDay } from './sandoi.js'; import { MonSan } from './monsan.js'; import { SanRieng } from './sanrieng.js'; import { bienThe } from './bando.js'; import { RG } from './riengso.js';       // chuyện riêng của trận 2 đấu 2: vòng hồn, hoa hồi máu, Ấn
export { kc, goc, lechGoc };

export function ngauNhien(hat) {
  let s = hat >>> 0;
  return () => { s = s + 0x6D2B79F5 >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/** Tên gọi của một chiêu lúc nó đang chạy: ai, chiêu nào (giữ bản sao vì chiêu có thể đổi giữa trận) */
const ngCua = (u, c) => c.ngC?.u === u.ben ? c.ngC : { u: u.ben, id: u.id, kieu: c.kieu, ten: c.ten };
export class TranDau {
  /** ben: [{id, cap, batTu}, {…}], dieuKhien: [hàm(tran, tuong) → ý định, …].
   *  Hai tướng là 1 đấu 1. Bốn tướng là 2 đấu 2: số chẵn (0, 2) một phe, số lẻ (1, 3) phe kia; `u.ben` là số thứ tự, `u.phe` là phe. */
  constructor({ ben, dieuKhien, hat = 1, san = SAN_DA, phoiHop = null, chienThuat = null, nhoDoi = null, lenhDoi = null, tinhDau = null }) {
    this.tinhDau = tinhDau || ben.map(b => b.tinhDau || null); this.thoi = ben.map(b => b.thoi || []);                                         // tính cách (maytinh.js) và thói quen của địch (tri.js) mang từ hiệp trước
    this.phoiHop = phoiHop; this.chienThuat = chienThuat; this.nhoDoi = nhoDoi; this.lenhDoi = [0, 1].map(i => ({ luot: 5, sau: 0, ds: lenhDoi?.[i] || [] })); this.nao = null;      // Võ Đài: bộ não đội (naodoi.js), chiến thuật và lệnh mỗi phe mang vào
    this.san = san; this.hanhQuan = !!san.mon; this.t = 0; this.doi2 = this.nhieu = ben.length > 2; this.soGoc = ben.length; this.L = this.doi2 ? LUAT_DOI : LUAT; if (san.luat) this.L = { ...this.L, ...san.luat }; this.tam = null; this.bien = { w: san.w / 2, h: san.h / 2 }; this.sapVo = null; this.nacVo = 0; this.rnd = ngauNhien(hat); if (san.chan || san.vong || san.truc) this.san = san = bienThe(san, this.rnd, raiTuong); this.may = (san.may || []).map(m => ({ ...m, hoi: 0 })); this.mam = null;                    // lối nào bị chặn hiệp này
    this.dan = []; this.vungMua = []; this.da = []; this.lua = null; this.choDa = san.hai?.tu ?? 0; this.song = null; this.soSong = 0; this.trungCuoi = 0; this.lap = []; this.vat = []; this.choHoa = null; this.suKien = []; this.xong = null; this.dieuKhien = dieuKhien; this.soDan = 0; this.can = []; this.cois = []; this.sanThat = null;
    this.tuong = ben.map((b, i) => taoTuong({ ...b, phai: MA[b.id]?.phai ? b.phai ?? MA[b.id].chonPhai(ben[i ^ 1]?.id, this.rnd()) : null }, i, san));
    this.suong = san.mon ? new Suong(this) : null; this.doi = this.doi2 ? new SanDoi(this) : null; this.monSan = null; this.dia = san.tuong || san.thung || san.cong || san.phu ? new DiaHinh(this, san) : null; this.ho = []; if (san.mon) this.monSan = new MonSan(this); this.rieng = san.mon && RG.bat ? new SanRieng(this) : null;
    if (this.doi2) for (const u of this.tuong) this.chonMuc(u);                        // chọn sẵn ngay từ đầu: phần hình có hỏi trước bước đầu tiên thì cũng không làm trận khác đi
  }
  bao(k, d) { this.suKien.push({ t: this.t, ...d, k }); }
  /** Phần hình muốn biết trạng thái nào do chiêu nào gây ra thì gắn `soNg`. Đổi người gây: mọi thứ mới có trước lúc này là của người cũ. Không đổi gì trong luật */
  doNg(ng) { if (this.soNg) { this.soNg.chot(this, this.ng ?? null); this.ng = ng ?? null; } }
  /** Món đồ vừa phát huy: chỉ để phần hình cho biểu tượng nảy lên cạnh người */
  kich(u, id) { this.bao('kichMon', { u: u.ben, id }); }
  /** Địch mà u đang nhắm. 1 đấu 1 thì luôn là người kia. Vật đang chạy bước của nó (this.tam) thì lấy địch gần vật nhất */
  dich(u) { if (u.kk) return u.kk.tu; if (!this.nhieu) return this.tuong[u.ben & 1 ^ 1]; const v = this.tam; return v && v.u === u.ben ? this.ganNhat(u, v) : u.muc || this.chonMuc(u); }
  /** Mọi địch còn sống của u, người đang bị nhắm đứng đầu */
  /** Trí nhớ trong sương của một phe; máy nào hỏi trước thì dựng */
  triCua(phe, kho) { return this.suong ? (this.tri ??= [null, null])[phe] ??= new Tri(this, phe, kho) : null; }
  /** Địch của u. Trong lúc máy đang nghĩ (`loc`) thì chỉ còn những địch phe mình đang thấy */
  dichs(u) { if (this.loc === u.phe && this.suong) { const h = this.tri[u.phe].hs; return this.dichs0(u).filter(d => h.get(d.ben)?.thay ?? true); } return this.dichs0(u); }
  dichs0(u) { if (!this.nhieu) { const d = this.tuong[u.ben & 1 ^ 1]; return d.mau > 0 ? [d] : []; } const m = this.dich(u), goc = this.cois.length && (this.tam && this.tam.u === u.ben ? this.tam : u), ds = this.tuong.filter(d => (d.ben - u.ben) % 2 && d.mau > 0 && (!goc || this.cungCoi(goc, d))); return ds.length > 2 && ds.indexOf(m) > 0 ? [m, ...ds.filter(d => d !== m)] : ds.length > 1 && ds[1] === m ? ds.reverse() : ds; }
  /** Đồng đội còn sống của u, không kể u */
  bans(u) { return this.nhieu ? this.tuong.filter(d => d !== u && !((d.ben - u.ben) % 2) && d.mau > 0 && this.cungCoi(u, d)) : []; }
  /** Địch còn sống gần điểm p nhất */
  ganNhat(u, p) { let r = null, x = 1e9; for (const d of this.tuong) if ((d.ben - u.ben) % 2 && d.mau > 0) { const k = kc(p, d) + (d.vang > 0 ? 50 : 0); if (k < x) { x = k; r = d; } } return r || u.muc || this.tuong[u.ben & 1 ^ 1]; }
  /** Chọn người để nhắm: gần, yếu máu, thấy được. Đang giữa chiêu thì không đổi; đổi mục tiêu phải hơn hẳn mới đổi */
  chonMuc(u) {
    const cu = u.muc; let ds = this.tuong.filter(d => (d.ben - u.ben) % 2 && d.mau > 0); if (this.cois.length) { const g = ds.filter(d => this.cungCoi(u, d)); if (g.length) ds = g; } if (!ds.length) return u.muc ??= this.tuong[u.ben & 1 ^ 1];
    const kh = u.nhamKhoa && this.tuong[u.nhamKhoa.d]; if (kh && ds.includes(kh) && !u.gay) return u.muc = kh;                  // người chơi đã khóa ai thì nhắm đúng người đó
    if (cu?.mau > 0 && ds.includes(cu) && (u.gay || u.mucLuc > this.t || ds.length === 1)) return cu; if (ds.length === 1) return u.muc = ds[0]; if (this.suong) { const th = ds.filter(d => this.thay(u, d)); if (th.length) ds = th; if (th.length === 1) return u.muc = th[0]; }      // không khóa được kẻ không thấy
    const nao = !u.nguoi && this.nao?.[u.phe]?.chon(u); if (nao && ds.includes(nao)) { u.mucLuc = this.t + 0.1; return u.muc = nao; }
    let r = null, x = 1e9; for (const d of ds) {
      const k = u.ngamTay !== undefined && u.ngamTay !== null ? Math.abs(lechGoc(goc(u, d), u.ngamTay)) * 4 + kc(u, d) * 0.15
        : kc(u, d) + 3.5 * d.mau / d.mauMax + (d === cu ? -1.4 : 0) + (d.vang > 0 || d.khoaMau > 0.3 || d.hoaVang > 0 ? 5 : 0) + (this.thay(u, d) ? 0 : 4) - (d.dangCuu > 0 ? 2.5 : 0) - (d.khach ? -2.5 : MA[d.id]?.uuTienDiet || 0) - (this.phoiHop?.[u.phe] !== false && this.bans(u).some(b => b.muc === d) ? 0.9 : 0);
      if (k < x) { x = k; r = d; }
    }
    u.mucLuc = this.t + (u.ngamTay === undefined ? 0.25 : 0); return u.muc = r;
  }

  buoc() {
    if (this.xong) return;
    this.t += DT;
    for (const u of this.tuong) { u.x0 = u.x; u.z0 = u.z; u.g0 = u.g; }
    if (this.nhieu) for (const u of this.tuong) if (u.mau > 0) this.chonMuc(u);
    const coi = this.cois.length > 0, y = this.tuong.map((u, i) => (i >= this.soGoc && u.mau <= 0 ? null : coi ? this.theoCoi(u, () => this.dieuKhien[i]?.(this, u)) : this.dieuKhien[i]?.(this, u)) || {});
    const dau = this.rnd() < 0.5 ? 0 : 1;                // ai được tính trước là ngẫu nhiên mỗi bước, để không bên nào lợi hơn
    for (const i of this.doi2 ? [dau, 1 - dau, 2 + dau, 3 - dau] : [dau, 1 - dau]) { if (this.nhieu) this.tuong[i].ngamTay = this.tuong[i].nguoi ? y[i].ngam : undefined; if (coi) this.theoCoi(this.tuong[i], () => this.capNhat(this.tuong[i], y[i])); else this.capNhat(this.tuong[i], y[i]); }
    for (let i = this.soGoc; i < y.length; i++) if (this.tuong[i].mau > 0) { if (coi) this.theoCoi(this.tuong[i], () => this.capNhat(this.tuong[i], y[i])); else this.capNhat(this.tuong[i], y[i]); }      // khách đi sau cùng
    this.tachNhau(); if (this.hanhQuan) this.buocHQ(); this.lanhMat(); this.suong?.buoc();
    this.coVQ = this.tuong.some(u => u.vq && !u.vq.cot); this.capNhatDan(); if (this.vat.length) this.capNhatVat(); if (this.lap.length) this.donLap(); this.capNhatSan(); this.dia?.buoc(); this.monSan?.buoc(); this.rieng?.buoc(); this.doi?.buoc();
    if (this.cois.length) this.soatCoi();
    if (this.tuong.length > this.soGoc || this.doi2) this.buocBong();
    for (const u of this.tuong) if (u.mau > 0 && u.mau < 1 && !(u.khoaMau > 0) && !u.batTu) u.mau = 0;
    for (const u of this.tuong) if (u.mau <= 0 && u.tap?.khongChet) u.mau = 1;                             // Đấu Tập, bật Không chết: kể cả chiêu tự đốt máu
    for (const u of this.tuong) if (u.mau <= 0 && !u.guc) { if (this.monSan?.gucHoa(u)) { if (u.mau <= 0) { u.gay = u.bay = null; u.khongDay = false; u.vang = u.tang = 0; u.vx = u.vz = 0; } continue; } u.gay = u.bay = null; u.khongDay = false; u.vang = u.tang = 0; u.vx = u.vz = 0; u.guc = true; u.gucLuc = this.t; if (u.khach) { this.donBong(u); continue; } if (this.hetNguoi(u.phe)) this.choHoa ??= LUAT.hoaTrong; else this.doi.guc(u); this.bao('guc', { u: u.ben, con: this.choHoa === null }); }
    if (this.choHoa !== null && (this.choHoa -= DT) <= 0) { const a = this.hetNguoi(0), b = this.hetNguoi(1); this.xong = { thang: a && b ? null : a ? 1 : 0 }; }      // thang: phe thắng
  }

  /** Hành Quân (BAN_DO_MOI mục 1.1): 3 giây không giao tranh và không thấy địch thì chạy nhanh thêm 20%; thấy địch là hết sau 0,5 giây */
  buocHQ() {
    for (const u of this.tuong) { if (u.mau <= 0 || u.khach) continue; const thay = this.dichs(u).some(d => this.thay(u, d)); if (thay || this.t - Math.max(u.raLuc ?? -9, u.biDanhLuc ?? -9, u.trungLuc ?? -9) < 0.05) { u.hqNghi = this.t; continue; } if (this.t - (u.hqNghi || 0) >= LUAT.hqSau) { if (!(u.hanhQuan > this.t)) this.bao('hanhQuan', { u: u.ben }); u.hanhQuan = this.t + LUAT.hqHet; } }
  }
  /** Hồi Sinh của Hoa Sinh Mệnh: đứng dậy tại chỗ */
  doiDay(u, tiLe) { dungDay(u, tiLe); this.nhich(u, 0, 0); this.bao('hoiSinh', { u: u.ben, x: u.x, z: u.z, hoa: true }); }
  hetNguoi(phe) { return this.tuong.every(u => u.phe !== phe || u.guc || u.khach); }

  // ---------- sân: vòng lửa, đá lở ----------
  capNhatSan() {
    this.chu = null; const L = this.L, R0 = L.luaR0 || hyp(this.san.w, this.san.h) / 2;
    for (const v of this.vungMua) { v.t -= DT; for (const d of this.dichs(this.tuong[v.u])) if (kc(v, d) < v.r + d.r && !d.cham.some(o => o.mua)) { this.lamCham(d, v.cham, 0.3); if (d.cham.length) d.cham.at(-1).mua = true; } }
    if (this.vungMua.length) this.vungMua = this.vungMua.filter(v => v.t > 0);
    if (this.sanYen) this.lua = null;                                                                    // Đấu Tập, bật Sân yên: không vòng lửa, đá lở, sóng, rìa vỡ, không tính giây 75
    if (!this.sanYen && this.san.vongLua && this.t >= L.luaTu) {
      if (this.lua === null) this.bao('vongLua', {});
      this.lua = R0 + (L.luaR1 - R0) * Math.min(1, (this.t - L.luaTu) / L.luaGiay);
      for (const u of this.tuong) {
        if (u.mau <= 0 || u.x > 100 || (u.vq && !u.vq.cot) || hyp(u.x, u.z) < this.lua) { u.chay = 0; continue; }
        u.chay += DT; if (u.chay < L.luaNhip) continue; u.chay -= L.luaNhip;
        this.satThuong(null, u, u.mauMax * L.luaMau * L.luaNhip, 'chuan', { chieu: 'lua', xuyenKhien: true });
      }
    }
    if (this.san.vuc) this.capNhatVuc(); if (this.may.length) this.capNhatMay();
    if (this.san.song && (!this.sanYen || this.song)) this.capNhatSong();
    const H = this.san.hai; if (!H || this.san.daLo === false || (this.sanYen && !this.da.length)) return;
    if ((this.choDa -= DT) <= 0 && !this.choHoa) {
      this.choDa = H.moi; const W = this.bien.w - 1, D = this.bien.h - 1, tha = (x, z) => { const d = { x: kep(x, -W, W), z: kep(z, -D, D), t: 0, r: H.r, id: ++this.soDan }; this.da.push(d); this.bao('daBao', { id: d.id, x: d.x, z: d.z, loai: H.loai, r: H.r, giay: H.bao }); };
      let ai = this.tuong; if (this.rieng && this.doi2) { ai = ai.filter(u => u.mau > 0 && !u.khach); while (ai.length > 3) ai.splice(Math.floor(this.rnd() * ai.length), 1); }                       // Võ Đài: tối đa ba chỗ mỗi lần
      for (const u of ai) { if (((this.doi2 || u.ben > 1) && u.mau <= 0) || u.x > 100) continue; const g = this.rnd() * Math.PI * 2, k = Math.sqrt(this.rnd()) * H.lech; tha(u.x + Math.sin(g) * k, u.z + Math.cos(g) * k); }
      for (let i = 0; i < (H.them || 0); i++) tha((this.rnd() * 2 - 1) * W, (this.rnd() * 2 - 1) * D);
    }
    for (const d of this.da) { d.t += DT; if (d.t >= H.bao) { this.bao('daRoi', { id: d.id, x: d.x, z: d.z, loai: H.loai }); for (const u of this.tuong) if (u.mau > 0 && !u.bat && !(u.vq && !u.vq.cot) && !u.n.bamRe && kc(u, d) < H.r + u.r * 0.5) { if (H.st) this.satThuong(null, u, H.st + H.stCap * u.cap, 'phep', { chieu: H.loai }); if (H.choang) this.choang(u, H.choang); } } }
    this.da = this.da.filter(d => d.t < H.bao);
  }

  /** Sóng quét ngang một dải sàn: báo trước, rồi chạy từ mép này sang mép kia */
  capNhatSong() {
    const S = this.san.song, W = this.san.w / 2 + 2;
    if (this.t >= S.tu + this.soSong * S.moi) { this.soSong++; const u = this.tuong[Math.floor(this.rnd() * this.soGoc)], k = Math.max(0, this.bien.h - S.rong / 2); this.song = { z: kep(u.z + (this.rnd() - 0.5) * 2, -k, k), chieu: this.rnd() < 0.5 ? 1 : -1, t: 0, x: null, trung: this.tuong.map(() => false) }; this.bao('songBao', { z: this.song.z, chieu: this.song.chieu, rong: S.rong, giay: S.bao }); }
    const s = this.song; if (!s) return; s.t += DT; if (s.t < S.bao) return;
    if (s.x === null) { s.x = -s.chieu * W; this.bao('songToi', { z: s.z, chieu: s.chieu }); } s.x += s.chieu * S.toc * DT;
    for (const u of this.tuong) if (u.mau > 0 && !s.trung[u.ben] && !u.bat && !(u.vq && !u.vq.cot) && !u.n.bamRe && Math.abs(u.x - s.x) < 0.8 && Math.abs(u.z - s.z) < S.rong / 2 + u.r * 0.5) { s.trung[u.ben] = true; this.satThuong(null, u, S.pt ? S.pt * u.mauMax : S.st, 'phep', { chieu: 'song' }); this.lamCham(u, S.cham, S.giay); }
    if (Math.abs(s.x) > W + 0.1) this.song = null;
  }

  // ---------- sàn vực: rìa vỡ, bệ mây, rớt đài ----------
  capNhatVuc() {
    const L = this.L, CO = this.san.voCo || L.voCo, moc = L.voTu + this.nacVo * L.voMoi;
    if (this.nacVo < CO.length && this.t >= moc && !this.sapVo && !this.sanYen) { const [w, h] = CO[this.nacVo]; this.sapVo = { w, h, t: L.voBao }; this.bao('sapVo', { w, h, giay: L.voBao }); }
    if (this.sapVo && (this.sapVo.t -= DT) <= 0) {
      this.bien = { w: this.sapVo.w, h: this.sapVo.h }; this.sapVo = null; this.nacVo++; this.bao('vo', { ...this.bien });
      for (const u of this.tuong) if (u.mau > 0 && !u.bay && this.ngoai(u)) { this.satThuong(null, u, u.mauMax * L.voMau, 'chuan', { chieu: 'vo' }); this.bat(u, 2.5); }   // mảng vỡ dưới chân: mất máu, bật vào trong
    }
  }
  /** Lò xo, bệ mây: giẫm lên là bị bật về phía giữa sân */
  capNhatMay() {
    const L = this.L; for (const m of this.may) { m.hoi = Math.max(0, m.hoi - DT); if (m.hoi || Math.abs(m.x) > this.bien.w || Math.abs(m.z) > this.bien.h) continue; const u = this.tuong.find(u => u.mau > 0 && !u.bat && !u.vq && !u.choang && kc(u, m) < m.r + u.r * 0.4); if (u) { m.hoi = L.mayHoi; this.bat(u, L.mayQuang, m); } }
  }
  /** Điểm p nằm trên lỗ thủng của sàn (mảng mây vừa tan, hố giữa Đảo Latter) */
  trongHo(p) { return this.ho.some(q => q.mo && kc(q, p) < q.r); }
  ngoai(u) { return !u.vq && !(u.x > 100) && (Math.abs(u.x) > this.bien.w || Math.abs(u.z) > this.bien.h || (this.ho.length > 0 && this.trongHo(u)) || (this.mam !== null && hyp(u.x, u.z) > this.mam.r)) && !(this.lap.length && this.trenLap(u)); }
  // ---------- sàn tạm lấp vực (Mira dạng ⭐) ----------
  /** Lấp vực: o = {v: vật giữ sàn, r} là vòng, {v, doan, nua} là dải, {v, toan} là cả sân; phe: chỉ phe đó đi được. Vật mất thì sàn mất */
  lapVuc(o) { this.lap.push(o); return o; }
  bienLap() { return { w: this.san.w / 2 + 2.5, h: this.san.h / 2 + 2.5 }; }
  trenLap(p, le = 0) {
    for (const o of this.lap) { if (o.v.het || (o.phe !== undefined && p.phe !== undefined && o.phe !== p.phe)) continue; if (o.toan) { const B = this.bienLap(); if (Math.abs(p.x) <= B.w && Math.abs(p.z) <= B.h) return true; } else if ((o.doan ? xaDoan(p, ...o.doan) : kc(p, o.v)) <= (o.doan ? o.nua : o.v.r) - le) return true; }
    return false;
  }
  /** Chỗ đứng được gần (x, z) nhất: trên sàn thật hoặc trên sàn tạm */
  mepLap(x, z, W, H, phe) {
    let q = { x: kep(x, -W, W), z: kep(z, -H, H) }, m = hyp(q.x - x, q.z - z); const xet = p => { const k = hyp(p.x - x, p.z - z); if (k < m) { m = k; q = p; } };
    for (const o of this.lap) { if (o.v.het || (o.phe !== undefined && phe !== undefined && o.phe !== phe)) continue; if (o.toan) { const B = this.bienLap(); xet({ x: kep(x, -B.w, B.w), z: kep(z, -B.h, B.h) }); continue; }
      const D = o.doan, R = (D ? o.nua : o.v.r) - 0.02; let c = o.v; if (D) { const dx = D[2] - D[0], dz = D[3] - D[1], s = kep(((x - D[0]) * dx + (z - D[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); c = { x: D[0] + dx * s, z: D[1] + dz * s }; } const k = hyp(x - c.x, z - c.z) || 1; xet({ x: c.x + (x - c.x) / k * Math.min(k, R), z: c.z + (z - c.z) / k * Math.min(k, R) }); }
    return q;
  }
  /** Sàn tạm vừa tan: ai còn đứng trên đó thì về mép an toàn gần nhất, không chết */
  donLap() { const con = this.lap.filter(o => !o.v.het); if (con.length === this.lap.length) return; this.lap = con; for (const u of this.tuong) if (u.mau > 0 && !u.bay && !u.bat && !(u.vang > 0) && this.ngoai(u)) { const x = u.x, z = u.z, v = this.chamVat(u); if (v) { u.x = u.x0 = v.x; u.z = u.z0 = v.z; this.bao('veMep', { u: u.ben, x, z, x1: u.x, z1: u.z }); } } }
  /** Bật bổng về phía giữa sân, không bị đẩy trong lúc bay */
  bat(u, quang, may = null) { this.ngat(u, 'bat'); u.bay = null; const l = hyp(u.x, u.z) || 1, q = Math.min(l, quang); u.bat = { dx: -u.x / l, dz: -u.z / l, q, t: 0 }; this.bao('bat', { u: u.ben, may: !!may, giay: LUAT.mayGiay }); }
  rotDai(u) {
    if (this.rieng?.m.ho?.cuuRot(u)) return;                                                               // Giếng gió của Đảo Latter đang thổi
    if (MA[u.id]?.rot?.(this, u)) return;                                                                 // Xích Níu của Khan
    if (u.vo?.rot) { const v = u.vo; u.bay = null; u.vo = null; v.no(this, u, true); return this.bat(u, 4); }      // robot rớt thay, người lái bật ngược lên
    if (u.batTu || u.tap?.khongChet) { const x = u.x, z = u.z; u.bay = null; u.x = u.x0 = 0; u.z = u.z0 = 0; if (u.tap) this.bao('veMep', { u: u.ben, x, z, x1: 0, z1: 0 }); return; }
    u.mau = 0; u.rot = { dx: u.bay?.dx || 0, dz: u.bay?.dz || 0 }; u.bay = null; this.bao('rotDai', { u: u.ben });      // bất tử cũng không cứu được
  }

  /** Khóa mục tiêu của người chơi: v là số bên của địch, -1 là bỏ khóa. Gửi lại nhiều lần cũng không sao */
  datKhoa(u, v) { const d = this.tuong[v]; if (v >= 0 ? !d || !((v - u.ben) % 2) || d.mau <= 0 || u.nhamKhoa?.d === v : !u.nhamKhoa) return; u.nhamKhoa = v >= 0 ? { d: v, khuat: 0 } : null; if (this.nhieu) this.chonMuc(u); this.bao('khoaDich', { u: u.ben, d: v }); }
  /** Tự bỏ khóa khi địch chết, khuất quá 2 giây hoặc xa quá 14 đv; máy cầm lại tướng thì cũng bỏ */
  soatKhoa(u) { const K = u.nhamKhoa, d = this.tuong[K.d]; K.khuat = this.thay(u, d) ? 0 : K.khuat + DT; if (!u.nguoi || d.mau <= 0 || d.trong || K.khuat > LUAT.khoaKhuat || kc(u, d) > LUAT.khoaXa) this.datKhoa(u, -1); }
  /** Địch đang bị khóa mà vẫn thấy được, không thì null */
  biKhoa(u) { const d = u.nhamKhoa && this.tuong[u.nhamKhoa.d]; return d && d.mau > 0 && !(d.vang > 0) && this.thay(u, d) ? d : null; }
  capNhat(u, y) {
    if (y.khoaDich !== undefined) this.datKhoa(u, y.khoaDich); if (u.nhamKhoa) this.soatKhoa(u);
    if (y.xa !== undefined && u.nguoi) u.ngamXa = y.xa;
    if (u.mau <= 0) { u.vx = u.vz = 0; return; }
    if (u.phanQ) { const P = u.phanQ; u.vx = u.vz = 0; u.gay = u.bay = null; u.choang = Math.max(u.choang, 0.1); if ((P.t -= DT) <= 0) { u.phanQ = null; u.khien = []; u.choang = 0; this.satThuong(P.tu === u ? null : P.tu, u, u.mau * 4 + 30, 'chuan', { chieu: 'phanQuyet', xuyenKhien: true }); } return; }      // bị Vương Quốc phán quyết: quỳ xuống rồi chết
    const EP = MA[u.id]?.ep; if (EP) y = EP(this, u, y) || y;                                             // tướng tự giành lái (Khan mất kiểm soát, đang bị xích kéo)
    if (u.hoangS) { const H = u.hoangS; if (this.t >= H.het || H.tu.mau <= 0) { u.hoangS = null; this.bao('hetHoang', { u: u.ben }); } else { const g = goc(H.tu, u); y = { mx: Math.sin(g), mz: Math.cos(g), ngam: g, tb: y.tb && !!u.tb?.khiChoang, tb2: y.tb2 && !!u.tb2?.khiChoang, phep: y.phep && !!u.phep?.khiChoang, phep2: y.phep2 && !!u.phep2?.khiChoang }; u.cam = Math.max(u.cam, 2 * DT); } }      // hoảng sợ: tự bỏ chạy ra xa kẻ dọa, chỉ dùng được đồ gỡ khống chế
    if (u.trongBung?.u.mau <= 0) { u.trongBung = null; u.vang = u.choang = 0; }                          // kẻ nuốt mình đã gục
    if (u.kPhep?.length && u.kPhep.some(o => o.het <= this.t)) u.kPhep = u.kPhep.filter(o => o.het > this.t);
    this.chu = u; if (u.kk) { const K = u.kk; if (this.t >= K.het || K.tu.mau <= 0 || kc(u, K.tu) > 6 + u.r) { u.kk = null; this.bao('hetKhieu', { u: u.ben }); } else u.cam = Math.max(u.cam, 2 * DT); }                                   // đang bị khiêu khích: khóa chiêu, chỉ đánh thường được vào kẻ khiêu khích
    u.mana = Math.min(u.manaMax, u.mana + (u.gt.chiso.hoiNL ?? (u.gt.nl ? LUAT.manaHoi : (u.gt.chiso.hoiManaPt || LUAT.manaHoiPt) * u.manaMax)) * DT);
    for (const k in u.hoi) u.hoi[k] = Math.max(0, u.hoi[k] - DT);
    for (const k of ['choang', 'cam', 'truVung', 'hoiTuong', 'no', 'khoaMau', 'hoaVang', 'neo', 'mienKC', 'kiet', 'mienST', 'hoiKhuat', 'hoiChienY', 'tung', 'vang', 'tang', 'troi', 'mu', 'mienCung', 'camLuot']) u[k] = Math.max(0, u[k] - DT);
    if (u.ghiNo !== null && !(u.khoaMau > 0)) this.phanPhan(u);
    for (const k in u.lai) if ((u.lai[k].t -= DT) <= 0) delete u.lai[k];
    for (const k in u.luot) { const L = u.luot[k]; if (L.n < L.max && u.capC[k] > 0 && (L.t -= DT * (L.nhanh || 1)) <= 0) { L.n++; if (L.n < L.max) L.t += this.hoiCua(u, k); } L.nghi = Math.max(0, L.nghi - DT); u.hoi[k] = L.n > 0 ? L.nghi : L.t; }
    for (const k of ['cham', 'nhanh']) if (u[k].length) { for (const o of u[k]) o.t -= DT; u[k] = u[k].filter(o => o.t > 0); }
    if (u.khien.length) { for (const k of u.khien) if ((k.t -= DT) <= 0 && k.v > 0) k.khiHet?.(this, u, k); u.khien = u.khien.filter(k => k.t > 0 && k.v > 0); }
    if (u.dangHo !== u.khien.some(k => k.ho)) { u.dangHo = !u.dangHo; u.cs.khangHU += u.dangHo ? 0.2 : -0.2; }                 // Áo Choàng Hộ Giới
    for (const k of ['giamHoi', 'giamGiap', 'toiMat', 'giamKhien', 'khoaTD']) if (u[k] && (u[k].t -= DT) <= 0) u[k] = null;
    for (const k in u.dots) { const o = u.dots[k]; if (!o) continue; o.t -= DT; if ((o.dem += DT) >= 0.5 - 1e-9) { o.dem -= 0.5; this.satThuong(this.tuong[o.tu], u, o.st / 2, o.loai, { chieu: 'dot' }); } if (o.t <= 1e-9) delete u.dots[k]; }
    if (u.mau <= 0) return; if (!u.gay) { u.xuyen = false; if (!u.bay) u.cao = 0; } if (!(u.vang > 0)) u.hienV = false;
    for (const m of u.mon) m.buoc?.(this, u, DT);
    if (y.chieu && !u.trongBung && (y.chieu === u.gt.thoat || u.gt.chieu[y.chieu]?.khiKC) && (u.choang > 0 || u.bay) && this.dungDuoc(u, y.chieu)) { u.choang = 0; u.bay = null; this.batDauChieu(u, y.chieu, u.gt.chieu[y.chieu], y); }      // chiêu thoát thân dùng được cả khi bị khống chế
    if (y.lk) this.dungLienKet(u); if (y.phep) this.dungDo(u, 'phep', y); if (y.tb) this.dungDo(u, 'tb', y); if (y.phep2) this.dungDo(u, 'phep2', y); if (y.tb2) this.dungDo(u, 'tb2', y);
    if (u.hoaVang > 0) { u.vx = u.vz = 0; return; }
    if (u.bat) { const b = u.bat; b.t += DT; const G = b.giay || LUAT.mayGiay, s = b.q * DT / G; this.nhich(u, b.dx * s, b.dz * s); u.vx = u.vz = 0; if (b.t >= G) { u.bat = null; this.bao('dungBay', { u: u.ben }); } return; }
    if (u.bay) return this.capNhatBay(u);
    if (u.choang > 0) { u.vx = u.vz = 0; return; }
    if (u.gay) this.chayDong(u, y);
    if (u.gay && y.chieu && this.noiDuoc(u, y.chieu)) u.gay = null;
    if (!u.gay && !u.bay) this.raLenh(u, y);
    this.diChuyen(u, y);
  }

  // ---------- di chuyển ----------
  diChuyen(u, y) {
    let mx = y.mx || 0, mz = y.mz || 0; const l = hyp(mx, mz);
    let toc = this.tocChay(u, mx, mz);
    const g = u.gay;
    if (g) {
      if (g.ten === 'danh') { if (g.t < g.tung) toc *= u.gt.danh.di || 0; }
      else if (g.pha === 'gio') toc *= 1 - g.c.chamKhiGio;
      else if (g.pha === 'tich') toc *= 1 - g.c.cham;
      else if (g.c.kieu !== 'xoay') toc *= g.c.di || 0;
    }
    if (u.troi > 0) toc = 0;
    if (l < 0.01 || !toc) { u.vx = u.vz = 0; return; }
    if (l > 1) { mx /= l; mz /= l; }
    u.vx = mx * toc; u.vz = mz * toc;
    this.nhich(u, u.vx * DT, u.vz * DT);
    if (!g || g.c?.kieu === 'xoay' || g.c?.xoayTheoChan || (g.ten === 'danh' && g.t >= g.tung)) u.g = xoayToi(u.g, Math.atan2(mx, mz), 14 * DT);
  }
  tocChay(u, mx, mz) {
    let k = 1; for (const o of u.nhanh) if (!(u.banTron > this.t) || o.m < 0) k += o.m;                  // đứng trong Bàn Tròn của Arthur: mọi phần tăng tốc tạm thời không có tác dụng
    if (u.gt.noiTai.nhanhLui && (mx || mz)) { const d = this.dich(u), l = hyp(mx, mz) * (kc(u, d) || 1); k += (mx * (u.x - d.x) + mz * (u.z - d.z)) / l > 0.3 ? u.gt.noiTai.nhanhLui : u.gt.noiTai.nhanh || 0; }   // chạy ra xa địch
    if (u.n.xungKich && (mx || mz)) { const d = this.dich(u); if ((mx * (d.x - u.x) + mz * (d.z - u.z)) / (hyp(mx, mz) * (kc(u, d) || 1)) > 0.3) k += 0.2; }
    if (u.hanhQuan > this.t) k += LUAT.hqNhanh;                                                      // Hành Quân: lâu không giao tranh, không thấy địch
    return u.cs.tocChay * k * (1 - Math.max(u.suy?.het > this.t ? LUAT.suyCham : 0, ...u.cham.map(o => o.m)) * (1 - (u.gt.noiTai.giamCham || 0)));                             // nhiều làm chậm thì lấy cái mạnh nhất
  }
  lamCham(u, m, t) { if (u.mau <= 0 || this.mien(u) || (u.noiGhe && t <= 0.35)) return;               // noiGhe: ghế của Belphegor bay trên sàn, vùng nằm dưới đất (rải chậm từng nhịp ngắn) không làm chậm được
    t *= 1 - u.cs.khangHU; u.cham.push({ m, t }); this.bao('cham', { u: u.ben, m, giay: t }); }
  /** Không nhận khống chế lúc này: vừa chặn bằng Khiên Phù Thủy, đang hóa vàng, hoặc vừa Thanh Tẩy */
  mien(u) { return !!u.hopKin || u.chanLuc === this.t || u.vang > 0 || u.hoaVang > 0 || u.mienKC > 0; }

  // ---------- đồ, phép bổ trợ ----------
  /** Nút Liên Kết (Olivia): đang có thứ để bấm thì chiếm chỗ nút trang bị. Vật có lk(tr, v, u) → được bấm không, dungLK(tr, v, u) → làm gì */
  lienKet(u) { if (u.mau <= 0 || u.trongBung) return null; for (const v of this.vat) if (v.lk && !v.het && v.lk(this, v, u)) return v; return null; }
  dungLienKet(u) { const v = u.choang > 0 || u.hoaVang > 0 ? null : this.lienKet(u); if (!v) return false; v.dungLK(this, v, u); return true; }
  /** loai: 'phep' hoặc 'tb'. Hướng dùng: y.huongDo, rồi hướng ngắm, rồi hướng đang chạy. */
  duocDo(u, loai) { const P = u[loai]; if (P && loai === 'tb' && this.lienKet(u)) return null; return P && u.hoi[loai] <= 0 && u.mau > 0 && !u.hoaVang && (!u.bay || P.khiBay) && (!u.choang || P.khiChoang) ? P : null; }
  dungDo(u, loai, y) {
    u.quaMep = false;                                       // đang bay ra ngoài mà bấm phép thì được tính là còn trên sàn
    const P = this.duocDo(u, loai); if (!P) return false;
    const g = y.huongDo ?? y.ngam ?? (y.mx || y.mz ? Math.atan2(y.mx || 0, y.mz || 0) : u.g), x = u.x, z = u.z;
    if (P.dung(this, u, this.dich(u), g) === false) return false; if (loai === 'phep' || loai === 'phep2') u.phepCuoi = { id: P.id, t: this.t };
    u.hoi[loai] = P.hoi; u.nghi = 0; this.bao('dungDo', { u: u.ben, loai, id: P.id, huong: g, x, z }); return true;
  }
  /** Lướt tức thời. xuyen: bay qua cột (Tốc Biến), không thì dừng ở vật cản. */
  luot(u, g, dai, xuyen = false) {
    if (u.trongHo > this.t) dai *= 0.6;                        // đang ở trong Hố Đen
    u.vuot = this.t + 1e-6;
    const x = u.x, z = u.z, s = Math.sin(g), c = Math.cos(g);
    if (xuyen) this.nhich(u, s * dai, c * dai); else for (let i = 0; i < dai; i += 0.1) { const v = this.nhich(u, s * 0.1, c * 0.1); if (v && -(s * v.nx + c * v.nz) > 0.7) break; }
    u.vuot = 0; if (this.san.tuong) this.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; this.bao('luot', { u: u.ben, x, z, x1: u.x, z1: u.z, xuyen }); this.vuaLuot(u);
  }
  /** Khiên mới. mon: từ trang bị hay phép bổ trợ, Chuông Ban Mai và Gương Trả Lễ không tính */
  taoKhien(u, v, t, mon = false) {
    if (u.camKhien > this.t) v = 0; const s = this.nguonHo(u); if (v) { this.lu(u, s); if (s.n.chenThanh) v *= 1.18; if (!mon) v += this.banMai(s, u); }
    const k = { v: this.heKhien(u, v * (1 + u.cs.nhanHoi)), t }; u.khien.push(k); if (k.v) { if (s.n.aoHoGioi) k.ho = true; if (!mon) this.tichGuong(s, k.v); this.bao('khien', { u: u.ben, v: k.v }); } return k;
  }
  tongKhien(u) { let s = 0; for (const k of u.khien) if (k.t > 0) s += k.v; return s; }
  /** Khiên thật nhận được sau Phá Khiên, luật giây 75 và trần nửa máu */
  heKhien(u, v) { return Math.max(0, Math.min(v * (1 - this.catKhien(u)) * (this.t > this.L.dietTu && !this.sanYen ? LUAT.dietHoi : 1), LUAT.tranKhien * u.mauMax - this.tongKhien(u))); }
  /** Khiên góp dần dưới một cái tên (hút máu dư, hồi máu dư), không quá `tran` */
  gopKhien(u, ten, v, tran, giay, them) {
    if (u.camKhien > this.t || !(v > 0)) return null; let k = u.khien.find(k => k.ten === ten); if (!k) { k = { v: 0, t: giay, ten, ...them }; u.khien.push(k); this.bao('khien', { u: u.ben, v }); }
    k.v += Math.min(this.heKhien(u, v), Math.max(0, tran - k.v)); k.t = giay; return k;
  }
  /** Phần khiên mới bị cắt: Phá Khiên và Dấu Tà Ma lấy mức cao hơn, Diệt Quỷ của Helsa cộng thêm vào */
  catKhien(u) { return Math.min(1, Math.max(u.phaK > this.t ? LUAT.phaKhien : 0, u.giamKhien?.m || 0) + (u.dietQ?.het > this.t ? u.dietQ.cat : 0)); }
  giamTaoKhien(u, m, t) { const c = u.giamKhien; if (c?.t > 0 && c.m > m) return; u.giamKhien = { m, t: c?.t > 0 && c.m === m ? Math.max(c.t, t) : t }; }
  /** Phần hồi máu bị cắt: các nguồn lấy mức cao nhất (trần 60%), Diệt Quỷ cộng thêm vào */
  catHoi(u) { const m = u.giamHoi?.m || 0; return Math.min(1, m + (u.dietQ?.het > this.t ? u.dietQ.cat : 0)); }
  /** Khóa máu tối đa: phần bị khóa thì mất rồi không hồi lại được, máu đang có không bị trừ. Cộng dồn tới `tran`, trúng lại thì tính giờ lại */
  khoaToiDa(u, m, t, tran) { if (u.mau <= 0) return 0; const c = u.khoaTD; u.khoaTD = { m: Math.min(tran, (c?.t > 0 ? c.m : 0) + m), t }; return u.khoaTD.m; }
  khoaMax(u) { return (u.khoaTD?.m || 0) + (u.dietQ?.het > this.t ? u.dietQ.khoa : 0); }
  /** Phá Khiên: khiên mới nhận ít đi 35%, sát thương lên khiên đang có tăng 35% */
  phaKhien(d, t) { if (d.mau > 0) d.phaK = Math.max(d.phaK, this.t + t); }
  banMai(s, u) { if (!s.n.chuongBanMai || this.t < (u.nho.banMai || 0)) return 0; u.nho.banMai = this.t + 4; return 0.03 * u.mauMax; }
  tichGuong(s, v) { if (s.n.guongTraLe) s.nho.guongTL = Math.min(80 + 14 * s.cap, (s.nho.guongTL || 0) + 0.25 * v); }
  /** im: true = tự hồi, hút máu, không kích đồ hỗ trợ; 'chieu' = chiêu hồi từng nhịp, có kích đồ nhưng không hiện số. Trả về phần dư */
  hoiMau(u, v, im = false, mon = false) {
    if (u.mau <= 0 || u.tanHon) return 0; const s = this.nguonHo(u), chieu = !im || im === 'chieu'; if (chieu) { this.lu(u, s); if (s.n.chenThanh) v *= 1.18; if (!mon) v += this.banMai(s, u); }
    v *= (1 + u.cs.nhanHoi) * (u.heHoi ?? 1) * (this.t > this.L.dietTu && !this.sanYen ? LUAT.dietHoi : 1); const mat = v * this.catHoi(u); v -= mat;
    const khoa = this.khoaMax(u), h = Math.max(0, Math.min(v, u.mauMax * (1 - khoa) - u.mau)); if (khoa) v = h; u.mau += h; if (!im && h >= 1) this.bao('hoi', { u: u.ben, v: h });
    if (mat > 0 && !this.dangHut) { const H = u.hutMach; if (H?.het > this.t && H.tu.mau > 0) { this.dangHut = true; this.hoiMau(H.tu, 0.3 * mat, true); this.dangHut = false; } if (u.dichHach?.het > this.t) u.dichHach.no += 0.25 * h; }      // Răng Hút Mạch, Đèn Dịch Hạch
    if (chieu && !mon && h > 0) this.tichGuong(s, h); if (v > h) for (const m of s.mon) m.hoiThua?.(this, s, u, v - h, chieu); return v - h;
  }
  /** Ai đang gây ra việc hồi máu, tạo khiên cho u: chính nó hoặc đồng đội đang tới lượt */
  nguonHo(u) { const c = this.chu; return c && c.phe === u.phe ? c : u; }
  /** Lư Hương: người được hồi máu hoặc tạo khiên đánh nhanh hơn, đòn đánh thêm chút phép */
  lu(u, s) { if (!s.n.luHuong) return; u.lu = { st: 15 + 2 * s.cap, het: this.t + 4 }; this.tangTocDanh(u, 'luHuong', 0.2, 4); }
  /** Giảm hồi máu: không cộng dồn, lấy mức cao nhất */
  giamHoiMau(u, m, t) { if (m < 1) m = Math.min(m, LUAT.tranGiamHoi); const c = u.giamHoi; if (c?.t > 0 && c.m > m) return; u.giamHoi = { m, t: c?.t > 0 && c.m === m ? Math.max(c.t, t) : t }; }
  /** Tốc đánh tăng tạm (mỗi nguồn một tên, cộng nhau) và giảm tạm (lấy mức mạnh nhất) */
  tangTocDanh(u, ten, m, t) { u.nhanhDanh[ten] = { m, het: this.t + t }; }
  chamTocDanh(u, m, t) { if (u.mau <= 0 || this.mien(u)) return; const c = u.chamDanh; u.chamDanh = { m: c?.het > this.t ? Math.max(c.m, m) : m, het: this.t + t }; }
  heDanh(u) { let k = 1; for (const o in u.nhanhDanh) if (u.nhanhDanh[o].het > this.t) if (!(u.banTron > this.t) || u.nhanhDanh[o].m < 0) k += u.nhanhDanh[o].m; return u.chamDanh?.het > this.t ? k * (1 - u.chamDanh.m) : k; }
  /** Bớt phần trăm giáp, kháng phép trong t giây; mỗi nguồn một tên */
  giamThu(u, ten, giap, khang, t) { u.thuGiam[ten] = { giap, khang, het: this.t + t }; }
  beThu(u, k) { let s = 0; for (const o in u.thuGiam) if (u.thuGiam[o].het > this.t) s += u.thuGiam[o][k]; return Math.max(0.3, 1 - s); }
  themMauMax(u, v) { u.mauMax += v; u.mau += v; }
  /** Vừa lướt, dịch chuyển hoặc hiện hình */
  vuaLuot(u) { for (const m of u.mon) m.vuaLuot?.(this, u); napDonKe(this, u); }
  /** Chuông Phán Xử: kẻ bị khống chế nhận thêm sát thương */
  phan(u, tu) { if (tu && tu.phe !== u.phe && tu.n.chuongPhanXu) u.phanXu = this.t + 3; }
  /** Sát thương theo thời gian: st mỗi giây, nhịp nửa giây. Cùng nguồn thì làm mới, không cộng dồn. */
  dot(u, d, ten, st, t, loai) { d.dots[ten] = { tu: u.ben, st, t, loai, dem: d.dots[ten]?.dem || 0 }; }
  /** Trói chân: không đi, không lướt được. Hất tung: như choáng nhưng không giảm theo kháng hiệu ứng. Mù: đánh thường trượt */
  /** Chạm Ngọc của Mira: chặn trọn khống chế kế tiếp */
  /** Khiên Phép: mỗi tên một lớp, giữ tới giây `het`. vo(tr, u, kẻ phá): việc làm lúc vỡ */
  khienPhep(u, ten, het = Infinity, vo) { u.kPhep = (u.kPhep || []).filter(o => o.ten !== ten && o.het > this.t); u.kPhep.push({ ten, het, vo }); this.bao('coPhep', { u: u.ben }); }
  voPhep(u, tu, m) { const L = u.kPhep; if (!L?.length) return false; let o = L[0]; for (const q of L) if (q.het < o.het) o = q; u.kPhep = L.filter(q => q !== o); u.phepMa = m; u.phepT = this.t + 0.5; this.bao('chanChieu', { u: u.ben, phep: true }); o.vo?.(this, u, tu); return true; }
  chanMot(u) { const K = this.chu; if (u.kPhep?.length && K && (K.phe ?? K.ben) !== (u.phe ?? u.ben) && K.gay && K.gay.ten !== 'danh' && this.voPhep(u, K, K.soChieu)) { u.chanLuc = this.t; return true; } if (!(u.chanKC > this.t)) return false; u.chanKC = 0; u.mienKC = Math.max(u.mienKC, 0.35); this.bao('chanKC', { u: u.ben }); return true; }
  troiChan(u, t) { if (this.chu?.anC && this.chu.phe !== u.phe) this.trungAn(this.chu); if (u.mau <= 0 || u.mienCung > 0 || this.mien(u) || this.chanMot(u)) return; u.ccTu = this.chu?.ben; this.phan(u, this.chu); u.troi = Math.max(u.troi, t * this.heKC(u)); this.bao('troi', { u: u.ben, giay: u.troi }); }
  /** Thời gian khống chế còn lại mấy phần. giamKC: Boran đủ 100 Nộ, không tính làm chậm */
  heKC(u) { return (1 - u.cs.khangHU) * (1 - (u.giamKC || 0)); }
  hatTung(u, t) { if (u.mau <= 0 || u.neo > 0 || u.khongDay || u.vungLuc > this.t || u.mienCung > 0 || u.vo?.nang || this.mien(u)) return; t *= 1 - (u.giamKC || 0); this.choang(u, t / this.heKC(u)); u.tung = t; u.tungLau = t; }
  lamMu(u, t) { if (u.mau > 0 && !this.mien(u)) { u.mu = Math.max(u.mu, t * (1 - u.cs.khangHU)); this.bao('mu', { u: u.ben, giay: t }); } }
  anThan(u, t) { if (u.loLuc > this.t) return; if (!(u.tang > 0)) u.anC = null; u.tang = t; this.bao('anThan', { u: u.ben, giay: t }); }
  /** Soi: trong t giây không tàng hình được */
  soi(u, t) { u.loLuc = Math.max(u.loLuc || 0, this.t + t); if (u.tang > 0) this.hienHinh(u); }
  /** Chiêu tung ra từ trong tàng hình: chỉ khi trúng tướng địch mới hiện hình, trượt thì vẫn ẩn. u.anC là các ô chiêu đang chờ trúng */
  trungAn(u, k) { if (u?.tang > 0 && u.anC && (k === undefined || u.anC[k])) { u.anC = null; this.hienHinh(u); } }
  /** Cuối hiệp không ai trốn được nữa: ai cũng lộ, và cứ vài giây lại soi một lần kẻ tàng hình */
  lanhMat() {
    if (this.sanYen || !this.san.mon || this.cois.length || this.t < LUAT.lanhMat) return; if (this.lanhT === undefined) { this.lanhT = this.t; this.bao('lanhMat', {}); } const soi = this.t >= this.lanhT; if (soi) this.lanhT = this.t + LUAT.lanhMoi;
    for (const u of this.tuong) if (u.mau > 0) { u.loRo = Math.max(u.loRo || 0, this.t + 0.2); if (soi) this.soi(u, LUAT.lanhGiay); }
  }
  hienHinh(u) { if (u.tang > 0) { u.tang = 0; u.anC = null; u.hienLuc = this.t; this.bao('hienHinh', { u: u.ben }); this.vuaLuot(u); } }
  /** u có nhìn thấy d không: tàng hình thì phải đứng dưới 2 đv mới thấy bóng */
  /** Thấy đủ để ném bùa vào: Lan (Linh Cảm) làm hiện bóng mờ kẻ tàng hình gần mình cho cả đội, nhưng chưa đánh thường được */
  thayMo(u, d) { return this.thay(u, d) || (d.tang > 0 && [u, ...this.bans(u)].some(b => b.mau > 0 && MA[b.id]?.linhCam?.(this, b, d))); }
  thay(u, d) { if (this.cois.length && !this.cungCoi(u, d)) return false; const k = kc(u, d), S = this.suong; return !(u.toiMat?.t > 0 && k > u.toiMat.k) && (!(d.tang > 0) || k < (d.tangGan || 2) || (!!S && !!d.tangGan && S.soi(u.phe, d))) && !(this.san.bui && this.nup(u, d)) && (!S || S.ro(u, d)); }
  /** d đang nấp trong bụi mà phe u không ai thấy: đứng cùng bụi, tới gần 2,2 đv, hoặc d vừa đánh, vừa trúng đòn trong 1 giây thì lộ */
  nup(u, d) {
    if (d.ben === undefined || d.loRo > this.t || this.t - Math.max(d.raLuc ?? -9, d.biDanhLuc ?? -9) < 1) return false; const b = this.trongBui(d); if (!b || (this.suong && this.suong.soi(u.phe ?? (u.u ?? 0) % 2, d))) return false;
    const thay = q => kc(q, d) < 2.2 || kc(q, b) < b.r; return !thay(u) && !(u.ben !== undefined && this.bans(u).some(thay));
  }
  trongBui(d) { return this.san.bui?.find(b => kc(b, d) < b.r) || null; }
  /** Mép sân ở phía điểm p là tường (true) hay vực (false) */
  coTuong(p) { const v = this.san.vuc; return !v || (v === 'nua' ? p.z < 0 : v === 'doc' && this.tuongDau() && this.bien.w - Math.abs(p.x) < this.bien.h - Math.abs(p.z)); }
  /** Sân 'doc': hai đầu trái phải còn là tường không (Con Tàu: nước tràn vào hai đầu rồi thì đầu tàu cũng là vực) */
  tuongDau() { return this.bien.w >= this.san.w / 2 - 0.01; }
  /** Che mắt: trong t giây chỉ thấy địch trong vòng k đv */
  cheMat(u, k, t) { if (this.mien(u)) return; const cu = u.toiMat; u.toiMat = { k: cu?.t > 0 ? Math.min(cu.k, k) : k, t: Math.max(cu?.t > 0 ? cu.t : 0, t) }; }
  /** Hoảng sợ: bỏ chạy ra xa u trong t giây, dừng ở mép vực. Là khống chế cứng. Trả về true nếu dính */
  hoangSo(u, d, t) { if (d.mau <= 0 || d.mienCung > 0 || this.mien(d) || this.chanMot(d)) return false; d.ccTu = u.ben; this.phan(d, u); t *= this.heKC(d); this.ngat(d, 'hoang'); d.hoangS = { tu: u, het: this.t + t }; this.bao('hoangSo', { u: d.ben, tu: u.ben, giay: t }); return true; }
  giaiKC(u) { u.hoangS = null; u.choang = u.cam = u.kiet = u.troi = u.mu = 0; u.cham = []; if (u.suy && !u.suy.tu) u.suy = null; u.chamDanh = null; u.kk = null; if (u.trongBung) u.trongBung.thoat = true; }
  /** Suy Yếu: gây ít hơn 25% sát thương, chậm 15%. Không cộng dồn, lấy thời gian dài hơn. tu: tự mình chịu thì thanh tẩy không xóa được */
  suyYeu(u, t, tu = false) { if (u.mau <= 0 || (!tu && this.mien(u))) return; if (!tu) t *= 1 - u.cs.khangHU; const c = u.suy?.het > this.t ? u.suy : null, het = Math.max(c?.het || 0, this.t + t); u.suy = { het, tu: tu || !!c?.tu, tong: het - this.t }; this.bao('suyYeu', { u: u.ben, giay: het - this.t }); }
  /** Trợ Lực: mỗi nguồn một tên, không cộng nhau, lấy mức cao nhất còn hạn */
  troLuc(u, ten, m, t) { (u.troLucs ??= {})[ten] = { m, het: this.t + t }; }
  troLucCua(u) { let k = 0; for (const o in u.troLucs) if (u.troLucs[o].het > this.t) k = Math.max(k, u.troLucs[o].m); return k; }
  /** Khiêu khích: d không ra chiêu được, chỉ đánh thường được vào u. Ra xa quá 6 đv thì hết, 8 giây mới dính lại */
  khieuKhich(u, d, t) { if (d.mau <= 0 || d.mienCung > 0 || this.mien(d) || this.t < (d.nho.kkNghi || 0)) return false; this.ngat(d, 'khieu'); d.kk = { tu: u, het: this.t + t * this.heKC(d) }; d.nho.kkNghi = this.t + 8; this.bao('khieu', { u: d.ben, tu: u.ben, giay: t }); return true; }
  /** Cộng giáp và kháng phép tạm: mỗi nguồn một tên */
  congThu(u, ten, v, t) { u.thuCong[ten] = { v, het: this.t + t }; }
  thuThem(u) { let s = u.dangHo ? 15 : 0; for (const o in u.thuCong) if (u.thuCong[o].het > this.t) s += u.thuCong[o].v; return s; }
  camLang(u, t) { if (u.mau > 0 && !(u.mienCung > 0) && !this.mien(u) && !this.chanMot(u)) u.cam = Math.max(u.cam, t * this.heKC(u)); }

  /** Đi bộ: chạm vật cản thì trượt theo, không bao giờ xuyên. */
  nhich(u, dx, dz) { u.x += dx; u.z += dz; const v = this.chamVat(u); if (v) { u.x = v.x; u.z = v.z; } return v; }
  /** Trả về chỗ đứng hợp lệ gần nhất và pháp tuyến, hoặc null nếu không chạm gì. */
  chamVat(u) {
    if (u.x > 100 && this.cois.length) { const V = this.coiTai(u); if (V) return this.chamCoi(u, V); }
    if (u.vq && !u.vq.cot) { const V = u.vq, k = kc(u, V), m = V.r - u.r; if (k <= m) return null; const nx = (V.x - u.x) / k, nz = (V.z - u.z) / k; return { x: V.x - nx * m, z: V.z - nz * m, nx, nz, vat: 'tuong', w: null }; }      // trong Vương Quốc của Antony: viền là tường, cột và vực biến mất
    const vuc = this.san.vuc, R = u.r, doc = vuc === 'doc', T = doc ? false : this.coTuong(u), TW = doc ? this.tuongDau() : T, W = this.bien.w - R * (TW ? 1 : 0.6), H = this.bien.h - R * (T ? 1 : 0.6), VAT = T ? 'tuong' : 'mep', VW = TW ? 'tuong' : 'mep';
    let { x, z } = u, nx = 0, nz = 0, vat = null, w = null;
    for (const c of u.bayLa ? [] : this.san.cot) {                         // bayLa: bay là là trên sàn, đi xuyên cột và tường (Mira dạng ⭐)
      if (c.w) continue;
      const dx = x - c.x, dz = z - c.z, d = hyp(dx, dz), m = c.r + R;
      if (d < m) { nx = d ? dx / d : 1; nz = d ? dz / d : 0; x = c.x + nx * m; z = c.z + nz * m; vat = 'cot'; }
    }
    for (const c of (!u.bayLa && this.san.tuong) || []) {                              // tường dài. Tường thấp: đang lướt, đang bay cao, đang được bệ bật thì qua được
      if (c.vo || (c.thap && (u.vuot > this.t || u.bat || u.cao > 0.3))) continue; const s = kep((x - c.x) * c.dx + (z - c.z) * c.dz, -c.nua, c.nua), qx = c.x + c.dx * s, qz = c.z + c.dz * s, d = hyp(x - qx, z - qz), m = c.day + R;
      if (d < m) { nx = d > 1e-6 ? (x - qx) / d : c.dz; nz = d > 1e-6 ? (z - qz) / d : -c.dx; x = qx + nx * m; z = qz + nz * m; vat = 'cot'; w = c; }
    }
    if (!u.bayLa) for (const { can: c, het } of this.can) {                          // tường dựng tạm: đoạn thẳng dài 2·nua dày day (Tường Kiếm) hoặc cục tròn (xác rắn). cua: phe được đi xuyên
      if (het || (c.cua !== undefined && (c.cua === u.ben || (this.nhieu && (c.cua - u.ben) % 2 === 0)))) continue; const s = c.nua ? kep((x - c.x) * c.dx + (z - c.z) * c.dz, -c.nua, c.nua) : 0, qx = c.x + (c.nua ? c.dx * s : 0), qz = c.z + (c.nua ? c.dz * s : 0), d = hyp(x - qx, z - qz), m = (c.day || c.r) + R;
      if (d < m) { nx = d > 1e-6 ? (x - qx) / d : c.dz || 1; nz = d > 1e-6 ? (z - qz) / d : -(c.dx || 0); x = qx + nx * m; z = qz + nz * m; vat = c.khongDap ? 'da' : 'can'; }          // khongDap: chỉ chắn đường, va vào không tính là đập tường (tảng đá của Arthur)
    }
    if (this.ho.length && !u.bayLa && !u.quaMep && !(u.vuot > this.t || u.bat || u.cao > 0.3)) for (const q of this.ho) { if (!q.mo) continue; const d = hyp(x - q.x, z - q.z), m = q.r + R * 0.6; if (d < m && !(this.lap.length && this.trenLap({ x, z, phe: u.phe }))) { nx = d > 1e-6 ? (x - q.x) / d : 1; nz = d > 1e-6 ? (z - q.z) / d : 0; x = q.x + nx * m; z = q.z + nz * m; vat = 'mep'; w = null; } }
    if (this.mam && !u.bayLa && !u.quaMep && !(u.vuot > this.t || u.bat || u.cao > 0.3)) { const k = hyp(x, z), m = this.mam.r - R * 0.6; if (k > m && !(this.lap.length && this.trenLap({ x, z, phe: u.phe }))) { nx = -x / k; nz = -z / k; x = -nx * m; z = -nz * m; vat = 'mep'; w = null; } }      // Vực Mực: chỉ còn bàn đá tròn giữa sân
    // lỗ thủng trên sàn: đi bộ thì dừng ở mép, lướt thì qua được
    if (this.hopV?.length) for (const V of this.hopV) {                               // hộp nhốt: ai có tên trong V.trong thì không ra được; V.mo: người ngoài vẫn bước vào được (Hộp Kín của Euclid)
      const px = x - V.x, pz = z - V.z; if (V.trong & 1 << u.ben) { const m = V.nua - R; if (Math.abs(px) > m) { nx = -Math.sign(px); nz = 0; x = V.x - nx * m; vat = 'tuong'; w = null; } if (Math.abs(pz) > m) { nx = 0; nz = -Math.sign(pz); z = V.z - nz * m; vat = 'tuong'; w = null; } }
      else if (!V.mo) { const m = V.nua + R + 0.12; if (Math.abs(px) < m && Math.abs(pz) < m) { if (Math.abs(px) > Math.abs(pz)) { nx = Math.sign(px) || 1; nz = 0; x = V.x + nx * m; } else { nx = 0; nz = Math.sign(pz) || 1; z = V.z + nz * m; } vat = 'can'; } }
    }
    if (u.vq) { const V = u.vq, k = hyp(V.x - x, V.z - z), m = V.r - R; if (k > m) { nx = (V.x - x) / k; nz = (V.z - z) / k; x = V.x - nx * m; z = V.z - nz * m; vat = 'tuong'; w = null; } if (vuc && !T) return vat && { x, z, nx, nz, vat, w }; }      // cot: Đấu Trường của Borg, dây là tường, cột vẫn còn, vực bên trong được che
    if (this.lap.length && vuc && !T && (Math.abs(x) > W || Math.abs(z) > H)) { if (this.trenLap({ x, z, phe: u.phe })) return vat && { x, z, nx, nz, vat, w }; if (!u.quaMep) { const q = this.mepLap(x, z, W, H, u.phe), k = hyp(q.x - x, q.z - z) || 1; return { x: q.x, z: q.z, nx: (q.x - x) / k, nz: (q.z - z) / k, vat: 'mep', w: null }; } }
    if (u.quaMep && doc && TW) { if (x < -W) { x = -W; nx = 1; nz = 0; vat = 'tuong'; w = null; } else if (x > W) { x = W; nx = -1; nz = 0; vat = 'tuong'; w = null; } }
    if (u.quaMep && (!T || Math.abs(x) > W + 0.3 || z < -H - 0.3)) return vat && { x, z, nx, nz, vat, w };      // đang bay ra ngoài vực. Sân nửa tường: phía có tường vẫn chặn, trừ khi đã ở ngoài mép
    if (x < -W) { x = -W; nx = 1; nz = 0; vat = VW; } else if (x > W) { x = W; nx = -1; nz = 0; vat = VW; }
    if (z < -H) { z = -H; nx = 0; nz = 1; vat = VAT; } else if (z > H) { z = H; nx = 0; nz = -1; vat = VAT; }
    return vat && { x, z, nx, nz, vat, w };
  }
  /** Vương Quốc Hoàng Kim nào đang chứa điểm p */
  trongVQ(p) { if (p.vq !== undefined) return p.vq?.cot ? null : p.vq; for (const v of this.vat) if (v.loai === 'vuongQuoc' && !v.het && kc(v, p) < v.r) return v; return null; }
  tachNhau() {
    const T = this.tuong; if (T.length === 2) return this.tach(T[0], T[1]);
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) if (T[i].mau > 0 && T[j].mau > 0) this.tach(T[i], T[j]);
  }
  tach(a, b) {
    const d = kc(a, b), m = a.r + b.r;
    if (d >= m || a.bay || b.bay || a.bat || b.bat || a.rot || b.rot || a.vang > 0 || b.vang > 0 || a.xuyen || b.xuyen) return;
    const nx = d ? (b.x - a.x) / d : 1, nz = d ? (b.z - a.z) / d : 0, s = (m - d) / 2;
    this.nhich(a, -nx * s, -nz * s); this.nhich(b, nx * s, nz * s);
  }
  /** Đường thẳng a→b có bị cột chắn không (rong: nửa bề rộng đường đi). */
  biChan(a, b, rong = 0.05) {
    if (this.coVQ && !(a.x > 100)) { const A = this.trongVQ(a), B = this.trongVQ(b); if (A !== B) return true; if (A) return false; }
    const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1;
    const qua = c => { const s = kep(((c.x - a.x) * dx + (c.z - a.z) * dz) / l2, 0, 1); return hyp(a.x + dx * s - c.x, a.z + dz * s - c.z) < c.r + rong; };
    for (const c of this.san.cot) if (!c.w && c !== b.laCot && qua(c)) return true; if (this.san.tuong) for (const w of this.san.tuong) if (!w.vo && !w.thap && chanDoan(w, a, b, rong)) return true; if (!this.can.length) return false;
    const ben = a.ben ?? a.u ?? (b.ben === undefined ? -1 : b.ben ^ 1);                       // tường dựng tạm có `chan` thì che đường bắn của bên kia
    return this.can.some(({ can: c, het, u }) => { if (het || !c.chan || (ben >= 0 && (u - ben) % 2 === 0)) return false; if (!c.nua) return qua(c); const w = q => [(q.x - c.x) * c.dx + (q.z - c.z) * c.dz, (q.x - c.x) * c.dz - (q.z - c.z) * c.dx], A = w(a), B = w(b); if (A[1] * B[1] >= 0) return false; const t = A[1] / (A[1] - B[1]); return Math.abs(A[0] + (B[0] - A[0]) * t) < c.nua + rong; });
  }

  // ---------- đẩy lùi, đập tường ----------
  day(u, huong, quang, nguon) { if (nguon?.anC && nguon.phe !== u.phe) this.trungAn(nguon);
    if (u.chanLuc === this.t || u.vang > 0 || u.hopKin) return;
    if (u.khongDay || u.vungLuc > this.t || u.bat || u.neo > 0 || u.hoaVang > 0 || u.mau <= 0) { this.bao('chanDay', { u: u.ben }); return; }
    let q = quang * (1 - Math.min(0.6, u.khangDay + (u.vo?.khangDay || 0)));
    if (u.truVung > 0) q *= LUAT.truVungGiam; if (this.rieng) q *= this.rieng.heDay(u, huong);
    if (quang >= 1 && this.vat.length && this.vat.some(v => v.tronTruot && (v.u - u.ben) % 2 && !v.het && xaDoan(u, ...v.doan) < v.nua + u.r * 0.4)) { q += 1; this.bao('truotBang', { u: u.ben, x: u.x, z: u.z }); }                  // đang đứng trên Đường Băng của Yuki: trượt xa thêm 1 đv
    if (q >= LUAT.truVungTu) u.truVung = LUAT.truVungGiay;
    this.ngat(u, 'day');
    u.bay = { dx: Math.sin(huong), dz: Math.cos(huong), q, di: 0, t: 0, dai: 0.16 + 0.08 * q, nguon };
    u.g = huong + Math.PI; u.vx = u.vz = 0;
    this.bao('day', { u: u.ben, q, huong, tu: nguon?.ben });
    for (const m of u.mon) m.biDay?.(this, u);
  }
  capNhatBay(u) {
    const b = u.bay; b.t += DT; if (b.cao) u.cao = b.t < b.dai ? b.cao * Math.sin(Math.PI * b.t / b.dai) : 0; u.quaMep = this.san.vuc && this.t >= LUAT.raoGiay && !this.lap.some(o => o.toan && !o.v.het);                      // hết rào sáng thì bay qua mép được
    const p = Math.min(1, b.t / b.dai), toi = b.q * (1 - (1 - p) * (1 - p));
    let con = toi - b.di;
    while (con > 1e-9) {
      const s = Math.min(0.08, con); con -= s;
      const x0 = u.x, z0 = u.z;
      u.x += b.dx * s; u.z += b.dz * s; b.di += s;
      if (this.doi2 && (b.nguon?.n.bongBida || b.dan) && !b.bida) { const e = this.tuong.find(e => e !== u && e.phe === u.phe && e.phe !== b.nguon.phe && e.mau > 0 && !(e.vang > 0) && kc(e, u) < e.r + u.r + 0.1); if (e) { b.bida = true; this.bao('bida', { u: u.ben, x: (u.x + e.x) / 2, z: (u.z + e.z) / 2 }); const s = b.dan ? 0.6 : 0.75; this.choang(u, s); this.choang(e, s); } }
      const v = this.chamVat(u);
      if (!v) continue;
      if (v.vat === 'mep') { u.x = v.x; u.z = v.z; u.bay = null; u.quaMep = false; this.bao('chamRao', { u: u.ben, x: v.x, z: v.z, nx: v.nx, nz: v.nz }); return; }
      const thang = -(b.dx * v.nx + b.dz * v.nz);
      u.x = v.x; u.z = v.z;
      if (v.vat === 'da') { if (thang > LUAT.gocTruot) { u.bay = null; u.quaMep = false; return this.bao('dungBay', { u: u.ben }); } continue; }
      if (thang > LUAT.gocTruot) {                   // đâm thẳng vào: đập tường
        b.di -= s - Math.min(s, hyp(u.x - x0, u.z - z0));
        const du = b.q - b.di; u.bay = null; u.quaMep = false; if (b.nguon !== u && b.nguon?.phe === u.phe) return this.bao('dungBay', { u: u.ben });      // bạn mình tung đi thì chạm tường không sao
        return this.dapTuong(u, v, du, b.nguon);
      }
    }
    if (p >= 1) { u.quaMep = false; if (this.ngoai(u)) return this.rotDai(u); u.bay = null; if (b.nguon?.n?.tuongVoHinh && b.q >= 2) return this.dapTuong(u, { nx: -b.dx, nz: -b.dz, vat: 'vohinh' }, 0, b.nguon); this.bao('dungBay', { u: u.ben }); }
  }
  dapTuong(u, v, du, nguon) { nguon ||= this.dich(u);
    const o = { u: u.ben, x: u.x - v.nx * u.r, z: u.z - v.nz * u.r, nx: v.nx, nz: v.nz, vat: v.vat, du, tu: nguon.ben };
    if (u.hoiTuong > 0) { this.bao('chamTuong', o); return; }
    u.hoiTuong = LUAT.hoiDapTuong;
    const c = Math.min(LUAT.choangToiDa, LUAT.choangTuong + LUAT.choangMoiDv * du);
    this.bao('dapTuong', { ...o, choang: c }); const nut = v.w?.nut && !v.w.vo; if (nut) this.dia.vo(v.w);                      // đập người xuyên thủng tường nứt
    this.choang(u, u.n.giayDinh ? c * 0.6 : c); this.phan(u, nguon); if (nguon.n.apChe && this.t - nguon.hucLuc < 0.8) this.camLang(u, 1.5);
    this.satThuong(nguon, u, (LUAT.satThuongTuong + LUAT.satThuongTuongCap * nguon.cap) * (nut ? DH.nutTuong : 1) * (this.rieng?.heDap(u, v) || 1), 'vl', { chieu: 'tuong', xuyenKhien: true });
    if (this.t - nguon.trungLuc < 0.8) for (const m of nguon.mon) m.dapTuong?.(this, nguon, u);
  }

  // ---------- sát thương, khống chế ----------
  satThuong(tu, u, luong, loai, { chieu, huong, xuyenKhien, chi = false, ma, boGiap = 0, boKhien = false, boSuy = false, khienHe = 1, cuoi = chieu === 's4', toiDa } = {}) {
    if (u.mau <= 0 || u.trongBung) return 0; if (u.hopKin) { u.chanLuc = this.t; u.hopKin(tu, luong, chieu); return 0; }                       // hopKin: đang ở trong hộp của Alice, không gì chạm tới được
    const laChieu = tu && chieu in tu.gt.chieu, phu = chieu === 'mon' || chieu === 'dot' || chieu === 'tb' || chieu === 'donPhep' || chieu === 'chia';
    if (u.vang > 0 && !['lua', 'dot', 'vo'].includes(chieu)) { u.chanLuc = this.t; return 0; }
    if (u.hoaVang > 0 || u.mienST > 0) { if (!phu) this.bao('mienST', { u: u.ben }); u.chanLuc = this.t; return 0; }
    if (chieu === 'danh' && tu && tu.phe !== u.phe && !(u.neLuc > 1e8)) for (const m of u.mon) if (m.neDanh?.(this, u, tu)) { u.chanLuc = this.t; return 0; }      // Né theo tỉ lệ (Lucy)
    if (u.gt.noiTai.neHoi && tu && tu.phe !== u.phe && (chieu === 'danh' || laChieu) && this.t >= (u.neLuc || 0) && (chieu === 'danh' || (luong >= 0.012 * u.mauMax && !gayKC(tu, chieu, 1)))) {      // Phong Thái Tinh Linh của Elara: né trọn một đòn, trừ chiêu có khống chế; nhịp nhỏ của vùng, cháy thì bỏ qua
      u.neLuc = this.t + u.gt.noiTai.neHoi; u.chanLuc = this.t; if (u.n.laRoi) u.nhanh.push({ m: 0.25, t: 1.5 }); this.bao('neDon', { u: u.ben, huong: huong ?? goc(tu, u) }); for (const m of u.mon) m.ne?.(this, u, tu); return 0;
    }
    if (laChieu && (u.n.khienPhuThuy || u.n.aoChoangDem)) {  // Khiên Phù Thủy, Áo Choàng Đêm: chặn trọn một lần ra chiêu, kể cả khống chế đi kèm
      const m = ma ?? tu.soChieu, n = u.nho; if (u.phuMa !== m) { if (u.n.khienPhuThuy && this.t >= (n.phu || 0)) { u.phuMa = m; n.phu = this.t + 25; } else if (u.n.aoChoangDem && this.t >= (n.phuD || 0)) { u.phuMa = m; n.phuD = this.t + 30; } }
      if (u.phuMa === m) { u.chanLuc = this.t; this.bao('chanChieu', { u: u.ben }); return 0; }
    }
    if (laChieu && (u.kPhep?.length || u.phepT > this.t)) {                                // Khiên Phép: chặn trọn một lần ra chiêu, chiêu cuối thì chỉ bớt nửa sát thương
      const m = ma ?? tu.soChieu; if ((u.phepMa === m && this.t < u.phepT) || this.voPhep(u, tu, m)) { u.chanLuc = this.t; if (!cuoi) return 0; luong *= 0.5; }
    }
    if (tu) {
      if (laChieu && tu.tang > 0 && tu.phe !== u.phe) this.trungAn(tu, chieu);
      if (tu.khach) luong *= tu.khach.st; (u.biTu ??= {})[tu.ben] = this.t; if (tu.khach) u.biTu[tu.khach.chu] = this.t;
      if (tu.gt.can && !['mon', 'tb', 'tuong', 'donPhep'].includes(chieu)) luong *= tu.gt.can[1];
      if (!phu) for (const m of u.mon) if (m.chan?.(this, u, tu, { luong, loai, chieu, huong })) { u.chanLuc = this.t; return 0; }
      if (tu.chiChieu && laChieu && !phu) { const r = tu.chiChieu(this, tu, u, chieu); if (r) { chi = r; luong *= r > 1 ? 1.8 : 1.4; } }
      for (const m of tu.mon) if (m.nhan) luong *= m.nhan(this, tu, u, { loai, chieu, huong, phu });
      let cong = (tu.troLucs ? this.troLucCua(tu) : 0) + (tu.congTQ || 0); for (const m of tu.mon) if (m.congST) cong += m.congST(this, tu, u, { loai, chieu, huong, phu }); if (cong) luong *= 1 + cong;         // các phần tăng theo % cộng với nhau rồi nhân một lần
      if (tu.suy?.het > this.t && !boSuy) luong *= 1 - LUAT.suyDanh;                       // boSuy: đòn đã rời tay trước khi tự chịu Suy Yếu
      if (u.cheCho?.het > this.t) luong *= 1 - u.cheCho.m; if (u.phanXu > this.t) luong *= 1.08; if (u.deVo?.het > this.t) luong *= 1 + u.deVo.m; if (tu.yeu?.het > this.t) luong *= 1 - tu.yeu.m; if (tu.anT > 0) luong *= 1.15; if (this.doi2) { if (this.t - tu.dongLong < 0.05) luong *= 1.12; if (tu.tangST?.het > this.t) luong *= 1 + tu.tangST.m; for (const b of this.bans(u)) if (b.n.hoVe && kc(b, u) <= 3 && Math.abs(lechGoc(goc(b, u), b.g + Math.PI)) < Math.PI / 2) luong *= 0.85; } if (tu.kiet > 0) luong *= 0.65; if (tu.n.dauSi) luong *= 1.15; if (chieu === 'danh') luong *= 1 - u.cs.giamDanh;
      if (!phu) { u.biDanhLuc = this.t; if (this.suong && tu.phe !== u.phe && !this.suong.thayTuong(u.phe, tu)) this.suong.loRa(tu); } if (laChieu) tu.trungLuc = this.t;
      if (tu.nham && !phu && this.dangNham(tu, u)) luong *= 1 + tu.gt.noiTai.nham.them[Math.max(1, tu.capC.s1) - 1];
      if (tu.khoaMau > 0 && tu.gt.chieu.s4.tra) luong *= 1 + tu.gt.chieu.s4.them[tu.capC.s4 - 1];
      if (u.gt.noiTai.giam && loai !== 'chuan') luong *= 1 - u.gt.noiTai.giam;
      this.trungCuoi = this.t;
    }
    for (const m of u.mon) if (m.giam) luong *= m.giam(this, u, tu, { loai, chieu, huong });
    if (u.vo) return this.trungVo(u, tu, luong, loai, chieu, huong, laChieu);
    if (this.t > this.L.dietTu && !this.sanYen) luong *= 1 + LUAT.dietThem * Math.floor((this.t - this.L.dietTu) / LUAT.dietMoi + 1);
    const g = u.gay; let chan = false;
    if (!xuyenKhien && g?.pha === 'gio' && huong !== undefined && Math.abs(lechGoc(huong + Math.PI, u.g)) < g.c.gocDo * Math.PI / 360) {
      const c = luong * g.c.giam; luong -= c; chan = true; g.do = (g.do || 0) + 1; g.daChan = (g.daChan || 0) + c;
      if (u.n.phanXa) for (const k of ['s1', 's2']) u.hoi[k] = Math.max(0, u.hoi[k] - 1);
      if (u.n.khienGai && tu) this.satThuong(u, tu, c * 0.4, 'vl', { chieu: 'mon', xuyenKhien: true });
    }
    const them = loai === 'chuan' ? 0 : this.thuThem(u); let thu = loai === 'vl' ? (u.cs.giap + them) * (1 - 0.04 * (u.giamGiap?.n || 0)) * this.beThu(u, 'giap') : loai === 'phep' ? (u.cs.khang + them) * this.beThu(u, 'khang') : 0;
    if (tu && thu > 0) thu = Math.max(0, thu * (1 - boGiap) * (1 - (loai === 'vl' ? tu.cs.xuyenGiap : tu.cs.xuyenPhep)) - (loai === 'vl' ? tu.cs.xuyenGiapSo : tu.cs.xuyenPhepSo));
    let ca = Math.min(luong * 100 / (100 + thu), toiDa ?? Infinity); for (const m of u.mon) if (m.chot) ca = m.chot(this, u, tu, ca, { loai, chieu });
    if (this.doi2 && tu && chieu !== 'chia') for (const b of this.bans(u)) { const p = (b.n.dayDongTam ? 0.12 : 0) + (MA[b.id]?.ganhHo?.(this, b, u) || 0); if (!p) continue; const v = Math.min(p * ca, b.mau - 1); if (v > 0) { ca -= v; this.satThuong(null, b, v, 'chuan', { chieu: 'chia' }); } }      // gánh sát thương thay đồng đội, không tự chết vì gánh
    if (tu?.gt.noiTai.nham && tu.capC.s1 > 0 && (chieu === 'danh' || laChieu) && ca > 0 && this.t >= (tu.nham?.hoi || 0)) { const N = tu.gt.noiTai.nham; tu.nham = { d: u.ben, het: this.t + N.giay, hoi: this.t + N.giay + N.hoi }; if (this.suong) this.suong.rieng[tu.phe][u.ben] = this.t + N.giay; this.soi(u, N.giay); u.loRo = Math.max(u.loRo || 0, this.t + N.giay); this.bao('nhamChuan', { u: tu.ben, d: u.ben, giay: N.giay }); }
    if (u.ghiNo !== null && u.khoaMau > 0) { u.ghiNo += ca; if (tu) { tu.trungD = u.ben; tu.trungT = this.t; } this.bao('trung', { u: u.ben, tu: tu ? tu.ben : null, st: ca, loai, chieu, chan, huong, khoa: true }); return ca; }      // Chiến Thần Bất Tử của Valerius: không mất giọt máu nào, chỉ ghi nợ
    let st = u.noMau?.yen() ? 0 : ca; const xe = u.phaK > this.t ? khienHe * (1 + LUAT.phaKhien) : khienHe, mau0 = u.mau;                              // xe: đánh vào khiên đau gấp mấy lần
    for (const k of boKhien ? [] : u.khien) { if (k.loai && k.loai !== loai) continue; const h = Math.min(k.v, st * xe); k.v -= h; st -= h / xe; if (k.v < 1e-6) k.v = 0; if (h > 0) k.chan = (k.chan || 0) + h / xe; if (h > 0 && k.v <= 0) this.bao('voKhien', { u: u.ben, loai: k.loai }); }        // khiên có `loai` chỉ chặn đúng một loại sát thương
    if (u.noMau) { u.noMau(st, tu); st = 0; }                                             // Cassia hóa quỷ: đòn trừ vào Máu Xám, máu thật kiếm lại được thì không ai chạm tới
    if (tu && cuoi && st > 0) { let C = u.tranC[tu.ben]; if (C?.lan !== tu.soCuoi) C = u.tranC[tu.ben] = { lan: tu.soCuoi, v: 0 }; const h = Math.max(0, LUAT.tranCuoi * u.mauMax - C.v); if (st > h) { ca -= st - h; st = h; } C.v += st; }      // trần an toàn: một lần dùng chiêu cuối không lấy quá 65% máu tối đa
    if (u.n.yChi && !u.nho.yChi && !u.khoaMau && !u.batTu && u.mau - st < 1) { u.nho.yChi = true; st = Math.max(0, u.mau - 1); u.mienST = 1; this.bao('yChi', { u: u.ben }); }
    if (u.mau - st < 1 && !u.batTu && !(u.khoaMau > 0) && !u.khach) { let cuu = false; for (const b of this.doi2 ? [u, ...this.bans(u)] : [u]) if (MA[b.id]?.giuMang?.(this, b, u)) { cuu = true; break; } if (!cuu) for (const m of [...u.mon].reverse().sort((a, b) => (a.bac ? 1 : 0) - (b.bac ? 1 : 0))) if (m.chet?.(this, u, tu)) { cuu = true; break; } if (cuu) st = Math.max(0, u.mau - 1); }      // một đòn chí tử chỉ kích một thứ: chiêu đang bật, rồi nhánh và nội tại, trang bị, Lõi                // Thế Thân, Phượng Hoàng…
    const khoa = u.khoaMau > 0 && u.mau - st < 1; u.mau = Math.max(u.batTu || u.tap?.khongChet || u.khoaMau > 0 ? 1 : 0, u.mau - st); if (u.mau > 0 && u.mau < 1) u.mau = 0;                      // máu lẻ dưới 1 là chết hẳn, không để ai sống với 0,4 máu
    if (u.batTu && u.mau < u.mauMax * 0.3) u.mau = u.mauMax;
    u.matMau += Math.max(0, mau0 - u.mau); if (tu && u.mau <= 0) u.hanTu = tu.khach ? tu.khach.chu : tu.ben; if (tu) { tu.gayRa += ca; if (tu.khach) this.tuong[tu.khach.chu].gayRa += ca; for (const m of tu.mon) m.daGay?.(this, tu, u, ca, chieu, loai); if (u.gt.noiTai.tang && chieu !== 'tuong' && !phu && u.phanKich < u.gt.noiTai.tang) u.phanKich++; }
    if (tu && this.doi2 && chieu !== 'chia') for (const b of this.bans(tu)) MA[b.id]?.banDanhTrung?.(this, b, tu, ca);
    if (tu) { tu.trungD = u.ben; tu.trungT = this.t; }                                                                   // chỉ cho phần hình biết vừa trúng ai
    this.bao('trung', { u: u.ben, tu: tu ? tu.ben : null, st: ca, loai, chieu, chan, huong, khoa, chi });
    if (u.n.batKhuat && u.mau > 0 && u.mau < u.mauMax * 0.25 && !u.hoiKhuat) { u.hoiKhuat = 45; this.taoKhien(u, 150 + 20 * u.cap + 0.06 * u.mauMax, 4); }
    if (laChieu) { for (const m of tu.mon) m.trungChieu?.(this, tu, u, chieu, ca); } if ((laChieu || chieu === 'donPhep') && (tu.cs.hutPhep || tu.hutThem)) this.hoiMau(tu, ca * Math.min(0.25, tu.cs.hutPhep + (tu.hutThem || 0)), true);
    for (const m of u.mon) m.biTrung?.(this, u, tu, ca, chieu, loai);
    return ca;
  }
  /** Lớp vỏ ngoài (robot): hứng trọn sát thương, máu bên trong không mất giọt nào */
  trungVo(u, tu, luong, loai, chieu, huong, laChieu) {
    const v = u.vo, thu = loai === 'vl' ? v.giap : loai === 'phep' ? v.khang : 0, ca = luong * 100 / (100 + thu) / (u.n.coLenh ? 1.25 : 1); v.mau -= ca; if (tu) tu.gayRa += ca;
    this.bao('trung', { u: u.ben, tu: tu ? tu.ben : null, st: ca, loai, chieu, chan: false, huong, vo: true });
    if (laChieu) for (const m of tu.mon) m.trungChieu?.(this, tu, u, chieu, ca);
    if (v.mau <= 0) { u.vo = null; v.no(this, u); u.chanLuc = this.t; }
    return ca;
  }
  /** Sát thương của một chiêu lên tướng, theo loại ghi trong data */
  gay(u, d, ten, huong, he = 1) { return this.satThuong(u, d, this.stChieu(u, ten, d) * he, u.gt.chieu[ten].loai || 'vl', { chieu: ten, huong }); }
  /** Chiêu quét một vùng: đánh mọi vật của địch trong vùng, trả về danh sách tướng địch nằm trong vùng, hoặc false nếu không có ai */
  quetTrung(u, H, st, { quaCot = false, vat = true } = {}) {
    if (vat && this.san.tuong) this.dia.quet(H, trongVung);
    if (vat) for (const v of this.vat) if ((v.mauMax || v.quet) && (v.u - u.ben) % 2 && !v.het && trongVung(H, v)) { if (v.quet) v.quet(this, v, u); else this.danhVat(v, st, u); }
    const ds = this.dichs(u).filter(d => !(d.vang > 0) && trongVung(H, d) && (quaCot || !this.biChan(H, d))); return ds.length ? ds : false;
  }

  // ---------- vật trên sân: ụ pháo, robot, bãi lửa, bánh răng… ----------
  /** o: {loai, u, x, z, r, song?, mauMax?, giap?, nguy?, buoc(tr, v), tan(tr, v), vo(tr, v)} */
  themVat(o) { const v = { id: ++this.soDan, t: 0, r: 0.5, g: 0, ...o }; if (this.ng) v.ngC = this.ng; if (v.mauMax) { if (!v.don && this.tuong[v.u]?.n.coLenh) v.mauMax *= 1.25; v.mau = v.mauMax; } v.x0 = v.x; v.z0 = v.z; this.vat.push(v); if (v.can) this.can.push(v); this.bao('vatMoi', { u: v.u, id: v.id, loai: v.loai, x: v.x, z: v.z, r: v.r }); return v; }
  capNhatVat() {
    for (const v of this.vat) { if (v.ngC) this.doNg(v.ngC); if (v.x > 100 && this.cois.length) this.theoCoi(v, () => this.buocVat(v)); else this.buocVat(v); if (v.ngC) this.doNg(null); }
    if (this.can.length) this.can = this.can.filter(v => !v.het);
    if (this.vat.some(v => v.het)) this.vat = this.vat.filter(v => { if (v.het) this.bao('vatMat', { u: v.u, id: v.id, loai: v.loai, x: v.x, z: v.z, vi: v.het }); return !v.het; });
  }
  buocVat(v) {
    if (v.het) return; v.x0 = v.x; v.z0 = v.z; v.t += DT; if (this.san.vuc && v.dat !== false && (Math.abs(v.x) > this.bien.w || Math.abs(v.z) > this.bien.h) && !(this.lap.length && this.trenLap({ x: v.x, z: v.z }))) { v.het = 'rot'; v.vo?.(this, v, 'rot'); return; } this.chu = this.tuong[v.u]; this.tam = v.loai === 'hen' || v.loai === 'danDi' ? null : v; this.trieu = !!v.mauMax; if (!(v.te > this.t)) v.buoc?.(this, v); if (!v.het && v.song && v.t >= v.song) { v.het = 'tan'; v.tan?.(this, v); } this.tam = null; this.trieu = false;
  }
  danhVat(v, st, u, danh) { if (v.het || !v.mauMax || v.anMat > this.t) return; if (v.mon) return void v.mon(this, v, u, danh ?? (u?.gay?.ten === 'danh')); if (v.deDay && u?.gay?.c?.day && !v.day) { const g = goc(u, v); v.day = { dx: Math.sin(g), dz: Math.cos(g), con: u.gay.c.day }; } const ca = v.don ? 1 : st * (v.mong || 1) * 100 / (100 + (v.giap || 0)); let mat = ca; if (v.khien > 0) { const h = Math.min(v.khien, mat); v.khien -= h; mat -= h; } v.mau -= mat; if (v.quai && u) v.ai = u.ben; if (!v.don && u) u.gayRa += ca * 0.5;                    /* don: đếm số đòn, không tính sát thương */  this.bao('vatTrung', { u: v.u, id: v.id, x: v.x, z: v.z, st: ca }); if (v.mau <= 0) { v.het = 'vo'; v.vo?.(this, v, 'vo'); } }
  /** Phá mọi đạn địch trong vùng H */
  phaDan(u, H) { let n = 0; for (const p of this.dan) if ((p.u - u.ben) % 2 && !p.het && !p.cung && trongVung(H, { x: p.x, z: p.z, r: 0.15 })) { p.het = true; n++; this.bao('phaDan', { u: u.ben, x: p.x, z: p.z, huong: p.huong }); } return n; }
  /** Một đòn đánh thường trúng người: nội tại đồ, chí mạng, hút máu */
  trungDanh(u, d, st, huong, them) {
    if (d.oMS || (d.mauMax && d.loai)) return this.danhVat(d, st, u, true);                                       // đánh vào vật, không tính nội tại
    if (d.mau <= 0) return; if (u.mu > 0 || (u.moMat > this.t && this.rnd() < 0.5)) { this.bao('truot', { u: d.ben }); return; } const o = { st, ...them }; for (const m of u.mon) m.danh?.(this, u, d, o);
    let chi = o.chi || (!o.daQuay && !u.loc && u.cs.chiMang > 0 && this.rnd() < u.cs.chiMang); if (u.loc) { const r = u.loc(this, u, d, o); chi = r.chi; if (r.he) o.st *= r.he; } if (chi) o.st *= u.cs.satChi + (o.themChi || 0);          // loc: Vận May của Pactum, tự quay chí mạng thường hay kép (chi = 2)
    const ca = this.satThuong(u, d, o.st, o.loai || u.gt.danh.loai || 'vl', { chieu: 'danh', huong, chi, boGiap: o.boGiap, boKhien: o.boKhien }); if (!ca) return; o.sau?.(this, u, d, ca, chi); donPhep(this, u, d, o, chi, huong);
    if (u.cs.hutMau) { const du = this.hoiMau(u, ca * u.cs.hutMau, true); if (du > 0) for (const m of u.mon) m.hoiDu?.(this, u, du); }
    for (const m of u.mon) m.trungDanh?.(this, u, d, ca); for (const m of d.mon) m.biDanh?.(this, d, u, ca);
    if (u.n.chienY && u.khoaMau > 0 && !u.hoiChienY) { u.hoiChienY = 1.5; this.choang(d, 0.4); }
  }
  choang(u, giay) { if (this.chu?.anC && this.chu.phe !== u.phe) this.trungAn(this.chu); if (u.mau <= 0 || u.mienCung > 0 || this.mien(u) || this.chanMot(u)) return; u.ccTu = this.chu?.ben; this.phan(u, this.chu); giay *= this.heKC(u); this.ngat(u, 'choang'); u.choang = Math.max(u.choang, giay); this.bao('choang', { u: u.ben, giay }); }
  ngat(u, vi) { if (u.gay?.c?.liLuc && vi !== 'tb') return; if (u.gay) { this.bao('ngat', { u: u.ben, ten: u.gay.ten, vi }); if (u.gay.ten === 's4') u.no = 0; u.gay = null; u.khongDay = false; } }

  // ---------- ra đòn ----------
  raLenh(u, y) {
    const L = y.chieu && u.lai[y.chieu]; if (L && !u.cam && !(L.c.luotDi && u.troi > 0)) return this.batDauLai(u, y.chieu, L, y);
    const c = y.chieu && u.gt.chieu[y.chieu];
    if (c && this.dungDuoc(u, y.chieu)) return this.batDauChieu(u, y.chieu, c, y);
    if (y.danh && u.hoi.danh <= 0 && (u.vai?.muon || MA[u.id]?.duocDanh?.(this, u) !== false)) this.batDauDanh(u, y);
  }
  /** Đòn đã ra rồi (đang thu tay) thì chiêu kế cắt ngang được, để đánh liền tay */
  daRa(u) { const g = u.gay; return !g || (g.ten === 'danh' ? !!g.da : g.pha === 'thu' && g.t >= LUAT.noiSau && !(u.n.songDau && g.ten === 's1' && !g.hai)); }
  noiDuoc(u, k) { return this.daRa(u) && (u.lai[k] ? !u.cam && !(u.lai[k].c.luotDi && u.troi > 0) : !!u.gt.chieu[k] && this.dungDuoc(u, k)); }
  /** Mở cửa dùng lại chiêu k trong t giây, c là chiêu ngắn sẽ chạy: {kieu, tung, thu, …} */
  moLai(u, k, t, c, them = {}) { u.lai[k] = { t, tong: t, c, ...them }; this.bao('moLai', { u: u.ben, ten: k, giay: t }); }
  batDauLai(u, k, L, y) { delete u.lai[k]; if (L.c.luotDi) this.vuaLuot(u); if (y.ngam !== undefined) u.g = y.ngam; u.nghi = 0; u.gay = { ten: k, c: L.c, L, t: 0, pha: 'tung', lai: true, xa: y.xa, coNgam: y.ngam !== undefined, coKeo: !!y.keo }; this.bao('chieu', { u: u.ben, ten: k, lai: true }); }
  /** Bớt s giây hồi của chiêu k */
  bot(u, k, s) { const L = u.luot[k]; if (L) { if (L.n < L.max) L.t -= s; } else if (k in u.hoi) u.hoi[k] = Math.max(0, u.hoi[k] - s); }
  /** Trả lại một lượt dùng (chiêu nhiều lượt) hoặc hồi ngay */
  traLuot(u, k) { const L = u.luot[k]; if (L) { if (L.n < L.max) { L.n++; if (L.n === L.max) L.t = 0; } } else u.hoi[k] = 0; }
  hoiCua(u, k) { const c = u.gt.chieu[k]; return c.hoi[Math.min(c.hoi.length, Math.max(1, u.capC[k])) - 1] * 100 / (100 + u.cs.tangToc); }
  dungDuoc(u, k) { const c = u.gt.chieu[k]; if (!c || (c.luotDi && (u.troi > 0 || u.camLuot > 0)) || (!c.tuDo && MA[u.id]?.duoc?.(this, u, k) === false)) return false; return u.capC[k] > 0 && !(k === 's4' && u.khoaCuoi) && !u.cam && u.hoi[k] <= 0 && u.mana >= u.gt.chieu[k].mana; }
  /** Sát thương gốc của một chiêu ở cấp hiện tại, chưa trừ giáp */
  stChieu(u, k, d) { if (u.gay?.hai && k === 's1' && !u.gay.tinh) { u.gay.tinh = true; const v = this.stChieu(u, k, d) * 0.6; u.gay.tinh = false; return v; } const c = u.gt.chieu[k]; return (c.st ? c.st[u.capC[k] - 1] || 0 : (c.st0 || 0) + (c.stCap || 0) * u.cap) + (c.smvl || 0) * u.cs.smvl + (c.smpt || 0) * u.cs.smpt + (c.mauMat && d ? c.mauMat * (d.mauMax - d.mau) : 0); }
  /** Nhắm Chuẩn của Elara: đang nhắm ai thì đánh thường tới người đó ở mọi khoảng cách */
  dangNham(u, d) { return !!u.nham && !!u.gt.noiTai.nham && u.nham.d === d.ben && u.nham.het > this.t && !!d.cs; }
  trongTam(u, d, them = 0) { return kc(u, d) - d.r <= u.cs.tam + them || (!!u.nham && this.dangNham(u, d)); }
  batDauDanh(u, y) {
    const d = this.dich(u), chu = 1 / Math.min(u.tranTD || 3, u.cs.tocDanh * this.heDanh(u)), nhin = !u.gt.danh.xa || u.gt.danh.xuyenCot || (u.n.khongLoi && this.dangNham(u, d)) || !this.biChan(u, d);
    if (u.kk && y.danhKhong) y = { ...y, danhKhong: false }; let muc = d.mau > 0 && !(d.vang > 0) && this.thay(u, d) && this.trongTam(u, d) && nhin ? d : null;
    if (this.vat.length && !u.kk && !this.biKhoa(u) && (!muc || y.danhKhong)) {                                             // không với tới tướng thì đánh vật; người chơi ngắm vào vật nào thì đánh vật đó
      let gan = muc && y.ngam !== undefined ? Math.abs(lechGoc(goc(u, muc), y.ngam)) : 9;
      for (const v of this.vat) if (v.mauMax && !(v.dia && !v.quai && !y.danhKhong) && (v.u - u.ben) % 2 && !v.het && this.trongTam(u, v) && (!u.gt.danh.xa || !this.biChan(u, v))) { const l = y.danhKhong && y.ngam !== undefined ? Math.abs(lechGoc(goc(u, v), y.ngam)) : muc ? (v.ao && y.danhKhong && kc(u, v) < kc(u, muc) ? 8 : 9) : kc(u, v) / 9; if (l < gan) { gan = l; muc = v; } }
    }
    const khoa = !!muc; if (!khoa && !y.danhKhong) return;                   // máy không vung vào chỗ trống, người chơi thì được
    if (this.ketVan(u)) { u.hoi.danh = 0.6; return; }
    if (!muc?.oMS) { this.hienHinh(u); u.raLuc = this.t; } u.g = khoa ? goc(u, muc) : y.ngam ?? u.g;                 // đánh cây, đánh đá không lộ mình, không tính là giao tranh
    const nhanh = Math.min(1, chu / 1.47);
    u.dem = (u.dem + 1) % 2;
    u.gay = { ten: 'danh', t: 0, tung: u.gt.danh.tung * nhanh, het: (u.gt.danh.tung + u.gt.danh.thu) * nhanh, khoa, muc, dem: u.dem };
    u.hoi.danh = chu; u.nghi = 0;
    this.bao('danh', { u: u.ben, dem: u.dem });
  }
  /** Vận Rủi (Pactum): đòn hoặc chiêu thường kế tiếp bị kẹt. Trả về true nếu vừa kẹt */
  ketVan(u, ten) { if (!(u.vanRui > this.t)) return false; u.vanRui = 0; if (ten === 's4') return false; this.bao('ketVan', { u: u.ben, ten }); return true; }
  batDauChieu(u, ten, c, y) {
    if (u.vanRui > this.t && this.ketVan(u, ten)) { u.hoi[ten] = Math.max(u.hoi[ten], 3); return; }
    const L = u.luot[ten]; u.mana -= c.mana; if (L) { if (L.n === L.max) L.t = this.hoiCua(u, ten); L.n--; L.nghi = c.cach || 0.2; u.hoi[ten] = L.n > 0 ? L.nghi : L.t; } else u.hoi[ten] = this.hoiCua(u, ten); u.chieuCuoi = ten; u.nghi = 0; if (!c.giuTang && u.tang > 0) (u.anC ??= {})[ten] = 1; u.raLuc = this.t; u.soChieu++; if (ten === 's4') { u.soCuoi++; this.suong?.loRa(u); } for (const m of u.mon) m.dungChieu?.(this, u, ten); napDonKe(this, u, ten); if (c.luotDi) this.vuaLuot(u);
    if (ten === 's3' && u.n.thuanPhong) u.hoi.s1 = 0;
    if (y.ngam !== undefined) u.g = y.ngam;
    u.gay = { ten, c, t: 0, pha: c.kieu === 'khien' ? 'gio' : c.tich ? 'tich' : 'tung', xa: Math.min(c.xa || 99, y.xa ?? kc(u, this.dich(u))), nham: y.nham, coKeo: !!y.keo };
    if (c.kieu === 'khien' || c.vungChan) u.khongDay = true;
    if (c.kieu === 'thantien') u.no = 1.8;
    this.bao('chieu', { u: u.ben, ten });
  }
  chayDong(u, y) {
    const g = u.gay, d = g.muc || this.dich(u); g.t += DT; if ((g.tuoiG = (g.tuoiG || 0) + DT) > 20) { u.gay = null; u.khongDay = false; u.xuyen = false; return; }                  // lưới an toàn: không chiêu nào được kẹt quá 20 giây, kẻo trận không bao giờ dứt
    if (g.ten === 'danh') {
      if (!g.da && g.khoa && !u.gt.danh.xa && !(u.troi > 0)) { const k = kc(u, d) - d.r; if (k > 0.85 && k < u.cs.tam + 0.6) { const h = goc(u, d), s = Math.min(LUAT.buocDanh * DT, k - 0.85); this.nhich(u, Math.sin(h) * s, Math.cos(h) * s); u.g = h; } }        // đánh gần: vừa vung vừa bước tới
      if (!g.da && g.t >= g.tung) {
        g.da = true;
        const tt = this.dangNham(u, d), st = u.cs.smvl;
        if (!u.vai?.muon && MA[u.id]?.banDanh && MA[u.id].banDanh(this, u, g, d) !== false);                                                                       // súng, laser, nỏ: mỗi tướng một kiểu
        else if (u.gt.danh.xa) this.banTen(u, { loai: 'thuong', st, tapTrung: tt, huong: g.khoa ? goc(u, d) : u.g, dich: g.khoa && !(d.tang > 0) ? d : null, toc: u.gt.danh.tocDan * (tt ? 1.25 : 1), dai: tt ? 60 : u.cs.tam + (g.khoa ? 5 : 0.5), rong: 0.12, xuyenCot: tt && !!u.n.khongLoi });
        else if (g.khoa && d.mau > 0 && !d.het && !(d.vang > 0) && this.trongTam(u, d, 0.6)) { u.g = goc(u, d); const n = u.gt.noiTai, pk = u.phanKich; u.phanKich = 0; this.bao('vung', { u: u.ben, dem: g.dem, trung: true, pk }); this.trungDanh(u, d, u.cs.smvl + (pk ? pk * (n.st0 + n.stCap * u.cap) : 0), u.g); }
        else this.bao('vung', { u: u.ben, dem: g.dem, trung: false });
      }
      if (g.t >= g.het) u.gay = null;
      return;
    }
    const rieng = MA[u.id]?.kieu?.[g.c.kieu] || MA[u.idGoc]?.kieu?.[g.c.kieu]; if (this.soNg) this.doNg(ngCua(u, g.c)); if (rieng) rieng(this, u, g, y, d); else this[g.c.kieu](u, g, y, d); if (this.soNg) this.doNg(null);
    if (u.gay === g && g.pha === 'thu' && g.t >= g.c.thu) u.gay = null;
    if (!u.gay && u.n.songDau && g.ten === 's1' && !g.hai && !g.lai && !u.lai.s1 && u.mau > 0 && !u.bay && !(u.choang > 0) && u.gt.chieu.s1 === g.c) {      // Lõi Song Đấu: tự ra S1 lần nữa, 60% sát thương
      u.soChieu++; u.gay = { ten: 's1', c: g.c, t: g.c.tich || 0, pha: g.c.kieu === 'khien' ? 'gio' : g.c.tich ? 'tich' : 'tung', xa: g.xa, hai: true }; if (g.khoa) u.gay.khoa = true; if (g.c.vungChan) u.khongDay = true; this.bao('chieu', { u: u.ben, ten: 's1', hai: true });
    }
  }
  khien(u, g, y, d) {
    const c = g.c;
    if (g.pha === 'gio') {
      if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 5 * DT);
      if (g.t >= c.gio) { g.pha = 'huc'; g.t = 0; g.di = 0; this.bao('huc', { u: u.ben, huong: u.g, do: g.do || 0 }); }
    } else if (g.pha === 'huc') {
      const s = Math.min(c.tocHuc * DT, c.huc - g.di), sx = Math.sin(u.g), sz = Math.cos(u.g);
      const v = this.nhich(u, sx * s, sz * s); g.di += s;
      d = this.truocMat(u, sx, sz, c.rong);
      if (d) {
        const h = u.g;
        this.bao('hucTrung', { u: u.ben, huong: h });
        u.hucLuc = this.t; this.satThuong(u, d, this.stChieu(u, 's3') + (u.n.khienPhan ? 0.3 * (g.daChan || 0) : 0), 'vl', { chieu: 's3', huong: h });
        this.choang(d, c.choang); this.camLang(d, c.cam);
        this.day(d, h, c.day, u);
        this.thuChieu(u, g);
      } else if (g.di >= c.huc - 1e-6 || (v && v.nx * sx + v.nz * sz < -0.7)) this.thuChieu(u, g);
    }
  }
  keo(u, g, y) {
    const c = g.c;
    if (g.pha !== 'tich') return;
    if (y.huy) { u.gay = null; u.hoi[g.ten] *= 0.5; this.bao('huy', { u: u.ben, ten: g.ten }); return; }   // tụ giả rồi hủy: mất mana, hồi chiêu còn một nửa
    if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 9 * DT);
    const p = Math.min(1, g.t / c.tich);
    if (p >= 1 && !g.day) { g.day = true; this.bao('tichDay', { u: u.ben }); }
    if (y.giu && g.t < c.tich + 2) return;               // giữ dây tối đa thêm 2 giây
    if (g.t < 0.15) return;
    const st = (0.5 + 0.5 * p) * this.stChieu(u, g.ten), dai = tamKeo(c, g.t);                                       // giữ càng lâu bắn càng xa
    this.banTen(u, { loai: 's2', huong: u.g, toc: c.tocDan, dai, rong: c.rong, st, xuyen: true, xuyenCot: p >= 1 || !!c.xuyenCot, day: p >= 1 ? c.day : 0 });
    if (p >= 1 && u.n.huKhong) {                             // Mũi Tên Hư Không: hút địch về đường bay
      for (const d of this.dichs(u)) { const sx = Math.sin(u.g), sz = Math.cos(u.g), dx = d.x - u.x, dz = d.z - u.z, doc = dx * sx + dz * sz, ng = dx * sz - dz * sx;
      if (doc > 1.5 && doc < dai && Math.abs(ng) > d.r && Math.abs(ng) < 2.5 + d.r) { this.bao('hut', { u: d.ben }); this.day(d, Math.atan2(-ng * sz, ng * sx), Math.min(1.95, Math.abs(ng) - 0.2), u); } }
    }
    this.thuChieu(u, g);
  }
  non(u, g, y, d) {
    const c = g.c;
    if (g.pha !== 'tung' || g.t < c.tung) return;
    this.phaVat(u, { x: u.x, z: u.z, g: u.g, tam: c.tam, goc: c.goc }, g.ten); this.bao('non', { u: u.ben, huong: u.g });
    for (const d of this.dichs(u)) if (kc(u, d) - d.r <= c.tam && this.trongNon(u, d, c.goc)) {
      const h = goc(u, d);
      this.satThuong(u, d, this.stChieu(u, g.ten), 'vl', { chieu: 'p', huong: h });
      this.day(d, h, c.day, u);
    }
    this.thuChieu(u, g);
  }
  // --- Valerius ---
  quet(u, g, y, d) {
    const c = g.c; if (g.pha !== 'tung' || g.t < c.tung) return;
    const ds = this.dichs(u).filter(d => kc(u, d) - d.r <= c.tam && this.trongNon(u, d, c.goc) && !this.biChan(u, d)), tr = ds.length > 0;
    this.phaVat(u, { x: u.x, z: u.z, g: u.g, tam: c.tam, goc: c.goc }, g.ten); this.bao('quet', { u: u.ben, huong: u.g, trung: tr });
    for (const d of ds) { this.satThuong(u, d, this.stChieu(u, g.ten), 'vl', { chieu: g.ten, huong: goc(u, d) }); this.lamCham(d, c.cham, c.chamGiay); }
    this.thuChieu(u, g);
  }
  /** Địch đầu tiên đang chạm mũi khiên khi lao theo hướng (sx, sz) */
  truocMat(u, sx, sz, rong) { return this.dichs(u).find(d => { const dx = d.x - u.x, dz = d.z - u.z, doc = dx * sx + dz * sz; return doc > -0.2 && doc < u.r + d.r + 0.15 && Math.abs(dx * sz - dz * sx) < rong + d.r; }); }
  /** Địch nằm trên dải thẳng trước mặt u */
  trenDai(u, c) { const sx = Math.sin(u.g), sz = Math.cos(u.g); return this.dichs(u).filter(d => { const dx = d.x - u.x, dz = d.z - u.z, doc = dx * sx + dz * sz; return doc > 0 && doc - d.r <= c.dai && Math.abs(dx * sz - dz * sx) < c.rong + d.r && !this.biChan(u, d); }); }
  /** Lướt tới, trúng người thì dừng. Dùng cho Khiên Húc Phá Trận và nhánh Đấu Sĩ. */
  hucLao(u, g, y, d) {
    const c = g.c;
    if (g.pha === 'tung' && g.t >= c.tung) { g.pha = 'lao'; g.t = 0; g.di = 0; this.bao('lao', { u: u.ben, huong: u.g, dai: c.dai }); }
    if (g.pha !== 'lao') return;
    const s = Math.min(c.toc * DT, c.dai - g.di), sx = Math.sin(u.g), sz = Math.cos(u.g), v = this.nhich(u, sx * s, sz * s); g.di += s;
    d = this.truocMat(u, sx, sz, c.rong);
    if (d) {
      this.bao('laoTrung', { u: u.ben, huong: u.g, day: !!c.day }); u.hucLuc = this.t;
      this.satThuong(u, d, this.stChieu(u, g.ten), 'vl', { chieu: g.ten, huong: u.g });
      if (c.cham) this.lamCham(d, c.cham, c.chamGiay); if (c.day) this.day(d, u.g, c.day, u);
      this.thuChieu(u, g);
    } else if (g.di >= c.dai - 1e-6 || (v && v.nx * sx + v.nz * sz < -0.7)) this.thuChieu(u, g);
  }
  /** Địa Chấn: vết nứt thẳng, hất tung */
  diaChan(u, g, y, d) {
    const c = g.c; if (g.pha !== 'tung' || g.t < c.tung) return;
    const ds = this.trenDai(u, c), tr = ds.length > 0;
    this.phaVat(u, { x: u.x, z: u.z, g: u.g, dai: c.dai, rong: c.rong }, g.ten); this.bao('diaChan', { u: u.ben, huong: u.g, trung: tr });
    for (const d of ds) { this.satThuong(u, d, this.stChieu(u, g.ten), 'vl', { chieu: g.ten, huong: u.g }); if (d.neo <= 0 && !d.khongDay && !this.mien(d)) { this.choang(d, 0.75 / (1 - d.cs.khangHU)); d.tung = 0.75; } }
    this.thuChieu(u, g);
  }
  dam(u, g, y, d) {
    const c = g.c; if (g.pha !== 'tung') return;
    if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 3 * DT);
    if (g.t < c.tung) return;
    const ds = this.trenDai(u, c), tr = ds.length > 0; if (tr) d = ds[0];
    this.phaVat(u, { x: u.x, z: u.z, g: u.g, dai: c.dai, rong: c.rong }, g.ten); this.bao('dam', { u: u.ben, huong: u.g, trung: tr, thap: 1 - d.mau / d.mauMax });
    for (const d of ds) this.satThuong(u, d, this.stChieu(u, g.ten, d), 'vl', { chieu: g.ten, huong: u.g });
    this.thuChieu(u, g);
  }
  battu(u, g) {
    const c = g.c; if (g.pha !== 'tung' || g.t < c.tung) return;
    const t = c.giay[u.capC[g.ten] - 1]; u.khoaMau = u.no = t; u.ghiNo = 0; u.nhanh.push({ m: c.nhanh, t });
    this.bao('batTu', { u: u.ben, giay: t }); this.thuChieu(u, g);
  }
  /** Phản Phán: hết bất tử thì trả lại một phần sát thương đã phải chịu, hồi máu bằng nửa số vừa gây */
  phanPhan(u) {
    const c = u.gt.chieu.s4, st = Math.min(u.ghiNo * c.tra, c.traMax[Math.max(0, u.capC.s4 - 1)] * u.mauMax), H = { x: u.x, z: u.z, r: c.vungXa }; u.ghiNo = null; if (st < 1) return;
    const co = this.quetTrung(u, H, st, { quaCot: true }); let t = 0; this.bao('phanPhan', { u: u.ben, ...H, st, trung: !!co });
    for (const d of co || []) t += this.satThuong(u, d, st, 'chuan', { chieu: 's4', huong: kc(u, d) > 0.3 ? goc(u, d) : u.g }); if (t) this.hoiMau(u, t / 2);
  }
  xoay(u, g, y, d) {
    const c = g.c; if (g.pha !== 'tung' || g.t < c.tung) return;
    u.nhanh.push({ m: c.nhanh, t: c.nhanhGiay });
    const ds = this.dichs(u).filter(d => kc(u, d) - d.r <= c.tam && !this.biChan(u, d)), tr = ds.length > 0;
    this.phaVat(u, { x: u.x, z: u.z, r: c.tam }, g.ten); this.bao('xoay', { u: u.ben, trung: tr });
    for (const d of ds) { this.satThuong(u, d, this.stChieu(u, g.ten), 'vl', { chieu: g.ten, huong: goc(u, d) }); this.lamCham(d, c.cham, c.chamGiay); }
    this.thuChieu(u, g);
  }
  // --- Elara ---
  lien(u, g, y, d) {
    const c = g.c; if (g.pha !== 'tung') return;
    if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 5 * DT);
    g.da ??= 0; if (g.t < c.tung + g.da * c.nhip) return;
    this.banTen(u, { loai: 's1', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: this.stChieu(u, g.ten) });
    this.nhich(u, -Math.sin(u.g) * c.lui, -Math.cos(u.g) * c.lui);
    if (++g.da >= c.so) { if (u.n.trungKhi) this.banTen(u, { loai: 's1', gio: true, huong: u.g, toc: 18, dai: c.dai, rong: 0.3, st: 0.6 * u.cs.smvl, day: 2 }); this.thuChieu(u, g); }
  }
  nhay(u, g, y, d) {
    const c = g.c;
    if (g.pha === 'tung' && g.t >= c.tung) { g.pha = 'nhay'; g.t = 0; g.p = { x: u.x, z: u.z, r: u.r }; this.bao('nhay', { u: u.ben, huong: u.g }); }
    if (g.pha !== 'nhay') return;
    const s = Math.min(c.lui * DT / c.bay, c.lui - (g.di || 0)); g.di = (g.di || 0) + s; this.nhich(u, -Math.sin(u.g) * s, -Math.cos(u.g) * s);
    if (!g.da && g.t >= c.no) {                            // ba sao rơi vào hình nón tính từ chỗ vừa nhún
      g.da = true; const o = { ...g.p, ben: u.ben, g: u.g }, ds = this.dichs(u).filter(d => kc(o, d) - d.r <= c.tam && this.trongNon(o, d, c.goc) && !this.biChan(o, d)), tr = ds.length > 0;
      this.bao('saoNon', { u: u.ben, x: o.x, z: o.z, huong: u.g, trung: tr });
      if (u.n.muaBang) { const v = { u: u.ben, x: o.x + Math.sin(u.g) * 2.6, z: o.z + Math.cos(u.g) * 2.6, r: 1.5, t: 2.5, cham: 0.5 }; this.vungMua.push(v); this.bao('muaBang', { u: u.ben, x: v.x, z: v.z, r: v.r, giay: v.t }); }
      for (const d of ds) { this.satThuong(u, d, this.stChieu(u, g.ten), 'vl', { chieu: g.ten, huong: goc(o, d) }); this.lamCham(d, c.cham, c.chamGiay); }
    }
    if (g.t >= c.bay) { this.bao('dapDat', { u: u.ben }); this.thuChieu(u, g); }
  }
  thantien(u, g, y) {
    const c = g.c; if (g.pha !== 'tung') return;
    if (y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 2.2 * DT);
    if (g.t < c.tung) return;
    this.banTen(u, { loai: 's4', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: this.stChieu(u, g.ten), xaThem: c.xaThem, choang: c.choang, xaNhat: c.xaNhat });
    this.thuChieu(u, g);
  }
  /** Nón tính theo cả thân mục tiêu, không chỉ tâm. */
  trongNon(u, d, doGoc) { const k = kc(u, d); return k < d.r || Math.abs(lechGoc(goc(u, d), u.g)) <= doGoc * Math.PI / 360 + Math.asin(Math.min(1, d.r / k)); }
  phaVat(u, H, ten) { if (this.vat.length) this.quetTrung(u, H, this.stChieu(u, ten)); }
  thuChieu(u, g) { if (g.pha !== 'thu') { g.pha = 'thu'; g.t = 0; } u.khongDay = false; }              // gọi lại mỗi bước cũng không được đặt lại đồng hồ, kẻo tướng đứng im mãi

  // ---------- đạn ----------
  banTen(u, o) { const tu = o.tu || u, d = { id: ++this.soDan, u: u.ben, ma: u.soChieu, x: tu.x + Math.sin(o.huong) * 0.5, z: tu.z + Math.cos(o.huong) * 0.5, di: 0.5, trung: false, trieu: this.trieu, tuDanh: u.gay?.ten === 'danh' && !this.trieu, ...o }; d.x0 = d.x; d.z0 = d.z; if (d.trung) { d.da = Array.isArray(d.trung) ? d.trung.reduce((q, e) => q | 1 << e.ben, 0) : 15; d.trung = true; } if (this.ng) d.ngC = this.ng; this.dan.push(d); this.bao('ban', { u: u.ben, loai: o.loai, id: d.id, huong: o.huong, gio: !!o.gio, day: !!o.day, tapTrung: !!o.tapTrung, hinh: o.hinh }); return d; }
  capNhatDan() {
    for (const p of this.dan) { if (p.ngC) this.doNg(p.ngC); if (p.x > 100 && this.cois.length) this.theoCoi(p, () => this.buocDan(p)); else this.buocDan(p); if (p.ngC) this.doNg(null); }
    this.dan = this.dan.filter(p => !p.het); this.trieu = false;
  }
  buocDan(p) {
      const u = this.chu = this.tuong[p.u], K = p.x > 100 ? this.coiTai(p) : null, ds = this.cois.length ? this.dichs(u).filter(d => this.cungCoi(p, d)) : this.dichs(u); this.trieu = p.trieu;
      p.x0 = p.x; p.z0 = p.z;
      if (p.het) { this.bao('hetTen', { id: p.id }); return; }
      if (p.dich && p.dich.mau > 0 && !p.dich.het && !(p.dich.vang > 0)) p.huong = goc(p, p.dich);
      const toc = p.toc * (p.hamHet > this.t ? 0.6 : 1), n = Math.ceil(toc * DT / 0.15), s = toc * DT / n;      // hamHet: đang bay qua Vườn Sáng của Mira
      for (let i = 0; i < n && !p.het; i++) {
        p.x += Math.sin(p.huong) * s; p.z += Math.cos(p.huong) * s; p.di += s;
        if (this.coVQ) { const V = p.vqD === undefined ? p.vqD = this.trongVQ({ x: p.x, z: p.z }) : p.vqD, o = this.trongVQ({ x: p.x, z: p.z }); if (o !== V) { p.het = true; this.bao('tenCam', { id: p.id, x: p.x, z: p.z, huong: p.huong, loai: p.loai }); p.khiBay?.(this, u, p); continue; } }
        const cc = !p.xuyenCot && !p.vqD && this.san.cot.find(c => hyp(p.x - c.x, p.z - c.z) < c.r); if (cc && cc.w?.nut && p.loai !== 'thuong') this.dia.trung(cc.w);
        if (cc || (K ? Math.max(Math.abs(p.x - K.x), Math.abs(p.z - K.z)) > K.nua + 0.1 : Math.abs(p.x) > this.san.w / 2 + (this.coTuong(p) ? 0 : 5) || Math.abs(p.z) > this.san.h / 2 + (this.coTuong(p) ? 0 : 5))) { p.het = true; this.bao('tenCam', { id: p.id, x: p.x, z: p.z, huong: p.huong, loai: p.loai }); }
        if (p.het) { p.khiBay?.(this, u, p); continue; } if (!p.trung) p.da = 0;                      // da: những ai đã bị viên này xuyên qua
        const d = ds.find(d => d.mau > 0 && !(d.vang > 0) && !(d.neDan > this.t) && !(p.da & 1 << d.ben) && kc(p, d) < (d.cau || d.r) + p.rong && (!p.dich || p.dich === d));
        if (d?.cau) { p.het = true; this.vaoCau(u, d, p); break; }
        if (d) {
          p.trung = true; p.da |= 1 << d.ben;
          if (p.no) { p.het = true; break; }
          if (p.loai === 'thuong') this.trungDanh(u, d, p.st, p.huong, p.o); else if (p.st) this.satThuong(u, d, p.st * (p.xaThem ? 1 + Math.min(p.xaThem[1], p.xaThem[0] * p.di) : 1), p.loaiST || 'vl', { chieu: p.chieu || p.loai, huong: p.huong, ma: p.ma, chi: p.chi, boGiap: p.boGiap });
          if (p.choang) this.choang(d, p.choang[0] + (p.choang[1] - p.choang[0]) * Math.min(1, p.di / p.xaNhat));
          if (p.day) this.day(d, p.huong, p.day, u);
          p.khiTrung?.(this, u, d, p); if (!p.xuyen) p.het = true;
        } else if (this.vat.length) for (const v of this.vat) if (v.mauMax && (v.u - p.u) % 2 && !v.het && !p.daVat?.has(v.id) && kc(p, v) < v.r + p.rong && !(v.chiDanh && !p.tuDanh)) { (p.daVat ??= new Set()).add(v.id); if (p.loai === 'thuong') this.trungDanh(u, v, p.st, p.huong); else if (p.stVat || p.st) this.danhVat(v, p.stVat || p.st, u, !!p.tuDanh); if (!p.xuyen) { p.het = true; break; } }
        p.khiBay?.(this, u, p); if (p.di >= p.dai) p.het = true;
      }
      if (p.het) { const d = this.nhieu ? this.ganNhat(u, p) : this.tuong[p.u & 1 ^ 1]; this.bao('hetTen', { id: p.id }); if (p.no) this.noDan(p, u); p.khiHet?.(this, u, d, p); }
  }
  /** Đạn đập vào quả cầu băng: sát thương trừ vào khiên, mọi hiệu ứng kèm theo bị hủy */
  vaoCau(u, d, p) {
    const st = p.st || p.stVat || p.no?.st || 0; p.no = null; p.khiTrung = null; d.chanLuc = -1; if (st) this.satThuong(u, d, st, p.loai === 'thuong' ? u.gt.danh.loai || 'vl' : p.loaiST || 'vl', { chieu: 'vaoCau', huong: p.huong });
    d.chanLuc = this.t; this.bao('vaoCau', { u: d.ben, x: p.x, z: p.z, huong: p.huong }); if (!d.khien.some(k => k.cau && k.v > 0)) d.cau = 0;
  }
  /** Đạn nổ: no = {r, st, loai, day, chieu} */
  noDan(p, u) {
    const n = p.no, H = { x: p.x, z: p.z, r: n.r }, tr = this.quetTrung(u, H, n.st, { quaCot: true }); this.bao('noDan', { u: u.ben, x: p.x, z: p.z, r: n.r, loai: p.loai, hinh: p.hinh, to: !!n.day, trung: !!tr });
    for (const d of tr || []) { const h = kc(p, d) > 0.3 ? goc(p, d) : p.huong; this.satThuong(u, d, n.st, n.loai || 'phep', { chieu: n.chieu || p.loai, huong: h, ma: p.ma }); if (n.day) this.day(d, h, n.day, u); n.sau?.(this, u, d, p); }
  }
}

Object.assign(TranDau.prototype, COI, BONG(taoTuong));

const CS0 = { smpt: 0, chiMang: 0, satChi: 1.75, tangToc: 0, xuyenGiap: 0, xuyenGiapSo: 0, xuyenPhep: 0, xuyenPhepSo: 0, hutMau: 0, hutPhep: 0, khangHU: 0, giamDanh: 0, nhanHoi: 0, khangDay: 0, mau: 0, mana: 0, tocDanhPt: 0, smptPt: 0 };
/** do: mã các món; nhanh: mã các nhánh đã chọn; phep: mã phép bổ trợ; hoiPhep: hồi còn lại từ hiệp trước; loi: lối đánh */
function taoTuong({ id, cap = 3, batTu = false, do: tui = [], nhanh = [], phep = null, hoiPhep = 0, loi = 'canBang', lenh = [], nhoTran = {}, khongCan = false, phai = null, loiNC = [], phep2 = null, hoiPhep2 = 0, nguoi = false }, ben, san) {
  const u = taoGoc({ id, cap, batTu, khongCan }, ben, san), cs = Object.assign(u.cs, CS0);
  u.nguoi = nguoi; u.loiNC = loiNC; u.mon = [...tui.map(k => MON[k]), ...loiNC.map(k => LOI_NC[k])]; if (MA[id]?.noi) u.mon.push(MA[id].noi); u.do = tui; u.n = Object.fromEntries([...nhanh, ...tui, ...loiNC].map(k => [k, true])); u.phai = phai; MA[id]?.vaoPhai?.(u);
  for (const m of u.mon) for (const o of [m.cs, m.csTheo?.[laPT(id, phai) ? 'phep' : 'vl']]) for (const k in o || {}) cs[k] += o[k];
  cs.smpt *= 1 + cs.smptPt; if (u.n.dauSi) cs.tocDanhPt += 0.25; cs.tocDanh = Math.min(2.5, cs.tocDanh + u.gt.chiso.tocDanh[0] * cs.tocDanhPt); cs.chiTho = cs.chiMang; cs.chiMang = Math.min(1, cs.chiMang);
  u.mauMax += cs.mau; u.mau = u.mauMax; u.manaMax += u.manaMax && !u.gt.nl ? cs.mana : 0; u.mana += u.manaMax && !u.gt.nl ? cs.mana : 0; u.khangDay = cs.khangDay; u.nhoTran = nhoTran; for (const m of u.mon) m.batDau?.(u);
  const [tb, tb2] = tui.filter(k => MON[k].loai === 'tb'); u.tb = tb ? { id: tb, ...MON[tb] } : null; if (tb2) { u.tb2 = { id: tb2, ...MON[tb2] }; u.hoi.tb2 = 0; } if (phep2) { u.phep2 = { id: phep2, ...PHEP[phep2] }; u.hoi.phep2 = hoiPhep2; } u.phep = phep ? { id: phep, ...PHEP[phep] } : null; u.hoi.tb = 0; u.hoi.phep = hoiPhep;
  for (const k in u.gt.chieu) for (const f in u.gt.chieu[k].theoCap || {}) u.gt.chieu[k][f] = u.gt.chieu[k].theoCap[f][Math.max(0, u.capC[k] - 1)];      // tầm, thời gian tăng theo cấp chiêu
  for (const k in NHANH[id]) for (const n of NHANH[id][k]) if (u.n[n.id]) n.ap?.(u);
  for (const k in u.gt.chieu) { const n = u.gt.chieu[k].luot; if (n) u.luot[k] = { n, max: n, t: 0, nghi: 0 }; } MA[id]?.dau?.(u); for (const k of loiNC) LOI_NC[k].ap?.(u);
  if (u.gt.noiTai.neHoi && khongCan) u.neLuc = 1e9;                                       // bài đo công thức thì tắt lượt né của Elara
  return Object.assign(u, { nhoTran, loi, lenhMang: lenh, lenh: null, luotLenh: 4, lenhSau: 0, khoaCuoi: false });
}
function taoGoc({ id, cap, batTu, khongCan }, ben, san) {      // khongCan: bỏ hệ số cân bằng, để bài kiểm tra đo đúng con số trong tài liệu
  const gt = Object.assign(structuredClone(TUONG[id]), khongCan ? { can: null } : null), s = gt.chiso, c = k => s[k][0] + s[k][1] * (cap - 1);
  const X = san.xuatPhat, [x, z] = X[ben] || [X[ben % 2][0], X[ben % 2][1] + 2.6], g = ben % 2 ? -Math.PI / 2 : Math.PI / 2;
  return {
    id, idGoc: id, ben, phe: ben % 2, cap, gt, batTu, r: LUAT.banKinhTuong, x, z, g, x0: x, z0: z, g0: g, vx: 0, vz: 0,
    cs: { smvl: c('smvl'), giap: c('giap'), khang: c('khang'), tocDanh: Math.min(2.5, s.tocDanh[0] * (1 + s.tocDanh[1] / 100 * (cap - 1))), tocChay: s.tocChay, tam: s.tam },
    mau: Math.round(c('mau') * (gt.can?.[0] || 1)), mauMax: Math.round(c('mau') * (gt.can?.[0] || 1)), mana: s.nlDau ?? c('mana'), manaMax: c('mana'), capC: capChieu(cap, gt.uuTien),
    hoi: { danh: 0, ...Object.fromEntries(Object.keys(gt.chieu).map(k => [k, k === 's4' ? LUAT.hoiDauS4 : 0])) },
    khangDay: 0, choang: 0, cam: 0, no: 0, khoaMau: 0, ghiNo: null, soCuoi: 0, tranC: {}, cham: [], nhanh: [], phanKich: 0, tapTrung: false, nghi: 0, chay: 0, truVung: 0, hoiTuong: 0, vq: null, bayLa: false, cheCho: null, vungLuc: 0, chanKC: 0, chieuCuoi: null, phanQ: null, heHoi: 1, noMau: null, bay: null, gay: null, khongDay: false, dem: 1, gayRa: 0, guc: false,
    bat: null, rot: null, quaMep: false, khien: [], dots: {}, nho: {}, soChieu: 0, hoaVang: 0, neo: 0, mienKC: 0, kiet: 0, mienST: 0, hoiKhuat: 0, hoiChienY: 0, giamHoi: null, giamKhien: null, khoaTD: null, dietQ: null, giamGiap: null, nhanhDanh: {}, chamDanh: null, thuGiam: {}, thuCong: {}, kk: null, trongBung: null, yeu: null, suy: null, troLucs: null, camKhien: 0, hopKin: null, phaK: 0, hutMach: null, dichHach: null, dangHo: false, matMau: 0, cau: 0, deVo: null, phanXu: 0, lu: null, hutThem: 0, biDanhLuc: 0, hucLuc: -9, trungLuc: -9, chanLuc: -1, tung: 0, tungLau: 0.75, vang: 0, cao: 0, hienV: false, tang: 0, hienLuc: -9, troi: 0, mu: 0, mienCung: 0, camLuot: 0, lai: {}, luot: {}, vo: null, dang: null, xuyen: false, vai: null, phepCuoi: null,
  };
}
