import duckdb,time
t=time.time();c=duckdb.connect();c.execute("install spatial;load spatial;install httpfs;load httpfs;set s3_region='us-west-2';set threads=16;")
c.execute("""copy (select id,height,num_floors,class,subtype,names.primary as name,sources[1].dataset as src,facade_color,roof_shape,roof_color,ST_AsWKB(geometry) as wkb
 from read_parquet('s3://overturemaps-us-west-2/release/2026-12-16.0/theme=buildings/type=building/*',hive_partitioning=1)
 where bbox.xmin>72.865 and bbox.xmax<72.965 and bbox.ymin>19.095 and bbox.ymax<19.175) to 'ov.parquet' (format parquet)""")
print(c.execute("select src,count(*),count(height),count(num_floors) from 'ov.parquet' group by 1").fetchall(),time.time()-t)
