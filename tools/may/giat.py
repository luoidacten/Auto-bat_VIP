# python giat.py id1,id2 [cấp] … : tìm chỗ đứng hình trong trận có hình (một Chrome mỗi cặp). In thời điểm, số ms, số chương trình đổ bóng mới, sự kiện vừa xảy ra
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))); ps=[]; cap=next((a for a in sys.argv[1:] if a.isdigit()),'9')
JS="""(async()=>{ const T=__thu, ra=[]; T.dat('%s','%s',{che:'xem',cap:%s,san:'dau_truong_da'}); const r=T.may, L=()=>r.info.programs.length; let nho=[]; const t0=performance.now(); T.batDau(); const dung=performance.now()-t0; let q=performance.now(), p=L(), n=0, tong=0; const M=T.may, rd=M.render.bind(M); let tr=0; M.render=(...a)=>{ const x=performance.now(); rd(...a); tr+=performance.now()-x; };
await new Promise(xong=>{ const f=()=>{ const g=__g.tran, now=performance.now(), d=now-q; q=now; n++; const l=L(); if(d>70) { ra.push(g.t.toFixed(1)+'s: '+Math.round(d)+'ms (vẽ '+Math.round(tr)+'), đổ bóng mới '+(l-p)+', '+[...new Set(nho)].slice(-6).join(' ')); tong+=d; } p=l; tr=0; if(d>70) nho=[]; nho.push(...g.tuong.map(u=>u.gay?u.id+'.'+(u.gay.c?.kieu||u.gay.ten):'').filter(Boolean)); if(nho.length>40) nho.splice(0,20); if(now-t0>26000||g.xong&&g.t>1) return xong(); requestAnimationFrame(f); }; f(); });
M.render=rd; return '%s: dựng '+Math.round(dung)+'ms, '+n+' khung, '+L()+' chương trình đổ bóng\\n  '+ra.join('\\n  '); })()"""
for i,x in enumerate(a for a in sys.argv[1:] if ',' in a):
    a,b=x.split(','); f=f'giat{os.getpid()}_{i}.json'; json.dump([{"co":[1280,720]},{"mo":"http://127.0.0.1:8771/index.html"},{"js":JS%(a,b,cap,x)}],open(f,'w',encoding='utf8')); ps.append((f,subprocess.Popen([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
for f,p in ps: print(p.communicate()[0].decode('utf8','replace').strip(),flush=True); os.remove(f)
