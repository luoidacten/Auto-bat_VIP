# Auto Battle: Claude đã làm gì, làm thế nào

Đọc file này trước, rồi đọc `TODO.md` để biết việc tiếp theo. Cuối mỗi đợt phải cập nhật cả hai.

## Quy tắc làm việc
- Claude viết code. Chia 14 đợt, **đợt nào cũng phải có game chạy được để người dùng thử**.
- Trả lời bằng tiếng Việt. Commit và push chỉ khi người dùng bảo. Repo công khai: github.com/luoidacten/Auto-bat_VIP, nên commit bằng email noreply của GitHub (`git -c user.email=…`), không đưa thư mục ảnh gốc `Ảnh chung` (1,2 GB) lên trừ khi người dùng bảo.
- Không tự sửa các file thiết kế của người dùng (`THIET_KE_TONG`, `AI_CHIEN_DAU`, `AI_VO_DAI`, `6_TUONG_MAU`, `DOT_2`…`DOT_14`, `LOGIC_DOT_12`, `TAO_HINH_DOT_12`, `BAN_GIAO`, `VAI_TRO_VA_TRANG_BI`, `DO_HOA`, `TAO_HINH_VALERIUS_ELARA`, `AVATAR`, `THAY_DOI_1`). `DOT_*.md` là tài liệu tướng, số đợt trong đó **không phải** 14 đợt làm game.
- **Tạo hình 3D đã được duyệt** ("đẹp mướt, giữ phong độ này"), được làm tướng mới liên tục, không cần hỏi. Tướng mới làm trước, avatar làm sau.
- **`DOT_14.md` thay hoàn toàn `DOT_8.md`** (sáu thiếu nữ phép thuật, cảm hứng từ Madoka Magica, người dùng cho Claude tự chỉnh chiêu nào nhạt). Tên, trang phục, tạo hình phải là của riêng game, không chép dáng nữ thần hay ác quỷ của phim nào. Chỗ nào làm khác thì ghi ở đây.
- **`THAY_DOI_1.md` (26/12/2026) là bản mới nhất** của hồi máu, khiên, Lôi Minh, Chrono, Alice, Luca, Khan, Harika, Hakari, Yuki, Sniper, Olivia và 12 món đồ; các file `DOT` đã được người dùng sửa số theo nó. **Riêng Skill 1 của Olivia giữ bản đang có trong game** (chuỗi hạt, Thánh Cầu, Liên Kết), người dùng dặn bỏ qua phần S1 trong tài liệu.
- **Không dùng Tripo.** Người dùng đã duyệt tướng dựng bằng code (25/12/2026). Việc còn lại là chỉnh độ bóng, tiểu tiết, và **quan trọng nhất là ánh mắt, cảm xúc**.
- **Ảnh vẽ dùng bộ của người dùng trong `Ảnh chung`** (27/12/2026: avatar, ô chiêu, splash art), đè lên quy tắc cũ "không dùng avatar vẽ". `tools/anh.py` thu nhỏ vào `anh/`. Đủ 66/66 tướng. Bảng ô chiêu nào không theo lưới chuẩn thì khai ở `GHEP`, `TAY` trong `tools/anh.py`.
- **Không đo, không dò cân bằng nữa cho tới khi người dùng bảo** (28/12/2026: "rất tốn token, tôi tự chơi tự cảm nhận"). Tức là không chạy `can.py`, `tl2.py`, `vai.py`, `nh3.py`.
- **Thiếu hình gì thì vẽ bằng Gemini trong Chrome của người dùng**, đúng phong cách bộ có sẵn (xem mục "Icon vẽ").
- **Mẫu 3D phải giống splash art**: Zero cầm súng lục, Koda là người sói. Sửa tướng nào thì đặt cạnh `anh/splash/<id>.webp` mà so.
- **`THAY_DOI_2.md` (27/12/2026) là bản mới nhất**, đè lên `THAY_DOI_1.md` ở chỗ nào khác nhau. Các file `DOT` đã có số mới. Không tự sửa file này.
- **Đây cũng là game điện thoại.** Tính năng nào mới cũng phải bấm được bằng chạm, thử ở khung 844×390. Camera và cách xếp nút điện thoại học theo Liên Quân (người dùng yêu cầu 25/12/2026), xem mục "Màn hình điện thoại".

