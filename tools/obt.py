import json,os,rasterio,numpy as np
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_TIMEOUT='90',GDAL_HTTP_MAX_RETRY='3')
W,S,E,N=72.8950,19.1185,72.9260,19.1475
b=transform_bounds('EPSG:4326','EPSG:32643',W,S,E,N);print(b)
m=json.load(open('osm/man.json'));hits=[]
for t in m['tilesets']:
    for s in t['sources']:
        a=s['affineTransform'];x0,y1=a['translateX'],a['translateY'];x1=x0+a['scaleX']*s['dimensions']['width'];y0=y1+a['scaleY']*s['dimensions']['height']
        if x0<b[2] and x1>b[0] and y0<b[3] and y1>b[1]: hits.append((s['uris'],x0,y0,x1,y1))
print(hits); print(json.dumps(m.get('bands'))[:600])
for i,(u,*_) in enumerate(hits):
    url='/vsicurl/https://storage.googleapis.com/open-buildings-temporal-data/v1/geotiffs/3b'+u[0]
    with rasterio.open(url) as ds:
        print(ds.crs,ds.res,ds.count,ds.dtypes,ds.descriptions,ds.block_shapes,ds.overviews(1),ds.nodata)
        w=from_bounds(*b,ds.transform).round_offsets().round_lengths().intersection(rasterio.windows.Window(0,0,ds.width,ds.height))
        a=ds.read(window=w); print(a.shape,[np.nanpercentile(x.astype(float),[0,50,90,99,100]) for x in a])
        with rasterio.open(f'osm/obt{i}.tif','w',driver='GTiff',height=a.shape[1],width=a.shape[2],count=a.shape[0],dtype=a.dtype,crs=ds.crs,transform=ds.window_transform(w),compress='deflate',nodata=ds.nodata) as o:o.write(a)
