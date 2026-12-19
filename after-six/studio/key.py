"""Build the hinged jewellery case in Blender. Units are centimetres scaled by 0.5."""
import bpy, math, os
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
def finish(o,n,mat,b=0):
 o.name=n
 if mat not in mats:
  m=mats[mat]=bpy.data.materials.new(mat)
  m.use_nodes=True
 o.data.materials.append(mats[mat])
 if b:
  mod=o.modifiers.new('Rolled edge','BEVEL');mod.width=b;mod.segments=3;mod.harden_normals=True
  normal=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');normal.keep_sharp=True
 return o
def cube(n,mat,xyz,size,b=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz)
 o=bpy.context.object;o.dimensions=size
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(o,n,mat,b)
def circle(n,mat,xyz,r,h,bevel=.012,verts=48):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=h,location=xyz)
 return finish(bpy.context.object,n,mat,bevel)
def hole(o,x,y,r):
 bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=1,location=(x,y,o.location.z))
 tool=bpy.context.object
 cut=o.modifiers.new('Eyelet','BOOLEAN');cut.object=tool;cut.operation='DIFFERENCE'
 bpy.context.view_layer.objects.active=o
 bpy.ops.object.modifier_move_to_index(modifier=cut.name,index=0)
 bpy.ops.object.modifier_apply(modifier=cut.name)
 bpy.data.objects.remove(tool,do_unlink=True)
def path(n,mat,pts,z,h,b):
 if sum(x*v-u*y for (x,y),(u,v) in zip(pts,pts[1:]+pts[:1]))<0:pts=pts[::-1]
 m=len(pts)
 mesh=bpy.data.meshes.new(n)
 mesh.from_pydata([(x,y,zz) for zz in [-h/2,h/2] for x,y in pts],[],
  [list(reversed(range(m))),list(range(m,2*m))]+[(i,(i+1)%m,(i+1)%m+m,i+m) for i in range(m)])
 mesh.update()
 o=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(o);o.location.z=z
 return finish(o,n,mat,b)
# local rest positions. Lid pivot at (0,1.34,.88). Key group pivot (0,0,1).
cube('case','oxblood',(0,0,.37),(5.4,2.95,.72),.16)
cube('case.band','gold',(0,0,.28),(5.414,2.964,.066),.024)
cube('case.lip','gold',(0,0,.706),(5.37,2.92,.095),.045)
cube('case.insert','wine',(0,0,.775),(5.19,2.73,.19),.092)
cube('case.pad','soft',(0,0,.843),(4.97,2.53,.145),.072)
cube('case.lock','gold',(0,-1.486,.53),(.71,.095,.34),.043)
cube('case.enamel','oxblood',(0,-1.541,.53),(.59,.02,.22),.008)
circle('case.button','gold',(0,-1.568,.535),.087,.052).rotation_euler.x=pi/2
for i in [-1,1]:
 circle('case.hinge','gold',(i*1.77,1.404,.87),.108,.63).rotation_euler.y=pi/2
 for j in [-1,1]:circle('case.hinge.band','dark',(i*1.77+j*.2,1.404,.87),.11,.02,.004).rotation_euler.y=pi/2
cube('lid.shell','oxblood',(0,0,1.23),(5.41,2.96,.586),.17)
cube('lid.gold','gold',(0,0,1.033),(5.39,2.94,.085),.042)
cube('lid.inlay','soft',(0,0,.94),(5.04,2.60,.14),.07)
cube('lid.clasp','gold',(0,-1.487,1.02),(.61,.09,.19),.04)
# hand cut blade, wards and the recessed channels
path('key.blade','nickel',[(-.5,.28),(.32,.28),(.32,.20),(2.03,.20),(2.29,.032),(2.29,-.027),(2.06,-.2),(1.96,-.11),(1.84,-.19),(1.65,-.04),(1.47,-.20),(1.33,-.20),(1.24,-.12),(1.1,-.12),(.98,-.21),(.79,-.025),(.62,-.21),(.34,-.21),(.34,-.28),(-.5,-.28)],1.017,.11,.016)
for side in [-1,1]:
 cube('key.groove','dark',(1.18,.114,1.017+side*.056),(1.71,.053,.008),.003)
 cube('key.ridge','nickel',(1.16,.077,1.017+side*.06),(1.72,.025,.02),.009)
cube('key.stop','nickel',(.19,0,1.017),(.24,.62,.15),.041)
bow=path('key.bow','blue',[(-1.23,-.33),(-.96,-.62),(-.23,-.62),(.13,-.39),(.13,.39),(-.23,.62),(-.96,.62),(-1.23,.33)],1.02,.198,.079)
hole(bow,-1.009,0,.113)
for side in [-1,1]:
 circle('key.boss','navy',(-.46,0,1.02+side*.098),.349,.019,.008)
 circle('key.plate','blue',(-.46,0,1.02+side*.107),.316,.012,.005)
tag=circle('key.fob','brass',(-1.93,0,1.009),.548,.115,.025,12)
hole(tag,-1.571,0,.076)
for side in [-1,1]:
 bpy.ops.mesh.primitive_torus_add(major_radius=.478,minor_radius=.01,major_segments=36,minor_segments=6,location=(-1.93,0,1.009+side*.057))
 finish(bpy.context.object,'key.fillet','gold')
bpy.ops.mesh.primitive_torus_add(major_radius=.308,minor_radius=.034,major_segments=44,minor_segments=8,location=(-1.292,0,1.103),rotation=(pi/2,0,0))
finish(bpy.context.object,'key.ring','gold')
# Export the bevelled meshes. One object per material in each assembly.
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=bpy.context.scene.objects[0]
bpy.ops.object.convert(target='MESH')
groups={}
for o in bpy.context.scene.objects:
 groups.setdefault((o.name.split('.')[0],o.data.materials[0].name),[]).append(o)
for (name,mat),obs in groups.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in obs:o.select_set(True)
 bpy.context.view_layer.objects.active=obs[0]
 if len(obs)>1:bpy.ops.object.join()
 obs[0].name=name+'_'+mat
bpy.ops.object.select_all(action='SELECT')
bpy.context.scene.cursor.location=(0,0,0)
bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'key.glb'),export_format='GLB',export_yup=True,export_texcoords=False,export_tangents=False,export_animations=False)

