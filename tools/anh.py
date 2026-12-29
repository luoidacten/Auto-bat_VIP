"""Làm ảnh nhỏ cho game từ bộ ảnh gốc trong "Ảnh chung" (không đụng vào ảnh gốc).
python tools/anh.py            làm tất cả
python tools/anh.py koda zero  chỉ làm vài tướng (bảng js/view/boanh.js vẫn ghi đủ)
python tools/anh.py menu       chỉ ghép lại ảnh menu từ các avatar đã có
Ra: anh/splash/<id>.webp, anh/avatar/<id>[_dạng].webp (3 cột × 2 hàng), anh/chieu/<id>.webp (dải ô chiêu),
    anh/chandung.webp + .json (ảnh menu; tướng chưa vẽ thì giữ hình chụp từ mẫu 3D) và js/view/boanh.js (ô nào là chiêu nào).
Cần Pillow, numpy, scipy."""
import os, sys, json, io, time
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = os.path.join(GOC, 'Ảnh chung'); RA = os.path.join(GOC, 'anh')
O, AV, CD = 112, 176, 128          # cạnh một ô chiêu, một ô avatar, một ô ảnh menu

# Mỗi tấm icons đọc từ trái sang phải, trên xuống dưới. Tên là `kieu` của chiêu; nt = nội tại; '-' = ô chưa dùng.
O_CHIEU = {
 'alice': {'icons': 'nt tauThoat phiDaoA luotDamA aoAnhA hienDaoA hopAo thoatHiemA vanBienA'},
 'aria': {'icons': 'nt notDo notXanh notVang giaoHuong ganKet'},
 'ariston': {'icons': 'nt thietTram boDao theThuA loiNguyen phanQuyetA'},
 'aurelia': {'icons': 'nt ruyBang loatSung duRuyBang phaoRuyBang', 'icons_phuthuy': 'moiTra thiNu thatNo khongVe tronAm'},
 'aurum': {'icons': 'nt luuHuynh thuyNgan muoiTrang daTrietGia'},
 'bachdiep': {'icons': 'nt loanTram kiemTranB kiemHo thienKiem'},
 'batter': {'icons': 'nt vungGayB tuNemB truotGonB danhBatB homeRunB'},
 'boran': {'icons': 'nt riuPhao giatXich cuongPhongB tuyetLo bangMa'},
 'borg': {'icons': 'nt chopQuat traDon gongMinh voDai'},
 'caelus': {'icons': 'nt maTran phanXaC dayTam tiaRa nghichDao'},
 'cassia': {'icons': 'nt hienTe laoThuong huyetTram huyetVuC thuongMorvath quyChien'},
 'chrono': {'icons': 'nt chuyenTheC dongNang lienXa buocNang noCu', 'icons_neo': 'haiVien muaDanN luotAnh veAnh lienHoa doiSen'},
 'classic': {'icons': 'nt damThang lanBong phongLen chamCuoi'},
 'clint': {'icons': 'nt bangSung napKhan banNhay - hoiRong'},
 'dahlia': {'icons': 'nt canhDoc doatRoi buocMan doiRoi haMan'},
 'death': {'icons': 'nt doatMenh phanQuyet xoayLiem toiLiem goiHon'},
 'dracula': {'icons': 'nt hutMauD mongDem bayDoi trangDo'},
 'elara': {'icons': 'nt non lien keo nhay thantien'},
 'florian': {'icons': 'nt luotF tuAnF phanAnh theThuF kiemThe'},
 'galo': {'icons': 'nt loDoc bomKhi nhayLuiG daiDich quaLieu', 'icons_thu': 'songTrao ngoamCan quangG hongXung thoSanG veNguoi'},
 'gideon': {'icons': 'nt canKiem quetNgang boDoc diaChanG khaiThien'},
 'hakari': {'icons': 'nt lienTram apSat gatDan voTanTram'},
 'harika': {'icons': 'nt tramH thamDo yChiH phanQuyetH chinhBuocH'},
 'helsa': {'icons': 'nt dauTaMa voHinhH - phanQuyetHs nhaoLon khongKhoan'},
 'ignatius': {'icons': 'nt vongLuaI cauLua daiCau dichChuyen thienThach'},
 'jack': {'icons': 'nt quatCo coQuay lanNe nhaCai'},
 'joker': {'icons': 'nt phiBaiJ rutBaiJ traoBai muonPhep vanCo'},
 'july': {'icons': 'nt sonDuongJ goiDan danHoVe daiDiCu cuoiDauDan'},
 'justus': {'icons': 'nt kiemPhat quangHo tiaPhan phapTranJ'},
 'kazuki': {'icons': 'nt nghichTram taTram huuTram tramVuc kiemQuyet kiemQuyet:AB kiemQuyet:BA kiemQuyet:BB kiemQuyet:LV'},
 'kip': {'icons': 'nt vetNut veNut daoToaDo hienLung hienNeo vomXoay tronTim'},
 'koda': {'icons': 'nt bamTuong caoLoan xeToac voMoi thuTinh'},
 'kurena': {'icons': 'nt mocXich thuongTran raoXich hongLien', 'icons_phuthuy': 'xungPhongK phanAnhKy doiNgua denLongDo doanKyDo dungVo'},
 'loiminh': {'icons': 'nt loiToc loiBo loiVu thienLoi thuThuong'},
 'luca': {'icons': 'nt doiBoChieu sanKhauL buocNhay taoDang laoHong veHong laBaiCai doiNanNhan'},
 'lyra': {'icons': 'nt bongBong songDang dongChay hongThuy'},
 'mira': {'icons': 'nt tenSang vongTen buocSang nguyenUoc gieoHV cauVong hoaNoi theGioiHoa nangDat', 'icons_phuthuy': 'tayTrang vongOm muaNguoc cuuRoiHet reTroi'},
 'mirage': {'icons': 'nt bienAnh tanAnhM daoGuong bungTay hopTu phanThanM doiPhan'},
 'mochi': {'icons': 'nt khucKen bongOmM keoNhun tiecBanh lanBanhM', 'icons_phuthuy': 'canRan cuonTron phunKem bungAm lotXac'},
 'olivia': {'icons': 'nt dayThanh dayThanh:cau lienKetO thanhThe thanhLeO banPhuoc cauNguyen'},
 'percy': {'icons': 'nt tranNo mocDap luotTran lienChau'},
 'phong': {'icons': 'nt toanPhong batDien meTung gioRu nghichChuyen', 'icons_3chieugio': 'toanPhong:T toanPhong:N meTung:N gioRu:N gioRu:T batDien:N'},
 'rannata': {'icons': 'nt datRay goiTau beGhi tauTocHanh lenTau'},
 'ratok': {'icons': 'nt mocSat keoXich bocPhaHuc tuXich tanPha'},
 'raven': {'icons': 'banTia quaSoi khoiAnR manDem doiSungR xaDanR quaChien phongLuuR bayQuaR'},
 'rinne': {'icons': 'nt kiemLuot tuongKiemS gatNuoc kiemVuC hoanViR', 'icons_phuthuy': 'banhXe daiKiemR caoTrao manCuoi vungDua'},
 'roxie': {'icons': 'nt datU boomKhoa batNgo goiTZ namCham tzDam tzLua tzHuc tuHuy'},
 'ryoma': {'icons': 'nt kiemKhi cuHop giatVe nhatDao dotThich thuanBo voAnh'},
 'seren': {'icons': 'nt bomGioS baNong tuaLaiS muaDanTG vietLai xoayTrang gapSan demKhongSang buongTay', 'icons_phuthuy': 'kimQuet dieuHanh gioChet demHanhHinh diemDanh'},
 'sniper': {'icons': 'nt phatXuyen dauCongS giatSung dinhMenh buiLum'},
 'tesla': {'icons': 'nt camCotT luoiDienT doiCotT baoDienTu'},
 'theron': {'icons': 'nt quetChan lienDam xungPhong thuongNhay muaThuong'},
 'tsukiyo': {'icons': 'nt doiPhai hoaCau bayTroi theThanT hacNguyet', 'icons_tatsat_anthan': 'loanTieu tamTrong yenMac huyenAnh thuanTram songNhan phanPhao songAnh'},
 'valerius': {'icons': 'nt xoay quet dam khien battu'},
 'vector': {'icons': 'nt taiKich radar bomTu phaoHK'},
 'vesper': {'icons': 'nt anhBo hienSau phiDao xuyenTam anThanV baoDao'},
 'victoria': {'icons': 'nt chuyenTheV menhLenh phatLuc luotLuc phaoRoi', 'icons_co_ar': 'quetVanh camCo nhoCo xungPhongV loatDan luuDan baoLua'},
 'wukong': {'icons': 'nt dinhThan phongCon trucThich hoanhTao kinhThien daiThanh'},
 'zero': {'icons': 'nt khoaMuc - xaBang nhayLuiZ bangNo'},
 'gorm': {'icons': 'nt dichNhay nghienNat hapThu phunNguoi duoiAn'},
 'khan': {'icons': 'nt phongTram phaPhong phongBo thamPhan', 'icons_viemhinh': 'phiDaoK hoaBo lienThich rangBuoc'},
 'lan': {'icons': 'nt buaNo buaTroi buaHoi ungBien loiNguyenL'},
 'minh': {'icons': 'nt luuDanM bayCongNghe luotChienThuat phuongAnCuoi'},
 'regina': {'icons': 'nt baoHoQ phucSinh baoVeR batDiet ganKetR'},
 'yuki': {'icons': 'nt theCung bangHoa khienTru khienTru:tru bangLong'},
 'antony': {'icons': 'nt goiGiao nemGiaoHet troiLenA khoiHoangKim rangBuocA binhMinhA'},
 'augustus': {'icons': 'nt chuyXich - dungTruoc khienDan banPhuocA'},
 'aurelion': {'icons': 'nt anVuKhi doiVK vuongQuocA tramVuong theThuK boNui gamVang khienXung khienVang', 'icons_phep': 'xuyenVanA kimThuong baoDaoA batLui chongThuong bongVang'},
}
# Tấm chung 5 × 3 = 15 ô ở "Ảnh chung/icon_tuong" (Gemini vẽ, một tấm nhiều tướng): 'tướng:kieu' đọc từ trái sang phải, trên xuống dưới; đè lên hình cũ cùng tên
CHUNG = {
 'i1': 'livor:nt livor:vungAcidL livor:cuaTa livor:gioCuaTa livor:truonL livor:hienHinh yamada:nt yamada:doanNghia yamada:truyHonY yamada:camKiemY yamada:thuKiem yamada:kiemTrungY yamada:tramBaoThu antony:khoiHoangKim antony:troiLenA',
 'i2': 'euclid:nt euclid:gieoKhoi euclid:tamTram euclid:hoanDoi euclid:doiO euclid:buocGay euclid:kichNo euclid:tiepTe euclid:thienLao euclid:cungSup pactum:nt pactum:dongXuLan pactum:giaoKeoPC pactum:hetVan pactum:tatTay',
 'i3': 'cresia:nt cresia:nguyetQuang cresia:quangTien cresia:buocTrang cresia:nguyetThuc cresia:vongMuaC cresia:amLuu cresia:buocNangC cresia:nhatDieu zafir:nt zafir:vuotBao zafir:manDemZ zafir:baoVoZ zafir:sanDemZ zafir:canCoZ',
 'i4': 'kestrel:nt kestrel:ngamBanK kestrel:buongTheK kestrel:muiCat kestrel:catLuu kestrel:thienNhan kestrel:boNhaoK koda:canGiu ariston:tatNguyen phong:locKepP phong:xuongLoc phong:vomNo dahlia:truyVetD aurelia:kenRuy yuki:tuyetRoi',
 'i5': 'lazarus:nt lazarus:tayMoLZ lazarus:goiDanLZ lazarus:nghiaDiaLZ lazarus:quanDoanLZ lazarus:noLinhLZ lazarus:doiXacLZ lazarus:voHinhLZ lazarus:troiDayLZ arthur:nt arthur:kiemHiepSiA arthur:kiemQuangA arthur:banTronA arthur:muoiHaiGheA arthur:buocToiA',
 'i6': 'arthur:vuongDaoA arthur:dapLoiA arthur:phanQuyetKA arthur:rutKiemA belphegor:nt belphegor:epB belphegor:hatB belphegor:nemDaB belphegor:hutB belphegor:dayB belphegor:doiChoB belphegor:hoDenB belphegor:hoTrangB belphegor:daoTrongLucB belphegor:daoTrongLucB:trang',
 'i8': 'so7:nt so7:phiKeo7 so7:chiTay7 so7:giaDang7 so7:tachKeo7 so7:doiVK7 so7:xichDao7 so7:maDaoBo7 so7:bienAnh7 so7:vanDao7 so7:vanNhan7 so7:nhatCuoi7 lucy:nt lucy:tinhLinhTien lucy:anNapL',
 'i9': 'lucy:kyThuatL lucy:buocLaL lucy:camQuanL lucy:ketTichL grimm:nt grimm:huyetAnhKich grimm:huyetAnhSat grimm:huyetAnhBo grimm:aoBongToi grimm:doatMenhG roxie:tzTenLua roxie:scRaiTham roxie:scBaoTL roxie:scTangLuc roxie:scVeTinh',
 'i7': 'lazarus:doiXacLZ lazarus:voHinhLZ arthur:kiemQuangA arthur:buocToiA arthur:vuongDaoA arthur:dapLoiA arthur:phanQuyetKA arthur:rutKiemA belphegor:nt belphegor:doiChoB kestrel:ngamBanK kestrel:buongTheK kestrel:muiCat pactum:hetVan arthur:nt',
}
# Chiêu chưa có hình riêng thì mượn hình gần nghĩa nhất của chính tướng đó
MUON = {'koda': {'canGiu': 'nt'}, 'ariston': {'tatNguyen': 'loiNguyen'}, 'phong': {'locKepP': 'toanPhong', 'xuongLoc': 'toanPhong:N', 'vomNo': 'gioRu:T'}, 'dahlia': {'truyVetD': 'doatRoi'},
        'mira': {'ngocCho': 'reTroi'}, 'seren': {'ngocCho': 'diemDanh'}, 'rinne': {'ngocCho': 'vungDua'}, 'aurelia': {'ngocCho': 'tronAm', 'kenRuy': 'tronAm'}, 'kurena': {'ngocCho': 'dungVo'}, 'mochi': {'ngocCho': 'lotXac'}, 'yuki': {'tuyetRoi': 'nt'}}
