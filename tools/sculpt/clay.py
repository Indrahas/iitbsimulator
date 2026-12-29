# Clay: shapes are signed distance functions (negative inside), blended smoothly, then turned into meshes.
import numpy as np, numba as nb
np.seterr(all="ignore") # Accelerate raises false alarms in matmul; results are checked for NaN when packing
from scipy.interpolate import PchipInterpolator
A=lambda *a:np.array(a,float)
def ln(v):return np.sqrt((v*v).sum(-1))
def nz(v):return v/np.maximum(ln(v)[...,None],1e-12)
def step(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def smin(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k):return -smin(-a,-b,k)
def mins(k,*d):
    r=d[0]
    for q in d[1:]:r=smin(r,q,k)
    return r
def sph(P,c,r):return ln(P-A(*c))-r
def rot(rx=0,ry=0,rz=0):
    a,b,c=np.radians([rx,ry,rz]);X=A([1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]);Y=A([np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]);Z=A([np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]);return Z@Y@X
def ell(P,c,r,R=None):
    q=P-A(*c)
    if R is not None:q=q@R
    r=A(*r);k0=ln(q/r);k1=ln(q/(r*r));return np.where(k1>1e-9,k0*(k0-1)/np.maximum(k1,1e-9),-r.min())
def box(P,c,h,r,R=None):
    q=P-A(*c)
    if R is not None:q=q@R
    q=np.abs(q)-(A(*h)-r);return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def cone(P,a,b,ra,rb):
    a,b=A(*a),A(*b);d=b-a;t=np.clip((P-a)@d/(d@d),0,1);return ln(P-a-t[:,None]*d)-(ra+(rb-ra)*t)
def curve(pts,n=6):
    p=A(*pts);s=np.r_[0,np.cumsum(np.maximum(ln(np.diff(p[:,:3],axis=0)),1e-6))];return PchipInterpolator(s,p)(np.linspace(0,s[-1],n*(len(p)-1)+1))
def tube(P,pts,n=5,side=(1,0,0)): # rows x,y,z,r or x,y,z,r_side,r_other ; side = direction the first radius points in
    c=curve(pts,n);c=c if c.shape[1]>4 else np.c_[c,c[:,3]];o=np.full(len(P),1e9);sd=A(*side)
    for a,b in zip(c[:-1],c[1:]):
        d=b[:3]-a[:3];L=ln(d);d=d/L;q=P-a[:3];s=q@d;t=np.clip(s/L,0,1);u=nz(sd-d*(sd@d));w=np.cross(d,u);r=a[3:]+(b[3:]-a[3:])*t[:,None];e=s-t*L
        l=np.c_[q@u,q@w,e];R=np.c_[r,r.min(1)];k0=ln(l/R);k1=ln(l/(R*R));o=np.minimum(o,np.where(k1>1e-9,k0*(k0-1)/np.maximum(k1,1e-9),-R.min(1)))
    return o
def loft(P,rows,ax=1,p=2.,k=.01): # rows along an axis: s, c1, c2, r1, r2 (c1,r1 on x when ax is y or z)
    r=A(*rows);i=[(1,2),(0,2),(0,1)][ax];s=P[:,ax];f=PchipInterpolator(r[:,0],r[:,1:])(np.clip(s,r[0,0],r[-1,0]));q=np.abs(np.c_[P[:,i[0]]-f[:,0],P[:,i[1]]-f[:,1]]);R=f[:,2:]
    if p==2:k0=ln(q/R);k1=ln(q/(R*R));d=np.where(k1>1e-9,k0*(k0-1)/np.maximum(k1,1e-9),-R.min(1))
    else:k0=((q/R)**p).sum(1)**(1/p);d=(k0-1)*R.min(1)
    return smax(smax(d,r[0,0]-s,k),s-r[-1,0],k)
@nb.njit(parallel=True,fastmath=True)
def _noise(x,y,z,s):
    o=np.empty(len(x))
    def h(i,j,k):
        n=(i*374761393+j*668265263+k*2147483647+s*1274126177)&0xffffffff;n=((n^(n>>13))*1274126177)&0xffffffff;return ((n^(n>>16))&0xffff)/32767.5-1
    for q in nb.prange(len(x)):
        i,j,k=int(np.floor(x[q])),int(np.floor(y[q])),int(np.floor(z[q]));a,b,c=x[q]-i,y[q]-j,z[q]-k;a,b,c=a*a*(3-2*a),b*b*(3-2*b),c*c*(3-2*c);v=0.
        for u in range(2):
            for w in range(2):
                for t in range(2):v+=h(i+u,j+w,k+t)*(a if u else 1-a)*(b if w else 1-b)*(c if t else 1-c)
        o[q]=v
    return o
def noise(P,f,s=1):f=A(*f) if np.ndim(f) else A(f,f,f);q=P*f+17.3;return _noise(q[:,0],q[:,1],q[:,2],s)
def folds(P,f,s=1):n=noise(P,f,s)+.5*noise(P,A(*f)*2.1,s+7);return 1-2*np.abs(n) # soft ridges, like cloth
# ---- meshing
def grad(f,p,e):
    n=len(p);Q=np.concatenate([p+A(*o)*e for o in((1,-1,-1),(-1,-1,1),(-1,1,-1),(1,1,1))]);d=f(Q).reshape(4,n);return nz(np.stack([d[0]-d[1]-d[2]+d[3],-d[0]-d[1]+d[2]+d[3],-d[0]+d[1]-d[2]+d[3]],1))
def nets(f,lo,hi,h):
    lo,hi=A(*lo),A(*hi);n=np.ceil((hi-lo)/h).astype(int)+2;K=4;m=n//K+2
    g=np.stack(np.meshgrid(*[np.arange(q)*h*K+lo[i] for i,q in enumerate(m)],indexing='ij'),-1).reshape(-1,3);C=f(g).reshape(m)
    from scipy.ndimage import map_coordinates
    ix=np.stack(np.meshgrid(*[np.arange(q) for q in n],indexing='ij')).reshape(3,-1);c=map_coordinates(C,ix/K,order=1,mode='nearest');near=np.abs(c)<h*4.5;F=c.copy();F[near]=f(ix[:,near].T*h+lo);F=F.reshape(n)
    I=F<0;cs=np.zeros(n-1,int);S=np.zeros((*(n-1),3));W=np.zeros(n-1);O=[(0,0),(0,1),(1,0),(1,1)]
    for ax in range(3):
        o=[i for i in range(3) if i!=ax];a=np.take(F,range(n[ax]-1),ax);b=np.take(F,range(1,n[ax]),ax);x=(a<0)!=(b<0);t=np.where(x,a/np.where(a==b,1,a-b),0)
        for u,v in O:
            sl=[slice(None)]*3;sl[o[0]]=slice(u,n[o[0]]-1+u);sl[o[1]]=slice(v,n[o[1]]-1+v);X=x[tuple(sl)];W+=X;S[...,ax]+=X*t[tuple(sl)];S[...,o[0]]+=X*u;S[...,o[1]]+=X*v
    act=W>0;idx=-np.ones(n-1,int);idx[act]=np.arange(act.sum());G=np.stack(np.nonzero(act),1);V=(G+S[act]/W[act][:,None])*h+lo;T=[]
    for ax in range(3):
        o=[i for i in range(3) if i!=ax];a=np.take(I,range(n[ax]-1),ax);b=np.take(I,range(1,n[ax]),ax);e=np.stack(np.nonzero(a!=b),1);e=e[(e[:,o[0]]>0)&(e[:,o[1]]>0)&(e[:,o[0]]<n[o[0]]-1)&(e[:,o[1]]<n[o[1]]-1)]
        def at(u,v):q=e.copy();q[:,o[0]]-=u;q[:,o[1]]-=v;return idx[tuple(q.T)]
        q=np.stack([at(1,1),at(0,1),at(0,0),at(1,0)],1);fl=a[tuple(e.T)];fl=fl if ax!=1 else ~fl;q=np.where(fl[:,None],q,q[:,::-1]);T.append(q)
    q=np.concatenate(T);d1=ln(V[q[:,0]]-V[q[:,2]]);d2=ln(V[q[:,1]]-V[q[:,3]]);s=d1<=d2;T=np.concatenate([np.where(s[:,None],q[:,[0,1,2]],q[:,[0,1,3]]),np.where(s[:,None],q[:,[0,2,3]],q[:,[1,2,3]])])
    for _ in range(3):V=V-np.clip(f(V),-h,h)[:,None]*.9*grad(f,V,h*.35)
    return V,T
@nb.njit(cache=True)
def _err(Q,v):x,y,z=v;return Q[0]*x*x+2*Q[1]*x*y+2*Q[2]*x*z+2*Q[3]*x+Q[4]*y*y+2*Q[5]*y*z+2*Q[6]*y+Q[7]*z*z+2*Q[8]*z+Q[9]
@nb.njit(cache=True)
def _best(q,a,b):
    d=q[0]*(q[4]*q[7]-q[5]*q[5])-q[1]*(q[1]*q[7]-q[5]*q[2])+q[2]*(q[1]*q[5]-q[4]*q[2]);p=(a+b)/2
    if abs(d)>1e-10:
        v=np.empty(3);v[0]=-(q[3]*(q[4]*q[7]-q[5]*q[5])-q[1]*(q[6]*q[7]-q[5]*q[8])+q[2]*(q[6]*q[5]-q[4]*q[8]))/d;v[1]=-(q[0]*(q[6]*q[7]-q[8]*q[5])-q[3]*(q[1]*q[7]-q[5]*q[2])+q[2]*(q[1]*q[8]-q[6]*q[2]))/d;v[2]=-(q[0]*(q[4]*q[8]-q[5]*q[6])-q[1]*(q[1]*q[8]-q[6]*q[2])+q[3]*(q[1]*q[5]-q[4]*q[2]))/d
        if np.sqrt(((v-p)**2).sum())<np.sqrt(((a-b)**2).sum())*1.2:return max(_err(q,v),0.),v
    e0,e1,e2=_err(q,a),_err(q,b),_err(q,p)
    if e2<=e0 and e2<=e1:return max(e2,0.),p
    return (max(e0,0.),a.copy()) if e0<e1 else (max(e1,0.),b.copy())
@nb.njit(cache=True)
def _simp(V,T,w,target,agg):
    nv,nt=len(V),len(T);Q=np.zeros((nv,10));dead=np.zeros(nt,nb.boolean);N=np.zeros((nt,3));E=np.zeros((nt,3))
    for i in range(nt):
        a,b,c=V[T[i,0]],V[T[i,1]],V[T[i,2]];n=np.cross(b-a,c-a);l=np.sqrt((n**2).sum())
        if l>0:n=n/l
        N[i]=n;d=-(n*a).sum();k=np.array([n[0]*n[0],n[0]*n[1],n[0]*n[2],n[0]*d,n[1]*n[1],n[1]*n[2],n[1]*d,n[2]*n[2],n[2]*d,d*d])
        for j in range(3):Q[T[i,j]]+=k*w[T[i,j]]
    for i in range(nt):
        for j in range(3):a,b=T[i,j],T[i,(j+1)%3];E[i,j]=_best(Q[a]+Q[b],V[a],V[b])[0]
    alive=nt
    for it in range(120):
        if alive<=target:break
        if it%4==0:
            cnt=np.zeros(nv+1,np.int64)
            for i in range(nt):
                if not dead[i]:
                    for j in range(3):cnt[T[i,j]+1]+=1
            st=np.cumsum(cnt);tc=cnt[1:].copy();ts=st[:-1].copy();R=np.zeros((st[-1]*8+1000,2),np.int64);fill=ts.copy()
            for i in range(nt):
                if not dead[i]:
                    for j in range(3):v=T[i,j];R[fill[v],0]=i;R[fill[v],1]=j;fill[v]+=1
            end=st[-1]
        dirty=np.zeros(nt,nb.boolean);thr=1e-9*(it+3)**agg
        for i in range(nt):
            if dead[i] or dirty[i] or min(E[i,0],E[i,1],E[i,2])>thr:continue
            for j in range(3):
                if E[i,j]>=thr:continue
                a,b=T[i,j],T[i,(j+1)%3];p=_best(Q[a]+Q[b],V[a],V[b])[1];bad=False;shared=0
                for v0,v1 in((a,b),(b,a)):
                    for k in range(ts[v0],ts[v0]+tc[v0]):
                        t,s=R[k,0],R[k,1]
                        if dead[t]:continue
                        x,y=T[t,(s+1)%3],T[t,(s+2)%3]
                        if x==v1 or y==v1:shared+=1;continue
                        d1=V[x]-p;d2=V[y]-p;d1=d1/max(np.sqrt((d1**2).sum()),1e-12);d2=d2/max(np.sqrt((d2**2).sum()),1e-12)
                        if abs((d1*d2).sum())>.996:bad=True;break
                        n=np.cross(d1,d2);n=n/max(np.sqrt((n**2).sum()),1e-12)
                        if (n*N[t]).sum()<.35:bad=True;break
                    if bad:break
                if bad or shared!=4 or end+tc[a]+tc[b]>len(R):continue
                V[a]=p;Q[a]=Q[a]+Q[b];s0=end
                for v0,v1 in((a,b),(b,a)):
                    for k in range(ts[v0],ts[v0]+tc[v0]):
                        t,s=R[k,0],R[k,1]
                        if dead[t]:continue
                        if T[t,(s+1)%3]==v1 or T[t,(s+2)%3]==v1:dead[t]=True;alive-=1;continue
                        T[t,s]=a;dirty[t]=True
                        for q in range(3):E[t,q]=_best(Q[T[t,q]]+Q[T[t,(q+1)%3]],V[T[t,q]],V[T[t,(q+1)%3]])[0]
                        R[end,0]=t;R[end,1]=s;end+=1
                ts[a]=s0;tc[a]=end-s0;tc[b]=0;break
            if alive<=target:break
    return V,T,dead
def simplify(V,T,target,w=None):
    if len(T)<=target:return V,T
    w=np.ones(len(V)) if w is None else w;s=8.;v,t,d=_simp(V*s,T.astype(np.int64).copy(),w.astype(float),int(target),7.);t=t[~d];u,i=np.unique(t,return_inverse=True);return v[u]/s,i.reshape(-1,3)
def occl(scene,p,n,s=1.): # how open is the surface here: 1 open, 0 buried
    o=np.zeros(len(p));q=1.
    for h in(.008,.02,.045,.09):h*=s;o+=q*np.maximum(h-scene(p+n*h),0)/h;q*=.7
    return np.clip(1-o/2.0,0,1)
def build(f,lo,hi,h,tris,scene=None,focus=None,scale=1.,eps=.5):
    out=[]
    V,T=nets(f,lo,hi,h)
    for t in(tris if np.ndim(tris) else [tris]):
        w=None if focus is None else focus(V);v,k=simplify(V.copy(),T,t,w)
        for _ in range(2):v=v-np.clip(f(v),-h,h)[:,None]*.8*grad(f,v,h*.3)
        n=grad(f,v,h*eps);fn=np.cross(v[k[:,1]]-v[k[:,0]],v[k[:,2]]-v[k[:,0]])
        if (fn*n[k[:,0]]).sum(1).mean()<0:k=k[:,::-1]
        out.append(dict(p=v,n=n,t=k,ao=occl(scene or f,v,n,scale)))
    return out
