import {ease} from './performance.mjs';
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

function hand(p,tone,side,nail){
 const wrist=group(p);
 const index=group(wrist,0,0,.052),fingers=group(wrist,0,0,.052);
 wrist.userData.joints=[index,fingers];
 // One continuous surface per finger, with a soft knuckle and rounded tip.
 function digit(curve,w,thumb=false,joint=wrist){
  const skin=grid(11,16,(u,v)=>{
   const a=2*pi*u,t=1-v;
   const [,x,y,z,scale]=sample(curve,t),radius=w*scale;
   return [x+radius*sin(a),y+radius*.89*cos(a),z,u,v]
  });
  mesh(joint,tone,skin).position.z=-joint.position.z;
  const [,x,y,z]=sample(curve,.846);
  const tip=oval(joint,nail,x,y+w*.78,z-joint.position.z,w*.69,.00162,w*.95);
  tip.rotation.x=thumb?.12:.249;
  if(thumb)tip.rotation.y=side*.09
 }
 const palm=grid(22,16,(u,v)=>{
  const [,r,h,offset]=sample([[0,.021,.015,0],[.25,.029,.017,.002],[.59,.036,.016,.001],[.84,.035,.012,0],[1,.029,.009,0]],1-v);
  const a=2*pi*u;
  return [r*sin(a),h*cos(a)+offset,.067-v*.082,u,v]
 });
 mesh(wrist,tone,palm);
 for(let f=0;f<4;f++){
  const x=side*(f-1.5)*.0164,length=[.058,.064,.06,.047][f],w=[.0091,.0093,.0089,.0077][f];
  const k=.054-.003*Math.abs(f-1);
  oval(wrist,tone,x,.004,k,.008,.007,.013);
  digit([[0,x,0,k,1.09],[.15,x*1.04,.002,k+length*.15,1],[.44,x*1.15,.001,k+length*.44,1],[.65,x*1.18,-.004,k+length*.65,.86],[.76,x*1.19,-.008,k+length*.76,.87],[.90,x*1.21,-.011,k+length*.9,.77],[.96,x*1.21,-.012,k+length*.96,.58],[1,x*1.21,-.012,k+length,.055]],w,false,f===0?index:fingers);
 }
 oval(wrist,tone,-side*.024,-.004,.025,.018,.014,.025);
 digit([[0,-side*.018,-.003,.009,1.15],[.29,-side*.033,-.003,.028,1.17],[.57,-side*.044,-.006,.044,1],[.79,-side*.048,-.008,.059,.84],[.93,-side*.047,-.01,.067,.71],[1,-side*.046,-.011,.071,.04]],.011,true);
 return wrist
}

