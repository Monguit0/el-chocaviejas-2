import os,json,sys
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
RAW='art/raw/';OUT='build/img/';os.makedirs(OUT,exist_ok=True)
META={}
def key(a):
    # algunas hojas vienen con fondo claro en vez de alfa: se inunda desde el borde
    if (a[...,3]<8).mean()>.2:return a
    rgb=a[...,:3].astype(int);bgm=((rgb.max(-1)-rgb.min(-1))<26)&(rgb.min(-1)>165);lab,n=nd.label(bgm);b=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]]));b=b[b>0];m=np.isin(lab,b);med=np.median(rgb[m],0);ar=nd.sum(bgm,lab,range(1,n+1));sl=nd.find_objects(lab)
    for i in range(n):
        if i+1 in b or ar[i]<120:continue
        q=rgb[sl[i]][lab[sl[i]]==i+1]
        if abs(q.mean(0)-med).max()<9 and q.std(0).max()<9:m[sl[i]]|=lab[sl[i]]==i+1
    m=nd.binary_dilation(m);a=a.copy();a[...,3]=np.where(m,0,255);print('  fondo recortado');return a
def load(k):
    a=key(np.array(Image.open(RAW+k+'.png').convert('RGBA')));a[...,:3][a[...,3]<8]=0;return a
def shrink(a,s):
    # reduce con alfa premultiplicado y enfoque leve -> pixel nativo nítido
    f=a.astype(np.float32);al=f[...,3:4]/255;f[...,:3]*=al
    h,w=a.shape[:2];W,H=max(1,round(w*s)),max(1,round(h*s))
    ch=[np.array(Image.fromarray(f[...,i]).resize((W,H),Image.BOX if s<=.5 else Image.LANCZOS)) for i in range(4)]
    o=np.stack(ch,-1);A=np.clip(o[...,3],1e-3,None);rgb=np.clip(o[...,:3]/(A[...,None]/255),0,255)
    im=Image.fromarray(rgb.astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.0,55,2))
    return np.dstack([np.array(im),np.where(o[...,3]>118,255,0)]).astype(np.uint8)
def save(a,name,colors):
    op=a[...,3]>0;px=a[...,:3][op]
    if len(px)==0:return
    st=Image.fromarray(px.reshape(1,-1,3));q=st.quantize(colors-1,method=Image.MEDIANCUT,kmeans=3,dither=0)
    idx=np.zeros(a.shape[:2],np.uint8);idx[op]=np.array(q).ravel()+1
    im=Image.fromarray(idx,'P');pal=q.getpalette()[:3*(colors-1)];im.putpalette([255,0,255]+pal+[0]*(768-3-len(pal)))
    im.save(OUT+name+'.png',transparency=0,optimize=True)
def cells(a,c,r,dil=3):
    H,W=a.shape[:2];m=a[...,3]>40
    lab,n=nd.label(nd.binary_dilation(m,iterations=dil));res=[[None]*c for _ in range(r)];sl=nd.find_objects(lab)
    ow=np.zeros(lab.shape,int)
    com=nd.center_of_mass(m,lab,range(1,n+1));area=nd.sum(m,lab,range(1,n+1))
    own={}
    for i in range(n):
        if area[i]<60:continue
        y,x=com[i];own[i+1]=(min(r-1,int(y/H*r)),min(c-1,int(x/W*c)))
    out=[]
    for ry in range(r):
        for cx in range(c):
            ids=[k for k,v in own.items() if v==(ry,cx)]
            mm=np.isin(lab,ids)&m
            if not mm.any():out.append(None);continue
            ys,xs=np.where(mm);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
            b=a[y0:y1,x0:x1].copy();b[~mm[y0:y1,x0:x1]]=0;out.append((b,x0,y0))
    return out
