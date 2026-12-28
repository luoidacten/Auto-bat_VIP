# python tap.py [cấp] [id…] : Đấu Tập có hình. Bấm từng nút biến hình của mọi tướng, vẽ tiếp vài giây, báo lỗi phần hình và nút không ra dạng. 6 trang song song, mỗi lệnh 3 tướng
import json,subprocess,sys,os,time
os.chdir(os.path.dirname(os.path.abspath(__file__))); P=int(os.environ.get('P',6)); cap=int(sys.argv[1]) if len(sys.argv)>1 else 9; chi=sys.argv[2:]; t0=time.time()
JS="""(async()=>{ const T=__thu, S=await import('/js/sim/tap.js'), chi=%s, ds=chi.length?chi:Object.keys(T.VE), ra=[]; T.tay=true; let ai='', so=0; const cw=console.warn; console.warn=(...a)=>ra.push('CẢNH BÁO '+ai+': '+String(a[0]).slice(0,140));
for(let i=%d+%d*3*%d,dem=0;i<ds.length&&dem<3;i+=%d,dem++){ const id=ds[i]; T.dat(id,id==='valerius'?'elara':'valerius',{che:'thu',ai:'choi',san:'dau_truong_da',cap:%d}); T.vaoTran(); let n=S.dsBien(__g.tran.tuong[0]).length;
 for(let k=0;k<n;k++){ try{ const g=__g, u=g.tran.tuong[0], O=S.dsBien(u)[k]; ai=id+' / '+O.ten; so++; const truoc=O.dang?.(u); document.querySelectorAll('#tap .nhanhtap button')[k].click(); let co=false; for(let q=0;q<9;q++){ T.toi(0.25); if(O.dang?.(__g.tran.tuong[0])) co=true; await new Promise(r=>setTimeout(r)); } if(O.dang&&!truoc&&!co) ra.push(ai+': không ra dạng'); const v=__g.tran.tuong[0]; if(![v.x,v.z,v.mau].every(Number.isFinite)||!__g.hinh[0].goc) ra.push(ai+': số hỏng'); }catch(e){ ra.push(ai+': '+e.message+' '+(e.stack||'').split('\\n').slice(1,3).map(x=>x.trim().split('/').pop()).join(' < ')); } } }
console.warn=cw; return so?so+' nút\\n'+[...new Set(ra)].join('\\n'):null })()"""
n=len(chi) or 66; K=-(-n//(P*3)); ps=[]
for i in range(P):
    f=f'tapv{os.getpid()}_{i}.json'; json.dump([{"co":[640,400]},{"mo":"http://127.0.0.1:8771/"},{"cho":2},*[{"js":JS%(json.dumps(chi),i,q,P,P,cap)} for q in range(K)]],open(f,'w')); ps.append((f,subprocess.Popen([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
so=0; loi=[]
for f,p in ps:
    for l in p.communicate()[0].decode('utf8','replace').splitlines():
        if l.endswith(' nút') and l.split()[0].isdigit(): so+=int(l.split()[0])
        elif l.strip() and l.strip() not in ('null','None','LỖI: không có'): loi.append(l[:300])
    os.remove(f)
print(f'{so} nút bấm, {len(loi)} dòng cần xem ({time.time()-t0:.0f}s)'); print('\n'.join(loi[:60]))
