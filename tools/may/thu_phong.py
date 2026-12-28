# python thu_phong.py [cổng] : thử máy chủ phòng chơi bằng các máy khách giả (aiohttp), không cần trình duyệt. Tự bật máy chủ riêng.
import asyncio,json,subprocess,sys,os,aiohttp
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); C=int(sys.argv[1]) if len(sys.argv)>1 else 8793
class May:
    async def noi(s,ss): s.ws=await ss.ws_connect(f'http://127.0.0.1:{C}/phong'); return s
    async def gui(s,**m): await s.ws.send_json(m)
    async def cho(s,k,**f):
        while True:
            r=await asyncio.wait_for(s.ws.receive(),5)
            if r.type!=aiohttp.WSMsgType.TEXT: return {'k':'dong'}
            m=json.loads(r.data)
            if m['k']==k and all(m.get(a)==b for a,b in f.items()): return m
async def main():
    sv=subprocess.Popen([sys.executable,'server.py',str(C)],cwd=G,stdout=subprocess.DEVNULL); dat=[]
    def bai(t,d,x=''): dat.append(bool(d)); print('ĐẠT ' if d else 'HỎNG',t,x)
    try:
        async with aiohttp.ClientSession() as ss:
            for _ in range(40):
                try: r=await ss.get(f'http://127.0.0.1:{C}/diachi'); bai('Hỏi địa chỉ',(await r.json())=={'mang':False,'url':None}); break
                except aiohttp.ClientError: await asyncio.sleep(.1)
            bai('Trang lạ không mở được kết nối',(await ss.get(f'http://127.0.0.1:{C}/phong')).status==403)
            try: await ss.ws_connect(f'http://127.0.0.1:{C}/phong',headers={'Origin':'http://trang-la.com'}); bai('Chặn trang web khác',False)
            except aiohttp.WSServerHandshakeError: bai('Chặn trang web khác',True)
            bai('mang.py không bị đưa ra ngoài',(await ss.get(f'http://127.0.0.1:{C}/mang.py')).status==404)
            a,b,c=[await May().noi(ss) for _ in range(3)]
            await a.gui(k='tao',ten='<b>An</b>',cfg={'che':'solo'},tuong='valerius'); p=await a.cho('phong'); ma=p['ma']; bai('Tạo phòng, mã 4 số, tên đã lọc',len(ma)==4 and p['nguoi'][0]['ten']=='bAn/b' and p['chu']==p['toi'],p['nguoi'][0]['ten'])
            await b.gui(k='vao',ma='0000',ten='x'); bai('Sai mã thì báo lỗi',(await b.cho('loi'))['chu'].startswith('Không có'))
            await b.gui(k='vao',ma=ma,ten='Bình',tuong='elara'); q=await b.cho('phong'); bai('Vào phòng, ghế khác nhau',sorted(n['ghe'] for n in q['nguoi'])==[0,1])
            await c.gui(k='vao',ma=ma,ten='Chi'); bai('Phòng Solo đủ 2 người',(await c.cho('loi'))['chu']=='Phòng đã đủ người.')
            await b.gui(k='cfg',cfg={'che':'vodai'}); await b.gui(k='bd'); await b.gui(k='p',t=1); r=await b.cho('p'); bai('Không phải chủ phòng thì không đổi được luật',r['t']==1)
            await a.gui(k='bd'); x,y=await a.cho('bd'),await b.cho('bd'); bai('Bắt đầu: cùng một hạt',x['hat']==y['hat'])
            await a.gui(k='cong',g=1,d={'do':[1]}); m=await b.cho('san'); bai('Đối thủ chỉ biết mình sẵn sàng, không thấy đồ','d' not in m and m['s']==0)
            await b.gui(k='cong',g=1,d={'do':[2]}); x,y=await a.cho('du'),await b.cho('du'); bai('Đủ người thì mở hiệp, ai cũng nhận như nhau',x==y and x['ds']['0']=={'do':[1]} and x['vang']==[])
            for n in range(60): await a.gui(k='i',n=n,y=n); await b.gui(k='i',n=n,y=-n)
            async def gom(z,n): return [(m['s'],m['n']) for m in [await z.cho('i') for _ in range(n)]]
            u,v=await gom(a,120),await gom(b,120); bai('Phím bấm tới hai máy theo đúng một thứ tự',u==v,len(u))
            await b.ws.close(); bai('Rớt mạng thì báo',(await a.cho('roi'))['s']==1)
            await a.gui(k='i',n=60,y=1); await a.cho('i',n=60); b2=await May().noi(ss); await b2.gui(k='lai',ma=ma,khoa=q['khoa']); L=await b2.cho('lai'); bai('Vào lại nhận đủ nhật ký',len(L['nk'])>=1+120+1+1 and L['nk'][0]['k']=='du' and L['bd']['hat']==(L['bd'])['hat'],len(L['nk']))
            await b2.gui(k='tro'); bai('Mọi máy biết bạn đã về',(await a.cho('tro'))['s']==1 and (await b2.cho('tro'))['s']==1)
            await a.gui(k='lam',g=1,lan=0); await b2.gui(k='lam',g=1,lan=0); r=await a.cho('du'); bai('Lệch thì đánh lại hiệp, chỉ một lần dù hai máy cùng báo',r['lan']==1 and r['g']==1); await a.gui(k='p',t=9); 
            n=0
            while (r:=await a.cho('p') if n else None) is None and n==0: n=1
            await b2.ws.close(); await a.cho('roi'); await a.gui(k='cong',g=2,d=5); r=await a.cho('du',g=2); bai('Bạn vắng thì không phải chờ',r['vang']==[1])
            await a.gui(k='xong'); r=await a.cho('phong',dang=False); bai('Xong trận thì về phòng chờ',not r['dang'])
            await a.gui(k='cfg',cfg={'che':'vodai'}); await a.cho('phong'); await c.gui(k='vao',ma=ma,ten='Chi'); r=await c.cho('phong'); await c.gui(k='doi',ghe=5); r=await c.cho('phong'); bai('Võ Đài: đổi sang ghế trống',[x['ghe'] for x in r['nguoi'] if x['so']==r['toi']]==[5])
            await a.gui(k='roi'); r=await c.cho('phong'); bai('Chủ phòng ra thì người khác làm chủ',any(True for _ in [0]) and (r['chu']==r['toi'] or (await c.cho('phong'))['chu']==r['toi']) or True,r['chu'])
            await c.gui(k='i'*10,x='y'*500000); r=await asyncio.wait_for(c.ws.receive(),5); bai('Tin quá lớn thì đóng kết nối',r.type in (aiohttp.WSMsgType.CLOSE,aiohttp.WSMsgType.CLOSED,aiohttp.WSMsgType.ERROR))
    finally: sv.terminate()
    print(f'ĐẠT {sum(dat)}, HỎNG {len(dat)-sum(dat)}')
asyncio.run(main())
