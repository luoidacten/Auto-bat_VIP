# ghep_x.py <ra> <cột> <tên…>: ghép ảnh x_<tên>.jpg, cắt lấy phần giữa
import sys,os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); ra,c,ds=sys.argv[1],int(sys.argv[2]),sys.argv[3:]; W,H=1600//c,1000//c
A=Image.new('RGB',(W*c,H*-(-len(ds)//c)))
for i,n in enumerate(ds):
    im=Image.open(f'x_{n}.jpg'); w,h=im.size; k=.2; A.paste(im.crop((int(w*k),int(h*k),int(w*(1-k)),int(h*(1-k)))).resize((W,H)),((i%c)*W,(i//c)*H))
A.save(ra+'.jpg')
