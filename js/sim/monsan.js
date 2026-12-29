// BỐN VẬT THỂ CÓ Ở MỌI SÂN (BAN_DO_MOI.md mục 4): Cây Sự Sống, Đá Tỏa Sáng, Cây Sức Mạnh, Hoa Sinh Mệnh.
// Thân cây và đá là vật có `mon`: trúng đòn thì gọi hàm đó thay cho trừ máu. mauMax = 0 là đang không đánh được (đạn đi xuyên, máy và người không nhắm).
import { DT } from './data.js';
import { kc, hyp } from './toan.js';
import { MS } from './monso.js';
import { viecMon } from './mayviec.js';
const HINH = { song: 'cayMS', sang: 'daMS', suc: 'cayMMS' }, SUC_MANH = { nhan: (tr, u) => 1 + MS.song.them * (u.nhoTran?.sucManh || 0) };
/** Đang đứng yên, không bị khống chế, không vừa trúng đòn: đủ điều kiện ăn hoa hoặc bấm món của sân */
export const yenTay = (tr, u) => songM(u) && !u.gay && hyp(u.vx, u.vz) < 0.3 && !(u.choang > 0 || u.troi > 0 || u.cam > 0 || u.mu > 0 || u.hoangS || u.kk || u.tung > 0) && !((u.biDanhLuc ?? -9) > tr.t - DT * 1.5);
const songM = u => u.mau > 0 && !u.khach && !u.bay && !u.bat && !(u.vang > 0) && !(u.cao > 0.4);

