// ĐỒNG BỘ TRẬN QUA MẠNG. Không biết gì về hình và về WebSocket, nên trang kiểm tra chạy được với "máy chủ giả".
// Cách làm: mọi máy cùng tính một trận từ cùng một hạt ngẫu nhiên. Máy chủ chỉ chuyển PHÍM BẤM, đánh số theo đúng một thứ tự, gửi cho tất cả kể cả người bấm.
// Trận chạy theo khung (1 khung = 2 bước luật = 1/30 giây). Khung n chỉ chạy khi đã có phím của mọi người ở khung n. Phím bấm bây giờ dùng cho khung sau đó vài nhịp (this.tre), vừa đủ để kịp đi một vòng qua mạng.
// Ai rớt mạng thì máy đánh thay, vào lại thì nhận nhật ký từ đầu hiệp, tính bù thật nhanh rồi xin cầm lại tướng.
import { DT, SAN, TUONG, sanVoDai } from './sim/data.js';
import { TranDau, ngauNhien } from './sim/sim.js';
import { taoMay } from './sim/ai.js';
import { Solo, raLenh } from './sim/solo.js';
import { VoDai, bocGhe, TEN_XANH } from './sim/vodai.js';
import { raLenhDoi, CACH_DOI, LENH_DOI } from './sim/naodoi.js';
import { goi, moGoi, goiBen, nhanBen, vanTay } from './sim/goi.js';

export const NHIP_VANG = 15, TRE_LAI = 8, SOI = 60;                                  // khung mỗi nhịp của máy chủ khi vắng người; khung chừa lại lúc cầm lại tướng; bao nhiêu khung thì so dấu vân tay
const CO = ['danh', 'danhKhong', 'giu', 'chuaKeo', 'huy', 'phep', 'tb', 'tb2', 'phep2', 'lk'], O = ['p', 's1', 's2', 's3', 's4'];
const so = (v, n) => v === undefined || v === null || !isFinite(v) ? null : Math.round(v * n);
/** Nén ý định của người chơi thành một mảng số nguyên ngắn. lan: số thứ tự lần bấm chiêu; lenh: mệnh lệnh kèm theo */
export function nen(y, lan = 0, lenh = null) {
  let c = 0; CO.forEach((k, i) => { if (y[k]) c |= 1 << i; }); if (y.keo === true) c |= 1 << 10; else if (y.keo === false) c |= 1 << 11; O.forEach((k, i) => { if (y.dangGiu?.[k]) c |= 1 << 12 + i; });
  const r = [c, so(y.mx || 0, 100), so(y.mz || 0, 100), so(y.ngam, 1000), so(y.xa, 100), y.chieu ? O.indexOf(y.chieu) + 1 : 0, y.chieu ? lan : 0, so(y.huongDo, 1000), so(y.ngamTia, 1000), lenh?.length ? lenh : null];
  while (r.length > 1 && (r.at(-1) === null || (r.at(-1) === 0 && [1, 2, 5, 6].includes(r.length - 1)))) r.pop(); return r;
}
export function giai(a) {
  const c = a[0] | 0, y = { mx: (a[1] || 0) / 100, mz: (a[2] || 0) / 100, dangGiu: {}, lan: a[6] || 0 }; CO.forEach((k, i) => { y[k] = !!(c & 1 << i); }); if (c & 1 << 10) y.keo = true; else if (c & 1 << 11) y.keo = false; O.forEach((k, i) => { if (c & 1 << 12 + i) y.dangGiu[k] = true; });
  if (a[3] != null) y.ngam = a[3] / 1000; if (a[4] != null) y.xa = a[4] / 100; if (a[5]) y.chieu = O[a[5] - 1]; if (a[7] != null) y.huongDo = a[7] / 1000; if (a[8] != null) y.ngamTia = a[8] / 1000; return y;
}

