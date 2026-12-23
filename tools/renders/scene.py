import bpy, math, json, sys, os
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view as w2c
R=math.radians
def lin(h):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in v)+(1,)
G='#34373B'; CH='#EDEBE6'
_m={}
def mat(hexc,rough=.45,metal=0,coat=0,trans=0,bump=None,emit=0,wood=False,ior=1.45,sheen=0):
    k=(hexc,rough,metal,coat,trans,bump,emit,wood,ior,sheen)
    if k in _m: return _m[k]
    m=bpy.data.materials.new('m'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(hexc); b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    b.inputs['Coat Roughness'].default_value=.08
    b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=ior
    b.inputs['Sheen Weight'].default_value=sheen
    if emit: b.inputs['Emission Color'].default_value=lin(hexc); b.inputs['Emission Strength'].default_value=emit
    if wood:
        tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(9,9,.7)
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.2; n.inputs['Detail'].default_value=8; n.inputs['Distortion'].default_value=.6
        r=nt.nodes.new('ShaderNodeValToRGB'); c=lin(hexc)
        r.color_ramp.elements[0].position=.3; r.color_ramp.elements[0].color=tuple(x*.62 for x in c[:3])+(1,)
        r.color_ramp.elements[1].position=.7; r.color_ramp.elements[1].color=tuple(min(1,x*1.18) for x in c[:3])+(1,)
        L=nt.links.new; L(tc.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],n.inputs['Vector']); L(n.outputs[0],r.inputs[0]); L(r.outputs[0],b.inputs['Base Color'])
    if bump:
        s,st=bump; tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=3
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=st; bp.inputs['Distance'].default_value=.02
        nt.links.new(tc.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    _m[k]=m; return m
OBJS=[]
def add(o,m,smooth=True):
    if m: o.data.materials.append(m)
    if smooth and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    OBJS.append(o); return o
def mesh(v,f,m,smooth=True,loc=(0,0,0),rot=(0,0,0)):
    d=bpy.data.meshes.new('x'); d.from_pydata(v,[],f); d.update(); o=bpy.data.objects.new('x',d); bpy.context.collection.objects.link(o)
    o.location=loc; o.rotation_euler=[R(a) for a in rot]; return add(o,m,smooth)
def catmull(p,n):
    out=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for j in range(n):
            t=j/n; out.append(tuple(.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3) for k in range(len(b))))
    return out+[p[-1]]
def lathe(prof,m,seg=96,smooth=0,flute=None,loc=(0,0,0),rot=(0,0,0),crisp=None):
    if smooth: prof=catmull(prof,smooth)
    v=[];f=[]
    for r,z in prof:
        for i in range(seg):
            a=2*math.pi*i/seg; rr=r
            if flute:
                n,amp=flute; rr=r*(1+amp*(abs(math.cos(n*a/2))-.6))
            v.append((max(rr,0)*math.cos(a),max(rr,0)*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(seg):
            f.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    o=mesh(v,f,m,True,loc,rot)
    if crisp is not None:
        w=o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def bev(o,w,s=4):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=s; b.limit_method='ANGLE'; b.angle_limit=R(35); b.use_clamp_overlap=True
    n=o.modifiers.new('n','WEIGHTED_NORMAL'); n.keep_sharp=False; return o
def box(s,m,r=.05,loc=(0,0,0),rot=(0,0,0),seg=5):
    x,y,z=[a/2 for a in s]; v=[(a,b,c) for a in(-x,x) for b in(-y,y) for c in(-z,z)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    return bev(mesh(v,f,m,True,loc,rot),r,seg)
def cyl(r,h,m,b=.03,loc=(0,0,0),rot=(0,0,0),n=96,r2=None):
    r2=r if r2 is None else r2; v=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),-h/2) for i in range(n)]+[(r2*math.cos(2*math.pi*i/n),r2*math.sin(2*math.pi*i/n),h/2) for i in range(n)]
    f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
    return bev(mesh(v,f,m,True,loc,rot),b)
