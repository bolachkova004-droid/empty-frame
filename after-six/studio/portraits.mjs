import * as T from 'three';
const {sin,cos,PI:pi,sqrt}=Math;
const clamp=T.MathUtils.clamp,g=(x,w)=>Math.exp(-x*x/(w*w));
const V=(...a)=>new T.Vector3(...a);
const palette=[0x3e2016,0x79391b,0x180f1b,0x171117,0x402119,0x171214,0x492416];
// Facial landmarks in the 443.5px portrait cells. The centre, eye line, nose, mouth and jaw
// are independent for each head. Only the skin material samples the portrait atlas.
const data=[
 [236,199,269,313,377,51,39,.000644, [[1,177,283],[22,150,324],[67,114,351],[126,104,371],[175,110,365],[231,124,362],[276,134,337],[318,146,323],[348,173,299],[370,205,269],[377,231,241]]],
 [234,212,282,327,394,52,43,.000632, [[2,159,309],[28,119,342],[88,71,371],[134,69,374],[195,87,356],[226,96,358],[274,116,334],[325,139,320],[363,168,292],[387,209,264],[394,228,241]]],
 [224,207,277,327,387,53,37,.000629, [[1,195,264],[25,149,300],[77,103,333],[144,85,354],[191,87,352],[238,99,342],[281,121,326],[326,138,312],[356,157,285],[381,201,253],[387,218,231]]],
 [225,211,274,321,390,53,46,.00064, [[1,175,270],[44,115,336],[65,112,340],[102,103,344],[152,101,346],[200,112,340],[232,106,346],[272,119,336],[324,135,316],[362,161,290],[383,198,256],[390,217,234]]],
 [237,192,267,318,397,53,45,.00065, [[1,128,321],[22,104,355],[61,83,380],[93,68,394],[142,60,395],[185,89,387],[224,95,381],[274,131,351],[320,152,325],[360,183,300],[388,210,270],[397,230,245]]],
 [226,195,259,313,396,54,49,.000665, [[1,175,273],[19,128,324],[53,106,347],[89,95,355],[152,95,352],[191,105,347],[215,80,367],[265,110,340],[317,123,329],[358,156,297],[389,195,260],[396,216,237]]],
 [243,201,273,322,388,52,40,.000643, [[2,108,302],[37,81,335],[100,65,387],[157,72,393],[196,98,367],[237,100,359],[273,122,340],[319,145,327],[352,177,307],[381,213,268],[388,238,249]]]
];
function edges(rows,y){
 let j=1;while(j<rows.length-1&&y>rows[j][0])j++;
 const a=rows[j-1],b=rows[j],t=clamp((y-a[0])/(b[0]-a[0]),0,1);
 const slope=(j,k)=>{
  const p=rows[Math.max(j-1,0)],q=rows[Math.min(j+1,rows.length-1)];
  return (q[k]-p[k])/(q[0]-p[0])
 };
 return [1,2].map(k=>a[k]+(b[k]-a[k])*t*t*(3-2*t)+t*(1-t)*(b[0]-a[0])*((1-t)*slope(j-1,k)-t*slope(j,k)))
}
function surface(p,mat,w,h,fn,wrap=false){
 const pos=[],uv=[],ix=[];
 for(let j=0;j<=h;j++)for(let k=0;k<=w;k++){
  const [x,y,z,s=0,t=0]=fn(k/w,j/h,j);
  pos.push(x,y,z);uv.push(s,t);
  const a=j*(w+1)+k,b=a+w+1;
  if(k<w&&j<h)ix.push(a,b,a+1,b,b+1,a+1)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(ix);geo.computeVertexNormals();
 const m=new T.Mesh(geo,mat);p.add(m);m.castShadow=true;return m
}
function morph(o,coords){
 const geo=o.geometry;
 geo.morphAttributes.position=coords.map(a=>new T.Float32BufferAttribute(a,3));
 o.updateMorphTargets()
}
export function portrait(head,i,map,metal,oval,mesh,curve,rgb,tone){
 const parts=[];
 const [cx,ey,nose,lip,chin,dx,half,unit,rows]=data[i];
 const uv=(x,y)=>[(i%4+clamp(x,4,439)/443.5)/4,1-((i>>2)+clamp(y,4,439)/443.5)/2];
 const point=(x,y,z)=>[(x-cx)*unit,(chin-y)*unit,z*unit];
 // The atlas already includes soft fill. Let the room key reach the face.
 const mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
  emissiveIntensity:i<4?.235:.42,color:i<4?0xf9f6f3:0xdfdbd9,roughness:.76,side:T.DoubleSide});
 const hair=rgb(palette[i],.56);
 const friend=i<4;
 const width=i===4||i===5?125:114;
 // The cheek plane rolls back at the temples. The mouth is cut into two independent rows.
 function depth(x,y){
  const u=x-cx,ax=Math.abs(u),a=Math.max(0,ax-width);
  const dome=1-g(Math.max(0,147-y),108);
  const face=107-(friend?45*g(y,42):0)-46*(Math.min(1,ax/width)**2.1)-a*.5-41*dome;
  const cheek=(friend?[8,10,9,10][i]:7)*g(ax-65,31)*g(y-ey-49,34);
  const temple=friend?5*g(ax-98,22)*g(y-ey,35):0;
  const brow=7*g(y-ey+32,20)*g(ax-55,42),orbit=8*g(ax-dx,36)*g(y-ey,18);
  const bridge=g(u,18)*(20*g(y-nose+35,48)+24*g(y-nose+2,15))+9*g(ax-16,14)*g(y-nose-4,9);
  const lips=g(u,46)*(8*g(y-lip,30)+5*g(y-lip+9,6)+6*g(y-lip-10,7));
  const jaw=4*g(y-chin+22,21)-29*g(y-chin-10,20);
  const philtrum=friend?(1.9*g(ax-7,4)-1.4*g(u,5))*g(y-nose-23,9):0;
  const chinPad=friend?4*g(y-chin+17,18)*g(u,40)-3*g(y-lip-21,8)*g(u,31):0;
  return face+cheek+bridge+lips+jaw+brow-orbit+philtrum+chinPad-temple
 }
 const seam=x=>lip-(i===3?8:i===4?4:2)*Math.min(1,((x-cx)/half)**2)+1.4*g(x-cx,8);
 // Position the mouth interior behind the lip edge even when looking from one side.
 const inside=rgb(0x390e12,.9),enamel=rgb(0x987261,.76);
 for(const upper of [true,false]){
  const open=[],smile=[],brows=[],gaze=[],vertical=[],squeeze=[];
  const face=surface(head,mat,friend?68:48,upper?(friend?64:43):18,(u,v)=>{
   const y=upper?2+(lip-2)*v:lip+(chin-lip)*v;
   const [l,r]=edges(rows,y);
   const x=l+(r-l)*(.5+.5*sin((u-.5)*pi)),d=x-cx;
   const yy=y+(seam(x)-lip)*g(y-lip,30);
   const rounded=friend?yy+(4+3*g(x-cx,59))*g(yy,22):yy;
   const z=depth(x,yy),weight=Math.max(0,1-(d/half)**2);
   const delta=weight*(upper?-2.8*g(y-lip,18):12.6*g(y-lip,37)+3*g(y-chin,30));
   open.push(...point(x,rounded+delta,z-Math.abs(delta)*.09));
   const rise=g(Math.abs(d)-half,22)*g(y-lip,23);
   smile.push(...point(x+Math.sign(d)*rise*2.7,rounded-rise*8,z+rise));
   const socket=g(Math.abs(d)-dx,31);
   const arch=socket*g(yy-ey+35,16)*(d>0?8:5);
   brows.push(...point(x,rounded-arch,z+arch*.14));
   const focus=g(Math.abs(d)-dx,16)*g(yy-ey,10);
   gaze.push(...point(x+4.1*focus,rounded,z));
   vertical.push(...point(x,rounded-5.3*focus,z));
   const lift=socket*g(yy-ey-17,12);
   squeeze.push(...point(x,rounded-2.1*lift,z+.75*lift));
   const inset=friend&&yy<95?Math.sign(d)*Math.pow(Math.abs(2*u-1),3)*10:0;
   return [...point(x,rounded,z),...uv(x-inset,yy)]
  });
  morph(face,[open,smile,brows,gaze,vertical,squeeze]);parts.push(face)
 }
 function mouthSurface(m,h,z){
  const o=surface(head,m,16,2,(u,v)=>{
   const x=cx+(2*u-1)*half,y=seam(x);
   const crown=m===enamel?4.5*Math.pow(Math.abs(2*u-1),2)+.32*cos(u*38):0;return point(x,y-5+h*v-crown,Math.min(depth(x,y)-z,depth(x,y-5+h*v-crown)-3.5))
  });o.castShadow=false
 }
 mouthSurface(inside,21,5);mouthSurface(enamel,7.1,3.8);
 const lids=[],sparkles=[];
 const glint=new T.MeshBasicMaterial({color:0xfff9e5});
 const lash=rgb(0x26171b,.75);
 for(const side of [-1,1]){
  const center=cx+side*dx;
  if(friend){
   const star=oval(head,glint,0,0,0,.00064,.00058,.00055);
   star.userData.live=true;star.castShadow=false;star.receiveShadow=false;
   sparkles.push({star,x:center-3.8})
  }
  const lidPoints=[];
  const lid=surface(head,mat,18,5,(u,v)=>{
   const local=(u*2-1),x=center+local*(i===5?26:29),amplitude=1-local*local;
   const y=ey-2.7*side*local-14*amplitude;
   const q=y+v*amplitude*25;
   lidPoints.push(...point(x,q,depth(x,q)+2.7));
   const sy=y+v*1.6;
   return [...point(x,sy,depth(x,sy)-3),...uv(x,y-8+9*v)]
  });
  morph(lid,[lidPoints]);lid.castShadow=false;lids.push(lid);
  if(friend){
   const close=[];
   const liner=surface(head,lash,22,2,(u,v)=>{
    const a=2*u-1,x=center+a*29,k=1-a*a;
    const y=ey-2.7*side*a-11*k+v*(1.9+.9*side*a)*k;
    const q=y+19*k;
    close.push(...point(x,q,depth(x,q)+3.6));
    return point(x,y,depth(x,y)+2)
   });
   morph(liner,[close]);liner.castShadow=false;lids.push(liner)
  }
 }
 const crownHeight=(chin-1)*unit;
 const cap=oval(head,hair,0,crownHeight-.102,-.019,.079,.089,.08);
 if(friend){
  // Carry the crown around the back of the skull, sampling the same hair.
  surface(head,mat,44,30,(u,v)=>{
   const a=pi*(2*u-1),arc=pi*(.002+.81*v),r=sin(arc);
   const ripple=1+.016*cos(17*a+4*v)*r+.009*sin(25*a-7*v);
   const x=r*sin(a)*ripple,z=r*cos(a)*ripple;
   const h=i===1?.107:.104;
   const y=crownHeight-h+h*cos(arc)+.002;
   const sampleY=18+100*v;
   const [l,b]=edges(rows,sampleY);
   return [x*(i===1?.085:.078),y,-.019+.077*z,...uv(cx+x*(x<0?cx-l:b-cx)*(i===2?.57:.86),Math.min(sampleY,i===3?39:56))]
  })
 }
 if(i===1||i===3){
  // The hairline returns behind the ear to meet the upper spine.
  const occiput=oval(head,hair,0,.112,-.029,.073,.085,.064);
  occiput.rotation.x=-.19;
  oval(head,tone,0,.068,.011,.061,.053,.044)
 }
 cap.rotation.z=i===1?.14:0;
 // Hair geometry curls from the front surface around the cranium to the nape.
 const locks=[
  [[42,121,329],[99,86,371],[146,46,393],[197,39,416],[242,24,414],[275,16,420],[317,31,406],[346,78,366],[361,146,320]],
  [[20,148,340],[58,92,364],[112,61,379],[147,70,376],[197,94,352]],
  [[35,134,310],[93,92,348],[153,69,370],[224,48,399],[284,41,409],[326,44,407],[357,87,367],[379,124,322]],
  [[11,151,284],[63,103,333],[117,99,344],[167,108,343],[194,115,336]],
  [[5,114,325],[60,57,389],[98,55,402],[141,63,408],[170,78,389],[192,94,368]],
  [[14,144,307],[59,99,348],[121,94,356],[179,102,351]],
  [[7,109,312],[51,66,368],[114,37,403],[172,41,386],[224,70,371],[257,92,354],[291,113,332]]
 ][i];
 for(const d of [-1,1]){
  const lo=locks[0][0],hi=locks.at(-1)[0];
  const wing=surface(head,mat,17,48,(u,v)=>{
   const y=lo+(hi-lo)*v,l=d<0?0:1;
   const outer=edges(locks,y)[l],edge=edges(rows,y)[l];
   const start=d<0?Math.max(outer,edge+3):Math.min(outer,edge-3);
   const angle=u*pi*.84;
   const safe=friend&&i!==3?outer-d*(i===1?14:10):outer;
   const tx=start+(safe-start)*sin(Math.min(angle,pi/2));
   const flare=friend?sin(pi*v)*sin(angle)*(.9*cos(27*v+3*u)+1.4*cos(16*v+4*u)):0;
   const x=start+(outer-start)*sin(angle)+d*flare;
   const roll=friend?g(y-hi,39):0;
   const z=(depth(start,y)+1)*cos(angle)+sin(angle)*9+sin(u*pi)*2.1*cos(28*u+v*4)-roll*12*sin(angle);
   const tip=roll*(17*sin(angle)+4*sin(11*u+v)+4*cos(25*u+v));
   const grain=friend?sin(pi*u)*(7*sin(11*v+3*u)+14*sin(6*u+3*v)):0;
   return [...point(x-d*roll*sin(angle)*11,y+tip,z),...uv(tx,y+grain)]
  });
  wing.castShadow=false
 }
 if(friend){
  // The inward cheek return closes the gap behind the jaw at oblique angles.
  for(const d of [-1,1]){
   const j=d<0?0:1;
   const jaw=surface(head,mat,22,36,(u,v)=>{
    const y=ey-17+(chin-ey+16)*v,x=edges(rows,y)[j];
    const q=depth(x,y),span=sin(pi*u);
    // Round the mandibular angle and turn the underside into the throat.
    const bottom=g(y-chin,45);
    const lobe=span*(13+10*bottom);
    const tx=x+(cx-x)*u*.49+d*lobe;
    const ty=y-(28+21*bottom)*u+7*span*bottom;
    const mix=clamp((u-.04)*2.1,0,1);
    const sx=(1-mix)*(x-d*3)+mix*(cx+d*(27+21*span));
    const sy=(1-mix)*y+mix*(chin+8+23*u);
    return [...point(tx,ty,q-(q+63)*u),...uv(sx,sy)]
   });
   jaw.castShadow=false;
   if(i===1||i===3){
    const base=V(d*.070,.087,.021);
    oval(head,tone,base.x,base.y,base.z,.012,.024,.011).rotation.z=-d*.19;
    const helix=[];
    for(let n=0;n<12;n++){
     const a=-.8+3.9*n/11;
     helix.push([d*(.071+.0094*cos(a)),.086+.020*sin(a),.03+.0023*cos(a)])
    }
    curve(head,tone,helix,.00185)
   }
  }
  // Tapered locks pick up the hue and grain of each character's portrait.
  // Three control points are in portrait coordinates, with depth in the same units.
  const cuts=[
   [[289,64,233,-4,120,53],[279,40,208,-31,131,41],[304,63,346,75,378,173],[157,41,98,57,79,157],[100,103,-21,191,93,275],[81,156,-12,224,47,306],[70,218,-7,316,110,339],[351,93,428,170,380,272],[377,132,463,256,351,332],[393,221,447,306,330,354]],
   [[247,31,196,-48,144,31],[207,52,146,-9,93,84],[161,38,77,32,89,160],[109,87,28,125,108,205],[139,58,87,117,101,178],[304,55,375,65,363,198],[336,55,408,103,351,167],[319,74,360,-9,242,5],[266,26,174,31,141,147],[285,40,256,45,208,110],[308,48,344,69,340,155]],
   [[266,31,218,-32,145,35],[176,17,71,37,48,276],[144,26,49,80,54,313],[122,59,25,142,58,323],[87,119,38,286,99,360],[89,147,32,296,119,375],[300,32,386,58,401,285],[335,77,409,186,382,346],[348,139,407,278,359,364],[322,57,384,215,340,368]],
   [[219,15,144,-11,123,128],[275,22,318,22,334,138],[201,15,115,31,116,132],[277,6,329,56,333,153]]
  ][i];
  const accents=rgb([0x74422b,0xa04d2c,0x3c2330,0x302020][i],.52);
  const pink=i===2?rgb(0xb62256,.55):null;
  cuts.forEach(([ax,ay,bx,by,ex,ey2],k)=>{
   for(let strand=0;strand<3;strand++){
    const strandMat=i===2&&k===9?pink:strand===1?accents:hair;
    const w=strand===0?2.45:strand===1?.92:.43;
    surface(head,strandMat,4,22,(u,v)=>{
     const q=1-v,m=2*q*v,edge=2*u-1;
     const x=q*q*ax+m*bx+v*v*ex+(strand-1)*3.2;
     const y=q*q*ay+m*by+v*v*ey2+3*sin(pi*v*2+k)*strand;
     const dx=q*(bx-ax)+v*(ex-bx),dy=q*(by-ay)+v*(ey2-by);
     const taper=Math.pow(sin(pi*v),.55);
     const offset=w*taper*edge/Math.max(1,Math.hypot(dx,dy));
     const z=depth(x,y)+taper*(2.7+strand+1.6*(1-edge*edge))-1;
     return point(x+dy*offset,y-dx*offset,z)
    }).castShadow=false
   }
  });
  if(i===3){
   // A halo of small irregular curls breaks up the bun silhouette.
   for(let k=0;k<23;k++){
    const a=2*pi*k/23,pts=[];
    for(let j=0;j<=11;j++){
     const q=j*pi/5.5;
     pts.push([-.015+(.081+.009*sin(q))*cos(a)+.008*cos(q),
      crownHeight+.026+(.068+.008*sin(q))*sin(a)+.007*cos(q),-.016+.012*sin(q+a)])
    }
    curve(head,k%5?hair:accents,pts,.00125)
   }
  }
 }

 if(i===0||i===2){
  // Dark curved underlayers close the ends of the bob behind the ears.
  const nape=oval(head,hair,0,.062,-.026,i===0?.092:.079,.061,.052);
  nape.castShadow=false
 }
 // Accessories are true 3D meshes attached to the head, not part of the skin map.
 if(i===3||i===4){
  const frame=i===3?metal:rgb(0x321f19,.29,.26),lens=i===3?46:44;
  const lensZ=132;
  for(const d of [-1,1]){
   const x=cx+d*dx;
   const loop=[];
   for(let j=0;j<=40;j++){
    const a=pi*2*j/40,ct=cos(a),st=sin(a),f=t=>i===3?t:Math.sign(t)*Math.pow(Math.abs(t),.78);
    loop.push(point(x+lens*f(ct),ey+(i===3?42:32)*f(st),lensZ-10*ct*d))
   }
   const rim=mesh(head,frame,new T.TubeGeometry(new T.CatmullRomCurve3(loop.slice(0,-1).map(a=>V(...a)),true),44,i===3?.00155:.00209,6,true));
   rim.castShadow=false;
   curve(head,frame,[point(x+d*lens,ey-7,123),point(cx+d*118,ey-6,104),point(cx+d*126,ey-2,28),point(cx+d*123,ey+8,-10)],.00185)
  }
  curve(head,frame,[point(cx-11,ey-5,142),point(cx,ey-10,144),point(cx+11,ey-5,142)],.0019);
 }
 if(i===3){
  const bun=surface(head,mat,33,23,(u,v)=>{
   const a=pi*2*u,t=pi*v,r=sin(t),curl=.99+.073*sin(11*a+4*t)*sin(t*15)+.023*sin(23*a+7*t);
   const x=r*cos(a),z=r*sin(a);
   return [-.015+.094*x*curl,crownHeight+.026+.078*cos(t)*curl,-.046+.079*z*curl,...uv(218+104*x,28+22*cos(t))]
  });bun.castShadow=true
 }
 if(i===6){
  const shape=[[160,87,59],[136,170,75],[116,220,72],[138,268,69],[113,313,52],[139,367,28],[122,414,16]];
  curve(head,hair,shape.map(a=>point(...a)),.00345)
 }
 const gem=rgb(i===1||i===6?0x1d6850:0xfbdfae,.21,.38);
 for(const d of [-1,1]){
  const x=d*(i===0?.071:i===2?.069:i===5?.079:.065);
  if(i===0||i===3){
   const ring=mesh(head,metal,new T.TorusGeometry(i===0?.019:.015,.0016,7,30),x,.058,.049);ring.scale.x=.74;ring.rotation.y=d*.39
  }else if(i===1||i===5||i===6){
   oval(head,metal,x,.082,.045,.006,.007,.005);
   oval(head,gem,x,.082,.049,.0045,.005,.003)
  }else if(i===2){
   curve(head,metal,[[x,.075,.05],[x,.048,.053],[x+d*.006,.046,.054]],.0013)
  }
 }
 return (opening,blink,smile,brow,gaze,vertical=0,squeeze=0)=>{
  for(const o of parts){o.morphTargetInfluences[0]=opening;o.morphTargetInfluences[1]=smile;o.morphTargetInfluences[2]=brow;o.morphTargetInfluences[3]=gaze*(1-blink);o.morphTargetInfluences[4]=vertical*(1-blink);o.morphTargetInfluences[5]=squeeze}
  for(const o of lids)o.morphTargetInfluences[0]=blink;
  for(const {star,x} of sparkles){
   const px=x+gaze*3.1,py=ey-3.6-vertical*4.4;
   star.position.set(...point(px,py,depth(px,py)+2.5));star.visible=blink<.36
  }
 }
}
