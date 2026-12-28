# python xem.py '[{"ten":"a","a":"ryoma","b":"valerius","cap":9,"dk":"(tr,t)=>...","san":"dau_truong_da","dt":0,"gan":5}, ...]' : chụp nhiều cảnh, mỗi tiến trình một phần
import json,subprocess,sys,os,time
os.chdir(os.path.dirname(os.path.abspath(__file__))); ds=json.loads(sys.argv[1]) if sys.argv[1].startswith('[') else json.load(open(sys.argv[1],encoding='utf8')); P=min(int(os.environ.get('P',4)),len(ds)); t0=time.time(); ps=[]
for i in range(P):
    kb=[{"co":[1280,800]},{"mo":"http://127.0.0.1:8771/index.html"}]
    for c in ds[i::P]:
        gan=c.get('gan',0)
        kb.append({"js":f"(()=>{{const T=__thu; T.tay=true; document.querySelector('#ket').hidden=true; T.dat('{c['a']}','{c['b']}',{{che:'thu',ai:'xem',cap:{c.get('cap',9)},san:'{c.get('san','dau_truong_da')}',nhanhThu:{json.dumps(c.get('nhanh'))}}}); T.batDau(); {c.get('truoc','')}; const s=T.toi({c.get('giay',60)},{c['dk']}); {c.get('sau','')}; const K={gan}; if(K) T.gan({c.get('ai',0)},K); return '{c['ten']} '+s.toFixed(2)+'s '+JSON.stringify(__g.tran.tuong.map(u=>[u.id,Math.round(u.mau),u.gay?.ten,u.gay?.pha]))}})()"})
        kb.append({"cho":.12,"anh":'x_'+c['ten']})
    json.dump(kb,open(f'xem{os.getpid()}_{i}.json','w',encoding='utf8')); ps.append(subprocess.Popen([sys.executable,'lai.py',f'xem{os.getpid()}_{i}.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT))
for p in ps: print(p.communicate()[0].decode('utf8','replace').strip())
print(f'{time.time()-t0:.0f}s')
