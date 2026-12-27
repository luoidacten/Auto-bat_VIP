# python ghep.py ra ten ten … : ghép ảnh x_<ten>.jpg thành lưới 2 cột
import sys
from PIL import Image
a=[Image.open(f'x_{i}.jpg') for i in sys.argv[2:]]; w,h=(640,int(640*a[0].height/a[0].width)); o=Image.new('RGB',(w*2,h*((len(a)+1)//2)))
for k,i in enumerate(a): o.paste(i.resize((w,h)),(k%2*w,k//2*h))
o.save(sys.argv[1]+'.jpg',quality=88)
