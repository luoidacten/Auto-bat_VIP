import sys,os; from PIL import Image
S=os.path.dirname(os.path.abspath(__file__))+'/'; ra,cot,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); a=[Image.open(S+f+'.jpg') for f in sys.argv[4:]]
h=max(int(i.height*w/i.width) for i in a); o=Image.new('RGB',(cot*w,h*((len(a)+cot-1)//cot)))
for k,i in enumerate(a): o.paste(i.resize((w,int(i.height*w/i.width))),(k%cot*w,k//cot*h))
o.save(S+ra+'.jpg',quality=88)
