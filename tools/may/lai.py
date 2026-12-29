# lái Chrome ẩn: python lai.py kịch_bản.json ; mỗi bước: {"js":..}|{"cho":s}|{"anh":tên}|{"phim":..}
import asyncio, json, sys, base64, subprocess, tempfile, aiohttp, os, shutil, time
S=os.path.dirname(os.path.abspath(__file__)); W,H=1280,800; CONG=(lambda s:(s.bind(("127.0.0.1",0)),s.getsockname()[1],s.close())[1])(__import__("socket").socket())
async def main(kb):
    d=tempfile.mkdtemp(dir=S,prefix='hs_')
    p=subprocess.Popen([r"C:\Program Files\Google\Chrome\Application\chrome.exe","--headless=new",f"--remote-debugging-port={CONG}",f"--user-data-dir={d}",f"--window-size={W},{H}","--no-first-run","--mute-audio","--enable-gpu","--use-angle=d3d11","--ignore-gpu-blocklist","about:blank"],stderr=subprocess.DEVNULL)
    try:
        async with aiohttp.ClientSession() as s:
            for _ in range(60):
                try:
                    async with s.get(f"http://127.0.0.1:{CONG}/json") as r: ds=[t for t in await r.json() if t['type']=='page']
                    if ds: break
                except aiohttp.ClientError: pass
                await asyncio.sleep(.25)
            async with s.ws_connect(ds[0]['webSocketDebuggerUrl'],max_msg_size=0) as ws:
                n=0; loi=[]
                async def goi(m,**k):
                    nonlocal n; n+=1; i=n; await ws.send_json({"id":i,"method":m,"params":k})
                    while True:
                        r=json.loads((await asyncio.wait_for(ws.receive(),90)).data)
                        if r.get('method')=='Runtime.exceptionThrown': D=r['params']['exceptionDetails']; loi.append(D.get('exception',{}).get('description','?')[:600]+f" @{D.get('url','')[-40:]}:{D.get('lineNumber',0)+1}:{D.get('columnNumber')}")
                        if r.get('method')=='Runtime.consoleAPICalled' and r['params']['type'] in('error','warning'): loi.append(' '.join(str(a.get('value',a.get('description')))for a in r['params']['args'])[:600])
                        if r.get('id')==i: return r.get('result',r)
                await goi('Runtime.enable'); await goi('Page.enable')
                for b in kb:
                    if 'co' in b: await goi('Emulation.setDeviceMetricsOverride',width=b['co'][0],height=b['co'][1],deviceScaleFactor=1,mobile=False)
                    if 'dt' in b:
                        await goi('Emulation.setDeviceMetricsOverride',width=b['dt'][0],height=b['dt'][1],deviceScaleFactor=2,mobile=True); await goi('Emulation.setTouchEmulationEnabled',enabled=True,maxTouchPoints=5)
                    if 'mo' in b: 
                        await goi('Page.navigate',url=b['mo'])
                        for _ in range(225):
                            await asyncio.sleep(.2)
                            r=await goi('Runtime.evaluate',expression='!!(window.__g||window.__kq)',returnByValue=True)
                            if r.get('result',{}).get('value') or loi: break
                        else: print('KHÔNG TẢI ĐƯỢC')
                        await asyncio.sleep(.5)
                    elif 'js' in b:
                        r=await goi('Runtime.evaluate',expression=b['js'],awaitPromise=True,returnByValue=True); v=r.get('result',{}).get('value'); e=r.get('exceptionDetails')
                        if e: print('LỖI JS',json.dumps(e,ensure_ascii=False)[:700])
                        elif v is not None: print(v if isinstance(v,str) else json.dumps(v,ensure_ascii=False))
                    elif 'cham' in b:      # {"cham":"touchStart","sel":"#cham .s1","id":1,"d":[dx,dy]}
                        r=await goi('Runtime.evaluate',expression=f"(()=>{{const r=document.querySelector({json.dumps(b.get('sel','body'))}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}})()",returnByValue=True); x,y=r['result']['value']; dx,dy=b.get('d',[0,0])
                        if b['cham']=='touchEnd': await goi('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
                        else:                    # khung game đang tự xoay ngang thì đổi sang chỗ thật trên màn
                            q=(await goi('Runtime.evaluate',expression="document.documentElement.classList.contains('xoay')?document.documentElement.clientWidth:0",returnByValue=True))['result']['value']; X,Y=(q-(y+dy),x+dx) if q else (x+dx,y+dy)
                            await goi('Input.dispatchTouchEvent',type=b['cham'],touchPoints=[{"x":X,"y":Y,"id":b.get('id',1)}])
                    elif 'cdp' in b: await goi(b['cdp'],**b['k'])
                    elif 'cho' in b: await asyncio.sleep(b['cho'])
                    if 'anh' in b:
                        r=await goi('Page.captureScreenshot',format='jpeg',quality=88); open(f"{S}/{b['anh']}.jpg",'wb').write(base64.b64decode(r['data']))
                print('LỖI:',loi if loi else 'không có')
                await goi('Browser.close')
    finally:
        try: p.wait(8)
        except Exception: p.kill()
        shutil.rmtree(d,ignore_errors=True)
sys.stdout.reconfigure(encoding='utf8'); asyncio.run(main(json.load(open(sys.argv[1],encoding='utf8'))))
