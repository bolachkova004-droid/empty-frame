"""Author 4 heads in Blender 4.3. Run landmarks.py, then
blender -b --factory-startup --python-exit-code 1 -P faces.py
Topology adapted from face_mesh_connections.py, Copyright 2021 The MediaPipe Authors.
Apache-2.0, see MediaPipe-LICENSE.txt. New UVs, cranium, jaw, hair and expressions.
"""
import bpy as b, json, math as m
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parent
b.ops.wm.read_factory_settings(use_empty=True)
tri,heads=json.loads((root/'fit.json').read_text())
def bell(x,w):return m.exp(-(x/w)**2)
def sat(x):return min(1,max(0,x))
def smooth(x):
 x=sat(x);return x*x*(3-2*x)
def mix(a,c,t):return a+(c-a)*t
def sample(rows,t):
 for a,c in zip(rows,rows[1:]):
  if t<=c[0]:return [mix(x,y,sat((t-a[0])/(c[0]-a[0]))) for x,y in zip(a[1:],c[1:])]
 return rows[-1][1:]
def make(name,verts,faces,uv):
 mesh=b.data.meshes.new(name)
 mesh.from_pydata(verts,[],faces)
 mesh.update()
 layer=mesh.uv_layers.new()
 for loop in mesh.loops:
  u,v=uv[loop.vertex_index]
  layer.data[loop.index].uv=((i%2+max(2,min(625,u))/627)/2,1-(i//2+max(2,min(625,v))/627)/2)
 for p in mesh.polygons:p.use_smooth=True
 o=b.data.objects.new(name,mesh);b.context.collection.objects.link(o)
 return o
def grid(name,cols,rows,fn):
 vs=[];uv=[];fs=[]
 for j in range(rows+1):
  for k in range(cols+1):
   p,st=fn(k/cols,j/rows);vs.append(p);uv.append(st)
   a=len(vs)-1;h=a+cols+1
   if k<cols and j<rows:fs.append([a,h,h+1,a+1])
 return make(name,vs,fs,uv)
upper=[127,162,21,54,103,67,109,10,338,297,332,284,251,389,356]
lower=[127,234,93,132,58,172,136,150,149,176,148,152,377,400,378,379,365,397,288,361,323,454,356]
eyes=[([33,246,161,160,159,158,157,173,133],[33,7,163,144,145,153,154,155,133]),([362,398,384,385,386,387,388,466,263],[362,382,381,380,374,373,390,249,263])]
lips=([78,191,80,81,82,13,312,311,310,415,308],[78,95,88,178,87,14,317,402,318,324,308])
# Hand fitted silhouette of the four cuts. Rows are height, left and right.
profiles=[
 [[10,304,378],[21,243,430],[53,194,480],[99,152,512],[160,122,545],[211,112,564],[256,64,563],[304,43,551],[357,47,589],[389,38,593],[430,42,583],[464,54,559],[504,89,538],[534,126,504],[547,151,458]],
 [[8,265,366],[20,225,415],[44,192,456],[68,157,486],[94,135,506],[148,112,514],[196,119,521],[231,108,512],[262,125,492],[296,148,480],[339,156,473]],
 [[10,269,363],[24,234,403],[65,193,453],[119,156,486],[193,130,505],[273,104,531],[347,86,553],[411,86,555],[461,93,547],[495,108,526],[520,139,503],[530,166,478]],
 [[36,230,407],[62,192,451],[103,169,479],[160,153,487],[225,149,483],[312,154,477]]
]
for i,P in enumerate(heads):
 cx=(P[468][0]+P[473][0])/2;chin=P[152][1];ey=(P[468][1]+P[473][1])/2
 scale=[.000454,.00045,.000448,.000452][i]
 def point(x,y,z):return Vector(((x-cx)*scale,-z*scale,(chin-y)*scale))
 def depth(x,y,z):return 157-.91*z+.006*(x-cx)
 def coord(p):return point(p[0],p[1],depth(*p))
 vs=[coord(p) for p in P[:468]]
 uv=[p[:2] for p in P[:468]]
 mx,my,_=P[13]
 # Maintain separate lip edges and enough material to cover a closed eyelid.
 for top,bot in eyes:
  for a,c in zip(top[1:-1],bot[1:-1]):
   uv[a]=[P[a][0],P[a][1]-1.4];uv[c]=[P[c][0],P[c][1]+.7]
 for a,c in zip(lips[0][1:-1],lips[1][1:-1]):
  vs[c].z=vs[a].z-.00011
  vs[c].y=vs[a].y+.00005
 def cheek_uv(x,y):
  amount=smooth((abs(x-cx)-101)/36)*smooth((y-ey-42)/39)
  return mix(x,cx+(x-cx)*.855,amount)
 for j,(x,y) in enumerate(uv):uv[j]=[cheek_uv(x,y),y]
 obj=make('Face'+str(i),vs,tri,uv)
 obj.shape_key_add(name='Basis')
 keys={k:obj.shape_key_add(name=k) for k in ['Speech','Blink','Smile','Brow','Squint']}
 for j,(x,y,z) in enumerate(P[:468]):
  dx=x-mx;side=abs(x-cx)
  jaw=smooth((y-my+6)/48)*bell(dx,135)
  low=y>=my+1
  if j in lips[0]:low=False
  if j in lips[1]:low=True
  lip=bell(dx,53)*bell(y-my,37)
  drop=jaw*10+lip*(23 if low else -3)
  keys['Speech'].data[j].co+=Vector((0,.13*abs(drop),-drop))*scale
  smile=bell(abs(dx)-53,35)*bell(y-my+2,37)
  cheek=bell(side-91,53)*bell(y-ey-53,45)
  keys['Smile'].data[j].co+=Vector((m.copysign(smile*6,dx),-cheek*3,smile*10+cheek*5))*scale
  high=bell(side-73,52)*bell(y-ey+49,24)*(8 if dx>0 else 6)
  keys['Brow'].data[j].co+=Vector((0,-high*.11,high))*scale
  keys['Squint'].data[j].co.z+=scale*2.6*bell(side-70,40)*bell(y-ey-19,19)
 for num,(top,bot) in enumerate(eyes):
  for a,c in zip(top[1:-1],bot[1:-1]):
   t=vs[a].lerp(vs[c],.81);t.y-=.00135
   keys['Blink'].data[a].co=t;keys['Blink'].data[c].co=t
  # The cornea sits behind the lid margin. It carries a separate iris texture.
  def ocular(u,v):
   j=min(7,int(8*u));f=8*u-j
   def edge(row):
    return [mix(x,y,f) for x,y in zip(P[row[j]],P[row[j+1]])]
   a,c=edge(top),edge(bot)
   x,y,z=[mix(p,q,v) for p,q in zip(a,c)]
   y+=2.8*(2*v-1);x+=(2*u-1)*1.6
   return point(x,y,depth(x,y,z)-2.5+1.6*m.sin(m.pi*v)),(x,y)
  grid('Eye'+str(i)+str(num),16,6,ocular)
 # Build the dark mouth lining on the exact speaking and smiling contours.
 # The enamel is inset behind the upper lip and only shows through the gap.
 for teeth in (False,True):
  verts=[];fs=[];st=[];bindings=[]
  for row in range(3):
   for j,(a,c) in enumerate(zip(*lips)):
    w=(.171 if teeth else 1)*row/2
    pos=vs[a].lerp(vs[c],w)
    pos.y+=.00029 if teeth else (.0045 if row==1 else 0)
    pos.z+=(.00055-.00076*row) if teeth else 0
    if teeth:pos.x*=.98
    verts.append(pos);st.append(P[a][:2]);bindings.append((a,c,w))
    k=len(verts)-1
    if row<2 and j<10:fs.append([k,k+11,k+12,k+1])
  lining=make(('Enamel' if teeth else 'Mouth')+str(i),verts,fs,st)
  lining.shape_key_add(name='Basis')
  for name in ['Speech','Smile']:
   key=lining.shape_key_add(name=name)
   for k,(a,c,w) in enumerate(bindings):
    delta=keys[name].data[a].co.lerp(keys[name].data[c].co,w)-vs[a].lerp(vs[c],w)
    key.data[k].co+=delta
 # Connect the jaw to the neck and close the temples without a flat billboard.
 def jawline(u,v):
  f=u*22;j=min(21,int(f))
  p=[mix(x,y,f-j) for x,y in zip(P[lower[j]],P[lower[j+1]])]
  x,y,z=p;d=depth(*p)
  tx=mix(x,cx+(x-cx)*.69,v)
  ty=y-(28+51*bell(x-cx,86))*v**1.5
  t=smooth(v*3)
  # Side return UVs stay on the cheek, never interpolate through the background.
  sampleY=mix(y,chin+16+22*v,t*smooth((y-ey-106)/100))
  return point(tx,ty,mix(d,-43,v)),(mix(cheek_uv(x,y),cx+(x-cx)*.51,t),sampleY)
 jawMesh=grid('Jaw'+str(i),44,10,jawline)
 jawMesh.shape_key_add(name='Basis')
 for name in ['Speech','Smile']:
  key=jawMesh.shape_key_add(name=name)
  for n,p in enumerate(key.data):
   f=(n%45)/2;j=min(21,int(f))
   a,c=lower[j],lower[j+1]
   delta=keys[name].data[a].co.lerp(keys[name].data[c].co,f-j)-vs[a].lerp(vs[c],f-j)
   p.co+=delta*(1-(n//45)/10)**2
 if i in (1,3):
  for side in (-1,1):
   def ear(u,v):
    a=2*m.pi*u;t=m.pi*v
    x=m.sin(a)*m.sin(t);y=m.cos(t);z=m.cos(a)*m.sin(t)
    tx=([166,472] if i==1 else [158,477])[int(side>0)]
    notch=bell(y,.46)*bell(x,.59)
    return Vector((side*(.069+.011*x+.002*y),-.007-.012*z+.005*notch,.089+.024*y)),(tx+side*x*13,344-48*y)
   grid('Ear'+str(i)+str(int(side>0)),24,18,ear)
 # Match the entire boundary of the hairline, including both temples.
 rows=profiles[i]
 def crown(u,v):
  f=14*u;j=min(13,int(f))
  x,y,z=[mix(a,c,f-j) for a,c in zip(P[upper[j]],P[upper[j+1]])]
  t=2*u-1;top=rows[0][0]
  target=mix(top,P[127 if t<0 else 356][1],1-m.cos(t*m.pi*.5)**1.39)
  tx=mix(*sample(rows,target),.5+.499*m.tanh(t*17))
  dx=mix(x,tx,v);dy=mix(y,target,v)
  w=m.sin(v*m.pi/2);dz=depth(x,y,z)*m.cos(v*m.pi/2)
  dz+=m.sin(v*m.pi)*(7+4*m.cos(38*u+2*v))*(1-smooth(abs(t)))
  dz+=bell(t,.48)*12*m.sin(v*m.pi)*smooth((v-.13)/.24)
  dz-=19*(v**3)
  lift=0
  if i==1:
   lift=(13+14*bell(t+.43,.29)+6*m.sin(26*t+3*v))*v*v
   dz+=10*m.sin(12*t-7*v)*v
  if i==3:
   dy+=19*v*m.sin(m.pi*u)
  return point(dx,dy-lift,dz),(dx,dy)
 grid('Crown'+str(i),70,20,crown)
 def back(u,v):
  a,(x,y)=crown(u,1)
  t=u*m.pi
  q=m.sin(v*m.pi/2)
  bx=mix(x,cx-141*m.cos(t),q*.91)
  by=mix(y,ey-156*m.sin(t),q*.96)
  if i%2:by+=26*q**3
  result=point(bx,by,-19-156*q)
  result.z+= (a.z-point(x,y,0).z)*(1-q)
  result.y+= (a.y-point(x,y,-19).y)*(1-q)
  return result,(mix(x,cx,.27*v),max(13,mix(y,58,v*.62)))
 grid('Back'+str(i),42,11,back)
 for side in (-1,1):
  right=int(side>0)
  def locks(u,v):
   start=P[127 if side<0 else 356][1];end=rows[-1][0]
   y=mix(start,end,v)
   outer=sample(rows,y)[right]
   x0=P[127 if side<0 else 356][0]
   x=mix(x0,cx+side*([114,139,125,149][i]),smooth(v))
   if i in (0,2):x-=side*11*m.sin(m.pi*v)
   f=min(1,u*2);a=m.pi*u
   wave=3*m.sin(18*v+4*u)+2*m.sin(33*v+6*u)
   xx=x+(outer-x)*m.sin(a)+side*wave*m.sin(a)*smooth(v*4)
   length=[104,17,93,15][i]
   z=(33+length*m.sin(v*m.pi*.81))*m.cos(a)-19*m.sin(a)-65*u
   yy=y+(4*m.sin(u*29)+11*m.sin(u*m.pi))*v**5
   top,_=crown(right,f) if u<=.5 else back(right,2*u-1)
   rootPos=point(xx,yy,z)
   # Ease into the long locks and close gaps at the back of the cut.
   progress=smooth(v*2.35)
   rootPos.x=mix(top.x,rootPos.x,progress)
   rootPos.y=mix(top.y,rootPos.y,progress)
   if i in (0,2):
    rootPos.x-=side*.04*smooth((u-.59)/.41)*progress
    rootPos.z+=.04*smooth((u-.73)/.27)*v
    rootPos.z+=.0015*(1-progress)
   else:
    target=point(cx+side*(149-110*smooth((u-.42)/.58)),start+42+74*u,10-153*u)
    rootPos=top.lerp(target,v)
    if i==3:rootPos.x-=side*.009*m.sin(m.pi*u)*v
    rootPos.x+=side*.003*m.sin(v*m.pi)
    tx0=mix(x0,outer,m.sin(m.pi*u))
    return rootPos,(tx0-4*side, min(313,y+10*v)-45*u)

   tx=mix(x,outer,m.sin(min(a,m.pi/2)))
   ty=y+4*m.sin(13*u+5*v)*m.sin(a)
   if v>.83:tx=mix(tx,outer,.28*smooth((v-.83)/.17))
   if u>.5:ty=mix(ty,min(ty,264),smooth((u-.5)/.5)*.24)
   return rootPos,(tx,ty)
  grid('Locks'+str(i)+str(right),30,36,locks)
  if i in (0,2):
   for j in range(19):
    def wisp(u,v):
     f=.027+.029*j+.035*m.sin(6*v+j)*m.sin(v*m.pi)
     position,st=locks(f,v)
     curl=(.0015+.003*m.sin(j*.93+v*6)) if i==0 else .0003
     position.x+=side*(curl+.0012*(2*u-1)*m.sin(m.pi*v))*m.sin(m.pi*v)
     position.y-=.0028*m.sin(m.pi*v)
     position.z-=.006*v**4*(1+m.sin(j*51))
     return position,(st[0]+u*4,st[1]-3)
    grid('Ends'+str(i)+str(right)+'_'+str(j),1,19,wisp)
 # Fine overlapping ribbons pick up the actual texture of this haircut.
 for j in range([44,91,36,12][i]):
  def strand(u,v):
   seed=(j*.61803398875)%1
   anchor=.038+.924*seed
   start=.27+.56*((j*.4462)%1)
   phase=m.sin(j*19.42)
   theta=max(.003,min(.997,anchor+(.093 if i==1 else .043)*m.sin(3*v+j)*v))
   theta+=(u-.5)*(.0055 if i==1 else .003)*m.sin(m.pi*v)
   factor=mix(start,1,v)
   pos,st=crown(theta,factor)
   r=.004+.005*(.5+.5*phase)
   pos.y-=r*m.sin(m.pi*v)
   pos.z+=(.006 if i==1 else .003)*m.sin(v*m.pi/1.23)*factor**3*(1+.86*phase)
   pos.x+=(.006 if i==1 else .003)*m.sin(v*m.pi*.69)*phase*factor**3
   return pos,(st[0]+phase*2,st[1]+4*factor)
  grid('Fringe'+str(i)+'_'+str(j),1,19,strand)

 if i==3:
  def curl(u,v):
   a=u*2*m.pi;t=m.pi*v
   r=m.sin(t)*(1+.032*m.sin(27*a+6*t)*m.sin(18*t)+.042*m.cos(14*a-8*t))
   x=r*m.cos(a);z=r*m.sin(a)
   return Vector((.094*x,-.076*z+.041,.245+.072*m.cos(t))), (320+142*x,44+39*m.cos(t))
  grid('Puff3',54,34,curl)
  for j in range(70):
   def coil(u,v):
    a=j*2*m.pi/70;q=2*m.pi*v
    r=.006*m.cos(q)+(u-.5)*.0017
    return Vector(((.092+r)*m.cos(a)+.002*m.sin(q),.025+.015*m.sin(q)+.014*m.cos(j*11),.245+(.069+r)*m.sin(a)+.005*m.sin(q))), (262+44*m.cos(a)+11*m.sin(q),34+22*m.sin(a))
   grid('Coil3_'+str(j),1,12,coil)
 # Consolidate the static strands into one batch per character.
 b.ops.object.select_all(action='DESELECT')
 strands=[o for o in b.context.scene.objects if o.name.startswith(('Coil','Fringe','Ends'))]
 for o in strands:o.select_set(True)
 b.context.view_layer.objects.active=strands[0]
 b.ops.object.join()
 b.context.view_layer.objects.active.name='Strands'+str(i)

path=str(root/'heads33.glb')
b.ops.export_scene.gltf(filepath=path,export_format='GLB',export_animations=False,export_morph=True,export_morph_normal=True,export_materials='NONE',export_yup=True)
before={o.name:tuple(o.dimensions) for o in b.context.scene.objects}
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=path)
for o in b.context.scene.objects:
 assert o.data.uv_layers and max(abs(x-y) for x,y in zip(o.dimensions,before[o.name]))<.0001
 if o.name.startswith('Face'):assert len(o.data.shape_keys.key_blocks)==6
assert len(before)==len(b.context.scene.objects)
print('Verified',len(before),'objects')