# Ô ghép: hình chính, góc dưới phải có hình phụ thu nhỏ trong vòng tròn. Aurelion đổi vũ khí: hiện vũ khí sắp lấy và dấu đổi
GHEP = {'aurelion': {'bc' + a: (b, 'doiVK') for a, b in (('Kiem', 'tramVuong'), ('Riu', 'boNui'), ('Khien', 'khienXung'), ('Cung', 'xuyenVanA'), ('Thuong', 'kimThuong'), ('Dao', 'baoDaoA'))}}
# Tấm nào máy không tự nhận đủ khung thì ghi tâm ô (theo phần của chiều ngang, chiều dọc) và cạnh ô (theo chiều ngang)
TAY = {'antony/icons': (0.1475, [(x, 0.301) for x in (0.2415, 0.4131, 0.5858, 0.7574)] + [(x, 0.6447) for x in (0.3279, 0.4995, 0.6721)]), 'rannata/icons': (0.2158, [(x, y) for y in (0.2804, 0.7209) for x in (0.2284, 0.5, 0.7716)]), 'minh/icons': (0.2116, [(0.213, 0.282), (0.499, 0.282), (0.785, 0.282), (0.357, 0.718), (0.643, 0.718)])}


# Khuôn mặt nằm ở đâu trong splash (phần trăm ngang, dọc), để cắt ảnh kiểu nào cũng còn thấy mặt
MAT = dict(so7=(41,25), lucy=(48,27), grimm=(46,17), antony=(58,18), augustus=(43,24), pactum=(54,24), zafir=(59,23), euclid=(50,24), kestrel=(58,28), cresia=(57,20), lazarus=(46,24), arthur=(42,21), belphegor=(27,27), livor=(38,22), yamada=(47,20), alice=(42,18), aria=(34,35), ariston=(54,22), aurelia=(57,18), aurum=(55,22), bachdiep=(55,22), batter=(31,18), boran=(48,22), borg=(35,22), caelus=(48,25), cassia=(42,45), chrono=(40,18), classic=(60,28), clint=(39,20), dahlia=(58,15), death=(48,20), dracula=(42,20), elara=(55,22), florian=(41,20), galo=(47,27), gideon=(53,17), gorm=(52,25), hakari=(50,25), harika=(48,22), helsa=(53,22), ignatius=(53,20), jack=(43,20), joker=(54,27), july=(51,20), justus=(50,22), kazuki=(56,27), kip=(52,22), koda=(61,28), kurena=(52,27), loiminh=(55,30), luca=(47,15), lyra=(53,22), mira=(50,22), mirage=(55,15), mochi=(55,22), olivia=(44,18), percy=(57,20), phong=(54,20), rannata=(47,22), ratok=(47,24), raven=(38,23), rinne=(59,30), roxie=(42,35), ryoma=(55,22), seren=(64,27), sniper=(42,25), tesla=(61,28), theron=(47,25), tsukiyo=(53,22), valerius=(46,18), vector=(41,25), vesper=(41,22), victoria=(50,20), wukong=(50,27), zero=(64,20), aurelion=(54,18), khan=(54,18), lan=(57,20), minh=(51,19), regina=(55,33), yuki=(70,30))


