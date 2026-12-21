// npm install --no-save three@0.180.0
// node --test cast.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {actor} from './cast.mjs';
import {direct,ease} from './performance.mjs';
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
 assert.equal(weights>0,standing);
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
