// PHẢN ỨNG RIÊNG CỦA 81 TƯỚNG (PHAN_UNG_TUONG.md mục 3, 5). Chỉ có dữ liệu; máy đọc và làm ở mayphan.js.
// Mỗi câu là danh sách chiêu rồi tới thái độ, ví dụ 's3< s1 khuat:3' = lướt ra xa bằng S3, bắn S1, rồi ẩn đi 3 giây.
//   Dấu sau chiêu: > về phía địch, < ra xa, x sang ngang, c về giữa sân, b về phía bạn, ? chỗ nghi địch đang nấp, + giữ nút lâu. Không ghi thì tự hiểu (chiêu lướt theo thái độ, chiêu khác nhắm địch).
//   Chiêu viết sau thái độ thì tới nơi mới tung. Chiêu đang hồi, thiếu mana, chưa học, hoặc không lướt an toàn được (vực, bãi nguy hiểm) thì bỏ qua, làm vế sau.
//   Thái độ: danh (đánh), toi (đi thẳng tới địch hoặc chỗ nghi), lui (lùi mà vẫn đánh), xa (giữ thật xa), khuat (chạy trốn cắt tầm nhìn), rinh (nấp chỗ khuất gần nhất), giu (giữ chỗ này), dung (đứng yên), goc (chỗ nhìn rộng), san (giữa sân),
//     hoa (chỗ Hoa Sinh Mệnh), vong (đi vòng quanh), ria (men rìa sân), cay (ưu tiên cây, hoa, quả), ban (về bên bạn), che (đứng chắn trước bạn), cuu (đánh kẻ đang bám bạn), thoi (không đuổi).
//   null hoặc không ghi: máy tự chọn việc theo điểm. Hàm nhận bối cảnh { tran, T, u, h, … } rồi trả về một câu.
import { kc, tiMau } from './toan.js';
/** Kéo dài mấy giây khi câu không ghi */
export const GIAY = { M: 6, T: 4, L: 1.6, Y: 4, C: 4, B: 3, thayTruoc: 2.5, batTu: 2, cuoiHut: 2.5, hetChieu: 2.5, haiYeu: 2.5, sapVuc: 1.2, lua: 3, dichChay: 2.5, haiDich: 2.5 };
const n = c => c.u.nho, co = (c, k) => c.tran.dungDuoc(c.u, k), xa = c => kc(c.u, c.h.thay ? c.h.o : c.T.diem(c.h)), pU = c => tiMau(c.u), pD = c => c.T.mauTin(c.h) / c.h.o.mauMax, ban = c => c.tran.bans(c.u)[0], ke = c => c.tran.nao?.[c.u.phe]?.gan[ban(c)?.ben];
const vung = e => e?.gay && e.gay.ten !== 'danh' && ['tung', 'tich', 'dam'].includes(e.gay.pha), giuDuoc = e => e.choang > 0.25 || e.troi > 0.25, pt = c => n(c).loaiN === 'pt', cua = (c, loai) => c.tran.vat.some(v => v.loai === loai && v.u === c.u.ben && !v.het);
const NHA = ['percy', 'elara', 'lucy', 'aria'], QUY = ['dracula', 'cassia', 'livor', 'gorm', 'belphegor', 'pactum', 'death'], laNha = c => NHA.includes(ban(c)?.id);

