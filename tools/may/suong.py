# python suong.py n cấp [doi] [sân…] : máy đấu máy trong sương, in lúc chạm mặt đầu tiên, phần thời gian khuất nhau, trạng thái, lỗi. Mỗi sân một trang, tối đa 5 trang cùng lúc
import json,subprocess,sys,os,re
os.chdir(os.path.dirname(os.path.abspath(__file__))); a=sys.argv[1:]; n,cap=a[0],a[1]; doi='doi' in a; sans=[x for x in a[2:] if x!='doi']; L=os.environ.get('L','0'); them=os.environ.get('O','')
if not sans: t=open('../../js/sim/bando.js',encoding='utf8').read(); d=re.search(r"DA_XONG = \[(.*?)\]",open('../../js/sim/data.js',encoding='utf8').read()).group(1); ids=re.findall(r"\bid: '(\w+)'",t); sans=[i for i in ids[:8]]+[i for i in ids[8:] if i in d]
P=int(os.environ.get('P','5')); ps=[]
for p in range(min(P,len(sans))):
    kb=[{"mo":"http://127.0.0.1:8771/tools/suong.html"}]+[{"js":"JSON.stringify(__suong(%s,%s,['%s'],%s,{doi:%s%s}))"%(n,cap,s,L,str(doi).lower(),','+them if them else '')} for s in sans[p::P]]
    json.dump(kb,open(f'suong_{os.getpid()}_{p}.json','w')); ps.append(subprocess.Popen([sys.executable,'lai.py',f'suong_{os.getpid()}_{p}.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT))
for p in ps:
    for x in p.communicate()[0].decode('utf8','replace').splitlines():
        if x.startswith('[{'):
            r=json.loads(x)[0]; print(f"{r['san'][:16]:16} chạm {r['cham'] or 0:5}s (lâu nhất {r['chamMax'] or 0:.0f}) khuất {(r['khuat'] or 0)*100:3.0f}% dài {r['giay'] or 0:5.1f}s thắng {r['thang']} hòa {r['hoa']} quá giờ {r['qua']} soi {r['soi']} {r['tt']} {r['ms']}ms/trận\n   {r['mon']} giây 30 ở gần hoa {r['g30'][0]}/{r['g30'][1]}",'\n   LỖI '+r['loi'] if r['loi'] else '')
        elif 'LỖI' in x and 'không có' not in x: print(x[:600])
for p in range(len(ps)): os.remove(f'suong_{os.getpid()}_{p}.json')
