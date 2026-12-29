// BỘ NÃO ĐỘI (Võ Đài): bảng chung của hai máy cùng đội. Theo AI_VO_DAI.md. Chỉ quyết định, không tự đánh: `maydoi.js` đọc bảng này rồi sửa ý định của từng tướng.
// muc: mục tiêu chung · the: thế (cho, vao, giu, rut, cuu) · ct: chiến thuật · viec[ben]: { mo, st, bk } · keu[ben]: mức kêu cứu 0–3 · hoiD: chiêu địch đã lộ
import { DT } from './data.js';
import { kc, goc, lechGoc, xaDoan, diem, tiMau } from './toan.js';
import { VAI, vaiCua } from './vaitro.js';
import { uoc, xaTuong } from './ai.js';
import { MA } from './tuong/index.js';

export const CHIEN_THUAT = {
  donMot: { ten: 'Dồn Một', hinh: '🎯', mota: 'Cả hai xả vào một người. 4 giây không xong thì cùng rút', bi: ['baoKe'] },
  baoKe: { ten: 'Bảo Kê', hinh: '🛡️', mota: 'Đánh kẻ gần nhất, không đuổi. Người kia gỡ mọi kẻ áp sát xạ thủ', bi: ['riaVao'] },
  kep: { ten: 'Kẹp Hai Phía', hinh: '🪤', mota: 'Tản ra hai bên mục tiêu rồi cùng vào', bi: ['donMot'] },
  riaVao: { ten: 'Rỉa Rồi Vào', hinh: '🏹', mota: 'Giữ tối đa tầm. Mục tiêu dưới 55% máu hoặc mất chiêu thoát thì dồn', bi: ['kep'] },
  chiaCat: { ten: 'Chia Cắt', hinh: '✂️', mota: 'Một người giữ chân kẻ khó giết, người kia đánh tay đôi với kẻ yếu', bi: ['kep'] },
  duPhat: { ten: 'Dụ Rồi Phạt', hinh: '🎣', mota: 'Người trâu làm mồi. Địch xả chiêu vào đó thì người kia vào', bi: ['riaVao'] },
};
/** Lệnh đội. can: phải chỉ vào ai ('dich' một địch, 'ban' một tướng mình) */
export const LENH_DOI = {
  danhNo: { ten: 'Đánh nó!', hinh: '🎯', giay: 5, can: 'dich', mota: 'Chỉ vào một địch: thành mục tiêu chung 5 giây' }, cungVao: { ten: 'Cùng vào!', hinh: '⚔️', giay: 4, mota: 'Người mở vào ngay, người kia theo sau. 4 giây không né chiêu nhỏ' },
  cungRut: { ten: 'Cùng rút!', hinh: '🏃', giay: 3, mota: 'Cả hai lùi về phía nhau 3 giây, người trâu đi sau' }, baoVe: { ten: 'Bảo vệ!', hinh: '🛡️', giay: 6, can: 'ban', mota: 'Chỉ vào một tướng mình: người kia bám sát và để dành chiêu gỡ' },
  cuuDay: { ten: 'Cứu dậy!', hinh: '💚', giay: 10, mota: 'Ưu tiên vòng hồn trên mọi thứ, trừ khi sắp chết' }, boMang: { ten: 'Bỏ, giữ mạng!', hinh: '🚫', giay: 10, mota: 'Không cứu nữa, thả diều và chờ hồi chiêu' },
  chanCuu: { ten: 'Chặn cứu!', hinh: '⛔', giay: 10, mota: 'Một người canh vòng hồn của địch, giữ sẵn chiêu đẩy' }, kepNo: { ten: 'Kẹp nó!', hinh: '🪤', giay: 5, mota: 'Tách ra hai bên mục tiêu rồi cùng vào' },
  tachRa: { ten: 'Tách chúng ra!', hinh: '✂️', giay: 5, mota: 'Một người giữ chân địch ở xa, người kia đánh địch ở gần' }, lamMoi: { ten: 'Làm mồi!', hinh: '🎣', giay: 3, can: 'ban', mota: 'Chỉ vào một tướng mình: bước lên trước 3 giây, người kia nấp chờ' },
  noiCuoi: { ten: 'Nối chiêu cuối!', hinh: '🔗', giay: 5, mota: 'Hai chiêu cuối nối nhau: khống chế trước, sát thương sau' }, layHoa: { ten: 'Lấy hoa!', hinh: '🌸', giay: 7, mota: 'Người ít máu hơn đi lấy hoa gần nhất' },
};
export const LUOT_DOI = 5, CACH_DOI = 5;
const K4 = ['s1', 's2', 's3', 's4', 'p'], soCap = (v, u, k) => Array.isArray(v) ? v[Math.max(0, (u.capC[k] || 1) - 1)] ?? v.at(-1) : v || 0;
export const phanMau = tiMau, conDanh = d => d.mau > 0 && !(d.khoaMau > 0.35) && !(d.vang > 0) && !(d.hoaVang > 0) && !d.trongBung;
export const cung = d => Math.max(d.choang, d.troi, d.bay ? 0.2 : 0);
/** Oẳn tù tì ba kiểu đội (AI_SUONG_MU.md mục 7.1): lao vào thắng cấu rỉa, cấu rỉa thắng giữ thế, giữ thế thắng lao vào */
export const KIEU_DOI = { donMot: 'lao', kep: 'lao', chiaCat: 'lao', riaVao: 'ria', duPhat: 'giu', baoKe: 'giu' }, KEO = { lao: 'ria', ria: 'giu', giu: 'lao' };
/** Câu thắng của đội: mỗi 5 giây xét việc đang làm có phục vụ câu đó không. lech: thua đi bấy nhiêu phần máu trong 5 giây thì đổi cách đánh */
export const CAU = { baoKe: 'giữ người bắn sống', donMot: 'giết nhanh một người', kep: 'giết nhanh một người', chiaCat: 'giết nhanh một người', riaVao: 'rỉa rồi vào', duPhat: 'sống lâu hơn, để vòng lửa làm việc' }, XET_CAU = { nhip: 5, lech: 0.18 };
/** Chiêu k của u có phải khống chế lớn không: chiêu cuối có khống chế, hoặc choáng, hất từ 0,9 giây */
export const kcLon = (u, k) => { const c = u.gt.chieu[k]; return !!c && gayKC(u, k) && (k === 's4' || Math.max(soCap(c.choang, u, k), soCap(c.hat, u, k)) >= 0.9); };
/** Tầm với thật của chiêu k, tính từ mép người bị đánh */
export const voiThat = (u, k) => { const c = u.gt.chieu[k]; return c.tam ? c.tam : c.dai ? c.dai : c.xa ? c.xa + (c.vungXa || 0) * 0.5 : c.vungR || c.vungBan || c.tamXa || 2.4; };
export const laKC = c => 'choang' in c || 'troi' in c || 'hat' in c, laDay = c => c.day > 0 || Array.isArray(c.day);
// chiêu khống chế ngầm (đập tường, theo điều kiện), đo bằng `tools/may/kc_an.py`. Hạng 2: từ 40% số lần tung; hạng 1: 25–40%
const AN2 = { so7: ['s4'], lucy: ['s1'], grimm: ['s2'], wukong: ['p', 's3'], theron: ['p'], boran: ['s3'], batter: ['s2'], aria: ['s4'], death: ['s1'], ratok: ['s4'], tesla: ['s2', 's4'], lyra: ['s4'], gorm: ['s4'], alice: ['s4'], vesper: ['s3'], mochi: ['s2'], khan: ['s2'], lazarus: ['s4'], belphegor: ['s2', 's4'] };
const AN1 = { so7: ['s1'], roxie: ['s2', 's3'], victoria: ['s2', 's3'], joker: ['s4'], jack: ['s1'], phong: ['s1', 's4'], kurena: ['s1', 's4'], vesper: ['s2'], galo: ['p'], july: ['s1'], aurelia: ['s1', 's3'], tsukiyo: ['s2'], aria: ['s2'], seren: ['s3'], koda: ['p'], kazuki: ['s3'], borg: ['s3'], kip: ['s1'], lyra: ['s2'], lan: ['p'], minh: ['s4'] };
/** Chiêu k của u có khống chế không. hang 1: tính cả chiêu chỉ thỉnh thoảng choáng */
export const gayKC = (u, k, hang = 2) => { const c = u.gt.chieu[k]; return !!c && (laKC(c) || !!AN2[u.id]?.includes(k) || (hang < 2 && !!AN1[u.id]?.includes(k))); };
export const coGo = (u, k) => { const c = u.gt.chieu[k]; return !!c && u.capC[k] > 0 && (laKC(c) || laDay(c)); };
/** Sát thương u gây được cho d trong `giay` giây, chỉ tính thứ với tới. biet(k): chiêu k có sẵn không */
export function stTrong(tran, u, d, giay, biet) {
  const k0 = kc(u, d) - d.r; let s = k0 < u.cs.tam + 1.2 ? u.cs.smvl * u.cs.tocDanh * giay * 100 / (100 + Math.max(0, d.cs.giap)) : 0, n = 0;
  for (const k of K4) if (n < 3 && u.gt.chieu[k] && u.capC[k] > 0 && biet(k) && voiThat(u, k) > k0 - 0.8) { const v = uoc(tran, u, d, k); if (v > 0) { s += v; n++; } } return s;
}
const nhom = u => VAI[vaiCua(u.id, u.phai)]?.nhom || 'dau', maVai = u => vaiCua(u.id, u.phai);
const DIEM = { mo: { tank: 3, sat: 2.6, dau: 2.2, sp: 0.5, xa: 0, phap: 0 }, bk: { tank: 2.6, sp: 3, dau: 1.6, sat: 0.4, xa: 0, phap: 0.3 }, st: { xa: 3, phap: 2.9, sat: 2.3, dau: 1.7, sp: 0.5, tank: 0.3 } };
const loai = u => maVai(u) === 'tank' ? 'tank' : nhom(u);
/** Chia ba việc cho một cặp: Mở, Sát thương, Bảo kê (mục 2) */
export function chiaViec(ds) {
  const v = Object.fromEntries(ds.map(u => [u.ben, {}])); if (ds.length < 2) { if (ds[0]) v[ds[0].ben] = { st: true, mo: DIEM.mo[loai(ds[0])] > 2 }; return v; }
  const [a, b] = ds, st = DIEM.st[loai(a)] >= DIEM.st[loai(b)] ? a : b, kia = st === a ? b : a; v[st.ben].st = true; if (DIEM.bk[loai(kia)] >= 1.5) v[kia.ben].bk = true; else v[kia.ben].st = true;
  const mo = DIEM.mo[loai(a)] > DIEM.mo[loai(b)] ? a : b; if (DIEM.mo[loai(mo)] >= 2) v[mo.ben].mo = true; return v;
}
const canChien = u => !u.gt.danh.xa, coMang = u => u.mon?.some(m => m.nhom === 'giuMang');
/** Điểm hợp của sáu chiến thuật với cặp ds */
export function diemCT(ds) {
  const L = ds.map(loai), n = k => L.filter(x => x === k).length, xa = ds.filter(u => u.gt.danh.xa && !['sp', 'tank'].includes(loai(u))).length, giap = n('tank') + n('sp'), ria = ds.filter(u => maVai(u) === 'ria').length, don = ds.filter(u => maVai(u) === 'don').length, dong = n('sat') + n('dau');
  return { donMot: 0.9 + n('sat') * 0.7 + don * 0.5 + n('dau') * 0.35 - giap * 0.3, baoKe: xa && giap ? 2.3 : n('dau') && xa ? 1.3 : 0, kep: dong === 2 ? 1.9 : 0.2 + n('sat') * 0.3, riaVao: (xa === 2 ? 1.7 : 0) + ria * 0.5, chiaCat: n('tank') && (n('dau') || n('sat') || don) ? 1.5 : 0.1, duPhat: (n('tank') || ds.some(coMang)) && (don || n('sat')) ? 1.45 : 0.1 };
}

