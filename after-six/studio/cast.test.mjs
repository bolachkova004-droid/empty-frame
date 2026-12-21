// npm install --no-save three@0.180.0
// node --test cast.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {actor} from './cast.mjs';
import {direct,ease,cafeSeat} from './performance.mjs';
import {eyeMotion} from './eye-motion.mjs';

test('Humanoit blink streams stay independent and bounded on slow frames',()=>{
 const A=eyeMotion(101),B=eyeMotion(340),again=eyeMotion(101);
 let separate=false,closed=0;
 for(let f=0;f<250;f++){
  const a=A(.09),b=B(.09);
  assert.deepEqual(a,again(.09));
  assert.ok(a.blink>=0&&a.blink<=1);
  if(a.blink>.99)closed++;
  if(a.blink>.75&&b.blink<.1)separate=true
 }
 assert.ok(separate&&closed>=2)
});

for(const standing of [false,true])test(standing?'Step, stance and gesture':'Seated dialogue and handoff',()=>{
 const stage=new T.Scene(),atlas=new T.Texture();
 const cast=Array.from({length:7},(_,i)=>actor(stage,i,atlas,null,standing));
 cast.forEach((a,i)=>a.root.position.x=(i-3)*.65);
 let weights=0;
 stage.traverse(o=>{
  if(!o.isSkinnedMesh)return;
  const w=o.geometry.attributes.skinWeight;
  for(let i=0;i<w.count;i++){
   const v=new T.Vector4().fromBufferAttribute(w,i);
   assert.ok(Math.min(...v)>=-1e-5);
   assert.ok(Math.abs(v.x+v.y+v.z+v.w-1)<1e-5);
   weights++
  }
 });
 assert.ok(weights>0);
 const point=new T.Vector3(),contacts=new Map();
 for(let frame=0;frame<144;frame++){
  const beat=Math.floor(frame/36),t=frame/30,step=ease(t/1.31);
  const dirs=direct({c:0,cue:'0-'+beat,actor:[2,3,1,0][beat],beat},cast);
  cast.forEach((a,i)=>{
   a.animate(t,dirs[i],t%1.2,.51,1/30,false,beat===2?.85:0,step);
   for(const {foot} of a.legs){
    assert.ok(foot.position.y>=-1e-8);
    if(foot.position.y<1e-6){
     if(contacts.has(foot))assert.ok(Math.abs(foot.position.z-contacts.get(foot))<1e-5);
     contacts.set(foot,foot.position.z)
    }else contacts.delete(foot)
   }
  });
  stage.updateMatrixWorld(true);
  if(frame%6===0)stage.traverse(o=>{
   if(!o.isMesh)return;
   assert.ok(o.matrixWorld.elements.every(Number.isFinite));
   if(o.isSkinnedMesh||o.userData.live){
    const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i+=19){
     o.getVertexPosition(i,point);
     assert.ok(Number.isFinite(point.lengthSq()))
    }
   }
  })
 }
});

test('The four friends keep their own proportions and reach the tabletop when seated',()=>{
 const scene=new T.Scene(),map=new T.Texture();
 const heights=new Set();
 for(const id of [0,1,2,3]){
  const standing=actor(scene,id,map,null,true);
  const seated=actor(scene,id,map,null,false);
  for(const a of [standing,seated]){
   const [direction]=direct({c:0,cue:'0-0',actor:id,beat:0},[a]);
   a.animate(0,direction,1,0,1/30,true,0,1);
   a.root.updateMatrixWorld(true);
   assert.ok(a.head.scale.x===a.head.scale.y&&a.head.scale.z===a.head.scale.y);
   const chin=a.head.parent.position.y+a.head.position.y;
   assert.ok(chin>.51&&chin<.523)
  }
  heights.add(standing.height);
  assert.ok(standing.height>.96&&standing.height<1.04);
  for(const hand of seated.hands){
   const palm=hand.localToWorld(new T.Vector3(0,0,.044));
   assert.ok(palm.y>.755&&palm.y<.84)
  }
  assert.ok(standing.head.position.equals(seated.head.position))
 }
 assert.equal(heights.size,4)
});

