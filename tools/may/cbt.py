# python cbt.py cấp n [id…] : combo thuộc lòng (js/sim/combo.js) có giúp tướng thắng hơn không. In: thắng có combo / không combo, số combo múa trọn mỗi trận
import json,subprocess,sys,os,re,time
os.chdir(os.path.dirname(os.path.abspath(__file__))); t0=time.time(); cap,n=int(sys.argv[1]),int(sys.argv[2]); ids=sys.argv[3:] or re.findall(r'^  (\w+): \[\{',open('../../js/sim/combo.js',encoding='utf8').read(),re.M); P=10; ps=[]
for i in range(P):
    ds=ids[i::P]
    if not ds: continue
    js="(async()=>{const {COMBO:C}=await import('/js/sim/combo.js'); const T=['valerius','elara','ryoma','ignatius','lyra','boran'], kq=[]; for(const a of %s){ const goc=C[a], tl=()=>{let w=0,s=0,g=0; for(const b of T){ if(b===a) continue; const r=__dau(a,b,%d,%d,{do:true}); w+=r.wa; s+=r.n; g+=r.giay;} return [w,s,+(g/T.length).toFixed(0)]; }; const co=tl(); delete C[a]; const kh=tl(); C[a]=goc; kq.push([a,co,kh]); } return JSON.stringify(kq); })()"%(json.dumps(ds),cap,n)
    json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},{"js":js}],open(f'cbt_{i}.json','w')); ps.append((i,subprocess.Popen([sys.executable,'lai.py',f'cbt_{i}.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
for i,p in ps:
    o=p.communicate()[0].decode('utf8','replace'); os.remove(f'cbt_{i}.json'); l=next((x for x in o.splitlines() if x.startswith('[[')),None)
    if not l: print(o[-700:]); continue
    for a,c,k in json.loads(l): print(f"{a:10} có {100*c[0]/c[1]:3.0f}%  không {100*k[0]/k[1]:3.0f}%  {'TỆ HƠN' if c[0]<k[0]-0.08*c[1] else ''}  ({c[1]} trận, {c[2]}s/{k[2]}s)")
print(f'{time.time()-t0:.0f}s')
