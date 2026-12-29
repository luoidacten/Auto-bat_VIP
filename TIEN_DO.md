# TIẾN ĐỘ: bản đồ mới, sương mù, máy biết nhìn và nhớ, tính cách 81 tướng

Bắt đầu 29/12/2026. Hết phiên giữa chừng thì đọc mục "Đang ở đâu" rồi làm tiếp.
Tài liệu gốc: `BAN_DO_MOI.md`, `AI_SUONG_MU.md`, `AI_CHIEN_DAU.md`, `AI_VO_DAI.md`, `PHAN_UNG_TUONG.md`, `DO_HOA.md` mục 8.1.

## Đang ở đâu
**Đã làm hết kế hoạch (29/12/2026).** Mười lăm sân, sương mù, máy nhìn và nhớ, bốn vật thể, thanh trên đầu, tính cách và phản ứng của 81 tướng, phối hợp hai người trong sương. Còn lại là phần người dùng chơi thử, và mục "Chưa chạy", "Cần hỏi" ở cuối file.

## Kế hoạch
| Bước | Việc | Xong khi | Trạng thái |
|---|---|---|---|
| 0 | DOT_18, `LAM_LAI`, 81 tướng (việc trước đó) | 585 bài luật đạt | ✅ commit `44eda58` |
| 1 | Cỡ sân mới, nhịp hiệp mới, camera, bản đồ nhỏ, Hành Quân, xếp lại 8 sân cũ | Mọi sân chạy được, máy không kẹt | ✅ |
| 2 | Sương mù; màn hình xem máy nghĩ gì; máy nhớ, truy vết, sáu trạng thái, soi bụi | Bài thử 1–4 của `BAN_DO_MOI`, 1–6 của `AI_SUONG_MU` | ✅ |
| 3 | Thanh máu địch chỉ hiện khi thấy, ảnh đại diện chỗ cuối, thanh trên đầu kiểu mới | Bài thử 5 | ✅ |
| 4 | Cây Sự Sống, Cây Sức Mạnh, Đá Tỏa Sáng, Hoa Sinh Mệnh; máy chọn việc lớn, cách đổi đòn | Bài thử 6, 7, 8, 14 | ✅ |
| 5 | Nguy hiểm mới của 8 sân cũ, từng sân một | Bài thử 9 và bài riêng từng sân | ✅ |
| 5b | Người dùng nhắn thêm: sân rộng hơn, địa hình khó, một loại cây ✅; Ngụy Trang; sửa Elara, Lucy, Grimm, Zafir, Kestrel, Raven, Vector | Bài riêng cho từng món | ✅ |
| 5c | Làm lại tám sân theo lời chê: Đấu Trường tường mọc chông; Rừng đánh đổ cây; Mê Cung hai vòng tường quay; Đảo mây sụp sau lưng; Đền rào điện đổi hình; Hỏa Sơn dung nham ngập, giành chỗ trên đá; Bến Cảng nấp sóng thần; Ngai chiếm Ấn gọi tượng chém | Bài riêng từng sân, biến thể nào cũng còn đường đi | ✅ |
| 6 | Bảy sân mới, mỗi sân một đặc trưng (không theo nguyên văn `BAN_DO_MOI` vì người dùng chê): Đồi Gió gió đổi hướng, Đảo Rune giành bệ, Gvant đốt cỏ, Con Tàu nghiêng boong, Xưởng hai băng chuyền ngược nhau trên dung nham, Học Viện hai tia quét, Đảo Latter giếng gió | Bài riêng từng sân | ✅ |
| 6b | Người dùng nhắn: bo thu thì đặc trưng sân mạnh lên; Xưởng có lúc băng chạy gấp đôi, có lúc dừng, thùng dài ngắn rơi xuống làm vật cản, hai lối đứng yên ở mép trên và mép dưới | Bài "Bo thu" cho cả 15 sân | ✅ |
| 6c | Người dùng nhắn: chỉ giữ thanh máu trên đầu tướng, bỏ thanh máu trên cùng; avatar chuyển vào bảng chỉ số bấm Tab như Liên Minh, Liên Quân | Chụp máy tính, 844×390, 390×844 | ✅ |
| 6d | Người dùng nhắn: avatar chỗ thấy địch lần cuối đổi theo máu đã mất lúc còn thấy | Chụp | ✅ |
| 6e | Người dùng nhắn: tường chỉ tập trung quanh giữa sân, rìa ngoài và bên ngoài sân trống quá | Bài sân, máy đấu máy, chụp | ✅ |
| 6f | Người dùng nhắn: Gvant nhiều cỏ hơn nữa, cháy mỗi hiệp một lần rồi mọc lại thật nhiều; Đồi Gió thêm cối xay gió và chướng ngại vật | Bài sân, máy đấu máy, chụp | ✅ |
| 6g | Người dùng nhắn: Percy (10 tầng, ba mũi liên tiếp, tên ghim nổ); Elara S2 giữ càng lâu càng xa, tối đa gấp 1,5 | Bài tướng, chụp | ✅ |
| 7 | Tính cách và phản ứng 81 tướng; tâm trạng, người quen, nhớ qua hiệp; phối hợp hai người trong sương | Bài thử của `PHAN_UNG_TUONG`, trừ bài 4 và 7 (phải đo tỉ lệ thắng) | ✅ |