export class NaoDoi {
  constructor(tran, phe) {
    this.tran = tran; this.phe = phe; this.t = -1; this.the = 'cho'; this.theLuc = 0; this.muc = null; this.mucT = -1; this.rieng = {}; this.ne = {}; this.bi = {}; this.hung = {}; this.keu = {}; this.lenh = null; this.hoiD = new Map(); this.thay = new Map(); this.vaoLuc = 0; this.mauVao = 0; this.baoLuc = -9; this.lechT = 0; this.gan = {}; this.dung = []; this.mat = {};
    this.ta = tran.tuong.filter(u => u.phe === phe); this.dich = tran.tuong.filter(u => u.phe !== phe); this.viec = chiaViec(this.ta); const nh = this.nhoD = tran.nhoDoi?.[phe] || {}; this.chon0 = tran.chienThuat?.[phe] || null; this.ct = this.chon0 || this.bocCT(nh); this.ctLuc = 0;
    this.sat = this.dich.filter(d => loai(d) === 'sat').length; this.vungTo = this.dich.some(d => K4.some(k => { const c = d.gt.chieu[k]; return c && Math.max(c.vungXa || 0, c.vungR || 0, c.r || 0) >= 2.6; })); this.gianMin = this.sat ? 2 : this.vungTo ? 3.4 : 2.4;
  }
  /** AI tự chọn chiến thuật: hợp vai mình, khắc cách đối thủ hay đánh, trừ cách đã thua đội này */
  bocCT(nh = {}) { const A = diemCT(this.ta), B = diemCT(this.dich), doan = Object.keys(B).sort((x, y) => B[y] - B[x])[0]; let r = 'donMot', x = -9; for (const k in A) { const s = A[k] - (CHIEN_THUAT[k].bi.includes(doan) ? 0.35 : 0) + (CHIEN_THUAT[doan].bi.includes(k) ? 0.35 : 0) + (KEO[KIEU_DOI[k]] === KIEU_DOI[doan] ? 0.3 : 0) - (this.boCT?.has(k) ? 3 : 0) - 0.8 * (nh.thua?.[k] || 0) + this.tran.rnd() * 0.35; if (s > x) { x = s; r = k; } } return r; }
  /** Câu thắng của đội: năm giây một lần, đang thua đi rõ mà vẫn một cách đánh thì đổi cách. Người chơi đã chọn chiến thuật thì không đụng */
  xetCau() {
    const t = this.tran.t, phan = ds => ds.reduce((s, u) => s + Math.max(0, u.mau) / u.mauMax, 0) / ds.length, l = phan(this.ta) - phan(this.dich); this.cau = CAU[this.ct]; if (!this.cauX) { this.cauX = { t, l }; return; } if (t - this.cauX.t < XET_CAU.nhip) return;
    const xau = l - this.cauX.l < -XET_CAU.lech; this.cauX = { t, l }; if (xau && !this.chon0 && this.ta1?.length > 1) { (this.boCT ??= new Set()).add(this.ct); if (this.boCT.size > 3) this.boCT.clear(); this.ct = this.bocCT(this.nhoD); this.ctLuc = t; this.cau = CAU[this.ct]; }
  }
  /** Sức chịu đòn còn lại */
  song1(u) { return (u.mau + u.khien.reduce((q, k) => q + k.v, 0)) * (1 + (u.cs.giap + u.cs.khang) / 200); }
  /** Sát thương bạn mình sắp gây thêm cho d trong 1 giây: để tính đúng lúc kết liễu chung */
  gop(u, d) { if (this.thu?.gop) return 0; const b = this.ta.find(x => x !== u && x.mau > 0); if (!b || b.muc !== d || cung(b) > 0.3) return 0; return stTrong(this.tran, b, d, 1, k => k !== 's4' && this.san(b, k, 0.2)) * 0.6; }
  song(ds) { return ds.filter(u => u.mau > 0); }
  /** Lệnh đội đang có hiệu lực với u, tên k */
  co(k) { return this.lenh?.k === k && this.lenh.het > this.tran.t ? this.lenh : null; }
  doiThe(the) { if (this.the === the) return; this.the = the; this.theLuc = this.tran.t; if (this.tran.t - this.baoLuc > 1.1) { this.baoLuc = this.tran.t; for (const u of this.song(this.ta)) this.tran.bao('theDoi', { u: u.ben, the }); } }
  /** Chiêu địch vừa dùng, cả hai cùng nhìn thấy thì ghi chung. Nhận ra sau 0,25 giây */
  nhin() {
    const tr = this.tran, ta = this.song(this.ta); for (const d of this.dich) { const g = d.gay, cu = this.thay.get(d); if (g && g.c?.hoi && g !== cu?.g && ta.some(u => tr.thay(u, d))) this.thay.set(d, { g, t: tr.t }); else if (cu && !cu.ghi && tr.t - cu.t > 0.25) { cu.ghi = true; const k = cu.g.ten, h = cu.g.c.hoi || d.gt.chieu[k]?.hoi || [8];     /* chiêu có thể đổi c giữa chừng (Cưỡi Lốc của Phong) */ this.hoiCua(d)[k] = cu.t + (h[Math.min(h.length, d.capC[k] || 1) - 1] || 8) * (0.9 + tr.rnd() * 0.2); this.dung.push({ t: cu.t, d, k, luot: !!cu.g.c.luotDi, s4: k === 's4' }); } }
    this.dung = this.dung.filter(x => tr.t - x.t < 4);
  }
  hoiCua(d) { let h = this.hoiD.get(d); if (!h) this.hoiD.set(d, h = {}); return h; }
  /** Đoán địch d còn chiêu k không */
  doan(d, k) { return (this.hoiD.get(d)?.[k] || 0) <= this.tran.t && !(k === 's4' && this.tran.t < 7); }
  /** Địch d vừa hết đường thoát */
  hetThoat(d) { const ks = K4.filter(k => d.gt.chieu[k]?.luotDi && d.capC[k] > 0); return ks.length > 0 && ks.every(k => (this.hoiD.get(d)?.[k] || 0) > this.tran.t + 0.8); }
  /** Có chiêu này sẵn không, còn `tre` giây nữa cũng tính */
  san(u, k, tre = 0) { const c = u.gt.chieu[k]; return !!c && u.capC[k] > 0 && (u.luot[k] ? u.luot[k].n > 0 || u.luot[k].t < tre : u.hoi[k] <= tre) && u.mana >= c.mana && !(k === 's4' && u.khoaCuoi); }
  soSan(u) { return K4.filter(k => this.san(u, k, 0.6)).length; }