def ghi(p, chu):
    """Ghi đè tại chỗ: mở kiểu 'w' đôi lúc bị Windows từ chối khi máy chủ đang đọc tệp"""
    with open(p, 'r+' if os.path.exists(p) else 'w', encoding='utf8', newline='\n') as f: f.write(chu); f.truncate()


def luu(im, p, **k):
    b = io.BytesIO(); im.save(b, 'WEBP', **k)
    for lan in range(8):                                            # máy chủ hay trình duyệt đang đọc thì Windows không cho cắt đuôi tệp, chờ rồi thử lại
        try:
            with open(p, 'r+b' if os.path.exists(p) else 'wb') as f: f.write(b.getvalue()); f.truncate()
            return
        except PermissionError:
            if lan == 7: raise
            time.sleep(0.4)


def tep(d, ten):
    for duoi in ('.png', '.jpg', '.jpeg', '.webp'):
        p = os.path.join(G, d, ten + duoi)
        if os.path.exists(p): return p
    return None


def khung(im, can):
    """Tâm từng ô, xếp theo hàng. Ô chiêu sáng hơn nền nên lọc theo độ lệch so với màu nền, thử nhiều ngưỡng rồi lấy lần được nhiều ô nhất"""
    W, H = im.size; k = W / 480; a = np.asarray(im.resize((480, round(H / k)), Image.BOX)).astype(int); d = np.abs(a - np.median(a.reshape(-1, 3), axis=0)).sum(2); tot = []
    for ng in (60, 78, 100, 125, 150, 180):
        for gian in (3, 1):
            m = d > ng; m[:12] = m[-12:] = 0; m[:, :10] = m[:, -10:] = 0
            if gian > 1: m = nd.maximum_filter(m, 3)
            m = nd.binary_opening(nd.binary_fill_holes(m), np.ones((9, 9))); L, _ = nd.label(m); r = []
            for i, (sy, sx) in enumerate(nd.find_objects(L)):
                w, h = sx.stop - sx.start, sy.stop - sy.start
                if 62 <= w <= 118 and 62 <= h <= 118 and 0.85 < w / h < 1.18 and (L[sy, sx] == i + 1).mean() > 0.72: r.append(((sx.start + sx.stop) / 2, (sy.start + sy.stop) / 2, max(w, h)))
            if r: M = np.median([q[2] for q in r]); r = [q for q in r if 0.86 * M < q[2] < 1.2 * M]
            if len(r) > len(tot): tot = r
    M = float(np.median([q[2] for q in tot])); tot.sort(key=lambda q: q[1]); hang = []
    for q in tot:
        if hang and abs(hang[-1][0][1] - q[1]) < M / 2: hang[-1].append(q)
        else: hang.append([q])
    for h in hang: h.sort()
    if sum(map(len, hang)) == can - 1 and len(hang) == 2 and len(hang[1]) == len(hang[0]) - 1: hang[1].append((hang[0][-1][0], hang[1][0][1], M))      # thiếu đúng ô cuối: suy từ hàng trên
    return M * k, [(q[0] * k, q[1] * k) for h in hang for q in h]