## Chạy và kiểm tra
- Chơi: bấm đúp `CHOI_GAME.bat` (cần Python), hoặc `python server.py` rồi mở http://localhost:8771.
- **Chơi mạng:** `CHOI_VOI_BAN.bat` (`server.py 8772 --mang --mo`), mọi người mở địa chỉ hiện trong phòng rồi gõ mã 4 số. Chỉ trong cùng mạng Wi-Fi; muốn chơi qua internet thì cần đưa `server.py` lên một máy chủ có địa chỉ công khai, chưa làm. Máy chủ mở từ trước khi có `mang.py` thì không có `/phong`, phải mở lại.
- Điện thoại: `CHOI_DIEN_THOAI.bat` (cổng 8772, mở ra mạng Wi-Fi nhà). `server.py` chỉ đưa ra thư mục trong `CHO_PHEP`, thêm thư mục mới thì phải khai vào đó.
- Kiểm tra luật: http://localhost:8771/tools/kiem_tra.html. Phải xanh hết (419 bài), bên dưới có thống kê máy đấu máy. Trang nặng, muốn nhanh thì mở nhiều trang song song với `?phan=luat1|luat2|luat3|moi|solo|dao|cap1|cap2` (`luat` là cả ba phần luật; `luatI.N` là phần I trong N phần, ví dụ `luat2.6`; `moi` là địa hình, tướng làm lại, Võ Đài, Lõi); hai bài "chiêu nào cũng được dùng" và "gục chưa dùng chiêu cuối" cần gộp số `thieu`, `uCuoi` của cap1 và cap2.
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
| `js/sim/vaitro.js` | **Mười một vai trò** (`VAI_TUONG`) và **Đòn Phép** (`DON_PHEP`): phần sát thương phép cộng vào đánh thường của tướng hệ phép |
| `js/sim/domoi.js`, `js/view/domoi.js` | 54 món đồ mới (42 theo `VAI_TRO_VA_TRANG_BI.md`, 12 theo `THAY_DOI_1.md`); hình của chúng ở `XL_DO` |
| `js/sim/mua.js` | Máy dựng đồ: `BO` theo vai, `RIENG` theo tướng, `boDo` đổi món theo đối thủ (`CHAN_HOI` giảm hồi máu, `KHIEN` phá khiên, `BUFF_MOI` đồ hỗ trợ), `bocTinh` là tính cách mua sắm bốc một lần mỗi trận |
| `js/sim/solo.js` | Trận Solo 5 hiệp: vàng, mua bán, cấp, `raLenh` |
| `js/view/chuanbi.js` | Màn chuẩn bị giữa hai hiệp |
| `js/sim/diahinh.js`, `js/view/diahinh.js` | **Địa hình**: tường dài, tường thấp, tường nứt, cổng đá xoay, thùng nổ, cổng dịch chuyển, ngọc phù. Đặt ở đâu thì khai trong `tuong`, `thung`, `cong`, `phu` của sân (`data.js`) |
| `js/sim/combo.js` | Chuỗi chiêu máy thuộc lòng của từng tướng (`COMBO`), chạy bằng `muaCombo` trong `maychung.js` |
| `js/sim/naodoi.js` | **Bộ não đội của Võ Đài** theo `AI_VO_DAI.md`: `NaoDoi` (một cái cho mỗi phe, ở `tran.nao[phe]`) giữ mục tiêu chung, thế, chiến thuật, mức kêu cứu, chiêu địch đã lộ; `raLenhDoi` là lệnh đội của người chơi. Chỉ quyết định; `maydoi.js` đọc rồi sửa ý định từng tướng |
| `js/sim/vodai.js`, `loinc.js`, `sandoi.js`, `maydoi.js` | Võ Đài: 4 đội, máu đội, ghép cặp, Bóng Ma; 18 Lõi; vòng hồn, hoa, Ấn trong trận 2 đấu 2; máy đánh theo cặp |
| `js/view/doivat.js`, `ketvong.js`, `rung.js`, `ngai.js` | Hình vòng hồn, hoa, Ấn; bảng kết quả vòng; sân Rừng Cổ Thụ, Ngai Võ Thần |
| `js/view/dao.js` | Ba sân vực (Đảo Mây, Hỏa Sơn, Bến Cảng), chỉ khác bảng màu `SAC` |
| `mang.py`, `js/mang.js` | Phòng chơi. `mang.py` là máy chủ WebSocket viết bằng thư viện có sẵn của Python: giữ phòng, đánh số và phát lại phím, ghi nhật ký hiệp. **Không biết gì về luật đấu.** `js/mang.js` nối, tự nối lại, đo độ trễ |
| `js/dongbo.js` | Ván qua mạng (`VanMang`): mọi máy cùng chạy một trận từ cùng hạt giống và cùng dãy phím, 30 khung phím mỗi giây. `Kenh` là một trận, `tre` là số khung để dành, so dấu vân tay mỗi vài giây |
| `js/sim/chac.js`, `goi.js` | Hàm toán ra kết quả giống hệt trên mọi máy; đóng gói trạng thái Solo, Võ Đài giữa hai hiệp |
| `js/view/phong.js` | Sảnh phòng: tạo, vào bằng mã, chọn ghế, tướng, sẵn sàng |
| `js/sim/tap.js`, `js/view/tap.js` | **Đấu Tập**: `BanTap`, các nút biến hình (`dsBien`), ép chiêu (`epChieu`), công tắc của hai bên; bảng 🎯 bên trái |
| `js/view/toon.js` | Chất 2 tông, viền mực, khối dựng hình |
| `js/view/rig.js` | Khớp xương, nội suy tư thế, bước chạy, vải và tóc lò xo |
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
| `js/view/gapgo.js` | Lời thoại và hình khi hai thiếu nữ gặp nhau. Không đụng luật |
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
| `tools/may/don.ps1` | Tắt Chrome ẩn và máy chủ thử còn sót (chỉ những cái có hồ sơ `tools/may/hs_*`) |
| `tools/may/ben.py cấp lệch [id…]` | Có id thì mỗi tướng đó đấu một trận trên cả 8 sân. Không có thì mỗi tướng đấu trọn một trận có hình, luân phiên 8 sân, bắt lỗi, số hỏng, hiệu ứng sót |
| `tools/may/chandung.py` | Chụp lại `anh/chandung.webp` cho menu. **Chạy lại khi thêm tướng hoặc sửa đầu tóc** |
| `tools/vong.html` | Đấu vòng tròn mọi tướng: `__vong`, `__dau`, `__sua` |
| `js/sim/bangdan.js`, `js/view/sung.js` | Băng đạn, tự nạp (`u.bang`); lóe nòng `loaNong`, vệt đạn `danVach`, vòng nạp đạn |
| `js/view/moitruong.js` | Vòng lửa; đá lở, sét, dung nham (`DaLo`); sóng (`Song`) |
| `tools/can_bang.html` | Đấu thử hàng loạt với số sửa tạm. `__so(n, đồ, số, món, lệch)`: từng hiệp có đồ. `__dao(n, cấp, MEP, LUAT, idSân, sửaSân)`: trên một sân. Chạy nhiều trang song song cho nhanh. `__cb([['valerius','elara',9]], 60, { valerius: { 'chiso.tocChay': 3.6 } })` |
| `js/view/san.js` | Hai sân có tường (Đấu Trường, Đền Sấm), khác bảng màu `SAC` |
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
- HUD: máu của mình xanh lá, đồng đội xanh dương, địch đỏ. Dòng báo nguy hiểm ở `canhBao` trong `giaodien.js`.
- **Chỗ nút chạm không khai trong CSS nữa**: mặc định ở `CHO`, `MAC_DINH` của `tuychinh.js`, người chơi đè lên bằng `ab_nut` trong trình duyệt, `ChamTay.xep()` đặt lên màn. Thêm nút chạm mới thì thêm vào `MAC_DINH`, `TEN_NUT`, `HINH_NUT` (`caidat.js`).
- **Phím:** mọi chỗ xử lý phím vẫn đọc mã gốc (`KeyQ`, `Space`…); `maGoc()` đổi phím người chơi gán về mã gốc. Hiện tên phím thì dùng `tenPhim()`, đừng viết cứng chữ "Q". Thêm phím mới thì khai vào `VIEC`. Riêng Z X V B của lệnh đội chưa đổi được.
- Người chơi đổi nút, phím được cả giữa trận từ màn Tạm dừng.

