# Auto Battle: Claude đã làm gì, làm thế nào

Đọc file này trước, rồi đọc `TODO.md` để biết việc tiếp theo. Cuối mỗi đợt phải cập nhật cả hai.

## Quy tắc làm việc
- Claude viết code. Chia 14 đợt, **đợt nào cũng phải có game chạy được để người dùng thử**.
- Trả lời bằng tiếng Việt. Commit và push chỉ khi người dùng bảo. Repo công khai: github.com/luoidacten/Auto-bat_VIP, nên commit bằng email noreply của GitHub (`git -c user.email=…`), không đưa thư mục ảnh gốc `Ảnh chung` (1,2 GB) lên trừ khi người dùng bảo.
- Không tự sửa các file thiết kế của người dùng (`THIET_KE_TONG`, `AI_CHIEN_DAU`, `AI_VO_DAI`, `6_TUONG_MAU`, `DOT_2`…`DOT_18`, `LAM_LAI`, `AI_SUONG_MU`, `BAN_DO_MOI`, `PHAN_UNG_TUONG`, `LOGIC_DOT_12`, `TAO_HINH_DOT_12`, `BAN_GIAO`, `VAI_TRO_VA_TRANG_BI`, `DO_HOA`, `TAO_HINH_VALERIUS_ELARA`, `AVATAR`, `THAY_DOI_1`, `THAY_DOI_2`, `THE_GIOI`). `DOT_*.md` là tài liệu tướng, số đợt trong đó **không phải** 14 đợt làm game.
- **Tạo hình 3D đã được duyệt** ("đẹp mướt, giữ phong độ này"), được làm tướng mới liên tục, không cần hỏi. Tướng mới làm trước, avatar làm sau.
- **`DOT_14.md` thay hoàn toàn `DOT_8.md`** (sáu thiếu nữ phép thuật, cảm hứng từ Madoka Magica, người dùng cho Claude tự chỉnh chiêu nào nhạt). Tên, trang phục, tạo hình phải là của riêng game, không chép dáng nữ thần hay ác quỷ của phim nào. Chỗ nào làm khác thì ghi ở đây.
- **`THAY_DOI_1.md` (26/12/2026) là bản mới nhất** của hồi máu, khiên, Lôi Minh, Chrono, Alice, Luca, Khan, Harika, Hakari, Yuki, Sniper, Olivia và 12 món đồ; các file `DOT` đã được người dùng sửa số theo nó. **Riêng Skill 1 của Olivia giữ bản đang có trong game** (chuỗi hạt, Thánh Cầu, Liên Kết), người dùng dặn bỏ qua phần S1 trong tài liệu.
- **Không dùng Tripo.** Người dùng đã duyệt tướng dựng bằng code (25/12/2026). Việc còn lại là chỉnh độ bóng, tiểu tiết, và **quan trọng nhất là ánh mắt, cảm xúc**.
- **Ảnh vẽ dùng bộ của người dùng trong `Ảnh chung`** (27/12/2026: avatar, ô chiêu, splash art), đè lên quy tắc cũ "không dùng avatar vẽ". `tools/anh.py` thu nhỏ vào `anh/`. Tướng nào thiếu avatar thì tạm dùng ảnh chụp từ mẫu 3D (danh sách ở `TODO.md`). Bảng ô chiêu nào không theo lưới chuẩn thì khai ở `GHEP`, `TAY` trong `tools/anh.py`.
- **Không đo, không dò cân bằng nữa cho tới khi người dùng bảo** (28/12/2026: "rất tốn token, tôi tự chơi tự cảm nhận"). Tức là không chạy `can.py`, `tl2.py`, `vai.py`, `nh3.py`.
- **Được vẽ ảnh lại từ 28/12/2026** ("làm Splash, Avatar, Icon chiêu… đồng nhất phong cách cả game"; lệnh này đè lên lệnh "bỏ cái vẽ đi" cùng ngày). Vẽ bằng Gemini trong Chrome của người dùng, làm theo mục "Vẽ ảnh cho tướng mới". Chuẩn splash: tấm của Antony; nhìn vào phải nhận ra ngay mẫu 3D; **splash không nhất thiết là cảnh đánh nhau**.
- **Mẫu 3D phải giống splash art**: Zero cầm súng lục, Koda là người sói. Sửa tướng nào thì đặt cạnh `anh/splash/<id>.webp` mà so.
- **`THAY_DOI_2.md` (27/12/2026) là bản mới nhất**, đè lên `THAY_DOI_1.md` ở chỗ nào khác nhau. Các file `DOT` đã có số mới. Không tự sửa file này.
- **Đây cũng là game điện thoại.** Tính năng nào mới cũng phải bấm được bằng chạm, thử ở khung 844×390. Camera và cách xếp nút điện thoại học theo Liên Quân (người dùng yêu cầu 25/12/2026), xem mục "Màn hình điện thoại".
- **Bản đồ (29/12/2026, người dùng chê `BAN_DO_MOI.md` là "một đống đồ vô nghĩa", đè lên tài liệu đó):** mỗi sân **một đặc trưng**, bố cục cố định có lý do; bo thu thì đặc trưng mạnh lên; rìa sân và bên ngoài sân không để trống. **Mỗi lần sân hiện ra phải một khác** (lời nhắn sau cùng ngày, chép ở `YEU_CAU_SAN_3.md`): mỗi sân vài trục biến thể bốc riêng. **Mọi sát thương của sân tính theo % máu tối đa, 1–25%.**
- **Màn trong trận chỉ có thanh máu trên đầu tướng**, không có bảng máu trên cùng. Avatar và chỉ số nằm ở bảng Tab.
- **Máy không được biết điều người chơi không biết:** địch khuất thì không đọc vị trí, máu, hồi chiêu thật; chỉ hỏi `Tri`.

## Chạy và kiểm tra
- Chơi: bấm đúp `CHOI_GAME.bat` (cần Python), hoặc `python server.py` rồi mở http://localhost:8771.
- **Chơi mạng:** `CHOI_VOI_BAN.bat` (`server.py 8772 --mang --mo`), mọi người mở địa chỉ hiện trong phòng rồi gõ mã 4 số. Chỉ trong cùng mạng Wi-Fi; muốn chơi qua internet thì cần đưa `server.py` lên một máy chủ có địa chỉ công khai, chưa làm. Máy chủ mở từ trước khi có `mang.py` thì không có `/phong`, phải mở lại.
- Điện thoại: `CHOI_DIEN_THOAI.bat` (cổng 8772, mở ra mạng Wi-Fi nhà). `server.py` chỉ đưa ra thư mục trong `CHO_PHEP`, thêm thư mục mới thì phải khai vào đó.
- Kiểm tra luật: http://localhost:8771/tools/kiem_tra.html. Phải xanh hết (khoảng 780 bài), bên dưới có thống kê máy đấu máy. Trang nặng, muốn nhanh thì mở nhiều trang song song với `?phan=luat1|luat2|luat3|moi|solo|dao|cap1|cap2|san|tinh|d18|tap|mang` (`luat` là cả ba phần luật; `luatI.N` là phần I trong N phần, ví dụ `luat2.6`; `moi` là địa hình, tướng làm lại, Võ Đài, Lõi); hai bài "chiêu nào cũng được dùng" và "gục chưa dùng chiêu cuối" cần gộp số `thieu`, `uCuoi` của cap1 và cap2.
- **Chạy đủ bộ cho nhanh** (mỗi lệnh dưới khoảng 1–1,5 phút): `P=6 python kt.py san1.8 … san8.8`, `tinh1.6 … tinh6.6`, `luat1.10 … luat10.10` (hai lần, mỗi lần năm phần), `moi tap solo dao d18`, `mang1.8 … mang8.8`, rồi `P=2 python kt.py cap1 cap2`. Hai dòng "chiêu nào cũng dùng", "gục chưa dùng chiêu cuối" báo hỏng với `{}` khi không chạy cap1, cap2: báo nhầm.
- Máy không có Node nên code là JS module thuần, không có bước dựng. Three.js 0.188.0 nằm sẵn trong `lib/three` (MIT).
- Trình duyệt trong app Claude tắt WebGL, chỉ chạy được trang kiểm tra luật. Muốn chụp hình game: mở Chrome `--headless=new --use-angle=d3d11 --remote-debugging-port` với hồ sơ tạm.
- `window.__thu`: `tay = true` để dừng vòng lặp, `toi(giây, (tran, tuong) => điều_kiện)` để tua tới một khoảnh khắc. `window.__g` là trận hiện tại.