test('Each finger flexes with its own nail and the supporting foot stays grounded',()=>{
 const scene=new T.Scene(),map=new T.Texture(),point=new T.Vector3();
 for(let id=0;id<4;id++){
  const a=actor(scene,id,map,null,true);
  const [direction]=direct({c:29,cue:'29-1',actor:id,beat:1},[a]);
  for(let f=0;f<=60;f++){
   a.animate(f/30,direction,f/30,.47,1/30,false,0,f/60);
   assert.ok(a.legs.some(({foot})=>Math.abs(foot.position.y)<1e-6));
  }
  for(const hand of a.hands){
   const skin=hand.getObjectByName('Digits'),nails=hand.getObjectByName('Nails');
   assert.equal(skin.morphTargetInfluences,nails.morphTargetInfluences);
   assert.equal(new Set(skin.morphTargetInfluences).size,5);
   for(const mesh of [skin,nails]){
    const count=mesh.geometry.attributes.position.count/5;
    for(let k=0;k<5;k++){
     const target=mesh.geometry.morphAttributes.position[k];
     let moved=0;
     for(let j=0;j<count*5;j++){
      point.fromBufferAttribute(target,j);
      const delta=point.distanceTo(new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,j));
      if(Math.floor(j/count)===k)moved=Math.max(delta,moved);
      else assert.ok(delta<1e-7)
     }
     assert.ok(moved>.003)
    }
   }
  }
 }
});

test('Nape follows the skull while the collar stays on the torso for a turn and a nod',()=>{
 const scene=new T.Scene(),map=new T.Texture();
 for(const standing of [true,false])for(let i=0;i<4;i++){
  const a=actor(scene,i,map,null,standing);
  const neck=a.body.getObjectByName('Neckline'),joint=a.head.parent;
  assert.ok(neck.isSkinnedMesh);
  a.root.position.set(.9,0,-.17);a.root.rotation.y=.27;
  const p=neck.geometry.attributes.position;
  const top=new T.Vector3().fromBufferAttribute(p,36).sub(joint.position);
  const base=new T.Vector3().fromBufferAttribute(p,p.count-37);
  let turned=false;
  for(let f=0;f<80;f++){
   const [direction]=direct({c:0,cue:f<40?'0-0':'0-2',actor:i,beat:0},[a]);
   direction.attention=f<26?.32:-.32;
   a.animate(f/30,direction,(f%40)/30,.44,1/30,false,0,1);
   scene.updateMatrixWorld(true);
   const upper=neck.getVertexPosition(36,new T.Vector3());
   assert.ok(upper.distanceTo(top.clone().applyMatrix4(joint.matrix))<1e-5);
   assert.ok(neck.getVertexPosition(p.count-37,new T.Vector3()).distanceTo(base)<1e-5);
   if(Math.abs(joint.rotation.y)>.13)turned=true
  }
  assert.ok(turned)
 }
});

test('Resting fingertips meet the table and lift cleanly for speech',()=>{
 const scene=new T.Scene(),map=new T.Texture(),v=new T.Vector3();
 const cast=Array.from({length:4},(_,i)=>actor(scene,i,map,null,false));
 const desk=.769;
 function bottom(o){
  let y=Infinity;
  for(let n=0;n<o.geometry.attributes.position.count;n++){
   o.getVertexPosition(n,v).applyMatrix4(o.matrixWorld);
   y=Math.min(y,v.y)
  }
  return y
 }
 for(const a of cast){
  a.root.position.set(.66*(a.id-1.5),0,.031);
  a.root.rotation.y=-a.root.position.x*.081;
  let high=0;
  for(let frame=0;frame<84;frame++){
   const t=frame/24,pass=a.id===1&&frame>=54;
   const [direction]=direct({c:0,cue:pass?'0-2':'0-0',actor:a.id,beat:0},[a]);
   a.animate(t,direction,t,.35,1/24,frame===0,pass?ease((t-2.25)/.8):0,1);
   if(frame%3)continue;
   a.root.updateMatrixWorld(true);
   for(const hand of a.hands){
    const digits=hand.getObjectByName('Digits');
    const y=bottom(digits);
    assert.ok(y>=desk-.0008,`finger crossed desk by ${desk-y}`);
    if(!frame)assert.ok(y<desk+.002);
    assert.equal(digits.morphTargetInfluences,hand.getObjectByName('Palm').morphTargetInfluences);
    high=Math.max(high,y)
   }
  }
  assert.ok(high>desk+.086)
 }
});

