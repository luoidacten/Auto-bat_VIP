// LỜI THOẠI VÀ HÌNH KHI HAI TƯỚNG CÓ CHUYỆN CŨ GẶP NHAU (DOT_14 mục cuối, DOT_16). Chỉ để ngắm, không đổi luật, không cộng chỉ số.
import { THREE, luoi, cau, tru, tien } from './toon.js';
import { chatVat, nhan } from './danchung.js';
const queBanh = () => luoi([[tru(0.014, 0.014, 0.62, 6), 0xe8c890, { r: [Math.PI / 2, 0, 0] }], ...[[0.04, 0x9ed070], [0.17, 0xfff6ee], [0.3, 0xff9ec0]].map(([z, c]) => [cau(0.075, 9, 8), c, { p: [0, 0, z] }])], chatVat(0xffe0d0));
const tachTra = () => [[tien([[0, 0], [0.05, 0], [0.09, 0.06], [0.1, 0.12], [0.09, 0.12], [0, 0.09]], 14), 0xfff6ee], [tru(0.082, 0.082, 0.012, 14), 0x8a5220, { p: [0, 0.105, 0] }], [tru(0.15, 0.13, 0.016, 16), 0xfff6ee, { p: [0, 0.0, 0] }], [new THREE.TorusGeometry(0.045, 0.012, 5, 12), 0xffd86a, { p: [0.115, 0.06, 0] }]];
const banTra = () => luoi([[tru(0.62, 0.62, 0.05, 24), 0xfff6ee, { p: [0, 0.5, 0] }], [tru(0.64, 0.64, 0.02, 24), 0xffd86a, { p: [0, 0.47, 0] }], [tru(0.05, 0.05, 0.46, 8), 0xffd86a, { p: [0, 0.24, 0] }], [tru(0.26, 0.3, 0.04, 14), 0xffd86a, { p: [0, 0.03, 0] }], ...[1, -1].flatMap(s => tachTra().map(([a, b, o = {}]) => [a, b, { ...o, p: [(o.p?.[0] || 0) + 0.34 * s, (o.p?.[1] || 0) + 0.54, 0.12] }]))], chatVat(0xffe8f2));
const banhNho = () => luoi([[tru(0.2, 0.2, 0.12, 18), 0xfff4e2, { p: [0, 0.06, 0] }], [tru(0.21, 0.21, 0.04, 18), 0xff9ec8, { p: [0, 0.12, 0] }], [cau(0.06, 9, 8), 0xf04a5e, { p: [0, 0.19, 0] }]], chatVat(0xffd0ea));
/** Câu chào lúc vào trận: [a, b, câu của a, câu của b]. Chỉ nói khi hai người khác phe */
const CHAO = [
  ['pactum', 'helsa', 'Chào Helsa. Lần này người muốn trao đổi gì nào?', 'Pactum. Hay ta nên gọi là Mammon?'],
  ['kestrel', 'zafir', 'Cát không giấu được ngươi đâu, báo con.', 'Bảo con chim của ngươi nhắm mắt lại.'],
  ['livor', 'aurelion', 'Đứng cao thế... ngã xuống đi.'], ['livor', 'gorm', 'Ngươi ăn. Ta thèm.'], ['livor', 'pactum', 'Kho của ngươi, ta muốn hết.'],
  ['lazarus', 'death', 'Đừng vội gặt. Ta còn dùng.', 'Ngươi nợ ta... bao nhiêu mạng rồi?'],
  ['arthur', 'aurelion', 'Vua thì cúi xuống được, ngươi thì không.', 'Cúi xuống? Để ta giúp ngươi quen với việc đó.'], ['arthur', 'cresia', 'Điệu múa đó... ta xem trộm từ bé.', 'Vậy hôm nay xem cho hết đi, bệ hạ.'],
  ['belphegor', 'livor', 'Ngươi ghen với ta? ...Vì cái ghế à?', 'Ngủ được như ngươi... ta thèm.'], ['belphegor', 'pactum', 'Bán ta năm phút yên tĩnh.', 'Năm phút? Giá đó ngươi trả không nổi đâu.'], ['belphegor', 'gorm', 'Đừng ăn cái ghế.', 'Nhưng... nó thơm.'],
  ['cresia', 'euclid', 'Ngôi đền của ngươi có chỗ để múa không?'],
  ['so7', 'vesper', 'Mình quen nhau à?', 'Số 7. Ngươi quên thật, hay giả vờ?'], ['grimm', 'so7', 'Số 7. Ngươi từng khá hơn thế này.', 'Tiệm ta không tiếp ngươi.'], ['grimm', 'vesper', 'Kẻ bỏ hội. Ta tìm ngươi lâu rồi.', 'Vậy thì ngươi tìm thấy rồi đấy.'], ['grimm', 'dracula', 'Áo đẹp. Của ta sống đấy.', 'Áo của ta thì không cần cho ăn.'],
  ['percy', 'elara', 'Anh về hơi trễ.', 'Trễ lắm rồi, Percy. Giơ nỏ lên.'], ['elara', 'aria', 'Con đứng xa ra một chút, mẹ mới bắn được.', 'Oktava ơi, mẹ nói thật đấy!'], ['percy', 'aria', 'Cô bé... giọng hát này ta nghe ở đâu rồi?', 'Chú có cái nỏ to thế, chú hát được không?'],
  ['alice', 'luca', 'Tiết mục này của em, anh lùi vào cánh gà đi.', 'Khán giả gọi tên anh trước mà, công chúa.'],
  ['dahlia', 'alice', 'Con búp bê ta thích nhất đây rồi.', 'Hôm nay dây ở tay em, chị Dahlia.'], ['dahlia', 'mirage', 'Đủ mặt thật mặt giả rồi, ta lấy cả.', 'Cứ thử đoán xem mặt nào.'], ['dahlia', 'joker', 'Anh cười to quá, làm rối dây của tôi.', 'Rút một lá đi, thua thì tôi cười tiếp!'],
  ['helsa', 'dracula', 'Ba trăm năm là đủ rồi, Bá tước.', 'Lại một thợ săn nữa. Mời vào.'], ['helsa', 'cassia', 'Ta săn thứ ở trong ngươi, không phải ngươi.', 'Vậy cô tới muộn rồi.'], ['helsa', 'livor', 'Đứng yên. Bạc không đau lâu đâu.', 'Khẩu súng đẹp đấy... cho ta.'], ['helsa', 'gorm', 'Nuốt thử viên này xem.', 'Mùi bạc... ngon.'], ['helsa', 'belphegor', 'Dậy đi, ta không bắn kẻ đang ngủ.', 'Vậy ta ngủ tiếp.'], ['helsa', 'death', 'Ngươi thì không có trong danh sách nào cả.', 'Ta giữ danh sách.'],
  ['lucy', 'elara', 'Mẹ đừng nương tay nhé.', 'Mẹ chưa từng định thế, Lucy.'], ['lucy', 'percy', 'Nỏ tốt lắm. Để con cho cha xem nó bắn thế nào.', 'Nhớ khóa chốt sau khi lên dây đấy.'], ['lucy', 'aria', 'Oktava, trông em ta cẩn thận.'], ['lucy', 'sniper', 'Ngươi nấp dở lắm.'],
];
export class GapGo {
  constructor() { this.dung(null); }
  dung(tran) {
    const tim = id => tran?.tuong.find(u => u.id === id); this.t = 0; this.xong = {}; this.co = !!tran && [['mira', 'seren'], ['rinne', 'kurena'], ['aurelia', 'mochi']].some(([a, b]) => tim(a) && tim(b));
    this.b = this.co && { mira: tim('mira'), seren: tim('seren'), rinne: tim('rinne'), kurena: tim('kurena'), aurelia: tim('aurelia'), mochi: tim('mochi') };
  }
  /** Lời chào và lời thoại giữa hai địch thủ */
  chao(dt, C) {
    const T = C.tran; if (!T || !dt) return; if (T !== this.tr) { this.tr = T; this.tc = 0; this.noiR = {}; this.ds = CHAO.flatMap(([a, b, x, y]) => { const A = T.tuong.find(u => u.id === a), B = A && T.tuong.find(u => u.id === b && u.phe !== A.phe); return B ? [{ A, B, x, y }] : []; }).slice(0, 1); }
    if (!this.ds.length) return; this.tc += dt; const { A, B, x, y } = this.ds[0], noi = (k, dk, u, s, cho) => { if (dk && !this.noiR[k]) { this.noiR[k] = true; C.noi(u, s, cho); } };
    noi('a', this.tc > 0.5, A, x, 2.4); if (y) noi('b', this.tc > 2.5, B, y, 2.4);
    if (A.id === 'pactum') { noi('danh', this.tc > 5 && A.mau < A.mauMax && A.mau > 0, A, 'Thôi nào, cô vẫn nóng tính nhỉ. Giống hệt hắn.', 2.4); noi('ha', B.mau <= 0 && A.mau > 0, A, 'Đến đây thôi. Tạm biệt, cô bé.', 3); noi('thua', A.mau <= 0 && B.mau > 0, A, 'Khoản này... ta ghi nợ.', 2.4); noi('thua2', A.mau <= 0 && B.mau > 0 && (this.tt = (this.tt || 0) + dt) > 1.3, B, 'Hết giờ trao đổi.', 3); if (A.mau > 0) this.tt = 0; }
  }
  /** Chạy fn một lần khi dk đúng */
  mot(ten, dk, fn) { if (!this.xong[ten] && dk) { this.xong[ten] = true; fn(); } }
  cap(dt, C) {
    this.chao(dt, C); if (!this.co || !dt) return; this.t += dt; const { mira: M, seren: S, rinne: R, kurena: K, aurelia: A, mochi: B } = this.b, t = this.t;
    if (M && S) {
      const ca = M.dang === 'sao' && S.dang === 'sao'; if (ca) this.haiSao ??= t; const q = this.haiSao === undefined ? -1 : t - this.haiSao;
      this.mot('ms1', q > 0.9, () => C.to(M, '“Cậu ở đây.”', '#fff4d8', 0.7)); this.mot('ms2', q > 2.3, () => { C.to(S, '“Tớ sẽ không để cậu đi nữa.”', '#e0ccff', 0.7); C.he.vet(M.x, M.z, Math.atan2(S.x - M.x, S.z - M.z), Math.hypot(S.x - M.x, S.z - M.z), 0.3, 0xffe8ff, { y: 1.1, song: 0.7 }); });
    }
    if (R && K) {
      this.mot('rk1', t > 0.7, () => {
        const m = queBanh(), x0 = K.x, z0 = K.z; C.keu('qua'); C.chu(K, 'Ăn không?', '#ffd08a', 1);
        C.he.them(m, 0.7, p => { m.position.set(x0 + (R.x - x0) * p, 1.2 + 2.2 * p * (1 - p) * 2, z0 + (R.z - z0) * p); m.rotation.set(p * 9, p * 5, 0); }).xong = () => { if (R.mau <= 0) return; C.chu(R, '…Cảm ơn.', '#a8d8ff', 1); C.he.hinh('sao4', 0xffe0a0, R.x, 1.3, R.z, 0.8, { song: 0.35 }); };
      });
      this.mot('rk2', R.mau <= 0 || K.mau <= 0, () => { const u = R.mau <= 0 ? R : K, m = queBanh(); C.he.them(m, 40, (p, _) => { m.position.set(u.x + 0.75, 0.09, u.z + 0.55); m.rotation.set(0, 0.8, 0.2); }); });
    }
    if (A && B) this.mot('am1', t > 0.6, () => {
      const g = new THREE.Group(), q = banTra(), b = banhNho(), x = (A.x + B.x) / 2, z = (A.z + B.z) / 2 - 1.6, h = [1, -1].map(s => { const n = nhan('sao4', 0xffffff, 0.2, 0.5); n.position.set(0.34 * s, 0.85, 0.12); return n; }); g.add(q, b, ...h); g.position.set(x, 0, z); C.chu(A, 'Trà đây.', '#ffe8a8', 1); C.keu('keng'); let da = false;
      C.he.them(g, 4.2, p => { const T = p * 4.2, k = Math.min(1, T * 5, (4.2 - T) * 5), r = Math.min(1, Math.max(0, (T - 0.9) * 2.2)); q.scale.setScalar(Math.max(0.01, k)); b.visible = T > 0.9; b.position.set(0, 0.53 + 1.6 * (1 - r) ** 2, -0.18); b.scale.setScalar(Math.max(0.01, k)); h.forEach((n, i) => { n.position.y = 0.72 + ((T * 0.7 + i * 0.5) % 1) * 0.4; n.material.opacity = 0.5 * k * (1 - ((T * 0.7 + i * 0.5) % 1)); }); if (T > 0.9 && !da) { da = true; C.chu(B, 'Có bánh nè!', '#ffb0d4', 1); } });
    });
  }
}
