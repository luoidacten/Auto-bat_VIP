# python chandung.py : chụp lại chân dung mọi tướng, ghép thành anh/chandung.webp. Chạy lại mỗi khi thêm tướng hoặc sửa đầu tóc
import json,subprocess,sys,os,base64
os.chdir(os.path.dirname(os.path.abspath(__file__))); f=f'cd{os.getpid()}.json'
js="""(async()=>{const T=__thu,ids=[...document.querySelectorAll('#luoitu button')].map(b=>b.value).filter(i=>T.VE[i]); for(let i=0;i<400&&ids.some(k=>!T.chanDung[k]);i++) await new Promise(r=>setTimeout(r,100));
const co=128,cot=8,c=document.createElement('canvas'); c.width=co*cot; c.height=co*Math.ceil(ids.length/cot); const g=c.getContext('2d'); g.imageSmoothingQuality='high'; ids.forEach((k,i)=>g.drawImage(T.chanDung[k][0],i%cot*co,Math.floor(i/cot)*co,co,co)); return JSON.stringify({ds:ids,co,cot,anh:c.toDataURL('image/webp',0.9)})})()"""
json.dump([{"co":[1280,800]},{"mo":"http://127.0.0.1:8771/index.html?chup"},{"js":js}],open(f,'w',encoding='utf8'))
r=subprocess.run([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT).stdout.decode('utf8','replace'); os.remove(f)
for l in r.splitlines():
    if l.startswith('{"ds"'):
        o=json.loads(l); b=base64.b64decode(o.pop('anh').split(',')[1]); open('../../anh/chandung.webp','wb').write(b); json.dump(o,open('../../anh/chandung.json','w',encoding='utf8')); print(len(o['ds']),'tướng,',len(b)//1024,'KB')
    elif l.strip(): print(l[:400])
# tướng đã có avatar vẽ thì trả lại avatar vẽ cho ảnh menu
subprocess.run([sys.executable,'../anh.py','menu'])