export class MonSan {
  constructor(tr) {
    this.tr = tr; const M = tr.san.mon; this.ds = []; this.qua = []; this.soQ = 0;
    for (const k of ['song', 'sang', 'suc']) (M[k] || []).forEach(([x, z], i) => { const o = { k, i, x, z, co: false, luc: MS[k].tu, con: 0, v: null, S: MS[k] }; this.ds.push(o); o.v = tr.themVat({ loai: HINH[k], u: 0.5, dia: true, x, z, r: MS[k].than, mauMax: 1, don: true, khongDap: true, oMS: o, can: { x, z, r: MS[k].than }, chiDanh: k === 'suc', mon: (t, v, u, danh) => this.trung(o, u, danh), vo: () => { o.het = true; o.co = false; } }); o.v.mauMax = 0; });
    const H = M.hoa || [[0, 0]], [x, z] = H[H.length > 1 ? Math.floor(tr.rnd() * H.length) : 0]; this.hoa = { x, z, tt: M.hoa ? 'cho' : 'het', luc: MS.hoa.no, an: {} };                     // mỗi hiệp một bông, chỗ có hai điểm thì bốc một
    for (const u of tr.tuong) { u.mon.push(SUC_MANH); const n = u.nhoTran?.sucManh || 0; if (n) { u.mauMax *= 1 + MS.song.them * n; u.mau = u.mauMax; } }
    (tr.viecSan ??= []).push(viecMon);
  }
  /** Một món vừa trúng đòn. danh: đòn đánh thường. Trả về true nếu có tác dụng */
  trung(o, u, danh) {
    const tr = this.tr, t = tr.t; if (!o.co || !u?.cs) return false;
    if (o.k === 'suc') {
      if (!danh || tr.trieu || u.khach || kc(u, o) > o.S.gan + 0.1) return false; const nhip = 0.7 / Math.min(u.tranTD || 3, u.cs.tocDanh * tr.heDanh(u)); if (o.ai === u.ben && t - o.anT < nhip) return false;      // một lần đánh nhiều viên cũng chỉ ăn một lượt
      o.ai = u.ben; o.anT = t; o.con--; for (const k in u.hoi) if (k in u.gt.chieu) { u.hoi[k] *= 1 - o.S.bot; const L = u.luot[k]; if (L && L.n < L.max) L.t *= 1 - o.S.bot; } tr.hoiMau(u, o.S.hoi * u.mauMax); tr.taoKhien(u, o.S.khien * u.mauMax, o.S.giay); if (u.manaMax && !u.gt.nl) u.mana = Math.min(u.manaMax, u.mana + o.S.mana * u.manaMax);
      const b = u.sucCay?.het > t ? u.sucCay : u.sucCay = { n: 0, o: null }; b.n = Math.min(o.S.chong, b.n + 1); b.het = t + o.S.giay; tr.congThu(u, 'sucCay', o.S.giap * b.n, o.S.giay); if (!b.o || !u.nhanh.includes(b.o)) u.nhanh.push(b.o = { m: 0, t: 0 }); b.o.m = o.S.toc * b.n; b.o.t = o.S.giay;
      tr.bao('msSuc', { u: u.ben, i: o.i, x: o.x, z: o.z, con: o.con }); if (o.con <= 0) this.tat(o); return true;
    }
    this.tat(o);
    if (o.k === 'sang') { o.phe = u.phe; o.het1 = t + o.S.giay; tr.suong?.thapDen(u.phe, o.x, o.z, o.S.r, o.S.giay, true); tr.bao('msDa', { u: u.ben, i: o.i, x: o.x, z: o.z, phe: u.phe, r: o.S.r, giay: o.S.giay }); return true; }
    const g0 = tr.rnd() * 6.283, n = o.S.xanh + o.S.vang, ds = []; for (let i = 0; i < n; i++) { let p = null; for (let l = 0; l < 6 && !p; l++) { const g = g0 + i * 6.283 / n + l * 0.4, r = Math.max(0.95, o.S.r * (1 - 0.13 * l) - tr.rnd() * 0.5), q = { x: o.x + Math.sin(g) * r, z: o.z + Math.cos(g) * r, r: 0.25 }; if (Math.abs(q.x) < tr.bien.w - 0.5 && Math.abs(q.z) < tr.bien.h - 0.5 && !tr.chamVat(q)) p = q; } if (!p) continue; const q = { id: ++this.soQ, x: p.x, z: p.z, vang: i === n - 1, het: t + o.S.nam, tu: t + 0.25 }; this.qua.push(q); ds.push([q.id, q.x, q.z, q.vang]); }
    tr.bao('msCay', { u: u.ben, i: o.i, x: o.x, z: o.z, ds }); return true;
  }
  /** Quả xanh đang nằm mà phe này thấy */
  quaCua(phe) { const s = this.tr.suong; return this.qua.filter(q => !q.vang && !q.lay && (!s || s.thayDiem(phe, q))).map(q => ({ x: q.x, z: q.z, co: true, luc: 0 })); }
  tat(o) { o.co = false; o.con = 0; o.luc = this.tr.t + o.S.lai; o.v.mauMax = 0; }
  nhat(q, u) {
    const tr = this.tr, S = MS.song; q.lay = true; if (q.vang) { const n = u.nhoTran ??= {}, cu = n.sucManh || 0; if (cu < S.tran) { n.sucManh = cu + 1; const goc = u.mauMax / (1 + S.them * cu), them = goc * S.them; u.mauMax += them; u.mau += them; } } else { tr.hoiMau(u, S.hoi * u.mauMax); if (u.manaMax && !u.gt.nl) u.mana = Math.min(u.manaMax, u.mana + S.mana * u.manaMax); }
    tr.bao('msNhat', { u: u.ben, id: q.id, x: q.x, z: q.z, vang: q.vang, n: u.nhoTran?.sucManh || 0 });
  }
  buocHoa() {
    const tr = this.tr, t = tr.t, H = this.hoa, S = MS.hoa; if (H.tt === 'het') return; if (Math.abs(H.x) > tr.bien.w - 0.3 || Math.abs(H.z) > tr.bien.h - 0.3) { H.tt = 'het'; return; }
    if (H.tt === 'cho') { if (t >= S.nu) { H.tt = 'nu'; tr.bao('msNu', { x: H.x, z: H.z }); } return; } if (H.tt === 'nu') { if (t >= H.luc) { H.tt = 'no'; tr.bao('msNo', { x: H.x, z: H.z, r: S.r }); } return; }
    const xong = []; for (const u of tr.tuong) {
      const yen = kc(u, H) < S.r && yenTay(tr, u), cu = H.an[u.ben] || 0;
      if (!yen) { if (cu > 0) { H.an[u.ben] = 0; u.anHoa = 0; if (cu > 0.4) tr.bao('msDut', { u: u.ben, x: H.x, z: H.z }); } continue; }
      if (!cu) tr.bao('msAn', { u: u.ben, x: H.x, z: H.z, giay: S.an }); tr.hienHinh(u); tr.suong?.loRa(u, 0.15); u.anHoa = H.an[u.ben] = cu + DT; if (u.anHoa >= S.an) xong.push(u);
    }
    if (!xong.length) return; for (const u of tr.tuong) u.anHoa = 0; H.an = {};
    if (xong.length > 1) { H.tt = 'nu'; H.luc = t + S.cung; tr.bao('msHoaHuy', { x: H.x, z: H.z }); return; }                     // hai người xong cùng lúc thì không ai được
    const u = xong[0]; H.tt = 'het'; H.ai = u.ben; u.hoaHS = true; u.hoaHoi = { t: 0, n: 0 }; tr.bao('msAnXong', { u: u.ben, x: H.x, z: H.z });
  }
  buoc() {
    const tr = this.tr, t = tr.t, L = tr.L;
    for (const o of this.ds) if (!o.co && !o.het && t >= o.luc) { o.co = true; o.con = o.S.luot || 1; o.v.mauMax = 1; tr.bao('msChin', { not: o.k, i: o.i, x: o.x, z: o.z }); }
    if (tr.mam) { const R = tr.mam.r - 0.4; for (const o of this.ds) if (!o.het && o.x * o.x + o.z * o.z > R * R) { this.tat(o); o.het = true; o.v.het = 'rot'; } if (this.hoa.tt !== 'het' && this.hoa.x * this.hoa.x + this.hoa.z * this.hoa.z > R * R) { this.hoa.tt = 'het'; for (const u of tr.tuong) u.anHoa = 0; } }       // Hỏa Sơn vực mực: món nằm ngoài bàn đá thì chìm
    if (!this.daThu && !tr.sanYen && t >= Math.min(L.luaTu, L.voTu)) { this.daThu = true; for (const o of this.ds) if (o.k === 'sang' && !o.het) { o.phe = null; o.het1 = t + o.S.giay; for (const p of [0, 1]) tr.suong?.thapDen(p, o.x, o.z, o.S.r, o.S.giay, true); tr.bao('msDa', { i: o.i, x: o.x, z: o.z, phe: null, r: o.S.r, giay: o.S.giay }); } }      // sân bắt đầu thu hẹp: mọi đá sáng cho cả hai bên
    if (this.qua.length) { for (const q of this.qua) { if (t < q.tu) continue; const ds = tr.tuong.filter(u => songM(u) && kc(u, q) < MS.song.nhat + u.r); if (!ds.length) continue; ds.sort((a, b) => kc(a, q) - kc(b, q)); this.nhat(q, ds.length > 1 && Math.abs(kc(ds[0], q) - kc(ds[1], q)) < 0.03 && tr.rnd() < 0.5 ? ds[1] : ds[0]); } this.qua = this.qua.filter(q => !q.lay && t < q.het && Math.abs(q.x) < tr.bien.w && Math.abs(q.z) < tr.bien.h); }
    this.buocHoa();
    for (const u of tr.tuong) if (u.hoaHoi) { const h = u.hoaHoi, S = MS.hoa; if (u.mau <= 0) { u.hoaHoi = null; continue; } h.t += DT; const n = Math.min(6, Math.floor(h.t / S.hoiGiay * 6 + 1e-6)); if (n > h.n) { tr.hoiMau(u, S.hoi * u.mauMax * (n - h.n) / 6, 'chieu'); h.n = n; } if (n >= 6) u.hoaHoi = null; }
  }
  /** Tướng vừa hết máu. Trả về true nếu Hồi Sinh giữ lại: nằm chờ 2 giây rồi đứng dậy. Rớt vực, rớt hố thì không cứu được */
  gucHoa(u) {
    const tr = this.tr, S = MS.hoa; if (u.hsCho > 0) { if ((u.hsCho -= DT) > 0) { u.mau = 0; return true; } u.hsCho = 0; tr.doiDay(u, tr.t >= S.hsTreTu ? S.hsTre : S.hsMau); return true; }
    if (!u.hoaHS || u.rot || u.khach) return false; u.hoaHS = false; u.hsCho = S.hsCho; u.mau = 0; tr.bao('msNga', { u: u.ben, x: u.x, z: u.z, giay: S.hsCho }); return true;
  }
}
