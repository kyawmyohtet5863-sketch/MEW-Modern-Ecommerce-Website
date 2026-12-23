import sys,json,os,time
from pathlib import Path
from scene import *; from PIL import Image
ROOT=str(Path(__file__).resolve().parents[2])+'/'; OUT=ROOT+'public/products/'; os.makedirs(OUT,exist_ok=True)
P=json.load(open(ROOT+'src/data/products.json')); J=[(p,c,0) for i in range(3) for p in P for c in p['colors'][i:i+1]]; 
J=J[:24]+[(p,p['colors'][0],1) for p in P]+J[24:]
if len(sys.argv)>1: J=[j for j in J if j[0]['model'] in sys.argv[1:]]
for p,c,d in J:
    f=OUT+f"{p['slug']}-{c['id']}{'-detail' if d else ''}.webp"
    if os.path.exists(f) and len(sys.argv)==1: continue
    t=time.time(); product(p['model'],c['hex'],'/tmp/r.png',(800,1000),28,bool(d)); Image.open('/tmp/r.png').convert('RGB').save(f,quality=84,method=5); print('DONE',f.split('/')[-1],round(time.time()-t,1),flush=True)
