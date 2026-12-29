// VÕ ĐÀI: 4 đội × 2 tướng, mỗi đội 100 máu đội (THIET_KE_TONG.md mục 9). Chỉ có luật, không biết gì về hình.
// Dùng lại phần mua bán, nhánh, phép của Solo. `ben` là danh sách phẳng 8 tướng; đội i giữ tướng 2i và 2i+1. Đội 0 là đội của người chơi.
import { TUONG } from './data.js';
import { MON, PHEP, DO_MAY } from './do.js';
import { LOI_NC } from './loinc.js';
import { VAI, VAI_TUONG, laPT } from './vaitro.js';
import { Solo } from './solo.js';
import { TranDau } from './sim.js';
import { ganNho, ghiNho } from './nhohiep.js';
import { taoMay } from './ai.js';
import { LENH_DOI } from './naodoi.js';
export const VD = { mau: 100, dau: 3000, vang: 2000, mat: v => v <= 3 ? 15 : v <= 6 ? 25 : 35, loi: { 2: 1, 4: 2, 6: 2, 8: 3 }, giay: 45 };
export const TEN_XANH = 'Ưng Xanh';                                                  // tên đội số 0 khi chơi mạng, vì "đội của bạn" chỉ đúng với một người
export const TEN_DOI = [['Đội của bạn', '#3fa7ff'], ['Hổ Lửa', '#ff5a4d'], ['Cú Đêm', '#b06ae0'], ['Rồng Đất', '#f0a83a']];
const GAN = id => ['dau', 'sat'].includes(VAI[VAI_TUONG[id]].nhom) || VAI_TUONG[id] === 'tank';                    // đứng gần
/** Bốc một tướng cho ghế trống: i chẵn đứng trước, i lẻ đánh xa hoặc hỗ trợ */
export function bocGhe(i, con, rnd) { const ds = con.filter(k => GAN(k) === !(i % 2)), D = ds.length ? ds : con; return D[Math.floor(rnd() * D.length)]; }
/** Ba đội máy: mỗi đội một người đứng trước, một người đánh xa hoặc hỗ trợ. Không trùng tướng với ai */
export function chonDoi(cua, rnd = Math.random) {
  const con = Object.keys(TUONG).filter(k => !cua.includes(k)), lay = f => { const ds = con.filter(f), id = (ds.length ? ds : con)[Math.floor(rnd() * (ds.length || con.length))]; con.splice(con.indexOf(id), 1); return id; };
  return [cua, ...[1, 2, 3].map(() => [lay(GAN), lay(k => !GAN(k))])];
}
export class VoDai extends Solo {
  /** doi: [[id, id] × 4]; tay: true thì đội 0 do người chơi mua sắm; nguoi (chơi mạng): tám ô, ô nào true là có người mua sắm */
  constructor(doi, rnd = Math.random, san = null, { tay = true, kho = 'vua', nguoi = null } = {}) {
    super(doi.flat().map((id, i) => ({ id, may: nguoi ? !nguoi[i] : !tay || i > 1, doi: i >> 1, loiNC: [], moiLoi: null, phep2: null, hoiPhep2: 0 })), rnd, san, false);
    this.voDai = true; this.kho = kho; this.vong = 0; this.doi = doi.map((_, i) => ({ so: i, ten: TEN_DOI[i][0], mau: TEN_DOI[i][1], hp: VD.mau, ben: this.ben.slice(i * 2, i * 2 + 2), gap: [], hang: null, tay: nguoi ? nguoi[i * 2] || nguoi[i * 2 + 1] : tay && i === 0, chienThuat: null, lenh: ['danhNo', 'cungRut', 'tungCuoi', 'baoVe'], nho: {} })); this.cap2 = []; this.vaoVong();
  }
  get cap() { return Math.min(18, 3 + 2 * this.vong); }
  song() { return this.doi.filter(d => d.hp > 0); }
  /** Mở vòng mới: phát vàng, mời Lõi, ghép cặp, máy mua đồ */
  vaoVong() {
    const v = this.vong + 1, bac = VD.loi[v]; this.ghepCap();                                                                          // biết gặp ai rồi mới mua đồ
    for (const d of this.song()) for (const b of d.ben) {
      b.vang += (this.vong ? VD.vang : VD.dau) + this.vangThem(b); b.moiMua = []; b.moiLoi = bac ? { bac, ds: this.bocLoi(b, bac), doi: 1 } : null;
      if (b.may) { if (b.moiLoi) this.mayLoi(b); this.mayChuanBi(b); this.mayThem(b); }
    }
  }
  /** Người cùng đội, và người đó có phải tướng đỡ đòn không (Mochi chọn nhánh theo bạn) */
  banCua(b) { const x = this.doi[b.doi]?.ben.find(q => q !== b); return x && { id: x.id, do: VAI_TUONG[x.id] === 'tank' }; }
  dichCua(b) { const c = this.cap2.find(c => c.a === b.doi || (c.b === b.doi && !c.ma)); return c ? this.doi[c.a === b.doi ? c.b : c.a].ben : []; }
  bocLoi(b, bac, tranh = []) { const ds = Object.keys(LOI_NC).filter(k => LOI_NC[k].bac === bac && !b.loiNC.includes(k)), moi = ds.filter(k => !tranh.includes(k)), r = []; const T = moi.length >= 3 ? moi : [...moi, ...ds.filter(k => tranh.includes(k))]; while (r.length < 3 && T.length) r.push(T.splice(moi.length >= 3 || r.length >= moi.length ? Math.floor(this.rnd() * T.length) : 0, 1)[0]); return r; }
  /** Đổi ba Lõi khác, mỗi lượt mời một lần */
  doiLoi(b) { const M = b.moiLoi; if (!M || M.doi <= 0) return false; M.doi--; M.ds = this.bocLoi(b, M.bac, M.ds); return true; }
  chonLoi(b, i) { const k = b.moiLoi?.ds[i]; if (!k) return false; b.loiNC.push(k); b.moiLoi = null; if (k === 'haiPhep') b.phep2 ??= Object.keys(PHEP).find(p => p !== b.phep && p === 'laChan') || Object.keys(PHEP).find(p => p !== b.phep); return true; }
  mayLoi(b) { const gan = GAN(b.id), diem = b.moiLoi.ds.map(k => this.rnd() + (LOI_NC[k].hop === 'gan' ? (gan ? 0.5 : -0.4) : 0)); this.chonLoi(b, diem.indexOf(Math.max(...diem))); }
  /** Máy tiêu nốt phần do Lõi mở ra */
  mayThem(b) { if (b.loiNC.includes('haiPhep') && (!b.phep2 || b.phep2 === b.phep)) b.phep2 = DO_MAY[b.id].phep.find(p => p !== b.phep); if (b.loiNC.includes('haiBaoVat')) for (const k of laPT(b.id, b.phai) ? ['dongHoCat', 'sungMaThuat', 'loiNguyen'] : ['guomTanBao', 'khanThuyNgan', 'loiNguyen']) this.mua(b, k); }
  /** Ghép cặp cho vòng này: tránh gặp lại đội vừa đánh. Còn 3 đội thì đội lẻ gặp Bóng Ma của một đội khác */
  ghepCap() {
    const ds = this.song().map(d => d.so); for (let i = ds.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [ds[i], ds[j]] = [ds[j], ds[i]]; }
    const moi = (a, b) => this.doi[a].gap.at(-1) !== b, gap = (a, b) => this.doi[a].gap.filter(x => x === b).length;
    if (ds.length === 4) { const [a, ...c] = ds; c.sort((x, y) => gap(a, x) - gap(a, y) || (moi(a, y) ? 1 : 0) - (moi(a, x) ? 1 : 0)); const b = c[0], [e, f] = c.slice(1); this.cap2 = [{ a, b }, { a: e, b: f }]; }
    else if (ds.length === 3) { const le = ds.slice().sort((x, y) => (this.doi[x].ma || 0) - (this.doi[y].ma || 0))[0], [a, b] = ds.filter(x => x !== le); this.doi[le].ma = (this.doi[le].ma || 0) + 1; this.cap2 = [{ a, b }, { a: le, b: this.rnd() < 0.5 ? a : b, ma: true }]; }
    else if (ds.length === 2) this.cap2 = [{ a: ds[0], b: ds[1] }]; else this.cap2 = [];
    for (const c of this.cap2) if (c.b === 0 && !c.ma) [c.a, c.b] = [c.b, c.a];
    for (const c of this.cap2) { this.doi[c.a].gap.push(c.b); if (!c.ma) this.doi[c.b].gap.push(c.a); }
  }
  /** Trận của đội người chơi ở vòng này */
  get tranToi() { return this.cap2.find(c => c.a === 0 || (c.b === 0 && !c.ma)); }
  chotLoi() { for (const b of this.ben) if (b.moiLoi && this.doi[b.doi].hp > 0) this.chonLoi(b, 0); }
  /** Bốn tướng của cặp c theo thứ tự ben 0..3 (chẵn: đội a, lẻ: đội b) */
  benTran(c) {
    this.chotLoi(); const tatCa = this.benDau(), mat = VD.mat(this.vong + 1), P = [c.a, c.b]; return ganNho(this, [0, 1].flatMap(i => [c.a, c.b].map((s, phe) => {
      const n = s * 2 + i, b = this.ben[n]; b.nhoTran.vong = this.vong;
      return { ...tatCa[n], loiNC: [...b.loiNC], phep2: b.loiNC.includes('haiPhep') ? b.phep2 : null, hoiPhep2: b.hoiPhep2, nhoTran: c.ma && phe ? { ...b.nhoTran, tich: { ...b.nhoTran.tich }, mhHoSo: new Map(b.nhoTran.mhHoSo) } : b.nhoTran, nguoi: false };
    })), this.soCap(c), P, P.map((d, p) => !(c.ma && p) && this.doi[d].hp <= mat));
  }
  soCap(c) { return [c.a * 2, c.b * 2, c.a * 2 + 1, c.b * 2 + 1]; }
  /** Dựng trận máy đấu máy của cặp c để chạy ngầm từng chút một, không cần hình */
  tranNgam(c, them = {}) { return new TranDau({ ben: this.benTran(c), dieuKhien: [0, 1, 2, 3].map(() => taoMay(this.kho)), hat: Math.floor(this.rnd() * 1e9), san: this.san, ...this.doiTran(c), ...them }); }
  /** Phần của đội mang vào trận: chiến thuật đã chọn, 4 lệnh, và trí nhớ về đúng đối thủ này */
  doiTran(c) { const P = [c.a, c.b]; return { chienThuat: P.map(i => this.doi[i].chienThuat), lenhDoi: P.map(i => this.doi[i].lenh), nhoDoi: P.map((i, k) => this.doi[i].nho[P[1 - k]] ??= { thua: {}, chet: {} }) }; }
  /** Đổi một lệnh trong 4 lệnh mang theo: bỏ cái cũ nhất, luôn giữ ít nhất 2 lệnh đội */
  doiLenh(d, k) { const L = d.lenh, doi = x => !!LENH_DOI[x], n = L.filter(doi).length; if (L.includes(k)) { if (L.length > 2 && !(doi(k) && n <= 2)) d.lenh = L.filter(x => x !== k); return; } const r = [...L, k]; while (r.length > 4) { const i = r.findIndex(x => x !== k && !(doi(x) && r.filter(doi).length <= 2)); r.splice(Math.max(0, i), 1); } d.lenh = r; }
  /** Ghi kết quả một cặp: tran là TranDau đã xong */
  ghi(c, tran) {
    const w = tran.xong.thang, mat = VD.mat(this.vong + 1), P = [c.a, c.b]; if (!c.ma) ghiNho(this, tran, this.soCap(c), P); c.kq = w; c.mat = [0, 0];
    if (w === null) c.mat = [Math.round(mat / 2), c.ma ? 0 : Math.round(mat / 2)]; else if (!(c.ma && w === 0)) c.mat[1 - w] = mat;                    // hòa thì mỗi bên mất một nửa (tự chọn). Thắng Bóng Ma không được gì, thua vẫn mất
    [0, 1].forEach(p => { const N = tran.nao?.[p], q = this.doi[P[p]]?.nho[P[1 - p]]; if (!N || !q) return; if (w === 1 - p) q.thua[N.ct] = (q.thua[N.ct] || 0) + 1; else if (w === p) q.thua[N.ct] = Math.max(0, (q.thua[N.ct] || 0) - 1); if (N.chetTruoc) q.chet[N.chetTruoc] = (q.chet[N.chetTruoc] || 0) + 1; });      // thua với chiến thuật nào thì lần sau gặp lại trừ điểm nó
    tran.tuong.slice(0, 4).forEach((u, i) => { if (c.ma && i % 2) return; const b = this.ben[P[i % 2] * 2 + (i >> 1)]; b.hoiPhep = Math.max(0, u.hoi.phep - 30); b.hoiPhep2 = Math.max(0, (u.hoi.phep2 || 0) - 30); });
    if (c.ma) c.mat[1] = 0;
  }
  /** Mọi cặp đã có kết quả: trừ máu đội, loại đội, sang vòng sau. Trả về true nếu Võ Đài đã có đội thắng hoặc đội người chơi bị loại */
  ketVong() {
    const truoc = this.song(), cu = truoc.map(d => d.hp); for (const c of this.cap2) { this.doi[c.a].hp -= c.mat[0]; this.doi[c.b].hp -= c.mat[1]; }
    if (truoc.every(d => d.hp <= 0)) truoc[cu.indexOf(Math.max(...cu))].hp = 1;                                                                    // không để cả hai đội cuối cùng ngã một lượt
    const loai = truoc.filter(d => d.hp <= 0).sort((a, b) => a.hp - b.hp); let hang = truoc.length; for (const d of loai) { d.hp = 0; d.hang = hang--; } const con = this.song(); this.lichSu = [...(this.lichSu || []), this.cap2];
    if (con.length === 1) { con[0].hang = 1; this.xong = { thang: con[0].so }; return true; }
    if (this.doi.some(d => d.tay) && !con.some(d => d.tay)) { this.xong = { thang: con.slice().sort((a, b) => b.hp - a.hp)[0].so, som: true }; return true; }
    for (const d of con) for (const b of d.ben) this.lonThem(b); this.vong++; this.san = this.sanHiep(this.vong); this.vaoVong(); return false;
  }
}
