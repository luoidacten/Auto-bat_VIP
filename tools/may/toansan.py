# toansan.py ra.jpg id[@giây][/js] … : chụp TOÀN CẢNH từng sân nhìn từ trên xuống, không sương, không bảng điều khiển, để soát bố cục. Mặc định giây 6. C: số cột, W: bề rộng một ảnh
import asyncio, base64, io, os, sys, aiohttp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from haimay import May
from PIL import Image, ImageEnhance
CHUP = """(async()=>{if(!window.__kh){__kh=1;const s=document.createElement('style');s.textContent='#hud,#ve,#nut,#menu,#lenh,#cham,#bdn{display:none!important}';document.head.append(s)}
const T=__thu;T.tay=true;T.dat('valerius','elara',{che:'thu',ai:'xem',cap:9,san:'%s',cam:''});T.batDau();const R=__g.tran;{const b=document.getElementById('nmat');if(!b.textContent.includes('Cả sân'))b.click()}R.dieuKhien=R.dieuKhien.map(()=>()=>({}));const tr=R,[u,d]=R.tuong;for(const e of R.tuong)e.mau=e.mauMax=1e6;%s;T.toi(%s,()=>false);const h=__g.hinh[0],q=[h.x,h.z];h.x=0;h.z=1.5;T.gan(0,%s,%s,null,0);[h.x,h.z]=q;return [R.san.id,R.t]})()"""
async def mot(ss, ten, ds, ra):
    m = await May(ten, (1000, 720), False).mo(ss, 'http://127.0.0.1:8771/index.html')
    try:
        for i, s in ds:
            s, _, js = s.partition('/'); s, _, t = s.partition('@'); k = 1.0
            r = await m.goi('Runtime.evaluate', expression=CHUP % (s, js, t or 6, os.environ.get('D', 26), os.environ.get('CAO', 62)), awaitPromise=True, returnByValue=True)
            if 'exceptionDetails' in r: print(s, str(r)[:500])
            a = await m.goi('Page.captureScreenshot', format='png'); ra[i] = Image.open(io.BytesIO(base64.b64decode(a['data']))).convert('RGB'); ra[i] = ImageEnhance.Brightness(ra[i]).enhance(float(os.environ.get('SANG', 1)))
    finally:
        r = m.dong()
        if asyncio.iscoroutine(r): await r
async def main():
    ra, ds = {}, list(enumerate(sys.argv[2:])); n = min(3, len(ds))
    async with aiohttp.ClientSession() as ss: await asyncio.gather(*[mot(ss, 'TS%d' % p, ds[p::n], ra) for p in range(n)])
    W = int(os.environ.get('W', 620)); C = int(os.environ.get('C', 2)); im = [ra[i] for i, _ in ds]; H = W * 720 // 1000; A = Image.new('RGB', (W * C, H * ((len(im) + C - 1) // C)))
    for i, x in enumerate(im): A.paste(x.resize((W, H), Image.LANCZOS), (W * (i % C), H * (i // C)))
    A.save(sys.argv[1], quality=86)
asyncio.run(main())
