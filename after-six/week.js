'use strict';
// Light and steam are located in the original plate's coordinate system.
function cityAir(shot){
 const cups=({'felix-coffee':[[30,79],[75,78]],cafe:[[45,81],[69,82]],supper:[[27,81],[72,79]],bagel:[[34,72]]})[shot]||[];
 const steam=cups.map(([x,y])=>`<i class="warmCup" style="left:${x}%;bottom:${100-y}%" aria-hidden="true"><i></i><i></i><i></i></i>`).join('');
 const lights=shot==='show'?[[3.6,8],[9.6,10],[17.6,17.7],[25.1,22.1],[33.6,25.1],[41.8,25.3],[47,23.7],[51,21],[54.2,26.8],[59.1,31.7],[63.7,34.8],[68.2,36.1]]:[];
 return steam+lights.map(([x,y],i)=>`<i class="fairy" aria-hidden="true" style="left:${x}%;top:${y}%;animation-delay:-${i*.93}s"></i>`).join('')+
 (shot==='bagel'?'<i class="drizzle" aria-hidden="true"></i>':'')
}
function makeWeek({btn,link,icon,tr,both,chip,pic,src,avatar,crumb,name,wardrobePage,toast,sound,get,outfit,prepare,change,leave}){
 const days=['Понедельник','Вторник','Среда','Четверг'],hours=['08:10','11:30','16:25','19:00'];
 const areas=['Бруклин · Пекарня','Челси · Цветочная','Лоуэр-Ист-Сайд · Винтаж','Мидтаун · На крыше'];
 const keys=['bagel','market','shop','show'];
 const tips=['С утра льёт. В тренче Taxi можно дойти пешком и сэкономить $8 на такси.','Нужно развезти цветы. В кедах SoHo или Varsity успеешь ещё на один адрес и получишь $10.','Хозяйка винтажа даёт $10 за фото в её любимом стиле. Примерь Ivy или Noir.','Сегодня открытие. Предыдущие образы и фотографии останутся в альбоме.'];
 const tags=[['Последнее такси','Двойной эспрессо','До открытия'],['Пионы Лив','Пять минут до лета','Солнечная сторона'],['С чужого плеча','Зелёный шёлк','За кулисами']];
 const frames=[[[21,44],[34,71],[59,53]],[[16,52],[37,62],[78,50]],[[17,49],[42,47],[71,43]]];
 const friends=[2,1,0],shots=['bea','liv','zoe','kit','adrian','felix-shelf','terrace'];
 const invite=[
 'I’ll bring the girls. Bea’s already asking if the roof has a dress code.|Я соберу девчонок. Беа уже спрашивает, есть ли на крыше дресс-код.',
 'Give me twenty minutes. I need to borrow a keyboard. Does the elevator work?|Дай мне двадцать минут. Надо одолжить синтезатор. Лифт работает?',
 'Can I come early? I’m good with a ladder. Less good at small talk.|Можно я приду пораньше? Со стремянкой я управляюсь лучше, чем со светскими беседами.',
 'I’ve closed the shop. Do you still want the little red notebook for people to sign?|Я закрыл магазин. Захватить тот красный блокнот? Пусть гости в нём распишутся.'
 ];
 const finale=[
 'Liv sets her phone on a flowerpot. In the first picture we’re all blinking. We keep it anyway.|Лив ставит телефон на горшок с цветами. На первом снимке все моргнули. Его и оставляем.',
 'Kit plays the first four notes of my ringtone. I actually reach for my bag. He nearly falls off the stool laughing.|Кит играет первые четыре ноты моего рингтона. Я лезу в сумку. Он от смеха чуть не падает с табурета.',
 'Adrian puts Tuesday’s print on his wish list. “For my kitchen,” he says. We spend an hour arguing about frames.|Эдриан хочет вторничный снимок себе на кухню. Целый час спорим, какая рама лучше.',
 'Felix has written on the last page. “Breakfast tomorrow? I’ll pick you up at eight.” I write “Nine” and hand it back.|На последней странице Феликс написал «Завтра на завтрак? Заеду в восемь». Пишу «В девять» и отдаю блокнот.'
 ];
 const initial=()=>({step:'brief',day:0,look:4,beauty:{lip:0,eye:0,scent:0},money:30,looks:[],prints:[],choices:[],bouquet:[0,0,0],aim:1,guest:6,hero:0});
 let w,confirming=false,help=false;
 const cost=75;
 const cash=()=>'$'+w.money;
 function open(){
  w=get().week??=initial();confirming=help=false;
  w.options=false;if(w.step==='dress')prepare(w);
  change()
 }
 function go(step){
  w.step=step;help=false;w.error='';
  if(step==='dress')prepare(w);
  change()
 }
 function bonus(d){
  const n=w.looks[d];
  return [n===4?0:-8,[1,5].includes(n)?10:0,[7,3].includes(n)?10:0,0][d]
 }
 function log(d){
  const n=bonus(d);
  return [n?'Пришлось ловить такси под дождём. До пекарни вышло $8.':'Тренч выдержал ливень. Сэкономила $8 на такси.',n?'В кедах я успела отнести два букета до смены. Чаевых на $10.':'До обеда успела на один адрес.',n?'Хозяйка заметила тебя с порога. Снимок для её блога принёс $10.':'Хозяйка узнала сумку из своей первой коллекции.',[
   'Беа принесла помаду в тон твоему красному платью.','Лив в таких же кедах. Зои тут же снимает вас для сторис.','В кармане джинсов нашлась прищепка для снимков.','С крыши дует. Хорошо, что на тебе куртка.','В жёлтом плаще ты видна даже с соседней крыши.','Подруга просит одолжить бомбер на выходные.','На закате атлас кажется почти чёрным. Зои просит встать поближе к лампочкам.','Беа села рядом и греет руки о рукав твоего свитера.'
  ][d===3?w.looks[3]:0]][d]
 }
 const titles=['Два кофе и одна коробка','Записка без подписи','Второй ценник','Вечер на крыше'];
 const subject=[
 'Bea’s moving today. I promised to carry the boxes. The bakery owner offers me $45 to shoot the new menu this morning. The van comes in ten minutes.|У Беа переезд. Я обещала помочь с коробками. Хозяин пекарни предлагает $45 за съёмку нового меню прямо сейчас. До приезда фургона десять минут.',
 'Liv has a wedding order due at noon. Then her ex walks in. He wants flowers for his new girlfriend. He’s picked the same ones he used to send Liv.|У Лив к полудню свадебный заказ. А тут её бывший заходит за цветами для новой девушки. Выбрал те же, что дарил Лив.',
 'Zoe’s got a job interview in an hour. She’s spilled coffee down her shirt. The shop owner will pay me $30 to photograph coats if I can stay until closing.|У Зои через час собеседование. Она облила рубашку кофе. Хозяйка заплатит мне $30 за съёмку пальто, если останусь до закрытия.'
 ];
 const options=[
 ['I’ll go with Bea. The menu can wait.|Поеду с Беа. Меню подождёт.','Take the job and call Bea now. · +$45|Взяться за съёмку и позвонить Беа. · +$45'],
 ['Take over the counter. Let Liv go for a walk.|Подменить Лив за прилавком. Пусть прогуляется.','Make the paid delivery across town. · +$20|Отвезти заказ на другой конец города. · +$20'],
 ['Go to the interview with Zoe. She needs a rehearsal.|Поехать с Зои. По дороге отрепетируем интервью.','Stay for the catalogue shoot. · +$30|Остаться на съёмку каталога. · +$30']
 ];
 const replies=[
  ['You labelled a box “miscellaneous”. Mara, it’s a toaster. I can literally see it through the hole.|Мар, ты написала на коробке «Разное». Там тостер. Я его через дырку вижу.',
  'Okay. I’ll ask my brother. But I’m saving the box of cookbooks for you. The elevator’s broken, by the way.|Ладно. Попрошу брата. Но коробку с кулинарными книгами оставлю тебе. Лифт, кстати, сломан.'],
  ['Did he ask about me? Actually, forget it. Let me have five minutes where I don’t know.|Он обо мне спрашивал? Хотя стой. Дай мне ещё пять минут побыть в неведении.',
  'He tried to use my family discount. I charged him for the ribbon, too.|Он ещё спросил, действует ли скидка для близких. Я ему и ленту в счёт включила.'],
  ['Ask me where I see myself in five years. And if I say “in bed”, step on my foot.|Спроси, кем я вижу себя через пять лет. Если отвечу «выспавшейся», наступи мне на ногу.',
  'Do me a favour. If you see my old boss in there, tell her I moved to Paris.|У меня просьба. Если увидишь там мою бывшую начальницу, скажи, что я переехала в Париж.']
 ];
 const returns=[
 ['Беа первой пришла на крышу. Несёт коробку с надписью «Разное». Внутри пирог.','Беа всё-таки приехала. С собой у неё коробка книг с надписью «Маре».'],
 ['Лив закрыла магазин пораньше и сплела гирлянду для перил.','Курьер привёз от Лив букет. На ленте написано «Скидок больше нет».'],
 ['Зои прошла собеседование и привела на выставку нового арт-директора.','Зои прислала голосовое из такси. Её позвали на второй тур.']
 ];
 function image(d,n,cls=''){
  const [x,y]=frames[d][n];
  return `<span class="print ${cls}"><img src="${src('retro-day-'+keys[d])}" alt="${tags[d][n]}" style="left:${50-x*3.3}%;top:${50-y*1.86}%"></span>`
 }
 function landscape(d,content=''){
  const k=keys[d];
  return `<div class="dayPlate">${pic('retro-day-'+k,'',areas[d])}${cityAir(k)}${content}</div>`
 }
 function installation(){
  const triptych=w.prints.map((n,d)=>image(d,n,'clip pic'+d+(d===w.hero?' featured':''))).join('');
  if(w.step==='end'&&w.format==='Project'){
   const slides=[0,1,2].map(j=>{const d=(w.hero+j)%3;return image(d,w.prints[d],'slide13 slide'+j)}).join('');
   return landscape(3,'<div class="project13">'+slides+'</div>')
  }
  return landscape(3,triptych+(w.format==='Small'?'<div class="postcards13">'+image(w.hero,w.prints[w.hero])+'</div>':w.format==='Sponsor'?'<div class="sponsor13">BROOKLYN BAGELS</div>':''))
 }
 function shot(id,line,controls){
  const key=id===6?'terrace':id===5?'felix-shelf':id===4?'adrian':id===3?'kit':shots[2-id];
  return `<section class="book conversation"><div class="screen panorama take-${key}${id===6?' ensemble':''}" data-speaker="${id===6?0:id}"><div class="view">${pic('retro-'+key,'room',name(id))}${cityAir(key)}<i class="glow"></i></div>${btn('focusShot',icon('zoom')+'Крупнее','zoomShot','aria-pressed="false"')}</div>
   <div class="paper"><div class="who">${avatar(id===6?0:id)}<h2>${name(id===6?0:id)}</h2></div><p class="talk">${both(line)}</p><div class="tools">${chip()}${btn('wkSave',icon('star')+(get().saved.includes(line)?'В дневнике':'Сохранить фразу'),'soft')}</div><div class="decisions">${controls}</div></div></section>`
 }
 function layout(art,title,body,place=areas[w.day]){
  return `<section class="book daily"><div class="dayArt">${art}</div><div class="paper">${crumb(place,title)}${body}</div></section>`
 }
 const p=t=>'<p class="dayText">'+both(t)+'</p>';
 function pick(a,vals){return vals.map((v,i)=>btn(a+i,'<span>'+both(v)+'</span>'+icon('arrow'),'choice')).join('')}
 const controls=()=>`<div class="tools">${chip()}${btn('wkHelp',help?'Скрыть подсказку':'Подсказка','soft')}</div>`;
 function viewfinder(d){
  return landscape(d,frames[d].map(([x,y],n)=>btn('wkAim'+n,''+(n+1),'focal'+(w.aim===n?' chosen':''),`style="left:${x}%;top:${y}%" aria-label="${tags[d][n]}" aria-pressed="${w.aim===n}"`)).join(''))
 }
 function flowerTray(){
  return ['Пионы','Ромашки','Тюльпаны'].map((v,i)=>`<div><b>${v}</b><div>${btn('wkSub'+i,'−','',`aria-label="Убрать · ${v}"`)}<strong>${w.bouquet[i]}</strong>${btn('wkAdd'+i,'+','',`aria-label="Добавить · ${v}"`)}</div></div>`).join('')
 }
 function bunch(){
  let count=0;
  return '<div class="bunch">'+w.bouquet.map((n,i)=>Array.from({length:n},()=>`<i class="stem bloom${i}" style="--r:${[0,-24,24,-47,47,-12,12][count++]}deg"><b></b></i>`).join('')).join('')+'</div>'
 }
 function album(){
  return '<div class="contacts13">'+w.prints.map((n,d)=>`<div>${image(d,n)}<b>${tags[d][n]}</b><small>${wardrobe[w.looks[d]].split(' · ')[0]}</small></div>`).join('')+'</div>'
 }
 function err(){return w.error?'<p role="status" class="tip">'+w.error+'</p>':''}
 function comment(){return w.step==='reply'?replies[w.day][w.choices[w.day]]:invite[w.guest===6?0:w.guest-2]}
 function report(){
  return w.money>=cost?'У тебя '+cash()+'. На три больших отпечатка хватает.':w.choices[0]===0?'У тебя '+cash()+'. Печать стоит $75. Беа может одолжить проектор бесплатно.':'У тебя '+cash()+'. Печать стоит $75. Хозяин пекарни готов покрыть разницу за логотип на афише.'
 }

 function body(){
  const d=w.day,previous=w.choices;
  switch(w.step){
   case 'brief':return layout(landscape(3),'До четверга',
    p('I’m Mara. My first solo show opens on Thursday. Three empty spots on a rooftop in Midtown, and I’ve got thirty dollars. Printing the photos will cost seventy-five.|Я Мара, фотограф. В четверг на крыше в Мидтауне открывается моя первая персональная выставка. Мне нужны три кадра и $75 на печать. В кармане пока $30.')+
    '<p class="tip">С понедельника по среду снимай по одному кадру в день. Решай, когда брать подработку, а когда помогать подругам. В четверг откроешь выставку. На прохождение «Мисс Четверг» это не повлияет.</p>'+chip()+link('wkStart','Собраться в пекарню'),'Новая глава · Нью-Йорк')
   case 'dress':return wardrobePage(days[d]+' · '+areas[d].split(' · ')[1],tips[d]);
   case 'street':{
    const late=d===3;
    return layout(`<div class="dayPlate commute">${pic(late?'night':'city','avenue')}<div class="walker"><div class="feet" style="background-image:url(${src('retro-walk'+w.look)})"></div>${pic('retro-look'+w.look,'stand',wardrobe[w.look])}</div></div>`,
     titles[d],'<p class="tip">'+log(d)+'</p>'+p([
      'Bea’s already downstairs with six boxes and no umbrella. She points at the bakery. “Please tell me they’re open.”|Беа уже у подъезда. Шесть коробок, ни одного зонтика. Кивает на пекарню. «Скажи, что они уже открыты».',
      previous[0]===0?'Bea texts me a photo of her new kitchen. She’s eating cereal out of a measuring cup.|Беа прислала фото новой кухни. Ест хлопья из мерного стакана.':'There’s a box of cookbooks at my door. Bea wasn’t kidding.|У двери стоит коробка кулинарных книг. Беа не шутила.',
      previous[1]===0?'Liv calls. She’s deleted his number. Then she asks if I still have it.|Звонит Лив. Она удалила его номер. Через минуту спрашивает, остался ли он у меня.':'Liv sends me a screenshot. Her ex wants his family discount back.|Лив прислала скриншот. Бывший просит вернуть скидку.',
      previous[2]===0?'Zoe got the job. She calls me from the elevator, whispering, “I’m going to have my own desk.”|Зои взяли. Звонит из лифта и шепчет «У меня будет свой стол».':'Zoe has a second interview tomorrow. She wants to borrow my lucky earrings.|У Зои завтра второй тур. Просит одолжить мои счастливые серьги.'
     ][d])+chip()+link('wkArrive',['Зайти в пекарню','Зайти к Лив','Найти Зои в магазине','Подняться на крышу'][d]))
   }
   case 'flowers':return layout(landscape(1,bunch()),'Собери свадебный букет',
    p('Seven flowers in all. Twice as many daisies as peonies. One fewer tulip than peonies. No substitutions, please. — June|Всего семь цветов. Ромашек вдвое больше, чем пионов. Тюльпанов на один меньше, чем пионов. Просьба ничего не заменять. Джун')+
    `<div class="flowerTray">${flowerTray()}</div><small>В букете · ${w.bouquet.reduce((a,b)=>a+b)} из 7</small>`+err()+controls()+(help?'<p class="tip">Мысленно добавь один тюльпан. Получится 8 цветов. Сколько групп из одного пиона, двух ромашек и одного тюльпана в них поместится?</p>':'')+link('wkWrap','Перевязать букет'))
   case 'till':return layout(landscape(2),'Проверь чек Зои',
    p('The blouse is $50. The scarf is $20. The sign says “Half off the cheaper item, then 10% off the pair.” The cashier asks for $63. Is that right?|Блузка стоит $50, шарф $20. На ценнике «Скидка 50% на вещь подешевле, затем 10% на обе вещи вместе». Кассир просит $63. Сходится?')+
    `<div class="sumRow">${[45,54,60,63].map(v=>btn('wkSum'+v,'$'+v)).join('')}</div>`+err()+controls()+(help?'<p class="tip">Сначала раздели цену шарфа пополам. Прибавь цену блузки и вычти десятую часть суммы.</p>':''))
   case 'camera':return layout(viewfinder(d),'Кадр '+(d+1)+' из 3',
    '<p class="dayText">Нажми на номер в кадре. Выбранный фрагмент попадёт на выставку.</p>'+
    `<div class="proof13">${image(d,w.aim)}<span>0${d+1} / 03<b>${tags[d][w.aim]}</b></span></div>`+link('wkShoot','Сделать снимок'))
   case 'photo':return layout(landscape(d,'<div class="expose">'+image(d,w.prints[d])+'</div>'),tags[d][w.prints[d]],
    p(subject[d])+chip()+pick('wkChoice',options[d])+btn('wkAgain','Переснять кадр','soft'))
   case 'reply':return shot(friends[d],comment(),link('wkNext',d===2?'Подготовить выставку':'Дальше · '+days[d+1]))
   case 'plan':{
    const buttons=w.money>=cost?link('wkPay','Напечатать серию · −$75'):
     (w.choices[0]===0?link('wkProject','Взять проектор Беа'):link('wkSponsor','Принять помощь пекарни'));
    return layout(landscape(3),'Как покажем серию?',album()+'<p class="dayText">'+report()+'</p>'+buttons+btn('wkSmall','Сделать миниатюры на почтовых карточках · −$15','choice'),'Среда · После закрытия')
   }
   case 'hang':return layout(installation(),'Что поставить на афишу?', '<p class="dayText">Выбери один снимок. Его увидят гости в приглашении.</p><div class="contacts13">'+w.prints.map((n,j)=>btn('wkHero'+j,image(j,n)+'<b>'+tags[j][n]+'</b>',w.hero===j?'on':'','aria-pressed="'+(w.hero===j)+'"')).join('')+'</div>'+link('wkPost','Разослать приглашения'))
   case 'invite':return layout(installation(),'Кому оставить место рядом?',p('There’s half an hour before the doors open. Who do I want up here with me?|До открытия полчаса. С кем я хочу провести эти полчаса?')+chip()+[6,3,4,5].map(i=>btn('wkInvite'+i,avatar(i===6?0:i)+(i===6?'Позвать девчонок':name(i))+icon('arrow'),'choice guest13')).join(''))
   case 'yes':return shot(w.guest,comment(),link('wkEnd','Впустить гостей'))
   case 'end':return layout(installation(),'«'+tags[w.hero][w.prints[w.hero]]+'»',
     '<p class="tip">'+({Pay:'Три больших отпечатка висят на крыше. Первый покупатель просит подписать тот, что на афише.',Small:'Гости подписывают друг другу твои открытки. К концу вечера в коробке осталась одна. Ты отправишь её себе.',Project:'Ветер надувает простыню, и снимки плывут, как в кино. Беа придерживает край обеими руками.',Sponsor:'На афише логотип пекарни. Хозяин принёс бублики, а завтра повесит главный кадр у кассы.'})[w.format]+'</p>'+
      p(finale[w.guest===6?0:w.guest-2])+chip()+
      '<details class="epilogues"><summary>Подруги и мои образы за 4 дня</summary>'+previous.map((n,j)=>'<p>'+returns[j][n]+'</p>').join('')+
      '<div class="outfitRoll">'+w.looks.map((n,j)=>'<div>'+pic('retro-look'+n,'',wardrobe[n])+['Пн','Вт','Ср','Чт'][j]+' · '+wardrobe[n].split(' · ')[0]+'</div>').join('')+'</div></details>'+
      link('wkHome','На обложку')+(confirming?btn('wkReset','Сбросить только «До четверга» и начать заново','choice')+btn('wkCancel','Отмена','soft'):btn('wkRestart','Прожить эту неделю иначе','soft')),'Четверг · 20:30 · Выставка открыта')
  }
 }
 function render(){
  const s=get();
  return `<header class="weekHead">${btn('wkHome',icon('back'),'square','aria-label="На обложку"')}<div><em>${days[w.day]}</em><small>${w.step==='end'?'20:30':w.step==='plan'?'21:30':w.step==='invite'||w.step==='yes'?'20:00':w.step==='reply'?['09:45','12:15','17:30'][w.day]:hours[w.day]} · ${cash()} · ${w.prints.length}/3 фото</small></div><div class="quick">${btn('lang',s.lang.toUpperCase(),'soft','aria-label="Сменить язык"')}${btn('wkOptions',icon('menu'),'square','aria-label="Настройки"')}</div></header>`+
   (w.options?`<div class="weekOptions">${btn('still','Анимация · '+(s.still?'выкл':'вкл'))}${btn('mute','Звуки · '+(s.mute?'выкл':'вкл'))}${btn('wkOptions','Закрыть')}</div>`:'')+body()
 }
 function handle(a){
  const n=Number(a.slice(-1)),d=w.day;
  if(a==='wear'){
   [w.look,w.beauty]=outfit();w.looks[d]=w.look;w.money+=bonus(d);go('street');return true
  }
  if(!a.startsWith('wk'))return false;
  if(a==='wkHome')leave();
  else if(a==='wkOptions'){w.options=!w.options;change(false)}
  else if(a==='wkStart')go('dress');
  else if(a==='wkArrive')go(['camera','flowers','till','hang'][d]);
  else if(a==='wkHelp'){help=!help;change(false)}
  else if(a.startsWith('wkSub')||a.startsWith('wkAdd')){
   const amount=a.startsWith('wkAdd')?1:-1;
   if(amount>0&&w.bouquet.reduce((x,y)=>x+y)>=7)toast('Сначала убери один цветок кнопкой «−»');
   else {w.bouquet[n]=Math.max(0,w.bouquet[n]+amount);w.error='';change(false)}
  }
  else if(a==='wkWrap'){
   if(w.bouquet.join()==='2,4,1'){sound('go');go('camera');toast('Лив подписала карточку. Заказ готов.')}
   else {w.error='Проверь пропорции. На каждый пион нужны две ромашки.';change(false)}
  }
  else if(a.startsWith('wkSum')){
   if(a==='wkSum54'){sound('go');go('camera');toast('Зои сэкономила $9.')}
   else{w.error=a==='wkSum60'?'Осталось применить скидку на обе вещи.':'Проверь, к какой вещи относится первая скидка.';change(false)}
  }
  else if(a.startsWith('wkAim')){w.aim=n;change(false)}
  else if(a==='wkShoot'){w.prints[d]=w.aim;sound('shutter');go('photo')}
  else if(a==='wkAgain'){w.prints.length=d;go('camera')}
  else if(a.startsWith('wkChoice')){w.choices[d]=n;w.money+=n?[45,20,30][d]:0;go('reply')}
  else if(a==='wkSave'){const t=comment();if(!get().saved.includes(t))get().saved.push(t);toast('Сохранено в дневнике Мары');change(false)}
  else if(a==='wkNext'){
   if(d===2)go('plan');
   else{w.day++;w.aim=1;w.look=[4,5,7][w.day];go('dress')}
  }
  else if(['wkPay','wkSmall','wkProject','wkSponsor'].includes(a)){
   w.format=a.slice(2);w.money-=a==='wkPay'?cost:a==='wkSmall'?15:0;w.day=3;w.look=6;go('dress')
  }
  else if(a.startsWith('wkHero')){w.hero=n;change(false)}
  else if(a==='wkPost'){sound('sms');go('invite')}
  else if(a.startsWith('wkInvite')){w.guest=n;sound('sms');go('yes')}
  else if(a==='wkEnd'){sound('end');go('end')}
  else if(a==='wkRestart'||a==='wkCancel'){confirming=!confirming;change(false)}
  else if(a==='wkReset'){get().week=initial();open()}
  return true
 }
 return {open,render,handle}
}