## Cấu trúc
| File | Việc |
|---|---|
| `js/sim/data.js` | Mọi con số: luật chung, sân, chỉ số, chiêu |
| `js/sim/sim.js` | Luật đấu, bước cố định 1/60 giây, có hạt ngẫu nhiên. Không biết gì về hình |
| `js/sim/ai.js` | Máy đánh: phản xạ trễ, tỉ lệ bỏ lỡ, chấm điểm 20 hướng đi |
| `js/sim/do.js` | Đồ, phép bổ trợ, nhánh, lối đánh, mệnh lệnh, danh sách mua của máy (`DO_MAY`) |
| `js/sim/vaitro.js` | **Mười hai vai trò** (`VAI_TUONG`, mới nhất là SP DPS) và **Đòn Phép** (`DON_PHEP`): phần sát thương phép cộng vào đánh thường của tướng hệ phép |
| `js/sim/domoi.js`, `js/view/domoi.js` | 54 món đồ mới (42 theo `VAI_TRO_VA_TRANG_BI.md`, 12 theo `THAY_DOI_1.md`); hình của chúng ở `XL_DO` |
| `js/sim/mua.js` | Máy dựng đồ: `BO` theo vai, `RIENG` theo tướng, `boDo` đổi món theo đối thủ (`CHAN_HOI` giảm hồi máu, `KHIEN` phá khiên, `BUFF_MOI` đồ hỗ trợ), `bocTinh` là tính cách mua sắm bốc một lần mỗi trận |
| `js/sim/solo.js` | Trận Solo 5 hiệp: vàng, mua bán, cấp, `raLenh` |
| `js/view/chuanbi.js` | Màn chuẩn bị giữa hai hiệp |
| `js/sim/diahinh.js`, `js/view/diahinh.js` | **Địa hình**: tường dài, tường thấp, tường nứt, cổng đá xoay, thùng nổ, cổng dịch chuyển, ngọc phù. Đặt ở đâu thì khai trong `tuong`, `thung`, `cong`, `phu` của sân (`data.js`) |
| `js/sim/bando.js`, `riengso.js` | **Số liệu 17 sân**: chỗ đặt ở `bando.js` (`y` là câu nói đặc trưng, `chan` là lối có hiệp bịt, `truc` là các trục biến thể, `mon` là vật thể), con số của đặc trưng ở `riengso.js` (`RG`). Đọc ba điều phải giữ ở đầu `bando.js` trước khi sửa |
| `js/sim/sanrieng.js`, `sanmoi.js`, `js/view/` cùng tên | Đặc trưng của tám sân đầu và bảy sân sau: mỗi sân một hàm trong `LUAT_RIENG`, hình ở `VE_RIENG`, `VE_MOI`. Máy né và dùng ở `mayrieng.js`, `maymoi.js` |
| `js/sim/santhem.js`, `sanquai.js`, `js/view/santhem.js`, `quai.js` | **Món của các biến thể**: cưa, bẫy chông, đá rơi, đá lăn, cổng đứng, tường ẩn, Vực Mực, lốc, sóng năng lượng, sách, máy quét, pháo laser; và kẻ lạ: cướp biển, quỷ nhỏ, Ác Quỷ, đàn dê, tàu buôn, Hư Ảnh, bão đêm, cây cỏ Đảo Quỷ. Máy dùng chúng ở `js/sim/maythem.js`, điểm ở `VIEC.them` (`triso.js`) |
| `js/view/loho.js` | Lỗ thủng thật trên sàn, biển mây đi được, mặt dung nham chảy |
| `js/sim/monso.js`, `monsan.js`, `js/view/monsan.js` | Cây Sức Mạnh, Hoa Sinh Mệnh, Đá Tỏa Sáng (Cây Sự Sống vẫn chạy được nhưng không sân nào đặt). Máy chọn việc với chúng ở `mayviec.js` |
| `js/view/ngoaisan.js` | Khung cảnh bên ngoài từng sân, chỉ là hình |
| `js/sim/suong.js`, `js/view/suongve.js` | **Sương mù**: phe này có thấy chỗ kia không (`tr.suong`, tầm 9 đv); hình sân tối, giấu người, đạn, hiệu ứng |
| `js/sim/tri.js`, `triso.js` | **Trí nhớ của máy**, mỗi phe một bản ở `tr.tri[phe]`: chỗ thấy cuối, bản đồ nghi ngờ, tìm đường, `loi()` báo cho đồng đội. Số ở `triso.js` |
| `js/sim/maysuong.js`, `mayviec.js`, `doidon.js` | Máy trong sương: chọn việc lớn (đánh, truy, dò, rút, rình, hoa, cây), soi bụi, đổi đòn |
| `js/sim/maydia.js` | **Máy đọc địa hình**: vùng nguy (`VAT_NGUY`, `vungNguy`), lối ra gần nhất, đường vòng (`reVong`, `giuDuong`), ngõ cụt. `chonHuong` và `maysuong.js` hỏi file này |
| `js/sim/nguyso.js`, `tools/may/nguyso.py` | Mỗi vùng chiêu đau thật bao nhiêu, đo tự động. **Thêm tướng có vùng thì chạy lại** `nguyso.py` |
| `js/sim/maynghi.js` | **Đa nghi**: chưa thấy ai nhưng nghi có người thì ném chiêu hồi nhanh dò thử |
| `js/sim/mayrut.js` | **Vào, rút, vào lại**: tung hết chiêu thì lùi ra chờ hồi. `VR` là mức theo vai, `RIENG_VR` là tướng riêng, lối đánh `vaoRut` |
| `js/ngam.js`, `js/view/ngamve.js` | **Khóa mục tiêu, chiêu tự ngắm, hướng dùng phép** cho người chơi; và hình của chúng (vòng khóa, bóng chỗ đáp, vòng tầm đánh) |
| `js/view/trangthai.js` | **Thanh trạng thái**: ai dính gì, còn mấy giây, do chiêu nào |
| `js/ngang.js` | Điện thoại luôn nằm ngang, toàn màn hình. Phải là import đầu tiên của `main.js` |
| `js/sim/tinhcach.js`, `maytinh.js` | **Tính cách 81 tướng**: tám nút (nút thứ tám là đa nghi), sáu tâm trạng (`TINH`); `u.tc` là tính cách đang có hiệu lực |
| `js/sim/phanung.js`, `mayphan.js` | **Phản ứng riêng của từng tướng** trong sáu tình huống (`RIENG`), viết bằng câu ngắn, cú pháp ở đầu `phanung.js`; `mayphan.js` đọc và làm |
| `js/sim/nhohiep.js`, `nguoiquen.js` | Máy nhớ qua các hiệp (`b.nhoTC`); người quen gặp nhau thì đổi thái độ |
| `js/sim/nguytrang.js` | Ngụy Trang: tàng hình mà lại gần thì thấy, vòng tím dưới chân, con mắt trên đầu người bị lại gần |
| `js/view/thanhmau.js`, `bangso.js`, `bandonho.js`, `xemtri.js` | Thanh trên đầu tướng; bảng chỉ số (giữ Tab); bản đồ nhỏ; màn hình xem máy nghĩ gì (bật ở Tạm dừng) |
| `tools/kiem_tra_san.js`, `kiem_tra_tinh.js`, `kiem_tra_ngam.js`, `san_cu.js` | Bài thử của sân, vật thể, sương, máy trong sương; bài thử tính cách, phản ứng, phối hợp; bài thử khóa mục tiêu, tự ngắm, thanh trạng thái (`?phan=ngam`); sân cỡ cũ chỉ dùng cho bài thử luật |
| `tools/may/toansan.py`, `suong.py`, `bandomd.py` | Chụp toàn cảnh sân (`toansan.py ra.jpg id@giây …`); máy đấu máy trong sương, đo giây chạm mặt đầu và phần không thấy nhau; viết lại `BAN_DO.md` |
| `tools/may/bienthe.py [id…]`, `ban_do/` | Ảnh toàn cảnh từng sân, mỗi hình đổi đúng một trục hoặc bịt một nhóm lối. Chạy từng nhóm 4–5 sân cho nhanh. **Chạy lại khi sửa sân** |
| `tools/may/chupbien.py ra.jpg "id:trục=chọn,chan=i@giây~điều kiện/js"` | Chụp một sân ở đúng biến thể, đúng khoảnh khắc mình muốn; `D=15 CAO=13` là cận cảnh, `HUD=1` là có giao diện |
| `BAN_DO.md` | Mô tả mười bảy sân để người dùng đưa cho AI khác lên ý tưởng (29/12/2026): luật, món địa hình, sơ đồ chữ, tọa độ, việc dễ hay khó, đề bài mẫu. **Sửa sân trong `bando.js` thì chạy `python tools/may/bandomd.py`** để viết lại mục 4, 5; lời tả luật ở `LOI` trong công cụ đó |
| `js/sim/combo.js` | Chuỗi chiêu máy thuộc lòng của từng tướng (`COMBO`), chạy bằng `muaCombo` trong `maychung.js` |
| `js/sim/naodoi.js` | **Bộ não đội của Võ Đài** theo `AI_VO_DAI.md`: `NaoDoi` (một cái cho mỗi phe, ở `tran.nao[phe]`) giữ mục tiêu chung, thế, chiến thuật, mức kêu cứu, chiêu địch đã lộ; `raLenhDoi` là lệnh đội của người chơi. Chỉ quyết định; `maydoi.js` đọc rồi sửa ý định từng tướng |
| `js/sim/vodai.js`, `loinc.js`, `sandoi.js`, `maydoi.js` | Võ Đài: 4 đội, máu đội, ghép cặp, Bóng Ma; 18 Lõi; vòng hồn, hoa, Ấn trong trận 2 đấu 2; máy đánh theo cặp |
| `js/view/doivat.js`, `ketvong.js`, `rung.js`, `ngai.js` | Hình vòng hồn, hoa, Ấn; bảng kết quả vòng; sân Rừng Cổ Thụ, Ngai Võ Thần |
| `js/view/dao.js`, `rung.js`, `ngai.js` | Nền sân vực, sân rừng, Ngai; mỗi sân một bảng `SAC` |
| `mang.py`, `js/mang.js` | Phòng chơi. `mang.py` là máy chủ WebSocket viết bằng thư viện có sẵn của Python: giữ phòng, đánh số và phát lại phím, ghi nhật ký hiệp. **Không biết gì về luật đấu.** `js/mang.js` nối, tự nối lại, đo độ trễ |
| `js/dongbo.js` | Ván qua mạng (`VanMang`): mọi máy cùng chạy một trận từ cùng hạt giống và cùng dãy phím, 30 khung phím mỗi giây. `Kenh` là một trận, `tre` là số khung để dành, so dấu vân tay mỗi vài giây |
| `js/sim/chac.js`, `goi.js` | Hàm toán ra kết quả giống hệt trên mọi máy; đóng gói trạng thái Solo, Võ Đài giữa hai hiệp |
| `js/view/phong.js` | Sảnh phòng: tạo, vào bằng mã, chọn ghế, tướng, sẵn sàng |
| `js/sim/tap.js`, `js/view/tap.js` | **Đấu Tập**: `BanTap`, các nút biến hình (`dsBien`), ép chiêu (`epChieu`), công tắc của hai bên; bảng 🎯 bên trái |
| `js/view/toon.js` | Chất 2 tông, viền mực, khối dựng hình |
| `js/view/rig.js` | Khớp xương, nội suy tư thế, bước chạy, vải và tóc lò xo. `thuanTay` tự chỉnh cổ tay để góc giữa cẳng tay và vũ khí không quá `GAP_MAX` |
| `js/view/valerius.js`, `elara.js` | Mẫu tạm và tư thế |
| `js/view/mat.js` | Khuôn mặt vẽ 2D: 13 cảm xúc trong `CAM_XUC`, con ngươi nhìn theo địch, chớp mắt |
| `js/view/avatar.js` | Chọn 1 trong 6 biến thể, cắt ảnh lưới |
| `js/chamtay.js` | Cần trái, nút đánh, nút chiêu kéo để xoay, ✕ để hủy. Chỗ nút ở bảng `CHO`, đã chừa sẵn S1–S4 |
| `js/view/tuonghinh.js` | Nối tướng trong luật với mẫu 3D |
| `js/sim/tuong/<id>.js` | Từ tướng thứ ba trở đi, mỗi tướng một file luật: số, chiêu, nội tại (`noi`), hàm chiêu (`kieu`), 12 nhánh, lệnh riêng, đồ máy mua, cách máy đánh (`nghi`) |
| `js/view/tuong/<id>.js` | Mẫu 3D, mặt, tư thế, hình ô chiêu, hình đạn (`dans`), vật trên sân (`vat`), hình sự kiện (`xl`), dáng thắng |
| `js/sim/chieuchung.js`, `toan.js`, `maychung.js` | Chiêu mẫu (lướt, quạt, nổ, ném, kéo, rào, bám tường), hình học, khung nghĩ của máy |
| `js/sim/canbang.js` | **Hệ số cân bằng [máu, sát thương]** của từng tướng, do máy dò. Số trong file tướng giữ đúng tài liệu |
| `js/view/bo.js`, `danchung.js`, `danvat.js` | Thư viện động tác, đồ nghề dựng người và đạn, gom hình từ file tướng |
| `tools/may/*.py` | Công cụ lái Chrome ẩn (cần `aiohttp`, `Pillow`, máy chủ đang chạy): `kt.py` chạy hết bài kiểm tra khoảng 1 phút, `can.py` dò cân bằng (mỗi cặp bốc ngẫu nhiên một sân, ghi `canbang.js` sau mỗi vòng), `xem.py` chụp cảnh, `mat.py` chụp cận mặt, `luat.py` chỉ chạy phần luật (vài giây), `khoi.py 3,9 id…` đấu thử nhanh từng tướng, `ghep.py` ghép ảnh |
| `js/sim/ngoc.js`, `js/view/ketgioi.js` | **Khung chung của 6 thiếu nữ (DOT_14)**: `thieuNu(T)` nhận file tướng rồi gắn ngọc, Ô Uế, hóa phù thủy, dạng ⭐, hai cây tiến hóa; và cảnh kết giới (`khaiNgoc`, `theHoa`, `theSao`, `bungNo(giây, cỡ)`, `vienNgoc`) |
| `js/view/gapgo.js` | Lời thoại và hình khi hai thiếu nữ gặp nhau; bảng `CHAO` là câu chào của các cặp có duyên nợ (Pactum và Helsa, Kestrel và Zafir, các Đại Tội). `C.noi(u, chữ, giây)` hiện bong bóng thoại trên đầu. Không đụng luật |
| `js/sim/bong.js`, `js/view/bong.js` | **Người mượn từ cõi chết** (S4 của Lazarus): thêm hẳn một tướng thật vào giữa trận. Đọc phần đầu file trước khi đụng |
| `tools/kiem_tra_17.js`, `tools/kiem_tra_18.js` | Bài kiểm tra của Lazarus, Arthur, Belphegor; của Số 7, Lucy, Grimm và các tướng `LAM_LAI` (`luat.py d18` chỉ chạy phần này) |
| `js/view/thep.js` | Đồ nghề dựng máy móc kim loại (T-Zero, trụ súng, bom của Roxie) |
| `tools/may/mo.py` | Mở game một lần, báo ngay nếu có file hỏng (4 giây). **Chạy sau mỗi lần sửa** |
| `tools/may/chupsanh.py a,b c,d` | Chụp sảnh, màn VS, màn chuẩn bị ở máy tính và 844×390 |
| `js/sim/coi.js` | **Cõi riêng**: đấu trường khác hẳn nằm ở x từ 200 (S4 của Euclid). `vaoCoi`, `raCoi`, `coiTai`; phần hình đổi camera theo người trong cõi (`doiCoi`, `coiNhin` trong `main.js`) |
| `js/view/than.js` | **Thân người mới**: `moNguoi`, `dauTran`, bàn tay có ngón (`banTay`, `tayMo`, `tayCo`), cầm súng (`camSung`), chân tay giày (`tayChan`) |
| `js/view/ranmem.js` | Thân mềm nối theo sau (rắn, xúc tu) |
| `js/sim/thuket.js` | Bấm mọi chiêu của mọi tướng (chạm, giữ, bấm lại) rồi thả tay, tìm chiêu làm tướng đứng im |
| `js/sim/dongdoi.js`, `js/view/dongdoi.js` | Vật biết đi biết đánh (Oktava, lính, búp bê, thú); `js/sim/aoanh.js` là phân thân lừa máy |
| `js/view/phepchung.js`, `tiemmay.js` | Vòng phép, cột sáng, khiên, dây lụa; quần áo, tóc, nơ, nét vẽ ô chiêu |
| `tools/may/tuthe.py id…`, `dem.py cấp tiền_tố:id…` | Tìm tư thế, ô chiêu, hình vật còn thiếu; đếm sự kiện trong trận |
| `tools/may/trung.py` | Tìm tên trùng giữa các tướng. **Chạy mỗi khi thêm tướng** (tên `ng…`, `beNgoc`, `hoaPT`, `hatTT` trùng là cố ý) |
| `tools/may/luat.py [phần]` | Chạy một phần bài kiểm tra: `luat`, `moi`, `solo`… |
| `tools/may/van.py ghi\|so` | Lưu rồi so dấu vân tay 320 trận. Sửa mã mà không định đổi luật thì phải khớp hết; đổi luật rồi thì `ghi` lại |
| `tools/may/ct12.py [cấp]` | Lan ghép công thức nào bao nhiêu lần, vài số đo của Khan, Yuki, Minh khi máy đấu máy |
| `tools/may/tl2.py n [id…]` | Tỉ lệ thắng từng tướng trong Võ Đài, đội bốc ngẫu nhiên; có id thì chỉ đo các tướng đó |
| `tools/may/kc_an.py` | Tìm chiêu gây khống chế mà bảng chiêu không khai (nguồn của `AN1`, `AN2` trong `naodoi.js`). Thêm tướng thì chạy lại |
| `tools/may/nh3.py cấp n id…` | Mỗi nhánh cấp 3 thắng bao nhiêu phần trăm, để biết nhánh nào lấn át |
| `tools/may/vai.py n cặp` | Bảng tỉ lệ thắng giữa bảy nhóm vai trò, so với mục 6 của `VAI_TRO_VA_TRANG_BI.md` |
| `tools/may/vd.py n [sân]` | Chạy n Võ Đài máy đấu máy, gộp lỗi, số lần cứu, hoa, Ấn, Lõi |
| `tools/may/pd.py n '{"guong":1}' …` | Bộ não đội có ích không: mỗi cặp đấu hai lượt đổi bên, `A`/`B` là `true` (bộ não), `false` (ai lo thân nấy), `"cu"` (máy đợt 13); `guong` là hai đội giống hệt, `thu` tắt bớt từng phần, `mauA` nhân máu để hiệu chuẩn (+15% máu = thắng 76%). In cả số đo của mục "Bài thử cho AI đội". Bị dừng giữa chừng thì chạy `dung_pd.ps1` để tắt Chrome còn sót |
| `tools/may/cbt.py cấp n [id…]` | Combo thuộc lòng có giúp thắng hơn không |
| `tools/may/tieng.py` | Tìm tên tiếng gọi nhầm |
| `tools/may/tentrong.py [file…]` | Tìm tên dùng mà chưa khai báo (vài giây). **Chạy mỗi khi sửa phần hình**: lỗi kiểu `to is not defined` chỉ nổ lúc hình chạy tới, `kt.py` không bắt được |
| `tools/may/cham.py [id…]` | Khung 844×390, giả ngón tay kéo từng nút chiêu, báo chiêu không ra hoặc sai hướng |
| `tools/may/mangthat.py solo\|vodai\|rot [trễ] [anh] [chung] [hlv] [ngan] [dai]` | Hai trình duyệt thật chơi với nhau qua máy chủ riêng, mạng chậm giả lập; `rot` là rút dây rồi tải lại trang. Đồ nghề ở `haimay.py`. `chupphong.py` chụp sảnh phòng |
| `tools/may/thu_phong.py`, `luat.py mang`, `luat.py tap` | Thử máy chủ phòng bằng máy khách giả; thử hai máy không lệch; thử Đấu Tập |
| `tools/may/tap.py [cấp] [id…]` | Bấm mọi nút biến hình của mọi tướng trong Đấu Tập, có hình |
| `tools/may/giat.py`, `prof.py id1,id2 [cấp] [giây]` | Tìm chỗ đứng hình trong trận: khung nào lâu, hàm nào chiếm thời gian |
| `tools/may/mau.py`, `tools/mau.html` | **Soi mẫu 3D**: nhiều tướng, nhiều tư thế trong một ảnh (`python mau.py a "ryoma,koda" "dung;danh 0 1" '{"cot":4}'`; `nho` để xem trạng thái đặc biệt). `ghep_x.py` ghép ảnh của `xem.py` |
| `tools/may/thieumota.py [ngắn]` | Chiêu nào chưa có mô tả, hoặc mô tả quá ngắn. Lời viết tay để ở `tools/mota_tay.json`, đè lên lời lấy từ `DOT` |
| `tools/may/don.ps1` | Tắt Chrome ẩn và máy chủ thử còn sót (chỉ những cái có hồ sơ `tools/may/hs_*`) |
| `tools/may/ben.py cấp lệch [id…]` | Có id thì mỗi tướng đó đấu một trận trên cả 8 sân. Không có thì mỗi tướng đấu trọn một trận có hình, luân phiên 8 sân, bắt lỗi, số hỏng, hiệu ứng sót |
| `tools/may/chandung.py` | Chụp lại `anh/chandung.webp` cho menu (tướng đã có avatar vẽ thì tự trả lại avatar vẽ, nhờ `tools/anh.py menu`). **Chạy lại khi thêm tướng hoặc sửa đầu tóc** |
| `tools/vong.html` | Đấu vòng tròn mọi tướng: `__vong`, `__dau`, `__sua` |
| `js/sim/bangdan.js`, `js/view/sung.js` | Băng đạn, tự nạp (`u.bang`); lóe nòng `loaNong`, vệt đạn `danVach`, vòng nạp đạn |
| `js/view/moitruong.js` | Vòng lửa; đá lở, sét, dung nham (`DaLo`); sóng (`Song`) |
| `tools/can_bang.html` | Đấu thử hàng loạt với số sửa tạm. `__so(n, đồ, số, món, lệch)`: từng hiệp có đồ. `__dao(n, cấp, MEP, LUAT, idSân, sửaSân)`: trên một sân. Chạy nhiều trang song song cho nhanh. `__cb([['valerius','elara',9]], 60, { valerius: { 'chiso.tocChay': 3.6 } })` |
| `js/view/san.js` | Nền các sân có tường, khác bảng màu `SAC` |
| `js/view/hieuung.js`, `am.js`, `giaodien.js` | Hiệu ứng, sân, tiếng, giao diện |
| `js/view/anh.js`, `boanh.js`, `mota.js`, `manvs.js` | Tải ảnh vẽ; bảng ô chiêu nào ứng với `kieu` nào (**tự sinh** bởi `tools/anh.py`); mô tả chiêu (**tự sinh** bởi `tools/mota.py` từ các file `DOT`); màn VS. Đổi tên `kieu` thì sửa danh sách trong `tools/anh.py` rồi chạy lại |
| `js/view/sanh.js` | Thẻ chế độ, thẻ sân, nhóm vai trò dễ đọc (`vaiRo`, `nhomVai`, `HINH_VAI`) cho sảnh |
| `js/tuychinh.js`, `js/view/caidat.js` | Tùy chỉnh của người chơi: chỗ, cỡ, độ rõ nút chạm (riêng ngang, dọc), phím bấm; màn Cài đặt và màn kéo nút |
| `js/view/icon.js`, `bodo.js` | Icon vẽ của đồ, phép, Lõi, lệnh. `bodo.js` **tự sinh** bởi `tools/icondo.py` |
| `tools/may/anhsan.py` | Chụp ảnh nhỏ của các sân vào `anh/san`. **Chạy lại khi thêm hoặc sửa sân** |
| `js/main.js` | Vòng lặp, camera, phím chuột, xử lý sự kiện |

Luồng: điều khiển (người hoặc máy) trả ý định `{mx, mz, ngam, danh, chieu, giu}` → `TranDau.buoc()` → danh sách `suKien` → bảng `XL` trong `main.js` gọi hình và tiếng. Mỗi chiêu có `kieu` trong `data.js`, trùng tên hàm trong `sim.js` và tên hình trong `HINH`. Thêm chiêu thì sửa: `data.js`, `sim.js`, `ai.js`, tư thế trong file tướng, `XL`, và thêm bài kiểm tra.

## Thêm một tướng
1. `js/sim/tuong/<id>.js` rồi thêm vào `khai(...)` ở `index.js` cùng thư mục. `kieu` của chiêu trùng tên hàm trong `kieu: {}` và tên hình trong `icon`. Trong hàm chiêu `this` là trận đấu, muốn gọi luật của chính tướng thì đặt tên hằng (xem `ryoma.js`).
2. `js/view/tuong/<id>.js` rồi thêm vào `VE` ở `index.js` cùng thư mục. Có luật mà thiếu hình thì menu sẽ hỏng, hai bước phải đi cùng nhau.
3. Thêm 1–2 bài thử điều riêng của tướng vào `tools/kiem_tra.js` (hàm `thuTuong`). Bài đo công thức chạy với `khongCan: true` để bỏ hệ số cân bằng.
4. Dò lại `canbang.js` cho cả danh sách, vì thêm tướng là mọi tỉ lệ đổi theo.
5. Thêm một dòng trong `TINH` (`tinhcach.js`) và một dòng trong `RIENG` (`phanung.js`), không thì máy cầm tướng đó như người vô tính. Có quen ai thì thêm `nguoiquen.js`, câu chào `CHAO` trong `gapgo.js`. Có hàng nội tại dưới thanh máu thì khai `HANG` trong `thanhmau.js`.
- Hiệu ứng: `C.he.them(vật, giây, hàm)` **không gọi hàm ở mốc cuối**. Việc làm lúc kết thúc thì gán `.xong = () => …`. Sang trận mới thì `he.xoa()` bỏ hiệu ứng mà **không gọi `xong`**, nên đừng để `vungBao` chờ `xong` mới tắt (sẽ dính lại sàn).
- Tên `kieu` của chiêu, tên sự kiện, `loai` của vật và `hinh` của đạn phải **khác nhau giữa mọi tướng**, vì gom chung một bảng.
- Móc có sẵn cho tướng mới: `duoc`, `duocDanh`, `banDanh` (kiểu bắn riêng), `noi.{buoc,nhan,giam,chan,chet,danh,trungDanh,trungChieu,biTrung}`, `tr.moLai` (bấm lại chiêu), `tr.themVat`, `tr.cheMat(u, k, giây)` (chỉ thấy trong k đv), `tr.soi`, `boGiap`, `phai` (nhiều bộ chiêu), `nl` + `chiso.hoiNL/nlDau` (tài nguyên riêng), `u.mienCung`, `u.camLuot`.
- Vật và hiệu ứng bỏ khỏi cảnh được `thaHinh` trả bộ nhớ. Khối dùng chung nhiều lần thì gắn `geometry.userData.chung = true`; ảnh vẽ riêng cho một mẫu thì `texture.userData.rieng = true`.
- Móc luật thêm ở đợt DOT_11: `tr.khieuKhich(u, d, giây)` (`d.kk`), `tr.congThu(u, tên, giáp, giây)`, `d.trongBung` (đang bị nuốt, không ai đánh được), `d.yeu` (đánh yếu đi), `d.deVo` (nhận thêm sát thương), `ganhHo`/`banDanhTrung` (gánh hộ đồng đội), `u.phong` (người to ra), `BO.lonN` (lộn nhào có hướng), sự kiện `khieu`/`hetKhieu`.
- **Móc luật thêm ở đợt DOT_12** (đặt trong file tướng, `sim.js` gọi hộ): `ep(tr,u,y)` tướng tự giành lái khỏi người chơi (Khan mất kiểm soát), `rot(tr,u)` cứu khi rớt vực, `giuMang(tr,b,u)` giữ mạng cho mình hoặc bạn, `linhCam(tr,u,d)` thấy lờ mờ kẻ tàng hình (`tr.thayMo`), `gap(…)` là cách máy của **đối thủ** xử khi gặp tướng này, `congST` cộng % sát thương (mọi phần cộng với nhau rồi nhân một lần). Hàm: `tr.suyYeu(u, giây, tự_mình)` (`u.suy`), `tr.troLuc(u, tên, %, giây)` (`u.troLucs`, lấy cái mạnh nhất), `d.camKhien` cấm nhận khiên, khiên có `loai` chỉ chặn một loại sát thương, `u.cau` là cầu chặn đạn (sự kiện `vaoCau`), `u.matLai` là đang mất lái.
- **Móc luật thêm ở đợt THAY_DOI_1:**
  - Hồi máu, khiên: `tr.taoKhien(u, v, giây, mon)` và `tr.hoiMau(u, v, im, mon)`: `mon: true` là từ đồ hay phép bổ trợ nên Chuông Ban Mai, Gương Trả Lễ không tính; `im: 'chieu'` là chiêu hồi từng nhịp (kích đồ hỗ trợ, không hiện số). `hoiMau` trả về phần dư. `tr.gopKhien(u, tên, v, trần, giây, thêm)` là khiên góp dần; khiên có `khiHet(tr, u, k)` lúc hết giờ mà chưa vỡ, `k.chan` là số sát thương đã đỡ. Món có `hoiThua(tr, nguồn, u, v, chieu)`. `u.matMau` đếm máu thật đã mất.
  - `tr.phaKhien(d, giây)` (`d.phaK`), `khienHe` trong `satThuong` là đánh vào khiên đau gấp mấy lần. Trần khiên, giảm hồi, giây 75 ở `LUAT` (`tranKhien`, `tranGiamHoi`, `dietHoi`, `phaKhien`).
  - `u.hopKin = (tu, lượng, chieu) => …`: ở trong hộp, không gì chạm tới, hàm được gọi thay cho sát thương; mẫu 3D tự ẩn.
  - `u.tranTD` trần tốc đánh riêng, `u.tangGan` tàng hình mà lại gần thì thấy bóng, `timDau` chỗ máy nên tìm tới, đạn có `khiDai`, `khiRong`, `tronTruot` là sàn trơn, `buiRam` và `san.bui` là bụi mọc giữa trận, `m.loTia` là máy đã thấy tia ngắm. Bấm P giữa lúc đang gồng chiêu: đọc `y.chieu` trong hàm chiêu (Harika).
  - Ảo ảnh (`aoanh.js`): `v.dangAnh` là dạng của ảnh, `kieu: 'tan'` là chạy tán loạn theo `huongT`. Vật `lungSen` là người thứ hai đứng tựa lưng.
  - Chọn trước hiệp mà không phải nhẫn đạo: `phai` + `chonPhai` + `chuPhai: [tiêu đề, ghi chú]` (Alice). `u.gt.chieu[k]` đổi được ngay giữa trận, ô chiêu tự đổi hình theo `kieu`.
  - Luca mặc bộ của ai thì gọi `nhuDang(tr, u, {dang, the})` để lấy đúng dạng, `duTN(u)` mỗi bước để tài nguyên riêng luôn đủ. Tướng mới có đòn đánh cường hóa bằng chiêu thì khai thêm vào `KEM` trong `luca.js`, không thì Luca mượn chiêu ấy sẽ vô dụng.
