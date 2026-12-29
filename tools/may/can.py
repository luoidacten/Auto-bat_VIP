# python can.py vong n caps(6,12) [do|khong] [ds|tat] [chi chỉnh: id,id|tat] [doithu] : tự dò hệ số máu/sát thương. doithu: số đối thủ ngẫu nhiên mỗi tướng mỗi vòng. Mỗi cặp bốc ngẫu nhiên một sân (biến môi trường SAN để giới hạn), P = số trang chạy cùng lúc
import json,subprocess,sys,os,time,random,re
os.chdir(os.path.dirname(os.path.abspath(__file__))); a=sys.argv; lap,n=int(a[1]),int(a[2]); caps=[int(x) for x in a[3].split(',')]; co='true' if a[4]=='do' else 'false'
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','js','sim',''); s=open(R+'canbang.js',encoding='utf8').read(); CAN={k:[float(x),float(y)] for k,x,y in re.findall(r'(\w+): \[([\d.]+), ([\d.]+)\]',s)}
tat=['valerius','elara']+[x.strip() for m in re.findall(r'^khai\((.*?)\);',open(R+'tuong/index.js',encoding='utf8').read(),re.M|re.S) for x in m.split(',')]
ds=tat if a[5]=='tat' else a[5].split(','); chi=ds if len(a)<7 or a[6]=='tat' else a[6].split(','); dt=int(a[7]) if len(a)>7 else 99; P=int(os.environ.get('P',5)); SAN=os.environ.get('SAN','dau_truong_da,me_cung_nguyet,rung_co_thu,den_sam_set,ngai_vo_than,dao_thien_khong,mieng_hoa_son,ben_cang_bao_to,xuong_co_khi,doi_gio,tau_lucas,dao_rune,hoc_vien,dong_co_gvant,dao_latter,vien_cong_nghe,dao_quy').split(',')
def chay(cap,can,hat,cau):
    ps=[]
    for i in range(P):
        f=f'c_{i}.json'; json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},*[{"js":f"(()=>{{const C={json.dumps(can)}; for(const id in __so) __so[id].can=C[id]||null; return JSON.stringify({json.dumps(khuc)}.map(([a,b,c,san])=>{{const r=__dau(a,b,c,{n},{{do:{co},hat:{hat},san}}); return [a,b,r.wa,r.n-r.hoa,r.loi,r.giay]}}))}})()"} for khuc in [cau[i::P][z:z+36] for z in range(0,len(cau[i::P]),36)]]],open(f,'w',encoding='utf8')); ps.append(subprocess.Popen([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT))
    kq=[]
    for p in ps:
        for l in p.communicate()[0].decode('utf8','replace').splitlines():
            if l.startswith('['): kq+=json.loads(l)
            elif 'không có' not in l and l.strip(): print(l[:400])
    return kq
t0=time.time()
for v in range(lap):
    cau=[]
    for i,x in enumerate(ds):
        for y in ds[i+1:]:
            if (x in chi or y in chi) and (dt>=len(ds) or random.random()<dt/len(ds)): cau.append([x,y,random.choice(caps),random.choice(SAN)])
    random.shuffle(cau); kq=chay(0,CAN,random.randrange(9999),cau); W={x:[] for x in ds}; G={x:[] for x in ds}
    for x,y,w,m,loi,g in kq:
        if loi: print('LỖI',loi)
        if m: W[x].append(w/m); W[y].append(1-w/m); G[x].append(g); G[y].append(g)
    T={x:sum(W[x])/max(1,len(W[x])) for x in ds}; b=float(os.environ.get('BUOC',1.0 if v<3 else 0.6))
    if len(kq)<0.8*len(cau): print(f'THIẾU KẾT QUẢ ({len(kq)}/{len(cau)} cặp), không ghi'); break
    for x in chi:
        c=CAN.get(x,[1,1]); l=(T[x]-0.5)*b; CAN[x]=[round(min(1.6,max(0.6,c[0]*(1-0.3*l))),3),round(min(1.6,max(0.55,c[1]*(1-0.35*l))),3)]
    print(f'vòng {v+1}:',' '.join(f'{x[:6]} {round(100*T[x])}' for x in ds),f'| {time.time()-t0:.0f}s\n   lâu nhất:',' '.join(f'{x[:6]} {sum(G[x])/max(1,len(G[x])):.0f}s' for x in sorted(ds,key=lambda x:-sum(G[x])/max(1,len(G[x])))[:8]),flush=True)
    open(R+'canbang.js','w',encoding='utf8',newline='\n').write(re.sub(r'export const CAN = \{.*?\};','export const CAN = {\n'+''.join(f'  {k}: [{v[0]}, {v[1]}],\n' for k,v in CAN.items())+'};',s,flags=re.S))                                      # ghi sau mỗi vòng, dừng giữa chừng không mất
print(CAN)
