# python mangthat.py solo|vodai|rot [trễ ms] [anh] [dai] [chung: cùng đội] [hlv] : hai trình duyệt thật chơi với nhau qua máy chủ riêng. Phím bấm ngẫu nhiên. So dấu vân tay, đếm lần khựng, chụp ảnh hai phía
import asyncio,sys,json,aiohttp,time
from haimay import *
PHIM="""window.__dem={khung:0,cho:0,max:0,lau:0};(()=>{let t=0,y={};const O=['s1','s2','s3','s4','p'];let so=0;__thu.phimThu=(tr,u)=>{const d=tr.dich(u);if(tr.t>t||tr.t<t-1){t=tr.t+.25;const g=Math.atan2(d.x-u.x,d.z-u.z)+(Math.random()-.5),k=Math.hypot(d.x-u.x,d.z-u.z)>u.cs.tam?1:Math.random()-.5;y={mx:Math.sin(g)*k,mz:Math.cos(g)*k,ngam:g,xa:3,danh:true,chieu:O[Math.floor(Math.random()*5)],lanBam:++so,phep:Math.random()<.03,dangGiu:{}}}return{...y}};
let q=performance.now();const f=()=>{const n=performance.now(),d=n-q;q=n;__dem.khung++;if(d>250){__dem.dai=(__dem.dai||0)+1;(__dem.ds=__dem.ds||[]).push((__g.tran?.t||0).toFixed(1)+'s:'+Math.round(d))}__dem.max=Math.max(__dem.max,d);const c=__g.tran?.t>1.5&&__thu.van?.cho;if(c)__dem.lau+=d;if(c&&c.giay<d/500)__dem.cho++;requestAnimationFrame(f)};f();const g=__thu.mang.gui.bind(__thu.mang);window.__h=0;__thu.mang.gui=(m,x)=>{if(m.k==='h')__h++;if(m.k==='lam')window.__lech=(window.__lech||0)+1;return g(m,x)}})()"""
class Dung(Exception): pass
async def main():
    kieu=sys.argv[1]; tre=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 0; chup='anh' in sys.argv; kq=[]; t0=time.time()
    def bai(t,d,x=''):
        kq.append(bool(d)); print('ĐẠT ' if d else 'HỎNG',t,x,flush=True)
        if not d and not t.startswith('Máy'): raise Dung(t)
    async with aiohttp.ClientSession() as ss:
        sv=await MayChu().mo(ss); D=await Duong(sv.cong,tre/2,tre/4).mo(); a=May('A',(1280,720)); b=May('B',(844,390),True)
        try:
            await asyncio.gather(a.mo(ss,f'http://127.0.0.1:{sv.cong}/'),b.mo(ss,f'http://127.0.0.1:{D.cong}/'))
            for m in (a,b): await m.js("localStorage.setItem('ab_ten','"+('An' if m is a else 'Bình')+"'); __thu.phong.ten='"+('An' if m is a else 'Bình')+"'")
            await a.bam('#nmang'); await a.doi('__thu.mang.noi')
            if chup: await a.anh('mg_a1')
            await a.bam(f'[data-l=tao][data-v={"vodai" if kieu=="vodai" else "solo"}]'); bai('A tạo phòng',await a.doi('__thu.phong.P')); ma=await a.js('__thu.phong.P.ma')
            await b.js(f"location.hash='#{ma}'"); bai('B vào bằng đường dẫn',await b.doi('__thu.phong.P?.nguoi.length===2'))
            ta,tb=('ratok','regina') if kieu=='rot' else ('mira','khan')          # hai tướng đánh lâu, đủ thời gian rút mạng hai lần
            await a.bam(f'.luoitu [data-v={ta}]'); await b.bam(f'.luoitu [data-v={tb}]'); await b.doi(f"__thu.phong.toi.tuong==='{tb}'")
            if kieu=='vodai': g=1 if 'chung' in sys.argv else 2; await b.js(f"__thu.phong.lam('ghe','{g}')"); await b.doi(f'__thu.phong.toi.ghe==={g}')
            if 'hlv' in sys.argv: await a.js("__thu.phong.lam('cfg','kieu:hlv')"); await b.doi("__thu.phong.P.cfg.kieu==='hlv'")
            await b.bam('[data-l=san]'); bai('B sẵn sàng thì A bấm được Bắt đầu',await a.doi("!document.querySelector('[data-l=bd]').disabled"))
            if chup: await a.anh('mg_a2'); await b.anh('mg_b2')
            for m in (a,b): await m.js(PHIM)
            await a.bam('[data-l=bd]'); bai('Cả hai vào ván',all(await asyncio.gather(a.doi('__thu.van'),b.doi('__thu.van'))))
            await asyncio.sleep(1.4)
            if chup: await a.anh('mg_a3'); await b.anh('mg_b3')
            for m in (a,b): await m.js("document.querySelector('#vs').onpointerdown?.(new PointerEvent('pointerdown'))")
            hiep=0; bang=[]
            while hiep<(1 if 'ngan' in sys.argv or (kieu!='solo' and 'dai' not in sys.argv) else 2) and time.time()-t0<85 and all(kq):
                bai(f'Hiệp {hiep+1}: hai bên vào màn chuẩn bị',all(await asyncio.gather(*[m.doi("!document.querySelector('#chuanbi').hidden",25) for m in (a,b)])))
                await a.bam('#chuanbi [data-l=goiy]'); await a.bam('#chuanbi [data-l=xong]'); await asyncio.sleep(.6)
                if chup and hiep==0: await a.anh('mg_a4'); await b.anh('mg_b4')
                await b.bam('#chuanbi [data-l=goiy]'); await b.bam('#chuanbi [data-l=xong]')
                bai('Cùng vào trận',all(await asyncio.gather(*[m.doi(f"__thu.van.g==={hiep+1} && document.body.classList.contains('dau') && __g.tran===__thu.van.xem.tran",10) for m in (a,b)])))
                await asyncio.sleep(5)
                if chup and hiep==0: await a.anh('mg_a5'); await b.anh('mg_b5')
                if 'hlv' in sys.argv or 'chung' in sys.argv:
                    for m in (a,b): n=await m.js("document.querySelectorAll('#lenh button:not([hidden])').length"); await m.js("document.querySelectorAll('#lenh button')[1]?.click()")
                    await asyncio.sleep(1.2); print('   lệnh:',[await m.js("(()=>{const v=__thu.van,o=v.cua.cua(v.toi);return `${document.querySelectorAll('#lenh button').length} nút, còn ${o.luot} lượt, ${document.querySelector('#lenh p')?.textContent}`})()") for m in (a,b)])
                    if chup: await a.anh('mg_a6'); await b.anh('mg_b6')
                if kieu=='rot':
                    t1=await b.js('__g.tran.t'); D.cat(); await asyncio.sleep(1.2)
                    if chup: await b.anh('mg_b6')
                    x=await a.js('__g.tran.t'); await asyncio.sleep(1.5); bai('B mất mạng: A vẫn đánh tiếp với máy',await a.js('__g.tran.t')>x+1 or await a.js('!!__g.tran.xong')); 
                    if chup: await a.anh('mg_a6')
                    D.noilai(); bai('B nối lại, tính bù kịp',await b.doi(f"__thu.mang.noi && __g.tran.t>{t1}+2.4",12)); bai('B cầm lại tướng',await b.doi("__thu.van.cua?.cua(__thu.van.toi).song",8) or await b.js('!!__g.tran.xong')); await asyncio.sleep(2)
                    await b.toi_trang(f'http://127.0.0.1:{D.cong}/'); await b.js(PHIM); bai('B tải lại trang: tự vào lại đúng trận',await b.doi("__thu.van && !__thu.van.dangBu && document.body.classList.contains('dau')",15)); await asyncio.sleep(1); bai('B lại cầm tướng',await b.doi("__thu.van.cua?.cua(__thu.van.toi).song||__g.tran.xong",8))
                    if chup: await b.anh('mg_b7')
                if kieu=='rot':
                    x=await b.js('__h'); await asyncio.sleep(5); print('   lúc này:',[await m.js("(()=>{const v=__thu.van,o=v.cua?.cua(v.toi);return `t ${__g.tran.t.toFixed(1)}, khung ${v.xem.f}/${v.xem.han}, cầm ${o?.song}, để dành ${v.tre}`})()") for m in (a,b)]); bai('Hai máy chạy tiếp, dấu vân tay vẫn khớp',(await b.js('__h'))>x and not await a.js('window.__lech||0')); break
                bai('Trận kết thúc ở cả hai máy',all(await asyncio.gather(*[m.doi("!document.querySelector('#ket').hidden",50) for m in (a,b)])))
                if chup and hiep==0: await a.anh('mg_a8'); await b.anh('mg_b8')
                r=[await m.js("document.querySelector('#ket h2').textContent+' | '+document.querySelector('.phuket').textContent") for m in (a,b)]; T=[await m.js("(()=>{const S=__thu.van.S;return JSON.stringify([S.thang,S.doi?.map(d=>d.hp),S.vong??S.hiep])})()") for m in (a,b)]; bai('Hai máy ra cùng kết quả',T[0]==T[1],T[0]); print('   ',r); hiep+=1
                for m in (a,b): await m.bam('#klai')
            for m in (a,b): print('   ',m.ten,await m.js("(()=>{const d=__dem;return `khung hình ${d.khung}, khựng chờ mạng ${d.cho} lần tổng ${Math.round(d.lau)}ms, khung trên 250ms: ${d.dai||0}, lâu nhất ${Math.round(d.max)}ms (${(d.ds||[]).join(' ')}), trễ đo ${Math.round(__thu.mang.tre)}ms, để dành ${__thu.van?.tre} khung, dấu vân tay ${__h}, lệch ${window.__lech||0}`})()"))
            bai('Không lệch lần nào',not (await a.js('window.__lech||0')) and not (await b.js('window.__lech||0')))
        except Dung:
            for m in (a,b): print('   ',m.ten,await m.js("(()=>{const v=__thu.van,o=v?.cua?.cua(v.toi);return JSON.stringify({noi:__thu.mang.noi,g:v?.g,gui:!!v?.daGui,toi:v?.toi,kenh:v?.kenh.length,f:v?.xem?.f,han:v?.xem?.han,song:o?.song,guiN:v?.guiN,bu:v?.dangBu,cb:document.querySelector('#chuanbi').hidden,dau:document.body.className,vs:document.querySelector('#vs').hidden,tran:window.__g?.tran===v?.xem?.tran,t:window.__g?.tran?.t,bao:document.querySelector('#mangbao').textContent,phong:__thu.phong.P?.nguoi,nut:document.querySelector('#chuanbi [data-l=xong]')?.outerHTML})})()"))
        finally:
            for m in (a,b):
                bai(f'Máy {m.ten} không lỗi',not m.loi,'\n      '.join(m.loi[:6])); await m.dong()
            sv.dong()
    print(f'ĐẠT {sum(kq)}, HỎNG {len(kq)-sum(kq)} ({time.time()-t0:.0f}s)')
sys.stdout.reconfigure(encoding='utf8'); asyncio.run(main())
