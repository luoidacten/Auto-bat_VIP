# python bandomd.py : viết lại mục 4 và 5 của BAN_DO.md từ số liệu thật trong bando.js (sơ đồ chữ, tọa độ). Lời tả luật của từng sân ở LOI bên dưới. Chạy lại mỗi khi sửa hoặc thêm sân
import json,subprocess,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
LOI={
'dau_truong_da':("Từ giây 7, cứ 7,5 giây hai cặp tường trong thay phiên mọc chông trong 3,5 giây, báo trước 1,2 giây. Chạm chông mất 60 +8 mỗi cấp máu và bị trói 0,6 giây; bị đẩy vào chông thì đau gấp đôi.","Đừng tựa tường lúc sắp có chông. Dồn địch vào tường đúng nhịp là ăn lớn.","chông mọc dày hơn và đau hơn"),
'rung_co_thu':("Cây khổng lồ trúng 3 chiêu thì đổ về phía trước mặt người đánh: thân dài 8, rộng 2, báo 1,2 giây, đè mất 20% máu và choáng 0,8 giây. Thân nằm lại thành tường tới hết hiệp. Có mười bụi rậm và hai Đá Tỏa Sáng.","Canh góc để cây đè địch, hoặc cho cây đổ chặn đường rút.","cây đã xém, chỉ cần 2 chiêu là đổ"),
'me_cung_nguyet':("Hai vòng tường đồng tâm: vòng ngoài sáu đoạn, vòng trong bốn đoạn. Đầu hiệp mỗi vòng có thể đã lệch sẵn một nấc. Cứ 10 giây một vòng quay một nấc (vòng ngoài 30 độ, vòng trong 45 độ) trong 1,2 giây, báo trước 1,5 giây: cửa thành tường, tường thành cửa.","Thuộc nhịp quay để cắt đuôi hoặc nhốt địch ở vòng trong.","quay nhanh hơn"),
'dao_thien_khong':("Sân là các ô mây nối hai bờ. Đứng trên một ô 0,5 giây thì ô rung 1 giây rồi sụp, 6 giây sau mới mọc lại. Chỉ cầu đá giữa là chắc.","Chạy qua mây để cắt đường kẻ đuổi. Đừng đứng lì.","mây sụp nhanh hơn, mọc lại chậm hơn; rìa đảo vỡ dần"),
'den_sam_set':("Bốn cột nối nhau bằng rào điện, lần lượt ba hình. Mỗi hình cháy 3,5 giây, tắt 2,7 giây, báo trước 1,3 giây. Chạm rào mất 70 +8 mỗi cấp máu, choáng 0,6 giây.","Canh lúc tắt mà qua, hoặc đẩy địch vào rào đang cháy.","rào cháy lâu hơn, nghỉ ngắn hơn"),
'mieng_hoa_son':("Từ giây 18, cứ 22 giây dung nham dâng ngập cả sân trong 5 giây, báo trước 2,5 giây. Chỉ năm tảng đá là khô. Đứng dưới dung nham mất 45 +5 mỗi cấp máu mỗi nửa giây.","Giành chỗ trên đá trước, rồi đẩy địch xuống.","dung nham dâng dày hơn; rìa vỡ dần"),
'ben_cang_bao_to':("Từ giây 14, cứ 14 giây một cơn sóng thần quét dọc sân, lần lượt từ hai phía, báo trước 2,2 giây. Trúng sóng bị đẩy 3,5 đv, có thể rơi xuống biển. Nấp ngay sau thùng hàng (trong 2 đv) thì không sao.","Giữ chỗ nấp, đuổi địch ra khỏi chỗ nấp khi sóng tới.","sóng tới dày hơn"),
'ngai_vo_than':("Giữa sân có Ấn. Một phe đứng riêng trong vòng 2 giây thì tượng khổng lồ gần đó chém một nhát dài 22, rộng 2,5 về phía địch, mất 120 +12 mỗi cấp máu và đẩy 3 đv. 14 giây sau Ấn mở lại. Phe ít người đứng hơn chỉ cần 1,2 giây. Nửa sau là tường, nửa trước là vực.","Tranh Ấn, đứng sao cho nhát chém hất địch xuống vực. Chỉ có ở Võ Đài.","Ấn mở lại nhanh hơn"),
'xuong_co_khi':("Hai băng chuyền chạy ngược nhau, 1,7 đv mỗi giây; hết băng là dung nham. Cứ 10 giây băng lại chạy nhanh gấp đôi hoặc dừng hẳn trong 3,5 giây. Thùng gỗ dài ngắn khác nhau rơi xuống băng, thành vật cản trôi theo. Mép trên, mép dưới và dải thép giữa đứng yên.","Đi ngược băng để giữ chỗ, đẩy địch xuôi băng để nó trôi đi.","băng chạy nhanh hơn 60%"),
'doi_gio':("Gió thổi cả sân, cứ 10 giây đổi hướng, báo trước 2 giây: kéo người 0,8 đv mỗi giây, bẻ đường đạn, đi xuôi nhanh hơn, đi ngược chậm hơn. Nép sau tường hoặc cối xay (trong 3 đv) thì khuất gió. Hai đầu là tường, trên dưới là vực.","Đứng đầu gió mà bắn; đẩy địch theo chiều gió ra vực.","gió mạnh gấp đôi"),
'tau_lucas':("Từ giây 9, cứ 12 giây tàu nghiêng 4 giây sang một phía, báo trước 1,5 giây: ai cũng trượt 2 đv mỗi giây về phía đó, thùng rượu lăn qua, trúng thì mất 80 +9 mỗi cấp máu và bị đẩy 2,5 đv. Vài đoạn lan can đã gãy.","Bám cột buồm, tường khi tàu nghiêng; đừng để chỗ lan can gãy ở phía dưới dốc.","tàu nghiêng dốc hơn"),
'dao_rune':("Từ giây 9, cứ 17 giây một trong hai bệ sáng 12 giây. Phe nào đứng một mình trên bệ 2,5 giây thì được phép của bệ trong 8 giây: +20% sát thương, +25% tốc chạy, khiên 12% máu, hoặc thấy mọi địch trong 5 giây.","Bỏ bệ hay giành bệ là quyết định chính của hiệp.","lửa sắp nuốt hai bệ thì bệ giữa sân mọc lên thay"),
'dong_co_gvant':("Bốn mươi bụi cỏ cao giấu người. Đánh đổ một chum lửa thì cỏ quanh đó cháy lan trong 4 giây, cả hiệp chỉ một lần. 9 giây sau cỏ mọc lại dày.","Rình trong cỏ, hoặc đốt để lôi địch ra. Hai Đá Tỏa Sáng soi được cả trong cỏ.","cỏ mọc rộng ra"),
'hoc_vien':("Từ giây 7, hai tia từ cầu pha lê giữa sân quét như kim đồng hồ, 24 giây một vòng, báo trước 2 giây. Trúng tia mất 65 +7 mỗi cấp máu. Tường cản được tia.","Đi cùng chiều tia, nấp sau tường, đẩy địch vào tia.","tia quay nhanh hơn 60%"),
'dao_latter':("Giếng gió giữa đảo: gió thổi 7 giây thì nhảy vào là bay sang bờ kia, gió lặng 5 giây thì giếng là vực. Báo trước 1,2 giây.","Dùng giếng để thoát hoặc đánh úp; đẩy địch xuống giếng lúc gió lặng.","gió lặng lâu hơn; rìa đảo vỡ dần"),
}
JS=r"""(async()=>{const {SAN}=await import('/js/sim/data.js');const f=v=>+(+v).toFixed(1);return JSON.stringify(Object.values(SAN).map(s=>{const g=(w,o={})=>({x:f(w.x),z:f(w.z),dai:f(w.nua*2),nghieng:Math.round(Math.atan2(w.dz,w.dx)*180/Math.PI),dx:w.dx,dz:w.dz,nua:w.nua,thap:!!w.thap,...o});return {id:s.id,ten:s.ten,y:s.y,w:s.w,h:s.h,vuc:s.vuc||'',tuong:(s.tuong||[]).map(w=>g(w)),cot:(s.cot||[]).filter(c=>!c.w).map(c=>({x:f(c.x),z:f(c.z),r:c.r,k:c.coThu?'cây khổng lồ':c.coi?'cối xay':c.phaLe?'cầu pha lê':c.thuLoi?'cột thu lôi':'cột'})),bui:(s.bui||[]).map(b=>[f(b.x),f(b.z),f(b.r)]),chan:(s.chan||[]).map(c=>({ten:c.ten,ds:(c.ds||[]).map(w=>g(w)),chim:c.chim})),mon:s.mon||{},xp:s.xuatPhat,vong:s.vong||null,da:Array.isArray(s.dungNham)?s.dungNham:null,an:s.an||null,ho:s.ho||null}}))})()"""
f='bmd.json'; json.dump([{"mo":"http://127.0.0.1:8771/tools/kiem_tra.html?phan=khong"},{"js":JS}],open(f,'w'))
o=subprocess.run([sys.executable,'lai.py',f],stdout=subprocess.PIPE).stdout.decode('utf8','replace'); os.remove(f)
DS=json.loads(next(l for l in o.splitlines() if l.startswith('[{')))
VIEN={'':'🧱 bốn phía là tường','True':'🕳 bốn phía là vực','nua':'nửa sau 🧱, nửa trước 🕳','doc':'hai đầu 🧱, trên dưới 🕳'}
import math
def ve(s):
    W=int(s['w']); H=int(s['h']); R=(H+1)//2; L=[[' ']*(W+1) for _ in range(R+1)]
    def dat(x,z,c):
        i=round(x+W/2); j=round((z+H/2)/2)
        if 0<=i<=W and 0<=j<=R: L[j][i]=c
    for x,z,r in s['bui']: [dat(x+a*r*.5,z+b*r*.5,'b') for a in(-1,0,1) for b in(-1,0,1)]
    for x,z in s['mon'].get('mong',[]): [dat(x+a,z,'~') for a in(-1,0,1)]
    for d in s['da'] or []: [dat(d['x']+a,d['z']+b,'o') for a in range(-int(d['r']),int(d['r'])+1) for b in range(-int(d['r']),int(d['r'])+1) if a*a+b*b<=d['r']**2]
    if s['ho']: [dat(a,b,'.') for a in range(-5,6) for b in range(-5,6) if a*a+b*b<=s['ho']['r']**2]
    if s['an']: [dat(s['an']['x']+a,s['an']['z'],'a') for a in(-2,-1,0,1,2)]
    def w(t,c): [dat(t['x']+t['dx']*k*.5,t['z']+t['dz']*k*.5,c) for k in range(-int(t['nua']*2),int(t['nua']*2)+1)]
    for v in s['vong'] or []:
        for k in range(v['so']):
            a=2*math.pi*k/v['so']; w({'x':math.sin(a)*v['r'],'z':math.cos(a)*v['r'],'dx':math.cos(a),'dz':-math.sin(a),'nua':v['nua']},'%')
    for t in s['tuong']: w(t,'=' if t['thap'] else '#')
    for c in s['chan']: [w(t,'?') for t in c['ds']]
    for c in s['cot']: dat(c['x'],c['z'],'O')
    K={'suc':'Y','hoa':'H','sang':'D','rune':'R','chum':'T','tuongVo':'S','nghieng':'='}
    for k,c in K.items():
        if k!='nghieng': [dat(p[0],p[1],c) for p in s['mon'].get(k,[])]
    for i,p in enumerate(s['xp']): dat(p[0],p[1],'12'[i%2])
    return '\n'.join('|'+''.join(r)+'|' for r in L)