  /** Mỗi 0,2 giây cập nhật cả bảng một lần, máy nào nghĩ trước thì máy đó làm */
  cap() {
    const tr = this.tran; if (tr.t - this.t < 0.2 && this.t >= 0) return; const buoc = this.t < 0 ? 0 : tr.t - this.t; this.t = tr.t; this.nhin(); this.xetCau(); if (this.lenh && this.lenh.het <= tr.t) this.lenh = null;
    if (!this.chetTruoc) { const x = this.ta.find(u => u.mau <= 0); if (x) this.chetTruoc = x.id; }
    const ta = this.ta1 = this.song(this.ta), T = tr.tri?.[this.phe], conD = this.song(this.dich), dich = this.dich1 = T ? conD.filter(d => T.hs.get(d.ben)?.thay) : conD; this.khuatD = conD.length - dich.length; if (!ta.length || !conD.length) return; if (!dich.length) { this.muc = null; this.gan = {}; this.bi = {}; this.keu = {}; this.doiThe(this.co('cungRut') ? 'rut' : tr.doi.hon.some(h => h.phe === this.phe && !h.het) ? 'cuu' : 'cho'); return; } if (ta.length !== this.soTa) { this.soTa = ta.length; this.viec = chiaViec(ta); }
    this.bi = {}; for (const d of dich) { const g = d.gay; if (g && g !== this.nhamG?.get(d)) { (this.nhamG ??= new Map()).set(d, g); if (d.muc) (this.nham ??= new Map()).set(d, d.muc); } const x = this.nham?.get(d) || ta.slice().sort((p, q) => kc(p, d) - kc(q, d))[0]; if (x?.mau > 0 && kc(x, d) < 9) this.bi[x.ben] = (this.bi[x.ben] || 0) + 1; }      // địch đang nhắm ai: nhìn đòn nó vừa ra
    this.capKeu(ta, dich); if (tr.t - this.mucT >= 0.5 || !this.muc || !conDanh(this.muc)) { this.mucT = tr.t; this.chonMuc(ta, dich); } this.capThe(ta, dich, buoc);
  }
  capKeu(ta, dich) {
    const tr = this.tran; for (const b of ta) {
      const p = phanMau(b), gan = dich.filter(e => kc(e, b) - b.r < (e.gt.danh.xa ? e.cs.tam + 0.3 : 2.8) && !(e.choang > 0.5) && !(e.vang > 0)), sat = gan.filter(e => kc(e, b) < 3.2), B = b.bay; let s = 0; for (const e of gan) s += stTrong(tr, e, b, 1.5, k => this.doan(e, k)) * (e.muc === b || kc(e, b) < 2.6 ? 0.7 : 0.25);
      const rot = !!B && !!tr.san.vuc && B.t > 0.05 && (Math.abs(b.x + B.dx * (B.q - B.di)) > tr.bien.w || Math.abs(b.z + B.dz * (B.q - B.di)) > tr.bien.h) && !tr.coTuong({ z: b.z + B.dz * (B.q - B.di) }), khien = b.khien.reduce((q, k) => q + k.v, 0);
      this.keu[b.ben] = rot || (gan.length && p < 0.62 && s > b.mau + khien) ? 3 : (gan.length && p < 0.35) || sat.length > 1 || (Math.max(b.choang, b.troi) > 0.8 && gan.length) ? 2 : p < ((this.nhoD.chet?.[b.id] || 0) > 1 ? 0.65 : 0.5) || (b.gt.danh.xa && sat.length) ? 1 : 0;                      // đội này hay hạ người này trước: để ý sớm hơn
      this.gan[b.ben] = gan.sort((x, y) => (y.muc === b) - (x.muc === b) || kc(x, b) - kc(y, b))[0] || null;
    }
  }
  /** Chấm điểm từng địch (mục 4). Mục tiêu mới phải hơn 15 điểm mới đổi */
  diemMuc(d, ta, dich) {
    if (!conDanh(d)) return -999; if (this.thu?.don) return -ta.reduce((s, u) => s + kc(u, d), 0) / ta.length * 8 - 28 * phanMau(d) - (d.khoaMau > 0.3 ? 40 : 0); const tr = this.tran, khac = dich.find(e => e !== d), biet = u => k => this.san(u, k, 0.4); let s = 0, st = 0, toi = 0, xa = 0;
    for (const u of ta) { const k = kc(u, d) - d.r, tam = Math.max(u.cs.tam, canChien(u) ? 4 : 0); st += stTrong(tr, u, d, 2, biet(u)); if (k < tam + 1) toi++; xa += Math.max(0, k - tam); }
    const khien = d.khien.reduce((q, k) => q + k.v, 0), gt = this.gan[ta[0].ben], bam = ta.some(b => d.muc === b && kc(d, b) < (d.gt.danh.xa ? d.cs.tam + 1 : 3.4));
    if (st > d.mau + khien) s += 40; if (cung(d) > 0.3) s += 20; if (this.hetThoat(d)) s += 15; if (toi === ta.length) s += 15; if (ta.some(u => K4.some(k => this.san(u, k) && laDay(u.gt.chieu[k])) && xaTuong(tr, d, goc(u, d), 2.4) < 2.2)) s += 15;
    if (nhom(d) === 'xa' || nhom(d) === 'phap' || (dich.length > 1 && DIEM.st[loai(d)] >= DIEM.st[loai(khac)])) s += 10; if (bam) s += 10; if (d.dangCuu > 0) s += 20; s += (1 - phanMau(d)) * 30; if (khien > 0.12 * d.mauMax || d.giamST > 0.2) s -= 20;
    if (khac && ta.some(u => canChien(u) && kc(u, d) > kc(u, khac) && xaDoan(khac, u.x, u.z, d.x, d.z) < 1.4)) s -= 15; s -= xa / ta.length * 4; if (!ta.some(u => tr.thay(u, d))) s -= 25; s += 25 * ((MA[d.id]?.uuTienDiet || 0) > 0 ? 0.3 : 0);
    if (this.thu?.ttk) { let q = 0; for (const u of ta) q += stTrong(tr, u, d, 4, biet(u)); s += Math.min(40, 30 * q / this.song1(d)); }
    if (this.ct === 'baoKe') { const st0 = ta.find(u => this.viec[u.ben]?.st) || ta[0]; s -= kc(d, st0) * 3; } return s;
  }
  chonMuc(ta, dich) {
    const L = this.co('danhNo'); if (L && conDanh(L.d)) { this.muc = L.d; return; } const nguoi = ta.find(u => u.nguoi && u.muc);
    let r = null, x = -1e9; for (const d of dich) { const s = this.diemMuc(d, ta, dich) + (d === this.muc ? 15 : 0) + (nguoi?.muc === d ? 25 : 0); if (s > x) { x = s; r = d; } } if (r !== this.muc) { this.muc = r; if (r) this.tran.tri?.[this.phe]?.loi('nham', ta[0], r); this.mauVao = r ? phanMau(r) : 0; if (this.the === 'vao') this.vaoLuc = this.tran.t; } if (x < -500) this.muc = null;
  }
  /** Người mà máy u nên nhắm lúc này; null thì để máy tự chọn */
  chon(u) {
    if (this.thu?.muc) return null; const R = this.rieng[u.ben], tr = this.tran; if (R && R.het > tr.t && conDanh(R.d)) return R.d; const m = this.muc; if (!m || m.mau <= 0 || !this.dich1) return null; const ds = this.dich1; if (ds.length < 2) return ds[0]; const khac = ds.find(e => e !== m), v = this.viec[u.ben];
    if (this.co('danhNo')) return m; const tach = this.co('tachRa') || (this.ct === 'chiaCat' && this.ta1.length > 1 && !(phanMau(m) < 0.3));
    if (tach) { const [a, b] = ds, trau = e => e.mau * (1 + (e.cs.giap + e.cs.khang) / 200), kho = this.co('tachRa') ? (kc(a, u) > kc(b, u) ? a : b) : trau(a) > trau(b) ? a : b, giu = v?.bk || (v?.mo && !v?.st); const e = giu ? kho : kho === a ? b : a; return conDanh(e) ? e : m; }
    if (!conDanh(khac)) return m;                                                                                      // người đánh xa không cố với tới kẻ phía sau: bắn kẻ gần nhất
    if (u.gt.danh.xa) { const k = kc(u, m) - m.r, q = kc(u, khac) - khac.r; if ((k > u.cs.tam + 0.8 && q < u.cs.tam + 0.2) || (q < 2.6 && k > q + 2.4) || !tr.thay(u, m)) return khac; } else if (kc(u, m) > kc(u, khac) + 4.5 || !tr.thay(u, m)) return khac;
    return m;
  }
  capThe(ta, dich, buoc) {
    const tr = this.tran, m = this.muc, t = tr.t; if (ta.length < 2 || !m) { this.doiThe(tr.doi.hon.some(h => h.phe === this.phe && !h.het) ? 'cuu' : 'giu'); return; }
    if (this.co('cungRut')) return this.doiThe('rut'); if (this.co('cungVao') || this.co('kepNo')) { if (this.the !== 'vao') { this.vaoLuc = t; this.mauVao = phanMau(m); } return this.doiThe('vao'); }
    const [a, b] = ta, st = ta.find(u => this.viec[u.ben].st) || a, mo = ta.find(u => this.viec[u.ben].mo), kia = st === a ? b : a, nguy = Math.max(this.keu[a.ben], this.keu[b.ben]), ap = dich.some(e => ta.some(u => kc(e, u) < (canChien(e) ? 3 : 4))), tong = ds => ds.reduce((s, u) => s + u.mau, 0) / ds.reduce((s, u) => s + u.mauMax, 0);
    if (nguy >= 2 && this.the !== 'vao') return this.doiThe('cuu');
    // năm dấu hiệu nên vào, đủ ba thì vào
    const N = mo || kia; let n = 0; if (K4.some(k => k !== 's4' && this.san(N, k, 0.2) && voiThat(N, k) + 1 > kc(N, m) - m.r)) n++; if (kc(a, b) <= 6 && this.soSan(st) >= 2) n++; if (this.hetThoat(m) || this.dung.some(x => x.d === m && (x.luot || x.s4))) n++; if (this.khuatD ? false : dich.length < 2 || kc(dich[0], dich[1]) > 6) n++; if (tong(ta) - tong(dich) >= 0.15) n++;
    if (kc(a, m) < 8 || kc(b, m) < 8) this.choT = (this.choT || 0) + buoc; if (this.choT > 2.5) n++; if (this.choT > 5) n++; if (this.ct === 'duPhat' && this.dung.filter(x => t - x.t < 2.5).length >= 2) n += 2; if (this.ct === 'riaVao' && (phanMau(m) < 0.55 || this.hetThoat(m))) n += 2; this.dau = n;
    if (this.the === 'vao') {
      const lau = t - this.vaoLuc, het = this.soSan(a) + this.soSan(b) <= 1; if (!conDanh(m)) return this.doiThe('rut'); if ((lau > 4 && phanMau(m) > 0.5 && het && tong(ta) < tong(dich) + 0.1) || (phanMau(st) < 0.3 && nguy >= 2 && phanMau(m) > 0.35 && !this.conGo(kia))) { this.choT = 0; return this.doiThe('rut'); } return;
    }
    if (this.the === 'rut') { if (t - this.theLuc < 2 && !(phanMau(m) < 0.2)) return; }
    if (n >= 3) { this.vaoLuc = t; this.mauVao = phanMau(m); this.choT = 0; return this.doiThe('vao'); } this.doiThe(ap ? 'giu' : 'cho');
  }
  conGo(u) { return ['s1', 's2', 's3', 'p'].some(k => this.san(u, k, 0.2) && coGo(u, k)); }
  /** Chiêu tốt nhất u đang có để gỡ kẻ e ra khỏi b: khống chế chắc, đẩy ra xa bạn, ra đòn nhanh. lon: được dùng cả chiêu cuối */
  chonGo(u, e, b, lon) {
    const tr = this.tran, k0 = kc(u, e) - e.r; let r = null, x = 0.15; for (const k of lon ? ['p', 's1', 's2', 's3', 's4'] : ['p', 's1', 's2', 's3']) {
      if (!coGo(u, k) || !tr.dungDuoc(u, k)) continue; const c = u.gt.chieu[k]; if (k0 > voiThat(u, k) - 0.15 || (c.dai || c.tocDan ? tr.biChan(u, e, 0.2) : false)) continue;
      const kcg = soCap(c.choang, u, k) + soCap(c.troi, u, k) * 0.8 + soCap(c.hat, u, k), dy = soCap(c.day, u, k), s = kcg * 2 + dy * 0.4 * Math.cos(lechGoc(goc(u, e), goc(b, e))) - (c.tung || c.tich || 0) * 1.2 - (c.tocDan ? k0 / c.tocDan : 0) - (k === 's4' ? 0.8 : 0); if (s > x) { x = s; r = k; }
    } return r;
  }
  datRieng(u, d, giay) { this.rieng[u.ben] = { d, het: this.tran.t + giay }; if (!u.gay || u.gay.ten === 'danh') u.muc = d; }
}

