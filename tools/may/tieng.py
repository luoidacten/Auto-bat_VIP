# python tieng.py : tìm tên tiếng được gọi trong hình mà am.js không có (gọi nhầm tên thì im lặng chứ không báo lỗi)
import re,glob,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')); am=open('js/view/am.js',encoding='utf8').read(); n=0
for f in ['js/main.js','js/chamtay.js']+glob.glob('js/view/*.js')+glob.glob('js/view/tuong/*.js'):
    s=open(f,encoding='utf8').read()
    for k in sorted(set(re.findall(r"keu\('(\w+)'",s)+re.findall(r"(?:vung|trung|tieng): '(\w+)'",s))):
        n+=1
        if not re.search(r'\b'+k+r'\b',am): print(os.path.basename(f),'thiếu tiếng',k)
print(n,'lượt gọi, xong')
