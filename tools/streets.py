"""Gives every campus road its measured width, kerbs, footpaths, markings and fences (see STYLE), and splits long roads where these change.
Widths come from looking at Street View pictures (June 2013 on campus, March 2026 outside), about 10 percent off at worst; entries marked ? are guesses.
usage: streets.py roads_in.json ways_osm.json roads_out.json buildings.json
kerb: 0 none, 1 black and yellow, 2 plain grey. Left and right as seen walking along the way. fence: [kind, metres from the kerb]."""
import json,sys,math
src,osm,out=sys.argv[1:4]
D=json.load(open(src));N=D['nodes'];W=D['ways'];SURF={q[0]:q[6] for q in json.load(open(osm))}
# name: width, marking, kerb L R, footpath L R, fence L R, trees feet painted
STYLE={
 'gate':   dict(w=10, m=2,k=[1,1],p=[2,2],f=[['rubble',3.2],0]),
 'avenue': dict(w=9.2,m=2,k=[1,1],p=[2.1,2.1],f=[['mesh',4.2],0]),
 'acad':   dict(w=7.4,m=5,k=[1,1],p=[2,1.8],q=1,f=[['mesh',4.4],['mesh',4.2]]),
 'mbjn':   dict(w=8.4,m=3,k=[1,1],p=[1.8,1.8],f=[0,['xrail',2.4]]),
 'west':   dict(w=8.5,m=3,k=[1,2],p=[2,0],f=[['mesh',3.8],['link',3]]),
 'h9':     dict(w=8.5,m=4,k=[1,0],p=[2,0],f=[0,0]),
 'h9b':    dict(w=8.5,m=4,k=[1,0],p=[2,0],f=[0,['panel',5]]),
 'end':    dict(w=6.5,m=5,k=[1,0],p=[1.5,0],f=[0,0]),
 'hostel': dict(w=9,  m=3,k=[2,0],p=[2.2,0],q=2,f=[['mesh',3.4],['mesh',3]]),
 'tansa':  dict(w=6,  m=5,k=[2,0],p=[2,0],f=[0,['mesh',1.6]]),
 'pool':   dict(w=9.6,m=4,k=[1,0],p=[2.2,0],f=[0,['mesh',1.5]]),
 'poolN':  dict(w=6,  m=0,k=[1,0],p=[1.5,0],f=[0,0]),                      #?
 'lake':   dict(w=5,  m=0,k=[0,0],p=[0,0],f=[0,0]),
 'lakeS':  dict(w=6,  m=0,k=[1,1],p=[1.5,0],f=[0,0]),
 'lab':    dict(w=5.5,m=0,k=[1,1],p=[1.5,0],f=[0,['hedge',.8]]),           #?
 'vmcc':   dict(w=6.4,m=0,k=[1,1],p=[0,0],f=[['vrail',.45],['vrail',.45]]),
 'kv':     dict(w=11.6,m=4,k=[1,1],p=[2,2],f=[[['hedge',2.7],['mesh',3.5]],['bar',2.6]]),
 'yp':     dict(w=6.5,m=3,k=[1,1],p=[1.5,0],f=[0,0]),                      #?
 'h19':    dict(w=4.5,m=0,k=[2,2],p=[0,0],f=[0,0],s='p'),
 'mbdrive':dict(w=6,  m=0,k=[1,1],p=[0,0],f=[0,['xrail',.7]]),
 'arm':    dict(w=6,  m=0,k=[2,2],p=[1.5,1.5],f=[0,0]),
 'lane':   dict(w=5.5,m=0,k=[1,0],p=[1.5,0],f=[0,0]),                      #?
 'drive':  dict(w=4.6,m=0,k=[0,0],p=[0,0],f=[0,0]),                        #?
}
# way: [style up to the node nearest to (x,z)], ..., last style
PLAN={140:[('gate',285,691),('avenue',247,523),('acad',234,150),('mbjn',178,65),('west',-265,-114),('h9',None,None)],408:[('h9b',-618,-234),('end',None,None)],
 424:[('hostel',None,None)],429:[('tansa',None,None)],374:[('pool',184,-308),('poolN',None,None)],382:[('lake',None,None)],145:[('lakeS',None,None)],378:[('lakeS',None,None)],
 375:[('lab',None,None)],453:[('vmcc',None,None)],454:[('vmcc',None,None)],457:[('kv',517,397),('lane',None,None)],242:[('yp',None,None)],452:[('yp',None,None)],485:[('yp',None,None)],578:[('yp',None,None)],415:[('h19',None,None)],370:[('mbdrive',None,None)],285:[('lakeS',None,None)],262:[('arm',None,None)],278:[('arm',None,None)],286:[('arm',None,None)]}