## Cách dựng (để lần sau không phải tìm lại)
- Số liệu sân nằm ở `js/sim/bando.js`, chép đúng bảng "Vị trí". `data.js` chỉ lấy ra dùng.
- Sân cỡ cũ giữ ở `tools/san_cu.js`, chỉ dùng cho bài kiểm tra luật (nhiều bài đo theo tọa độ của sân cũ).

## Kết quả từng bước
**Bước 1 (29/12/2026).** `js/sim/bando.js` giữ số liệu 15 sân, 8 sân cũ đã sang cỡ mới; nhịp hiệp mới (thu hẹp giây 60, Võ Đài 55, sát thương tăng từ giây 90); Võ Đài phóng 1,25 lần; camera khóa theo tướng, xa hơn 15%, cả trên máy tính; bản đồ nhỏ ở góc (`js/view/bandonho.js`); Hành Quân. Bài kiểm tra: 590 đạt, 1 bài chờ sương mù (Hành Quân cần "không thấy địch"). Đã chụp 8 sân ở máy tính, 2 sân ở 844×390.

**Bước 2 (29/12/2026).** Sương mù: luật ở `js/sim/suong.js`, hình ở `js/view/suongve.js` (sân tối và bạc màu ngoài tầm nhìn, giấu người, đạn, vật, tiếng, hiệu ứng của địch). Màn hình xem máy nghĩ gì ở `js/view/xemtri.js`, bật trong màn Tạm dừng. Máy: `js/sim/tri.js` (nhớ, bản đồ nghi ngờ, tìm đường), `js/sim/maysuong.js` (trạng thái, chọn việc, đuổi, rút, soi bụi), số liệu ở `js/sim/triso.js`. Trong lúc máy nghĩ, `tran.dan`, `tran.vat`, `tran.dichs` chỉ còn thứ phe đó đang thấy (`Tri.quaMat`).
Bài kiểm tra: 610 đạt, 0 hỏng. Máy đấu máy 8 sân (`tools/may/suong.py`): chạm mặt lần đầu 1,6–3,2 giây, Mê Cung 11,8 giây; không thấy nhau 9–28% hiệp (đích: dưới 12 giây, dưới 35%). Đã chụp ở máy tính và 844×390. Chưa đo tốc độ trên điện thoại thật.

**Bước 3 (29/12/2026).** Thanh trên đầu kiểu mới ở `js/view/thanhmau.js`: tên, ô cấp bát giác, máu xanh lá (phe mình) hoặc đỏ (địch), vạch mỗi 250 và 1000, khiên xám trắng nối sau máu, mana, hàng nội tại sáu kiểu (bảng `HANG`), biểu tượng trạng thái; hai thanh gần nhau tự đẩy lên xuống. Địch khuất: thanh trên đầu biến mất, bảng ở góc chỉ còn ảnh xám và dòng "chưa thấy" hoặc "khuất 3s", ảnh chỗ thấy cuối trên sàn và bản đồ nhỏ. Hồi chiêu của địch không còn hiện khi mình đang chơi (ngồi xem và Đấu Tập vẫn hiện). Đã chụp ở máy tính và 844×390, đấu thử có hình 14 tướng. Sửa luôn lỗi cũ: Borg và Boran trùng tên sự kiện `boHut` nên trận có Borg báo lỗi hình.

