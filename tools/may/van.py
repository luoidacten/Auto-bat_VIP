# python van.py ghi | so : lưu, hoặc so lại dấu vân tay của 285 trận 1 đấu 1. Sửa luật chung mà không định đổi cân bằng thì phải khớp hết.
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))); N=8; ps=[]
# lúc so thì chỉ dùng các tướng đã có trong lần ghi, thêm tướng mới không làm hỏng phép so
CHI='null' if sys.argv[1:]==['ghi'] else json.dumps(sorted({k.split('-')[0] for k in json.load(open('van_goc.json'))}))
for i in range(N):
    json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},{"js":f"JSON.stringify(__van({i},{N},{CHI}))"}],open(f'van_{i}.tmp.json','w')); ps.append(subprocess.Popen([sys.executable,'lai.py',f'van_{i}.tmp.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT))
kq={}
for i,p in enumerate(ps):
    o=p.communicate()[0].decode('utf8','replace'); l=next((x for x in o.splitlines() if x.startswith('{"')),None); os.remove(f'van_{i}.tmp.json')
    if l: kq.update(json.loads(l))
    else: print('phần',i,'hỏng:',o[-600:])
if sys.argv[1:]==['ghi']: json.dump(kq,open('van_goc.json','w'),indent=0); print('đã ghi',len(kq),'trận,',sum(v.startswith('LỖI') for v in kq.values()),'lỗi')
else:
    cu=json.load(open('van_goc.json')); khac=[k for k in cu if kq.get(k)!=cu[k]]; print(f'{len(cu)} trận, khác {len(khac)}')
    for k in khac[:12]: print(' ',k,'|',cu[k],'|',(kq.get(k) or 'không chạy')[:330])