def tube(pts,r,m,closed=False,radii=None,loc=(0,0,0),rot=(0,0,0),sm=10,sx=1,flat=None):
    if sm and not closed:
        q=[tuple(p)+((radii[i],) if radii else (1,)) for i,p in enumerate(pts)]; q=catmull(q,sm)
    else: q=[tuple(p)+((radii[i],) if radii else (1,)) for i,p in enumerate(pts)]
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.use_fill_caps=True
    s=c.splines.new('POLY'); s.points.add(len(q)-1)
    for i,p in enumerate(q): s.points[i].co=(p[0],p[1],p[2],1); s.points[i].radius=p[3]
    s.use_cyclic_u=closed; s.use_smooth=True
    o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=[R(a) for a in rot]; c.materials.append(m); OBJS.append(o); return o
def ball(r,m,loc,sc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=r,location=loc); o=bpy.context.object; o.scale=sc; return add(o,m)
def torus(R_,r,m,loc,rot=(0,0,0),sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=r,major_segments=96,minor_segments=32,location=loc,rotation=[R(a) for a in rot]); o=bpy.context.object; o.scale=sc; return add(o,m)
def band(path,w,t,m,loc=(0,0,0),rot=(0,0,0),closed=False):
    """ribbon in YZ plane, extruded along X by w with thickness t"""
    n=len(path); v=[];f=[]
    for i,(y,z) in enumerate(path):
        a=path[i-1] if (i or closed) else path[i]; b=path[(i+1)%n] if (i<n-1 or closed) else path[i]
        d=Vector((b[0]-a[0],b[1]-a[1])).normalized(); nx,nz=-d.y,d.x
        for sx,st in((-1,-1),(1,-1),(1,1),(-1,1)): v.append((sx*w/2,y+nx*st*t/2,z+nz*st*t/2))
    for i in range(n if closed else n-1):
        j=(i+1)%n
        for k in range(4): f.append((i*4+k,i*4+(k+1)%4,j*4+(k+1)%4,j*4+k))
    if not closed: f+= [(3,2,1,0),tuple((n-1)*4+k for k in range(4))]
    return bev(mesh(v,f,m,True,loc,rot),t*.3,3)
wood=lambda h:mat(h,.42,wood=True)
def rrect(w,h,t,r,m,loc,b=.02,n=10):
    p=[]
    for cx,cz,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): a=R(a0+90*i/n); p.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    N=len(p); v=[(x,-t/2,z) for x,z in p]+[(x,t/2,z) for x,z in p]
    f=[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]+[tuple(range(N-1,-1,-1)),tuple(range(N,2*N))]
    return bev(mesh(v,f,m,True,loc),b)
isw=lambda h:h in('#C99A62','#6B4630')
steel=lambda:mat('#C9CCCF',.22,1)

# ---- products: stand on z=0, face -Y ----
def lamp(c):
    m=mat(c,.38); cyl(.52,.09,m,.035,(0,0,.045)); cyl(.04,1.6,m,.005,(0,0,.88))
    p=[(.93,1.42),(.92,1.55),(.86,1.75),(.72,1.95),(.5,2.1),(.22,2.17),(.0,2.18)]
    lathe(p,m,smooth=8); lathe([(r*.985,z-.015) for r,z in p],mat('#FFF6E6',.6),smooth=8); torus(.922,.012,m,(0,0,1.42))
    ball(.17,mat('#FFE2AE',.5,emit=9),(0,0,1.68)); cyl(.075,.1,steel(),.02,(0,0,2.22))
def vase(c):
    m=mat(c,.3,coat=.35)
    lathe([(0,.0),(.42,.0),(.5,.05),(.68,.45),(.74,.85),(.62,1.3),(.4,1.62),(.33,1.8),(.4,2.0),(.42,2.03),(.37,2.02),(.28,1.8),(.3,1.6)],m,seg=360,smooth=8,flute=(24,.085))
