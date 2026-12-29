# python bienthe.py [id sân…] : chụp toàn cảnh từng sân ở MỌI biến thể (mỗi ảnh đổi đúng một trục khai ở `truc`, hoặc bịt một nhóm lối) ra ban_do/<số>_<id>.jpg. Vòng xanh: lối đang mở mà hiệp khác có thể bịt. Dấu đỏ: lối hiệp này bị bịt
import asyncio, base64, io, os, sys, json, math, aiohttp
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.getcwd()); from haimay import May
from PIL import Image, ImageDraw, ImageFont
RA = '../../ban_do'; os.makedirs(RA, exist_ok=True); PX, PY, W = 1000, 720, 760
F = lambda c: ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', c)
DAU = """(async()=>{const s=document.createElement('style');s.textContent='#hud,#ve,#nut,#menu,#lenh,#cham,#bdn{display:none!important}';document.head.append(s);const {SAN}=await import('/js/sim/data.js');return JSON.stringify(Object.values(SAN).map(s=>({id:s.id,ten:s.ten,y:s.y,w:s.w,h:s.h,chan:(s.chan||[]).map(c=>c.ten),truc:Object.entries(s.truc||{}).map(([k,o])=>[k,o.map(q=>[q.id,q.ten||''])])})))})()"""
# Chụp ở giây nào cho thấy rõ món đó (mặc định giây 6). Viết "giây~điều kiện dừng sớm", có sẵn tr, M (tr.rieng.m)
LUC = {'da=roi': "14~tr.rieng.troi?.some(d=>d.da&&d.t>.9)", 'da=lan': '14~M.daLan.ds.some(q=>q.t>2.1)', 'gai=cua': '9', 'cau=vat': '30~M.dungNham.tt===2&&M.dungNham.t>1', 'cau=trong': '30~M.dungNham.tt===2&&M.dungNham.t>1', 'cau=muc': '24', 'tau=co': '20~M.tauHang.do.some(q=>q.dat)', 'loc=co': '11', 'kich=co': '18', 'troi=de': '20~M.danThu.ds.some(q=>q.x>q.L*.62)', 'troi=dinhMenh': '25', 'tia=thap': '14', 'sach=co': '12~M.sachMa.ds.length', 'gio=hut': '24~M.ho.tt===2&&M.ho.t>1', 'phao=co': '16~M.phaoLaser.tt===2&&M.phaoLaser.t>.1', 'song=co': '22~M.songNL.tt===2&&M.songNL.r>7', 'song=nho': '16~tr.song&&Math.abs(tr.song.z)<4', 'set=them': '12~tr.rieng.troi?.some(d=>d.da&&d.t>.6)'}
CHUP = """(async()=>{const T=__thu;T.tay=true;const {SAN}=await import('/js/sim/data.js'),id='%s',v=%s;SAN[id].ep=%s;try{T.dat('valerius','elara',{che:'thu',ai:'xem',cap:9,san:id,cam:''});T.batDau()}finally{SAN[id].ep=null}
const tr=__g.tran,M=tr.rieng.m,S=tr.san,b=document.getElementById('nmat');if(!b.textContent.includes('Cả sân'))b.click();tr.dieuKhien=tr.dieuKhien.map(()=>()=>({}));for(const e of tr.tuong)e.mau=e.mauMax=1e6;T.toi(%s,()=>%s);
const h=__g.hinh[0],q=[h.x,h.z];h.x=0;h.z=1.5;T.gan(0,%s,%s,null,0);[h.x,h.z]=q;const o=[];if(v!==null)(S.chan||[]).forEach((c,i)=>{for(const w of c.ds||[])o.push([w.x,w.z,i+1===v?1:0]);for(const j of c.chim||[])o.push([S.dungNham[j].x,S.dungNham[j].z,i+1===v?1:0])});return JSON.stringify(o)})()"""
async def mot(ss, ten, viec, ra):
    m = await May(ten, (PX, PY), False).mo(ss, 'http://127.0.0.1:8771/index.html')
    async def js(x):
        r = await m.goi('Runtime.evaluate', expression=x, awaitPromise=True, returnByValue=True)
        if 'exceptionDetails' in r: raise RuntimeError(str(r['exceptionDetails'])[:400])
        return json.loads(r['result']['value'])
    try:
        await js(DAU)
        for s, i in viec:
            v = s['v'][i]; k = max(s['w'] / 40, s['h'] / 30) * float(os.environ.get('XA', 1)); D, C = 26 * k, 62 * k; giay, _, dk = LUC.get(v['k'], '6').partition('~')
            try: o = await js(CHUP % (s['id'], json.dumps(v['chan']), json.dumps(v['ep']), giay, dk or 'false', D, C))
            except RuntimeError as e: print('LỖI', s['id'], v['k'], e); o = []
            a = await m.goi('Page.captureScreenshot', format='png'); ra[s['id'], i] = (Image.open(io.BytesIO(base64.b64decode(a['data']))).convert('RGB'), o, D, C + 0.7)
    finally:
        r = m.dong()
        if asyncio.iscoroutine(r): await r
