import rasterio,numpy as np
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds
import os
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_TIMEOUT='60',GDAL_HTTP_MAX_RETRY='3')
W,S,E,N=72.8950,19.1185,72.9260,19.1475
def grab(url,out):
    with rasterio.open(url) as ds:
        b=transform_bounds('EPSG:4326',ds.crs,W,S,E,N)
        w=from_bounds(*b,ds.transform).round_offsets().round_lengths()
        a=ds.read(window=w,boundless=False)
        print(out,ds.crs,ds.res,a.shape,a.dtype,'nodata',ds.nodata,np.nanpercentile(a[0].astype(float),[0,10,50,75,90,99,100]))
        p=dict(driver='GTiff',height=a.shape[1],width=a.shape[2],count=a.shape[0],dtype=a.dtype,crs=ds.crs,transform=ds.window_transform(w),compress='deflate',nodata=ds.nodata)
        with rasterio.open(out,'w',**p) as o:o.write(a)
import sys
for u,o in [('/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/1233003111.tif','osm/chm.tif'),
 ('/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N18E072_Map.tif','osm/wc.tif')]:
    try: grab(u,o)
    except Exception as x: print(o,'ERR',x)
