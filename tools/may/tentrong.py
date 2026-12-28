# python tentrong.py [file…] : tìm tên dùng mà chưa khai báo (có xét phạm vi khối lệnh). Lỗi kiểu này chỉ nổ lúc hình chạy tới, bài kiểm tra luật không bắt được
import re,glob,io,sys
TK=set('''break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof new return super switch this throw try typeof var void while with yield let static async await of get set from as null true false undefined NaN Infinity
Math Object Array Number String Boolean JSON Date Map Set WeakMap WeakSet Promise Symbol RegExp Error parseInt parseFloat isNaN isFinite window document navigator location performance console setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame localStorage sessionStorage fetch Image Audio AudioContext Path2D URL Blob Float32Array Float64Array WebSocket Uint8Array Uint16Array Uint32Array Int32Array Uint8ClampedArray ImageData innerWidth innerHeight devicePixelRatio matchMedia addEventListener removeEventListener getComputedStyle HTMLElement arguments globalThis screen Intl structuredClone queueMicrotask OffscreenCanvas createImageBitmap ResizeObserver Event CustomEvent history alert confirm self Reflect Proxy BigInt encodeURIComponent decodeURIComponent URLSearchParams crypto CSS DOMParser XMLSerializer visualViewport'''.split())
def sach(s):
    out=[];i=0;n=len(s);st=[]  # st: ngoac nhon trong template
    prev=''
    while i<n:
        c=s[i]
        if s.startswith('//',i):
            j=s.find('\n',i); i=n if j<0 else j; continue
        if s.startswith('/*',i): i=s.find('*/',i)+2; continue
        if c in '\'"':
            j=i+1
            while s[j]!=c: j+=2 if s[j]=='\\' else 1
            i=j+1; out.append(' "" '); prev='"'; continue
        if c=='`' or (c=='}' and st and st[-1]==0):
            if c=='}': st.pop(); out.append(')')
            else: out.append(' ""')
            j=i+1
            while True:
                if s[j]=='\\': j+=2; continue
                if s[j]=='`': i=j+1; prev='"'; break
                if s.startswith('${',j): st.append(0); out.append('+('); i=j+2; prev='('; break
                j+=1
            continue
        if c=='/' and (prev in '(,=:[!&|?{};+\n>' or prev=='' or re.search(r'\b(return|typeof|case)\s*$',''.join(out[-12:]))):
            j=i+1; k=False
            while s[j]!='/' or k:
                if s[j]=='\\': j+=1
                elif s[j]=='[': k=True
                elif s[j]==']': k=False
                j+=1
            j+=1
            while j<n and s[j].isalpha(): j+=1
            i=j; out.append(' "" '); prev='"'; continue
        if st:
            if c=='{': st[-1]+=1
            elif c=='}': st[-1]-=1
        out.append(c)
        if not c.isspace(): prev=c
        i+=1
    return ''.join(out)
ID=r'[A-Za-z_$][\w$]*'
def quet(f):
    s=sach(io.open(f,encoding='utf-8').read()); n=len(s); cap={}; me=[-1]*n; st=[]
    for i,c in enumerate(s):
        me[i]=st[-1] if st else -1
        if c in '([{': st.append(i)
        elif c in ')]}' and st: j=st.pop(); cap[j]=i; me[i]=st[-1] if st else -1
    kb={}
    def them(t,a,b): kb.setdefault(t,[]).append((a,b))
    def het(i):                       # cuoi khoi { } bao quanh vi tri i
        p=me[i] if i<n else -1
        while p>=0 and s[p]!='{': 
            if s[p]=='(' and re.search(r'\bfor\s*$',s[max(0,p-6):p]): p=me[p]; continue
            p=me[p]
        return (p,cap.get(p,n)) if p>=0 else (0,n)
    def ten(t0,t1,a,b):               # cac ten khai bao trong [t0,t1), cach nhau dau phay
        i=t0; dau=True
        while i<t1:
            if dau:
                i+=re.match(r'[\s.]*',s[i:t1]).end()
                if i>=t1: return
                if s[i] in '{[':
                    j=cap[i]
                    for q in re.finditer(ID,s[i:j]): them(q[0],a,b)
                    i=j+1
                else:
                    q=re.match(ID,s[i:t1])
                    if not q: return
                    them(q[0],a,b); i+=q.end()
                dau=False; continue
            c=s[i]
            if c in '([{': i=cap.get(i,t1)+1; continue
            if c in ')]};': return
            if c==',': dau=True
            i+=1
    for m in re.finditer(r'\bimport\b([^;]*?)\bfrom\b',s):
        for q in re.findall(ID,m[1]): them(q,0,n)
    for m in re.finditer(r'(?<![\w$.])(?:const|let|var)\b',s): a,b=het(m.start()); ten(m.end(),n,a,b)
    for m in re.finditer(r'\b(?:function\*?|class)\s+('+ID+')',s): a,b=het(m.start()); them(m[1],a,b)
    def than(i):                      # cuoi cua than ham bat dau o i (sau =>)
        i+=re.match(r'\s*',s[i:]).end()
        if s[i]=='{': return cap[i]
        while i<n:
            if s[i] in '([{': i=cap[i]+1; continue
            if s[i] in ',;)]}': return i
            i+=1
        return n
    for m in re.finditer(r'(?<![\w$.])('+ID+r')\s*=>',s): them(m[1],m.start(),than(m.end()))
    for p,j in list(cap.items()):
        if s[p]!='(': continue
        r=re.match(r'\s*(=>|\{)',s[j+1:j+12])
        if not r: continue
        if r[1]=='=>': e=than(j+1+r.end())
        else:
            if re.search(r'\b(if|for|while|switch|with)\s*$',s[max(0,p-10):p]): continue
            e=cap[j+r.end()]
        ten(p+1,j,p,e)
    thieu={}
    for m in re.finditer(r'(?<![\w$.])('+ID+')',s):
        t=m[1]; p=m.start()
        if t in TK or any(a<=p<=b for a,b in kb.get(t,())): continue
        a=s[:p].rstrip()[-1:] if p<400 else s[p-400:p].rstrip()[-1:]; r=s[m.end():m.end()+200].lstrip()
        if r.startswith(':') and a in '{,': continue
        if r.startswith('(') :
            j=cap[s.index('(',m.end())]
            if s[j+1:j+6].lstrip().startswith('{') and (a in '{,};' or re.search(r'\b(get|set|static|async)\s*$',s[max(0,p-10):p])): continue
        thieu.setdefault(t,[]).append(s[max(0,p-40):m.end()+30].replace('\n',' '))
    return thieu
if __name__=='__main__':
    import os
    if len(sys.argv)<2: os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
    xau=0; F=sys.argv[1:] or sorted(glob.glob('js/**/*.js',recursive=True))+glob.glob('tools/*.js')
    for f in F:
        for t,v in quet(f).items(): xau+=1; print(f'{f}: {t} x{len(v)}  | {v[0]}')
    print(f'{len(F)} file, {xau} ten chua khai bao')