**Bước 4 (29/12/2026).** Cây Sự Sống, Cây Sức Mạnh, Đá Tỏa Sáng, Hoa Sinh Mệnh: số ở `js/sim/monso.js`, luật ở `js/sim/monsan.js`, hình ở `js/view/monsan.js`. Máy chọn việc lớn ở `js/sim/mayviec.js`, cách đổi đòn (vào sau chiêu hụt, đếm lượt lướt, dụ chiêu, giữ chiêu cuối khi địch còn Hồi Sinh) ở `js/sim/doidon.js`. Roxie bánh răng 2,3 giây, Elara S4 choáng tối đa ở 16 đv (mục 9).
Bài kiểm tra: 635 bài, tất cả đạt (bài thử 6, 7, 8, 14 của `BAN_DO_MOI`; 14 của `AI_SUONG_MU`). 20 tướng đấu trọn trận có hình trên 8 sân cũ. Máy đấu máy: 6 trận mỗi sân, dùng đủ bốn vật thể, không lỗi, không đứng kẹt. Đã chụp ở máy tính và 844×390.
Lỗi đã sửa: máy đi thẳng vào Đá, Cây rồi kẹt (vật cản không thuộc phe nào bị coi như đi xuyên được); đánh vào cây vừa hết lượt thì hỏng trận; máy đứng quá xa cây khi đánh nên đứng yên tới 5 giây.
Chưa đạt: giây 30 máy ở trong 8 đv quanh hoa (bài 8 của `AI_SUONG_MU`, đích 80%): mới đo được 15 lượt, 8 lượt đạt (Đấu Trường 3/4, Mê Cung 5/11). Phần lớn hiệp giây 30 đang đánh nhau nên ít số để đo.

**Bước 5 (29/12/2026).** Nguy hiểm riêng của tám sân: chông tường, đá lở nằm lại, Cổ Thụ đổ, Hoa Nuốt, công tắc trăng, Trăng Tròn, cột thu lôi, sàn mây mỏng, sông dung nham, Lõi Lửa, Đại Triều, cần cẩu, tượng Võ Thần. Số ở `js/sim/riengso.js`, luật ở `js/sim/sanrieng.js`, máy ở `js/sim/mayrieng.js`, hình ở `js/view/sanrieng.js`. Hai chục bài thử mới đều đạt.
Lỗi đã sửa: ai chọn Sniper ở Miệng Hỏa Sơn thì hỏng trận (hai sự kiện trùng tên `snChay`, `trung.py` giờ bắt được loại lỗi này); máy đang thấy địch mà đi làm việc phụ thì đi lạc, vì hướng của máy đánh giành mất.

**Bước 5b, phần sân (29/12/2026).** Sân nới 1,25 lần (32 × 24 thành 40 × 30; Võ Đài 46 × 34,5), Hành Quân tăng từ 20% lên 30% cho đỡ lâu. `js/sim/bandokho.js` nới sân và thêm địa hình, `bando.js` giữ nguyên số tài liệu nên quay lại được. Bỏ Cây Sự Sống, chỉ còn Cây Sức Mạnh. Địa hình mới: cửa sập (mở 7 giây, đóng 5 giây, đứng giữa thì bị kẹp), hàng gai, vũng lầy, sàn trơn, băng tải, thêm khoảng 70 bức tường. Máy đấu máy 8 sân: chạm mặt lần đầu 2,7–6,9 giây, không thấy nhau 12–20% hiệp, không kẹt.

**Bước 5b, phần Ngụy Trang và bảy tướng (29/12/2026).** Luật ở `js/sim/nguytrang.js`: viền tím dưới chân là khoảng bị lộ, đỏ khi đã lộ; con mắt hiện trên đầu người đang bị kẻ ngụy trang lại gần; chấm than trên đầu kẻ ngụy trang khi bị thấy. Máy thấy con mắt thì đoán chỗ nấp quanh mình. Bài thử: `luat1-3`, `d18`, `san1-4`, `mang1-8` đạt; `cham.py` bảy tướng không lỗi; `ben.py` tám tướng có hình không lỗi.

**Bước 5c (29/12/2026).** Bỏ hết món phụ của bản trước (cửa sập, hàng gai, lầy, băng tải nhỏ, sàn trơn, hoa nuốt, công tắc trăng, Lõi Lửa, cần cẩu, đá lở nằm lại, bệ bật, ngọc phù, cổng dịch chuyển ở các sân đấu); luật của thùng nổ, cổng, ngọc phù vẫn còn trong máy cho ai muốn đặt lại. Mỗi sân giờ chỉ có một luật, hai Cây Sức Mạnh và một Hoa Sinh Mệnh đặt cố định.
Bài kiểm tra: `luat1` 164, `luat2` 160, `luat3` 177 + 1 (bài Số 7 đổi sang sân trống vì nó đo tướng chứ không đo sân), `d18` 66, `san1-4` 83, đều đạt. Máy đấu máy 6 trận mỗi sân: không lỗi, chạm mặt lần đầu 3,4–4,6 giây, không thấy nhau 13–20% hiệp. `tools/may/toansan.py` chụp toàn cảnh sân để soát bố cục.
Chưa thử: Võ Đài trên sân mới, chạm trên điện thoại.

