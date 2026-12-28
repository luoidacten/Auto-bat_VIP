# python mau.py tên_ảnh "id1,id2|*|*a-b" "dung;danh 0 1;s1 1" '{"cot":4,"goc":-0.5}' : soi mẫu 3D nhiều tướng cùng lúc, ra tools/may/<tên_ảnh>.jpg
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__))); ten,ids,tts=sys.argv[1:4]; o=json.loads(sys.argv[4]) if len(sys.argv)>4 else {}
nO=len(tts.split(';')); f=f'mau{os.getpid()}.json'; tt=[[(float(x) if x.replace('.','',1).replace('-','',1).isdigit() else x) for x in t.split()] for t in tts.split(';')]
if ids.startswith('*'):
    r=ids[1:]; sl=f".slice({r.replace('-',',')})" if r else ''; ds='__ds'+sl; n=66 if not r else int(r.split('-')[1])-int(r.split('-')[0])
else: ds=json.dumps(ids.split(',')); n=len(ids.split(','))
co=o.get('co',[200,230]); cot=o.get('cot',1); W=cot*nO*co[0]; H=-(-n//cot)*co[1]
json.dump([{"co":[W,H]},{"mo":"http://127.0.0.1:8771/tools/mau.html"+("?them="+o["them"] if o.get("them") else "")},{"js":f"__mau({ds},{json.dumps(tt)},{json.dumps(o)})"},{"cho":0.3,"anh":ten}],open(f,'w',encoding='utf8'))
print(subprocess.run([sys.executable,'lai.py',f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT).stdout.decode('utf8','replace')[:3000]); os.remove(f)