- **Móc luật từ Helsa (26/12/2026):** `tr.giamTaoKhien(d, m, giây)` cắt khiên mới (lấy mức cao nhất cùng Phá Khiên); `tr.khoaToiDa(d, m, giây, trần)` khóa máu tối đa cộng dồn (`d.khoaTD`); `d.dietQ` là phần **cộng thêm** vào mọi nguồn cắt hồi, cắt khiên, khóa máu. Muốn biết tổng thì gọi `tr.catHoi(u)`, `tr.catKhien(u)`, `tr.khoaMax(u)`, đừng đọc `u.giamHoi` trực tiếp. Thanh máu trên đầu và bảng máu tự vẽ phần bị khóa bằng sọc đỏ rượu.
- **Móc luật thêm ở đợt THAY_DOI_2:** `tr.lap` với `lapVuc(o)`, `trenLap`, `donLap` là mảng sàn lấp vực (`o` là vòng `{v}`, đoạn `{v, doan, nua, phe}` hoặc cả sân `{v, toan: true}`), máy không coi chỗ đã lấp là mép vực; đạn có `p.hamHet > t` bay chậm còn 60%; `ghiNo` và sự kiện `phanPhan`; `dangO(u, k)`, `mauO`, `ghepPhai` đổi hình, màu ô chiêu và chọn ghép trước hiệp (Tsukiyo); `y.dangGiu`, `y.chuaKeo`, `y.ngamTia` là trạng thái ngón tay đang giữ chiêu.
- **Dấu nổi trên đầu**: tướng khai `dauMinh(tr,u)` (trên đầu mình) hoặc `dauDich(tr,u,d)` (trên đầu địch), trả về `[{ hinh, … }]`; `hinh` vẽ ở `VE_DAU` trong `giaodien.js`. `nl.vach` là vạch mốc trên thanh tài nguyên.
- `BO.chon(u, tran)` trả về `[tư thế, tốc độ, giữ cả lúc choáng?]` để đổi dáng đứng, dáng chạy theo tình trạng (Khan vác kiếm, Lan ghi chép và lục túi). `mucMau(màu)` trong `toon.js` là viền mực có màu.
- **Thêm từ DOT_14:** nét mặt `nham` (nhắm mắt dịu dàng); `chon.nhanhThu` trong `main.js` để thử nhánh ngoài Solo; vật `giaoDung`, `xacRan` là vật cản tạm có `can`. Vật cần theo dõi người khác thì ghi `d` (số bên) vào vật.
- `matNen` là nét mặt lúc gần địch, `matXa` là lúc ở xa (Luca luôn cười nửa miệng). `chup.mat` đổi nét mặt trong ảnh đại diện. Thêm hai nét mặt `quyenRu`, `nhayMat`.
- Tên tiếng trong `C.keu('…')` phải có trong `am.js`.
- **Sự kiện không được có trường tên `k`** (trùng chỗ của tên sự kiện, sẽ mất). Dùng tên khác: `vien`, `ct`, `not`.
- **Trong `noiTai` không đặt tên `cho`, `tam`, `them`, `giam`, `tang`**: phần luật chung đọc các tên này cho Elara, Valerius. Trùng tên thì sát thương thành NaN.
- Tường dài cao được rải thêm chuỗi cột nhỏ có `w` vào `san.cot` để đạn, laser, chiêu cũ chạy sẵn. Vẽ sân hoặc cần cột thật thì lọc `!c.w`. Mỗi trận có bản sao riêng, **đọc `tr.san`, đừng đọc `SAN` lúc đang đấu**.
- Vật của sân (thùng) có `u: 0.5`, `dia: true`: ai cũng đánh được, và `tr.tuong[v.u]` là rỗng.
- Trong mã chạy mỗi bước dùng `hyp(x, z)` hoặc `kc`, đừng dùng `Math.hypot` (chậm hơn nhiều lần).
- Vật trên sân có `can`: `{x,z,nua,day,dx,dz}` là tường, `{r}` là cột, `{r,cua}` là lồng. `chan: true` thì chặn cả tầm nhìn và đạn của bên kia. Máy tự né nhờ `nguyDoan` (đường thẳng sắp nguy hiểm) và `moi` (mồi nhử).
- Hệ số cân bằng **không** nhân vào sát thương có `chieu` là `mon`, `tb`, `tuong`.
- Chiêu hai kiểu chạm/giữ: `giu: true` + `haiKieu: 'mô tả'` trong chiêu, `nghi.giu(o, k)` cho máy biết có giữ không. Nút phụ tạm thời: vật có `lk(t,v,q)`, `dungLK`; tướng có `mayLK`, `nhanLK` (xem Olivia).
- Mẫu 3D có `nhip(u, dt, h, C)` chạy mỗi khung (`C` có khi trống). `BO.tua` là tư thế nép tường. Mặt nạ hai chấm mắt: `cham: true` trong `MAT`.
- `tn(u)` (huy hiệu cạnh thanh máu): `chu` chỉ nên một, hai ký tự, dài hơn sẽ đè lên thanh máu.
- `nhoTran.vangThem` là vàng trả thêm ở lần mua đồ kế tiếp (Aurum); nhánh có `vang` thì cộng đều mỗi hiệp (Joker).

## Menu, HUD, tùy chỉnh (28/12/2026)
- Sảnh có ba bước ở `#menu[data-buoc]`: `bia` (màn mở đầu: tranh lớn đổi mỗi 9 giây, logo, Chơi, Cài đặt), `nha` (thẻ chế độ), `chon` (chọn tướng). Đổi bằng `buocSanh()`. Hết trận về thẳng `chon`. Người dùng gửi ảnh God of War **chỉ để lấy cách bố trí**, không lấy đồ họa.
- HUD: thanh trên đầu, máu phe mình xanh lá, địch đỏ. Dòng báo nguy hiểm ở `canhBao` trong `giaodien.js`. Bảng chỉ số giữ Tab hoặc bấm nút bảng; huấn luyện viên đổi tướng bằng G.
- **Chỗ nút chạm không khai trong CSS nữa**: mặc định ở `CHO`, `MAC_DINH` của `tuychinh.js`, người chơi đè lên bằng `ab_nut` trong trình duyệt, `ChamTay.xep()` đặt lên màn. Thêm nút chạm mới thì thêm vào `MAC_DINH`, `TEN_NUT`, `HINH_NUT` (`caidat.js`).
- **Phím:** mọi chỗ xử lý phím vẫn đọc mã gốc (`KeyQ`, `Space`…); `maGoc()` đổi phím người chơi gán về mã gốc. Hiện tên phím thì dùng `tenPhim()`, đừng viết cứng chữ "Q". Thêm phím mới thì khai vào `VIEC`. Riêng Z X V B của lệnh đội chưa đổi được.
- Người chơi đổi nút, phím được cả giữa trận từ màn Tạm dừng.

## Icon vẽ (đồ, phép, Lõi, lệnh, chiến thuật)
- Danh sách và lời tả ở `tools/icondo.json`, mỗi bảng 5 × 3 = 15 hình. `python tools/icondo.py loi do1` in lời dặn đầy đủ cho Gemini, mỗi bảng một cuộc trò chuyện mới; lời dặn giống nhau nên phong cách vẫn đồng nhất.
- Ảnh gốc để ở `Ảnh chung/icon_do/do1.png`…, rồi `python tools/icondo.py cat` ra `anh/do.webp` và `js/view/bodo.js`. Món nào chưa có hình thì tự dùng emoji cũ.
- Thêm món mới: thêm một bảng `do10` (đủ 15 ô, thiếu thì vẽ thừa) rồi cắt lại.

## Ô chiêu từ tấm chung
- `Ảnh chung/icon_tuong/i1…i7.png` là bảy tấm 5 × 3 ô của nhiều tướng, ô nào của ai khai ở `CHUNG` trong `tools/anh.py` (`tướng:kieu`, hoặc `tướng:kieu:dạng` khi ô đổi hình theo dạng), đè lên ô cũ cùng tên. Có `splash.png` thì được ưu tiên hơn `splash.jpg`; muốn quay về tấm cũ của người dùng (Augustus) thì đổi tên tệp `.png` rồi chạy `python tools/anh.py augustus`.

## Vẽ ảnh cho tướng mới (đã dùng cho bảy tướng, 28/12/2026)
- **Chọn khoảnh khắc trước khi vẽ splash.** Học từ splash của các game khác: một việc nhỏ mà chỉ nhân vật đó mới làm, một nguồn sáng, hai ba màu chính, sức mạnh nằm yên phía sau chứ không tung ra. Đã dùng: Lazarus đắp khăn cho bộ xương nhỏ vừa bò khỏi mộ; Arthur rút Excalibur giữa sân lâu đài, dân và hiệp sĩ quỳ quanh (người dùng dặn: **vua của một vương quốc, không sa mạc**); Belphegor ngáp trên ghế, dùng hố đen kéo tách trà lại; Cresia cài mạng che trước gương, trong gương là đêm trăng.
- **Mọi ảnh và ô chiêu phải khớp mẫu 3D** (người dùng nhắc 28/12/2026): đúng màu da, tóc, sừng, áo, giáp vai nằm bên nào, vũ khí nào. Người xuất hiện trong ô chiêu phải là chính tướng đó, vẽ người lớn như splash, không phải một người lạ. Belphegor da tím, sừng sẫm, có mắt thứ ba. Vẽ xong thì đặt cạnh ảnh chụp mẫu (`mau.py`, thêm `"xa":2.6,"cao":1.75` để soi cận mặt) rồi mới gắn vào game.
- Mỗi tấm một cuộc trò chuyện mới, luôn đính kèm hai ảnh và nói rõ ảnh nào để làm gì. Splash: `anh/splash/antony.webp` (chỉ lấy phong cách) và ảnh chụp mẫu 3D (chép mặt, tóc, áo, vũ khí). Avatar: **đừng đính kèm tấm avatar của Antony**, vì áo đen rách, tóc dài, giáo vàng của Antony lẫn sang tướng khác; đính kèm splash hoặc avatar của chính tướng đó cùng ảnh cận mặt mẫu 3D, và viết "cả sáu ô mặc đúng một bộ, bị thương chỉ là bụi, vết xước, rách chính bộ đó". Ô chiêu: một tấm cũ (`i5.png`) để lấy khung, kèm ảnh các tướng sẽ xuất hiện.
- Sai vài chỗ thì nhắn tiếp ngay trong cuộc đó "giữ nguyên tất cả, chỉ đổi…", Gemini sửa đúng chỗ rất tốt.
- Avatar: hàng trên bình tĩnh, hàng dưới nổi giận; từ trái qua là lành, bị thương, sắp gục. Da khác người thường thì viết rõ màu, không thì Gemini vẽ thành da người.
- Splash sai một chỗ nhỏ thì bảo Gemini sửa đúng chỗ đó rồi ghép riêng vùng ấy vào tấm gốc (mặt của Lazarus).
- Lưu vào `Ảnh chung/<id>/splash.png`, `avatar.png`, khai chỗ khuôn mặt ở `MAT` rồi chạy `python tools/anh.py <id>`. Xong thì xem màn VS: khai sai `MAT` là mặt bị cắt mất.

## Chơi mạng: những điều phải giữ
- **Trong `js/sim` không dùng `Math.random` và những hàm toán chưa có trong `CHAC`** (`Math.exp`, `Math.pow`, `Math.log`, `**` với số lẻ…): mỗi trình duyệt ra số lẻ khác nhau là hai máy lệch. `chac.js` đã đè bản riêng lên `Math.sin`, `cos`, `tan`, `atan2`, `asin`, `hypot` nên các hàm này gọi như thường, và nó phải là dòng import đầu tiên. Ngẫu nhiên thì dùng `tr.rnd`. `luat.py mang` có bài bắt lỗi này.
- Phần hình không được gọi `tr.rnd`, không được sửa gì trong trận.
- Người chơi có thể ngồi phe 1. Phần hình **không được coi phe 0 là "mình"**: màu lấy từ `BAN`, `DICH` (đổi theo `datPhe`), hỏi địch bằng `laDich(i)`, màu chữ bằng `mauPhe(i)`; trong `main.js` phe mình là `ta`, đội mình là `doiTa()`.
- Bấm chiêu gửi kèm `lanBam` (mỗi lần bấm một số), để phím còn trên đường không bị tính hai lần. Lệnh huấn luyện viên đi qua `van.raLenh`.
- Ai rớt mạng thì máy đánh thay; nối lại thì tính bù rồi tự cầm lại. Thẻ bị ẩn 3 giây cũng coi như rớt. Hai máy ra khác nhau thì đánh lại hiệp đó.
- Hai người chung đội Võ Đài: mỗi người lo tướng của mình, mỗi người 3 lượt lệnh riêng, người ngồi ghế đầu chọn chiến thuật. Ngồi một mình thì lo luôn đồng đội máy.

## Đấu Tập: thêm tướng mới
- Tướng có dạng khác hoặc phải tích gì đó thì khai `tap: [{ ten, hinh, lam(tr,u) hoặc chieu, dang: u => … }]` trong file tướng. Chiêu cần điều kiện riêng mới bấm được thì thêm vào `DIEU_KIEN` trong `tap.js`. Chạy `tap.py` và `cham.py` (nó bấm cả trong các dạng).
- Địch có ba kiểu: đứng yên, chạy vòng, đánh lại. Hết trận tự dựng lại sau 3,4 giây.

## Mẫu 3D: cách dựng từ đợt 16 (người dùng chê "xấu và vuông", đã dựng lại toàn bộ)
- Thân người đi qua `moNguoi` + `tayChan`, khối thân bằng `khoi(…)` với mỗi hàng `[y, rx, rz, dz, dx]` (không dùng hộp vuông), ống cong bằng `ongCong`. `CHAN_DAI` là chân dài chung, `CO_DAU` cỡ đầu chung, `MAT.lech` chỉnh chỗ đặt mặt.
- **Cầm vũ khí như người thật**, theo ảnh mẫu người dùng gửi và tư liệu kiếm thuật:
  - Súng dài: báng tì vai, nòng ngang mắt, hai tay trên súng, dùng `camSung`. Súng lục cũng đưa lên ngang mắt; Zero cầm hai tay.
  - Kiếm đơn: chuôi ở trước hông, lưỡi chếch lên 30–45°, nối tiếp cẳng tay. **Song đao:** hai chuôi thấp trước hông, hai mũi chụm về phía cổ địch, hoặc một cao cạnh vai một thấp. Giáo: tay sau ở hông, cán ngang.
  - Cổ tay không bao giờ gập ngược. Thêm tướng cầm vũ khí thì soi bằng `mau.py` lúc đứng, chạy, đánh.
- Vệt chém, lóe nòng phải nằm ở đúng đầu vũ khí: đánh dấu mũi bằng `userData`, hình đọc từ đó chứ không đặt số cứng.
- `goc.clone()` dùng chung khối hình: ghi `userData.muon` để không bị xóa bộ nhớ khi đổi trận. Hình nặng làm giật lúc ra chiêu lần đầu thì khai `ham()` để nạp sẵn. Điện thoại tự bớt chi tiết (`NHE`).
- Mẫu nào có splash thì theo splash. Tướng có splash mà chưa có avatar thì `anh.py` ghi `khuyet`, `coAv` cho hình tự chụp từ mẫu 3D thay vào.

## Bẫy khi viết tướng
- Chiêu nào cũng phải gọi `tr.thuChieu(u, g)` ở mọi nhánh kết thúc, kể cả chiêu bấm lại, không thì tướng đứng im (Yamada từng bị ba lần). `thuket.js` bắt lỗi này. `tung` không để 0, dùng 0.01.
- `tn(u)` trả về mảng. `BO.thangDong` là hàm. `mo(v)` phải chịu được mảng chất liệu. `kieu` trong `KEYS` của `anh.py` phải đúng tên hàm chiêu.
- `satThuong(…, { toiDa })` chặn sát thương **sau giáp**, dùng cho các trần 65% tự đếm (Yamada, Cresia). Chiêu `s4` đã có trần chung sẵn.
- `tools/anh.py`, `mota.py` ghi đè tại chỗ vì Windows không cho mở mới file mà máy chủ đang đọc.

