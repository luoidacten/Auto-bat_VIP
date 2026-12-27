# python tl2.py n [id…] : tỉ lệ thắng từng tướng trong Võ Đài (2 đấu 2), đội bốc ngẫu nhiên, n giải. Có id thì mỗi giải luôn có một tướng trong số đó và chỉ đếm các tướng đó. LECH đổi hạt giống, SUA là mã sửa số tạm, ví dụ SUA='__so.olivia.chieu.s1.st=[0,0,0,0,0]'
import json,subprocess,sys,os,time
os.chdir(os.path.dirname(os.path.abspath(__file__))); n=int(sys.argv[1]); ds=sys.argv[2:] or None; N=min(10,n); lech=int(os.environ.get('LECH','0')); ps=[]; t0=time.time(); W={}; C={}
for i in range(N):
    f=f'tl2_{os.getpid()}_{i}.tmp.json'; json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},{"js":"(async()=>{for(let i=0;i<300&&!window.__kq;i++)await new Promise(r=>setTimeout(r,100));return window.__kq?0:1})()"},*([{"js":os.environ['SUA']+';0'}] if 'SUA' in os.environ else []),*[{"js":f"JSON.stringify({H[j:j+3]}.map(h=>__tl2(h,{json.dumps(ds)},{{san:['ngai_vo_than','rung_co_thu','dau_truong_da','mieng_hoa_son'][(h>>3)%4]}})))"} for H in [list(range(lech+i,lech+n,N))] for j in range(0,len(H),3)]],open(f,'w')); ps.append((f,subprocess.Popen([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
for f,p in ps:
    o=p.communicate()[0].decode('utf8','replace'); os.remove(f); L=[x for x in o.splitlines() if x.startswith('[{')]
    if not L: print('hỏng',o[-300:]); continue
    for r in sum(map(json.loads,L),[]):
        if r['loi']: print('LỖI',r['loi'])
        for x,w,c in r['kq']: W.setdefault(x,[]).append(w); C.setdefault(c,[]).append(w)
K=sorted(((100*sum(v)/len(v),x,len(v)) for x,v in W.items()),reverse=True); print(' '.join(f'{x} {p:.0f}({m})' for p,x,m in K),f'| {time.time()-t0:.0f}s')
if ds: print('theo cấp:',' '.join(f'{c}: {100*sum(v)/len(v):.0f}({len(v)})' for c,v in sorted(C.items())))
