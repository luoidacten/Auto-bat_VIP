// ĐIỀU KHIỂN CẢM ỨNG: cần trái để chạy, nút lớn để đánh, nút chiêu giữ và kéo để xoay hướng.
// Theo THIET_KE_TONG.md mục 10: giữ để xem vùng, thả để tung, kéo vào ✕ để hủy, chạm nhanh thì tự ngắm.
import { goc, kc } from './sim/sim.js';
import { hinhO, HINH_DANH, coLienKet } from './view/giaodien.js';
import { iconDo } from './view/icon.js';
import { choNut, heNut, moNut, moCan } from './tuychinh.js';
const BAN_KINH = 54, NGUONG_KEO = 16;

/** Giữ nút đánh mà không tự lái: tướng đánh gần tự bước tới địch đang ở ngay ngoài tầm, khỏi chém gió */
/** Địch để tự ngắm: đang thấy thì là chính nó; khuất chưa quá 6 giây thì là chỗ thấy lần cuối; chưa thấy thì phía trước mặt */
export function dichNgam(tr, u) {
  const d = tr.dich(u); if (!tr.suong || tr.thay(u, d)) return d; const c = tr.suong.cuoi[u.phe].get(d.ben); return c && tr.t - c.t < 6 ? { x: c.x, z: c.z, vx: 0, vz: 0, r: d.r } : { x: u.x + Math.sin(u.g) * 5, z: u.z + Math.cos(u.g) * 5, vx: 0, vz: 0, r: d.r };
}
export function tuApSat(tr, u, y) {
  if (y.danh && !y.mx && !y.mz && tr.monSan && (!u.gay || u.gay.da)) {                                       // không có địch gần: giữ nút đánh thì tự bước tới Cây Sức Mạnh đang ở ngay ngoài tầm
    const e = tr.dich(u); if (e.mau <= 0 || !tr.thay(u, e) || kc(u, e) - e.r > u.cs.tam + 3) { let o = null, x = u.cs.tam + 2.6; for (const q of tr.monSan.ds) { const l = kc(u, q) - q.v.r; if (q.co && l < x && (!tr.suong || tr.suong.thayDiem(u.phe, q))) { x = l; o = q; } } if (o && x > u.cs.tam - 0.05 && !(y.ngam !== undefined && Math.cos(y.ngam - goc(u, o)) < 0)) { const h = goc(u, o); y.mx = Math.sin(h); y.mz = Math.cos(h); y.danhKhong = false; return; } }
  }
  const d = tr.dich(u); if (!y.danh || y.mx || y.mz || u.gt.danh.xa || (u.gay && !u.gay.da) || d.mau <= 0 || d.vang > 0 || !tr.thay(u, d)) return; const k = kc(u, d) - d.r, h = goc(u, d); if (k < u.cs.tam - 0.1 || k > u.cs.tam + 3) return;
  if (y.ngam !== undefined && Math.cos(y.ngam - h) < 0) return; y.mx = Math.sin(h); y.mz = Math.cos(h); if (k > u.cs.tam) y.danhKhong = false;
}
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
  veCan() { this.nutCan.style.transform = `translate(${this.can.dx * 36}px,${this.can.dy * 36}px)`; }
  dung(u, tran = null) {
    this.nut.clear(); this.lenh = null; this.danh = false; this.cum.innerHTML = ''; this.o = []; this.u = u; if (u) this.cum.style.setProperty('--m', '#' + (u.gt.mau || 0x4a4668).toString(16).padStart(6, '0')); this.e.hidden = !u; this.eHuy.classList.remove('hien', 'trung'); if (!u) return;
    this.cacNut = []; const tao = (lop, html, k, them = 0) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'nc ' + lop; b.innerHTML = html; this.cacNut.push([b, k, them]); this.cum.append(b); return b; };
    const d = tao('danh', HINH_DANH[u.gt.danh.xa ? 'xa' : 'gan'], 'danh'); d.setAttribute('aria-label', 'Đánh thường');
    d.addEventListener('pointerdown', e => { d.setPointerCapture(e.pointerId); this.danh = true; d.classList.add('an'); }); for (const k of ['pointerup', 'pointercancel']) d.addEventListener(k, () => { this.danh = false; d.classList.remove('an'); });
    for (const k in u.gt.chieu) {
      const c = u.gt.chieu[k], b = tao(k, `<b class="h">${hinhO(u.id, c.kieu)}</b><div class="hoi"></div><span></span><i class="l"></i><u></u>`, k); b.setAttribute('aria-label', c.ten);
      this.o.push({ e: b, tron: true, u, k, kieu: c.kieu, hinh: b.querySelector('.h'), hoi: b.querySelector('.hoi'), so: b.querySelector('span'), luot: b.querySelector('.l') });
      b.addEventListener('pointerdown', e => { const c = u.lai[k]?.c || u.gt.chieu[k]; if (!u.lai[k] && (!u.capC[k] || (u.luot?.[k] ? u.luot[k].n < 1 : u.hoi[k] > 0) || u.mana < c.mana)) { b.classList.remove('lac'); void b.offsetWidth; b.classList.add('lac'); return; } b.setPointerCapture(e.pointerId); const r2 = b.getBoundingClientRect(), n = { id: e.pointerId, k, c, b, x: r2.left + r2.width / 2, y: r2.top + r2.height / 2, dx: 0, dy: 0, keo: false, huy: false }; this.nut.set(e.pointerId, n); b.classList.add('an'); if (c.giu) this.lenh = { k, het: performance.now() + 300 }; });
      b.addEventListener('pointermove', e => { const n = this.nut.get(e.pointerId); if (!n) return; n.dx = e.clientX - n.x; n.dy = e.clientY - n.y; const l = Math.hypot(n.dx, n.dy); if (l > NGUONG_KEO) n.keo = true; else if (l < NGUONG_KEO * 0.6) n.keo = false; const h = this.eHuy.getBoundingClientRect(); n.huy = Math.hypot(e.clientX - h.left - h.width / 2, e.clientY - h.top - h.height / 2) < h.width * 0.75; this.eHuy.classList.add('hien'); this.eHuy.classList.toggle('trung', n.huy); const m = Math.min(1, 50 / (l || 1)); b.lastChild.style.transform = `translate(${n.dx * m}px,${n.dy * m}px)`; b.classList.toggle('keo', n.keo); });
      const tha = e => { const n = this.nut.get(e.pointerId); if (!n) return; this.nut.delete(e.pointerId); const c = n.c; b.classList.remove('an', 'keo'); b.lastChild.style.transform = ''; this.eHuy.classList.remove('hien', 'trung');
        if (n.huy || e.type === 'pointercancel') { if (c.giu) { this.huyBuoc = true; this.lenh = null; } return; }
        this.nho[k] = n.keo ? Math.atan2(n.dx, n.dy) : null; this.nhoXa = n.keo ? this.xaKeo(n) : null; if (!c.giu) this.lenh = { k, het: performance.now() + 300, luc: performance.now() }; };
      b.addEventListener('pointerup', tha); b.addEventListener('pointercancel', tha);
    }
    for (const k of ['phep', 'tb', 'phep2', 'tb2']) {                       // phép bổ trợ, trang bị: chạm là dùng, hướng theo cần chạy
      if (!u[k]) continue; const b = tao(k.replace('2', ''), `<em>${iconDo(u[k].id)}</em><div class="hoi"></div><span></span><u></u>`, k); b.dataset.k = k; b.setAttribute('aria-label', u[k].ten);
      this.o.push({ e: b, u, k, doDo: true, c: { hoi: [u[k].hoi], mana: 0 }, hoi: b.querySelector('.hoi'), so: b.querySelector('span') });
      b.addEventListener('pointerdown', () => { if (u.hoi[k] > 0) { b.classList.remove('lac'); void b.offsetWidth; b.classList.add('lac'); return; } this.bamDo = { k, het: performance.now() + 250 }; });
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
  buong() { this.can = null; this.nut.clear(); this.danh = false; this.lenh = null; this.eCan.classList.remove('dang'); this.eCan.style.left = this.eCan.style.top = ''; this.nutCan.style.transform = ''; for (const { e } of this.o || []) { e.classList.remove('an', 'keo'); e.lastChild.style.transform = ''; } this.eHuy.classList.remove('hien', 'trung'); }
  /** Hướng tự ngắm: đón đầu nếu chiêu có đạn bay */
  tuNgam(u, d, c) { if (!c?.tocDan) return goc(u, d); const t = kc(u, d) / c.tocDan; return Math.atan2(d.x + d.vx * t - u.x, d.z + d.vz * t - u.z); }
  xaKeo(n) { return n.c.xa ? n.c.xa * Math.min(1, Math.hypot(n.dx, n.dy) / 90) : null; }
  huong(n, u, d) { return n.keo ? Math.atan2(n.dx, n.dy) : this.tuNgam(u, d, n.c); }
  /** Ý định gửi cho luật đấu */
  doc(tr, u) {
    const d = dichNgam(tr, u), y = { danh: this.danh, danhKhong: this.danh }, c = this.can;
    if (c && Math.hypot(c.dx, c.dy) > 0.18) { const l = Math.hypot(c.dx, c.dy), k = l > 0.6 ? 1 / l : 1; y.mx = c.dx * k; y.mz = c.dy * k; }
    if (this.huyBuoc) { y.huy = true; this.huyBuoc = false; }
    if (this.bamDo) { if (performance.now() > this.bamDo.het || u.hoi[this.bamDo.k] > 0) this.bamDo = null; else { y[this.bamDo.k] = true; if (this.bamDo.k === 'lk' && !(u.choang > 0)) this.bamDo = null; y.huongDo = c && Math.hypot(c.dx, c.dy) > 0.18 ? Math.atan2(c.dx, c.dy) : goc(u, d); } }
    const nut = [...this.nut.values()], giu = nut.find(n => n.c.giu); y.giu = !!giu; y.chuaKeo = !!giu && !giu.keo; y.dangGiu = {}; for (const n of nut) y.dangGiu[n.k] = true; if (u.nho?.tia) { const n = nut.find(n => n.k === 's3'); y.ngamTia = n ? this.huong(n, u, d) : goc(u, d); } y.xa = (giu ? giu.keo ? this.xaKeo(giu) : null : this.nhoXa) ?? kc(u, d);
    const g = u.gay;
    if (g && g.ten !== 'danh') { const h = giu && giu.k === g.ten ? this.huong(giu, u, d) : this.nho[g.ten]; y.ngam = h ?? this.tuNgam(u, d, g.c); y.keo = h != null; }
    if (this.lenh && u.gay && performance.now() - this.lenh.luc < 900) this.lenh.het = Math.max(this.lenh.het, performance.now() + 150);
    tuApSat(tr, u, y);
    if (this.lenh) { if (performance.now() > this.lenh.het) this.lenh = null; else { const k = this.lenh.k; y.chieu = k; const n = giu?.k === k ? this.huong(giu, u, d) : this.nho[k]; y.ngam = n ?? this.tuNgam(u, d, u.gt.chieu[k]); y.keo = n != null; } }
    return y;
  }
  /** Chiêu đang giữ để xem trước vùng: {k, c, huong} hoặc null */
  xem(tr, u) { const n = [...this.nut.values()].find(n => !n.c.giu && !n.huy); return n && !u.gay ? { k: n.k, c: n.c, huong: this.huong(n, u, dichNgam(tr, u)), xa: n.keo ? this.xaKeo(n) : Math.min(n.c.xa || 0, kc(u, dichNgam(tr, u))) } : null; }
}