export function actor(parent,i,texture,clothMap,standing=false){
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
 const coatW=[.96,1.015,.98,1.065,1.21,1.15,.975][i];
 const waist=[.98,1.02,.92,1.09,1.18,1.09,1][i];
 const cut=male?.94:1;
 const section=[[.018,.151,.113,0],[.12,.129,.101,0],[.18,.131,.108,0],[.265,.158,.131,.012],[.306,.164,.125,.01],[.357,.175,.1,.004],[.387,.185,.092,0],[.407,.163,.085,-.002],[.427,.111,.072,-.002],[.445,.061,.059,0],[.461,.048,.045,0],[.482,.044,.044,0],[.515,.045,.045,0],[.57,.052,.045,.004]];
 function envelope(y){
  const [,r,z,o]=sample(section,y);
  const taper=ease((y-.14)/.24);
  const width=waist+(coatW-waist)*taper;
  return [r*(width+(size-width)*ease((y-.404)/.048)),z*(cut+.045*waist),o*cut]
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
  const loose=.009+(i===3?.004:.002)*cos(14*a+.56*sin(y*29))*Math.max(0,1-v*1.41);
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
    band(outfit,.449,.353,(u,v,y)=>[d*(.043-.019*v+u*(.033+.022*v)),y+.031*v*(1-u),.019+.005*sin(u*pi)]);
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

 const nail=rgb([0x73142b,0xbe765c,0x431830,0xc55842,0xba7b6a,0x864939,0x992d35][i],male?.54:.27);
 const height=[.925,.894,.914,.934,.99,.972,.923][i];
 const legs=[],trousers=rgb([0x621528,0x35312d,0x231928,0x313949,0x142932,0x34212a,0x352527][i],.79);
 trousers.map=textile;
 const shoe=rgb(i===0?0x5c1728:0x1d1418,.3);
 if(standing){
  // A contoured hip seam joins the jacket to the lower garment.
  const skirt=i===0||i===6;
  mesh(body,trousers,grid(46,19,(u,v)=>{
   const a=2*pi*u;
   const [,y,r,h]=sample([[0,.127,.14,.109],[.14,.067,.153,.121],[.34,-.03,.168,.126],[.56,-.107,.159,.119],[1,skirt?-.373:-.13,skirt?.193:.141,skirt?.141:.109]],v);
   const fold=skirt?.006*v*cos(13*a+v):0;
   return [(r+fold)*sin(a),y,(h+fold)*cos(a),u*2,v]
  }));
  if(i!==0){
   const belt=mesh(body,shoe,new T.TorusGeometry(.15,.012,6,40),0,.072,0);
   belt.rotation.x=pi/2;belt.scale.y=.79;
   mesh(body,gold,new T.BoxGeometry(.046,.025,.009),0,.072,.126)
  }
  for(const d of [-1,1]){
   const cloth=skirt?rgb(0x39212a):trousers;
   const shin=group(root),thigh=group(root),foot=group(root);
   const leg=(node,widths)=>limb(node,cloth,[0,0,0],[0,-.418,0],widths,false);
   leg(thigh,[[0,.057],[.25,.068],[.66,.08],[1,.082]]);
   leg(shin,[[0,skirt?.031:.058],[.23,skirt?.036:.053],[.66,.06],[1,.057]]);
   oval(shin,cloth,0,0,0,.057,.06,.058);
   oval(foot,shoe,0,.05,.052,.054,.041,.119);
   oval(foot,shoe,0,.024,.062,.054,.017,.12);
   segment(foot,shoe,[0,.02,-.025],[0,.099,-.025],.045,.051);
   legs.push({thigh,shin,foot,d})
  }
 }
 const downAxis=vec(0,-1,0),hip=vec(),joint=vec(),ankle=vec(),axis=vec(),bend=vec();
 function bones(node,start,end){
  axis.subVectors(end,start);node.position.copy(start);
  node.scale.y=axis.length()/.418;
  node.quaternion.setFromUnitVectors(downAxis,axis.normalize())
 }
 function pose(step,turn,sway,breath){
  const shift=step*.32,lead=i%2?-1:1;
  const stride=sin(step*pi*2);
  body.position.set(sway-.031*lead*stride,height+breath-.013*stride**2,-.32+shift);
  body.rotation.y=turn;
  body.rotation.z=-sway*.86+.028*lead*stride;
  for(const {thigh,shin,foot,d} of legs){
   // Feet remain planted while the opposite foot advances.
   const f=ease((step-(d===lead?0:.46))/.54);
   const z=-.32+.32*f+.043*d*lead;
   foot.position.set((.095+(male?.029:0)+.012*cos(i))*d,.057*sin(pi*f),z);
   foot.rotation.x=.16*sin(2*pi*f);
   foot.rotation.y=d*.13+turn*.42;
   hip.set(.079*d+body.position.x,body.position.y-.035,body.position.z);
   ankle.copy(foot.position);ankle.y+=.078;
   axis.subVectors(ankle,hip);
   const len=axis.length();axis.normalize();
   bend.set(.07*d,0,1);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
   joint.lerpVectors(hip,ankle,.5).addScaledVector(bend,Math.sqrt(Math.max(.0005,((height-.103)*.5)**2-len*len*.25)));
   bones(thigh,hip,joint);bones(shin,joint,ankle)
  }
 }

 // Small tailoring details follow the same torso surface as the garments.
 const piping=rgb([0xd68075,0x679784,0xec7691,0xf5c371,0x77969b,0xb36a60,0xb29876][i],.54,.18);
 const stitch=(points,r=.0016,m=piping)=>curve(body,m,points.map(([x,y,d])=>[x,y,frontZ(y,x)+d]),r);
 if(jacket){
  for(const d of [-1,1]){
   stitch([[.087*d,.425,.032],[.095*d,.398,.033],[.075*d,.361,.034],[.049*d,.318,.032],[.02*d,low+.02,.029]],.0012);
   band(edge,.198,.18,(u,v,y)=>[d*(.052+u*.092),y+.013*u,.015]);
   stitch([[.052*d,.198,.018],[.101*d,.205,.018],[.143*d,.211,.018]]);
  }
  for(const y of [.205,.145])oval(body,gold,.009,y,frontZ(y,.009)+.018,.006,.006,.003);
 }
 if(i===1){
  for(let k=0;k<6;k++){
   const a=k*pi/3,x=.105+.012*cos(a),y=.331+.012*sin(a);
   oval(body,pearl,x,y,frontZ(y,x)+.018,.006,.008,.004).rotation.z=a-pi/2
  }
  oval(body,gold,.105,.331,frontZ(.331,.105)+.022,.008,.008,.005)
 }
 if(i===0){
  for(let k=0;k<3;k++)stitch([[-.122,.348-k*.012,.013],[-.066,.322-k*.014,.018],[.002,.315-k*.016,.02],[.068,.323-k*.015,.016],[.12,.35-k*.014,.012]],.0024,edge)
 }
 if(i===3)for(const d of [-1,1])stitch([[d*.059,.415,.024],[d*.039,.362,.024],[d*.018,.346,.019]],.002);
 const arms=[];
 for(let d of [-1,1]){
  const shoulder=[d*.153*coatW,.369,.013],elbow=[d*(standing?.212:.223)*size,.245-(male?.04:0),standing?.25:.228];
  const sleeve=i===0?tone:outfit,tailored=i!==0;
  oval(body,sleeve,...shoulder,.056*size,.052,.066);
  if(tailored)curve(body,edge,[[d*.076,.432,.006],[d*.13*coatW,.418,.016],[d*.163*coatW,.418,.024],[d*.198*coatW,.391,.039]],.0015);
  const upper=group(body,...shoulder);
  const local=elbow.map((v,k)=>v-shoulder[k]);
  limb(upper,sleeve,[0,0,0],local,[[0,.04],[.13,.043],[.34,.046],[.59,.053],[.79,.059],[1,.055]],tailored);
  oval(upper,sleeve,...local,.042,.042,.044);
  const arm=group(upper,...local);
  arm.rotation.y=-d*.68;
  limb(arm,sleeve,[0,0,0],[0,0,.218],[[0,.028],[.14,.029],[.4,.035],[.71,.045],[.88,.044],[1,.039]],tailored);
  segment(arm,i===0?gold:i===4?ivory:edge,[0,0,.192],[0,0,.219],.036,.031);
  if(i!==0)for(let k=0;k<2;k++)oval(arm,i===4?pearl:gold,d*.018,.028,.182-k*.012,.004,.004,.004);
  if(d===-1&&[1,4,5,6].includes(i)){
   const strap=i===4||i===5?shoe:gold;
   segment(arm,strap,[0,0,.17],[0,0,.19],.037,.036);
   const dial=mesh(arm,gold,new T.CylinderGeometry(.021,.021,.009,30),0,.036,.18);
   mesh(arm,i===5?jet:ivory,new T.CylinderGeometry(.017,.017,.002,28),0,.041,.18);
   segment(arm,jet,[0,.043,.18],[.01,.043,.184],.0013);
   segment(arm,jet,[0,.043,.18],[-.003,.043,.166],.0011)
  }else if(d===1&&[0,2,3].includes(i)){
   for(let j=0;j<3;j++)mesh(arm,j===1?pearl:gold,new T.TorusGeometry(.037+j*.001,.0026,6,28),0,0,.17+j*.008).rotation.x=.12*cos(j*2)
  }
  const palm=hand(arm,tone,d,nail);palm.position.z=.218;
  if((i===0||i===3||i===5)&&d===1)mesh(palm,gold,new T.TorusGeometry(.0092,.0014,5,12),.009,0,.058)
  arms.push({arm,palm,d,upper,drive:0,turn:0,roll:0});if(standing)continue;
  const knee=[(.079+(male?.048:0))*d+.028*sin(i*2),.53,.357+.016*d];
  const ankle=[(.083+(male?.056:0))*d+.042*sin(i*2),.078,.39+.054*d*cos(i+1)];
  limb(root,trousers,[.081*d,.536,0],knee,[[0,.066],[.34,.079],[.75,.091],[1,.094]],true);
  oval(root,trousers,...knee,.068,.071,.07);
  limb(root,trousers,knee,ankle,[[0,.041],[.18,.042],[.45,.049],[.69,.062],[.86,.059],[1,.066]],false);
  const boot=group(root,ankle[0],0,ankle[2]);
  boot.rotation.y=.15*d;
  oval(boot,shoe,0,.051,.049,.051,.041,.117);
  oval(boot,jet,0,.022,.053,.052,.016,.119);
  segment(boot,shoe,[0,.02,-.018],[0,.113,-.018],.045,.047)
 }
 if(!standing)oval(root,trousers,0,.552,0,.174,.086,.14);
 const phase=i*1.73+.5;
 const style=[.62,.96,.78,1.05,.51,.75,.34][i];
 let spine=0,balance=0,look=0,tilt=0,lean=0,down=0,talk=0,smile=0,brow=0,glance=0;
 function animate(time,direction,age,mouth,dt,still,slide,step=1){
  const t=still?0:time;
  const {speaks,lag,side,attention,mood,looksDown,reacts,nod,push}=direction;
  const [happy,raise,angle,emphasis,leanIn]=mood;
  const a=still?1.3:age-lag;
  const follow=(from,to,rate=5)=>still?to:a<0?from:from+(to-from)*(1-Math.exp(-dt*rate));
  const dip=looksDown?1-ease((a-1.6)/1.18):0;
  const nodAt=.84+.12*(i%4);
  const nodding=still?0:nod?.074*Math.exp(-(((a-nodAt)/.21)**2))-.027*Math.exp(-(((a-nodAt-.32)/.21)**2)):0;
  const accent=still?.6:1-ease((a-.72)/1.55);
  const active=speaks&&mouth>=0;
  talk=follow(talk,active&&!still?1:0,6);
  down=follow(down,dip*.146);
  look=follow(look,attention*(1-dip)+direction.glance*dip,4.35);
  glance=follow(glance,side*(1-dip)*.78,10);
  tilt=follow(tilt,angle*(.56+.44*accent));
  lean=follow(lean,leanIn*(.65+.35*accent)+dip*.033,3.8);
  smile=follow(smile,happy*(.55+.45*accent),4.6);
  brow=follow(brow,raise*(.24+.76*accent),6);
  body.position.y=.56+(male?.042:0)+.0032*sin(t*1.53+phase);
  // Counter-translate around the shoulder line so forearms remain on the table.
  body.rotation.x=lean;body.position.z=-lean*.244;
  body.position.y+=lean*.226;
  head.rotation.set(.009+down+nodding+talk*.026*sin(t*2.7+phase)-lean*.45,
   look+.017*sin(.85*t+phase),tilt+.015*sin(.81*t+phase)+(i===1?-.038:i===3?.036:0));
  const blink=still?0:Math.pow(Math.max(0,cos(t*(1.13+i*.057)+phase)),166);
  actFace(still||!active?0:mouth*talk,blink,smile,brow,glance);
  spine=follow(spine,look*(standing?.54:.27),2.85);
  balance=follow(balance,(speaks?.015:-.012)*(i%2?1:-1)+.022*look,2.1);
  if(!standing){
   body.rotation.y=spine;head.rotation.y-=spine*.74;
   body.rotation.z=-balance*.75;body.position.x=balance*.65
  }
  if(standing){
   const sway=balance+.013*sin(t*.97+phase)+.014*look;
   pose(step,spine+.036*sin(2*pi*step),sway,.0026*sin(t*1.72+phase));
   head.rotation.y-=spine*.79;
   head.rotation.x-=.036;
  }
  for(const rig of arms){
   const {arm,palm,d,upper}=rig;
   const leadArm=d===([1,-1,1,-1,1,-1,-1][i]);
   const pulse=still?0:ease((a-.1)/.51)*(1-ease((a-1.09)/.73));
   const second=still?0:ease((a-1.93)/.56)*(1-ease((a-2.66)/.72));
   const gesture=style*emphasis*(leadArm?pulse+.5*second:.16*pulse+.26*second);
   const resting=[.11,-.06,.08,-.075,.062,.025,-.04][i]*d;
   const shift=i===1&&d===1?slide:0;
   // Lead with the upper arm, then follow through at the elbow and wrist.
   const damp=(x,y,k)=>still?0:x+(y-x)*(1-Math.exp(-dt*k));
   const response=reacts&&!speaks&&leadArm?.115*pulse:0;
   rig.drive=damp(rig.drive,(push?0:gesture)*talk+response,8);
   rig.turn=damp(rig.turn,rig.drive,11);
   rig.roll=damp(rig.roll,rig.turn,9);
   const wave=rig.turn;
   // Curl the last three fingers first. The index leads a pointing gesture.
   const [index,fingers]=palm.userData.joints;
   const curl=standing?.38:.014;
   const accentHand=leadArm&&speaks&&[2,4,6].includes(i);
   const amount=standing?Math.max(.09,curl-.42*wave):curl+.39*rig.roll;
   fingers.rotation.x=still?curl:fingers.rotation.x+(amount+(accentHand?.41*wave:0)-fingers.rotation.x)*(1-Math.exp(-dt*9));
   index.rotation.x=still?.55*curl:index.rotation.x+(.55*amount-(accentHand?.25*wave:0)-index.rotation.x)*(1-Math.exp(-dt*12));
   index.rotation.y=-d*(.032+.13*rig.roll);
   upper.rotation.x=-.19*rig.drive;
   upper.rotation.z=d*(.117*rig.drive+.009*sin(t*1.35+phase));
   upper.position.y=.369+.012*rig.drive+.002*sin(t*1.42+phase);
   
   arm.rotation.order='YXZ';
   arm.rotation.x=.031-lean-wave-.068*shift;
   arm.rotation.y=-d*(.52-.26*wave)+shift*.939+resting*(1-wave)*(1-shift);
   palm.rotation.z=-d*(1.91*rig.roll+.91*shift);
   palm.rotation.x=.28*rig.roll-.11*shift;
   palm.rotation.y=.23*d*rig.roll;
   if(standing){
    const swing=sin(2*pi*step)*d*(i%2?1:-1);
    const rest=(leadArm?[.72,.15,.44,.03,.24,.63,.36][i]:[.06,.02,.28,.46,.04,.06,.12][i])+.046*sin(t*1.17+phase+d);
    const fold=(leadArm?[0,.89,0,.62,0,0,.49][i]:[0,0,.38,0,.67,0,0][i])*step*(1-Math.min(1,1.8*wave));
    upper.rotation.x=(male?.964:1.08)-.36*rig.drive+.21*swing-.12*rest;
    upper.rotation.z=-d*(.07+.024*cos(t+phase)-.19*wave-.09*fold);
    arm.rotation.x=.46-rest-1.42*wave-.22*down-1.11*fold;
    arm.rotation.y=-d*(.29+rest*.54+.41*wave+.73*fold);
    palm.rotation.z=-d*(1.1+.71*rig.roll+.57*fold);
    palm.rotation.x=.04+.16*rig.roll
   }
  }
 }
 return {root,head,body,height,legs,upperArms:arms.map(a=>a.upper),forearms:arms.map(a=>a.arm),animate,id:i,hands:arms.map(a=>a.palm)}
}