def stool(c):
    m=wood(c) if isw(c) else mat(c,.35,coat=.2); cyl(.8,.15,m,.06,(0,0,1.83))
    for i in range(4):
        a=R(45+90*i); tube([(.5*math.cos(a),.5*math.sin(a),1.77),(.74*math.cos(a),.74*math.sin(a),.0)],.062,m,sm=0)
    tube([(.62*math.cos(R(45+90*i)),.62*math.sin(R(45+90*i)),.75) for i in range(4)],.036,m,closed=True)
def clock(c):
    m=mat(c,.35); z=1.02; cyl(.98,.42,m,.06,(0,0,z),(90,0,0)); cyl(.89,.02,mat('#FBFBF9',.6),.004,(0,-.212,z),(90,0,0))
    k=mat('#1B1C1E',.5)
    for i in range(12):
        a=R(30*i); L=.15 if i%3==0 else .08; r=.8-L/2
        box((.035 if i%3==0 else .02,.012,L),k,.003,(r*math.sin(a),-.23,z+r*math.cos(a)),(0,30*i,0))
    for ang,L,w in((305,.44,.055),(54,.64,.038)):
        a=R(ang); box((w,.012,L),k,.004,(L*.42*math.sin(a),-.245,z+L*.42*math.cos(a)),(0,ang,0))
    a=R(180); box((.014,.01,.7),mat('#D8432B',.4),.002,(.25*math.sin(a),-.26,z+.25*math.cos(a)),(0,180,0)); cyl(.05,.03,k,.008,(0,-.262,z),(90,0,0))
    for x in(-.5,.5): cyl(.05,.2,m,.01,(x,0,.1),(0,-25 if x>0 else 25,0))
def kettle(c):
    m=mat(c,.28,coat=.3); w=wood('#C99A62')
    lathe([(0,0),(.7,0),(.76,.04),(.77,.1),(.7,.6),(.56,1.02),(.5,1.1),(.47,1.12),(0,1.12)],m,smooth=6)
    lathe([(.46,1.12),(.46,1.16),(.3,1.21),(0,1.23)],m,smooth=5); cyl(.05,.08,steel(),.01,(0,0,1.26)); ball(.1,w,(0,0,1.36))
    tube([(.62,0,.28),(.95,0,.34),(1.08,0,.62),(1.12,0,.98),(1.28,0,1.24),(1.46,0,1.27)],.075,m,radii=[1.5,1.15,.95,.85,.75,.65])
    tube([(-.52,0,1.02),(-.85,0,1.16),(-1.14,0,1.08)],.05,m); tube([(-1.12,0,1.09),(-1.22,0,.8),(-1.16,0,.42)],.085,w,radii=[1,1.1,.9])
def mug(c):
    m=mat(c,.28,coat=.35)
    lathe([(0,0),(.55,0),(.64,.03),(.68,.12),(.69,.6),(.69,1.28),(.68,1.32),(.65,1.33),(.61,1.3),(.6,.8),(.59,.2),(.5,.12),(0,.12)],m,smooth=6)
    tube([(.66,0,1.08),(.92,0,1.1),(1.13,0,.9),(1.13,0,.55),(.92,0,.33),(.66,0,.32)],.095,m)
    lathe([(.6,1.08),(0,1.08)],mat('#3A2114',.08))
def board(c):
    m=wood(c); o=rrect(1.55,2.1,.12,.16,m,(0,0,1.045),.03); o.rotation_euler=(R(-9),0,0); 
    t=rrect(.5,.7,.118,.14,m,(0,.195,2.27),.03); t.rotation_euler=(R(-9),0,0)
    bpy.ops.mesh.primitive_cylinder_add(radius=.1,depth=1,location=(0,.22,2.42),rotation=(R(90),0,0)); k=bpy.context.object; k.hide_render=True
    b=t.modifiers.new('x','BOOLEAN'); b.object=k; b.solver='EXACT'