/** Mục 3, bảng chung. Bốn cột: [Gan hoặc Liều cao, Kiên hoặc Rình cao, Tham cao, Bạn cao] */
export const CHUNG = {
  thayTruoc: ['danh', 'rinh', 'cay', 'ban:1'], batTu: ['lui', 'khuat', 'cay', 'che'], cuoiHut: ['danh', c => c.T.conThoat(c.h) ? 'lui:1.2' : 'danh', 'cay', 'danh'], hetChieu: [c => c.q.the > 1 ? 'danh' : 'lui', 'khuat', 'cay', 'ban'],
  haiYeu: ['danh', 'lui', 'cay', 'ban'], sapVuc: ['vong', c => ['s3', 'p', 's2'].filter(k => c.u.gt.chieu[k]?.luotDi).map(k => k + 'c').concat('san').join(' '), 'san', 'ban'], lua: ['san', null, 'cay', 'ban'], dichChay: [null, 'thoi', 'cay', 'ban'], haiDich: ['danh', 'do', 'cay', 'ban'],
  // bốn dòng dưới dùng khi tướng không có câu riêng
  L: ['danh', 'lui', 'lui', 'ban'], Y: ['danh', 'khuat', 'cay', 'ban'], C: ['danh', 'danh', 'danh', 'danh'], B: ['cuu', 'cuu', null, 'cuu'],
};
/** Mục 5. M mở hiệp, T mất dấu, L bị đánh lén, Y mình dưới 30% máu, C địch sắp chết, B bạn gặp nguy */
export const RIENG = {
  // ---------- Xạ Thủ
  elara: { M: 'goc:4', T: 's1? goc', L: 'p s3 lui:3', Y: 'lui:5', C: c => xa(c) > 8 ? 's4 danh' : 'danh', B: c => vung(ke(c)) ? 's4 cuu' : 'cuu' },
  zero: { M: 'rinh:12', T: c => c.u.bang.n < 6 ? 'dung:2' : null, L: 's3x khuat:2', Y: 'khuat:5', C: c => c.u.bang.n >= 3 ? 's2 danh' : 'danh', B: 's1 cuu' },
  percy: { M: 'cay s1', T: 's1 giu', L: 's2 s1 giu', Y: c => c.u.lai.s1 || !co(c, 's3') ? 'giu' : 's3 lui:3', C: 'giu', B: c => laNha(c) ? 's1 che' : 's1 cuu' },
  raven: { M: c => n(c).sung === 'tr' ? 'p s2c rinh' : 's2c rinh', T: c => n(c).sung === 'tr' ? 'p s2? rinh' : 's2? rinh', L: c => n(c).sung === 'tr' ? 's3 danh' : 'p s3 danh', Y: 's4 vong:3', C: c => n(c).sung === 'tr' ? 'danh' : 's1 danh', B: c => n(c).sung === 'tr' ? 's3 p cuu' : 'p s3 cuu' },
  jack: { M: c => n(c).xx >= 5 ? 'toi' : n(c).xx <= 2 ? 'cay' : null, T: 'toi:3', L: c => xa(c) < 3 ? 's1 danh' : 'danh', Y: c => n(c).xx >= 5 ? 's4 danh' : n(c).xx <= 2 ? 's3< khuat' : null, C: 'danh', B: c => n(c).xx >= 4 ? 'cuu' : 'lui:2' },
  chrono: { M: 'toi:4', T: 'toi:2', L: 'p s3< lui:2', Y: 's3< lui', C: 's3> danh', B: 'p cuu' },
  sniper: { M: 'rinh p', T: 'goc:5', L: 's2 p khuat:3', Y: 'p khuat:6', C: 's1 giu', B: 's1 giu' },
  minh: { M: 's2< s2x giu:4', T: 'giu', L: 's3< lui:2', Y: 's3< lui', C: c => c.T.conThoat(c.h) ? 'danh' : 's4 danh', B: 's2b s1 cuu' },
  kestrel: { M: 'goc:5 s4', T: 's2? goc:3', L: 's3x danh:2', Y: 's3< lui:5', C: 's1 giu', B: 's2 cuu' },
  mira: { M: 'san:4', T: c => ban(c) ? 's1? ban:3' : 's1? giu:3', L: 's2 lui:2', Y: c => pt(c) ? 'san:5' : 'lui:5', C: 'danh:2', B: c => n(c).loaiN === 'sao' ? 's4b cuu' : 'cuu' },
  vector: { M: 's2 goc:4', T: c => c.T.rong(c.h) < 4 ? 's2 giu:3' : 'giu:3', L: 's2 s3 danh', Y: 's3 khuat', C: c => giuDuoc(c.h.o) ? 's4 danh' : 's3 danh', B: c => vung(ke(c)) ? 's3 cuu' : 'cuu' },
  seren: { M: 's1c giu:3', T: 's1? dung', L: 's4 vong:2', Y: 's3 lui', C: 's4 danh', B: 's4 cuu' },
  aurelia: { M: c => (n(c).soSung || 0) < 4 ? 's2 giu:4' : null, T: 's2 dung', L: 's3< s1 lui:2', Y: 's3< s1 xa:5', C: c => giuDuoc(c.h.o) ? 's4 danh' : 's1 danh', B: 's1 cuu' },
  helsa: { M: 'toi', T: 's1? toi:5', L: 's3x danh:2', Y: c => QUY.includes(c.h.o.id) ? 'danh' : 'lui', C: 'danh:5', B: 'cuu' },
  yuki: { M: 'cay', T: 'vong', L: 's2 lui:2', Y: 's3+ lui', C: c => giuDuoc(c.h.o) ? 's4+ danh' : 'danh', B: 'che s3+' },
  // ---------- Đấu Sĩ
  ryoma: { M: 'san:5', T: 's3? toi:3', L: 's2 s2 danh', Y: 'p lui', C: c => c.h.o.khien.reduce((q, k) => q + k.v, 0) > 200 ? 'danh' : 's4 danh', B: 's3> s2 cuu' },
  theron: { M: 'rinh:5', T: 'toi:3', L: 's3 vong:1.5', Y: c => co(c, 'p') && co(c, 's2') ? 'danh' : 'lui:3', C: 's2> danh', B: 's2> cuu' },
  florian: { M: 'vong:5', T: 'goc:3', L: 's3 danh:2', Y: 's3 giu:3', C: 'danh:5', B: 'cuu' },
  borg: { M: 'toi', T: 'toi:5', L: 's1> danh:2', Y: 's3 danh:6', C: 's4> danh:6', B: 's1> che' },
  boran: { M: 's1c toi', T: 's1? toi', L: 's2 danh', Y: 's4 danh:5', C: 'danh:5', B: 's1 cuu' },
  wukong: { M: 'cay', T: 's1? toi:3', L: 's3x danh', Y: 'khuat:5', C: 'p danh', B: 's1 cuu' },
  kazuki: { M: 'goc:5', T: c => c.T.rong(c.h) < 4 ? 'toi:3' : 'dung', L: 'p s1 s2 danh', Y: 'p giu', C: 's2 s2 danh:3', B: 'p cuu' },
  clint: { M: 'toi', T: 'toi:3', L: 's1 lui:1.2', Y: 's3< lui:3', C: 'danh', B: 's1 cuu' },
  harika: { M: 'vong:5', T: 'rinh', L: 's3 s2 danh', Y: 's1 lui', C: 's2 danh', B: 's2 cuu' },
  hakari: { M: 'toi', T: 'toi:6', L: 's2> danh', Y: 's3 danh:5', C: 'danh:8', B: 'cuu:5' },
  kurena: { M: 'cay', T: 's1? toi:3', L: 's3 s1 danh', Y: 'cay:5', C: 's1> danh:3', B: c => tiMau(ban(c)) < 0.4 ? 's1> cuu' : null },
  batter: { M: 'san:5', T: 'goc', L: 's3 s1 danh', Y: 's1 lui:3', C: 's2 danh', B: 'che' },
  classic: { M: 'san:5', T: 'toi', L: 's3 danh', Y: c => (n(c).tang || 0) >= 12 ? 'danh' : 'khuat', C: 'danh:3', B: c => kc(c.u, ban(c)) < 6 ? 'cuu' : null },
  khan: { M: 'san:5', T: 's1? toi:3', L: 'danh:2', Y: c => c.u.mana >= 60 || c.u.dang ? 'danh:5' : 's2< lui', C: 's3> danh', B: 's3> cuu:4' },
  yamada: { M: 'xa:4', T: c => coDau(c) ? 'toi:5' : 'giu:2', L: 's1 s2> danh', Y: 's3 giu', C: c => coDau(c) ? 'danh:6' : 'danh:2', B: 'cuu:5' },
  arthur: { M: 'hoa', T: 'hoa:5', L: 's2 s3> danh', Y: c => (n(c).xdA || 0) >= 60 || n(c).kiemA ? 'danh' : 'lui', C: 's3> s1 danh:3', B: 's3> che' },
  luca: { M: 's1 san:5', T: 'goc', L: 's2 danh', Y: 's4 s3< lui', C: 'danh', B: 'cuu' },
  death: { M: 's3c san:5', T: 'cay:5', L: 's3 s1 danh', Y: 's4 giu', C: 's2 danh', B: null },
  dracula: { M: 'rinh', T: 'toi:3', L: 's2 s1> danh', Y: 's1> danh', C: 's1> danh:5', B: c => pU(c) > 0.4 ? 's1> cuu' : null },
  galo: { M: 's1c giu:3', T: 's1? toi:2', L: 's3< lui:2', Y: 's4 danh:6', C: 's4 danh:5', B: 's1b cuu' },
  gorm: { M: 'cay', T: 'cay:5', L: 's2> danh', Y: c => pD(c) < 0.4 ? 's4 cay' : 'cay:5', C: 's2> danh', B: 's2> cuu' },
  cassia: { M: 's3c+ toi', T: c => c.T.diem(c.h).p > 0.4 ? 's3?+ toi:3' : 'toi:3', L: 's3 danh', Y: 's4 danh:5', C: 's2 danh', B: 's3 cuu' },
  livor: { M: 'toi', T: 'toi:6', L: 's2 danh', Y: 's4 danh:6', C: 's3> danh:5', B: null },
  aurelion: { M: 'san:5', T: 'goc', L: 'danh:2', Y: c => pU(c) >= pD(c) ? 'danh' : 'lui', C: 'danh:5', B: 'cuu' },
  // ---------- Sát Thủ
  vesper: { M: 'ria', T: 's1? giu:2', L: 's3 khuat:3', Y: 's3 khuat:6', C: 's4 danh', B: 's2> cuu' },
  koda: { M: 'rinh:5', T: 'toi', L: 'p danh', Y: c => c.T.hs.size > 1 ? 's4 p khuat:3' : 'p khuat:3', C: 's2 danh:6', B: 's3> cuu' },
  tsukiyo: { M: 'vong:5', T: 's2? rinh', L: 's2< khuat:2', Y: 's2< khuat', C: c => (c.u.luot.s2?.n ?? 1) > 1 ? 's2> danh' : 'danh:2', B: 's2> cuu' },
  kip: { M: 's2c cay:5', T: 's1? giu:2', L: 's1< vong', Y: 's1< khuat', C: 's1> danh', B: 's3 cuu' },
  rinne: { M: 'vong:4', T: 's1? toi:2', L: 's2 s1x danh', Y: c => pt(c) ? 'danh:5' : 's3 s1< xa', C: 's1> danh', B: 's1> cuu' },
  loiminh: { M: 'san:5', T: 'toi:3', L: 's3 danh', Y: 's1< lui', C: 'p danh', B: 'cuu' },
  zafir: { M: 'vong', T: 'vong:5', L: 's2 khuat:3', Y: 's2 khuat:6', C: 's4 danh:8', B: null },
  so7: { M: 's1c toi:5', T: 's1? giu:3', L: 's2 lui:2', Y: 's2< khuat', C: 's3 danh', B: 's3 cuu' },
  lucy: { M: 'rinh', T: 'rinh:5', L: 'px s2 khuat:3', Y: 'p< s2 khuat:6', C: 'p> danh', B: 's1 cuu' },
  alice: { M: 's3 toi:4', T: 's3 giu:3', L: 's3 p danh', Y: 's2< p khuat', C: 's2> danh', B: 's3 cuu' },
  mirage: { M: 's3c giu:5', T: 's3? giu', L: 's1< danh', Y: 's4 khuat', C: 's2 s3 danh', B: 's3 cuu' },
  dahlia: { M: 'vong', T: 'p? giu', L: 'p s3< lui:2', Y: 'p s3x khuat', C: 's4 danh', B: c => vung(ke(c)) ? 's4 cuu' : 'cuu' },
  phong: { M: 'vong:5', T: 's1? toi:3', L: 's3x lui:2', Y: 's2 lui', C: 's3> danh', B: 's4 cuu' },
  euclid: { M: 's1c giu:5', T: 'giu', L: 's2 danh', Y: 's3< p lui', C: 's4 danh', B: 's1b cuu' },
  cresia: { M: 'giu:3', T: 's2? giu:3', L: 's3< s2 lui:2', Y: 'lui:5', C: 'danh:5', B: 's3> cuu' },
  grimm: { M: 'ria', T: 'toi:6', L: 's3< khuat:2', Y: 's3< p khuat:6', C: 'danh:10', B: null },
  // ---------- Hỗ Trợ
  olivia: { M: 'san:4', T: 'giu:5', L: 's1 s2 lui:2', Y: 's4 s3 ban:5', C: 'thoi', B: 's1b s2 ban' },
  aria: { M: 'giu:3', T: 'giu', L: 'p s3 lui:2', Y: 's2 s3 lui:5', C: 'thoi', B: 's3 ban' },
  justus: { M: 'hoa', T: 's3? giu:3', L: 's2 s4 danh', Y: 's4 s2 giu', C: 's3 danh:3', B: 's2 s1 cuu' },
  lyra: { M: 'san:5', T: 's1? giu:3', L: 's2 lui:2', Y: 's3 s1 xa', C: 'danh:2', B: 's2 ban' },
  victoria: { M: 'cay:5', T: 'giu', L: 's2 giu', Y: c => (n(c).soL ?? 0) > 0 ? 's2 giu:5' : 'lui', C: 'giu', B: 's2b cuu' },
  lan: { M: 'rinh:4', T: 'giu', L: 'lui:2', Y: 's4 lui', C: 'danh:2', B: 'ban' },
  mochi: { M: 'cay', T: 'cay:6', L: 's2 ban', Y: 's4 ban:6', C: 'thoi', B: 's2b ban' },
  pactum: { M: 'cay', T: 'cay:6', L: 's3< lui:2', Y: c => c.tran.monSan?.qua.length ? 'cay' : 's3< khuat', C: 'danh:3', B: 's2b cuu' },
  // ---------- Đỡ Đòn
  valerius: { M: 'toi', T: 'toi', L: 's3 danh', Y: c => xa(c) < 5 ? 's4 danh:5' : 'khuat:3', C: 's2> danh:3', B: 's3 che' },
  gideon: { M: 'san:5', T: 'rinh', L: 's3 p danh', Y: 's3 s2 giu', C: 'p s2 danh:3', B: 'p cuu' },
  ariston: { M: 'toi', T: 'toi', L: 's2 danh', Y: 's4 s3 danh', C: 's1 s4 danh', B: 'che' },
  ratok: { M: 'san:4', T: 's1? giu:2', L: 's3 s1 danh', Y: 'xa', C: 's1 s4> danh', B: 's1 cuu' },
  regina: { M: 'hoa p', T: 'giu:5', L: 'p s3> danh', Y: 's4 giu', C: 'giu:3', B: 's3> che' },
  augustus: { M: c => c.u.kPhep ? 'toi' : 'san:5', T: c => c.u.kPhep ? 'toi' : 'giu:3', L: 's2 s1 danh', Y: 's4 giu', C: 's1 danh:2', B: c => c.u.kPhep ? 'che' : 'cuu' },
  // ---------- Pháp Sư
  bachdiep: { M: 'giu:3', T: 'giu:3', L: 's2 danh', Y: c => c.T.conThoat(c.h) ? 'lui' : 's4 lui', C: 's1 danh:3', B: 's2 cuu' },
  caelus: { M: 's1c giu', T: 's1? giu', L: 's4 danh', Y: 's4< lui', C: 's1 s3 danh', B: 's4b cuu' },
  joker: { M: 's1c toi:4', T: 's1? giu:2', L: 's1 s3< danh', Y: c => pD(c) > pU(c) ? 's4 danh' : 's3< lui:3', C: 's3> danh:3', B: 's1 cuu' },
  rannata: { M: 's1c giu:5', T: 's2 giu', L: 'p s3 lui:2', Y: 'lui:5', C: 's3 s2 danh', B: 's3 cuu' },
  antony: { M: 's1 toi:5', T: 's2? giu:3', L: 's3< s2 p lui:2', Y: 's3< s2 lui', C: 's1 danh', B: 's2 p cuu' },
  belphegor: { M: 'dung', T: 'dung:8', L: 's2 s3< lui:2', Y: c => xa(c) < 3 ? 's4 s3< dung' : 's3< dung', C: 's2 dung', B: 's2 dung:2' },
  ignatius: { M: 's1c toi:4', T: 's1? giu:3', L: 's3< p lui:2', Y: 'p s3< lui', C: 's1 s4 danh', B: 's1 cuu' },
  roxie: { M: 'hoa s1', T: 's1 giu', L: 's3 lui:2', Y: 's4 lui:5', C: 's2 danh', B: 's1 cuu' },
  tesla: { M: 's1c s1x giu:4', T: 's1? giu:3', L: 's3< lui:2', Y: 's3< xa', C: 's2 danh', B: 's1 cuu' },
  july: { M: 'giu', T: 's2 giu:3', L: 's3 lui', Y: 's3 s4 lui', C: 's2 danh', B: 's2 cuu' },
  aurum: { M: 'giu:3', T: 's1? giu:3', L: 's2< lui:2', Y: 's3 lui', C: 's1 danh', B: 's3 cuu' },
  lazarus: { M: 's2c giu', T: 's2? giu:5', L: 's3< lui:2', Y: c => cua(c, 'linhLZ') ? 'danh' : 'lui:5', C: 's2 danh', B: 's2 cuu' },
};
/** Yamada: kẻ đang lo có mang Dấu Thù, hoặc là kẻ đã hạ mình hiệp trước */
function coDau(c) { return c.u.nho.ymDau?.d === c.h.ben || !!c.u.tc?.thu.has(c.h.ben); }
