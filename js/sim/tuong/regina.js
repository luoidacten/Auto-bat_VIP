// REGINA, nữ tướng giữ cờ. Luật theo DOT_11.md mục 3. Solo: buộc mạng với Cờ Hiệu. Võ Đài: buộc với đồng đội, đồng đội gục thì cờ hiện ra.
import { goc, kc, diem, lechGoc } from '../toan.js';
import { hetDa, bac, noTron, luotQua, trongSan, huongLuot } from '../chieuchung.js';
import { nghiChung, dangRaChieu, xaTuong } from '../maychung.js';
const bacC = (u, k, a) => a[Math.max(0, u.capC[k] - 1)];
/** Đồng đội còn sống (Võ Đài) và những lá cờ đang cắm */
const banR = (tr, u) => tr.bans(u)[0] || null, coR = (tr, u) => tr.vat.filter(v => v.loai === 'coHieu' && v.u === u.ben && !v.het);
const gan = (tr, u) => { const b = banR(tr, u); return b && kc(b, u) < 12 ? b : null; }, trongVe = (tr, u) => u.nho.ve > tr.t;
function camCo(tr, u, x, z, im) { const p = trongSan(tr, { x, z }, 0.8), v = tr.themVat({ loai: 'coHieu', u: u.ben, x: p.x, z: p.z, r: 0.36, mauMax: 400 + 60 * u.cap, giap: 30, khien: 0, vo(t, q, vi) { const c = t.tuong[q.u]; t.bao('rgCoVo', { u: q.u, x: q.x, z: q.z, vi }); if (c?.id === 'regina') c.hoi.p = t.hoiCua(c, 'p'); } }); if (!im) tr.bao('rgCam', { u: u.ben, x: p.x, z: p.z }); return v; }
/** Bất Diệt: ai đang được cờ giữ mạng thì gục là đứng dậy ngay, mỗi người một lần. Rớt vực thì chịu */
/** Bất Diệt: tỉ lệ máu khi hồi sinh (hsMau) hoặc khi hết giờ (hetMau). Võ Đài cứu cùng lúc hai người nên mỗi người chỉ được một nửa */
const hsR = (tr, u, k) => bacC(u, 's4', u.gt.chieu.s4[k]) * (tr.doi2 ? 0.5 : 1);
const BAT_DIET = {
  chet(tr, x) { const B = x.nho.batDietR; if (!B || B.dung || tr.t >= B.het || tr.ngoai(x)) return false; dungDay(tr, x, B, hsR(tr, B.chu, 'hsMau')); return true; },
  buoc(tr, x) { const B = x.nho.batDietR; if (!B) return; if (B.song && tr.t >= B.song) { B.song = 0; tr.giaiKC(x); x.mau = Math.max(x.mau, B.phan * x.mauMax); tr.bao('rgDay', { u: x.ben, x: x.x, z: x.z }); const c = B.chu; if (c.n.coChuaTan) { tr.bao('rgNoCo', { u: c.ben, x: x.x, z: x.z, r: 3 }); noTron(tr, c, x.x, x.z, 3, 60 + 6 * c.cap, { chieu: 'mon', sau: d => choangR(tr, c, d, 0.8) }); } } if (tr.t >= B.het && !B.song) x.nho.batDietR = null; },
};
function dungDay(tr, x, B, phan) { B.dung = true; B.phan = phan; B.song = tr.t + 0.35; x.mienST = Math.max(x.mienST, 0.5); x.dots = {}; B.chu.nho.daCuu = true; tr.ngat(x, 'mon'); tr.bao('rgNga', { u: x.ben, x: x.x, z: x.z, giay: 0.35 }); }
function choangR(tr, u, d, t) { tr.choang(d, t); if (u.n.batQuan && d.choang > 0) d.deVo = { m: 0.1, het: tr.t + 3 }; }
function moBatDiet(tr, u) { const c = u.gt.chieu.s4, n = u.nho, het = tr.t + c.giay; n.s4Het = het; n.daCuu = false; n.duocCuu = [u, ...tr.bans(u)]; u.no = c.giay; for (const x of n.duocCuu) { x.nho.batDietR = { het, chu: u, dung: false, song: 0 }; if (x !== u && !x.mon.includes(BAT_DIET)) x.mon.push(BAT_DIET); } tr.bao('rgBanCo', { u: u.ben, x: u.x, z: u.z, giay: c.giay }); }
/** Bảo Hộ: khiên phủ lên một người hoặc một lá cờ, hết giờ hoặc vỡ thì nổ */
/** Khiên và hồi máu còn 60% ở Solo (đúng số tài liệu thì một hiệp kéo quá lâu), 45% ở Võ Đài vì cho cả hai người (để nguyên thì đội có Regina thắng 74%) */
const SOLO = 0.6, HAI = 0.45;
function baoHo(tr, u, x, v, he) {
  const c = u.gt.chieu.s1, r = u.n.noLonR ? 3 : c.no, co = !!x.loai, k = co ? null : tr.taoKhien(x, v, c.giay), st = (bacC(u, 's1', c.stNo) + 0.5 * (u.cs.giap + tr.thuThem(u))) * he, cho = bacC(u, 's1', c.choang), ma = u.soChieu; if (co) x.khien = v;
  tr.themVat({ loai: 'baoHoR', u: u.ben, x: x.x, z: x.z, r, theo: co ? { vat: x.id } : { nguoi: x.ben }, song: c.giay + 0.05, dat: false, nguy: r + 0.2, nguyNang: 0.6, buoc(t, w) {
    w.x = x.x; w.z = x.z; if (co ? x.het : x.mau <= 0) return void (w.het = 'tan'); if (w.t < c.giay && (co ? x.khien > 0 : k.v > 0 && k.t > 0)) return; w.het = 'no'; if (co) x.khien = 0;
    t.bao('rgNo', { u: u.ben, x: w.x, z: w.z, r }); for (const d of t.quetTrung(u, { x: w.x, z: w.z, r }, st, { quaCot: true }) || []) { const lan2 = d.nho.rgMa === ma; d.nho.rgMa = ma; if (t.satThuong(u, d, st * (lan2 ? 0.5 : 1), 'phep', { chieu: 's1', huong: goc(w, d), ma })) choangR(t, u, d, cho); }
  } });
}
export default {
  id: 'regina',
  so: {
    ten: 'Regina', mau: 0xc83c50,
    chiso: { mau: [1460, 162], smvl: [84, 5.6], giap: [28, 3.2], khang: [28, 1.5], tocDanh: [0.62, 1.5], tocChay: 3.4, tam: 2, mana: [320, 40] },
    danh: { tung: 0.26, thu: 0.34, xa: false, di: 0.5 }, noiTai: { ten: 'Liên Kết Sinh Mệnh' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'baoHoQ', ten: 'Bảo Hộ', phim: 'Q', tuThan: true, loai: 'phep', hoi: bac(13, 10), mana: 50, tung: 0.18, giay: 2, no: 2.2, khien: bac(90, 220), stNo: bac(80, 220), st: bac(80, 220), choang: bac(0.6, 0.9), thu: 0.14, di: 0.6 },
      s2: { kieu: 'phucSinh', ten: 'Phục Sinh', phim: 'E', tuThan: true, hoi: bac(14, 11), mana: 60, tung: 0.2, hoiCo: bac(0.18, 0.28), nenCo: bac(0.05, 0.08), hoiDoi: bac(0.12, 0.2), nenDoi: bac(0.04, 0.06), thu: 0.16, di: 0.6 },
      s3: { kieu: 'baoVeR', ten: 'Bảo Vệ', phim: 'F', luotDi: true, hoi: bac(15, 12), mana: 50, tung: 0.1, xa: 5, xaCo: 7, toc: 18, r: 3, giay: 3, giam: bac(0.25, 0.37), thu: 0.14 },
      s4: { kieu: 'batDiet', ten: 'Bất Diệt', phim: 'R', tuThan: true, liLuc: true, hoi: [120, 105, 90], mana: 100, tung: 0.4, giay: 6, thuCo: [30, 45, 60], hsMau: [0.4, 0.5, 0.6], hetMau: [0.35, 0.4, 0.45], thu: 0.12, di: 0.2 },
      p: { kieu: 'ganKetR', ten: 'Gắn Kết', phim: 'Shift', hoi: [12], mana: 0, tung: 0.12, xa: 4, dai: 4, toc: 17, rong: 0.6, choang: 0.6, thu: 0.14 },
    },
  },
  tn: u => { const v = u.nho.coGan; return v ? [{ n: Math.max(0, Math.round(100 * v.mau / v.mauMax)), max: 100, mau: '#ff6a7c' }] : []; },
  dau(u) { Object.assign(u.nho, { ve: 0, s4Het: 0, daCuu: false, dau: true, coGan: null, batDietR: null }); if (u.n.hoiSucR) u.gt.thoat = 's2'; },
  /** Võ Đài: nhận thay một phần sát thương của đồng đội đã buộc mạng */
  ganhHo: (tr, u, b) => gan(tr, u) === b ? u.n.dayBen ? 0.22 : 0.15 : 0,
  banDanhTrung(tr, u, b, ca) { if (gan(tr, u) === b) tr.hoiMau(u, (u.n.dayBen ? 0.16 : 0.12) * ca, true); },
  noi: {
    buoc(tr, u) {
      const n = u.nho, b = banR(tr, u); let co = coR(tr, u); BAT_DIET.buoc(tr, u);
      if (n.dau) { n.dau = false; if (!b) co = [camCo(tr, u, u.x + (u.ben % 2 ? -1 : 1) * 1.3, u.z, true)]; else { tr.bao('rgBuoc', { u: u.ben, d: b.ben }); if (u.n.haiNgon) co = [camCo(tr, u, u.x + (u.ben % 2 ? -1 : 1) * 1.3, u.z, true)]; } n.coDoi = !!b; }
      if (n.coDoi && !b) { n.coDoi = false; if (!co.length) co = [camCo(tr, u, u.x + 0.6, u.z)]; }                          // đồng đội gục: cờ hiện ra
      const f = co.reduce((x, v) => !x || kc(v, u) < kc(x, u) ? v : x, null); n.coGan = f; const canhCo = !!f && kc(f, u) < 6, g0 = 10 + 1.2 * u.cap;
      if (b && kc(b, u) < 6) { tr.congThu(u, 'lienKetR', g0, 0.05); tr.congThu(b, 'lienKetR', g0, 0.05); if (u.n.cungNhip) { tr.tangTocDanh(u, 'cungNhip', 0.15, 0.05); tr.tangTocDanh(b, 'cungNhip', 0.15, 0.05); } } else if (!b && canhCo) { tr.congThu(u, 'lienKetR', 0.4 * g0, 0.05); if (u.n.cungNhip) tr.tangTocDanh(u, 'cungNhip', 0.15, 0.05); }
      if (u.n.khaiCuoc && tr.t < 8) u.nhanh.push({ m: 0.15, t: 0.02 });
      if (n.s4Het) { const c = bacC(u, 's4', u.gt.chieu.s4.thuCo); for (const x of n.duocCuu) if (x.mau > 0) tr.congThu(x, 'batDietR', c, 0.05); if (tr.t >= n.s4Het) { n.s4Het = 0; if (!n.daCuu) for (const x of n.duocCuu) if (x.mau > 0) tr.hoiMau(x, hsR(tr, u, 'hetMau') * x.mauMax); tr.bao('rgHetCo', { u: u.ben, hoi: !n.daCuu }); } }
    },
    nhan: (tr, u) => u.n.khaiCuoc && tr.t < 8 ? 1.15 : 1,
    giam: (tr, u) => trongVe(tr, u) ? 1 - bacC(u, 's3', u.gt.chieu.s3.giam) * (tr.doi2 ? 0.75 : 0.6) : 1,
    /** Cờ Hiệu nhận thay một phần, nó vỡ trước thì phần dư quay lại Regina */
    chot(tr, u, tu, ca) { const f = u.nho.coGan; if (!f || f.het || banR(tr, u) || kc(f, u) > 12 || f.mau <= 0) return ca; const v = Math.min((u.n.dayBen ? 0.22 : 0.15) * ca, f.mau + (f.khien || 0)); if (v <= 0) return ca; const h = Math.min(f.khien || 0, v); f.khien -= h; f.mau -= v - h; if (f.mau <= 0) { f.het = 'vo'; f.vo?.(tr, f, 'vo'); } if (v > 12) tr.bao('rgChia', { u: u.ben, x: f.x, z: f.z }); return ca - v; },
    daGay(tr, u, d, ca) { if (d !== u && ca > 0 && !banR(tr, u) && u.nho.coGan) tr.hoiMau(u, (u.n.dayBen ? 0.09 : 0.06) * ca, true); },                      // tài liệu 12%, 16%: Solo đánh dai quá, giảm nửa
    biTrung(tr, u, tu, ca, chieu) { if (u.n.thanhTri && trongVe(tr, u) && tu && tu !== u && ca > 1 && !['mon', 'dot', 'tb', 'donPhep', 'chia'].includes(chieu)) tr.satThuong(u, tu, 0.2 * ca, 'phep', { chieu: 'mon' }); },
    chet(tr, u, tu) {
      if (BAT_DIET.chet(tr, u, tu)) return true; const n = u.nho; if (!u.n.phongHau || n.batDietR || !(u.capC.s4 > 0) || u.hoi.s4 > 0 || tr.ngoai(u)) return false;
      u.hoi.s4 = tr.hoiCua(u, 's4'); moBatDiet(tr, u); dungDay(tr, u, n.batDietR, 0.18); return true;                      // Phong Hậu: gục mới bật
    },
  },
  kieu: {
    baoHoQ(tr, u, g) { if (!hetDa(g)) return; const c = g.c, b = banR(tr, u), v = q => (bacC(u, 's1', c.khien) + 0.08 * q.mauMax) * (u.n.khienDay ? 1.3 : 1) * (tr.doi2 ? HAI : SOLO); tr.bao('rgXe', { u: u.ben }); baoHo(tr, u, u, v(u), 1); if (b && kc(b, u) < 12) baoHo(tr, u, b, v(b), 1); for (const f of coR(tr, u)) baoHo(tr, u, f, v(u), 1); tr.thuChieu(u, g); },
    phucSinh(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, b = gan(tr, u), hoi = (x, nen, p) => { if (u.n.hoiSucR) tr.giaiKC(x); tr.hoiMau(x, (nen * x.mauMax + p * (x.mauMax - x.mau)) * (tr.doi2 ? HAI : SOLO)); x.nhanh.push({ m: 0.25, t: 2 }); }; tr.bao('rgPhat', { u: u.ben, d: b?.ben ?? null });
      if (b) { const p = bacC(u, 's2', c.hoiDoi), q = bacC(u, 's2', c.nenDoi); hoi(u, q, p); hoi(b, q, p); } else hoi(u, bacC(u, 's2', c.nenCo), bacC(u, 's2', c.hoiCo)); for (const f of coR(tr, u)) f.mau = f.mauMax; tr.thuChieu(u, g);
    },
    /** Lao tới đồng đội, tới cờ hoặc tới địch: cái nào nằm gần hướng ngắm nhất */
    baoVeR(tr, u, g, y, d) {
      const c = g.c, n = u.nho; if (hetDa(g)) {
        const h = y.ngamDat ?? huongLuot(u, y), ds = [...tr.bans(u).map(x => [x, c.xaCo]), ...coR(tr, u).map(x => [x, c.xaCo]), ...tr.dichs(u).filter(x => !(x.vang > 0) && tr.thay(u, x)).map(x => [x, c.xa])].filter(([x, xa]) => kc(x, u) - (x.r || 0.5) < xa + 0.4 && kc(x, u) > 0.9).map(q => [q[0], Math.abs(lechGoc(goc(u, q[0]), h)) + (q[0].phe !== undefined && q[0].phe !== u.phe ? 0 : 0.35)]).sort((p, q) => p[1] - q[1]);            // cờ, đồng đội đứng cùng hướng với địch thì ưu tiên địch
        g.d = ds[0] && Math.abs(lechGoc(goc(u, ds[0][0]), h)) < 1.2 ? ds[0][0] : null; u.g = g.d ? goc(u, g.d) : h; g.q = g.d ? Math.max(0.05, kc(u, g.d) - (g.d.r || 0.5) - u.r - 0.15) : 4; g.pha = 'lao'; g.t = 0; tr.bao('rgLao', { u: u.ben, huong: u.g, dai: g.q });
      }
      if (g.pha !== 'lao' || !luotQua(tr, u, g, { dai: g.q, toc: c.toc, rong: 0.5 })) return; n.ve = tr.t + c.giay; const ds = tr.dichs(u).filter(x => !(x.vang > 0) && kc(x, u) - x.r < c.r); tr.bao('rgKhieu', { u: u.ben, x: u.x, z: u.z, r: c.r, giay: c.giay, trung: ds.length }); for (const x of ds) tr.khieuKhich(u, x, c.giay); tr.thuChieu(u, g);
    },
    batDiet(tr, u, g) { if (g.pha === 'tung' && !g.bao) { g.bao = true; tr.bao('rgCamCo', { u: u.ben, giay: g.c.tung }); } if (!hetDa(g)) return; moBatDiet(tr, u); tr.thuChieu(u, g); },
    /** Chưa có cờ thì cắm cờ; có rồi thì lao tới, choáng kẻ đầu tiên. Cờ ở xa thì bay theo */
    ganKetR(tr, u, g) {
      const c = g.c, b = banR(tr, u), co = coR(tr, u), them = !b && co.length < (u.n.haiNgon ? 2 : 1); if (hetDa(g)) {
        if (them) { const p = diem(u, u.g, Math.max(0.8, Math.min(c.xa, g.xa))); camCo(tr, u, p.x, p.z); return tr.thuChieu(u, g); }
        g.pha = 'lao'; g.t = 0; tr.bao('rgLao', { u: u.ben, huong: u.g, dai: c.dai, giao: true });
      }
      if (g.pha !== 'lao') return; let d = null; if (!luotQua(tr, u, g, { dai: c.dai, toc: c.toc, rong: c.rong, dung: true }, e => { d = e; })) return; u.xuyen = false;
      if (d) { tr.bao('rgDam', { u: u.ben, d: d.ben, x: d.x, z: d.z }); if (!tr.mien(d)) { choangR(tr, u, d, c.choang); if (u.n.chieuTuong) tr.day(d, u.g, 1.5, u); } }
      for (const f of co) if (kc(f, u) > 8) { const p = trongSan(tr, diem(u, u.g + Math.PI, 1.3), 0.8); tr.bao('rgBay', { u: u.ben, x: f.x, z: f.z, x1: p.x, z1: p.z }); f.x = f.x0 = p.x; f.z = f.z0 = p.z; } tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'khienDay', ten: 'Khiên Dày', mota: 'S1: +30% khiên' }, { id: 'dayBen', ten: 'Dây Bền', mota: 'Cờ nhận thay 22% sát thương (gốc 15%), hồi 9% (gốc 6%)', motaVD: 'Đồng đội nhận thay 22% sát thương (gốc 15%), hồi 16% (gốc 12%)' }, { id: 'khaiCuoc', ten: 'Khai Cuộc', mota: '8s đầu hiệp: +15% tốc chạy và sát thương' }],
    6: [{ id: 'noLonR', ten: 'Nổ Lớn', mota: 'S1 nổ rộng 3 đv' }, { id: 'cungNhip', ten: 'Cùng Nhịp', mota: 'Đứng cạnh cờ: +15% tốc đánh', motaVD: 'Regina và đồng đội đứng gần nhau: +15% tốc đánh' }, { id: 'chieuTuong', ten: 'Chiếu Tướng', mota: 'Gắn Kết đẩy địch 1.5 đv' }],
    9: [{ id: 'thanhTri', ten: 'Thành Trì', mota: 'Đang khiêu khích: phản 20% sát thương nhận' }, { id: 'hoiSucR', ten: 'Hồi Sức', mota: 'S2 xóa khống chế, bấm được cả khi choáng' }, { id: 'batQuan', ten: 'Bắt Quân', mota: 'Kẻ bị Regina làm choáng nhận +10% sát thương 3s' }],
    12: [{ id: 'coChuaTan', ten: 'Cờ Chưa Tàn', mota: 'Hồi sinh nhờ S4: nổ 3 đv, choáng 0.8s' }, { id: 'haiNgon', ten: 'Hai Ngọn Cờ', mota: 'Cắm được 2 lá cờ', motaVD: 'Có thêm Cờ Hiệu dù đã gắn với đồng đội' }, { id: 'phongHau', ten: 'Phong Hậu', mota: 'Gục khi S4 sẵn sàng: tự bật S4, hồi sinh với 18% máu' }],
  },
  lenh: { ten: 'Khiêu khích!', hinh: '👑', chieu: 's3', mota: 'Lao tới, ép địch chỉ đánh mình' },
  may: { loi: ['canBang', 'laoVao', 'sanMep'], phep: ['kietSuc', 'hoiMau'], nhanh: { 3: [1, 0], 6: [1, 2], 9: [2, 0], 12: [0, 2] } },
  nghi: nghiChung({
    neKhien: 3, cuLy: o => o.u.nho.batDietR && o.mauU < 0.2 ? 1.4 : 1.55,
    toi(o) { const { u, d, tran } = o, f = u.nho.coGan; if (tran.bans(u).length || !f || o.mauD < 0.25) return null; return kc(d, f) > 9 && kc(u, f) > 5 && o.mauU < 0.55 && u.hoi.p > 1 ? diem(f, goc(f, d), 1.2) : null; },
    chon(o) {
      const { u, d, k, mep, co, tran } = o, n = u.nho, b = tran.bans(u)[0], f = n.coGan, ngoaiMep = !tran.san.vuc || Math.min(tran.bien.w - Math.abs(u.x), tran.bien.h - Math.abs(u.z)) > 1.6, cuoiD = o.thay?.ten === 's4' && k < 7;
      if (co('s4') && k < 9 && ngoaiMep && !u.n.phongHau && (o.mauU < 0.3 || (cuoiD && o.mauU < 0.5) || (b && b.mau < 0.3 * b.mauMax && kc(b, u) < 9))) return 's4';
      if (co('s2') && (o.mauU < 0.5 || (b && b.mau < 0.45 * b.mauMax) || (u.gt.thoat && u.choang > 0.5))) return 's2';
      if (co('p') && !b && !f) { o.y.ngamDat = Math.hypot(u.x, u.z) > 3 ? Math.atan2(-u.x, -u.z) : o.h; o.y.xaDat = 2; return 'p'; }
      if (co('p') && !o.rinh && k > 1.3 && k < 4.6 && o.nhin && !tran.biChan(u, d, 0.5) && (!tran.san.vuc || xaTuong(tran, u, o.h, 5) > 4.4 || k < 3)) return 'p';
      if (co('s1') && (mep < 1.8 || o.ketD && k < 3) && o.mauU < 0.98) return 's1';
      if (co('s3') && b && kc(u, b) < 7 && kc(u, b) > 2.5 && kc(d, b) < 3 && b.mau < 0.7 * b.mauMax) { o.y.ngamDat = goc(u, b); return 's3'; }
      if (co('s3') && k < 5 && o.nhin && !(d.nho.kkNghi > tran.t) && !(d.mienCung > 0) && (dangRaChieu(o) || k > 2.6 || tran.vat.some(v => v.loai === 'baoHoR' && v.u === u.ben && !v.het) || o.so < 0.08)) { o.y.ngamDat = o.h; return 's3'; }
      return null;
    },
  }),
};
