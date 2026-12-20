import * as T from 'three';
const pi=Math.PI,sin=Math.sin,cos=Math.cos,vec=(...a)=>new T.Vector3(...a);
const rgb=(color,roughness=.74,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
const hair=[0x432016,0x442018,0x1b111a,0x191318,0x4d3021,0x1c1619,0x502619];
const palette=[0x8c1a34,0x294a3d,0xb61c54,0xe39b24,0x354a35,0x762330,0x54482e];
const skin=[0xc7835e,0xd99071,0xe4a287,0x894634,0xcb8d6d,0x854227,0xcb8360];
const faces=[6,2,0,1,5,3,-1];
// Coordinates on the existing portraits at 320 units. Each neckline, jaw and crown has its own sectional profile.
const profiles=[
 [[34,158,181],[51,120,222],[95,83,261],[153,90,258],[200,105,245],[239,117,220],[271,146,193],[281,160,181],[283,169,170]],
 [[24,135,170],[52,82,214],[94,56,243],[148,79,249],[199,101,251],[240,133,244],[282,169,230],[296,188,216],[298,202,203]],
 [[28,148,171],[46,102,213],[85,67,246],[131,81,224],[181,92,228],[227,108,230],[266,132,216],[286,155,190],[289,173,174]],
 [[68,133,156],[86,109,184],[123,85,200],[171,97,217],[216,106,223],[251,123,220],[282,148,208],[290,170,193],[291,184,185]],
 [[23,149,188],[46,94,219],[87,78,246],[142,93,238],[197,103,230],[243,119,215],[278,142,191],[289,158,177],[291,168,169]],
 [[29,159,192],[50,118,226],[90,93,245],[145,73,230],[199,66,214],[242,76,191],[277,88,157],[289,104,144],[292,127,128]],
 [[-1,86,170],[32,65,194],[73,69,192],[108,76,178],[143,85,156],[176,116,143],[184,129,130]]
];
const landmarks=[ // nose, lips, eye line, chin, metres per texture unit
 [169,215,168,242,164,282,.00101],[190,215,199,254,178,298,.00091],[170,217,177,247,168,289,.00101],
 [173,217,180,251,184,291,.00105],[161,216,165,241,165,291,.00102],[139,208,125,240,163,292,.00102],[149,140,136,161,104,184,.00132]
];
const gauss=(n,w)=>Math.exp(-n*n/(w*w));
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
function face(p,i,texture){
 const rows=profiles[i],[nx,ny,mx,my,ey,base,unit]=landmarks[i],jaw=[],lid=[];
 const g=grid(38,48,(u,v)=>{
  const y=rows[0][0]+v*(base-rows[0][0]),[,l,r]=sample(rows,y),a=(u-.5)*pi,x=l+(r-l)*(.5+sin(a)*.5);
  const brow=gauss(y-ey+18,10)*gauss(x-nx,75),socket=gauss(y-ey,11)*gauss(Math.abs(x-nx)-36,21);
  const bridge=gauss(x-nx,13)*(19*gauss(y-ny+17,28)+12*gauss(y-ny,9));
  const mouth=gauss(x-mx,27)*gauss(y-my,15),chin=gauss(y-base+18,18);
  const z=(Math.min(96,(r-l)*.61)*cos(a)+bridge+mouth*7+brow*4-socket*6+chin*30+20*gauss(y-my,36))*unit;
  jaw.push(gauss(x-mx,31)*gauss(y-my-7,10));
  lid.push(gauss(Math.abs(x-nx)-36,18)*gauss(y-ey+4,5));
  const uv=i===6?[(7+300*x/320)/1254,1-(320+300*y/320)/1254]:[x/320,1-y/320];
  return [(x-(i===6?126:i===1?184:i===5?148:164))*unit,(base-y)*unit,z,...uv]
 });
 const pos=g.attributes.position;
 function shape(weights,dy,dz){
  const a=pos.clone();
  for(let j=0;j<a.count;j++){a.setY(j,a.getY(j)+weights[j]*dy);a.setZ(j,a.getZ(j)+weights[j]*dz)}return a
 }
 g.morphAttributes.position=[shape(jaw,-.0052,.0009),shape(lid,-.003,.0008)];
 const m=new T.MeshStandardMaterial({map:texture,emissiveMap:texture,emissive:0xffffff,emissiveIntensity:.49,roughness:.89,side:T.DoubleSide});
 return mesh(p,m,g)
}
function hairstyle(p,i,m,gold){
 const wig=group(p);
 const crown=[.165,.154,.16,.152,.159,.16,.152][i];
 oval(wig,m,0,crown,-.037,.085,.096,.088);
 const shine=rgb([0x602718,0x642817,0xc41c60,0x281e27,0x633922,0x2d201e,0x682f20][i]);
 for(const d of [-1,1]){
  oval(wig,m,d*.067,.134,-.026,.017,.042,.044);
  if(i===2){
   const strand=oval(wig,m,d*.087,.135,-.014,.037,.115,.084);strand.rotation.z=d*.18;
   if(d===1)curve(wig,shine,[[.011,.252,.007],[.069,.214,.054],[.096,.125,.061],[.119,.043,.039]],.008)
  }else if(i===0||i===6){
   for(let j=0;j<4;j++)oval(wig,m,d*(.078+sin(j)*.007),.071+j*.039,-.026,.034,.046,.069).rotation.z=d*.44;
   const hoop=mesh(wig,gold,new T.TorusGeometry(.021,.0021,7,24),d*.074,.059,.042);hoop.scale.x=.67;
  }else if(i===1||i===4){
   for(let j=0;j<5;j++){
    const o=oval(wig,j===2?shine:m,d*(.072-j*.012),.165+j*.016,-.016,.024,.043,.069);o.rotation.z=d*.56
   }
   if(i===1)oval(wig,rgb(0x1f715c),d*.067,.052,.025,.008,.01,.006)
  }
  if(i===2)curve(wig,gold,[[.088*d,.091,.029],[.088*d,.031,.042]],.0022)
 }
 if(i===3){
  for(let j=0;j<75;j++){
   const y=1-j/37.5,a=j*2.4,r=Math.sqrt(1-y*y);
   oval(wig,j%4?m:shine,-.041+.078*r*sin(a),.268+y*.066,-.03+.073*r*cos(a),.024,.025,.023)
  }
  for(const d of [-1,1]){
   const o=mesh(wig,gold,new T.TorusGeometry(.032,.0018,6,36),.006+d*.039,.111+d*.010,.091);o.rotation.y=d*.13
  }
  curve(wig,gold,[[-.001,.113,.09],[.006,.115,.098],[.013,.115,.09]],.0018)
 }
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
 const root=group(parent),body=group(root,0,.56,0),head=group(body,0,.484,.024);
 const tone=rgb(skin[i]),gold=rgb(0xd69a43,.3,.78),dark=rgb(0x201620),outfit=rgb(palette[i]),hairMat=rgb(hair[i]);
 outfit.map=clothMap;outfit.roughness=.92;
 head.scale.set(i===3?1.19:1.115,1.015,1.055);
 oval(head,tone,0,.076,-.023,.059,.068,.065);
 const front=face(head,i,texture);hairstyle(head,i,hairMat,gold);
 segment(body,tone,[0,.376,-.008],[0,.566,-.025],.06,.044);
 const section=[[0,.163,.12,0],[.09,.127,.098,0],[.17,.122,.102,0],[.252,.16,.136,.013],[.296,.167,.131,.011],[.36,.174,.104,0],[.395,.188,.087,0],[.423,.14,.075,-.004],[.443,.074,.064,0]];
 const top=grid(32,22,(u,v)=>{
  const [y,w,d,z]=sample(section,.443*(1-v)),a=(u-.5)*pi*2;
  return [sin(a)*w*size,y,cos(a)*d+z,u*3,v*2]
 });mesh(body,outfit,top);
 if([0,2,3,5,6].includes(i)){
  const shirt=i===2||i===5?dark:tone;
  function inset(material,lo,hi,profile){
   const g=grid(14,18,(u,v)=>{
    const y=hi-v*(hi-lo),[,w,d,z]=sample(section,y),[x,delta]=profile(u,v);
    return [x,y,z+d*Math.sqrt(Math.max(.01,1-(x/(w*size))**2))+delta,u,v]
   });mesh(body,material,g)
  }
  inset(shirt,i===0?.266:.239,.443,(u,v)=>[(u*2-1)*.067*(1-v),.002]);
  if(i===2||i===3||i===5||i===6){
   for(let side of [-1,1])inset(i===3?rgb(0xd38c19):dark,.24,.441,(u,v)=>{
    const w=.063*(1-v),h=v<.25?.062*v*4:v<.32?.062-(v-.25)*.43:.056*(1-v)/.68;
    return [side*(w+u*h),.004+.005*u]
   })
  }
  if(i===3)for(let y of [.11,.18,.229])oval(body,gold,0,y,y<.2?.11:.14,.006,.006,.005)
 }else segment(body,outfit,[0,.413,0],[0,i===1?.48:.45,-.005],.083,.059);
 // A different neckline and accessories for each member of the cast.
 const pearl=rgb(0xffedd7,.26,.23);
 if([0,1,2,3,6].includes(i)){
  const y=i===1?.4:i===2?.43:.398;
  const points=[[-.067,.447,.016],[-.059,.429,.056],[0,y,.102],[.059,.429,.056],[.067,.447,.016]];
  if(i===1){
   const strand=new T.CatmullRomCurve3(points.map(q=>vec(...q)));
   for(const p of strand.getSpacedPoints(21))oval(body,pearl,p.x,p.y,p.z,.0064,.0064,.0064)
  }else{
   curve(body,gold,points,.002);
   oval(body,i===3?dark:gold,0,y-.012,.107,.008,.015,.0065)
  }
 }
 if(i===4){
  const collar=rgb(0xe4dbba);
  for(const d of [-1,1]){
   seam(body,collar,[[d*.007,.439,.075],[d*.068,.457,.035],[d*.095,.426,.074],[d*.067,.387,.093]]);
   curve(body,outfit,[[d*.089,.429,.051],[d*.069,.391,.095],[0,.354,.114]],.006)
  }
 }
 if(i===5||i===6)for(let y of [.205,.256])oval(body,gold,0,y,.149,.006,.006,.005);
 const arms=[];
 for(let d of [-1,1]){
  const shoulder=[d*.148*size,.37,.025],elbow=[d*.226*size,.252,.24];
  const sleeve=i===0?tone:outfit;
  oval(body,sleeve,...shoulder,.052,.058,.06);
  segment(body,sleeve,shoulder,elbow,.06,.046);
  oval(body,sleeve,...elbow,.046,.046,.046);
  const arm=group(body,...elbow);
  arm.rotation.y=-d*.68;segment(arm,sleeve,[0,0,0],[0,0,.21],.046,.028);
  segment(arm,i===0?gold:sleeve,[0,0,.195],[0,0,.215],.031,.031);
  const palm=hand(arm,tone,d);palm.position.z=.215;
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
  head.rotation.set(.02+talk*.045*sin(t*2.9+phase),look+.029*sin(.8*t+phase)+(i===6?-.215:i===5?.08:0),.027*sin(.87*t+phase)+(i===1?-.083:i===3?-.064:i===6?.19:0));
  front.morphTargetInfluences[0]=talk*(.46+.33*sin(t*12)+.19*sin(t*21));
  front.morphTargetInfluences[1]=still?0:Math.pow(Math.max(0,cos(t*1.54+phase)),94);
  for(const {arm,palm,d} of arms){
   const wave=d===(i%2?1:-1)?talk*(.45+.32*sin(t*2.58+phase)):0;
   arm.rotation.order='YXZ';arm.rotation.x=-.028-wave;arm.rotation.y=-d*(.52-.07*wave);palm.rotation.z=-d*1.7*wave
  }
 }
 return {root,head,body,forearms:arms.map(a=>a.arm),animate,id:i,hands:arms.map(a=>a.palm)}
}
