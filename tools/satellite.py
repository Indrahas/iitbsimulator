import os,sys,rasterio,numpy as np
from rasterio.windows import from_bounds
from rasterio.warp import transform
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_TIMEOUT='60',GDAL_HTTP_MAX_RETRY='3')
(x,),(y,)=transform('EPSG:4326','EPSG:32643',[72.9130],[19.1332]);print('origin',x,y)
b=(x-9000,y-9000,x+9000,y+9000)
base='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/43/Q/BB/'
name,p=sys.argv[1:]
o=[]
for k in('B04','B03','B02','B08'):
    with rasterio.open('/vsicurl/'+base+p+'/'+k+'.tif') as d:
        w=from_bounds(*b,d.transform).round_offsets().round_lengths();a=d.read(1,window=w,boundless=True,fill_value=0);o.append(a);t=d.window_transform(w);sc=(d.scales,d.offsets,d.nodata)
a=np.stack(o);print(name,a.shape,t[2]-x,t[5]-y,sc,[np.percentile(q,[1,50,99]) for q in a]);np.save(name,a)