**Bước 6 và 6b (29/12/2026).** Bảy sân mới: số ở `bando.js` (`SAN_THEM`), `riengso.js`; luật ở `js/sim/sanmoi.js`; máy ở `js/sim/maymoi.js`; hình ở `js/view/sanmoi.js`. Bo thu: `rieng.gat` (0 tới 1) là mức sân đã thu, mọi đặc trưng nhanh hơn, đau hơn theo nó và báo một dòng chữ lúc bắt đầu. Đảo Rune: lửa sắp nuốt hai bệ thì bệ giữa sân mọc lên thay. Thẻ chọn sân ghi luôn đặc trưng, đủ 15 ảnh nhỏ.
Bài kiểm tra: `san1-4` 111 bài, `mang` 12 bài, đều đạt. Máy đấu máy 4–8 trận mỗi sân cấp 9: không lỗi, chạm mặt lần đầu 3,8–4,9 giây, không thấy nhau 14–23% hiệp. Đã chụp trong trận ở 844×390.
Chưa thử: Võ Đài trên bảy sân mới, điện thoại thật.

**Bước 6c, 6d (29/12/2026).** Bỏ hai bảng máu trên cùng, màn chỉ còn đồng hồ và tỉ số hiệp. Bảng chỉ số ở `js/view/bangso.js`: giữ Tab (đổi phím được) hoặc bấm nút bảng cạnh nút Tạm dừng; hai đội hai bên, mỗi tướng có avatar sáu biến thể, cấp, máu, mana, Hạ / Gục / Cứu, đồ, chiêu, tám chỉ số, sát thương gây ra. Địch đang khuất thì ẩn máu, giữ số thấy lần cuối, không lộ hồi chiêu của địch. Huấn luyện viên đổi tướng bằng phím G (trước là Tab). Ảnh chỗ thấy địch lần cuối dùng đúng biến thể (lành, bị thương, sắp gục) và có vòng đỏ dài theo máu lúc còn nhìn thấy.
Đã chụp: máy tính, 844×390, 390×844, Solo và Võ Đài. Chưa thử điện thoại thật.

**Bước 6e, 6f (29/12/2026).** Mười bốn sân có thêm tường gắn sát viền (đánh dấu `// rìa` trong `bando.js`), Con Tàu Lucas thì không vì mạn tàu đã kín. Bên ngoài sân có cảnh riêng ở `js/view/ngoaisan.js`, chỉ là hình. Gvant từ 14 lên 40 bụi cỏ và cỏ thấp trang trí; đánh đổ một chum là chum kia cũng tắt, cỏ cháy mọc lại sau 9 giây, bo thu thì cỏ mọc rộng ra. Đồi Gió có bốn cối xay đứng trong sân (chắn gió, cánh quay nhanh theo sức gió), sáu tảng đá, sáu đoạn rào thấp. Bài sân 111 đạt, 0 hỏng; `suong.py` 13 sân, mỗi sân 3 trận: chạm mặt sau 3,4–5,1 giây, không trận nào quá giờ. Chưa đo tốc độ khung hình của Gvant trên điện thoại thật.

**Bước 6g (29/12/2026).** Percy: Dồn Dập 10 tầng, mỗi tầng +5,5% sát thương (trước là 8 tầng × 7%, tổng gần như nhau); đủ tầng thì +60% tốc đánh và mỗi lần bắn ra ba mũi nối đuôi, mũi sau 45%, cả ở Trận Địa Nỏ, cộng được với Liên Châu. Nội tại S1 Tên Ghim: 10 mũi thì nổ 25→85 +40% SMVL, lan 1,6 đv một nửa, chậm 35% trong 1,2 giây, hai lần nổ cách nhau ít nhất 0,6 giây; tên phụ của Liên Châu tính nửa mũi. Số ở `DON`, `GHIM` trong `percy.js`, đều tự chọn. Elara S2: tầm 12 → 18 đv theo thời gian giữ. Bài luật 505 đạt, 0 hỏng; `cham.py`, `tap.py`, `ben.py` cho hai tướng không lỗi. Sức mạnh chưa đo.

