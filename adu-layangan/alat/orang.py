# python3 alat/orang.py : tubuh pemain untuk dilihat orang lain. Medan jarak halus -> kubus berbaris -> GLB bertulang.
import numpy as np, json, struct, os
from skimage import measure
import fast_simplification
J={'pinggul':(None,(0,.93,0)),'perut':('pinggul',(0,1.05,-.005)),'dada':('perut',(0,1.24,-.01)),'leher':('dada',(0,1.44,-.005)),'kepala':('leher',(0,1.525,.005)),
 'lenganKi':('dada',(-.185,1.385,-.005)),'hastaKi':('lenganKi',(-.215,1.115,-.01)),'tanganKi':('hastaKi',(-.23,.87,.015)),'lenganKa':('dada',(.185,1.385,-.005)),'hastaKa':('lenganKa',(.215,1.115,-.01)),'tanganKa':('hastaKa',(.23,.87,.015)),
 'pahaKi':('pinggul',(-.092,.9,0)),'betisKi':('pahaKi',(-.1,.49,.008)),'kakiKi':('betisKi',(-.103,.085,-.02)),'pahaKa':('pinggul',(.092,.9,0)),'betisKa':('pahaKa',(.1,.49,.008)),'kakiKa':('betisKa',(.103,.085,-.02))}
N=list(J);P={k:np.array(v[1]) for k,v in J.items()}   # depan = +z
h=.0115;lo=np.array([-.34,-.02,-.2]);hi=np.array([.34,1.82,.24]);ax=[np.arange(lo[i],hi[i],h) for i in range(3)];X=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype('f4')
def kap(a,b,r1,r2,s=(1,1,1),X=None):
    s=np.array(s);q=X/s;a=np.array(a)/s;b=np.array(b)/s;d=b-a;t=np.clip(((q-a)@d)/max(d@d,1e-9),0,1);return np.linalg.norm(q-a-t[...,None]*d,axis=-1)-(r1+(r2-r1)*t)
def bola(c,r,X): r=np.array(r);q=(X-np.array(c))/r;l=np.linalg.norm(q,axis=-1);return (l-1)*r.min()
def gab(L,k): m=L[0]
def smin(a,b,k): x=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-x)+a*x-k*x*(1-x)
def tubuh(X):
    m=lambda q,s:(np.array(q)*[s,1,1])
    baju=kap((0,1.0,0),(0,1.3,-.008),.118,.128,(1.22,1,.86),X);baju=smin(baju,kap((-.13,1.37,-.01),(.13,1.37,-.01),.068,.068,(1,1,1),X),.07);
    for s in(-1,1):
        baju=smin(baju,kap(m(P['lenganKa'],s),m((.207,1.17,-.01),s),.063,.056,(1,1,1),X),.045)
    baju=np.maximum(baju,-(X[...,1]-.93));baju+=.0022*np.sin(X[...,1]*70+np.sin(X[...,0]*22)*2)*np.clip((1.25-X[...,1])*4,0,1)
    cel=kap((-.05,.97,0),(.05,.97,0),.112,.112,(1.05,1,.92),X)
    for s in(-1,1): cel=smin(cel,kap(m((.092,.9,0),s),m((.1,.44,.006),s),.088,.068,(1,1,1),X),.03)
    cel=np.maximum(cel,.43-X[...,1])
    k=kap((0,1.42,-.005),(0,1.53,.0),.048,.047,(1,1,1),X);k=smin(k,bola((0,1.655,-.002),(.077,.1,.094),X),.03);k=smin(k,bola((0,1.6,.018),(.058,.062,.066),X),.035);k=smin(k,kap((0,1.655,.093),(0,1.628,.106),.009,.0145,(1,1,1),X),.016)
    k=smin(k,kap((-.03,1.683,.078),(.03,1.683,.078),.012,.012,(1,1,1),X),.014);
    for s in(-1,1):
        k=np.minimum(k,smin(k,bola((s*.079,1.645,-.004),(.013,.03,.02),X),.008));k=np.minimum(k,kap(m((.21,1.18,-.01),s),m(P['hastaKa'],s),.043,.039,(1,1,1),X));k=smin(k,kap(m(P['hastaKa'],s),m(P['tanganKa'],s),.04,.026,(1,1,1),X),.02)
        t=np.array([.236,.83,.022]);k=smin(k,bola(m(t,s),(.022,.05,.036),X),.022)
        for i in range(4): a=np.array([.242,.795,.048-.0175*i]);k=smin(k,kap(m(a,s),m(a+[-.012,-.045,.004],s),.0098,.0088,(1,1,1),X),.006);k=smin(k,kap(m(a+[-.012,-.045,.004],s),m(a+[-.036,-.062,.004],s),.0088,.008,(1,1,1),X),.004)
        k=smin(k,kap(m((.225,.84,.05),s),m((.206,.79,.066),s),.0115,.0095,(1,1,1),X),.01)
        k=np.minimum(k,kap(m((.1,.5,.008),s),m((.102,.3,-.012),s),.052,.052,(1,1,1),X));k=smin(k,kap(m((.102,.3,-.012),s),m((.103,.085,-.02),s),.05,.034,(1,1,1),X),.03);k=smin(k,kap(m((.103,.055,-.03),s),m((.112,.038,.1),s),.036,.029,(1.05,1,1),X),.03)
    ram=bola((0,1.678,-.014),(.089,.105,.103),X);ram+=.0035*np.sin(X[...,0]*95+X[...,2]*40)*np.sin(X[...,1]*60);ram=np.maximum(ram,-(X[...,1]-1.6-np.clip((X[...,2]+.02)*1.35,-.05,.125)));ram=np.maximum(ram,-(bola((0,1.64,.1),(.062,.07,.07),X)))
    sol=np.full(X.shape[:-1],9.,'f4')
    for s in(-1,1): sol=np.minimum(sol,np.maximum(kap(m((.103,.018,-.045),s),m((.113,.018,.108),s),.043,.047,(1,1,1),X),np.abs(X[...,1]-.012)-.013));sol=np.minimum(sol,np.maximum(np.abs(kap(m((.103,.05,.035),s),m((.112,.045,.045),s),.043,.043,(1.05,1,1),X))-.004,np.maximum(.02-X[...,1],np.abs(X[...,2]-.045)-.014)))
    return dict(kulit=k,baju=baju,celana=cel,rambut=ram,sandal=sol)
