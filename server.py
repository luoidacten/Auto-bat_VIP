"""Máy chủ nhỏ để chơi thử.
python server.py [cổng]          chỉ máy này vào được
python server.py [cổng] --mo     như trên và tự mở trình duyệt
python server.py [cổng] --mang   điện thoại cùng Wi-Fi vào được
"""
import http.server, os, posixpath, socket, sys, threading, urllib.parse, webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))
CONG = next((int(a) for a in sys.argv[1:] if a.isdigit()), 8771)
MANG = "--mang" in sys.argv
CHO_PHEP = {"", "index.html", "manifest.webmanifest", "css", "js", "lib", "anh", "tools"}   # ngoài ra đều trả 404


class Xu(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".glb": "model/gltf-binary", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml"}

    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def send_head(self):
        d = posixpath.normpath("/" + urllib.parse.unquote(self.path.split("?")[0].split("#")[0]).replace("\\", "/")).lstrip("/")
        if d.split("/")[0] not in CHO_PHEP or "/." in "/" + d:
            return self.send_error(404)
        return super().send_head()

    def list_directory(self, path):
        return self.send_error(404)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")      # sửa code xong chỉ cần tải lại trang
        super().end_headers()

    def log_message(self, f, *a):
        if len(a) > 1 and str(a[1])[:1] == "5":
            super().log_message(f, *a)


def dia_chi_mang():
    """Địa chỉ của máy này trong mạng nhà. Chỉ hỏi bảng định tuyến, không gửi gì đi."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("10.255.255.255", 1))
            return s.getsockname()[0]
        except OSError:
            return None


if __name__ == "__main__":
    for o in (sys.stdout, sys.stderr):
        o and o.reconfigure(encoding="utf-8", errors="replace")     # cửa sổ lệnh Windows có thể không in được tiếng Việt
    url = f"http://localhost:{CONG}/"
    http.server.ThreadingHTTPServer.allow_reuse_address = False
    http.server.ThreadingHTTPServer.request_queue_size = 128     # trình duyệt hỏi nhiều file cùng lúc, hàng đợi mặc định (5) quá ngắn
    try:
        sv = http.server.ThreadingHTTPServer(("0.0.0.0" if MANG else "127.0.0.1", CONG), Xu)
    except OSError:
        print(f"Cổng {CONG} đang được dùng, có lẽ game đã mở sẵn: {url}")
        if MANG:
            print("Hãy đóng cửa sổ game đang mở rồi chạy lại file này.")
            sys.exit(1)
        if "--mo" in sys.argv:
            webbrowser.open(url)
        sys.exit(0)
    if MANG:
        ip = dia_chi_mang()
        print("\n  CHƠI TRÊN ĐIỆN THOẠI\n  1. Điện thoại và máy tính dùng chung một Wi-Fi.")
        print(f"  2. Mở Chrome hoặc Safari trên điện thoại, gõ:\n\n        http://{ip}:{CONG}\n" if ip else "  Không tìm thấy mạng. Hãy nối Wi-Fi rồi chạy lại.")
        print("  Nếu Windows hỏi cho phép Python qua tường lửa, chọn mạng riêng (Private) rồi Allow.\n  Chỉ dùng ở Wi-Fi nhà. Đóng cửa sổ này để tắt.", flush=True)
    else:
        print(f"Auto Battle đang chạy tại {url}\nĐóng cửa sổ này để tắt game.", flush=True)
    if "--mo" in sys.argv:
        threading.Timer(0.5, webbrowser.open, [url]).start()
    try:
        sv.serve_forever()
    except KeyboardInterrupt:
        pass