**Bước 7 (29/12/2026).** Tính cách: bảy nút và sáu tâm trạng của 81 tướng ở `js/sim/tinhcach.js`, cách áp vào việc ở `maytinh.js`; phản ứng riêng trong sáu tình huống ở `phanung.js`, máy đọc và làm ở `mayphan.js`; nhớ qua các hiệp ở `nhohiep.js`; người quen ở `nguoiquen.js`. Nhìn thấy được bằng biểu tượng tâm trạng cạnh tên, nét mặt, giật mình, dáng nghiêng trước khi vào hoặc lùi; huấn luyện viên chỉnh hai nút. Võ Đài trong sương: một người đuổi một người chặn đầu, đứng chắn phía kẻ khuất, giữ khống chế lớn khi bạn ở xa, nhường cây, báo cho nhau bằng biểu tượng.
Lỗi đã sửa: lệnh đội "Cùng rút", "Bảo vệ" bị hướng đi cũ của tướng đè nên chỉ được nghe khoảng một nửa thời gian (giờ 30/30 lần đo đều chạy về bên bạn), và bị bỏ qua khi không thấy địch; Vương Quốc của Aurelion không đóng khi chủ gục giữa chừng làm trận Võ Đài kẹt mãi (đã soát chiêu của cả 81 tướng, không ai khác bị).
Kiểm cuối: bài luật chạy đủ mọi phần, không bài nào hỏng; 81 tướng đấu trọn trận có hình trên đủ 15 sân, không lỗi; 6 Võ Đài trọn (97 trận) không lỗi, không kẹt; bấm đủ nút chạm của 81 tướng ở 844×390 (chỉ còn nút rút kiếm của Arthur báo nhầm vì phải đứng cạnh đá) và 194 nút biến hình; hai trình duyệt chơi mạng không lệch; đổi trận liên tục trên 15 sân không rò bộ nhớ.

**Bước 8 (29/12/2026).** Biến thể cho mọi sân, hai sân mới, sửa Lucy, Arthur, Số 7, Cây Sức Mạnh. Yêu cầu gốc, chỗ tự chọn ở `YEU_CAU_SAN_3.md`; phần đã kiểm ở nhật ký trong `CLAUDE.md`.

## Chưa chạy hoặc chưa đạt
- **Chưa chạy vì đang ngừng đo cân bằng:** bài 4 (số đo theo từng tướng) và bài 7 (tính cách không làm lệch quá 5% tỉ lệ thắng) của `PHAN_UNG_TUONG`; bài 15 của `AI_SUONG_MU`.
- **Chưa đủ số để kết luận:** bài 8 của `AI_SUONG_MU` (giây 30 máy ở gần hoa, đích 80%): đo được 8/15 ở bước 4, chưa đo lại sau khi sân đổi.
- **Chưa thử được từ đây:** điện thoại thật, Wi-Fi thật, Edge, Firefox, nghe tiếng bằng tai, tốc độ khung hình trên máy yếu (Gvant có 40 bụi cỏ là sân nặng nhất).

## Cần hỏi
- `AI_VO_DAI` đo thấy đợi rồi mới cứu người ngã thì gần như không cứu được, nên máy vẫn chạy thẳng tới cứu chứ không đợi 3 giây như tài liệu mới. Giữ vậy được không?
- Tính cách có làm tướng nào "ngu đi" khó chịu không (ví dụ tướng quá gan lao vào chết)? Muốn nhẹ tay hơn thì giảm chung một chỗ được.
- Con mắt đặt trên đầu người đang bị lại gần, cả hai bên đều thấy. Tàng hình thật (không lộ khi lại gần) thì không có viền, không có mắt. Đúng ý không?
- Vector bắn xuyên tường ở mọi lúc, không chỉ khi bật Radar.
- Kestrel: một mũi Ngắm Bắn = 3 lần tổng ba mũi thường (324→360% SMVL).
- Tượng Võ Thần ở Ngai chém dài 22 đv (tài liệu 14), vì 14 đv không với tới chỗ đặt Ấn.
- Người ngồi xem mặc định thấy theo mắt phe xanh, bấm nút con mắt để xem cả sân. Có muốn mặc định là cả sân không?
- `DO_HOA.md` ghi Arthur có thanh Vương Nộ thay mana, nhưng Arthur trong game (theo `DOT_17.md`) dùng mana và Xứng Đáng. Tôi giữ mana, đưa Xứng Đáng xuống hàng nội tại. Có cần đổi không?
