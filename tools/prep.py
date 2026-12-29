import json,math,base64,collections,numpy as np,rasterio
from shapely.geometry import Polygon,MultiPolygon,Point,LineString,box
from shapely.ops import polygonize,unary_union
from shapely import affinity,STRtree,contains_xy,prepare
from pyproj import Transformer
from scipy import ndimage as ndi
OUT='out/';import os;os.makedirs(OUT,exist_ok=True)
T=Transformer.from_crs(4326,32643,always_xy=True)
OX,OY=T.transform(72.9130,19.1332)
X0,X1,Z0,Z1=-1880,1400,-1580,1620     # x east, z south
def L(lon,lat):
    x,y=T.transform(lon,lat);return x-OX,-(y-OY)
def pts(g):return [L(p['lon'],p['lat']) for p in g if p]
def geom(e):
    if e['type']=='node':return Point(*L(e['lon'],e['lat']))
    if e['type']=='way':
        c=pts(e['geometry'])
        return Polygon(c).buffer(0) if len(c)>3 and c[0]==c[-1] else LineString(c) if len(c)>1 else None
    o=[LineString(pts(m['geometry'])) for m in e['members'] if m.get('geometry') and m['role']!='inner' and len(m['geometry'])>1]
    i=[LineString(pts(m['geometry'])) for m in e['members'] if m.get('geometry') and m['role']=='inner' and len(m['geometry'])>1]
    if not o:return None
    g=unary_union(list(polygonize(unary_union(o))))
    if i:g=g.difference(unary_union(list(polygonize(unary_union(i)))))
    return g
