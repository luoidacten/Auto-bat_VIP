# dò chiêu nào gây choáng/trói ngầm (không ghi trong bảng chiêu): python kc_an.py [số Võ Đài, mặc định 36]
import json,sys,subprocess,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
JS=r"""(async()=>{ const {TranDau}=await import('/js/sim/sim.js'); const goc=TranDau.prototype.buoc, C=TranDau.prototype.choang, Tr=TranDau.prototype.troiChan; const D={},K={}; const g=function(d,s){ const u=this.chu; if(!u||u.ben===undefined||u.phe===d.phe||d.mau<=0||s<0.25) return; const n=u.nho; if(!n.cuoiCH||this.t-n.bdCH>2.2||n.daTinh===n.bdCH) return; n.daTinh=n.bdCH; const k=(u.idGoc||u.id)+' '+n.cuoiCH; if(u.vai) return; K[k]=(K[k]||0)+1; };
TranDau.prototype.choang=function(d,s,...r){ g.call(this,d,s); return C.call(this,d,s,...r); }; TranDau.prototype.troiChan=function(d,s,...r){ g.call(this,d,s); return Tr.call(this,d,s,...r); };
TranDau.prototype.buoc=function(){ goc.call(this); for(const u of this.tuong) if(u.gay&&u.gay.ten!=='danh'){ if(u.nho.gg!==u.gay){ u.nho.gg=u.gay; u.nho.bdCH=this.t; if(!u.vai){ const c=u.gt.chieu[u.gay.ten]||{}; const k=u.id+' '+u.gay.ten; (D[k]??=[0,0])[0]++; D[k][1]='choang' in c||'troi' in c||'hat' in c?1:0; } } u.nho.cuoiCH=u.gay.ten; } };
window.__kcan=h=>{ __pd(h,{san:['ngai_vo_than','rung_co_thu','dau_truong_da','mieng_hoa_son'][h%4],B:true}); return JSON.stringify([D,K]); }; let r; for(const h of @DS@) r=__kcan(h); return r; })()"""
N=7; T=int(sys.argv[1]) if len(sys.argv)>1 else 36; ps=[]
for i in range(N):
    f=f'ne{os.getpid()}_{i}.tmp.json'; json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},*[{"js":JS.replace('@DS@',json.dumps([h])) if j==0 else 'window.__kcan(%d)'%h} for j,h in enumerate(range(500+i,500+T,N))]],open(f,'w')); ps.append((f,subprocess.Popen([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
D={};K={};G={}
for f,p in ps:
    o=p.communicate()[0].decode('utf8','replace'); os.remove(f); l=next((x for x in reversed(o.splitlines()) if x.startswith('[{')),None)
    if not l: print(o[-400:]); continue
    a,b=json.loads(l)
    for k,(n,c) in a.items(): D[k]=D.get(k,0)+n; G[k]=c
    for k,n in b.items(): K[k]=K.get(k,0)+n
r=sorted(((K.get(k,0)/D[k],k,D[k],G[k]) for k in D if D[k]>=5),reverse=True)
print('KHÔNG ghi mà vẫn gây:',', '.join(f'{k} {100*x:.0f}%/{n}' for x,k,n,c in r if not c and x>=.12))
print('Có ghi mà hiếm khi gây:',', '.join(f'{k} {100*x:.0f}%/{n}' for x,k,n,c in r if c and x<.15))
