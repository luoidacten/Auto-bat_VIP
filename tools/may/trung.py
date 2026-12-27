# python trung.py : tìm tên bị trùng giữa các tướng (chiêu, sự kiện, vật, đạn, ô chiêu); trùng là hình của tướng sau đè tướng trước
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))); f=f'tr{os.getpid()}.json'
JS="""(async()=>{ const V=(await import('/js/view/tuong/index.js')).VE, L=await import('/js/sim/tuong/index.js'), M=L.MA||L.TUONG_MA||{}, ra=[]; const xet=(ten,ds)=>{const m={}; for(const [id,o] of ds) for(const k of Object.keys(o||{})) (m[k]??=[]).push(id); for(const k in m) if(m[k].length>1) ra.push(ten+' '+k+': '+m[k].join(', '))};
const E=Object.entries(V); for(const t of ['xl','vat','dans','icon','tien']) xet(t,E.map(([i,v])=>[i,v[t]])); xet('kieu luật',Object.entries(M).map(([i,v])=>[i,v.kieu])); return Object.keys(V).length+' hình, '+Object.keys(M).length+' luật\\n'+ra.join('\\n') })()"""
json.dump([{"co":[600,400]},{"mo":"http://127.0.0.1:8771/index.html"},{"js":JS}],open(f,'w',encoding='utf8')); print(subprocess.run([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT).stdout.decode('utf8','replace')); os.remove(f)
