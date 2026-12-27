# python mat.py ra id[:camxuc] ... : soi thân trên chính diện từng tướng, ghép một ảnh
import json,subprocess,sys,os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); TEN=os.getpid(); ra=sys.argv[1]; ds=[a.split(':') for a in sys.argv[2:]]; P=min(3,len(ds)); ps=[]; SAO={'mira':'vinhCuuM','seren':'keCapBM','rinne':'songTauR'}
for i in range(P):
    kb=[{"co":[900,800]},{"mo":"http://127.0.0.1:8771/index.html"}]
    for a in ds[i::P]:
        e=a[1] if len(a)>1 else ''; d=float(a[2]) if len(a)>2 else 3.1; dang=a[3] if len(a)>3 else ''
        kb.append({"js":f"(()=>{{const T=__thu; T.tay=true; T.dat('{a[0]}','valerius',{{che:'thu',ai:'xem',cap:9,san:'dau_truong_da',nhanhThu:{json.dumps([[SAO[a[0]]],[]] if dang=='sao' else None)}}}); T.batDau(); T.toi(0.5,()=>false); const h=__g.hinh[0]; h.m.goc.rotation.y=0.3; {f'h.m.mat({e!r});' if e else ''} {f'''{'__g.tran.tuong[0].nho.oue=100; T.toi(5,(t,[u])=>u.dang&&t.t-u.nho.ptLuc>1)' if dang in('pt','sao') else f'__g.tran.tuong[0].dang={dang!r}; T.toi(0.06,()=>false)'}; {chr(123)}const q=__g.hinh[0]; q.m.goc.rotation.y=0.3;{chr(125)}''' if dang else ''} document.querySelectorAll('body > *:not(canvas)').forEach(o=>o.style.visibility='hidden'); T.toi(0.02,()=>false); {f'__g.hinh[0].m.mat({e!r});' if e else ''} T.gan(0,{d},0.75,0.35,{'1.15' if d<4 else '0.95'}); return '{a[0]}'}})()"})
        kb.append({"cho":.1,"anh":'m_'+'_'.join(a)})
    json.dump(kb,open(f'mat{TEN}_{i}.json','w',encoding='utf8')); ps.append(subprocess.Popen([sys.executable,'lai.py',f'mat{TEN}_{i}.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT))
for p in ps: print(p.communicate()[0].decode('utf8','replace').strip())
for i in range(P): os.remove(f'mat{TEN}_{i}.json')
a=[Image.open('m_'+'_'.join(x)+'.jpg').crop((130,60,770,740)) for x in ds]; c=min(4,len(a)); w=480; h=510; o=Image.new('RGB',(c*w,h*((len(a)+c-1)//c)))
for k,i in enumerate(a): o.paste(i.resize((w,h)),(k%c*w,k//c*h))
o=o.crop((0,0,c*w,h*((len(a)+c-1)//c))); o.save(ra+('' if ra.endswith('.jpg') else '.jpg'),quality=90)
