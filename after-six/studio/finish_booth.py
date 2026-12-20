"""Blender 4.3. Apply to the booth created with salon.py, after GLB export.
Use Blender's --python finish_booth.py -- /path/to/Booth.blend.
Packed render materials for artists. Three.js uses the same WebP files directly.
"""
from pathlib import Path
import bpy,sys
folder=Path(__file__).parent
scene=bpy.context.scene
for name,source,tint,rough,metal in [
 ('walnut','cherry',(1.0,.846,.745,1),.535,0),
 ('hide','leather',(.326,.017,.04,1),.55,0),
 ('gold',None,(.808,.392,.089,1),.235,.79),
 ('black',None,(.012,.007,.009,1),.29,.31)]:
 ob=bpy.data.objects[name]
 mat=ob.data.materials[0]
 mat.use_nodes=True
 nodes=mat.node_tree.nodes
 link=mat.node_tree.links.new
 bs=nodes.get('Principled BSDF')
 bs.location=(440,110);nodes.get('Material Output').location=(740,100)
 bs.inputs['Base Color'].default_value=tint
 bs.inputs['Roughness'].default_value=rough
 bs.inputs['Metallic'].default_value=metal
 if not source:continue
 bs.inputs['Coat Weight'].default_value=.32 if name=='walnut' else .18
 bs.inputs['Coat Roughness'].default_value=.29 if name=='walnut' else .39
 scale=.73 if name=='walnut' else 1.62
 mesh=ob.data
 uv=mesh.uv_layers.active or mesh.uv_layers.new()
 for face in mesh.polygons:
  x,z,y=map(abs,face.normal)
  for index in face.loop_indices:
   p=mesh.vertices[mesh.loops[index].vertex_index].co
   u=p.y if x>y and x>z else p.x
   v=p.y if y>x and y>z else p.z
   uv.data[index].uv=(u*scale,v*scale+.37)
 def add(kind,x,y):
  o=nodes.new('ShaderNode'+kind);o.location=(x,y);return o
 def load(kind,y):
  tex=add('TexImage',-920,y)
  image=bpy.data.images.load(str(folder/(source+'-'+kind+'.webp')))
  image.colorspace_settings.name='sRGB' if kind=='base' else 'Non-Color'
  image.pack();tex.image=image;return tex.outputs['Color']
 base=load('base',460);normal=load('normal',120);data=load('relief',-260)
 rgb=add('SeparateColor',-560,-260);link(data,rgb.inputs[0])
 mult=add('MixRGB',-300,420);mult.blend_type='MULTIPLY'
 mult.inputs[0].default_value=1;mult.inputs[2].default_value=tint
 link(base,mult.inputs[1]);link(mult.outputs[0],bs.inputs['Base Color'])
 r=add('Math',-330,-320);r.operation='MULTIPLY';r.inputs[1].default_value=rough
 link(rgb.outputs['Green'],r.inputs[0]);link(r.outputs[0],bs.inputs['Roughness'])
 tangent=add('NormalMap',-520,120)
 tangent.inputs['Strength'].default_value=.65 if name=='walnut' else 1.1
 link(normal,tangent.inputs['Color'])
 bump=add('Bump',-80,-20)
 bump.inputs['Distance'].default_value=.0009;bump.inputs['Strength'].default_value=.24
 link(rgb.outputs['Red'],bump.inputs['Height']);link(tangent.outputs[0],bump.inputs['Normal'])
 link(bump.outputs[0],bs.inputs['Normal'])
meshlist=[o for o in scene.objects if o.type=='MESH']
for o in meshlist:o.data.calc_loop_triangles()
print('Booth',len(meshlist),sum(len(o.data.loop_triangles) for o in meshlist),'triangles')
assert len([im for im in bpy.data.images if im.packed_file])>=6
bpy.ops.wm.save_as_mainfile(filepath=str(Path(sys.argv[sys.argv.index('--')+1]).resolve()),compress=True)