W={'kulit':(.52,.29,.18),'baju':(1,1,1),'celana':(.11,.13,.17),'rambut':(.022,.017,.015),'sandal':(.06,.05,.045)}
F=tubuh(X);V=[];Nn=[];C=[];I=[];of=0;B=[]
# tulang yang boleh memengaruhi tiap titik: jarak ke ruas tulang
anak={}
for k,(p,_) in J.items():
    if p: anak.setdefault(p,[]).append(k)
def ruas(k): 
    if k=='kepala': return [(P[k],np.array([0,1.75,.0]))]
    if k.startswith('tangan'): return [(P[k],P[k]+[0,-.12,.02])]
    if k.startswith('kaki'): return [(P[k],P[k]+[0,-.05,.13])]
    u={'dada':['leher'],'pinggul':['perut']}.get(k,anak.get(k,[]));return [(P[k],P[c]) for c in u]
def bobot(v,bagian):
    D=np.full((len(v),len(N)),9.)
    for j,k in enumerate(N):
        for a,b in ruas(k):
            d=b-a;t=np.clip(((v-a)@d)/(d@d),0,1);D[:,j]=np.minimum(D[:,j],np.linalg.norm(v-a-t[:,None]*d,axis=1))
        if k in('dada','perut','pinggul'): D[:,j]-=.075
        if k.startswith(('lengan','hasta','tangan')) : 
            s=-1 if k.endswith('Ki') else 1;D[:,j]+=np.where(v[:,0]*s<.12,.3,0)
            if bagian=='baju' and not k.startswith('lengan'): D[:,j]+=.5
            if bagian=='celana': D[:,j]+=9          # tangan menggantung di samping paha: tanpa ini kain celana ikut terangkat bersama tangan
            if bagian=='kulit': D[:,j]+=np.where((v[:,1]<.6)|(np.abs(v[:,0])<.165)&(v[:,1]<1.05),9,0)
        if k.startswith(('paha','betis','kaki')): s=-1 if k.endswith('Ki') else 1;D[:,j]+=np.where(v[:,0]*s<0,.3,0)
        if k.startswith(('paha','betis','kaki')) and bagian=='kulit': D[:,j]+=np.where(v[:,1]>.6,9,0)          # kulit di atas lutut yang terlihat hanya tangan, badan, dan kepala
        if k.startswith(('paha','betis','kaki')) and bagian=='baju': D[:,j]+=9
        if bagian in('rambut',): D[:,j]+=0 if k=='kepala' else 9
        if bagian=='sandal': D[:,j]+=0 if k.startswith('kaki') else 9
    D=np.maximum(D,.004);w=1/D**5;ix=np.argsort(-w,1)[:,:4];w=np.take_along_axis(w,ix,1);return ix,w/w.sum(1,keepdims=True)