def sheet(k,c,r,names,s,colors=96,anchor='c',src=None,split=False):
    a=load(src or k)
    if split:
        H,W=a.shape[:2];cs=[]
        for ry in range(r):
            for cx in range(c):
                b=a[ry*H//r:(ry+1)*H//r,cx*W//c:(cx+1)*W//c];m=b[...,3]>40;lb,nn=nd.label(m);ar=nd.sum(m,lb,range(1,nn+1));sl=nd.find_objects(lb)
                for i in range(nn):
                    q=sl[i]
                    if ar[i]<ar.max()*.12 and (q[1].start<6 or q[1].stop>b.shape[1]-6 or q[0].start<4 or q[0].stop>b.shape[0]-4):m=m&(lb!=i+1)
                b=b.copy();b[~m]=0;ys,xs=np.where(m);cs.append((b[ys.min():ys.max()+1,xs.min():xs.max()+1],0,0))
    else: cs=cells(a,c,r)
    ims=[]
    for nm,ce in zip(names,cs):
        if ce is None:print('  vacio',k,nm);continue
        b=shrink(ce[0],s);m=b[...,3]>0;ys,xs=np.where(m);b=b[ys.min():ys.max()+1,xs.min():xs.max()+1];m=b[...,3]>0
        h,w=m.shape
        if anchor=='wheel' and nm!='crash':
            n=max(2,int(h*.05));xs=np.where(m[-n:])[1];ax=float(xs.mean())
        else: ax=w/2
        ims.append((nm,b,ax))
    # empaquetado por filas
    ims2=sorted(ims,key=lambda t:-t[1].shape[0]);TW=max(512,max(i[1].shape[1] for i in ims)+2);x=y=1;rh=0;pos={}
    for nm,b,ax in ims2:
        h,w=b.shape[:2]
        if x+w+1>TW:x=1;y+=rh+1;rh=0
        pos[nm]=(x,y,w,h,round(ax,1));x+=w+1;rh=max(rh,h)
    at=np.zeros((y+rh+1,TW,4),np.uint8)
    for nm,b,ax in ims:
        X,Y,w,h,_=pos[nm];at[Y:Y+h,X:X+w]=b
    at=at[:, :max(p[0]+p[2] for p in pos.values())+1]
    save(at,k,colors);META[k]=pos
def bg(k,name,s,crop,colors=96):
    im=Image.open(RAW+k+'.png').convert('RGB');W,H=im.size
    im=im.crop((0,int(H*crop[0]),W,int(H*crop[1])));im=im.resize((round(im.width*s),round(im.height*s)),Image.BOX if s<=.5 else Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,45,2))
    im.quantize(colors,method=Image.MEDIANCUT,kmeans=3,dither=0).save(OUT+name+'.png',optimize=True);META[name]={'w':im.width,'h':im.height}
R2=['wst','wone','jump','super','nohands','slam','taunt','panic']
R=['ride','lean1','lean2','wheelie','kick','hit','crash','win']
N=['w0','w1','w2','w3','fear','fly','sit','throw']
def second(k):
    # iguala la escala con la primera hoja usando la pose de frente recta
    a=cells(load('pana_sheet' if k=='pana' else k),4,2)[0][0].shape[0];b=cells(load(k+'_b'),4,2)[4][0].shape[0]
    sheet(k+'_b',4,2,R2,1/3*min(1.12,max(.9,a/b)),96,'wheel')
R3=['hand','surf','nap','selfie','whip','mate','split','cannon']
def third(k):


    sheet(k+'_c',4,2,R3,1/3,96,'wheel')
jobs={
 **{k+'_c':(lambda k=k:third(k)) for k in ['pana','rappi','james','norma','yesi','multa']},
 **{k+'_b':(lambda k=k:second(k)) for k in ['pana','rappi','james','norma','yesi','multa']},
 **{k:(lambda k=k:sheet(k,4,2,R,1/3,96,'wheel',src='pana_sheet' if k=='pana' else k)) for k in ['pana','rappi','james','norma','yesi','multa']},
 **{k:(lambda k=k:sheet(k,4,2,N,.38,80)) for k in ['coca','tota','beba']},
 'faces':lambda:sheet('faces',3,2,['pana','rappi','james','norma','yesi','multa'],.4,160,split=True),
 'losers':lambda:sheet('losers',3,2,['pana','rappi','james','norma','yesi','multa'],.4,160,split=True),
 'cars':lambda:sheet('cars',4,2,['taxi','fitito','sedan','pickup','van','lowrider','police','surf'],.42,160),
 'trucks':lambda:sheet('trucks',4,1,['bus','garbage','cattle','bus2'],.4,128),
 'items':lambda:sheet('items',4,4,['birra','mate','empanada','casco','chancleta','banana','sandia','anana','pizza','caja','moneda','nitro','cono','tacho','gomas','verdura'],.3,128),
 'props':lambda:sheet('props',4,2,['ramp','barrier','pothole','cop','speakers','dog','crowd','marshal'],.42,128),
 'fx':lambda:sheet('fx',4,4,['ex0','ex1','ex2','ex3','hit0','hit1','hit2','hit3','du0','du1','du2','du3','fl0','fl1','fl2','fl3'],.4,64),
 'logo':lambda:sheet('logo',1,1,['logo'],.25,128),
 'title':lambda:bg('title','title',640/1536,(0.0,0.85),160),
 'ending':lambda:bg('ending','ending',.5,(0,1),200),
 **{f'sc{i}':(lambda i=i:sheet(f'sc{i}',4,2,[f'o{j}' for j in range(8)],.42,144)) for i in range(1,6)},
 'bg1':lambda:bg('bg1','bg1',.5,(.10,.72)),'bg2':lambda:bg('bg2','bg2',.5,(.28,.84)),'bg3':lambda:bg('bg3','bg3',.5,(.37,.93)),'bg4':lambda:bg('bg4','bg4',.5,(.28,.86)),'bg5':lambda:bg('bg5','bg5',.5,(.42,.97)),
}
if __name__=='__main__':
    mp='build/meta.json'
    if os.path.exists(mp):META.update(json.load(open(mp)))
    for k in (sys.argv[1:] or jobs):
        src='pana_sheet' if k=='pana' else k
        if not os.path.exists(RAW+src+'.png'):print('falta',k);continue
        jobs[k]();print(k,os.path.getsize(OUT+k+'.png')//1024,'KB')
    json.dump(META,open(mp,'w'))