def mill(c):
    m=wood(c) if isw(c) else mat(c,.3,coat=.4)
    lathe([(0,0),(.4,0),(.43,.05),(.42,.2),(.3,.5),(.25,.85),(.3,1.2),(.36,1.36),(.36,1.42),(.33,1.45),(0,1.45)],m,smooth=7)
    cyl(.32,.03,steel(),.005,(0,0,1.465)); lathe([(.33,1.48),(.37,1.53),(.38,1.7),(.3,1.93),(.12,2.03),(0,2.04)],m,smooth=7); ball(.085,steel(),(0,0,2.1))
def headphones(c):
    m=mat(c,.42); p=mat('#26282B' if c!=G else '#191A1C',.75,bump=(60,.2)); s=steel()
    arc=[(1.0*math.cos(R(a)),0,1.05+1.12*math.sin(R(a))) for a in range(12,169,6)]
    band([(x,z) for x,_,z in arc],.3,.09,m,rot=(0,0,90)); arc2=[(.93*math.cos(R(a)),1.05+1.04*math.sin(R(a))) for a in range(35,146,6)]
    band(arc2,.32,.1,p,rot=(0,0,90))
    for sx in(-1,1):
        box((.05,.12,.55),s,.02,(sx*1.0,0,1.08),(0,sx*4,0))
        o=cyl(.5,.24,m,.09,(sx*.98,0,.62),(0,90,0)); o.scale=(1.2,1,1)
        t=torus(.33,.15,p,(sx*.79,0,.62),(0,90,0),(1.22,1,.75)); d=cyl(.4,.02,mat('#8b8f94',.3,1),.005,(sx*1.105,0,.62),(0,90,0)); d.scale=(1.2,1,1)
def speaker(c):
    f=mat(c,.85,bump=(90,.9),sheen=.3); d=mat('#222427',.5)
    lathe([(0,0),(.5,0),(.58,.03),(.6,.1),(.6,1.5),(.58,1.57),(.5,1.6),(0,1.6)],d,seg=96)
    lathe([(.605,.13),(.612,.16),(.612,1.44),(.605,1.47)],f); cyl(.5,.02,mat(c,.4),.008,(0,0,1.605))
    for x,L in((-.2,1),(.2,1),(.2,0)): box((.14,.03,.01),mat('#F4F4F2',.5),.004,(x,0,1.62),(0,0,0 if L else 90))
    tube([(.6,0,1.35),(.8,-.03,1.32),(.86,-.05,1.05),(.82,-.04,.78),(.6,0,.72)],.04,mat(c,.6))
def watch(c):
    m=mat(c,.6); r,zc=.85,.98
    pts=[(r*.88*math.cos(R(a)),zc+r*1.1*math.sin(R(a))) for a in range(0,360,5)]
    band(pts,.62,.08,m,closed=True)
    al=mat('#3B3E42' if c==G else '#D9DCDF',.25,1)
    rrect(1.04,1.2,.26,.3,al,(0,-.83,zc),.06); rrect(.93,1.09,.03,.25,mat('#050607',.06,coat=1),(0,-.965,zc),.012) ; cyl(.07,.08,al,.02,(.53,-.83,zc+.2),(0,90,0))
    w=mat('#FFFFFF',.5,emit=1.6); y=-.985
    for i in range(12):
        a=R(30*i); box((.022,.004,.07),w,.001,(.34*math.sin(a),y,zc+.34*math.cos(a)),(0,30*i,0))
    for ang,L in((305,.2),(54,.29)): a=R(ang); box((.032,.004,L),w,.001,(L*.5*math.sin(a),y,zc+L*.5*math.cos(a)),(0,ang,0))
    cyl(.03,.006,mat('#7FD6B0',.5,emit=2),.001,(0,y-.003,zc),(90,0,0))
