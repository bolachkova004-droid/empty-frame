'use strict';
// A single prop per conversation. Some props also control the next beat.
const objects=(()=>{
 const gates={5:[1,16],6:[0,32],20:[2,64],26:[0,128]};
 function gate(s){
  const pair=gates[s.c];
  return pair&&pair[0]===s.beat&&!(s.solved&pair[1])?pair[1]:0
 }
 function get(s,t){
  const [dan,claire,upstairs,confide,sister,fern,ignore,sofa,privateText]=s.path;
  const book=[
  ['cup',9,'Move the cup|Отодвинуть чашку','West Village','Table 4 · 18:12|Столик 4 · 18:12','Bea, I’ll get this one. You’ve got movers to pay. — Liv|Беа, сегодня за мой счёт. Тебе ещё грузчикам платить. Лив'],
  null,
  ['phone',1,'Open Eve’s message|Открыть сообщение Евы','Eve Rhodes','Hi, Bea. Is this where your movers are headed?|Беа, ваши грузчики едут сюда?','Greenwich St · 4B'],
  ['print',1,'Inspect the photo|Изучить снимок','Alice & June','Table 09 · Eve + Dan|Стол 9 · Ева и Дэн','Printed on Saturday evening|Напечатано в субботу вечером'],
  ['print',1,'Inspect Eve’s copy|Изучить снимок Евы','West Village','Saturday · Dinner|Суббота · Ужин','Mara, can you check the time? — Bea|Мар, можешь проверить время? Беа'],
  ['bank',2,'Check the transfer|Проверить перевод','Bea  /  Dan','Rent deposit|Залог за квартиру','Dan Rhodes'],
  ['lock',3,'Try the blue key|Примерить голубой ключ','4B'],
  ['paper',4,'Check the receipt|Проверить квитанцию','Eve Rhodes','Deposit refunded · May|Возврат залога · май','Received in full. Claire. Witness — Vera.|Деньги получила полностью. Клэр. Свидетель — Вера.'],
  ['phone',5,'Read Zoe’s chat|Открыть чат Зои','Claire','Did you change your mind? You said to keep the receipt.|Ты передумала? Ты же просила сохранить чек.','Then you told me to throw it out.|А потом пишешь, чтобы я его выбросила.'],
  ['phone',6,'Check the devices|Проверить устройства','Zoe','01:55 · iPhone','02:14 · Kitchen tablet|02:14 · Планшет на кухне'],
  ['phone',6,'Read Tuesday’s text|Открыть сообщение за вторник','Zoe','Stop inviting me. Vera was right about you.|Хватит меня звать. Вера была права насчёт вас.','02:14 · Sent from tablet|02:14 · Отправлено с планшета'],
  ['print',7,'Turn the photo over|Перевернуть фото','Liv Floral','From Vera · 21:52|От Веры · 21:52','I’m at the door. Come out.|Я у двери. Выходи.'],
  ['phone',7,'Read Vera’s message|Прочитать сообщение Веры','Vera','Yes, I wrote to them. I won’t let you turn your friends against my brother.|Да, я им написала. Я не дам тебе настроить подруг против моего брата.','Turn on your location or I’ll send the gallery your voice notes.|Включай геолокацию, иначе я отправлю твои голосовые в галерею.'],
  ['phone',10,'Open Felix’s message|Открыть сообщение Феликса','Felix','I’m downstairs. Got both kinds.|Я внизу. Взял и те и другие.','Mara? My hands are full. Can you get the door?|Мар, у меня обе руки заняты. Откроешь?'],
  ['cup',9,'Look under the cup|Заглянуть под чашку','Mulberry St','Breakfast · 09:20|Завтрак · 09:20',upstairs?'The tape is in the bag with the syrup. F.|Скотч в пакете с сиропом. Ф.':'You get the waffles. I’m keeping the strawberries. F.|Вафли твои. Клубника моя. Ф.'],
  ['paper',14,'Turn over the card|Перевернуть визитку','Bell Books','Mrs Bell · SoHo|Миссис Белл · Сохо','Upstairs flat. Call before noon. Bring a tape measure. — Felix|Квартира наверху. Позвоните до полудня. Захватите рулетку. Феликс'],
  ['print',14,'Inspect the flat|Рассмотреть квартиру','SoHo','Two bedrooms|Две спальни','South windows. One month’s rent in advance.|Окна на юг. Первый месяц вперёд.'],
  ['paper',sister?5:10,'Read the packing list|Прочитать список вещей','Sunday','Boxes · Bea|Коробки Беа',sister?'Ask Mara about the sofa. Check the tap. — Zoe|Спросить Мару про диван. Проверить кран. Зои':'My nephews need bunk beds. Bea gets the fridge door. — Zoe|Племянникам двухъярусную кровать. Беа — дверцу холодильника. Зои'],
  null,
  ['paper',fern?12:11,fern?'Read Kit’s plant label|Прочитать бирку на горшке':'Inspect Kit’s pass|Изучить пропуск Кита','Kit / Chelsea',fern?'Fern · April|Папоротник · апрель':'Rehearsal room · Piano|Репетиционная · Рояль',fern?'If I forget to water it again, take my locker key. — Kit|Если опять забуду полить, забери ключ от моего шкафчика. Кит':'Locker K17 · Please return keys in May.|Шкафчик K17 · Сдайте ключи в мае.'],
  ['tray',13,'Find Claire’s key|Найти ключ Клэр','Chelsea · May'],
  ['print',13,'Inspect Kit’s print|Рассмотреть снимок Кита','Chelsea','Kit · May|Кит · Май','Eight keys. Claire kept the green one.|Восемь ключей. Зелёный остался у Клэр.'],
  ['phone',0,'Open the transcript|Открыть расшифровку','Dan','Bee, I lost eighteen hundred. I would’ve paid you back.|Би, я проиграл тысячу восемьсот. Я бы всё вернул.','I’ve got the dog’s pills. Call me.|Таблетки для собаки у меня. Перезвони.'],
  ['phone',13,'Check the messages|Проверить переписку',ignore?'Liv':'Dan',ignore?'I saved the voice note. You can turn your phone off.|Сохранила голосовое. Можешь выключать телефон.':'May. Remember your blue kitchen?|В мае. Помнишь свою голубую кухню?',ignore?'I’m staying. Which drawer has the spare blankets?|Останусь у тебя. В каком ящике одеяла?':'That’s when I chose your key.|Я тогда и выбрал тебе ключ.'],
  ['paper',14,'Read the lease|Прочитать договор','Mrs Bell','SoHo · 2A',sister?'First month at half rent. Repairs included.|Первый месяц за полцены. Ремонт за счёт хозяйки.':'Two tenants. Two sets of keys. One dog allowed.|Два жильца. Два комплекта ключей. Можно с собакой.'],
  ['paper',4,'Compare the dates|Сверить даты','Claire / Bea','May · Deposit|Май · Залог',dan?'Two texts. Same excuse about a stolen key.|Два сообщения. Та же отговорка про украденный ключ.':'Eve reimbursed Claire in May. Keep the original.|Ева вернула Клэр деньги в мае. Сохранить оригинал.'],
  ['silver',15,'Test the new lock|Проверить новый замок','2A'],
  ['paper',fern?12:9,'Read Kit’s note|Прочитать записку Кита','Brooklyn','Kit · Liv',fern?'Sunday at the flower market. I’ll carry the pot.|В воскресенье на цветочный рынок. Горшок понесу я.':'I owe you a song. Pick one before Thursday.|С меня песня. Выбери до четверга.'],
  ['cup',9,'Lift the cup|Приподнять чашку','Brooklyn','Mara · Felix',confide?'Breakfast at eight. In ink this time.|Завтрак в восемь. В этот раз записал ручкой.':'I’ll bring breakfast. Does the cat like salmon?|Завтрак принесу. Кот ест лосося?'],
  ['paper',15,'Turn over the invitation|Перевернуть приглашение','Chelsea','Zoe · Opening night|Зои · Открытие выставки','Four guests · 18:00. Use the side entrance for flowers.|Четыре гостя · 18:00. С цветами через боковую дверь.'],
  ['paper',15,'Read the first draft|Прочитать черновик','After Six','Bea · Draft 01|Беа · Черновик 01',claire?'Leave this space for Claire. Ask how she wants to sign it.|Оставить место для Клэр. Спросить, как её подписать.':'Ask Claire before using the paragraph about the green key.|Спросить Клэр про абзац с зелёным ключом.'],
  ['paper',15,'Read the last note|Прочитать последнюю записку','Thursday',sofa?'Bea’s studio|Студия Беа':'Above the bookshop|Над книжным',privateText?'Six for pancakes. Buy the big carton this time. — Claire|На блины придут шестеро. В этот раз бери большой пакет молока. Клэр':'Lift the handle before turning the key. I’ll leave the light on. — Bea|Приподними ручку, потом поверни ключ. Я оставлю свет. Беа']
  ];
  const row=book[s.c];if(!row)return null;
  const [type,id,label,heading,line='',note='']=row;
  return {type,id,label:t(label),heading:t(heading),line:t(line),note:t(note),c:s.c,done:!!(s.solved&gates[s.c]?.[1]),bit:gate(s)}
 }
 return {get,gate}
})();