## Icon vẽ (đồ, phép, Lõi, lệnh, chiến thuật)
- Danh sách và lời tả ở `tools/icondo.json`, mỗi bảng 5 × 3 = 15 hình. `python tools/icondo.py loi do1` in lời dặn đầy đủ cho Gemini, mỗi bảng một cuộc trò chuyện mới; lời dặn giống nhau nên phong cách vẫn đồng nhất.
- Ảnh gốc để ở `Ảnh chung/icon_do/do1.png`…, rồi `python tools/icondo.py cat` ra `anh/do.webp` và `js/view/bodo.js`. Món nào chưa có hình thì tự dùng emoji cũ.
- Thêm món mới: thêm một bảng `do10` (đủ 15 ô, thiếu thì vẽ thừa) rồi cắt lại.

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

## Quy ước tự chọn vì tài liệu chưa nói
- 1 đv = 1 đơn vị 3D. Tầm tính từ tâm người đánh tới mép người bị đánh.
- Mỗi cấp tướng 1 điểm chiêu, máy tự cộng theo `uuTien` trong `data.js` (học đủ 3 chiêu trước). Chiêu cuối lên ở cấp 6, 11, 15.
- Đẩy gần song song với tường thì trượt theo, không tính đập tường.
- Khiên Chắn đỡ cung 150° phía trước, đi chậm 30% khi giơ. Kéo Căng Dây giữ được thêm 2 giây sau khi đầy.
- Đẩy và choáng làm ngắt chiêu đang gồng, trừ Khiên Chắn (không bị đẩy).
- Hủy Kéo Căng Dây giữa chừng: mất mana, hồi chiêu còn một nửa.
- Avatar nộ chỉ sáng khi đang tung hoặc đang hưởng chiêu cuối.
- Đá lở: từ giây 12, mỗi 9 giây rơi 2 hòn (mỗi bên 1), báo trước 1,2 giây, choáng 0,5 giây, không gây sát thương.
- Vòng lửa: tâm giữa sân, từ giây 45, khép từ góc sân về bán kính 2,6 trong 40 giây. Chiêu bất tử đỡ được lửa cho tới khi hết giờ.
- Nhiều hiệu ứng làm chậm thì lấy cái mạnh nhất, tăng tốc thì cộng dồn.
- Tướng vẽ nhỏ lại 0,86 (`CO_TUONG`), vòng chân và luật giữ nguyên.
- **Đồ và nhánh:** Mưa Băng bán kính 1,5; khiên Bất Khuất 4 giây; Bộ Pháp chạy lùi 12→24%; phép bổ trợ chỉ chọn trước hiệp 1; biểu tượng đồ tạm dùng emoji. Phím: Space phép, 1 trang bị, 1 2 3 mệnh lệnh khi làm huấn luyện viên.
- **Sân vực:** 5 giây đầu có rào sáng. Đi bộ thì dừng ở mép, chỉ bị đẩy mới rớt. Đang bay ra ngoài vẫn dùng được Tốc Biến, Neo. Bất tử rớt vẫn chết. Từ giây 45 rìa vỡ mỗi 6,5 giây (`voCo`), ai đứng trên mảng vỡ mất 15% máu và bị hất vào trong.
- **Bệ bật:** hồi 6 giây, bật vào trong 5 đv. Hỏa Sơn có 4 luồng khí nóng, Bến Cảng có 2 vòi nước: **tự thêm**, tài liệu chỉ ghi bệ mây cho Đảo Thiên Không. Thiếu chúng thì tướng đánh xa thua 80–95%.
- **Nguy hiểm trong sân** khai ở `hai` và `song` của từng sân. Sát thương tự chọn: sét 70 +6/cấp, dung nham 80 +7/cấp (đều là phép).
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
- **DOT_13 (Antony, Cassia):** thêm vai trò thứ mười một `dauHH` (đấu sĩ hỗn hợp) cho Antony; thưởng cộng dồn của Antony giảm còn `1,2 + 0,12 × cấp`. Mục "móc" của hai tướng nằm ngay đầu file `antony.js`, `cassia.js`.
- **DOT_9:** Dracula: giá máu tính theo máu hiện có, dưới 3% thì không ra chiêu; hút máu và sát thương cao hơn tài liệu. Batter: bóng địch phản về không đỡ được thì ăn 50%. Tesla: lưới điện là vùng trong tam giác cột. Lôi Minh: dưới 3 giáo thì S3 cắm thêm, đủ 3 mới thu; Trời Phạt là trúng S4 (tài liệu ghi hạ gục). Rannata: vào trận có 100 than, tàu vào từ đầu ray gần địch. July: 3 trong 8 làn cắt qua địch.
- **DOT_10:** Sniper: phải đứng yên mới bám, mép vực không tính là chỗ bám; Dấu Cộng là tường thật hình chữ X, đạn của Sniper đi xuyên; bị ngắt khi ngắm thì hoàn nửa hồi chiêu. Aurum: đủ nguyên tố mà lấy thêm thì đẩy cái cũ nhất ra. Classic: S3 xì hơi có gây sát thương (tài liệu không ghi), bấm lại để xì sớm.
- **DOT_11:** Helsa: Ấn Lây trong Solo = dấu nổ đau hơn 20% (không có ai để lan); Săn Đêm không bật lúc đang bị lộ, choáng, gồng chiêu. Gorm: sát thương của Răng và Nhai tính lúc phun ra; nuốt toàn đạn hay đồ vật thì nhổ trả một cục nhầy (60% sát thương, đẩy 1,5); ngậm tối đa 1,2 giây rồi tự phun, có mũi tên báo hướng 0,3 giây; không nuốt được người miễn khống chế, Khăn Thủy Ngân hoặc làm Gorm choáng thì thoát ra. Regina: Hồi Sức bấm được cả khi choáng; có nhánh Phong Hậu thì máy không tự bấm S4; Cờ Hiệu 30 giáp; hồi sinh mất 0,35 giây; hai khiên Bảo Hộ nổ trúng cùng người thì cái sau còn 50%; S3 ngắm hướng có cả cờ lẫn địch thì lao vào địch. **Số của Regina khác tài liệu** vì bản đúng số đánh một hiệp mất 100 giây: trong Solo hồi 6% sát thương gây ra (tài liệu 12%), giáp cạnh cờ ×0,4 (tài liệu ×1,5), giảm sát thương ở S3 còn 60%, khiên S1 50→130 +3% máu, S2 hồi 8→13%, đổi lại SMVL và nổ S1 cao hơn; máy Solo mua đồ gây sát thương.
- **Helsa, bổ sung người dùng yêu cầu 26/12/2026** (không có trong `DOT_11.md`; số người dùng cho: khóa 10 giây, trần 25%, Diệt Quỷ 50% và 25% máu; phần còn lại tự chọn, nằm ở `CAT`, `KHOA`, `DIET` trong `helsa.js`):
  - Còn Dấu Tà Ma trên người: −30% hồi máu và giáp ảo mới. Trúng Phán Quyết hoặc dấu nổ: −45% trong 4 giây. Trong Không Khoan Nhượng thành −45% và −60%.
  - Mỗi lần trúng chiêu (S1, S2, dấu nổ) **khóa 7% máu tối đa 10 giây**, trong chiêu cuối là 12%, cộng dồn tới 25%, trúng lại thì tính giờ lại. Khóa **không trừ máu đang có**: phần bị khóa mà mất rồi thì không hồi lên lại được. Hồi máu bị khóa chặn không tính là hồi dư.
  - Nội tại **Diệt Quỷ**, tự chạy với mọi địch còn sống: dưới 50% máu khóa 10% và −10% hồi máu, giáp ảo; dưới 25% khóa 30% và −25%. **Cộng thẳng vào các nguồn khác và vượt được trần 60%** (cao nhất 85%, khóa cao nhất 55%).
  - Máy cầm Helsa không mua đồ giảm hồi máu vì đồ không cộng với chiêu, chỉ lấy mức cao nhất.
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
- **Võ Đài:** hòa thì mỗi đội mất một nửa; Ấn giữ 2 giây, mở lại sau 12 giây; hoa mọc lại sau 15 giây; sân phóng to 30/22 lần. Bụi rậm: đứng trong bụi thì địch chỉ thấy khi vào cùng bụi, tới gần 2,2 đv, hoặc trong 1 giây sau khi bạn ra đòn hay trúng đòn.
- **AI đội Võ Đài** (theo `AI_VO_DAI.md`), chỗ tự chọn hoặc làm khác:
  - Bạn ngã thì **chạy thẳng tới vòng và đứng ở mép phía địch**, không "kéo địch ra xa rồi mới cứu" như tài liệu: đo thấy kéo ra thì gần như không bao giờ cứu được (4/287).
  - Địch đứng trong vòng thì tiến độ cứu dừng, vòng hồn vẫn tàn dần với nửa tốc độ. Người cứu bị choáng thì tạm dừng, bị đẩy ra khỏi vòng thì tiến độ tụt 1,5 giây mỗi giây.
  - **Chống khóa cứng** (`khoaCung` trong `sandoi.js`): bị khống chế liền 3 giây trong 5 giây thì miễn khống chế 2 giây.
  - Lệnh đội: Đánh nó, Cùng rút, Tung chiêu cuối, Bảo vệ. 5 lượt mỗi vòng, cách nhau 5 giây. Huấn luyện viên bấm 1 2 3 4, tự chơi bấm Z X V B, điện thoại thì chạm nút rồi chạm tướng. Chọn chiến thuật ở tab "Chiến thuật đội" lúc chuẩn bị.
  - `phoiHop: [a, b]` của `TranDau` chỉ dùng để đo: `false` là ai lo thân nấy (không thưởng chung mục tiêu, không cứu), `'cu'` là máy đợt 13.
  - Phần chơi mạng trong tài liệu để dành cho đợt 14.
