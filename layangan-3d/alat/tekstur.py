# python3 alat/tekstur.py : semua tekstur dilukis sendiri (numpy, Pillow), jadi bebas lisensi.
import numpy as np, math, os, random
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
A=os.path.join(os.path.dirname(__file__),'..','aset')
rng=np.random.default_rng(7); random.seed(7)
def ulang(n,sig,seed=None):               # derau halus yang bisa diubin
    r=np.random.default_rng(seed) if seed is not None else rng
    x=nd.gaussian_filter(r.standard_normal((n,n)),sig,mode='wrap'); return (x-x.min())/(x.max()-x.min())
def fbm(n,s0,okt=5,seed=1):
    o=np.zeros((n,n));a=1
    for i in range(okt): o+=a*(ulang(n,s0/2**i,seed+i)-.5);a*=.55
    o-=o.min();return o/o.max()
def camp(a,b,t): return np.asarray(a)[None,None]*(1-t[...,None])+np.asarray(b)[None,None]*t[...,None]
def simpan(x,nama,q=88):
    im=Image.fromarray(np.clip(x,0,255).astype('uint8')); im.save(f'{A}/{nama}',quality=q,method=6) if nama.endswith('webp') else im.save(f'{A}/{nama}')
def normal(h,k,nama):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k
    n=np.dstack([-dx,dy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);simpan(n*127.5+127.5,nama,90)
N=1024
# --- tanah berumput: ribuan helai pendek dilukis melingkar
im=Image.new('RGB',(N,N),(70,84,34));d=ImageDraw.Draw(im);hh=Image.new('L',(N,N),60);dh=ImageDraw.Draw(hh)
v=fbm(N,60,4,3)
for i in range(52000):
    x,y=random.random()*N,random.random()*N;t=v[int(y),int(x)];a=random.gauss(-math.pi/2,1.1);l=random.uniform(7,20);k=i/52000
    c=np.array([88,112,40])*(1-t)+np.array([146,152,66])*t; c=c*(.55+.6*k)*random.uniform(.85,1.15)
    if random.random()<.05: c=np.array([176,160,96])*random.uniform(.7,1)
    x2,y2=x+math.cos(a)*l,y+math.sin(a)*l
    for ox in(-N,0,N):
        for oy in(-N,0,N):
            if -30<x+ox<N+30 and -30<y+oy<N+30:
                d.line((x+ox,y+oy,x2+ox,y2+oy),tuple(int(q) for q in c),2);dh.line((x+ox,y+oy,x2+ox,y2+oy),int(60+190*k),2)
simpan(np.asarray(im.filter(ImageFilter.GaussianBlur(.6))).astype(float),'rumput.webp');normal(nd.gaussian_filter(np.asarray(hh)/255.,.8,mode='wrap'),2.2,'rumput_n.webp')
# --- tanah jalan
f=fbm(N,70,6,20);g=fbm(N,6,3,40);kr=np.zeros((N,N));warna=camp((128,96,64),(176,142,100),f*.7+g*.3)
yy,xx=np.mgrid[:N,:N]
for i in range(900):
    x,y,r=rng.integers(0,N),rng.integers(0,N),rng.uniform(2,9)**1.0*(1 if rng.random()<.93 else 2)
    R=int(r*1.6)+1;ys=np.arange(y-R,y+R+1);xs=np.arange(x-R,x+R+1);Y,X=np.meshgrid(ys,xs,indexing='ij')
    q=((X-x)/r)**2+((Y-y)/(r*rng.uniform(.6,1)))**2;m=np.clip(1-q,0,1);ix=np.ix_(ys%N,xs%N);kr[ix]=np.maximum(kr[ix],np.sqrt(m)*min(r/9,1));w=warna[ix];c=np.array([150,136,118])*rng.uniform(.7,1.2)
    a=np.clip(m*4,0,1)[...,None]*.8;warna[ix]=w*(1-a)+c*a*(.75+.35*np.sqrt(m)[...,None])
simpan(warna*(.86+.24*g[...,None]),'tanah.webp');normal(kr*.8+f*.6+g*.35,5,'tanah_n.webp')
# --- kayu
n=512;y,x=np.mgrid[:n,:n]/n;w=ulang(n,(3,60),5);w2=ulang(n,(1,40),6);r=np.sin((x*0+y)*2*np.pi*9+w*9)*.5+.5
simpan(camp((104,70,42),(170,124,78),np.clip(r*.45+w2*.55,0,1))*(.8+.3*w[...,None]),'kayu.webp');normal(w2+r*.3,2.5,'kayu_n.webp')
# --- kulit batang
b=ulang(n,(26,3),8);b2=fbm(n,20,5,9);h=np.clip(np.abs(b-.5)*3,0,1)
simpan(camp((62,50,40),(138,120,98),np.clip(h*.6+b2*.5,0,1)),'kulit.webp');normal(h+b2*.5,5,'kulit_n.webp')
# --- genteng: baris melengkung bertumpuk
kol,bar=8,8;u=(x*kol)%1;v=(y*bar)%1;id_=(np.floor(x*kol)*7+np.floor(y*bar)*13).astype(int)%64;rv=np.random.default_rng(3).uniform(.72,1.12,64)[id_]
lk=np.sin(u*np.pi)**.7;tp=v;h=lk*.7+tp*.5;s=fbm(n,40,5,11)
c=camp((122,58,38),(190,98,64),np.clip(lk*.5+tp*.5,0,1))*rv[...,None];c=c*(1-.45*(s[...,None]>.62)*np.clip((s[...,None]-.62)*4,0,1));c*=np.where(v<.1,.42+v*5,1)[...,None]
simpan(c,'genteng.webp');normal(h,9,'genteng_n.webp')
# --- plester dinding (kelabu, diwarnai di game)
s=fbm(n,60,6,30);s2=fbm(n,8,3,33);simpan(np.repeat((205+50*s*.7+18*s2-22)[...,None],3,2)*np.array([1,.985,.95]),'dinding.webp');normal(s2*.6+s*.4,2.2,'dinding_n.webp')
# --- anyaman kain (normal) dan pori kulit tangan
p=np.sin(x*2*np.pi*64);q=np.sin(y*2*np.pi*64);normal(np.where((np.floor(x*64)+np.floor(y*64))%2>0,np.abs(p),np.abs(q)),2.2,'kain_n.webp')
po=nd.gaussian_filter(rng.standard_normal((n,n)),1.6,mode='wrap');po2=nd.gaussian_filter(rng.standard_normal((n,n)),(1,5),mode='wrap');normal(np.abs(po)*2.2+np.abs(po2)*2,1.5,'pori_n.webp')
# --- daun: atlas 2x2 (rimbun, semak, pelepah kelapa, pisang)
S=4
def kanvas(w,h): return Image.new('RGBA',(w*S,h*S),(0,0,0,0))
def daun(d,x,y,a,l,lb,c):
    ca,sa=math.cos(a),math.sin(a);P=[];n=9
    for s in(1,-1):
        for i in(range(n+1) if s>0 else range(n,-1,-1)):
            t=i/n;w=lb*math.sin(math.pi*t**.8)*s;P.append((x+ca*l*t-sa*w,y+sa*l*t+ca*w))
    d.polygon(P,tuple(c)+(255,));d.polygon(P[:n+1]+[(x+ca*l,y+sa*l),(x,y)],tuple(int(min(255,q*1.16)) for q in c)+(255,));d.line((x,y,x+ca*l,y+sa*l),tuple(int(q*.72) for q in c)+(255,),S)
def gerombol(w,nl,pj,lb,w1,w2,seed):
    random.seed(seed);im=kanvas(w,w);d=ImageDraw.Draw(im);c0=w*S/2
    for k in range(nl):
        q=k/nl;r=(1-q*.75)*w*S*.36*random.random()**.5;a=random.random()*6.283;x,y=c0+math.cos(a)*r,c0+math.sin(a)*r
        t=random.random();c=[int((w1[i]*(1-t)+w2[i]*t)*(.5+.55*q)) for i in range(3)];daun(d,x,y,a+random.gauss(0,.8),pj*S*random.uniform(.7,1.2),lb*S,c)
    return im.resize((w,w),Image.LANCZOS)
def pelepah(w,h):
    random.seed(4);im=kanvas(w,h);d=ImageDraw.Draw(im);cx=w*S/2
    for q in range(1,2):
        for i in range(44):
            t=i/43;y=(h*.985-h*.95*t)*S;l=w*S*.49*math.sin(math.pi*min(1,.14+t*.86))**.7*random.uniform(.9,1.04)
            for s in(-1,1):
                a=(-.28-.75*t+random.gauss(0,.06));c=np.array([92,128,44])*random.uniform(.6,1.1)*(1.0 if q else .7)
                x2,y2=cx+s*math.cos(a)*l,y+math.sin(a)*l*.9; d.polygon([(cx,y-2*S),(cx+s*l*.4,y+math.sin(a)*l*.36-2.6*S),(x2,y2),(cx+s*l*.4,y+math.sin(a)*l*.36+2.2*S),(cx,y+2*S)],tuple(int(z) for z in c)+(255,))
    d.line((cx,h*S,cx,h*.03*S),(150,146,82,255),4*S);return im.resize((w,h),Image.LANCZOS)
def pisang(w,h):
    random.seed(5);im=kanvas(w,h);d=ImageDraw.Draw(im);cx=w*S/2;L=[];R=[]
    for i in range(80):
        t=i/79;y=h*S*(.98-.95*t);l=w*S*.42*math.sin(math.pi*(.1+.88*t))**.6
        for s,P in((-1,L),(1,R)): P.append((cx+s*l*(1 if random.random()>.12 else .55),y-l*.15))
    d.polygon([(cx,h*S*.99)]+L+R[::-1],(104,146,52,255))
    for i in range(130):
        y=h*S*(.98-.94*i/129);s=1 if i%2 else -1;k=random.uniform(-16,16);d.line((cx,y,cx+s*w*S*.45,y-w*S*.12),(int(98+k),int(140+k),int(48+k),255),S)
    a=Image.new('L',im.size,0);ImageDraw.Draw(a).polygon([(cx,h*S*.99)]+L+R[::-1],255);im.putalpha(a);d=ImageDraw.Draw(im);d.line((cx,h*S,cx,h*S*.04),(186,196,110,255),5*S);return im.resize((w,h),Image.LANCZOS)
at=Image.new('RGBA',(1024,1024),(0,0,0,0))
at.paste(gerombol(512,230,64,12,(74,104,36),(126,150,56),1),(0,0));at.paste(gerombol(512,300,46,9,(66,98,40),(120,142,60),2),(512,0));at.paste(pelepah(512,512),(0,512));at.paste(pisang(512,512),(512,512))
x=np.asarray(at).astype(float);m=x[...,3]>90 # warna diperlebar ke luar tepi supaya tidak ada garis hitam
i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);x[...,:3]=x[...,:3][i[0],i[1]];simpan(x,'daun.webp',86)
# --- helai rumput 1x: rumpun transparan
random.seed(9);w=256;im=kanvas(w,w);d=ImageDraw.Draw(im)
# --- awan kumulus: volume bola bergerigi, cahaya matahari dihitung menembus volume
def awan(seed,W=512,H=256,D=128):
    r=np.random.default_rng(seed);z,y,x=np.mgrid[:D//2,:H//2,:W//2].astype('f4');dens=np.full(x.shape,-9.,'f4');cx,cy,cz=W/4,H/2*.74,D/4
    for i in range(70):
        t=r.normal(0,.36);px=cx+np.clip(t,-.8,.8)*W/4*.86;tg=max(0,1-abs(t)*1.15);rr=r.uniform(7,13)+tg*13*r.random();py=cy-r.random()**1.1*tg*H/2*.46;pz=cz+r.normal(0,5)
        dens=np.maximum(dens,1-np.sqrt((x-px)**2+(y-py)**2*1.15+(z-pz)**2)/rr)
    ns=np.zeros_like(dens)
    for s,a in((7,.9),(3.5,.55),(1.7,.32),(.9,.16)):
        q=nd.gaussian_filter(r.standard_normal(dens.shape).astype('f4'),s);ns+=a*q/q.std()
    d=np.clip((dens*1.9+ns*.27-.12-np.clip((y-cy)/5,0,3))*1.7,0,1);d=nd.gaussian_filter(d,.6)
    sun=np.zeros_like(d);acc=np.zeros_like(d[:,0])                 # cahaya dari kiri atas depan
    for j in range(d.shape[1]): acc=np.roll(acc*1.0,(0,1),(0,1))*.985+d[:,j];sun[:,j]=acc
    muka=np.cumsum(d,0);L=np.exp(-sun*.105)*.78+np.exp(-sun*.02)*.22;Tr=np.exp(-(muka-d)*.34);al=1-np.exp(-d*.34)
    A_=1-np.exp(-muka[-1]*.34);C=(L*Tr*al).sum(0)/np.maximum((Tr*al).sum(0),1e-4)
    tinggi=np.clip((cy-np.mgrid[:H//2,:W//2][0])/60,0,1);C=np.clip(C*1.12,0,1)
    rgb=camp((146,164,190),(255,252,244),C)*(.93+.07*tinggi[...,None])
    im=Image.fromarray(np.dstack([rgb,A_*255]).clip(0,255).astype('uint8')).resize((W,H),Image.BICUBIC);return im
at=Image.new('RGBA',(1024,768),(0,0,0,0))
for i in range(6): at.paste(awan(20+i),((i%2)*512,(i//2)*256))
at.save(A+'/awan.webp',quality=88,method=6);print({f:os.path.getsize(A+'/'+f)//1024 for f in os.listdir(A)})