## Quy ước tự chọn vì tài liệu chưa nói
- 1 đv = 1 đơn vị 3D. Tầm tính từ tâm người đánh tới mép người bị đánh.
- Mỗi cấp tướng 1 điểm chiêu, máy tự cộng theo `uuTien` trong `data.js` (học đủ 3 chiêu trước). Chiêu cuối lên ở cấp 6, 11, 15.
- Đẩy gần song song với tường thì trượt theo, không tính đập tường.
- Khiên Chắn đỡ cung 150° phía trước, đi chậm 30% khi giơ. Kéo Căng Dây giữ được thêm 2 giây sau khi đầy.
- Đẩy và choáng làm ngắt chiêu đang gồng, trừ Khiên Chắn (không bị đẩy).
- Hủy Kéo Căng Dây giữa chừng: mất mana, hồi chiêu còn một nửa.
- Avatar nộ chỉ sáng khi đang tung hoặc đang hưởng chiêu cuối.
- Vòng lửa: tâm giữa sân, từ giây 60 (Võ Đài 55), khép về bán kính 4 trong 40 giây. Từ giây 90 sát thương +10% mỗi 3 giây. Chiêu bất tử đỡ được lửa cho tới khi hết giờ.
- Nhiều hiệu ứng làm chậm thì lấy cái mạnh nhất, tăng tốc thì cộng dồn.
- Tướng vẽ nhỏ lại 0,86 (`CO_TUONG`), vòng chân và luật giữ nguyên.
- **Đồ và nhánh:** Mưa Băng bán kính 1,5; khiên Bất Khuất 4 giây; Bộ Pháp chạy lùi 12→24%; phép bổ trợ chỉ chọn trước hiệp 1; biểu tượng đồ tạm dùng emoji. Phím: Space phép, 1 trang bị, 1 2 3 mệnh lệnh khi làm huấn luyện viên.
- **Sân vực:** 5 giây đầu có rào sáng. Đi bộ thì dừng ở mép, chỉ bị đẩy mới rớt. Đang bay ra ngoài vẫn dùng được Tốc Biến, Neo. Bất tử rớt vẫn chết. Từ giây 60 rìa vỡ mỗi 6,5 giây (`voCo`), ai đứng trên mảng vỡ mất 15% máu và bị hất vào trong.
- **Thùng nổ, cổng đi liền (`cong`), ngọc phù, tường nứt:** không sân nào đặt nữa, luật vẫn chạy nếu đặt lại. Lò xo là bệ bật cũ (`may`).
- **Nguy hiểm của sân** là đặc trưng, số ở `RG` trong `riengso.js`, sát thương đều là phép.
- Sân ngẫu nhiên: bạn cấm một, máy cấm một, bốc trong số còn lại.
- Bấm chiêu lúc đang vung đòn thường thì lệnh được giữ, vung xong ra ngay.
- Tên đánh thường đuổi theo mục tiêu nhưng bị cột chặn.
- **DOT_2:** Theron S2 dừng ở mép vực, S4 bán kính 3,4. Florian: trong S4 Đâm Lao hồi 0,9 giây; đỡ trúng ở S3 chỉ phản khi địch trong 4 đv. Gideon S4 lõi 3, rìa 5 (tài liệu 6); Trói Đinh là +0,4 giây trói. Koda bám được tường, cột và mép vực; Thú Tính cho đi xuyên người. Borg: cọc võ đài rơi ra ngoài sân thì dựng sát mép. Death S3 không hút, trừ nhánh Xoáy Hồn.
- **DOT_3:** Ariston **Lan Tỏa** = địch trong khoảng 3 đv chịu sát thương phép bằng 50% lượng hồi của Lời Nguyện. Boran +8 Nộ mỗi chiêu trúng, +3 mỗi nhịp Cuồng Phong, tụt 14 mỗi giây khi rảnh. Wukong lái được chỗ đáp. Tsukiyo: chiêu Kỹ Thuật có thêm tỉ lệ SMVL, máy tự chọn nhẫn đạo theo đối thủ.
- **DOT_4:** Zero: Băng Đạn Nổ, đạn trượt mà rơi trong 1,5 đv vẫn ăn 50%; Đạn Chùm bắn nhanh gấp đôi, mỗi viên +30%, tầm 5; Ám Sát hiện cách lưng 2,4 đv. **Raven: theo thiết kế mới người dùng gửi 25/12/2026 (hai khẩu súng, một con quạ), không theo `DOT_4.md` mục 3 nữa.** Tự chọn: Súng Trường nhịp gốc 0,8, +2,5% mỗi cấp; Xả Đạn không tốn băng; quạ mổ phát đầu trễ thêm 0,5 giây; khói đặt giữa đường lăn; quạ phụ lao tính là sát thương chiêu cuối. Percy: Trận Địa là trạng thái, vẫn dùng được S2 S3 S4; nỏ nhanh theo tốc đánh; móc 40% + đạp 60% sát thương; Xuyên Phá = bỏ qua 30% giáp. Raven: trong Màn Đêm địch chỉ thấy 4,6 đv. Vector: Xuyên Hoàn Hảo = laser qua cột còn 60%. Jack: ổ đầu tiên cũng gieo; Cò Quay đếm cả đạn Quạt Cò. Clint: nhịp bắn cố định khoảng 0,5 giây, % tốc đánh từ đồ đổi thành SMVL.
- **Bóng tối của Raven:** lớp phủ `#dem` nằm ngay trên `#canh`, dưới giao diện. Người chơi bị che thì chỉ còn quầng sáng quanh tướng mình; ngồi xem thì chỉ tối nhẹ.
- **DOT_5:** Alice: mốc Náo Nhiệt 15 và 25, chỉ S3 ở mức 50 mới tiêu; tối đa 2 bóng (3 với Phân Thân). Mirage: Náo Nhiệt là tài nguyên (đầu trận 60, hồi 6); S4 đổi lại mỗi 4 giây. Luca đổi hẳn thân phận: giữ chỉ số, bộ chiêu là của địch, chiêu cuối khóa trừ nhánh Đạo Diễn (một lần, 60%); mặc áo thiếu nữ thì không có Ô Uế. Dahlia cướp được mọi vật có máu của địch, không có thì ra rối bóng. Joker: bốn chất khoảng 23%, 🃏 8%; Trộm Vặt +150 vàng mỗi hiệp. Kip: 3 Điểm Hư Không dùng chỗ thanh mana. Máy bị bóng lừa: Dễ 70%, Vừa 45%, Khó 20%.
- **DOT_6:** Phong: Thước Gió dùng chỗ thanh mana; ngủ là choáng, trúng đòn thì tỉnh. Caelus: tua lại 3 giây; ngắm vào địch thì tua địch, không thì tua mình. Olivia: Hy Sinh làm lại cho trận 1 đấu 1 (dưới 25% máu thì hồi 10%, +15% sát thương 8 giây). Lyra: vòng xoáy không thêm sát thương; Nước Mắt một lần mỗi trận.
- **Olivia S1 (người dùng thiết kế lại 25/12/2026, thay bản trong DOT_6):** chạm nhanh ném chuỗi hạt: trúng địch thì trói, trúng đồng đội thì nối dây 5 giây (cả hai tăng giáp, kháng phép và hồi máu liên tục, xa quá 11 đv thì đứt). Giữ rồi thả đặt **Thánh Cầu**: địch lại gần thì khóa mọi địch trong vòng, 0,5 giây sau phóng xích kéo về, choáng rồi làm chậm; đồng đội trong vòng rộng hơn bấm **Liên Kết** để được kéo về cầu, nhận giáp và hồi một phần máu đã mất. Ô trang bị kích hoạt biến thành nút Liên Kết (phím 1) khi có dây hoặc cầu; cả Olivia lẫn đồng đội đều bấm được, người lướt luôn là đồng đội. Solo: trúng địch thì chính Olivia được song giáp và nửa lượng hồi 3 giây, cầu dùng cho mình được 60%. **Trong Võ Đài mọi khiên, máu, giáp của Olivia chia cho hai người, mỗi người 35%** (`CHIA` trong `olivia.js`; trước là 60%): để nguyên thì cả hai cùng nhận đủ, đội có Olivia thắng gần 80%.
- **THAY_DOI_1 (26/12/2026), chỗ tự chọn hoặc làm khác:**
  - Regina: khiên và hồi máu còn 60% trong Solo (không thì một hiệp kéo quá lâu), 45% trong Võ Đài vì cho cả hai người; ở Võ Đài giảm sát thương của S3 còn 75%, Bất Diệt dựng dậy với 18% máu (Solo 30%). Sniper: bỏ các phần thưởng cũ không còn trong tài liệu.
  - Lôi Minh: Vạn Thương Quy Tông = một vòng 60% × (1 + 0,5 × số thương về thêm, tối đa 3 cây); Lôi Tốc chạy xong thì phải bước ra xa mới nhặt được thương; Thu Hồi Khẩn không tốn thương; S2 dừng sớm khi đã tới sát địch.
  - Chrono: vào hiệp cầm Neo; viên thứ hai của Neo không kích đồ; choáng trong Liên Hoa thì mất đợt đạn đó; máy chọn Liên Hoa của Chrono khi địch đánh gần, đứng sát hoặc gần vực.
  - Alice: nút Skill 4 luôn hiện sẵn tiết mục sắp diễn, chọn trước ở tab Nhánh lúc chuẩn bị. Hộp chỉ sập với đòn thường và chiêu đánh tới của tướng, không tính vùng, cháy, vật triệu hồi. Người miễn khống chế đánh hộp thì vẫn đau nhưng không bị đổi chỗ, đẩy, choáng. Trên thanh Náo Nhiệt vượt 100 có vạch thứ hai.
  - Luca: chiêu mượn không tốn mana, tài nguyên riêng luôn đủ; giữ đòn thường, tầm và giáp của Luca; đổi chỗ mà nạn nhân đang miễn khống chế thì chưa mất lượt; nạn nhân chết vẫn giữ vai; hồi S4 tính từ lúc hết vai.
  - **Tạo hình Luca (người dùng gửi hai ảnh mẫu 26/12/2026):** Luca là **con trai**, kiểu ảo thuật gia **đào hoa, áo đỏ**: áo khoác dài đỏ cổ đứng, sơ mi đen, mũ chóp cài hồng, ghim cánh vàng, gậy trắng bịt bạc, bồ câu trên vai. Lúc tạo dáng S2 thì ngả mũ che nửa mặt, thắng thì cúi chào rồi nháy mắt. Màu của Luca đổi từ hồng `#ff4a7a` sang đỏ `#ff3b4e`. Nơ hồng trên đầu lúc cải trang giữ như tài liệu.
  - Đồ: Gương Trả Lễ chỉ xả khi đã tích từ 20. Đồng Hồ Ân Huệ tự chọn người yếu máu hơn trong 7 đv. Vương Miện Tràn Đầy không tính tự hồi và hút máu. Búa Nghiền Giáp cùng nhóm `phaGiap` với Rìu Đồ Tể.
- **DOT_7:** Aria: đàn sai nốt thì "lạc điệu"; cưỡi Oktava 4 giây thì Oktava chịu đòn thay. Victoria: ba thế dùng chung hồi chiêu theo ô. Chrono: hai băng đạn thật 6/14; Vòng Lặp một lần mỗi trận. Galo: trả chiêu bằng 3% máu hiện có; hóa thú 12 giây. Hakari: Vô Tận cộng tối đa 3 giây.
- **DOT_14 (sáu thiếu nữ phép thuật, thay DOT_8):**
  - Bỏ Bẻ Ngọc và Tiếng Thét. Ngọc đầy Ô Uế thì hóa phù thủy, bốn chiêu W1–W4 và WP thay cho S1–S4. `u.nho.loaiN` là `pt` (phù thủy), `sao` (dạng ⭐ của Mira, Seren) hoặc `song` (Song Tấu của Rinne); mẫu 3D đổi theo `u.dang`. **Được hóa từ trước cấp 6, chỉ W4 còn khóa** (tài liệu mới đè yêu cầu cũ "chưa học chiêu cuối thì không hóa được").
  - **Hai cây tiến hóa**: nhánh ghi ở mốc 106, 109, 112 là cây phù thủy; 206, 209, 212 là cây dạng ⭐, thay cây phù thủy khi đã chọn nhánh ⭐ ở cấp 3 (`saoId`, `cayHai`, `so.moCay(b, mốc)`). Mốc % 100 là cấp mở. Tên cây ở `MA[id].tenCay`.
  - Mira: bỏ Nụ Sao; phù thủy vẽ cao khoảng 3,2 đv (tài liệu 5) cho vừa khung hình. Hạt nhặt lúc ở dạng ⭐ thì thêm 1 giây.
  - Seren: giữ mũ kê-pi; W2 60→160 +30%; bom của Kho Vũ Khí mỗi quả một nửa; "Đêm Không Sáng" trúng ai trong bán kính + 1,5 lúc hết đêm.
  - Rinne: hiệp sĩ Song Tấu là đồng đội tự đánh, thanh Ô Uế đứng yên khi hiệp sĩ còn sống; chưa có nhánh Kiếm Sắc thì Rút Kiếm cắm kiếm đánh dấu khi trúng.
  - Aurelia: W1 cháy 12% mỗi giây, W2 +15% SMPT, tách trà thứ hai trở đi của Mời Mãi còn 50% trên cùng một người.
  - Kurena: W2 +30% SMVL; lửa của W4 đau bằng Vệt Lửa. Bỏ mặt nạ cáo, đèn lồng ở hông: giờ là thợ săn áo khoác da đỏ.
  - Mochi thành tướng hỗ trợ. **Phù thủy giữ đầu bánh su và thân macaron của game**, không theo "mặt búp bê trắng, thân tím chấm bi" trong tài liệu vì quá giống phim gốc. W3 làm chậm 20% trong 0,8 giây và phủ khiên lên chính con rắn khi không có bạn; Bánh Khổng Lồ hết giờ tự lăn, bấm lại thì lăn sớm. Ai đang được Mochi buff thì có nốt nhạc hồng bay quanh vũ khí.
- **DOT_13 (Aurelion, tên cũ là Antony, và Cassia):** thêm vai trò thứ mười một `dauHH` (đấu sĩ hỗn hợp) cho Antony; thưởng cộng dồn của Antony giảm còn `1,2 + 0,12 × cấp`. Mục "móc" của hai tướng nằm ngay đầu file `antony.js`, `cassia.js`.
- **DOT_9:** Dracula: giá máu tính theo máu hiện có, dưới 3% thì không ra chiêu; hút máu và sát thương cao hơn tài liệu. Batter: bóng địch phản về không đỡ được thì ăn 50%. Tesla: lưới điện là vùng trong tam giác cột. Lôi Minh: dưới 3 giáo thì S3 cắm thêm, đủ 3 mới thu; Trời Phạt là trúng S4 (tài liệu ghi hạ gục). Rannata: vào trận có 100 than, tàu vào từ đầu ray gần địch. July: 3 trong 8 làn cắt qua địch.
- **DOT_10:** Sniper: phải đứng yên mới bám, mép vực không tính là chỗ bám; Dấu Cộng là tường thật hình chữ X, đạn của Sniper đi xuyên; bị ngắt khi ngắm thì hoàn nửa hồi chiêu. Aurum: đủ nguyên tố mà lấy thêm thì đẩy cái cũ nhất ra. Classic: S3 xì hơi có gây sát thương (tài liệu không ghi), bấm lại để xì sớm.
- **DOT_11:** Helsa: Ấn Lây trong Solo = dấu nổ đau hơn 20% (không có ai để lan); Săn Đêm không bật lúc đang bị lộ, choáng, gồng chiêu. Gorm: sát thương của Răng và Nhai tính lúc phun ra; nuốt toàn đạn hay đồ vật thì nhổ trả một cục nhầy (60% sát thương, đẩy 1,5); ngậm tối đa 1,2 giây rồi tự phun, có mũi tên báo hướng 0,3 giây; không nuốt được người miễn khống chế, Khăn Thủy Ngân hoặc làm Gorm choáng thì thoát ra. Regina: Hồi Sức bấm được cả khi choáng; có nhánh Phong Hậu thì máy không tự bấm S4; Cờ Hiệu 30 giáp; hồi sinh mất 0,35 giây; hai khiên Bảo Hộ nổ trúng cùng người thì cái sau còn 50%; S3 ngắm hướng có cả cờ lẫn địch thì lao vào địch. **Số của Regina khác tài liệu** vì bản đúng số đánh một hiệp mất 100 giây: trong Solo hồi 6% sát thương gây ra (tài liệu 12%), giáp cạnh cờ ×0,4 (tài liệu ×1,5), giảm sát thương ở S3 còn 60%, khiên S1 50→130 +3% máu, S2 hồi 8→13%, đổi lại SMVL và nổ S1 cao hơn; máy Solo mua đồ gây sát thương.
- **Helsa, bổ sung người dùng yêu cầu 26/12/2026** (không có trong `DOT_11.md`; số người dùng cho: khóa 10 giây, trần 25%, Diệt Quỷ 50% và 25% máu; phần còn lại tự chọn, nằm ở `CAT`, `KHOA`, `DIET` trong `helsa.js`):
  - Còn Dấu Tà Ma trên người: −30% hồi máu và giáp ảo mới. Trúng Phán Quyết hoặc dấu nổ: −45% trong 4 giây. Trong Không Khoan Nhượng thành −45% và −60%.
  - Mỗi lần trúng chiêu (S1, S2, dấu nổ) **khóa 7% máu tối đa 10 giây**, trong chiêu cuối là 12%, cộng dồn tới 25%, trúng lại thì tính giờ lại. Khóa **không trừ máu đang có**: phần bị khóa mà mất rồi thì không hồi lên lại được. Hồi máu bị khóa chặn không tính là hồi dư.
  - Nội tại **Diệt Quỷ**, tự chạy với mọi địch còn sống: dưới 50% máu khóa 10% và −10% hồi máu, giáp ảo; dưới 25% khóa 30% và −25%. **Cộng thẳng vào các nguồn khác và vượt được trần 60%** (cao nhất 85%, khóa cao nhất 55%).
  - Máy cầm Helsa không mua đồ giảm hồi máu vì đồ không cộng với chiêu, chỉ lấy mức cao nhất.
- **Hạt Thanh Tẩy của sáu thiếu nữ (đợt 16):** người dùng chê nhặt hạt "rất tệ và tự hủy", nên giờ nhặt lúc nào cũng lời. Lại gần 2 đv là hạt tự bay vào tay; mỗi hạt hồi 6% máu tối đa +12% máu đã mất, bớt 1,5 giây S1–S3, chạy nhanh 20% trong 2 giây và cho một tầng **Tịnh Quang** (+3% sát thương mỗi tầng, tối đa 5). Hóa phù thủy thì mỗi tầng hồi thêm 4% máu; phù thủy nhặt hạt thì ngừng mất máu 4 giây. Địch giẫm vỡ hạt thì thiếu nữ được +10 Ô Uế. Số ở `HOA` trong `ngoc.js`.
- **Victoria:** súng trường (AR) bắn loạt 5 viên mỗi lần đánh thường.
- **Đổi tên (đợt 16):** bộ chiêu Antony cũ (sáu vũ khí, DOT_13, DOT_15) giờ là **Aurelion**, tội đồ kiêu ngạo. **Antony** là tướng mới: lịch thiệp, gọn gàng, áo đuôi tôm đen, giáo vàng. Gorm và Aurelion có Dấu Đại Tội.
- **DOT_16, chỗ tự chọn hoặc làm khác:**
  - **Yamada S3 theo lời người dùng, không theo tài liệu:** địch ở trong vùng thì bị chém nhẹ liên tục mỗi 0,4 giây. Nhát cực mạnh: vừa bước vào, rồi tự lặp mỗi 3 giây; lướt thì ăn thêm một nhát và bị ngắt lướt; chạy nhiều trong vùng ăn thêm, tối đa 2 lần.
  - **Euclid S4 theo lời người dùng:** kéo địch sang đấu trường riêng (`coi.js`), người ngoài chỉ thấy cái hộp nhỏ. Báo trước 0,8 giây, chỉ bắt người gần nhất trong 5 đv, hụt thì trả nửa hồi. S1 kéo dài 12 / 14 / 16 / 18 / 20 giây (tài liệu 8), Tam Trảm trúng +2 giây, cộng tối đa 6; đứng ngoài thì tan nhanh gấp rưỡi. Cấp 6 có nhánh thứ tư **Hộp Kín**: 5 giây đầu địch không ra khỏi vùng được.
  - Kestrel: đang ngắm thì đứng yên; diều hâu lao từ chỗ Kestrel theo hướng ngắm, lao xong thì tắt Mắt Săn; tầm tối đa 10.
  - Zafir: tàng hình tối đa 8 giây rồi phải gây sát thương mới tàng hình lại; Vồ Mồi từ sau lưng +25% cả đòn; hạ bằng cú cắn +3 Nanh; ngưỡng kết liễu tối đa 20%; cắn quá xa thì được bấm lại, bị ngắt thì trả nửa hồi; S1 quạt 115°.
  - Hệ số cân bằng của chín tướng chỉ đặt thô bằng vài chục trận.
  - Hai món tự thiết kế: Lõi Linh Hải, Giáp Suối Nguồn (cho tướng dùng nhiều mana). Mana hồi theo % mana tối đa (`manaHoiPt`).
- **Móc luật thêm ở đợt 16:** `u.kPhep`/`tr.voPhep` là Khiên Phép chặn trọn một lần ra chiêu; `u.loc`, `u.chiChieu` can vào chí mạng (Pactum); `u.vanRui` làm kẹt chiêu kế; `u.neDan` né đạn; `d.loRo` thấy qua mọi thứ; `heMana`, `manaTram`, `traMana` cho tướng sống bằng mana; `u.vuot` đi qua vực; mỗi bậc nhánh có thể có 4 lựa chọn.
- **Bốn tướng đợt 16 làm lại theo lời người dùng (28/12/2026), đè lên `DOT_16.md`:**
  - **Antony** (cảm giác vua ném kho báu vũ khí): giáo trúng người hoặc hết đường thì tan thành **vũng vàng**, các vũng gần nhau tự nối và lan ra như nước (`bienVangA` lo hết: chậm, bỏng, phun giáo). Giáo không xuyên nữa. S1 bay thẳng, tụ về một điểm; nhiều hơn 6 cây thì gom thành quả cầu giáo sau lưng rồi bắn liên tiếp mỗi 0,08 giây, còn 8 cây thì phóng một lần. Đánh thường ném nhiều cây cùng lúc theo số giáo đang có. S2 đẩy khối vàng tới trước 6 đv, mọi vũng phun giáo lên, vũng ở gần trả mana. S3 là **Khối Hoàng Kim** (`khoiVangA`): chặn đường, chặn đạn, hết giờ thì chảy thành vũng.
  - **Antony, sửa tiếp (28/12/2026):** quả cầu giáo là khối vàng **trơn bóng**, không phải cầu gai; sau lưng luôn có tối đa **12 cây giáo quay quanh người**, số cây theo số giáo đang có.
  - **Bạch Diệp:** đánh thường phóng thêm kiếm bay từ sau lưng, một kiếm mỗi 4 tầng nội tại, tối đa 5.
  - **Livor:** Ăn Mòn đốt chậm lại (0,3% mỗi giây) nhưng chiêu đau hơn; hệ số cân bằng 1,04, chưa đo.
  - **Yamada:** trong lúc bật S3 thì đứng yên, chém nhẹ mỗi 0,3 giây; nhánh **Bước Theo** cho đi với nửa tốc độ; dùng S2 giữa chừng thì dời vùng theo.
