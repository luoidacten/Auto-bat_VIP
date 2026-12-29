# anhsan.py : chụp ảnh nhỏ của từng sân (anh/san/<id>.webp) cho sảnh chọn sân. Chạy lại khi thêm hoặc sửa sân.
import asyncio, base64, io, os, sys, aiohttp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from haimay import May
from PIL import Image
GOC = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); RA = os.path.join(GOC, 'anh', 'san'); os.makedirs(RA, exist_ok=True)
DS = "(async()=>{const s=document.createElement('style');s.textContent='#hud,#ve,#nut,#menu,#lenh,#cham{display:none!important}';document.head.append(s);const {SAN}=await import('./js/sim/data.js');return Object.keys(SAN)})()"
# mỗi sân chụp đúng lúc đặc trưng của nó đang chạy: (giây, mã làm trước khi tua)
LUC = {'dau_truong_da': (8.4, ''), 'den_sam_set': (9.2, ''), 'me_cung_nguyet': (10.4, ''), 'dao_thien_khong': (6, ''), 'mieng_hoa_son': (20, ''), 'ben_cang_bao_to': (15, ''), 'rung_co_thu': (6, ''), 'ngai_vo_than': (6, ''), 'xuong_co_khi': (12.5, ''), 'doi_gio': (9, ''), 'tau_lucas': (11, ''), 'dao_rune': (11, ''), 'hoc_vien': (9.6, ''), 'dong_co_gvant': (8, 'R.rieng.m.chum.ds[1].trung(R.tuong[1])'), 'dao_latter': (9, ''), 'vien_cong_nghe': (8, ''), 'dao_quy': (9, '')}
CHUP = """(async()=>{const T=__thu;T.tay=true;T.dat('valerius','elara',{che:'thu',ai:'xem',cap:9,san:'%s',cam:''});T.batDau();const R=__g.tran;{const b=document.getElementById('nmat');if(!b.textContent.includes('Cả sân'))b.click()}R.dieuKhien=R.dieuKhien.map(()=>()=>({}));for(const u of R.tuong)u.mau=u.mauMax=1e6;T.toi(5,()=>false);%s;T.toi(%s,()=>false);const h=__g.hinh[0],q=[h.x,h.z];h.x=0;h.z=1;T.gan(0,%s,%s,null,0);[h.x,h.z]=q;return [R.san.id,R.t.toFixed(1)]})()"""
async def main():
    async with aiohttp.ClientSession() as ss:
        m = await May('S', (640, 360), False).mo(ss, 'http://127.0.0.1:8771/index.html')
        try:
            chay = lambda js: m.goi('Runtime.evaluate', expression=js, awaitPromise=True, returnByValue=True)
            for s in (await chay(DS))['result']['value']:
                r = await chay(CHUP % (s, LUC.get(s, (6, ''))[1], LUC.get(s, (6, ''))[0] - 5, sys.argv[1] if len(sys.argv) > 1 else 21, sys.argv[2] if len(sys.argv) > 2 else 31)); print(s, r['result'].get('value') or str(r)[:300])
                a = await m.goi('Page.captureScreenshot', format='png'); Image.open(io.BytesIO(base64.b64decode(a['data']))).convert('RGB').resize((320, 180), Image.LANCZOS).save(os.path.join(RA, s + '.webp'), quality=82)
        finally:
            r = m.dong()
            if asyncio.iscoroutine(r): await r
asyncio.run(main())