/** KÊNH: một trận đang đấu, chạy theo phím của những người trong trận đó */
export class Kenh {
  /** dau: tham số của TranDau (trừ dieuKhien); ghe: số ghế của người cầm từng tướng, -1 là máy; tay: người tự đánh, không thì chỉ ra lệnh; vang: ghế nào đang vắng */
  constructor(dau, ghe, { tay = true, kho = 'vua', vang = [], cap = null, so = 0 } = {}) {
    this.cap = cap; this.so = so; this.tay = tay; this.f = 0; this.pha = 0; this.moc = -1; this.troi = 0; this.khiVan = null; this.hien = ghe.map(() => null);
    this.o = ghe.map((g, i) => ({ ghe: g, i, y: [], cuoi: -1, song: !vang.includes(g), xongLan: 0, luot: 3, sau: 0, ra: null })).filter(o => o.ghe >= 0);
    const may = ghe.map(() => taoMay(kho)); this.tran = new TranDau({ ...dau, dieuKhien: ghe.map((_, i) => (tr, u) => { const y = this.hien[i]; return y ? { ...y } : may[i](tr, u); }) });
  }
  cua(ghe) { return this.o.find(o => o.ghe === ghe); }
  /** Được chạy tới khung nào */
  get han() { if (!this.o.length) return Infinity; let r = Infinity; for (const o of this.o) if (o.song) r = Math.min(r, o.cuoi); return r === Infinity ? this.moc + this.troi : r; }
  /** Đang phải chờ phím của ai */
  get choAi() { const h = this.han; return this.o.filter(o => o.song && o.cuoi === h).map(o => o.ghe); }
  /** Nhận một dòng nhật ký. Mọi máy nhận cùng thứ tự nên cùng ra một kết quả */
  nhan(m) {
    if (m.k === 'nhip') { if (!this.o.some(o => o.song)) this.troi += NHIP_VANG; return; }
    const o = this.cua(m.s); if (!o) return;
    if (m.k === 'i') { if (o.song && m.n === o.cuoi + 1) { o.y[m.n] = m.y; o.cuoi = m.n; } }
    else if (m.k === 'roi') { if (!o.song) return; o.song = false; if (!this.o.some(q => q.song)) { this.moc = Math.max(...this.o.map(q => q.cuoi)); this.troi = 0; } }
    else if (m.k === 'tro' && !o.song) { const h = this.han; o.song = true; o.cuoi = h + TRE_LAI; }
  }
  /** Một mệnh lệnh: [tên lệnh, tướng được chỉ hoặc -1] */
  lenh(o, k, i) {
    const tr = this.tran, u = tr.tuong[o.i]; if (!tr.doi2) return raLenh(tr, u, k);
    const phe = u.phe, Q = tr.lenhDoi[phe], ban = this.o.find(q => q !== o && q.i % 2 === phe); if (ban) { Q.luot = o.luot; Q.sau = o.sau; if (LENH_DOI[k] && ban.ra && ban.ra.k !== k && tr.t - ban.ra.t < 4) return false; }      // hai người chung đội: mỗi người 3 lượt riêng; bạn vừa ra lệnh khác thì chờ 4 giây
    if (Q.luot <= 0 || tr.t < Q.sau) return false; let ra = false;
    if (LENH_DOI[k]) ra = raLenhDoi(tr, phe, k, tr.tuong[i] || null);
    else { const v = tr.tuong[i]; if (!v || v.phe !== phe || (ban && v !== u)) return false; v.luotLenh = Q.luot; v.lenhSau = 0; const cu = v.luotLenh; ra = raLenh(tr, v, k); Q.luot = v.luotLenh; if (v.luotLenh < cu) Q.sau = tr.t + CACH_DOI; if (ra && tr.nao?.[phe]?.lenh) tr.nao[phe].lenh = null; }
    if (ra) { o.ra = { k, t: tr.t }; o.luot = Q.luot; o.sau = Q.sau; } return ra;
  }
  /** Chạy một bước luật. Trả về false nếu phải chờ phím */
  buoc() {
    const tr = this.tran; if (tr.xong) return false;
    if (this.pha === 0) {
      if (this.f > this.han) return false;
      for (const o of this.o) { const a = o.y[this.f]; this.hien[o.i] = null; if (!a) { tr.tuong[o.i].nguoi = false; continue; } if (this.tay) { const y = this.hien[o.i] = giai(a); if (y.chieu && y.lan === o.xongLan) y.chieu = undefined; tr.tuong[o.i].nguoi = true; } if (Array.isArray(a[9])) for (const l of a[9].slice(0, 3)) if (!this.lenh(o, l[0], l[1])) this.khiTuChoi?.(o, l[0]); }
    } else for (const y of this.hien) if (y) y.lk = y.huy = false;                      // nút chỉ tính một lần thì bỏ ở bước thứ hai
    tr.buoc();
    for (const e of tr.suKien) if (e.k === 'chieu') { const y = this.hien[e.u], o = y && this.o.find(o => o.i === e.u); if (o && y.chieu === e.ten) { o.xongLan = y.lan; y.chieu = undefined; } }      // chiêu đã ra thì những phím cùng lần bấm còn trên đường bị bỏ qua, khỏi bấm hai lần
    if ((this.pha ^= 1) === 0) { this.f++; if (this.f % SOI === 0) this.khiVan?.(this.f, vanTay(tr)); } return true;
  }
}