- **DOT_17 (Lazarus, Arthur, Belphegor), chỗ tự chọn hoặc làm khác:**
  - **Lazarus S1 theo lời người dùng, đè lên tài liệu:** Tay Mộ trói 0,6 giây ngay từ đầu. Bản nâng cấp (Nghĩa Địa, đủ 10 Vong) là nắm đấm xương thoi lên hất tung 0,5 giây; cuối đường bàn tay khổng lồ tóm người trong 1,5 đv rồi lôi về giữa đường, trói 0,7 giây.
  - **Belphegor theo lời người dùng:** Hút chỉ lôi địch về cách mình 3,6 đv (`XA_HUT`; tài liệu là 1 đv), ai đã ở gần hơn thì không bị dời; choáng 0,7 giây (tài liệu 0,5) để Ép rơi trúng. Người dùng thấy yếu nên hồi S1 8→5,5, S2 8→5 giây và hệ số cân bằng 1,1 máu, 1,18 sát thương, **chưa đo**.
  - Lazarus S4: lên xác địch là Nô Lệ, lên xác bạn là Tàn Hồn, Solo thì gọi Tử Ảnh của chính địch. Tử Ảnh vẫn có nội tại của tướng đó (bỏ đi thì nhiều tướng đánh sai). Khách không tính vào thắng thua.
  - Arthur: rút kiếm bằng phím chiêu phụ khi đứng cạnh đá (`cham.py` báo "rutKiemA không ra" là vì vậy); chỗ đặt đá tự tìm theo từng sân (`choDa`). Bàn Tròn chặn luôn phần tăng tạm thời từ đồ của địch.
  - Belphegor: Hố Trắng, mọi lần đẩy cộng lại không quá 4,5 đv; Khỏi Cần Đảo cho mặt kia đi kèm 35% sát thương, không khống chế, không đẩy.
  - Máy cầm Belphegor tung theo thứ tự Hút, Ép, rồi mới Ném Đá: Ép rơi trúng ngay sau Hút 29 lần trong 16 trận thử (thứ tự cũ là 9).
- **Móc luật thêm ở DOT_17:** `tr.goiBong(chủ, o)` thêm tướng giữa trận; `u.khach` (`that(u)` là tướng thật), `u.trong` là chỗ giữ số bên, `tr.soGoc` là số tướng lúc đầu, `tr.nhieu` bật thì mỗi người tự chọn mục tiêu kể cả Solo. **Phần hình duyệt `tran.tuong` thì phải cắt tới `soGoc` hoặc xử được khách.** `u.tanHon` là bạn chết đứng dậy, máu tự cháy. `u.gucLuc`, `d.biTu[bên]` là lúc gục, lần cuối trúng đòn của ai. Vật cản có `khongDap` thì không tính đập tường. `y.keo` chỉ đúng ở khung vừa bấm. Nét mặt `buonNgu`, `ngap`, `ngu`. Ô chiêu đổi hình theo dạng: khai `icon` là `kieu:dạng`. Nút Đấu Tập của chiêu tức thì phải dùng `lam`, không dùng `chieu` (ép chiêu sẽ bấm lại liên tục).
- **LAM_LAI, DOT_18 và các lời nhắn 29/12/2026, chỗ tự chọn hoặc làm khác:**
  - **Sân luân phiên** (`xepSan` trong `data.js`): Solo và Võ Đài mỗi hiệp một sân, đi hết lượt mới lặp; chọn sân ở sảnh chỉ là sân mở màn.
  - **Tàng hình:** tung chiêu lúc đang ẩn mà không trúng tướng địch nào thì vẫn ẩn (`u.anC` nhớ chiêu nào ra trong lúc ẩn, `trungAn(u, k)` lộ mình khi trúng). Đánh thường thì lộ như cũ. Chiêu có `giuTang` không đổi.
  - **Florian:** giữ nguyên nhịp múa (phá ấn xong lao lại ngay, bớt 0,5 giây S1–S4). Tứ Ấn hồi gấp đôi; phá đủ bốn ấn ngoài Vũ Điệu thì chỉ trả 50% hồi chiêu, trong Vũ Điệu thì trả hết. S4 rút đa tu thành một đường lao, trúng mới vào Vũ Điệu. **Đừng làm mất nhịp múa.**
  - Zafir đứng yên 1,6 giây là ẩn. Euclid hút máu 8/16/28%, trong S4 mạnh hơn. Pactum S4 là kho báu Mammon và hóa quỷ. Yamada S4 là lồng kiếm chặn đường ra.
  - Elara: Phong Thái Tinh Linh né trọn một đòn (không né chiêu có khống chế; tắt khi `khongCan: true`); Nhắm Chuẩn đánh thường tới người đang nhắm ở mọi khoảng cách. Valerius bất tử thì không mất máu, số hiện màu xám. Cassia S4 có Máu Xám. Boran đủ Nộ thì bớt khống chế (`u.giamKC`).
  - **Roxie:** Hộp Kim nâng cấp T-Zero; Tự Hủy chỉ bấm bằng chiêu phụ; tia vệ tinh báo trước 1,2 giây rồi quét 0,75 giây. Mọi máy móc phải ra **kim loại nặng**, không được bóng như nhựa.
  - **Số 7 lấy tinh thần "sát thủ lưỡi kéo" theo lời người dùng**, khác tài liệu: Kéo có Ngự Kéo, Không Thấy Ta, Tách Đôi; Ma Đao có Xích Đao, Gió Tanh, Bầy Én Thép; chiêu cuối Vạn Nhận Quy Tông rồi Nhất Cuối. Tóc, áo, kéo là của riêng game, không chép nhân vật truyện.
  - Hoảng Sợ (Grimm) là khống chế cứng: chạy xa kẻ gây sợ, dừng ở mép vực.
- **Móc luật thêm ở đợt này:** `tr.hoangSo(u, d, giây)` (`d.hoangS`); `tr.heKC(u)` là phần thời gian khống chế còn lại; `neDanh(tr,u,tu)` trả `true` là né đòn thường, `ne(tr,u,tu)` gọi khi vừa né; `boKhien` đánh xuyên khiên; `u.moMat` đánh trượt nửa số đòn; `vet(tr,u,d)` là đường chạy riêng của máy; `u.anHinh` giấu mẫu 3D; `g.coNgam`, `g.coKeo` cho biết người chơi có kéo ngắm không; `u.noMau.yen()`, `tiMau(u)` (tỉ lệ máu kể cả Máu Xám). `tan` của vật chỉ chạy khi hết `song`, không chạy khi `buoc` đặt `v.het`. Tăng tốc đẩy mỗi bước thì để `t: 0.01`, để 0,05 là cộng dồn ba lần (Cresia, Kestrel, Zafir đang như vậy, giữ nguyên).
- **Móc hình thêm:** `thep.js` là bộ đồ nghề kim loại (tấm thép, đinh, ống, khớp); `doSang` với `sang` từ 1,04 tới dưới 1,5 là chất kim loại; `somDang` dựng sẵn mẫu của dạng khác để không giật; `B.quay`, `tien` cho động tác xoay, động tác theo tiến độ; bóng vẽ riêng thì khai khóa trong `ANH` rồi mới ghi vào `bong`; `ap()` trong `rig.js` tự gỡ vòng xoay đủ 360°.
- **DOT_12:**
  - Khan: Nộ khi trúng đòn cộng tối đa 10 lần mỗi giây; hết Viêm Hình là hủy luôn chiêu lửa đang tung dở và mất các nhát xoay còn lại.
  - Yuki: lộn vòng ở S3 giữ kéo dài 1,6 giây; Suy Yếu do Băng Long không làm yếu chính mũi tên vừa bắn; đường băng trên sàn chỉ để ngắm.
  - Lan: Ứng Biến ném địch bay tới **chỗ địch sắp đứng**, có vòng báo (bán kính TTT 2,5, còn lại 1,6 hoặc 1,4) nên né được. Song Rễ mọc cách địch 1,8 đv rồi mới bò. Cây Bắn chỉ hồi cho bạn dưới 60% máu và yếu hơn địch. Cổ Thụ hồi mỗi 0,5 giây. Chiêu cuối khép lại thì hồi cho phe mình 40% con số sát thương. **Bùa đặt lên bạn hồi máu và tạo khiên mạnh hơn 40% so với đặt lên mình** (`choBanBe`, tài liệu không có): thiếu nó thì Lan chỉ thắng 39% trong Võ Đài. Vùng Yên tính cả Lan. TKS miễn khống chế hoàn toàn 1,5 giây. Chạm nhanh thì tự chọn: hồi, TKS, SSS cho người yếu máu nhất, TTS cho bạn (Solo thì cho mình); kéo thì lấy người gần chỗ ngắm nhất.
- **Vai trò và Đòn Phép:** Vector, Seren, Death, Dracula, Galo chuyển hẳn sang hệ phép nên nâng sát thương gốc. Đòn Phép không tính khi đánh vào đồ vật. Dracula ×1,3 kéo dài 1,5 giây sau khi nhả (đang bám thì không đánh thường được). Hút máu phép tối đa 25%.
- **Đồ mới:** sát thương gánh hộ (Dây Đồng Tâm, Regina) là sát thương chuẩn sau giáp và không bao giờ giết người gánh; đồ giữ mạng vô dụng khi rớt vực; Lư Hương và Chén Thánh không tính hút máu, tự hồi (cờ `im`). Máy trong Võ Đài biết trước đối thủ khi mua đồ.
- **Tuyệt vọng:** máu càng thấp Ô Uế dâng càng nhanh. Số hiện tại theo DOT_14, ở `HOA` trong `ngoc.js`.
- **Yêu cầu sau khi chơi thử (25/12/2026):** Diệp Thanh Phong là **con gái**. Florian có nội tại **Kiếm Vũ** (kiểu Fiora): mỗi 5 giây đòn thường lao tới địch, đáp đúng phía có ấn; phá ấn thì lao lại ngay, bớt 0,5 giây hồi mọi chiêu; vài giây tự lộ một ấn lẻ. Aria có **Nốt Âm**: 2 nốt, +1 mỗi điểm chiêu cuối, mỗi nốt hồi riêng 20 giây, dùng chiêu cơ bản thì làm mới ngay chiêu đó. Kazuki tích S1 và S2 ba lần.
- **Nối chiêu:** chiêu vừa ra xong thì 0,05 giây sau bấm tiếp được (`daRa`, `LUAT.noiSau`), đánh gần thì vừa vung vừa bước tới. `liLuc: true` trong chiêu = đang gồng không bị ngắt (Chiến Thần Bất Tử của Valerius, Tiếng Thét).
- **Địa hình** (người dùng xin thêm, số tự chọn ở `DH` trong `diahinh.js`): tường nứt chịu 3 chiêu, đập người vào thì sập ngay và đau gấp rưỡi. Tường thấp chắn chân, không chắn đạn, lướt thì nhảy qua. Thùng nổ cháy ngòi 0,45 giây rồi nổ bán kính 2,2, trúng cả người bắn, 14 giây mọc lại; máy chỉ bắn thùng khi địch đứng cạnh. Cổng dịch chuyển hồi 3,5 giây mỗi người, đạn cũng chui được. Ngọc phù từ giây 8, xoay vòng Cuồng Nộ +15% sát thương, Thần Tốc +25% tốc chạy, Hộ Thể. **Mê Cung Nguyệt Thạch** là sân tự thêm.
- **Võ Đài:** hòa thì mỗi đội mất một nửa; Ấn giữ 2 giây, mở lại sau 12 giây; hoa mọc lại sau 15 giây, vướng cột thì hai bông dời 2,4 đv về hai phía ngược nhau (trước 29/12/2026 cả hai cùng dời sang phải, phe bên phải được lợi ở Đền Sấm Sét và Miệng Hỏa Sơn); sân phóng to 30/22 lần. Bụi rậm: đứng trong bụi thì địch chỉ thấy khi vào cùng bụi, tới gần 2,2 đv, hoặc trong 1 giây sau khi bạn ra đòn hay trúng đòn.
- **AI đội Võ Đài** (theo `AI_VO_DAI.md`), chỗ tự chọn hoặc làm khác:
  - Bạn ngã thì **chạy thẳng tới vòng và đứng ở mép phía địch**, không "kéo địch ra xa rồi mới cứu" như tài liệu: đo thấy kéo ra thì gần như không bao giờ cứu được (4/287).
  - Địch đứng trong vòng thì tiến độ cứu dừng, vòng hồn vẫn tàn dần với nửa tốc độ. Người cứu bị choáng thì tạm dừng, bị đẩy ra khỏi vòng thì tiến độ tụt 1,5 giây mỗi giây.
  - **Chống khóa cứng** (`khoaCung` trong `sandoi.js`): bị khống chế liền 3 giây trong 5 giây thì miễn khống chế 2 giây.
  - Lệnh đội: Đánh nó, Cùng rút, Tung chiêu cuối, Bảo vệ. 5 lượt mỗi vòng, cách nhau 5 giây. Huấn luyện viên bấm 1 2 3 4, tự chơi bấm Z X V B, điện thoại thì chạm nút rồi chạm tướng. Chọn chiến thuật ở tab "Chiến thuật đội" lúc chuẩn bị.
  - `phoiHop: [a, b]` của `TranDau` chỉ dùng để đo: `false` là ai lo thân nấy (không thưởng chung mục tiêu, không cứu), `'cu'` là máy đợt 13.
  - Phần chơi mạng trong tài liệu để dành cho đợt 14.
- **Màn hình điện thoại (học Liên Quân, 25/12/2026):**
  - Camera (`camKhoa` trong `main.js`) khóa vào tướng của mình, **cả trên máy tính** từ khi sân rộng ra, độ xa cố định (`KHUNG`: Gần 16,6, Vừa 18,9, Xa 21,6; Võ Đài xa thêm 10%), ngả về phía địch một phần, chỉ lùi thêm tối đa 20% khi địch sắp ra khỏi khung. Chọn ở Cài đặt, mục "Góc nhìn điện thoại". Ngồi xem, huấn luyện viên, lúc kết thúc và máy tính vẫn dùng khung ôm cả hai người.
  - Địch ở ngoài khung thì có ảnh tròn ở mép màn chỉ hướng (`veMep` trong `giaodien.js`).
  - **Cụm nút (người dùng gửi ảnh, 28/12/2026): càng ít che sân càng tốt.** Bảng `CHO` trong `tuychinh.js`: vòng trong là bốn chiêu ôm sát nút đánh (74 điểm), vòng ngoài là nút phụ, mỗi nút nằm ở kẽ giữa hai chiêu, cách chúng 8–9 điểm (gần nhưng không dính, vì lần trước bị chê dính). **Không ghi tên chiêu dưới nút.** Cả cụm nằm gọn trong 223×222 điểm, màn dọc dùng chung một cách xếp. Cần chạy nhỏ và mờ, chạm vào mới rõ. Nút lệnh huấn luyện viên một hàng thấp.
  - Trên cùng chỉ có đồng hồ và tỉ số hiệp, nút dừng ở góc phải trên, thanh máu trên đầu có huy hiệu cấp.
  - Vùng ✕ hủy phải cách tâm mọi nút chiêu ít nhất 55 điểm, không thì kéo ngắm về phía đó là bị hủy. Dời nút nào cũng chạy lại `cham.py`, nó tự báo "SÁT NÚT HỦY".
  - Cỡ nút theo biến `--u`, khai ở cả `body.cham` và `#cham`. Màn dọc: nút dừng xuống giữa mép phải, cần chạy dịch sang trái.
- Đã đề xuất, người dùng chưa phản đối: chiêu cuối lên ở cấp 6/11/15; bị kéo qua mép vực cũng tính văng khỏi sân.

## Bản đồ, sương mù, tính cách: những điều phải giữ (29/12/2026)
**Sân**
- Sự kiện của đặc trưng bắt đầu bằng `rg…`, không có trường tên `k`. Hàm đặc trưng nhận `(R, chỗ đặt, sân)`; `R` là `tr.rieng`. Móc: `nap()` chỗ an toàn khi cả sân sắp nguy, `keo(p)` sàn kéo người, `lech` gió bẻ đạn, `dan`, `gan`, `heDay` nhân lực đẩy. Vùng sắp nguy thì đặt bằng `R.bao`, `R.baoTron` để máy tự né.
- **Biến thể:** `truc: { tên: [{ id, ten, nang, …trường đè lên sân }] }`, mỗi trục bốc một kiểu, `chan` bốc riêng. `ten` hiện trong bảng nhỏ đầu hiệp, bỏ trống là "không có gì thêm"; `nang` là bốc hay gặp gấp mấy. Ép kiểu để thử: `{ ...SAN.x, ep: { truc: 'id', chan: 0 } }`. Trường mới nào có tọa độ thì thêm vào `phongPhan` (`bando.js`) để Võ Đài phóng to đúng, và cho rỗng trong hàm `trong()` của `kiem_tra_san.js`, `kiem_tra_tinh.js`.
- Sát thương của sân đi qua `R.danh(u, phần máu, tên, hướng, loại)`, trần 25% ở `RG.tran`. Thứ ném vào một người phải có bản đối xứng qua tâm sân.
- Quái là vật có `quai: true`, `u: 0.5`. Bụi có `lo: true` là bụi nằm trên chỗ hiểm (mây che sàn lở), máy không chọn để nấp.
- Lâu quá 15 giây không gặp nhau (1 đấu 1) thì máy về giữa sân đợi 5 giây (`dichTim` trong `maysuong.js`), nhờ vậy sân thêm tường, thêm cổng không làm hai bên lạc nhau.
- `R.gat` từ 0 tới 1 là mức bo đã thu; mọi nhịp, độ đau phải nhân theo nó và báo một lần (`rgThu`, chữ ở `CHU_THU`).
- `tr.ho` là lỗ thủng giữa sân, tính như vực. Dời cột, tường giữa trận thì tăng `tr.san.cotDoi` để sương, máy, hình tính lại. Vật hỏi `tr.chamVat` phải có `ben`.
- `tr.sanYen = true` tắt đặc trưng (dùng khi thử tướng). Sân Võ Đài là sân Solo phóng `PHONG` 1,15 lần (`phongTo`).
- Gvant: cỏ cháy **mỗi hiệp một lần**, mọc lại thật nhiều.

