import {portrait} from './portraits.mjs';
import * as T from 'three';
const pi=Math.PI,sin=Math.sin,cos=Math.cos,vec=(...a)=>new T.Vector3(...a);
const rgb=(color,roughness=.74,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
const palette=[0x8c1a34,0x294a3d,0xb61c54,0xe39b24,0x1e4545,0x762330,0x54482e];
const skin=[0xc7835e,0xbd7755,0xc98a6e,0x824831,0xcb8d6d,0x6a3623,0xbf7959];
function sample(rows,t){
 let i=1;while(i<rows.length-1&&t>rows[i][0])i++;
 const a=rows[i-1],b=rows[i],u=T.MathUtils.clamp((t-a[0])/(b[0]-a[0]),0,1);
 return a.map((v,j)=>v+(b[j]-v)*u)
}
function grid(cols,rows,point){
 const pos=[],uv=[],ix=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const [x,y,z,u,v]=point(i/cols,j/rows);pos.push(x,y,z);uv.push(u,v);
  const a=j*(cols+1)+i,b=a+cols+1;
  if(i<cols&&j<rows)ix.push(a,b,a+1,b,b+1,a+1)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g
}
function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function mesh(p,m,g,x=0,y=0,z=0){const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
function oval(p,m,x,y,z,w,h,d){
 const size=Math.max(w,h,d);const o=mesh(p,m,new T.SphereGeometry(1,size<.032?8:14,size<.032?5:10),x,y,z);o.scale.set(w,h,d);return o
}
function segment(p,m,a,b,r1,r2=r1){
 const v=vec(...b).sub(vec(...a)),o=mesh(p,m,new T.CylinderGeometry(r2,r1,v.length(),r1<.02?7:13));
 o.position.copy(vec(...a).addScaledVector(v,.5));o.quaternion.setFromUnitVectors(vec(0,1,0),v.normalize());return o
}
function curve(p,m,points,r){
 const path=new T.CatmullRomCurve3(points.map(q=>vec(...q)));return mesh(p,m,new T.TubeGeometry(path,16,r,8,false))
}
function seam(p,m,coordinates){
 const g=new T.BufferGeometry();g.setFromPoints(coordinates.map(q=>vec(...q)));g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();return mesh(p,m,g)
}
const swatches=new Map();
function weave(style){
 if(!swatches.has(style)){
  const n=384,buf=new Uint8Array(n*n*4);
  let seed=594;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=4*(y*n+x),u=x/n,v=y/n;
   const noise=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
   const yarn=sin(x*pi/2)*cos(y*pi/2)*12;
   const rib=cos(2*pi*u*22+.38*cos(y*pi/3))*16-29*Math.pow(.5+.5*cos(2*pi*u*22),6);
   const pin=Math.pow(.5+.5*sin(u*pi*24),97)*58;
   const value=(style==='knit'?219+rib:style==='stripe'?190+pin:style==='silk'?226+5*cos(76*pi*u+7*v):212+cos((x-y)*pi/5)*8)+yarn+noise*14;
   buf[k]=buf[k+1]=buf[k+2]=Math.min(255,value);buf[k+3]=255
  }
  const m=new T.DataTexture(buf,n,n);m.wrapS=m.wrapT=T.RepeatWrapping;m.colorSpace=T.SRGBColorSpace;
  m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;m.anisotropy=4;m.needsUpdate=true;
  swatches.set(style,m)
 }
 return swatches.get(style).clone()
}
function limb(p,material,a,b,widths,sleeve){
 const along=vec(...b).sub(vec(...a)),length=along.length();
 const g=grid(18,19,(u,v)=>{
  const t=u*2*pi,[,rad]=sample(widths,v);
  const wrinkle=sleeve?.0023*sin(v*37+3*sin(t+.4))*v+.0019*cos(t*5+5*v):0;
  return [(rad+wrinkle)*sin(t),length*(1-v),(rad+wrinkle)*cos(t),u*.78,v*.65]
 });
 const o=mesh(p,material,g,...a);o.quaternion.setFromUnitVectors(vec(0,1,0),along.normalize());
 return o
}

function hand(p,tone,side){
 const wrist=group(p);
 oval(wrist,tone,0,0,.026,.037,.018,.049);
 for(let f=0;f<4;f++){
  const x=(f-1.5)*.016,d=.119-Math.abs(f-1)*.008;
  const a=[x,0,.05],b=[x*1.14,-.004,d-.018],c=[x*1.2,-.012,d];
  segment(wrist,tone,a,b,.009,.007);segment(wrist,tone,b,c,.007,.006);oval(wrist,tone,...c,.006,.006,.006)
 }
 segment(wrist,tone,[-side*.02,0,.018],[-side*.053,.009,.069],.013,.009);
 return wrist
}
export function actor(parent,i,texture,clothMap){
 const male=i===4||i===5, size=male?1.09:1;
 const root=group(parent),body=group(root,0,.56,0),head=group(body,0,.505,.021);
 const tone=rgb(skin[i]),gold=rgb(0xd69a43,.3,.78),dark=rgb(0x201620),outfit=rgb(palette[i]);
 const actFace=portrait(head,i,texture,gold,oval,mesh,curve,rgb);
 const pearl=rgb(0xffefd9,.31,.16),ivory=rgb(0xf4ddbd,.86),jet=rgb(0x17121a,.48);
 const jacket=[2,4,5,6].includes(i),shirt=i===4||i===6?ivory:i===2||i===5?jet:tone;
 const wool=i===1||i===4||i===6;
 const textile=weave(wool?'knit':i===5?'stripe':i===0||i===3?'silk':'twill');
 outfit.map=textile;outfit.roughness=wool?.88:i===0?.37:i===3?.46:.73;
 const edge=rgb([0x541328,0x174838,0x301826,0xbb6d16,0x112f34,0x42192a,0x4c3b27][i],.59);
 edge.map=textile;
 const coatW=male?1.14:1;
 const section=[[.018,.151,.113,0],[.12,.129,.101,0],[.18,.131,.108,0],[.265,.158,.131,.012],[.306,.164,.125,.01],[.357,.175,.1,.004],[.387,.185,.092,0],[.407,.163,.085,-.002],[.427,.111,.072,-.002],[.445,.061,.059,0],[.461,.048,.045,0],[.482,.044,.044,0],[.515,.045,.045,0],[.57,.052,.045,.004]];
 function envelope(y){
  const [,r,z,o]=sample(section,y);
  return [r*(y>.445?size:coatW),z,o]
 }
 function frontZ(y,x){
  const [r,z,o]=envelope(y);
  return o+z*Math.sqrt(Math.max(.02,1-(x/r)**2))
 }
 const neckMat=rgb(skin[i],.69);neckMat.vertexColors=true;
 const colors=[];
 const neck=grid(28,27,(u,v)=>{
  const y=.562-v*.314,[r,z,o]=envelope(y),a=(u-.5)*pi*2;
  const side=Math.abs(sin(a)),shadow=1-.54*Math.exp(-(((y-.505)/.042)**2))*Math.max(0,cos(a));
  const tendon=Math.exp(-(((side-.48-(y-.445)*3.1)/.13)**2)),clavicle=Math.exp(-(((y-.405-side*.019)/.006)**2));
  const lum=shadow*(.86+.092*tendon+.13*clavicle);
  colors.push(lum,lum*.95,lum*.93);
  return [r*sin(a),y,o+(z+.0016*tendon+.001*clavicle)*cos(a),u,v]
 });
 neck.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh(body,neckMat,neck).userData.live=true;
 const low=[.334,.458,.27,.325,.268,.227,.303][i],half=[.123,.06,.073,.064,.083,.073,.072][i];
 
 // The garment's open edge follows the neckline all the way around the torso.
 const torso=grid(64,30,(u,v)=>{
  const a=(u-.5)*pi*2,b=Math.abs(a);
  const c=i===0?1.1:i===1?1.2:.69;
  const front=i===0?.334+.088*(b/c)**2:.442-(.442-low)*Math.pow(Math.max(0,1-b/c),jacket?3.2:1.55);
  const top=i===1?.459:b>=c?(i===0?.422:.442):front;
  const y=top-(top-.025)*v,[r,z,o]=envelope(y);
  const loose=.007+(i===3?.006:.002)*cos(14*a+.56*sin(y*29))*Math.max(0,1-v*1.41);
  const fold=(i===0?.0052:.0025)*sin(86*y+5*cos(3*a))*Math.pow(Math.max(0,cos(a)),3);
  return [(r+loose)*sin(a),y,o+(z+loose+fold)*cos(a),u*2,v]
 });
 mesh(body,outfit,torso);
 function band(material,from,to,profile,rise=0){
  const geo=grid(12,21,(u,v)=>{
   const [x,y,z=0]=profile(u,v,from+(to-from)*v);
   return [x,y,frontZ(y,x)+z+rise,x*2,y*2.35]
  });mesh(body,material,geo)
 }
 if(i===1){
  const collar=grid(52,19,(u,v)=>{
   const a=u*pi*2,y=.489-.062*v;
   const r=.055+.018*v**3+.0017*cos(28*v+sin(2*a))+.0021*cos(12*v+2*a);
   return [sin(a)*r,y+.003*sin(3*a+v*2),cos(a)*r+.002,u*1.05,v*.24]
  });mesh(body,outfit,collar);
  const strand=new T.CatmullRomCurve3([[-.068,.442,.017],[-.059,.417,.073],[0,.361,.116],[.059,.417,.073],[.068,.442,.017]].map(q=>vec(...q)));
  for(const p of strand.getSpacedPoints(27))oval(body,pearl,p.x,p.y,p.z,.0051,.0051,.0051)
 }else if(i===0){
  for(const d of [-1,1]){
   const edgeLine=Array.from({length:11},(_,n)=>new T.Vector3().fromBufferAttribute(torso.attributes.position,32+d*n).toArray());
   curve(body,edge,edgeLine,.002);
   curve(body,outfit,[[d*.098,.351,.099],[d*.106,.373,.095],[d*.116,.394,.087],[d*.122,.416,.052],[d*.118,.425,.019],[d*.123,.421,-.024]],.006)
  }
  curve(body,gold,[[-.055,.456,.009],[-.057,.425,.066],[0,.377,.109],[.057,.425,.066],[.055,.456,.009]],.0012);
  oval(body,gold,0,.368,.113,.005,.009,.003)
 }else{
  if(jacket){
   const buttoned=i===4||i===6;
   const start=buttoned?.444:.397;
   band(shirt,start,low-.012,(u,v,y)=>{
    const w=.048*(y-low+.021)/(.462-low)+.011;
    return [(u*2-1)*w,y+.006*(1-v)*Math.abs(u*2-1),.015]
   });
   if(buttoned){
    const linen=rgb(0xffefd7,.82);
    if(i===4){
     const tie=rgb(0x59202b,.48);
     band(tie,.437,.405,(u,v,y)=>[(2*u-1)*(.018-.008*v),y,.021+.005*sin(pi*u)]);
     band(tie,.409,.26,(u,v,y)=>[(2*u-1)*(.009+.012*v),y,.02+.005*sin(pi*u)])
    }
    for(const d of [-1,1]){
     band(linen,.457,.393,(u,v,y)=>{
      const x=.002+.034*v+(.047-.045*v)*u;
      return [d*x,y+.016*(u-.5),.023+.004*sin(u*pi)]
     })
    }
    for(const y of [.365,.324,.282])if(i!==4&&y>low)oval(body,pearl,0,y,frontZ(y,0)+.018,.004,.004,.003)
   }
  }
  for(const d of [-1,1]){
   if(i===3){
    band(outfit,.449,.353,(u,v,y)=>[d*(.046-.006*v+u*(.036+.014*v)),y+.052*v*(1-u),.02+.009*sin(u*pi)]);
    band(edge,.34,.15,(u,v,y)=>[d*.009*u,y,.026]);
   }else{
    const lapel=edge;
    band(lapel,.441,low-.021,(u,v,y)=>{
     const x=.048*(1-v)+.003;
     const w=v<.205?.034+.022*v/.205:v<.285?.055-(v-.205)*.25:v<.33?.035+(v-.285)*.65:.064*(1-v)/.67;
     return [d*(x+u*w),y+.006*sin(u*pi),.021+.008*sin(pi*u)+.009*(1-u)]
    });
    const fold=[0,.27,.59,1].map(f=>{
     const x=d*(.048*(1-f)+.003),y=.441-(.462-low)*f;
     return [x,y,frontZ(y,x)+.029]
    });
    curve(body,i===4?edge:lapel,fold,.0018)
   }
  }
  if(i===3)for(const y of [.315,.27,.225])oval(body,gold,0,y,frontZ(y,0)+.028,.0056,.0056,.0032);
  if(i===2||i===6){
   const stone=rgb(i===6?0x10573c:0xcb2c68,.19,.38);
   const x=-.108,y=.369,z=frontZ(y,x)+.029;
   const pin=mesh(body,gold,new T.OctahedronGeometry(.015),x,y,z);pin.scale.z=.35;
   mesh(body,stone,new T.OctahedronGeometry(.009),x,y,z+.004).scale.z=.52
  }
  if(i===5){
   band(ivory,.323,.303,(u,v,y)=>[.076+.067*u,y+.012*sin(6.28*u),.023]);
   band(edge,.313,.302,(u,v,y)=>[.071+.077*u,y+.005*u,.026])
  }
 }

 const arms=[];
 for(let d of [-1,1]){
  const shoulder=[d*.15*coatW,.373,.027],elbow=[d*.224*size,.245-(male?.04:0),.228];
  const sleeve=i===0?tone:outfit,tailored=i!==0;
  oval(body,sleeve,...shoulder,.054,.051,.061);
  limb(body,sleeve,shoulder,elbow,[[0,.041],[.16,.045],[.45,.049],[.74,.057],[1,.054]],tailored);
  oval(body,sleeve,...elbow,.042,.042,.044);
  const arm=group(body,...elbow);
  arm.rotation.y=-d*.68;
  limb(arm,sleeve,[0,0,0],[0,0,.218],[[0,.029],[.15,.032],[.4,.036],[.76,.045],[1,.041]],tailored);
  segment(arm,i===0?gold:i===4?ivory:edge,[0,0,.192],[0,0,.219],.034,.03);
  if(i!==0)for(let k=0;k<2;k++)oval(arm,i===4?pearl:gold,d*.018,.028,.182-k*.012,.004,.004,.004);
  const palm=hand(arm,tone,d);palm.position.z=.218;
  if((i===0||i===3||i===5)&&d===1)mesh(palm,gold,new T.TorusGeometry(.0092,.0014,5,12),.009,0,.058)
  arms.push({arm,palm,d});
  segment(root,dark,[.087*d,.556,0],[.106*d,.55,.374],.097,.076);
  segment(root,dark,[.106*d,.55,.37],[.103*d,.094,.432],.069,.037);
  oval(root,dark,.104*d,.072,.48,.054,.051,.126)
 }
 oval(root,dark,0,.552,0,.173,.082,.14);
 const phase=i*1.73+.5;
 let talk=0,look=0;
 function animate(time,active,side,dt,still){
  const t=still?0:time,blend=still?1:1-Math.exp(-dt*5);
  talk+=((active&&!still?1:0)-talk)*blend;look+=((active?0:side*.09)-look)*blend;
  body.position.y=.56+(male?.042:0)+.0032*sin(t*1.53+phase);
  head.rotation.set(.014+talk*.033*sin(t*2.7+phase),look+.022*sin(.85*t+phase),.021*sin(.81*t+phase)+(i===1?-.038:i===3?.036:0));
  const blink=still?0:Math.pow(Math.max(0,cos(t*(1.13+i*.057)+phase)),166);
  const pause=Math.min(1,Math.max(0,1.9+2.55*sin(t*4.43+phase)));
  const speaking=Math.max(.03,.44+.29*sin(t*12.23+phase)+.17*sin(t*20.8)+.11*sin(t*7.6));
  actFace(talk*speaking*pause,blink,Math.max(0,(i===3?.4:.13)+.29*sin(t*1.71+phase)+talk*.26));
  for(const {arm,palm,d} of arms){
   const wave=d===(i%2?1:-1)?talk*(.35+.32*sin(t*(1.9+i*.12)+phase)):.055*talk*(1+sin(t*2.34+phase));
   arm.rotation.order='YXZ';arm.rotation.x=.038-wave;arm.rotation.y=-d*(.52-.07*wave);palm.rotation.z=-d*1.36*wave;palm.rotation.x=.27*wave
  }
 }
 return {root,head,body,forearms:arms.map(a=>a.arm),animate,id:i,hands:arms.map(a=>a.palm)}
}
