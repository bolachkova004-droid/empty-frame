"""Furniture for the After Six chapter. Run in Blender 4.3+, dimensions in metres."""
import bpy, math, os
from math import pi
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
def finish(m,b=0):
 o=bpy.context.object
 if m not in mats:mats[m]=bpy.data.materials.new(m)
 o.data.materials.append(mats[m])
 if b:
  be=o.modifiers.new('Rolled edge','BEVEL');be.width=b;be.segments=3;be.harden_normals=True
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def cube(m,x,d,h,w,l,t,b=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-d,h))
 o=bpy.context.object;o.dimensions=(w,l,t)
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(m,b)
def cyl(m,x,d,h,r,a,b=0):
 bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=a,location=(x,-d,h))
 return finish(m,b)
# leather booth and the two turned table legs
cube('walnut',0,-.045,.24,2.88,.59,.395,.034)
cube('hide',0,-.02,.424,2.86,.565,.125,.043)
cube('walnut',0,-.326,.62,2.9,.132,.926,.051)
cube('gold',0,-.326,1.072,2.88,.135,.015,.006)
for i in range(-10,11):
 cube('hide',i*.134,-.227,.79,.137,.157,.56,.05)
for x in [-1,1]:
 cube('walnut',1.437*x,-.04,.412,.092,.66,.68,.025)
 cube('gold',1.437*x,-.04,.751,.094,.661,.01,.004)
 cyl('black',x*.78,.644,.058,.24,.055,.018)
 cyl('gold',x*.78,.644,.086,.18,.027,.009)
 cyl('black',x*.78,.644,.393,.07,.61,.006)
 for h,r,t in [(.15,.102,.069),(.227,.083,.012),(.58,.084,.013),(.675,.15,.058)]:cyl('gold',x*.78,.644,h,r,t,.004)
cube('walnut',0,.64,.717,2.62,.76,.072,.036)
cube('gold',0,.64,.737,2.625,.765,.015,.007)
cube('walnut',0,.64,.755,2.628,.769,.024,.011)
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=bpy.context.scene.objects[0]
bpy.ops.object.convert(target='MESH')
for name in mats:
 obs=[o for o in bpy.context.scene.objects if o.data.materials[0].name==name]
 bpy.ops.object.select_all(action='DESELECT')
 for o in obs:o.select_set(True)
 bpy.context.view_layer.objects.active=obs[0]
 if len(obs)>1:bpy.ops.object.join()
 obs[0].name=name
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'booth.glb'),export_format='GLB',export_yup=True,export_texcoords=False,export_tangents=False,export_animations=False)

