import sys;from PIL import Image,ImageDraw
fs=sys.argv[2:];n=len(fs);c=2;W=760;H=507
o=Image.new('RGB',(W*c,H*((n+c-1)//c)),(90,110,90))
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGBA').resize((W,H));o.paste(im,(i%c*W,i//c*H),im)
o.save(sys.argv[1])
