import {tabletop} from './props.mjs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {DecalGeometry} from 'three/addons/geometries/DecalGeometry.js';

const PI=Math.PI, v=(...x)=>new T.Vector3(...x);
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d');draw(ctx,w,h);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
let seed=1049;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
// Seamless height, tangent normals, albedo and roughness. The grain follows the cut.
function grain(kind){
 const wood=kind==='wood',metal=kind==='metal',n=wood?512:256;
 const heights=new Float32Array(n*n);
 const albedo=new Uint8Array(n*n*4),normal=new Uint8Array(n*n*4),surface=new Uint8Array(n*n*4);
 const at=(x,y)=>((y+n)%n)*n+(x+n)%n;
 for(let y=0;y<n;y++){
  const streak=rand();
  for(let x=0;x<n;x++){
   const u=x*2*PI/n,w=y*2*PI/n;
   const band=w*31+1.6*Math.sin(u*2+Math.cos(w*3))+.65*Math.sin(5*u+w*6);
   heights[at(x,y)]=wood?.49+.14*Math.sin(band)+.09*Math.sin(3*band)+.1*Math.cos(8*w+Math.sin(u))+.18*(rand()-.5):
     metal?.43+.13*streak+.065*(rand()-.5):.42+rand()*.21+.095*Math.sin((x+y)*PI/2)*Math.cos(y*PI)
  }
 }
 if(metal)for(let k=0;k<64;k++){
  const x=rand()*n,y=rand()*n,a=rand()*PI;
  for(let j=0;j<7+rand()*55;j++)heights[at(Math.floor(x+j*Math.cos(a)),Math.floor(y+j*Math.sin(a)))]=.32
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=at(x,y),j=i*4,h=heights[i],s=wood?2.1:metal?1.35:2.6;
  let a=(heights[at(x-1,y)]-heights[at(x+1,y)])*s,b=(heights[at(x,y-1)]-heights[at(x,y+1)])*s,r=127/Math.hypot(a,b,1);
  const c=Math.min(255,Math.round((wood?120:165)+h*(wood?148:125)));
  albedo.set([c,c,c,255],j);normal.set([128+r*a,128+r*b,128+r,255],j);surface.set([h*255,Math.min(255,240-(h-.36)*140),0,255],j)
 }
 return [albedo,normal,surface].map((data,i)=>{
  const t=new T.DataTexture(data,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;
  if(!i)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t
 })
}
function projection(mesh,scale){
 const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal,uv=[];
 for(let i=0;i<p.count;i++){
  const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
  uv.push((a>b&&a>c?p.getZ(i):p.getX(i))*scale,(b>a&&b>c?-p.getZ(i):p.getY(i))*scale)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
}
// Parallax occlusion on the tabletop. Trace the view ray into the red height channel.
function relief(material){
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 N=normalize(vNormal);
   vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);
   vec2 st1=dFdx(vMapUv),st2=dFdy(vMapUv);
   vec3 T=normalize(dp1*st2.y-dp2*st1.y);
   vec3 B=normalize(dp2*st1.x-dp1*st2.x);
   vec3 V=normalize(vViewPosition);
   vec2 delta=vec2(dot(V,T),dot(V,B))/max(.28,dot(N,V))*.007/10.;
   vec2 reliefUV=vMapUv;
   float layer=0.;
   for(int k=0;k<10;k++){
    if(layer>1.-texture2D(roughnessMap,reliefUV).r)break;
    reliefUV-=delta;
    layer+=.1;
   }
   #define vMapUv reliefUV
   #define vNormalMapUv reliefUV
   #define vRoughnessMapUv reliefUV
   #include <map_fragment>
  `)
 }
}
const palette={
 wood:[0x633825,0,.49,'wood'],oxblood:[0x6a1725,0,.56,'nap'],wine:[0x541326,0,.9,'nap'],soft:[0x561329,0,.86,'nap'],
 blue:[0x214dc3,.06,.33,'nap'],navy:[0x0c1742,.15,.41,'nap'],gold:[0xffc777,.92,.29,'metal'],brass:[0xefad5d,.88,.34,'metal'],nickel:[0xfff3d9,.91,.26,'metal'],dark:[0x524234,.8,.42,'metal']
};
function decal(mesh,texture,pos,rotation,size,metal=.04){
 mesh.updateMatrixWorld(true);
 const g=new DecalGeometry(mesh,v(...pos),new T.Euler(...rotation),v(...size));
 if(!g.attributes.position.count)throw Error('Empty decal '+mesh.name);
 const m=new T.MeshStandardMaterial({map:texture,roughness:.5,metalness:metal,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const o=new T.Mesh(g,m);o.renderOrder=2;return o
}
function ink(mark){
 return paint(512,256,(c,w,h)=>{
  c.fillStyle='#372013';c.textAlign='center';c.textBaseline='middle';c.font='bold 209px Georgia, serif';
  c.fillText(mark,w/2,h/2+7)
 })
}
function contact(parent,width,height,y,weight,shape){
 const texture=paint(512,256,(c,w,h)=>{
  c.fillStyle='#160908';c.filter='blur(14px)';c.beginPath();
  if(shape==='box')c.roundRect(29,25,w-58,h-50,22);
  else {c.ellipse(177,128,64,78,0,0,PI*2);c.rect(180,103,278,50);c.ellipse(74,128,49,60,0,0,PI*2)}
  c.fill()
 });
 const o=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture,transparent:true,opacity:weight,depthWrite:false}));
 o.rotation.x=-PI/2;o.position.y=y;parent.add(o);return o
}
let grainCache,modelCache;
export async function inspect(canvas,failed,spec){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
 if(!gl)throw Error('WebGL2 unavailable');
 let broken=false;
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
 renderer.debug.onShaderError=()=>{broken=true};
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.84;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,60);
 scene.background=new T.Color(0x291817);
 const needsKeys=!spec||['lock','silver','tray'].includes(spec.type);
 let file;
 if(needsKeys){
  try{modelCache??=new GLTFLoader().loadAsync('studio/key.glb?v=18');file={scene:(await modelCache).scene.clone()}}
  catch(err){modelCache=null;renderer.dispose();throw err}
 }
 const gen=new T.PMREMGenerator(renderer),env=new RoomEnvironment(),lightMap=gen.fromScene(env,.04);
 scene.environment=lightMap.texture;scene.environmentIntensity=.61;env.dispose();gen.dispose();
 seed=1049;grainCache??={wood:grain('wood'),nap:grain('nap'),metal:grain('metal')};
 const textures=Object.fromEntries(Object.entries(grainCache).map(([k,a])=>[k,a.map(tex=>tex.clone())]));
 function finish(mesh,name){
  const [color,metalness,roughness,kind]=palette[name];
  const [map,normalMap,roughnessMap]=textures[kind];
  const m=mesh.material=new T.MeshPhysicalMaterial({color,map,metalness,roughness,normalMap,roughnessMap});
  m.normalScale.setScalar(kind==='metal'?.28:kind==='wood'?.38:.55);
  if(name==='soft'||name==='wine'){m.sheen=1;m.sheenRoughness=.7;m.sheenColor.set(0x662435)}
  if(name==='blue'||name==='wood'){m.clearcoat=.32;m.clearcoatRoughness=.43}
  mesh.castShadow=name!=='wood';mesh.receiveShadow=true;
  if(name==='wood'){mesh.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*28.44);relief(m)}
  else projection(mesh,kind==='nap'?.47:.36)
 }
 const floor=new T.Mesh(new T.PlaneGeometry(320,320));floor.rotation.x=-PI/2;finish(floor,'wood');scene.add(floor);
 if(spec)return tabletop({T,canvas,renderer,scene,camera,paint,floor,contact,finish,lightMap,file,spec,failed,broken:()=>broken});
 const base=new T.Group(),lid=new T.Group(),key=new T.Group(),pivot=new T.Group(),mount=new T.Group();
 scene.add(base,pivot,mount);pivot.add(lid);mount.add(key);pivot.position.set(0,.92,-1.37);lid.position.copy(pivot.position).negate();key.position.y=-1.02;
 const nodes={};
 for(const o of [...file.scene.children]){
  const [part,material]=o.name.split('_');finish(o,material);nodes[o.name]=o;
  ({key,lid,case:base})[part].add(o)
 }
 const scuff=paint(512,80,(c,w,h)=>{
  for(let i=0;i<400;i++){c.fillStyle='rgba(237,185,118,'+(rand()*.65)+')';c.fillRect(rand()*w,35+rand()*10,rand()*42,rand()*2.2)}
  for(let i=0;i<28;i++){c.strokeStyle='#e6a67477';const x=rand()*w;c.beginPath();c.moveTo(x,42);c.lineTo(x+rand()*16,42-rand()*33);c.stroke()}
 });
 // Generate projected details in the original coordinates before parenting.
 for(const group of [key,lid,base]){
  for(const o of group.children)o.updateMatrixWorld()
 }
 for(const [object,pos] of [['case_oxblood',[-2,.65,1.47]],['case_oxblood',[1.94,.65,1.47]],['case_gold',[-1.4,.28,1.48]]]){
  base.add(decal(nodes[object],scuff,pos,[0,0,0],[1.23,.22,.21],.45))
 }
 key.add(decal(nodes.key_brass,ink('K17'),[-1.994,.95,0],[PI/2,0,0],[.71,.36,.065]));
 const star=paint(256,256,(c)=>{
  c.translate(128,128);c.fillStyle='#fbd597';c.beginPath();
  for(let i=0;i<16;i++){const a=i*PI/8,r=i%2?25:i%4?72:120;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill()
 });
 key.add(decal(nodes.key_brass,star,[-1.996,1.07,0],[-PI/2,0,0],[.55,.55,.055],.65));
 const emblem=paint(1024,256,(c)=>{
  c.fillStyle='#efc586';c.textAlign='center';c.font='italic 136px Georgia,serif';c.fillText('After Six',512,147);
  c.font='36px serif';c.fillText('N E W   Y O R K',512,216)
 });
 lid.add(decal(nodes.lid_soft,emblem,[0,.86,0],[PI/2,0,0],[3.6,.9,.09],.55));
 const shadow=contact(scene,6.25,3.8,.008,.94,'box'),ao=contact(base,5.65,2.14,.919,.76,'key');
 const sun=new T.DirectionalLight(0xffdfbc,2.45);sun.position.set(-4,7,3);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-4,right:4,bottom:-4,top:4,near:1,far:16});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.009;sun.shadow.bias=-.00015;scene.add(sun);
 const rim=new T.PointLight(0xb6d5ff,17);rim.position.set(3.2,3.9,-1.9);scene.add(rim);
 const fill=new T.PointLight(0xffb257,8);fill.position.set(-3,1.7,2.1);scene.add(fill);
 let opened=0,lift=0,spin=0,tilt=0,yaw=0,zoom=0,handle=0,dead=false,prev=0;
 const target={open:1,lift:0,spin:0,tilt:0,yaw:0,zoom:0},state={still:false};
 function wake(){if(!dead&&!handle)handle=requestAnimationFrame(frame)}
 function frame(now){
  handle=0;if(dead||!canvas.isConnected)return;
  const dt=Math.max(.001,Math.min(.045,(now-prev)/1000));prev=now;
  let moving=false;
  function step(x,y,speed){
   if(state.still||Math.abs(x-y)<.0008)return y;
   moving=true;return x+(y-x)*(1-Math.exp(-dt*speed))
  }
  opened=step(opened,target.open,3.9);
  lift=step(lift,opened>.87?target.lift:0,5);
  spin=step(spin,target.spin,5);tilt=step(tilt,target.tilt,8);yaw=step(yaw,target.yaw,8);zoom=step(zoom,target.zoom,5);
  pivot.rotation.x=-opened*1.94;
  mount.position.set(zoom*.94,1.02+lift*1.82,lift*.91);
  mount.rotation.set(lift*(.63+spin+tilt),yaw*lift,lift*.075,'YXZ');
  ao.material.opacity=.83*Math.exp(-lift*5);
  const radius=Math.max(1,1.44/camera.aspect);
  camera.position.set((.84+yaw*.65)*(1-lift),8.6-lift*2.7,6.5+lift*1.4);
  const aim=v(-zoom*.93,1.46+lift*1.38,.87*lift-.15);
  camera.position.sub(aim).multiplyScalar(radius*(1.06-.06*lift-.38*zoom)).add(aim);
  camera.lookAt(aim);
  renderer.render(scene,camera);
  if(broken){failed();return}
  if(moving)wake()
 }
 function resize(){
  const {clientWidth:w,clientHeight:h}=canvas;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();wake()
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 let pointer;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY,target.yaw,target.tilt]};
 canvas.onpointermove=e=>{if(pointer){target.lift=1;target.yaw=T.MathUtils.clamp(pointer[2]+(e.clientX-pointer[0])*.009,-.93,.93);target.tilt=T.MathUtils.clamp(pointer[3]+(e.clientY-pointer[1])*.012,-.88,.88);wake()}};
 canvas.onpointerup=canvas.onpointercancel=()=>pointer=null;
 canvas.addEventListener('webglcontextlost',()=>{if(!dead)failed()},{once:true});
 return {
  set(stage,still){state.still=still;target.lift=stage>0?1:0;target.spin=stage>=2?PI:0;target.zoom=stage===3?1:0;target.yaw=target.tilt=0;wake()},
  dispose(){dead=true;observer.disconnect();cancelAnimationFrame(handle);lightMap.dispose();scene.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();for(const t of Object.values(o.material))if(t?.isTexture)t.dispose();o.material.dispose()});renderer.dispose();renderer.forceContextLoss()}
 }
}

export {makeRoom,setting} from './room.mjs';