- **Màn hình điện thoại (học Liên Quân, 25/12/2026):**
  - Camera (`camKhoa` trong `main.js`) chỉ dùng khi cầm máy ngang và **tự chơi**: khóa vào tướng của mình, độ xa cố định (`KHUNG`: Gần 14,4, Vừa 16,4, Xa 18,8; Võ Đài xa thêm 10%), ngả về phía địch một phần, chỉ lùi thêm tối đa 20% khi địch sắp ra khỏi khung. Chọn ở Cài đặt, mục "Góc nhìn điện thoại". Ngồi xem, huấn luyện viên, lúc kết thúc và máy tính vẫn dùng khung ôm cả hai người.
  - Địch ở ngoài khung thì có ảnh tròn ở mép màn chỉ hướng (`veMep` trong `giaodien.js`).
  - **Cụm nút (người dùng gửi ảnh, 28/12/2026): càng ít che sân càng tốt.** Bảng `CHO` trong `tuychinh.js`: vòng trong là bốn chiêu ôm sát nút đánh (74 điểm), vòng ngoài là nút phụ, mỗi nút nằm ở kẽ giữa hai chiêu, cách chúng 8–9 điểm (gần nhưng không dính, vì lần trước bị chê dính). **Không ghi tên chiêu dưới nút.** Cả cụm nằm gọn trong 223×222 điểm, màn dọc dùng chung một cách xếp. Cần chạy nhỏ và mờ, chạm vào mới rõ. Nút lệnh huấn luyện viên một hàng thấp.
  - Bảng máu gọn lại hai bên đồng hồ, nút dừng ở góc phải trên, thanh máu trên đầu có huy hiệu cấp.
  - Vùng ✕ hủy phải cách tâm mọi nút chiêu ít nhất 55 điểm, không thì kéo ngắm về phía đó là bị hủy. Dời nút nào cũng chạy lại `cham.py`, nó tự báo "SÁT NÚT HỦY".
  - Cỡ nút theo biến `--u`, khai ở cả `body.cham` và `#cham`. Màn dọc: nút dừng xuống giữa mép phải, cần chạy dịch sang trái.
- Đã đề xuất, người dùng chưa phản đối: chiêu cuối lên ở cấp 6/11/15; bị kéo qua mép vực cũng tính văng khỏi sân.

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
