import json,base64,numpy as np,rasterio,duckdb,math,collections,os
from shapely import from_wkb,STRtree,contains_xy,prepare,points,box
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import transform as stf,unary_union
from pyproj import Transformer
from scipy import ndimage as ndi
from PIL import Image
APP='../app/data/';OUT='out2/';os.makedirs(OUT,exist_ok=True)
T=Transformer.from_crs(4326,32643,always_xy=True);OX,OY=T.transform(72.9130,19.1332)
X0,X1,Z0,Z1=-1880,1400,-1580,1620
b64=lambda a:base64.b64encode(a.tobytes()).decode()
t=json.load(open(APP+'terrain.json'));CH=np.frombuffer(base64.b64decode(t['h']),'<i2').reshape(t['nz'],t['nx'])/50
ele=lambda x,z:ndi.map_coordinates(CH,[(np.asarray(z)-Z0)/10,(np.asarray(x)-X0)/10],order=1,mode='nearest')
# --- satellite colour (surface reflectance, December 2026)
a=np.load('dec.npy').astype('f4');R,G,B,N=np.maximum(a-np.array([20,40,20,0])[:,None,None],1)/10000
rgb=np.stack([R,G,B],-1);K=2.0
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,1)**(1/2.4)-.055)
im=(srgb(np.clip(rgb*K,0,1))*255).astype('u1')
Image.fromarray(im[500:1300,500:1300]).save(OUT+'sat.jpg',quality=86,subsampling=0)
f=ndi.zoom(im.astype('f4'),(.5,.5,1),order=1);Image.fromarray(np.clip(f,0,255).astype('u1')).save(OUT+'far.jpg',quality=80)
ndvi=(N-R)/(N+R+1e-4);ndwi=(G-N)/(G+N+1e-4)
wat=ndi.binary_opening((ndwi>.05)|((N<.035)&(ndvi<.45)),iterations=2);lab,n=ndi.label(wat);sz=ndi.sum(wat,lab,range(1,n+1));wat=np.isin(lab,1+np.nonzero(sz>150)[0])
m=np.zeros((800,800,3),'u1');m[...,0]=np.clip(ndi.gaussian_filter(wat.astype('f4'),.6)[500:1300,500:1300]*255,0,255);m[...,1]=np.clip(ndvi[500:1300,500:1300],0,1)*255
Image.fromarray(m).save(OUT+'mask.png',optimize=True)
Image.fromarray((ndi.zoom(wat.astype('f4'),.5,order=1)*255).clip(0,255).astype('u1')).save(OUT+'farwater.png',optimize=True)
# --- wider terrain
xs=np.concatenate([np.linspace(-9000,X0,72)[:-1],np.linspace(X0,X1,34)[:-1],np.linspace(X1,9000,77)]);zs=np.concatenate([np.linspace(-9000,Z0,75)[:-1],np.linspace(Z0,Z1,33)[:-1],np.linspace(Z1,9000,75)])
XX,ZZ=np.meshgrid(xs,zs);TI=Transformer.from_crs(32643,4326,always_xy=True);lon,lat=TI.transform(XX+OX,-ZZ+OY)
d=rasterio.open('glo30.tif');A=d.read(1);A=ndi.median_filter(A,5);c,r=~d.transform*(lon,lat);H=ndi.map_coordinates(ndi.gaussian_filter(A,1.2),[r-.5,c-.5],order=1,mode='nearest')
nx_,nz_=np.clip(XX,X0,X1),np.clip(ZZ,Z0,Z1);dist=np.hypot(XX-nx_,ZZ-nz_)
lo,la=TI.transform(nx_+OX,-nz_+OY);cc,rr=~d.transform*(lo,la);hb=ndi.map_coordinates(ndi.gaussian_filter(A,1.2),[rr-.5,cc-.5],order=1,mode='nearest')
off=ele(nx_,nz_)-hb;print('dem offset',np.percentile(off,[5,50,95]));w=np.exp(-dist/260)
H=H-1.5+(off+1.5)*w
wi=ndi.map_coordinates(wat.astype('f4'),[(ZZ+9003)/10-.5,(XX+9000)/10-.5],order=1,mode='nearest')
vih=(wi>.5)&(ZZ<Z0)&(XX>-1700)&(XX<1200)&(ZZ>-4600);H=np.where(vih,50.6,H)   # Vihar carries on north of the detailed area
json.dump(dict(x=[round(float(v),1) for v in xs],z=[round(float(v),1) for v in zs],h=b64(np.round(H*20).astype('<i2')),k=K),open(OUT+'far.json','w'));print('far',H.shape,H.min(),H.max())
far=lambda x,z:ndi.map_coordinates(H,[np.interp(z,zs,np.arange(len(zs))),np.interp(x,xs,np.arange(len(xs)))],order=1)
# --- city buildings
import glob
TL=[(lambda q:(q['a'],~rasterio.Affine(*q['t'])))(np.load(f)) for f in sorted(glob.glob('obt2_*.npz'))]
print([(a.shape,i*(OX,OY)) for a,i in TL])
def meas(x,z,W,L):
    for a,i in TL:
        col,row=i*(x+OX,-z+OY)
        if 0<=col<a.shape[2] and 0<=row<a.shape[1]:
            x0,x1=int(col-W/5),int(col+W/5)+1;y0,y1=int(row-L/5),int(row+L/5)+1
            p=a[1][max(0,y0):y1,max(0,x0):x1];pr=a[2][max(0,y0):y1,max(0,x0):x1]
            return float(np.percentile(p[pr>.3],80)) if (pr>.3).sum()>0 else 0
    return 0
