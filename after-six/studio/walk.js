'use strict';
const walk=(()=>{
 let enabled=true,unavailable=false,view=null,wrap=null,key='',token=0,current,stage,ready=false,focus=0,person=-1;
 const pref='iris.aftersix.walk20';
 try{enabled=localStorage.getItem(pref)!=='off'}catch{}
 const club=document.getElementById('club');
 const pause=()=>view?.pause(document.hidden||!!document.querySelector('dialog[open]'));
 new MutationObserver(pause).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',pause);
 function wide(on){
  wrap?.classList.toggle('roomWide',on);
  document.body.classList.toggle('roomExpanded',on);
  const el=wrap?.querySelector('.expandRoom');
  if(el){el.textContent=on?'×':'⛶';el.setAttribute('aria-label',on?'Свернуть':'Развернуть сцену');el.title=el.getAttribute('aria-label')}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))wide(false)});
 function drop(){
  token++;ready=false;key='';wide(false);view?.dispose();view=null;
  stage?.classList.remove('walkReady');wrap?.remove();wrap=null;stage=null
 }
 function fail(){
  drop();unavailable=true;
  const btn=club.querySelector('[data-do="view"]');if(btn)btn.remove()
 }
 const left={books:'К книгам',home:'К полке',studio:'К полке',hall:'К двери',loft:'К двери',move:'К коробкам',floral:'К цветам',gallery:'К афише',jazz:'К пианино'};
 function locate(spot,id,shot,zoom=1,offset=false){
  const btn=wrap.querySelector('.lens');
  btn.textContent=Number(zoom.toFixed(1))+'×';
  btn.title=zoom<1.5?'Приблизить вдвое':zoom<2.5?'Приблизить втрое':'Вернуть масштаб';
  btn.setAttribute('aria-label',btn.title);
  focus=spot;person=id;
  const {kind,names}=current;
  const set=(sel,title,active)=>{const el=wrap.querySelector(sel);el.textContent=title;el.classList.toggle('here',active)};
  set('.walkLeft','‹ '+(left[kind]||'К стойке'),spot<0);
  set('.walkMiddle',offset||spot||id>=0||shot?(current.standing?'К героям':'К столу'):'Общий план',spot===0&&id<0&&!shot&&!offset);
  set('.walkRight',(kind==='roof'?'К мосту':'К окну')+' ›',spot>0);
  wrap.querySelector('.walkTip').textContent=spot===0&&id<0&&['lock','silver'].includes(current.prop)?'Коснись ручки двери':shot==='case'?'Коснись ключа':shot==='message'?'Коснись экрана телефона':shot==='bea'&&current.c===0&&club.querySelector('[data-do=next]')?'Коснись коробочки':id>=0?names[id]:spot<0&&['lock','silver'].includes(current.prop)?'Коснись дверной ручки':spot?stage.querySelector('.tag').textContent:current.c===0&&current.first?(current.beat===0?'Потяни сцену · 1× приближает':'Коснись лица или чашки'):stage.querySelector('.tag').textContent
 }
 function inspect(){
  const target=club.querySelector('.go[data-do="investigate"],.go[data-do="object"],[data-do="inspect"]')||club.querySelector('[data-do="object"],[data-do^="zoom"]');
  if(target){wide(false);target.click()}else view?.travel(0)
 }
 async function start(seq,meta,mod){
  const valid=()=>token===seq;
  try{

   if(!valid())return;
   const setting=mod.setting(meta.c,meta.path);
   if(wrap&&key!==setting.key){drop();seq=token}
   current={...meta,kind:setting.kind,standing:setting.standing};
   stage=meta.stage;
   if(wrap){
    if(wrap.parentElement!==stage)stage.append(wrap);
    stage.classList.toggle('walkReady',ready);
    if(view){
     if(view.scene!==meta.c){view.travel(0);view.scene=meta.c}
     view.update(meta)
    }
    return
   }
   key=setting.key;
   wrap=document.createElement('div');wrap.className='walkStage';
   wrap.innerHTML='<canvas tabindex="0" aria-label="Осмотреться. Потяни сцену или коснись собеседника"></canvas><div class="walkTip"></div><button class="lens">1×</button><button class="expandRoom"></button><nav aria-label="Перемещение"><button class="walkLeft"></button><button class="walkMiddle"></button><button class="walkRight"></button></nav>';
   stage.append(wrap);wide(false);
   const cv=wrap.querySelector('canvas');
   cv.title='Потяни сцену или используй стрелки. Для масштаба — два пальца или клавиши + и −. Home возвращает общий план.';
   cv.setAttribute('aria-description',cv.title);
   if(!cv.getContext('webgl2',{antialias:true,powerPreference:'low-power',alpha:false}))return fail();
   wrap.querySelector('.lens').onclick=()=>view?.cycle();
   wrap.querySelector('.expandRoom').onclick=()=>wide(!wrap.classList.contains('roomWide'));
   wrap.querySelectorAll('nav button').forEach((el,i)=>el.onclick=()=>view?.travel(i-1));
   const camera=await mod.makeRoom(cv,meta,{current:valid,fail(){if(valid())fail()},locate,inspect,reveal(){
    const next=club.querySelector('[data-do="next"]');
    if(next&&current.c===0&&current.beat===2){wide(false);next.click()}
   },ready(){
    if(!valid())return;
    ready=true;stage.classList.add('walkReady');
    expressionRig.sync(club,true,0,true)
   }});
   if(!valid()){camera?.dispose();return}
   view=camera;
   if(view){view.scene=current.c;locate(focus,person);view.update(current);pause()}
  }catch(err){if(valid()){console.warn('After Six · 2D',err);fail()}}
 }
 let request=0;
 return {
  get ready(){return ready},get enabled(){return enabled},get available(){return !unavailable},
  toggle(){enabled=!enabled;try{localStorage.setItem(pref,enabled?'on':'off')}catch{}},
  sync(meta){
   const id=++request;
   if(!meta||!enabled||unavailable){if(wrap)drop();return}
   import('./inspect.js?v=25').then(mod=>{if(id===request)start(token,meta,mod)}).catch(()=>{if(id===request)fail()})
  }
 }
})();
