# python ct.py cap n a,b [a,b ...] : chi tiết từng cặp, song song
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))); ps=[]
for i,c in enumerate(sys.argv[3:]):
    a,b=c.split(',')[:2]; o=c.split(',',2)[2] if c.count(',')>1 else '{}'
    json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},{"js":f"JSON.stringify(__dau('{a}','{b}',{sys.argv[1]},{sys.argv[2]},{o}))"}],open(f'c{i}.json','w',encoding='utf8')); ps.append((c,subprocess.Popen([sys.executable,'lai.py',f'c{i}.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
for c,p in ps:
    o=p.communicate()[0].decode('utf8','replace'); l=next((x for x in o.splitlines() if x.startswith('{')),None)
    if not l: print(c,o[-800:]); continue
    r=json.loads(l); print(f"== {r['a']} {r['wa']}/{r['n']} hòa {r['hoa']} vs {r['b']}  {r['giay']}s rớt {r['rot']}",r['loi'] or ''); print('  dùng',' '.join(f'{k}:{v}' for k,v in sorted(r['dung'].items()))); print('  st  ',' '.join(f'{k}:{v:.0f}' for k,v in sorted(r['st'].items())))
    print('  sk  ',' '.join(f'{k}:{v/max(1,r["n"]):.1f}' for k,v in r['sk'].items() if k not in('trung','ban','hetTen','danh','chieu','vung')))
