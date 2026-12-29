import pickle,json,base64,sys,os,numpy as np
from human import skel,B
out={}
for f in('human.pkl','beast.pkl'):
    if os.path.exists(f):out.update(pickle.load(open(f,'rb')))
parts={};v0=t0=0;P,N,AO,BI,BW,T,E=[],[],[],[],[],[],[]
for n,d in out.items():
    L=[]
    for r in d['lod']:
        assert np.isfinite(r['p']).all() and np.isfinite(r['n']).all() and np.isfinite(r['w']).all(),n;assert len(r['p'])<65535
        L.append([v0,len(r['p']),t0,len(r['t'])]);v0+=len(r['p']);t0+=len(r['t']);w=np.round(r['w']*255);w[:,0]=255-w[:,1]-w[:,2]
        P.append(np.round(r['p']*1e4).astype('<i2'));N.append(np.round(r['n']*127).astype('i1'));AO.append(np.round(r['ao']*255).astype('u1'));E.append(np.round(r['e']*255).astype('u1'));BI.append(r['b'].astype('u1'));BW.append(w[:,1:].astype('u1'));T.append(r['t'].astype('<u2'))
    parts[n]=dict(i=d['id'],l=L,**({'k':d['kind']} if 'kind' in d else {}))
buf=b''.join(np.concatenate(a).tobytes() for a in(P,T,N,AO,E,BI,BW))
rig={'M':[skel(0)[b].round(4).tolist() for b in B],'F':[skel(1)[b].round(4).tolist() for b in B]}
if os.path.exists('rigs.json'):rig.update(json.load(open('rigs.json')))
o=json.dumps(dict(parts=parts,nv=v0,nt=t0,rig=rig,d=base64.b64encode(buf).decode()),separators=(',',':'));open(sys.argv[1],'w').write(o)
import gzip;print(v0,'verts',t0,'tris',len(o)//1024,'KB, zipped',len(gzip.compress(o.encode()))//1024,'KB')