def lam(id_):
    ra, loi = {'chieu': {}, 'dang': []}, []; p = tep(id_, 'splash')
    if not p and id_ not in O_CHIEU and not any(id_ + ':' in ds for ds in CHUNG.values()): return id_, None, loi
    if not p: ra['ksp'] = 1                                         # có ô chiêu mà chưa có splash: trong game dùng ảnh chụp từ mẫu 3D
    else: luu(Image.open(p).convert('RGB').resize((1344, 756), Image.LANCZOS), os.path.join(RA, 'splash', id_ + '.webp'), quality=80, method=6)
    for ten in ('avatar', 'avatar_phuthuy', 'avatar_sao', 'avatar_neo'):
        p = tep(id_, ten)
        if not p: continue
        dang = ten[7:]; im = Image.open(p).convert('RGB'); w, h = im.size; c = min(w / 3, h / 2); T = Image.new('RGB', (AV * 3, AV * 2))
        for i in range(6):
            x, y = (i % 3 + 0.5) * w / 3, (i // 3 + 0.5) * h / 2; r = c * 0.485; T.paste(im.crop((round(x - r), round(y - r), round(x + r), round(y + r))).resize((AV, AV), Image.LANCZOS), (i % 3 * AV, i // 3 * AV))
        luu(T, os.path.join(RA, 'avatar', id_ + ('_' + dang if dang else '') + '.webp'), quality=84, method=6)
        if dang: ra['dang'].append(dang)
        else: T.crop((0, 0, AV, AV)).resize((CD, CD), Image.LANCZOS).save(os.path.join(RA, 'avatar', id_ + '.cd.png'))
    o = []
    for ten, ds in O_CHIEU.get(id_, {}).items():
        ds = ds.split(); p = tep(id_, ten)
        if not p: loi.append(f'{id_}: thiếu {ten}'); continue
        im = Image.open(p).convert('RGB'); W, H = im.size; t = TAY.get(f'{id_}/{ten}'); M, tam = (t[0] * W, [(x * W, y * H) for x, y in t[1]]) if t else khung(im, len(ds))
        if len(tam) != len(ds): loi.append(f'{id_}/{ten}: cần {len(ds)} ô, thấy {len(tam)}')
        for k, (x, y) in zip(ds, tam):
            if k == '-': continue
            r = M * 0.405; ra['chieu'][k] = len(o); o.append(im.crop((round(x - r), round(y - r), round(x + r), round(y + r))).resize((O, O), Image.LANCZOS))
    for tam, ds in CHUNG.items():
        ds = [q.split(':', 1) for q in ds.split()]; p = tep('icon_tuong', tam)
        if not any(q[0] == id_ for q in ds): continue
        if not p: loi.append(f'{id_}: chưa có tấm chung {tam}'); continue
        import icondo; im = Image.open(p).convert('RGB'); cot, hang = icondo.khung(im)
        for n, (t, k) in enumerate(ds):
            if t != id_: continue
            (x0, x1), (y0, y1) = cot[n % 5], hang[n // 5]; r = (x1 - x0) * 0.405; x, y = (x0 + x1) / 2, (y0 + y1) / 2; q = im.crop((round(x - r), round(y - r), round(x + r), round(y + r))).resize((O, O), Image.LANCZOS)
            if k in ra['chieu']: o[ra['chieu'][k]] = q
            else: ra['chieu'][k] = len(o); o.append(q)
    for k, (a, b) in GHEP.get(id_, {}).items():
        q = o[ra['chieu'][a]].copy(); c = round(O * 0.5); p = o[ra['chieu'][b]].crop((8, 8, O - 8, O - 8)).resize((c, c), Image.LANCZOS); m = Image.new('L', (c * 4, c * 4)); ImageDraw.Draw(m).ellipse((10, 10, c * 4 - 10, c * 4 - 10), fill=255)
        v = Image.new('L', (c * 4, c * 4)); ImageDraw.Draw(v).ellipse((0, 0, c * 4 - 1, c * 4 - 1), fill=255); q.paste((20, 18, 31), (O - c, O - c), v.resize((c, c), Image.LANCZOS)); q.paste(p, (O - c, O - c), m.resize((c, c), Image.LANCZOS)); ra['chieu'][k] = len(o); o.append(q)
    if o:
        T = Image.new('RGB', (O * len(o), O))
        for i, q in enumerate(o): T.paste(q, (i * O, 0))
        luu(T, os.path.join(RA, 'chieu', id_ + '.webp'), quality=86, method=6)
    if not tep(id_, 'avatar'): ra['khuyet'] = 1                    # mới có splash, avatar còn chụp từ mẫu 3D
    ra['so'] = len(o); ra['mat'] = MAT.get(id_, (50, 22))
    for k, v in MUON.get(id_, {}).items(): ra['chieu'].setdefault(k, ra['chieu'].get(v, 0))
    return id_, ra, loi


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); chi = sys.argv[1:]
    for d in ('splash', 'avatar', 'chieu'): os.makedirs(os.path.join(RA, d), exist_ok=True)
    ds = sorted(d for d in os.listdir(G) if os.path.isdir(os.path.join(G, d))); lam_ = [d for d in ds if not chi or d in chi]
    bang = os.path.join(GOC, 'js', 'view', 'boanh.js'); cu = {}
    if chi and os.path.exists(bang): cu = json.loads(open(bang, encoding='utf8').read().split('= ', 1)[1].rstrip().rstrip(';'))
    with ProcessPoolExecutor(min(6, os.cpu_count() or 2)) as ex:
        for i, r, loi in ex.map(lam, lam_):
            if r: cu[i] = r
            for q in loi: print('!', q)
    ghi(bang, '// Tự sinh bởi tools/anh.py: tướng nào đã có ảnh vẽ, ô nào trong dải anh/chieu/<id>.webp là chiêu nào. Đừng sửa tay.\nexport const BO_ANH = ' + json.dumps({k: cu[k] for k in sorted(cu)}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    # ảnh menu: ghép ô đầu của avatar; tướng chưa vẽ thì lấy lại hình chụp 3D đang có
    J = os.path.join(RA, 'chandung.json'); j = json.load(open(J)); c0 = Image.open(os.path.join(RA, 'chandung.webp')).convert('RGB'); ten = list(dict.fromkeys(j['ds'] + ds)); cot = 11; T = Image.new('RGB', (cot * CD, -(-len(ten) // cot) * CD)); co = []
    for q in ten:
        p = os.path.join(RA, 'avatar', q + '.cd.png'); n = len(co)
        if os.path.exists(p): im = Image.open(p)
        elif os.path.exists(os.path.join(RA, 'avatar', q + '.webp')): im = Image.open(os.path.join(RA, 'avatar', q + '.webp')).convert('RGB').crop((0, 0, AV, AV)).resize((CD, CD), Image.LANCZOS)      # đã có avatar vẽ thì luôn dùng, kể cả khi chandung.py vừa chụp đè
        elif q in j['ds']: i = j['ds'].index(q); s = j['co']; im = c0.crop((i % j['cot'] * s, i // j['cot'] * s, i % j['cot'] * s + s, i // j['cot'] * s + s)).resize((CD, CD), Image.LANCZOS)
        else: continue
        T.paste(im, (n % cot * CD, n // cot * CD)); co.append(q)
    for q in ds:
        p = os.path.join(RA, 'avatar', q + '.cd.png')
        if os.path.exists(p): os.remove(p)
    luu(T.crop((0, 0, cot * CD, -(-len(co) // cot) * CD)), os.path.join(RA, 'chandung.webp'), quality=86, method=6); ghi(J, json.dumps({'ds': co, 'co': CD, 'cot': cot}))
    for d in ('splash', 'avatar', 'chieu'): print(d, len(os.listdir(os.path.join(RA, d))), 'tệp', sum(os.path.getsize(os.path.join(RA, d, f)) for f in os.listdir(os.path.join(RA, d))) // 1024, 'KB')
    print('có ảnh:', len(cu), '| chưa có:', ' '.join(q for q in ds if q not in cu))
