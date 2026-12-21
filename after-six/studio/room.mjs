import {direct,ease,phrase,cafeSeat} from './performance.mjs';
import {materialSet,pbr,project,studioLight,edgeWear,reflections} from './surfaces.mjs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {actor} from './cast.mjs';
const V=(...a)=>new T.Vector3(...a),pi=Math.PI,clamp=T.MathUtils.clamp;
const files={},loader=new T.TextureLoader();
let portraitLoad;
async function loadPortraits(){
 if(!portraitLoad)portraitLoad=Promise.all([
  new GLTFLoader().loadAsync('studio/heads33.glb'),
  loader.loadAsync('studio/cast33.webp')
 ]).catch(e=>{portraitLoad=null;throw e});
 const [file,base]=await portraitLoad;
 const map=base.clone();map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.anisotropy=4;map.needsUpdate=true;
 return {model:file.scene,map}
}
function load(name){
 if(!files[name])files[name]=(name==='boot'?new GLTFLoader().loadAsync('studio/boot.glb?v=30'):name==='key'?new GLTFLoader().loadAsync('studio/key.glb?v=18'):name==='ensemble'?loader.loadAsync('studio/ensemble.webp?v=22'):name==='booth'?new GLTFLoader().loadAsync('studio/booth.glb?v=20'):loader.loadAsync('art/'+name+'.webp')).catch(err=>{delete files[name];throw err});
 return files[name]
}
const stageMap=['cafe','cafe','cafe','cafe','cafe','hall','hall','hall','studio','studio','studio','floral','floral','move','books','books','books','books','floral','jazz','jazz','home','home','home','loft','books','loft','roof','roof','gallery','gallery','gallery'];
const groups=[[1,2,3,0],[1,2,3,0],[1,2,3,0],[1,2,3,0],[1,2,3,0],[0,1],[1,6],[1,6],[2,1,0],[2,0,1],[2,0,1],[3,2,0],[3,2,0],[0,1],[0,4],[0,4],[1,2],[1,2],[3,1,0],[3,5],[3,5],[1,2,3],[1,3],[1,3],[1,2],[1,6],[1,2],[3,5],[0,4],[2,3,1,0],[2,3,1,0],[2,3,1,0]];
export function setting(c,path){
 let kind=stageMap[c];if(path[2]&&c===14)kind='move';if(path[5]&&c===19)kind='floral';
 const skyline=kind==='roof'?'bridge':kind==='floral'?'city':kind==='jazz'?'night':['home','studio','hall','gallery'].includes(kind)?'bryant':'fifth';
 const standing=['hall','loft','roof','floral','studio','move','gallery'].includes(kind);
 return {kind,standing,skyline,ids:groups[c],key:kind+groups[c].join('')}
}
function texture(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex
}
function mergeStatic(group,direct=false,zones=false){
 const batches=new Map();
 group.updateWorldMatrix(true,true);
 group.traverse(o=>{
  if(!o.isMesh||o.userData.live||o.morphTargetInfluences||(direct&&o.parent!==group))return;
  const x=o.matrixWorld.elements[12],zone=zones?(x<-1.62?'L':x>1.62?'R':'C'):'';
  const id=o.material.id+zone,items=batches.get(id)||[];items.push(o);batches.set(id,items)
 });
 for(const [key,items] of batches){
  const m=items[0].material;
  if(items.length<2)continue;
  const geo=items.map(o=>{
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
   for(const name of Object.keys(g.attributes))if(!['uv','position','normal'].includes(name))g.deleteAttribute(name);
   if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
   return g.applyMatrix4(new T.Matrix4().copy(group.matrixWorld).invert().multiply(o.matrixWorld))
  });
  const result=mergeGeometries(geo);if(!result)continue;
  const joined=new T.Mesh(result,m);joined.receiveShadow=true;joined.castShadow=items.some(o=>o.castShadow);
  for(const item of items){item.removeFromParent();item.geometry.dispose()}group.add(joined)
 }
}
export async function makeRoom(canvas,state,events){
 const {kind,standing,skyline,ids}=setting(state.c,state.path);
 const diner=kind==='cafe'&&ids.length===4;
 const [booth,city,cherry,leather,atlas,caseFile,prints,boot,portraits]=await Promise.all([standing?null:load('booth'),load(skyline),materialSet('cherry'),materialSet('leather'),load('ensemble'),(kind==='cafe'||kind==='floral')?load('key').catch(()=>null):null,['studio','gallery'].includes(kind)?Promise.all(['bryant','fifth','bridge'].map(load)):null,load('boot').catch(()=>null),loadPortraits().catch(e=>{console.warn('Using backup portraits',e);return null})]);
 if(!canvas.isConnected||!events.current())return null;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power',alpha:false});
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.035;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.04,45),fixed=new T.Group();
 scene.background=new T.Color(0x321f25);scene.add(fixed);
 const outdoor=kind==='roof',day=['books','move','loft'].includes(kind),dark=['jazz','gallery','studio'].includes(kind);
 const environment=studioLight(renderer,scene,day,dark);

 let seed=910;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const wear=edgeWear(fixed,texture,rnd);
 function noise(wood){
  return texture(384,384,(c,w,h)=>{
   const pixels=c.createImageData(w,h);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    let v=wood?202+17*Math.sin(j*.44+1.4*Math.sin(i*.0245)+Math.cos(j*.05))+10*Math.cos(j*.13+i*.04):217+8*Math.sin(i*pi/2)*Math.cos(j*pi/2);
    v+=rnd()*32;const k=(i+j*w)*4;
    pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=v;pixels.data[k+3]=255
   }
   c.putImageData(pixels,0,0)
  })
 }
 const cloth=noise(false),timber=noise(true);
 function mat(color,map=null,metalness=0,roughness=.76){return new T.MeshStandardMaterial({color,map,metalness,roughness})}
 const gold=mat(0xe8a854,null,.79,.235),cream=mat(0xffeed9,null,.015,.22),black=mat(0x1d1418,null,.31,.29);
 function woodFinish(tint,rough){
  const m=new T.MeshPhysicalMaterial({color:cherry?tint:0x814031,map:timber,roughness:rough,clearcoat:.32,clearcoatRoughness:.29});
  return pbr(m,cherry,.65,.011)
 }
 const wood=woodFinish(0xffede0,.535),darkWood=woodFinish(0x9e7669,.71);
 const hide=pbr(new T.MeshPhysicalMaterial({color:({books:0x23504b,floral:0x356460,studio:0x344953,gallery:0x22433e,home:0x695165,move:0x434f4d,jazz:0x6a1631})[kind]||0x9a2338,map:cloth,roughness:.55,clearcoat:.18,clearcoatRoughness:.39}),leather,1.1,.008);
 const glow=new T.MeshBasicMaterial({color:0xffe6ac,toneMapped:false}),green=mat(0x336347),wine=mat(0x93203d),pink=mat(0xffada6);
 const materials={walnut:wood,gold,hide,black};
 const sky=city.clone();sky.colorSpace=T.SRGBColorSpace;
 const bg=new T.MeshBasicMaterial({map:sky,toneMapped:false,color:day?0xffefe1:dark?0xb1a6c8:0xe9d7d1});
 function put(g,m,x,y,z,p=fixed){
  if(m===wood||m===darkWood||m===plank){
   const b=g.parameters||{};g=project(g,.73,b.height>b.width*1.35,(x+z+y)*.33)
  }else if(m===hide)g=project(g,1.62);
  const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.castShadow=!m.isMeshBasicMaterial&&m!==glow;o.receiveShadow=true;return o
 }
 function box(m,x,y,z,w,h,d,r=0,p){
  return put(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z,p)
 }
 function disc(m,x,y,z,r,h,top=r,p){return put(new T.CylinderGeometry(top,r,h,20),m,x,y,z,p)}
 function ball(m,x,y,z,r,p){return put(new T.SphereGeometry(r,r<.036?7:12,r<.036?4:8),m,x,y,z,p)}
 function plane(m,x,y,z,w,h,p){return put(new T.PlaneGeometry(w,h),m,x,y,z,p)}
 function label(text,x,y,z,w,h,color='#ffe0a2',p){
  const map=texture(768,144,c=>{c.font='italic 100px Georgia, serif';c.textAlign='center';c.fillStyle=color;c.fillText(text,384,104,731)});
  return plane(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z,w,h,p)
 }
 const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,3,64,64,64);g.addColorStop(0,'#1c0804cc');g.addColorStop(1,'#18060500');c.fillStyle=g;c.fillRect(0,0,128,128)
 })});
 function shadow(x,y,z,w,h,live=false){
  const o=plane(live?shade.clone():shade,x,y,z,w,h,live?scene:fixed);o.rotation.x=-pi/2;o.renderOrder=2;return o
 }
 const panel=mat(({studio:0x3f4857,floral:0x2d5947,books:0x2d4b42,loft:0xceaf8a,move:0xa27b63,gallery:0x33515a,jazz:0x641d2f})[kind]||0x32433e,cloth);
 const plank=woodFinish(0xcaac98,.79);
 for(let j=0;j<29;j++)box(plank,0,-.045,j*.22-2,10,.087,.217);
 if(!outdoor){
  box(panel,-2.61,1.66,-1.47,5.25,3.8,.14);
  box(darkWood,-2.65,.53,-1.33,5.4,1.05,.14);box(gold,-2.61,1.06,-1.25,5.31,.024,.069);
  box(wood,-2.63,2.52,-1.36,5.28,.13,.14);
  box(black,0,3.05,0,11,.12,7);
  for(let i=0;i<13;i++)box(wood,-i*.45,.525,-1.235,.06,1.01,.07);
  for(let i=0;i<8;i++){
   const x=-.16+i*.72;
   box(black,x,1.56,-1.42,.056,3.2,.09);box(gold,x,1.56,-1.366,.011,3.2,.014)
  }
  for(const y of [.7,1.66,2.35]){
   box(black,2.45,y,-1.4,5.3,.048,.095);
   box(wood,2.45,.65,-1.34,5.3,.134,.23)
  }
  plane(bg,1.46,1.44,-2.43,7.27,4.12);
  for(const d of [-1,1])box(panel,4.85*d,1.5,.4,.12,3,4);
 }else{
  plane(bg,0,1.67,-3,14,6.1);
  box(black,0,.972,-1.16,10,.06,.067);
  for(let i=-26;i<=26;i++)box(black,i*.183,.48,-1.16,.024,.96,.024)
 }
 function poster(x,y,w,h,title){
  box(wood,x,y,-1.329,w+.091,h+.08,.087);
  box(gold,x,y,-1.277,w+.04,h+.03,.02);
  const map=texture(384,512,(c,w,h)=>{
   c.fillStyle=kind==='gallery'?'#ffcfa9':'#f0d39e';c.fillRect(0,0,w,h);c.fillStyle='#bc5436';c.beginPath();c.arc(207,189,121,0,pi*2);c.fill();
   c.fillStyle='#20343b';for(let i=0;i<16;i++){const y=205+rnd()*173;c.fillRect(24+21*i,y,23,403-y)}
   c.fillRect(165,135,63,260);c.fillRect(177,88,42,158);c.fillRect(196,33,5,195);
   c.font='bold 34px Georgia,serif';c.textAlign='center';c.fillText(title,192,457,336)
  });plane(mat(0xffffff,map),x,y,-1.26,w,h)
 }
 if(kind==='books'||kind==='home'){
  const spines=[green,wine,cream,wood,black,hide];
  for(let j=0;j<4;j++){
   const y=1.069+j*.35;box(wood,-.907,y,-1.13,1.41,.03,.35);
   for(let k=0;k<19;k++){
    const x=-1.52+k*.068,h=.177+rnd()*.14;
    box(spines[Math.floor(rnd()*6)],x,y+.015+h/2,-1.13,.061,h,.24);
    box(gold,x,y+h-.039,-1.006,.059,.009,.006)
   }
  }
 }else if(kind==='floral'){
  for(let j=0;j<2;j++){
   const y=1.13+j*.65;box(wood,-.9,y,-1.13,1.41,.04,.45);
   for(let k=0;k<3;k++)flowers(-1.38+k*.48,y+.021,-1.12,.8+rnd()*.3)
  }
 }else if(kind==='loft'){
  poster(-1.32,1.63,.69,.97,'SOHO');
 }else if(kind==='hall'){
  for(let k=0;k<4;k++){
   const x=-1.43+k*.335;
   for(let j=0;j<3;j++){
    const y=1.24+j*.282;
    box(wood,x,y,-1.265,.319,.267,.083);
    box(darkWood,x,y+.066,-1.219,.24,.024,.031);
    ball(gold,x+.112,y-.065,-1.207,.016)
   }
  }
 }else if(kind==='studio'||kind==='gallery'){
  for(let k=0;k<3;k++)poster(-1.43+k*.47,1.6+k*.052,.38,.55,['WEST','AFTER SIX','EAST'][k])
 }else if(kind==='move'){
  for(let j=0;j<5;j++){
   box(wood,-1.065+(j%2)*.128,.261+j*.413,-1.055,.806,.409,.534,.011);
   box(cream,-1.065+(j%2)*.128,.261+j*.413,-1.055,.113,.412,.544)
  }
 }else if(!outdoor)poster(-1.04,1.62,.59,.78,kind==='jazz'?'BLUE NOTE':'MANHATTAN');
 const lightTexture=texture(96,96,c=>{
  const g=c.createRadialGradient(48,48,1,48,48,48);g.addColorStop(0,'#ffc46065');g.addColorStop(.32,'#ffb05629');g.addColorStop(1,'#ff903300');c.fillStyle=g;c.fillRect(0,0,96,96)
 });
 const halo=new T.SpriteMaterial({map:lightTexture,blending:T.AdditiveBlending,depthWrite:false});
 function lamp(x,y,z,r){
  disc(black,x,(y+3)/2,z,.008,3-y);
  disc(gold,x,y+.08,z,r,.16,.054);
  disc(glow,x,y,z,r,.024);disc(gold,x,y-.016,z,r+.005,.012);ball(glow,x,y-.022,z,.045);
  const spark=new T.Sprite(halo);spark.position.set(x,y-.04,z);spark.scale.setScalar(r*3.1);fixed.add(spark)
 }
 if(!outdoor){for(const x of [-2.84,-1.44,.02,1.63,3.14])lamp(x,(standing?2.54:1.85)+Math.abs(x)*.04,-.36,.222)}
 if(outdoor||kind==='jazz'){
  for(let i=-21;i<=21;i++){
   const x=i*.213,y=(outdoor?2.036:1.79)+.29*Math.pow(Math.sin(x*.98),2);
   ball(glow,x,y,-.55,.03);box(black,x,y+.046,-.55,.219,.009,.009).rotation.z=.28*Math.sin(x*1.96)
  }
 }
 function flowers(x,y,z,scale=1){
  shadow(x,y+.002,z,.338*scale,.291*scale);
  const pot=disc(gold,x,y+scale*.103,z,.091*scale,.208*scale,.113*scale);
  for(const [h,r] of [[.013,.094],[.178,.112],[.208,.116]])disc(gold,x,y+h*scale,z,r*scale,.008*scale);
  const colors=[pink,wine,cream];
  for(let i=0;i<8;i++){
   const a=i*2.399,r=.155*scale*Math.sqrt(i/8),dx=Math.sin(a)*r,dz=Math.cos(a)*r,dy=(.35+.15*rnd())*scale;
   const stem=put(new T.CylinderGeometry(.004,.005,dy,5),green,x+dx*.5,y+dy*.5,z+dz*.5);
   stem.rotation.z=-Math.atan2(dx,dy);stem.rotation.x=Math.atan2(dz,dy);
   const hue=colors[i%3],radius=.053*scale;
   const rose=new T.Group();rose.position.set(x+dx,y+dy,z+dz);rose.rotation.set(-.27-.18*Math.cos(a),Math.sin(a)*.56,a);fixed.add(rose);
   for(let j=0;j<8;j++){
    const angle=j*2.399,dist=radius*Math.sqrt(j/8)*.68;
    const petal=put(new T.SphereGeometry(radius*(.42+j*.02),5,3),hue,dist*Math.sin(angle),dist*Math.cos(angle),radius*(.54-j*.027),rose);
    petal.scale.set(1,.68,.236);petal.rotation.set(.85*Math.cos(angle),-.85*Math.sin(angle),-angle)
   }
   for(let j=0;j<3;j++){
    const angle=j*2.094;
    const sepal=put(new T.SphereGeometry(radius*.46,4,3),green,radius*.61*Math.sin(angle),radius*.61*Math.cos(angle),-radius*.08,rose);
    sepal.scale.set(.4,1.14,.28);sepal.rotation.z=-angle
   }
   ball(gold,x+dx,y+dy+.012*scale,z+dz+.029*scale,.011*scale);
   const leaf=ball(green,x+dx,y+dy*.74,z+dz,.035*scale);leaf.scale.set(.7,1.78,.26);leaf.rotation.z=a;leaf.rotation.y=.35
  }
 }
 const bottleGlass=[0x132d20,0x552a1d,0x2b2218].map(color=>mat(color,null,.17,.185));
 const cups=[],coffeeMat=mat(0x291008,null,.01,.106);
 const roast=texture(196,196,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(91,97,8,98,98,100);
  g.addColorStop(0,'#2d1006');g.addColorStop(.79,'#511b09');g.addColorStop(.94,'#b57642');g.addColorStop(1,'#563019');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(let i=0;i<420;i++){
   const a=rnd()*pi*2,r=80+rnd()*17;ctx.fillStyle=i%3?'#ffc48782':'#652f19b8';ctx.beginPath();ctx.arc(98+Math.cos(a)*r,98+Math.sin(a)*r,.3+rnd()*1.9,0,2*pi);ctx.fill()
  }
 });
 coffeeMat.map=roast;coffeeMat.color.set(0xffffff);
 function porcelain(x,y,z,parent,scale){
  function lathe(profile){
   return put(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r*scale,h*scale)),40),cream,x,y,z,parent)
  }
  lathe([[0,0],[.052,0],[.056,.004],[.102,.012],[.107,.018],[.103,.021],[.068,.011],[0,.008]]);
  lathe([[0,.01],[.039,.01],[.04,.017],[.054,.027],[.064,.051],[.071,.098],[.072,.125],[.07,.128],[.067,.126],[.064,.099],[.057,.05],[0,.034]]);
  const h=put(new T.TorusGeometry(.026*scale,.0065*scale,9,24),cream,x+.074*scale,y+.081*scale,z,parent);h.scale.y=1.15;
  for(const [a,b] of [[.0715,.118],[.105,.019]]){
   put(new T.TorusGeometry(a*scale,.0014*scale,6,40),gold,x,y+b*scale,z,parent).rotation.x=pi/2
  }
  const drink=put(new T.CircleGeometry(.066*scale,40),coffeeMat,x,y+.11*scale,z,parent);drink.rotation.x=-pi/2
 }
 const bookstore=kind==='books'||kind==='studio'||kind==='home';
 const counterName=({cafe:'West Village',hall:'4 B',studio:'Mara  /  Studio',floral:'Liv Floral',move:'SoHo',books:'Bell Books',jazz:'Blue Hour',home:'West Village',loft:'2 A',roof:'Brooklyn',gallery:'Zoe   /   01'})[kind];
 const entrance=kind==='hall'||kind==='loft';
 if(!entrance){
 box(darkWood,-2.58,.425,-.15,1.91,.85,.85);
 for(let i=0;i<14;i++)box(wood,-3.45+i*.133,.43,.288,.122,.77,.045,.009);
 box(gold,-2.58,.845,-.15,1.96,.041,.88);const barTop=box(wood,-2.58,.895,-.15,2,.065,.91,.016);
 wear(barTop,[-2.63,.917,.305],[1.68,.083,.073]);
 label(counterName,-2.58,.61,.321,1.4,.29);
 }
 if(entrance){
  const enamel=kind==='loft'?mat(0x335056,cloth):wood;
  const jamb=kind==='loft'?mat(0xe4ccab,cloth):darkWood;
  for(const x of [-3.35,-1.99])box(jamb,x,1.18,-1.162,.097,2.38,.22,.006);
  box(jamb,-2.67,2.36,-1.16,1.51,.112,.22);
  const door=box(enamel,-2.67,1.15,-1.216,1.32,2.3,.16,.012);
  wear(door,[-2.019,1.142,-1.136],[.96,.07,.058],pi/2);
  for(let y of [.56,1.57]){box(darkWood,-2.67,y,-1.117,1.09,.86,.05);box(enamel,-2.67,y,-1.08,1.03,.79,.05)}
  box(darkWood,-2.67,1.65,-1.042,.388,.166,.043,.013);
  label(kind==='loft'?'2 A':'4 B',-2.67,1.65,-1.013,.395,.126);
  box(gold,-2.19,1.214,-1.02,.114,.245,.052,.009);
  ball(gold,-2.19,1.26,-.957,.056);
  ball(black,-2.19,1.166,-.988,.015);box(black,-2.19,1.149,-.984,.016,.028,.023);
  box(wine,-2.67,.008,-.36,1.31,.014,.779);
  for(const d of [-1,1])box(gold,-2.67,.017,-.36+d*.319,1.21,.004,.014);
 }else if(!outdoor){
  const spines=[green,wine,cream,wood,black,hide];
  for(let j=0;j<3;j++){
   const y=1.02+j*.405;box(wood,-2.72,y,-1.164,1.99,.052,.39);
   if(bookstore)for(let k=0;k<23;k++){
    const x=-3.63+.081*k,h=.235+rnd()*.113;
    box(spines[Math.floor(rnd()*6)],x,y+.025+h/2,-1.13,.076,h,.24);
    box(gold,x,y+h-.039,-1.006,.07,.009,.006)
   }
   else if(kind==='floral')for(let k=0;k<4;k++)flowers(-3.42+k*.46,y+.03,-1.16,.7);
   else for(let k=0;k<9;k++){
    const x=-3.56+k*.204;
    const bottle=bottleGlass[(j+k)%3],h=.18+rnd()*.058;
    const profile=[[0,.026],[.041,.026],[.047,.031],[.047,h],[.044,h+.013],[.025,h+.031],[.02,h+.044],[.019,h+.119],[0,h+.119]];
    put(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),16),bottle,x,y,-1.122);
    disc(k%3?gold:wine,x,y+h+.102,-1.122,.021,.048);
    disc(k%4?cream:wine,x,y+.12,-1.122,.0476,.075);
    disc(gold,x,y+.148,-1.122,.048,.004);
    ball(k%4?wine:gold,x,y+.12,-1.077,.014).scale.z=.3
   }
  }
 }
 if(kind==='cafe'){
  const steel=mat(0xc8bcac,null,.89,.23);
  shadow(-2.8,.93,-.117,.94,.658);
  box(black,-2.8,1.134,-.18,.59,.418,.439,.052);
  const face=box(gold,-2.8,1.245,.051,.56,.14,.051,.016);
  wear(face,[-2.8,1.301,.075],[.53,.042,.024]);
  box(black,-2.8,1.244,.079,.53,.107,.012,.005);
  box(steel,-2.8,.943,.007,.58,.033,.31,.009);
  for(let i=0;i<32;i++)box(black,-3.059+i*.0167,.962,.097,.008,.003,.117);
  for(const d of [-1,1]){
   const x=-2.8+d*.142;
   const group=disc(steel,x,1.156,.084,.054,.041);group.castShadow=true;
   disc(gold,x,1.139,.084,.056,.011);disc(black,x,1.12,.084,.029,.026);
   const handle=disc(black,x+.07*d,1.15,.126,.012,.14,.018);handle.rotation.z=pi/2;handle.rotation.y=-d*.33;
   porcelain(x,.965,.078,fixed,.745);
   for(let j=-1;j<2;j++){
    const button=disc(steel,x+j*.048,1.245,.096,.014,.025);button.rotation.x=pi/2
   }
   box(glow,x,1.278,.086,.057,.004,.003);
   box(gold,-2.8+d*.273,1.063,.078,.024,.219,.047,.006)
  }
  const dial=disc(cream,-2.8,1.242,.086,.041,.018);dial.rotation.x=pi/2;
  put(new T.TorusGeometry(.041,.006,6,32),gold,-2.8,1.242,.097);
  box(black,-2.81,1.252,.098,.003,.035,.002).rotation.z=.76;
  for(let k=0;k<11;k++){
   const a=(k-5)*.417;
   box(black,-2.8+.031*Math.sin(a),1.242+.031*Math.cos(a),.099,.002,.006,.003).rotation.z=-a
  }
  const spill=new T.PointLight(0xffcc89,1.95,2.4);spill.position.set(-2.44,1.83,.24);scene.add(spill)
 }
 if(kind==='jazz'){
  box(black,-2.6,1.28,-.43,1.82,.719,.41,.035);
  for(let j=0;j<28;j++){
   box(cream,-3.372+j*.057,.952,.042,.054,.043,.249);
   if(j%7!==2&&j%7!==6)box(black,-3.346+j*.057,.986,-.014,.029,.045,.152)
  }
  label('Kit',-2.61,1.34,-.21,.55,.138)
 }
 if(kind==='gallery'){poster(-2.66,1.66,1.39,1.26,'AFTER SIX')}
 if(kind==='move')for(let j=0;j<3;j++){
  const x=entrance?-3.51:-2.68+j*.33,y=entrance?.207+j*.414:1.132+j*.414;
  box(wood,x,y,0,.56,.41,.4);box(cream,x,y,.202,.084,.41,.01)
 }
 if(entrance){
  disc(wood,-1.75,.412,-.645,.163,.824);
  disc(gold,-1.75,.831,-.645,.177,.024);
  flowers(-1.75,.843,-.645,.93)
 }else flowers(-1.905,.93,.037,.83);
 const shelf=box(wood,2.47,.66,-.48,1.88,.11,.63,.03);
 wear(shelf,[2.52,.695,-.165],[1.49,.082,.095]);
 for(const x of [1.73,3.16])box(darkWood,x,.334,-.46,.092,.66,.42);
 flowers(2.82,.72,-.47,kind==='floral'?1.72:1.04);
 shadow(2.1,.718,-.47,.867,.63);
 for(let i=0;i<4;i++){
  const book=new T.Group();book.position.set(2.1,.743+i*.049,-.47);book.rotation.y=i*.127-.13;fixed.add(book);
  const cover=[wine,green,black,wine][i];
  box(cream,0,0,0,.473,.037,.296,.003,book);
  for(let d of [-1,1])box(cover,0,d*.021,0,.485,.006,.314,.002,book);
  box(cover,0,0,.152,.485,.048,.016,.006,book);
  for(let d of [-1,1])box(gold,.193*d,0,.161,.006,.041,.003,0,book)
 }
 // The booth shares a standard table height with the seated rigs.
 for(const orig of booth?.scene.children||[]){
  const g=orig.geometry.clone(),a=g.attributes.position,uv=[];
  for(let j=0;j<a.count;j++)uv.push(a.getX(j),a.getY(j)+a.getZ(j));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const model=put(g,materials[orig.name],0,0,0);
  if(orig.name==='walnut'){
   for(const x of [-.97,.115,.888])wear(model,[x,.753,1.02],[.49,.062,.047])
  }
 }
 if(!standing)shadow(0,.003,.24,3.78,2.42);
 function coffee(x,z){
  cups.push(V(x,.84,z));
  shadow(x,.769,z,.369,.32);shadow(x,.77,z,.229,.193);porcelain(x,.769,z,fixed,diner?.652:.858)
 }
 // Dress the foreground for the action in each location.
 const centre=entrance?-2.64:0;
 const surfaceX=entrance?-1.57:kind==='gallery'?0:kind==='move'?-.04:outdoor?.045:-.22;
 const surfaceZ=entrance?.175:outdoor?.436:.58;
 const cards=mat(0xb68b60,cloth),paper=mat(0xeedcba),tape=mat(0x92663d,null,.04,.45);
 function packing(x,z,y,title){
  box(cards,x,y+.188,z,.60,.376,.43,.009);
  box(tape,x,y+.376,z,.085,.003,.43);
  box(tape,x,y+.317,z+.216,.085,.12,.003);
  box(paper,x,y+.194,z+.217,.34,.101,.003);
  label(title,x,y+.19,z+.22,.307,.068,'#34222a');
  for(const d of [-1,1])box(darkWood,x+.24*d,y+.315,z+.217,.06,.021,.005,.002);
  shadow(x,y+.002,z,.905,.69)
 }
 function pedestal(x,z,r){
  disc(black,x,.027,z,.24,.051,.21);disc(gold,x,.058,z,.185,.021,.16);
  disc(black,x,.399,z,.052,.677,.044);disc(gold,x,.735,z,r,.034);
  disc(wood,x,.758,z,r+.004,.019);
  shadow(x,.004,z,.803,.752)
 }
 function uprights(x,z){
  for(const d of [-1,1])for(const f of [-1,1]){
   box(black,x+d*.583,.366,z+f*.174,.041,.73,.041);
   box(gold,x+d*.583,.062,z+f*.174,.043,.115,.043)
  }
  box(wood,x,.743,z,1.35,.049,.485,.009);
  box(gold,x,.705,z,1.29,.017,.452);
  shadow(x,.005,z,1.8,.87)
 }
 if(entrance){
  pedestal(surfaceX,surfaceZ,.255);
  box(wine,-2.61,.011,.64,2.41,.016,1.21);
  for(const d of [-1,1])box(gold,-2.61,.021,.64+.513*d,2.31,.003,.009);
  for(const x of [-3.585,-1.746]){
   box(black,x,1.817,-1.26,.105,.376,.085,.018);
   disc(gold,x,1.72,-1.15,.049,.214);
   disc(glow,x,1.89,-1.15,.088,.203,.062);
   const light=new T.Sprite(halo);light.position.set(x,1.91,-1.06);light.scale.setScalar(.68);fixed.add(light)
  }
 }else if(kind==='move'){
  packing(surfaceX,surfaceZ,0,'BOOKS');packing(surfaceX,surfaceZ,.378,'KITCHEN');
  box(tape,surfaceX,.762,surfaceZ,.56,.012,.39);
  packing(-1.102,.22,0,'FRAGILE');packing(-1.045,.22,.38,'MARA');
  packing(.924,-.28,0,'VINYL');
  put(new T.TorusGeometry(.081,.022,10,30),tape,-.91,.785,.21).rotation.x=pi/2;
 }else if(outdoor){
  pedestal(surfaceX,surfaceZ,.287);
  for(const x of [-1.23,1.19]){
   box(wood,x,.24,-.56,.54,.48,.56,.029);
   for(const y of [.054,.446])box(gold,x,y,-.56,.557,.019,.576);
   for(let j=0;j<39;j++){
    const a=2.4*j,h=.38+rnd()*.59;
    const leaf=ball(green,x+.17*Math.cos(a),.47+h*.4,-.54+.161*Math.sin(a),.05);
    leaf.scale.set(.73,h*11,.28);leaf.rotation.z=.51*Math.cos(a);leaf.rotation.y=a
   }
  }
  for(const x of [-.99,.99]){
   disc(black,x,.596,.54,.128,.045);
   disc(gold,x,.31,.54,.02,.57);
   disc(black,x,.03,.54,.14,.06);
   disc(glow,x,.687,.54,.061,.14,.055);disc(gold,x,.768,.54,.07,.015);
   const bulb=new T.Sprite(halo);bulb.position.set(x,.69,.604);bulb.scale.setScalar(.52);fixed.add(bulb)
  }
 }else if(kind==='floral'){
  uprights(-.246,surfaceZ);
  flowers(-.727,.77,.604,.81);flowers(.236,.77,.596,.584);
  for(const x of [-1.25,1.212]){
   box(wood,x,.286,.19,.477,.57,.422,.012);flowers(x,.578,.19,1.46);
   for(let j=0;j<5;j++)box(darkWood,x,.043+j*.111,.407,.472,.014,.013)
  }
  for(let j=0;j<14;j++){
   const petal=ball(j%2?pink:wine,rnd()*.712-.57,.772,.76-.087*rnd(),.014);
   petal.scale.set(1.37,.19,.85);petal.rotation.y=j
  }
  label('Liv Floral',-.239,.656,.817,.546,.094);
  box(darkWood,-.239,.65,.798,.684,.135,.021,.008)
 }else if(kind==='studio'||kind==='gallery'){
  const gallery=kind==='gallery';
  if(gallery){
   box(cream,0,.382,.58,.624,.765,.426);box(black,0,.758,.58,.63,.018,.434);
   label('Z O E',0,.64,.797,.271,.071,'#46252a')
  }else{
   uprights(-.21,surfaceZ);
   box(black,.17,.859,.638,.202,.16,.149,.015);
   for(let k=0;k<4;k++)disc(k===2?gold:black,.17,.85,.724+.024*k,.076,.035).rotation.x=pi/2;
   ball(mat(0x1d2b37,null,.55,.12),.17,.85,.808,.038)
  }
  const wall=mat(gallery?0xe0d5bf:0x413c43,cloth);
  box(wall,0,1.45,-1.018,3.54,2.9,.074);
  for(const [j,x] of [-1.19,0,1.19].entries()){
   const t=prints[j].clone();t.colorSpace=T.SRGBColorSpace;
   const photo=new T.MeshBasicMaterial({map:t,toneMapped:false});
   box(black,x,1.59,-.948,.867,1.245,.049);box(paper,x,1.59,-.915,.818,1.196,.024);
   plane(photo,x,1.614,-.898,.731,1.01);
   box(gold,x,2.258,-.862,.527,.034,.054);
   box(glow,x,2.235,-.862,.502,.012,.04);
   label(['01   ·   MIDTOWN','02   ·   CHELSEA','03   ·   BROOKLYN'][j],x,1.051,-.896,.39,.036,'#312125')
  }
  if(!gallery){
   for(const d of [-1,1]){
    const x=1.263*d;
    disc(black,x,.87,.115,.013,1.724);
    for(let n=0;n<3;n++)box(black,x,.042,.115,.468,.026,.031).rotation.y=n*pi/3;
    const softbox=disc(black,x,1.866,.115,.33,.31,.115);softbox.rotation.x=-pi/2;softbox.rotation.z=d*.5;
    const diffuser=disc(glow,x-d*.079,1.866,.256,.324,.012);diffuser.rotation.copy(softbox.rotation)
   }
  }
 }

 else if(!standing){
  // Keep the saucers beyond the fingertips at full seated reach.
  if(diner){coffee(-.708,.817);coffee(.651,.758);coffee(.282,.792)}
  else{if(ids.length>2){coffee(-.918,.74);coffee(.884,.726)}coffee(.411,.736)}
 }
 // Coffee vapour rises in two translucent strands. No per-frame texture uploads.
 const vapour=[],cupZ=standing?.695:.759;
 if(['cafe','books','home','roof'].includes(kind)){
  const clock={value:0};
  for(const [i,p] of [...cups,V(-.22,.84,cupZ)].entries()){
   const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{time:clock,phase:{value:1.75*i}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float time,phase;
     void main(){
      float y=v.y,t=time*1.55+phase,a=8.*y-t;
      float u=v.x-.5-.085*sin(a)*y-.052*cos(t*.81-13.*y);
      float r=.035+.104*y;
      float d=(u-.072)/r,e=(u+.079+.048*cos(11.*y-t*.8))/r;
      float fades=smoothstep(.0,.13,y)*(1.-smoothstep(.21,1.,y));
      float vapor=.129*fades*(.81+.19*sin(12.*y-1.6*t))*(exp(-d*d)+.64*exp(-e*e));
      gl_FragColor=vec4(1.,.945,.84,vapor);
     }`
   });
   const last=i===cups.length;
   const o=plane(m,last&&standing?surfaceX:p.x,last?1.011:.978,last&&standing?surfaceZ:p.z,.159,.217,scene);
   o.castShadow=o.receiveShadow=false;o.renderOrder=3;vapour.push(o)
  }
 }
 function drift(){
  if(!vapour.length)return;
  vapour[0].material.uniforms.time.value=state.still?0:seconds;
  vapour.at(-1).visible=state.prop==='cup'
 }

 const tex=atlas.clone();tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const suits=ids.map((n,j)=>{

  const a=actor(scene,n,tex,cloth,standing,boot?.scene,portraits);
  for(const upper of a.upperArms)mergeStatic(upper,true);
  mergeStatic(a.head);for(const hand of a.hands){mergeStatic(hand,true);for(const joint of hand.userData.joints)mergeStatic(joint,true)}
  for(const arm of a.forearms)mergeStatic(arm,true);
  mergeStatic(a.body,true);mergeStatic(a.root,true);
  for(const part of a.root.children)if(part.isMesh)part.castShadow=false;
  if(standing){
   const x=(j-(ids.length-1)*.5)*(entrance?1.39:ids.length===4?.635:ids.length===3?.724:outdoor?.694:.838);
   const z=entrance?(j?-.24:-.102):ids.length>2?(Math.abs(x)>.5?.026:-.174):-.055;
   a.root.position.set(centre+x,0,z);a.root.rotation.y=-Math.sign(x)*.159;
   a.ground=shadow(centre+x,.026,z,.601,.483,true);
   a.floorShades=a.legs.map(()=>shadow(0,.025,0,.209,.339,true));
   return a
  }
  a.root.position.set((j-(ids.length-1)*.5)*(ids.length===4?.66:.761),0,.031);
  a.root.rotation.y=-a.root.position.x*.081;
  if(diner){
   // Angle the two end seats inwards, leaving the space between Bea and Zoe for the case.
   const [x,z,yaw]=cafeSeat(n);
   a.root.position.set(x,0,z);a.root.rotation.y=yaw
  }
  shadow(a.root.position.x,.771,.488,.543,.235);
  return a
 });
 const cameo=new T.Group();scene.add(cameo);cameo.position.set(-.22,.773,.695);
 const contact=shadow(-.22,.770,.695,.38,.28,true);
 if(standing){cameo.position.set(surfaceX,.773,surfaceZ);contact.position.set(surfaceX,.77,surfaceZ)}
 const palms=standing?[]:suits.flatMap(a=>a.hands.map(hand=>({hand,shade:shadow(0,.770,0,.179,.235,true)})));
 const temp=new T.Vector3();
 const glass=mat(0x0f141f,null,.42,.19);
 // The same hinged case is used in the dialogue and in the inspection scene.
 const gift=new T.Group(),hinge=new T.Group(),lid=new T.Group();
 scene.add(gift);gift.add(hinge);hinge.add(lid);gift.scale.setScalar(.041);
 hinge.position.set(0,.92,-1.37);lid.position.copy(hinge.position).negate();
 const giftShadow=shadow(0,.771,.56,.37,.229,true);
 if(caseFile){
  const palette={oxblood:mat(0x75192b,cloth),soft:mat(0x631431,cloth),wine:mat(0x5c1529,cloth),
    gold,blue:mat(0x2659d1,null,.14,.29),brass:mat(0xffc362,null,.83,.31),navy:mat(0x0d215f),
    dark:mat(0x42291c,null,.7,.5),nickel:mat(0xe5ddd7,null,.87,.24)};
  for(const src of caseFile.scene.children){
   const [part,id]=src.name.split('_'),o=src.clone();
   o.geometry=src.geometry.clone();o.material=palette[id]||gold;o.castShadow=o.receiveShadow=true;
   (part==='lid'?lid:gift).add(o)
  }
  const stamp=label('After Six',0,.82,0,3.54,.87,'#e1b682',lid);
  stamp.rotation.x=pi/2;
 }
 const canShow=()=>!!caseFile&&((state.c===0&&state.beat===2)||state.c===1||state.c===18);
 function stageGift(age){
  gift.visible=giftShadow.visible=canShow();
  if(!gift.visible)return 0;
  const start=state.c===0;
  const time=state.still?4:age,slide=start?ease((time-.09)/.85):1;
  const open=start?0:state.c===18||state.beat>0?1:ease((time-.45)/.94);
  hinge.rotation.x=-1.94*open;
  gift.rotation.y=.108-.186*slide;
  gift.position.set(state.c===18?-.22:-.681+.157*slide,.772,state.c===18?surfaceZ:.529+.049*slide);
  giftShadow.position.x=gift.position.x;giftShadow.position.z=gift.position.z;
  return start?ease(time/.43)*(1-ease((time-.94)/.62)):0
 }
 const phoneFace=kind!=='cafe'?null:texture(384,760,(ctx,w,h)=>{
  const wash=ctx.createLinearGradient(0,0,w,h);
  wash.addColorStop(0,'#2d1830');wash.addColorStop(.54,'#81334e');wash.addColorStop(1,'#29132e');
  ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#0a080c';ctx.beginPath();ctx.roundRect(134,13,116,32,20);ctx.fill();
  ctx.fillStyle='#ffedde';ctx.textAlign='center';ctx.font='500 93px Arial';ctx.fillText('18:12',192,180);
  ctx.fillStyle='#f9ebf5ef';ctx.beginPath();ctx.roundRect(15,252,354,105,24);ctx.fill();
  ctx.fillStyle='#1bbc68';ctx.beginPath();ctx.arc(64,305,31,0,2*pi);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(64,304,20,16,0,0,2*pi);ctx.fill();
  ctx.textAlign='left';ctx.fillStyle='#231b28';ctx.font='bold 30px Arial';ctx.fillText('Eve Rhodes',108,298);
  ctx.font='25px Arial';ctx.fillText('Greenwich St · 4B',108,332);
  ctx.fillStyle='#ffffff';ctx.fillRect(133,727,118,6);
 });
 const phoneLight=new T.MeshBasicMaterial({map:phoneFace,toneMapped:false});
 const pointLight=new T.PointLight(0xffbace,0,.4);
 scene.add(pointLight);pointLight.position.set(-.22,.865,.695);
 function vibrate(age){
  if(!phoneFace)return;
  const phone=state.c===2;
  const t=state.still?10:age;
  const pulse=phone&&state.beat===0?(1-ease((t-.51)/.28))*(.5+.5*Math.cos(t*11)):0;
  cameo.position.x=-.22+.004*Math.sin(52*t)*pulse;
  if(phone)phoneLight.color.setScalar(.92+.18*pulse);
  pointLight.intensity=phone?.022+.026*pulse:0
 }

 let objKind='';
 function replaceProp(prop){
  cameo.visible=contact.visible=!(prop==='key'&&caseFile)&&!(entrance&&['lock','silver'].includes(prop));
  if(!cameo.visible)return;
  if([2,5,13,22].includes(state.c))prop=state.c===13?'maraBag':'satchel';
  if([7,15,20].includes(state.c))prop='drawer';
  if(objKind===prop)return;objKind=prop;
  if(!standing)contact.position.z=cameo.position.z=prop==='cup'?cupZ:.695;
  contact.scale.set(prop==='cup'?1:1.04,prop==='cup'?1.25:1,1);
  for(const child of [...cameo.children]){child.geometry.dispose();child.removeFromParent()}
  if(prop==='satchel'||prop==='maraBag'){
   box(prop==='maraBag'?green:wine,0,.081,0,.296,.161,.113,.028,cameo);
   box(prop==='maraBag'?green:hide,0,.118,.049,.289,.092,.032,.014,cameo);
   box(gold,0,.078,.069,.056,.042,.008,.006,cameo);
   box(wine,0,.078,.076,.031,.019,.008,.004,cameo);
   ball(gold,0,.078,.082,.009,cameo);
   for(const d of [-1,1]){
    const handle=new T.CatmullRomCurve3([V(-.093,0,0),V(-.063,.055,0),V(0,.069,0),V(.063,.055,0),V(.093,0,0)]);
    put(new T.TubeGeometry(handle,22,.006,8,false),prop==='maraBag'?green:wine,0,.161,d*.023,cameo);
    ball(gold,d*.093,.16,.023,.011,cameo)
   }
   for(let j=-4;j<=4;j++)for(const d of [-1,1])
    box(prop==='maraBag'?darkWood:wine,.027*j,.119,.065,.0016,.083,.0016,0,cameo).rotation.z=d*.52;
  }else if(prop==='drawer'){
   box(darkWood,0,.059,0,.332,.118,.228,.006,cameo);
   box(wood,0,.124,0,.346,.016,.236,.004,cameo);
   box(wood,0,.061,.118,.306,.091,.022,.005,cameo);
   box(gold,0,.061,.144,.105,.012,.013,.005,cameo);
   for(const d of [-1,1])box(gold,.046*d,.061,.134,.012,.013,.022,0,cameo)
  }else if(prop==='cup'){
   porcelain(0,0,0,cameo,diner?.714:1.05)
  }else if(prop==='lock'||prop==='silver'){
   box(darkWood,0,.013,0,.242,.026,.148,.014,cameo);
   const steel=prop==='lock'?gold:cream;
   box(steel,0,.039,0,.141,.02,.026,0,cameo);
   put(new T.TorusGeometry(.031,.01,8,18),steel,-.079,.039,0,cameo).rotation.x=pi/2;
   for(let j=0;j<3;j++)box(steel,.061-.018*j,.039,.018,.012,.02,.038-j*.005,0,cameo);
  }else if(prop==='key'||prop==='tray'){
   box(wine,0,.048,0,.274,.087,.151,.02,cameo);box(gold,0,.076,0,.275,.008,.153,0,cameo);
   box(wine,0,.144,-.073,.272,.144,.034,.012,cameo).rotation.x=-.19;
   box(gold,0,.099,0,.173,.01,.026,0,cameo);disc(panel,-.069,.106,0,.04,.019,.04,cameo)
  }else if(prop==='eve'){
   box(gold,0,.009,0,.127,.017,.24,.009,cameo);
   box(black,0,.017,0,.124,.009,.237,.005,cameo);
   plane(phoneLight,0,.022,0,.113,.222,cameo).rotation.x=-pi/2;
   box(gold,-.064,.01,-.044,.003,.006,.035,0,cameo)
  }else if(prop==='bank'||prop==='phone'){
   box(black,0,.012,0,.12,.02,.212,.009,cameo);box(glass,0,.023,0,.11,.004,.191,0,cameo);box(cream,0,.026,-.036,.078,.002,.033,0,cameo)
  }else{
   box(cream,0,.008,0,.236,.009,.168,0,cameo);box(prop==='print'?hide:gold,0,.016,-.009,.213,.005,.126,0,cameo)
  }
 }
 const fill=new T.HemisphereLight(day?0xffeed9:0xd9e6ff,0xffd0b9,day?1.17:dark?.61:.82);
 const sun=new T.DirectionalLight(0xffdfbf,day?1.95:1.36);sun.position.set(-2.1,4.6,3.2);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-3.5,right:3.5,bottom:-1.6,top:3.4,near:.25,far:12});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(canvas.clientWidth>600?1536:1024,1024);sun.shadow.normalBias=.0022;sun.shadow.bias=-.00015;
 const warm=new T.PointLight(0xffbd76,dark?2.85:2.1,3.5);warm.position.set(centre-1.12,standing?2.42:1.97,.72);
 const pool=new T.PointLight(0xffc78a,dark?2.45:1.96,2.8);pool.position.set(centre+.13,standing?2.56:1.84,.222);scene.add(pool);
 const edge=new T.PointLight(0xb7d8ff,4.4,4);edge.position.set(centre+1.45,standing?2.2:1.96,-.78);
 if(diner){
  // Window light on the right, with a much softer lamp over the table.
  warm.intensity=1.29;pool.intensity=.36;fill.intensity=.43;
  sun.color.setHex(0xffe1d6);sun.intensity=.89;
  edge.color.setHex(0xffad74);edge.intensity=8.31;
  const bounce=new T.DirectionalLight(0xffdecd,1.02);
  bounce.position.set(3.2,1.77,1.39);scene.add(bounce)
 }
 scene.add(fill,sun,warm,edge);
 mergeStatic(fixed,false,true);
 const mirrors=environment&&!standing?reflections(renderer,scene,cherry?.[2]||timber,outdoor):null;
 let shadowTime=-1,dirty=true,slow=0,economy=false,shaderFailed=false;
 renderer.debug.onShaderError=()=>{shaderFailed=true};


 const focus=new T.Vector3(),eye=V(0,1.37,2.88),aim=V(0,1.06,0),target=aim.clone();
 let spot=0,close=-1,pan=0,up=0,live=true,raf=0,prev=0,seconds=0,watch,drag,cue='',paused=false;
 let since=0,blocking=[],voice=phrase(''),shot='',manual=false;
 const pointers=new Map();
 let zoom=1,spanX=1,spanY=1,targetFov=33;
 function notify(){
  events.locate(spot,close<0?-1:suits[close].id,shot,zoom,!!(pan||up||zoom!==1))
 }
 function resetLens(){pan=up=0;zoom=1;drag=null;pointers.clear()}
 const ray=new T.Raycaster();
 function plan(){
  if(manual||state.still||state.beat==null||standing)return '';
  if(state.c===1&&state.first&&caseFile)return 'case';
  if(state.c===2&&state.beat<2)return 'message';
  if(state.cue==='0-2'||state.cue==='1-2'||state.cue==='2-2')return 'bea';
  if(state.cue==='0-1')return 'liv';
  if(suits.length===2&&[7,12,14,15,16,17,19,23,24,25,27,28].includes(state.c))return 'duet';
  return ''
 }
 function compose(){
  shot=plan();direction();
  notify()
 }
 function direction(){
  const groupShot=diner&&spot===0&&close<0&&!shot;
  const lensRatio=groupShot?1.235:1;
  targetFov=360/pi*Math.atan(Math.tan(33*pi/360)/lensRatio);
  const span=1.55/Math.min(1.95,Math.max(.93,camera.aspect));
  if(standing&&close>=0){
   const actor=suits[close],x=actor.root.position.x,h=actor.height+actor.torsoRise;
   focus.set(x+(centre-x)*.074,h+.695,actor.root.position.z+Math.max(1.173,.69/camera.aspect));
   target.set(x,h+.56+(actor.id===3?.04:0),actor.root.position.z+.042)
  }else if(standing&&spot===0){
   const width=entrance?2.52:ids.length===4?2.95:ids.length===3?2.276:outdoor?1.87:2.13;
   // Frame the four full silhouettes in the gallery, including boot tips.
   const gallery=kind==='gallery';
   const dz=Math.max(gallery?3.79:2.416,width*1.77/Math.max(.4,camera.aspect));
   focus.set(centre,entrance?1.512:1.41,dz);target.set(centre,gallery?.934:T.MathUtils.lerp(.982,entrance?1.29:1.327,T.MathUtils.smoothstep(camera.aspect,.99,1.52)),-.026)
  }else if(close>=0){
   const x=suits[close].root.position.x;
   const z=suits[close].root.position.z;
   focus.set(x*(diner?.52:.955),1.231,z+Math.max(1.04,.61/camera.aspect));target.set(x,1.141+suits[close].torsoRise+(suits[close].id===3?.037:[4,5].includes(suits[close].id)?.033:0),z+.025)
  }else if(spot===0&&shot){
   const ratio=Math.max(.48,camera.aspect);
   if(shot==='case'||shot==='message'){
    const key=shot==='case',x=key?-.524:-.22,z=key?.578:.695;
    const r=key?Math.max(.63,.62/ratio):Math.max(.65,.39/ratio);
    target.set(x,key?.831:.884,z-.006);
    focus.set(x+.143*r,target.y+.79*r,z+.61*r);
   }else{
    const x=shot==='bea'?-.66:shot==='liv'?.66:0;
    const z=Math.max(x?2.05:1.88,(x?2.29:2.33)/ratio);
    if(diner){
     const left=x<0;
     const tx=left?-.527:.526;
     focus.set(tx*.34,1.26,Math.max(1.47,1.987/ratio));target.set(tx,1.056,.104)
    }else{focus.set(x*1.14,1.336,z);target.set(x,x?1.006:1.045,.1)}
   }
  }else if(spot===0){
   const dz=Math.max(2.48,(suits.length===4?3.12:2.79)*span);
   if(diner){
    const dist=Math.max(1.79,3.62/Math.max(.7,camera.aspect));
    focus.set(-.053,1.327,lensRatio*dist+.12);target.set(-.009,1.009,.106)
   }else{focus.set(0,1.385,dz);target.set(0,1.053,.02)}
  }else if(spot<0&&entrance){
   focus.set(-2.39,1.39,.908);target.set(-2.49,1.317,-1.012)
  }else if(spot<0){
   focus.set(-2.41,1.46,Math.max(2.39,1.36/camera.aspect));target.set(-2.56,1.049,-.14)
  }else{
   focus.set(2.07,1.37,1.616);target.set(2.29,1.18,-.97)
  }
  // Track laterally at the subject plane. Keep the camera in front of furniture.
  spanY=2*focus.distanceTo(target)*Math.tan(targetFov*pi/360);
  spanX=spanY*camera.aspect;
  const detail=close>=0||shot==='case'||shot==='message';
  const low=detail?-.48:-3.03-target.x,high=detail?.48:2.86-target.x;
  pan=clamp(pan,low,high);
  up=clamp(up,detail?-.36:Math.min(0,.39-target.y),detail?.31:Math.max(0,2.1-target.y));
  const shift=clamp(focus.x+pan*.88,-3.04,2.89)-focus.x;
  focus.x+=shift;target.x+=pan;target.y+=up;focus.y+=up*.32
 }
 function wake(){if(live&&!raf&&!paused)raf=requestAnimationFrame(frame)}
 function frame(now){
  raf=0;if(!live||paused||!canvas.isConnected)return;
  if(!state.still&&now-prev<(economy?32:15)){wake();return}
  // Ignore the shader warm-up, resuming a tab, and still-frame intervals.
  if(!economy&&watch&&!state.still&&spot===0&&prev&&seconds>.42&&now-prev<500){
   slow=Math.max(0,slow+(now-prev>54?1:-1));
   if(slow>=10){
    economy=true;
    renderer.setPixelRatio(Math.min(1,renderer.getPixelRatio()));dirty=true
   }
  }
  const dt=Math.min(.09,(now-prev)/1000);prev=now;seconds+=dt;
  const amount=state.still||!watch?1:1-Math.exp(-dt*(shot?3.68:5.25));
  eye.lerp(focus,amount);aim.lerp(target,amount);
  if(camera.fov!==targetFov){
   camera.fov=T.MathUtils.lerp(camera.fov,targetFov,amount);
   if(Math.abs(camera.fov-targetFov)<.01)camera.fov=targetFov;
   camera.updateProjectionMatrix()
  }
  if(camera.zoom!==zoom){
   camera.zoom=T.MathUtils.lerp(camera.zoom,zoom,state.still||drag?1:1-Math.exp(-14*dt));
   if(Math.abs(camera.zoom-zoom)<.002)camera.zoom=zoom;
   camera.updateProjectionMatrix()
  }
  camera.position.copy(eye);camera.lookAt(aim);
  const age=seconds-since,slide=stageGift(age);
  vibrate(age);drift();
  const mouth=age<voice.duration+.15?voice.amount(age-.15):-1;
  for(let j=0;j<suits.length;j++){
   const a=suits[j],start=.062+j*.11;
   const step=standing&&!state.still&&j===(kind==='gallery'?2:kind==='floral'?1:0)?ease((seconds-start)/1.31):1;
   a.animate(seconds,blocking[j],age,mouth,dt,state.still,slide,step);
   if(standing){
    a.root.visible=!(entrance&&spot<0);
    a.ground.visible=a.root.visible;a.ground.position.z=a.root.position.z-.32*(1-step);
    a.legs.forEach(({foot},k)=>{
     const sh=a.floorShades[k];sh.visible=a.root.visible;
     foot.getWorldPosition(temp);sh.position.set(temp.x,entrance?.023:.004,temp.z+.052);
     sh.material.opacity=.86*Math.max(0,1-temp.y*13)
    })
   }
  }
  for(const {hand,shade} of palms){
   temp.set(0,0,.044);hand.localToWorld(temp);
   const h=Math.max(0,temp.y-.77);
   shade.position.set(temp.x,.77,temp.z);
   shade.scale.setScalar(1+h*3);
   shade.material.opacity=Math.max(0,.9-h*4)
  }
  if(dirty||state.still||seconds-shadowTime>(economy?.235:.126)&&spot===0){
   // Track a smaller light frustum with the currently occupied area.
   const middle=target.x;
   sun.position.x=middle-2.1;sun.target.position.set(middle,.05,0);
   sun.target.updateMatrixWorld();
   Object.assign(sun.shadow.camera,{left:-2.12,right:2.12,bottom:-1.55,top:2.39});
   sun.shadow.camera.updateProjectionMatrix();
   renderer.shadowMap.needsUpdate=true;shadowTime=seconds
  }
  mirrors?.update(spot,state.still||dirty||!watch,economy);dirty=false;
  try{renderer.render(scene,camera)}catch(error){
   console.warn('After Six · WebGL',error);events.fail();return
  }
  if(shaderFailed){events.fail();return}
  if(!watch){watch=true;events.ready()}
  if(!state.still&&(spot===0||camera.zoom!==zoom||eye.distanceTo(focus)>.001||aim.distanceTo(target)>.001))wake()
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();direction();wake()
 }
 function travel(n,person=-1){
  shot='';manual=true;dirty=true;spot=n;close=person;resetLens();direction();wake();
  notify()
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 function lens(z,x=0,y=0){
  const next=clamp(z,1,3);
  manual=true;dirty=true;
  pan+=x*spanX*(1/zoom-1/next);up-=y*spanY*(1/zoom-1/next);
  zoom=next;direction();notify();wake()
 }
 function gesture(){
  const [a,b=a]=pointers.values();
  return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,
   gap:Math.max(8,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
 }
 function begin(moved){
  drag={...gesture(),pan,up,zoom,moved}
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);begin(pointers.size>1)
 };
 canvas.onpointermove=e=>{
  if(!drag||!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,e);
  const g=gesture(),dx=g.x-drag.x,dy=g.y-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<7)return;
  drag.moved=true;
  const r=canvas.getBoundingClientRect();
  pan=drag.pan-dx*spanX/(r.width*drag.zoom);
  up=drag.up+dy*spanY/(r.height*drag.zoom);
  zoom=drag.zoom;
  lens(pointers.size===2?drag.zoom*g.gap/drag.gap:zoom,(g.x-r.left)/r.width-.5,(g.y-r.top)/r.height-.5)
 };
 canvas.onwheel=e=>{
  if(!canvas.closest('.roomWide')&&document.activeElement!==canvas)return;
  e.preventDefault();
  const r=canvas.getBoundingClientRect();
  lens(zoom*Math.exp(-e.deltaY*(e.deltaMode ? .04 : .002)),(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)
 };
 canvas.onkeydown=e=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
  if(delta){pan+=delta[0]*spanX*.13/zoom;up+=delta[1]*spanY*.13/zoom;lens(zoom)}
  else if(['+','=','-'].includes(e.key))lens(zoom+(e.key==='-'?-.25:.25));
  else if(e.key==='Home')travel(0);else return;
  e.preventDefault()
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(pointers.delete(e.pointerId)){pointers.clear();drag=null}
 };
 canvas.onpointerup=e=>{
  if(!drag||!pointers.delete(e.pointerId))return;
  if(pointers.size){begin(true);return}
  const moved=drag.moved||Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>=7;drag=null;
  if(moved)return;
  const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera);
  if((spot===-1||spot===0&&entrance)&&['lock','silver'].includes(state.prop)&&ray.ray.distanceToPoint(V(-2.19,1.26,-.975))<.24){events.inspect();return}
  if(!spot&&entrance&&close<0&&ray.ray.distanceToPoint(V(-2.656,1.51,-1.013))<.506){travel(-1);return}
  if(spot===0&&gift.visible&&ray.intersectObject(gift,true).length){
   if(state.c===0)events.reveal();else events.inspect();
   return
  }
  if(spot===0&&state.prop==="cup" &&cups.some(center=>ray.ray.distanceToPoint(center)<.104)){events.inspect();return}
  if(cameo.visible&&(ray.intersectObject(cameo,true).length||(!spot&&close<0&&ray.ray.distanceToPoint(cameo.position)<.141))){events.inspect();return}
  const person=suits.findIndex(a=>a.root.visible&&ray.intersectObject(a.root,true).length);
  travel(0,person===close?-1:person)
 };
 canvas.addEventListener('webglcontextlost',()=>{if(live)events.fail()},{once:true});
 function update(next){
  const sceneChange=next.c!==state.c,toggled=next.still!==state.still;
  state=next;dirty=true;replaceProp(next.prop);
  if(sceneChange||spot&&next.cue!==cue){
   manual=false;spot=0;close=-1;resetLens()
  }
  if(next.cue!==cue||!blocking.length){
   since=seconds;cue=next.cue;
   voice=phrase(next.words||'')
  }
  blocking=direct(next,suits);
  if(toggled||!manual)compose();else notify();
  wake()
 }
 resize();update(state);
 return {travel,update,cycle(){lens(zoom<1.5?2:zoom<2.5?3:1)},pause(x){paused=x;if(!x)wake()},dispose(){
  live=false;observer.disconnect();cancelAnimationFrame(raf);
  mirrors?.dispose();environment?.dispose();
  const garbage=new Set([phoneLight,glass,cloth,timber,sky,coffeeMat,roast,...(cherry||[]),...(leather||[])]);
  if(phoneFace)garbage.add(phoneFace);
  scene.traverse(o=>{if(o.skeleton)garbage.add(o.skeleton);if(o.geometry&&!o.isSprite)garbage.add(o.geometry);if(o.material){garbage.add(o.material);if(o.material.map)garbage.add(o.material.map)}});
  scene.traverse(o=>{if(o.isMesh&&o.material?.normalMap)garbage.add(o.material.normalMap)});
  for(const item of garbage)item.dispose();sun.shadow.dispose();renderer.dispose();if(!renderer.getContext().isContextLost())renderer.forceContextLoss()
 }}
}
