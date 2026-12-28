"""PHÒNG CHƠI MẠNG. Chỉ dùng thư viện có sẵn của Python.
Máy chủ không biết luật game: nó giữ phòng, ghế, và một cuốn nhật ký. Mọi tin trong trận được đánh số theo đúng một thứ tự rồi gửi cho tất cả
(kể cả người gửi), nên máy nào cũng tính ra cùng một trận. Ai rớt mạng vào lại thì nhận nhật ký từ đầu hiệp để tính bù.
Xem js/mang.js cho phía trình duyệt."""
import base64, hashlib, json, queue, random, re, secrets, socket, struct, threading, time

TOI_DA_PHONG, TOI_DA_TIN, TOI_DA_NHAT_KY, IM_LANG = 60, 400_000, 400_000, 10      # số phòng, cỡ một tin, số dòng nhật ký một hiệp, giây im lặng thì coi như rớt mạng
khoa = threading.RLock()
cac_phong = {}


def sach(s, dai=14):
    """Tên người chơi: bỏ ký tự có thể chen vào trang"""
    return re.sub(r"[<>&\"'`\\\x00-\x1f\u200b-\u200f\u202a-\u202e]", "", str(s or "")).strip()[:dai] or "Người chơi"


class NoiMay:
    """Một kết nối WebSocket. Gửi qua hàng đợi riêng để một máy chậm không làm đứng cả phòng."""

    def __init__(self, xu):
        self.xu, self.sock, self.doc, self.hang, self.mo, self.cuoi = xu, xu.connection, xu.rfile, queue.Queue(), True, time.monotonic()
        self.phong = self.ng = None

    def gui(self, tin):
        if not self.mo:
            return
        if self.hang.qsize() > 6000:
            return self.dong()
        self.hang.put(tin if isinstance(tin, str) else json.dumps(tin, ensure_ascii=False, separators=(",", ":")))

    def viet(self):
        try:
            while True:
                t = self.hang.get()
                if t is None:
                    break
                ra = [t]
                while len(ra) < 64 and not self.hang.empty():
                    t = self.hang.get()
                    if t is None:
                        self.hang.put(None)
                        break
                    ra.append(t)
                self.sock.sendall(b"".join(self.khung(9, b"") if x == 9 else self.khung(1, x.encode()) for x in ra))
        except OSError:
            pass
        self.dong()

    @staticmethod
    def khung(ma, d):
        n = len(d)
        return bytes([0x80 | ma]) + (bytes([n]) if n < 126 else b"\x7e" + struct.pack(">H", n) if n < 65536 else b"\x7f" + struct.pack(">Q", n)) + d

    def dong(self):
        if self.mo:
            self.mo = False
            self.hang.put(None)
            try:
                self.sock.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass

    def nhan(self):
        """Đọc trọn một tin chữ. Trả về None khi kết nối đóng."""
        gop, dau_ma = b"", None
        while True:
            h = self.doc.read(2)
            if len(h) < 2:
                return None
            fin, ma, che, n = h[0] & 0x80, h[0] & 15, h[1] & 0x80, h[1] & 127
            if n == 126:
                n = struct.unpack(">H", self.doc.read(2))[0]
            elif n == 127:
                n = struct.unpack(">Q", self.doc.read(8))[0]
            if not che or n + len(gop) > TOI_DA_TIN:
                return None
            k = self.doc.read(4)
            d = self.doc.read(n)
            if len(d) < n:
                return None
            if n:
                d = (int.from_bytes(d, "big") ^ int.from_bytes((k * (n // 4 + 1))[:n], "big")).to_bytes(n, "big")
            self.cuoi = time.monotonic()
            if ma == 8:
                return None
            if ma == 9:
                self.sock.sendall(self.khung(10, d[:125]))
                continue
            if ma == 10:
                continue
            dau_ma = dau_ma if ma == 0 else ma
            gop += d
            if fin:
                return gop.decode("utf-8", "replace") if dau_ma == 1 else ""


class Nguoi:
    def __init__(self, so, ten, noi):
        self.so, self.ten, self.noi, self.khoa = so, sach(ten), noi, secrets.token_urlsafe(12)
        self.ghe, self.tuong, self.san, self.mat = -1, "", False, 0.0      # mat: lúc bắt đầu mất kết nối
        self.vang, self.tre, self.bam = False, 0, 0.0                   # vang: máy đang đánh thay; tre: độ trễ mạng tự đo (ms); bam: lúc gửi phím gần nhất

    def ra(self):
        return {"so": self.so, "ten": self.ten, "ghe": self.ghe, "tuong": self.tuong, "san": self.san, "noi": self.noi is not None}


class Phong:
    def __init__(self, ma, cfg):
        self.ma, self.cfg, self.nguoi, self.chu, self.dem = ma, cfg, {}, 0, 0
        self.dang, self.bd, self.nk, self.g, self.ds, self.lam = False, None, [], 0, {}, 0

    # ---- gửi ----
    def tat(self, tin, ghi=False):
        t = json.dumps(tin, ensure_ascii=False, separators=(",", ":"))
        if ghi:
            if len(self.nk) < TOI_DA_NHAT_KY:
                self.nk.append(t)
        for n in self.nguoi.values():
            n.noi and n.noi.gui(t)

    def bao(self):
        for n in self.nguoi.values():
            n.noi and n.noi.gui({"k": "phong", "ma": self.ma, "chu": self.chu, "cfg": self.cfg, "dang": self.dang, "toi": n.so, "khoa": n.khoa, "nguoi": [x.ra() for x in self.nguoi.values()]})

    # ---- ghế ----
    def so_ghe(self):
        return 8 if self.cfg.get("che") == "vodai" else 2

    def xep(self, n, g=None):
        co = {x.ghe for x in self.nguoi.values() if x is not n}
        ds = [g] if g is not None else range(self.so_ghe())
        for i in ds:
            if isinstance(i, int) and 0 <= i < self.so_ghe() and i not in co:
                n.ghe = i
                return True
        return False

    def con_ghe(self):
        return len(self.nguoi) < self.so_ghe()

    def doi_chu(self):
        if self.chu not in self.nguoi or self.nguoi[self.chu].noi is None:
            con = [n.so for n in self.nguoi.values() if n.noi] or list(self.nguoi)
            if con:
                self.chu = min(con)

    # ---- vào ra ----
    def them(self, noi, ten):
        self.dem += 1
        n = self.nguoi[self.dem] = Nguoi(self.dem, ten, noi)
        noi.phong, noi.ng = self, n
        if not self.chu:
            self.chu = n.so
        self.xep(n)
        return n

    def bo(self, n):
        if self.nguoi.pop(n.so, None) is None:
            return
        if self.dang and n.noi:
            self.roi(n)
        if n.noi:
            n.noi.phong = n.noi.ng = None
        n.noi = None
        self.doi_chu() if self.chu == n.so else None
        if not self.nguoi:
            cac_phong.pop(self.ma, None)
        else:
            self.bao()

    def roi(self, n):
        n.vang = True
        self.tat({"k": "roi", "s": n.ghe}, ghi=True)
        self.xet_cong()

    def mat_noi(self, noi):
        n = noi.ng
        if n and n.noi is noi:
            n.noi, n.mat = None, time.monotonic()
            if self.dang:
                self.roi(n)
            self.bao()

    def tro_lai(self, noi, n):
        if n.noi:
            cu, n.noi = n.noi, None
            cu.phong = cu.ng = None
            cu.dong()
            if self.dang:
                self.roi(n)
        n.noi = noi
        noi.phong, noi.ng = self, n
        self.bao()
        if self.dang:
            noi.gui('{"k":"lai","bd":%s,"g":%d,"san":%s,"nk":[%s]}' % (json.dumps(self.bd, ensure_ascii=False), self.g, json.dumps([int(s) for s in self.ds]), ",".join(self.nk)))

    # ---- trận ----
    def bat_dau(self):
        for n in self.nguoi.values():
            if n.ghe < 0 and not self.xep(n):
                return
        self.dang, self.nk, self.g, self.ds, self.lam = True, [], 0, {}, 0
        self.bd = {"k": "bd", "hat": secrets.randbelow(2 ** 31), "cfg": self.cfg, "nguoi": [n.ra() for n in self.nguoi.values()]}
        self.tat(self.bd)
        self.bao()

    def xet_cong(self):
        """Mọi người còn nối mạng đã sẵn sàng thì mở hiệp"""
        con = [n for n in self.nguoi.values() if n.noi]
        if not self.dang or not con or not self.ds or any(str(n.ghe) not in self.ds for n in con):
            return
        self.g += 1
        self.mo_hiep(self.ds)
        self.ds, self.lam = {}, 0

    def mo_hiep(self, ds):
        co = {n.ghe for n in self.nguoi.values() if n.noi}
        for n in self.nguoi.values():
            n.vang, n.bam = n.noi is None, time.monotonic()
        self.nk = []
        self.cu = ds
        self.tat({"k": "du", "g": self.g, "lan": self.lam, "hat": secrets.randbelow(2 ** 31), "ds": ds, "vang": [x["ghe"] for x in self.bd["nguoi"] if x["ghe"] not in co]}, ghi=True)


def tin(noi, m):
    """Xử lý một tin của người chơi. Gọi khi đang giữ khóa."""
    k, P, n = m.get("k"), noi.phong, noi.ng
    if k == "p":                                  # đo độ trễ: trả lại giờ của người gửi, kèm độ trễ lớn nhất trong phòng
        if n and isinstance(m.get("r"), (int, float)):
            n.tre = min(2000, max(0, m["r"]))
        return noi.gui({"k": "p", "t": m.get("t"), "m": max((x.tre for x in P.nguoi.values() if x.noi), default=0) if P else 0})
    if k in ("tao", "vao", "lai") and P:
        P.bo(n)
        P = n = None
    if k == "tao":
        if len(cac_phong) >= TOI_DA_PHONG:
            return noi.gui({"k": "loi", "chu": "Máy chủ đang đầy phòng, thử lại sau."})
        while (ma := f"{random.randrange(1000, 10000)}") in cac_phong:
            pass
        P = cac_phong[ma] = Phong(ma, m["cfg"] if isinstance(m.get("cfg"), dict) else {})
        P.them(noi, m.get("ten")).tuong = str(m.get("tuong") or "")[:20]
        return P.bao()
    if k in ("vao", "lai"):
        P = cac_phong.get(re.sub(r"\D", "", str(m.get("ma")))[:4])
        if not P:
            return noi.gui({"k": "loi", "ma": "mat", "chu": "Không có phòng này. Xem lại mã 4 số."})
        cu = next((x for x in P.nguoi.values() if m.get("khoa") and secrets.compare_digest(x.khoa, str(m["khoa"]))), None)
        if cu:
            return P.tro_lai(noi, cu)
        if k == "lai":
            return noi.gui({"k": "loi", "ma": "mat", "chu": "Bạn không còn trong phòng này."})
        if P.dang:
            return noi.gui({"k": "loi", "chu": "Phòng này đang đấu. Chờ họ đánh xong rồi vào."})
        if not P.con_ghe():
            return noi.gui({"k": "loi", "chu": "Phòng đã đủ người."})
        P.them(noi, m.get("ten")).tuong = str(m.get("tuong") or "")[:20]
        return P.bao()
    if not P:
        return
    if k == "roi":
        return P.bo(n)
    if not P.dang:
        if k == "doi":
            if "tuong" in m:
                n.tuong = str(m["tuong"])[:20]
            if "ten" in m:
                n.ten = sach(m["ten"])
            if "san" in m:
                n.san = bool(m["san"])
            if "ghe" in m and P.xep(n, m["ghe"]):
                n.san = False
            return P.bao()
        if k == "cfg" and n.so == P.chu and isinstance(m.get("cfg"), dict) and len(str(m["cfg"])) < 1500:
            cu, P.cfg = P.so_ghe(), m["cfg"]
            if len(P.nguoi) > P.so_ghe():
                P.cfg["che"] = "vodai"
                noi.gui({"k": "loi", "chu": "Phòng đang có hơn 2 người nên chỉ chơi được Võ Đài."})
            if cu != P.so_ghe():
                for x in P.nguoi.values():
                    x.ghe = -1
                for x in P.nguoi.values():
                    P.xep(x)
            return P.bao()
        if k == "bd" and n.so == P.chu:
            if any(x.noi is None for x in P.nguoi.values()):
                for x in [x for x in P.nguoi.values() if x.noi is None]:
                    P.bo(x)
            return P.bat_dau()
        return
    # đang đấu
    if k == "i":
        n.bam = time.monotonic()
        return P.tat({"k": "i", "s": n.ghe, "n": m.get("n"), "y": m.get("y")}, ghi=True)
    if k == "tro":                                # đã tính bù kịp, xin cầm lại tướng của mình
        n.vang, n.bam = False, time.monotonic()
        return P.tat({"k": "tro", "s": n.ghe}, ghi=True)
    if k == "cham":                               # cả trận đang chờ một máy bị treo: ngắt máy đó, để máy đánh thay
        x = next((x for x in P.nguoi.values() if x.ghe == m.get("s")), None)
        if x and x is not n and x.noi and not x.vang and time.monotonic() - x.bam > 5:
            cu = x.noi
            P.mat_noi(cu)
            cu.dong()
        return
    if k == "cong" and m.get("g") == P.g + 1:
        P.ds[str(n.ghe)] = m.get("d")
        P.tat({"k": "san", "s": n.ghe, "g": m["g"]})
        return P.xet_cong()
    if k == "h":
        return P.tat({"k": "h", "s": n.ghe, "g": m.get("g"), "c": m.get("c"), "n": m.get("n"), "v": m.get("v")})
    if k == "lam" and m.get("g") == P.g and P.g and m.get("lan") == P.lam and P.lam < 2:      # hai máy tính ra khác nhau: đánh lại hiệp này
        P.lam += 1
        return P.mo_hiep(P.cu)
    if k == "xong":
        P.dang, P.nk, P.ds, P.bd = False, [], {}, None
        for x in P.nguoi.values():
            x.san = False
        P.bao()


def don():
    """Cứ nửa giây phát nhịp cho phòng có người vắng (để trận không ai cầm vẫn trôi đúng giờ trên mọi máy).
    Cứ 2 giây dọn một lượt: máy im lặng, chủ phòng vắng, phòng bỏ không"""
    lan = 0
    while True:
        time.sleep(0.5)
        gio, lan = time.monotonic(), lan + 1
        with khoa:
            for P in cac_phong.values():
                if P.dang and P.g and any(n.vang for n in P.nguoi.values()) | (len(P.nguoi) < len(P.bd["nguoi"])) and any(n.noi for n in P.nguoi.values()):
                    P.tat({"k": "nhip"}, ghi=True)
            if lan % 4:
                continue
            for P in cac_phong.values():
                for n in P.nguoi.values():
                    if n.noi:
                        n.noi.hang.put(9)      # trình duyệt tự đáp lại, kể cả khi trang đang bận
            for P in list(cac_phong.values()):
                for n in list(P.nguoi.values()):
                    if n.noi and gio - n.noi.cuoi > IM_LANG:
                        noi = n.noi
                        P.mat_noi(noi)
                        noi.dong()
                    elif not n.noi and not P.dang and gio - n.mat > 300:
                        P.bo(n)
                if P.nguoi and not any(n.noi for n in P.nguoi.values()) and gio - max(n.mat for n in P.nguoi.values()) > 300:
                    cac_phong.pop(P.ma, None)
                c = P.nguoi.get(P.chu)
                if c and not c.noi and gio - c.mat > 15 and any(n.noi for n in P.nguoi.values()):
                    P.doi_chu()
                    P.bao()


_dang_don = False


def phuc_vu(xu):
    """Nhận bắt tay WebSocket từ một yêu cầu HTTP rồi nói chuyện tới khi đóng"""
    global _dang_don
    H = xu.headers
    goc = H.get("Origin")
    if "websocket" not in H.get("Upgrade", "").lower() or not H.get("Sec-WebSocket-Key") or (goc and goc.split("://", 1)[-1] != H.get("Host")):      # chỉ nhận từ chính trang game này
        return xu.send_error(403)
    xu.close_connection = True
    ma = base64.b64encode(hashlib.sha1((H["Sec-WebSocket-Key"].strip() + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").encode()).digest()).decode()
    xu.connection.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)      # gửi ngay, đừng gom lại
    xu.connection.sendall(f"HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: {ma}\r\n\r\n".encode())
    noi = NoiMay(xu)
    with khoa:
        if not _dang_don:
            _dang_don = True
            threading.Thread(target=don, daemon=True).start()
    threading.Thread(target=noi.viet, daemon=True).start()
    try:
        while noi.mo:
            t = noi.nhan()
            if t is None:
                break
            try:
                m = json.loads(t)
            except ValueError:
                continue
            if isinstance(m, dict):
                with khoa:
                    tin(noi, m)
    except (OSError, struct.error, ValueError):
        pass
    finally:
        with khoa:
            if noi.phong:
                noi.phong.mat_noi(noi)
        noi.dong()
