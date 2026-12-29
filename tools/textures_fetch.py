import json,sys,urllib.request,concurrent.futures as cf,os
N="grass_ground leafy_grass sparse_grass forest_leaves_03 forest_ground_04 red_laterite_soil_stones dirt_floor asphalt_02 asphalt_04 worn_asphalt concrete_pavers interlocking_concrete_pavers square_concrete_pavers patterned_concrete_pavers red_brick_pavers white_plaster_02 painted_plaster_wall worn_plaster_wall concrete_wall_006 concrete_wall_008 grey_roof_01 roof_07 clay_roof_tiles_02 bark_brown_02 bark_willow palm_tree_bark dry_decay_leaves withered_grass".split()
os.makedirs('ph',exist_ok=True)
def g(n):
    try:
        q=urllib.request.Request(f"https://api.polyhaven.com/files/{n}",headers={'User-Agent':'campus-map-hobby/1.0'})
        f=json.load(urllib.request.urlopen(q,timeout=30));o=[]
        for m in('Diffuse','nor_gl','Rough'):
            if m in f:
                u=f[m]['1k']['jpg']['url'];urllib.request.urlretrieve(u,f"ph/{n}_{m}.jpg");o.append(m)
        return n,o
    except Exception as e:return n,str(e)
with cf.ThreadPoolExecutor(6) as p:
    for r in p.map(g,N):print(*r)