for b,f in F.items():
    if b=='kulit': f=np.maximum(f,-(np.minimum(F['baju'],F['celana'])+.012))
    v,t,n,_=measure.marching_cubes(f,0,spacing=(h,)*3);v+=lo;v,t=fast_simplification.simplify(v.astype('f4'),t.astype('i4'),{'kulit':.62,'baju':.72,'celana':.78,'rambut':.55,'sandal':.8}[b]);e=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);n=np.zeros_like(v);[np.add.at(n,t[:,i],e) for i in range(3)];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;n=-n if ((n*(v-v.mean(0))).sum()<0) else n
    v=v.astype('f4');c=np.tile(np.array(W[b]),(len(v),1))
    if b=='kulit':
        for s in(-1,1):
            q=np.linalg.norm((v-[s*.031,1.668,.082])/[1,.62,1],axis=1);c[q<.0165]=(.75,.72,.68);c[q<.0095]=(.02,.015,.012);a=(np.abs(v[:,1]-1.69-.12*(np.abs(v[:,0])-.03))<.0065)&(np.abs(v[:,0]-s*.034)<.022)&(v[:,2]>.06);c[a]=(.05,.03,.025)
        m=(np.abs(v[:,1]-1.592)<.0075)&(np.abs(v[:,0])<.026)&(v[:,2]>.06);c[m]=(.36,.13,.1)
    c=c*(.8+.2*np.clip(v[:,1:2]*3-0 if b!='baju' else 1,0,1))
    ix,w=bobot(v,b);lg=np.array([k.startswith(('lengan','hasta','tangan')) for k in N]);assert b!='celana' or (w*lg[ix]).sum(1).max()<.01,'celana tidak boleh ikut tangan'
    V.append(v);Nn.append(n);C.append(c);I.append(t[:,::1]+of);of+=len(v);B.append(bobot(v,b))
V=np.concatenate(V).astype('f4');Nn=np.concatenate(Nn).astype('f4');C=np.concatenate(C).astype('f4');I=np.concatenate(I);Jx=np.concatenate([b[0] for b in B]).astype('u1');Wt=np.concatenate([b[1] for b in B]).astype('f4')
# arah segitiga mengikuti normal
fn=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]);bal=(fn*Nn[I[:,0]]).sum(1)<0;I[bal]=I[bal][:,::-1]
I=I.astype('u2' if len(V)<65536 else 'u4');mask=np.concatenate([np.full(len(b[0]),k=='baju') for k,b in zip(F,B)]).astype('f4')
buf=b'';bv=[];ac=[]
def tambah(a,tipe,ct,t=None,mm=False,norm=False):
    global buf
    while len(buf)%4: buf+=b'\0'
    bv.append({'buffer':0,'byteOffset':len(buf),'byteLength':a.nbytes});buf+=a.tobytes();o={'bufferView':len(bv)-1,'componentType':ct,'count':len(a) if tipe!='SCALAR' else a.size,'type':tipe}
    if mm:o['min']=a.min(0).tolist();o['max']=a.max(0).tolist()
    ac.append(o);return len(ac)-1
at={'POSITION':tambah(V,'VEC3',5126,mm=True),'NORMAL':tambah(Nn,'VEC3',5126),'COLOR_0':tambah(C,'VEC3',5126),'_BAJU':tambah(mask,'SCALAR',5126),'JOINTS_0':tambah(Jx,'VEC4',5121),'WEIGHTS_0':tambah(Wt,'VEC4',5126)}
idx=tambah(I.reshape(-1),'SCALAR',5123 if I.dtype==np.uint16 else 5125);ib=[]
for k in N: m=np.eye(4,dtype='f4');m[3,:3]=-P[k];ib.append(m)
im=tambah(np.array(ib).reshape(-1,16),'MAT4',5126);no=[{'name':k,'translation':(P[k]-(P[p] if p else 0)).tolist(),'children':[N.index(c) for c in anak.get(k,[])]} if anak.get(k) else {'name':k,'translation':(P[k]-(P[p] if p else 0)).tolist()} for k,(p,_) in J.items()]
no.append({'name':'badan','mesh':0,'skin':0});g={'asset':{'version':'2.0','generator':'alat/orang.py'},'scene':0,'scenes':[{'nodes':[0,len(no)-1]}],'nodes':no,'meshes':[{'primitives':[{'attributes':at,'indices':idx}]}],'skins':[{'joints':list(range(len(N))),'inverseBindMatrices':im,'skeleton':0}],'accessors':ac,'bufferViews':bv,'buffers':[{'byteLength':len(buf)}]}
j=json.dumps(g).encode();j+=b' '*(-len(j)%4);buf+=b'\0'*(-len(buf)%4);o=os.path.join(os.path.dirname(__file__),'..','aset','orang.glb');open(o,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(buf))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(buf),0x4E4942)+buf);print(len(V),'titik',len(I),'segitiga',os.path.getsize(o)//1024,'KB')
