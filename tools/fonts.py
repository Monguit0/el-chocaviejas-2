from PIL import Image,ImageDraw,ImageFont
import json
CH="ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚÜ0123456789¡!¿?.,:;-+*/'\"()%°#=<>&_· "
out={}
def mk(name,f,size,pad=1,lo=False):
    F=ImageFont.truetype('art/fonts/'+f,size);chs=CH+('abcdefghijklmnñopqrstuvwxyzáéíóú' if lo else '')
    asc,desc=F.getmetrics();boxes={}
    AC=dict(zip('ÁÉÍÓÚ','AEIOU')) if f!='Bangers.ttf' else {}
    U=lambda c:AC.get(c,c)
    top=min(F.getbbox(U(c))[1] for c in chs if c!=' ')-(0 if not AC else 3 if size<20 else 6);top=min(top,F.getbbox('A')[1]-(4 if size<20 else 8)) if AC else top;bot=max(F.getbbox(c)[3] for c in chs if c!=' ')
    H=bot-top+2;PD=3 if H>24 else 1 if size<10 else 2;RH=H+PD*2+3;im=Image.new('1',(4000,RH*8),0);d=ImageDraw.Draw(im);x=PD;row=0;g={}
    for c in chs:
        l,t,r,b=F.getbbox(U(c));adv=round(F.getlength(U(c)));l=min(l,0);w=max(r,adv)-l+1
        if x+w+PD+3>1000:x=PD;row+=1
        d.text((x-l,row*RH+PD-top+1),U(c),font=F,fill=1)
        if c in AC:
            ax=x+(adv//2)-(0 if size<10 else 1);ay=row*RH+PD+F.getbbox('A')[1]-top+1-(2 if size<10 else 3 if size<20 else 4)
            k=1 if size<10 else 2 if size<20 else 4
            d.rectangle((ax,ay-k+1,ax+k,ay),fill=1);d.rectangle((ax+k-0,ay-k,ax+k+1,ay-1),fill=1)
        g[c]=[x,row*RH+PD,w,adv,l];x+=w+PD*2+3
    im=im.crop((0,0,1000,(row+1)*RH));m=Image.new('RGBA',im.size,(255,255,255,0));m.paste((255,255,255,255),(0,0),im)
    m=m.quantize(4);m.save(f'build/img/f_{name}.png',optimize=True)
    cap=F.getbbox('H');out[name]={'h':H,'p':PD,'rh':RH,'n':row+1,'g':g,'base':cap[3]-top+1,'cap':cap[3]-cap[1]}
mk('p8','PressStart2P.ttf',8);mk('b14','Bungee.ttf',15);mk('b28','Bungee.ttf',30);mk('k44','Bangers.ttf',50);mk('k26','Bangers.ttf',30)
json.dump(out,open('build/fonts.json','w',encoding='utf8'),ensure_ascii=False)
for k,v in out.items():print(k,v['h'],v['base'],v['cap'])