/** Người chơi ra lệnh đội cho phe. ai: tướng được chỉ vào (nếu lệnh cần). Trả về false nếu không làm được: không tốn lượt */
export function raLenhDoi(tran, phe, k, ai = null) {
  const n = layNao(tran, phe), Q = tran.lenhDoi[phe], P = LENH_DOI[k]; if (!n || !P || Q.luot <= 0 || tran.t < Q.sau) return false; const ta = n.song(n.ta).filter(u => !u.matLai), dich = n.song(n.dich), hon = ph => tran.doi.hon.some(h => h.phe === ph && !h.het), hai = ta.length > 1; if (!ta.length) return false; n.cap();
  const v = n.viec, mo = ta.find(u => v[u.ben]?.mo) || ta[0], duoc = {
    danhNo: () => { const d = ai && ai.phe !== phe ? ai : dich.filter(d => d !== n.muc && conDanh(d))[0]; if (!d || !conDanh(d)) return false; return { d }; }, cungVao: () => hai && K4.some(s => n.san(mo, s, 0.3)), cungRut: () => hai, baoVe: () => { if (!hai) return false; const b = ai && ai.phe === phe && ai.mau > 0 ? ai : ta.slice().sort((p, q) => phanMau(p) - phanMau(q))[0]; return { b }; },
    cuuDay: () => hon(phe), boMang: () => hon(phe), chanCuu: () => hon(1 - phe), kepNo: () => hai && !!n.muc, tachRa: () => hai && dich.length > 1, lamMoi: () => { if (!hai) return false; const b = ai && ai.phe === phe && ai.mau > 0 ? ai : ta.slice().sort((p, q) => q.mau * (100 + q.cs.giap) - p.mau * (100 + p.cs.giap))[0]; return { b }; },
    noiCuoi: () => hai && ta.every(u => n.san(u, 's4', 0.3)), layHoa: () => (tran.monSan ? tran.monSan.qua.length > 0 || tran.monSan.ds.some(o => o.k === 'song' && o.co) : tran.doi.hoa.some(f => f.co || f.luc - tran.t < 1.5)),
  }[k](); if (!duoc) return false;
  Q.luot--; Q.sau = tran.t + CACH_DOI; n.lenh = { k, het: tran.t + P.giay, luc: tran.t, ...(duoc === true ? {} : duoc) }; for (const u of ta) u.lenh = null; if (k === 'danhNo') { n.muc = n.lenh.d; n.mucT = tran.t; n.rieng = {}; } n.t = -1; n.cap(); tran.bao('lenhDoi', { u: (n.lenh.b || mo).ben, lenh: k, d: n.lenh.d?.ben }); return true;
}
/** Lấy bộ não của phe, chưa có thì dựng. Phe tắt phối hợp thì trả về null */
export function layNao(tran, phe) { if (!tran.doi2 || (tran.phoiHop && tran.phoiHop[phe] === false)) return null; return (tran.nao ??= [null, null])[phe] ??= new NaoDoi(tran, phe); }
