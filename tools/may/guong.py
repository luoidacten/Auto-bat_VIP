# python guong.py [số trận] [sân…] (biến môi trường HAT đổi hạt giống) : tướng đấu với chính mình, đếm bên trái và bên phải thắng. Lệch quá là sân hoặc máy thiên vị một bên
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))); n=int(sys.argv[1]) if len(sys.argv)>1 else 60; ds=sys.argv[2:] or ['dau_truong_da','me_cung_nguyet','rung_co_thu','den_sam_set']; ps=[]; HAT=int(os.environ.get('HAT',5000))
JS="""(async()=>{const {TranDau}=await import('/js/sim/sim.js'),{SAN}=await import('/js/sim/data.js'),{taoMay}=await import('/js/sim/ai.js');let a=0,b=0,nh=[0,0];for(const id of ['valerius','ryoma','koda','boran'])for(let i=0;i<%d;i++){const t=new TranDau({ben:[{id,cap:9},{id,cap:9}],dieuKhien:[taoMay(),taoMay()],hat:%d+i*17,san:SAN['%s']});while(!t.xong&&t.t<100){t.suKien=[];t.buoc();for(const e of t.suKien)if(e.k==='dhNhat')nh[e.u]++;}if(t.xong?.thang===0)a++;else if(t.xong?.thang===1)b++;}return `trái ${a} phải ${b}, nhặt ngọc phù ${nh}`})()"""
for s in ds:
    f=f'guong_{HAT}_{s}.json'; json.dump([{"mo":"http://127.0.0.1:8771/tools/vong.html"},{"js":JS%(n,HAT,s)}],open(f,'w',encoding='utf8')); ps.append((s,f,subprocess.Popen([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
for s,f,p in ps: print(s,p.communicate()[0].decode('utf8','replace').replace('LỖI: không có','').strip()); os.remove(f)