def keyboard(c):
    b=mat(c,.5); k1=mat(c if c!=G else '#4A4E53',.55); k2=mat('#B9BCBF' if c!=G else '#26282B',.55); a=mat('#1F5A46',.5)
    box((3.1,1.22,.2),b,.07,(0,0,.17),(6,0,0)); T=Matrix.Translation((0,0,.17))@Matrix.Rotation(R(6),4,'X')
    rows=[[1]*13+[1.6],[1.4]+[1]*12+[1.2],[1.6]+[1]*11+[2.0],[2.1]+[1]*10+[2.5-.0],[1.2,1.2,1.2,6.4,1.2,1.2,1.2+1.0]]
    for ri,row in enumerate(rows):
        tot=sum(row); u=2.92/tot; x=-1.46; y=.44-ri*.22
        for ki,w in enumerate(row):
            wd=w*u; mt=a if (ri==0 and ki==0) or(ri==2 and ki==len(row)-1) else (k2 if (w>1.05 and w<5) else k1)
            o=box((wd-.025,.195,.11),mt,.03,seg=3); o.matrix_world=T@Matrix.Translation((x+wd/2,y,.155)); x+=wd
def tote(c):
    m=mat(c,.95,bump=(75,1.0),sheen=.4); w,d,h=1.7,.62,1.75
    n=24; ring=[]
    def sq(a,W,D): 
        cs,sn=math.cos(a),math.sin(a); e=.28; return (W/2*math.copysign(abs(cs)**e,cs),D/2*math.copysign(abs(sn)**e,sn))
    v=[];f=[];N=96; lv=[0,.03,.1,.3,.6,.9,1.2,1.5,1.7,h]
    for j,z in enumerate(lv):
        t=z/h; W=w*(.9+.1*t)*(0.96 if j==0 else 1); D=d*(1-.25*t)*(0.92 if j==0 else 1)
        for i in range(N):
            a=2*math.pi*i/N; x,y=sq(a,W,D); y+=.025*math.sin(5*x+3*z)*t*(1 if y>0 else -1)+.03*math.sin(3*x)*t; z2=z-(.035*math.cos(2.2*x)*0 + .03*(1-abs(x)/(w/2))*(j==len(lv)-1)); v.append((x,y,z2))
    for j in range(len(lv)-1):
        for i in range(N): f.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
    f.append(tuple(range(N-1,-1,-1))); o=mesh(v,f,m); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.035; s.offset=-1
    for y in(-.245,.245):
        s=1 if y>0 else -1
        band([(-.42,1.25),(-.42,1.7),(-.4,2.1),(-.3,2.38),(-.12,2.5),(.12,2.5),(.3,2.38),(.4,2.1),(.42,1.7),(.42,1.25)] and [(p[0],p[1]) for p in catmull([(-.42,1.2),(-.42,1.7),(-.39,2.1),(-.25,2.4),(0,2.5),(.25,2.4),(.39,2.1),(.42,1.7),(.42,1.2)],8)],.05,.09,m,(0,y-.0+(.035*s),0),(0,0,90))
def sunglasses(c):
    m=mat(c,.2,coat=.5); L=mat('#20262A',.04,coat=1,trans=.35)
    z=.52
    for sx in(-1,1):
        pts=[(sx*.68+.5*math.cos(R(a)),0,z+.47*math.sin(R(a))) for a in range(0,360,6)]; tube(pts,.06,m,closed=True)
        o=cyl(.47,.03,L,.005,(sx*.68,0,z),(90,0,0)); o.scale=(1.04,.98,1)
        tube([(sx*1.16,.0,z+.2),(sx*1.24,.1,z+.21),(sx*1.25,.8,z+.12),(sx*1.2,1.5,z-.05),(sx*1.12,1.95,z-.44)],.05,m,radii=[1.1,1.1,.9,1,1.2])
    tube([(-.22,0,z+.14),(0,-.03,z+.22),(.22,0,z+.14)],.055,m)
