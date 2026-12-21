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
 const palm=grid(36,26,(u,v)=>{
  const t=1-v,a=2*PI*u;
  const w=(.022+.014*smooth((t-.05)/.60)-.003*smooth((t-.76)/.23))*Math.sqrt(1-smooth((t-.89)/.11));
  const x=w*sin(a),dorsal=cos(a),sideX=side*x;
  const z=-.019+.102*t-.006*smooth((t-.69)/.31)*(sideX/.035)**2;
  const pad=.004*bell(sideX+.018,.011)*bell(t-.52,.25);
  const channel=.002*bell(x,.014)*bell(t-.61,.25);
  const knuckles=.00155*bell(t-.817,.082)*(.55+.45*cos((sideX-.0086)*365));
  const cords=.00057*bell(t-.64,.21)*cos((sideX-.0086)*365);
  const mass=(.016-.006*smooth((t-.52)/.36))*(1-smooth((t-.88)/.12));
  const y=dorsal*(mass+(dorsal>0?knuckles+cords:pad-channel))+.0015*sin(t*PI);
  return [x,y,z,u,v]
 });
 joinSeam(palm,36);
 mesh(wrist,skin,palm);
 const nails=[],fingers=[];
 const lacquer=polish;lacquer.roughness=.24;
 const triggers=[];
 for(let f=0;f<5;f++){
  const thumb=f===4;
  const width=[.0087,.0089,.00845,.00725,.0109][f];
  const length=[.064,.070,.065,.051,.068][f];
  const start=thumb?V(-side*.018,-.001,.014):V(side*(f-1.5)*.01645,.0004,[.064,.066,.063,.058][f]);
  function pose(bend){
   const path=[],steps=26;
   let p=start.clone();
   for(let j=0;j<=steps;j++){
    const t=j/steps;
    const spread=thumb?-.87+.76*smooth(t):((f-1.35)*.048)*(1-.48*bend);
    const pip=smooth((t-.32)/.19),dip=smooth((t-.67)/.16);
    const angle=thumb?.28+.32*bend+.45*pip*bend-.16*t:
     -.019+.039*f+(.42+.048*f)*bend+(.14+.72*bend)*pip+(.105+.38*bend)*dip;
    const dir=V(side*sin(spread)*cos(angle),-sin(angle),cos(spread)*cos(angle));
    if(j)p=p.clone().addScaledVector(dir,length/steps);
    const cross=V(cos(spread),0,-side*sin(spread));
    if(thumb)cross.applyAxisAngle(dir,-side*.86);
    const up=V().crossVectors(dir,cross);
    const shape=1.07-.25*t+.07*bell(t-.43,.085)+.053*bell(t-.72,.066)-.05*bell(t-.6,.09);
    const tip=Math.sqrt(Math.max(.0002,1-(sat((t-.895)/.105))**2));
    path.push({p,cross,up,r:width*shape*tip})
   }
   function at(t){
    const t0=sat(t)*steps,k=Math.min(steps-1,Math.floor(t0)),a=path[k],b=path[k+1],v=t0-k;
    return {p:a.p.clone().lerp(b.p,v),cross:a.cross.clone().lerp(b.cross,v),up:a.up.clone().lerp(b.up,v),r:a.r+(b.r-a.r)*v}
   }
   const digit=grid(16,24,(u,v)=>{
    const t=1-v,a=2*PI*u,{p,cross,up,r}=at(t);
    const crease=cos(a)<0?.00087*(bell(t-.41,.027)+bell(t-.71,.021)):0;
    p.addScaledVector(cross,r*sin(a)).addScaledVector(up,(r*.88-crease)*cos(a));
    return [...p.toArray(),u,v]
   });
   const nail=grid(8,10,(u,v)=>{
    const x=2*u-1,t=.753+.218*(1-v)+(.027*v-.017*(1-v))*x*x;
    const {p,cross,up,r}=at(t);
    const w=width*(.57+.045*sin(v*PI));
    p.addScaledVector(cross,x*w).addScaledVector(up,.88*Math.sqrt(Math.max(0,r*r-x*x*w*w))+.00038+.00036*(1-x*x));
    return [...p.toArray(),u,v]
   });
   joinSeam(digit,16);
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
 const digits=mesh(wrist,skin,mergeGeometries(fingers)),tips=mesh(wrist,lacquer,mergeGeometries(nails));
 digits.name='Digits';tips.name='Nails';
 tips.castShadow=false;
 const weights=digits.morphTargetInfluences;
 tips.morphTargetInfluences=weights;
 wrist.userData.joints=[];
 wrist.userData.pose=(curl,point,wave,dt,still)=>{
  for(let f=0;f<5;f++){
   const target=f===4?.09+curl*.33+.08*wave:f===0?point:curl*(.74+.145*f)+.018*(f-1);
   const k=still?1:1-Math.exp(-dt*[14,12,10,9,10][f]);
   weights[f]+=k*(sat(target)-weights[f])
  }
  for(const update of triggers)update(weights[2])
 };
 return wrist
}
