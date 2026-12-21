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
for o in b.context.scene.objects:
    for v in o.data.vertices: v.co*=.001
def audit():
    objs=[o for o in b.context.scene.objects if o.type=='MESH']
    assert len(objs)==3
    assert all(o.data.materials for o in objs)
    return sum(len(o.data.loop_triangles) for o in objs),[q([v.co[i] for o in objs for v in o.data.vertices]) for i in range(3) for q in (min,max)]
before=audit()
b.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_animations=False,export_yup=True)
b.ops.wm.read_factory_settings(use_empty=True);b.ops.import_scene.gltf(filepath=str(out))
after=audit()
print('Boot round trip',before,after)
assert before[0]==after[0] and max(abs(a-c) for a,c in zip(before[1],after[1]))<.00001
