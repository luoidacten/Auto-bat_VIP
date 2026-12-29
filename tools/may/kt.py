# python kt.py [phần…] : chạy trang kiểm tra theo từng phần rồi gộp. P = số trang chạy cùng lúc (mặc định 6; máy bận thì để 4). Phần nặng chạy trước
import json,subprocess,sys,os,time
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); t0=time.time(); P=int(os.environ.get('P',6)); CHO="(async()=>{for(let i=0;i<350&&!window.__kq;i++)await new Promise(r=>setTimeout(r,200));return window.__kq?JSON.stringify(window.__kq):'chờ'})()"
def chay(p):
    t=time.time(); f=f'kt_{p}_{os.getpid()}.json'; json.dump([{"mo":f"http://127.0.0.1:8771/tools/kiem_tra.html?phan={p}"},{"js":CHO},{"js":CHO},{"js":CHO}],open(f,'w'))
    o=subprocess.run([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT).stdout.decode('utf8','replace'); os.remove(f); return p,o,time.time()-t
ps=list(ThreadPoolExecutor(P).map(chay,sys.argv[1:] or ['mang8.8','mang1.8','luat1.10','luat2.10','moi','luat10.10','solo','cap1','cap2','luat6.10','tap','dao']+[f'mang{i}.8' for i in (6,2,5,7,3,4)]+[f'luat{i}.10' for i in (3,4,5,7,8,9)]+[f'san{i}.4' for i in range(1,5)]+[f'tinh{i}.3' for i in range(1,4)]))
dat=0;hong=[];tk=[' '.join(f'{p} {g:.0f}s' for p,_,g in ps)];gop={'thieu':{},'uCuoi':{}}
for p,o,_ in ps:
    r=next((json.loads(l) for l in o.splitlines() if l.startswith('{"dat"') or l.startswith('{"thieu"')),None)
    if not r: hong.append(p+': CHƯA CHẠY XONG '+o[-600:]); continue
    dat+=r['dat']; hong+=[h['ten']+' ('+str(h.get('them',''))+')' for h in r['hong']]; tk+=r['tk']
    for l in o.splitlines():
        if l.startswith('LỖI') and 'không có' not in l: hong.append(p+': '+l[:600])
    for k in gop:
        for a,(x,y) in r[k].items(): c=gop[k].setdefault(a,[0,0]); c[0]+=x; c[1]+=y
for ten,k,f in [('chiêu nào cũng dùng ≥80% trận','thieu',lambda x,y:x>=y*.8),('gục chưa dùng chiêu cuối ≤25%','uCuoi',lambda x,y:x<=y*.25)]:
    ok=bool(gop[k]) and all(f(*v) for v in gop[k].values()); dat+=ok
    if not ok and len(ps)>8: hong.append(ten+' '+str(gop[k]))
print(f'ĐẠT {dat}, HỎNG {len(hong)} ({time.time()-t0:.0f}s)'); print('\n'.join(hong)); print('\n'.join(tk))
