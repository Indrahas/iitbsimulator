import json,base64,numpy as np,math
from pyproj import Transformer
from shapely.geometry import LineString,Point,box,Polygon
from shapely.ops import linemerge
from shapely import contains_xy,prepare,STRtree
from shapely.ops import unary_union
import os
APP='../app/data/';OUT='out2/'
T=Transformer.from_crs(4326,32643,always_xy=True);OX,OY=T.transform(72.9130,19.1332)
L=lambda lo,la:(lambda p:(round(p[0]-OX,1),round(-(p[1]-OY),1)))(T.transform(lo,la))
E=json.load(open('furn.json'))['elements'];P={k:[] for k in('bench','bin','water','cycles','bus','tower','art','tank','station')};lines=[]
BB=box(-5200,-5200,5200,5200)
for e in E:
    t=e.get('tags',{});g=e.get('geometry') or [];c=L(e['lon'],e['lat']) if e['type']=='node' else (L(np.mean([p['lon'] for p in g if p]),np.mean([p['lat'] for p in g if p])) if g else None)
    if not c:continue
    a=t.get('amenity')
    if a=='bench':P['bench'].append(c)
    elif a=='waste_basket':P['bin'].append(c)
    elif a=='drinking_water':P['water'].append(c)
    elif a=='bicycle_parking':P['cycles'].append(c+(int(t.get('capacity','0') or 0) if t.get('capacity','0').isdigit() else 0,))
    elif t.get('highway')=='bus_stop':P['bus'].append(c+(1 if t.get('shelter')=='yes' else 0,t.get('name:en') or t.get('name') or ''))
    elif t.get('power')=='tower':P['tower'].append(c)
    elif t.get('man_made')=='water_tower':P['tank'].append(c)
    elif t.get('railway')=='construction' and t.get('construction')=='stop':P['station'].append(c+(t['name'],))
    elif t.get('tourism')=='artwork' or t.get('historic')=='monument':P['art'].append(c+(t.get('name:en') or t.get('name') or '',))
    if e['type']=='way' and (t.get('power')=='line' or t.get('railway')=='construction' or t.get('man_made')=='pipeline'):
        ln=LineString([L(p['lon'],p['lat']) for p in g if p]).simplify(1).intersection(BB)
        for q in(ln.geoms if hasattr(ln,'geoms') else [ln]):
            if q.length>30:lines.append(dict(k='power' if t.get('power') else 'metro' if t.get('railway') else 'pipe',n=t.get('name',''),p=[round(v,1) for c_ in q.coords for v in c_]))
print({k:len(v) for k,v in P.items()},[(l['k'],l['n'],len(l['p'])//2) for l in lines],P['station'],P['tank'])
P['lines']=lines;json.dump(P,open(OUT+'props.json','w'),ensure_ascii=False,separators=(',',':'))
# ---- species from the WWF-India survey table (urban and vegetated sector counts), grouped into 12 looks
S=['rain','mango','asopalav','copperpod','gulmohar','teak','native','wispy','coconut','toddy','bottle','silkcotton']
U=np.array([433,581+273+94+100+78+131+54+42,888,337+193,263+51,113+69,178+172+116+170+85+107+124+194+146+60+60,119+145+54,283+100,99+16+47,126,90+106],float)
V=np.array([75,16+9+34+28+13,36,4+14,5+6,202,142+80+111+59+95+71+53+8+41+24+21+48+89,25,1,17+4,0.4,33+2],float)
HT=np.array([13,9.5,10,10.5,8.5,11.5,5.2,16,12.5,12.5,9.5,15.5]);SG=np.array([.30,.34,.32,.28,.28,.32,.42,.24,.24,.24,.24,.26])
t=json.load(open('../backup-v1/data/trees.json'));q=np.frombuffer(base64.b64decode(t['d']),'<i2').reshape(-1,3)/10.
rd=json.load(open(APP+'roads.json'));N=rd['nodes'];RL=unary_union([LineString([N[i] for i in w['n']]).buffer(w['w']/2+9) for w in rd['ways'] if w['c'] and w['w']>=4]);prepare(RL)
B=json.load(open(APP+'buildings.json'));BU=unary_union([Polygon(list(zip(b['r'][0][::2],b['r'][0][1::2]))).buffer(45) for b in B]);prepare(BU)
road=contains_xy(RL,q[:,0],q[:,1]);urb=contains_xy(BU,q[:,0],q[:,1])|road
rng=np.random.default_rng(5);h=np.maximum(q[:,2],2.5)
W=np.where(urb[:,None],U/U.sum(),V/V.sum())*np.exp(-.5*((np.log(h)[:,None]-np.log(HT))/SG)**2)/SG
W=W*np.where(road[:,None],np.array([2.6,1,1.6,1.6,1.5,.7,.5,1.1,.9,.7,1.5,1.2]),1)+1e-9
W/=W.sum(1,keepdims=True);sp=(W.cumsum(1)<rng.random(len(q))[:,None]).sum(1).clip(0,11)
ex=[]
def row(x0,z0,x1,z1,step,s,h0,h1,j=.6):
    n=max(1,int(math.hypot(x1-x0,z1-z0)/step))
    for i in range(n+1):ex.append((x0+(x1-x0)*i/n+rng.normal(0,j),z0+(z1-z0)*i/n+rng.normal(0,j),rng.uniform(h0,h1),S.index(s)))
exec(open('rows.py').read()) if os.path.exists('rows.py') else None
print(len(q),'extra',len(ex),{s:int((sp==i).sum()) for i,s in enumerate(S)},'median h',{s:round(float(np.median(h[sp==i])),1) for i,s in enumerate(S)})
A=np.concatenate([np.stack([q[:,0]*10,q[:,1]*10,np.clip(np.round(h*10),25,400)+sp*512],1)]+([np.array([[a*10,b*10,round(c*10)+d*512] for a,b,c,d in ex])] if ex else []))
json.dump(dict(n=len(A),d=base64.b64encode(np.round(A).astype('<i2').tobytes()).decode()),open(OUT+'trees.json','w'))
