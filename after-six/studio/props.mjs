import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const PI=Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
let atlas;
function words(c,str,x,y,w,line){
 let part='';
 for(const a of str.split(' ')){
  if(part&&c.measureText(part+' '+a).width>w){c.fillText(part,x,y);part='';y+=line}
  part+=(part?' ':'')+a
 }
 c.fillText(part,x,y)
}
function rect(c,x,y,w,h,r,color){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function photograph(c,id,x,y,w){
 const u=atlas.width/4;
 c.drawImage(atlas,u*(id%4+.026),u*(Math.floor(id/4)+.026),u*.948,u*.948,x,y,w,w)
}
export async function tabletop({T,canvas,renderer,scene,camera,paint,floor,contact,finish,lightMap,file,spec:s,failed,broken}){
 const {t,type,id,heading,line,note}=s,lock=['lock','silver'].includes(type),silver=type==='silver',tray=type==='tray',phone=['bank','phone'].includes(type),cup=type==='cup',proof=type==='proof',clock=type==='clock';
 if(type==='print'||proof||s.c===2){
  if(!atlas){atlas=new Image();atlas.src='art/keepsakes.webp?v=16'}
  await atlas.decode()
 }
 const rig=new T.Group();scene.add(rig);
 const sun=new T.DirectionalLight(0xffe6c6,2.25);sun.position.set(-4,6,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.007;sun.shadow.bias=-.0002;
 Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:1,far:23});sun.shadow.camera.updateProjectionMatrix();scene.add(sun);
 const rim=new T.PointLight(0xdce9ff,27);rim.position.set(4,4,3.8);scene.add(rim);
 floor.rotation.x=0;floor.position.z=-.1;floor.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*.95);
 floor.material.normalScale.setScalar(.18);floor.material.roughness=.69;floor.material.clearcoat=.08;
 if(lock){floor.rotation.z=PI/2;floor.material.color.set(silver?0x356156:0x493229)}
 const mat=(color,metalness=0,roughness=.55)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const brass=mat(0xeeb15a,.86,.27),copper=mat(0x93511e,.8,.42),ink=mat(0x130e13),cream=mat(0xffedce,0,.24),nickel=mat(0xe3d7c5,.9,.29),wine=mat(0x54152c),metal=silver?nickel:brass;
 function mesh(parent,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);o.castShadow=o.receiveShadow=true;return o
 }
 function box(p,m,x,y,z,w,h,d,r=.02){return mesh(p,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)}
 function disc(p,m,x,y,z,r,d){
  const o=mesh(p,new T.CylinderGeometry(r,r,d,64),m,x,y,z);o.rotation.x=PI/2;return o
 }
 function ring(p,m,x,y,z,r,thick){return mesh(p,new T.TorusGeometry(r,thick,8,64),m,x,y,z)}
 function surface(p,x,y,z,w,h,texture){
  const m=new T.MeshBasicMaterial({map:texture,transparent:true,toneMapped:false});
  const o=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z);o.castShadow=false;return o
 }
 function label(p,x,y,z,w,h,text,color='#ffdfa8'){
  return surface(p,x,y,z,w,h,paint(768,160,(c)=>{
   c.font='bold 124px Georgia, serif';c.textAlign='center';c.fillStyle=color;c.fillText(text,384,122,755)
  }))
 }
 function shadow(p,w,h,z){const o=contact(p,w,h,0,.8,'box');o.position.z=z;o.rotation.x=0;return o}
 function keys(){
  const group=new T.Group(),body=new T.Group();body.rotation.x=PI/2;group.add(body);
  for(const src of file.scene.children){
   if(!src.name.startsWith('key_')||['key_gold','key_brass'].includes(src.name))continue;
   const o=src.clone();o.geometry=src.geometry.clone();finish(o,src.name.split('_')[1]);o.position.y-=1.02;body.add(o)
  }return group
 }
 let stage=0,selected=-1,dead=false,raf=0,prev=0,dragX=0,dragY=0,pointer,held=0,turn=0,lift=0,slide=0,zoom=0,tilt=0,yaw=0;
 let card,face,back,knob,key,lever,barrel,cupGroup,screen,screenMap,shadowObj;
 const pieces=[],ray=new T.Raycaster(),paints=[];
 const add=(g,p=rig)=>{p.add(g);return g};
 function paperTexture(side,ticket){
  return paint(900,1000,(c,w,h)=>{
   c.fillStyle='#ffefd2';c.fillRect(0,0,w,h);
   for(let j=0;j<24000;j++){c.fillStyle=j%2?'#4010000b':'#ffffff21';c.fillRect(Math.random()*w,Math.random()*h,2,2)}
   c.textAlign='center';c.fillStyle='#5e2634';
   if(!ticket&&(!side||proof)){
    photograph(c,side?8:id,30,30,840);
    c.font='italic 53px Georgia,serif';c.fillText(proof?(s.bit===1?'Mara   /   Saturday':side?t('Today|Сегодня'):t('From Vera|От Веры')):heading,450,946,840);
    return
   }
   if(!side&&ticket&&[7,24,25].includes(s.c)){
    c.fillStyle='#f8f6e8';c.fillRect(0,0,w,h);
    c.textAlign='left';c.fillStyle='#1b4137';c.font='bold 46px monospace';c.fillText(s.c===24?'RENTAL AGREEMENT':'PAYMENT RECEIPT',62,110);
    c.fillRect(62,150,776,5);c.font='70px Georgia, serif';c.fillText(heading,62,282,756);
    c.font='47px Georgia,serif';words(c,line,62,410,756,65);
    c.font='30px monospace';c.fillText('MANHATTAN   /   NEW YORK',62,915);
    for(let i=0;i<5;i++){c.fillStyle='#334a4355';c.fillRect(62,545+i*58,756,2)}
    c.translate(532,728);c.rotate(-.16);c.strokeStyle=c.fillStyle='#a22c33';c.lineWidth=6;c.strokeRect(0,0,295,113);c.font='bold 54px monospace';c.fillText(s.c===24?'COPY':'PAID',62,78);return
   }
   if(!side&&ticket&&[15,19,27,29].includes(s.c)){
    const bg=['#124438','#341825','#762f44','#12292a'][[15,19,27,29].indexOf(s.c)];
    c.fillStyle=bg;c.fillRect(0,0,900,1000);
    c.strokeStyle=c.fillStyle='#efcf94';c.lineWidth=4;c.strokeRect(32,32,836,936);
    c.font='bold 33px Georgia,serif';c.fillText(s.c===29?'G A L L E R Y   /   04':s.c===15?'B O O K S   /   N Y':'K I T   /   P I A N O',450,151);
    for(let i=0;i<17;i++){c.lineWidth=2;c.beginPath();c.arc(450,377,86+i*7,0,PI*2);c.stroke()}
    c.fillStyle=bg;c.fillRect(70,305,760,141);c.fillStyle='#fce4b5';c.font='italic 88px Georgia,serif';c.fillText(heading,450,405,737);
    c.font='50px Georgia,serif';words(c,line,450,702,728,68);
    c.font='bold 38px Georgia,serif';c.fillText(s.c===29?'18:00   ·   ADMIT FOUR':'M A N H A T T A N',450,887);return
   }
   if(ticket&&[17,30,31].includes(s.c)||side&&!ticket){
    c.fillStyle='#fcf1da';c.fillRect(0,0,w,h);c.fillStyle='#6d9faf66';
    for(let i=0;i<12;i++)c.fillRect(0,178+i*72,w,2);
    c.fillStyle='#b3576388';c.fillRect(87,0,3,h);c.textAlign='left';c.fillStyle='#343045';c.font='italic 59px Georgia,serif';c.fillText(heading,121,160,717);
    c.font='italic 48px Georgia,serif';words(c,side?note:line,121,377,700,72);return
   }
   c.strokeStyle='#a4764c';c.lineWidth=3;c.strokeRect(26,26,848,948);c.strokeRect(38,38,824,924);
   c.font='bold 33px Georgia,serif';c.fillText('N E W   Y O R K     /     N Y',450,128);
   c.font='italic 88px Georgia,serif';c.fillText(heading,450,282,750);
   c.font='bold 46px Georgia,serif';c.fillText('—     ✦     —',450,373);
   c.fillStyle='#262334';c.font=(side?'italic 53':'bold 62')+'px Georgia,serif';
   words(c,side?note:line,450,494,738,75);
   c.font='36px Georgia,serif';c.fillStyle='#764435';c.fillText('A F T E R    S I X',450,900);
   if(ticket&&!side){c.fillStyle='#60223c';let seed=17;for(let x=256;x<640;x+=8){seed=(seed*325+13)%997;c.fillRect(x,717,1+seed%6,77)}}
  })
 }
 if(type==='print'||proof||type==='paper'||cup){
  card=add(new T.Group());
  const w=cup?4:4.74,h=w*10/9;
  box(card,cream,0,0,0,w,h,.036,.014);
  face=surface(card,0,0,.020,w,h,paperTexture(cup,type==='paper'||cup));
  if(!cup){back=surface(card,0,0,-.020,w,h,paperTexture(true,type==='paper'));back.rotation.y=PI}
  shadowObj=shadow(scene,w*1.16,h*1.18,-.086);
  if(cup){
   const g=cupGroup=add(new T.Group());
   disc(g,cream,0,0,.09,1.97,.1);ring(g,brass,0,0,.15,1.9,.018);ring(g,cream,0,0,.16,1.79,.035);
   const profile=[[0,0],[.73,0],[.79,.07],[.86,.24],[1.03,.44],[1.17,.77],[1.204,1.03],[1.18,1.08],[1.12,1.08],[1.10,1.04],[1.04,.8],[0,.8]].map(([r,h])=>new T.Vector2(r,h));
   const pot=mesh(g,new T.LatheGeometry(profile,96),cream,0,0,.16);pot.rotation.x=PI/2;
   ring(g,brass,0,0,1.237,1.16,.024);
   const curve=new T.CatmullRomCurve3([[1.10,0,1.03],[1.53,0,1.05],[1.69,0,.86],[1.58,0,.53],[.89,0,.38]].map(a=>new T.Vector3(...a)));
   mesh(g,new T.TubeGeometry(curve,24,.096,10,false),cream);
   disc(g,mat(0x311307,0,.20),0,0,1.13,1.106,.02);
   const crema=paint(512,512,c=>{
    c.translate(256,256);for(let n=0;n<2400;n++){
     const a=n*2.399,r=253-38*Math.pow(Math.random(),3)-6*Math.sin(a*7);
     c.fillStyle=n%4?'#d9924585':'#ffd699af';c.beginPath();c.arc(r*Math.cos(a),r*Math.sin(a),1+Math.random()*4,0,PI*2);c.fill()
    }
    c.strokeStyle='#ffffe699';c.lineWidth=5;c.beginPath();c.arc(0,0,191,3.5,4.38);c.stroke()
   });
   surface(g,0,0,1.145,2.2,2.2,crema);g.rotation.z=-.2
  }
 }
 if(phone){
  const body=box(rig,nickel,0,0,0,2.98,5.94,.39,.19);finish(body,'nickel');
  box(rig,ink,0,0,.115,2.92,5.88,.21,.103);
  box(rig,brass,1.49,.74,.012,.07,.87,.13);
  for(const y of [.5,1.25,2.1])box(rig,nickel,-1.49,y,.012,.07,.48,.13);
  shadowObj=shadow(scene,3.6,6.93,-.083);
  for(let i=0;i<2;i++){
   paints.push(paint(640,1280,c=>{
    rect(c,0,0,640,1280,52,'#f9f5f2');c.textAlign='center';
    rect(c,206,21,228,58,29,'#080810');c.fillStyle='#18202a';c.font='bold 29px sans-serif';c.fillText(({5:'19:06',8:'02:14',9:'02:14',10:'02:14',12:'21:53',13:'09:20',22:'22:08',23:'22:08'})[s.c]||'18:12',96,60);
    for(let j=0;j<4;j++)rect(c,490+j*9,58-j*5,6,7+j*5,2,'#14131a');
    rect(c,549,43,42,21,6,'#282330');rect(c,552,46,24,15,4,'#e7e5e3');
    if(type==='bank'){
     c.font='bold 34px sans-serif';c.fillText('WEST  /  NY',320,186);
     c.font='bold 93px Georgia,serif';c.fillText('$1,800',320,438);
     c.font='44px sans-serif';c.fillText(note,320,552);c.fillText(line,320,630,550);
     rect(c,48,846,544,142,71,i?'#225b45':'#852343');
     c.fillStyle='white';c.font='bold 38px sans-serif';c.fillText(i?t('Cancelled|Отменено'):t('Slide to cancel|Отменить перевод'),320,930,490)
    }else{
     rect(c,260,116,120,120,60,'#78354a');c.font='bold 64px Georgia,serif';c.fillStyle='#fff9ed';c.fillText(heading[0],320,197);
     c.font='bold 40px sans-serif';c.fillStyle='#18171d';c.fillText(heading,320,295);
     c.textAlign='left';c.font='40px sans-serif';rect(c,25,364,544,348,49,'#e4e0e5');c.fillStyle='#191924';words(c,line,54,422,481,47);
     if(i){
      if(s.c===2){photograph(c,1,39,722,415,415);c.fillStyle='#242438';c.font='32px sans-serif';c.fillText(note,48,1187)}
      else{rect(c,25,740,544,407,49,'#e4e0e5');c.fillStyle='#191924';words(c,note,54,800,482,47)}
     }else for(let j=0;j<3;j++)rect(c,64+j*33,793,22,22,11,'#aba8b1')
    }
    rect(c,201,1246,238,11,6,'#16161a')
   }))
  }
  screen=surface(rig,0,0,.223,2.80,5.74,paints[0])
 }
 if(clock){
  const body=box(rig,ink,0,0,.04,5.85,3.54,.99,.24);finish(body,'navy');body.material.color.set(0x252328);
  box(rig,nickel,0,1.53,.1,5.82,.35,1.01,.12);
  box(rig,ink,-.67,1.85,.2,1.62,.65,1.15,.12);box(rig,copper,-.67,1.85,.79,1.2,.43,.05);
  box(rig,ink,-.67,1.85,.83,1.07,.32,.044);
  box(rig,ink,-.71,-.07,.617,3.92,2.77,.21,.08);
  screenMap=paint(864,576,()=>{});screen=surface(rig,-.71,-.07,.728,3.76,2.54,screenMap);
  disc(rig,nickel,2,-.18,.59,.79,.18);knob=add(new T.Group());knob.position.set(2,-.18,.72);
  disc(knob,ink,0,0,0,.71,.13);disc(knob,copper,0,0,.09,.39,.09);disc(knob,ink,0,0,.147,.36,.04);
  label(knob,0,0,.18,.54,.2,'SET');
  for(let i=0;i<24;i++){let a=PI*i/12;box(knob,i%6===0?brass:nickel,.585*Math.sin(a),.585*Math.cos(a),.08,.027,.12,.02,.004).rotation.z=-a}
  for(let i=0;i<3;i++)disc(rig,i?ink:wine,1.48+i*.48,1.025,.57,.155,.14);
  label(rig,1.97,-1.34,.565,1.22,.16,'M   /   02');
  shadowObj=shadow(scene,6.8,4.7,-.085)
 }
 if(lock){
  for(const x of [-2.9,2.9]){
   const trim=box(rig,ink,x,0,.04,.32,16,.21,.08);finish(trim,'oxblood');trim.material.color.set(silver?0x2d5449:0x50251b)
  }
  box(rig,copper,0,0,.12,2.32,5.67,.33,.16);
  const plate=box(rig,metal,0,0,.265,2.21,5.57,.18,.085);finish(plate,silver?'nickel':'brass');
  box(rig,ink,0,0,.348,2.035,5.35,.034,.01);box(rig,metal,0,0,.37,1.96,5.29,.056,.02);
  for(const x of [-.79,.79])for(const y of [-2.4,2.4]){
   disc(rig,copper,x,y,.43,.096,.07);box(rig,ink,x,y,.469,.15,.016,.009,.002).rotation.z=x*y
  }
  label(rig,0,2.06,.412,1.67,.61,heading,'#46220b');
  disc(rig,metal,0,.64,.5,.75,.22);ring(rig,copper,0,.64,.62,.62,.043);
  lever=add(new T.Group());lever.position.set(0,.64,.84);
  disc(lever,metal,0,0,0,.36,.63);box(lever,metal,1.21,0,.27,2.83,.39,.48,.19);
  disc(rig,copper,0,-1.16,.5,.85,.25);ring(rig,metal,0,-1.16,.63,.74,.08);
  barrel=add(new T.Group());barrel.position.set(0,-1.16,.675);
  disc(barrel,metal,0,0,0,.605,.08);box(barrel,ink,0,0,.047,.142,.7,.018);
  disc(barrel,ink,0,.22,.059,.137,.02);
  key=add(new T.Group());const shaft=add(keys(),key);shaft.rotation.y=PI/2;shaft.position.z=2.29;
  if(silver)shaft.children[0].children.forEach(o=>o.material=nickel);
  key.scale.setScalar(.78)
 }
 if(tray){
  const colors=[0xbe2933,0xffcb29,0x459450,0xaba9b1,0x2247bb,0xffce9e,0x9239a0,0x141317];
  const base=box(rig,wine,0,0,.1,5.96,4.93,.39,.14);finish(base,'oxblood');
  box(rig,brass,0,0,.29,5.86,4.85,.13,.06);const pad=box(rig,wine,0,0,.38,5.69,4.67,.16,.07);finish(pad,'wine');
  for(let i=-1;i<=1;i++)box(rig,wine,i*1.41,0,.51,.077,4.62,.17);
  box(rig,wine,0,0,.51,5.55,.09,.17);
  const original=keys();
  for(let i=0;i<8;i++){
   const k=add(original.clone());k.scale.setScalar(.56);k.rotation.z=-PI/2;k.position.set((i%4-1.5)*1.41,(i<4?1.19:-1.19)+.30,.58);
   k.traverse(o=>{if(o.isMesh){o.userData.key=i;
    if(o.name==='key_blue'){o.material=o.material.clone();o.material.color.set(colors[i])}
   }});pieces.push(k)
  }
  shadowObj=shadow(scene,6.92,5.85,-.086)
 }
 function clockFace(minute){
  const c=screenMap.image.getContext('2d');c.fillStyle='#192327';c.fillRect(0,0,864,576);
  c.fillStyle='#fe966a';c.font='bold 43px monospace';c.fillText('● REC',51,84);
  c.fillStyle='#d2eade';c.fillText('CAM 02',596,84);c.font='163px monospace';c.fillText('02:'+String(minute).padStart(2,'0'),190,325);
  for(let i=0;i<56;i++){const h=i%5?25:51;c.fillStyle='#869da0';c.fillRect(61+i*13.4,410,3,h)}
  c.fillStyle='#ffae6f';c.fillRect(57+(minute-8)*67,383,10,106);screenMap.needsUpdate=true
 }
 let minute=8;
 function markFound(){
  if(!proof||dead)return;
  const map=(stage?back:face).material.map,c=map.image.getContext('2d');
  const [x,y,rx,ry]=s.bit===1?[475,725,114,83]:[515,375,318,109];
  c.beginPath();c.ellipse(x,y,rx,ry,-.06,0,PI*2);c.strokeStyle='#422326';c.lineWidth=12;c.stroke();c.strokeStyle='#ffe2a5';c.lineWidth=6;c.stroke();map.needsUpdate=true;wake()
 }
 function set(n,index=-1){
  stage=n;selected=index;dragX=dragY=0;
  if(clock){minute=n;clockFace(n)}
  if(phone)screen.material.map=paints[n?1:0];
  wake()
 }
 function wake(){if(!dead&&!raf)raf=requestAnimationFrame(frame)}
 function frame(now){
  raf=0;if(dead||!canvas.isConnected)return;
  const dt=clamp((now-prev)/1000,.001,.068);prev=now;
  let moving=false;
  function step(a,b,k=6){
   if(s.still||Math.abs(a-b)<.0008)return b;moving=true;return a+(b-a)*Math.exp(-dt*k)
  }
  tilt=step(tilt,dragY,12);yaw=step(yaw,dragX,12);
  lift=step(lift,stage>0?1:0);slide=step(slide,cup?clamp(held||stage,0,1):stage,7);
  const reverse=proof?stage===1:stage===1||stage===3;
  turn=step(turn,reverse?PI:0,6);
  zoom=step(zoom,stage>=2?1:0);
  rig.rotation.set(tilt,yaw,0);
  rig.position.z=0;
  let height=6.9,width=5.9;
  if(card&&!cup){
   card.rotation.set(.05+tilt*.018,turn,-.055*(1-lift));
   rig.position.z=.68+1.95*Math.abs(Math.sin(turn))+.16*lift;
   height-=zoom*.85;width-=zoom*.64;shadowObj.material.opacity=.6*(1-Math.abs(Math.sin(turn)))
  }
  if(phone){
   rig.position.z=.68;rig.rotation.z=-.065*(1-lift);
   height=7.65-.45*lift;width=4.2
  }
  if(cup){
   rig.position.z=.05;rig.rotation.z=-.075;cupGroup.position.set(3.92*slide,-.16*slide,.055+.46*Math.sin(slide*PI));
   height=6.22;width=5.5
  }
  if(lock){
   const push=clamp(slide,0,1),unlock=silver?clamp(slide-2,0,1):0;
   lever.rotation.z=.38*(silver?clamp(slide-1,0,1):0);
   barrel.rotation.z=unlock*PI/2;
   key.position.set(-.33*(1-push),-1.16-.46*(1-push),.745+.69*(1-push)-(silver?push*1.44:0));
   key.rotation.set(.09*(1-push),.13*(1-push),barrel.rotation.z);
   rig.rotation.y=-.48+clamp(yaw,-.08,.23);rig.rotation.x=-.13+tilt;rig.position.x=.35;
   height=7.15;width=7.1
  }
  if(tray){
   pieces.forEach((k,i)=>{const a=step(k.position.z,i===selected?1.72:.58);k.position.z=a;k.rotation.y=(a-.58)*.44});
   rig.position.z=.43;rig.rotation.x=-.13+tilt;height=6.55;width=7.07
  }
  if(clock){knob.rotation.z=-slide*PI/6+8*PI/6;rig.position.z=.86;height=5.75;width=7.1}
  camera.position.set(0,0,Math.max(height,width/camera.aspect)/(2*Math.tan(camera.fov*PI/360)));
  camera.lookAt(0,0,0);renderer.render(scene,camera);
  if(broken()){failed();return}
  if(moving)wake()
 }
 function size(){
  const {clientWidth:w,clientHeight:h}=canvas;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();wake()
 }
 const obs=new ResizeObserver(size);obs.observe(canvas);size();
 canvas.onpointerdown=e=>{
  if(pointer)return;canvas.setPointerCapture(e.pointerId);
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,a:dragX,b:dragY,start:minute}
 };
 canvas.onpointermove=e=>{
  if(!pointer||pointer.id!==e.pointerId)return;
  const dx=(e.clientX-pointer.x)/canvas.clientWidth,dy=(e.clientY-pointer.y)/canvas.clientHeight;
  if(clock){s.onDial(clamp(Math.round(pointer.start+dx*14-dy*7),8,19));return}
  if(cup){held=clamp(stage+dx*1.9,0,1);wake();return}
  const max=lock?.30:tray?.21:.35;
  dragX=clamp(pointer.a+dx*1.75,-max,max);dragY=clamp(pointer.b+dy*1.5,-max,max);wake()
 };
 canvas.onpointerup=e=>{
  if(!pointer||pointer.id!==e.pointerId)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;held=0;
  if(clock)return;
  if(cup||lock&&(Math.hypot(dx,dy)<9||dy<-32||dx>36)||phone&&Math.abs(dx)>.20*canvas.clientWidth){s.onStep();return}
  if(Math.hypot(dx,dy)>9)return;
  const r=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
  if(tray){
   const h=ray.intersectObjects(pieces,true)[0];if(h)s.onPick(h.object.userData.key)
  }else if(proof){
   const hit=ray.intersectObject(stage?back:face)[0];
   if(hit)s.onPhoto((hit.uv.x*900-30)/840,((1-hit.uv.y)*1000-30)/840)
  }else s.onStep()
 };
 canvas.onpointercancel=()=>{pointer=null;held=0;wake()};
 canvas.addEventListener('webglcontextlost',()=>{if(!dead)failed()},{once:true});
 return {set,markFound,dispose(){
  if(dead)return;dead=true;obs.disconnect();cancelAnimationFrame(raf);lightMap.dispose();
  const resources=new Set(paints);
  scene.traverse(o=>{if(o.isMesh){resources.add(o.geometry);resources.add(o.material);for(const t of Object.values(o.material))if(t?.isTexture)resources.add(t)}});
  for(const q of resources)q.dispose();renderer.dispose();if(!renderer.getContext().isContextLost())renderer.forceContextLoss()
 }}
}
