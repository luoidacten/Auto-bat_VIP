# python nh3.py cấp n id… : chọn mỗi nhánh cấp 3 thì tướng thắng bao nhiêu phần trăm (n đối thủ ngẫu nhiên mỗi nhánh, mọi sân, có đồ). Dùng để xem nhánh nào lấn át
import json,subprocess,sys,os,random,time
os.chdir(os.path.dirname(os.path.abspath(__file__))); t0=time.time(); cap,n=int(sys.argv[1]),int(sys.argv[2]); ids=sys.argv[3:]; P=int(os.environ.get('P',6)); viec=[(a,i,h) for h in range(n) for a in ids for i in range(3)]; ps=[]
JS="""(async()=>{ const {MA}=await import('/js/sim/tuong/index.js'), sn=['dau_truong_da','me_cung_nguyet','rung_co_thu','den_sam_set','ngai_vo_than','dao_thien_khong','mieng_hoa_son','ben_cang_bao_to','xuong_co_khi','doi_gio','tau_lucas','dao_rune','hoc_vien','dong_co_gvant','dao_latter','vien_cong_nghe','dao_quy'], kq=[]; for(const [a,i,h] of %s){ const g=MA[a].chonNhanh, ds=__ds.filter(x=>x!==a); MA[a].chonNhanh=(c,o)=>c===3?i:g?.(c,o); const r=__dau(a,ds[(h*17+5)%%ds.length],%d,1,{do:true,hat:h*13+1,san:sn[h%%8]}); MA[a].chonNhanh=g; kq.push([a,i,r.wa,r.n-r.hoa]); } return JSON.stringify(kq); })()"""
for p in range(P):
    ds=viec[p::P]; f=f'nh_{os.getpid()}_{p}.json'; json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},*[{"js":JS%(json.dumps(ds[z:z+24]),cap)} for z in range(0,len(ds),24)]],open(f,'w')); ps.append((f,subprocess.Popen([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
K={}
for f,p in ps:
    o=p.communicate()[0].decode('utf8','replace'); os.remove(f)
    if 'LỖI JS' in o or 'Error' in o: print(o[-500:])
    for l in o.splitlines():
        if l.startswith('[['):
            for a,i,w,m in json.loads(l): q=K.setdefault((a,i),[0,0]); q[0]+=w; q[1]+=m
for a in ids: print(f'{a:9}',' | '.join(f'nhánh {i+1}: {100*K[a,i][0]/max(1,K[a,i][1]):3.0f}% ({K[a,i][1]})' for i in range(3) if (a,i) in K))
print(f'{time.time()-t0:.0f}s')
