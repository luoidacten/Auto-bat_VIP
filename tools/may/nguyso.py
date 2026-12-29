# python nguyso.py : đo xem mỗi vùng chiêu đau thật bao nhiêu (một tướng đứng yên trong đó), ghi js/sim/nguyso.js để máy biết vùng nào đáng sợ. Khoảng 1 phút. CHẠY LẠI KHI THÊM TƯỚNG CÓ VÙNG.
import json,subprocess,sys,os,re
os.chdir(os.path.dirname(os.path.abspath(__file__))); P=int(os.environ.get('P',4))
JS=r"""(async()=>{const S=await import('/js/sim/sim.js'),D=await import('/js/sim/data.js'),A=await import('/js/sim/ai.js'),I=await import('/js/sim/tuong/index.js'),M=await import('/js/sim/maydia.js'),{kc}=await import('/js/sim/toan.js');
const R={};window.__do=(id,hat)=>{const so=I.MA[id]||{},nh=hat%2?Object.values(so.nhanh||{}).slice(0,4).map((q,i)=>q[(hat+i)%q.length]?.id).filter(Boolean):[];
 const may=A.taoMay('kho'),t=new S.TranDau({ben:[{id,cap:11,khongCan:true,nhanh:nh},{id:'valerius',cap:11,khongCan:true}],dieuKhien:[may,()=>({})],san:{...D.SAN_DA,daLo:false},hat});t.sanYen=true;const [u,d]=t.tuong;d.tap={khongChet:true};let cur=null;
 const G=(k,f)=>{const g=t[k].bind(t);t[k]=(...a)=>f(g,...a);};const boc=(o,k)=>{const f=o[k];if(!f)return;o[k]=function(...a){const c=cur;cur=o;try{return f.apply(this,a);}finally{cur=c;}};};
 G('themVat',(g,o)=>{o.__=cur?.__??{loai:o.loai,ma:0,cc:0,day:0,tr:0,st:0,lon:0,luc:-1,nay:0};if(!cur||o.loai!==cur.loai)o.__={loai:o.loai,cc:0,day:0,tr:0,st:0,lon:0,luc:-1,nay:0};boc(o,'buoc');boc(o,'tan');const r=g(o);r.__=o.__;ds.push(r);return r;});const ds=[];
 G('satThuong',(g,tu,x,...a)=>{const m=x.mau,r=g(tu,x,...a),st=Math.max(0,m-x.mau);if(cur&&x===d&&cur.__){const q=cur.__;q.st+=st;if(t.t-q.luc<0.12)q.nay+=st;else q.nay=st;q.luc=t.t;q.lon=Math.max(q.lon,q.nay);}return r;});
 for(const k of ['choang','troiChan','hatTung'])if(t[k])G(k,(g,x,s,...a)=>{if(cur&&x===d&&cur.__)cur.__.cc+=s||0;return g(x,s,...a);});if(t.hoangSo)G('hoangSo',(g,a,x,s)=>{if(cur&&x===d&&cur.__)cur.__.cc+=s||0;return g(a,x,s);});G('day',(g,x,h,q,...a)=>{if(cur&&x===d&&cur.__)cur.__.day=Math.max(cur.__.day,q||0);return g(x,h,q,...a);});
 for(let i=0;i<26*60&&!t.xong;i++){t.suKien=[];if(i%240===0){for(const k in u.hoi)u.hoi[k]=Math.min(u.hoi[k],0);u.mana=u.manaMax;u.mau=u.mauMax;d.x=d.z=0;}d.mau=0.6*d.mauMax;d.mana=0;t.lua=null;if(t.t>40)break;t.buoc();for(const v of t.vat)if(v.__&&(kc(v,d)<(v.r||v.nguy||1)+0.5||v.doan))v.__.tr+=1/60;}
 for(const v of ds){if(!v.nguy&&!M.VAT_NGUY[v.loai])continue;const q=v.__,m=d.mauMax,e=R[v.loai]??={n:0,g:0,l:0,c:0,d:0,s:0};if(q.xong)continue;q.xong=1;if(q.tr<0.1&&!q.st&&!q.cc)continue;e.n++;e.s=Math.max(e.s,v.song||0);const lon=q.lon/m;e.l=Math.max(e.l,lon);e.g=Math.max(e.g,q.tr>0.6?(q.st/m-(q.st>q.lon*1.5?0:lon))/q.tr:0);e.c=Math.max(e.c,q.cc);e.d=Math.max(e.d,q.day);}};window.__kqN=R;return Object.keys(D.TUONG).join(',');})()"""
def lai(kb,ten):
    json.dump(kb,open(ten,'w',encoding='utf8')); return subprocess.Popen([sys.executable,'lai.py',ten],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
ids=sys.argv[1:] or sorted(set(f[:-3] for f in os.listdir('../../js/sim/tuong') if f.endswith('.js') and f!='index.js')|{'valerius','elara'})
ps=[]
for i in range(P):
    kb=[{"mo":"http://127.0.0.1:8771/tools/kiem_tra.html?phan=khong"},{"js":JS}]+[{"js":f"(()=>{{let l='';for(const h of [2,3,5])try{{__do('{x}',h)}}catch(e){{l+='{x}: '+e.message+' '+(e.stack||'').split('\\n')[1]+' '}}return l||undefined}})()"} for x in ids[i::P]]+[{"js":"'KQ'+JSON.stringify(__kqN)"}]; ps.append(lai(kb,f'ns_{i}.json'))
G={}
for i,p in enumerate(ps):
    o=p.communicate()[0].decode('utf8','replace'); os.remove(f'ns_{i}.json')
    for l in o.splitlines():
        if l.startswith('KQ'):
            for k,v in json.loads(l[2:]).items():
                a=G.setdefault(k,v); [a.__setitem__(q,max(a[q],v[q])) for q in v]
        elif 'LỖI' in l and 'không có' not in l or ': ' in l and len(l)<400 and ',' not in l[:9]: print(l[:300])
f=lambda x:('%.3f'%x).rstrip('0').rstrip('.') or '0'
dong=[f"  {k}: [{f(v['g'])}, {f(v['l'])}, {f(v['c'])}, {f(v['d'])}]," for k,v in sorted(G.items()) if v['n']]
if not sys.argv[1:]: open('../../js/sim/nguyso.js','w',encoding='utf8',newline='\n').write("// TỰ SINH bởi tools/may/nguyso.py, đừng sửa tay. Mỗi loại vùng chiêu: [phần máu mất mỗi giây khi đứng trong, phần máu mất ở cú nổ to nhất, số giây khống chế, quãng bị đẩy hay kéo]\nexport const NS = {\n"+'\n'.join(dong)+"\n};\n")
print(len(dong),'loại'); print('\n'.join(dong))
