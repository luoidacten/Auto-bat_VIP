# python pd.py n '{"A":true,"B":false,"thu":{}}' [sân] … : n Võ Đài, mỗi cặp đấu hai lượt đổi bên, xem bộ não đội thắng bao nhiêu. Có thể ghi nhiều cấu hình, chạy lần lượt
import json,subprocess,sys,os,time
os.chdir(os.path.dirname(os.path.abspath(__file__))); n=int(sys.argv[1]); N=min(10,n); lech=int(os.environ.get('LECH','0')); im=os.environ.get('GON')
for ci,cf in enumerate(sys.argv[2:] or ['{}']):
    t0=time.time(); ps=[]; ten=f'pd{os.getpid()}_{ci}'
    for i in range(N):
        json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},{"js":"(async()=>{for(let i=0;i<300&&!window.__kq;i++)await new Promise(r=>setTimeout(r,100));return window.__kq?0:1})()"},{"js":f"JSON.stringify({list(range(lech+i,lech+n,N))}.map(h=>__pd(h,Object.assign({{san:['ngai_vo_than','rung_co_thu','dau_truong_da','mieng_hoa_son'][h%4]}},{cf}))))"}],open(f'{ten}_{i}.tmp.json','w')); ps.append(subprocess.Popen([sys.executable,'lai.py',f'{ten}_{i}.tmp.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT))
    K=[0,0,0]; G=[]; D={}; H=[]
    for i,p in enumerate(ps):
        o=p.communicate()[0].decode('utf8','replace'); l=next((x for x in o.splitlines() if x.startswith('[{')),None); os.remove(f'{ten}_{i}.tmp.json')
        if not l: print('phần',i,'hỏng',o[-500:]); continue
        for r in json.loads(l):
            K=[a+b for a,b in zip(K,r['kq'])]; G+=r['giay']; H+=r['hon']
            for k,v in r['do'].items(): D[k]=D.get(k,0)+v
            if r['loi']: print('LỖI',r['loi'])
    g=lambda k:D.get(k,0); p=lambda a,b:f"{100*g(a)/max(1,g(b)):.0f}%"; G.sort()
    m=sum(H)/max(1,len(H)); sd=(sum((x-m)**2 for x in H)/max(1,len(H)))**.5/max(1,len(H))**.5; print(cf,f"→ A {K[0]} – B {K[1]} (hòa {K[2]}) = {100*K[0]/max(1,K[0]+K[1]):.0f}% | hơn máu {100*m:+.1f}±{100*sd:.1f} | giữa {G[len(G)//2] if G else 0}s | {time.time()-t0:.0f}s",flush=True)
    if not im:
        tr=max(1,g('dauTa')+g('dauDich')); print(f"  tới lần gục đầu, mỗi trận: gây {g('stA')/tr:.2f} thanh máu, địch gây {g('stB')/tr:.2f}; hồi {g('hoiA')/tr:.2f} / {g('hoiB')/tr:.2f}; lúc gục người còn lại: của ta {g('conTa')/max(1,g('dauTa')):.2f}, của địch {g('conDich')/max(1,g('dauDich')):.2f}")
        print('  chung mục tiêu',p('chung','giao'),'địch',p('chungB','giao'),'| hạ trước',f"{100*g('dauDich')/max(1,g('dauDich')+g('dauTa')):.0f}%",'hạ trước thì thắng',f"{100*g('dauThang')/max(1,g('dauDich')+g('dauTa')):.0f}%",'| nối chồng >0,3s',p('chong','noi'),g('noi'),'| lao lẻ',p('laoLe','lao'),'| gỡ cho bạn trong 1s',p('goLam','goCo'),g('goCo'),'| chặn cứu',f"{100-100*g('chanHong')/max(1,g('chanCo')):.0f}%",g('chanCo'),'| bắt đầu cứu',p('batDauCuu','coHoiCuu'),g('coHoiCuu'),'| ta ngã',g('ngaTa'),'dậy',g('dayTa'),'địch ngã',g('ngaDich'),'dậy',g('dayDich'),'| chết đôi',g('chetDoi'),'/',g('thuCuu'),'| kháng KC',g('khangKC'))
        T=sum(v for k,v in D.items() if k.startswith('the_')) or 1; print('  thế',{k[4:]:f'{100*v/T:.0f}%' for k,v in D.items() if k.startswith('the_')},'| chiến thuật',{k[3:]:f"{g('thang_'+k[3:])}/{v}" for k,v in D.items() if k.startswith('ct_')})
