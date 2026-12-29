from PIL import Image
import numpy as np
L=['grass_ground','leafy_grass','forest_leaves_03','red_laterite_soil_stones','concrete_pavers','asphalt_04','asphalt_02','white_plaster_02','clay_roof_tiles_02','bark_brown_02','square_concrete_pavers','dirt_floor']
for k,o,q in(('Diffuse','surf',80),('nor_gl','surfn',82)):
    im=Image.new('RGB',(512,512*len(L)))
    for i,n in enumerate(L):im.paste(Image.open(f'ph/{n}_{k}.jpg').convert('RGB').resize((512,512),Image.LANCZOS),(0,512*i))
    im.save(f'out2/{o}.jpg',quality=q,subsampling=0 if k!='Diffuse' else 2)
