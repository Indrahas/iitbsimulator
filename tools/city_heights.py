import json,os,rasterio,numpy as np
from rasterio.windows import from_bounds,Window
from rasterio.warp import transform_bounds
from rasterio.enums import Resampling
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_TIMEOUT='90',GDAL_HTTP_MAX_RETRY='3')
b=transform_bounds('EPSG:4326','EPSG:32643',72.865,19.095,72.965,19.175)
m=json.load(open('../osm/man.json'));n=0
for t in m['tilesets']:
    for s in t['sources']:
        a=s['affineTransform'];x0,y1=a['translateX'],a['translateY'];x1=x0+a['scaleX']*s['dimensions']['width'];y0=y1+a['scaleY']*s['dimensions']['height']
        if x0<b[2] and x1>b[0] and y0<b[3] and y1>b[1]:
            with rasterio.open('/vsicurl/https://storage.googleapis.com/open-buildings-temporal-data/v1/geotiffs/3b'+s['uris'][0]) as d:
                w=from_bounds(*b,d.transform).intersection(Window(0,0,d.width,d.height)).round_offsets().round_lengths()
                h,wd=int(w.height)//4,int(w.width)//4
                a=d.read([1,3] if n<0 else None,window=w,out_shape=(d.count,h,wd),resampling=Resampling.average)
                T=d.window_transform(w);T=T*T.scale(w.width/wd,w.height/h);print(s['uris'],d.descriptions,a.shape,T[0],[np.nanpercentile(q,[50,99]) for q in a]);np.savez(f'obt2_{n}',a=a.astype('f4'),t=np.array(T)[:6]);n+=1
