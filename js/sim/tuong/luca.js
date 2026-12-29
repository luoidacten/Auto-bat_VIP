// LUCA, ngôi sao cải trang. Luật theo THAY_DOI_1.md mục 3.4. Cải trang là đổi thật cả bộ: luật, chiêu, tài nguyên và hình đều thành của nạn nhân,
// chỉ số và đòn thường giữ của Luca. Chỉ mượn S1 S2 S3: nội tại bỏ đi, trừ phần mà chính các chiêu ấy cần để chạy (GIU_NOI).
// Hết giờ thì cởi ra, mọi vật nạn nhân "mượn" tạo ra cũng biến mất.
import { DT, TUONG } from '../data.js';
import { goc, kc, diem } from '../toan.js';
import { hetDa, bac, luotQua, noTron, trongSan, hien } from '../chieuchung.js';
import { doiCho, xaMepSan } from '../aoanh.js';
import { MA } from './index.js';
import { nghiChung, dangRaChieu, huongThoat } from '../maychung.js';
const nao = (tr, u, n) => { if (u.vai) return; const o = goc0(u), cu = o.nao; o.nao = Math.min(100, cu + n); if (cu < 100 && o.nao >= 100) tr.bao('luDay', { u: u.ben }); };
const goc0 = u => u.vai?.luca.nho || u.nho, GIU = ['s1', 's2', 's3', 's4', 'p'], CUA_MINH = new Set(['sanKhau', 'hongLuca']);
const cat = (tr, u) => ({ id: u.id, gt: u.gt, nho: u.nho, mon: u.mon, luot: u.luot, lai: u.lai, bang: u.bang, capC: u.capC, mana: u.mana, manaMax: u.manaMax, phai: u.phai, cs: { tocDanh: u.cs.tocDanh, tam: u.cs.tam, tocChay: u.cs.tocChay }, hoi: Object.fromEntries(GIU.map(k => [k, u.hoi[k] ?? 0])), luc: tr.t });
/** Mặc bộ P vào người, trả về bộ vừa cởi */
function mac(tr, u, P) {
  const cu = cat(tr, u), qua = tr.t - P.luc; Object.assign(u, { id: P.id, gt: P.gt, nho: P.nho, mon: P.mon, luot: P.luot, lai: P.lai, bang: P.bang, capC: P.capC, mana: Math.min(P.manaMax, P.mana + qua * 5), manaMax: P.manaMax, phai: P.phai });
  Object.assign(u.cs, P.cs); for (const k of GIU) u.hoi[k] = Math.max(0, P.hoi[k] - qua); u.gay = null; u.dang = null; u.khongDay = u.xuyen = u.hienV = false; u.cao = 0; u.vang = 0; u.tapTrung = false; u.phanKich = 0; u.hoi.danh = Math.min(u.hoi.danh, 0.2); return cu;
}
/** Dọn mọi thứ do bộ mượn tạo ra, vì luật của chúng không còn nữa */
const don = (tr, u) => { for (const v of tr.vat) if (v.u === u.ben && !v.het && !CUA_MINH.has(v.loai)) v.het = 'tan'; for (const p of tr.dan) if (p.u === u.ben) p.het = true; };
const doi = (tr, u) => { const V = u.vai; don(tr, u); if (V.muon) { V.ban = mac(tr, u, V.luca); V.luca = { nho: u.nho }; } else { V.luca = mac(tr, u, V.ban); V.ban = null; } V.muon = !V.muon; tr.bao('luMan', { u: u.ben, x: u.x, z: u.z, ve: !V.muon }); };
function coi(tr, u) { if (u.vai.muon) { don(tr, u); mac(tr, u, u.vai.luca); } u.vai = null; u.no = 0; delete u.lai.s4; u.hoi.s4 = tr.hoiCua(u, 's4');                       /* hồi chiêu cuối chỉ bắt đầu từ lúc hết vai */ tr.bao('luMan', { u: u.ben, x: u.x, z: u.z, ve: true, het: true }); }
/** Canh giờ hết vai, luôn nằm trong u.mon. Đang mặc bộ mượn thì tài nguyên riêng (đạn, thương, bùa, than…) luôn đủ */
const CANH = {
  buoc(tr, u) {
    const V = u.vai; if (!V || u.mau <= 0) return; if (tr.t >= V.het && !u.gay && !u.bay && !u.bat) return coi(tr, u);
    if (V.muon) { u.mana = Math.max(V.day, Math.min(u.mana, V.nac)); if (u.bang) { u.bang.n = u.bang.max; u.bang.nap = 0; } MA[u.id]?.duTN?.(u, tr); } else u.hoi.s4 = Math.max(u.hoi.s4, tr.hoiCua(u, 's4'));
    if (tr.t < V.doiHet && !u.lai.s4 && u.gay?.ten !== 's4') tr.moLai(u, 's4', V.doiHet - tr.t, DOI_NN);
  },
  chet(tr, u) { if (u.vai) u.vai.het = 0; return false; },
};
const DOI_NN = { kieu: 'doiNanNhan', tung: 0.02, thu: 0.04, tuThan: true, di: 1 }, GIU_NOI = ['buoc', 'giam', 'chan', 'trungChieu', 'biTrung'], NOI = new Map();
/** Vài tướng có chiêu cường hóa đòn đánh, phần đó nằm trong nội tại nên phải mượn kèm */
const KEM = { vesper: ['danh', 'trungDanh'], dahlia: ['danh'], helsa: ['danh'], tsukiyo: ['danh', 'trungDanh'], koda: ['nhan'], vector: ['nhan'], zero: ['nhan', 'trungDanh'], khan: ['danh', 'trungDanh'], phong: ['nhan'], aurelion: ['trungDanh', 'congST'], arthur: ['danh'] };
const locNoi = id => NOI.get(id) || NOI.set(id, Object.fromEntries([...GIU_NOI, ...(KEM[id] || [])].filter(k => MA[id].noi[k]).map(k => [k, MA[id].noi[k]]))).get(id);
/** Chiêu mượn: số theo cấp cap, ăn theo chỉ số lớn hơn của Luca, không tốn mana */
function doiSo(gt, cap, phep, them = []) { for (const k of ['s1', 's2', 's3', ...them]) { const c = gt.chieu[k]; if (c.daDoi) continue; c.daDoi = true; for (const f in c.theoCap || {}) c[f] = c.theoCap[f][cap - 1]; const t = (c.smvl || 0) + (c.smpt || 0); if (t) { c.smvl = phep ? 0 : t; c.smpt = phep ? t : 0; } c.mana = 0; } }
/** Dựng bộ đồ của nạn nhân d cho u mặc, cấp chiêu theo cấp S4 */
function boCua(tr, u, d) {
  const id = d.id, i = u.capC.s4 - 1, cap = [3, 4, 5][i], gt = structuredClone(TUONG[id]), M = MA[id], L = u.gt, capC = { s1: cap, s2: cap, s3: cap, s4: 0, p: 1 }, s = gt.chiso, cs = { ...u.cs };
  if (M?.vaoPhai) { const tam = { phai: d.phai, gt, n: {}, hoi: {}, luot: {}, capC: {} }; M.vaoPhai(tam); }
  Object.assign(gt, { ten: L.ten, mau: L.mau, can: L.can, danh: { ...L.danh } }); doiSo(gt, cap, cs.smpt > cs.smvl);
  if (u.n.daoDien) { const c = gt.chieu.s4; doiSo(gt, i + 1, cs.smpt > cs.smvl, ['s4']); capC.s4 = i + 1; c.st = c.st?.map(x => x * 0.6); c.mana = 0; c.hoi = [99, 99, 99]; }
  gt.chieu.p = L.chieu.p; const luot = {}; for (const k in gt.chieu) if (gt.chieu[k].luot && k !== 's4') { const n = gt.chieu[k].luot; luot[k] = { n, max: n, t: 0, nghi: 0 }; }
  const manaMax = s.mana[0] + s.mana[1] * (u.cap - 1), P = { id, gt, nho: { ...u.nho }, mon: [...u.mon.filter(m => m !== MA.luca.noi && m !== CANH), ...(M?.noi ? [locNoi(id)] : [])], luot, lai: {}, bang: null, capC, mana: s.nlDau ?? manaMax, manaMax: s.nlDau === undefined ? manaMax : s.mana[0], phai: d.phai, cs: { tocDanh: u.cs.tocDanh, tam: u.cs.tam, tocChay: u.cs.tocChay }, hoi: { s1: 0, s2: 0, s3: 0, s4: 0, p: 1 }, luc: tr.t };
  return P;
}
const BUOC = { kieu: 'buocNhay', luotDi: true, tung: 0.03, xa: 4.5, thu: 0.06 };
/** Bước Nhảy (người dùng thiết kế 30/12/2026): dịch chuyển trong sân khấu, chỗ rời đi và chỗ đáp đều nổ. r: bán kính nổ, sau: vụ nổ thứ hai trên cùng một người còn bao nhiêu, bot: mỗi vụ nổ trúng bớt mấy giây, it: hồi ngắn nhất */
const NHAY = { r: 2, sau: 0.5, mana: 15, hoi: 1, bot: 0.5, it: 0.35, nao: 5 };
/** Chỗ đáp: không ra khỏi sân khấu, không rơi xuống vực, đi xuyên tường được */
function dapSK(tr, u, h, xa) {
  const S = u.nho.san; let p = diem(u, h, Math.max(0.5, Math.min(BUOC.xa, xa))); if (S) { const k = kc(p, S), R = S.r - 0.3; if (k > R) p = { x: S.x + (p.x - S.x) * R / k, z: S.z + (p.z - S.z) * R / k }; } p = trongSan(tr, p, 0.7);
  for (let i = 0; i < 9 && tr.ngoai({ ...p, r: u.r, phe: u.phe }); i++) p = { x: p.x + (u.x - p.x) * 0.25, z: p.z + (u.z - p.z) * 0.25 }; return p;
}
export default {
  id: 'luca',
  so: {
    ten: 'Luca', mau: 0xff3b4e,
    chiso: { mau: [1640, 180], smvl: [62, 3.5], giap: [35, 4.3], khang: [36, 1.9], tocDanh: [0.78, 2.7], tocChay: 3.75, tam: 1.7, mana: [320, 40] },
    danh: { tung: 0.2, thu: 0.22, xa: false }, noiTai: { ten: 'Sân Khấu Náo Nhiệt' }, uuTien: ['s3', 's1', 's2'],
    chieu: {
      s1: { kieu: 'sanKhauL', ten: 'Sân Khấu Mở Ra', phim: 'Q', loai: 'phep', hoi: bac(14, 10), mana: 45, tung: 0.12, vungR: 6.5, giay: 6, st: bac(36, 92), smpt: 0.2, hutMau: 0.3, thu: 0.08, tuThan: true, di: 0.6 },
      s2: { kieu: 'taoDang', ten: 'Rọi Vào Tôi!', phim: 'E', loai: 'phep', hoi: bac(12, 8), mana: 40, tung: 0.05, giay: 1.2, cam: 1, st: bac(90, 250), smpt: 0.6, thu: 0.12, tuThan: true },
      s3: { kieu: 'laoHong', ten: 'Hoán Vị Ảnh Hồng', phim: 'F', loai: 'phep', luotDi: true, hoi: bac(12, 9), mana: 50, tung: 0.08, dai: 4.5, rong: 0.5, toc: 22, giay: 5, choang: 0.6, st: bac(90, 250), smpt: 0.6, thu: 0.1 },
      s4: { kieu: 'laBaiCai', ten: 'Cải Trang Tuyệt Đỉnh', phim: 'R', loai: 'phep', ne: true, hoi: [90, 75, 60], mana: 0, tung: 0.25, dai: 8, rong: 0.3, tocDan: 20, giay: [16, 20, 24], hoiMau: [0.15, 0.2, 0.25], st: [300, 450, 600], smpt: 1, thu: 0.2 },
      p: { kieu: 'doiBoChieu', ten: 'Đổi Bộ Chiêu', phim: 'Shift', hoi: [1], mana: 0, tung: 0.05, thu: 0.05, tuThan: true, tuDo: true, di: 0.8 },
    },
  },
  tn: u => [{ n: Math.floor(u.nho.nao / 10), max: 10, mau: u.nho.nao >= 100 ? '#ffe14d' : '#ff3b4e' }],
  duoc: (tr, u, k) => k !== 's4' || (u.nho.nao >= 100 && !u.vai),
  dau(u) { Object.assign(u.nho, { nao: 0, dang: 0, nhayLuc: 0, chuoi: 0 }); if (!u.mon.includes(CANH)) u.mon.push(CANH); u.capC.p = u.vai ? 1 : 0; },
  /** Máy: lật lại bộ của mình khi bộ mượn đã hết chiêu, và ngược lại */
  lat(tr, u, d) {
    const V = u.vai; if (!V) return false; if (u.lai.s4?.c === DOI_NN && !u.gay) { const n = tr.tuong[V.nan]; if (n.mau > 0 && !tr.mien(n) && !n.khongDay && (kc(u, n) > 4 || (tr.san.vuc && xaMepSan(tr, u) < 1.8 && xaMepSan(tr, n) > 3) || (u.mau < 0.35 * u.mauMax && kc(u, n) > 3))) return 's4'; }
    if (u.hoi.p > 0 || kc(u, d) > 7) return false; const kia = V.muon ? V.luca : V.ban, con = k => (kia.hoi[k] || 0) - (tr.t - kia.luc); return ['s1', 's2', 's3'].every(k => u.hoi[k] > 0.8 && !u.lai[k]) && !!kia?.hoi && ['s1', 's2', 's3'].some(k => con(k) <= 0) && 'p';
  },
  /** Cho bóng mờ chỗ đáp của người chơi: Bước Nhảy bị kẹp trong sân khấu */
  dapToi: (tr, u, c, g, xa) => c.kieu === 'buocNhay' ? dapSK(tr, u, g, xa) : null,
  noi: {
    buoc(tr, u) {
      const n = u.nho; u.capC.p = u.vai ? 1 : 0; if (n.nao >= 10) u.nhanh.push({ m: Math.floor(n.nao / 10) * 0.02, t: 0.01 }); const S = n.san; if (S && S.het) n.san = null;
      if (n.san && kc(u, S) < S.r && tr.t >= n.nhayLuc && !u.lai.s1 && !u.gay && (u.mana >= NHAY.mana || u.n.tuThanL)) u.lai.s1 = { t: 0.05, tong: 1, c: BUOC }; else if (u.lai.s1?.c === BUOC) { if (n.san && kc(u, S) < S.r) u.lai.s1.t = 0.05; }
      if (u.n.daoThoat && !n.thoat && u.mau > 0 && u.mau < 0.1 * u.mauMax && !u.bay) { n.thoat = true; tr.luot(u, huongThoat(tr, u, tr.dich(u), 4), 4); tr.anThan(u, 1.2); tr.bao('luHoa', { u: u.ben, x: u.x, z: u.z }); }
    },
    nhan(tr, u) { return 1 + Math.floor(u.nho.nao / 10) * 0.02; },
    trungDanh(tr, u) { nao(tr, u, u.n.cuongNhiet ? 8 : 5); }, trungChieu(tr, u, d, k) { if (k !== 's4' && u.nho.maTrung !== u.soChieu + ':' + k) { u.nho.maTrung = u.soChieu + ':' + k; nao(tr, u, k === 's1' ? NHAY.nao : 10); } },
    chan(tr, u, tu, { chieu }) {
      const n = u.nho; if (!(n.dang > tr.t) || !tu || chieu === 'lua') return false; n.dang = 0; const x = u.x, z = u.z, p = trongSan(tr, diem(tu, tu.g + Math.PI, 1.25)); u.gay = null; u.khongDay = false; u.x = p.x; u.z = p.z; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; u.g = goc(u, tu);
      tr.bao('luLua', { u: u.ben, x, z, x1: u.x, z1: u.z }); nao(tr, u, 20); u.mienST = Math.max(u.mienST, 0.05); tr.camLang(tu, u.gt.chieu.s2.cam); if (u.n.choiMat) tr.lamMu(tu, 1); if (u.n.vatAo) u.nhanh.push({ m: 0.3, t: 2 }); const st = tr.stChieu(u, 's2'); tr.themVat({ loai: 'hen', u: u.ben, x: u.x, z: u.z, song: 0.12, dat: false, tan(t) { if (tu.mau > 0) { t.bao('luCham', { u: u.ben, x: tu.x, z: tu.z }); t.satThuong(u, tu, st, 'phep', { chieu: 's2', huong: goc(u, tu) }); } } }); return true;
    },
  },
  kieu: {
    sanKhauL(tr, u, g) { if (!hetDa(g)) return; const c = g.c; if (u.nho.san) u.nho.san.het = 'tan'; u.nho.san = tr.themVat({ loai: 'sanKhau', u: u.ben, x: u.x, z: u.z, r: c.vungR, song: c.giay, dat: false }); u.nho.nhayLuc = tr.t + 0.15; u.nho.chuoi = 0; tr.bao('luSan', { u: u.ben, x: u.x, z: u.z, r: c.vungR }); tr.thuChieu(u, g); },
    /** Biến mất ở đây, hiện ra ở kia: hai chỗ cùng nổ, máu hồi theo sát thương, trúng mấy vụ thì hồi chiêu ngắn đi bấy nhiêu */
    buocNhay(tr, u, g) {
      if (!hetDa(g)) return; const n = u.nho, a = { x: u.x, z: u.z }, p = dapSK(tr, u, u.g, g.xa ?? BUOC.xa); if (!u.n.tuThanL) u.mana = Math.max(0, u.mana - NHAY.mana); if (tr.t - (n.nhayCu || -9) > 2.6) n.chuoi = 0; n.nhayCu = tr.t;
      hien(tr, u, p.x, p.z); const st = tr.stChieu(u, 's1') * (1 + (u.n.baoTo ? 0.1 * Math.min(3, n.chuoi) : 0)), da = new Set(); let so = 0, gay = 0; n.chuoi++;
      for (const q of [a, { x: u.x, z: u.z }]) {
        tr.bao('luNo', { u: u.ben, x: q.x, z: q.z, r: NHAY.r, den: q !== a }); const co = tr.quetTrung(u, { ...q, r: NHAY.r }, st, { quaCot: true }) || []; if (co.length) so++;
        for (const e of co) { gay += tr.satThuong(u, e, st * (da.has(e) ? NHAY.sau : 1), 'phep', { chieu: 's1', huong: kc(e, q) > 0.25 ? goc(q, e) : goc(u, e) }) || 0; if (u.n.gaiGoc && !da.has(e)) tr.dot(u, e, 'gaiL', 10 + 2 * u.cap, 3, 'phep'); da.add(e); }
      }
      if (gay > 0) tr.hoiMau(u, gay * u.gt.chieu.s1.hutMau); for (const e of da) { u.g = goc(u, e); break; } n.nhayLuc = tr.t + Math.max(NHAY.it, NHAY.hoi - NHAY.bot * so); tr.thuChieu(u, g);
    },
    taoDang(tr, u, g) { const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'dang'; g.t = 0; n.dang = tr.t + c.giay; tr.bao('luDang', { u: u.ben, giay: c.giay }); } if (g.pha === 'dang' && g.t >= c.giay) { n.dang = 0; tr.thuChieu(u, g); } },
    laoHong(tr, u, g) {
      const c = g.c, n = u.nho; if (hetDa(g)) { g.pha = 'lao'; g.t = 0; const giay = c.giay + (u.n.hongVinh ? 3 : 0); if (n.hong) n.hong.het = 'tan'; n.hong = tr.themVat({ loai: 'hongLuca', u: u.ben, x: u.x, z: u.z, r: 0.3, song: giay, dat: false }); tr.moLai(u, 's3', giay, { kieu: 'veHong', tung: 0.04, thu: 0.06, tuThan: true }); tr.bao('luLao', { u: u.ben, huong: u.g, x: u.x, z: u.z, dai: c.dai }); }
      if (g.pha === 'lao' && luotQua(tr, u, g, { ...c, dung: true }, d => { tr.gay(u, d, 's3', u.g); tr.choang(d, c.choang); })) tr.thuChieu(u, g);
    },
    veHong(tr, u, g) {
      if (!hetDa(g)) return; const v = u.nho.hong; if (v && !v.het) { const x = u.x, z = u.z; u.x = v.x; u.z = v.z; tr.nhich(u, 0, 0); u.x0 = u.x; u.z0 = u.z; v.het = 've'; tr.bao('hienRa', { u: u.ben, x, z, x1: u.x, z1: u.z }); tr.bao('luHoa', { u: u.ben, x: u.x, z: u.z }); if (u.n.noTung) { tr.bao('luHoa', { u: u.ben, x, z, to: true }); noTron(tr, u, x, z, 2.2, 60 + 10 * u.cap, { chieu: 'mon' }); } } tr.thuChieu(u, g);
    },
    laBaiCai(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c; let trung = false; u.nho.nao = 0; tr.banTen(u, { loai: 's4', hinh: 'baiVang', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's4'), loaiST: 'phep', khiTrung: (t, _, d) => {
        if (d.chanLuc === t.t || u.vai || u.mau <= 0) return; trung = true; const giay = c.giay[Math.max(0, u.capC.s4 - 1)], P = boCua(t, u, d), dang = { dang: d.dang, the: d.nho.the }; t.themVat({ loai: 'hen', u: u.ben, x: u.x, z: u.z, song: 0.3, dat: false, tan(q) { if (u.mau <= 0 || u.vai) return; const V = u.vai = { het: q.t + giay, cua: P.id, nan: d.ben, doiHet: q.t + 2, muon: true, luca: null, ban: null, day: Math.max(0, P.mana), nac: P.gt.chiso.nlDau === 0 ? P.manaMax - 1 : P.manaMax }; P.luc = q.t; q.hoiMau(u, c.hoiMau[Math.max(0, u.capC.s4 - 1)] * u.mauMax); V.luca = mac(q, u, P); u.no = giay; const danhL = u.gt.danh, tamL = u.cs.tam, csL = { giap: u.cs.giap, khang: u.cs.khang }; MA[P.id]?.dau?.(u); MA[P.id]?.nhuDang?.(q, u, dang); u.gt.danh = danhL; u.cs.tam = tamL; Object.assign(u.cs, csL); u.gt.chieu.p = V.luca.gt.chieu.p; for (const k of GIU) u.hoi[k] = k === 'p' ? 1 : 0; doiSo(u.gt, P.capC.s1, u.cs.smpt > u.cs.smvl); if (!u.mon.includes(CANH)) u.mon.push(CANH); /* CANH phải đứng cuối: hết vai giữa vòng lặp u.mon thì luật nạn nhân không được chạy thêm nhịp nào */ q.bao('luVai', { u: u.ben, cua: P.id, x: u.x, z: u.z, giay }); } }); }, khiHet(t) { if (!trung && !u.vai && u.mau > 0) { u.hoi.s4 *= 0.5; t.bao('luHut', { u: u.ben }); } } }); tr.thuChieu(u, g);
    },
    /** Hai giây đầu: đổi chỗ với nạn nhân một lần. Nạn nhân đang không dời được thì chưa mất lượt */
    doiNanNhan(tr, u, g) { if (!hetDa(g)) return; const V = u.vai, d = V && tr.tuong[V.nan]; tr.thuChieu(u, g); if (!V || d.mau <= 0 || tr.mien(d) || d.khongDay || !doiCho(tr, u, d)) return void tr.bao('luTuChoi', { u: u.ben }); V.doiHet = 0; delete u.lai.s4; u.g = goc(u, d); tr.bao('luDoi', { u: u.ben, d: d.ben }); if (u.n.latTay) tr.choang(d, 0.8); },
    doiBoChieu(tr, u, g) { if (!hetDa(g)) return; if (!u.vai) return tr.thuChieu(u, g); doi(tr, u); u.hoi.p = 1; },
  },
  nhanh: {
    3: [{ id: 'cuongNhiet', ten: 'Cuồng Nhiệt', mota: 'Đòn thường cho +8 Náo Nhiệt' }, { id: 'vatAo', ten: 'Vạt Áo', mota: 'S2 lừa được đòn thì +30% tốc chạy 2s' }, { id: 'gaiGoc', ten: 'Gai Góc', mota: 'Bước Nhảy gây chảy máu 3s' }],
    6: [{ id: 'choiMat', ten: 'Chói Mắt', mota: 'S2 lừa được đòn làm mù 1s' }, { id: 'hongVinh', ten: 'Hồng Vĩnh Cửu', mota: 'Đóa hồng ở lại 8s' }, { id: 'baoTo', ten: 'Bão Tố', mota: 'Mỗi Bước Nhảy liên tiếp +10%, tối đa 3' }],
    9: [{ id: 'moRong', ten: 'Mở Rộng', mota: 'Sân khấu 8 đv', ap(u) { u.gt.chieu.s1.vungR = 8; } }, { id: 'latTay', ten: 'Lật Tẩy', mota: 'Đổi chỗ bằng S4 thì choáng nạn nhân 0.8s' }, { id: 'noTung', ten: 'Nổ Tung', mota: 'Về đóa hồng để lại vụ nổ 60 +10/cấp' }],
    12: [{ id: 'daoDien', ten: 'Đạo Diễn', mota: 'Được dùng 1 lần chiêu cuối của nạn nhân, 60% sức mạnh' }, { id: 'tuThanL', ten: 'Tử Thần', mota: 'Bước Nhảy không tốn mana' }, { id: 'daoThoat', ten: 'Đào Thoát', mota: 'Dưới 10% máu: lùi 4 đv, tàng hình 1.2s (1 lần mỗi hiệp)' }],
  },
  lenh: { ten: 'Mở màn!', hinh: '🎭', chieu: 's1', mota: 'Mở sân khấu ngay' },
  may: { loi: ['canBang', 'laoVao', 'rinhRap'], phep: ['laChan', 'thieuDot'], nhanh: { 3: [0, 1], 6: [0, 2], 9: [1, 0], 12: [1, 0] } },
  nghi: nghiChung({
    neKhien: 3.4, cuLy: () => 1.5, khongDanh: o => o.u.gay?.pha === 'dang',
    chon(o) {
      const { u, d, k, mep, co, tran } = o, n = u.nho, donLon = dangRaChieu(o) && !['s3'].includes(o.thay.ten);
      if (co('s2') && k < 9 && (donLon || (o.thay?.ten === 'danh' && o.thay.pha !== 'thu' && o.mauU < 0.45 && k < 2.6))) return 's2';
      if (co('s4') && o.nhin && k < 7 && !o.truocKhien && (o.ketD || k < 4.5)) return 's4';
      if (o.lai('s3') && u.lai.s3.c.kieu === 'veHong' && n.hong && !n.hong.het && o.mauU < 0.4 && k < 2.6 && kc(n.hong, d) > 3) return 's3';
      if (co('s1') && mep < 4.2 && !o.truocKhien) return 's1'; if (o.lai('s1') && u.lai.s1.c === BUOC && mep < 5.6 && (mep > 0.8 || u.hoi.danh > 0.2 || o.mauU < 0.4)) {             // đáp sát địch để cả hai vụ nổ cùng trúng
        const nguy = o.mauU < 0.3 && k < 2.6, q = nguy ? diem(d, goc(d, u) + (tran.rnd() - 0.5) * 1.6, 1.9 + d.r) : diem(d, goc(u, d) + (tran.rnd() - 0.5) * 1.8, 1.2), h = goc(u, q), x = kc(u, q), p = dapSK(tran, u, h, x), R = NHAY.r + d.r; if (kc(p, d) < R || k < R) { o.y.ngamDat = h; o.y.xaDat = x; return 's1'; }
      }
      if (co('s3') && o.nhin && mep > 1.1 && mep < 4.3 && !o.truocKhien && !donLon) return 's3'; return null;
    },
  }),
};
