# python prof.py id1,id2 [cấp] [giây] : đo CPU trong trận có hình, chỉ kể những khung lâu hơn 50 ms: hàm nào chiếm thời gian (tính cả hàm con)
import asyncio,sys,aiohttp,collections
from haimay import May
async def main():
    a,b=next(x for x in sys.argv[1:] if ',' in x).split(','); so=[int(x) for x in sys.argv[1:] if x.isdigit()]; cap=so[0] if so else 9; giay=so[1] if len(so)>1 else 15
    async with aiohttp.ClientSession() as ss:
        m=await May('P',(1280,720)).mo(ss,'http://127.0.0.1:8771/index.html')
        try:
            await asyncio.sleep(3); await m.goi('Profiler.enable'); await m.goi('Profiler.setSamplingInterval',interval=500); await m.goi('Profiler.start')
            await m.js(f"__thu.dat('{a}','{b}',{{che:'xem',cap:{cap},san:'dau_truong_da'}}); __thu.batDau()"); await asyncio.sleep(giay)
            p=(await m.goi('Profiler.stop'))['profile']; N={n['id']:n for n in p['nodes']}; cha={c:n['id'] for n in p['nodes'] for c in n.get('children',[])}
            def ten(i): f=N[i]['callFrame']; return f"{f['functionName'] or '(vô danh)'} {f['url'].split('/')[-1]}:{f['lineNumber']+1}"
            def day(i):
                r=[]
                while i in N: r.append(i); i=cha.get(i)
                return r
            t=p['startTime']; khoi=[]; cur=None                # gom các mẫu liền nhau không phải (idle) thành từng khối công việc
            for s,d in zip(p['samples'],p['timeDeltas']):
                t+=d; f=N[s]['callFrame']['functionName']
                if f in('(idle)',): cur=None; continue
                goc=day(s); g=goc[-2] if len(goc)>1 else s
                if cur is None or cur['g']!=g: cur={'g':g,'t0':t,'d':0,'c':collections.Counter()}; khoi.append(cur)
                cur['d']+=d
                for i in {ten(x) for x in goc[:-1]}: cur['c'][i]+=d
            for k in sorted((k for k in khoi if k['d']>50000),key=lambda k:k['t0']): print(f"{(k['t0']-p['startTime'])/1e6:.1f}s {k['d']/1000:.0f}ms: "+' | '.join(f"{n} {v/1000:.0f}" for n,v in k['c'].most_common(9)))
        finally: print('lỗi:',m.loi[:3]); await m.dong()
sys.stdout.reconfigure(encoding='utf8'); asyncio.run(main())
