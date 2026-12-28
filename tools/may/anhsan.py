# anhsan.py : chụp ảnh nhỏ của từng sân (anh/san/<id>.webp) cho sảnh chọn sân. Chạy lại khi thêm hoặc sửa sân.
import asyncio, base64, io, os, sys, aiohttp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from haimay import May
from PIL import Image
GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); RA = os.path.join(GOC, 'anh', 'san'); os.makedirs(RA, exist_ok=True)
DS = "(async()=>{const s=document.createElement('style');s.textContent='#hud,#ve,#nut,#menu,#lenh,#cham{display:none!important}';document.head.append(s);const {SAN}=await import('./js/sim/data.js');return Object.keys(SAN)})()"
CHUP = "(async()=>{const T=__thu;T.tay=true;T.dat('valerius','elara',{che:'thu',ai:'xem',cap:9,san:'%s',cam:''});T.batDau();await new Promise(r=>setTimeout(r,900));T.toi(0.05);const R=__g.tran||__g,h=R.tuong[0];h.x=0;h.z=0;R.tuong[1].x=1;R.tuong[1].z=-1;for(const u of R.tuong)u.vang=99;T.toi(0.05);T.gan(0,%s,%s,0,0);return [R.san.id,h.x,h.z]})()"
async def main():
    async with aiohttp.ClientSession() as ss:
        m = await May('S', (640, 360), False).mo(ss, 'http://127.0.0.1:8771/index.html')
        try:
            chay = lambda js: m.goi('Runtime.evaluate', expression=js, awaitPromise=True, returnByValue=True)
            for s in (await chay(DS))['result']['value']:
                r = await chay(CHUP % (s, sys.argv[1] if len(sys.argv) > 1 else 15, sys.argv[2] if len(sys.argv) > 2 else 12)); print(s, r['result'].get('value') or str(r)[:300])
                a = await m.goi('Page.captureScreenshot', format='png'); Image.open(io.BytesIO(base64.b64decode(a['data']))).convert('RGB').resize((320, 180), Image.LANCZOS).save(os.path.join(RA, s + '.webp'), quality=82)
        finally:
            r = m.dong()
            if asyncio.iscoroutine(r): await r
asyncio.run(main())