**Sương và máy**
- Chỉ sân có `mon` mới có sương. Bài thử cần không sương thì dùng `tools/san_cu.js`.
- Trong lúc máy nghĩ, `tran.dan`, `tran.vat`, `tran.dichs` chỉ còn thứ phe đó thấy (`Tri.quaMat`). Viết luật máy mới thì hỏi `h.thay`, `T.diem(h)`, `T.mauTin(h)`, đừng đọc `d.x`, `d.mau`, `d.hoi` khi địch khuất.
- **Hướng đi phải có trí nhớ riêng cho từng người lái.** `chonHuong` giữ hướng 0,4 giây trong `m`; việc phụ dùng chung `m` với máy đánh thì bị đè. Việc trong sương dùng `mD`, luật đội dùng `m.mT` (`huongDoi` trong `maydoi.js`). Lệnh đội từng chỉ được nghe một nửa thời gian vì lỗi này.
- Thứ tự trong `ai.js`: `nghi` của tướng, `gap` của đối thủ, `nghiSuong`, lệnh huấn luyện viên, địa hình, đồ, rồi luật đội. Lệnh "Cùng rút", "Bảo vệ" đứng trên mọi việc vặt.
- Tướng có chiêu dò thì khai `suongTim`. `u.loRo` là lộ ra cho cả phe kia. Đòn trượt không lộ mình.
- **Chiêu mới đặt vật xuống sàn:** vật gây hại thì khai `nguy` (bán kính), `nguyNang` trong vật, hoặc thêm dòng ở `VAT_NGUY` (`maydia.js`), không thì máy đứng yên trong đó. Khói, vòm tối thì thêm vào `CHE` (`suong.js`). Tường có `can.chan` tự che mắt **cả phe dựng ra nó**, trừ khi vật có `thayQua` (Dấu Cộng của Sniper).
- **Luật khói:** không ai nhìn xuyên; đứng sát 2,2 đv thì thấy; người thả thấy kẻ trong khói nhưng không thấy phía sau. Vòm Đêm Không Sáng: trong thấy trong, ngoài thấy ngoài.
- **Hai chỗ cùng vạch đường thì phải biết cùng một thứ.** Phần đi tìm từng vạch đường xuyên bẫy, phần chọn bước thì né bẫy, thành ra tướng đứng lắc 14 giây. Giờ `diToi` tính cả vùng nguy, truyền `daVach` để không vạch lại; `Tri.moc` đi tiếp từ điểm gần nhất trên đường; `giuDuong` không cho quay ngược khi hai lối ngang nhau.
- **`tan` của vật chỉ chạy khi hết `song`.** Đặt `v.het` trong `buoc` thì phải tự gọi phần dọn. Vương Quốc của Aurelion từng quên chỗ này: chủ gục giữa chừng thì người bên trong mù và đứng im tới hết trận Võ Đài.

**Tính cách**
- Chỉ đổi thái độ của máy, không đổi chiêu, chỉ số. Né chết, né vực luôn đứng trước. `u.tc.n` là bảy nút sau khi cộng tâm trạng, 5 là bình thường; `tinhDau: { trung: true }` là tắt hết (dùng cho bài thử).
- Phản ứng xảy ra 85% số lần, nên bài thử lặp 10 lần và cần 7–8.
- Huấn luyện viên chỉnh hai nút (`b.chinh`) ở tab "Lối đánh"; Võ Đài tự chơi thì chỉnh đồng đội máy ở tab "Chiến thuật đội".
- Hiện ra màn hình: biểu tượng tâm trạng cạnh tên (`TAMV`), giật mình (`giatMinh`), nghiêng người theo ý định (`y0`) trong `tuonghinh.js`. Phần hình chỉ đọc.
- Lời báo cho đồng đội: sự kiện `loiBao` (`mat`, `thay`, `nham`, `rinh`, `rut`, `hoa`), mỗi loại cách 4 giây, chỉ trong 2 đấu 2, địch không thấy.
- Câu thắng của đội ở `CAU`, oẳn tù tì ba kiểu đội ở `KIEU_DOI`, `KEO` (`naodoi.js`).

**Tướng sửa theo lời nhắn 29/12/2026:** Percy (`DON`, `GHIM` trong `percy.js`: 10 tầng, ba mũi liên tiếp, tên ghim nổ và làm chậm); Elara S2 giữ càng lâu càng xa, 12 tới 18 đv; Raven S2 thấy người thì bám theo kẻ đó, Raven được một phát tầm xa chỉ bắn kẻ bị đánh dấu (`MANH`); Kestrel một mũi Ngắm Bắn bằng ba lần tổng ba mũi thường; Vector bắn xuyên tường; Lucy, Grimm, Zafir theo luật Ngụy Trang. **Sửa tiếp cùng ngày:** Lucy bị thấy từ đúng tầm đánh thường (có Hơi Thở Lá thì gần hơn 1,2 đv), sát thương nhẹ đi; Arthur cầm Excalibur được +12% SMVL, giáp, kháng phép, tốc đánh, tốc chạy và giáp ảo lúc nhấc kiếm (`camKiem`); Số 7 hồi máu khi Cắt Đứt, hồi chiêu ngắn lại; Cây Sức Mạnh hồi 7% máu, 12% mana, giáp ảo 6% mỗi đòn. Đều đặt bằng cảm giác, chưa đo.

## Đợt A và các lời nhắn 30/12/2026: những điều phải giữ
**Người chơi ngắm**
- `ngam.js` chỉ đọc trận rồi trả hướng, độ xa; kết quả vào ý định trước khi gửi nên chơi mạng không lệch. Người chơi kéo tay thì không đụng tới.
- Khóa: kéo nút đánh, chạm ảnh địch, chuột giữa hoặc phím T. Tự bỏ khi địch chết, khuất quá 2 giây, xa quá 14 đv.
- Chiêu lướt mới: soát `QUANG` (lướt xa bao nhiêu) và `GIAT` (lướt lùi) trong `ngam.js`, không thì bóng chỗ đáp vẽ sai.
- Phép bổ trợ ra lúc nhả nút, kéo được hướng. Xung Lực đẩy mọi địch quanh mình.
- **Vòng tầm trên điện thoại** (học Liên Quân, Tốc Chiến): chạm nút đánh hiện vòng mờ nửa giây, giữ thì hiện tới lúc nhả, ngả cam khi có địch với tới; giữ nút chiêu thì hiện vòng tầm chiêu, đỏ khi ngón tay ở ✕. Tắt được ở Cài đặt (`tuyChon.tamd`).

**Thanh trạng thái**
- Hàng trên đầu nằm trên tên để không che mặt; hàng của mình ở giữa mép dưới. Trạng thái do chiêu gây ra thì mang **hình của chính chiêu đó** (`tr.soNg` tự nhớ). Thêm trạng thái mới: một dòng trong `doc()`, một hình trong `TT`. Đồ mới có hiệu ứng thì gọi `tr.kich(u, 'id')`.

**Máy**
- Vào vùng chiêu hay không là cân giá với lợi: giá đo ở `nguyso.js`, lợi ở `SO.loi`, `loiIch` (`maydia.js`): kết liễu, cứu bạn, giữ combo… `VUNG_CUU` (`maydoi.js`) là vùng thả để che cho bạn.
- Tướng mới phải có số thứ tám trong `TINH`.

**Hình**
- `he.no(x, y, z, màu, cỡ)`: đảo màu với cỡ là ra quầng sáng phủ kín màn (pháo Tiếp Tế của Euclid, Livor từng bị). `hinh()` giờ chặn cỡ từ 30 trở lên.
- Camera trong cõi riêng phải kẹp theo tâm cõi (`cam.coi`), không theo sân thật. Cảnh cõi và vỏ khiên được dựng sẵn lúc vào trận (`layCoi`, `hamTruoc`) để không khựng.
- `BO.quay` nhận `giây` hoặc `[giây, số vòng]`; `g.mua` là tên động tác xoay cho đòn thường.

**Luật nhỏ:** máu dưới 1 là chết. Cây Sức Mạnh đánh được từ mọi tầm nhưng chỉ tính đánh thường. July S4 trúng mọi địch; Elara S2 kéo đầy, Yuki S4 xuyên tường; Yuki tụ từ nửa thanh thì thành Bão Tuyết.

**Cresia (đè lên `DOT_16.md`; số ở `MUA` trong `cresia.js`, đặt bằng cảm giác):**
- Song Đao S2 chỉ phá **Ấn Nhật**: mỗi ấn bớt 1 giây hồi, đủ 2 ấn thì lướt lại ngay, né đạn lúc lướt. Ấn Nguyệt để dành cho Nhật Thực.
- Quang Tiễn ra sau 0,36 giây (trước 0,75). Vòng Múa không khóa người: đang xoay vẫn chém, lướt, đổi điệu; bị khống chế thì đứt vòng. Nhát chém nối thẳng từ đà nhát trước.
- Sống dai: mỗi ấn bị phá hồi 0,9% máu +4% SMPT; đổi điệu thì 0,8 giây chịu đòn nhẹ đi 30%, cầm Đao luôn nhẹ 10%; Nguyệt Luân cần 6 ấn (trước 8), cách nhau 6 giây, khiên dày hơn; hồi S3 6 xuống 3,8 giây; máu ×1,06.

**Luca Skill 1 (người dùng thiết kế 30/12/2026, đè lên `THAY_DOI_1.md`; số ở `NHAY`, `BUOC` trong `luca.js`):**
- Sân khấu 6,5 đv (trước 5; nhánh Mở Rộng 8). Trong đó Skill 1 là dịch chuyển, chỗ đi và chỗ đáp đều nổ 2 đv, hồi máu 30% sát thương gây ra, hồi 1 giây, mỗi vụ nổ trúng bớt 0,5 giây.
- Tự chọn: nhảy xa tối đa 4,5 đv, xuyên tường, không ra khỏi sân khấu; 36→92 +20% SMPT mỗi vụ, vụ thứ hai trên cùng một người còn 50%; 15 mana (trước 25); trúng cả hai thì vẫn nghỉ 0,35 giây; +5 Náo Nhiệt mỗi lần nhảy trúng.
- Tướng có chiêu dịch chuyển bị kẹp trong một vùng thì khai `dapToi(tr, u, c, g, xa)` để bóng chỗ đáp vẽ đúng.

**Bóng của Alice và Dahlia (lời nhắn 30/12/2026, đè lên `DOT_5.md`):** bóng của Alice có máu bằng 10% máu hiện tại của Alice (`MAU_BONG`), bóng phụ không quá 4% máu tối đa. Mọi rối của Dahlia có một máu, trúng một đòn hoặc bị địch đụng vào là nổ và để lại vũng độc; chỉ vật lớn bị cướp (T-Zero, Oktava, phân thân Mirage) giữ máu của nó. Vụ nổ to, rõ tầm: `noTo(C, x, z, r, màu, {…})` trong `phepchung.js`.

**Cuối hiệp hết chỗ trốn:** từ giây 100 (`LUAT.lanhMat`), sân có sương thì ai cũng lộ, mỗi 5 giây soi cả kẻ tàng hình 2 giây. Không có luật này thì hai máy trốn nhau mãi.

## Nhật ký
### Đợt 1 (25/12/2026): sân, chạy, đánh thường, đẩy, đập tường
- Xong: Đấu Trường Đá 22×16 có 4 cột; Valerius (đánh thường, Khiên Chắn) và Elara (đánh thường, Kéo Căng Dây, Tên Hình Nón) bằng mẫu tạm; máy đánh; 3 chế độ (xem, chơi Valerius, chơi Elara), đối thủ đứng yên để tập, cấp 3/9/15, tạm dừng, đổi tốc độ, bảng kết quả, cài đặt.
- Đã kiểm: 25/25 bài luật đạt; thử phím và chuột thật trong Chrome; không lỗi console.
- Chưa kiểm: tiếng (chỉ biết là không báo lỗi, chưa ai nghe), Edge và Firefox, máy yếu, điện thoại (giao diện co lại được nhưng chưa có nút chạm).
- **Lệch cân bằng: Elara thắng Valerius 60/60 ở cả 3 mức cấp**, còn khoảng một nửa máu. Valerius mới có 1 chiêu, chưa có chiêu áp sát. Cố ý chưa đổi số, xem lại sau đợt 2.
- Bẫy đã gặp: máy chủ Python mặc định chỉ xếp hàng 5 kết nối nên có lúc file game bị từ chối (đã nâng lên 128); in tiếng Việt ra cửa sổ lệnh Windows có thể làm sập máy chủ (đã ép UTF-8); thứ tự tính cố định làm một bên luôn thắng khi hai tướng giống nhau (đã đảo ngẫu nhiên mỗi bước).

### Đợt 1b (25/12/2026): mặt, avatar, điện thoại
- Xong: mắt và cảm xúc theo tình huống; bóng cứng trên thép, vành sáng trên tóc (`doSang` theo màu); đinh tán, dây da, khóa; avatar 6 biến thể có hình tạm; điều khiển chạm; tự hạ độ nét và bóng đổ khi máy chậm (`tuHa`); chế độ chơi qua Wi-Fi.
- Đã kiểm: 26/26 bài luật; thử chạm nhiều ngón giả lập ở 844×390 (chạy + đánh, xoay chiêu, tự ngắm, hủy); bóp CPU 20 lần thì chất lượng tự hạ.
- Chưa kiểm: **điện thoại thật** (kể cả iPhone), chế độ Wi-Fi qua tường lửa.
- Bẫy: đếm thời gian để tự hạ chất lượng phải dùng thời gian thật, không dùng `dt` đã chặn ở 0,05 giây.

### Đợt 2 (25/12/2026): đủ bộ chiêu, vòng lửa, máy khôn hơn
- Xong: 7 chiêu mới và 2 nội tại; vòng lửa, đá lở, tăng sát thương từ giây 75, hòa khi cùng gục trong 0,1 giây; máy dùng cả bộ chiêu, né đá, né lửa, chạy khi địch bất tử, tự bấm giờ hồi chiêu của địch; động tác, hiệu ứng, tiếng, ô chiêu, nút chạm cho mọi chiêu. Phím: Q, E, F, R, Shift hoặc chuột phải.
- **Số đã đổi so với tài liệu để cân bằng** (người dùng bảo cân bằng): Valerius máu 1640 +148 (gốc 1500 +165), tốc chạy 3,6 (3,45), Phản Kích 20 +1/cấp (12 +2), S1 95/122/149/179/210 (70…210), S2 80/110/140/170/200 (60…200). Elara SMVL 52 +3,1 (56 +3), Linh Hoạt +12% (20%), S4 260/420/600 (300/450/600).
- Kết quả 80 trận mỗi mức: Valerius thắng 61 / 41 / 55 / 49 / 55% ở cấp 3 / 6 / 9 / 12 / 15. Trận dài khoảng 42–46 giây, hơi quá mục tiêu 20–40 giây; chưa sửa vì sau này có đồ sẽ ngắn lại.
- Đã kiểm: toàn bộ bài luật và bài thử máy đều đạt; chuột phím và chạm giả lập; đấu trọn trận 2 lần không sót hiệu ứng.
- Bẫy: hiệu ứng sinh ra trong lúc `HieuUng.capNhat` đang lọc danh sách sẽ bị mất và kẹt lại trên cảnh (đã sửa bằng danh sách mới mỗi khung). Kiểm bằng `__g.he.ds.length` sau trận, phải về 0.

### Đợt 3 (25/12/2026): cảm xúc và dáng thắng, còn thiếu avatar thật
- Xong: mỗi chiêu có nét mặt riêng lúc gồng và lúc tung (`matChieu` trong file tướng, thêm `thet`, `lanh`, `ngam`, `tuTin` vào `CAM_XUC`); dáng thắng có động tác (`thangDong`, `thangMat`): Valerius giơ kiếm rồi cắm xuống sàn, Elara hất tóc, vác cung, sao rơi.
- Avatar: Gemini đã vẽ đủ 6 ô cho cả hai tướng nhưng sau đó người dùng chê và bỏ, không tải về.

### Đợt 4 (25/12/2026): trận Solo đủ
- Xong: 5 hiệp cấp 3/6/9/12/15, thắng 3 là thắng trận; mua bán đồ, 8 phép bổ trợ, nhánh 3/6/9/12, 5 lối đánh, 7 mệnh lệnh; làm huấn luyện viên hoặc tự điều khiển; máy tự mua đồ và dùng phép.
- Lỗi đã sửa: bấm chiêu lúc bắt đầu vung kiếm bị nuốt.

### Đợt 5 (25/12/2026): thêm 4 sân, luật rớt đài. **Chưa có tướng mới**
- Xong: Đền Sấm Sét, Đảo Thiên Không, Miệng Hỏa Sơn, Bến Cảng Bão Tố; máy biết giữ mép, dùng bệ bật, nhảy chéo khi bị dồn, né sét, dung nham, sóng; chọn và cấm sân. Bốn tướng còn lại của đợt này chờ người dùng duyệt tạo hình.
- **Số đổi thêm:** Valerius máu 1590 +145 (trước là 1640 +148). Máy Elara có hai cách mua đồ, mỗi cách 50%.
- Tỉ lệ Valerius thắng, cấp 9 không đồ, 80–100 trận mỗi sân: Đấu Trường 57%, Đền 50%, Đảo 53%, Hỏa Sơn 57%, Bến Cảng 60%. Rớt đài: Đảo 18%, Hỏa Sơn 27%, Bến Cảng 25% (đích 15–25%).
- Solo có đồ, 3 × 50 trận: Valerius thắng 54 / 62 / 43 / 45 / 72% ở hiệp 1–5. Hiệp 2 và 5 còn nghiêng Valerius, cả trận thì gần ngang (22–18).
- Bẫy: giảm quãng đẩy trên sân vực làm tướng đánh xa **yếu đi**, vì chính họ cần đẩy để giữ khoảng cách. Đừng dùng cách đó để giảm rớt đài.
- Chưa kiểm: điện thoại thật, Wi-Fi, Edge, Firefox, nghe tiếng bằng tai, màn dọc.

### Đợt 6 (25/12/2026): 10 tướng mới, tổng 12
- Xong: Ryoma, Vesper, Ignatius, Roxie (`6_TUONG_MAU`) và Theron, Florian, Gideon, Koda, Borg, Death (`DOT_2`): luật, 12 nhánh mỗi tướng, máy đánh, mẫu 3D, mặt, động tác, hiệu ứng, ô chiêu, dáng thắng. Menu chọn 12 tướng, chọn đối thủ hoặc ngẫu nhiên.
- Hệ số cân bằng riêng từng tướng, dò bằng máy đấu máy có đồ ở cấp 6, 9, 12: mọi tướng thắng 39–59% (mỗi vòng dò ít trận nên lệch vài điểm là bình thường).
- Đã kiểm: bài luật xanh hết; chụp hình từng chiêu chính trên Chrome; khung điện thoại 844×390, kéo ngắm Xoay Liềm của Death bằng chạm.
- **Còn lệch:** cặp Valerius – Elara trong Solo vẫn nghiêng Valerius (31–9 trận sau lần dò 57 tướng), dù tính chung cả hai đều quanh 50%.
- Bẫy: hệ số cân bằng làm sai mọi bài đo công thức (đã có `khongCan`); hai lần chạy công cụ chụp cùng lúc mà chung file tạm thì ra hình của nhau.

### Đợt 7a (25/12/2026): DOT_3 và DOT_4, tổng 24 tướng
- Xong: Boran, Wukong, Ariston, Ratok, Kazuki, Tsukiyo (ba nhẫn đạo); Zero, Percy, Raven, Vector, Jack, Clint (băng đạn, che mắt, tàng hình). Menu chọn tướng mới: lọc theo vai trò, danh sách chiêu, thẻ nhẫn đạo.
- Cân bằng lại cả 24 tướng cùng lúc: ba vòng dò cuối mọi tướng thắng khoảng 40–62%.
- Đã kiểm: 123 bài luật xanh hết; chụp 26 cảnh chiêu DOT_4, cận mặt 6 tướng, bóng tối nhìn từ phía người chơi ở 844×390.
- Chưa kiểm: DOT_4 bằng chạm, dáng thắng của các tướng DOT_4.