def chieu(x, z, D, C, fov):
    # camera ở (0, C, 1.5 + D) nhìn về (0, 0, 1.5)
    l = math.hypot(C, D); f = (0, -C / l, -D / l); u = (0, D / l, -C / l); p = (x, -C, z - 1.5 - D); s = p[1] * f[1] + p[2] * f[2]; t = 1 / math.tan(math.radians(fov) / 2)
    return PX / 2 + x / s * t * PY / 2, PY / 2 - (p[1] * u[1] + p[2] * u[2]) / s * t * PY / 2
async def main():
    async with aiohttp.ClientSession() as ss:
        m = await May('BT9', (PX, PY), False).mo(ss, 'http://127.0.0.1:8771/index.html'); r = await m.goi('Runtime.evaluate', expression=DAU, awaitPromise=True, returnByValue=True); DS = json.loads(r['result']['value']); r = m.dong()
        if asyncio.iscoroutine(r): await r
        viec = []
        for i, s in enumerate(DS):
            # gốc: mọi trục ở kiểu "không có" (hoặc kiểu đầu), không bịt lối; rồi mỗi ảnh đổi đúng một thứ
            goc = {k: next((q[0] for q in o if q[0] in ('khong', 'voChu')), o[0][0]) for k, o in s['truc']}; s['so'] = i + 1; t0 = [q[1] for k, o in s['truc'] for q in o if q[0] == goc[k] and q[1]]
            s['v'] = [{'k': '', 'ten': 'Gốc: không thêm gì' + (' (' + '; '.join(t0).lower() + ')' if t0 else ''), 'ep': {**goc, 'chan': 0}, 'chan': 0 if s['chan'] else None}] + [{'k': f'{k}={q[0]}', 'ten': q[1] or 'Có thanh kiếm cắm giữa Ấn', 'ep': {**goc, k: q[0], 'chan': 0}, 'chan': None} for k, o in s['truc'] for q in o if q[0] != goc[k]] + [{'k': '', 'ten': 'Bịt lối: ' + t, 'ep': {**goc, 'chan': j + 1}, 'chan': j + 1} for j, t in enumerate(s['chan'])]
            if not sys.argv[1:] or s['id'] in sys.argv[1:]: viec += [(s, j) for j in range(len(s['v']))]
        ra = {}; n = min(int(os.environ.get('P', 5)), len(viec)); await asyncio.gather(*[mot(ss, 'BT%d' % p, viec[p::n], ra) for p in range(n)])
    H = W * PY // PX; fov = float(os.environ.get('FOV', 30)); dau = 74; chan = 40
    for s in DS:
        if (s['id'], 0) not in ra: continue
        n = len(s['v']); cot = 3 if n > 4 or n == 3 else 2; hang = -(-n // cot); A = Image.new('RGB', (W * cot, dau + (H + chan) * hang), (20, 21, 32)); d = ImageDraw.Draw(A)
        d.text((18, 8), f"{s['so']}. {s['ten']}", font=F(30), fill=(255, 214, 110)); d.text((18, 44), s['y'], font=F(19), fill=(214, 218, 232))
        for i, v in enumerate(s['v']):
            im, o, D, C = ra[s['id'], i]; g = ImageDraw.Draw(im)
            for x, z, dong in o:
                X, Y = chieu(x, z, D, C, fov); r = 17
                if dong: g.ellipse([X - r, Y - r, X + r, Y + r], outline=(255, 60, 50), width=5); g.line([X - 9, Y - 9, X + 9, Y + 9], fill=(255, 60, 50), width=5); g.line([X - 9, Y + 9, X + 9, Y - 9], fill=(255, 60, 50), width=5)
                else: g.ellipse([X - r, Y - r, X + r, Y + r], outline=(70, 235, 120), width=4)
            X, Y = W * (i % cot), dau + (H + chan) * (i // cot); A.paste(im.resize((W, H), Image.LANCZOS), (X, Y + chan)); co = 21; t = v['ten']
            while F(co).getlength(t) > W - 30 and co > 13: co -= 1
            d.text((X + 18, Y + 8), t, font=F(co), fill=(255, 255, 255) if i == 0 else (255, 160, 140) if v['chan'] else (150, 226, 255))
        A.save(f"{RA}/{s['so']:02d}_{s['id']}.jpg", quality=80); print(s['so'], s['id'], n)
asyncio.run(main())