def beanie(c):
    m=mat(c,.95,bump=(45,.8),sheen=.5)
    lathe([(.84,.3),(.86,.7),(.82,1.05),(.68,1.4),(.45,1.62),(.18,1.72),(0,1.73)],m,seg=480,smooth=8,flute=(40,.09))
    lathe([(.78,.0),(.9,.0),(.96,.06),(.97,.35),(.95,.62),(.9,.68),(.82,.66)],m,seg=480,smooth=6,flute=(40,.09))
def wallet(c):
    m=mat(c,.55,bump=(70,.5)); r=(-14,0,0)
    box((1.75,.13,1.25),m,.05,(0,0,.64),r); box((1.75,.05,.86),m,.02,(0,-.13,.43),r); box((1.75,.05,.62),m,.02,(0,-.2,.3),r)
    for i,(h,x) in enumerate((('#F0CF74',.0),('#EDEBE6',.05))): box((1.5,.018,1.0),mat(h,.35),.008,(x,.075+i*.03,.94+i*.12),r)
    st=mat('#E9DCC6',.8)
    for i in range(27): box((.035,.012,.01),st,.002,(-.8+i*.0615,-.232+.0,.58),r)
def handwash(c):
    g=mat(c,.08,trans=.55,coat=.6,ior=1.45); k=mat('#1E1F21',.4)
    lathe([(0,0),(.5,0),(.56,.03),(.58,.1),(.58,1.35),(.54,1.5),(.38,1.62),(.24,1.68),(.23,1.8),(0,1.8)],g,smooth=0); 
    lathe([(.584,.35),(.586,.36),(.586,1.12),(.584,1.13)],mat('#F6F4EF',.7)); 
    cyl(.27,.17,k,.03,(0,0,1.86)); cyl(.07,.22,k,.01,(0,0,2.05)); cyl(.15,.1,k,.03,(0,0,2.18)); tube([(0,0,2.18),(-.3,-.12,2.2),(-.5,-.2,2.16),(-.54,-.22,2.08)],.05,k)
    box((.34,.01,.03),mat('#1E1F21',.6),.002,(0,-.588,.88)); box((.22,.01,.018),mat('#1E1F21',.6),.002,(-.06,-.588,.78))
def cream(c):
    g=mat(c,.25,coat=.6); w=mat('#FAF8F3',.35); s=mat('#F3F2EE',.4)
    lathe([(0,0),(.78,0),(.86,.04),(.88,.12),(.88,.62),(.84,.72),(.72,.76),(.72,.9),(.67,.9),(.67,.7),(0,.7)],g)
    lathe([(.665,.78),(.55,.83),(.4,.86),(.3,.93),(.16,.95),(.08,1.03),(0,1.06)],w,smooth=8)
    cyl(.82,.3,s,.05,(1.12,-.42,.79),(0,-62,-20))
def perfume(c):
    g=mat('#FFFFFF',.02,trans=1,ior=1.45); q=mat(c,.02,trans=.92,ior=1.33)
    box((1.25,.6,1.4),g,.1,(0,0,.7),seg=8); box((1.02,.38,.95),q,.05,(0,0,.64)); cyl(.2,.12,steel(),.02,(0,0,1.46)); box((.52,.52,.52),mat('#1E1F21',.25,coat=.5),.05,(0,0,1.78))
def soap(c):
    for h,z,r in(('#1F5A46',.24,6),('#F3E3C2',.66,-5),('#9DBBD0',1.08,10)): box((1.7,1.05,.4),mat(h,.5,bump=(14,.25)),.12,(0,0,z),(0,0,r),seg=8)
def dumbbell(c):
    m=mat(c,.65,bump=(120,.2)); s=mat('#C9CCCF',.3,1,bump=(150,.8))
    def one(loc,rz,ry=0):
        M=Matrix.Translation(loc)@Matrix.Rotation(R(rz),4,'Z')@Matrix.Rotation(R(ry),4,'Y')
        for sx in(-1,1):
            o=cyl(.46,.56,m,.07,n=6); o.matrix_world=M@Matrix.Translation((sx*.78,0,0))@Matrix.Rotation(R(90),4,'Y')@Matrix.Rotation(R(30),4,'Z')
        o=cyl(.115,1.1,s,.01); o.matrix_world=M@Matrix.Rotation(R(90),4,'Y')
    one((0,.55,.4),14); one((.1,-.65,.4),-16)