/** Dựng trận mới từ tin "bắt đầu" của máy chủ. Mọi máy ra cùng một đội hình */
export function dungTran({ hat, cfg, nguoi }) {
  const rnd = ngauNhien(hat), vd = cfg.che === 'vodai', n = vd ? 8 : 2, co = i => nguoi.find(x => x.ghe === i), sans = Object.keys(SAN).filter(k => vd || !SAN[k].voDai), san = SAN[cfg.san] && (vd || !SAN[cfg.san].voDai) ? cfg.san : sans[Math.floor(rnd() * sans.length)];
  const ids = Array.from({ length: n }, (_, i) => TUONG[co(i)?.tuong] ? co(i).tuong : null); if (vd) for (let i = 1; i < 8; i += 2) if (ids[i] && ids[i] === ids[i - 1]) ids[i] = null;                            // hai người chung đội không trùng tướng
  for (let i = 0; i < n; i++) if (!ids[i]) { const con = Object.keys(TUONG).filter(k => !ids.includes(k)); ids[i] = vd ? bocGhe(i, con, rnd) : con[Math.floor(rnd() * con.length)]; }
  const lo = i => !!(co(i) || (vd && co(i ^ 1)));                                       // ngồi một mình thì lo luôn việc mua sắm cho đồng đội máy
  if (vd) { const V = new VoDai([0, 1, 2, 3].map(d => ids.slice(d * 2, d * 2 + 2)), rnd, sanVoDai(SAN[san]), { kho: cfg.kho, nguoi: ids.map((_, i) => lo(i)) }); V.doi[0].ten = TEN_XANH; return V; }      // "Đội của bạn" chỉ đúng với người chơi một mình
  return new Solo(ids.map((id, i) => ({ id, may: !lo(i) })), rnd, SAN[san]);
}

