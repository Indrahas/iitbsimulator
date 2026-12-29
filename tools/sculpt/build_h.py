import sys,time,json,pickle;from human import *;from multiprocessing import Pool
def scene(f): # the bare body, a little slimmer, so clothes are never buried in it
    k=.9 if f else 1
    return lambda P:np.minimum(np.minimum(torso(P,f,-.004),arm(P,f,-.003)),np.minimum(face(P,f)+.002,tube(mir(P),[(.09 if f else .084,.885,-.004,(.072 if f else .072),.092*k),(.095,.60,.006,.056*k,.062*k),(.094,.34,-.008,.044*k,.050*k),(.094,.075,-.014,.030,.034)],3)))
y_=lambda P:P[:,1]
lb=lambda y0,y1,x=.3,z=.24:((-x,y0,-z),(x,y1,z))
Z={'M':0,'F':1}
def spec():
    S=[]
    for g,f in Z.items():
        S+=[(g+'face',SKIN,'head',f,lambda P,f=f:face(P,f),lb(1.37,1.74,.13,.13),.0044,[5200,1300],wf),(g+'arm',SKIN,'arm',f,lambda P,f=f:limb(P,f),((-.62,.76,-.10),(.62,1.47,.12)),.0052,[4400,1000],lambda V:1+3*(V[:,1]<.95)),
            (g+'feet',SKIN,'foot',f,lambda P,f=f:smax(foot(P,f),P[:,1]-.13,.004),((-.17,-.0,-.12),(.17,.15,.2)),.0045,[2200,400],None),(g+'slip',SHOE,'foot',f,lambda P,f=f:np.minimum(shoe(P,'slip',f),smax(sole(P,'slip',f),-9+0*P[:,1],.001)),((-.17,-.01,-.12),(.17,.08,.21)),.0036,[1500,300],None),(g+'snk',SHOE,'foot',f,lambda P,f=f:shoe(P,'snk',f),((-.17,-.01,-.12),(.17,.13,.21)),.005,[1500,300],None),(g+'snksole',SOLE,'foot',f,lambda P,f=f:sole(P,'snk',f),((-.17,-.01,-.12),(.17,.05,.21)),.005,[500,160],None)]
    S+=[('Mshin',SKIN,'shin',0,lambda P:smax(smax(shin(P),P[:,1]-.60,.004),.10-P[:,1],.004),((-.2,.08,-.12),(.2,.64,.12)),.009,[900,250],None),('Mlea',SHOE,'foot',0,lambda P:shoe(P,'lea'),((-.17,-.01,-.12),(.17,.12,.21)),.005,[1300,280],None),('Mleasole',SOLE,'foot',0,lambda P:sole(P,'lea'),((-.17,-.01,-.12),(.17,.05,.21)),.005,[400,140],None)]
    for k,t in dict(side=1900,wavy=2600,buzz=1000,old=1100).items():S.append(('H'+k,HAIR,'hairhead',0,lambda P,k=k:hair(P,k),((-.13,1.48,-.15),(.13,1.77,.13)),.0050,[t,t//4],None))
    for k,t in dict(long=3000,braid=3200,bun=2000).items():S.append(('H'+k,HAIR,'hair',1,lambda P,k=k:hair(P,k),((-.14,1.05,-.19),(.14,1.77,.13)),.0050,[t,t//4],None))
    for g,f,k,t in(('M',0,'tee',3000),('M',0,'shirt',4200),('M',0,'formal',4200),('M',0,'kurta',4200),('F',1,'ftop',3000),('F',1,'kurti',4400),('F',1,'saree',2200)):S.append((g+k,TOP,'topm' if k in('tee','shirt','formal') else 'top',f,lambda P,f=f,k=k:top(P,f,k),((-.56,.42,-.24),(.56,1.53,.24)),.0078 if f or k=='tee' else .0064,[t,t//4],None if f or k=='tee' else lambda V:1+5*(V[:,1]>1.40)*(np.abs(V[:,0])<.10)))
    for g,f,k,t in(('M',0,'jeans',2400),('M',0,'shorts',1500),('M',0,'pyjama',2200),('F',1,'jeans',2200),('F',1,'leggings',1900),('F',1,'skirt',2800)):S.append((g+k,LEG,'skirt' if k=='skirt' else 'legs',f,lambda P,f=f,k=k:legs(P,f,k),((-.25,.02,-.22),(.25,1.08,.22)),.0085,[t,t//4],None))
    S+=[('Fwaist',SKIN,'waist',1,lambda P:smax(smax(torso(P,1),y_(P)-1.20,.01),.985-y_(P),.01),((-.2,.9,-.15),(.2,1.24,.15)),.010,[500,150],None),('specs',10,'hairhead',0,glasses,((-.09,1.57,-.04),(.09,1.64,.11)),.0017,[1300,420],None),('pack',BAG,'pack',0,pack,((-.19,.96,-.31),(.19,1.47,-.09)),.007,[2000,450],None),*[(n_,STRAP,'strap',f_,lambda P,f_=f_:strap(P,f_),((-.2,1.0,-.2),(.2,1.53,.16)),.0052,[1700,400],None) for n_,f_ in(('strap',1),('Mstrap',0))],('Fdupatta',WRAP,'top',1,lambda P:wrap(P,'dupatta'),((-.27,.70,-.25),(.27,1.50,.23)),.0050,[3400,900],None),('Fpallu',WRAP,'top',1,lambda P:wrap(P,'saree'),((-.27,.58,-.25),(.27,1.50,.23)),.0050,[3400,900],None)]
    return S
SP=spec()
def run(i):
    n,id_,part,f,fn,(lo,hi),h,t,w=SP[i];s=time.time();sc=scene(f);R=build(fn,lo,hi,h,t,lambda P:np.minimum(fn(P),sc(P)) if part not in('strap','top','topm') else fn(P),w,eps=.8 if id_ in(TOP,LEG,HAIR) else .6)
    for r in R:
        r['b'],r['w']=weigh(r['p'],part,f);r['e']=np.clip(hedge(r['p'],n[1:])/.030,0,1) if id_==HAIR else np.ones(len(r['p']))
        if n=='Hlong':r['e']=np.maximum(np.where(r['p'][:,2]<-.005,1,np.maximum(r['e'],step(1.60,1.57,r['p'][:,1]))),step(.056,.066,np.abs(r['p'][:,0])))
        if n in('Hbraid','Hbun'):r['e']=np.where(r['p'][:,2]<-.088,1,r['e'])
    return n,dict(id=id_,f=f,lod=R),time.time()-s
if __name__=='__main__':
    pick=[i for i,s in enumerate(SP) if len(sys.argv)<2 or any(a in s[0] for a in sys.argv[1:])]
    try:out=pickle.load(open('human.pkl','rb'))
    except Exception:out={}
    with Pool(8) as p:
        for n,d,t in p.imap_unordered(run,pick):out[n]=d;print(n,[ (len(r['p']),len(r['t'])) for r in d['lod']],round(t,1),flush=True)
    pickle.dump(out,open('human.pkl','wb'));print('tot',[(sum(len(d['lod'][k]['p']) for d in out.values()),sum(len(d['lod'][k]['t']) for d in out.values())) for k in(0,1)])
