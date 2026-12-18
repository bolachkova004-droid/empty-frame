// After Six • face cues for the original retro plates. Pixel units in each plate.
// Actor, two (x,y,width,height,roll) eyes, two lip corners, resting gap, smile.
const expressionRig=(()=>{
'use strict';
const shots={eve:[[7,126,411,29,9,23,171,426,21,6,6,122,465,148,474,2,0]],"cafe":[[2,149,166,24,8,-11,192,155,22,8,-16,171,210,200,202,1,0],[0,395,158,23,6,-3,437,150,21,6,-15,414,201,440,196,1,0],[1,665,153,19,7,10,712,157,20,8,2,664,198,698,202,5,2]],
 "call":[[2,465,159,28,10,-7,520,149,28,10,-12,486,219,521,212,6,0]],
 "bea":[[2,424,149,28,9,-7,477,137,28,9,-16,450,205,487,193,4,0]],
 "zoe":[[0,463,137,28,8,2,513,129,26,8,-16,484,191,515,184,1,0]],
 "liv":[[1,399,156,26,9,-9,449,144,23,9,-15,416,200,454,190,5,2]],
 "mara":[[6,405,132,26,9,12,462,136,27,10,-4,410,189,447,193,1,2]],
 "proof":[[0,421,169,26,6,10,476,166,26,6,-14,440,230,473,227,1,1]],
 "late":[[6,401,135,25,7,12,452,137,25,7,-4,406,189,440,190,1,2]],
 "felix-desk":[[5,434,139,17,7,2,469,138,15,7,-5,424,185,447,186,5,2]],
 "felix-shelf":[[5,391,106,19,8,0,435,105,19,8,0,399,156,435,154,1,2]],
 "kit":[[3,388,113,19,8,13,431,124,18,8,14,381,158,415,167,4,1]],
 "adrian":[[4,398,104,19,7,-9,436,96,17,7,-8,413,150,443,143,1,-1]],
 "kit-date":[[3,406,126,21,9,15,454,138,21,9,12,398,180,434,190,5,1]],
 "adrian-date":[[4,493,116,22,8,-10,539,107,20,8,-9,509,170,547,162,1,0]],
 "felix-coffee":[[5,423,121,21,9,-9,469,110,21,9,-13,437,171,478,163,4,3]],
 "felix-window":[[5,467,130,12,7,-5,0,0,0,0,0,470,188,487,185,3,0]],
 "kit-river":[[3,389,115,20,8,12,436,126,20,8,14,377,160,425,175,8,4]],
 "adrian-river":[[4,388,119,21,9,-15,436,107,21,9,-8,410,176,447,165,1,-1]],
 "felix-river":[[5,392,111,18,8,-9,436,101,18,8,-14,407,160,444,151,5,3]],
 "felix-book":[[5,416,106,9,5,-12,0,0,0,0,0,428,152,445,146,2,0]],
 "sofa":[[2,165,185,21,6,1,199,181,16,6,-12,174,228,198,222,5,2],[0,301,154,21,5,7,337,148,18,5,-13,318,194,341,187,1,0],[6,485,185,21,7,4,522,181,18,6,-8,495,223,520,222,1,2],[1,659,164,16,7,14,695,175,20,8,16,655,205,681,212,3,1]],
 "stadium":[[0,94,158,21,6,-4,132,149,17,6,-15,115,196,137,189,1,0],[1,316,163,20,7,-11,350,154,16,6,-18,335,198,358,189,5,1],[6,509,173,16,6,16,548,180,20,7,5,510,214,529,221,4,0],[2,714,159,17,6,16,753,167,20,7,10,711,202,736,208,4,1]],
 "party":[[0,149,142,24,5,5,192,138,21,5,-10,167,188,191,185,1,0],[1,322,152,22,8,-8,367,144,16,7,-14,338,189,370,183,3,2],[6,513,170,18,6,8,555,174,20,6,-1,515,213,543,218,1,1],[2,680,150,21,6,-5,720,142,20,6,-13,697,193,725,186,4,1]],
 "friends":[[0,184,142,18,4,0,213,137,13,4,-15,200,173,217,169,2,0],[1,345,144,16,6,-10,374,138,12,6,-21,357,172,380,166,3,1],[6,498,153,13,6,7,527,154,16,6,-3,500,186,519,188,3,0],[2,647,148,14,5,-4,677,142,17,5,-10,657,179,678,174,3,0]],
 "supper":[[2,168,159,22,6,-6,213,148,18,6,-19,191,206,218,197,5,2],[0,417,140,22,6,8,462,139,20,5,-11,421,179,461,177,1,6],[1,656,167,20,5,-7,704,154,24,6,-15,0,0,0,0,0,0]],
 "terrace":[[2,104,165,20,6,-22,140,149,11,6,-27,131,206,154,195,4,1],[0,317,138,22,5,14,358,144,22,5,-3,320,183,344,186,1,0],[1,490,152,17,7,26,529,165,20,7,15,482,192,510,202,3,0]],
 "cover":[[0,144,215,23,7,20,188,229,24,7,5,139,270,168,277,1,0],[1,264,158,24,9,-7,309,146,19,8,-21,288,198,319,189,4,2],[6,339,292,23,10,10,388,294,24,10,-3,346,345,375,347,4,0],[2,525,252,22,8,-10,569,239,20,8,-17,550,298,580,289,4,0]]};
const ease=n=>n*n*(3-2*n);
const rgb=(c,k=1)=>'rgb('+c.map(v=>Math.round(v*k)).join(',')+')';

function prepare(img,key){
 const canvas=document.createElement('canvas');
 canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 // Sample local colours once, including the shadows behind the lenses.
 const swatch=document.createElement('canvas');
 swatch.width=canvas.width;swatch.height=canvas.height;
 const probe=swatch.getContext('2d',{willReadFrequently:true});
 if(!probe)return;
 probe.drawImage(img,0,0);
 function sample(x,y){
  const c=[0,0,0],bytes=probe.getImageData(Math.round(x)-1,Math.round(y)-1,3,3).data;
  for(let i=0;i<36;i++)if(i%4<3)c[i%4]+=bytes[i]/9;
  return c
 }
 const cast=shots[key].map(([id,...p])=>{
  const eyes=[];
  for(const i of [0,5]){
   const [x,y,w,h,deg]=p.slice(i,i+5),a=deg*Math.PI/180;
   if(w)eyes.push({x,y,w,h,a,shade:sample(x,y-h*.86),skin:sample(x,y+h*.94)})
  }
  const [x,y,r,b,gap,sag]=p.slice(10),w=Math.hypot(r-x,b-y),a=Math.atan2(b-y,r-x);
  const lip=w?sample((x+r)/2,(y+b)/2+sag+gap*.5+1.6):[];
  return {id,eyes,mouth:{x,y,w,a,gap,sag,lip}}
 });
 swatch.width=swatch.height=0;
 return {canvas,ctx,cast}
}

// Upper lid tracks a longer arc than the lower lid. A narrow edge carries the lashes.
// Glances in close shots. The iris rotates behind the lashes. The lids
// mask the pupil, so makeup, glasses and the rest of the plate stay fixed.
function glance(c,eye,id,dx,weight){
 const {x,y,w,h,a,skin}=eye;
 c.save();c.translate(x,y);c.rotate(a);
 c.globalAlpha=weight;
 const r=w*.465;
 c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r*.53,-h*.64,r*.6,-h*.64,r,0);
 c.bezierCurveTo(r*.52,h*.61,-r*.55,h*.61,-r,0);c.closePath();c.clip();
 const white=c.createLinearGradient(0,-h*.46,0,h*.46);
 const v=Math.max(95,Math.min(177,skin[0]*.91+15));
 const sclera=[v,v*.94,v*.85];
 white.addColorStop(0,rgb(sclera,.26));white.addColorStop(.7,rgb(sclera));white.addColorStop(1,rgb(sclera,.65));
 c.fillStyle=white;c.fill();
 const iris=w*.215;
 c.translate(dx*w,-.08*h);
 const hue=['#75624d','#4c3227','#626441','#462f26','#635545','#55382a','#513428'][id];
 const colour=c.createRadialGradient(0,iris*.42,.4,0,0,iris);
 colour.addColorStop(0,hue);colour.addColorStop(.66,hue);colour.addColorStop(1,'#21191a');
 function disc(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
 disc(0,0,iris,colour);disc(0,0,iris*.52,'#120d0c');disc(-iris*.3,-iris*.18,iris*.14,'#dbc9aeb3');
 c.translate(-dx*w,.08*h);c.fillStyle='#160c0d60';c.fillRect(-r,-h*.6,w,h*.48);
 c.restore()
}
const glancePlates=new Set(['cafe','bea','zoe','liv','kit','adrian','felix-shelf','felix-coffee','call','mara','cover']);
function attention(actor,now,c){
 const age=now-actor.lookAt;
 if(age<0)return actor.lookAt;
 if(age>actor.hold){
  actor.lookAt=now+4300+Math.random()*4900;
  if(live.key!=='cafe')actor.turn*=-1;
  return actor.lookAt
 }
 const blend=ease(Math.min(1,age/160,(actor.hold-age)/230));
 for(const eye of actor.eyes)glance(c,eye,actor.id,actor.turn,blend*.94);
 return age>160&&age<actor.hold-230?actor.lookAt+actor.hold-230:now
}

function eyelid(c,{x,y,w,h,a,shade,skin},amount){
 c.save();c.translate(x,y);c.rotate(a);
 c.globalAlpha=Math.min(1,amount*5);
 const r=w*.56,line=h*(-.56+.86*amount),base=h*(.62-.32*amount);
 function arc(y,reverse=false){
  const k=reverse?-r:r;
  c.bezierCurveTo(-k*.54,y*1.333,k*.5,y*1.333,k,0)
 }
 if(shade[0]<skin[0]*.63||shade[0]>skin[0]*1.3)shade=skin.map(v=>v*.8);
 const grad=c.createLinearGradient(0,-h*.8,0,h*.5);
 grad.addColorStop(0,rgb(shade,.87));grad.addColorStop(.58,rgb(shade,1.08));grad.addColorStop(1,rgb(skin,.92));
 c.fillStyle=grad;c.beginPath();c.moveTo(-r,0);arc(-h*.83);arc(line,true);c.fill();
 c.fillStyle=rgb(skin,.93);c.beginPath();c.moveTo(-r,0);arc(base);arc(.72*h,true);c.fill();
 c.strokeStyle=rgb(shade,.32);c.lineWidth=Math.max(.95,h*.2);
 c.beginPath();c.moveTo(-r,0);arc(line);c.stroke();
 c.restore()
}
function syllable(c,{x,y,w,a,gap,sag,lip},amount,round){
 if(!w||amount<.01)return;
 c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=Math.min(1,amount*3.2);
 const top=sag-gap*.5-amount*.024*w;
 const floor=sag+gap*.5+amount*w*(gap>=4?.092:.162);
 const span=.29-round*.115;
 function line(h,reverse=false){
  const left=reverse?1-span:span;
  c.bezierCurveTo(w*left,h*4/3,w*(1-left),h*4/3,reverse?0:w,0)
 }
 const red=c.createLinearGradient(0,floor-1,0,floor+w*.124);
 red.addColorStop(0,rgb(lip,.66));red.addColorStop(.52,rgb(lip,1.09));red.addColorStop(1,rgb(lip,.84));
 c.beginPath();c.moveTo(0,0);line(floor-.6);line(floor+w*.108,true);c.fillStyle=red;c.fill();
 c.beginPath();c.moveTo(0,0);line(top);line(floor,true);
 c.fillStyle='#280f15';c.fill();c.clip();
 const inner=c.createRadialGradient(w*.5,floor+.4,0,w*.5,floor,w*.26);
 inner.addColorStop(0,rgb(lip,.82));inner.addColorStop(1,'#180b10');
 c.fillStyle=inner;c.fillRect(0,top-5,w,w);
 const teeth=c.createLinearGradient(0,0,w,0);
 teeth.addColorStop(0,'#2b1019');teeth.addColorStop(.48,'#d7c2ae');teeth.addColorStop(1,'#2b1019');
 c.globalAlpha*=Math.max(0,.76-round*.55);
 c.beginPath();c.moveTo(0,0);line(top-.5);line(top+Math.min((floor-top)*.34,w*.06),true);c.fillStyle=teeth;c.fill();
 c.restore()
}

// Pulses follow written vowel groups and breaks in each language.
// Each cue has a short attack and a longer release. A line plays only once.
function cadence(text,id,start){
 const events=[];
 let t=start+65;
 const tempo=[.95,1.08,.98,1.06,1.09,1.04,1,1.09][id];
 for(const token of text.toLowerCase().match(/[aeiouy]+|[аяоёэеыиую]|[,;:—]|[.!?…]+/g)||[]){
  if(t>start+10500)break;
  if(/^[,;:—.!?…]/.test(token)){t+=/^[,;:—]/.test(token)?145:295;continue}
  const round=/[ouоуёю]/.test(token)?.86:.08;
  const length=(278+(events.length*37+token.charCodeAt(0))%88)*tempo;
  const peak=(/[aаэя]/.test(token)?.92:round>.5?.54:.69)*(events.length%3===1?.79:1);
  events.push({t,length,peak,round});t+=length*.87
 }
 return events
}
let live,frame,timer;
const lastLine=new WeakMap();
function cancel(){
 clearTimeout(timer);cancelAnimationFrame(frame)
}
function release(){
 cancel();
 if(live?.f)live.f.canvas.remove();
 live=null
}
function tick(){
 if(!live?.f||document.hidden)return;
 if(!live.img.isConnected){release();return}
 const {canvas,ctx,cast}=live.f,now=performance.now();
 ctx.clearRect(0,0,canvas.width,canvas.height);
 let due=Infinity;
 for(const p of cast){
  if(glancePlates.has(live.key))due=Math.min(due,attention(p,now,ctx));
  const age=now-p.next;
  if(age>=p.span){
   p.next=now+3800+Math.random()*3700;
   // Maintain small offsets even after several minutes in a group scene.
   for(const at of cast.filter(q=>q!==p).map(q=>q.next).sort((a,b)=>a-b))
    if(Math.abs(at-p.next)<510)p.next=at+530;
  }else if(age>=0){
   const t=age/p.span,close=ease(Math.min(1,t/.36,(1-t)/.55));
   for(const eye of p.eyes)eyelid(ctx,eye,close);
   due=now
  }
  due=Math.min(due,p.next);
  if(p.id!==live.speaker)continue;
  let amount=0,round=0;
  for(const beat of live.events){
   const t=(now-beat.t)/beat.length;
   if(t<0){due=Math.min(due,beat.t);break}
   if(t>=1)continue;
   const strength=beat.peak*ease(Math.min(t/.4,(1-t)/.6));
   if(strength>amount){amount=strength;round=beat.round}
   due=now
  }
  syllable(ctx,p.mouth,amount,round)
 }
 if(due-now>42)timer=setTimeout(()=>{frame=requestAnimationFrame(tick)},due-now-14);
 else frame=requestAnimationFrame(tick)
}
function start(){
 const {img,key,speaker,line}=live;
 if(!live.f){
  if(!img.naturalWidth)return;
  // Some local file viewers restrict canvas reads. Leave the plate intact.
  try{live.f=prepare(img,key)}catch{release();return}
  if(!live.f){release();return}
  const {canvas,cast}=live.f;
  canvas.className='expression';
  canvas.setAttribute('aria-hidden','true');
  img.after(canvas);
  const first=performance.now()+820+Math.random()*580;
  cast.forEach((p,i)=>{
   p.span=245+(p.id*17)%65;
   p.next=first+i*1260+Math.random()*340
  })
 }
 if(live.playing===line)return;
 live.playing=line;
 const saved=lastLine.get(img);
 const time=saved?.line===line?saved.time:performance.now();
 lastLine.set(img,{line,time});
 live.events=live.f.cast.some(p=>p.id===speaker&&p.mouth.w)?cadence(live.text,speaker,time):[];
 if(glancePlates.has(key)){
  const order=[2,0,1],cue=order.indexOf(speaker);
  live.f.cast.forEach((p,i)=>{
   const listener=key==='cafe'&&cue!==-1&&p.id!==speaker;
   p.hold=listener?1640:950;
   p.lookAt=time+(listener?310+i*290:1500+1130*i)+Math.random()*240;
   p.turn=listener?Math.sign(cue-i)*.202:((i+p.id)%2?-.135:.135);
  });
 }
 cancel();tick()
}
function sync(root,still,part,silent){
 const img=!still&&root.querySelector('.panorama .view>img.room,.poster>img,.sidePortrait>img.room,.castImage>img');
 const key=img?.dataset?.shot||img&&img.src.match(/retro-([\w-]+)\.webp/)?.[1];
 if(!shots[key]){release();return}
 if(live?.img!==img){
  release();live={img,key};
  if(!img.complete)img.addEventListener('load',()=>{if(live?.img===img)start()},{once:true})
 }
 const speaker=silent?-1:Number(img.closest('.panorama')?.dataset.speaker??-1);
 const lines=root.querySelectorAll('.conversation .talk,.visit .talk');
 const text=lines[lines.length-1]?.firstChild?.textContent||'';
 Object.assign(live,{speaker,text,line:[part,speaker,text].join('/')});
 if(img.complete)start()
}
document.addEventListener('visibilitychange',()=>{
 cancel();
 if(!document.hidden)tick()
});
return {sync}
})();
