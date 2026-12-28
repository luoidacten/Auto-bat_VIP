# ĐỒ NGHỀ THỬ CHƠI MẠNG: lái nhiều Chrome cùng lúc, máy chủ riêng, và "đường truyền chậm" (proxy) cho từng máy. Xem mangthat.py
import asyncio,json,sys,base64,subprocess,tempfile,aiohttp,os,shutil,socket,random
S=os.path.dirname(os.path.abspath(__file__)); G=os.path.join(S,'..','..')
def cong():
    s=socket.socket(); s.bind(('127.0.0.1',0)); c=s.getsockname()[1]; s.close(); return c
class May:
    """Một Chrome ẩn"""
    def __init__(s,ten,co=(960,540),dt=False): s.ten,s.co,s.dt,s.loi,s.n,s.cho_=ten,co,dt,[],0,{}
    async def mo(s,ss,url):
        s.c=cong(); s.d=tempfile.mkdtemp(dir=S,prefix='hs_')
        s.p=subprocess.Popen([r"C:\Program Files\Google\Chrome\Application\chrome.exe","--headless=new",f"--remote-debugging-port={s.c}",f"--user-data-dir={s.d}","--no-first-run","--mute-audio","--enable-gpu","--use-angle=d3d11","--ignore-gpu-blocklist","--disable-background-timer-throttling","about:blank"],stderr=subprocess.DEVNULL)
        for _ in range(80):
            try:
                async with ss.get(f"http://127.0.0.1:{s.c}/json") as r: ds=[t for t in await r.json() if t['type']=='page']
                if ds: break
            except aiohttp.ClientError: pass
            await asyncio.sleep(.2)
        s.ws=await ss.ws_connect(ds[0]['webSocketDebuggerUrl'],max_msg_size=0); s.nghe=asyncio.create_task(s._nghe())
        await s.goi('Runtime.enable'); await s.goi('Page.enable'); await s.goi('Emulation.setDeviceMetricsOverride',width=s.co[0],height=s.co[1],deviceScaleFactor=1,mobile=s.dt)
        if s.dt: await s.goi('Emulation.setTouchEmulationEnabled',enabled=True,maxTouchPoints=5)
        await s.toi_trang(url); return s
    async def toi_trang(s,url):
        await s.goi('Page.navigate',url=url)
        await s.doi('!!window.__thu',30)
    async def _nghe(s):
        async for m in s.ws:
            if m.type!=aiohttp.WSMsgType.TEXT: break
            r=json.loads(m.data)
            if r.get('method')=='Runtime.exceptionThrown': D=r['params']['exceptionDetails']; s.loi.append(D.get('exception',{}).get('description','?')[:500])
            elif r.get('method')=='Runtime.consoleAPICalled' and r['params']['type'] in('error','warning'): s.loi.append(' '.join(str(a.get('value',a.get('description')))for a in r['params']['args'])[:400])
            elif r.get('id') in s.cho_: s.cho_.pop(r['id']).set_result(r.get('result',r))
    async def goi(s,m,**k):
        s.n+=1; f=s.cho_[s.n]=asyncio.get_running_loop().create_future(); await s.ws.send_json({"id":s.n,"method":m,"params":k}); return await asyncio.wait_for(f,60)
    async def js(s,e):
        r=await s.goi('Runtime.evaluate',expression=e,awaitPromise=True,returnByValue=True)
        if r.get('exceptionDetails'): s.loi.append('JS '+e[:80]+' → '+str(r['exceptionDetails'].get('exception',{}).get('description'))[:300]); return None
        return r.get('result',{}).get('value')
    async def doi(s,e,giay=20):
        """Chờ tới khi biểu thức đúng. Trả về False nếu hết giờ"""
        for _ in range(int(giay*10)):
            if await s.js(e): return True
            await asyncio.sleep(.1)
        return False
    async def bam(s,sel): return await s.js(f"(()=>{{const b=document.querySelector({json.dumps(sel)});if(!b||b.disabled)return 'KHÔNG CÓ '+{json.dumps(sel)};b.click();return true}})()")
    async def anh(s,ten): r=await s.goi('Page.captureScreenshot',format='jpeg',quality=85); open(f"{S}/{ten}.jpg",'wb').write(base64.b64decode(r['data']))
    async def dong(s):
        try: await asyncio.wait_for(s.goi('Browser.close'),5)
        except Exception: pass
        s.nghe.cancel()
        try: s.p.wait(6)
        except Exception: s.p.kill()
        shutil.rmtree(s.d,ignore_errors=True)
class Duong:
    """Đường truyền chậm: chuyển tiếp TCP, mỗi chiều trễ `tre` mili giây, lệch thêm 0..`lac`. cat(): rút dây"""
    def __init__(s,toi,tre=0,lac=0): s.toi,s.tre,s.lac,s.noi,s.dut=toi,tre,lac,set(),False
    async def mo(s): s.sv=await asyncio.start_server(s._mot,'127.0.0.1',0); s.cong=s.sv.sockets[0].getsockname()[1]; return s
    async def _mot(s,r,w):
        if s.dut: w.close(); return
        r2,w2=await asyncio.open_connection('127.0.0.1',s.toi); s.noi|={w,w2}
        async def chuyen(a,b):
            q=asyncio.Queue(); L=asyncio.get_running_loop()
            async def xa():
                moc=0
                while True:
                    t,d=await q.get(); moc=max(moc,t); cho=moc-L.time()
                    if cho>.012: await asyncio.sleep(cho)          # đồng hồ Windows chỉ mịn 15 ms: ngủ từng gói sẽ thành nghẽn giả
                    if not d: break
                    b.write(d); await b.drain()
                b.close()
            x=asyncio.create_task(xa())
            try:
                while True:
                    d=await a.read(65536); q.put_nowait((L.time()+(s.tre+random.random()*s.lac)/1000,d))
                    if not d: break
            except OSError: q.put_nowait((0,b''))
            try: await x
            except (OSError,ConnectionError): pass
        await asyncio.gather(chuyen(r,w2),chuyen(r2,w),return_exceptions=True)
    def cat(s): s.dut=True; [w.transport.abort() for w in s.noi]; s.noi.clear()
    def noilai(s): s.dut=False
class MayChu:
    async def mo(s,ss):
        s.cong=cong(); s.p=subprocess.Popen([sys.executable,'server.py',str(s.cong)],cwd=G,stdout=subprocess.DEVNULL)
        for _ in range(50):
            try: await ss.get(f'http://127.0.0.1:{s.cong}/diachi'); break
            except aiohttp.ClientError: await asyncio.sleep(.1)
        return s
    def dong(s): s.p.kill()