def bottle(c):
    m=mat(c,.45,bump=(160,.12)); s=steel()
    lathe([(0,0),(.44,0),(.5,.03),(.52,.1),(.52,1.75),(.48,1.95),(.36,2.1),(.33,2.16),(0,2.16)],m); cyl(.335,.03,s,.005,(0,0,2.18)); cyl(.37,.3,mat('#1E1F21',.5),.05,(0,0,2.35))
    tube([(-.3,0,2.42),(-.32,0,2.7),(-.15,0,2.86),(.15,0,2.86),(.32,0,2.7),(.3,0,2.42)],.05,mat('#1E1F21',.5))
def yogamat(c):
    m=mat(c,.85,bump=(60,.4)); t=.062; pts=[]
    a=1.5; 
    while a<15.2*2*math.pi/2: rr=.05+.0118*a; pts.append((rr*math.cos(a),rr*math.sin(a))); a+=.12
    rr=max(math.hypot(*p) for p in pts); o=band(pts,2.9,t,m,(0,0,rr+t/2)); o.rotation_euler=(0,0,R(-38))
    M=Matrix.Rotation(R(-38),4,'Z'); st=mat('#1E1F21',.8)
    for x in(-.75,.75):
        o=band([((rr+t*.85)*math.cos(R(q)),(rr+t*.85)*math.sin(R(q))) for q in range(0,360,6)],.13,.03,st,closed=True); o.matrix_world=M@Matrix.Translation((x,0,rr+t/2))
def stacker(c):
    w=wood('#D9B27C'); cyl(.85,.16,w,.05,(0,0,.08)); cyl(.1,1.9,w,.02,(0,0,1.05)); z=.16
    for h,Rr,r in(('#2A4BA8',.56,.2),('#1F5A46',.48,.185),('#F0CF74',.4,.17),('#D8432B',.32,.16),('#9DBBD0',.245,.145)): torus(Rr,r,mat(h,.35,coat=.3),(0,0,z+r)); z+=2*r-.01
    ball(.2,mat('#EDEBE6',.35,coat=.3),(0,0,z+.16))
MODELS=dict(lamp=lamp,vase=vase,stool=stool,clock=clock,kettle=kettle,mug=mug,board=board,mill=mill,headphones=headphones,speaker=speaker,watch=watch,keyboard=keyboard,tote=tote,sunglasses=sunglasses,beanie=beanie,wallet=wallet,handwash=handwash,cream=cream,perfume=perfume,soap=soap,dumbbell=dumbbell,bottle=bottle,mat=yogamat,stacker=stacker)
# (azimuth, elevation, fill)
VIEW=dict(lamp=(20,6),vase=(0,10),stool=(22,14),clock=(-24,7),kettle=(18,13),mug=(-28,20),board=(-20,6),mill=(0,10),headphones=(-32,10),speaker=(-28,14),watch=(-32,12),keyboard=(-24,38),tote=(-26,12),sunglasses=(-28,18),beanie=(0,10),wallet=(-24,12),handwash=(-6,8),cream=(-10,24),perfume=(-26,12),soap=(-28,24),dumbbell=(-20,28),bottle=(-14,8),mat=(0,24),stacker=(0,14))
def reset():
    global OBJS
    bpy.ops.wm.read_factory_settings(use_empty=True); OBJS.clear(); _m.clear()
