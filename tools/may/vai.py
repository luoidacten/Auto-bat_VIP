# python vai.py [n trận mỗi cặp] [số cặp mỗi ô] : tỉ lệ thắng giữa các nhóm vai trò trong Solo có đồ (hàng thắng cột). So với mục 6 của VAI_TRO_VA_TRANG_BI.md
import json,subprocess,sys,os,random,re,time
os.chdir(os.path.dirname(os.path.abspath(__file__))); n=int(sys.argv[1]) if len(sys.argv)>1 else 2; m=int(sys.argv[2]) if len(sys.argv)>2 else 24; P=int(os.environ.get('P',8)); t0=time.time()
s=open('../../js/sim/vaitro.js',encoding='utf8').read(); s=s[s.index('const XEP'):s.index('export const VAI_TUONG')]; X={k:v.split() for k,v in re.findall(r"(\w+): '([^']+)'",s)}
G={'Sát thủ':X['satVL']+X['satPT'],'Đấu sĩ':X['dauVL']+X['dauPT'],'Xạ thủ':X['xaVL']+X['xaPT'],'SP Tank':X['tank'],'SP Buff':X['buff'],'PS Dồn':X['don'],'PS Rỉa':X['ria']}; ten=list(G)
SAN='dau_truong_da,me_cung_nguyet,rung_co_thu,den_sam_set,ngai_vo_than,dao_thien_khong,mieng_hoa_son,ben_cang_bao_to,xuong_co_khi,doi_gio,tau_lucas,dao_rune,hoc_vien,dong_co_gvant,dao_latter,vien_cong_nghe,dao_quy'.split(','); cau=[]
for i,a in enumerate(ten):
    for b in ten[i+1:]:
        for q in range(m): cau.append([random.choice(G[a]),random.choice(G[b]),random.choice([6,9,12,15]),random.choice(SAN),a,b])
random.shuffle(cau); ps=[]
for i in range(P):
    f=f'vai_{i}.json'; json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},{"js":f"JSON.stringify({json.dumps(cau[i::P])}.map(([a,b,c,san,x,y])=>{{const r=__dau(a,b,c,{n},{{do:true,hat:{random.randrange(9999)},san}}); return [x,y,r.wa,r.n-r.hoa,r.loi]}}))"}],open(f,'w',encoding='utf8')); ps.append(subprocess.Popen([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT))
W={}
for p in ps:
    for l in p.communicate()[0].decode('utf8','replace').splitlines():
        if l.startswith('['):
            for a,b,w,k,loi in json.loads(l):
                if loi: print('LỖI',loi)
                c=W.setdefault((a,b),[0,0]); c[0]+=w; c[1]+=k; c=W.setdefault((b,a),[0,0]); c[0]+=k-w; c[1]+=k
print(f'{"":9}'+''.join(f'{b:>9}' for b in ten)+f'   | {time.time()-t0:.0f}s, khoảng {n*m} trận mỗi ô')
for a in ten: print(f'{a:9}'+''.join(f'{"·" if a==b or not W.get((a,b),[0,0])[1] else round(100*W[(a,b)][0]/W[(a,b)][1]):>9}' for b in ten))
MONG=[('Sát thủ','Xạ thủ'),('Sát thủ','PS Dồn'),('Sát thủ','SP Buff'),('Đấu sĩ','Sát thủ'),('SP Tank','Sát thủ'),('Đấu sĩ','SP Buff'),('Xạ thủ','Đấu sĩ'),('PS Rỉa','Đấu sĩ'),('Xạ thủ','SP Tank'),('PS Dồn','Xạ thủ'),('SP Tank','PS Dồn'),('PS Rỉa','SP Tank'),('Sát thủ','PS Rỉa')]
print('Tài liệu muốn:',', '.join(f'{a} > {b}: {round(100*W[(a,b)][0]/max(1,W[(a,b)][1]))}%' for a,b in MONG))
