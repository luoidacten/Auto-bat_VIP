# python ct12.py [cấp] : Lan ghép công thức nào bao nhiêu lần, số bùa phí, và mấy số đo của Khan, Yuki, Minh trong trận máy đấu máy
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))); cap=sys.argv[1] if len(sys.argv)>1 else '9'
js="""(()=>{const kq={};const doi=['valerius','elara','ryoma','ignatius','vector','dracula','koda','raven'];for(const id of ['khan','lan','yuki','minh']){const D={},ds={};let thang=0,n=0,giay=0;for(const b of doi)for(let h=0;h<3;h++){const t=__mo(id,b,%s,h);while(!t.xong&&t.t<130){t.suKien=[];t.buoc();for(const e of t.suKien){if(e.u!==0&&e.k!=='chieu')continue;if(e.k==='lnUng'){const q=e.ct+(e.ban!==null?'*':'');D[q]=(D[q]||0)+1}else if(/^(kh|yu|mh|ln)/.test(e.k)&&e.k!=='lnUng'){ds[e.k]=(ds[e.k]||0)+1}else if(e.k==='suyYeu')ds.suyYeu=(ds.suyYeu||0)+1;}}n++;giay+=t.t;if(t.xong?.thang===0)thang++;}for(const k in ds)ds[k]=+(ds[k]/n).toFixed(1);kq[id]={thang:thang+'/'+n,giay:Math.round(giay/n),ds,ct:D}}return JSON.stringify(kq)})()"""%cap
json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},{"js":js}],open(f'ct12_{cap}.json','w')); o=subprocess.run([sys.executable,'lai.py',f'ct12_{cap}.json'],capture_output=True).stdout.decode('utf8','replace')
l=next((x for x in o.splitlines() if x.startswith('{"khan')),None); os.remove(f'ct12_{cap}.json')
if not l: print(o[-1500:])
else:
    for k,v in json.loads(l).items(): print(k,v['thang'],v['giay'],'s',v['ds'],v['ct'] or '')
