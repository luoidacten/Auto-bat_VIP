// MÁY CHỦ GIẢ cho bài thử chơi mạng: cùng luật với mang.py (đánh số nhật ký, cổng đầu hiệp, nhịp khi vắng người) nhưng chạy ngay trong trang, có độ trễ và rớt mạng tùy ý.
import { VanMang } from '../js/dongbo.js';
export class MayChuGia {
  /** ds: [{ghe, tuong}]; tre: [ít nhất, nhiều nhất] số bước tin đi trên đường mỗi chiều; r: hàm ngẫu nhiên */
  constructor(cfg, ds, { tre = [1, 4], r = Math.random } = {}) {
    this.r = r; this.tre = tre; this.t = 0; this.g = 0; this.lam = 0; this.nk = []; this.ds = {}; this.loi = []; this.duong = [];
    this.bd = { k: 'bd', hat: Math.floor(r() * 2 ** 31), cfg, nguoi: ds.map((d, i) => ({ so: i + 1, ten: 'N' + d.ghe, ...d })) }; this.may = ds.map(d => { const c = { ghe: d.ghe, noi: true, vang: false, den: 0, di: 0, xong: false }; this.moi(c, () => new VanMang(this.bd, d.ghe, this.noiVoi(c))); return c; });
  }
  moi(c, f) { c.v = f(); c.mua = false; c.het = false; }
  /** giu: dựng lại trang trên cùng một đường dây, tin đang bay tới không được rơi */
  noiVoi(c, giu) { const phien = giu && c.phien || (c.phien = {}); return { gui: tin => { if (!c.noi || c.phien !== phien) return false; const s = JSON.stringify(tin); c.di = Math.max(c.di, this.t + this.cham()); this.duong.push({ t: c.di, f: () => { if (c.noi && c.phien === phien) this.nhan(c, JSON.parse(s)); } }); }, bao: (k, d) => c.bao?.(k, d) }; }
  cham() { return this.tre[0] + Math.floor(this.r() * (this.tre[1] - this.tre[0] + 1)); }
  guiToi(c, s) { c.den = Math.max(c.den, this.t + this.cham()); const p = c.phien; this.duong.push({ t: c.den, f: () => { if (c.noi && c.phien === p) { const m = JSON.parse(s); m.k === 'lai' ? this.vaoLai(c, m) : c.v?.nhan(m); } } }); }
  tat(m, ghi) { const s = JSON.stringify(m); if (ghi) this.nk.push(s); for (const c of this.may) if (c.noi) this.guiToi(c, s); }
  nhan(c, m) {
    if (m.k === 'i') this.tat({ k: 'i', s: c.ghe, n: m.n, y: m.y }, true); else if (m.k === 'tro') { c.vang = false; this.tat({ k: 'tro', s: c.ghe }, true); } else if (m.k === 'h') this.tat({ ...m, s: c.ghe });
    else if (m.k === 'cong' && m.g === this.g + 1) { this.ds[c.ghe] = m.d; this.tat({ k: 'san', s: c.ghe, g: m.g }); this.xet(); } else if (m.k === 'lam' && m.g === this.g && m.lan === this.lam && this.lam < 2) { this.lam++; this.mo(this.cu); }
  }
  xet() { const co = this.may.filter(c => c.noi); if (!co.length || !Object.keys(this.ds).length || co.some(c => !(c.ghe in this.ds))) return; this.g++; this.lam = 0; this.mo(this.ds); this.ds = {}; }
  mo(ds) { this.nk = []; this.cu = ds; for (const c of this.may) c.vang = !c.noi; this.tat({ k: 'du', g: this.g, lan: this.lam, hat: Math.floor(this.r() * 2 ** 31), ds, vang: this.may.filter(c => !c.noi).map(c => c.ghe) }, true); }
  /** Rút dây mạng của ghế này */
  rut(ghe) { const c = this.may.find(c => c.ghe === ghe); c.noi = false; c.vang = true; c.v.noi = false; c.phien = null; this.tat({ k: 'roi', s: ghe }, true); this.xet(); }
  /** Cắm lại. moi: trang tải mới, không còn nhớ gì */
  cam(ghe, moi) { const c = this.may.find(c => c.ghe === ghe); c.noi = true; c.den = this.t; c.di = this.t; const p = this.noiVoi(c); if (moi) c.v = null; else c.v.gui = p.gui; this.guiToi(c, `{"k":"lai","bd":${JSON.stringify(this.bd)},"g":${this.g},"san":${JSON.stringify(Object.keys(this.ds).map(Number))},"nk":[${this.nk.join(',')}]}`); }
  vaoLai(c, m) { if (c.v?.noiLai(m)) return; const p = { gui: null, bao: (k, d) => c.bao?.(k, d) }, q = this.noiVoi(c, true); p.gui = q.gui; this.moi(c, () => VanMang.lai(m, c.ghe, p)); c.bu = true; }
  /** Một bước 1/60 giây của cả phòng. doc(v, tran, u): người chơi bấm gì; chon(v): mua sắm */
  buoc(doc, chon, khiHet) {
    this.t++; if (this.g && this.t % 30 === 0 && this.may.some(c => c.vang) && this.may.some(c => c.noi)) this.tat({ k: 'nhip' }, true);
    this.duong.sort((a, b) => a.t - b.t); while (this.duong.length && this.duong[0].t <= this.t) this.duong.shift().f();
    for (const c of this.may) {
      const v = c.v; if (!v || c.xong || !c.noi) continue; if (c.bu) { if (!v.bu(1e9)) continue; c.bu = v.dangBu = false; }
      if (!v.kenh.length) { if (!v.daGui) { chon(v); v.sanSang(); } continue; } if (!v.xem.tran.xong) v.tien(1 / 60, (tr, u) => doc(v, tr, u), () => { v.xem.tran.suKien.length = 0; }); v.ngam(1e9);
      if (v.hetHiep) { const W = v.kenh.map(k => k.tran.xong.thang); c.xong = v.ketHiep(); khiHet?.(c, W); }
    }
  }
}
