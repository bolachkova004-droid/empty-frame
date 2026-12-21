import * as T from 'three';
const {sin,cos,PI}=Math;
const V=(...p)=>new T.Vector3(...p);
const hairColor=[0x321f19,0x71351d,0x1b141b,0x1c1517];

// Approximate the soft terminator of skin with a red-biased wrapped
// diffuse lobe. Keep direct specular and shadow attenuation intact.
export function skinLight(mat,facial=false){
 mat.onBeforeCompile=shader=>{
  const lights=T.ShaderChunk.lights_physical_pars_fragment.replace(
   'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
   `vec3 width = vec3(.33, .18, .115);
    vec3 wrapped = max(vec3(0.), dot( geometryNormal, directLight.direction ) + width) /
                   ((1. + width) * (1. + width));
    reflectedLight.directDiffuse += directLight.color * mix(vec3(dotNL), wrapped, .72)
                                 * BRDF_Lambert( material.diffuseColor );`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_pars_fragment>',lights);
  if(facial)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
   T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )','texture2D( map, vMapUv, -.46 )'))
 };
 mat.customProgramCacheKey=()=> facial?'face-wrapped-33':'skin-wrapped-33';
 return mat
}
export function makePortrait(head,id,assets,gold,oval,mesh,curve,rgb,tone){
 const {model,map}=assets;
 const skin=skinLight(rgb(0xfffaf7,.71),true);
 skin.map=map;skin.emissiveMap=map;skin.emissive.set(0xffffff);skin.emissiveIntensity=.093;
 const hair=rgb(0xebe4e0,.93);hair.map=map;
 const dark=rgb(hairColor[id],.94);
 const eye=rgb(0xfffafa,.4);eye.map=map;eye.emissiveMap=map;eye.emissive.set(0xffffff);eye.emissiveIntensity=.16;
 function part(name,material){
  const source=model.getObjectByName(name);
  if(!source)throw new Error('Missing face component '+name);
  const o=mesh(head,material,source.geometry.clone());
  // GLTFLoader assigns Blender names to the mesh, not to the cloned geometry.
  if(source.morphTargetDictionary)o.morphTargetDictionary={...source.morphTargetDictionary};
  o.name=name;o.castShadow=false;o.receiveShadow=false;
  o.userData.live=true;
  return o
 }
 const face=part('Face'+id,skin);
 const channels=face.morphTargetDictionary;
 const jawMat=skinLight(skin.clone(),true);
 jawMat.vertexColors=true;
 const jaw=part('Jaw'+id,jawMat);
 const crown=part('Crown'+id,skin);
 part('Back'+id,hair);
 part('Strands'+id,hair);
 // Match the shading at the common boundary of the scalp and brow.
 const fn=face.geometry.attributes.normal,fp=face.geometry.attributes.position;
 const p=crown.geometry.attributes.position,n=crown.geometry.attributes.normal;
 const v=V(),a=V(),avg=V(),near=V();
 for(let j=0;j<p.count;j++){
  v.fromBufferAttribute(p,j);
  if(v.y<.103)continue;
  avg.setScalar(0);let total=0,best=1;
  for(let k=0;k<fp.count;k++){
   const r=a.fromBufferAttribute(fp,k).distanceToSquared(v);
   if(r>.00096)continue;
   best=Math.min(best,r);
   const weight=1/(.000018+r*r*1900);
   avg.addScaledVector(near.fromBufferAttribute(fn,k),weight);total+=weight
  }
  if(!total)continue;
  a.fromBufferAttribute(n,j);
  if(a.dot(avg)<0)avg.negate();
  a.lerp(avg.normalize(),1-T.MathUtils.smoothstep(best,.00007,.00094)).normalize();
  n.setXYZ(j,a.x,a.y,a.z)
 }

 // Blend the turn under the jaw into the shadow of the skull.
 const jp=jaw.geometry.attributes.position,jn=jaw.geometry.attributes.normal;
 const shades=[];
 for(let j=0;j<jp.count;j++){
  v.fromBufferAttribute(jp,j);
  let nearest=Infinity,idx=0;
  for(let k=0;k<fp.count;k++){
   const r=a.fromBufferAttribute(fp,k).distanceToSquared(v);
   if(r<nearest){nearest=r;idx=k}
  }
  const fade=T.MathUtils.smoothstep(nearest,.000001,.00038);
  a.fromBufferAttribute(jn,j);near.fromBufferAttribute(fn,idx);
  // Jaw and face triangles have matching outward winding.
  a.lerp(near,.79*(1-fade)).normalize();jn.setXYZ(j,a.x,a.y,a.z);
  const shade=.91-.24*fade;
  shades.push(shade,shade,shade)
 }
 jaw.geometry.setAttribute('color',new T.Float32BufferAttribute(shades,3));
 const irises=[];
 for(const side of [0,1]){
  const globe=part('Eye'+id+side,eye);
  const uv=globe.geometry.attributes.uv;
  irises.push({uv,rest:uv.array.slice()});
  part('Locks'+id+side,hair)
 }
 const height=[.243,.247,.251,.248][id];
 if(id===0||id===2)for(const d of [-1,1]){
  const under=oval(head,dark,d*.069,.065,-.006,.026,.057,.043);
  under.castShadow=false
 }
 const cap=oval(head,dark,0,height-.109,-.022,.073,.092,.074);
 cap.castShadow=false;
 const nape=oval(head,dark,0,id%2?.115:.075,-.033,id%2?.067:.086,id%2?.065:.076,.072);
 nape.castShadow=false;
 if(id===3){
  const bun=part('Puff3',hair);
  bun.castShadow=false;
  for(let n=0;n<40;n++){
   const a=2*PI*n/40;
   const curl=oval(head,dark,.003+.083*cos(a),.247+.062*sin(a),-.067+.016*cos(5*a),.007+.003*sin(7*a),.01,.016);
   curl.castShadow=false
  }
 }
 const cavity=part('Mouth'+id,new T.MeshBasicMaterial({color:0x350f12,side:T.DoubleSide}));
 const teeth=part('Enamel'+id,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 // In the shadow of the lips the enamel fades into the corners of the mouth.
 const enamel=teeth.geometry.attributes.position,shading=[];
 for(let j=0;j<enamel.count;j++){
  const lateral=Math.abs(enamel.getX(j)-.001);
  const falloff=1-T.MathUtils.smoothstep(lateral,.003,.018);
  const light=falloff*[.07,.75,.49][Math.floor(j*3/enamel.count)];
  shading.push(...new T.Color(0x350f12).lerp(new T.Color(0x83645a),light).toArray())
 }
 teeth.geometry.setAttribute('color',new T.Float32BufferAttribute(shading,3));
 const eyeY=[.115,.115,.120,.114][id];
 for(const d of [-1,1]){
  if(id===1||id===3){
   part('Ear'+id+Number(d>0),skin)
  }
  if(id===3){
   const loop=[];
   for(let n=0;n<=40;n++){
    const q=n*PI/20;
    loop.push([d*(.034+.026*cos(q)),eyeY+.022*sin(q),.09-.006*cos(q)])
   }
   const frame=mesh(head,gold,new T.TubeGeometry(new T.CatmullRomCurve3(loop.slice(0,-1).map(p=>V(...p)),true),48,.0011,6,true));
   frame.castShadow=false;
   curve(head,gold,[[d*.06,eyeY,.084],[d*.072,eyeY,.066],[d*.075,eyeY-.003,.016]],.0012)
  }
  if(id===0||id===3){
   const ring=mesh(head,gold,new T.TorusGeometry(id===0?.016:.014,.00125,8,36),d*.069,.059,.019);
   ring.rotation.y=d*.39;ring.scale.x=.75
  }else if(id===1){
   oval(head,gold,d*.07,.078,.018,.005,.005,.004);
   oval(head,rgb(0x185139,.3),d*.07,.078,.021,.004,.004,.003)
  }
 }
 if(id===3)curve(head,gold,[[-.009,eyeY,.095],[0,eyeY+.004,.096],[.009,eyeY,.095]],.0012);
 const weights=face.morphTargetInfluences;
 return (opening,blink,smile,brow,gaze,vertical=0,squeeze=0)=>{
  weights[channels.Speech]=opening;weights[channels.Blink]=blink;weights[channels.Smile]=smile;
  weights[channels.Brow]=brow;weights[channels.Squint]=squeeze;
  for(const lining of [cavity,teeth,jaw]){
   lining.morphTargetInfluences[0]=opening;lining.morphTargetInfluences[1]=smile
  }
  teeth.visible=opening>.12;

  for(const {uv,rest} of irises){
   for(let j=0;j<uv.count;j++){
    uv.setXY(j,rest[2*j]-.0054*gaze,rest[2*j+1]-.003*vertical)
   }
   uv.needsUpdate=true
  }
 }
}