/** VÁN CHƠI QUA MẠNG, nhìn từ ghế `toi`. gui(tin) gửi lên máy chủ, trả về false nếu đang mất mạng. bao(tên, dữ liệu) báo cho giao diện */
export class VanMang {
  constructor(bd, toi, { gui, bao = () => {} }) {
    this.bd = bd; this.cfg = bd.cfg; this.toi = toi; this.gui = gui; this.bao = bao; this.g = this.lan = this.dem = 0; this.kenh = []; this.xem = null; this.tre = 3; this.noi = true; this.daGui = null; this.lenhToi = null;
    this.nguoi = new Map(bd.nguoi.map(n => [n.ghe, n])); this.S = dungTran(bd); this.chup = goi(this.S);
  }
  get vd() { return !!this.S.voDai; }
  /** Những tướng do mình mua sắm */
  get cuaToi() { return this.vd && !this.nguoi.has(this.toi ^ 1) ? [this.toi, this.toi ^ 1] : [this.toi]; }
  get chungDoi() { return this.vd && this.nguoi.has(this.toi ^ 1); }
  get conToi() { return !this.vd || this.S.doi[this.toi >> 1].hp > 0; }
  /** Bấm "Vào hiệp": gửi phần của mình và chờ mọi người */
  sanSang() {
    const b = {}, D = this.vd && this.S.doi[this.toi >> 1]; if (this.conToi) for (const i of this.cuaToi) b[i] = goiBen(this.S.ben[i]); if (D) this.lenhToi = [...D.lenh];
    this.daGui = { k: 'cong', g: this.g + 1, d: { b, chup: this.chup, ...(D && (!this.chungDoi || !(this.toi & 1)) ? { doi: { chienThuat: D.chienThuat, lenh: D.lenh } } : {}) } }; this.gui(this.daGui);
  }
  /** Mọi tin của máy chủ trong lúc đấu */
  nhan(m) {
    if (m.k === 'du') this.dem = 0; if (['du', 'i', 'roi', 'tro', 'nhip'].includes(m.k)) this.dem++;
    if (m.k === 'du') this.moHiep(m); else if (m.k === 'h') { if (m.s !== this.toi) this.soVan(m, false); } else for (const k of this.kenh) k.nhan(m);
    if ((m.k === 'roi' || m.k === 'tro') && m.s === this.toi) { this.dangXin = false; if (m.k === 'tro') { const o = this.cua?.cua(this.toi); if (o) this.guiN = o.cuoi + 1; } } if (['roi', 'tro', 'san'].includes(m.k)) this.bao(m.k, m);
  }
  moHiep(m) {
    this.g = m.g; this.lan = m.lan; this.daGui = null; const ds = Object.keys(m.ds).map(Number).sort((a, b) => a - b), S = this.S = moGoi(m.ds[ds[0]].chup), co = new Set(); S.rnd = ngauNhien(m.hat);
    for (const g of ds) { const d = m.ds[g]; for (const i in d.b) { nhanBen(S.ben[i], d.b[i]); co.add(+i); } if (d.doi && S.voDai) Object.assign(S.doi[g >> 1], d.doi); }
    S.ben.forEach((b, i) => { if (b.may || co.has(i) || (S.voDai && S.doi[i >> 1].hp <= 0)) return; if (b.moiLoi) S.mayLoi(b); S.mayChuanBi(b); S.mayThem?.(b); });                     // ai vắng lúc chuẩn bị thì máy mua hộ
    this.kenh = (S.voDai ? S.cap2 : [null]).map((c, so) => { const ghe = c ? [c.a * 2, c.b * 2, c.a * 2 + 1, c.b * 2 + 1].map((g, i) => c.ma && i % 2 ? -1 : g) : [0, 1], ben = c ? S.benTran(c) : S.benDau(); return new Kenh({ ben, hat: Math.floor(S.rnd() * 1e9), san: S.san, ...(c ? S.doiTran(c) : {}) }, ghe.map(g => this.nguoi.has(g) ? g : -1), { tay: this.cfg.kieu === 'tay', kho: this.cfg.kho, vang: m.vang, cap: c, so }); });
    if (S.voDai && this.lenhToi && this.chungDoi) S.doi[this.toi >> 1].lenh = this.lenhToi;
    this.van = new Map(); this.vanKia = []; this.daBaoLech = false; for (const k of this.kenh) k.khiVan = (n, v) => { this.van.set(k.so + ':' + n, v); const h = { k: 'h', g: this.ma, c: k.so, n, v }; if (!this.dangBu) this.gui(h); this.soVan(h, true); };
    this.cua = this.kenh.find(k => k.cua(this.toi)) || null; this.xem = this.cua || this.kenh.find(k => k.o.length) || this.kenh[0]; this.i = this.cua ? this.cua.cua(this.toi).i : null; this.guiN = 0; this.lanBam = 0; this.bamCu = null; this.lenhCho = []; this.tich = 0; this.nghen = false; this.dangXin = false; this.choTu = 0; this.hopLe = true;
    if (this.cua) this.cua.khiTuChoi = (o, k) => { if (o.ghe === this.toi) this.bao('tuChoi', k); }; this.bao('du', m);
  }
  get ma() { return this.g + '.' + this.lan; }
  /** So dấu vân tay với máy khác; lệch thì xin đánh lại hiệp */
  soVan(h, minh) {
    if (!minh) this.vanKia.push(h); if (this.daBaoLech) return; const K = this.vanKia; this.vanKia = K.filter(q => { if (q.g !== this.ma) return q.g > this.ma; const v = this.van?.get(q.c + ':' + q.n); if (v === undefined) return true; if (v !== q.v && !this.daBaoLech) { this.daBaoLech = true; this.gui({ k: 'lam', g: this.g, lan: this.lan }); this.bao('lech', q); } return false; });
  }
  /** Ra lệnh: đi kèm phím ở khung kế tiếp */
  raLenh(k, i = -1) { if (this.cua && this.lenhCho.length < 3) this.lenhCho.push([k, i]); }
  guiPhim(doc) {
    const k = this.cua, o = k?.cua(this.toi); if (!o?.song || !this.noi) return; let y = null;
    while (this.guiN <= k.f + this.tre && this.guiN - k.f < 40) {
      if (!y) { y = k.tay ? doc(k.tran, k.tran.tuong[o.i]) || {} : {}; if (y.chieu && y.lanBam !== this.bamCu) { this.bamCu = y.lanBam; this.lanBam++; } }
      this.gui({ k: 'i', n: this.guiN++, y: nen(y, this.lanBam, this.lenhCho) }); this.lenhCho = []; y.lk = y.huy = false;
    }
  }
  /** Chạy trận đang xem thêm dt giây. doc(tran, tuong) đọc phím của mình; sau() cho hình xử lý sau từng bước. Trả về phần lẻ để vẽ mượt */
  tien(dt, doc, sau) {
    const k = this.xem, T = k.tran; if (T.xong) return 1; const dau = performance.now(); this.xinLai();
    const thua = k.han - k.f, du = k === this.cua && !k.cua(this.toi).song ? 0 : this.tre, nhanh = !k.o.length || thua === Infinity ? 1 : thua > du + 40 ? 12 : thua > du + 5 ? 1.5 : thua > du + 2 ? 1.07 : 1; this.tich = Math.min(this.tich + dt * nhanh, 0.6);      // bị bỏ lại thì chạy nhanh cho kịp; đang chờ cầm lại tướng thì phải đuổi tới tận khung mới nhất
    while (this.tich >= DT && !T.xong) {
      if (k.pha === 0) { this.guiPhim(doc); if (this.nghen && k.han < k.f + 1) break; this.nghen = false; }                                                            // vừa phải chờ thì đợi dư một khung rồi chạy tiếp, đỡ giật liên tục
      if (!k.buoc()) { this.nghen = true; this.choTu ||= dau; break; } this.choTu = 0; this.tich -= DT; sau?.(); if (performance.now() - dau > 24) { this.tich = Math.min(this.tich, DT * 2); break; }
    }
    if (this.nghen) this.tich = Math.min(this.tich, DT * 1.99); return T.xong ? 1 : Math.min(1, this.tich / DT);
  }
  /** Đang chờ mạng bao nhiêu giây rồi, và chờ ai */
  get cho() { return this.nghen && this.choTu && !this.xem.tran.xong ? { giay: (performance.now() - this.choTu) / 1000, ghe: this.xem.choAi } : null; }
  /** Các trận khác của vòng, chạy ngầm trong tối đa ms mili giây */
  ngam(ms) { const h = performance.now() + ms; for (const k of this.kenh) if (k !== this.xem) while (!k.tran.xong && performance.now() < h) { let i = 0; for (; i < 8 && k.buoc(); i++) k.tran.suKien.length = 0; if (!i) break; } }
  /** Tính bù sau khi vào lại. Trả về true khi đã kịp */
  bu(ms) { const h = performance.now() + ms; let xong = true; for (const k of this.kenh) { let i = 0; while (k.buoc()) { k.tran.suKien.length = 0; if (++i % 16 === 0 && performance.now() > h) return false; } if (k.o.length === 0 && !k.tran.xong) xong = false; } return xong; }
  /** Tướng của mình đang do máy đánh mà đã chạy kịp thì xin cầm lại */
  xinLai() { const o = this.cua?.cua(this.toi); if (o && !o.song && this.noi && !this.dangXin && !this.cua.tran.xong && this.cua.f >= this.cua.han - 3) this.dangXin = this.gui({ k: 'tro' }) !== false; }
  get hetHiep() { return this.kenh.length > 0 && this.kenh.every(k => k.tran.xong); }
  /** Mọi trận của hiệp đã xong: tính kết quả, giống hệt nhau trên mọi máy. Trả về true nếu cả ván đã xong */
  ketHiep() { const S = this.S; let het; if (S.voDai) { for (const k of this.kenh) S.ghi(k.cap, k.tran); this.cap2 = S.cap2; het = S.ketVong(); } else het = S.ketHiep(this.kenh[0].tran); this.kenh = []; this.chup = goi(S); if (this.lenhToi && this.chungDoi) S.doi[this.toi >> 1].lenh = this.lenhToi; return het; }
  /** Mạng nối lại mà trang vẫn còn nguyên: chỉ cần phần nhật ký còn thiếu. Trả về false nếu phải dựng lại từ đầu */
  noiLai(m) {
    if (m.g !== this.g || (m.nk[0]?.k === 'du' ? m.nk[0].lan : 0) !== this.lan || m.nk.length < this.dem) return false; this.noi = true; this.dangXin = false; for (const x of m.nk.slice(this.dem)) this.nhan(x); if (this.daGui && !m.san.includes(this.toi)) this.gui(this.daGui); return true;
  }
  /** Vào lại khi trang đã tải mới: dựng từ nhật ký */
  static lai(m, toi, dd) { const v = new VanMang(m.bd, toi, dd); v.dangBu = true; for (const x of m.nk) v.nhan(x); return v; }
}
