# python vong.py cap n [do|khong] [san] [ds,phay] : chia 6 trang song song, in bảng thắng
import json,subprocess,sys,os,time
os.chdir(os.path.dirname(os.path.abspath(__file__))); t0=time.time(); a=sys.argv; cap,n=a[1],a[2]; co='true' if len(a)>3 and a[3]=='do' else 'false'; san=a[4] if len(a)>4 else 'dau_truong_da'; ds='window.__ds' if len(a)<6 or a[5]=='tat' else json.dumps(a[5].split(',')); sua=a[6] if len(a)>6 else '{}'
P=6; ps=[]
for i in range(P):
    f=f'v_{san}{cap}_{i}.json'; json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},{"js":f"__sua({sua}); JSON.stringify(__vong({cap},{n},{ds},{{do:{co},san:'{san}'}},{i},{P}))"}],open(f,'w',encoding='utf8')); ps.append(subprocess.Popen([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT))
kq=[]
for p in ps:
    o=p.communicate()[0].decode('utf8','replace')
    for l in o.splitlines():
        if l.startswith('['): kq+=json.loads(l)
        elif 'không có' not in l and l.strip(): print(l[:500])
ids=[]; W={}
for r in kq:
    if r['loi']: print('LỖI',r['loi'])
    m=max(1,r['n']-r['hoa']); W[r['a'],r['b']]=round(100*r['wa']/m); W[r['b'],r['a']]=100-W[r['a'],r['b']]
    for x in (r['a'],r['b']):
        if x not in ids: ids.append(x)
print(' '*10+''.join(f'{x[:7]:>8}' for x in ids)+'    TỔNG')
for x in ids: v=[W.get((x,y)) for y in ids]; k=[z for z in v if z is not None]; print(f'{x:10}'+''.join(f'{"" if z is None else z:>8}' for z in v)+f'{sum(k)/len(k):8.0f}')
print('giây:',' '.join(f"{r['a'][:3]}-{r['b'][:3]} {r['giay']}"+(f"(rớt{r['rot']})" if r['rot'] else '') for r in kq),f'| {time.time()-t0:.0f}s')
