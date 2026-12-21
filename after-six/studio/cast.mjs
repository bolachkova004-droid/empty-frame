import {makePortrait,skinLight} from './heads.mjs';
import {makeHand} from './hands.mjs';
import {eyeMotion} from './eye-motion.mjs';
import {ease} from './performance.mjs';
import {portrait} from './portraits.mjs';
import * as T from 'three';
const pi=Math.PI,sin=Math.sin,cos=Math.cos,vec=(...a)=>new T.Vector3(...a);
const rgb=(color,roughness=.74,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
const palette=[0x762538,0x354f42,0x972d51,0xc88b3c,0x1e4545,0x762330,0x54482e];
const skin=[0xbd866e,0xc8927a,0xc58b71,0x814b38,0xcb8d6d,0x6a3623,0xbf7959];
// A tile of warm and cool mottling breaks up highlights on exposed skin.
// Keep the field deterministic across reloads, fingers and costume changes.
const complexion=new Map();
function skinTile(id){
 if(complexion.has(id))return complexion.get(id);
 const size=256,buf=new Uint8Array(size*size*4);
 let seed=5011+id;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=4*(y*size+x),u=x*pi/128,v=y*pi/128;
  const blush=sin(u*3+sin(v*5))*cos(v*4+sin(u*7));
  const l=237+random()*13+2*sin(17*u+13*v)*sin(20*v-7*u);
  buf[k]=l+blush*2;buf[k+1]=l-2-blush*4;buf[k+2]=l-2-blush*3;buf[k+3]=255
 }
 for(let j=0;j<(id===1?950:290);j++){
  const x=2+Math.floor(random()*252),y=2+Math.floor(random()*252);
  const a=(id===1?55:28)*random();
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   const k=4*((y+dy)*size+x+dx),f=a*Math.exp(-(dx*dx+dy*dy)/1.44);
   buf[k]-=f*.68;buf[k+1]-=f;buf[k+2]-=f
  }
 }
 const tex=new T.DataTexture(buf,size,size);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.needsUpdate=true;complexion.set(id,tex);return tex
}
// Cubic interpolation with monotone tangents keeps the silhouette smooth at
// the waist, shoulder line, kneecap and ankle without overshooting narrow rings.
function profileAt(rows,t){
 let j=1;while(j<rows.length-1&&t>rows[j][0])j++;
 const a=rows[j-1],b=rows[j],span=b[0]-a[0],x=T.MathUtils.clamp((t-a[0])/span,0,1);
 function slope(k,n){
  const u=rows[k],p=rows[k-1],q=rows[k+1];
  if(!p||!q)return 0;
  const m=(u[n]-p[n])/(u[0]-p[0]),r=(q[n]-u[n])/(q[0]-u[0]);
  return m*r<=0?0:2*m*r/(m+r)
 }
 return a.map((v,n)=>n===0?t:v+(b[n]-v)*x*x*(3-2*x)+span*x*(1-x)*((1-x)*slope(j-1,n)-x*slope(j,n)))
}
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
 const v=vec(...b).sub(vec(...a)),o=mesh(p,m,new T.CylinderGeometry(r2,r1,v.length(),r1<.02?8:28));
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

// Sweep an oval section from shoulder to wrist. Folds compress on the
// inside of the bend, the outer forearm stays taut as the hand rotates.
function sleeveSurface(body,mat,d,bare,scale,upper,arm,palm,id){
 const n=24,profile=[
  [-.054,.003],[-.052,.017],[-.044,.034],[-.029,.048],[-.011,.056],
  [.016,.057],[.042,.054],[.077,.048],[.112,.045],[.153,.044],
  [.182,.041],[.212,.037],[.235,.035],[.249,.035],[.264,.036],
  [.286,.038],[.308,.039],[.337,.0365],[.37,.032],[.394,.028],[.427,.0245],[.452,.023]
 ];
 const samples=[-.054,-.052,-.049,-.045,-.039,-.031,-.021,-.011,0,.013,.028,.045,.062,.082,.103,.124,.144,.16];
 for(let k=0;k<=28;k++)samples.push(.17+.006*k);
 samples.push(.346,.356,.368,.381,.394,.406,.417,.425,.431,.436,.441,.445,.449,.452);
 const textile=mat.clone();if(bare)skinLight(textile);textile.vertexColors=true;
 const g=grid(n,samples.length-1,(u,v)=>[0,0,0,u*.77,(samples[Math.round(v*(samples.length-1))]+.054)*2.87]);
 const o=mesh(body,textile,g);o.userData.live=true;o.frustumCulled=false;o.name=bare?'Arm':'Sleeve';
 const {position,normal}=g.attributes;
 const colors=new T.Float32BufferAttribute(new Float32Array(position.count*3),3);
 g.setAttribute('color',colors);
 for(const attr of [position,normal,colors])attr.setUsage(T.DynamicDrawUsage);
 const a=vec(),b=vec(),center=vec(),elbow=vec(),axis=vec(),x=vec(),z=vec(),side=vec(1,0,0);
 const ref=vec(0,0,1),inside=vec(),tmp=vec(),other=vec();
 const bell=(x,w)=>Math.exp(-((x/w)**2));
 const contour=samples.map(t=>{
  const radius=profileAt(profile,t)[1]*scale*(bare?.91:1.04);
  const peak=(p,w)=>bell(t-p,w);
  const cloth=bare?0:([0,.0036,.003,.0043][id]??.003);
  const pts=Array.from({length:n+1},(_,k)=>{
   const q=2*pi*k/n,c=cos(q),s=sin(q),outer=Math.max(0,d*c);
   const shoulder=peak(.039,.054),inner=Math.max(0,-d*c);
   const muscle=.0038*shoulder*outer+.0036*peak(.119,.058)*Math.max(0,-s)
    +.0039*peak(.158,.059)*Math.max(0,s)+.004*peak(.307,.045)*Math.max(0,d*c-.35*s);
   const seam=bell(c+d,.035)*peak(.13,.21);
   const grain=cloth*(.35*sin(5*q+26*t)+.21*cos(8*q-15*t)-.28*seam);
   const drape=cloth*(.76*peak(.399,.037)*sin(182*t+1.6*c+d*s)+.47*peak(.068,.065)*sin(108*t+3*c-2*d*s));
   const width=radius+muscle+grain*1.4+drape*1.52+cloth*(.37+.65*peak(.403,.058));
   const crease=peak(.253,.05)*(.79*sin(t*203+1.66*d*c-1.42*s)+.44*sin(t*297-2.02*d*c+.9*s));
   const shade=1-.18*inner*peak(.075,.085)-.16*peak(.444,.011)-(bare?0:.13*seam);
   return {c,s,width,crease,shade}
  });
  return {t,pts,cloth,wr:ease((t-.302)/.142),point:peak(.251,.017),groove:peak(.243,.012),flush:peak(.25,.035)}
 });
 return ()=>{
  a.copy(arm.position).applyQuaternion(upper.quaternion);
  const height=a.length();elbow.copy(upper.position).add(a);a.normalize();
  b.copy(ref).applyQuaternion(arm.quaternion).applyQuaternion(upper.quaternion);
  const flex=ease((1-a.dot(b))*.77);
  inside.subVectors(b,a).normalize();
  let k=0;
  for(const {t,pts,cloth,wr,point,groove,flush} of contour){
   const f=ease((t-.162)/.177);
   axis.lerpVectors(a,b,f).normalize();
   z.crossVectors(side,axis).normalize();x.crossVectors(axis,z);
   center.copy(elbow).addScaledVector(t<=.25?a:b,t<=.25?(t-.25)*height/.25:(t-.25)*arm.scale.z);
   const fillet=.042-.022*flex;
   if(Math.abs(t-.25)<fillet){
    const q=.5+.5*(t-.25)/fillet;
    center.copy(elbow).addScaledVector(a,-fillet*(1-q)**2*height/.25).addScaledVector(b,fillet*q*q*arm.scale.z)
   }
   if(t<.076){
    const attach=ease((.076-t)/.13);
    center.x-=d*.038*attach;
    center.z-=.013*attach
   }
   const dx=inside.dot(x),dz=inside.dot(z);
   const roll=wr*(bare?.91:.58)*palm.rotation.z,cr=cos(roll),sr=sin(roll);
   for(const {c,s,width,crease,shade} of pts){
    const bend=c*dx+s*dz,inner=Math.max(0,bend),outer=Math.max(0,-bend);
    const fold=crease*cloth*(.12+flex*(.48+.85*inner));
    const r=width+fold+flex*(.006*point*outer-.003*groove*inner);
    const flat=1-wr*(bare?.227:.072);
    const w=r*(c*cr-s*sr*flat),h=r*(s*cr*flat+c*sr);
    position.setXYZ(k,center.x+w*x.x+h*z.x,center.y+w*x.y+h*z.y,center.z+w*x.z+h*z.z);
    const level=shade*(1-.23*flex*groove*inner+fold*36-(bare?0:.18*flex*inner*bell(t-.252,.068)));
    colors.setXYZ(k++,level,level-(bare?.073*flush:0),level-(bare?.062*flush:0))
   }
  }
  g.computeVertexNormals();
  for(let j=0;j<position.count;j+=n+1){
   tmp.fromBufferAttribute(normal,j).add(other.fromBufferAttribute(normal,j+n)).normalize();
   normal.setXYZ(j,tmp.x,tmp.y,tmp.z);normal.setXYZ(j+n,tmp.x,tmp.y,tmp.z)
  }
  // Unify the shoulder cap and the upper chest where they overlap.
  for(let row=0;row<samples.length&&samples[row]<.112;row++){
   const fall=1-ease((samples[row]-.012)/.096);
   for(let j=0;j<=n;j++){
    const idx=row*(n+1)+j;
    tmp.fromBufferAttribute(position,idx);
    other.set(tmp.x*.34,(tmp.y-.356)*1.58,tmp.z).normalize();
    tmp.fromBufferAttribute(normal,idx);
    if(tmp.dot(other)<0)other.negate();
    tmp.lerp(other,.68*fall).normalize();
    normal.setXYZ(idx,tmp.x,tmp.y,tmp.z)
   }
  }
  position.needsUpdate=normal.needsUpdate=colors.needsUpdate=true;
  g.boundingSphere=null
 }
}

