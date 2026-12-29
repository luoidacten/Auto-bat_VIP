# python mo.py : mở game một lần (khoảng 4 giây), báo ngay nếu có file hỏng làm game không mở được. CHẠY SAU MỖI LẦN SỬA PHẦN HÌNH.
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
json.dump([{"co":[1280,800]},{"mo":"http://127.0.0.1:8771/index.html"},{"js":"'GAME MỞ ĐƯỢC: '+(typeof __thu==='object')"}],open('mo_tam.json','w',encoding='utf8'))
r=subprocess.run([sys.executable,'lai.py','mo_tam.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT).stdout.decode('utf8','replace'); os.remove('mo_tam.json'); print(r.strip()[-900:])
sys.exit(0 if 'ĐƯỢC: true' in r and 'LỖI: không có' in r else 1)