def td(p): return f"({p[0]:g}, {p[1]:g})".replace('-','−')
def t2(t): return f"({t['x']:g}, {t['z']:g}) dài {t['dai']:g} nghiêng {t['nghieng']}°".replace('-','−')
B=['## 4. So nhanh mười lăm sân','','| Sân | Cỡ | Viền | Đặc trưng |','|---|---|---|---|']+[f"| **{s['ten']}** | {s['w']} × {s['h']} | {VIEN[str(s['vuc'])]} | {s['y']} |" for s in DS]
B+=['','## 5. Từng sân','','Mỗi ô ngang là 1 đv, mỗi hàng là 2 đv. `#` tường cao, `=` tường thấp, `%` tường quay, `O` cột (hoặc cây khổng lồ, cối xay, cầu pha lê), `b` bụi, `~` mây sụp, `o` đá khô, `.` giếng gió, `a` Ấn, `R` bệ rune, `T` chum lửa, `S` tượng, `Y` Cây Sức Mạnh, `H` Hoa Sinh Mệnh, `D` Đá Tỏa Sáng, `1` `2` chỗ xuất phát, `?` lối có hiệp mở, có hiệp bịt. Nghiêng dương: đầu phải chúc về phía người xem.','']
for i,s in enumerate(DS):
    l,c,b=LOI[s['id']]; ct={}
    for q in s['cot']: ct.setdefault(q['k'],[]).append(td((q['x'],q['z'])))
    B+=[f"### 5.{i+1}. {s['ten']}",'',f"Cỡ {s['w']} × {s['h']}, {VIEN[str(s['vuc'])]}. **{s['y']}.**",'',f"- **Luật:** {l}",f"- **Chơi sao:** {c}",f"- **Bo thu:** {b}."]
    if s['chan']: B.append('- **Biến thể mỗi hiệp:** không chặn gì, hoặc một trong: '+'; '.join(q['ten'].lower() for q in s['chan'])+'.')
    B+=['','```',ve(s),'```','']
    if s['tuong']: B.append('- Tường: '+'; '.join(t2(t)+(' (thấp)' if t['thap'] else '') for t in s['tuong']))
    for k,v in ct.items(): B.append(f"- {k[0].upper()+k[1:]}: "+', '.join(v))
    M={'suc':'Cây Sức Mạnh','hoa':'Hoa Sinh Mệnh','sang':'Đá Tỏa Sáng','rune':'Bệ rune','chum':'Chum lửa','tuongVo':'Tượng'}
    B.append('- '+'; '.join(f"{t}: "+', '.join(td(p) for p in s['mon'][k]) for k,t in M.items() if s['mon'].get(k))); B.append('')
p='../../BAN_DO.md'; s=open(p,encoding='utf8').read(); a=s.index('## 4. So nhanh'); b=s.index('## 6. Muốn thêm'); open(p,'w',encoding='utf8',newline='\n').write(s[:a]+'\n'.join(B)+'\n'+s[b:]); print('đã viết',len(DS),'sân')
