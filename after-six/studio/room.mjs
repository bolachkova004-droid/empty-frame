import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {actor} from './cast.mjs';
const V=(...a)=>new T.Vector3(...a),pi=Math.PI,clamp=T.MathUtils.clamp;
const files={},loader=new T.TextureLoader(),faces=[6,2,0,1,5,3];
function load(name){
 if(!files[name])files[name]=(name==='booth'?new GLTFLoader().loadAsync('studio/booth.glb?v=20'):loader.loadAsync('art/'+name+'.webp')).catch(err=>{delete files[name];throw err});
 return files[name]
}
const stageMap=['cafe','cafe','cafe','cafe','cafe','hall','hall','hall','studio','studio','studio','floral','floral','move','books','books','books','books','floral','jazz','jazz','home','home','home','loft','books','loft','roof','roof','gallery','gallery','gallery'];
const groups=[[1,2,3,0],[1,2,3,0],[1,2,3,0],[1,2,3,0],[1,2,3,0],[0,1],[1,6],[1,6],[2,1,0],[2,0,1],[2,0,1],[3,2,0],[3,2,0],[0,1],[0,4],[0,4],[1,2],[1,2],[3,1,0],[3,5],[3,5],[1,2,3],[1,3],[1,3],[1,2],[1,6],[1,2],[3,5],[0,4],[2,3,1,0],[2,3,1,0],[2,3,1,0]];
export function setting(c,path){
 let kind=stageMap[c];if(path[2]&&c===14)kind='move';if(path[5]&&c===19)kind='floral';
 const skyline=kind==='roof'?'bridge':kind==='floral'?'city':kind==='jazz'?'night':['home','studio','hall','gallery'].includes(kind)?'bryant':'fifth';
 return {kind,skyline,ids:groups[c],key:kind+groups[c].join('')}
}
function texture(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex
}
function mergeStatic(group){
 const batches=new Map();
 group.updateMatrixWorld(true);
 group.traverse(o=>{
  if(!o.isMesh||o.userData.live||o.morphTargetInfluences)return;
  const items=batches.get(o.material)||[];items.push(o);batches.set(o.material,items)
 });
 for(const [m,items] of batches){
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
 const {kind,skyline,ids}=setting(state.c,state.path);
 const [booth,city,...maps]=await Promise.all([load('booth'),load(skyline),...ids.map(i=>load(i===6?'keepsakes':'retro-face'+faces[i]))]);
 if(!canvas.isConnected||!events.current())return null;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power',alpha:false});
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.04,45),fixed=new T.Group();
 scene.background=new T.Color(0x321f25);scene.add(fixed);
 const outdoor=kind==='roof',day=['books','move','loft'].includes(kind),dark=['jazz','gallery','studio'].includes(kind);
 let seed=910;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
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
 const gold=mat(0xe4ac51,null,.49,.32),cream=mat(0xffefd7),wood=mat(0x814031,timber,.02,.4),black=mat(0x23151a),hide=mat(({books:0x23504b,floral:0x356460,studio:0x344953,gallery:0x22433e,home:0x695165,move:0x434f4d,jazz:0x6a1631})[kind]||0x87283b,cloth,0,.48);
 const glow=new T.MeshBasicMaterial({color:0xffe6ac}),darkWood=mat(0x402121,timber),green=mat(0x336347),wine=mat(0x93203d),pink=mat(0xffada6);
 const materials={walnut:wood,gold,hide,black};
 const sky=city.clone();sky.colorSpace=T.SRGBColorSpace;
 const bg=new T.MeshBasicMaterial({map:sky,color:day?0xffefe1:dark?0xb1a6c8:0xe9d7d1});
 function put(g,m,x,y,z,p=fixed){
  const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.castShadow=!m.isMeshBasicMaterial;o.receiveShadow=true;return o
 }
 function box(m,x,y,z,w,h,d,r=0,p){
  return put(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z,p)
 }
 function disc(m,x,y,z,r,h,top=r,p){return put(new T.CylinderGeometry(top,r,h,20),m,x,y,z,p)}
 function ball(m,x,y,z,r,p){return put(new T.SphereGeometry(r,12,8),m,x,y,z,p)}
 function plane(m,x,y,z,w,h,p){return put(new T.PlaneGeometry(w,h),m,x,y,z,p)}
 function label(text,x,y,z,w,h,color='#ffe0a2',p){
  const map=texture(768,144,c=>{c.font='italic 100px Georgia, serif';c.textAlign='center';c.fillStyle=color;c.fillText(text,384,104,731)});
  return plane(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z,w,h,p)
 }
 const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,3,64,64,64);g.addColorStop(0,'#1c0804cc');g.addColorStop(1,'#18060500');c.fillStyle=g;c.fillRect(0,0,128,128)
 })});
 function shadow(x,y,z,w,h){const o=plane(shade,x,y,z,w,h);o.rotation.x=-pi/2}
 const panel=mat(({studio:0x3f4857,floral:0x2d5947,books:0x2d4b42,loft:0xceaf8a,move:0xa27b63,gallery:0x33515a,jazz:0x641d2f})[kind]||0x32433e,cloth);
 const plank=mat(0x764331,timber);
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
 }else if(kind==='hall'||kind==='loft'){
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
 if(!outdoor){for(const x of [-2.84,-1.44,.02,1.63,3.14])lamp(x,1.85+Math.abs(x)*.04,-.36,.222)}
 if(outdoor||kind==='jazz'){
  for(let i=-21;i<=21;i++){
   const x=i*.213,y=1.79+.29*Math.pow(Math.sin(x*.98),2);
   ball(glow,x,y,-.55,.03);box(black,x,y+.046,-.55,.219,.009,.009).rotation.z=.28*Math.sin(x*1.96)
  }
 }
 function flowers(x,y,z,scale=1){
  const pot=disc(gold,x,y+scale*.103,z,.091*scale,.208*scale,.113*scale);
  const colors=[pink,wine,cream];
  for(let i=0;i<11;i++){
   const a=i*2.399,r=.16*scale*Math.sqrt(i/11),dx=Math.sin(a)*r,dz=Math.cos(a)*r,dy=(.35+.15*rnd())*scale;
   const stem=disc(green,x+dx*.5,y+dy*.5,z+dz*.5,.006,dy);
   stem.rotation.z=-Math.atan2(dx,dy);stem.rotation.x=Math.atan2(dz,dy);
   const flower=ball(colors[i%3],x+dx,y+dy,z+dz,.052*scale);
   ball(gold,x+dx,y+dy+.022*scale,z+dz+.033*scale,.02*scale);
   const leaf=ball(green,x+dx,y+dy*.74,z+dz,.035*scale);leaf.scale.y=2.2;leaf.rotation.z=a
  }
 }
 const bookstore=kind==='books'||kind==='studio'||kind==='home';
 const counterName=({cafe:'West Village',hall:'4 B',studio:'Mara  /  Studio',floral:'Liv Floral',move:'SoHo',books:'Bell Books',jazz:'Blue Hour',home:'West Village',loft:'2 A',roof:'Brooklyn',gallery:'Zoe   /   01'})[kind];
 const entrance=kind==='hall'||kind==='loft';
 if(!entrance){
 box(darkWood,-2.58,.425,-.15,1.91,.85,.85);
 for(let i=0;i<14;i++)box(wood,-3.45+i*.133,.43,.288,.122,.77,.045,.009);
 box(gold,-2.58,.845,-.15,1.96,.041,.88);box(wood,-2.58,.895,-.15,2,.065,.91,.016);
 label(counterName,-2.58,.61,.321,1.4,.29);
 }
 if(entrance){
  for(const x of [-3.35,-1.99])box(darkWood,x,1.18,-1.162,.097,2.38,.22,.006);
  box(darkWood,-2.67,2.36,-1.16,1.51,.112,.22);
  box(wood,-2.67,1.15,-1.216,1.32,2.3,.16);
  for(let y of [.56,1.57]){box(darkWood,-2.67,y,-1.117,1.09,.86,.05);box(wood,-2.67,y,-1.08,1.03,.79,.05)}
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
    disc(k%3?green:cream,x,y+.15,-1.122,.048,.235);disc(gold,x,y+.292,-1.122,.021,.054);
    disc(wine,x,y+.142,-1.122,.05,.083)
   }
  }
 }
 if(kind==='cafe'){
  box(black,-2.8,1.134,-.18,.59,.418,.439,.052);
  box(gold,-2.8,1.245,.051,.56,.14,.051,.016);
  for(let i of [-1,1]){disc(black,-2.8+i*.142,1.139,.084,.028,.092);disc(cream,-2.8+i*.142,.994,.096,.065,.13)}
  box(gold,-2.8,.934,.007,.58,.033,.31)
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
 if(kind==='loft'||kind==='move')for(let j=0;j<3;j++){
  const x=entrance?-3.51:-2.68+j*.33,y=entrance?.207+j*.414:1.132+j*.414;
  box(wood,x,y,0,.56,.41,.4);box(cream,x,y,.202,.084,.41,.01)
 }
 if(entrance){
  disc(wood,-1.75,.412,-.645,.163,.824);
  disc(gold,-1.75,.831,-.645,.177,.024);
  flowers(-1.75,.843,-.645,.93)
 }else flowers(-1.905,.93,.037,.83);
 box(wood,2.47,.66,-.48,1.88,.11,.63,.03);
 for(const x of [1.73,3.16])box(darkWood,x,.334,-.46,.092,.66,.42);
 flowers(2.82,.72,-.47,kind==='floral'?1.72:1.04);
 for(let i=0;i<4;i++)box(i%2?wine:green,2.1,.744+i*.049,-.47,.485,.046,.314,.01).rotation.y=i*.171;
 // The booth shares a standard table height with the seated rigs.
 for(const orig of booth.scene.children){
  const g=orig.geometry.clone(),a=g.attributes.position,uv=[];
  for(let j=0;j<a.count;j++)uv.push(a.getX(j),a.getY(j)+a.getZ(j));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  put(g,materials[orig.name],0,0,0)
 }
 shadow(0,.003,.24,3.78,2.42);
 const cups=[];
 function coffee(x,z){
  cups.push(V(x,.84,z));
  shadow(x,.769,z,.282,.251);disc(cream,x,.78,z,.107,.013);
  disc(cream,x,.843,z,.054,.118,.074);disc(black,x,.904,z,.066,.002);
  const h=put(new T.TorusGeometry(.031,.007,6,16),cream,x+.071,.844,z);h.scale.y=1.19
 }
 if(kind==='cafe'||kind==='books'||kind==='home'||outdoor||kind==='jazz'){
  if(ids.length>2){coffee(-.91,.54);coffee(.948,.554)}coffee(.397,.57);
 }else if(kind==='floral')flowers(-.82,.77,.652,.56);
 else {
  for(let j=0;j<4;j++)box(j===3?hide:cream,-.718,.772+j*.011,.713,.24,.01,.18).rotation.y=.04*j
 }
 const suits=ids.map((n,j)=>{
  const tex=maps[j].clone();tex.colorSpace=T.SRGBColorSpace;
  const a=actor(scene,n,tex,cloth);
  mergeStatic(a.head);for(const hand of a.hands)mergeStatic(hand);
  a.root.position.set((j-(ids.length-1)*.5)*(ids.length===4?.66:.761),0,.031);
  a.root.rotation.y=-a.root.position.x*.081;
  shadow(a.root.position.x,.771,.488,.543,.235);
  return a
 });
 const cameo=new T.Group();scene.add(cameo);cameo.position.set(-.22,.773,.695);
 const glass=mat(0x0f141f,null,.42,.19);
 let objKind='';
 function replaceProp(prop){
  if(objKind===prop)return;objKind=prop;
  for(const child of [...cameo.children]){child.geometry.dispose();child.removeFromParent()}
  if(prop==='cup'){
   disc(cream,0,.013,0,.121,.016,.121,cameo);disc(cream,0,.08,0,.062,.123,.082,cameo);
   disc(black,0,.143,0,.073,.003,.073,cameo);
   put(new T.TorusGeometry(.034,.009,6,16),cream,.081,.082,0,cameo)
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
  }else if(prop==='bank'||prop==='phone'){
   box(black,0,.012,0,.12,.02,.212,.009,cameo);box(glass,0,.023,0,.11,.004,.191,0,cameo);box(cream,0,.026,-.036,.078,.002,.033,0,cameo)
  }else{
   box(cream,0,.008,0,.236,.009,.168,0,cameo);box(prop==='print'?hide:gold,0,.016,-.009,.213,.005,.126,0,cameo)
  }
 }
 const fill=new T.HemisphereLight(day?0xffeed9:0xd9e6ff,0xffd0b9,day?1.85:1.72);
 const sun=new T.DirectionalLight(0xffdfbf,day?1.82:1.42);sun.position.set(-2.4,2.5,4.1);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-4,right:4,bottom:-2.3,top:3.3,near:.25,far:12});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.004;sun.shadow.bias=-.00015;
 const warm=new T.PointLight(0xffc48a,dark?1.2:.88,3.5);warm.position.set(-1.1,1.86,.8);
 const edge=new T.PointLight(0xb7d8ff,1.85,4);edge.position.set(1.45,1.96,-.78);
 scene.add(fill,sun,warm,edge);
 mergeStatic(fixed);

 const focus=new T.Vector3(),eye=V(0,1.37,2.88),aim=V(0,1.06,0),target=aim.clone();
 let spot=0,close=-1,pan=0,up=0,live=true,raf=0,prev=0,seconds=0,watch,drag,spoken=-1,until=0,cue='',paused=false;
 const ray=new T.Raycaster();
 function direction(){
  const span=1.55/Math.min(1.95,Math.max(.93,camera.aspect));
  if(close>=0){
   const x=suits[close].root.position.x;
   focus.set(x*.92,1.29,Math.max(1.27,.72/camera.aspect));target.set(x,1.151,.04)
  }else if(spot===0){
   const dz=Math.max(2.48,(suits.length===4?3.12:2.79)*span);
   focus.set(0,1.385,dz);target.set(0,1.053,.02)
  }else if(spot<0&&entrance){
   focus.set(-2.39,1.39,.908);target.set(-2.49,1.317,-1.012)
  }else if(spot<0){
   focus.set(-2.41,1.46,Math.max(2.39,1.36/camera.aspect));target.set(-2.56,1.049,-.14)
  }else{
   focus.set(2.07,1.37,1.616);target.set(2.29,1.18,-.97)
  }
  target.x+=pan;target.y+=up
 }
 function wake(){if(live&&!raf&&!paused)raf=requestAnimationFrame(frame)}
 function frame(now){
  raf=0;if(!live||paused||!canvas.isConnected)return;
  if(!state.still&&now-prev<32){wake();return}
  const dt=Math.min(.09,(now-prev)/1000);prev=now;seconds+=dt;
  const amount=state.still||!watch?1:1-Math.exp(-dt*5.25);
  eye.lerp(focus,amount);aim.lerp(target,amount);
  camera.position.copy(eye);camera.lookAt(aim);
  for(const a of suits){
   const other=suits.find(o=>o.id===spoken);
   a.animate(seconds,a.id===spoken&&seconds<until,other?Math.sign(other.root.position.x-a.root.position.x):0,dt,state.still)
  }
  renderer.render(scene,camera);
  if(!watch){watch=true;events.ready()}
  if(!state.still&&(spot===0||eye.distanceTo(focus)>.001||aim.distanceTo(target)>.001))wake()
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();direction();wake()
 }
 function travel(n,person=-1){
  spot=n;close=person;pan=up=0;direction();wake();
  events.locate(spot,person<0?-1:suits[person].id)
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,pan,up]};
 canvas.onpointermove=e=>{
  if(!drag)return;
  const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
  pan=clamp(drag[2]-dx/canvas.clientWidth*(close<0?2.45:.75),-.82,.82);up=clamp(drag[3]+dy/canvas.clientHeight*.65,-.33,.4);direction();wake()
 };
 canvas.onpointercancel=()=>{drag=null};
 canvas.onpointerup=e=>{
  if(!drag)return;
  const d=Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY);drag=null;
  if(d>7)return;
  const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera);
  if(spot===-1&&['lock','silver'].includes(state.prop)&&ray.ray.distanceToPoint(V(-2.19,1.26,-.975))<.24){events.inspect();return}
  if(spot===0&&state.prop==="cup"&&cups.some(center=>ray.ray.distanceToPoint(center)<.104)){events.inspect();return}
  if(ray.intersectObject(cameo,true).length||(!spot&&close<0&&ray.ray.distanceToPoint(cameo.position)<.141)){events.inspect();return}
  const person=suits.findIndex(a=>ray.intersectObject(a.root,true).length);
  travel(0,person===close?-1:person)
 };
 canvas.addEventListener('webglcontextlost',()=>{if(live)events.fail()},{once:true});
 function update(next){
  state=next;
  replaceProp(next.prop);
  if(next.cue!==cue){
   if(cue&&spot)travel(0);
   until=seconds+Math.min(6,1+next.length*.05);spoken=next.actor;cue=next.cue
  }
  wake()
 }
 resize();update(state);travel(0);
 return {travel,update,pause(x){paused=x;if(!x)wake()},dispose(){
  live=false;observer.disconnect();cancelAnimationFrame(raf);
  const garbage=new Set([glass,cloth,timber,sky]);
  scene.traverse(o=>{if(o.geometry&&!o.isSprite)garbage.add(o.geometry);if(o.material){garbage.add(o.material);if(o.material.map)garbage.add(o.material.map)}});
  for(const item of garbage)item.dispose();sun.shadow.dispose();renderer.dispose();if(!renderer.getContext().isContextLost())renderer.forceContextLoss()
 }}
}
