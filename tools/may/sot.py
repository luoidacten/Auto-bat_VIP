# python sot.py a,b,sân … : đấu một trận có hình rồi xem hiệu ứng nào còn sót sau 4,5 và 14 giây
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))); ps=[]
for i,c in enumerate(sys.argv[1:]):
    a,b,s=c.split(','); f=f'sot{i}.json'
    js="""(()=>{const T=__thu; T.tay=true; T.dat('%s','%s',{che:'thu',ai:'xem',cap:12,san:'%s'}); T.batDau(); const g0=__g.he, th=g0.them.bind(g0); g0.them=(o,s,h,t)=>{const e=th(o,s,h,t); e.goc=(new Error().stack.split('\\n').slice(2,5).map(q=>q.trim().replace(/\\(?http.*\\/js\\//,'').slice(0,60))).join(' < '); return e;}; T.toi(110,t=>t.xong); const dem=()=>{const m={}; for(const e of g0.ds){const k=(e.goc||'?')+' song '+(+e.song).toFixed(1); m[k]=(m[k]||0)+1;} return Object.entries(m).sort((x,y)=>y[1]-x[1]).slice(0,6)}; T.toi(4.5,()=>false); const n1=g0.ds.length,d1=dem(); T.toi(10,()=>false); return JSON.stringify(['%s',n1,g0.ds.length,d1,dem()])})()"""%(a,b,s,c)
    json.dump([{"co":[640,400]},{"mo":"http://127.0.0.1:8771/index.html"},{"js":js}],open(f,'w',encoding='utf8')); ps.append((f,subprocess.Popen([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
for f,p in ps: print(p.communicate()[0].decode('utf8','replace').strip()[:1500]); os.remove(f)
