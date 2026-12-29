# chupbien.py ra.jpg "id:trục=chọn,trục=chọn@giây/js" … : chụp sân ở đúng biến thể mình muốn (trục khai ở `truc` trong bando.js; chan=số lối bịt). Mặc định giây 6.
# js chạy trước khi tua, có sẵn tr, R (tr.rieng), M (R.m), u, d. Viết "@giây~điều kiện" để dừng sớm, ví dụ "…@40~M.laser.nghi/u.x=2". Biến môi trường: C số cột, W bề rộng, CAO, D độ xa máy quay, CX, CZ chỗ nhìn, SUONG=1 giữ sương
import asyncio, base64, io, os, sys, json, aiohttp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from haimay import May
from PIL import Image
E = os.environ.get
CHUP = """(async()=>{if(!window.__kh){__kh=1;window.__loi=[];addEventListener('error',e=>__loi.push(e.message));const s=document.createElement('style');s.textContent='#ve,#nut,#menu,#lenh,#cham,#bdn%s{display:none!important}';document.head.append(s)}
const {SAN}=await import('/js/sim/data.js');SAN['%s'].ep=%s;const T=__thu;T.tay=true;T.dat('valerius','elara',{che:'thu',ai:'xem',cap:9,san:'%s',cam:''});T.batDau();SAN['%s'].ep=null;const tr=__g.tran;{const b=document.getElementById('nmat');if(!b.textContent.includes('Cả sân'))b.click()}tr.dieuKhien=tr.dieuKhien.map(()=>()=>({}));const [u,d]=tr.tuong,R=tr.rieng,M=R.m;for(const e of tr.tuong)e.mau=e.mauMax=1e6;%s;T.toi(%s,()=>{const [u,d]=tr.tuong;return %s});const h=__g.hinh[0],q=[h.x,h.z];h.x=%s;h.z=%s;T.gan(0,%s,%s,null,0);[h.x,h.z]=q;return JSON.stringify([tr.t.toFixed(1),(tr.san.bv||tr.bv)||null,__loi.splice(0)])})()"""
async def mot(ss, ten, ds, ra):
    m = await May(ten, (1000, 720), False).mo(ss, 'http://127.0.0.1:8771/index.html')
    try:
        for i, s in ds:
            s, _, js = s.partition('/'); s, _, t = s.partition('@'); t, _, dk = t.partition('~'); id, _, ep = s.partition(':'); ep = dict(x.split('=') for x in ep.split(',') if x); ep = {k: int(v) if k == 'chan' else v for k, v in ep.items()}
            r = await m.goi('Runtime.evaluate', expression=CHUP % ('' if E('HUD') else ',#hud', id, json.dumps(ep), id, id, js, t or 6, dk or 'false', E('CX', 0), E('CZ', 1.5), E('D', 26), E('CAO', 62)), awaitPromise=True, returnByValue=True)
            if 'exceptionDetails' in r: print('LỖI', s, str(r['exceptionDetails'])[:700])
            else:
                v = json.loads(r['result']['value']); print(s, v[0], v[2] or '')
            a = await m.goi('Page.captureScreenshot', format='png'); ra[i] = Image.open(io.BytesIO(base64.b64decode(a['data']))).convert('RGB')
    finally:
        r = m.dong()
        if asyncio.iscoroutine(r): await r
async def main():
    ra, ds = {}, list(enumerate(sys.argv[2:])); n = min(int(E('P', 3)), len(ds))
    async with aiohttp.ClientSession() as ss: await asyncio.gather(*[mot(ss, 'CB%s%d' % (E('TEN', ''), p), ds[p::n], ra) for p in range(n)])
    W = int(E('W', 620)); C = int(E('C', 2)); H = W * 720 // 1000; A = Image.new('RGB', (W * C, H * ((len(ds) + C - 1) // C)))
    for i, _ in ds:
        if i in ra: A.paste(ra[i].resize((W, H), Image.LANCZOS), (W * (i % C), H * (i // C)))
    A.save(sys.argv[1], quality=86)
asyncio.run(main())
