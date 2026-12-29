# python chupsanh.py a,b [c,d] : chụp sảnh chọn tướng, màn VS, màn chuẩn bị (máy tính với cặp đầu, 844×390 với cặp sau) vào s_all.jpg
import json,subprocess,sys,os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); cap=[x.split(',') for x in sys.argv[1:]] or [['so7','grimm'],['lucy','so7']]; cap=(cap*2)[:2]
def kb(ten,co,a,b):
    return [{"dt":co} if co[0]<900 else {"co":co},{"mo":"http://127.0.0.1:8771/index.html"},
     {"js":"localStorage.setItem('ab_chon',JSON.stringify({che:'solo',tuong:'%s',dich:'%s'})); ''"%(a,b)},{"mo":"http://127.0.0.1:8771/index.html?"},{"js":"document.getElementById('nchoi').click(); document.getElementById('nhanh').click(); ''"},{"cho":2,"anh":ten+"1"},
     {"js":"document.querySelector('#nvao,#nbatdau,[data-vao]')?.click(); [...document.querySelectorAll('#menu button')].find(b=>/V\\u00e0o tr\\u1eadn/i.test(b.textContent))?.click(); ''"},{"cho":1.6,"anh":ten+"2"},{"js":"document.getElementById('vs').click(); ''"},{"cho":1.5,"anh":ten+"3"}]
ps=[]
for t,c,(a,b) in (('sa',[1280,800],cap[0]),('sb',[844,390],cap[1])):
    json.dump(kb(t,c,a,b),open(t+'_tam.json','w')); ps.append((t,subprocess.Popen([sys.executable,'lai.py',t+'_tam.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
for t,p in ps: print(p.communicate()[0].decode('utf8','replace')[-400:].strip()); os.remove(t+'_tam.json')
c=Image.new('RGB',(1860,680))
for t,y in (('sa',0),('sb',392)):
    for i in range(3): m=Image.open(f'{t}{i+1}.jpg'); m.thumbnail((615,385)); c.paste(m,(620*i,y)); os.remove(f'{t}{i+1}.jpg')
c.save('s_all.jpg',quality=90)
