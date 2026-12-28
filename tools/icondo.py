# icondo.py loi [bảng…]  : in lời dặn Gemini vẽ từng bảng icon (danh sách ở icondo.json)
# icondo.py cat         : cắt "Ảnh chung/icon_do/<bảng>.png" ra anh/do.webp và js/view/bodo.js
import json, os, sys
import numpy as np
from PIL import Image
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = json.load(open(os.path.join(GOC, 'tools', 'icondo.json'), encoding='utf-8')); BANG = [k for k in D if k != 'ghichu']; CO = 112
def loi(k):
    ds = D[k]; h = lambda i: ' '.join(f'({j + 1}) {m};' for j, (_, m) in enumerate(ds[i * 5:i * 5 + 5]))
    return ('Generate one wide 16:9 image: a fantasy game ITEM ICON SHEET with exactly 15 separate square icons in a perfect grid of 5 columns and 3 rows, all the same size, evenly spaced, centered. '
            'Style: hand-painted MOBA item icons, crisp shapes, one single clear bold object per icon filling most of the square, strong rim light, warm gold and cool blue glow, dark navy background inside every icon. '
            'Every icon has the same thin antique-bronze double-line square frame with small cut corner brackets. The sheet background is a plain very dark slate-blue gradient. '
            'No text, no letters, no numbers, no labels, no people, no hands holding things, no outer decoration. '
            f'Row 1 from left to right: {h(0)} Row 2 from left to right: {h(1)} Row 3 from left to right: {h(2)}')
def khung(im):
    """Tìm lưới đều 5 × 3: mép khung đồng là những cột, hàng điểm ảnh đổi màu gắt suốt chiều dài"""
    a = np.asarray(im.convert('L').reduce(4), dtype=float); gx = np.abs(np.diff(a, axis=1)).mean(0); gy = np.abs(np.diff(a, axis=0)).mean(1)
    def do(g, n):
        g = g + np.roll(g, 1) + np.roll(g, -1); L = len(g); tot = (-1,)
        for buoc in np.arange(L / n * 0.55, L / n, 0.5):
            for co in range(int(buoc * 0.72), int(buoc * 0.96)):
                q = np.round(np.arange(n) * buoc).astype(int); d = np.arange(2, L - q[-1] - co - 2)
                if len(d) < 1: continue
                diem = sum(g[d + k] + g[d + k + co] for k in q); m = int(diem.argmax())
                if diem[m] > tot[0]: tot = (diem[m], d[m], buoc, co)
        _, x0, buoc, co = tot; return [(round((x0 + k * buoc) * 4), round((x0 + k * buoc + co) * 4)) for k in range(n)]
    return do(gx, 5), do(gy, 3)
def cat():
    ra = {}; ds = [i for k in BANG for i, _ in D[k]]; cot = 12; to = Image.new('RGB', (cot * CO, -(-len(ds) // cot) * CO), (10, 14, 29)); n = 0
    for k in BANG:
        f = next((os.path.join(GOC, 'Ảnh chung', 'icon_do', k + e) for e in ('.png', '.jpg', '.webp') if os.path.exists(os.path.join(GOC, 'Ảnh chung', 'icon_do', k + e))), None)
        if not f: print('thiếu', k); n += len(D[k]); continue
        im = Image.open(f).convert('RGB'); X, Y = khung(im); print(k, im.size, X, Y)
        for i, (id_, _) in enumerate(D[k]):
            (x0, x1), (y0, y1) = X[i % 5], Y[i // 5]; c = min(x1 - x0, y1 - y0); mx, my = (x0 + x1) / 2, (y0 + y1) / 2; b = c / 2 * 0.86      # bỏ khung ngoài, trong game đã có viền riêng
            to.paste(im.crop((round(mx - b), round(my - b), round(mx + b), round(my + b))).resize((CO, CO), Image.LANCZOS), (n % cot * CO, n // cot * CO)); ra[id_] = n; n += 1
    to.save(os.path.join(GOC, 'anh', 'do.webp'), quality=88)
    open(os.path.join(GOC, 'js', 'view', 'bodo.js'), 'w', encoding='utf-8', newline='\n').write(f'// TỰ SINH bởi tools/icondo.py: chỗ của từng icon trang bị, phép, Lõi, lệnh trong anh/do.webp\nexport const COT = {cot}, HANG = {-(-len(ds) // cot)};\nexport const BO_DO = {json.dumps(ra)};\n'); print(len(ra), 'icon')
if __name__ == '__main__':
    if sys.argv[1] == 'loi': print('\n\n'.join(f'## {k}\n{loi(k)}' for k in sys.argv[2:] or BANG))
    else: cat()
