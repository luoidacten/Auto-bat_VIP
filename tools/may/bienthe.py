# python bienthe.py [id sân…] : chụp toàn cảnh từng sân ở MỌI biến thể (lối nào mở, lối nào bịt) ra ban_do/<số>_<id>.jpg. Vòng xanh: lối đang mở mà hiệp khác có thể bịt. Dấu đỏ: lối hiệp này bị bịt
import asyncio, base64, io, os, sys, json, math, aiohttp
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.getcwd()); from haimay import May
from PIL import Image, ImageDraw, ImageFont
RA = '../../ban_do'; os.makedirs(RA, exist_ok=True); PX, PY, W = 1000, 720, 760
F = lambda c: ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', c)
DAU = """(async()=>{const s=document.createElement('style');s.textContent='#hud,#ve,#nut,#menu,#lenh,#cham,#bdn{display:none!important}';document.head.append(s);const {SAN}=await import('/js/sim/data.js');return JSON.stringify(Object.values(SAN).map(s=>({id:s.id,ten:s.ten,y:s.y,w:s.w,h:s.h,chan:(s.chan||[]).map(c=>c.ten),vong:!!s.vong})))})()"""
# v: số biến thể (0 là không chặn gì), hoặc chữ 'ab' là nấc đầu của vòng trong, vòng ngoài
CHUP = """(async()=>{const T=__thu;T.tay=true;const v=%s;let R,thu=0;for(;thu<40;thu++){T.dat('valerius','elara',{che:'thu',ai:'xem',cap:9,san:'%s',cam:''});T.batDau();R=__g.tran;const S=R.san;
if(typeof v==='string'){const a=[0,1].map(i=>Math.abs(S.tuong.find(w=>w.vg===i).a)>1e-6?1:0).join('');if(a===v)break}else if((S.bt?S.chan.indexOf(S.bt)+1:0)===v)break}
if(thu===40)throw Error('không bốc được biến thể');const b=document.getElementById('nmat');if(!b.textContent.includes('Cả sân'))b.click();R.dieuKhien=R.dieuKhien.map(()=>()=>({}));for(const e of R.tuong)e.mau=e.mauMax=1e6;T.toi(6,()=>false);
const h=__g.hinh[0],q=[h.x,h.z];h.x=0;h.z=1.5;T.gan(0,%s,%s,null,0);[h.x,h.z]=q;const S=R.san,o=[];(S.chan||[]).forEach((c,i)=>{for(const w of c.ds||[])o.push([w.x,w.z,i+1===v?1:0]);for(const j of c.chim||[])o.push([S.dungNham[j].x,S.dungNham[j].z,i+1===v?1:0])});return JSON.stringify(o)})()"""
async def mot(ss, ten, viec, ra):
    m = await May(ten, (PX, PY), False).mo(ss, 'http://127.0.0.1:8771/index.html')
    async def js(x):
        r = await m.goi('Runtime.evaluate', expression=x, awaitPromise=True, returnByValue=True)
        if 'exceptionDetails' in r: raise RuntimeError(str(r['exceptionDetails'])[:400])
        return json.loads(r['result']['value'])
    try:
        await js(DAU)
        for s, v in viec:
            k = max(s['w'] / 40, s['h'] / 30) * float(os.environ.get('XA', 1)); D, C = 26 * k, 62 * k
            o = await js(CHUP % (json.dumps(v), s['id'], D, C)); a = await m.goi('Page.captureScreenshot', format='png')
            ra[s['id'], v] = (Image.open(io.BytesIO(base64.b64decode(a['data']))).convert('RGB'), o, D, C + 0.7)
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
            s['so'] = i + 1; s['v'] = ['00', '10', '01', '11'] if s['vong'] else list(range(len(s['chan']) + 1))
            if not sys.argv[1:] or s['id'] in sys.argv[1:]: viec += [(s, v) for v in s['v']]
        ra = {}; n = min(int(os.environ.get('P', 3)), len(viec)); await asyncio.gather(*[mot(ss, 'BT%d' % p, viec[p::n], ra) for p in range(n)])
    H = W * PY // PX; fov = float(os.environ.get('FOV', 30)); dau = 74; chan = 40
    for s in DS:
        if (s['id'], s['v'][0]) not in ra: continue
        cot = 2 if len(s['v']) != 3 else 3; hang = -(-len(s['v']) // cot); A = Image.new('RGB', (W * cot, dau + (H + chan) * hang), (20, 21, 32)); d = ImageDraw.Draw(A)
        d.text((18, 8), f"{s['so']}. {s['ten']}", font=F(30), fill=(255, 214, 110)); d.text((18, 44), s['y'], font=F(19), fill=(214, 218, 232))
        for i, v in enumerate(s['v']):
            im, o, D, C = ra[s['id'], v]; g = ImageDraw.Draw(im)
            for x, z, dong in o:
                X, Y = chieu(x, z, D, C, fov); r = 17
                if dong: g.ellipse([X - r, Y - r, X + r, Y + r], outline=(255, 60, 50), width=5); g.line([X - 9, Y - 9, X + 9, Y + 9], fill=(255, 60, 50), width=5); g.line([X - 9, Y + 9, X + 9, Y - 9], fill=(255, 60, 50), width=5)
                else: g.ellipse([X - r, Y - r, X + r, Y + r], outline=(70, 235, 120), width=4)
            X, Y = W * (i % cot), dau + (H + chan) * (i // cot); A.paste(im.resize((W, H), Image.LANCZOS), (X, Y + chan))
            t = {'00': 'Lúc đầu: chưa vòng nào lệch', '10': 'Lúc đầu: vòng ngoài lệch một nấc', '01': 'Lúc đầu: vòng trong lệch một nấc', '11': 'Lúc đầu: cả hai vòng lệch một nấc'}[v] if isinstance(v, str) else ('Không chặn gì' if v == 0 else f"Biến thể {v}: {s['chan'][v - 1][0].lower() + s['chan'][v - 1][1:]}")
            d.text((X + 18, Y + 8), t, font=F(21), fill=(255, 255, 255) if v in (0, '00') else (255, 160, 140) if isinstance(v, int) else (255, 255, 255))
        A.save(f"{RA}/{s['so']:02d}_{s['id']}.jpg", quality=84); print(s['so'], s['id'], len(s['v']))
asyncio.run(main())