used=set();new=[]
def length(n):return sum(math.dist(N[a],N[b]) for a,b in zip(n,n[1:]))
def dress(w,st,i):
    q=STYLE[st];used.add(st);r=dict(w);r['w']=q['w'];r['t']=st;s=q.get('s') or {'concrete':'c','paving_stones':'p','paved':'p'}.get(SURF.get(i,'-'))
    if s:r['s']=s
    return r
for i,w in enumerate(W):
    if not w['c'] or w['k'] in('primary','secondary','tertiary','cycleway','path','steps','unclassified'):new.append(w);continue
    if w['k'] in('footway','pedestrian'):
        r=dict(w)
        if 'Infinit' in w['name']:r['w']=4
        elif w['k']=='footway':r['w']=2.4
        s={'concrete':'c'}.get(SURF.get(i,'-'))
        if s:r['s']=s
        new.append(r);continue
    if i in PLAN:
        n=w['n'];at=0
        for st,x,z in PLAN[i]:
            e=len(n)-1 if x is None else min(range(len(n)),key=lambda k:math.dist(N[n[k]],(x,z)))
            q=dict(w);q['n']=n[at:e+1];at=e
            if len(q['n'])>1:new.append(dress(q,st,i))
        continue
    new.append(dress(w,'lane' if length(w['n'])>130 else 'drive',i))
# nothing may be drawn through a building: narrow the road, then drop the footpath, where a wall is closer than the numbers allow
B=json.load(open(sys.argv[4])) if len(sys.argv)>4 else [];B=[b for b in (B if isinstance(B,list) else B['buildings']) if not b.get('roof') and b.get('c')!='roof'];G={}
for b in B:
    r=b['r'][0]
    for i in range(int(min(r[0::2])//25),int(max(r[0::2])//25)+1):
        for j in range(int(min(r[1::2])//25),int(max(r[1::2])//25)+1):G.setdefault((i,j),[]).append(r)
def inside(x,z):
    for r in G.get((int(x//25),int(z//25)),()):
        o=False;m=len(r)
        for i in range(0,m,2):
            a,b,c,d=r[i],r[i+1],r[i-2],r[i-1]
            if (b>z)!=(d>z) and x<(c-a)*(z-b)/(d-b)+a:o=not o
        if o:return True
    return False
def edge(w,h,sd):
    n=t=0
    for a,b in zip(w['n'],w['n'][1:]):
        a,b=N[a],N[b];l=math.dist(a,b) or 1;k=max(1,int(l/2))
        for i in range(k):
            x=a[0]+(b[0]-a[0])*(i+.5)/k;z=a[1]+(b[1]-a[1])*(i+.5)/k;t+=1;n+=inside(x+(b[1]-a[1])/l*h*sd,z-(b[0]-a[0])/l*h*sd)
    return n
tight=[]
for w in new:
    if not w['c'] or 't' not in w:continue
    w0=w['w']
    while w['w']>3.6 and (edge(w,w['w']/2+.3,1) or edge(w,w['w']/2+.3,-1)):w['w']=round(w['w']-.4,1)
    q=STYLE[w['t']]
    if w['w']<w0:tight.append((w['name'],w['t'],w0,w['w']))
    no=[int(p>0 and edge(w,w['w']/2+p+.2,sd)>0) for p,sd in zip(q['p'],(1,-1))]
    if any(no):w['np']=no
print('narrowed',len(tight),[t for t in tight if t[1] not in('drive','lane')])
D['ways']=new;D['styles']={k:v for k,v in STYLE.items() if k in used}
json.dump(D,open(out,'w'),separators=(',',':'),ensure_ascii=False);print(len(W),'->',len(new),{k:sum(1 for w in new if w.get('t')==k) for k in STYLE})
