// TÍNH CÁCH CỦA 81 TƯỚNG (PHAN_UNG_TUONG.md). Chỉ có số và chữ, sửa ở đây là đổi tính nết của máy; cách dùng nằm ở maytinh.js.
// Phản ứng riêng từng tướng ở phanung.js. Không đổi chiêu, không đổi chỉ số.
/** Tám nút, 5 là bình thường: Gan (điểm Đánh), Kiên (giữ một việc lâu), Đuổi (điểm Truy), Tham (điểm lấy lợi), Rình, Bạn (cứu đồng đội), Liều (máu thấp vẫn đánh), Nghi (hay soi bụi, bắn mò vào góc khuất; maynghi.js) */
export const NUT = ['gan', 'kien', 'duoi', 'tham', 'rinh', 'ban', 'lieu', 'nghi'];
export const TEN_NUT = { gan: 'Gan', kien: 'Kiên', duoi: 'Đuổi', tham: 'Tham', rinh: 'Rình', ban: 'Bạn', lieu: 'Liều', nghi: 'Nghi' };
/** Mục 1: mỗi bậc lệch khỏi 5 đổi bao nhiêu. giu: [giây, thêm mỗi bậc]; chiu: chịu thua thế; rut: mốc máu bắt đầu rút; nhi: hai việc sát điểm thì đôi khi chọn việc thứ hai; rieng: tỉ lệ làm phản ứng riêng */
export const TC = { bac: 4, giu: [1, 0.2], rinh: 1, duoi: 0.4, chiu: [0.2, 0.03, 0.08], rut: [0.25, 0.03, 0.08, 0.4], nhi: { kem: 8, tile: 0.2 }, rieng: { de: 0.6, vua: 0.85, kho: 0.85 }, nap: 8, khongRinh: 2, nhin: { giay: 15, tham: 4 }, cuuHet: 9, cuuTien: 2, tien: 3.5, thieuChuoi: 4, chinh: 2 };
/** [gan, kien, duoi, tham, rinh, ban, lieu, nghi, tính nết] */
export const TINH = {
  // Xạ Thủ
  elara: [4, 7, 5, 5, 6, 5, 3, 7, 'Điềm tĩnh, bắn rồi lùi, ghét bị chạm vào.'],
  zero: [5, 7, 5, 5, 5, 4, 4, 7, 'Lạnh lùng, tính từng viên đạn.'],
  percy: [6, 6, 3, 7, 3, 8, 6, 6, 'Người cha già lì lợm, giữ đất, không sợ chết.'],
  raven: [5, 7, 6, 5, 7, 4, 4, 9, 'Thợ săn kiên nhẫn, để con quạ nhìn hộ.'],
  jack: [7, 3, 6, 7, 3, 4, 8, 5, 'Con bạc, thích ván rủi ro.'],
  chrono: [5, 6, 5, 5, 4, 6, 5, 6, 'Hai người hay cãi nhau, một chậm một vội.'],
  sniper: [2, 10, 2, 3, 10, 3, 2, 9, 'Không bao giờ vội, bắn một phát rồi biến mất.'],
  minh: [4, 9, 4, 6, 6, 6, 3, 10, 'Nhà tính toán, hiệp đầu học, hiệp sau phạt.'],
  kestrel: [4, 8, 5, 4, 7, 4, 3, 8, 'Thợ săn sa mạc, một mũi một mạng.'],
  mira: [4, 6, 3, 5, 2, 10, 6, 4, 'Hiền, muốn mọi người cùng sống.'],
  vector: [4, 8, 4, 5, 4, 4, 3, 8, 'Khoa học gia, chỉ bắn khi đã tính xong.'],
  seren: [4, 9, 5, 4, 5, 7, 5, 7, 'Lặng lẽ, đợi đúng một giây.'],
  aurelia: [4, 7, 4, 6, 4, 7, 4, 5, 'Lịch thiệp, bắn sau khi mời trà.'],
  helsa: [8, 4, 8, 4, 3, 5, 7, 7, 'Thù ác quỷ, thấy là bắn.'],
  yuki: [5, 5, 4, 7, 3, 7, 4, 9, 'Vui tươi, tự tin hơi quá, thích biểu diễn.'],
  // Đấu Sĩ
  ryoma: [7, 5, 6, 4, 4, 4, 6, 4, 'Kiếm khách tự trọng, đánh có nhịp.'],
  theron: [7, 7, 5, 4, 4, 5, 5, 6, 'Lính già, lúc nào cũng nhìn xem tường ở đâu.'],
  florian: [6, 8, 6, 3, 4, 3, 5, 3, 'Kiếm sĩ kiêu kỳ, chỉ đâm đúng ấn.'],
  borg: [9, 2, 8, 3, 1, 5, 10, 1, 'Càng đau càng sướng.'],
  boran: [8, 4, 8, 3, 2, 6, 8, 2, 'Chiến binh băng, đã bám là không nhả.'],
  wukong: [7, 4, 7, 7, 5, 5, 6, 5, 'Nghịch, trêu rồi mới đánh.'],
  kazuki: [5, 9, 5, 2, 5, 4, 5, 6, 'Tĩnh như nước, đợi địch động.'],
  clint: [9, 3, 7, 3, 3, 3, 7, 4, 'Nóng, ưa dí súng vào mặt.'],
  harika: [6, 9, 4, 3, 6, 3, 6, 4, 'Đao phủ, một nhát là đủ.'],
  hakari: [9, 1, 9, 2, 1, 3, 8, 1, 'Không biết dừng tay.'],
  kurena: [7, 5, 7, 6, 5, 3, 6, 5, 'Cô độc, tham ăn, khó gần.'],
  batter: [6, 6, 4, 5, 2, 6, 6, 5, 'Vui tính, đợi bạn ném trước.'],
  classic: [6, 5, 5, 5, 4, 5, 5, 5, 'Trung dung, không trò gì lạ.'],
  khan: [8, 3, 7, 3, 2, 10, 9, 2, 'Người cha giận dữ, giận quá thì mất khôn.'],
  yamada: [5, 9, 9, 2, 6, 3, 6, 6, 'Im lặng, ai đánh trước thì nhớ mặt.'],
  arthur: [7, 6, 5, 6, 1, 9, 7, 3, 'Hoàng đế, không bao giờ rình rập.'],
  luca: [7, 4, 4, 7, 3, 6, 6, 4, 'Ngôi sao, thích được nhìn.'],
  death: [6, 8, 6, 2, 5, 1, 5, 4, 'Thong thả, ai rồi cũng tới lượt.'],
  dracula: [7, 6, 7, 4, 7, 2, 7, 5, 'Kiêu, đói máu, săn trong tối.'],
  galo: [6, 5, 5, 5, 5, 3, 8, 7, 'Nghiện, hai tính trong một người.'],
  gorm: [7, 5, 6, 9, 2, 2, 7, 3, 'Đói, thấy gì cũng muốn ăn.'],
  cassia: [8, 4, 6, 4, 3, 5, 9, 3, 'Có con quỷ chống lưng, coi máu như tiền.'],
  livor: [9, 1, 8, 5, 2, 1, 8, 1, 'Ghen với mọi thứ địch có, đứng yên là chết dần.'],
  aurelion: [7, 6, 5, 8, 1, 2, 6, 2, 'Kiêu ngạo, khinh kẻ yếu, không chịu lùi trước mặt người.'],
  // Sát Thủ
  vesper: [5, 9, 6, 3, 9, 3, 3, 8, 'Bóng tối, đánh từ sau lưng hoặc không đánh.'],
  koda: [7, 5, 8, 4, 7, 4, 5, 7, 'Thú rừng, lần theo mùi máu.'],
  tsukiyo: [6, 7, 6, 4, 8, 4, 4, 8, 'Nhẫn giả, luôn chừa đường lui.'],
  kip: [7, 3, 6, 6, 5, 3, 5, 6, 'Tinh quái, lúc có lúc không.'],
  rinne: [8, 3, 7, 3, 4, 5, 6, 4, 'Cô đơn, đánh như chạy trốn chính mình.'],
  loiminh: [7, 6, 6, 3, 4, 6, 5, 5, 'Thẳng tính, thương ném đi phải thu về.'],
  zafir: [6, 9, 8, 3, 10, 2, 4, 7, 'Báo đêm, săn từng con.'],
  so7: [7, 5, 6, 7, 5, 5, 5, 6, 'Lười nhưng có nghề, làm đúng tiền công.'],
  lucy: [6, 7, 6, 4, 9, 7, 4, 7, 'Tinh nghịch, lớn lên một mình trong rừng.'],
  alice: [5, 6, 4, 5, 7, 6, 5, 8, 'Diễn viên, muốn bạn nhìn nhầm chỗ.'],
  mirage: [4, 9, 4, 4, 8, 3, 5, 8, 'Mọi thứ đã nằm trong chiếc hộp.'],
  dahlia: [5, 8, 5, 4, 7, 3, 4, 8, 'Lạnh, thù ảo thuật gia.'],
  phong: [6, 6, 6, 5, 5, 5, 5, 4, 'Phóng khoáng, theo gió mà đi.'],
  euclid: [4, 9, 3, 5, 5, 3, 4, 6, 'Trật tự, chỉ đánh trong nhà mình.'],
  cresia: [7, 5, 5, 4, 6, 5, 5, 4, 'Vũ công, đánh theo điệu.'],
  grimm: [6, 8, 9, 2, 10, 1, 5, 6, 'Đồ tể, đi theo vết máu.'],
  // Hỗ Trợ
  olivia: [2, 7, 1, 6, 2, 10, 4, 5, 'Nữ tu, không bỏ ai lại.'],
  aria: [3, 4, 3, 6, 2, 9, 4, 7, 'Aria nhút nhát, Oktava dữ như mẹ.'],
  justus: [5, 7, 4, 6, 1, 8, 5, 6, 'Phán xét công khai, không đánh lén.'],
  lyra: [3, 7, 3, 6, 2, 9, 3, 4, 'Dịu như nước, bất ngờ mạnh.'],
  victoria: [7, 5, 5, 7, 2, 7, 6, 7, 'Chỉ huy, coi sân là chiến tuyến.'],
  lan: [2, 8, 2, 5, 3, 10, 5, 8, 'Sợ, nhưng vẫn đứng ra.'],
  mochi: [2, 5, 1, 9, 1, 10, 3, 2, 'Vô tư, rải kẹo khắp nơi.'],
  pactum: [5, 6, 4, 10, 3, 6, 4, 8, 'Tham, tính lãi trong mọi việc.'],
  // Đỡ Đòn
  valerius: [6, 7, 5, 5, 1, 9, 7, 4, 'Hiệp sĩ, quay lưng là nhục.'],
  gideon: [5, 9, 3, 4, 2, 7, 6, 5, 'Nặng nề, chắc chắn, một nhát.'],
  ariston: [6, 7, 5, 5, 1, 6, 8, 6, 'Phán quan, chịu đòn để kết án.'],
  ratok: [7, 7, 6, 3, 6, 5, 5, 3, 'Đao phủ, đợi một cú móc.'],
  regina: [5, 8, 3, 7, 1, 10, 6, 5, 'Nữ tướng giữ cờ, không bỏ cờ.'],
  augustus: [6, 7, 4, 5, 1, 10, 6, 4, 'Thánh hiệp sĩ, đỡ thay người yếu.'],
  // Pháp Sư
  bachdiep: [5, 7, 5, 5, 3, 6, 4, 6, 'Thanh cao, gom kiếm rồi mới ra tay.'],
  caelus: [3, 10, 3, 5, 7, 5, 3, 9, 'Đã biết bạn sẽ đi đâu.'],
  joker: [6, 4, 4, 6, 5, 3, 9, 3, 'Hỗn loạn, càng thua càng vui.'],
  rannata: [4, 9, 2, 6, 7, 4, 4, 7, 'Thợ ray, kiên nhẫn đặt từng đoạn.'],
  antony: [7, 6, 5, 6, 3, 4, 6, 3, 'Vua vàng, coi ai cũng là thần dân.'],
  belphegor: [3, 10, 1, 2, 6, 3, 3, 2, 'Lười, để địch tự tới.'],
  ignatius: [6, 4, 5, 4, 3, 4, 5, 5, 'Pháp sư lửa nóng tính.'],
  roxie: [5, 6, 3, 8, 4, 7, 6, 7, 'Thợ máy, thương robot hơn thương mình.'],
  tesla: [4, 8, 3, 5, 4, 5, 4, 7, 'Tự cao, tin vào mạch điện.'],
  july: [5, 6, 5, 6, 2, 7, 5, 4, 'Hoang dã, gọi đàn thay mình.'],
  aurum: [4, 9, 3, 7, 4, 6, 4, 6, 'Giả kim, chọn công thức trước.'],
  lazarus: [5, 7, 4, 5, 4, 4, 7, 4, 'Đã chết một lần, không sợ lần nữa.'],
};
/** Nút của tướng chưa có trong bảng */
export const TINH_TB = [5, 5, 5, 5, 5, 5, 5, 5, ''];
/** Mục 2: tâm trạng. nut: đổi nút nào bao nhiêu; giay: kéo dài mấy giây (không ghi là tới hết hiệp hoặc tới tâm trạng mới) */
export const TAM = {
  hang: { hinh: '😤', ten: 'Hăng', nut: { gan: 2, duoi: 1, kien: -1 } },
  cay: { hinh: '😠', ten: 'Cay cú', nut: { kien: -2 }, thu: { duoi: 3 }, lanh: { kien: 1, rinh: 2 }, tuKien: 8, lan: 2 },      // Kiên từ 8 thì đổi theo `lanh`: càng thua càng lạnh
  chun: { hinh: '😨', ten: 'Chùn', nut: { gan: -2, lieu: -2 }, giay: 5, mat: 0.5, trong: 2, lieu: 8 },
  chac: { hinh: '😌', ten: 'Chắc thắng', nut: { tham: 2, duoi: -1 }, hon: 0.4, thoi: 0.2, dang: 0.5, xa: 6 },
  cung: { hinh: '🔥', ten: 'Đường cùng', nut: { lieu: 2 }, cuoi: 0.65 },
  matBan: { hinh: '💔', ten: 'Mất bạn', nut: { gan: 3 }, ban: 3 },
};
/** Màn chọn tướng: hai nút cao nhất và một nút thấp nhất, kèm một câu tính nết */
export const noiTinh = id => { const t = TINH[id]; if (!t) return null; const ds = NUT.map((k, i) => [k, t[i]]).sort((a, b) => b[1] - a[1]); return { nut: [ds[0], ds[1], ds[7]].map(([k, v]) => `${TEN_NUT[k]} ${v}`), cau: t[8] }; };
/** Tướng kiêu ngạo: chắc thắng thì làm dáng một lần mỗi hiệp */
export const KIEU_NGAO = ['aurelion', 'antony', 'dracula', 'luca', 'florian', 'tesla'];
