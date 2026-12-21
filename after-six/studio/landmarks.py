"""Rebuild the four 3D fits from cast33.webp. Python 3.12, mediapipe 0.10.21,
Pillow, numpy 1.26. The game only loads the baked Blender model.
"""
from pathlib import Path
import ast, json, numpy as np
from PIL import Image
import mediapipe as mp
from mediapipe.python.solutions import face_mesh_connections
root=Path(__file__).parent
pixels=np.asarray(Image.open(root/'cast33.webp').convert("RGB"))
heads=[]
with mp.solutions.face_mesh.FaceMesh(static_image_mode=True,refine_landmarks=True,max_num_faces=1,min_detection_confidence=.35) as model:
 for i in range(4):
  x=627*(i%2);y=627*(i//2)
  face=model.process(np.ascontiguousarray(pixels[y:y+627,x:x+627])).multi_face_landmarks[0]
  heads.append(np.round([[v.x*627,v.y*627,v.z*627] for v in face.landmark],1).tolist())
# Preserve winding from the source triangle list (the exported frozenset is unordered).
tree=ast.parse(Path(face_mesh_connections.__file__).read_text())
edges=next(ast.literal_eval(n.value.args[0]) for n in tree.body if isinstance(n,ast.Assign) and n.targets[0].id=='FACEMESH_TESSELATION')
tri=[]
for j in range(0,len(edges),3):
 (a,b),(c,d),(e,f)=edges[j:j+3]
 assert b==c and d==e and a==f
 tri.append([a,b,d])
assert len(tri)==852
(root/'fit.json').write_text(json.dumps([tri,heads]))
