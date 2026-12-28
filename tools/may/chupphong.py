# python chupphong.py : chụp sảnh phòng Võ Đài ở màn dọc và màn ngang điện thoại, cả màn nhập mã
import asyncio,aiohttp,sys
from haimay import *
async def main():
    async with aiohttp.ClientSession() as ss:
        sv=await MayChu().mo(ss); a=May('A',(390,844),True); b=May('B',(844,390),True); u=f'http://127.0.0.1:{sv.cong}/'
        try:
            await asyncio.gather(a.mo(ss,u),b.mo(ss,u)); await asyncio.gather(*[m.bam('#nmang') for m in (a,b)]); await asyncio.sleep(1); await a.anh('ph1'); await b.anh('ph2')
            await b.bam('[data-l=tao][data-v=vodai]'); await b.doi('__thu.phong.P'); await a.js(f"location.hash='#{await b.js('__thu.phong.P.ma')}'"); await a.doi('__thu.phong.P?.nguoi.length===2'); await asyncio.sleep(1); await a.anh('ph3'); await b.anh('ph4')
            await b.js("__thu.phong.lam('cfg','che:solo')"); await asyncio.sleep(.6); await a.anh('ph5'); await b.anh('ph6'); print(a.loi,b.loi)
        finally: await a.dong(); await b.dong(); sv.dong()
    from PIL import Image
    o=Image.new('RGB',(390*3+20,844+500)); x=0
    for n in ('ph1','ph3','ph5'): o.paste(Image.open(n+'.jpg'),(x,0)); x+=400
    x=0
    for n in ('ph4','ph6','ph2'):
        m=Image.open(n+'.jpg'); m.thumbnail((590,300)); o.paste(m,(x%1190,850+(0 if x<1190 else 275))); x+=595
    o.save('ph.jpg',quality=88); [os.remove(f'ph{i}.jpg') for i in range(1,7)]
sys.stdout.reconfigure(encoding='utf8'); asyncio.run(main())
