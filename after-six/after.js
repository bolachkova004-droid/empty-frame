(()=>{
'use strict';
const $=q=>document.querySelector(q),app=$('#stage'),panel=$('#panel'),key='iris.aftersix.1';
let inWeek=false;
const fresh=()=>({page:'opening',started:false,phase:0,i:0,x:0.16,look:0,flags:{},contacts:{},unread:[],leads:[],saved:[],history:[],lang:'en',memo:[],meet:6,partner:6,code:'',help:0,mute:false,still:matchMedia('(prefers-reduced-motion: reduce)').matches});
let s=fresh(),cover=true,overlay='',draft=0,friend=null,trans=false,clock,tg,ctx,raf,prevTime=0,dest=null,dir=0,heading=1,dist=0,walking=false,door=null,token=null,stored=true;
try{Object.assign(s,JSON.parse(localStorage.getItem(key)||'{}'))}catch{stored=false}
// Old chat exports described the previous case. Keep the player's reply selection.
if(s.contacts[2]?.[0]?.[1]?.includes('Have you seen what’s on the billboard?')||s.contacts[2]?.[0]?.[1]?.includes("can you call me?"))s.contacts[2][0][1]=beaTexts[0];
if(s.contacts[4])for(const message of s.contacts[4])if(message[1].startsWith('The archive code'))message[1]=clues[4];
if(s.contacts[2]?.[0]?.[1]?.includes("green-and-pink")){
 const previous=s.flags.text2==='warm'?1:2;
 s.contacts[2][0][1]=beaTexts[0];
 s.contacts[2].forEach((row,i,thread)=>{
  if(row[0]===6){row[1]=beaTexts[previous][0];if(thread[i+1])thread[i+1][1]=beaTexts[previous][1]}
 })
}
const defaultBeauty = {lip:0, eye:0, scent:0};
let beautyDraft = {...defaultBeauty};
let closetTab = 'outfit';
function startDressing(){
 draft=s.look;
 beautyDraft={...defaultBeauty,...s.beauty};
 closetTab='outfit';
}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{stored=false}};
const tr=t=>t?.split('|')[s.lang==='ru'?1:0]||t?.split('|')[0]||'';
const modernArt={cover:'retro-cover',laptop:'bryant',home:'bryant'};
const name=i=>(s.lang==='ru'?namesRu:names)[i],src=k=>'art/'+(modernArt[k]||k)+'.webp';
const pic=(k,c='',alt='')=>`<img draggable="false" alt="${alt}" src="${src(k)}" class="${c}">`;
const both=t=>`${tr(t)}${trans&&s.lang!=='ru'&&t?.includes('|')?'<span class="ru">'+t.split('|')[1]+'</span>':''}`;
const symbols={
 zoom:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M6 10h8M10 6v8',
 phone:'M7 6h10v13H7z M9 6V3h6v3 M7 9h10M10 15h4M8 19v2h8v-2',
 notes:'M6 3h13v18H6z M3 6h5M3 10h5M3 14h5M3 18h5M11 8h5M11 12h5',
 coat:'M10 5a2 2 0 1 1 3 2q-1 1-1 3L2 17v2h20v-2l-10-7',
 menu:'M3 6h18M3 12h18M3 18h18',
 star:'m12 2 2.8 6.5 7.2.9-5.3 4.8 1.5 7-6.2-3.6-6.2 3.6 1.5-7L2 9.4l7.2-.9z',
 arrow:'M3 12h17m-6-6 6 6-6 6',back:'M21 12H4m6-6-6 6 6 6',
 close:'M5 5l14 14M19 5 5 19',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 sound:'M3 9h4l5-5v16l-5-5H3z M16 9q3 3 0 6M19 5q6 7 0 14',
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${symbols[k]}"/></svg>`;
const btn=(a,t,c='',extra='')=>`<button data-a="${a}" class="${c}" ${extra}>${t}</button>`;
const link=(a,t)=>btn(a,t+icon('arrow'),'primary');
const avatar=i=>`<i class="avatar ${i===6?'mara':i===5?'felixFace':''}" style="background-image:url(${src('retro-face'+i)})"></i>`;
const crumb=(title,desc='')=>`<div class="eyebrow">${title}</div>${desc?'<h2>'+desc+'</h2>':''}`;
const chip=()=>s.lang==='en'?btn('tr',trans?'Скрыть перевод':'Перевод','soft'):'';
const gamelinks=()=>'<div class="links"><a href="../">The Empty Frame</a><i>◆</i><a href="../../frostwood-k7q2/">Frostwood</a></div>';
const where={fifth:'Пятая авеню · Midtown',laptop:'Квартира Мары · Bryant Park',cafe:'Кафе · West Village',flowers:'Мастерская Лив',books:'Книжный Феликса',jazz:'Джаз-клуб',hotel:'Отель · Park Avenue',sofa:'Вечер дома',stadium:'Бейсбольный стадион',roof:'Терраса отеля',party:'Вечеринка на крыше',bridge:'Ист-Ривер'};
const quote='“He calls me baby. His doorman calls me Miss Thursday.”|«Он зовёт меня малышкой. А его швейцар — Мисс Четверг».';
function arcs(){
 const f=s.flags;
 const tasks=[
  [['Open the archive.|Открыть архив',s.phase>=5],['Show Bea the files.|Показать файлы Беа',f.zoe==='tell'],['Choose a new campaign.|Решить, что делать с рекламой',!!f.work]],
  [['Find the original chat.|Найти сообщение',!!f.bea],['Reply about the apartment.|Ответить насчёт квартиры',!!f.door],['Get a writing credit.|Подписать новый текст',f.work==='share']],
  [['Check the photo.|Проверить фото',s.phase>=5],['Tell Bea tonight.|Поговорить с Беа вечером',f.zoe==='tell'],['Contact the hotel.|Связаться с отелем',!!f.door]],
  [['Send a payment request.|Написать об оплате',!!f.liv],['Ask for a deposit.|Попросить аванс',f.liv==='deposit'],['Check the account.|Проверить счёт',s.phase>=8&&!!f.liv]]
 ];
 return heroines.map((h,i)=>({h,steps:tasks[i],n:tasks[i].filter(x=>x[1]).length,done:tasks[i].every(x=>x[1])}))
}
const resolvedCount=()=>arcs().filter(a=>a.done).length;
function arcCards(compact=false){
 return `<div class="arcs ${compact?'compact':''}">${arcs().map(({h,steps,n,done})=>`<article class="arc ${done?'won':''}">${avatar(h.id)}<div><div class="arcname"><b>${tr(h.name)}</b><em>${tr(h.role)}</em><span>${n}/3</span></div><p>${tr(h.want)}</p>${compact?'':`<small>${tr(h.need)}</small><ul>${steps.map(([t,ok])=>`<li class="${ok?'ok':''}">${ok?'✓':'◇'} ${tr(t)}</li>`).join('')}</ul>`}</div></article>`).join('')}</div>`
}
function impact(k,v){
 const note={liv:'Сообщение отправлено в отель',door:'Беа ответила на сообщение',work:v==='share'?'Предложение отправлено от имени Мары и Беа':v==='walk'?'Заказ отклонён':'Фото отправлено без подписи'};
 if(note[k])toast(note[k])
}
function toast(t){
 const el=$('#toast');clearTimeout(clock);el.textContent=t;el.hidden=false;clock=setTimeout(()=>el.hidden=true,2900)
}
function sound(type){
 if(s.mute||document.hidden)return;
 try{
 ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();
 const notes=({shutter:[149,91],sms:[659,988,831],tap:[360],go:[330,415,494],end:[220,330,415,494,659],step:[102],wrong:[175,130]})[type];
 notes?.forEach((f,i)=>{
 const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*.095;
 osc.type=type==='step'?'triangle':'sine';osc.frequency.value=f;
 const dur=type==='shutter'?.048:type==='tap'?.07:type==='step'?.085:.53;
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(type==='step'?.09:.046,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+dur+.02)
 })}catch{}
}
function notify(i,t,quiet=false){
 (s.contacts[i]??=[]).push([i,t,s.phase]);
 if(!s.unread.includes(i))s.unread.push(i);
 if(!quiet){toast('Новое сообщение · '+namesRu[i]);sound('sms')}
}
function goal(){
 const m=s.meet;
 if(s.page==='intro')return 'Договориться о встрече с Беа и Зои';
 if(s.page==='inspect')return 'Выяснить, кто снимал экран';
 if(s.page==='invites')return 'Выбрать, с кем провести вечер';
 if(s.page==='truth')return 'Решить, как рассказать Беа о снимке';
 if(s.page==='night')return 'Отправить доказательства Эдриану';
 if(s.page==='column')return 'Решить, что делать с рекламой';
 if(s.page==='party')return 'Выбрать, с кем встретить утро';
 return ['Узнать, откуда в рекламе слова Беа','В кафе выяснить, кто видел текст Беа','Забрать у Лив список участников в цветочной','Узнать время съёмки · '+s.leads.length+' из 3','Вместе с подругами найти снимок на ноутбуке','Встретиться в кафе перед матчем',m===6?'Вечер в кафе с подругами':'Встретиться · '+namesRu[m]+' · '+locations[manPlace[m]],'Дома решить, что отправить отелю','На крыше узнать, что покажут в такси','Дочитать историю'][s.phase]
}
function targets(){
 return s.phase===3?[5,3,4].filter(i=>!s.leads.includes(i)).map(i=>manPlace[i]):[[0],[1],[2],[],[0],[1],[manPlace[s.meet]],[0],[5],[]][s.phase]
}
function sceneName(){
 const p=s.page.replace(/2$/,'');
 return ({opening:'Вступление',intro:'Звонок Беа',dress:'Гардероб',street:'Манхэттен',cafe:'Кафе',pov:'Подруги',side:'История подруги',flowers:'Цветочная',kit:'Джаз-клуб',felix:'Книжный',adrian:'Отель',sofa:'У Мары',pin:'Архив',inspect:'Снимок',truth:'Разгадка',night:'Ночной разговор',stadium:'Матч',invites:'Приглашения',date:'Вечер',afterdate:'Вечер',column:'Решение',roof:'Терраса',party:'Вечеринка',finale:'Рассвет',credits:'Финал'})[p]||'История';
}
function guidance(){
 const p=s.page;
 const list={
  opening:['Открой вчерашнюю переписку и найди фразу с рекламы.','Проверь, что Мара отправила Зои до сообщения Беа.','Ответь Беа. В разговоре ты сможешь выбрать первую реплику.'][s.i],
  intro:s.i===0?'Выбери, что ответить Беа. От этого зависит её реакция.':'Закончи разговор с Беа. Затем открой гардероб для встречи в кафе.',
  street:'Золотая кнопка ведёт к следующей сцене. Мара сама дойдёт и войдёт. На карте можно сразу взять такси.',
  dress:'Нажми на наряд, чтобы примерить. Когда будешь готова, нажми «Надеть и выйти». Макияж по желанию.',
  pov:'Можно сыграть короткий эпизод за одну из подруг или остаться с Марой. Дальше все идут в цветочную.',
  side:'Прочитай записи, выбери ответ на вопрос и прими решение за подругу. Затем вернись к Маре.',
  pin:'Сопоставь три подсказки, набери четыре цифры времени на камере и нажми «Найти кадр».',
  inspect:'Рассмотри снимок и выбери деталь, которая выдаёт фотографа.',
  invites:'Открой сообщение и прими приглашение или проведи вечер с подругами. Стрелка в чате вернёт тебя к списку.',
  credits:'Здесь можно прочитать, что стало с героями, и выбрать другой финал.'
 };
 return (list[p]||'Читай реплики по порядку. Когда появится несколько ответов, выбери один. Игра запомнит твой выбор.');
}
function guide(){
 return `${crumb('Сейчас · '+sceneName(),'Что делать дальше?')}
 <p class="tip">${guidance()}</p>
 ${s.page==='street'?'<p>'+goal()+'</p>':''}
 <p>Золотая кнопка продолжает историю. Бирюзовые варианты с цифрами означают, что выбор за тобой.</p>
 <p>В английской версии нажми «Перевод» рядом с текстом. Звёздочка сохраняет реплику в дневнике.</p>
 <p>Уведомления о сообщениях можно открыть позже. Чтобы вернуться к сцене, закрой чат крестиком.</p>
 ${link('exit','Вернуться к игре')}`
}
function header(){
 return `<header>${btn('menu',icon('menu'),'square','aria-label="Меню"')}<div><em>${sceneName()}</em><small> ${s.page==='opening'?openingTimes[s.i]:s.page==='intro'?'Пт · 18:03':['pov','side'].includes(s.page)?'Пт · 18:20':s.page==='night'?'Сб · 02:00':s.page==='party'?'Вс · 23:50':s.page==='finale'?'Пн · 06:10':times[s.phase]}</small></div><div class="quick">${btn('lang',s.lang==='ru'?'RU':'EN','soft','aria-label="Сменить язык"')}${btn('guide','?','soft','aria-label="Что делать дальше?"')}</div></header>`
}
function footer(){
 if(['side','pov','opening','dress','invites','credits'].includes(s.page))return '';
 return `<nav>${btn('inbox',icon('phone')+'Сообщения'+(s.unread.length?'<b>'+s.unread.length+'</b>':''))}${btn('closet',icon('coat')+'Гардероб')}${btn('notes',icon('notes')+'Дневник')}</nav>`
}
const weekdays=['Понедельник','Вторник','Среда','Четверг'];
function clubLink(){
 return '<a class="weekLink" style="align-items:center;text-decoration:none;background:linear-gradient(115deg,#702a3b,#361a26)" href="friends.html?v=club23">'+icon('star')+'<span>Между нами<small>Играть одной или с подругами · онлайн и рядом</small></span>'+icon('arrow')+'</a>'
}
function weekLink(){
 const w=s.week;
 return btn('week',icon('star')+'<span>До четверга<small>'+(w?(w.step==='end'?'Открыть мою выставку':'Продолжить · '+weekdays[w.day]):'Новая глава · 4 дня в Нью-Йорке')+'</small></span>'+icon('arrow'),'weekLink')
}
function title(){
 const resume=s.started&&s.page!=='credits';
 return `<section class="title"><div class="poster">${pic('cover','','Мара с фотоаппаратом и её подруги в Нью-Йорке')}<div class="stamp">IRIS SCHOOL <span>◆</span> NEW YORK</div><div class="mast">After <i>Six</i></div></div>
 <div class="intro">${crumb('Нью-Йорк　·　Интерактивная история')}
 <h1>Мисс Четверг</h1>
 <p>Ты — Мара, фотограф из Нью-Йорка. Сегодня в Сохо впервые покажут рекламу отеля с твоим снимком.</p>
 <p>Вместо поздравлений твоя лучшая подруга Беа присылает фото рекламы и одно короткое сообщение.</p>
 <div class="coverNote">${avatar(2)}<div><b>Беа</b> <small>18:01</small><p>Мар, ты им наш чат показала?</p></div></div>
 <div class="tabs" role="group" aria-label="Язык истории">${btn('en','English <small>+ перевод</small>',s.lang==='en'?'on':'','aria-pressed="'+(s.lang==='en')+'"')}${btn('ru','Русский',s.lang==='ru'?'on':'','aria-pressed="'+(s.lang==='ru')+'"')}</div>
 ${link('play',s.started?(resume?'Продолжить · '+sceneName():'Мой финал'):'Прочитать сообщение Беа')}
 ${clubLink()}${weekLink()}
 ${btn('people','Кто есть кто','castLink soft')}
 ${s.started?btn('recap','Прочитать начало без потери прогресса','soft'):''}
 </div></section>`
}
const openingTimes=['Пт · 18:01','Чт · 20:34','Пт · 18:02'];
let recapStep=0;
function photograph(type,read=tr){
 const monitor=type==='negative',ad=type==='billboard';
 return `<div class="exhibit ${type}">${pic(monitor?'negative':'taxi','',tr(monitor?'A camera reflected in the screen|Отражение фотоаппарата в экране':'A taxi outside the bookshop|Такси у книжного магазина'))}
 ${ad?'<div class="adcopy"><small>THE MERCER VALE HOTEL</small><strong>'+read(quote)+'</strong></div><div class="byline">AFTER SIX　 /　 '+read('Photo by Mara|Фото Мары')+'</div>':''}
 ${type==='approved'?'<div class="adcopy"><small>THE MERCER VALE HOTEL</small><strong>'+tr('“Thursday is mine.”|«Четверг принадлежит мне».')+'</strong></div><div class="byline">'+tr('Words by Bea　 /　 Photo by Mara|Текст Беа　 /　 Фото Мары')+'</div>':''}
 ${monitor?'<div class="teletext">'+tr(quote)+'</div><div class="byline">RAW　 /　 20:56　 /　 50 mm</div>':''}
 </div>`
}
function opening(recap=false){
 const step=recap?recapStep:s.i;
 const read=t=>trans&&s.lang==='en'?t.split('|')[1]||tr(t):tr(t);
 const texts=[
  ['Пятница · 18:01','That’s my photo|Это мой снимок',
   'I took the photo. Bea wrote the line above it.|Снимок мой. А шутка про швейцара?',
   'She sent that joke to our private chat last night.|Беа написала её вчера в нашем закрытом чате.',
   'Открыть чат подруг'],
  ['Накануне · Четверг','Miss Thursday|Мисс Четверг',
   'We all helped Bea move out of Dan’s place in May. Then she sent us this.|В мае мы помогли Беа съехать от Дэна. Вчера она призналась, что видится с ним.',
   'My friend Zoe made the ad. What did I send her?|Рекламу делала наша подруга Зои. Что я ей отправила?',
   'Открыть моё письмо'],
  ['Пятница · 18:02','The time on my email|Время отправки',
   'My email only had the photo. Bea wrote the joke 34 minutes later.|В письме только снимок. Беа написала шутку через 34 минуты.',
   'Bea’s calling. How do I get her to believe me?|Беа звонит. Как убедить её, что я не пересылала наш чат?',
   'Ответить на звонок Беа']
 ][step];
 const device=(group,body)=>phone(`<div class="phone-top">${avatar(2)}<strong>${group?tr('Girls|Девочки'):name(2)}</strong><small>${group?tr('Mara, Bea, Zoe, Liv|Мара, Беа, Зои, Лив'):tr('Best friend|Лучшая подруга')}</small></div><div class="thread">${body}</div>`,false,'18:01');
 const frame=step===0?device(false,`<time>${read('Today|Сегодня')} · 18:01</time>${photograph('billboard',read)}
 <p>${read('Mara, did you show them our chat?|Мар, ты им наш чат показала?')}</p>
 <p>${read('That’s my joke on a billboard. My sister just called.|Моя шутка на рекламном щите. Мне уже сестра позвонила.')}</p>`):
 step===1?device(true,`<time>${read('Yesterday|Вчера')} · 20:34</time><small>${name(2)}</small>
 <p>${read('Okay, I still go to Dan’s on Thursdays. To walk the dog.|Ладно, я всё ещё хожу к Дэну по четвергам. Собаку выгулять.')}</p>
 <p>${read('And sometimes I stay for dinner.|И иногда остаюсь на ужин.')}</p>
 <p class="match">${read(quote)}</p>
 <p>${read('Please don’t tell my sister. She carried my sofa down five flights of stairs.|Только сестре моей не говорите. Она мой диван с пятого этажа на себе тащила.')}</p>`):
 `<article class="mail"><div class="mailHead">${read('Sent mail|Отправленные')}<time>${read('Thursday|Четверг')} · 20:00</time></div>
 <div class="mailTo">${avatar(6)}<div><b>${name(6)} → ${name(0)}</b><small>Mercer Vale Hotel · After Six</small></div></div>
 <p>${read('Zoe, here’s the shot for tomorrow. The one with the red umbrella. — M|Зои, вот снимок на завтра. Тот, с красным зонтом. М.')}</p>
 ${photograph('original')}<small>IMG_0431.JPG　·　1 ${read('attachment|вложение')}</small></article>`;
 const finish=recap?(cover?'play':'exit'):'begin';
 return `<section class="book lead lead${step}"><div class="leadVisual">${frame}</div><div class="paper">
 <div class="leadBar"><span>${texts[0]}</span>${s.lang==='en'?btn('tr',trans?'Оригинал':'Перевод','soft'):''}</div>
 <h2>${read(texts[1])}</h2><p>${read(texts[2])} ${read(texts[3])}</p>
 ${step===2?'<div class="timeline"><span>20:00 · Письмо</span><b>→</b><span>20:34 · Шутка Беа</span></div>':''}
 <div class="leadButtons">${step?btn('previous',icon('back'),'square','aria-label="Назад"'):''}
 ${link(step<2?'forward':finish,step===2&&recap?(cover?'Продолжить игру':'Вернуться в игру'):texts[4])}</div>
 <div class="steps" aria-label="Вступление, шаг ${step+1} из 3">${['Реклама','Чат','Письмо'].map((l,i)=>'<span class="'+(step===i?'current':step>i?'done':'')+'">'+(i<step?'✓':i+1)+' '+l+'</span>').join('')}</div>
 </div></section>`
}
function inspectPhoto(){
 return `<section class="book inspection">${photograph('negative')}<div class="paper">
 ${crumb(tr('Thursday · Camera time 20:56|Четверг · На камере 20:56'),tr('A test shot|Пробный снимок'))}
 <p class="talk">${both('The screen shows Bea’s joke. Several people used my camera that night. What could tell me who took this picture?|На экране шутка Беа. В тот вечер мою камеру брали несколько человек. Что поможет понять, кто сделал этот снимок?')}</p>
 ${s.inspectHint?'<p role="status" class="tip">'+both(s.inspectHint)+'</p>':''}
 <div class="tools">${chip()}</div>
 ${['The chipped cup|Чашка со сколом','The reflection in the glass|Отражение в стекле','The roses|Букет роз'].map((q,i)=>btn('inspect'+i,both(q),'choice')).join('')}
 </div></section>`
}
function pickFriend(){
 return `<section class="book">${sceneArt('cafe',[2,0,1])}<div class="paper">${crumb(tr('One table · Three leads|За одним столом'),tr('Who do you play next?|За кого сыграть дальше?'))}
 <p class="tip">${tr('Choose one scene. Your friend will bring it up again on Saturday.|Выберите один эпизод. В субботу подруга напомнит о вашем решении.')}</p>
 ${[2,0,1].map(id=>btn('as'+id,avatar(id)+'<span><b>'+name(id)+'</b><br>'+both(accounts[id].hook)+'</span>'+icon('arrow'),'choice pov')).join('')}
 <div class="tools">${chip()}${btn('skip','Продолжить за Мару','soft')}</div></div></section>`
}
function friendScene(){
 const id=s.flags.pov,x=accounts[id],done=s.flags.side!==undefined,step=s.checked,bea=id===2;
 const options=step?x.choices:x.answers;
 return `<section class="book viewpoint ${bea?'beaView':''}"><div class="screen sidePortrait">${bea&&!step?phone(`<div class="phone-top">${avatar(2)}<strong>${name(2)}</strong><small>${tr('Sent · Thursday|Отправлено в четверг')}</small></div><div class="thread">${x.files.map(([n,v])=>`<time>${n}</time><p class="out">${both(v)}</p>`).join('')}</div>`,true,'20:41'):pic(['retro-zoe','retro-liv','retro-bea'][id],'room')}
 <div class="identity" ${bea&&!step?"hidden":""}>${avatar(id)}<div>${tr('Playing as|Вы играете за')}<h2>${name(id)}</h2></div></div>
 </div><div class="paper">${crumb(bea?'iPhone 18 · '+name(id):name(id)+' · '+tr('Friday|Пятница'),tr(x.hook))}
 <p class="talk" aria-live="polite">${both(done?x.reply[s.flags.side]:step?x.prompt:x.lead)}</p>
 ${!step&&!bea?`<div class="records">${x.files.map(([n,v])=>`<section><b>${n}</b><p>${both(v)}</p></section>`).join('')}</div>`:''}
 ${s.missed&&!step?'<p role="status" class="tip">'+both(x.hint)+'</p>':''}
 <div class="tools">${chip()}</div>
 ${done?link('returnMara',tr('Back to Mara|Вернуться к Маре')):options.map((q,i)=>btn((step?'choose':'verify')+i,'<span>'+both(q)+'</span>'+icon('arrow'),'choice')).join('')}
 </div></section>`
}
function playFriend(id){
 s.flags.pov=id;s.checked=false;s.missed=false;page('side')
}
function toMara(){
 if(s.returnTo){const {page:old,i}=s.returnTo;delete s.returnTo;s.page=old;s.i=i;trans=false;save();render();return}
 phase(2)
}
function areaMap(){
 const pins=[[54,32],[30,61],[32,46],[60,72],[34,77],[73,21]];
 return `<div class="eyebrow">Манхэттен · ${times[s.phase]}</div><h2>${goal()}</h2>
 <div class="atlas">${pins.map(([x,y],i)=>btn('taxi'+i,locations[i],targets().includes(i)?'pin active':'pin',`style="left:${x}%;top:${y}%"`)).join('')}</div>
 <small>Нажми на адрес для поездки на такси. Золотом отмечена цель.</small>`
}
// Preserve the same actors, lights and their animation timelines between lines.
function updateConversation(body){
 const old=app.querySelector('.book.conversation');
 if(!old||!body.startsWith('<section class="book conversation"'))return false;
 const template=document.createElement('template');template.innerHTML=body;
 const next=template.content.firstElementChild;
 if(old.dataset.cast!==next.dataset.cast)return false;
 const screen=old.querySelector('.screen'), replacement=next.querySelector('.screen');
 if(replacement.dataset.speaker)screen.dataset.speaker=replacement.dataset.speaker;
 
 old.querySelector('.paper').replaceWith(next.querySelector('.paper'));
 app.querySelector('header').outerHTML=header();
 app.querySelector('nav').outerHTML=footer();
 return true
}

// Each encounter is drawn in its own location. The same set stays mounted
// through the dialogue so the camera only moves when the speaker changes.
function shotFor(bg,actors){
 const id=actors[0];
 if(bg==='bridge')return ['kit-river','adrian-river','felix-river'][id-3]||'friends';
 if(['sofa','stadium','party'].includes(bg))return bg;
 if(bg==='laptop')return ({intro:'call',truth:'proof',night:'late',column:'mara'})[s.page];
 if(!actors.length)return;
 if(actors.length>1)return bg==='roof'?'terrace':id===0?'supper':'cafe';
 if(id===5)return ({felix:'felix-desk',felix2:'felix-shelf',date:'felix-window',afterdate:'felix-coffee'})[s.page]||'felix-book';
 if(id===4)return bg==='roof'?'adrian-date':'adrian';
 if(id===3)return ['date','afterdate'].includes(s.page)?'kit-date':'kit';
 return ['zoe','liv','bea'][id]
}
const shots={
 'felix-window':'Феликс смотрит в окно книжного','felix-book':'Феликс достаёт книгу с полки',
 'felix-desk':'Феликс за прилавком книжного магазина','felix-shelf':'Феликс у стеллажа с книгами',
 'felix-coffee':'Феликс за кофе после закрытия','felix-river':'Феликс на набережной',
 kit:'Кит у рояля','kit-date':'Вечер с Китом в джаз-клубе','kit-river':'Кит у Бруклинского моста',
 adrian:'Эдриан в холле отеля','adrian-date':'Эдриан за ужином на террасе','adrian-river':'Эдриан на рассвете',
 call:'Беа звонит Маре с улицы в Сохо',bea:'Беа у окна в кафе',zoe:'Зои в отеле',liv:'Лив в мастерской',
 late:'Мара отвечает на письма глубокой ночью',proof:'Зои проверяет фотографии на ноутбуке',mara:'Мара за своим столом',
 cafe:'Беа, Зои и Лив в кафе',supper:'Вечер с подругами',sofa:'Подруги рассматривают фотографии',
 stadium:'Девушки на бейсбольном матче',terrace:'Подруги на террасе отеля',
 party:'Общий снимок на вечеринке',friends:'Утро с подругами у моста'
};
function sceneArt(bg,actors=[],talk=-1){
 const shot=shotFor(bg,actors);
 if(!shot)return `<div class="screen scene-${bg}">${pic(bg,'room',where[bg]||'')}<i class="light"></i>${where[bg]?'<span class="place">'+icon('pin')+where[bg]+'</span>':''}</div>`;
 const group=['cafe','supper','sofa','stadium','terrace','party','friends'].includes(shot);
 const booth=shot==='cafe'||shot==='supper';
 const call=shot==='call';
 const location=call?'Сохо · Звонок Беа':where[bg];
 return `<div class="screen panorama take-${shot}${group?' ensemble':''}${booth?' booth':''}" data-speaker="${talk}">
  <div class="view">${pic('retro-'+shot,'room',shots[shot])}
   <i class="glow" aria-hidden="true"></i>${cityAir(shot)}
   ${['call','felix-window','felix-desk','proof'].includes(shot)?'<i class="rainGlass" aria-hidden="true"></i>':''}
  </div>
  ${bg==='cafe'&&actors.includes(2)&&s.contacts[2]?'':'<span class="place">'+icon(call?'phone':'pin')+location+'</span>'}
  ${btn('focusShot',icon('zoom')+'<span>Крупнее</span>','zoomShot','aria-pressed="false"')}
  ${bg==='cafe'&&actors.includes(2)&&s.contacts[2]?btn('chat2',icon('phone')+'Чат с Беа','device-prop'):''}
 </div>`
}
function dialogue(){
 const c=scenes(s),[p,t]=c.lines[s.i],last=s.i===c.lines.length-1,opts=last?c.opts:[];
 const reply=s.page==='intro'&&s.i===0;
 const options=reply?callChoices.map(([text],j)=>btn('answer'+j,'<b class="num">'+(j+1)+'</b><span>'+both(text)+'</span>','choice')).join(''):
 last?opts.map(([text],i)=>btn('pick'+i,(opts.length>1?'<b class="num">'+(i+1)+'</b>':'')+'<span>'+both(text)+'</span>'+icon('arrow'),opts.length===1?'primary':'choice')).join(''):link('next',s.page==='intro'?'Продолжить разговор':'Дальше');
 const saveBtn=btn('phrase',icon('star')+(s.saved.includes(t)?'В дневнике':'Сохранить фразу'),'soft');
 return `<section class="book conversation" data-cast="${c.bg}-${c.actors.join('-')}${shotFor(c.bg,c.actors)||''}">${sceneArt(c.bg,c.actors,p)}
 <section class="paper"><div class="who">${p<7?avatar(p):''}<h2>${name(p)}${p===6?' <span class="youTag">'+tr('You|Вы')+'</span>':''}</h2><small>${s.i+1} / ${c.lines.length}</small></div><p class="talk" aria-live="polite">${both(t)}</p>
 <div class="tools">${chip()}${saveBtn}</div>
 <div class="decisions">${reply||opts.length>1?'<div class="pickPrompt">'+(reply?'Что сказать Беа?':'Выбери один вариант')+'</div>':''}${options}</div></section></section>`
}
function wardrobePage(dayLabel='',hint=''){
 const makeup=closetTab==='beauty';
 const colors=Object.entries(beauty).map(([key,{options}])=>`--${key}:${options[beautyDraft[key]].color}`).join(';');
 const preview=makeup
  ? `<figure class="beauty-mirror" style="${colors}">${pic('retro-mirror','','Мара у зеркала')}<i class="lips"></i><i class="shadow left-eye"></i><i class="shadow right-eye"></i></figure>`
  : pic('retro-look'+draft,'model',wardrobe[draft]);
 return `<section class="book dressing"><div class="screen vanity-scene">${pic('vanity-night','room')}${preview}</div><div class="paper">${crumb(dayLabel|| (s.page==='dress'&&!overlay?['','Пятница · Встреча в кафе','','','','Суббота · На матч','Суббота · Вечер','','Воскресенье · Вечеринка'][s.phase]:'Квартира Мары'),makeup?'У зеркала':'Выбери наряд')}
 <small class="fitHint">${hint||'Нажми на образ для примерки. Косметика по желанию.'}</small><div class="tabs vanity-tabs">${btn('outfits','Наряды',makeup?'':'on','aria-pressed="'+!makeup+'"')}${btn('makeup','Косметика',makeup?'on':'','aria-pressed="'+makeup+'"')}</div>
 ${makeup?beautyChoices():`<div class="looks">${wardrobe.map((v,i)=>btn('fit'+i,pic('retro-look'+i,'',v)+'<small>'+v.split(' · ')[0]+'</small>',draft===i?'on':'','aria-pressed="'+(draft===i)+'"')).join('')}</div><p class="selected">${wardrobe[draft]}</p>`}
 ${link('wear',dayLabel?'Надеть и выйти':overlay?'Надеть и вернуться':'Надеть и выйти')}</div></section>`
}
function beautyChoices(){
 return Object.entries(beauty).map(([key,{label,options}])=>`<fieldset class="beauty-set"><legend>${label}</legend><div class="swatches">
 ${options.map(({name,color,note},i)=>btn('beauty-'+key+'-'+i,`<i class="sample sample-${key}" style="--sample:${color}"></i><span>${name}</span>`,beautyDraft[key]===i?'on':'','aria-pressed="'+(beautyDraft[key]===i)+'"'+(note?' title="'+note+'"':''))).join('')}
 </div>${key==='scent'?'<small class="scent-note">'+options[beautyDraft[key]].note+'</small>':''}</fieldset>`).join('');
}
function destination(i){
 if(s.phase===3)return ['','','','К Феликсу в книжный','К Киту в джаз-клуб','К Эдриану в отель'][i];
 return ['Домой','В кафе к подругам','В цветочную к Лив','','Домой за ноутбуком','В кафе за билетами',s.meet===6?'В кафе к подругам':'На встречу · '+locations[i],'Домой проверить почту','На крышу отеля'][s.phase]
}
function street(){
 const main=targets();
 const plan=['','Подруги ждут в кафе','У Лив список участников вечера','Собери три подсказки','Пора проверить архив','Встреть подруг перед матчем','Планы на вечер','Проверь письмо отеля','Вечеринка на крыше'][s.phase];
 const reason=['','Узнай у Зои, откуда взялась шутка Беа.','Забери список, чтобы найти свидетелей съёмки.','Поговори со всеми в любом порядке. В дневнике уже '+s.leads.length+' из 3 подсказок.','Найди тот самый снимок на ноутбуке Мары.','Забери билеты в кафе. Оттуда вы вместе поедете на матч.',goal(),'Реши, что делать с рекламой.','Узнай, чем закончилась история с рекламой.'][s.phase];
 return `<section class="book street"><div class="window"><div class="strip">${pic('city','city')}${pic('night','city')}
 ${locations.map((v,i)=>btn('go'+i,(main.includes(i)?'◆ ':'')+v,'address'+(main.includes(i)?' active':''),'tabindex="-1" style="left:'+((i+.5)/6*100)+'%"')).join('')}
 <div class="walker">${pic('retro-look'+s.look,'stand')}<div class="feet" style="background-image:url(${src('retro-walk'+s.look)})"></div></div></div></div>
 <div class="paper citymenu">${crumb('Сейчас · '+locations[nearest()],plan)}<p>${reason}</p>
 <div class="destinations">${main.map(i=>link('go'+i,destination(i))).join('')}</div>
 ${btn('stopTrip','Остановиться','primary','hidden')}
 <p class="tripNote" role="status">Нажми на золотую кнопку — Мара сама дойдёт и войдёт.</p>
 <div class="roadTools">${btn('map',icon('pin')+'Карта и такси','soft')}${btn('explore','Другие места','soft','aria-expanded="false"')}</div>
 <div class="freeWalk" hidden>
 <div class="route">${locations.map((v,i)=>btn('go'+i,(main.includes(i)?'◆ ':'')+v,main.includes(i)?'on':'')).join('')}</div>
 <div class="drive">${btn('left',icon('back'),'square','aria-label="Идти влево"')}${btn('enter','Войти','soft')}${btn('right',icon('arrow'),'square','aria-label="Идти вправо"')}</div>
 <small>Удерживай стрелку, чтобы идти. Можно сразу выбрать место в списке.</small></div></div></section>`
}
const pos=i=>i+.5, nearest=()=>Math.min(5,Math.max(0,Math.floor(s.x)));
function animate(t){
 if(inWeek||s.page!=='street'||cover||overlay||document.hidden)return;
 const box=$('.window'),w=box.clientHeight;
 const dt=prevTime?Math.min(.05,(t-prevTime)/1000):0;prevTime=t;
 const old=s.x;
 if(dir)s.x=Math.max(.12,Math.min(5.88,s.x+dir*dt*.69));
 if(dest!==null){
  const gap=dest-s.x;
  const speed=s.still?18:Math.min(1.48, .24+Math.sqrt(Math.abs(gap))*1.65, .24+(t-tripStart)*.004);
  s.x+=Math.sign(gap)*Math.min(Math.abs(gap),dt*speed);
  if(Math.abs(dest-s.x)<.001){s.x=dest;dest=null;save()}
 }
 const dx=s.x-old;dist+=Math.min(Math.abs(dx),dt*.97);
 const run=!!dx&&!s.still&&!(dest===null&&dir===0);
 if(dx)heading=Math.sign(dx);
 const hero=$('.walker'),strip=$('.strip');
 const pan=Math.max(0,Math.min(6*w-box.clientWidth,w*s.x-box.clientWidth/2));
 strip.style.transform='translate3d('+(-pan)+'px,0,0)';
 hero.style.left='0';hero.style.transform='translate3d('+(s.x*w)+'px,0,0) translateX(-50%) scaleX('+heading+')';
 hero.classList.toggle('walking',run);
 $('.feet').style.backgroundPosition=(Math.floor(dist*9)%6)*20+'% 0%';
 if(run&&Math.floor(dist*3)!==Math.floor((dist-Math.abs(dx))*3))sound('step');
 const i=nearest(),at=Math.abs(pos(i)-s.x)<.21;
 const moving=door!==null&&dest!==null;
 $('.destinations').hidden=moving;
 $('[data-a=stopTrip]').hidden=!moving;
 const note=$('.tripNote'),status=moving?'Идём · '+locations[door]:'Нажми на золотую кнопку — Мара сама дойдёт и войдёт.';
 if(note.textContent!==status)note.textContent=status;
 const here=$('.citymenu .eyebrow'),whereNow=moving?'По пути · '+locations[door]:'Сейчас · '+locations[i];
 if(here.textContent!==whereNow)here.textContent=whereNow;
 const enter=$('[data-a=enter]');const label=dest!==null?'Остановиться':at?'Войти · '+locations[i]:'К цели →';if(enter.textContent!==label)enter.textContent=label;
 if(door!==null&&dest===null&&!dir){const id=door;door=null;enterPlace(id);return}
 if(dir||dest!==null)raf=requestAnimationFrame(animate);
}
let tripStart=0;
function resume(){tripStart=performance.now();cancelAnimationFrame(raf);prevTime=0;if(!inWeek&&!cover&&s.page==='street'&&!overlay&&!document.hidden)raf=requestAnimationFrame(animate)}
function stop(){dir=0;dest=null;door=null;save();resume()}
function walkTo(i){dir=0;dest=pos(i);door=i;resume()}
function arrival(i){return s.phase===3?[6,6,6,5,3,4][i]:-1}
function enterPlace(i){
 if(!targets().includes(i)){friend=i;return show('visit')}
 let a=['intro','cafe','flowers',({3:'kit',4:'adrian',5:'felix'})[arrival(i)],'sofa','stadium','date','column','roof'][s.phase];
 if(a==='date'){
  s.dateLook=s.look;
  s.dateBeauty=s.beauty?{...s.beauty}:null;
 }
 if(a==='stadium')toast('Электронные билеты в телефоне · едем на матч');
 sound('go');page(a)
}
const extra=[
 "On the wall is my first portrait of Bea. She has jam on her chin and absolutely no regrets.|На стене мой первый портрет Беа. У неё на подбородке джем и ни капли сожаления.",
 "The waitress knows our order. Four coffees, three forks and a spare one for whoever says she’s not hungry.|Официантка помнит заказ. Четыре кофе, три вилки и запасная для той, кто «не голодна».",
 "A sign by the roses says, “Buy them for yourself.” I take one home.|Табличка у роз гласит «Купи их себе». Заберу одну домой.",
 "Felix keeps a shelf of books people left on bad dates. Three copies of the same travel guide.|Феликс хранит книги, брошенные на неудачных свиданиях. Три одинаковых путеводителя.",
 "There’s a photograph of Kit at seven. His feet don’t reach the pedals.|На фото Киту семь. Ноги ещё не достают до педалей.",
 "A bellhop tells me the best view in the hotel is from the laundry room.|Коридорный говорит, что лучший вид в отеле открывается из прачечной."
];
function archive(){
 return `<section class="book">${sceneArt('laptop')}<div class="paper">${crumb('Четверг · Поиск по времени съёмки','Что показывали часы камеры?')}
 <div class="clues">${evidence()}</div>
 <div class="keycode">${s.code.padEnd(4,'_').split('').map((d,i)=>(i===2?': ':'')+d).join(' ')}</div>
 <div class="keys">${[1,2,3,4,5,6,7,8,9,0,'⌫'].map(k=>btn('digit'+k,k)).join('')}</div>
 <div class="tools">${chip()}${btn('hint','Подсказка · '+s.help+'/3','soft')}</div>
 ${s.help?'<p class="tip">'+['','Вспомните, что pm означает время после полудня. Найдите время выступления.','Третья участница вышла в 20:55. Фото сделали до её выхода.','Настоящее время съёмки — 20:49. Часы камеры показывали на семь минут больше.'][s.help]+'</p>':''}${link('unlock','Найти кадр')}</div></section>`
}
function evidence(){return [3,5,4].filter(i=>s.leads.includes(i)).map(i=>'<p><b>'+name(i)+'</b> · '+both(clues[i])+'</p>').join('')}
function credits(){
 const f=s.flags,results=[
 f.zoe==='tell'?'Zoe sends Bea every proof before it goes to print. Bea sends back a photo of a red pen.|Теперь Зои показывает Беа каждый макет. Та отвечает фотографией красной ручки.':'Zoe returns to the café a week later. Bea saves her the seat by the window.|Через неделю Зои снова приходит в кафе. Беа занимает ей место у окна.',
 f.liv==='bill'?'Liv frames the $600 receipt and hangs it by the till.|Лив вешает квитанцию на 600 долларов в рамке у кассы.':'Liv adds a deposit to her order form. Nobody complains.|Лив добавляет в бланк заказа пункт об авансе. Никто не жалуется.',
 f.door==='space'?'Bea buys a green desk for the kitchen. She writes there every Thursday.|Беа покупает зелёный стол на кухню. По четвергам пишет за ним колонку.':'A month later Bea still has the place to herself. She’s getting used to it.|Спустя месяц Беа по-прежнему живёт одна. Уже привыкает.',
 f.work==='walk'?'Mara spends Monday measuring the bookshop window.|В понедельник Мара измеряет витрину книжного.':'Mara takes her mum for a ride to see the photo. Mum photographs it again.|Мара катает маму на такси, чтобы показать снимок. Мама снова его фотографирует.'
 ];
 const endings=heroines.map(({id})=>`<p><b>${name(id)}</b><br>${both(results[id===6?3:id])}${f.pov===id&&f.side!==undefined?'<br>'+both(accounts[id].ending[f.side]):''}</p>`).join('');
 return `<section class="book">${s.flags.work==='walk'?sceneArt('books'):photograph(s.flags.work==='share'?'approved':'original')}<div class="paper">${crumb('AFTER SIX　·　ЭПИЛОГ',(['На расстоянии одного звонка','Второй первый вечер','Ключ от книжного','Четверг принадлежит мне'])[s.partner-3])}
 <p class="talk">${both(({share:'The taxi screens carry two names. Bea kept the first print of the photo for her new apartment.|На экранах в такси два имени. Первый отпечаток Беа забрала в новую квартиру.',photo:'My taxi photo wins a prize. Bea comes to the ceremony with me. We take the subway.|Моё фото такси получает премию. Беру Беа на церемонию. Едем на метро.',walk:'We sell our first print before the exhibition even opens. Liv sends flowers. And an invoice.|Первый снимок продаётся ещё до открытия выставки. Лив присылает цветы. И счёт.'})[s.flags.work])}</p>
 <p class="summary">В субботу · ${s.meet===6?'вечер с подругами':namesRu[s.meet]}<br>Ваш выбор · ${s.partner===6?'время для себя':namesRu[s.partner]}<br>Фраз в дневнике · ${s.saved.length}</p>
 <details class="epilogues" open><summary>Что стало с подругами</summary>${endings}</details>
 <div class="tools">${chip()}${btn('retry','Переиграть финал','soft')}</div>${clubLink()}${weekLink()}${link('reset','Другая история')}${gamelinks()}</div></section>`
}

const activeInvite=()=>s.page==='invites';
function late(i){return s.phase>=7&&s.phase<9&&s.page!=='party'&&s.meet===i&&!s.flags.late}
function inbox(){
 const ids=activeInvite()&&!overlay?[3,4,5]:Object.keys(s.contacts).map(Number);
 ids.sort((a,b)=>s.contacts[b].at(-1)[2]-s.contacts[a].at(-1)[2]);
 const invitation=activeInvite();
 return phone(`<div class="ios-list">${crumb(invitation?'Суббота':'',invitation?'С кем провести вечер?':'Сообщения')}
 ${!ids.length?'<p>Пока тихо. Новые сообщения появятся по ходу сюжета.</p>':''}
 ${ids.map(i=>btn('chat'+i,avatar(i)+'<span><b>'+name(i)+'</b><span class="excerpt">'+tr(s.contacts[i].at(-1)[1])+'</span></span>'+(s.unread.includes(i)?'<i class="dot" aria-label="Новое сообщение"></i>':icon('arrow')),'contact')).join('')}
 ${invitation?btn('meet6','Сегодня только девочки · В кафе','choice'):''}</div>`);
}
function phone(content,device=false,time){
 time=time||(s.page==='night'?'Сб · 02:00':s.page==='party'?'Вс · 23:50':times[s.phase]).split(' · ')[1];
 return `<div class="handset${device?' handset-device':''}">
 <svg class="table-photo" viewBox="136 22 338 746" preserveAspectRatio="none" aria-hidden="true"><image href="${src('iphone18')}" width="640" height="800" transform="rotate(-6.1 305 396)"/><path fill="#060608" d="M206 36 L407 36 Q463 36 463 91 L472 694 Q472 755 413 755 L202 751 Q145 751 145 693 L153 92 Q153 36 206 36Z"/></svg>
 <div class="handset-glass">
 <div class="phone-status"><time>${time}</time><i class="phone-camera" aria-hidden="true"></i>
 <svg viewBox="0 0 62 14" fill="currentColor" aria-hidden="true"><path d="M0 12V9h3v3zm4 0V7h3v5zm4 0V4h3v8zm4 0V1h3v11zM19 5Q26 -2 34 5L32 7Q26 2 21 7ZM22 8Q26 4 31 8L29 10Q26 8 24 10ZM25 11Q26 10 28 11L26.5 13Z"/><rect x="38" y="2" width="21" height="10" rx="3" fill="none" stroke="currentColor"/><rect x="40" y="4" width="15" height="6" rx="1.5"/><path d="M60 5v4q4-2 0-4"/></svg></div>
 ${content}<i class="phone-home" aria-hidden="true"></i></div></div>`;
}
function showReply(){
 change();
 if(s.still)return;
 const thread=panel.querySelector('.thread');
 const last=thread.querySelector(':scope > p:last-of-type');
 if(!last)return;
 const typing=document.createElement('p');
 typing.className='typing';
 typing.setAttribute('aria-label',name(friend)+' печатает');
 typing.innerHTML='<i></i><i></i><i></i>';
 last.before(typing);
 last.hidden=true;
 thread.scrollTop=thread.scrollHeight;
 setTimeout(()=>{
   if(!typing.isConnected)return;
   const nearEnd=thread.scrollHeight-thread.scrollTop-thread.clientHeight<30;
   typing.remove();
   last.hidden=false;
   if(nearEnd)thread.scrollTop=thread.scrollHeight;
 },850);
}
function chat(){
 const i=friend,thread=s.contacts[i],bea=i===2;
 const canReply=!s.flags['text'+i]&&(bea?s.phase<2:s.phase<5&&!s.leads.includes(i));
 const choices=bea?beaTexts:texts[i];
 const replies=activeInvite()&&!bea?link('meet'+i,'Принять приглашение'):late(i)?lateTexts.map(([v],j)=>replyButton('late'+j,v)).join(''):canReply?choices.slice(1).map(([v],j)=>replyButton('reply'+j,v)).join(''):'';
 return phone(`<div class="phone-top">${btn('backSMS','‹','ios-back','aria-label="Все сообщения"')}${avatar(i)}<strong>${name(i)}</strong><small>${roles[i]}</small></div>
 <div class="thread">
 ${thread.map(([p,t,h],j)=>(!j||thread[j-1][2]!==h?'<time>'+times[h]+'</time>':'')+`<p class="${p===6?'out':''}">${both(t)}</p>`).join('')}
 ${bea&&s.phase>=2?`<details class="chat-evidence"><summary>Вложение · Скрин закрытого чата</summary>
 <small>Четверг · 20:34 · Чат подруг</small><p><b>${name(2)}</b><br>${both(quote)}</p>
 <p>${both("Please don’t tell my sister. She helped me move out.|Только сестре моей не говорите. Она же помогала мне от него съехать.")}</p></details>`:''}
 </div><div class="ios-actions"><div class="ios-label ${replies?"":"quiet"}">${replies?'Выберите ответ':'iMessage'}${chip()}</div>${replies}</div>`,bea);
}
function replyButton(action,v){
 return btn(action,'<span>'+both(v)+'</span><b aria-hidden="true">↑</b>','choice')
}
function caseNotes(){
 const notes=[
 ['Чт · 20:00','I email Zoe one photo of a cab.|Я отправляю Зои письмо с одним снимком такси.'],
 ['Чт · 20:34','Bea sends the joke to our private chat.|Беа пишет шутку в закрытый чат.'],
 ['Пт · 18:00','The hotel uses Bea’s joke above my photo.|В рекламе отеля над моим снимком появилась шутка Беа.']
 ];
 if(!s.flags.door&&(s.phase>=2||s.page==='cafe2'||s.page==='cafe'&&s.i>=4))notes.push(['Вс · 20:00','The ad is due on taxi screens.|Запланирован показ рекламы в такси.']);
 if(s.phase>=2)notes.splice(2,0,['Чт · 20:41','Bea sends her notes to Felix for one reading. She cuts the joke, but it stays on the screen.|Беа отправляет Феликсу текст только для чтений. Шутку она пропускает, но та остаётся на экране.']);
 if(s.phase>=3&&s.phase<=4)notes.push(['Пт','Kit has the audio. Felix has the stage video. Adrian can check the camera clock.|У Кита запись звука, у Феликса видео сцены, Эдриан может сверить часы камеры.']);
 if(s.phase>=5||s.page==='night')notes.push(['Чт · 20:49','My test photo catches the words. The hotel gallery syncs it. Zoe copies the line into the ad.|На моём пробном кадре виден текст. Кадр автоматически попадает в папку отеля. Зои берёт оттуда фразу.']);
 if(s.flags.door)notes.push(['Сб','The ad is on hold. We can replace it or cancel it.|Показ приостановлен. Можно заменить рекламу или отказаться от неё.']);
 if(s.flags.work)notes.push(['Вс',({share:'Bea signs her own new line.|Беа подписывает свой новый текст.',photo:'Only the taxi photograph will run.|Остаётся только фото такси.',walk:'We withdraw the ad.|Мы снимаем рекламу.'})[s.flags.work]]);
 return notes
}
function journal(){
 return `${crumb('Заметки Мары','Дневник')}<p class="tip">${goal()}</p>${chip()}
 <details class="caseLog" open><summary>${tr('What we know|Что уже известно')}</summary>
 ${caseNotes().map(([when,t])=>'<p><b>'+when+'</b> '+both(t)+'</p>').join('')}
 </details>
 <h3>Дела на выходные · ${resolvedCount()} из 4</h3>${arcCards()}
 <h3>Время съёмки</h3><div class="clues">${evidence()||'<p>Здесь появятся подсказки для поиска снимка.</p>'}</div>
 <h3>Мои фразы · ${s.saved.length}</h3>${s.saved.map((t,i)=>'<div class="phrase">'+t.split('|')[0]+'<small>'+t.split('|')[1]+'</small>'+btn('delete'+i,'Убрать','soft')+'</div>').join('')||'<p>Во время разговора нажми «Сохранить фразу». Здесь останутся фраза и её перевод.</p>'}
 <h3>Мои ответы</h3>${s.history.map(t=>'<p class="phrase">'+both(t)+'</p>').join('')||'<p>Записей пока нет.</p>'}`
}
function canJoin(){
 return s.started&&s.flags.side===undefined&&s.phase>=2&&s.phase<7&&!['pov','side','invites','dress'].includes(s.page)
}
let selectedPerson=6;
const bios=[
 ['zoe','Куратор','Зои устроила чтения в книжном и собрала макет для отеля. У неё на рабочем столе пять файлов с названием «финал».'],
 ['liv','Флорист','Лив украсила зал для чтений. Отель до сих пор должен ей шестьсот долларов и уже прислал новый заказ.'],
 ['bea','Колумнистка','Беа пишет об отношениях. Вчера в чате она пошутила про бывшего. Сегодня эту шутку читает весь Сохо.'],
 ['kit','Пианист','Кит играет в джаз-клубе. На чтениях он сидел за пультом и записывал звук. С Марой они всё никак не выберут вечер для свидания.'],
 ['adrian','Арт-директор','Эдриан отвечает за рекламу отеля. Когда-то они с Марой жили вместе. У неё до сих пор лежат его вещи.'],
 ['felix-shelf','Владелец книжного','Феликс отодвинул стеллажи, расставил стулья и сам снял чтения на видео. После закрытия здесь можно выпить с ним кофе.'],
 ['mara','Фотограф','Ты играешь за Мару. Отель купил твой снимок жёлтого такси. Ты впервые видишь рекламу и сразу узнаёшь подпись под фото.']
];
function castGuide(){
 const [shot,role,copy]=bios[selectedPerson];
 return `<div class="eyebrow">После шести</div><h2>Кто есть кто</h2>
  <div class="portraitList">${[6,2,0,1,3,4,5].map(i=>btn('person'+i,avatar(i)+namesRu[i],'','aria-pressed="'+(selectedPerson===i)+'"')).join('')}</div>
  <div class="personInfo" aria-live="polite"><div class="castImage">${pic('retro-'+shot,'',shots[shot])}</div>
  <h3>${namesRu[selectedPerson]} <small>· ${role}</small></h3><p>${copy}</p></div>
  ${btn('exit',icon('back')+(cover?'На обложку':'К игре'),'soft')}`
}
function menu(){
 return `${crumb('IRIS SCHOOL','После шести')}<p>${stored?'Игра автоматически сохраняется на этом устройстве.':'В этом окне недоступно сохранение. Не закрывайте игру до финала.'}</p>
 ${clubLink()}${weekLink()}${btn('recap','Посмотреть пролог','choice')}${btn('people','Кто есть кто','choice')}
 ${canJoin()?btn('catchup','Сыграть эпизод за подругу','choice'):''}
 ${btn('mute','Звуки · '+(s.mute?'выкл':'вкл'),'choice')}${btn('still','Анимация · '+(s.still?'выкл':'вкл'),'choice')}${btn('lang','Язык диалогов · '+(s.lang==='ru'?'Русский':'English'),'choice')}
 ${btn('home','На обложку','choice')}${btn('reset','Начать заново','soft')}${gamelinks()}`
}
function topic(slot){
 if(!slot)return null;
 const [id,day1,day2]=personal[slot];
 if(slot===1&&s.phase<2||slot===2&&s.phase<3||slot>=3&&!s.leads.includes(id))return null;
 const part=s.phase>=5?1:0,tag=slot+part*6;
 return {id,data:part?day2:day1,tag};
}
function show(k,keep=false){
 if(!keep)trans=false;
 if(k==='closet'&&!keep)startDressing();
 if(s.page==='street'){dest=null;door=null}
 if(k==='chat'){s.unread=s.unread.filter(i=>i!==friend);save()}
 overlay=k;dir=0;cancelAnimationFrame(raf);
 panel.hidden=false;app.inert=true;document.body.classList.add('overlay');
 let content='';
 switch(k){
 case 'people':content=castGuide();break;
 case 'guide':content=guide();break;
 case 'recap':content=opening(true);break;
 case 'map':content=areaMap();break;
 case 'menu':content=menu();break;
 case 'notes':content=journal();break;
 case 'inbox':content=inbox();break;
 case 'chat':content=chat();break;
 case 'closet':content=wardrobePage();break;
 case 'visit':{
 
  const t=topic(friend);
  if(t){
    const {id,data,tag}=t,answer=s.memo[tag];
    content=sceneArt(places[friend],[id],id)+crumb('Прогулка · '+locations[friend],name(id))+'<p class="talk">'+both(data[0])+'</p>'+chip()+
     (answer?'<div class="tip">'+both(data[answer][0])+'</div><p class="talk">'+both(data[answer][1])+'</p>':data.slice(1).map(([v],i)=>btn('more'+(i+1),'<span>'+both(v)+'</span>','choice')).join(''))+
     btn('exit','На улицу','soft');break;
  }
  content=sceneArt(places[friend],[])+crumb('Прогулка',locations[friend])+'<p class="talk">'+both(extra[friend])+'</p><div class="tools">'+chip()+(friend===0?btn('closet','К гардеробу','soft'):btn('extra','Записать фразу','soft'))+'</div>'+link('exit','На улицу');break}
 case 'reset':content=crumb('Новая игра','Начать сначала?')+'<p>Текущее прохождение будет заменено. Записанные фразы останутся в дневнике.</p>'+link('confirm','Начать сначала')+btn('exit','Отмена','soft')
 }
 panel.innerHTML=`<section class="sheet ${k}" role="dialog" aria-modal="true" aria-label="Игровая панель">${btn('exit',icon('close'),'square x','aria-label="Закрыть"')}${content}</section>`;
 panel.scrollTop=0;if(k==='chat'||k==='inbox')panel.querySelector('.handset-glass').append(panel.querySelector('.x'));panel.querySelector('.x').focus({preventScroll:true});
 if(k==='chat'){const el=panel.querySelector('.thread');el.scrollTop=el.scrollHeight}
 if(typeof expressionRig!=="undefined")expressionRig.sync(panel,s.still,k,false);
 bridge()
}
function hide(){
 overlay='';trans=false;panel.hidden=true;panel.innerHTML='';app.inert=false;document.body.classList.remove('overlay');render(false)
}
const loaded=new Set();
function warmAssets(keys){
 for(const k of keys){if(loaded.has(k))continue;loaded.add(k);const img=new Image();img.fetchPriority='low';img.src=src(k);img.onerror=()=>loaded.delete(k)}
}
const days=makeWeek({btn,link,icon,tr,both,chip,pic,src,avatar,crumb,name,wardrobePage,toast,sound,
 get:()=>s, outfit:()=>[draft,{...beautyDraft}], prepare:w=>{draft=w.look;beautyDraft={...defaultBeauty,...w.beauty};closetTab='outfit'},
 change:(reset=true)=>{if(reset)trans=false;save();render(reset)},
 leave:()=>{inWeek=false;cover=true;trans=false;save();render()}
});
function render(top=true){
 document.documentElement.classList.toggle('still',s.still);cancelAnimationFrame(raf);
 if(inWeek){
  app.innerHTML=days.render();
  if(top)window.scrollTo(0,0);
  if(typeof expressionRig!=='undefined')expressionRig.sync(app,s.still,'week'+s.week.day+s.week.step,false);
  bridge();return
 }
 let body=cover?title():s.page==='opening'?opening():s.page==='inspect'?inspectPhoto():s.page==='pov'?pickFriend():s.page==='side'?friendScene():s.page==='street'?street():s.page==='dress'?wardrobePage():s.page==='pin'?archive():s.page==='credits'?credits():s.page==='invites'?'<section class="book">'+sceneArt('stadium')+'<div class="paper">'+inbox()+'</div></section>':dialogue();
 if(cover||!updateConversation(body))app.innerHTML=cover?body:header()+body+footer();
 if(top){
  window.scrollTo(0,0);
  const controls=app.querySelector('.decisions,.destinations');
  if(controls&&innerWidth<=860){
   const b=controls.getBoundingClientRect(),bottom=app.querySelector('nav')?.getBoundingClientRect().top??innerHeight;
   const anchor=app.querySelector('.conversation .who,.lead .paper,.citymenu');
   if(b.bottom>bottom-10&&anchor)window.scrollBy(0,Math.max(0,Math.min(anchor.getBoundingClientRect().top-6,b.bottom-bottom+12)))
  }
 }
 if(!cover&&s.page==='street')resume();
 if(!cover&&s.page==='opening'&&s.i===0)app.querySelector('.thread')?.setAttribute('aria-label','Переписка с Беа');
 if(cover)warmAssets(['iphone18','taxi','retro-face6','retro-face0','retro-face1','retro-face2']);
 if(!cover&&s.page==='opening')warmAssets(['taxi','bryant','iphone18','retro-call']);
 if(s.page==='pin')warmAssets(['negative']);
 if(!cover&&s.page==='dress')warmAssets(['retro-cafe','city','night','retro-walk'+draft]);
 if(!cover&&s.page==='intro')warmAssets(['vanity-night','iphone18','retro-look0','retro-look1','retro-look2','retro-look3']);
 if(!cover&&s.page==='street')warmAssets([...targets().map(i=>places[i]),'retro-face3','retro-face4','retro-face5']);
 if(!cover&&s.page==='street'&&targets().includes(3))warmAssets([s.phase===6?'retro-felix-window':'retro-felix-desk']);
 if(typeof expressionRig!=="undefined")expressionRig.sync(app,s.still,s.page+"-"+s.i,["night","column","party","finale"].includes(s.page)&&app.querySelector(".panorama")?.dataset.speaker==="6");
 if(!cover&&s.page==='date'&&s.meet===5)warmAssets(['retro-felix-coffee']);
 if(!cover&&s.page==='felix')warmAssets(['retro-felix-shelf']);
 if(!cover&&s.page==='party')warmAssets(['retro-felix-river','retro-kit-river','retro-adrian-river','retro-friends']);
 bridge()
}
function page(next){
 dest=null;door=null;dir=0;trans=false;
 s.page=next;s.i=0;save();render()
}
function phase(n){
 
 s.phase=n;
 if(n===1){s.x=.5;notify(4,texts[4][0])}
 if(n===2)notify(5,texts[5][0]);
 if(n===2&&s.contacts[2])notify(2,s.flags.bea==='listen'
  ?"Here’s the screenshot. And thanks for the toast. I hadn’t eaten since breakfast.|Вот скрин. И спасибо за тост. Я с завтрака ничего не ела."
  :"Check the time on this. I sent Felix the notes seven minutes later.|Смотри на время. Через семь минут я отправила заметки Феликсу.",true);
 if(n===3&&!s.contacts[3])notify(3,texts[3][0]);
 if(n===5||n===8)s.x=.5;
 if(n===6)s.x=2.49;
 if(n===7){notify(s.meet===6?5:s.meet,({3:'I kept the last note. It’s yours.|Я сохранил последнюю ноту. Она твоя.',4:'I never looked at my phone once. I checked twice to make sure.|Я ни разу не заглянул в телефон. Дважды проверил, чтобы убедиться.',5:'You forgot your bookmark. On purpose, I hope.|Ты забыла закладку. Надеюсь, специально.',6:'I hope you enjoyed your girls’ night. I’ll be at the party tomorrow.|Надеюсь, вы хорошо посидели. Завтра буду на вечеринке.'})[s.meet])}
 page('street');

}
function act(next){
 if(next.startsWith('phase'))return phase(+next.at(-1));
 if(next.startsWith('dress')){s.phase=+next.at(-1);startDressing();page('dress');return}
 if(next.startsWith('lead')){
  const p=+next.at(-1);
  if(!s.leads.includes(p)){
   s.leads.push(p);
   notify(p,clues[p],true);
  }
  toast('В дневнике · '+namesRu[p]+' · '+s.leads.length+' из 3');
  return phase(s.leads.length===3?4:3)
 }
 if(next==='invites'){
  s.phase=6;[3,4,5].forEach(i=>notify(i,invitations[i][0],true));sound('sms')
 }
 if(next==='party'){
  [3,4,5].forEach((i,j)=>notify(i,i===s.meet&&s.flags.late==='soon'?'I’m here, just like I promised. Still want that walk?|Я здесь, как и обещал. Ещё хочешь прогуляться?':["Walk to the river with me before my train?|Прогуляемся до реки перед моим поездом?","I’m downstairs. No phone, just two tickets.|Я внизу. Без телефона, только с двумя билетами.","Meet me by the door? I have news about the shop.|Встретимся у выхода? Есть новости про магазин."][j],true));sound('sms')
 }
 if(next.startsWith('end')){s.phase=9;s.partner=+next.at(-1);
  if(s.partner<6){
   s.contacts[s.partner].push([6,"Meet me by the river. I’m on my way.|Встретимся у реки. Я уже иду.",8]);
   s.unread=s.unread.filter(i=>i!==s.partner)
  }
  sound('end');page('finale');return}
 if(next==='credits')sound('end');
 page(next)
}
function change(){
 save();if(overlay)show(overlay,true);else render(false)
}
function refreshDressing(action){
 const scroller=overlay?panel:document.scrollingElement;
 const scrollTop=scroller.scrollTop;
 if(overlay)show(overlay,true);else render(false);
 scroller.scrollTop=scrollTop;
 (overlay?panel:app).querySelector(`[data-a="${action}"]`)?.focus({preventScroll:true});
}
function rewind(){
 if(inWeek){$('#toast').hidden=true;return days.handle('wkHome')}
 if(overlay)return hide();
 if(!cover){if(s.page==='street')stop();cover=true;render()}
}
function interact(a){
 sound('tap');
 if(a==='week'){
  if(overlay)hide();
  if(!cover&&s.page==='street')stop();
  cover=false;inWeek=true;trans=false;days.open();return
 }
 if(inWeek){$('#toast').hidden=true;if(days.handle(a))return}
 const n=Number(a.slice(-1));
 if(a.startsWith('person')){
  selectedPerson=n;
  show('people');
  panel.querySelector('[data-a='+a+']').focus({preventScroll:true});
  return
 }
 switch(a){
  case 'en':case 'ru':s.lang=a;trans=false;return change();
  case 'people':return show('people');
  case 'focusShot':{
   const camera=(overlay?panel:app).querySelector('.panorama');
   if(!camera)return;
   const close=camera.classList.toggle('closeup'),b=camera.querySelector('.zoomShot');
   b.setAttribute('aria-pressed',String(close));
   b.innerHTML=icon(close?'back':'zoom')+'<span>'+(close?'Общий план':'Крупнее')+'</span>';
   return
  }
  case 'lang':s.lang=s.lang==='en'?'ru':'en';trans=false;return change();
  case 'tr':{
   trans=!trans;change();
   if(s.page==='opening'&&!overlay)window.scrollTo(0,0);
   return
  }
  case 'begin':if(!s.contacts[2])notify(2,beaTexts[0],true);return page('intro');
  
  case 'recap':recapStep=0;return show('recap');
  
  case 'previous':case 'forward':{
   const d=a==='forward'?1:-1;trans=false;
   if(overlay==='recap'){recapStep+=d;return show('recap',true)}
   s.i+=d;save();if(s.i>0)sound('sms');return render()
  }
  case 'explore':{
   const block=$('.freeWalk'),trigger=$('[data-a=explore]');
   block.hidden=!block.hidden;trigger.setAttribute('aria-expanded',!block.hidden);trigger.textContent=block.hidden?'Другие места':'Свернуть';
   if(!block.hidden)block.scrollIntoView({block:'nearest'});
   return
  }
  case 'stopTrip':return stop();
  case 'map':return show('map');
  case 'catchup':if(canJoin()){s.returnTo={page:s.page,i:s.i};hide();page('pov')}return;
  case 'skip':case 'returnMara':return toMara();
  case 'play':if(overlay)hide();cover=false;s.started=true;startDressing();
   if(s.page!=='opening'&&!s.contacts[2])notify(2,beaTexts[0],true);
   save();sound('go');render();if(!stored)toast('Сохранение на этом устройстве недоступно');return;
  case 'home':hide();return rewind();
  case 'guide':case 'menu':case 'notes':case 'inbox':case 'closet':case 'reset':return show(a);
  case 'exit':return hide();
  case 'mute':s.mute=!s.mute;return change();
  case 'still':s.still=!s.still;return change();
  case 'confirm':s={...fresh(),week:s.week,started:true,lang:s.lang,mute:s.mute,still:s.still,saved:s.saved};cover=false;startDressing();save();hide();window.scrollTo(0,0);return;
  case 'retry':if(s.partner<6&&s.contacts[s.partner].at(-1)?.[0]===6)s.contacts[s.partner].pop();s.phase=8;s.history.pop();page('party');s.i=1;return change();
  case 'next':s.i++;trans=false;save();return render();
  case 'phrase':case 'extra':{
   const t=a==='extra'?extra[friend]:scenes(s).lines[s.i][1];if(!s.saved.includes(t))s.saved.push(t);
   toast('Фраза сохранена в дневнике');return change()
  }
  case 'wear':
   s.look=draft;s.beauty={...beautyDraft};save();if(overlay)return hide();
   return phase(s.phase);
  case 'outfits':case 'makeup':
   closetTab=a==='makeup'?'beauty':'outfit';return refreshDressing(a);
  case 'enter':if(dest!==null)return stop();if($('.freeWalk').hidden)return walkTo(targets()[0]);if(Math.abs(pos(nearest())-s.x)<.21)return enterPlace(nearest());return walkTo(targets()[0]);
  case 'hint':s.help=s.help%3+1;return change();
  case 'unlock':if(s.code==='2056'){$('#toast').hidden=true;sound('go');page('inspect');return}
   sound('wrong');toast('В эту минуту снимков нет. Проверьте часы камеры.');s.code='';return change();
  case 'backSMS':if(activeInvite())return hide();return show('inbox');
  case 'left':case 'right':return;
 }
 if(a.startsWith('inspect')){
  if(n===1){delete s.inspectHint;sound('go');return page('truth')}
  s.inspectHint=n===0?'That’s my cup. I left it on the table all night. Look above it.|Чашка моя, но она весь вечер стояла на столе. Посмотри выше.':'Liv arranged those roses before we arrived. Look at the dark glass.|Лив поставила розы ещё до нашего прихода. Присмотрись к тёмному стеклу.';
  return change()
 }
 if(a.startsWith('taxi')){
  dest=null;door=null;s.x=pos(n);hide();save();return enterPlace(n)
 }
 if(a.startsWith('as'))return playFriend(n);
 if(a.startsWith('verify')){
  s.checked=n===accounts[s.flags.pov].correct;s.missed=!s.checked;
  sound(s.checked?'go':'wrong');trans=false;return change()
 }
 if(a.startsWith('choose')){
  s.flags.side=n;s.history.push(accounts[s.flags.pov].choices[n]);trans=false;return change()
 }
 if(a.startsWith('more')){
  const {tag,data}=topic(friend);s.memo[tag]=n;s.history.push(data[n][0]);return change();
 }
 if(a.startsWith('fit')){draft=n;return refreshDressing(a)}
 if(a.startsWith('beauty-')){
  const [,key]=a.split('-');beautyDraft[key]=n;return refreshDressing(a);
 }
 if(a.startsWith('chat')){friend=n;return show('chat')}
 if(a.startsWith('delete')){s.saved.splice(+a.slice(6),1);return change()}
 if(a.startsWith('late')){
  const [mine,ans]=lateTexts[n];s.flags.late=n?'quiet':'soon';
  s.contacts[friend].push([6,mine,s.phase],[friend,ans,s.phase]);s.history.push(mine);sound('sms');return showReply()
 }
 if(a.startsWith('reply')){
  const id=friend,[mine,ans]=(id===2?beaTexts:texts[id])[n+1];s.flags['text'+id]=n?'work':'warm';
  s.contacts[id].push([6,mine,s.phase],[id,ans,s.phase]);s.history.push(mine);sound('sms');return showReply()
 }
 if(a.startsWith('meet')){
  s.meet=n;s.unread=[];
  if(n!==6){s.contacts[n].push([6,"Yes. See you at seven thirty.|Да. Увидимся в половине восьмого.",6],[n,invitations[n][1],6]);toast(namesRu[n]+' · '+tr(invitations[n][1]))}
  if(overlay)hide();return act('dress6')
 }
 if(a.startsWith('answer')&&s.page==='intro'&&s.i===0){
  s.flags.call=n;s.history.push(callChoices[n][0]);s.i=1;trans=false;save();return render()
 }
 if(a.startsWith('pick')){
  const options=scenes(s).opts,[text,next,k,v]=options[n];
  if(k)s.flags[k]=v;if(options.length>1)s.history.push(text);
  act(next);if(k)impact(k,v);return
 }
 if(a.startsWith('go'))return walkTo(n);
 if(a.startsWith('digit')){s.code=a.endsWith('⌫')?s.code.slice(0,-1):(s.code+n).slice(0,4);return change()}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');
 if(b){if(['left','right'].includes(b.dataset.a)&&!e.detail){dest=Math.min(5.88,Math.max(.12,s.x+(b.dataset.a==='left'?-.34:.34)));door=null;resume();return}return interact(b.dataset.a)}
 if(e.target===panel)return hide();
 
 const w=e.target.closest('.window');
 if(w&&!overlay){
 const r=$('.strip').getBoundingClientRect();
 door=null;dest=Math.min(5.88,Math.max(.12,(e.clientX-r.left)/w.clientHeight));resume()
 }
});
function drive(d){dir=d;dest=null;door=null;resume()}
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('.drive [data-a]');
 if(!b||b.dataset.a==='enter')return;
 token=e.pointerId;b.setPointerCapture(token);drive(b.dataset.a==='left'?-1:1)
});
function release(e){if(token===e.pointerId){token=null;if(dir)stop()}}
addEventListener('pointerup',release);addEventListener('pointercancel',release);
addEventListener('keydown',e=>{
 if(e.key==='Escape'){rewind();return}
 if(overlay||cover||inWeek)return;
 if((e.key==='Enter'||e.key===' ')&&!e.repeat&&document.activeElement===document.body){
  const next=app.querySelector('.decisions .primary,.leadButtons .primary');
  if(next){e.preventDefault();next.click();return}
 }
 if(s.page==='street'){
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();if(!e.repeat)drive(e.key==='ArrowRight'?1:-1)}
  if(e.key==='Enter'&&document.activeElement===document.body)interact('enter')
 }
 if(s.page==='pin'&&/^[0-9]$/.test(e.key))interact('digit'+e.key);
 if(s.page==='pin'&&e.key==='Backspace')interact('digit⌫');
});
addEventListener('keyup',e=>{if(dir&&e.key.startsWith('Arrow'))stop()});
addEventListener('blur',()=>{if(dir)stop()});addEventListener('resize',resume);
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();dir=0;cancelAnimationFrame(raf);ctx?.suspend().catch(()=>{})}else resume()});
function bridge(){
 try{
 if(!tg&&window.Telegram?.WebApp?.initData){tg=Telegram.WebApp;tg.ready();tg.expand();tg.BackButton?.onClick(rewind)}
 if(tg?.BackButton)cover&&!overlay?tg.BackButton.hide():tg.BackButton.show()
 }catch{}
}
// Existing bookmarks resume at the same point in the new conversation.
$('#tgbridge').addEventListener('load',bridge);
render()
if(new URLSearchParams(location.search).get('chapter')==='week')interact('week');
else if(new URLSearchParams(location.search).has('prologue')){
 if(s.started)interact('recap');
 else interact('play');
}
})();
