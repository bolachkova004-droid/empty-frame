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
const face=i=>'<img alt="" class="portrait" src="art/retro-face'+faces[i]+'.webp">';
const team=(j,n)=>names.filter((_,i)=>i%n===j).join(' + ');
const roles=n=>Array.from({length:n},(_,j)=>'<div class="role">'+names.map((_,i)=>i%n===j?face(i):'').join('')+'<span>'+(mode==='local'?'Игрок '+(j+1):seat===j?'Ты':'Игрок '+(j+1))+' · '+team(j,n)+'</span></div>').join('');
const mine=()=>mode==='local'?(s.phase==='cards'?names.findIndex((_,i)=>!s.shared.includes(i))%s.n:s.votes.indexOf(-1)):seat;
const current=()=>tale(s.path)[s.c];
function enter(){
 const d=current();
 s.phase=!d.next&&!d.options?'end':d.options?'choice':d.mail!=null?'cards':'scene';
 s.shared=[];s.votes=Array(s.n).fill(-1);s.turn++;unlocked=false;peek=-1
}
function start(n){s={n,c:0,turn:0,path:[],result:-1};enter();update()}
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
 const who=action==='next'?0:mine();
 unlocked=false;peek=-1;
 if(mode==='guest'){if(host?.open)host.send([action,i,s.turn]);return}
 act(action,i,who,s.turn)
}
const next=label=>mode==='guest'?small('Дальше ведёт хозяйка комнаты'):main('next',label);
function paper(label,line,extra){
 return '<div class="slip"><small>'+label+'</small><b>'+line+'</b><span>'+extra+'</span></div>'
}
function prop(){
 switch(s.c){
 case 5:return paper(t('Transfer cancelled|Перевод отменён'),'$1,800.00','Bea　→　Dan Rhodes');
 case 10:return paper('02:14　·　'+t('Group chat|Общий чат'),t('Stop inviting me. Vera was right about you.|Хватит меня звать. Вера была права насчёт вас.'),t('Zoe · Sent from tablet|Зои · С планшета'));
 case 12:return '<div class="note">'+small('Vera　·　21:53')+t(letters[2][2][1])+'</div>';
 case 25:return paper('MAY　·　'+t('Deposit|Залог'),'Claire　→　Dan Rhodes',t('Refunded by Eve Rhodes|Деньги вернула Ева Роудс'));
 case 29:return paper('CHELSEA　/　NEW YORK','✦　'+t('Opening night|Открытие выставки')+'　✦',t('4 guests · 18:00|4 гостя · 18:00'));
 default:return ''
 }
}
function evidenceArt(set,i){
 if(set===0&&i===2)return paper('ALICE　&　JUNE',t('Table 09|Стол № 9'),'Dan Rhodes　·　Eve Rhodes');
 if(set===0&&i===3)return paper('19:20　 /　 LIV FLORAL',t('Red roses|Красные розы'),t('Signed by Dan Rhodes|Получил Дэн Роудс'));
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
 return ids.length?'<div class="filmRow">'+ids.map(n=>b('zoom'+n,tile(n)+'<span>'+t(captions[n])+'　+</span>','filmCard')).join('')+'</div>':''
}
const dialog=document.createElement('dialog');
dialog.id='enlarge';document.body.append(dialog);
function zoom(n){
 const ids=screenplay(s.path)[s.c][0].filter(i=>s.c!==6||i!==4);
 dialog.innerHTML='<div class="filmCards">'+(ids.includes(n)?[n,...ids.filter(x=>x!==n)]:[n]).map(k=>'<div>'+tile(k)+t(captions[k])+'</div>').join('')+'</div><button autofocus>Закрыть　×</button>';
 dialog.showModal()
}
dialog.onclick=()=>dialog.close();
const whoID=[6,2,0,1,5,3,7];
function dialogue(){
 const [ids,...lines]=screenplay(s.path)[s.c];
 return strip([6,7].includes(s.c)?ids.filter(i=>i!==4):ids)+prop()+'<div class="script">'+lines.map(line=>{
  const n=Number(line[0]),remote=(n>5&&!(n===6&&[6,7,25].includes(s.c)))||s.c===13&&n===4;
  const avatar=n<6?'<img alt="" class="portrait" src="art/retro-face'+whoID[n]+'.webp">':n===6?tile(4):n===7?'<span class="danFace"></span>':'<span class="initial">'+t(cast[n])[0]+'</span>';
  return '<div class="exchange '+(remote?'remote':'')+'" data-actor="'+(whoID[n]??-1)+'">'+avatar+'<div><strong>'+t(cast[n])+(remote?'　·　'+([2,13,21,23].includes(s.c)?'SMS':s.c===22?'◖ 0:14 · '+t('Transcript|Расшифровка'):t('Call|Звонок')):'')+'</strong><div class="talk">'+t(line.slice(1))+'</div></div></div>'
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
 if(!rows.length||still){expressionRig.sync(root,still,0,true);return}
 let delay=0;
 rows.forEach((row,i)=>{
  const speak=()=>{
   rows.forEach(r=>r.classList.toggle('conversation',r===row));
   stage.dataset.speaker=row.dataset.actor;
   expressionRig.sync(root,false,s.c+'-'+i,false)
  };
  if(i)cues.push(setTimeout(speak,delay));else speak();
  delay+=Math.min(8500,Math.max(2700,row.innerText.length*65))
 })
}

function round(d){
 const j=mine(),hand=mode==='local'&&s.n>1&&!unlocked;
 let content=(s.c===0?head(t('The blue key|Голубой ключ')):'')+
 (s.result>=0&&s.n>1?small('Голоса · '+(s.n-s.result)+' / '+s.result+(2*s.result===s.n?' · решила '+names[tale(s.path)[s.c-1].lead]:'')):'')+
 dialogue();
 if(!s.c&&s.n>1)content+='<details open><summary>Кто за кого играет</summary>'+roles(s.n)+p('Обсуждайте события вместе. В ключевые моменты каждая голосует тайно. При ничьей решает игрок за героиню сцены.')+'</details>';
 if(s.phase==='end')return content+small('Конец · Между нами')+main('home','В меню главы');
 if(s.phase==='scene')return content+next(t(d.next));
 if(s.phase==='cards'&&s.n===1)return content+names.map((name,i)=>'<details><summary>'+name+'　·　'+t(letters[d.mail][i][0])+'</summary>'+evidenceArt(d.mail,i)+p(t(letters[d.mail][i][1]))+'</details>').join('')+main('solo',t(d.next));
 if(s.phase==='cards'&&s.shared.length===4)return content+s.shared.map(i=>evidence(d.mail,i)).join('')+next(t(d.next));
 if(hand)return content+head('Игрок '+(j+1)+' · '+team(j,s.n))+p('Передайте экран. Остальные пока отвернитесь.')+main('unlock',s.phase==='cards'?'Прочитать лично':'Выбрать тайно');
 if(s.phase==='choice')return content+(s.n>1?small('Решение · '+names[d.lead]+' · '+s.votes.filter(v=>v!==-1).length+' из '+s.n+' голосов'):'')+
  (s.votes[j]===-1?d.options.map((x,i)=>b('vote'+i,t(x),'answer')).join(''):p('Голос принят. Ждём остальных.'));
 const left=names.map((_,i)=>i).filter(i=>!s.shared.includes(i)),i=left.find(i=>i%s.n===j);
 return content+(i==null?small('Ждём · '+left.map(i=>names[i]).join(', ')):
    (peek===i||mode==='local'?evidence(d.mail,i)+main('share'+i,'Показать всем'):main('peek'+i,'Прочитать лично · '+names[i])))+
  (s.shared.length?'<details><summary>Уже в чате · '+s.shared.length+' / 4</summary>'+s.shared.map(i=>evidence(d.mail,i)).join('')+'</details>':'')
}
function draw(){
 let pic='friends',speaker=-1,place='New York　 /　18:12',html='',title='Между нами';
 if(s){
  const d=current();
  if(dialog.open&&dialog.dataset.c!==String(s.c))dialog.close();dialog.dataset.c=String(s.c);
  pic=s.c===6||s.c===7?'eve':d.pic;speaker=pic.startsWith('kit')?3:pic.startsWith('felix')?5:faces[d.lead];
  place=d.place;title=['Пятница','Суббота','Воскресенье','Месяц спустя'][d.day]+' · '+(s.c+1)+' / 32';
  html=(mode!=='local'&&s.phase!=='end'?small('Ты · '+team(seat,s.n)):'')+round(d);
  if(s.phase!=='end'&&mode==='host')html+=b('local','Продолжить на одном экране','quiet');
  if(offline&&s.phase!=='end')html=head('Связь прервалась')+p('Хозяйка может продолжить эту партию на своём устройстве.')+(mode==='host'?main('local','Продолжить вместе здесь'):b('home','В меню'))

 }else if(screen==='home'){
  html='<h1>Между нами</h1>'+p(t('Bea’s boyfriend wants them to move in together. His wife wants to talk. The movers are due in two days. Where will Bea go?|Дэн предложил Беа съехаться. А его жена предложила встретиться. До переезда два дня. Куда теперь везти вещи?'))+
   (saved&&saved.phase!=='end'?main('resume','Продолжить здесь · сцена '+(saved.c+1)):'')+
   small('Сколько вас за одним экраном?')+'<div class="nums">'+[1,2,3,4].map(i=>b('num'+i,i===1?'Соло':i,i===count?'on':'')).join('')+'</div>'+
   main('start',count===1?'Играть одной':'Играть по очереди')+b('online','Онлайн с подругами　↗','answer')+small('Измена · давление в отношениях · шантаж')
 }else if(screen==='online'){
  html=head('С разных телефонов')+p('Одна из вас создаёт комнату и отправляет ссылку остальным. Соберитесь на звонке, чтобы обсуждать улики. Хозяйке нужно оставить игру открытой.')+
   (valid(invite)?'':main('create','Создать комнату'))+
   '<label>Код или ссылка<input id="code" autocapitalize="off" spellcheck="false" placeholder="Из приглашения" value="'+(valid(invite)?invite:'')+'"></label>'+main('join','Войти по приглашению')+
   p('<small>Для соединения используем PeerJS. При прямой связи участницы могут видеть IP друг друга. Отправляй ссылку только знакомым. Камера и микрофон игре не нужны.</small>')+b('home','Назад')
 }else if(screen==='lobby'){
  html=head('Кто уже здесь?')+roles(count)+(mode==='host'?'<input id="url" aria-label="Приглашение" readonly>'+b('copy','Скопировать ссылку')+small('Код · '+code)+(count>1?main('begin','Начать · '+count+' из 4'):p('Ждём хотя бы одну подругу.')):p('Когда все соберутся, хозяйка начнёт игру.'))+p('До начала игры роли могут измениться. Оставьте страницу открытой.')+b('home','Выйти')
 }else html=head(screen==='failed'?'Нет соединения':'Подключаемся…')+(screen==='failed'?p('Проверь код. Возможно, встреча уже началась или сеть блокирует соединение.')+b('retry','Попробовать ещё раз'):'')+b('home','К выбору режима');
 root.classList.toggle('playing',!!s);
 root.innerHTML='<div class="bar"><a href="./?v=club16">‹　After <i>Six</i></a>'+(s&&!matchMedia('(prefers-reduced-motion: reduce)').matches?b('motion',paused?'▷ Движение':'Ⅱ Движение','motionSwitch'):'')+b('lang',en?'На русском':'English')+'</div><div class="spread"><div class="screen panorama take-'+pic+'" data-speaker="'+speaker+'"><div class="view"><img class="room" alt="" data-shot="'+pic+'" src="'+(pic==='eve'?'art/keepsakes.webp?v=16':'art/retro-'+pic+'.webp')+'">'+air(pic)+'</div><div class="tag">'+place+'</div></div><div class="leaf">'+small('After Six　✦　'+title)+html+'<div id="notice" role="status"></div></div></div>'+(s&&s.phase!=='end'?b('exit',mode==='local'?'В меню главы':'Выйти из комнаты','quiet'):'');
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
 return x&&x.n===count&&num(x.c,tale([]).length)&&num(x.turn,1e6)&&
 ['scene','cards','choice','end'].includes(x.phase)&&list(x.shared,4)&&num(x.result+1,6)&&
 Array.isArray(x.path)&&x.path.length<=8&&x.path.every(i=>num(i,2))&&Array.isArray(x.votes)&&x.votes.length===count&&x.votes.every(i=>num(i+2,4))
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
      if(x.turn!==s?.turn){peek=-1;window.scrollTo(0,0)}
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
root.onclick=async e=>{
 const id=e.target.closest('button')?.dataset.do;if(!id)return;
 const i=Number(id.slice(-1));
 if(id==='motion'){paused=!paused;try{localStorage.setItem(key+'.paused',String(paused))}catch{}e.target.textContent=paused?'▷ Движение':'Ⅱ Движение';root.querySelectorAll('.exchange').forEach(r=>r.classList.remove('conversation'));animate();return}
 if(id.startsWith('zoom')){zoom(Number(id.slice(4)));return}
 if(id==='lang'){en=!en;try{localStorage.setItem(key+'.en',String(en))}catch{}draw();return}
 if(id.startsWith('num')){count=i;draw();return}
 if(id==='start'||id==='begin'){
  if(saved&&saved.phase!=='end'&&!confirm('Заменить сохранение «Между нами» новой партией?'))return;
  start(count)
 }else if(id==='resume'){s=saved;update()}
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