D=json.load(open(APP+'buildings.json'));mine=[Polygon(list(zip(b['r'][0][::2],b['r'][0][1::2]))).buffer(0) for b in D];mt=STRtree(mine)
land=json.load(open(APP+'land.json'));camp=unary_union([Polygon(list(zip(c[::2],c[1::2]))).buffer(0) for c in land['campus']]).buffer(12);prepare(camp)
wp=unary_union([Polygon(list(zip(w['r'][0][::2],w['r'][0][1::2]))).buffer(0) for w in land['water']]);prepare(wp)
rows=duckdb.sql("select wkb,height,num_floors,src from 'ov.parquet'").fetchall()
out=[];xyz=0
for wkb,h,fl,src in rows:
    g=from_wkb(bytes(wkb));g=stf(lambda x,y,z=None:(lambda p:(p[0]-OX,-(p[1]-OY)))(T.transform(x,y)),g)
    if g.geom_type=='MultiPolygon':g=max(g.geoms,key=lambda q:q.area)
    A_=g.area
    if A_<22:continue
    c=g.centroid;rd=max(abs(c.x+100),abs(c.y))
    inrect=X0<c.x<X1 and Z0<c.y<Z1
    if inrect and (camp.contains(c) or wp.contains(c) or any(mine[i].intersection(g).area>.15*A_ for i in mt.query(g))):continue
    q=g.minimum_rotated_rectangle.exterior.coords;e1=(q[1][0]-q[0][0],q[1][1]-q[0][1]);e2=(q[2][0]-q[1][0],q[2][1]-q[1][1]);W,L=math.hypot(*e1),math.hypot(*e2);an=math.atan2(e1[1],e1[0])
    s=math.sqrt(A_/(W*L)) if W*L>0 else 1;W*=s;L*=s
    hh=meas(c.x,c.y,W,L)
    hh=h or (fl*3.2 if fl else 0) or (hh if hh>2.5 else 4.)
    if hh>45:hh=45+(hh-45)*.75
    if rd>5200 and hh<14:continue
    if rd>3300 and A_<70 and hh<10:continue
    out.append((c.x,c.y,W,L,an%math.pi,hh))
o_=np.array(out);print('city',len(o_),'in rect',sum((X0<o_[:,0])&(o_[:,0]<X1)&(Z0<o_[:,1])&(o_[:,1]<Z1)),'h pct',np.percentile(o_[:,5],[5,50,90,99,100]))
o_=o_[np.argsort(-o_[:,5])]
buf=np.zeros(len(o_),dtype=[('x','<i2'),('z','<i2'),('w','u1'),('l','u1'),('a','u1'),('h','u1')]);buf['x']=np.clip(o_[:,0]*5,-32000,32000);buf['z']=np.clip(o_[:,1]*5,-32000,32000);buf['w']=np.clip(o_[:,2]*2,2,255);buf['l']=np.clip(o_[:,3]*2,2,255);buf['a']=o_[:,4]/math.pi*255;buf['h']=np.clip(o_[:,5]*2,4,255)
json.dump(dict(n=len(buf),d=b64(buf)),open(OUT+'city.json','w'))
print({f:os.path.getsize(OUT+f)//1024 for f in os.listdir(OUT)})