test('Moving arm and sleeve seams stay closed as the elbow folds',()=>{
 const scene=new T.Scene(),map=new T.Texture();
 for(let id=0;id<4;id++){
  const a=actor(scene,id,map,null,true);
  const surfaces=a.body.children.filter(o=>o.name==='Arm'||o.name==='Sleeve');
  assert.equal(surfaces.length,2);
  const [direction]=direct({c:29,cue:'29-1',actor:id,beat:1},[a]);
  const v=new T.Vector3(),w=new T.Vector3();
  for(let f=0;f<=54;f++){
   a.animate(f/24,direction,f/24,.3,1/24,false,0,ease(f/35));
   if(f%6)continue;
   for(const o of surfaces){
    const {position,normal,uv}=o.geometry.attributes;
    let last=0;
    while(uv.getY(last+1)===uv.getY(0))last++;
    for(let n=0;n<position.count;n+=last+1){
     for(const attr of [position,normal]){
      assert.ok(v.fromBufferAttribute(attr,n).distanceTo(w.fromBufferAttribute(attr,n+last))<1e-5)
     }
    }
   }
  }
 }
});

test('All four Blender heads animate their own eyelids, jaw and mouth lining',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const bytes=await readFile(new URL('./heads33.glb',import.meta.url));
 const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const map=new T.Texture(),scene=new T.Scene();
 for(let i=0;i<4;i++){
  const a=actor(scene,i,map,null,true,null,{model,map});
  const face=a.head.getObjectByName('Face'+i),jaw=a.head.getObjectByName('Jaw'+i);
  assert.deepEqual(Object.keys(face.morphTargetDictionary),['Speech','Blink','Smile','Brow','Squint']);
  const mouth=a.head.getObjectByName('Mouth'+i),teeth=a.head.getObjectByName('Enamel'+i);
  const [direction]=direct({c:29,cue:'29-1',actor:i,beat:1},[a]);
  let blink=0,speech=0;
  for(let f=0;f<240;f++){
   a.animate(f/24,direction,f/24,.47,1/24,false,0,1);
   const w=face.morphTargetInfluences;
   assert.ok(w.every(Number.isFinite));
   for(const part of [jaw,mouth,teeth]){
    assert.equal(w[0],part.morphTargetInfluences[0]);
    assert.equal(w[2],part.morphTargetInfluences[1]);
   }
   blink=Math.max(blink,w[1]);speech=Math.max(speech,w[0]);
  }
  assert.ok(blink>.5);
  assert.ok(speech>.4);
 }
});

test('Cafe listeners face the speaker, hold different poses and keep their fingers above the table',()=>{
 const scene=new T.Scene(),map=new T.Texture(),v=new T.Vector3(),forward=new T.Vector3();
 const cast=[1,2,3,0].map(id=>{
  const a=actor(scene,id,map,null,false);
  const [x,z,r]=cafeSeat(id);
  a.root.position.set(x,0,z);a.root.rotation.y=r;
  return a
 });
 for(const [beat,speaker] of [1,3,2].entries()){
  const aimed=direct({c:0,cue:'0-'+beat,actor:speaker,beat},cast);
  const lead=cast.find(o=>o.id===speaker);
  for(let f=0;f<50;f++){
   const t=f/25,slide=beat===2?ease(t/.43)*(1-ease((t-.94)/.62)):0;
   cast.forEach((a,i)=>a.animate(t,aimed[i],t,.29,.04,f===0,slide,1));
   scene.updateMatrixWorld(true);
   for(const a of cast){
    if(f===0&&beat<2&&a!==lead){
     a.head.getWorldDirection(forward);
     assert.ok((lead.root.position.x-a.root.position.x)*forward.x>0);
    }
    for(const hand of a.hands){
     const digits=hand.getObjectByName('Digits');
     for(let n=0;n<digits.geometry.attributes.position.count;n+=8){
      digits.getVertexPosition(n,v).applyMatrix4(digits.matrixWorld);
      assert.ok(v.y>=.7682,'hand crossed tabletop');
     }
    }
   }
   if(!beat&&!f){
    assert.ok(cast[0].hands[1].getWorldPosition(v).y>.937);
    assert.ok(cast[1].hands[0].getWorldPosition(v).y>.914);
    assert.ok(cast[2].hands.every(h=>h.getWorldPosition(v).y<.85));
   }
  }
 }
});
