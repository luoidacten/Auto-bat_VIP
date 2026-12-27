# python luat.py : chỉ chạy phần luật của trang kiểm tra, in bài hỏng
import json,subprocess,sys,os; P=sys.argv[1] if len(sys.argv)>1 else "luat"
os.chdir(os.path.dirname(os.path.abspath(__file__))); json.dump([{"mo":"http://127.0.0.1:8771/tools/kiem_tra.html?phan="+P},{"js":"JSON.stringify(window.__kq||{dat:0,hong:[{ten:'trang không chạy'}]})"}],open('kt_'+P+'.json','w'))
o=subprocess.run([sys.executable,'lai.py','kt_'+P+'.json'],capture_output=True).stdout.decode('utf8','replace'); r=next((json.loads(l) for l in o.splitlines() if l.startswith('{') and '"dat"' in l),None)
print(o[-1500:] if not r else f"ĐẠT {r['dat']}, HỎNG {len(r['hong'])}\n"+'\n'.join(h['ten']+' ('+str(h.get('them',''))+')' for h in r['hong'])); [print(l[:600]) for l in o.splitlines() if l.startswith('LỖI') and 'không có' not in l]