// Mount a Three.js surface without blocking the accessible controls or the fallback.
function mountProp(pane,frame,spec,ready){
 let disposed=false,view;
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-label',spec.label||spec.heading);canvas.className='preparing';
 frame.prepend(canvas);
 const wait=document.createElement('span');wait.className='loadingProp';
 wait.textContent=spec.t('Opening 3D view…|Открываем 3D…');frame.append(wait);
 const dialog=pane.closest('dialog');
 function stop(){
  if(disposed)return;
  disposed=true;clearTimeout(timer);view?.dispose();canvas.remove();wait.remove();frame.classList.remove('rendered');ready(null)
 }
 const timer=setTimeout(stop,18000);
 dialog.addEventListener('close',stop,{once:true});
 if(!window.WebGL2RenderingContext){stop();return}
 import('./inspect.js?v=20').then(m=>disposed?null:m.inspect(canvas,stop,spec)).then(v=>{
  if(!v)return;
  if(disposed||!pane.isConnected){v.dispose();return}
  clearTimeout(timer);view=v;ready(view);
  requestAnimationFrame(()=>{if(!disposed){canvas.className='';wait.remove();frame.classList.add('rendered')}})
 }).catch(stop)
}

function openObject({dialog,spec,solve,t,tile,still}){
 const {type,id,heading,label,bit,done}=spec;
 const pane=document.createElement('section');
 pane.className='lab sceneProp '+type;
 pane.innerHTML='<header><span></span><button aria-label="Закрыть" class="dismiss">×</button></header><div class="evidenceLens"><div class="backup"></div></div><div class="instruction" aria-live="polite"></div><footer></footer>';
 const [header,frame,msg,actions]=pane.children;
 header.firstChild.textContent=heading;
 const fallback=frame.firstChild;
 header.lastChild.onclick=()=>dialog.close();
 dialog.replaceChildren(pane);dialog.showModal();dialog.scrollTop=0;
 dialog.addEventListener('close',()=>pane.remove(),{once:true});
 const tray=type==='tray',bank=type==='bank',silver=type==='silver',lock=type==='lock',cup=type==='cup',phone=type==='phone',paper=type==='paper'||type==='print';
 let viewer,stage=done&&!tray?(silver?3:1):0,selection=-1,detail=false;
 const colors=['Red|Красный','Yellow|Жёлтый','Green|Зелёный','Grey|Серый','Blue|Голубой','Peach|Персиковый','Purple|Фиолетовый','Black|Чёрный'];
 function button(text,fn,muted=false){
  const b=document.createElement('button');b.textContent=t(text);b.className=muted?'secondary':'';b.onclick=fn;actions.append(b)
 }
 function finish(){
  if(!dialog.open)return;
  dialog.close();if(bit)solve(bit)
 }
 function pick(i){
  if(!tray)return;
  selection=i;stage=Number(i===2);draw()
 }
 function advance(){
  if(tray||!dialog.open)return;
  if(stage===(silver?3:1)){if(paper||phone||cup){stage=0;detail=false;draw()}return}
  stage++;detail=false;draw()
 }
 function draw(){
  viewer?.set(stage+(detail?2:0),selection);
  fallback.innerHTML=tile(stage&&silver?15:id);
  if(!stage&&bank)fallback.innerHTML='<b>Bea　→　Dan Rhodes<br>$1,800.00</b>';
  if(!stage&&spec.c===2)fallback.innerHTML='<b>Eve Rhodes</b>';
  if(stage&&bank)fallback.innerHTML='<b>✓　$1,800.00</b>';
  if(stage&&(paper||cup))fallback.innerHTML='<div class="paperback"></div>';
  if(fallback.firstElementChild.classList.contains('paperback'))fallback.firstElementChild.textContent=spec.note;
  actions.replaceChildren();
  if(tray){
   msg.textContent=t(stage?'The green key. Eve was right. Send Kit’s photo to Claire.|Зелёный. Ева запомнила цвет правильно. Покажем снимок Клэр.':selection>=0?'Eve said hers was green. Try another one.|Ева говорила про зелёный. Поищи ещё.':'Which key did Eve describe? Tap it in the tray.|Какой ключ описала Ева? Нажми на него в коробке.');
   if(stage)button(bit?'Keep the photo|Сохранить снимок':'Return|Вернуться',finish);
   else{
    const list=document.createElement('select');list.setAttribute('aria-label',t('Key colour|Цвет ключа'));
    list.add(new Option(t('Choose a colour|Выбрать цвет'),''));colors.forEach((v,i)=>list.add(new Option(t(v),i)));
    list.onchange=()=>{if(list.value!=='')pick(+list.value)};actions.append(list);
    fallback.firstElementChild.onclick=e=>{const r=e.currentTarget.getBoundingClientRect();pick(Math.min(3,Math.floor(4*(e.clientX-r.left)/r.width))+(e.clientY-r.top>r.height/2?4:0))}
   }
   return
  }
  if(bank||lock||silver){
   const lines=bank?['The deposit is scheduled for tonight. Swipe or tap to cancel.|Залог уйдёт Дэну сегодня вечером. Проведи по экрану или нажми кнопку отмены.','Cancelled. The money is still in Bea’s account.|Перевод отменён. Деньги остались у Беа.']:lock?['Eve is holding the door. Try Dan’s key.|Ева придерживает дверь. Попробуй ключ Дэна.','It won’t go in. The blade is too wide.|Не входит. Ключ слишком широкий.']:['Mrs Bell hands you a silver key.|Миссис Белл протягивает серебристый ключ.','It fits, but it won’t turn. Look at the handle.|Вошёл, но не поворачивается. А если за ручку?','Hold it up. Now try the key again.|Держи ручку приподнятой. Теперь попробуй ещё раз.','The bolt slid back. It works.|Щёлкнул засов. Открыто!'];
   msg.textContent=t(lines[stage]);
   if(stage===lines.length-1)button('Return to the conversation|К разговору',finish);
   else button(bank?'Cancel transfer|Отменить перевод':lock?'Try the key|Вставить ключ':['Insert key|Вставить ключ','Lift the handle|Приподнять ручку','Turn the key|Повернуть ключ'][stage],advance);
   return
  }
  msg.textContent=stage?spec.note:cup?t('There’s a note underneath. Slide the cup aside.|Под чашкой записка. Сдвинь чашку в сторону.'):spec.line;
  if(!stage)button(cup?'Move the cup|Сдвинуть чашку':phone?(spec.c===2?'Open photo|Открыть фото':'Read on|Читать дальше'):'Flip over|Перевернуть',advance);
  else button('Back to story|К разговору',finish);
  if(stage)button(cup?'Put it back|Вернуть чашку':phone?'First message|В начало чата':'Flip back|Перевернуть',advance,true);
  else if(paper&&viewer)button(detail?'Zoom out|Отдалить':'Closer|Приблизить',()=>{detail=!detail;draw()},true);
 }
 draw();
 mountProp(pane,frame,{...spec,still,t,onStep:advance,onPick:pick},v=>{viewer=v;if(v)draw()})
}
