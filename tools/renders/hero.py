import sys,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
from scene import *; import scene
SKU=dict(lamp='dome-table-lamp',vase='fluted-vase',stool='round-stool',clock='desk-clock',kettle='gooseneck-kettle',mug='everyday-mug',headphones='over-ear-headphones',speaker='portable-speaker',tote='canvas-tote',cream='day-cream',perfume='cedar-perfume',dumbbell='hex-dumbbells',bottle='steel-water-bottle',stacker='stacking-rings',beanie='ribbed-beanie')
P,B,CK,SK,T,CO,GR='#1F5A46','#F0CF74','#EDEBE6','#9DBBD0','#D8432B','#2A4BA8','#34373B'
WIDE=dict(size=(2400,1200),fw=.94,fh=.66,cy=.385,plinths=[(-2.35,.25,1.9,.6),(0.05,.35,2.2,1.05),(3.55,.35,1.9,.7),(6.55,.2,2.7,.42)],items=[
('stool',T,-6.35,.2,0,1.08,14),('mug',SK,-6.35,.2,2.06,.46,-20),('tote',B,-4.4,0,0,1.02,-16),('lamp',P,-2.35,.25,.6,1.2,0),('cream',SK,-3.1,-1.7,0,.5,0),
('headphones',CK,.05,.35,1.05,.92,-22),('perfume',B,-1.15,-1.7,0,.52,-22),('dumbbell',GR,.75,-1.75,0,.5,-6),('vase',SK,1.95,.1,0,1.12,0),('clock',CO,3.55,.3,.7,.8,-10),('stacker',T,2.95,-1.6,0,.6,0),
('bottle',T,4.85,-.1,0,.92,0),('kettle',GR,6.55,.2,.42,.9,8),('speaker',B,6.0,-1.7,0,.58,-18)])
TALL=dict(size=(1080,1350),fw=.9,fh=.62,cy=.36,plinths=[(-1.5,.3,1.9,.9),(1.55,.4,1.9,.55)],items=[
('lamp',P,-1.5,.3,.9,1.1,0),('clock',CO,1.55,.35,.55,.85,-10),('tote',B,.15,.1,0,.95,-14),('headphones',CK,-1.75,-1.5,0,.62,-24),('bottle',T,2.4,-1.35,0,.62,0),('stacker',T,1.25,-1.75,0,.55,0),('cream',SK,.0,-1.9,0,.42,0)])
def go(C,out,js,scale=1,samples=96):
    reset(); w,h=int(C['size'][0]*scale),int(C['size'][1]*scale); studio((w,h),samples); groups=[]
    for x,y,ww,hh in C['plinths']: box((ww,1.7,hh),mat('#F4F5F5',.7),.03,(x,y,hh/2))
    pl=list(scene.OBJS)
    for m,c,x,y,z,sc,rz in C['items']:
        n=len(scene.OBJS); MODELS[m](c); objs=scene.OBJS[n:]; e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=(x,y,z); e.scale=(sc,)*3; e.rotation_euler=(0,0,R(rz))
        for o in objs+([k for k in bpy.data.objects if k.hide_render and not k.parent]): o.parent=e
        groups.append((m,c,objs))
    bpy.context.view_layer.update(); S=max(abs(i[2]) for i in C['items'])
    light((-S*1.1,-7,9),(0,0,1),7,210*S,(1,.98,.96)); light((S*1.3,-6,5),(0,0,1),7,60*S,(.97,.985,1)); light((0,5,9),(0,0,1.5),6,90*S)
    vs=allverts(); o,d=camera(0,8,70); fit(o,d,vs,C['fw'],C['fh'],1,C['cy']); bpy.context.view_layer.update()
    s=bpy.context.scene; hs=[]
    for m,c,objs in groups:
        p=[w2c(s,o,v) for v in allverts(objs)]; x0,x1=min(a.x for a in p),max(a.x for a in p); y0,y1=min(a.y for a in p),max(a.y for a in p)
        hs.append(dict(slug=SKU[m],hex=c,x=round(x0*100,2),y=round((1-y1)*100,2),w=round((x1-x0)*100,2),h=round((y1-y0)*100,2),depth=round(min((v-o.location).length for v in allverts(objs)),2)))
    json.dump(hs,open(js,'w'),indent=1); s.render.filepath=out; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    from PIL import Image
    for C,n in((WIDE,'wide'),(TALL,'tall')):
        go(C,f'/tmp/{n}.png',ROOT/f'src/data/hero-{n}.json',1,40)
        im=Image.open(f'/tmp/{n}.png').convert('RGB'); im.save(ROOT/f'public/hero/{n}.webp',quality=86,method=6)
        if n=='wide': im.crop((57,0,2343,1200)).resize((1200,630)).save(ROOT/'public/hero/og.jpg',quality=86)
