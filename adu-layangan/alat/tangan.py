"""Menghaluskan model tangan dan menyambung lengan bawah jadi satu kulit.
python3 alat/tangan.py asal.glb aset/tangan.glb   (asal = model WebXR Input Profiles, ada di riwayat git)
Tutup pergelangan dipotong, tepinya diteruskan menjadi lengan, lalu semuanya dihaluskan sekali (Loop)."""
import json,struct,sys
from collections import defaultdict
import numpy as np
d=open(sys.argv[1],'rb').read();n=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+n]);bin_=d[28+n:]
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t={5126:'<f4',5123:'<u2',5121:'u1'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    return np.frombuffer(bin_,t,a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
pr=J['meshes'][0]['primitives'][0];A=pr['attributes'];assert acc(A['POSITION']).shape[0]==1360,'asal harus model aslinya'
P0=acc(A['POSITION']).astype(float);jt=acc(A['JOINTS_0']);wt=acc(A['WEIGHTS_0']);I=acc(pr['indices']).reshape(-1,3).astype(int);IB=acc(J['skins'][0]['inverseBindMatrices'])
NB=26;LENGAN=25                                                                  # tulang ke-26: lengan bawah
u,idx,inv=np.unique(np.round(P0,5),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();P=P0[idx];F=inv[I]
W=np.zeros((len(P),NB))
for k in range(4): np.add.at(W,(np.arange(len(P)),jt[idx][:,k]),wt[idx][:,k])
W/=W.sum(1,keepdims=True)
# 1. potong di pergelangan: segitiga yang seluruhnya di atas POT dibuang
POT=.060;F=F[~(P[F][:,:,1]>POT).any(1)]
def tepi(F):
    s=defaultdict(int)
    for a,b,c in F:
        for x,y in((a,b),(b,c),(c,a)): s[(x,y)]+=1
    return {x:y for x,y in s if (y,x) not in s}
t=tepi(F);a0=next(iter(t));L=[a0]
while t[L[-1]]!=a0: L.append(t[L[-1]])
assert len(L)==len(t),'tepi pergelangan harus satu lingkaran';m=len(L)
# 2. teruskan tepi menjadi lengan: dari bentuk pergelangan perlahan menjadi elips lengan
R=P[L];cx,cz=R[:,0].mean(),R[:,2].mean();y0=R[:,1].mean();WR=np.array([.03912608,.05577547,.00915717]);sud=np.unwrap(np.arctan2(R[:,2]-cz,R[:,0]-cx));PANJANG=.34;K=26
arah=np.sign(sud[-1]-sud[0]);rata=sud.mean()+arah*(np.arange(m)-(m-1)/2)*2*np.pi/m
Pn=[P];Wn=[W];lalu=L;Fn=[F];n0=len(P);hl=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
for i in range(1,K+1):
    y=PANJANG*(i/K)**1.35;b=hl(y/.05);q=sud*(1-b)+rata*b;rx=.0212+(.0405-.0212)*(y/PANJANG)**.75;rz=.0272+(.0455-.0272)*(y/PANJANG)**.75      # x model = tebal, z model = lebar
    e=np.c_[WR[0]+np.cos(q)*rx,np.full(m,y0+y),WR[2]+np.sin(q)*rz];r=R+[0,y,0];r[:,1]=R[:,1]*(1-b)+y0*b+y
    p=r*(1-b)+e*b;w=W[L]*(1-hl(y/.03));w[:,0]+=hl(y/.03)
    s=np.arange(m)+n0+(i-1)*m;Pn.append(p);Wn.append(w)
    for j in range(m):
        a,b2=lalu[j],lalu[(j+1)%m];c,d2=s[j],s[(j+1)%m];Fn.append([[b2,a,c],[b2,c,d2]])
    lalu=list(s)
P=np.vstack(Pn);W=np.vstack(Wn);F=np.vstack([np.array(f).reshape(-1,3) for f in Fn]);pk,F=np.unique(F,return_inverse=True);F=F.reshape(-1,3);P=P[pk];W=W[pk]          # buang titik yang tidak terpakai
# tekukan pergelangan dibagi halus: di telapak semua ikut tangan, 5 cm di atasnya semua ikut lengan
f=hl((P[:,1]-(WR[1]-.016))/.050)
W=np.c_[W[:,:25]*(1-f)[:,None],f]
# 3. haluskan sambungan (Laplace di sekitar potongan)
def tetangga(F,n):
    N=[set() for _ in range(n)]
    for a,b,c in F: N[a]|={b,c};N[b]|={a,c};N[c]|={a,b}
    return N
N=tetangga(F,len(P));bobot=np.exp(-((P[:,1]-y0-.004)/.017)**2)
for _ in range(14):
    Q=np.array([P[list(q)].mean(0) if q else P[i] for i,q in enumerate(N)]);P=P+(Q-P)*(.55*bobot)[:,None]
# 4. Loop: setiap segitiga menjadi empat
def loop(P,W,F):
    X=np.c_[P,W];n=len(X);E={};op=defaultdict(list)
    for a,b,c in F:
        for x,y,z in((a,b,c),(b,c,a),(c,a,b)):
            e=(min(x,y),max(x,y));E.setdefault(e,n+len(E));op[e].append(z)
    B=[[] for _ in range(n)];N=tetangga(F,n);Y=np.zeros((n+len(E),X.shape[1]))
    for e,i in E.items():
        o=op[e]
        if len(o)==2: Y[i]=.375*(X[e[0]]+X[e[1]])+.125*(X[o[0]]+X[o[1]])
        else: Y[i]=.5*(X[e[0]]+X[e[1]]);B[e[0]].append(e[1]);B[e[1]].append(e[0])
    for i in range(n):
        if B[i]: Y[i]=.75*X[i]+.125*X[B[i]].sum(0)
        else: k=len(N[i]);b=(.625-(.375+.25*np.cos(2*np.pi/k))**2)/k;Y[i]=(1-k*b)*X[i]+b*X[list(N[i])].sum(0)
    g=lambda x,y:E[(min(x,y),max(x,y))];G=[]
    for a,b,c in F: x,y,z=g(a,b),g(b,c),g(c,a);G+=[[a,x,z],[x,b,y],[z,y,c],[x,y,z]]
    return Y[:,:3],Y[:,3:],np.array(G)
P,W,F=loop(P,W,F)
# normal halus
v=P[F];fn=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0]);Nn=np.zeros_like(P)
for k in range(3): np.add.at(Nn,F[:,k],fn)
Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)
# uv dalam meter mengelilingi tangan: hanya untuk pori halus
q=np.arctan2(P[:,2]-WR[2],P[:,0]-WR[0]);UV=np.c_[np.abs(q)*.03,P[:,1]]*24
o=np.argsort(-W,axis=1)[:,:4];w4=np.take_along_axis(W,o,1);w4/=w4.sum(1,keepdims=True)
ib=np.vstack([IB,IB[0]]).astype('<f4')
node=dict(J['nodes'][0]);node={'name':'lengan','rotation':node['rotation'],'translation':node['translation']}
nd=J['nodes'];nd.append(node);nd[26]['children'].append(27);J['skins'][0]['joints'].append(27)
bl=[(P.astype('<f4'),'VEC3',5126),(Nn.astype('<f4'),'VEC3',5126),(UV.astype('<f4'),'VEC2',5126),(o.astype('u1'),'VEC4',5121),(w4.astype('<f4'),'VEC4',5126),(F.astype('<u2'),'SCALAR',5123),(ib,'MAT4',5126)]
J['accessors']=[];J['bufferViews']=[];out=b''
for i,(x,ty,c) in enumerate(bl):
    y=x.tobytes();J['bufferViews'].append({'buffer':0,'byteOffset':len(out),'byteLength':len(y)});a={'bufferView':i,'componentType':c,'count':x.size if ty=='SCALAR' else len(x),'type':ty}
    if i==0:a|={'min':x.min(0).tolist(),'max':x.max(0).tolist()}
    J['accessors'].append(a);out+=y+b'\0'*(-len(y)%4)
J['buffers']=[{'byteLength':len(out)}];s=json.dumps(J,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
open(sys.argv[2],'wb').write(struct.pack('<III',0x46546C67,2,28+len(s)+len(out))+struct.pack('<II',len(s),0x4E4F534A)+s+struct.pack('<II',len(out),0x4E4942)+out)
t=tepi(F);assert all(P[a][1]>.3 for a in t),'hanya ujung lengan yang boleh terbuka';print('titik',len(P),'segitiga',len(F),'tepi terbuka hanya di ujung lengan:',len(t))
