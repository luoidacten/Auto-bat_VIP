# python vd.py n [sân] [lệch] : chạy n Võ Đài máy đấu máy (8 trang song song), gộp lỗi, độ dài trận, số lần cứu, hái hoa, chiếm Ấn, dùng Lõi
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))); n=int(sys.argv[1]); san=sys.argv[2] if len(sys.argv)>2 else 'ngai_vo_than'; lech=int(sys.argv[3]) if len(sys.argv)>3 else 0; N=min(8,n); ps=[]
for i in range(N):
    json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},{"js":f"JSON.stringify({list(range(lech+i,lech+n,N))}.map(h=>__vd(h,'{san}')))"}],open(f'vd_{san}_{i}.tmp.json','w')); ps.append(subprocess.Popen([sys.executable,'lai.py',f'vd_{san}_{i}.tmp.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT))
kq=[]
for i,p in enumerate(ps):
    o=p.communicate()[0].decode('utf8','replace'); l=next((x for x in o.splitlines() if x.startswith('[{')),None); os.remove(f'vd_{san}_{i}.tmp.json')
    if l: kq+=json.loads(l)
    else: print('phần',i,'hỏng:',o[-700:])
T=[t for r in kq for t in r['tran']]; g=sorted(t[1] for t in T)
print(len(kq),'võ đài,',len(T),'trận; vòng TB',round(sum(r['vong'] for r in kq)/max(1,len(kq)),1)); 
if g: print('độ dài giữa',g[len(g)//2],'dài nhất',g[-1],'| hòa',sum(t[2] is None for t in T),'| phe chẵn thắng',sum(t[2]==0 for t in T),'| rớt vực',sum(t[3] for t in T),'| ms mỗi trận',round(sum(t[4] for t in T)/len(T)))
sk={}
for r in kq:
    for k,v in r['sk'].items(): sk[k]=sk.get(k,0)+v
print({k:round(sk.get(k,0)/max(1,len(T)),2) for k in ['guc','honMoi','honCuu','hoiSinh','honTan','hoaMoc','hoaAn','anGiu','anXong','rotDai','timSat','bomNo','bida','btDieu']})
for r in kq:
    if r['loi']: print('LỖI hạt',r['hat'],r['loi'])
th={}
for r in kq:
    for k,(a,b) in r['thang'].items(): x=th.setdefault(k,[0,0]); x[0]+=a; x[1]+=b
json.dump(th,open('vd_thang.json','w')); print('tướng lệch:',[(k,a,b) for k,(a,b) in sorted(th.items(),key=lambda x:x[1][0]/x[1][1]) if b>=8 and not .3<a/b<.7])