### Đợt 7b–12 (đêm 25/12/2026): DOT_5 đến DOT_10, **đủ 57 tướng**
- Xong luật, 12 nhánh, máy đánh, mẫu 3D, mặt, động tác, hiệu ứng, ô chiêu, dáng thắng cho 33 tướng: Alice, Mirage, Luca, Dahlia, Joker, Kip; Lyra, Phong, Bạch Diệp, Caelus, Justus, Olivia; Aria, Victoria, Chrono, Galo, Harika, Hakari; Mira, Seren, Rinne, Aurelia, Kurena, Mochi; Dracula, Batter, Tesla, Lôi Minh, Rannata, July; Sniper, Aurum, Classic.
- Luật chung mới: ảo ảnh, đồng đội, đổi thân phận, tài nguyên riêng, hóa phù thủy, ngưng giờ, tua giờ, đường ray, tường tạm, hóa vàng.
- Menu: ảnh 57 tướng chụp sẵn trong một file nên hiện ngay; nút "Vào trận" ghim góc phải dưới trên điện thoại; màn dọc xếp lại hàng nút. Hết trận thì ẩn thanh máu và khiên để thấy rõ mặt người thắng.
- Cân bằng lại cả 57 tướng, máy đấu máy có đồ, cấp 6, 9, 12: vòng đo cuối mọi tướng thắng 35–63%, phần lớn trong 40–60%. Mỗi tướng khoảng 130 trận một vòng nên lệch 4–5 điểm là bình thường.
- **Lỗi đã sửa:** Aurum và Aurelia trùng tên sự kiện nên hiệu ứng Aurelia bị đè; hiệu ứng nốt nhạc của Aria chưa bao giờ chạy vì trường `k`; **mỗi trận rò khoảng 63 khối hình và 2 ảnh**, giờ đứng yên quanh 146.
- Đã kiểm: 186 bài luật; chụp cận mặt và cảnh chiêu; dáng thắng của 33 tướng mới; chạm đủ nút của 57 tướng ở 844×390; đấu trọn trận có hình trên 5 sân.
- Chưa kiểm: điện thoại thật, Wi-Fi, Edge, Firefox, nghe tiếng bằng tai. Vài chiêu chỉ chạy qua bài thử, chưa ai ngắm kỹ: Tẩy Trắng của Mira, sóng âm nhạc công của Rinne, Bẻ Ghi của Rannata, sương của Phong.

### Đợt 13 và sửa theo lời chê (25/12/2026)
- Xong đợt 13: Võ Đài 4 đội × 2 tướng (100 máu đội, mất 15/25/35 mỗi lần thua, Bóng Ma khi còn 3 đội), 18 Lõi mời trước vòng 2, 4, 6, 8; vòng hồn cứu đồng đội, hoa, Ấn Võ Thần; sân Rừng Cổ Thụ (bụi rậm) và Ngai Võ Thần (nửa tường nửa vực); máy đánh phối hợp theo cặp.
- Xong phần sửa: Phong hết mất hình, là con gái, có combo; Florian, Aria, Kazuki, Raven làm lại; phù thủy và Hạt Thanh Tẩy; nối chiêu mượt; máy thuộc combo; bảy loại địa hình và sân Mê Cung Nguyệt Thạch, tổng 8 sân.
- Số đổi để cân bằng: Valerius tốc chạy 3,6; Oktava của Aria và lính của Victoria yếu đi khoảng 22%; mỗi ấn của Florian chỉ bớt 0,5 giây hồi chiêu và hồi 1,2% máu (bản đầu mạnh tới mức thắng 88%).
- Cân bằng lại 57 tướng, máy đấu máy có đồ, **cấp 3 đến 15, đủ 8 sân**, mỗi cặp 2 trận: vòng đo cuối mọi tướng thắng 34–63%, phần lớn 40–60%. Solo Valerius – Elara 24–16.
- Đã sửa thiên vị trái phải: ngọc phù chạm cùng lúc thì bốc thăm, máy hai phe xét hướng đi đối xứng qua tâm sân. Thêm địa hình mới thì đo lại bằng tướng đấu với chính mình (`tools/may/guong.py`), hai bên phải ngang nhau.
- Đã kiểm: 218 bài luật; mỗi tướng một trận có hình; chạm đủ nút 57 tướng và chơi trọn vòng Võ Đài ở 844×390; đổi 30 trận liên tiếp không rò bộ nhớ.
- Chưa kiểm: điện thoại thật, Wi-Fi, Edge, Firefox, nghe tiếng bằng tai, cân bằng riêng cho 2 đấu 2.
- Bẫy: trang kiểm tra từng chạy ngầm cả phần luật ở mọi trang con, làm bộ kiểm tra lâu gấp ba (giờ khối nào cũng bọc `if (luat())`). Máy bận thì Chrome ẩn quá 90 giây là báo TimeoutError, không phải lỗi game.

### DOT_11, vai trò và trang bị (25/12/2026): **60 tướng**
- Xong: Helsa, Gorm, Regina (luật, 12 nhánh, máy đánh, mẫu 3D, mặt, chiêu, dáng thắng); mười vai trò, Đòn Phép, 42 món đồ mới, máy dựng đồ theo vai và theo đối thủ, tab "⭐ Hợp vai"; luật tuyệt vọng của sáu thiếu nữ.
- Lỗi đã sửa: món Vuốt Trăng trùng tên biến với Koda làm hỏng trận, Giáp Sinh Mệnh trùng với Aurelia, Vòng Hộ Mệnh trùng với Mira; tướng thắng lúc đang nhảy bị treo lơ lửng; hiệu ứng tự tắt ngay lúc sinh ra thì báo lỗi (dùng `let o; o = C.he.them(…)` và `if (o) o.t = o.song`).
- Bẫy: `u.nho` là chỗ chung của tướng, đồ và luật. **Tên mới trong `domoi.js` phải khác mọi tên trong file tướng.**
- Cân bằng lại 60 tướng, máy đấu máy có đồ, cấp 3 đến 15, đủ 8 sân: vòng đo cuối mọi tướng thắng 32–67%, phần lớn 40–60% (mỗi tướng khoảng 60 trận một vòng nên lệch 6 điểm là bình thường). Regina đánh lâu nhất, trung bình 71 giây; Ariston 66, Ratok 58.
- Khắc chế giữa các vai theo mục 6 của `VAI_TRO_VA_TRANG_BI.md` (`vai.py`, khoảng 52 trận mỗi ô): **mới đúng 5 trong 13 cặp** (Sát thủ > PS Dồn, Đấu sĩ > SP Buff, Xạ thủ > Đấu sĩ, PS Rỉa > Đấu sĩ, PS Dồn > Xạ thủ). Ngược rõ nhất: Đấu sĩ thắng Sát thủ 33%, Sát thủ thắng SP Buff 35%, PS Rỉa thắng SP Tank 37%.
- **Còn lệch:** cặp Valerius – Elara. Không đồ, Đấu Trường cấp 9: Elara thắng 55–5. Solo có đồ: Valerius thắng 36–4. Tính chung thì cả hai đều quanh 50%.
- Đã kiểm: 241 bài luật; chạm đủ nút 60 tướng và cửa hàng ở 844×390; 30 trận trọn có hình trên 8 sân, không lỗi; 8 Võ Đài (130 trận) không lỗi; đấu gương trên 4 sân, bên trái thắng 51%.
- `cham.py` luôn báo ba nút "không ra" là báo nhầm: Luca Shift (phải đang mượn vai), Rannata Shift (phải có tàu chạy gần), Chrono Shift (đổi băng đạn tức thì). `ben.py` báo còn vài chục hiệu ứng là pháo thắng trận, `tools/may/sot.py a,b,sân` cho biết hiệu ứng nào còn lại.
- Chưa kiểm: điện thoại thật, Wi-Fi, Edge, Firefox, nghe tiếng bằng tai, cân bằng riêng cho 2 đấu 2.

### Olivia Skill 1 mới và AI đội Võ Đài (25/12/2026)
- Xong Olivia S1 hai kiểu (chuỗi hạt, Thánh Cầu), nút Liên Kết thay ô trang bị kích hoạt; `AI_VO_DAI.md`: bộ não đội, 6 chiến thuật, 4 lệnh đội, tab "Chiến thuật đội", nhớ chiến thuật đã thua, biểu tượng thế trận trên đầu.
- Đo cặp có bộ não với cặp ai lo thân nấy: thắng **69%** (332–148, đích 65%); với máy đợt 13: 75%. Hai bên cùng có bộ não: 51–53%.
- Bài thử trong `AI_VO_DAI.md`: chung mục tiêu 78–82% (đích 70 ✔), bắt đầu cứu trong 2 giây 98–100% (đích 90 ✔), chết đôi khi cứu 8–10% (đích dưới 15 ✔), nghe lệnh trong 0,4 giây ✔. **Chưa đạt:** khống chế chồng quá 0,3 giây 24–40% (đích dưới 15), lao vào một mình 5–8% (đích dưới 5), gỡ cho bạn đánh xa 69% ở đội bảo kê và khoảng 50% ở đội bất kỳ (đích 80), chặn địch cứu nhau 53–57% (đích 70).
- Khống chế còn chồng vì hai người ra chiêu gần như cùng lúc, và đòn thường hay chiêu lan cũng gây choáng. Muốn giảm nữa thì phải cho hai máy báo trước chiêu sắp tung.
- Olivia dò lại: Solo 51% (bản đầu thắng 68%), Võ Đài 61% trên 301 trận.
- Tỉ lệ thắng trong Võ Đài của 60 tướng (`tl2.py 160`, mỗi tướng 54–228 trận nên lệch 5–7 điểm là bình thường): trừ Olivia đã sửa thì nằm trong 35–66%. Cao nhất Regina 66, Luca 65, Phong 64; thấp nhất Joker, Victoria 35, Elara, Sniper 38.
- Lỗi đã sửa: Koda làm hỏng trận 2 đấu 2; trận không bao giờ kết thúc khi hai tướng xoay quanh một cái cây; máy hầu như không cứu được bạn (trước đây 4 lần trong 287; giờ 6 trong 10 khi địch không biết phối hợp, khoảng 1 phần 3 khi địch cũng biết chặn).
- Đã kiểm: 255 bài luật; dấu vân tay 300 trận 1 đấu 1 chỉ khác ở trận có Olivia; đấu gương hai bên ngang nhau (720–697); 8 Võ Đài máy đấu máy; 6 vòng có hình ở 844×390 không lỗi; chạm đủ nút của Olivia.
- Chưa kiểm: điện thoại thật, Wi-Fi, Edge, Firefox, nghe tiếng bằng tai.
- Bẫy: một lệnh JS trong `lai.py` quá 120 giây là bị cắt, phải chia khúc (xem `tl2.py`). Dừng tác vụ nền **không** tắt Chrome con, chạy `dung_pd.ps1` để dọn. `js/sim/maydoi.js` giữ bản cũ `doiNguCu` chỉ để so sánh.

### DOT_12 và màn hình điện thoại kiểu Liên Quân (25/12/2026): **64 tướng**
- Xong Khan (hai dạng, xích trói vào đại kiếm, mất kiểm soát ở 100 Nộ), Lan (ba chữ ghép thành mười công thức, cây, rễ, pháp trận), Yuki (tên băng cắm đếm được, trụ băng, rồng tuyết), Minh (Dữ Liệu, giáp đổi loại, bẫy ẩn, vòng khóa): luật, 12 nhánh, máy đánh, cách đối thủ xử khi gặp, mẫu 3D, mặt, động tác, hiệu ứng, ô chiêu, dáng thắng.
- Xong camera khóa vào tướng, cụm nút kiểu Liên Quân, bảng máu gọn, mũi tên chỉ địch ngoài khung, cài đặt góc nhìn.
- Cân bằng bốn tướng mới, máy đấu máy có đồ, cấp 3 đến 15: vòng đo cuối cả bốn thắng 50–51%. **Lan đúng số tài liệu thì thắng 87%**, nên hệ số giảm còn 0,78 máu và 0,75 sát thương. Trong Võ Đài: Minh 58%, Khan 56%, Yuki 51% (84–102 trận mỗi tướng), Lan 44% (360 trận).
- Đã kiểm: 283 bài luật; bốn tướng mới đấu trọn 32 trận có hình trên 8 sân, không lỗi; 8 Võ Đài (133 trận) không lỗi; chạm đủ nút của 64 tướng ở 844×390, chỉ còn ba nút báo nhầm như cũ; chụp màn ngang trên 5 sân và màn dọc 390×844.
- Lỗi đã sửa: Khan làm hỏng trận khi dạng lửa hết đúng lúc đang lướt; vùng báo dưới sàn còn sót khi sang trận mới.
- Bẫy: chạy quá 7 Chrome có hình cùng lúc thì trang không tải kịp. Bài thử chạm từng bơm đầy Nộ nên Khan mất kiểm soát, tưởng là nút hỏng (đã sửa trong `cham.py`).
- Chưa kiểm: điện thoại thật, Wi-Fi, Edge, Firefox, nghe tiếng bằng tai.

### THAY_DOI_1, Luca áo đỏ, Helsa Diệt Quỷ (26/12/2026)
- Xong: luật hồi máu và khiên mới, Lôi Minh, Chrono & Neo, Alice, Luca làm lại, Khan, Harika, Hakari, Yuki, Sniper, Olivia (giữ Skill 1 cũ) đổi theo tài liệu, 12 món đồ. Luca có tạo hình mới theo ảnh người dùng gửi. Helsa thêm cắt hồi máu, khóa máu tối đa, nội tại Diệt Quỷ.
- Cân bằng: mọi tướng thắng 41–62% khi máy đấu máy có đồ (khoảng 4.000 trận). Helsa mạnh lên thì thắng 56% (126 trận), đã hạ hệ số. Lâu nhất: Regina 72 giây, Ariston 68, Ratok 63.
- Tỉ lệ thắng trong Võ Đài (`tl2.py`): Regina 61% (421 trận, trước khi hạ là 69–75%; cấp 9 trở lên vẫn 70–86%), Olivia 55% (222), Helsa 40% (205). Các tướng khác 29–68%, mỗi tướng 30–180 trận: cao nhất Vesper 68, Lyra 67; thấp nhất Roxie 29, Boran 32, Jack 33.
- Lỗi đã sửa: Lôi Tốc kẹt mãi khi cây thương cắm sát cây hoặc cột, trận không bao giờ kết thúc. Thêm lưới an toàn trong `chayDong`: chiêu nào kéo quá 20 giây thì tự nhả.
- Bẫy: `can.py` từng ghi đè cả bảng cân bằng khi một lệnh chạy quá giờ (mọi kết quả bằng 0). Giờ nó chia khúc 36 cặp và không ghi nếu thiếu hơn 20% kết quả. `ben.py` đọc số trang từ biến môi trường `P`, mặc định 6.
- Bẫy: `g.lau` là của Koda, bộ đếm chung cho mọi chiêu tên là `g.tuoiG`.
- `kiem_tra.js`: bài đấu trọn trận với mọi món, phép, nhánh chia làm ba khối để ba trang chạy song song (một trang thì mất hơn 80 giây, chạm giới hạn 90 giây của `lai.py`). `__kq.lau` là bốn bài chậm nhất. Chạy `kt.py` cùng lúc với việc nặng khác thì có thể báo TimeoutError, chạy lại là được.
- Đã kiểm: 338 bài luật; 64 tướng đấu trọn trận có hình, không lỗi (Helsa, Regina chạy lại sau khi sửa); chạm đủ nút của 64 tướng ở 844×390, chỉ còn ba nút báo nhầm như cũ; Võ Đài 51 trận không lỗi; dấu vân tay 320 trận chỉ khác ở trận có Helsa; chụp Luca từ nhiều góc, hiệu ứng mới của Helsa, cửa hàng ở khung điện thoại.
- **Còn lệch:** Valerius – Elara. Có đồ: Valerius 40–0. Không đồ, cấp 9: Elara 57–3 ở Đấu Trường, 82–18 ở Đảo.
- Chưa kiểm: điện thoại thật, Wi-Fi, Edge, Firefox, nghe tiếng bằng tai.

### DOT_13 và DOT_14 (27/12/2026): **66 tướng**
- Xong Antony, Cassia (DOT_13). Làm lại hoàn toàn sáu thiếu nữ phép thuật (DOT_14): luật, hai cây tiến hóa, bộ chiêu phù thủy riêng, dạng ⭐ của Mira, Seren, hiệp sĩ Song Tấu của Rinne, tạo hình mới cả người lẫn phù thủy, tab nhánh hai cây, lời thoại khi gặp nhau.
- **Cân bằng bỏ dở theo lời người dùng (27/12/2026).** Chỉ dò sáu thiếu nữ với đối thủ ngẫu nhiên, cấp 3 đến 15, đủ 8 sân, có đồ. Vòng cuối: Mira 52, Mochi 52, Rinne 50, Kurena 40, Seren 39, Aurelia 29% (khoảng 32 trận mỗi tướng, lệch 9 điểm là bình thường); sau đó hệ số được nâng thêm một nấc mà chưa đo lại. Chưa dò lại 60 tướng còn lại, chưa đo Võ Đài.
- Đo riêng cấp 9 (`nh3.py`, 26 trận mỗi nhánh cấp 3): Kurena 19%, Seren 19–23%, Mira 19–38%, Aurelia 23–35%, Mochi 23–42%, Rinne 42–65%. **Tức là ở cấp 9 năm cô vẫn yếu**, chỉ Rinne ngang ngửa. Làm tiếp cân bằng thì bắt đầu từ đây.
- Lỗi đã sửa: Classic và Cassia trùng tên sự kiện `csLao` nên hiệu ứng của Classic bị đè (giờ Cassia là `caLao`).
- `kc_an.py` chia mỗi Võ Đài thành một lệnh, nhận thêm số Võ Đài (trước đây chạm giới hạn 120 giây).
- Đã kiểm: 376 bài luật (`kt.py`); `trung.py`, `tieng.py`, `tuthe.py` cho tám tướng DOT_13, DOT_14; chụp cận mặt và cảnh chiêu của sáu thiếu nữ, cả phù thủy và dạng ⭐; tab hai cây ở máy tính và 844×390. Người dùng cũng đã tự chơi thử.
- **Chưa chạy từ sau DOT_13:** `cham.py` (nút chạm của tám tướng), `ben.py` (trận trọn có hình trên 8 sân), `vd.py`, `tl2.py`, `cbt.py` (combo của Rinne, Aurelia, Kurena viết cho bộ chiêu cũ), `kc_an.py` sau khi sửa, `chandung.py` (ảnh menu của tám tướng), `van.py ghi` (dấu vân tay). Chưa ngắm: kiếm cắm của nhánh Kiếm Sắc (Rinne), Aurelia trốn trong ấm.
- Chưa kiểm: điện thoại thật, Wi-Fi, Edge, Firefox, nghe tiếng bằng tai.