def studio(size,samples,bg='#DCDEDD'):
    s=bpy.context.scene; s.render.engine='CYCLES'; cy=s.cycles; cy.device='CPU'; cy.samples=samples; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03
    cy.max_bounces=8; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=4
    s.render.resolution_x,s.render.resolution_y=size; s.render.threads_mode='AUTO'
    s.view_settings.view_transform='Khronos PBR Neutral'; s.view_settings.look='None'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.96,.98,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.5
    # seamless sweep
    pts=[(-40,0),(9,0)]+[(9+6*math.sin(R(a)),6-6*math.cos(R(a))) for a in range(10,91,10)]+[(15,50)]
    v=[];f=[]
    for y,z in pts: v+=[(-80,y,z),(80,y,z)]
    for i in range(len(pts)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    o=mesh(v,f,mat(bg,.85,emit=.19)); OBJS.remove(o)
def light(loc,target,size,power,col=(1,1,1)):
    d=bpy.data.lights.new('l','AREA'); d.shape='DISK'; d.size=size; d.energy=power; d.color=col; o=bpy.data.objects.new('l',d); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def allverts(objs=None):
    dg=bpy.context.evaluated_depsgraph_get(); out=[]
    for o in (objs or OBJS):
        if o.hide_render: continue
        e=o.evaluated_get(dg); me=e.to_mesh(); st=max(1,len(me.vertices)//400)
        out+=[o.matrix_world@v.co for v in list(me.vertices)[::st]]; e.to_mesh_clear()
    return out
def camera(az,el,lens=85):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o
    d=Vector((math.sin(R(az))*math.cos(R(el)),-math.cos(R(az))*math.cos(R(el)),math.sin(R(el)))); o['d']=d; return o,d
def fit(o,d,vs,fw,fh,zoom=1,cy=.5):
    s=bpy.context.scene; lo=[min(v[i] for v in vs) for i in range(3)]; hi=[max(v[i] for v in vs) for i in range(3)]
    t=Vector([(a+b)/2 for a,b in zip(lo,hi)]); dist=10
    q=(-d).to_track_quat('-Z','Y'); o.rotation_euler=q.to_euler()
    for _ in range(25):
        o.location=t+d*dist; bpy.context.view_layer.update(); p=[w2c(s,o,v) for v in vs]
        x0,x1=min(a.x for a in p),max(a.x for a in p); y0,y1=min(a.y for a in p),max(a.y for a in p)
        dist*=max((x1-x0)/fw,(y1-y0)/fh); m=o.matrix_world.to_3x3(); W=2*dist*math.tan(o.data.angle_x/2); H=2*dist*math.tan(o.data.angle_y/2)
        t=t+m@Vector((((x0+x1)/2-.5)*W,((y0+y1)/2-cy)*H,0))
    if zoom!=1: o.location=t+d*dist/zoom
    return t,dist
# Close-ups that need their own framing: (azimuth, elevation, zoom, aim point)
CLOSE=dict(headphones=(-38,9,2.15,(.62,0,.78)))
def product(model,hexc,out,size=(960,1200),samples=48,detail=False):
    reset(); studio(size,samples); MODELS[model](hexc); bpy.context.view_layer.update()
    vs=allverts(); az,el=VIEW[model]
    S=max(max(v[i] for v in vs)-min(v[i] for v in vs) for i in range(3))
    light((-2.6*S,-1.6*S,3.2*S),(0,0,.4*S),2.2*S,95*S*S,(1,.98,.96)); light((3.2*S,-1.8*S,1.6*S),(0,0,.4*S),2.6*S,22*S*S,(.97,.985,1)); light((.5*S,2.2*S,2.8*S),(0,0,.5*S),1.6*S,34*S*S)
    if detail: az+=34 if az<=0 else -40; el+=14
    zoom=1.75 if detail else 1; close=CLOSE.get(model) if detail else None
    if close: az,el,zoom,aim=close
    o,d=camera(az,el); t,dist=fit(o,d,vs,.78,.62,zoom,.48)
    if close: o.location=Vector(aim)+d*dist/zoom
    s=bpy.context.scene; s.render.image_settings.file_format='PNG'; s.render.filepath=out; bpy.ops.render.render(write_still=True)
