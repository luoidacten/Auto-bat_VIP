// BORAN, chiến binh băng cổ. Luật theo LAM_LAI.md mục 4 (bản cũ ở DOT_3.md).
import { DT } from '../data.js';
import { goc, kc, xoayToi } from '../toan.js';
import { hetDa, vung, bac, quat, noTron, nhieuNhat, bayToi, baoVung, vungCham, phongToi, diemNgam } from '../chieuchung.js';
import { nghiChung } from '../maychung.js';
const no = (u, v) => { if (u.nho.hoa) return; u.mana = Math.min(u.manaMax, u.mana + v); u.nho.chemLuc = -1; };
const NO = u => u.n.dangTrao ? 14 : 8, thu = (u, tr) => u.nho.thu > tr.t;
export default {
  id: 'boran',
  so: {
    ten: 'Boran', mau: 0x8ad8ff, nl: { ten: 'Nộ', mau: '#ff5a4a' },
    chiso: { mau: [1550, 175], smvl: [62, 3.4], giap: [32, 4], khang: [32, 1.8], tocDanh: [0.7, 2.5], tocChay: 3.55, tam: 1.6, mana: [100, 0], hoiNL: 0, nlDau: 0 },
    danh: { tung: 0.22, thu: 0.24, xa: false }, noiTai: { ten: 'Huyết Mạch Băng Cổ' }, uuTien: ['s1', 's2', 's3'],
    chieu: {
      s1: { kieu: 'riuPhao', ten: 'Song Rìu Phi Phao', phim: 'Q', ne: true, hoi: bac(12, 9), mana: 0, tung: 0.2, nhip: 0.24, dai: 8, rong: 0.3, tocDan: 17, st: bac(45, 125), smvl: 0.4, cham: 0.35, choang: 0.7, lai: 2.5, thu: 0.16 },
      s2: { kieu: 'cuongPhongB', ten: 'Cuồng Phong', phim: 'E', hoi: bac(11, 8), mana: 0, tung: 0.12, so: 6, nhip: 0.32, vungR: 2.5, di: 0.85, st: bac(20, 48), smvl: 0.18, thu: 0.16 },
      s3: { kieu: 'tuyetLo', ten: 'Tuyết Lở', phim: 'F', luotDi: true, hoi: bac(14, 10), mana: 0, tung: 0.5, xa: 6, vungXa: 2.5, st: bac(80, 220), smvl: 0.6, tungLen: 0.6, cham: 0.3, thu: 0.25 },
      s4: { kieu: 'bangMa', ten: 'Băng Ma', phim: 'R', hoi: [90, 75, 60], mana: 50, tung: 0.5, giay: 12, vungXa: 3.5, mien: [0.3, 0.4, 0.5], nhanh: [0.2, 0.25, 0.3], lanh: 0.3, st: [200, 300, 400], smvl: 0.8, xuyen: [0.25, 0.35, 0.45], mauThem: [300, 550, 800], phanMau: 0.03, thu: 0.12, tuThan: true, liLuc: true },
    },
  },
  dau(u) { Object.assign(u.nho, { td0: u.cs.tocDanh, chemLuc: 0, thu: 0, nong: false }); },
  noi: {
    buoc(tr, u) {
      const n = u.nho, d = tr.dich(u); if (n.chemLuc < 0) n.chemLuc = tr.t; if (tr.t - n.chemLuc > 5) u.mana = Math.max(0, u.mana - 14 * DT);
      const b = Math.floor(u.mana / 10); u.cs.tocDanh = Math.min(2.5, n.td0 * (1 + 0.025 * b)); if (b) u.nhanh.push({ m: 0.01 * b, t: 0.01 });
      u.giamKC = u.mana >= 100 && !n.hoa ? 0.7 : 0; if (thu(u, tr)) { const c = u.gt.chieu.s4; u.cham.length = 0; u.nhanh.push({ m: c.nhanh[u.capC.s4 - 1], t: 0.01 }); u.hoi.s4 = tr.hoiCua(u, 's4'); for (const e of tr.dichs(u)) if (e.mau > 0 && kc(u, e) < c.vungXa + e.r && !tr.mien(e)) e.cham.push({ m: c.lanh, t: 0.06 }); }
      if (u.n.sanMoi && d.mau < 0.5 * d.mauMax && (u.vx || u.vz) && u.vx * (d.x - u.x) + u.vz * (d.z - u.z) > 0) u.nhanh.push({ m: 0.15, t: 0.01 });
      if (n.hoa && !thu(u, tr)) { hetHoa(tr, u); tr.bao('boHet', { u: u.ben }); }
    },
    danh(tr, u) { u.nho.nong = u.mana >= 100; },
    trungDanh(tr, u, d, ca) {
      if (thu(u, tr)) {                                                                   // Băng Ma: đòn thường quét cung và cắn thêm máu tối đa của địch
        tr.satThuong(u, d, u.gt.chieu.s4.phanMau * d.mauMax, 'vl', { chieu: 'mon' }); tr.bao('boQuet', { u: u.ben, huong: goc(u, d) });
        for (const e of tr.quetTrung(u, vung(u, { tam: u.cs.tam + 0.7, goc: 150 }), u.cs.smvl) || []) if (e !== d) tr.satThuong(u, e, u.cs.smvl + u.gt.chieu.s4.phanMau * e.mauMax, 'vl', { chieu: 'mon', huong: goc(u, e) });
      }
      if (u.nho.nong) { tr.satThuong(u, d, ca * 0.1, 'chuan', { chieu: 'mon' }); tr.hoiMau(u, ca * (u.n.khatMau ? 0.2 : 0.1), true); } no(u, NO(u)); },
    trungChieu(tr, u, d, k) { no(u, k === 's2' ? 3 : NO(u)); },
    giam: (tr, u) => thu(u, tr) ? 1 - u.gt.chieu.s4.mien[u.capC.s4 - 1] : 1,
    /** Băng Ma hút trọn sát thương gây ra; quét trúng nhiều người thì từ người thứ hai còn 30% */
    daGay(tr, u, d, ca, chieu) { if (!thu(u, tr) || ca <= 0 || chieu === 'dot') return; const n = u.nho, H = n.hutB?.t === tr.t ? n.hutB : n.hutB = { t: tr.t, dau: d.ben }; tr.hoiMau(u, ca * (H.dau === d.ben ? 1 : 0.3), true); if (tr.t > (n.hutBao || 0)) { n.hutBao = tr.t + 0.25; tr.bao('boHut', { u: u.ben, d: d.ben }); } },
    biTrung(tr, u, tu, ca, chieu) { if (tu && !u.nho.hoa && !['dot', 'mon', 'lua'].includes(chieu)) u.mana = Math.min(u.manaMax, u.mana + 4); },
    chet(tr, u) { const n = u.nho; if (!u.n.coMa || !thu(u, tr) || n.daMa) return false; n.daMa = true; u.khoaMau = 2.5; tr.bao('boBatTu', { u: u.ben }); return true; },
  },
  kieu: {
    riuPhao(tr, u, g, y) {
      const c = g.c; if (hetDa(g)) { g.pha = 'nem'; g.t = c.nhip; g.n = 0; } if (g.pha !== 'nem') return; if (g.n && y.ngam !== undefined) u.g = xoayToi(u.g, y.ngam, 0.03); if (g.t < c.nhip) return; g.t = 0; const hai = ++g.n === 2, ma = u.soChieu;
      tr.banTen(u, { loai: 's1', hinh: 'riuBang', huong: u.g, toc: c.tocDan, dai: c.dai, rong: c.rong, st: tr.stChieu(u, 's1'), khiTrung(t, _, d) {
        if (d.mau <= 0) return; const n = u.nho; if (hai && n.riu === ma) t.choang(d, c.choang); else if (!hai) { n.riu = ma; t.lamCham(d, c.cham, 1.5); } t.moLai(u, 's1', c.lai, { kieu: 'giatXich', tung: 0.06, thu: 0.16, luotDi: true });
      } }); if (hai) tr.thuChieu(u, g);
    },
    giatXich(tr, u, g, y, d) {
      if (hetDa(g)) { g.pha = 'keo'; g.t = 0; if (kc(u, d) > 10.5) return tr.thuChieu(u, g); tr.bao('boGiat', { u: u.ben }); } if (g.pha !== 'keo') return; const r = phongToi(tr, u, g, d, 26); if (r === false) return;
      if (r) { tr.gay(u, d, 's1', u.g, 0.5); tr.bao('brDap', { u: u.ben, x: d.x, z: d.z }); if (u.n.bangKhoi) tr.taoKhien(u, 0.12 * u.mauMax, 3); } tr.thuChieu(u, g);
    },
    cuongPhongB(tr, u, g, y) { const c = g.c; nhieuNhat(tr, u, g, {}, n => { const co = quat(tr, u, g, { x: u.x, z: u.z, r: c.vungR }, { ten: 's2' }); tr.bao('boXoay', { u: u.ben, n, r: c.vungR, trung: co }); if (co && u.n.doTe) tr.bot(u, 's3', 0.4); }); },
    tuyetLo(tr, u, g) {
      const c = g.c; if (!g.den) { g.den = diemNgam(tr, u, g); baoVung(tr, u, g.den, c.vungXa, c.tung + 0.3); } if (hetDa(g)) { g.pha = 'bay'; tr.bao('nhay', { u: u.ben, huong: u.g }); }
      if (g.pha !== 'bay' || !bayToi(tr, u, g, g.den, 0.3, 2)) return; const p = { x: u.x, z: u.z }; tr.bao('boLo', { u: u.ben, ...p, r: c.vungXa });
      noTron(tr, u, p.x, p.z, c.vungXa, tr.stChieu(u, 's3'), { loai: 'vl', chieu: 's3', sau(d) { tr.hatTung(d, c.tungLen); if (u.n.ghimChan) d.camLuot = 1.5; } }); vungCham(tr, u, p, { loai: 'bangTron', r: c.vungXa, giay: 2.5, m: c.cham }); tr.thuChieu(u, g);
    },
    bangMa(tr, u, g) {
      if (!hetDa(g)) return; const c = g.c, i = u.capC.s4 - 1, n = u.nho; u.mana = 0; if (n.hoa) { n.thu = 0; hetHoa(tr, u); } Object.assign(n, { thu: tr.t + c.giay, hoa: true, xg: c.xuyen[i], mt: c.mauThem[i] });
      u.cs.xuyenGiap += n.xg; u.mauMax += n.mt; u.mau += n.mt; u.cs.tam += 0.5; u.mienCung = c.giay; u.no = c.giay; tr.bao('boMa', { u: u.ben, giay: c.giay, r: c.vungXa }); quat(tr, u, g, { x: u.x, z: u.z, r: c.vungXa }, { quaCot: true }); tr.thuChieu(u, g);
    },
  },
  nhanh: {
    3: [{ id: 'riuGio', ten: 'Rìu Cắt Gió', mota: 'Rìu bay nhanh hơn 35%', ap(u) { u.gt.chieu.s1.tocDan *= 1.35; } }, { id: 'trangKien', ten: 'Tráng Kiện', mota: '+200 máu', ap(u) { u.mauMax += 200; u.mau += 200; } }, { id: 'sanMoi', ten: 'Săn Mồi', mota: '+15% tốc chạy về phía kẻ dưới 50% máu' }],
    6: [{ id: 'luoiRong', ten: 'Lưỡi Rộng', mota: 'Cuồng Phong rộng 3,3 đv', ap(u) { u.gt.chieu.s2.vungR = 3.3; } }, { id: 'ghimChan', ten: 'Ghìm Chân', mota: 'Tuyết Lở trúng cấm lướt 1,5s' }, { id: 'dangTrao', ten: 'Dâng Trào', mota: 'Chém trúng +14 Nộ thay vì +8' }],
    9: [{ id: 'bangKhoi', ten: 'Băng Khôi', mota: 'Giật xích bay tới thì nhận khiên 12% máu' }, { id: 'doTe', ten: 'Đồ Tể', mota: 'Mỗi nhịp Cuồng Phong trúng giảm 0,4s hồi Tuyết Lở' }, { id: 'khatMau', ten: 'Khát Máu', mota: 'Đủ 100 Nộ thì hút máu 20%' }],
    12: [{ id: 'mayXay', ten: 'Máy Xay', mota: 'Cuồng Phong hồi nhanh hơn 40%', ap(u) { const c = u.gt.chieu.s2; c.hoi = c.hoi.map(x => x * 0.6); } }, { id: 'coMa', ten: 'Cổ Ma Bất Tử', mota: 'Đang Băng Ma mà nhận đòn chí tử: bất tử 2,5s (1 lần mỗi hiệp)' }, { id: 'nganNam', ten: 'Ngàn Năm', mota: '+25 giáp và kháng phép', ap(u) { u.cs.giap += 25; u.cs.khang += 25; } }],
  },
  lenh: { ten: 'Hóa thú!', hinh: '❄️', chieu: 's4', mota: 'Hóa Băng Ma khi đủ 50 Nộ' },
  may: { loi: ['laoVao', 'canBang'], phep: ['thieuDot', 'laChan'], nhanh: { 3: [1, 0], 6: [2, 0], 9: [1, 0], 12: [0, 1] } },
  /** Đối thủ gặp Băng Ma: ai đánh xa hoặc yếu máu thì chạy cho hết 12 giây, đừng đứng đổi đòn */
  gap(tran, u, d, m, y, di) { if (!thu(d, tran) || (u.gay && u.gay.ten !== 'danh') || m.loi === 'laoVao') return; if (u.gt.danh.xa || u.mau < 0.7 * u.mauMax) Object.assign(y, di(tran, u, d, m, { cuLy: u.gt.danh.xa ? 6.4 : 5, vong: m.vong })); },
  nghi: nghiChung({
    cuLy: o => o.u.mana < 100 || o.mauU > 0.25 ? 1.3 : 1.6, neKhien: 3.4,
    chon(o) {
      const { u, d, mep, k, co, tran } = o;
      if (o.lai('s1') && k > 1.9 && (o.mauU > 0.2 || o.mauD < 0.25)) return 's1';
      if (co('s4') && k < 4.5 && !o.rinh && (o.mauD > 0.3 || o.mauU < 0.4) && (mep < 2.6 || o.mauU < 0.5 || (d.gay && d.gay.ten !== 'danh' && k < 4))) return 's4';
      if (co('s2') && mep < u.gt.chieu.s2.vungR - 0.5 && !(u.hoi.danh < 0.1 && u.mana < 30)) return 's2';
      if (co('s1') && o.nhin && k < 7.4 && !o.truocKhien && (mep > 1.4 || o.ketD || u.hoi.danh > 0.35)) return 's1';
      if (co('s3') && k < 6.6 && (o.ketD || o.chamD || (mep > 1.8 && !o.sat) || (mep < 1.6 && u.hoi.danh > 0.4) || o.chet('s3'))) { o.y.xa = k + (o.ketD ? 0 : 0.35); return 's3'; } return null;
    },
  }),
};
function hetHoa(tr, u) { const n = u.nho; n.hoa = false; u.mana = 0; u.hoi.s4 = tr.hoiCua(u, 's4'); u.cs.xuyenGiap -= n.xg; u.mauMax -= n.mt; u.mau = Math.max(1, Math.min(u.mau, u.mauMax)); u.cs.tam -= 0.5; }