// Table height is shared with the walnut booth. Keep the elbow near the
// tabletop while finding forearm pitch from the lowest flexed digit.
function supportHand(arm,palm,release){
 if(release>=1)return;
 arm.updateWorldMatrix(true,false);
 const y=arm.matrixWorld.elements[13];
 arm.position.y+=(.809-y)*(1-release);
 for(let pass=0;pass<3;pass++){
  palm.updateWorldMatrix(true,false);
  const error=palm.userData.lowest()-.7702;
  if(Math.abs(error)<.00014)break;
  const amount=error>0?1-release:1;
  arm.rotation.x+=T.MathUtils.clamp(error/.321,-.162,.162)*amount;
  if(release>.001&&error>0)break
 }
}

export function actor(parent,i,texture,clothMap,standing=false,boot=null,portraits=null){
 const male=i===4||i===5, size=male?1.09:1;
 // Measurements in metres. Hip height feeds the bind pose and the two-bone solver.
 const friend=i<4;
 const rise=[.089,.075,.105,.086][i]??0;
 const torsoRise=[.020,.018,.024,.021][i]??0;
 const neckRise=[.009,.008,.011,.008][i]??0;
 const shoulderY=.369+torsoRise;
 const root=group(parent),body=group(root,0,.56,0);
 // Pivot between the ears. A nod moves the chin, keeping the skull on the spine.
 const jawHeight=[.483,.487,.484,.485][i]??.505;
 const cervical=friend?group(body,0,jawHeight+torsoRise+neckRise+.066,.009):null;
 const head=friend?group(cervical,0,-.066,.005):group(body,0,.505,.021);
 const hinge=cervical||head;
 if(friend)head.scale.setScalar([.948,.954,.947,.951][i]);
 const tone=rgb(skin[i],.6),gold=rgb(0xd69a43,.3,.78),dark=rgb(0x201620),outfit=rgb(palette[i]);
 if(friend){
  tone.map=skinTile(i);tone.roughness=.74;
  skinLight(tone)
 }
 const eyes=eyeMotion(101+239*i);
 const actFace=friend&&portraits?makePortrait(head,i,portraits,gold,oval,mesh,curve,rgb,tone):
  portrait(head,i,texture,gold,oval,mesh,curve,rgb,tone);
 const pearl=rgb(0xffefd9,.31,.16),ivory=rgb(0xf4ddbd,.86),jet=rgb(0x17121a,.48);
 const jacket=[2,4,5,6].includes(i),shirt=i===4||i===6?ivory:i===2||i===5?jet:tone;
 const wool=i===1||i===4||i===6;
 const textile=weave(wool?'knit':i===5?'stripe':i===0||i===3?'silk':'twill');
 outfit.map=textile;outfit.roughness=wool?.94:i===0?.59:i===3?.69:.79;
 if(friend){
  outfit.bumpMap=textile;outfit.bumpScale=wool?.0016:.00048;
 }
 const edge=rgb([0x541328,0x174838,0x301826,0xbb6d16,0x112f34,0x42192a,0x4c3b27][i],.59);
 edge.map=textile;
 const coatW=[.911,.971,.947,.998,1.21,1.15,.968][i];
 const waist=[.897,.965,.889,.999,1.16,1.09,.962][i];
 const cut=friend?.969:male?.94:1;
 const section=[[.018,.151,.113,0],[.12,.129,.101,0],[.18,.131,.108,0],[.265,.158,.131,.012],[.306,.164,.125,.01],[.357,.175,.1,.004],[.387,.185,.092,0],[.407,.163,.085,-.002],[.427,.111,.072,-.002],[.445,.061,.059,0],[.461,.048,.045,0],[.482,.044,.044,0],[.515,.045,.045,0],[.57,.052,.045,.004]];
 function envelope(y){
  const [,r,z,o]=profileAt(section,y);
  const taper=ease((y-.14)/.24);
  const width=waist+(coatW-waist)*taper;
  const neckWidth=friend?.98:size;
  return [r*(width+(neckWidth-width)*ease((y-.404)/.048)),z*(cut+.045*waist),o*cut]
 }
 // Keep lining, fabric and seams on the same curved rib cage.
 function contour(y,x){
  if(!friend)return 0;
  const ridge=(d,w)=>Math.exp(-((d/w)**2));
  const ax=Math.abs(x),shape=[1,.72,.67,.91][i];
  return shape*(.012*ridge(ax-.069,.049)-.005*ridge(x,.026))*ridge(y-.284,.061)
   -.004*ridge(y-.22,.026)*ridge(ax-.073,.066)+.005*ridge(y-.159,.044)*ridge(x,.08)
 }
 function frontZ(y,x){
  const [r,z,o]=envelope(y);
  return o+contour(y,x)+z*Math.sqrt(Math.max(.02,1-(x/r)**2))
 }
 const neckMat=friend?tone.clone():rgb(skin[i],.69);if(friend)skinLight(neckMat);neckMat.vertexColors=true;neckMat.roughness=.76;
 const colors=[],ids=[],weights=[];
 const bump=(x,w)=>Math.exp(-((x/w)**2));
 const neck=grid(72,68,(u,v)=>{
  const y=(friend?.585:.562)-v*(friend?.337:.314),[r,z,o]=envelope(y),a=(u-.5)*pi*2;
  const side=Math.abs(sin(a)),front=Math.max(0,cos(a)),behind=Math.max(0,-cos(a));
  const bend=friend?ease((y-.439)/.131):0;
  const nape=friend?ease((y-.467)/.115):0;
  const radius=friend?r+.004*bump(y-.47,.04)*ease((y-.444)/.019)+.005*nape:r;
  // Tuck covered skin under the back and sides of fitted collars.
  const tuck=(i===2||i===3)?.022*ease((Math.abs(a)-.34)/.3)*bump(y-.429,.027):0;
  const x=(radius-tuck)*sin(a),ax=Math.abs(x);
  const sternum=bump(ax-.013-.38*(y-.421),.007)*bump(y-.47,.052);
  const clavicle=bump(y-.402-.158*ax+.003*cos(49*x),.0056)*bump(ax-.066,.071);
  const notch=bump(x,.015)*bump(y-.403,.012);
  const below=bump(y-.389-.176*ax,.008)*bump(ax-.073,.058);
  const hollow=bump(y-.425,.012)*bump(ax-.057,.03);
  const occlusion=ease((y-jawHeight+.045)/.064);
  const shade=1-occlusion*(.42+.325*front+.09*behind);
  const lum=shade*(.98+front*(.087*sternum+.21*clavicle-.23*notch-.16*below-.19*hollow)-.08*side);
  colors.push(lum,lum*(1-.09*occlusion),lum*(1-.075*occlusion));
  ids.push(0,1,0,0);weights.push(1-bend,bend,0,0);
  const depth=friend?.0035*sternum+.0032*clavicle-.0032*notch-.0018*below-.002*hollow+contour(y,x):0;
  const shoulderDrop=friend?(i===0?.016:.029)*ease((ax-.086)/.067)*ease((y-.322)/.073):0;
  return [x,y-shoulderDrop,o+.011*nape+(z+.006*nape-tuck)*cos(a)+depth*front,u*2,v*1.48]
 });
 neck.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const neckMesh=friend?new T.SkinnedMesh(neck,neckMat):new T.Mesh(neck,neckMat);
 neckMesh.name='Neckline';neckMesh.userData.live=true;neckMesh.castShadow=neckMesh.receiveShadow=true;
 body.add(neckMesh);
 const low=[.334,.458,.27,.325,.268,.227,.303][i],half=[.123,.06,.073,.064,.083,.073,.072][i];

 // The garment's open edge follows the neckline all the way around the torso.
 const torso=grid(120,72,(u,v)=>{
  const a=(u-.5)*pi*2,b=Math.abs(a);
  const c=i===1?1.2:.69;
  const front=.442-(.442-low)*Math.pow(Math.max(0,1-b/c),jacket?3.2:1.55);
  // Scoop the armholes down to the underarm, then back up to the shoulder blades.
  const dressTop=b<.72?.334+.033*(b/.72)**1.85:
   b<1.53?.367-.060*ease((b-.72)/.81):.307+.067*ease((b-1.53)/.92);
  const top=i===0?dressTop:i===1?.459:(i===3||i===2)?.447-(.447-low)*Math.max(0,1-b/.66)**1.39:b>=c?.442:front;
  const y=top-(top-(standing?.094:.025))*v,[r,z,o]=envelope(y);
  const loose=.009+(i===2||i===3?.007*ease((y-.4)/.03):0)+(i===3?.003*ease((y-.413)/.023):0)+(i===3?.004:.002)*cos(14*a+.56*sin(y*29))*Math.max(0,1-v*1.41);
  const fold=(i===0?.0048:.0018)*sin(86*y+5*cos(3*a))*Math.pow(Math.max(0,cos(a)),3);
  const dart=friend?.0038*Math.exp(-(((y-.199)/.095)**2))*Math.exp(-(((b-.54)/.072)**2)):0;
  const gather=friend?.0026*Math.exp(-(((y-.161)/.041)**2))*sin(104*y+3*sin(a*3)+i):0;
  const pleat=friend?(.0033*bump(y-.335,.09)*bump(b-1.08,.51)*sin(124*y+3.1*cos(2*a)+i)
   +.0037*bump(y-.165,.053)*sin(119*y+3*sin(a*2.5))*Math.abs(sin(a))
   +.0026*bump(y-.32,.108)*sin(17*a+2.7*sin(y*13)+i)*Math.max(0,cos(a)))*(1-ease((y-.395)/.041)):0;
  const x=(r+loose-dart+pleat)*sin(a);
  const tension=friend?.0026*bump(y-.19-.04*cos(3*a),.067)*sin(91*y+4*sin(3*a)+i)*sin(2*a):0;
  const shoulderDrop=friend?.013*ease((Math.abs(x)-.096)/.06)*ease((y-.325)/.076):0;
  return [x,y-shoulderDrop,o+(z+loose+fold+gather-dart+tension+pleat)*cos(a)+contour(y,x)*Math.max(0,cos(a)),u*2,v]
 });
 if(friend){
  const shaded=outfit.clone();shaded.vertexColors=true;
  const ao=[],p=torso.attributes.position;
  for(let n=0;n<p.count;n++){
   const x=p.getX(n),y=p.getY(n),ax=Math.abs(x);
   const side=bump(ax-.142,.036)*bump(y-.327,.085);
   const waist=bump(y-.116,.018);
   const shade=1-.29*side-.23*waist-.11*bump(y-.222,.027)*bump(ax-.066,.066);
   ao.push(shade,shade,shade)
  }
  torso.setAttribute('color',new T.Float32BufferAttribute(ao,3));
  mesh(body,shaded,torso).userData.live=true
 }else mesh(body,outfit,torso);
 function band(material,from,to,profile,rise=0){
  const geo=grid(12,21,(u,v)=>{
   const [x,y,z=0]=profile(u,v,from+(to-from)*v);
   return [x,y,frontZ(y,x)+z+rise,x*2,y*2.35]
  });mesh(body,material,geo)
 }
 if(i===1){
  const collar=grid(52,19,(u,v)=>{
   const a=u*pi*2,y=.489-.062*v;
   const r=.055+.026*v**3+.0017*cos(28*v+sin(2*a))+.0021*cos(12*v+2*a);
   return [sin(a)*r,y+.003*sin(3*a+v*2),cos(a)*r+.002,u*1.05,v*.24]
  });mesh(body,outfit,collar);
  const strand=new T.CatmullRomCurve3([[-.068,.442,.017],[-.059,.417,.073],[0,.361,.116],[.059,.417,.073],[.068,.442,.017]].map(q=>vec(...q)));
  for(const p of strand.getSpacedPoints(27))oval(body,pearl,p.x,p.y,p.z+.011,.0051,.0051,.0051)
 }else if(i===0){
  for(const d of [-1,1]){
   const edgeLine=Array.from({length:31},(_,n)=>new T.Vector3().fromBufferAttribute(torso.attributes.position,60+d*n).toArray());
   curve(body,edge,edgeLine,.002);
   const strap=[[.087,.346,.107],[.089,.361,.095],[.09,.375,.088],[.093,.393,.08],[.096,.413,.065],[.098,.427,.033],[.099,.431,-.002],[.101,.425,-.037],[.105,.407,-.064],[.106,.387,-.078],[.105,.366,-.087]];
   curve(body,outfit,strap.map(([x,y,z])=>[x*d,y,z]),.0042);
   oval(body,gold,d*.089,.357,.101,.0046,.0051,.0025)
  }
  const chain=[];
  for(let n=-16;n<=16;n++){
   const k=n/16,r=Math.abs(k),x=.055*Math.sign(k)*Math.sin(r*pi/2);
   const y=.377+.077*r;
   chain.push([x,y,frontZ(y,x)+.0023])
  }
  curve(body,gold,chain,.00116);
  oval(body,gold,0,.368,frontZ(.377,0)+.004,.005,.009,.003)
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
    band(outfit,.448,.327,(u,v,y)=>{
     const x=.044*(1-v)+u*(.048-.033*v);
     return [d*x,y+.034*v*u,.025+.006*sin(u*pi)]
    });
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
  if(i===2||i===3){
   // Fold the collar down into the shoulder to close the view from above.
   const facing=grid(64,7,(u,v)=>{
    const a=.51+u*(2*pi-1.02),y=.444+.009*sin(pi*v)-.006*v;
    const [r,h,o]=envelope(.442);
    return [sin(a)*(r+.018-.054*v),y,o+cos(a)*(h+.018-.051*v),u,v*.056]
   });
   mesh(body,outfit,facing)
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
 const height=[.925,.894,.914,.934,.99,.972,.923][i]+rise;
 const hipOffset=friend?[.078,.081,.077,.082][i]:male?.092:.083;
 const waistRadius=friend?envelope(.105)[0]+.01:.143;
 const legs=[],trousers=rgb([0x621528,0x35312d,0x231928,0x313949,0x142932,0x34212a,0x352527][i],.79);
 trousers.map=textile;
 const shoe=rgb([0x601829,0x331e18,0x201321,0x211d22][i]??0x1d1418,.36);
 function fitBoot(foot){
    for(const src of boot.children){
     if(!src.isMesh)continue;
     const secondary=src.name==='Thread'||src.name==='Buckle';
     const o=mesh(foot,src.name==='Upper'?shoe:secondary?src.material:jet,src.geometry);
     o.scale.setScalar(male?1.09:1);
    }
 }
 // The waist follows the torso, the inseam splits into two leg panels.
 // Bind in actor space before it is placed in the room.
 if(standing){
  const skirt=i===0||i===6,wide=i===1||i===3,hipWidth=[.169,.174,.163,.182,.18,.178,.177][i];
  const gap=hipOffset,span=(height-.113)/2;

  body.position.y=height;
  const joints=[body];
  for(const d of [-1,1]){
   const thigh=group(root,d*gap,height-.035,0),shin=group(root,d*gap,height-.035-span,0),foot=group(root);
   joints.push(thigh,shin);
   if(boot){
    fitBoot(foot)
   }else{
    oval(foot,shoe,0,.048,.053,.05,.04,.119);
    segment(foot,shoe,[0,.02,-.018],[0,.144,-.018],.041,.046);
   }
   legs.push({thigh,shin,foot,d})
  }
  root.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(joints);
  function drape(material,cols,rows,point){
   const ids=[],weights=[];
   const geometry=grid(cols,rows,(u,v)=>{
    const [x,y,z,thigh,shin,side,other=0]=point(u,v);
    const j=side<0?1:3;
    ids.push(0,j,j+1,4-j);weights.push(1-thigh-shin-other,thigh,shin,other);
    return [x,height+y,z,u,v*2.7]
   });
   geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
   geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
   const o=new T.SkinnedMesh(geometry,material);
   o.bind(skeleton,new T.Matrix4());o.castShadow=o.receiveShadow=true;
   o.userData.live=true;root.add(o)
  }
  // Weighted skirt hem fans out between the advancing and supporting thighs.
  if(skirt){
   const hem=i===6?-.315:-.397;
   drape(trousers,60,30,(u,v)=>{
    const a=2*pi*u,y=.109+(hem-.109)*v;
    const [,w,h]=profileAt([[hem,friend?.197:.214,.18],[-.18,friend?.176:.19,.15],[-.074,hipWidth+(friend?.006:.009),.135],[0,hipWidth,.13],[.066,friend?waistRadius+.009:.15,friend?.114:.118],[.109,friend?waistRadius:.142,friend?.107:.112]],y);
    const fold=v*v*(.007*sin(14*a+.9*v)+.004*cos(7*a-v)),side=sin(a);
    const influence=.88*ease((.012-y)/.3),other=influence*.5*(1-ease(Math.abs(side)/.71));
    return [(w+fold)*side,y,(h+fold)*cos(a)+.022*v*v,influence-other,0,side,other]
   });
  }
  const stocking=skirt?rgb(0x372027,.82):null;
  for(const d of [-1,1]){
   const knee=-.035-span,ankle=.078-height;
   const thighWidth=friend?gap-.005:male?.084:.078;
   const profile=[
    [ankle,skirt?.031:wide?.065:.049,skirt?.033:wide?.069:.054,.004],
    [ankle+.058,skirt?.032:wide?.066:.052,skirt?.034:wide?.067:.053,-.003],
    [knee-.22,skirt?.043:wide?.062:.051,skirt?.051:wide?.068:.059,-.012],
    [knee-.135,skirt?.052:wide?.064:.055,skirt?.06:wide?.073:.066,-.013],
    [knee-.067,wide?.061:.049,wide?.068:.058,-.004],
    [knee,wide?.062:.05,.061,.003],
    [knee+.077,wide?.066:.054,.066,.005],
    [-.231,thighWidth*.88,.084,.006],[-.157,thighWidth,.097,0],[-.097,thighWidth+.008,.108,0],[-.025,thighWidth+.008,.105,0]
   ];
   drape(skirt?stocking:trousers,32,55,(u,v)=>{
    const y=(skirt?-.18:.106)*(1-v)+ankle*v;
    const [,rx,rz,offsetZ]=profileAt(profile,y);
    const a=pi*u,split=skirt?1:ease((.003-y)/.152);
    const [,hw,hz]=profileAt([[-.16,hipWidth,.115],[-.066,hipWidth+.005,.14],[-.005,hipWidth,.129],[.06,friend?waistRadius+.011:.154,friend?.114:.116],[.106,waistRadius,friend?.108:.11]],y);
    const pleat=skirt?0:.0023*sin(6*a+v*5)*sin(a)+.0023*Math.exp(-(((y-knee)/.066)**2))*sin(121*y+3*sin(a));
    const taper=friend?1-.064*ease((-y-.18)/.21):1;
    const x=hw*sin(a)*(1-split)+(gap-(rx*taper+pleat)*cos(2*a))*split;
    const crease=wide?.0037*ease((-y-.09)/.18)*Math.pow(Math.max(0,sin(2*a)),36):0;
    const front=sin(2*a),near=(at,w)=>Math.exp(-(((y-knee-at)/w)**2));
    const kneecap=.0058*near(.006,.036)*Math.max(0,front)**4;
    const calf=.0048*near(-.156,.085)*Math.max(0,-front)**2;
    const compression=skirt?0:.0023*near(-.04,.054)*Math.max(0,-front)*sin(148*y+3*cos(a*2));
    const z=hz*cos(a)*(1-split)+(offsetZ+(rz+pleat)*front+crease+kneecap-calf+compression)*split;
    const thigh=ease((.018-y)/.166),shin=ease((knee+.076-y)/.152);
    return [x*d,y,z,thigh-shin,shin,d]
   })
  }
  // A shaped waistband covers the trouser seam around the full perimeter.
  const belt=grid(48,5,(u,v)=>{
   const a=2*pi*u,y=friend?.117-.024*v:.12-.031*v,[w,h,o]=envelope(y);
   if(friend)return [(waistRadius+.0015+.0045*v)*sin(a),y,o+(.115+.004*v)*cos(a),u,v];
   return [sin(a)*Math.max(w+.012,.142+.009*v),y,o+cos(a)*Math.max(h+.014,.114+.005*v),u,v]
  });
  mesh(body,i===0?edge:i===3?trousers:shoe,belt);
  if(i===3){
   oval(body,gold,.002,.105,.119,.009,.009,.003);
  }else if(i===0){
   // A narrow draped sash blends the bodice into the skirt.
   for(const side of [-1,1]){
    curve(body,outfit,Array.from({length:11},(_,k)=>{
     const a=side*k*.121;
     return [waistRadius*sin(a),.105+side*.009*cos(a*3.4),.119*cos(a)]
    }),.002)
   }
  }else{
   const buckle=[];
   for(let j=0;j<=32;j++){
    const a=2*pi*j/32;const f=x=>Math.sign(x)*Math.pow(Math.abs(x),.48);
    buckle.push([.026*f(cos(a)),.105+(friend?.011:.015)*f(sin(a)),friend?.119:Math.max(.12,envelope(.105)[1]+.017)])
   }
   curve(body,gold,buckle,friend?.0019:.0028);
   segment(body,gold,[-.004,.105,buckle[0][2]],[.026,.105,buckle[0][2]],.002)
  }
 }
 const downAxis=vec(0,-1,0),hip=vec(),joint=vec(),ankle=vec(),axis=vec(),bend=vec();
 function bones(node,start,end){
  axis.subVectors(end,start);node.position.copy(start);
  node.scale.y=axis.length()/((height-.113)*.5);
  node.quaternion.setFromUnitVectors(downAxis,axis.normalize())
 }
 function pose(step,turn,sway,breath,chestRoll){
  const shift=step*.32,lead=i%2?-1:1;
  const stride=sin(step*pi*2);
  body.position.set(sway-.029*lead*stride,height+breath-.018*stride**2,-.32+shift);
  body.rotation.y=turn;
  body.rotation.z=-sway*.86+.028*lead*stride+chestRoll;
  for(const {thigh,shin,foot,d} of legs){
   // Feet remain planted while the opposite foot advances.
   const f=ease((step-(d===lead?0:.52))/.48);
   const z=-.32+.32*f+(friend?.057:.043)*d*lead;
   const stance=friend?[.073,.081,.068,.077][i]:.086+(male?.028:0)+.009*cos(i);
   foot.position.set(stance*d,.062*sin(pi*f),z);
   // Heel leads at contact, toe trails at lift. Both feet support the transfer.
   foot.rotation.x=(.146+.027*cos(pi*f))*sin(2*pi*f);
   foot.rotation.y=d*.13+(friend?.018*lead:turn*.42);
   hip.set(hipOffset*d,-.035,0).applyQuaternion(body.quaternion).add(body.position);
   ankle.copy(foot.position);ankle.y+=.078;
   axis.subVectors(ankle,hip);
   const len=axis.length();axis.normalize();
   bend.set(.07*d,0,1);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
   joint.lerpVectors(hip,ankle,.5).addScaledVector(bend,Math.sqrt(Math.max(.0005,((height-.113)*.5)**2-len*len*.25)));
   bones(thigh,hip,joint);bones(shin,joint,ankle)
  }
 }

 // Small tailoring details follow the same torso surface as the garments.
 const piping=rgb([0xd68075,0x679784,0xec7691,0xf5c371,0x77969b,0xb36a60,0xb29876][i],.54,.18);
 const stitch=(points,r=.0016,m=piping)=>curve(body,m,points.map(([x,y,d])=>[x,y,frontZ(y,x)+d]),r);
 if(jacket){
  for(const d of [-1,1]){
   stitch([[.087*d,.425,.032],[.095*d,.398,.033],[.075*d,.361,.034],[.049*d,.318,.032],[.02*d,low+.02,.029]],.0012);
   const pocketEnd=i===2?.117:.144;
   band(edge,.198,.18,(u,v,y)=>[d*(.052+u*(pocketEnd-.052)),y+.013*u,.015]);
   stitch([[.052*d,.198,.018],[.101*d,.205,.018],[pocketEnd*d,.211,.018]]);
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
 if(i===3)for(const d of [-1,1]){
  const fold=[];
  for(let n=0;n<=16;n++){
   const v=n/16,x=(.043-.019*v)*d,y=.449-.096*v+.031*v;
   fold.push([x,y,.0198])
  }
  stitch(fold,.00155);
  stitch([[.024*d,.353,.021],[.013*d,.336,.021],[.002*d,.325,.023]],.00155)
 }
 // Add length between belt and rib cage while preserving the original
 // jewellery, neckline, waist seam and face. All static tailoring follows it.
 if(friend)for(const part of body.children){
  if(!part.isMesh)continue;
  const p=part.geometry.attributes.position;
  if(part.position.y!==0){
   part.position.y+=torsoRise*ease((part.position.y-.123)/.163);
   continue
  }
  for(let n=0;n<p.count;n++){
   const y=p.getY(n);
   p.setY(n,y+torsoRise*ease((y-.123)/.163)+neckRise*ease((y-.45)/.065))
  }
  part.geometry.computeVertexNormals()
 }
 // Bind after the tailoring pass so the collar stays at rest and the nape
 // follows the skull. The same two weights work seated and standing.
 if(friend){
  neck.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
  neck.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  root.updateMatrixWorld(true);
  neckMesh.bind(new T.Skeleton([body,cervical]),neckMesh.matrixWorld);
  neckMesh.frustumCulled=false
 }
 const arms=[];
 for(let d of [-1,1]){
  const shoulder=[d*.153*coatW,shoulderY,.013],elbow=[d*(standing?.212:.223)*size,.245-(male?.04:0),standing?.25:.228];
  const sleeve=i===0?tone:outfit,tailored=i!==0;
  const upper=group(body,...shoulder);
  const local=elbow.map((v,k)=>v-shoulder[k]);
  const arm=group(upper,...local);
  arm.rotation.y=-d*.68;
  if(friend&&standing)arm.scale.z=1.061;

  if(i===0){
   // Tuck an oval wrist into the bracelet and the tapered base of the palm.
   const bridge=grid(28,9,(u,v)=>{
    const a=pi*2*u,r=.0208-.002*v;
    return [sin(a)*r,cos(a)*r,.193+.028*v,u,v*.26]
   });
   mesh(arm,tone,bridge);
   segment(arm,gold,[0,0,.194],[0,0,.205],.025,.024);
   for(const z of [.194,.205])mesh(arm,gold,new T.TorusGeometry(z===.194?.025:.024,.0011,6,36),0,0,z)
  }else{
   const cuff=i===4?ivory:edge;
   segment(arm,cuff,[0,0,.189],[0,0,.216],.031,.027);
   for(const z of [.19,.212]){
    const trim=mesh(arm,i===1?outfit:cuff,new T.TorusGeometry(z===.19?.031:.0278,.00122,6,32),0,0,z);
    trim.scale.y=.99
   }
   if(friend)oval(arm,gold,d*.019,.021,.201,.0038,.0038,.0038)
  }
  if(i!==0)for(let k=0;k<2;k++)oval(arm,i===4?pearl:gold,d*.018,.028,.182-k*.012,.004,.004,.004);
  if(d===-1&&[1,4,5,6].includes(i)){
   const strap=i===4||i===5?shoe:gold;
   segment(arm,strap,[0,0,.17],[0,0,.19],.037,.036);
   mesh(arm,gold,new T.CylinderGeometry(.021,.021,.009,40),0,.036,.18);
   for(let h=0;h<12;h++){
    const a=pi*h/6;
    const mark=mesh(arm,jet,new T.BoxGeometry(h%3?.00065:.00125,.0006,h%3?.002:.0032),.014*sin(a),.0423,.18+.014*cos(a));
    mark.rotation.y=a
   }
   oval(arm,gold,0,.043,.18,.002,.0016,.002);
   mesh(arm,i===5?jet:ivory,new T.CylinderGeometry(.017,.017,.002,28),0,.041,.18);
   segment(arm,jet,[0,.043,.18],[.01,.043,.184],.0013);
   segment(arm,jet,[0,.043,.18],[-.003,.043,.166],.0011)
  }else if(d===1&&[0,2,3].includes(i)){
   for(let j=0;j<3;j++)mesh(arm,j===1?pearl:gold,new T.TorusGeometry(.029+j*.0007,.00155,8,36),0,0,.17+j*.008).rotation.x=.12*cos(j*2)
  }
  const palm=friend?makeHand(arm,d,i,tone,nail,gold,grid,mesh):hand(arm,tone,d,nail);palm.position.z=.218;
  if(friend)palm.scale.set(.94,.955,1.045/arm.scale.z);
  if(i===5&&d===1)mesh(palm,gold,new T.TorusGeometry(.0092,.0014,5,12),.009,0,.058)
  const updateSleeve=sleeveSurface(body,sleeve,d,!tailored,friend?.942:size,upper,arm,palm,i);
  arms.push({arm,palm,d,upper,updateSleeve,drive:0,turn:0,roll:0});if(standing)continue;
  const knee=[(.079+(male?.048:0))*d+.028*sin(i*2),.53,.357+.016*d];
  const ankle=[(.083+(male?.056:0))*d+.042*sin(i*2),.078,.39+.054*d*cos(i+1)];
  limb(root,trousers,[.081*d,.536,0],knee,[[0,.066],[.34,.079],[.75,.091],[1,.094]],true);
  oval(root,trousers,...knee,.068,.071,.07);
  limb(root,trousers,knee,ankle,[[0,.041],[.18,.042],[.45,.049],[.69,.062],[.86,.059],[1,.066]],false);
  const shoeNode=group(root,ankle[0],0,ankle[2]);
  shoeNode.rotation.y=.15*d;
  if(boot){fitBoot(shoeNode);continue}
  oval(shoeNode,shoe,0,.051,.049,.051,.041,.117);
  oval(shoeNode,jet,0,.022,.053,.052,.016,.119);
  segment(shoeNode,shoe,[0,.02,-.018],[0,.113,-.018],.045,.047)
 }
 if(!standing)oval(root,trousers,0,.552,0,.174,.086,.14);
 const forward=vec(0,0,1),reach=vec(),restQuat=new T.Quaternion();
 const phase=i*1.73+.5;
 const style=[.62,.96,.78,1.05,.51,.75,.34][i];
 let hold=0,spine=0,balance=0,look=0,tilt=0,lean=0,down=0,talk=0,smile=0,brow=0,glance=0;
 function animate(time,direction,age,mouth,dt,still,slide,step=1){
  const t=still?0:time;
  const {speaks,lag,side,attention,mood,looksDown,reacts,nod,push}=direction;
  const [happy,raise,angle,emphasis,leanIn]=mood;
  const seated=direction.table&&friend&&!standing;
  const a=still?1.3:age-lag;
  const follow=(from,to,rate=5)=>still?to:a<0?from:from+(to-from)*(1-Math.exp(-dt*rate));
  const dip=looksDown?1-ease((a-1.6)/1.18):0;
  const nodAt=.84+.12*(i%4);
  const nodding=still?0:nod?.074*Math.exp(-(((a-nodAt)/.21)**2))-.027*Math.exp(-(((a-nodAt-.32)/.21)**2)):0;
  const accent=still?.6:1-ease((a-.72)/1.55);
  const active=speaks&&mouth>=0;
  talk=follow(talk,active&&!still?1:0,6);
  down=follow(down,dip*(seated?.41:.146));
  look=follow(look,attention*(1-dip)+(direction.glance-(seated?root.rotation.y:0))*dip,4.35);
  glance=follow(glance,side*(1-dip)*.78,10);
  tilt=follow(tilt,angle*(.56+.44*accent)+(seated?[-.095,-.154,.121,-.106][i]:0));
  lean=follow(lean,leanIn*(.65+.35*accent)+dip*.033+(seated?[.106,.227,.018,.167][i]:0),3.8);
  hold=follow(hold,seated&&!push?1:0,6);
  smile=follow(smile,happy*(.55+.45*accent),4.6);
  brow=follow(brow,raise*(.24+.76*accent),6);
  body.position.y=.56+(male?.042:0)+.0032*sin(t*1.53+phase);
  // Counter-translate around the shoulder line so forearms remain on the table.
  body.rotation.x=lean;body.position.z=-lean*(seated?.033:.244);
  body.position.y+=lean*(seated?-.132:.226);
  hinge.rotation.set(.009+down+nodding+talk*.026*sin(t*2.7+phase)-lean*.45,
   look+.017*sin(.85*t+phase),tilt+.015*sin(.81*t+phase)+(i===1?-.038:i===3?.036:0));
  const chestRoll=friend?tilt*.19+.008*look:0;
  if(friend){
   const inhale=sin(t*1.53+phase);
   // The chest takes part of the inclination before the head settles.
   body.rotation.x-=.012*inhale;
   hinge.rotation.x+=.006*inhale;
   hinge.rotation.z-=chestRoll
  }
  const eye=still?null:eyes(Math.min(dt,.09));
  actFace(still||!active?0:mouth*talk,eye?.blink||0,smile,brow,
   glance+(eye?.x||0)*.62,(eye?.y||0)*.72-down*3.1,eye?.squeeze||0);
  spine=follow(spine,look*(seated?.19:standing?.54:.27),2.85);
  balance=follow(balance,(speaks?.015:-.012)*(i%2?1:-1)+.022*look,2.1);
  if(!standing){
   body.rotation.y=spine;hinge.rotation.y-=spine*.74;
   body.rotation.z=-balance*.75+chestRoll;body.position.x=balance*.65
  }
  if(standing){
   const settle=friend?ease((step-.46)/.54):0;
   const weight=settle*[.024,-.017,.026,-.023,0,0,0][i];
   const sway=weight+balance*(friend?.84:1)+.007*sin(t*.97+phase)+.011*look;
   pose(step,spine+.036*sin(2*pi*step),sway,.0026*sin(t*1.72+phase),chestRoll);
   hinge.rotation.y-=spine*.79;
   hinge.rotation.x-=.036;
  }
  if(friend){
   cervical.position.z=.009+.005*down+.002*sin(t*1.53+phase)
  }
  for(const rig of arms){
   const {arm,palm,d,upper}=rig;
   const leadArm=d===([1,-1,1,-1,1,-1,-1][i]);
   const pulse=still?0:ease((a-.1)/.51)*(1-ease((a-1.09)/.73));
   const second=still?0:ease((a-1.93)/.56)*(1-ease((a-2.66)/.72));
   const rhythm=friend?[.34,.83,.62,.56][i]:.5;
   const gesture=style*emphasis*(leadArm?pulse+rhythm*second:.093*pulse+(i===3?.43:.14)*second);
   const resting=seated?[[-.075,.195],[-.261,.12],[-.38,-.22],[.251,.275]][i][Number(d>0)]:[.11,-.035,.08,-.018,.062,.025,-.04][i]*d;
   const shift=i===1&&d===1?slide:0;
   // Lead with the upper arm, then follow through at the elbow and wrist.
   const damp=(x,y,k)=>still?0:x+(y-x)*(1-Math.exp(-dt*k));
   const response=reacts&&!speaks&&leadArm?.115*pulse:0;
   rig.drive=damp(rig.drive,(push?0:gesture)*talk+response,8);
   rig.turn=damp(rig.turn,rig.drive,11);
   rig.roll=damp(rig.roll,rig.turn,9);
   const wave=rig.turn;
   // Curl the last three fingers first. The index leads a pointing gesture.
   const listens=seated&&((i===1&&d===1)||(i===2&&d===-1));
   const prop=seated&&i===0&&d===-1;
   const poised=listens?hold*(1-.36*wave):prop?.41*hold*talk:0;
   const [index,fingers]=palm.userData.joints;
   const curl=standing?.23:.014;
   const accentHand=leadArm&&speaks&&[2,4,6].includes(i);
   const amount=standing?Math.max(.09,curl-.42*wave):curl+.39*rig.roll;
   if(palm.userData.pose){
    const bend=standing?[.225,.315,.24,.192][i]+.187*rig.roll:.008+.262*rig.roll+poised*(i===2?.52:i===0?.34:.32);
    palm.userData.pose(bend+(accentHand?.44*wave:0),bend*.65-(accentHand?.33*wave:0),wave,dt,still)
   }else{
    fingers.rotation.x=still?curl:fingers.rotation.x+(amount+(accentHand?.41*wave:0)-fingers.rotation.x)*(1-Math.exp(-dt*9));
    index.rotation.x=still?.55*curl:index.rotation.x+(.55*amount-(accentHand?.25*wave:0)-index.rotation.x)*(1-Math.exp(-dt*12));
    index.rotation.y=-d*(.032+.13*rig.roll);
   }
   upper.rotation.x=-.19*rig.drive;
   upper.rotation.z=d*(.117*rig.drive+.009*sin(t*1.35+phase));
   upper.position.y=shoulderY+(friend?-.006+.005*d*look+.002*d*sin(1.2*t+phase):0)+.012*rig.drive+.002*sin(t*1.53+phase);
   if(friend){
    upper.position.z=.013+.014*rig.drive+.003*sin(1.53*t+phase-.22);
    upper.position.x=d*(.153*coatW-.004+.005*rig.drive)
   }

   arm.rotation.order='YXZ';
   arm.rotation.x=.031-lean-wave-.068*shift;
   arm.rotation.y=-d*(.52-.26*wave)+shift*.939+resting*(1-wave)*(1-shift);
   palm.rotation.z=-d*(1.91*rig.roll+.91*shift);
   palm.rotation.x=.28*rig.roll-.11*shift;
   palm.rotation.y=.23*d*rig.roll;
   if(friend&&!standing){
    arm.rotation.x+=wave*[.14,.095,-.032,.157][i];
    arm.rotation.y+=d*wave*[-.12,.28,.18,-.245][i];
    palm.rotation.x+=rig.roll*[.09,-.34,-.23,-.047][i];
    palm.rotation.z=-d*([2.24,1.22,.96,2.52][i]*rig.roll+.76*shift+.055);
    palm.rotation.y+=d*rig.roll*[.07,.03,-.21,.16][i];
    const release=ease((Math.max(rig.drive,rig.roll)-.012)/.125);
    if(seated){
     // Bring elbows into the booth. Reset their rest point before contact correction.
     arm.scale.z=1;
     arm.position.set(d*([.177,.179,.159,.162][i]-.149*coatW),.245-shoulderY,[.167,.17,.19,.175][i]);
     if(i===1&&d===1)arm.position.z+=.026*shift;
     if(i===2&&d===-1)arm.position.z+=.067;
     if(i===3&&d===1)arm.position.z+=.083;
     if(i===3&&d===-1)arm.position.z+=.058;
     if(i===0&&d===-1)arm.position.z+=.053;
     // Keep the pivot above the wood even halfway through a raised gesture.
     arm.updateWorldMatrix(true,false);
     arm.position.y+=(.808+.014*wave-arm.matrixWorld.elements[13])/upper.matrixWorld.elements[5];
    }
    supportHand(arm,palm,release);
    if(seated&&shift>0){
     // Pass at the rear edge of the case instead of reaching through the lid.
     arm.rotation.y-=1.067*shift;
     arm.rotation.x-=.12*shift
    }
    if(poised>.001){
     // Align a listening hand to the moving jaw, in shoulder-local space.
     // The other speakers have lower, independent resting gestures.
     const reachTo=reach;
     if(i===1){
      head.updateWorldMatrix(true,false);
      reachTo.set(.068,-.04,.082).applyMatrix4(head.matrixWorld);
      upper.worldToLocal(reachTo);
      arm.position.x=T.MathUtils.lerp(arm.position.x,reachTo.x+.021,poised);
      arm.position.z=T.MathUtils.lerp(arm.position.z,reachTo.z+.168,poised);
      reachTo.sub(arm.position);
      if(!shift)arm.scale.z=T.MathUtils.lerp(1,T.MathUtils.clamp(reachTo.length()/.218,.97,1.139),poised);
     }else if(i===2){
      reachTo.set(.105,.167,-.037);
     }else{
      reachTo.set(.173,.095,.013)
     }
     arm.quaternion.slerp(restQuat.setFromUnitVectors(forward,reachTo.normalize()),poised);
     palm.rotation.z+=poised*(i===1?-1.45:i===2?1.54:3.34);
     palm.rotation.y+=poised*(i===0?.27:.26);
     palm.rotation.x+=poised*(i===1?-.13:i===2?-.07:.39)
    }
    if(seated){
     palm.updateWorldMatrix(true,false);
     const low=palm.userData.lowest();
     if(low<.77)arm.position.y+=(.77-low)/upper.matrixWorld.elements[5]
    }
   }
   if(standing){
    const swing=sin(2*pi*step)*d*(i%2?1:-1);
    const rest=leadArm?[.82,.285,.13,.6,.63,.77,.94][i]:[.028,.04,.1,.68,.03,.08,.07][i];
    const settle=ease((step-.28)/.72);
    const fold=rest*settle*(1-Math.min(1,1.18*wave));
    const accent=Math.min(1,1.28*wave);
    const lift=fold*.72+accent;
    upper.rotation.set(0,0,0);
    // Keep an outside lane for the relaxed hand. Lift the elbow forward
    // before bringing the hand across the waistband.
    const tip=.008*sin(1.47*t+phase+d);
    const akimbo=i===2&&!leadArm?settle*(1-accent):0;
    arm.position.set(d*(.062+.019*fold+.014*accent+tip+.074*akimbo),-.27*size+.076*akimbo,.021+.105*lift-.063*swing+tip-.056*akimbo)
     .setLength(.275*size+(friend?.021:0));
    reach.set(-d*(.008+.159*fold+.089*accent+.14*akimbo),-.222+.267*fold+.355*accent+.139*akimbo,.043+.105*fold+.19*accent-.031*swing+tip+.06*akimbo);
    arm.quaternion.setFromUnitVectors(forward,reach.normalize());
    palm.rotation.order='YXZ';
    palm.rotation.z=-d*(.91+.32*fold+.94*rig.roll);
    palm.rotation.y=d*(.055+.11*rig.roll+.28*akimbo);
    palm.rotation.x=.043+.17*rig.roll;
    if(friend){
     // An open palm, a quick beat, an index-led point and a two-handed invitation.
     const lag=rig.roll;
     palm.rotation.z=-d*(.78+.60*fold+.24*akimbo+lag*[1.63,.88,.53,1.88][i]);
     palm.rotation.y+=d*(.081*fold+lag*[.115,-.07,-.126,.15][i]);
     palm.rotation.x+=lag*[.16,-.33,-.14,.22][i]+.037*sin(1.74*t+phase+d);
    }
   }
   rig.updateSleeve()
  }
 }
 return {root,head,body,height,torsoRise,legs,upperArms:arms.map(a=>a.upper),forearms:arms.map(a=>a.arm),animate,id:i,hands:arms.map(a=>a.palm)}
}
