// Acting notes refer to beats, so both languages and both players see the same staging.
export const ease=(v)=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
const sets={
 playful:[0,1,14,17,27,28,29], tense:[2,3,5,8,10,11,12,21,22,23,25],
 study:[4,6,9,18,20,24,26,30],
};
const note={
 '0-0':[3,'tease'],'0-1':[1,'laugh'],'0-2':[1,'surprise'],
 '1-0':[2,'delight'],'1-1':[1,'question'],'1-2':[3,'sure'],
 '2-2':[2,'shock'],'4-1':[3,'surprise'],'5-1':[0,'doubt'],'6-1':[6,'question'],
 '7-3':[6,'shock'],'10-2':[0,'hurt'],'11-1':[3,'shock'],'12-1':[3,'hurt'],
 '13-1':[1,'surprise'],'14-1':[0,'tease'],'15-1':[0,'warm'],'16-2':[2,'doubt'],
 '18-0':[1,'question'],'18-3':[0,'doubt'],'19-2':[3,'surprise'],'22-2':[3,'hurt'],
 '27-1':[3,'question'],'28-1':[0,'warm'],'29-1':[2,'delight'],'31-0':[0,'warm']
};
const moods={
 // smile, brows, tilt, hand emphasis, forward lean
 tease:[1,.51,.076,.69,.038],laugh:[1,.34,-.085,.76,-.029],
 delight:[.98,.65,.062,.76,.045],question:[.08,.87,-.085,.69,.061],
 surprise:[.06,1,.038,.15,.092],shock:[-.39,.86,.021,.08,-.028],
 hurt:[-.6,-.26,.072,.15,.054],doubt:[-.29,-.46,-.064,.29,.052],
 warm:[.68,.22,.076,.31,.043],sure:[.15,.22,-.017,.54,.016],
 study:[-.04,-.53,.031,.41,.068],tense:[-.3,-.24,.024,.32,.044],
 playful:[.54,.18,.079,.52,.02]
};
const screenCues=new Set(['0-2','1-0','2-0','2-1','4-0','5-1','6-0','9-1','11-1','13-2','18-0','20-2','21-2','22-0','23-2','24-0','25-0','26-1','30-2']);
// World-space seated marks, indexed by actor rather than by line order.
const boothMarks=[[.809,.168,-.48],[-.797,.122,.479],[-.235,.048,.104],[.255,.049,-.158]];
export const cafeSeat=id=>boothMarks[id];
export function direct(state,cast){
 const {c,cue,actor}=state,beat=state.beat??0;
 const [to,tone]=note[cue]||[null,Object.keys(sets).find(k=>sets[k].includes(c))||'sure'];
 const lead=cast.find(o=>o.id===actor);
 const listener=cast.find(a=>a.id===to&&a!==lead)||cast.find(a=>a.id===state.previousActor&&a!==lead)||cast.find(a=>a!==lead);
 const emphasis=moods[tone],joke=['tease','laugh','delight','playful','warm'].includes(tone);
 const inspect=screenCues.has(cue)||(!lead&&state.remote);
 return cast.map((a,j)=>{
  const speaks=a===lead,partner=speaks?listener:lead,dx=(partner?.root.position.x??-.2)-a.root.position.x;
  const reacts=a===listener,positive=joke&&!(c===1&&beat===2);
  const x=a.root.position.x,side=Math.sign(dx),lag=speaks?0:.18+(a.id*7+beat*3)%5*.082;
  const table=c>=0&&c<=4&&cast.length===4;
  // Aim in world space before subtracting each seat's rotation. An actor
  // who has just finished speaking can still glance at the next listener.
  const turn=table&&partner?Math.atan2(dx,Math.max(.26,partner.root.position.z-a.root.position.z+.29)):0;
  const facing=table?Math.max(-1.114,Math.min(1.114,turn))*(speaks?.972:reacts?.96:.92):0;
  const attention=table?(partner?facing:-Math.sign(x)*.68)-a.root.rotation.y:side*(speaks?.209:reacts?.301:.244);
  return {table,speaks,lag,side,attention,glance:table?Math.atan2((c<=1?-.54:-.22)-x,.654-a.root.position.z):Math.sign((c===0||c===1?-.53:-.22)-x)*.125,
   looksDown:inspect, reacts, nod:reacts||(!speaks&&((a.id+beat)%3===1)), push:a.id===1&&cue==='0-2',
   mood:speaks?emphasis:[positive?(reacts?.81:.51):tone==='shock'||tone==='hurt'?-.3:0,
    reacts?(positive?.22:emphasis[1]*.52):-.07,side*(reacts?.06:.018),0,reacts?.053:.013]}
 })
}
// Move the lips in short groups separated by pauses at punctuation.
export function phrase(line){
 let elapsed=0,strokes=[];
 for(const token of line.match(/[\p{L}\d]+|[^\s]/gu)||[]){
  if(/[,—:;]/.test(token)){elapsed+=.15;continue}
  if(/[.!?…]/.test(token)){elapsed+=.24;continue}
  const n=Math.max(1,Math.min(5,(token.match(/[аеиоуыэюяёaeiouy]/gi)||[]).length));
  for(let i=0;i<n;i++){
   const k=token.charCodeAt(i%token.length)+i;
   const span=.137+.015*(k%5);
   strokes.push([elapsed+.5*span,span*.64,.38+(k%7)*.078]);
   elapsed+=span
  }
  elapsed+=.037
 }
 const speed=Math.max(1,elapsed/8);
 return {duration:elapsed/speed,amount(t){
  if(t<0||t>=elapsed/speed)return 0;
  let m=0;
  for(const [mid,radius,amp] of strokes){
   const f=(t*speed-mid)/radius;if(f< -1)break;
   if(f<1)m+=amp*(1-f*f)**2
  }
  return m
 }}
}
