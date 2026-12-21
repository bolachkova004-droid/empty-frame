"""Blender 4.3+ • block heel, welt and leather upper. Metres, ankle at XZ origin.
Run blender -b --factory-startup --python-exit-code 1 -P boot.py
"""
import bpy as b, math as m
from pathlib import Path
out=Path(__file__).with_name('boot.glb').resolve()
b.ops.wm.read_factory_settings(use_empty=True)
def shell(name,profile,colour,rough,vertical=False):
    points=[];faces=[];n=20
    def power(x,p):
        return m.copysign(abs(x)**p,x)
    for j,(at,width,low,high) in enumerate(profile):
        for k in range(n):
            angle=2*m.pi*k/n
            x=width*power(m.sin(angle),.83)
            y=(low+high)/2+(high-low)/2*power(m.cos(angle),.69)
            points.append((x,-y,at) if vertical else (x,-at,y))
            a=j*n+k;c=j*n+(k+1)%n
            if j: faces.append([a-n,c-n,c,a])
    faces.extend([list(reversed(range(n))),list(range(len(points)-n,len(points)))])
    mesh=b.data.meshes.new(name)
    mesh.from_pydata(points,[],faces);mesh.update()
    o=b.data.objects.new(name,mesh);b.context.collection.objects.link(o)
    b.context.view_layer.objects.active=o;o.select_set(True)
    b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT')
    b.ops.mesh.normals_make_consistent(inside=False);b.ops.object.mode_set(mode='OBJECT')
    sub=o.modifiers.new('Last','SUBSURF');sub.levels=1
    b.ops.object.modifier_apply(modifier=sub.name)
    b.ops.object.shade_smooth()
    mat=b.data.materials.new(name);mat.use_nodes=True
    p=mat.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*colour,1)
    p.inputs['Roughness'].default_value=rough
    o.data.materials.append(mat);o.select_set(False)
leather=(.024,.010,.012)
shell('Upper',[(-65,8,46,99),(-61,31,43,123),(-49,39,39,152),(-46,40,38,154),(24,43,22,154),(33,42,19,152),(39,41,17,100),(59,42,11,76),(89,47,10,57),(116,46,10,51),(146,37,11,44),(165,23,14,39),(173,7,18,33),(174,2,23,29)],leather,.35)
shell('Welt',[(-66,9,38,45),(-63,32,35,46),(-48,42,34,46),(1,41,33,44),(43,40,19,31),(78,47,0,14),(101,50,0,13),(125,47,0,14),(149,39,2,16),(171,22,9,21),(177,6,14,24)],(.011,.005,.006),.53)
shell('Heel',[(0,28,-55,2),(1,30,-56,4),(5,30,-56,4),(31,33,-59,7),(39,36,-60,11),(42,35,-60,10)],(.018,.008,.007),.39,True)
# Cast onto the subdivided leather last, so the double stitching hugs
# the vamp and quarters even when the last is reshaped.
from mathutils import Vector
from mathutils.bvhtree import BVHTree
b.context.view_layer.update()
upper=b.data.objects['Upper']
bvh=BVHTree.FromObject(upper,b.context.evaluated_depsgraph_get())
def hit(v,d):
    p,n,idx,dist=bvh.ray_cast(Vector(v),Vector(d).normalized(),400)
    if p is None: raise ValueError(v)
    return p+n*.18
def trim(name,paths,radius,colour,rough,metal=0):
    data=b.data.curves.new(name,'CURVE')
    data.dimensions='3D';data.bevel_depth=radius;data.bevel_resolution=0;data.use_fill_caps=True
    for path in paths:
        spline=data.splines.new('POLY');spline.points.add(len(path)-1)
        for q,p in zip(spline.points,path): q.co=(*p,1)
    o=b.data.objects.new(name,data);b.context.collection.objects.link(o)
    b.context.view_layer.objects.active=o;o.select_set(True)
    b.ops.object.convert(target='MESH')
    mat=b.data.materials.new(name);mat.use_nodes=True
    inputs=mat.node_tree.nodes.get('Principled BSDF').inputs
    inputs['Base Color'].default_value=(*colour,1)
    inputs['Roughness'].default_value=rough;inputs['Metallic'].default_value=metal
    o.data.materials.append(mat)
    b.ops.object.shade_smooth();o.select_set(False)
def band(z):
    ring=[]
    for j in range(49):
        a=j*m.pi/24;d=Vector((m.cos(a),m.sin(a),0))
        ring.append(hit(Vector((0,8,z))+150*d,-d))
    return ring
def toe(y):
    arc=[]
    for j in range(43):
        a=m.pi*(j/42*1.14-.07);d=Vector((m.cos(a),0,m.sin(a)))
        arc.append(hit(Vector((0,-y,27))+160*d,-d))
    return arc
def gusset(d,offset=0):
    return [hit((110*d,offset-21+48*m.sin(a*m.pi/2),132-69*m.sin(a*m.pi)),(-d,0,0)) for a in [j/32 for j in range(33)]]
trim('Binding',[band(133),toe(106),gusset(-1),gusset(1)],1.27,(.008,.004,.004),.5)
trim('Thread',[line[j:j+2] for line in (toe(110),band(129),gusset(-1,3),gusset(1,3)) for j in range(0,len(line)-1,2)],.54,(.141,.078,.042),.58)
trim('Buckle',[band(115),band(119)],.82,(.43,.22,.07),.33,.75)

for o in b.context.scene.objects:
    for v in o.data.vertices: v.co*=.001
def audit():
    objs=[o for o in b.context.scene.objects if o.type=='MESH']
    assert len(objs)==6
    assert all(o.data.materials for o in objs)
    return sum(len(o.data.loop_triangles) for o in objs),[q([v.co[i] for o in objs for v in o.data.vertices]) for i in range(3) for q in (min,max)]
before=audit()
b.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_animations=False,export_yup=True)
b.ops.wm.read_factory_settings(use_empty=True);b.ops.import_scene.gltf(filepath=str(out))
after=audit()
print('Boot round trip',before,after)
assert before[0]==after[0] and max(abs(a-c) for a,c in zip(before[1],after[1]))<.00001
