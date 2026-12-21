import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const {cos,sin,PI}=Math;
const sat=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{const a=sat(x);return a*a*(3-2*a)};
const bell=(x,w)=>Math.exp(-((x/w)**2));
const V=(...a)=>new T.Vector3(...a);

// Local +Z points along the middle finger. +Y is the back of the hand.
// Each digit has its own moving knuckles, nail bed and flexion target.
function joinSeam(geometry,cols){
 const n=geometry.attributes.normal,v=new T.Vector3(),w=new T.Vector3();
 for(let j=0;j<n.count;j+=cols+1){
  v.fromBufferAttribute(n,j).add(w.fromBufferAttribute(n,j+cols)).normalize();
  n.setXYZ(j,v.x,v.y,v.z);n.setXYZ(j+cols,v.x,v.y,v.z)
 }
}
export function makeHand(parent,side,id,skin,polish,gold,grid,mesh){
 const wrist=new T.Group();parent.add(wrist);
 const flesh=skin.clone();flesh.vertexColors=true;
 const tones=[],palmTargets=Array.from({length:5},()=>[]);
 const palm=grid(48,38,(u,v)=>{
  const t=1-v,a=2*PI*u;
  const w=(.021+.0148*smooth((t-.05)/.60)-.003*smooth((t-.76)/.23))*Math.sqrt(1-smooth((t-.89)/.11));
  const dorsal=cos(a);
  const ball=bell(t-.483,.19)*Math.max(0,-side*sin(a));
  const x=w*sin(a)-side*.005*ball,sideX=side*x;
  const web=.5+.5*cos((sideX-.0082)*382);
  const z=-.021+.099*t+(.005*web-.008*(sideX/.035)**2)*smooth((t-.69)/.31);
  const pad=.006*bell(sideX+.019,.012)*bell(t-.50,.25)+.002*bell(sideX-.022,.009)*bell(t-.53,.28);
  const channel=.002*bell(x,.014)*bell(t-.61,.25);
  const knuckles=.00133*bell(t-.817,.095)*(.55+.45*cos((sideX-.0086)*365));
  const ridge=cos((sideX-.0086)*378/(.73+.27*smooth((t-.21)/.52)));
  const cords=.00063*bell(t-.56,.24)*ridge;
  const lines=bell(t-.677+sideX*1.6+sideX**2*88,.016)+.66*bell(t-.547-sideX*2.85,.013)
   +.47*bell(t-.25+sideX*1.27,.015)+.4*bell(t-.192+sideX*1.1,.013);
  const palmar=Math.max(0,-dorsal);
  const shade=1-.23*lines*palmar-.12*bell(t-.83,.11)+.09*ridge*bell(t-.66,.27)*Math.max(0,dorsal);
  tones.push(shade+.095*palmar,shade-.032*ball,shade-.026*ball);
  const mass=(.016-.007*smooth((t-.47)/.41))*(1-smooth((t-.849)/.151));
  const y=dorsal*(mass+(dorsal>0?knuckles+cords:pad-channel-.00059*lines))+.0015*sin(t*PI)-.0024*ball;
  // The webs follow neighbouring fingers. In a fist the palm should not
  // overhang the first phalanx as if it were the end of a rigid glove.
  const finger=sat((sideX/.01645+1.5)/3)*3;
  for(let f=0;f<5;f++){
   const w=f===4?0:Math.max(0,1-Math.abs(finger-f))*smooth((t-.698)/.302);
   palmTargets[f].push(x,y-(.0063+.001*f)*w,z-.0036*w)
  }
  return [x,y,z,u,v]
 });
 joinSeam(palm,48);
 palm.setAttribute('color',new T.Float32BufferAttribute(tones,3));
 palm.morphAttributes.position=palmTargets.map(data=>new T.Float32BufferAttribute(data,3));
 const hand=mesh(wrist,flesh,palm);hand.name='Palm';hand.userData.live=true;
 const nails=[],fingers=[];
 const lacquer=polish;lacquer.roughness=.24;
 const triggers=[];
 for(let f=0;f<5;f++){
  const thumb=f===4;
  const width=[.00835,.00855,.00813,.00715,.01025][f];
  const length=[.067,.073,.067,.053,.069][f]*[1.024,.974,1.017,.987][id];
  const start=thumb?V(-side*.019,-.002,.014):V(side*(f-1.5)*.01645,.0004,[.064,.066,.063,.058][f]);
  function pose(bend){
   const path=[],steps=26;
   let p=start.clone();
   for(let j=0;j<=steps;j++){
    const t=j/steps;
    const spread=thumb?-1.01+.84*smooth(t)+.24*bend:((f-1.27)*.064)*(1-.73*bend)-.034*t;
    const pip=smooth((t-.32)/.19),dip=smooth((t-.67)/.16);
    const angle=thumb?.184+.31*bend+.48*pip*bend-.17*t+.18*dip:
     -.022+.031*f+(.49+.057*f)*bend+(.123+.97*bend)*pip+(.079+.46*bend)*dip;
    const dir=V(side*sin(spread)*cos(angle),-sin(angle),cos(spread)*cos(angle));
    if(j)p=p.clone().addScaledVector(dir,length/steps);
    const cross=V(cos(spread),0,-side*sin(spread));
    if(thumb)cross.applyAxisAngle(dir,-side*.67);
    const up=V().crossVectors(dir,cross);
    const shape=1.085-.298*t+.095*bell(t-.43,.066)+.069*bell(t-.72,.057)-.049*bell(t-.59,.074)+.035*bell(t-.883,.058);
    const tip=Math.sqrt(Math.max(.0002,1-(sat((t-.895)/.105))**2));
    path.push({p,cross,up,r:width*shape*tip})
   }
   function at(t){
    const t0=sat(t)*steps,k=Math.min(steps-1,Math.floor(t0)),a=path[k],b=path[k+1],v=t0-k;
    return {p:a.p.clone().lerp(b.p,v),cross:a.cross.clone().lerp(b.cross,v),up:a.up.clone().lerp(b.up,v),r:a.r+(b.r-a.r)*v}
   }
   const dermis=[],enamel=[];
   const digit=grid(16,32,(u,v)=>{
    const t=1-v,a=2*PI*u,{p,cross,up,r}=at(t);
    const pad=Math.max(0,-cos(a)),back=Math.max(0,cos(a));
    const joint=bell(t-.42,.077)+bell(t-.71,.055);
    const line=bell(t-.414+.012*sin(a),.018)+.7*bell(t-.451,.014)+.82*bell(t-.713,.02);
    const crease=(.00056*pad+.00016*back)*line-.00047*pad*bell(t-.87,.09);
    const shade=1-.22*bell(t,.17)-.18*line*(pad+.51*back)-.094*sin(a)**2;
    dermis.push(shade+.054*pad,shade-.081*joint,shade-.065*joint);
    p.addScaledVector(cross,r*sin(a)).addScaledVector(up,(r*.88-crease)*cos(a));
    return [...p.toArray(),u,v]
   });
   const nail=grid(10,12,(u,v)=>{
    const x=2*u-1,t=.753+.229*(1-v)+(.031*v-.029*(1-v))*x*x;
    const sheen=1-.19*x*x-.16*bell(v-1,.084)+.105*bell(v,.093);
    enamel.push(sheen,sheen,sheen);
    const {p,cross,up,r}=at(t);
    const w=width*(.473+.087*sin(v*PI))*(1-.18*(1-v)**3);
    p.addScaledVector(cross,x*w).addScaledVector(up,.88*Math.sqrt(Math.max(0,r*r-x*x*w*w))+.00038+.00036*(1-x*x));
    return [...p.toArray(),u,v]
   });
   joinSeam(digit,16);
   digit.setAttribute('color',new T.Float32BufferAttribute(dermis,3));
   nail.setAttribute('color',new T.Float32BufferAttribute(enamel,3));
   return {digit,nail,at}
  }
  const flat=pose(0),bent=pose(1);
  function binding(a,b){
   for(const name of ['position','normal']){
    a.morphAttributes[name]=Array.from({length:5},(_,k)=>k===f?b.attributes[name]:a.attributes[name])
   }
   return a
  }
  fingers.push(binding(flat.digit,bent.digit));
  nails.push(binding(flat.nail,bent.nail));
  if(f===2&&side===1&&(id===0||id===3)){
   const band=mesh(wrist,gold,new T.TorusGeometry(width*1.087,.00128,7,24));
   band.scale.y=.94;band.userData.live=true;
   const a=flat.at(.317),b=bent.at(.317);
   triggers.push(amount=>{
    band.position.lerpVectors(a.p,b.p,amount);
    band.rotation.set(.05+.52*amount,.036*side,0)
   })
  }
 }
 lacquer.vertexColors=true;
 const digits=mesh(wrist,flesh,mergeGeometries(fingers)),tips=mesh(wrist,lacquer,mergeGeometries(nails));
 digits.name='Digits';tips.name='Nails';
 tips.castShadow=false;
 const weights=digits.morphTargetInfluences;
 tips.morphTargetInfluences=hand.morphTargetInfluences=weights;
 // Sample the lower arcs of the articulated fingertips in wrist-local space.
 // Skin and nail morphs share weights, so contact follows the actual pose.
 const base=digits.geometry.attributes.position,perFinger=base.count/5;
 const samples=[];
 for(let f=0;f<5;f++){
  const bent=digits.geometry.morphAttributes.position[f];
  for(const row of [0,1,2,3,4,5,8,11,15,20,25,30])for(let n=0;n<16;n+=2){
   const j=f*perFinger+row*17+n;
   const start=V().fromBufferAttribute(base,j);
   samples.push({f,start,delta:V().fromBufferAttribute(bent,j).sub(start)})
  }
 }
 const probe=V();
 wrist.userData.lowest=()=>{
  const m=wrist.matrixWorld.elements;
  let min=Infinity;
  for(const {start,delta,f} of samples){
   probe.copy(start).addScaledVector(delta,weights[f]);
   min=Math.min(min,probe.x*m[1]+probe.y*m[5]+probe.z*m[9]+m[13])
  }
  return min
 };
 wrist.userData.joints=[];
 wrist.userData.pose=(curl,point,wave,dt,still)=>{
  for(let f=0;f<5;f++){
   const shape=[.92,1.06,1.12,.97][id];
   const target=f===4?.064+curl*.51+.1*wave:f===0?point:curl*(.71+.147*f)*shape+.014*(f-1);
   const k=still?1:1-Math.exp(-dt*[14,12,10,9,10][f]);
   weights[f]+=k*(sat(target)-weights[f])
  }
  for(const update of triggers)update(weights[2])
 };
 return wrist
}
