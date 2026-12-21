'use strict';
function investigate({dialog,bit,t,tile,still,solve}){
 const key=bit===8, shop=bit===4, clock=bit===2;
 const title=t(key?'Dan’s gift|Подарок Дэна':shop?'Two views of the shop|Два снимка витрины':clock?'Tuesday · Studio|Вторник · Студия':'The wedding · Saturday|Суббота · Свадьба');
 let stage=0,viewer,closed=false,attempts=0,loaded=false;
 const pane=document.createElement('section');
 pane.className='lab'+(key?' labKey':'');
 pane.innerHTML='<header>'+title+'<button aria-label="Закрыть" class="dismiss">×</button></header><div class="evidenceLens"></div><div class="instruction" aria-live="polite"></div><footer></footer>';
 const [header,frame,msg,actions]=pane.children;
 dialog.replaceChildren(pane);dialog.showModal();dialog.scrollTop=0;
 header.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{closed=true;if(key)viewer?.dispose();clearTimeout(timeout);pane.remove()},{once:true});
 function button(label,fn,secondary=false){
  const btn=document.createElement('button');btn.textContent=t(label);btn.onclick=fn;
  if(secondary)btn.className='secondary';
  actions.append(btn);return btn
 }
 function finish(){
  if(!dialog.open)return;
  dialog.close();solve(bit)
 }
 function found(text){
  msg.textContent=t(text);actions.replaceChildren();frame.style.pointerEvents='none';
  frame.querySelectorAll('input,button').forEach(el=>el.disabled=true);
  button('Tell the others|Рассказать подругам',finish).focus({preventScroll:true})
 }
 function display(){
  viewer?.set(stage,still);
  if(!viewer){frame.innerHTML=tile(stage>=2?11:0);frame.firstChild.style.transform=["none","scale(1.42) translateY(-10%)","none","scale(1.6) translateX(-14%)"][stage]}
  msg.textContent=t((viewer?['Drag to turn the key.|Проведи пальцем по ключу, чтобы повернуть его.','A star on the brass tag. What’s on the back?|На бирке звезда. А с обратной стороны?','There’s something stamped here.|Кажется, тут что-то выбито.','K17. I’ll write that down.|K17. Запишу, пока не забыла.']:['Photo view · Open box|Осмотр по фото · Коробочка открыта','Look at the reverse.|Посмотри на оборот.','There’s a number on the tag.|На бирке номер.','K17. I’ll write that down.|K17. Запишу, пока не забыла.'])[stage]);
  actions.replaceChildren();
  button(['Pick up the key|Поднять ключ','Flip it over|Перевернуть','Read the tag|Рассмотреть бирку','Note K17|Запомнить K17'][stage],()=>{if(stage===3)return finish();stage++;display()});
  if(stage)button('Put it back|Положить обратно',()=>{stage=0;display()},true)
 }
 let timeout;
 if(key){
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-label',title);
  frame.append(canvas);msg.textContent=t('Opening the box…|Открываем коробочку…');
  function fallback(){
   if(closed)return;
   loaded=true;clearTimeout(timeout);viewer?.dispose();viewer=null;display()
  }
  timeout=setTimeout(fallback,13000);
  button('Inspect photos instead|Осмотреть по фото',fallback,true);
  import('./inspect.js?v=24').then(m=>closed||loaded?null:m.inspect(canvas,fallback)).then(v=>{
   if(!v)return;
   if(closed||loaded){v.dispose();return}
   clearTimeout(timeout);viewer=v;loaded=true;display()
  }).catch(fallback);return
 }
 if(clock){
  frame.innerHTML='<div class="dial"><span>REC　•　CAM 02</span><output>02:08</output><input type="range" min="8" max="19" value="8" aria-label="Минуты записи"><div>02:08 ───────── 02:19</div></div>';
  const input=frame.querySelector('input'),out=frame.querySelector('output');
  input.oninput=()=>{viewer?.set(+input.value);out.value='02:'+input.value.padStart(2,'0')};
  mountProp(pane,frame,{type:'clock',heading:title,t,still,onDial:n=>{input.value=n;input.oninput()}},v=>{viewer=v;v?.set(+input.value)});
  const task=t('At 02:08 on camera, the phone read 02:12. Find the frame for the 02:14 text.|В начале записи на камере 02:08, на телефоне 02:12. Найди момент отправки сообщения в 02:14.');
  msg.textContent=task;
  button('Check frame|Проверить кадр',()=>{
   if(+input.value===10){found('02:10 on camera. Zoe is holding up the backdrop with both hands. The text came from the kitchen tablet.|На записи 02:10. Зои обеими руками держит фон. Сообщение ушло с планшета на кухне.');return}
   msg.textContent=task+' '+t('That frame is at |Этот кадр снят в ')+'02:'+(+input.value+4)+t(' by the phone clock.| по часам телефона.')
  });return
 }
 const photo=document.createElement('div');frame.append(photo);photo.className='detail';
 const question=t(shop?'Vera says she’s outside. Tap the detail that dates her picture.|Вера пишет, что она у входа. Нажми на деталь, по которой можно определить, когда сделан снимок.':'What ties Dan to the 19:20 delivery? Tap the detail in the photo.|Что связывает Дэна с доставкой в 19:20? Нажми на эту деталь на фото.');
 msg.textContent=question;
 const hints=shop?['The sign hasn’t changed.|Вывеска на месте.','Look at the fabric above the door.|Присмотрись к ткани над дверью.']:['The swan tells us which wedding, but when was Dan there?|Лебедь помогает узнать свадьбу. А как узнать время?','Look where the pen touches the paper.|Посмотри, куда упирается кончик ручки.'];
 function check(ok){
  if(!ok){msg.textContent=t(hints[Math.min(1,attempts++)]);return}
  photo.classList.add(shop?'awning':'pen');viewer?.markFound();
  found(shop?'Pink in Vera’s photo, green today. Liv replaced the awning in September. This picture can’t tell us where Vera is now.|У Веры навес розовый. Лив сменила его на зелёный ещё в сентябре. По этому снимку не узнать, где Вера сейчас.':'Dan is signing the delivery slip. The florist logged it at 19:20, twelve minutes after his text.|Дэн расписывается за розы. На квитанции 19:20. С его сообщения прошло двенадцать минут.')
 }
 function show(){viewer?.set(stage);photo.innerHTML=tile(shop?7+stage:2)}
 show();
 function hit(x,y){if(frame.style.pointerEvents!=='none')check(shop?x>.15&&y>.255&&y<.56:x>.33&&x<.71&&y>.64&&y<.99)}
 frame.classList.add('detail3d');
 mountProp(pane,frame,{type:'proof',heading:title,id:shop?7:2,t,bit,still,onPhoto:hit},v=>{viewer=v;v?.set(stage)});
 photo.onclick=e=>{
  const r=photo.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  hit(x,y)
 };
 if(shop){
  const flip=button('See today’s photo|Показать сегодняшний снимок',()=>{stage=1-stage;show();flip.textContent=t(stage?'Back to Vera’s photo|Вернуться к фото Веры':'See today’s photo|Показать сегодняшний снимок')})
 }
 button('Choose a detail by name|Выбрать деталь по названию',()=>{
  actions.replaceChildren();
  (shop?['Sign|Вывеска','Awning|Навес','Flowers|Цветы']:['Swan|Лебедь','Roses|Розы','Signature|Подпись']).forEach((label,i)=>button(label,()=>check(i===(shop?1:2)),true))
 },true)
}