camp=geom(json.load(open('osm/boundary.json'))['elements'][0]);camp=max(camp.geoms,key=lambda g:g.area) if False else camp
print('campus km2',camp.area/1e6,camp.bounds,[round(g.area) for g in getattr(camp,'geoms',[camp])])
BB=box(X0,Z0,X1,Z1);campb=camp.buffer(25);prepare(campb)
E={}
for e in json.load(open('osm/all.json'))['elements']:E.setdefault((e['type'],e['id']),e)
G={k:geom(e) for k,e in E.items() if e.get('tags')}
G={k:g for k,g in G.items() if g is not None and not g.is_empty}
tg=lambda k:E[k].get('tags') or {}
polys=lambda g:[p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon' and p.area>2]
# ---------- rasters
ds=rasterio.open('osm/obt0.tif');OH=ds.read(2);OP=ds.read(3);otr=ds.transform
def obt(poly):
    b=poly.buffer(-1.2);b=b if not b.is_empty and b.area>12 else poly
    x0,z0,x1,z1=b.bounds
    xs=np.arange(x0,x1,1.0);zs=np.arange(z0,z1,1.0)
    if not len(xs) or not len(zs):return 0,0
    XX,ZZ=np.meshgrid(xs,zs);m=contains_xy(b,XX,ZZ)
    c,r=~otr*(XX[m]+OX,-ZZ[m]+OY);c=c.astype(int);r=r.astype(int)
    ok=(c>=0)&(r>=0)&(c<OH.shape[1])&(r<OH.shape[0]);
    if ok.sum()<4:return 0,0
    h=OH[r[ok],c[ok]];p=OP[r[ok],c[ok]];s=(p>.3)&(h>2)
    return (float(np.percentile(h[s],70)),float(s.mean())) if s.sum()>4 else (0,0)
# ---------- buildings
B=[]
DEF={'dormitory':13,'university':10,'apartments':12,'bungalow':6,'residential':8,'hospital':12,'school':10,'hotel':10,'roof':3.6,'service':5,'garage':5,'construction':20}
for k,g in G.items():
    t=tg(k)
    if 'building' not in t:continue
    for p in polys(g):
        c=p.representative_point()
        if not BB.contains(c):continue
        inn=bool(campb.contains(c))
        p2=p.simplify(.35 if inn else .9)
        if p2.is_empty or p2.area<9:continue
        lv=None
        try:lv=float(t.get('building:levels','').split(';')[0])
        except:pass
        mh,cov=obt(p2);src='est'
        if cov>.25 and mh>=3 and (not lv or mh>=lv*2.3):h=min(mh,lv*(4.4 if lv>=5 else 6.5)) if lv else mh;src='sat'
        elif lv:h=lv*3.4+.8;src='levels'
        else:h=DEF.get(t['building'],7)
        if t['building']=='roof':h=3.6
        B.append(dict(p=p2,h=h,src=src,lv=lv,mh=mh,t=t,inn=inn,id=k,name=t.get('name:en') or t.get('name') or ''))
B.sort(key=lambda b:-b['p'].area);keep=[]
for b in B:
    dup=False
    for a in keep:
        if a['p'].intersects(b['p']):
            i=a['p'].intersection(b['p']).area
            if i>.75*b['p'].area:
                if not a['name']:a['name']=b['name']
                dup=True;break
    if not dup:keep.append(b)
print('buildings',len(B),'->',len(keep),'campus',sum(b['inn'] for b in keep),collections.Counter(b['src'] for b in keep if b['inn']))
v=[(b['lv'],round(b['mh'],1),b['name']) for b in keep if b['inn'] and b['lv'] and b['mh']]
print('levels vs measured m:',v)
B=keep
# ---------- terrain
D=np.load('osm/dem.npz');H=D['H'].copy();H[(H<-20)|(H>260)]=np.nan
bad=np.isnan(H);idx=ndi.distance_transform_edt(bad,return_distances=False,return_indices=True);H=H[tuple(idx)]
H=ndi.median_filter(H,5)
S=10;nx=(X1-X0)//S+1;nz=(Z1-Z0)//S+1
gx=X0+np.arange(nx)*S;gz=Z0+np.arange(nz)*S;XX,ZZ=np.meshgrid(gx,gz)
Ti=Transformer.from_crs(32643,4326,always_xy=True);lon,lat=Ti.transform(XX+OX,-ZZ+OY)
n=2**int(D['z']);px=((lon+180)/360*n-D['x0'])*256;la=np.radians(lat);py=((1-np.log(np.tan(la)+1/np.cos(la))/np.pi)/2*n-D['y0'])*256
h=ndi.map_coordinates(H,[py-.5,px-.5],order=1,mode='nearest');h=ndi.gaussian_filter(h,2.6)
water=[]
for k,g in G.items():
    t=tg(k)
    if t.get('natural')=='water' or t.get('leisure')=='swimming_pool' or t.get('landuse')=='reservoir':
        for p in polys(g):
            q=p.intersection(BB)
            for r in polys(q) if not q.is_empty else []:
                if r.area>40:water.append((r.simplify(1.2),t.get('name:en') or t.get('name') or '',t.get('leisure')=='swimming_pool'))
W=[];big=[w for w in water if w[0].area>4000]
lake=np.zeros(h.shape,bool)
for p,nm,pool in water:
    m=contains_xy(p,XX,ZZ)
    lvl=float(np.percentile(h[m],25)) if m.sum()>3 else float(h[int((p.centroid.y-Z0)/S),int((p.centroid.x-X0)/S)])-(.0)
    W.append([p,nm,pool,lvl]);print('water',nm,round(p.area),'pool' if pool else '',round(lvl,1))
for p,nm,pool,lvl in W:
    if p.area<=4000:continue
    m=contains_xy(p,XX,ZZ);d=ndi.distance_transform_edt(m)*S;o=ndi.distance_transform_edt(~m)*S
    h=np.where(m,lvl-1.0-np.clip(d/40,0,1)*3,h)
    ring=(~m)&(o<150);h=np.where(ring,np.maximum(h,lvl+.7+np.minimum(o,40)*.03),h);lake|=m
def flat(p,pad=6):
    m=contains_xy(p.buffer(pad),XX,ZZ)&~lake
    if m.sum():h[m]=h[m]*.1+np.median(h[m])*.9
areas=[]
AK=[('leisure',{'pitch','park','garden','playground','track','swimming_pool'}),('landuse',{'recreation_ground','grass','forest','meadow','village_green','garages'}),('natural',{'wood','scrub','grassland','wetland','bare_rock','heath','sand'}),('amenity',{'parking'})]
for k,g in G.items():
    t=tg(k)
    if 'building' in t:continue
    for a,vs in AK:
        if t.get(a) in vs:
            for p in polys(g):
                q=p.intersection(BB)
                for r in polys(q) if not q.is_empty else []:
                    kind=t[a]
                    if kind in('pitch','recreation_ground','track'):
                        if r.area<30000:flat(r)
                    areas.append((kind,t.get('sport',''),t.get('name:en') or t.get('name') or '',r.simplify(.4)))
            break
for b in B:
    if b['inn'] and b['p'].area>500:flat(b['p'],4)
h=np.where(lake,h,ndi.gaussian_filter(h,.6))
def ele(x,z):
    return float(ndi.map_coordinates(h,[[(z-Z0)/S],[(x-X0)/S]],order=1,mode='nearest')[0])
print('terrain',h.shape,h.min(),h.max(),'campus',np.percentile(h[contains_xy(camp,XX,ZZ)],[0,5,50,95,100]))
wc=rasterio.open('osm/wc.tif');wa=wc.read(1);c,r=~wc.transform*(lon,lat);cls=wa[np.clip(r.astype(int),0,wa.shape[0]-1),np.clip(c.astype(int),0,wa.shape[1]-1)]
print('landcover',collections.Counter(cls.ravel().tolist()))
# ---------- roads
RW={'motorway':16,'trunk':15,'primary':14,'secondary':10,'tertiary':8,'unclassified':6.5,'residential':6,'service':5,'living_street':5,'pedestrian':4,'footway':2.2,'path':1.6,'steps':2.2,'cycleway':2.4,'track':3}
N={};NL=[];R=[]
for k,e in E.items():
    t=tg(k);hw=t.get('highway','').replace('_link','')
    if k[0]!='way' or hw not in RW or t.get('area')=='yes':continue
    seg=[]
    def fl():
        if len(seg)>1:
            mid=NL[seg[len(seg)//2]];inn=bool(campb.contains(Point(mid[0],mid[1])))
            w=RW[hw]-(1.2 if t.get('service') in('driveway','parking_aisle','alley') else 0)
            if inn or hw not in('footway','path','steps','service'):R.append(dict(n=list(seg),k=hw,w=w,name=t.get('name:en') or t.get('name') or '',c=int(inn),br=int(t.get('bridge','no')!='no')))
        seg.clear()
    for nid,p in zip(e['nodes'],e['geometry']):
        x,z=L(p['lon'],p['lat']) if p else (9e9,0)
        if not(X0<x<X1 and Z0<z<Z1):fl();continue
        if nid not in N:N[nid]=len(NL);NL.append((round(x,1),round(z,1)))
        seg.append(N[nid])
    fl()
print('roads',len(R),'nodes',len(NL),'campus',sum(r['c'] for r in R))
RU=unary_union([LineString([NL[i] for i in r['n']]).buffer(r['w']/2+.3) for r in R])
# ---------- trees
cs=rasterio.open('osm/chm.tif');CH=cs.read(1).astype(np.float32);TM=Transformer.from_crs(3857,32643,always_xy=True)
sm=ndi.gaussian_filter(CH,1.6)
def peaks(size):
    mx=ndi.maximum_filter(sm,size=size);return (sm==mx)&(sm>2.6)
def loc(mask):
    r,c=np.nonzero(mask);X,Y=cs.transform*(c+.5,r+.5);x,y=TM.transform(X,Y);return x-OX,-(y-OY),sm[r,c],r,c
bu=unary_union([b['p'].buffer(1.6 if b['inn'] else 3) for b in B]);wu=unary_union([w[0].buffer(-6) for w in W]+[w[0] for w in W if w[2]]);
pu=unary_union([a[3] for a in areas if a[0] in('pitch','track') and a[3].is_valid])
for g in(bu,wu,pu,RU):prepare(g)
def filt(t):
    x,z,hh,r,c=t;m=(x>X0+4)&(x<X1-4)&(z>Z0+4)&(z<Z1-4)
    for g in(bu,wu,pu,RU):m&=~contains_xy(g,x,z)
    oc,orr=~otr*(x+OX,-z+OY);oc=np.clip(oc.astype(int),0,OH.shape[1]-1);orr=np.clip(orr.astype(int),0,OH.shape[0]-1)
    m&=~((OP[orr,oc]>.5)&(OH[orr,oc]>5));return [a[m] for a in(x,z,hh)]
hm=ndi.maximum_filter(ndi.gaussian_filter(CH,.8),5)
def poisson(seed,mask_in,k,add,lim):
    x,z,hh=seed;o=np.argsort(-hh);cell=4.0;grid={};out=[]
    for i in o:
        X,Zz,q=x[i],z[i],hh[i];d=k*q+add;cx,cz=int(X//cell),int(Zz//cell);R_=int(d//cell)+1;ok=True
        for a_ in range(cx-R_,cx+R_+1):
            for b_ in range(cz-R_,cz+R_+1):
                for (u,v) in grid.get((a_,b_),()):
                    if (u-X)**2+(v-Zz)**2<d*d:ok=False;break
                if not ok:break
            if not ok:break
        if ok:grid.setdefault((cx,cz),[]).append((X,Zz));out.append((X,Zz,q))
    return np.array(out)
rng=np.random.default_rng(7)
def cand(n,inside):
    r=rng.uniform(0,CH.shape[0]-1,n);c=rng.uniform(0,CH.shape[1]-1,n);q=hm[r.astype(int),c.astype(int)];m=q>3
    r,c,q=r[m],c[m],q[m];X,Y=cs.transform*(c,r);x,y=TM.transform(X,Y);t=filt((x-OX,-(y-OY),q,r,c));m=contains_xy(campb,t[0],t[1])==inside;return [a[m] for a in t]
pk=filt(loc(peaks(5)));mi=contains_xy(campb,pk[0],pk[1])
jo=lambda a,b:[np.concatenate([u,v]) for u,v in zip(a,b)]
TI=poisson(jo([a[mi] for a in pk],cand(600000,True)),None,.2,3.6,0)
TO=poisson(jo([a[~mi] for a in pk],cand(400000,False)),None,.36,8.5,0)
TR=np.concatenate([TI,TO]);print('trees campus',len(TI),'outside',len(TO),'height pct',np.percentile(TI[:,2],[5,50,95,100]))
# ---------- places
P=[]
def place(kind,nm,x,z,**k):P.append(dict(k=kind,n=nm,x=round(x,1),z=round(z,1),**k))
MAP=[('tourism','artwork','art'),('historic','monument','art'),('tourism','viewpoint','view'),('amenity','cafe','food'),('amenity','restaurant','food'),('amenity','fast_food','food'),('shop','tea','food'),('amenity','ice_cream','food'),('highway','bus_stop','bus'),('amenity','library','library'),('amenity','bank','service'),('amenity','atm','service'),('shop','supermarket','shop'),('shop','convenience','shop'),('shop','stationery','shop'),('shop','copyshop','shop'),('shop','hairdresser','shop'),('shop','chemist','shop'),('leisure','pitch','sport'),('leisure','fitness_centre','sport'),('leisure','swimming_pool','sport'),('leisure','track','sport'),('leisure','bandstand','culture'),('amenity','theatre','culture'),('leisure','playground','park'),('leisure','park','park'),('leisure','garden','park'),('amenity','bench','bench'),('amenity','place_of_worship','temple'),('man_made','water_tower','service'),('place','locality','area'),('barrier','gate','gate')]
for k,g in G.items():
    t=tg(k);c=g.representative_point()
    if not campb.contains(c) or 'building' in t:continue
    for a,b,kd in MAP:
        if t.get(a)==b:place(kd,t.get('name:en') or t.get('name') or '',c.x,c.y,s=t.get('sport',''));break
json.dump(P,open(OUT+'places_raw.json','w'),ensure_ascii=False,indent=0)
b64=lambda a:base64.b64encode(a.tobytes()).decode()
r1=lambda c:[round(v,1) for q in c[:-1] for v in q]
with open(OUT+'buildings_raw.json','w') as f:
    rows=[]
    for b in B:
        p=b['p'];c=p.representative_point();mn=min(ele(x,z) for x,z in p.exterior.coords);md=ele(c.x,c.y)
        rows.append(dict(n=b['name'],t=b['t']['building'],h=round(b['h'],1),src=b['src'],lv=b['lv'],c=int(b['inn']),y=round(md,1),yl=round(mn,1),a=round(p.area),x=round(c.x,1),z=round(c.y,1),r=[r1(p.exterior.coords)]+[r1(i.coords) for i in p.interiors if Polygon(i).area>6]))
    f.write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]')
json.dump(dict(s=S,x0=X0,z0=Z0,nx=int(nx),nz=int(nz),h=b64(np.round(h*50).astype('<i2')),cls=b64(cls.astype('u1'))),open(OUT+'terrain.json','w'))
q=np.stack([np.round(TR[:,0]*10),np.round(TR[:,1]*10),np.round(TR[:,2]*10)],1).astype('<i2');json.dump(dict(n=len(q),d=b64(q)),open(OUT+'trees.json','w'))
json.dump(dict(nodes=NL,ways=R),open(OUT+'roads.json','w'),ensure_ascii=False,separators=(',',':'))
sr=lambda p:[r1(p.exterior.coords)]+[r1(i.coords) for i in p.interiors if Polygon(i).area>30]
json.dump(dict(water=[dict(n=nm,pool=int(pl),y=round(l,1),r=sr(p)) for p,nm,pl,l in W],areas=[dict(k=k,s=s,n=nm,r=sr(p)) for k,s,nm,p in areas],campus=[r1(p.exterior.coords) for p in polys(camp.simplify(1))]),open(OUT+'land.json','w'),ensure_ascii=False,separators=(',',':'))
print({f:os.path.getsize(OUT+f)//1024 for f in os.listdir(OUT)},'KB')
