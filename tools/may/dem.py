# python dem.py cấp tiền_tố id đối_thủ,… : đếm sự kiện có tiền tố ấy mỗi trận (xem chiêu nào hay trượt)
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))); cap,ids=sys.argv[1],sys.argv[2:]; ps=[]
for q in ids:
    pre,t=q.split(':'); js="JSON.stringify(['valerius','elara','ryoma','ignatius','lyra','boran'].map(b=>{const r=__dau('%s',b,%s,6,{do:true});return [b,r.wa+'/'+r.n,r.loi,Object.fromEntries(Object.entries(r.sk).filter(x=>x[0].startsWith('%s')).map(x=>[x[0],+(x[1]/r.n).toFixed(1)]))]}))"%(t,cap,pre)
    json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},{"js":js}],open(f'dem_{t}.json','w')); ps.append((t,subprocess.Popen([sys.executable,'lai.py',f'dem_{t}.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
for t,p in ps:
    o=p.communicate()[0].decode('utf8','replace'); l=next((x for x in o.splitlines() if x.startswith('[[')),None); print('==',t); os.remove(f'dem_{t}.json')
    if not l: print(o[-900:]); continue
    for b,w,loi,sk in json.loads(l): print(f"  {b[:8]:8} {w}",' '.join(f"{k}:{v}" for k,v in sorted(sk.items())),loi or '')
