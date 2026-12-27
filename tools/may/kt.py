# chạy trang kiểm tra 8 phần song song rồi gộp
import json,subprocess,sys,os,time
os.chdir(os.path.dirname(os.path.abspath(__file__))); t0=time.time(); ps=[]
for p in ['luat1','luat2','luat3','moi','solo','dao','cap1','cap2']:
    json.dump([{"mo":f"http://127.0.0.1:8771/tools/kiem_tra.html?phan={p}"},{"js":"JSON.stringify(window.__kq||{thieu:{},uCuoi:{},tk:['CHƯA CHẠY XONG'],dat:0,hong:[{ten:'trang không chạy'}]})"}],open(f'kt_{p}.json','w'))
    ps.append((p,subprocess.Popen([sys.executable,'lai.py',f'kt_{p}.json'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT)))
dat=0;hong=[];tk=[];gop={'thieu':{},'uCuoi':{}}
for p,q in ps:
    o=q.communicate()[0].decode('utf8','replace'); r=next((json.loads(l) for l in o.splitlines() if l.startswith('{"dat"') or l.startswith('{"thieu"')),None)
    if not r: hong.append(p+': '+o[-600:]); continue
    dat+=r['dat']; hong+=[h['ten']+' ('+str(h.get('them',''))+')' for h in r['hong']]; tk+=r['tk']
    for l in o.splitlines():
        if l.startswith('LỖI') and 'không có' not in l: hong.append(p+': '+l[:600])
    for k in gop:
        for a,(x,y) in r[k].items(): c=gop[k].setdefault(a,[0,0]); c[0]+=x; c[1]+=y
for ten,k,f in [('chiêu nào cũng dùng ≥80% trận','thieu',lambda x,y:x>=y*.8),('gục chưa dùng chiêu cuối ≤25%','uCuoi',lambda x,y:x<=y*.25)]:
    ok=bool(gop[k]) and all(f(*v) for v in gop[k].values()); dat+=ok
    if not ok: hong.append(ten+' '+str(gop[k]))
print(f'ĐẠT {dat}, HỎNG {len(hong)} ({time.time()-t0:.0f}s)'); print('\n'.join(hong)); print('\n'.join(tk))
