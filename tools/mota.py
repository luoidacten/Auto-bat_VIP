"""Lấy mô tả chiêu từ tài liệu thiết kế để hiện khi bấm vào ô chiêu ở menu. Chạy lại mỗi khi tài liệu đổi số.
python tools/mota.py  →  js/view/mota.js   (MO_TA[id][tên chiêu] = mô tả)
Tài liệu chỉ được đọc, không sửa."""
import glob, json, os, re, sys, unicodedata
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf8')
# chữ đầu của tên trong tiêu đề → id
ID = {'VALERIUS': 'valerius', 'RYOMA': 'ryoma', 'VESPER': 'vesper', 'IGNATIUS': 'ignatius', 'ELARA': 'elara', 'ROXIE': 'roxie', 'DR. VECTOR': 'vector', 'DIỆP THANH PHONG': 'phong', 'BẠCH DIỆP': 'bachdiep', 'DR. CAELUS': 'caelus', 'LÔI MINH': 'loiminh', 'KESTREL DUNE': 'kestrel'}
bo = lambda s: re.sub(r'\s+', ' ', re.sub(r'[*_`]', '', s)).strip(' .')
def sach(s):
    s = re.sub(r'\s+', ' ', s.replace('\\|', '|')).strip(); s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s); s = re.sub(r'\*(.+?)\*', r'\1', s); return s.replace('Bảng bên dưới', '').strip()
ra = {}
for f in ['LAM_LAI.md', '6_TUONG_MAU.md'] + sorted(glob.glob(os.path.join(GOC, 'DOT_*.md')), key=lambda p: int(re.search(r'(\d+)\.md', p).group(1))):
    if 'DOT_8' in f: continue                                    # đã thay bằng DOT_14
    id_ = None
    for d in open(os.path.join(GOC, f), encoding='utf8').read().split('\n'):
        m = re.match(r'##? (?:\d+\. )?(.+)', d)
        if m and not d.startswith('###'):
            t = m.group(1); t = re.sub(r' \([^)]*\)', '', re.split(r' — | & | "', t)[0]).strip(); id_ = None
            if re.match(r'## \d+\. ', d): id_ = ID.get(t) or unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode().replace(' ', '')
            continue
        if id_ == 'antony' and 'DOT_13' in f: id_ = 'aurelion'       # bộ sáu vũ khí giờ là của Aurelion, Antony viết lại ở DOT_16
        if not id_ or not d.startswith('|') or re.match(r'\|[\s:|-]+\|$', d): continue
        o = [c.strip() for c in re.split(r'(?<!\\)\|', d)[1:-1]]; R = ra.setdefault(id_, {})
        if re.match(r'^\d+$', bo(o[0])): continue              # bảng nhánh đã có mô tả trong mã
        for i, c in enumerate(o):
            for ten, mt in re.findall(r'\*\*([^*:]{2,40}):\*\*\s*(.+?)(?=(?:<br>|$))', c):       # dạng "**Tên:** mô tả" nằm ngay trong ô
                if i: R.setdefault(bo(ten), sach(mt))
        k = next((i for i, c in enumerate(o[:3]) if re.match(r'^(⭐ ?)?\*\*[^*]+\*\*', c) and not re.match(r'^\*\*[^*]+:\*\*', c) and not (i == 0 and re.match(r'^\*\*(NT|P|LP|BP|WP|[SWLB]\d)\*\*', c))), None)
        if k is None or not re.match(r'^(NT|P|LP|BP|WP|[SWLB]\d)\b', bo(o[0])): continue
        ten = bo(re.match(r'^(?:⭐ ?)?\*\*([^*]+)\*\*', o[k]).group(1)); mt = sach(o[-1] if len(o[-1]) > 12 or len(o) < 4 else max(o[k + 1:], key=len, default=''))
        if len(mt) > 8 and ten not in R: R[ten] = mt
for i, m in json.load(open(os.path.join(GOC, 'tools', 'mota_tay.json'), encoding='utf8')).items(): ra.setdefault(i, {}).update(m)          # viết tay: chiêu tài liệu ghi rải ở nhiều bảng
open(os.path.join(GOC, 'js', 'view', 'mota.js'), 'w', encoding='utf8', newline='\n').write('// Tự sinh bởi tools/mota.py từ tài liệu thiết kế. Đừng sửa tay.\nexport const MO_TA = ' + json.dumps(ra, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(ra), 'tướng,', sum(map(len, ra.values())), 'mô tả,', os.path.getsize(os.path.join(GOC, 'js', 'view', 'mota.js')) // 1024, 'KB')
print({k: list(v)[:14] for k, v in ra.items() if k in ('tsukiyo', 'phong', 'khan', 'antony', 'aurelion', 'victoria', 'jack', 'raven', 'lan')})
