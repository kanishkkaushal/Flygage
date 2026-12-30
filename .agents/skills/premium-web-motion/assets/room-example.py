"""Example room for scripts/bake.py: a desk by a window at dusk, with a lamp. Copy materials and helpers from here.
Units are metres, Z is up, -Y faces the camera. Groups: desk, props, room, cloth are baked; live (the lamp) and loose (things people
can pick up: mug, dish, stone, pencil) are exported as separate meshes."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix
random.seed(4)
S=None
LIGHTS=['dusk','lamp']; SIZES={'desk':2048,'props':2048}; KEEP_UV=['curtain']; PREVIEWS=[((.15,-1.75,1.28),(.02,.1,1.0),38),((-.05,-.62,1.02),(.24,0,.93),45)]
def reset():
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
    S.render.engine='CYCLES'; S.cycles.device='CPU'; S.view_settings.view_transform='AgX'
    S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True
def mat(name,col,rough=.6,col2=None,kind=None,scale=(1,1,1),bump=0,trans=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=.3
    if kind:
        g=n.new('ShaderNodeNewGeometry'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale; l.new(g.outputs['Position'],mp.inputs['Vector'])
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1; t.inputs['Detail'].default_value=9; t.inputs['Roughness'].default_value=.62; l.new(mp.outputs['Vector'],t.inputs['Vector'])
        if kind=='wood': t.inputs['Distortion'].default_value=.9
        r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.68
        r.color_ramp.elements[0].color=(*col,1); r.color_ramp.elements[1].color=(*(col2 or col),1); l.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0],r.inputs['Fac'])
        out=r.outputs['Color']
        if kind=='wood': # fine pores along the grain
            mp2=n.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value=(scale[0]*3,scale[1]*9,scale[2]*9); l.new(g.outputs['Position'],mp2.inputs['Vector'])
            t2=n.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value=1; t2.inputs['Detail'].default_value=4; l.new(mp2.outputs['Vector'],t2.inputs['Vector'])
            r2=n.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=.38; r2.color_ramp.elements[1].position=.56; r2.color_ramp.elements[0].color=(.62,.62,.62,1); r2.color_ramp.elements[1].color=(1,1,1,1); l.new(t2.outputs[0],r2.inputs['Fac'])
            mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; l.new(out,mx.inputs[6]); l.new(r2.outputs['Color'],mx.inputs[7]); out=mx.outputs[2]
        l.new(out,b.inputs['Base Color'])
        if bump:
            bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.004; l.new(t.outputs[0],bp.inputs['Height']); l.new(bp.outputs['Normal'],b.inputs['Normal'])
    if trans:
        out=n['Material Output']; tr=n.new('ShaderNodeBsdfTranslucent'); tr.inputs['Color'].default_value=(*(col2 or col),1); ms=n.new('ShaderNodeMixShader'); ms.inputs[0].default_value=trans
        l.new(b.outputs[0],ms.inputs[1]); l.new(tr.outputs[0],ms.inputs[2]); l.new(ms.outputs[0],out.inputs['Surface'])
    return m
def add(name,bm,m,group,smooth=False):
    me=bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); S.collection.objects.link(o)
    me.materials.append(m); o['g']=group
    for p in me.polygons: p.use_smooth=smooth
    return o
def box(name,c,s,m,group,bev=.002,rot=0,seg=2):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=s,verts=bm.verts)
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=seg,profile=.6,affect='EDGES')
    bmesh.ops.rotate(bm,cent=(0,0,0),matrix=Matrix.Rotation(rot,3,'Z'),verts=bm.verts); bmesh.ops.translate(bm,vec=c,verts=bm.verts)
    return add(name,bm,m,group,False)
def lathe(name,prof,c,m,group,seg=72,close=False):
    bm=bmesh.new(); rings=[]
    for r,z in prof: rings.append([bm.verts.new((c[0]+r*math.cos(a),c[1]+r*math.sin(a),c[2]+z)) for a in [2*math.pi*i/seg for i in range(seg)]] if r>1e-5 else [bm.verts.new((c[0],c[1],c[2]+z))])
    prs=list(zip(rings,rings[1:]))+([(rings[-1],rings[0])] if close else [])
    for A,B in prs:
        for i in range(seg):
            j=(i+1)%seg
            v=[A[i%len(A)],A[j%len(A)],B[j%len(B)],B[i%len(B)]]; u=[]; [u.append(x) for x in v if x not in u]
            if len(u)>2: bm.faces.new(u)
    return add(name,bm,m,group,True)
def sm(pts,n=10): # catmull-rom through profile points
    P=[Vector((*p,0)) for p in pts]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; o=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n):
            t=k/n; q=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3); o.append((max(q.x,0),q.y))
    o.append((P[-2].x,P[-2].y)); return o
DESK=.74; LAMP=(.27,-.02,DESK)
def build():
    reset()
    plaster=mat('plaster',(.40,.42,.37),.9,(.47,.485,.43),'noise',(5,5,5),.35)
    wood=mat('wood',(.17,.082,.036),.42,(.33,.18,.088),'wood',(1.6,17,17))
    wood2=mat('wood2',(.14,.066,.03),.5,(.26,.14,.068),'wood',(1.6,17,17))
    floor=mat('floor',(.14,.09,.055),.6,(.22,.15,.095),'wood',(12,1.2,12))
    linen=mat('linen',(.60,.57,.49),.95,(.72,.68,.58),'noise',(420,420,60),.1,.38)
    paint=mat('paint',(.62,.62,.57),.5)
    cer=mat('ceramic',(.62,.59,.52),.3,(.72,.69,.62),'noise',(30,30,30)); cerd=mat('ceramicdark',(.045,.07,.075),.28,(.07,.10,.105),'noise',(25,25,25))
    paper=mat('paper',(.76,.73,.65),.9,(.80,.77,.70),'noise',(3,3,900))
    c1=mat('cloth1',(.08,.16,.145),.85,(.10,.19,.17),'noise',(700,700,700)); c2=mat('cloth2',(.55,.40,.16),.85,(.62,.46,.2),'noise',(700,700,700)); c3=mat('cloth3',(.42,.43,.40),.85,(.5,.51,.47),'noise',(700,700,700))
    leaf=mat('leaf',(.085,.13,.06),.55,(.15,.20,.10),'noise',(30,30,30),0,.25); stem=mat('stem',(.12,.08,.045),.8); graph=mat('graphite',(.03,.03,.03),.4); brass=mat('brass',(.45,.30,.12),.3)
    # room shell with a real window opening
    W=.46; wx0,wx1,wz0,wz1=-1.12,-.06,.96,2.16
    for n,x0,x1,z0,z1 in (('wl',-2.6,wx0,0,2.9),('wr',wx1,2.6,0,2.9),('wb',wx0,wx1,0,wz0),('wt',wx0,wx1,wz1,2.9)):
        box(n,((x0+x1)/2,W+.09,(z0+z1)/2),(x1-x0,.18,z1-z0),plaster,'room',0)
    box('floor',(0,-1.6,-.01),(5.2,4.4,.02),floor,'room',0); box('wleft',(-2.61,-1.6,1.45),(.02,4.4,2.9),plaster,'room',0); box('wright',(2.61,-1.6,1.45),(.02,4.4,2.9),plaster,'room',0); box('ceil',(0,-1.6,2.91),(5.2,4.4,.02),paint,'room',0)
    box('skirt',(0,W-.008,.05),(5.2,.016,.1),paint,'room')
    # window
    y=W+.10
    for c,s in (((wx0+.025,y,(wz0+wz1)/2),(.05,.05,wz1-wz0)),((wx1-.025,y,(wz0+wz1)/2),(.05,.05,wz1-wz0)),(((wx0+wx1)/2,y,wz0+.025),(wx1-wx0-.098,.044,.05)),(((wx0+wx1)/2,y,wz1-.025),(wx1-wx0-.098,.044,.05)),(((wx0+wx1)/2,y,(wz0+wz1)/2),(.032,.04,wz1-wz0)),(((wx0+wx1)/2,y,wz0+.62),(wx1-wx0,.036,.028))): box('win',c,s,paint,'room',.004)
    box('sill',((wx0+wx1)/2,W+.035,wz0-.007),(wx1-wx0+.036,.17,.024),paint,'room',.005)
    # curtain
    bm=bmesh.new(); nx,nz=170,26; V=[]
    for k in range(nz+1):
        z=.05+(2.36-.05)*k/nz; g=1-.10*math.sin(math.pi*k/nz)
        V.append([bm.verts.new((.0+(.34*i/nx-.02)*g, W-.055+.024*math.sin(i/nx*math.pi*2*6.5+.5*math.sin(k*.15))+.008*math.sin(i*.31+k*.08), z)) for i in range(nx+1)])
    for k in range(nz):
        for i in range(nx): bm.faces.new((V[k][i],V[k][i+1],V[k+1][i+1],V[k+1][i]))
    uv=bm.loops.layers.uv.new('UVMap'); at={v:(i/nx,k/nz) for k,row in enumerate(V) for i,v in enumerate(row)}
    for f in bm.faces:
        for l in f.loops: l[uv].uv=(.004+.992*at[l.vert][0],.004+.992*at[l.vert][1])
    add('curtain',bm,linen,'curtain',True)
    lathe('rod',[(0,0),(.009,0),(.009,2.0),(0,2.0)],(0,0,0),brass,'room',20).matrix_world=Matrix.Translation((-1.45,W-.055,2.38))@Matrix.Rotation(math.pi/2,4,'Y')
    # desk
    box('top',(0,-.03,DESK-.016),(1.66,.70,.032),wood,'desk',.005,0,3)
    for x in (-.76,.76):
        for yy in (-.32,.26): box('leg',(x,yy,(DESK-.032)/2),(.045,.045,DESK-.032),wood2,'room',.004)
    box('apron',(0,-.325,DESK-.077),(1.48,.02,.09),wood2,'room',.003); box('apr2',(0,.265,DESK-.077),(1.48,.02,.09),wood2,'room',.003)
    lathe('knob',sm([(0,.028),(.012,.026),(.013,.018),(.006,.008),(.007,0)],5),(0,0,0),brass,'props',24).matrix_world=Matrix.Translation((.3,-.335,DESK-.077))@Matrix.Rotation(math.pi/2,4,'X')
    # books, frame
    z=DESK
    for (w,d,h,m,r,dx,dy) in ((.245,.175,.032,c1,.06,0,0),(.225,.16,.024,c2,-.09,.004,.003),(.20,.14,.028,c3,.14,-.006,.0)):
        cx,cy=.60+dx,.13+dy; R=Matrix.Rotation(r,3,'Z')
        box('pages',(cx,cy,z+h/2),(w-.008,d-.008,h-.006),paper,'props',0,r)
        for zz in (z+.0015,z+h-.0015): box('cover',(cx,cy,zz),(w,d,.003),m,'props',.0008,r)
        o=R@Vector((0,d/2-.0015,0)); box('spine',(cx+o.x,cy+o.y,z+h/2),(w,.003,h),m,'props',.0008,r); z+=h
    lathe('stone',sm([(0,0),(.028,.002),(.036,.013),(.024,.025),(0,.028)],7),(.595,.125,z),cer,'loose',40)
    # vase with olive branches
    lathe('vase',sm([(0,.0),(.040,.0),(.060,.03),(.066,.075),(.048,.125),(.026,.150),(.024,.175),(.030,.190)],8)+[(.026,.189),(.020,.17),(.020,.15)],(-.58,.10,DESK),cerd,'props',64)
    def branch(p,d,L,n):
        pts=[Vector(p)]; d=Vector(d).normalized()
        for i in range(n): d=(d+Vector((random.uniform(-.13,.13),random.uniform(-.10,.10),-.035))).normalized(); pts.append(pts[-1]+d*L/n)
        cu=bpy.data.curves.new('b','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0017; cu.bevel_resolution=1; sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
        for q,pt in zip(sp.points,pts): q.co=(*pt,1); 
        for i,q in enumerate(sp.points): q.radius=1.2-.8*i/len(pts)
        o=bpy.data.objects.new('stem',cu); S.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); o=bpy.data.objects.new('stem',me); S.collection.objects.link(o); me.materials.clear(); me.materials.append(stem); o['g']='cloth'
        bm=bmesh.new()
        for i in range(2,len(pts)):
            t=(pts[i]-pts[i-1]).normalized()
            for side in (1,-1):
                if random.random()<.12: continue
                l=random.uniform(.036,.058)*(1.05-.4*i/len(pts)); up=Vector((random.uniform(-.4,.4),random.uniform(-.4,.4),1)); s=t.cross(up).normalized()*side; dr=(t*.75+s*.8+Vector((0,0,random.uniform(-.25,.15)))).normalized(); wv=dr.cross(up).normalized(); nn=wv.cross(dr)
                rows=[]
                for k in range(8):
                    f=k/7; w=l*.13*math.sin(math.pi*min(1,f*.95+.04))**.8; c=pts[i]+dr*l*f-nn*l*.16*f*f
                    rows.append((bm.verts.new(c-wv*w+nn*w*.35),bm.verts.new(c),bm.verts.new(c+wv*w+nn*w*.35)))
                for a,b in zip(rows,rows[1:]): bm.faces.new((a[0],a[1],b[1],b[0])); bm.faces.new((a[1],a[2],b[2],b[1]))
        add('leaves',bm,leaf,'cloth',True)
    b0=(-.58,.10,DESK+.17)
    for d,L,n in (((.42,-.12,1),.46,17),((-.32,.05,1),.52,18),((.08,.1,1),.60,20),((-.65,-.25,.8),.36,13),((.75,.0,.75),.34,13)): branch(b0,d,L,n)
    # mug, open notebook, pencil, dish
    M=(-.27,.10,DESK); lathe('mug',sm([(0,.0),(.033,.0),(.040,.008),(.041,.05),(.0405,.086)],6)+[(.0375,.087),(.037,.05),(.034,.012),(0,.009)],M,cer,'loose',56); lathe('tea',[(0,.066),(.0372,.066)],M,stem,'loose',40)
    bm=bmesh.new(); R=[]
    for i in range(25):
        a=-1.25+2.5*i/24; c=Vector((M[0]+.041+.026*math.cos(a)-.004,M[1],M[2]+.045+.026*math.sin(a))); n=Vector((math.cos(a),0,math.sin(a))); R.append([bm.verts.new(c+n*.0042*math.cos(b)+Vector((0,.0065*math.sin(b),0))) for b in [2*math.pi*j/10 for j in range(10)]])
    for A,B in zip(R,R[1:]):
        for j in range(10): bm.faces.new((A[j],A[(j+1)%10],B[(j+1)%10],B[j]))
    add('handle',bm,cer,'loose',True)
    bm=bmesh.new(); r=Matrix.Rotation(-.16,3,'Z'); rows=[]
    for i in range(41):
        x=-.15+.30*i/40; h=.004+.0075*math.exp(-((abs(x)-.030)/.035)**2)*(1 if abs(x)>.002 else .2)+.004*(1-abs(x)/.15); h=h if abs(x)>.004 else .004
        rows.append([bm.verts.new(r@Vector((x,yy,h))+Vector((-.13,-.17,DESK))) for yy in (-.105,.105)])
    for a,b in zip(rows,rows[1:]): bm.faces.new((a[0],b[0],b[1],a[1]))
    add('leafs',bm,paper,'props',True); box('nb',(-.13,-.17,DESK+.002),(.308,.218,.004),c1,'props',.001,-.16)
    p=lathe('pencil',[(0,0),(.0008,.002),(.0035,.016),(.0035,.165),(0,.165)],(0,0,0),c2,'loose',6); p.matrix_world=Matrix.Translation((-.02,-.235,DESK+.0135))@Matrix.Rotation(.75,4,'Z')@Matrix.Rotation(math.pi/2+.02,4,'Y')
    lathe('dish',sm([(0,.003),(.035,.003),(.052,.011),(.056,.017)],6)+[(.0535,.017),(.034,.007),(0,.006)],(.56,-.14,DESK),cerd,'loose',56)
    for x,yy,rr in ((.547,-.15,.011),(.569,-.128,.0085)): lathe('bead',sm([(0,0),(rr*.8,rr*.3),(rr,rr),(rr*.8,rr*1.7),(0,rr*2)],5),(x,yy,DESK+.007),brass,'loose',24)
    # framed print on the wall, right of the lamp
    fx,fz=.98,1.42; 
    for c,s in (((fx-.19,W-.012,fz),(.016,.024,.52)),((fx+.19,W-.012,fz),(.016,.024,.52)),((fx,W-.012,fz+.252),(.396,.024,.016)),((fx,W-.012,fz-.252),(.396,.024,.016))): box('frame',c,s,wood2,'props',.002)
    box('mount',(fx,W-.006,fz),(.37,.004,.49),paper,'props',0)
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,radius1=.085,radius2=.085,depth=.001,segments=64); bmesh.ops.rotate(bm,matrix=Matrix.Rotation(math.pi/2,3,'X'),verts=bm.verts); bmesh.ops.translate(bm,vec=(fx,W-.0095,fz+.05),verts=bm.verts); add('sun',bm,c2,'props')
    box('hor',(fx,W-.0088,fz-.12),(.25,.0012,.10),c1,'props',0)
    # LAMP (live in the browser; present here so the light is right)
    enamel=mat('enamel',(.05,.13,.11),.3); white=mat('shadewhite',(.86,.83,.76),.5); L=LAMP
    out=sm([(.0,.372),(.030,.370),(.066,.352),(.098,.312),(.115,.262),(.121,.214)],10)
    lathe('lampShade',out,L,enamel,'live',96); lathe('lampInner',[(max(r-.0025,0),z-.002 if r<.119 else z) for r,z in out],L,white,'live',96)
    lathe('lampRim',[(.121,.214),(.1185,.214)],L,enamel,'live',96)
    lathe('lampStem',[(.0065,.018),(.0065,.352)],L,enamel,'live',32)
    lathe('lampBase',sm([(0,.0225),(.05,.0222),(.066,.019),(.0705,.011),(.069,.0)],7)+[(0,0)],L,enamel,'live',96)
    lathe('lampKnob',sm([(0,.391),(.008,.390),(.0095,.384),(.006,.376),(.006,.368)],5),L,brass,'live',32)
    d=lathe('lampBulb',sm([(0,.338),(.016,.334),(.026,.315),(.026,.292),(.015,.275),(0,.271)],6),L,mat('bulb',(1,1,1)),'live',40)
def light(mode):
    bg=S.world.node_tree.nodes['Background']; e=bpy.data.materials['bulb'].node_tree.nodes['Principled BSDF']
    w=bpy.data.materials['shadewhite'].node_tree.nodes['Principled BSDF']; w.inputs['Emission Color'].default_value=(1,.70,.36,1)
    w.inputs['Emission Strength'].default_value=0 if mode=='dusk' else 11   # the lit inside of the shade is itself a light: far less noise than bounces
    w.inputs['Base Color'].default_value=(.86,.83,.76,1) if mode=='dusk' else (.05,.05,.05,1)
    for o in [o for o in S.objects if o.type=='LIGHT']: bpy.data.objects.remove(o)
    if mode=='dusk':
        bg.inputs[0].default_value=(.42,.55,.80,1); bg.inputs[1].default_value=.02; e.inputs['Emission Strength'].default_value=0
        def area(loc,size,size_y,power,col,rot):
            a=bpy.data.lights.new('a','AREA'); a.shape='RECTANGLE'; a.size=size; a.size_y=size_y; a.energy=power; a.color=col; o=bpy.data.objects.new('a',a); o.location=loc; o.rotation_euler=rot; S.collection.objects.link(o); return o
        area((-.75,1.0,1.75),1.5,1.4,62,(.60,.74,1),(math.radians(-72),0,math.radians(-12)))
        area((-1.75,1.5,1.5),.3,.3,110,(1,.58,.32),(math.radians(-84),0,math.radians(-50)))   # low sun, raking in
        area((.2,-2.6,2.2),2.4,1.2,9,(.80,.88,1),(math.radians(58),0,0))                       # bounce from the rest of the room
    else:
        bg.inputs[1].default_value=0; e.inputs['Emission Color'].default_value=(1,.70,.36,1); e.inputs['Emission Strength'].default_value=95
