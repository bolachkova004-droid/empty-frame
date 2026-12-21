'use strict';
(()=>{
const root=document.getElementById('club'), key='iris.aftersix.club1', names=['Мара','Беа','Зои','Лив'], faces=[6,2,0,1];
const valid=x=>/^[a-f0-9]{16}$/.test(x);
let invite=location.hash.slice(1), screen=valid(invite)?'online':'home', en=false, count=1, s=null, saved, mode='local', seat=0,unlocked=false, peek=-1, msg='', peer, clients=[], host, code='',timer,offline=false;
try{saved=JSON.parse(localStorage.getItem(key));en=JSON.parse(localStorage.getItem('iris.aftersix.1'))?.lang==='en'}catch{}
try{if(localStorage.getItem(key+'.en')!==null)en=localStorage.getItem(key+'.en')==='true'}catch{}
const t=x=>x.split('|')[en?0:1]||x;
const b=(id,label,style='')=>'<button type="button" class="'+style+'" data-do="'+id+'">'+label+'</button>';
const main=(id,label)=>b(id,label+'　→','go');
const small=x=>'<div class="tiny">'+x+'</div>';
const p=x=>'<p>'+x+'</p>';
const head=x=>'<h2>'+x+'</h2>';
const face=i=>{
 const cols=i<4?2:4,atlas=i<4?'cast33.webp':'ensemble.webp?v=22';
 return '<span class="portrait" aria-hidden="true" style="display:inline-block;flex:none;background:url(studio/'+atlas+') '+(i%cols*100/(cols-1))+'% '+(i>=cols?100:0)+'%/'+(100*cols)+'% 200% no-repeat"></span>'
};
const team=(j,n)=>names.filter((_,i)=>i%n===j).join(' + ');
const roles=n=>Array.from({length:n},(_,j)=>'<div class="role">'+names.map((_,i)=>i%n===j?face(i):'').join('')+'<span>'+(mode==='local'?'Игрок '+(j+1):seat===j?'Ты':'Игрок '+(j+1))+' · '+team(j,n)+'</span></div>').join('');
const mine=()=>mode==='local'?(s.phase==='cards'?names.findIndex((_,i)=>!s.shared.includes(i))%s.n:s.votes.indexOf(-1)):seat;
const current=()=>tale(s.path)[s.c];
function enter(){
 const d=current();
 s.phase=!d.next&&!d.options?'end':d.options?'choice':d.mail!=null?'cards':'scene';
 s.beat=s.turn===0?-4:0;s.action=false;s.card=0;s.shared=[];s.votes=Array(s.n).fill(-1);s.turn++;unlocked=false;peek=-1
}
function start(n){s={n,c:0,turn:0,path:[],result:-1,solved:0,edition:19};enter();update()}
function update(){
 if(mode!=='guest'){
  saved=s;try{localStorage.setItem(key,JSON.stringify(s))}catch{}
  if(mode==='host')clients.forEach((conn,j)=>{
   if(conn?.open)conn.send({...s,votes:s.votes.map((x,i)=>i===j+1||x===-1?x:-2)})
  })
 }
 draw()
}
function act(action,i,who,turn){
 if(!s||turn!==s.turn||who<0||who>=s.n||!Number.isInteger(i))return;
 const d=current();
 if(action==='solve'){
  if(i>=16?i===objects.gate(s):i===8?[1,18].includes(s.c):d.mail!=null&&i===(1<<d.mail)&&s.action&&(s.n===1||s.shared.length===4)){
   s.solved=(s.solved||0)|i;update()
  }
  return
 }
 if(objects.gate(s))return;
 if(action==='next'&&d.mail!=null&&!(s.solved&(1<<d.mail)))return;
 if(s.beat<lastBeat()||!s.action&&['choice','cards'].includes(s.phase))return;
 if(action==='next'&&who===0&&(s.phase==='scene'||s.phase==='cards'&&s.shared.length===4)){
  s.result=-1;s.c++;enter()
 }else if(action==='share'&&s.phase==='cards'&&i>=0&&i<4&&i%s.n===who&&!s.shared.includes(i)){
  s.shared.push(i)
 }else if(action==='vote'&&s.phase==='choice'&&s.votes[who]===-1&&[0,1].includes(i)){
  s.votes[who]=i;
  if(!s.votes.includes(-1)){
   s.result=s.votes.reduce((a,b)=>a+b,0);
   s.path.push(s.result*2===s.n?s.votes[d.lead%s.n]:Number(s.result*2>s.n));
   s.c++;enter()
  }
 }else return;
 update()
}
function play(action,i=0){
 const who=['next','solve'].includes(action)?0:mine();
 unlocked=false;peek=-1;
 if(mode==='guest'){if(host?.open)host.send([action,i,s.turn]);return}
 act(action,i,who,s.turn)
}
const next=label=>mode==='guest'?small('Дальше ведёт хозяйка комнаты'):main('next',label);
function paper(label,line,extra){
 return '<div class="slip"><small>'+label+'</small><b>'+line+'</b><span>'+extra+'</span></div>'
}
function featured(){
 if(s.c===0&&s.beat===2)return "";
 if([1,18].includes(s.c))return strip([0]);
 if(objects.gate(s))return '';
 const o=objects.get(s,t);
 if(!o)return '';
 if([5,6,20,26].includes(s.c)&&!o.done)return strip(s.c===5?[2,1]:s.c===20?[11]:[]);
 if([5,6,20,26].includes(s.c)&&o.done){
  const done={5:'Transfer cancelled|Перевод отменён',6:'Check the lock at 4B|Осмотреть замок 4B',20:'Inspect the key tray|Осмотреть ключи',26:'Check the lock at 2A|Осмотреть замок 2A'};
  o.label=t(done[s.c])
 }
 return b('object',tile(o.id)+'<span>'+o.label+'</span><span class="engrave">3D　↗</span>','propButton')
}
function evidenceArt(set,i){
 if(set===0&&i===2)return paper('ALICE　&　JUNE',t('Table 09|Стол № 9'),'Dan Rhodes　·　Eve Rhodes');
 if(set===0&&i===3)return paper('19:20　 /　 LIV FLORAL',t('Red roses|Красные розы'),t('Signature on file|Подпись получателя'));
 if(set===1&&i===0)return '<div class="timebar">02:08 ━━━━ ● ━━━ 02:19</div>';
 if(set===1&&i===2)return paper(t('Devices|Устройства'),t('Phone　01:55|Телефон　01:55'),t('Kitchen tablet　02:14|Планшет на кухне　02:14'));

 const id=[[2,null,null,2],[null,null,6,null],[8,7,null,null]][set][i];
 return id===null?'':strip([id])
}
function evidence(set,i){
 const pair=letters[set][i];
 return '<div class="note"><div class="role">'+face(i)+names[i]+' · '+t(pair[0])+'</div>'+evidenceArt(set,i)+t(pair[1])+'</div>'
}
function tile(n){
 const x=1+(n%4)*25,y=1+Math.floor(n/4)*25;
 return '<span class="filmTile item'+n+'" role="img" aria-label="'+t(captions[n])+'" style="background-position:'+((x-.6)/76*100)+'% '+((y-.6)/76*100)+'%"></span>'
}
function strip(ids){
 if(s.c===18&&!(s.solved&8))return '';
 if(s.c===1||s.c===18)return '<div class="filmRow">'+b('inspect',tile(s.solved&8?11:0)+'<span>'+t(s.solved&8?'K17 · Inspect again|K17 · Осмотреть снова':'Inspect the key in 3D|Осмотреть ключ в 3D')+'</span>','filmCard')+'</div>';
 return ids.length?'<div class="filmRow">'+ids.map(n=>b('zoom'+n,tile(n)+'<span>'+t(captions[n])+'　+</span>','filmCard')).join('')+'</div>':''
}
const dialog=document.createElement('dialog');
dialog.id='enlarge';document.body.append(dialog);
function zoom(n){
 const label=t(captions[n]);
 const notes={1:'Guests at table nine|Гости за девятым столом',2:'Saturday · Dinner|Суббота · Ужин',6:'Kitchen · Tablet|Кухня · Планшет',7:'Vera · 21:52',8:'Liv · 21:52',11:'K17 · Chelsea'};
 openObject({dialog,spec:{type:'print',id:n,label,heading:label,line:t('Tilt or flip the print.|Снимок можно наклонить и перевернуть.'),note:t(notes[n]||'After Six · New York')},t,tile,still:motionOff()})
}
dialog.onclick=e=>{if(e.target===dialog||(!dialog.querySelector('.lab')&&e.target.closest('button,.filmCards')))dialog.close()};
const whoID=[6,2,0,1,5,3,7];
function dialogue(){
 const [ids,...all]=screenplay(s.path)[s.c],lines=[s.c===18&&s.beat===0&&(s.solved&8)?'3K17. I’ve seen that stamp before. Bea, pass me your key again.|K17… Знакомое клеймо. Беа, дай-ка мне ещё раз твой ключ.':all[s.beat]];
 return featured()+'<div class="script">'+lines.map(line=>{
  const n=Number(line[0]),remote=(n>5&&!(n===6&&[6,7,25].includes(s.c)))||s.c===13&&n===4;
  const avatar=n<=6?face(n):n===7?'<span class="danFace"></span>':'<span class="initial">'+t(cast[n])[0]+'</span>';
  return '<div class="exchange '+(remote?'remote':'')+'" data-actor="'+(whoID[n]??-1)+'">'+avatar+'<div><strong>'+t(cast[n])+(remote?'　·　'+([2,13,21,23,30,31].includes(s.c)?'SMS':s.c===22?'◖ 0:14 · '+t('Transcript|Расшифровка'):t('Call|Звонок')):'')+'</strong><div class="talk">'+t(line.slice(1))+'</div></div></div>'
 }).join('')+'</div>'
}
function air(pic){
 const panes={cafe:[[60,0,16,39],[94,0,6,40]],call:[[0,0,22,93],[73,0,27,64]],late:[[59,0,41,38]],liv:[[73,0,27,52]]};
 const lights={cafe:[54,10],kit:[5,77],'kit-date':[8,80],'felix-coffee':[90,33],late:[86,48],eve:[4,32],sofa:[12,23]};
 const cups={cafe:[[22,79],[45,82],[68,83]],'felix-coffee':[[22,80],[75,82]],supper:[[27,81],[72,79]]};
 const drops=(panes[pic]||[]).map(([x,y,w,h])=>'<span class="rainPane" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%">'+Array.from({length:18},(_,i)=>'<i style="left:'+((i*37)%99)+'%;animation-delay:-'+(i*.83)+'s;animation-duration:'+(1.25+i%5*.31)+'s"></i>').join('')+'</span>').join('');
 const steam=(cups[pic]||[]).map(([x,y])=>'<svg aria-hidden="true" class="coffeeMist" style="left:'+x+'%;top:'+y+'%" viewBox="0 0 40 100"><path d="M17 105 C0 77 44 58 16 32 Q4 20 24 0"/><path d="M24 113 Q40 85 23 60 T29 1"/></svg>').join('');
 const lamp=lights[pic];
 return '<div class="weather" aria-hidden="true">'+drops+steam+(lamp?'<i class="warmLight" style="left:'+lamp[0]+'%;top:'+lamp[1]+'%"></i>':'')+'</div>'
}
let cues=[],paused=false;
try{paused=localStorage.getItem(key+'.paused')==='true'}catch{}
const motionOff=()=>paused||matchMedia('(prefers-reduced-motion: reduce)').matches;
function animate(){
 cues.forEach(clearTimeout);cues=[];
 const stage=root.querySelector('.panorama'),rows=[...root.querySelectorAll('.exchange')];
 const still=motionOff();document.body.classList.toggle('noClubMotion',still);
 if(s&&s.beat>=0&&stage){
  const script=screenplay(s.path)[s.c],line=script[s.beat+1];
  walk.sync({stage,c:s.c,path:s.path,cue:s.c+'-'+s.beat,first:s.beat===0,
   actor:!rows.length||rows[0].classList.contains('remote')?-1:s.c===18&&s.beat===0&&(s.solved&8)?3:+line[0],
   beat:s.beat,words:rows[0]?.querySelector(".talk")?.textContent||"",remote:!!rows[0]?.classList.contains("remote"),previousActor:s.beat>0?+script[s.beat][0]:-1,still,names:cast.slice(0,7).map(t),
   prop:[1,18].includes(s.c)?'key':objects.get(s,t)?.type||'print'})
 }else walk.sync(null);
 if(!rows.length||still){expressionRig.sync(root,still||walk.ready,0,true);return}
 let delay=0;
 rows.forEach((row,i)=>{
  const speak=()=>{
   rows.forEach(r=>r.classList.toggle('conversation',r===row));
   stage.dataset.speaker=row.dataset.actor;
   expressionRig.sync(root,walk.ready,s.c+'-'+i,walk.ready)
  };
  if(i)cues.push(setTimeout(speak,delay));else speak();
  delay+=Math.min(8500,Math.max(2700,row.innerText.length*65))
 })
}

const intro=[
 [1,'bea','Columnist|Журналистка','Girls, I’m moving in with Dan on Sunday! Coffee at six? I’ve got something to show you.|Девочки, в воскресенье переезжаю к Дэну! В шесть за кофе? Хочу вам кое-что показать.'],
 [0,'mara','Photographer|Фотограф','I’ll be there. I’m still sorting through last Saturday’s wedding photos. If I see one more ice swan…|Буду. Я всё ещё разбираю снимки с субботней свадьбы. Если я ещё раз увижу этого ледяного лебедя…'],
 [3,'liv','Florist|Флорист','I had to go back to that hotel twice with roses. Bea, tell me Dan finally fixed that little balcony. I’m bringing plants.|Я в тот отель дважды розы возила. Беа, скажи, что Дэн наконец починил балкон. Я вам цветы привезу.'],
 [2,'zoe','Gallery curator|Куратор галереи','Save me a seat. Vera says her brother’s got a surprise for you. Dan’s terrible at keeping secrets.|Займите мне место. Моя девушка Вера говорит, у её брата для тебя сюрприз. Странно, что Дэн ещё не проболтался.']
];
const prompts={30:'What should Bea do with her draft?|Что Беа сделает с колонкой?',2:'Who should Bea call?|Кому Беа позвонит первой?',7:'Who can help Bea check Eve’s story?|С кем Беа поговорит о залоге?',13:'Where will Mara meet Felix?|Где Мара встретится с Феликсом?',14:'What will Mara tell Felix?|Что Мара скажет Феликсу?',16:'What will Bea suggest?|Что Беа предложит Зои?',18:'How will Liv reach Kit?|Как Лив свяжется с Китом?',22:'Should Bea answer Dan?|Ответить Дэну?',26:'Where should the movers go?|Куда Беа отправит грузчиков?'};
const lastBeat=()=>screenplay(s.path)[s.c].length-2;
function advanceLabel(){
 if(mode==='guest')return small('Дальше ведёт хозяйка комнаты');
 return main('beat',s.beat===-1?'Встретиться в кафе':s.beat<0?'Следующее сообщение':'Дальше')
}
function introCard(){
 const [n,pic,role,line]=intro[s.beat+4];
 return '<div class="exchange conversation" data-actor="'+faces[n]+'">'+face(n)+'<div><strong>'+t(cast[n])+' · '+t(role)+'</strong><div class="talk">'+t(line)+'</div></div></div>'+advanceLabel()
}
function notebook(){
 const people=intro.map(([n,,role])=>'<div class="role">'+face(n)+t(cast[n])+' · '+t(role)+'</div>').join('');
 const facts=[
 [0,'Дэн — парень Беа и брат Веры. Вера встречается с Зои.'],
 [3,'Ева представилась женой Дэна. Беа была уверена, что они расстались.'],
 [7,'Клэр уже отдавала Дэну деньги за квартиру. Залог ей вернула Ева.'],
 [13,'Феликс работает в книжном. Сегодня у него свидание с Марой.'],
 [19,'Кит — пианист. Лив узнала на ключе бирку из его студии.']
 ].filter(([c])=>s.c>=c).map(([,line])=>p(line)).join('');
 const recap=[
  [0,'В воскресенье Беа собирается переехать к Дэну. Сегодня она хочет показать подругам его подарок.'],
  [2,'После встречи в кафе пришло новое сообщение. Беа решает, кому перезвонить.'],
  [3,'Ева назвалась женой Дэна. Беа хочет проверить, когда сделан свадебный снимок, прежде чем отправить залог.'],
  [6,'Беа отменила перевод и пришла к Еве проверить, подходит ли ключ Дэна к квартире 4B.'],
  [8,'Зои пыталась предупредить Клэр. Теперь нужно понять, кто писал с аккаунта Зои.'],
  [11,'Зои ушла от Веры и пришла к Лив в магазин. Ей нужно безопасное место на ночь.'],
  [13,'Грузчики приедут в воскресенье. У Беа остался один день на поиски жилья.'],
  [18,'Лив рассматривает подарок Дэна. Что за метка на бирке?'],
  [21,'Кит узнал ключ от своего старого шкафчика. Похоже, Дэн раздал такие ключи нескольким девушкам.'],
  [24,'Сегодня переезд. Беа смотрит квартиру над книжным и встречается с Клэр и Евой.'],
  [27,'Переезд позади. Пора узнать, чем закончились свидания Лив и Мары.'],
  [29,'Прошёл месяц. Подруги снова собираются вместе на выставке Зои.']
 ].filter(([c])=>s.c>=c).pop()[1];
 const history=s.beat<0?'':screenplay(s.path)[s.c].slice(1,s.beat+2).map(l=>p('<b>'+t(cast[+l[0]])+'</b>　'+t(l.slice(1)))).join('');
 dialog.innerHTML='<section class="guide"><button autofocus>Вернуться к игре　×</button>'+p(recap)+[(s.solved&8)&&'На бирке голубого ключа выбито K17.',(s.solved&1)&&'В субботу в 19:20 Дэн расписался за розы в отеле.',(s.solved&2)&&'Часы камеры отстают на четыре минуты. В 02:14 Зои была в студии.',(s.solved&4)&&'Фото с розовым навесом снято до сентября.'].concat([(s.solved&16)&&'Беа успела отменить перевод.',(s.solved&32)&&'Ключ Дэна не входит в замок 4B.',(s.solved&64)&&'На фото Кита есть зелёный ключ Клэр.',(s.solved&128)&&'В квартире 2А ручку нужно приподнять.']).filter(Boolean).map(p).join('')+head('Кто есть кто')+(s.n>1?roles(s.n):'')+people+facts+(history?head('Разговор')+history:'')+'</section>';dialog.showModal();dialog.scrollTop=0
}
function review(d){
 const list=s.n===1?[0,1,2,3]:s.shared;
 const ix=Math.min(s.card||0,list.length-1);
 return small('Улика '+(ix+1)+' из '+list.length)+evidence(d.mail,list[ix])+(ix<list.length-1?main('card','Следующая улика'):!(s.solved&(1<<d.mail))?main('investigate',t(['Inspect the wedding photo|Изучить снимок со свадьбы','Sync the clocks|Сверить часы','Compare the photos|Сравнить фотографии'][d.mail])):s.n===1?main('solo',t(d.next)):next(t(d.next)))+(ix?b('prevCard','‹ Предыдущая улика','quiet'):'')
}
function round(d){
 if(s.beat<0)return introCard();
 if(s.c===18&&!(s.solved&8))return dialogue()+main('inspect',t('Inspect the key in 3D|Осмотреть ключ в 3D'));
 const j=mine(),hand=mode==='local'&&s.n>1&&!unlocked;
 if(objects.gate(s))return dialogue()+main('object',objects.get(s,t).label);
 if(s.beat<lastBeat())return dialogue()+advanceLabel();
 if(s.phase==='end')return dialogue()+small('Конец · Между нами')+main('home','В меню главы');
 if(s.phase==='scene')return dialogue()+next(t(d.next));
 if(!s.action)return dialogue()+(mode==='guest'?small('Дальше ведёт хозяйка комнаты'):main('action',s.phase==='cards'?'Посмотреть улики':s.n===1?'Выбрать ответ':'Перейти к голосованию'));
 if(s.phase==='cards'&&(s.n===1||s.shared.length===4))return review(d);
 if(hand)return head('Игрок '+(j+1)+' · '+team(j,s.n))+p('Передайте экран. Остальные пока отвернитесь.')+main('unlock',s.phase==='cards'?'Прочитать лично':'Выбрать тайно');
 if(s.phase==='choice')return head(t(prompts[s.c]))+(s.n>1?small('Голосов · '+s.votes.filter(v=>v!==-1).length+' из '+s.n):'')+
  (s.votes[j]===-1?d.options.map((x,i)=>b('vote'+i,t(x),'answer')).join(''):p('Голос принят. Ждём остальных.'));
 const left=names.map((_,i)=>i).filter(i=>!s.shared.includes(i)),i=left.find(i=>i%s.n===j);
 return i==null?small('Ждём · '+left.map(i=>names[i]).join(', ')):
    (peek===i||mode==='local'?evidence(d.mail,i)+main('share'+i,'Показать всем'):main('peek'+i,'Прочитать лично · '+names[i]))
}
function topbar(){
 const lang=b('lang',en?'На русском':'English');
 if(!s)return '<div class="bar"><a href="./?v=club27">‹　After <i>Six</i></a>'+lang+'</div>';
 const motion=matchMedia('(prefers-reduced-motion: reduce)').matches?'':b('motion',paused?'Включить движение':'Остановить движение','motionSwitch');
 return '<div class="bar"><details class="settings"><summary>☰　Меню</summary><div>'+lang+motion+(mode==='host'&&!offline?b('local','Играть на одном экране'):'')+b('exit',mode==='local'?'К началу главы':'Выйти из комнаты')+'</div></details>'+(s.beat>=0&&walk.available?b('view',walk.enabled?'Вид 2D':'Войти в 3D'):'')+b('guide','Кто есть кто','guideBtn')+'</div>'
}

let previousLeaf;
function draw(){
 let pic='friends',speaker=-1,place='New York　 /　18:12',html='',title='Между нами';
 if(s){
  s.beat??=0;s.card??=0;
  const d=current();
  if(dialog.open&&dialog.dataset.c!==String(s.c))dialog.close();dialog.dataset.c=String(s.c);
  pic=s.c===6||s.c===7?'eve':d.pic;speaker=pic.startsWith('kit')?3:pic.startsWith('felix')?5:faces[d.lead];
  place=d.place;title=['Пятница','Суббота','Воскресенье','Месяц спустя'][d.day]+' · '+(s.c+1)+' / 32';
  if(s.beat<0){pic=intro[s.beat+4][1];place='New York · 17:45';title='Чат подруг · '+(s.beat+5)+' / 4'}
  html=round(d);
  
  if(offline&&s.phase!=='end')html=head('Связь прервалась')+p('Хозяйка может продолжить эту партию на своём устройстве.')+(mode==='host'?main('local','Продолжить вместе здесь'):b('home','В меню'))

 }else if(screen==='home'){
  const resume=saved&&(saved.phase!=='end'||(saved.beat??99)<screenplay(saved.path)[saved.c].length-2);
  html='<h1>Между нами</h1>'+p(t('Bea is moving in with her boyfriend Dan on Sunday. Tonight she’s meeting her three closest friends to show them what he gave her.|В воскресенье Беа переезжает к своему парню Дэну. Сегодня она собирает трёх близких подруг в кафе, чтобы показать им его подарок.'))+
   (resume?main('resume','Продолжить игру')+b('single','Начать заново','quiet'):main('single','Играть одной'))+b('group','Играть с подругами','answer')
 }else if(screen==='group'){
  html=head('Как будете играть?')+main('together','На одном экране')+b('online','Онлайн с разных устройств','answer')+b('home','Назад','quiet')
 }else if(screen==='together'){
  html=head('Сколько вас?')+'<div class="nums">'+[2,3,4].map(i=>b('num'+i,i,i===count?'on':'')).join('')+'</div>'+roles(count)+p('Читайте вместе, а для тайного выбора передавайте экран по очереди. При ничьей решает игрок за героиню сцены.')+main('start','Начать игру')+b('group','Назад','quiet')
 }else if(screen==='online'){
  html=head('С разных телефонов')+p('Одна из вас создаёт комнату и отправляет ссылку остальным. Соберитесь на звонке, чтобы обсуждать улики. Хозяйке нужно оставить игру открытой.')+
   (valid(invite)?'':main('create','Создать комнату'))+
   '<label>Код или ссылка<input id="code" autocapitalize="off" spellcheck="false" placeholder="Из приглашения" value="'+(valid(invite)?invite:'')+'"></label>'+main('join','Войти по приглашению')+
   p('<small>Для соединения используем PeerJS. При прямой связи участницы могут видеть IP друг друга. Отправляй ссылку только знакомым. Камера и микрофон игре не нужны.</small>')+b('home','Назад')
 }else if(screen==='lobby'){
  html=head('Кто уже здесь?')+roles(count)+(mode==='host'?'<input id="url" aria-label="Приглашение" readonly>'+b('copy','Скопировать ссылку')+small('Код · '+code)+(count>1?main('begin','Начать · '+count+' из 4'):p('Ждём хотя бы одну подругу.')):p('Когда все соберутся, хозяйка начнёт игру.'))+p('До начала игры роли могут измениться. Оставьте страницу открытой.')+b('home','Выйти')
 }else html=head(screen==='failed'?'Нет соединения':'Подключаемся…')+(screen==='failed'?p('Проверь код. Возможно, встреча уже началась или сеть блокирует соединение.')+b('retry','Попробовать ещё раз'):'')+b('home','К выбору режима');
 root.classList.toggle('playing',!!s);
 const markup=topbar()+'<div class="spread"><div class="screen panorama take-'+pic+'" data-speaker="'+speaker+'"><div class="view"><img class="room" alt="" data-shot="'+pic+'" src="'+(pic==='eve'?'art/keepsakes.webp?v=16':'art/retro-'+pic+'.webp')+'">'+air(pic)+'</div><div class="tag">'+place+'</div></div><div class="leaf">'+(s?small(title):'')+html+'<div id="notice" role="status"></div></div></div>';
 // Keep the live portrait rig, light and weather running across lines in a shot.
 const shot=root.querySelector('.panorama');
 if(s&&shot?.classList.contains('take-'+pic)){
  const template=document.createElement('template');template.innerHTML=markup;
  const get=sel=>template.content.querySelector(sel);
  root.querySelector('.bar').replaceWith(get('.bar'));
  if(previousLeaf!==title+html)root.querySelector('.leaf').replaceWith(get('.leaf'));
  shot.querySelector('.tag').textContent=place;
  shot.dataset.speaker=speaker
 }else root.innerHTML=markup;
 previousLeaf=title+html;
 if(document.getElementById('url'))document.getElementById('url').value=location.origin+location.pathname+'#'+code;
 animate();
}

function stop(){
 const old=peer;peer=null;host=null;clients=[];clearTimeout(timer);old?.destroy();mode='local';seat=0;offline=false;unlocked=false;peek=-1
}
function fail(){
 if(s){offline=true;draw();return}
 stop();screen='failed';draw()
}
function lobby(){
 count=clients.length+1;screen='lobby';clearTimeout(timer);
 clients.forEach((c,j)=>c.send([count,j+1]));draw()
}
function validState(x){
 const num=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
 const list=(a,n)=>Array.isArray(a)&&a.length<=4&&a.every(i=>num(i,n));
 return x&&Number.isInteger(x.beat)&&x.beat>=(x.c===0?-4:0)&&num(x.card,4)&&x.n===count&&num(x.c,tale([]).length)&&num(x.turn,1e6)&&
 ['scene','cards','choice','end'].includes(x.phase)&&list(x.shared,4)&&num(x.result+1,6)&&
 Array.isArray(x.path)&&x.path.length<=9&&num(x.solved??0,256)&&x.path.every(i=>num(i,2))&&x.beat<screenplay(x.path)[x.c].length-1&&Array.isArray(x.votes)&&x.votes.length===count&&x.votes.every(i=>num(i+2,4))
}
function watch(c,local,lost){
 let last=Date.now();
 c.on('data',x=>{
  last=Date.now();
  if(x==='ping'&&c.open)c.send('pong');
  if(x==='bye')lost()
 });
 const pulse=setInterval(()=>{
  if(peer!==local||!c.open){clearInterval(pulse);return}
  if(Date.now()-last>22000){clearInterval(pulse);lost();c.close();return}
  c.send('ping')
 },4000);
 c.on('close',()=>clearInterval(pulse))
}
addEventListener('pagehide',()=>{
 if(!peer)return;
 for(const c of [host,...clients])if(c?.open)c.send('bye');
 stop()
});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
function connect(join){
 stop();screen='connecting';mode=join?'guest':'host';draw();
 const token=timer=setTimeout(fail,21000);
 function run(){
  if(token!==timer||screen!=='connecting')return;
  try{
   code=join?invite:Array.from(crypto.getRandomValues(new Uint8Array(8)),i=>i.toString(16).padStart(2,'0')).join('');
   const local=peer=new Peer(join?undefined:'irissix'+code,{debug:0});
   local.on('error',e=>{if(peer===local&&(!s||join)&&e.type!=='webrtc')fail()});
   local.on('open',()=>{
    if(peer!==local)return;
    if(!join){lobby();return}
    const c=host=local.connect('irissix'+code,{reliable:true,serialization:'json'});
    const lost=()=>{if(peer===local)fail()};
    c.on('open',()=>watch(c,local,lost));c.on('close',lost);c.on('error',lost);
    c.on('data',x=>{
     if(peer!==local||typeof x==='string')return;
     if(!s&&Array.isArray(x)&&[2,3,4].includes(x[0])&&Number.isInteger(x[1])&&x[1]>0&&x[1]<x[0]){
      [count,seat]=x;screen='lobby';clearTimeout(timer);draw()
     }else if(screen==='lobby'&&validState(x)){
      if(x.turn===s?.turn)x.card=s.card;else{x.card=0;peek=-1;window.scrollTo(0,0)}
      s=x;update()
     }else lost()
    })
   });
   local.on('connection',c=>{
    if(join||s||clients.length>=3||peer!==local){c.on('open',()=>{c.send(null);setTimeout(()=>c.close(),200)});return}
    c.on('open',()=>{
     if(s||clients.length>=3||peer!==local){c.close();return}
     clients.push(c);watch(c,local,leave);lobby()
    });
    c.on('data',a=>{
     const j=clients.indexOf(c);
     if(peer===local&&s&&j>=0&&Array.isArray(a)&&a.length===3)act(a[0],a[1],j+1,a[2])
    });
    function leave(){
     if(peer!==local||!clients.includes(c))return;
     if(s){if(s.phase!=='end')fail()}else{clients.splice(clients.indexOf(c),1);lobby()}
    }
    c.on('close',leave);c.on('error',leave)
   })
  }catch{fail()}
 }
 if(window.Peer)return run();
 const js=document.createElement('script');js.src='peer.js?v=165';js.onload=run;js.onerror=()=>{if(token===timer)fail()};document.head.append(js)
}
document.addEventListener('click',e=>{const menu=root.querySelector('.settings[open]');if(menu&&!menu.contains(e.target))menu.open=false});
root.onclick=async e=>{
 const id=e.target.closest('button')?.dataset.do;if(!id)return;
 const i=Number(id.slice(-1));
 if(id==='object'){
  const spec=objects.get(s,t),scene=s.c;
  if(spec)searchProp({dialog,spec,solve:i=>{if(s?.c===scene&&objects.gate(s)===i)play('solve',i)},t,tile,still:motionOff()});
  return
 }
 if(id==='inspect'||id==='investigate'){
  const bit=id==='inspect'?8:1<<current().mail;
  investigate({dialog,bit,t,tile,still:motionOff(),solve:i=>{if(!(s.solved&i))play('solve',i)}});return
 }
 if(id==='view'){walk.toggle();draw();return}
 if(id==='guide'){root.querySelector('.settings').open=false;notebook();return}
 if(id==='group'||id==='together'){screen=id;count=2;draw();return}
 if(id==='beat'||id==='action'){
  if(mode==='guest'||objects.gate(s))return;
  if(id==='beat')s.beat++;else s.action=true;
  s.turn++;update();window.scrollTo(0,0);return
 }
 if(id==='card'||id==='prevCard'){
  s.card=(s.card||0)+(id==='card'?1:-1);if(mode==='local')update();else draw();window.scrollTo(0,0);return
 }
 if(id==='motion'){root.querySelector('.settings').open=false;paused=!paused;try{localStorage.setItem(key+'.paused',String(paused))}catch{}e.target.textContent=paused?'Включить движение':'Остановить движение';root.querySelectorAll('.exchange').forEach(r=>r.classList.remove('conversation'));animate();return}
 if(id.startsWith('zoom')){zoom(Number(id.slice(4)));return}
 if(id==='lang'){en=!en;try{localStorage.setItem(key+'.en',String(en))}catch{}draw();return}
 if(id.startsWith('num')){count=i;draw();return}
 if(id==='start'||id==='begin'||id==='single'){
  if(saved&&(saved.phase!=='end'||(saved.beat??99)<screenplay(saved.path)[saved.c].length-2)&&!confirm('Заменить сохранение «Между нами» новой партией?'))return;
  start(id==='single'?1:count)
 }else if(id==='resume'){s=saved;
  if(!s.edition){
   for(const [chapter,beat,bit] of [[5,1,16],[6,0,32],[20,2,64],[26,0,128]]){
    if(s.c>chapter||s.c===chapter&&s.beat>beat)s.solved=(s.solved||0)|bit
   }
   s.edition=19
  }
  if(s.c===30&&s.phase==='scene'){s.phase='choice';s.action=false}
  if(s.c===18&&!s.solved){s.beat=0;s.action=false}
  update()}
 else if(id==='unlock'){unlocked=true;draw()}
 else if(id.startsWith('peek')){peek=i;draw()}
 else if(id.startsWith('share'))play('share',i);
 else if(id.startsWith('vote'))play('vote',i);
 else if(id==='solo'){s.shared=[0,1,2,3];play('next')}
 else if(id==='next')play('next');
 else if(id==='online'||id==='retry'){screen='online';draw()}
 else if(id==='join'){
  const x=document.getElementById('code').value.trim().split('#').pop().toLowerCase();
  if(!valid(x)){document.getElementById('notice').textContent='Нужны все 16 знаков кода.';return}
  invite=x;connect(true)
 }else if(id==='create')connect(false);
 else if(id==='copy'){
  const input=document.getElementById('url');input.select();
  try{await navigator.clipboard.writeText(input.value);e.target.textContent='Ссылка скопирована'}catch{e.target.textContent='Скопируй выделенную ссылку'}
  return
 }else if(id==='local'){
  if(!confirm('Закрыть комнату и продолжить по очереди здесь?'))return;
  stop();update()
 }else if(id==='home'||id==='exit'){
  if(mode!=='local'&&s&&s.phase!=='end'&&!confirm('Выйти? Онлайн-партия прервётся для всех. Сохранение останется у хозяйки.'))return;
  stop();s=null;count=1;screen='home';invite='';if(location.hash)history.replaceState(null,'',location.pathname);draw()
 }
 window.scrollTo(0,0)
};
draw();
})();