### THAY_DOI_2, ảnh vẽ, giao diện mới, mẫu 3D theo splash (27/12/2026). **Chưa soát xong**
- Xong luật và số của `THAY_DOI_2.md`; gắn avatar, ô chiêu, splash cho 65 tướng; làm lại sảnh, màn VS, màn chuẩn bị, HUD, bảng kết quả ở máy tính, 844×390 và 390×844.
- Mẫu 3D: Zero cầm súng lục giảm thanh, bắn một tay; Koda dựng lại thành người sói. Đổi màu và chi tiết theo splash cho khoảng 35 tướng, rõ nhất là Valerius (giáp thép, khiên ngôi sao), Gideon, Boran, Tsukiyo (khăn tím; màu nhẫn đạo nằm ở thắt lưng, đuôi khăn, viên ngọc trên trán), Gorm (miệng bụng luôn lộ), Lôi Minh (vòng trống lớn), Elara, Kurena, Victoria.
- Tự chọn: Regina trong Võ Đài ×0,5; Phản Phán là sát thương chuẩn; Gorm kết liễu tối đa 20%; Kip nhát cuối hiện sau lưng; Dahlia S2 ưu tiên cướp vật; bỏ Phong Hoa của Phong; Borg dựng võ đài thì cột giữ nguyên, người ngoài kể cả đồng đội bị đẩy ra; Mira Cầu Vồng chạm là màn chắn ngang, giữ là cầu dọc; Seren lật chỉ đạn và vật của địch, chạm là tự tới, giữ là kéo địch, bấm lại S4 để nghiêng sàn.
- Lỗi đã sửa: Seren và Mirage trùng `kieu` `bungTay` (Seren giờ là `buongTay`); Cassia và Classic trùng sự kiện `csDam` (Cassia là `caDam`); bảng kết quả Võ Đài trên điện thoại bị nút che vì `veBia` gỡ mất lớp `vd`.
- Đã kiểm: 395 bài luật xanh (`kt.py`, chạy lại sau mọi thay đổi); `tuthe.py`, `tieng.py`; ảnh chụp giao diện ba khung.
- Lỗi người dùng báo, đã sửa: Phản Phán của Valerius gọi `to` thay vì `C.to` nên hỏng khung hình. Sau đó `ben.py 9 7` chạy đủ 66 tướng và Valerius trên 8 sân, không lỗi. `ben.py` giờ chia khúc 3 trận để không chạm giới hạn 90 giây.
- **Chưa làm:** ngắm hình chiêu mới (dạng ⭐ của Mira, Seren, vòng nguyên tố Aurum, màn ghép nhẫn đạo Tsukiyo, các tướng làm lại); `cham.py`, `vd.py`, `tl2.py`, `cbt.py`, `kc_an.py`, `chandung.py`, `van.py ghi`; dò cân bằng.
- **Cân bằng lệch** (đấu nhanh cấp 9, 8 trận mỗi cặp với 4 tướng mẫu): Borg, Aurum, Justus, Galo quá mạnh (có cặp 8–0), Tsukiyo, Mira, Seren yếu. Hệ số trong `canbang.js` vẫn là của bộ chiêu cũ.

### Đợt 14 (27–28/12/2026): chơi mạng, Đấu Tập, menu, HUD, tự chỉnh nút, icon vẽ
- Xong chơi mạng (phòng, mã 4 số, Solo và Võ Đài tới 8 người, rớt mạng thì máy đánh thay), Đấu Tập, cụm nút điện thoại gọn, đủ ảnh 66 tướng, màn mở đầu, chọn chế độ bằng thẻ, HUD mới, tự chỉnh nút và phím, icon vẽ thay emoji.
- Cân bằng dò xong một lượt (phần lớn tướng 40–60%) rồi **ngừng theo lời người dùng**. Valerius – Elara vẫn lệch: có đồ Valerius 36–4, không đồ cấp 9 Elara 55–5.
- Đã kiểm: 419 bài luật (`kt.py`), hai trình duyệt chơi mạng qua mạng chậm (`mangthat.py solo ngan`) sau khi đổi menu, nút chạm của 8 tướng, soát tên thiếu, tên trùng, tên tiếng; chụp mọi màn ở máy tính, 844×390 và 390×844, cả khi đã dời nút và đổi phím.
- Bẫy: Gemini hay lỗi khi bảo vẽ tiếp nhiều bảng trong một cuộc trò chuyện; mở cuộc mới với lời dặn đầy đủ (`icondo.py loi`) thì nhanh và vẫn đồng nhất. `location.reload()` trong trang đang thử làm lệnh chụp hình treo.
- Chưa kiểm: điện thoại thật, Wi-Fi thật, Edge, Firefox, nghe tiếng bằng tai. Chưa chạy từ sau `THAY_DOI_2`: `vd.py`, `cbt.py`, `kc_an.py`, `van.py ghi`.

### Đợt 16 (28/12/2026): dựng lại mọi mẫu 3D, chín tướng DOT_16, **75 tướng**
- Người dùng chê mẫu 3D "xấu và vuông", tay cầm vũ khí "dị tật", đòn đánh lệch chỗ. Đã dựng lại thân, tay, chân, vũ khí, vải cho toàn bộ tướng; cầm súng, kiếm, song đao, giáo theo ảnh người dùng gửi và tư liệu thật; vệt chém, lóe nòng nằm đúng đầu vũ khí. Xem mục "Mẫu 3D".
- Xong Antony (mới), Augustus, Livor, Yamada, Pactum, Euclid, Cresia, Kestrel Dune, Zafir: luật, 12 nhánh, máy đánh, combo, mẫu 3D, hiệu ứng, mô tả, lời thoại khi gặp nhau. Antony cũ thành Aurelion.
- Sửa theo lời người dùng: Yamada đứng im sau S2, S3; Yamada S3 chém liên tục; Euclid đấu trường riêng và hết giật; Victoria bắn loạt 5 viên; Hạt Thanh Tẩy đáng nhặt; mô tả chiêu đủ mọi tướng.
- Đã kiểm: 458 bài luật (`kt.py`, khoảng 80 giây), trong đó hơn 30 bài mới cho chín tướng; `ben.py 9 11` cả 75 tướng đấu trọn trận có hình trên 8 sân, không lỗi; `thuket.js` không còn chiêu nào làm tướng đứng im (lâu nhất là Antony tụ S4 3,6 giây, đúng thiết kế); `trung.py`, `tieng.py`, `tentrong.py`, `tuthe.py`; `cham.py` đủ nút 75 tướng ở 844×390, `tap.py 15` đủ 177 nút biến hình có hình, 70 trận 2 đấu 2 có tướng mới và 6 Võ Đài trọn (102 trận), không lỗi.
- Lỗi tìm thấy lúc soát, đã sửa: Võ Đài hỏng trận khi địch là Phong đang Cưỡi Lốc (`naodoi.js` đọc hồi chiêu của chiêu đã đổi giữa chừng); nút lệnh "Tung chiêu cuối" trống hình với tướng chưa có ô chiêu vẽ; trần 65% của Cresia có thể bị vượt khi địch ít kháng phép; nhánh Tịch Thu của Pactum phá khiên mà không có hình
- `tuthe.py` còn báo "mốc … khớp …" với tướng có nhiều bộ đòn đánh (Euclid, Cresia, Kestrel) và "chưa có hình đạn" với dấu nổi trên đầu: báo nhầm.
- Chưa kiểm: điện thoại thật, Wi-Fi thật, Edge, Firefox, nghe tiếng bằng tai. Cân bằng chín tướng mới chỉ đặt thô.

### Làm lại bốn tướng, thêm ảnh (28/12/2026)
- Xong Antony, Bạch Diệp, Livor, Yamada theo lời người dùng (chi tiết ở mục "Bốn tướng đợt 16 làm lại").
- Ảnh: đủ ô chiêu cho Livor, Yamada, Pactum, Euclid, Cresia, Kestrel, Zafir và bảy chiêu lẻ của Koda, Ariston, Phong, Dahlia, Aurelia, Yuki; avatar Livor, Yamada, Zafir; splash mới cho Augustus, Pactum, Zafir, Euclid, Kestrel theo chuẩn tấm Antony. **Người dùng bảo dừng vẽ giữa chừng**, duyệt mọi ảnh trừ splash của Cresia nên tấm đó đã gỡ (bản cũ ở `Ảnh chung/cresia/splash_bo.png`, `anh.py` không đọc). Tướng có ô chiêu mà thiếu splash thì `boanh.js` ghi `ksp`, game tự dùng ảnh chụp mẫu 3D. Pactum, Euclid, Cresia, Kestrel chưa có avatar.
- Đã kiểm: 468 bài luật (`kt.py`); 12 trận 2 đấu 2, `ben.py`, `cham.py`, `tap.py` cho bốn tướng vừa sửa, không lỗi; `tentrong.py`, `trung.py`, `tieng.py`; chụp sảnh có ảnh mới ở máy tính và 844×390.
- Chưa kiểm: điện thoại thật, Wi-Fi thật, Edge, Firefox, nghe tiếng bằng tai, sức mạnh của bốn tướng vừa sửa.

### DOT_17 và sửa Antony (28/12/2026): **78 tướng**
- Xong Lazarus, Arthur, Belphegor: luật, 12 nhánh, máy đánh, combo, mẫu 3D, hiệu ứng, ô chiêu, mô tả, nút Đấu Tập, lời thoại khi gặp nhau; quả cầu giáo trơn và 12 giáo quay của Antony. Giữa chừng người dùng chơi thử rồi nhắn sửa S1 của Lazarus và Hút của Belphegor, đã làm.
- Đã kiểm: 518 bài luật (`kt.py`); dấu vân tay các tướng cũ không đổi (`van.py`, 375 trận); ba tướng đấu trọn trận có hình trên 8 sân (`ben.py`), không lỗi; `cham.py`, `tap.py`, `luat.py mang`, `trung.py`, `tieng.py`, `tentrong.py`; chụp chiêu, sảnh ở máy tính và 844×390.
- Ảnh vẽ cuối ngày: splash Lazarus, Arthur, Belphegor, Cresia; avatar của bốn tướng đó và Pactum, Euclid, Kestrel; ô chiêu ba tướng mới (`i5`, `i6`). **78/78 tướng đủ ảnh.** Đã xem ở sảnh, màn VS, trong trận, máy tính và 844×390.
- **Người dùng chê ảnh không khớp mẫu 3D (cuối 28/12/2026), đã sửa:** splash Arthur vẽ lại (vua rút Excalibur giữa sân lâu đài, bỏ sa mạc); Belphegor da tím, sừng sẫm ở cả splash lẫn avatar; avatar Cresia, Lazarus, Pactum, Euclid, Kestrel, Arthur mặc đúng áo của mình cả sáu ô; 15 ô chiêu lệch vẽ lại ở tấm `i7` (ô Đổi Chỗ của Belphegor và ô Ngắm Bắn của Kestrel cắt thẳng từ splash); tảng đá cắm kiếm trong trận đổi từ đụn cát sang đá xám viền cỏ. Đã xem ở sảnh, màn VS, trong trận (máy tính và 844×390), 518 bài luật đạt. Người dùng chưa chấm lại.
- Bẫy: tải hai ảnh liền nhau từ Gemini thì thứ tự tệp trong Downloads có thể đảo (avatar Pactum và Kestrel từng nằm nhầm chỗ nhau). Chép vào `Ảnh chung` xong phải mở ra nhìn.
- Lỗi đã sửa: `chandung.py` chụp đè ảnh 3D lên lưới chọn tướng của mọi tướng đã có avatar vẽ; Arthur trùng tên chiêu `phanQuyetA` với Ariston (giờ là `phanQuyetKA`); nút "Đảo đen / trắng" trong Đấu Tập lật đi lật lại.
- Chưa kiểm: điện thoại thật, Wi-Fi thật, Edge, Firefox, nghe tiếng bằng tai, sức mạnh ba tướng mới (`kc_an.py` chạy quá giờ nên bảng khống chế của họ đặt bằng cách đọc mã).

### LAM_LAI, DOT_18 và sửa theo lời chê (29/12/2026): **81 tướng**
- Xong: sân luân phiên mỗi hiệp; luật tàng hình mới; Florian, Zafir, Euclid, Khan, Livor, Pactum, Yamada, Antony sửa theo lời người dùng; sáu tướng của `LAM_LAI.md` (Roxie, Cassia, Elara, Boran, Valerius, Ryoma); ba tướng mới Số 7, Lucy, Grimm đủ luật, 12 nhánh, máy đánh, combo, mẫu 3D, hiệu ứng, mô tả, lời thoại, nút Đấu Tập, ảnh vẽ (81/81 tướng đủ ảnh).
- Người dùng chê giữa chừng: Florian mất độ mượt lúc múa (đã trả lại, chỉ giữ phần tăng hồi Tứ Ấn); máy móc của Roxie "nhìn nhựa" (đã làm lại bằng `thep.js`); Số 7 chưa ra chất A Thất (đã thiết kế lại cả bộ chiêu).
- Đã kiểm: 585 bài luật (`kt.py`), `tap.py`, `cham.py`, `ben.py`, `luat.py mang`, `mo.py`, `trung.py`, `tieng.py`, `tentrong.py`, `tuthe.py`, `thieumota.py`; chụp sảnh, màn VS, màn chuẩn bị ở máy tính và 844×390.
- Lỗi tìm thấy lúc soát, đã sửa: Lazarus đấu Galo có thể hỏng trận khi bị hất vào tường mà không rõ ai hất (`dapTuong`); chiêu cuối Florian ép ở cấp 3 trong Đấu Tập ra số hỏng.
- Hệ số cân bằng của các tướng vừa sửa đặt bằng cảm giác, chưa đo. Chưa kiểm: điện thoại thật, Wi-Fi thật, Edge, Firefox, nghe tiếng bằng tai.


### Bản đồ mới, sương mù, máy biết nhìn và nhớ, tính cách 81 tướng (29/12/2026). Chi tiết từng bước ở `TIEN_DO.md`
- Xong: 15 sân mỗi sân một đặc trưng (tám sân cũ làm lại, bảy sân mới), sương mù, máy nhớ và đi tìm, bốn vật thể, thanh trên đầu kiểu mới, bảng chỉ số Tab, cảnh ngoài sân; tính cách, phản ứng, tâm trạng, người quen, nhớ qua hiệp; phối hợp hai người trong sương; sửa Elara, Lucy, Grimm, Zafir, Kestrel, Raven, Vector, Percy.
- Lỗi cũ tìm ra lúc soát: lệnh đội bị hướng đi cũ đè; trận Võ Đài có Aurelion có thể kẹt mãi. Đã soát chiêu của cả 81 tướng: chủ gục giữa chừng thì không ai khác bị kẹt.
- **Không đo cân bằng** theo lời người dùng, nên chưa biết tính cách và sân mới làm lệch tỉ lệ thắng bao nhiêu.
- Chưa kiểm: điện thoại thật, Wi-Fi thật, Edge, Firefox, nghe tiếng bằng tai, tốc độ khung hình của Gvant trên máy yếu.

### Mỗi lần một sân khác, hai sân mới (29/12/2026). Yêu cầu gốc và chỗ tự chọn ở `YEU_CAU_SAN_3.md`
- Xong: 16 trong 17 sân có trục biến thể (Xưởng chỉ có lối bịt, người dùng không nhắc tới), hai sân mới Viện Công Nghệ Cao và Đảo Quỷ, Ngày Định Mệnh ở Gvant, mây dày làm bụi nấp trên Đảo Thiên Không, sát thương sân theo % máu, máy biết đi cổng, nhặt đồ, đánh quái, nấp Hư Ảnh; sửa Lucy, Arthur, Số 7, Cây Sức Mạnh.
- Đã kiểm: khoảng 820 bài luật (`kt.py` đủ mọi phần); 81 tướng đấu trọn trận có hình trên 17 sân (`ben.py`); máy đấu máy ở mọi kiểu của mọi trục, 88 trận không lỗi; nút chạm của 81 tướng (`cham.py`, chỉ còn nút rút kiếm của Arthur báo nhầm); 184 nút biến hình (`tap.py`); Võ Đài trọn ở Ngai, Viện Công Nghệ, Đảo Quỷ, Gvant, Hỏa Sơn; chụp ở 844×390 và 390×844.
- Lỗi tìm ra lúc soát, đã sửa: bảng Đấu Tập đè lên bản đồ nhỏ ở điện thoại; nhãn báo biến thể chạm bản đồ nhỏ (màn ngang) và đè chữ "Hiệp" (màn dọc); máy hai bên lạc nhau khi sân thêm tường.
- `cham.py` giờ chia mỗi trang bốn khúc vì một lệnh quá 90 giây là `lai.py` cắt.
- Chưa kiểm: điện thoại thật, Wi-Fi thật, Edge, Firefox, nghe tiếng bằng tai, sức mạnh các tướng vừa sửa, tốc độ khung hình của Ngày Định Mệnh trên máy yếu.

### Máy đọc địa hình, địa hình do chiêu tạo ra che mắt, ý tưởng các đợt tiếp (29/12/2026)
- Xong: `maydia.js`; máy ra khỏi vùng nguy trước rồi mới đánh, không lướt theo vào chỗ sắp nổ, không lùi vào ngõ cụt; khói, khối, tường do chiêu dựng che tầm nhìn cả luật lẫn hình; tường mép Hỏa Sơn chìm khi Vực Mực dâng (trước kẹp người, kể cả người chơi).
- Đo trước và sau: kẹt vào vật cản 0,7–3,4% xuống 0,3–1,1% thời gian đi; đi lòng vòng một chỗ lúc không thấy địch 11,4% xuống 4,7% (17 sân, 102 trận mỗi bản). Máu mất vì sân gần như không đổi.
- Số 7 đổi vũ khí thưa hơn một chút (khoảng 3,7 xuống 3,3 lần mỗi 20 giây) vì máy bỏ chiêu để chạy khỏi vùng nguy. Bài thử của Số 7 và Lucy được tăng số trận và nới mốc cho hợp (2,6 lần; 42%).
- Đã kiểm: 826 bài luật; `mo.py`; Raven, Sniper đấu có hình trên 17 sân; hai Võ Đài trọn; đấu gương 70–74. `tentrong.py` báo `Int8Array` là báo nhầm.
- **`Y_TUONG_DOT_TIEP.md`: ý tưởng năm đợt A–E, người dùng đã duyệt cả năm (30/12/2026).** Làm lần lượt, xong đợt nào họ thử đợt đó; câu đã chốt nằm ở cuối file.
- Bẫy: máy bận thì một lệnh đo hơn 100 trận dễ quá 90 giây, trông như treo; chia từng trận cho vài trang.

### Đợt A: điều khiển và nhìn cho rõ; máy cân giá và lợi; Cresia (30/12/2026)
- Xong đủ năm phần của Đợt A, cuộn được danh sách sân, điện thoại tự nằm ngang, vòng tầm đánh; máy cân giá và lợi, đa nghi, vào rồi rút; Euclid hết giật ở S4 và hết chói ở pháo Tiếp Tế; Cresia làm lại nhịp múa.
- Làm thêm giữa chừng theo lời nhắn: Luca Skill 1, bóng của Alice và Dahlia (xem ba mục ngay trên Nhật ký).
- Đã kiểm sau lần sửa cuối: mọi phần của `kiem_tra.html` không hỏng bài nào; `cham.py` cho Cresia, Luca, Alice, Dahlia (trước đó đủ 81 tướng, chỉ còn nút rút kiếm của Arthur báo nhầm); `ben.py` cho Luca, Alice, Dahlia vài trận, đủ 81 tướng trước đó; `trung.py`, `tieng.py`, `tentrong.py`; xem ảnh từng khoảnh khắc ba vụ nổ.
- Lỗi tìm ra lúc soát, đã sửa: hai ảnh địch để khóa mục tiêu nằm chồng nhau trong Võ Đài; trận ở Đảo Quỷ kéo quá 200 giây vì hai bên cùng nấp Vùng Hư Ảnh (giờ lâu nhất 118 giây trong 160 trận Tesla – Minh).
- Chưa kiểm: điện thoại thật (nhất là toàn màn hình và tự xoay trên iPhone), Wi-Fi thật, Edge, Firefox, nghe tiếng bằng tai, sức mạnh của Cresia.
- Tiếp theo: Đợt B (trang bị và tiền).
