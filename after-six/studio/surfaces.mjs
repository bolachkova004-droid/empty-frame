import * as T from 'three';
import {DecalGeometry} from 'three/addons/geometries/DecalGeometry.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
const cache=new Map(),loader=new T.TextureLoader();
export async function materialSet(id){
 if(!cache.has(id)){
  const maps=['base','normal','relief'].map(s=>loader.loadAsync('studio/'+id+'-'+s+'.webp?v=21'));
  cache.set(id,Promise.all(maps).catch(()=>{cache.delete(id);return null}))
 }
 const base=await cache.get(id);
 return base?.map((t,i)=>{
  const u=t.clone();u.colorSpace=i?T.NoColorSpace:T.SRGBColorSpace;
  u.wrapS=u.wrapT=T.RepeatWrapping;u.anisotropy=4;u.needsUpdate=true;return u
 })
}
// The packed linear texture contains height in R and roughness in G.
// Capture the derivatives before marching, so mip selection is stable on mobile.
export function relief(m,depth=.009){
 m.onBeforeCompile=shader=>{
  shader.uniforms.pomDepth={value:depth};
  shader.fragmentShader='uniform float pomDepth;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 surfN=normalize(vNormal);
   vec3 wpX=dFdx(-vViewPosition),wpY=dFdy(-vViewPosition);
   vec2 stX=dFdx(vMapUv),stY=dFdy(vMapUv);
   vec3 surfU=cross(wpY,surfN)*stX.x+cross(surfN,wpX)*stY.x;
   vec3 surfV=cross(wpY,surfN)*stX.y+cross(surfN,wpX)*stY.y;
   surfU*=inversesqrt(max(1.e-20,dot(surfU,surfU)));
   surfV*=inversesqrt(max(1.e-20,dot(surfV,surfV)));
   vec3 Vrel=normalize(vViewPosition);
   float facing=max(.22,dot(surfN,Vrel));
   float density=max(length(stX),length(stY));
   float amount=pomDepth*(1.-smoothstep(.012,.036,density));
   vec2 drift=vec2(dot(Vrel,surfU),dot(Vrel,surfV))*amount/facing;
   vec2 displaced=vMapUv+.5*drift;
   if(amount>.00001){
    float above=1.;
    for(int k=0;k<=8;k++){
     float sampleH=textureGrad(roughnessMap,displaced,stX,stY).r;
     float gap=1.-sampleH-float(k)*.125;
     if(gap<=0.){displaced+=drift*.125*(-gap/max(.0001,above-gap));break;}
     above=gap;displaced-=drift*.125;
    }
   }
   #define vMapUv displaced
   #define vNormalMapUv displaced
   #define vRoughnessMapUv displaced
   #include <map_fragment>
  `)
 };
 m.customProgramCacheKey=()=> 'as-relief21';
 return m
}
export function pbr(m,maps,amount,depth){
 if(!maps)return m;
 [m.map,m.normalMap,m.roughnessMap]=maps;m.normalScale.setScalar(amount);
 if(depth)relief(m,depth);
 return m
}
// Per-triangle box projection prevents the sides of the joined Blender meshes stretching.
export function project(g,repeat=1,along=false,offset=0){
 const h=g.index?g.toNonIndexed():g;
 if(g!==h)g.dispose();
 const a=h.attributes.position,uv=[];
 const v=new T.Vector3(),w=v.clone(),p=v.clone();
 for(let i=0;i<a.count;i+=3){
  p.fromBufferAttribute(a,i);v.fromBufferAttribute(a,i+1).sub(p);w.fromBufferAttribute(a,i+2).sub(p);v.cross(w);
  const x=Math.abs(v.x),y=Math.abs(v.y),z=Math.abs(v.z);
  for(let j=i;j<i+3;j++){
   p.fromBufferAttribute(a,j);
   const u=x>y&&x>z?-p.z:p.x,t=y>x&&y>z?-p.z:p.y;
   uv.push((along?t:u)*repeat+offset,(along?-u:t)*repeat+.37)
  }
 }
 h.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return h
}
// A small HDR studio with window light on the right, the room lamps and a cool rear strip.
export function studioLight(renderer,scene,day,dark){
 if(!renderer.extensions.has('EXT_color_buffer_float'))return null;
 const w=256,h=128,data=new Uint16Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,i=(x+w*y)*4;
  const shade=.045+.14*v,windowLight=u>.31&&u<.52&&v>.44&&v<.76&&(x%13)>1?(day?2.45:.97):0;
  const lamps=v>.71&&v<.81&&Math.abs((x%37)-17)<5?4.8:0;
  const rim=(u>.62&&u<.645&&v>.44&&v<.73)?3.3:0;
  const f=T.DataUtils.toHalfFloat;
  data[i]=f(shade+lamps+windowLight*.79+rim);
  data[i+1]=f(shade*.77+lamps*.61+windowLight*.9+rim*.82);
  data[i+2]=f(shade*.69+lamps*.31+windowLight*1.14+rim*.61);
  data[i+3]=f(1)
 }
 const map=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
 map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true;
 scene.environment=map;scene.environmentIntensity=day?.88:dark?.52:.69;return map
}
export function edgeWear(fixed,paint,rnd){
 const t=paint(512,80,(c,w,h)=>{
  for(let i=0;i<870;i++){
   const x=rnd()*w,y=41+(rnd()-.5)*(rnd()*12+2);
   c.fillStyle=i%4?'#ebbd8377':'#4a1f0cb0';c.fillRect(x,y,1+rnd()*17,.35+rnd()*1.7)
  }
  for(let i=0;i<14;i++){
   c.strokeStyle='#c6925360';const x=rnd()*w;
   c.beginPath();c.moveTo(x,39);c.lineTo(x+rnd()*32-9,42-rnd()*40);c.stroke()
  }
 });
 t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
 const m=new T.MeshStandardMaterial({map:t,transparent:true,opacity:.76,depthWrite:false,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 return (target,pos,size,angle=0)=>{
  target.updateWorldMatrix(true,false);
  const g=new DecalGeometry(target,new T.Vector3(...pos),new T.Euler(0,0,angle),new T.Vector3(...size));
  if(!g.attributes.position.count){g.dispose();return}
  const o=new T.Mesh(g,m);o.receiveShadow=true;o.renderOrder=3;fixed.add(o)
 }
}
// One reflected pass for the active view. Never render mirrors into each other.
export function reflections(renderer,scene,grain,outdoor){
 let reduced=false;
 const surfaces=[],low=renderer.domElement.clientWidth<540;
 function panel(w,h,x,y,z,vertical,alpha){
  const shader=Reflector.ReflectorShader;
  const r=new Reflector(new T.PlaneGeometry(w,h),{
   clipBias:.0001,textureWidth:low?224:384,textureHeight:low?144:240,multisample:0,
   shader:{...shader,uniforms:{...shader.uniforms,grainTex:{value:grain},strength:{value:alpha}},vertexShader:
    'varying vec2 coords;\n'+shader.vertexShader.replace('vUv = textureMatrix','coords=uv; vUv = textureMatrix'),
    fragmentShader:`
    varying vec4 vUv;
    varying vec2 coords;
    uniform sampler2D tDiffuse,grainTex;
    uniform float strength;
    void main(){
     vec2 st=vUv.xy/vUv.w;
     float noise=texture2D(grainTex,coords*vec2(2.2,.78)).g;
     st+=vec2(.0003,.006)*(noise-.5);
     vec2 radius=vec2(.0016,.0039);
     vec3 col=.4*texture2D(tDiffuse,st).rgb;
     col+=.15*(texture2D(tDiffuse,st+radius).rgb+texture2D(tDiffuse,st-radius).rgb);
     radius.x*=-1.;
     col+=.15*(texture2D(tDiffuse,st+radius).rgb+texture2D(tDiffuse,st-radius).rgb);
     float fade=smoothstep(.0,.022,min(min(coords.x,1.-coords.x),min(coords.y,1.-coords.y)));
     gl_FragColor=vec4(col,strength*fade*(1.15-.48*noise));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`}
  });
  const mat=r.material;mat.uniforms.grainTex.value=grain;
  mat.transparent=true;mat.depthWrite=false;r.renderOrder=1;
  if(!vertical)r.rotation.x=-Math.PI/2;
  r.position.set(x,y,z);
  const pass=r.onBeforeRender;
  let last=-Infinity;
  r.onBeforeRender=function(renderer,scene,camera){
   const now=performance.now();
   if(now-last<(reduced?218:low?105:78)&&!refresh)return;
   last=now;refresh=false;
   pass.call(this,renderer,scene,camera)
  };
  surfaces.push(r);scene.add(r);return r
 }
 let refresh=true;
 const table=panel(2.604,.749,0,.7677,.64,false,.205);
 const pane=outdoor?null:panel(4.99,2.52,2.34,1.66,-1.471,true,.195);
 return {
  update(spot,snap,economy){
   reduced=economy;
   table.visible=spot===0;if(pane)pane.visible=spot===1;
   if(snap)refresh=true
  },
  dispose(){for(const r of surfaces){r.removeFromParent();r.geometry.dispose();r.dispose()}}
 }
}
