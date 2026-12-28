# python khoi.py [cấp,cấp] id id … : đấu thử nhanh từng tướng với 4 đối thủ, in lỗi, số lần dùng từng chiêu mỗi trận, sát thương từng chiêu
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))); caps=sys.argv[1].split(','); ds=sys.argv[2:]; ps=[]
for t in ds:
    js="JSON.stringify([%s].map(c=>['valerius','elara','ryoma','ignatius'].map(b=>{const r=__dau('%s',b,c,8,{do:c>3});return {b,c,wa:r.wa,n:r.n,loi:r.loi,giay:r.giay,rot:r.rot,sot:r.sot,dung:Object.fromEntries(Object.entries(r.dung).filter(x=>x[0].startsWith('%s.'))),st:Object.fromEntries(Object.entries(r.st).filter(x=>x[0].startsWith('%s.')).map(x=>[x[0].split('.')[1],Math.round(x[1])]))}})).flat())"%(','.join(caps),t,t,t)
    json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html?them="+t},{"js":js}],open(f'khoi_{t}.json','w')); ps.append((t,subprocess.Popen([sys.executable,'lai.py',f'khoi_{t}.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
for t,p in ps:
    o=p.communicate()[0].decode('utf8','replace'); l=next((x for x in o.splitlines() if x.startswith('[{')),None); print('==',t)
    if not l: print(o[-900:]); continue
    for r in json.loads(l): print(f"  c{r['c']} {r['b'][:8]:8} {r['wa']}/{r['n']} {r['giay']}s", {k.split('.')[1]:v for k,v in r['dung'].items()}, r['st'], ('LỖI '+r['loi']) if r['loi'] else '')
    for x in o.splitlines():
        if x.startswith('LỖI') and 'không có' not in x: print(x[:500])
