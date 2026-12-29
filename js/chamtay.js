// ĐIỀU KHIỂN CẢM ỨNG: cần trái để chạy, nút lớn để đánh, nút chiêu giữ và kéo để xoay hướng.
// Theo THIET_KE_TONG.md mục 10: giữ để xem vùng, thả để tung, kéo vào ✕ để hủy, chạm nhanh thì tự ngắm.
import { goc, kc } from './sim/sim.js';
import { dichNgam, tuApSat, tuNgam, khoaDuoc, khoaTheoHuong, huongPhep } from './ngam.js';
import { hinhO, HINH_DANH, coLienKet } from './view/giaodien.js';
import { iconDo } from './view/icon.js';
import { choNut, heNut, moNut, moCan } from './tuychinh.js';
const BAN_KINH = 54, NGUONG_KEO = 16;

export class ChamTay {
  constructor(goc) {
    this.e = goc; this.can = null; this.nut = new Map(); this.lenh = null; this.danh = false; this.huyBuoc = false; this.nho = {};
    goc.innerHTML = '<div class="vung"></div><div class="can"><i></i></div><div class="cum"></div><div class="huy">✕</div>';
    [this.vung, this.eCan, this.cum, this.eHuy] = goc.children; this.nutCan = this.eCan.firstChild; this.eCan.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 100 100"><path d="M43 13l7-7 7 7M43 87l7 7 7-7M13 43l-7 7 7 7M87 43l7 7-7 7"/></svg>');
    const v = this.vung;
    v.addEventListener('pointerdown', e => { if (this.can) return; v.setPointerCapture(e.pointerId); this.can = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; this.eCan.style.left = e.clientX + 'px'; this.eCan.style.top = e.clientY + 'px'; this.eCan.classList.add('dang'); this.veCan(); });
    v.addEventListener('pointermove', e => { const c = this.can; if (!c || c.id !== e.pointerId) return; let x = e.clientX - c.x, y = e.clientY - c.y; const l = Math.hypot(x, y); if (l > BAN_KINH) { x *= BAN_KINH / l; y *= BAN_KINH / l; } c.dx = x / BAN_KINH; c.dy = y / BAN_KINH; this.veCan(); });
    const thoi = e => { if (this.can?.id === e.pointerId) { this.can = null; this.eCan.classList.remove('dang'); this.eCan.style.left = this.eCan.style.top = ''; this.nutCan.style.transform = ''; } };
    v.addEventListener('pointerup', thoi); v.addEventListener('pointercancel', thoi);
  }
  dangKeo(n, e) {
    n.dx = e.clientX - n.x; n.dy = e.clientY - n.y; const l = Math.hypot(n.dx, n.dy), b = n.b; if (l > NGUONG_KEO) n.keo = true; else if (l < NGUONG_KEO * 0.6) n.keo = false; const h = this.eHuy.getBoundingClientRect(); n.huy = Math.hypot(e.clientX - h.left - h.width / 2, e.clientY - h.top - h.height / 2) < h.width * 0.75; this.eHuy.classList.add('hien'); this.eHuy.classList.toggle('trung', n.huy); const m = Math.min(1, 50 / (l || 1)); b.lastChild.style.transform = `translate(${n.dx * m}px,${n.dy * m}px)`; b.classList.toggle('keo', n.keo);
  }
  khoa(v) { this.khoaMoi = { v, het: performance.now() + 250 }; navigator.vibrate?.(12); }
  /** Địch sẽ bị khóa nếu thả tay lúc đang kéo nút đánh */
  nhamKeo() { const K = this.keoDanh; return K && K.g !== null && this.tr ? khoaTheoHuong(this.tr, this.u, K.g) : null; }
  /** Vòng tầm đánh: 0 là tắt, 1 là vừa chạm (hiện nhẹ nửa giây rồi mờ đi), 2 là đang giữ (hiện tới khi buông) */
  get hienTam() { const l = performance.now() - (this.lucDanh ?? -1e9); return this.keoDanh && l > 220 ? 2 : this.keoDanh || l < 500 ? 1 : 0; }
  /** Ảnh địch cạnh cụm nút: hiện khi địch trong 12 đv, đang khóa thì hiện mãi. anh(d) trả về ảnh đại diện */
  veKhoa(tr, u, anh) {
    const K = u.nhamKhoa?.d, ds = u.mau > 0 && !tr.xong ? khoaDuoc(tr, u, 12) : []; if (K !== undefined && !ds.some(d => d.ben === K)) ds.push(tr.tuong[K]); ds.sort((a, b) => a.ben - b.ben);
    (this.oKhoa || []).forEach((o, i) => { const d = ds[i] || null; if (o.d !== d) { o.d = d; o.b.hidden = !d; o.anh = null; if (d) o.b.setAttribute('aria-label', 'Khóa ' + d.gt.ten); } if (!d) return; const a = anh(d); if (a && a !== o.anh) { o.anh = a; o.cv.getContext('2d').drawImage(a, 0, 0, 96, 96); } o.b.classList.toggle('dang', K === d.ben); const p = Math.round(Math.max(0, d.mau / d.mauMax) * 100); if (p !== o.p) { o.p = p; o.mau.style.setProperty('--p', p + '%'); } });
  }
  veCan() { this.nutCan.style.transform = `translate(${this.can.dx * 36}px,${this.can.dy * 36}px)`; }
  dung(u, tran = null) {
    this.nut.clear(); this.lenh = null; this.danh = false; this.cum.innerHTML = ''; this.o = []; this.u = u; if (u) this.cum.style.setProperty('--m', '#' + (u.gt.mau || 0x4a4668).toString(16).padStart(6, '0')); this.e.hidden = !u; this.eHuy.classList.remove('hien', 'trung'); if (!u) return;
    this.cacNut = []; const tao = (lop, html, k, them = 0) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'nc ' + lop; b.innerHTML = html; this.cacNut.push([b, k, them]); this.cum.append(b); return b; };
    const d = tao('danh', HINH_DANH[u.gt.danh.xa ? 'xa' : 'gan'], 'danh'); d.setAttribute('aria-label', 'Đánh thường');
    this.eDanh = d; d.addEventListener('pointerdown', e => { d.setPointerCapture(e.pointerId); const r = d.getBoundingClientRect(); this.keoDanh = { x: r.left + r.width / 2, y: r.top + r.height / 2, g: null }; this.lucDanh = performance.now(); this.danh = true; d.classList.add('an'); });
    d.addEventListener('pointermove', e => { const K = this.keoDanh; if (!K) return; const x = e.clientX - K.x, y = e.clientY - K.y; K.g = Math.hypot(x, y) > d.offsetWidth * 0.62 ? Math.atan2(x, y) : null; if (K.g !== null) this.danh = false; d.classList.toggle('keo', K.g !== null); });      // kéo ra khỏi nút: thôi đánh, đang chọn người để khóa
    for (const k of ['pointerup', 'pointercancel']) d.addEventListener(k, () => { const K = this.keoDanh; if (K && K.g !== null && k === 'pointerup') { const q = this.nhamKeo(); if (q) this.khoa(q.ben); } this.keoDanh = null; this.danh = false; d.classList.remove('an', 'keo'); });
    this.oKhoa = [0, 1].slice(0, tran?.doi2 ? 2 : 1).map(i => { const b = tao('khoa', '<canvas width="96" height="96"></canvas><i></i>', 'khoa'); b.hidden = true; b.dataset.i = i; b.style.setProperty('--day', i); const o = { b, cv: b.firstChild, mau: b.lastChild, d: null }; b.addEventListener('pointerdown', () => { if (o.d) this.khoa(this.u.nhamKhoa?.d === o.d.ben ? -1 : o.d.ben); }); return o; });
    for (const k in u.gt.chieu) {
      const c = u.gt.chieu[k], b = tao(k, `<b class="h">${hinhO(u.id, c.kieu)}</b><div class="hoi"></div><span></span><i class="l"></i><u></u>`, k); b.setAttribute('aria-label', c.ten);
      this.o.push({ e: b, tron: true, u, k, kieu: c.kieu, hinh: b.querySelector('.h'), hoi: b.querySelector('.hoi'), so: b.querySelector('span'), luot: b.querySelector('.l') });
      b.addEventListener('pointerdown', e => { const c = u.lai[k]?.c || u.gt.chieu[k]; if (!u.lai[k] && (!u.capC[k] || (u.luot?.[k] ? u.luot[k].n < 1 : u.hoi[k] > 0) || u.mana < c.mana)) { b.classList.remove('lac'); void b.offsetWidth; b.classList.add('lac'); return; } b.setPointerCapture(e.pointerId); const r2 = b.getBoundingClientRect(), n = { id: e.pointerId, k, c, b, x: r2.left + r2.width / 2, y: r2.top + r2.height / 2, dx: 0, dy: 0, keo: false, huy: false }; this.nut.set(e.pointerId, n); b.classList.add('an'); if (c.giu) this.lenh = { k, het: performance.now() + 300 }; });
      b.addEventListener('pointermove', e => { const n = this.nut.get(e.pointerId); if (!n) return; this.dangKeo(n, e); });
      const tha = e => { const n = this.nut.get(e.pointerId); if (!n) return; this.nut.delete(e.pointerId); const c = n.c; b.classList.remove('an', 'keo'); b.lastChild.style.transform = ''; this.eHuy.classList.remove('hien', 'trung');
        if (n.huy || e.type === 'pointercancel') { if (c.giu) { this.huyBuoc = true; this.lenh = null; } return; }
        this.nho[k] = n.keo ? Math.atan2(n.dx, n.dy) : null; this.nhoXa = n.keo ? this.xaKeo(n) : null; if (!c.giu) this.lenh = { k, het: performance.now() + 300, luc: performance.now() }; };
      b.addEventListener('pointerup', tha); b.addEventListener('pointercancel', tha);
    }
    for (const k of ['phep', 'tb', 'phep2', 'tb2']) {                       // phép bổ trợ, trang bị: giữ thì hiện trước sẽ ra sao, kéo để xoay, thả là dùng, kéo vào ✕ là hủy. Chạm nhanh thì theo cần chạy
      if (!u[k]) continue; const b = tao(k.replace('2', ''), `<em>${iconDo(u[k].id)}</em><div class="hoi"></div><span></span><u></u>`, k); b.dataset.k = k; b.setAttribute('aria-label', u[k].ten);
      this.o.push({ e: b, u, k, doDo: true, c: { hoi: [u[k].hoi], mana: 0 }, hoi: b.querySelector('.hoi'), so: b.querySelector('span') });
      b.addEventListener('pointerdown', e => { if (u.hoi[k] > 0) { b.classList.remove('lac'); void b.offsetWidth; b.classList.add('lac'); return; } b.setPointerCapture(e.pointerId); const r = b.getBoundingClientRect(); this.giuDo = { id: e.pointerId, k, b, x: r.left + r.width / 2, y: r.top + r.height / 2, dx: 0, dy: 0, keo: false, huy: false }; b.classList.add('an'); });
      b.addEventListener('pointermove', e => { const n = this.giuDo; if (n?.id === e.pointerId) this.dangKeo(n, e); });
      const tha = e => { const n = this.giuDo; if (n?.id !== e.pointerId) return; this.giuDo = null; b.classList.remove('an', 'keo'); b.lastChild.style.transform = ''; this.eHuy.classList.remove('hien', 'trung'); if (!n.huy && e.type !== 'pointercancel') this.bamDo = { k, het: performance.now() + 250, g: n.keo ? Math.atan2(n.dx, n.dy) : null }; };
      b.addEventListener('pointerup', tha); b.addEventListener('pointercancel', tha);
    }
    if (tran && coLienKet(tran, u)) {                                       // nút Liên Kết đè lên chỗ nút trang bị, chỉ hiện khi bấm được
      const b = tao('lk', `<b class="h">${hinhO(u.id, 'lienKetO')}</b><label></label><u></u>`, 'tb', 4); b.dataset.k = 'tb'; b.hidden = true; b.setAttribute('aria-label', 'Liên Kết');
      this.o.push({ e: b, u, lk: true, thay: this.o.find(o => o.k === 'tb')?.e, nhan: b.querySelector('label') }); b.addEventListener('pointerdown', () => { this.bamDo = { k: 'lk', het: performance.now() + 250 }; });
    }
    this.xep();
  }
  /** Đặt chỗ, cỡ, độ mờ theo tùy chỉnh của người chơi. Gọi lại khi xoay máy hoặc vừa chỉnh xong */
  xep() {
    for (const [b, k, them] of this.cacNut || []) { const c = choNut(k); b.style.cssText = `--x:${c.x};--y:${c.y};--c:${c.co + them}`; } const c = choNut('can'), h = choNut('huy'), S = this.e.style;
    for (const [k, v] of [['--cx', c.x], ['--cy', c.y], ['--ck', heNut('can')], ['--hx', h.x], ['--hy', h.y], ['--hc', h.co], ['--mocan', moCan()], ['--mo', moNut()]]) S.setProperty(k, v);
  }
  buong() { this.can = null; this.keoDanh = this.giuDo = this.khoaMoi = null; this.nut.clear(); this.danh = false; this.lenh = null; this.eCan.classList.remove('dang'); this.eCan.style.left = this.eCan.style.top = ''; this.nutCan.style.transform = ''; for (const { e } of this.o || []) { e.classList.remove('an', 'keo'); e.lastChild.style.transform = ''; } this.eHuy.classList.remove('hien', 'trung'); }
  xaKeo(n) { return n.c.xa ? n.c.xa * Math.min(1, Math.hypot(n.dx, n.dy) / 90) : null; }
  get huongCan() { const c = this.can; return c && Math.hypot(c.dx, c.dy) > 0.18 ? [c.dx, c.dy] : null; }
  huong(n, tr, u) { return n.keo ? Math.atan2(n.dx, n.dy) : tuNgam(tr, u, n.c, this.huongCan).g; }
  /** Ý định gửi cho luật đấu */
  doc(tr, u) {
    this.tr = tr; const d = dichNgam(tr, u), y = { danh: this.danh, danhKhong: this.danh }, c = this.can, T = q => tuNgam(tr, u, q, this.huongCan);
    if (c && Math.hypot(c.dx, c.dy) > 0.18) { const l = Math.hypot(c.dx, c.dy), k = l > 0.6 ? 1 / l : 1; y.mx = c.dx * k; y.mz = c.dy * k; }
    if (this.huyBuoc) { y.huy = true; this.huyBuoc = false; }
    if (this.khoaMoi) { if (performance.now() > this.khoaMoi.het) this.khoaMoi = null; else y.khoaDich = this.khoaMoi.v; }
    if (this.bamDo) { if (performance.now() > this.bamDo.het || u.hoi[this.bamDo.k] > 0) this.bamDo = null; else { y[this.bamDo.k] = true; y.huongDo = this.bamDo.g ?? this.huongPhep(tr, u, u[this.bamDo.k]); if (this.bamDo.k === 'lk' && !(u.choang > 0)) this.bamDo = null; } }
    const nut = [...this.nut.values()], giu = nut.find(n => n.c.giu); y.giu = !!giu; y.chuaKeo = !!giu && !giu.keo; y.dangGiu = {}; for (const n of nut) y.dangGiu[n.k] = true; if (u.nho?.tia) { const n = nut.find(n => n.k === 's3'); y.ngamTia = n ? this.huong(n, tr, u) : goc(u, d); } y.xa = (giu ? giu.keo ? this.xaKeo(giu) : null : this.nhoXa) ?? kc(u, d);
    const dat = (k, c) => { const n = giu?.k === k && giu.keo ? this.huong(giu, tr, u) : giu?.k === k ? null : this.nho[k]; if (n != null) { y.ngam = n; y.keo = true; return; } const t = T(c); y.ngam = t.g; y.keo = t.keo || giu?.k === k; if (this.nhoXa == null || giu?.k === k) y.xa = t.xa; }, g = u.gay;      // kéo tay thì theo tay, chạm nhanh thì tự ngắm
    if (g && g.ten !== 'danh') dat(g.ten, g.c);
    if (this.lenh && u.gay && performance.now() - this.lenh.luc < 900) this.lenh.het = Math.max(this.lenh.het, performance.now() + 150);
    tuApSat(tr, u, y);
    if (this.lenh) { if (performance.now() > this.lenh.het) this.lenh = null; else { const k = this.lenh.k; y.chieu = k; dat(k, u.lai[k]?.c || u.gt.chieu[k]); } }
    return y;
  }
  huongPhep(tr, u, P) { return huongPhep(tr, u, P, this.huongCan); }
  /** Chiêu đang giữ để xem trước vùng: {k, c, huong, xa} hoặc null */
  xem(tr, u) { const n = [...this.nut.values()].find(n => !n.c.giu); if (!n || u.gay) return null; if (n.keo) return { k: n.k, c: n.c, keo: true, huy: n.huy, huong: Math.atan2(n.dx, n.dy), xa: this.xaKeo(n) ?? undefined }; const t = tuNgam(tr, u, n.c, this.huongCan); return { k: n.k, c: n.c, huong: t.g, xa: Math.min(n.c.xa || 0, t.xa) || undefined }; }
  /** Phép đang giữ: {k, P, huong} hoặc null */
  xemDo(tr, u) { const n = this.giuDo; return n && !n.huy ? { k: n.k, P: u[n.k], huong: n.keo ? Math.atan2(n.dx, n.dy) : this.huongPhep(tr, u, u[n.k]) } : null; }
}
