'use strict';
const names=['Zoe','Liv','Bea','Kit','Adrian','Felix','Mara','New York'];
const namesRu=['Зои','Лив','Беа','Кит','Эдриан','Феликс','Мара','Нью-Йорк'];
const roles=['амбициозный куратор','владелица цветочного бизнеса','колумнистка об отношениях','пианист','арт-директор, бывший Мары','владелец книжного'];
const heroines=[
 {id:6,name:'Mara|Мара',role:'Photographer|Фотограф',want:'My first billboard goes up at six. I’ve made Mom promise not to stand in traffic for a photo.|В шесть покажут мою первую рекламу. Мама обещала, что ради фото не выйдет на проезжую часть.',need:'Check which files went to the hotel.|Проверить, какие файлы ушли в отель.'},
 {id:2,name:'Bea|Беа',role:'Columnist|Колумнистка',want:'I write a dating column. You three get the bits my editor will never see.|Веду колонку о свиданиях. Всё, что я не покажу редактору, достаётся вам троим.',need:'Find the original message.|Найти своё сообщение в чате.'},
 {id:0,name:'Zoe|Зои',role:'Curator|Куратор',want:'I ran last night’s reading at the bookshop. Has anyone seen my pink jacket?|Вчера вела вечер в книжном. Девочки, кто-нибудь видел мой розовый пиджак?',need:'Check the campaign brief.|Сверить задание отеля с макетом.'},
 {id:1,name:'Liv|Лив',role:'Florist|Флорист',want:'It’s in my flower shop, on top of a very expensive box of roses. Come get it.|Он у меня в цветочной, на коробке очень дорогих роз. Забери, пожалуйста.',need:'Collect the $600 the hotel still owes me.|Получить от отеля оставшиеся 600 долларов.'}
];
const locations=['Квартира','Кафе','Цветочная','Книжный','Джаз-клуб','Отель'];
const places=['home','cafe','flowers','books','jazz','hotel'];
const manPlace={3:4,4:5,5:3,6:1};
const times=['Пт · 18:01','Пт · 18:20','Пт · 19:10','Пт · 20:05','Пт · 23:40','Сб · 13:15','Сб · 19:30','Сб · 23:25','Вс · 19:45','Пн · 06:10'];
const wardrobe=['Scarlet · Красное платье','SoHo · Костюм с кедами','Downtown · Джинсы и водолазка','Noir · Шёлк и кожаная куртка'];
const beauty = {
 lip: {label:'Помада', options:[
  {name:'Чайная роза', color:'#b77e73'},
  {name:'Вишнёвый лак', color:'#a72848'},
  {name:'Красный бархат', color:'#be3c2b'}
 ]},
 eye: {label:'Тени', options:[
  {name:'Шампань', color:'#d5b58c'},
  {name:'Дымчатый тауп', color:'#61515b'},
  {name:'Бронза', color:'#ae7245'}
 ]},
 scent: {label:'Парфюм', options:[
  {name:'Белый ирис', color:'#ab9fb6', note:'Ирис и прохладная пудра'},
  {name:'Амбра', color:'#d9a25d', note:'Тёплая амбра и ваниль'},
  {name:'Чёрный чай', color:'#9e6654', note:'Чёрный чай и бергамот'}
 ]}
};
const beaTexts = [
 "Mara, can you call me? I’m on Houston. I’ve watched your ad go round four times.|Мар, набери меня, а? Я на Хьюстон. Уже четвёртый раз смотрю твою рекламу.",
 ["Did you get a video?|Успела снять?","Yes. Sorry about the bit where I drop my coffee.|Да. Извини за тот момент, где я роняю кофе."],
 ["Want me to come get you?|За тобой приехать?","I’m two blocks from the café. I’ll save us the booth.|Я в двух кварталах от кафе. Займу наш столик."]
];
const styleLine=[
 "The red dress is doing all the talking. I’ll try to get a word in.|Красное платье уже всё сказало за тебя. Попробую вставить хоть слово.",
 "A suit and sneakers. Are we signing a deal or running away?|Костюм и кеды. Мы заключаем сделку или сбегаем?",
 "Jeans. Good. I know a fire escape with a better view than the hotel.|Джинсы. Отлично. Я знаю пожарную лестницу, откуда вид лучше, чем из отеля.",
 "Silk and leather. I can’t tell if you’re here to dance or steal my car.|Шёлк и кожа. Ты пришла танцевать или угнать мою машину."
];
const clues={
 3:"The reading started at 8:40 pm. The third speaker came on 15 minutes later.|Чтения начались в 20:40. Третья участница вышла через 15 минут.",
 4:"The archive code is the time on the photo, in 24-hour format. The camera was 7 minutes fast.|Код архива совпадает со временем на снимке в 24-часовом формате. Камера спешила на 7 минут.",
 5:"The photo was taken 6 minutes BEFORE the third speaker came on.|Снимок сделали за 6 минут ДО выхода третьей участницы."
};
const texts={
  3:["You left a lens cap on my piano. Is that how photographers flirt?|Ты оставила крышку объектива на моём рояле. Фотографы так флиртуют?",
   ["Only with good pianists.|Только с хорошими пианистами.","I’ll practise till you get here.|Буду репетировать до твоего прихода."],
   ["Kit, did you record the reading last night?|Кит, ты вчера записывал чтения?","Yes. You can listen after sound check.|Да. Послушаешь после саундчека."]],
  4:["I just saw your photo on Houston Street. Can we talk before you call my boss?|Увидел твой снимок на Хьюстон-стрит. Поговорим, пока ты не позвонила моему боссу?",
   ["You still owe me dinner.|Ты всё ещё должен мне ужин.","And a real apology. Two separate things.|И нормальное извинение. Это две разные вещи."],
   ["Send me the original brief, please.|Пришли исходное задание, пожалуйста.","On it. Meet me in the hotel lobby.|Уже ищу. Встретимся в холле отеля."]],
  5:["Felix from the bookshop. I still have the event folder from that reading. I think you should see it.|Это Феликс из книжного. У меня осталась папка с материалами тех чтений. Думаю, тебе стоит её увидеть.",
   ["What time do you close? I could bring dinner.|Во сколько закрываешься? Я могу захватить ужин.","Nine. There’s a dumpling place next door. I’ll get plates.|В девять. Тут за углом отличные дамплинги. С меня тарелки."],
   ["Can you keep the original version?|Можешь сохранить исходную версию?","Already copied it. I’ll show you in person.|Уже сделал копию. Покажу при встрече."]]
};
const invitations={
 3:["One night before the tour. Come play a terrible duet with me?|Один вечер до гастролей. Сыграем ужасный дуэт?","I’ve saved the easy half of the piano for you.|Для тебя придержал лёгкую половину рояля."],
 4:["Can we try dinner again? This time I’ll leave my phone at reception.|Попробуем ещё раз поужинать? Телефон оставлю на ресепшене.","The terrace. I’m already here. For once.|На террасе. Я уже здесь. Хоть раз."],
 5:["Two coffees, one bookshop, no customers. Is that a date?|Два кофе, один книжный и ни одного покупателя. Это свидание?","I’m putting up the CLOSED sign. First time I’ve enjoyed doing it.|Вешаю табличку «Закрыто». Впервые с удовольствием."]
};
const pick=(label,next,key,val)=>[label,next,key,val];
function scenes(s){
 const {flags:f,look,meet:m,partner:r}=s, warm=i=>f['text'+i]==='warm',first=i=>i===m;
 const scene=(bg,lines,opts=[],actors=[])=>({bg,lines,opts,actors}),
 say=(person,t)=>[person,t], you=t=>[6,t], nar=t=>[7,t];
 const g={
 intro:scene('laptop',[
  nar("At six my phone lights up. Mom sends a photo of my first billboard. Her thumb covers half of it. Bea calls before I can zoom in.|В шесть мама присылает фото моего первого билборда. Половину закрыла пальцем. Я ещё увеличиваю снимок, когда звонит Беа."),
  say(2,"Mara, read the line under the taxi. Out loud.|Мар, прочитай, что там под такси. Вслух."),
  you("“He calls me baby. His doorman calls me Thursday.” Wait. You sent us that last night.|«Он зовёт меня малышкой. А его швейцар — Мисс Четверг». Погоди. Ты же вчера нам это написала."),
  say(2,"Yeah. Now his doorman’s sent it back to me. With a little thumbs-up. Can you come to the café?|Ага. А теперь его швейцар прислал это мне. С пальцем вверх. Приедешь в кафе?")
 ],[pick('Get dressed for the café|Собраться в кафе','dress1')]),
 cafe:scene('cafe',[
  say(1,"Bea, eat half my toast. You’ve been stirring an empty cup for ten minutes.|Беа, возьми половину тоста. Ты уже десять минут мешаешь ложкой в пустой чашке."),
  say(0,"I’ve got the hotel on hold. On Sunday the same ad goes into the back of every cab they booked.|У меня отель на второй линии. В воскресенье эту же рекламу пустят в такси. Во всех машинах, за которые они заплатили."),
  say(2,"I told my sister I’d left him in May. She just texted, “How many Thursdays since May, Bea?”|Я сказала сестре, что бросила его в мае. Она сейчас пишет мне «Беа, а сколько четвергов прошло с мая?»")
 ],[pick("Here, take my toast too. What happened in May?|Держи и мой тост. А что случилось в мае?","cafe2","bea","listen"),pick("Did you use that line at the reading?|Ты вчера читала эту шутку в книжном?","cafe2","bea","ask")],[2,0,1]),
 cafe2:scene('cafe',[
  say(2,f.bea==='listen'?"I left. Then he got a dog. I went back to meet her. Anyway, I wrote the whole thing down for last night’s reading.|Я ушла. Потом он завёл собаку. Я зашла познакомиться с ней. В общем, я всё это записала ко вчерашним чтениям.":"I nearly did. Then I saw his sister in the front row and read the one about my dentist instead.|Чуть было. Увидела его сестру в первом ряду и прочла историю про своего стоматолога."),
  say(0,"Hang on. Was it still on the little screen by the microphone?|Погоди. А на экранчике рядом с микрофоном текст остался?"),
  say(2,"Oh God. Yes. Felix had my notes open. I’ll send you the chat so you can check the time.|Ой. Да. У Феликса были открыты мои заметки. Сейчас пришлю тебе скрин чата, посмотри на время."),
  say(1,"The hotel sent me a list of everyone who worked that night. It’s at the shop, under Zoe’s jacket.|Отель прислал список всех, кто работал в тот вечер. Он у меня в магазине, под пиджаком Зои.")
 ],[pick("Who checks first?|Кто проверит свою версию?","pov")],[2,0,1]),
 flowers:scene('flowers',[
  say(1,"Found the list. And look what came in under it. They want roses for Sunday. A hundred of them.|Нашла список. А вот и новый заказ. Им на воскресенье нужны розы. Сто штук."),
  you("Did they ever pay you for Thursday?|Они хоть за четверг заплатили?"),
  say(1,"Still six hundred short. I’ve typed “Sorry to bother you” three times. Here, you do it.|Ещё шестьсот должны. Я уже три раза написала «Извините за беспокойство». На, напиши ты.")
 ],[pick("Please send the remaining $600 today.|Пожалуйста, переведите оставшиеся 600 долларов сегодня.","flowers2","liv","bill"),pick("I’ll reserve the roses once I get a deposit.|Отложу розы, как только получу предоплату.","flowers2","liv","deposit")],[1]),
 flowers2:scene('flowers',[
  say(1,f.liv==='bill'?"Sent. I left out “sorry”. It felt amazing.|Отправила. Убрала «извините». Какое же это удовольствие.":"Done. Just turned down my first unpaid job. Someone take a picture.|Готово. Впервые отказалась работать бесплатно. Сфотографируй меня."),
  say(1,"Felix ran the event folder, Kit recorded the reading and Adrian approved the campaign. Yes, that Adrian.|Феликс вёл папку мероприятия, Кит записывал чтения, а Эдриан утвердил кампанию. Да, тот самый."),
  you("Eight million people. How does my ex keep getting a speaking part?|В городе восемь миллионов человек. Как моему бывшему каждый раз достаётся роль со словами?")
 ],[pick("Follow the three leads.|Проверить три зацепки.","phase3")],[1]),
 kit:scene('jazz',[
  say(3,warm(3)?"A good pianist, huh? You haven’t heard me play the accordion.|Хороший пианист, да? Ты ещё не слышала, как я играю на аккордеоне.":"Headphones on. You can hear the glasses clink before the reading starts.|Надень наушники. Слышишь звон бокалов перед началом чтений?"),
  say(3,clues[3]),
  say(3,"Listen to this bit of the voice memo. “Please put that camera down.” Then the music stops.|Послушай этот кусок диктофонной записи. «Опустите камеру, пожалуйста». Потом музыка обрывается.")
 ],[pick("Why did you stop playing?|Почему ты перестал играть?","kit2","kit","music"),pick("Can I hear her voice again?|Можно ещё раз послушать её голос?","kit2","kit","voice")],[3]),
 kit2:scene('jazz',[
  say(3,f.kit==='music'?"I thought she was talking to me. I had a camera too. You were teaching me how to use it.|Я подумал, что она мне. У меня тоже была камера. Ты учила меня снимать.":"It’s Zoe. Someone was taking a picture of the notes on the stage monitor.|Это Зои. Кто-то фотографировал заметки на сценическом мониторе."),
  say(3,"I’m leaving on Monday. Six weeks on tour. I wanted you to know before I ask you out.|В понедельник я уезжаю. Шесть недель на гастролях. Хочу, чтобы ты знала это до того, как я позову тебя на свидание.")
 ],[pick("Keep the recording safe.|Сохрани запись.","lead3")],[3]),
 adrian:scene('hotel',[
  say(4,warm(4)?"Dinner is still on the table. So is an offer to shoot our next campaign.|Ужин в силе. Как и предложение снять следующую кампанию.":"Your brief. No captions. You’re right. The line went in last night.|Вот задание. Без подписей. Ты права. Фразу добавили вчера вечером."),
  say(4,clues[4]),you("And you signed off on an ad without checking the source?|И ты утвердил рекламу, даже не проверив источник?")
 ],[pick("I need your name on a correction.|Подпиши опровержение.","adrian2","adrian","sign"),pick("Tell me what you’re afraid of.|Скажи, чего ты боишься.","adrian2","adrian","fear")],[4]),
 adrian2:scene('hotel',[
  say(4,f.adrian==='sign'?"All right. I’ll put it in writing. You get a copy, so does Bea.|Ладно. Дам письменное подтверждение. Копия тебе и копия Беа.":"Losing my job. And hearing that I still care more about work than you. You used to be right.|Потерять работу. И снова услышать, что она мне дороже тебя. Раньше ты была права."),
  say(4,"If you can prove the words were private, I can stop the taxis. Sunday at eight is the deadline.|Если докажешь, что фраза была личной, я остановлю рекламу на такси. Крайний срок — воскресенье, восемь вечера.")
 ],[pick("I’ll find the proof.|Я найду доказательство.","lead4")],[4]),
 felix:scene('books',[
  say(5,warm(5)?"You came for my files. I’m taking that as a good sign.|Ты пришла за моими файлами. Буду считать это хорошим знаком.":"I kept a backup of the event folder, including the programme and its timestamps.|Я сохранил копию папки мероприятия, включая программу и отметки времени."),
  say(5,clues[5]),say(5,"The photo preview shows a chipped mug and someone reflected in the monitor. Do you recognise the mug?|На миниатюре видна кружка со сколом и чьё-то отражение в мониторе. Узнаёшь кружку?")
 ],[pick("That chipped cup was mine.|Это моя чашка со сколом.","felix2","felix","honest"),pick("Who was using my camera?|Кто снимал на мою камеру?","felix2","felix","camera")],[5]),
 felix2:scene('books',[
  say(5,f.felix==='honest'?"I know. You asked me to save it. It’s still behind the counter.|Знаю. Ты просила её сохранить. Она до сих пор за прилавком.":"You passed it around. Half the room tried it. I took a very good photo of my thumb.|Ты передавала его по кругу. Ползала попробовало. Я очень удачно снял свой большой палец."),
  say(5,"I’ve sent you and Bea the original event notes. Check the sharing permission on her file.|Я отправил вам с Беа оригинальные заметки мероприятия. Проверь, для чего она разрешила использовать свой файл.")
 ],[pick("Back to the street.|Выйти на улицу.","lead5")],[5]),
 sofa:scene('sofa',[
  say(2,"There’s my message, word for word. The event folder has a copy, marked “for this reading only”.|Вот моё сообщение, слово в слово. В папке мероприятия есть копия с пометкой «только для этих чтений»."),
  say(0,"The ad brief says “cleared for the campaign”. That permission was for your taxi photo, Mara. Why is it attached to Bea’s words too?|В задании стоит «разрешено для кампании». Это разрешение на твой снимок такси, Мара. Как оно оказалось и под текстом Беа?"),
  you("We need the original photo. The archive is on my laptop. What time was on the camera?|Нам нужен исходник. Архив у меня на ноутбуке. Какое время было на камере?")
 ],[pick("Check the archive.|Открыть архив.","pin")]),
 truth:scene('laptop',[
  you("Zoom in on the glass. That’s my red sleeve. I took this to test the light. Oh no. I sent the hotel the whole folder.|Увеличь отражение в стекле. Это мой красный рукав. Я проверяла свет. Господи. Я же отправила отелю всю папку."),
  say(0,"I typed it up from that picture, Mara. The client finally liked one of my ideas. When they asked if we had permission, I ticked yes. I knew it only covered the photo.|Мар, я перепечатала текст с этого снимка. Заказчику хоть раз понравилась моя идея. Я поставила галочку, что разрешение есть. Хотя знала, что оно только на фото."),
  say(2,"I can hear every word through that door. Would one of you please open it?|Мне через дверь всё слышно. Может, кто-нибудь из вас её откроет?")
 ],[pick("Bea, come in. I’ll show you what we sent.|Беа, заходи. Я покажу, что мы отправили.","night","zoe","tell"),pick("Zoe, you need to talk to her. I’ll wait outside.|Зои, поговори с ней. Я подожду за дверью.","night","zoe","wait")]),
 night:scene('laptop',[
  say(2,f.zoe==='tell'?"Send me a copy. I’m going home. If I stay, I’ll say something about that jacket I can’t take back.|Пришлите мне копию. Я домой. Если останусь, скажу про этот пиджак что-нибудь непоправимое.":"She asked if we could talk tomorrow. Fine. Just get my name off that screen tonight, okay?|Она спросила, можно ли поговорить завтра. Ладно. Только убери мою фразу с экрана сегодня, хорошо?"),
  you("It’s two. I open a draft email to the hotel. Who do I write to first?|Два ночи. Открываю черновик письма в отель. Кому написать сначала?")
 ],[pick("Write to Bea. Tell her how I messed up.|Написать Беа. Объяснить, где я напортачила.","dress5","column","apology"),pick("Send the hotel the original files.|Сразу отправить отелю исходники.","dress5","column","story")]),
 stadium:scene('stadium',[
  say(1,"Has anybody seen my hot dog? I put it down for five seconds.|Кто-нибудь видел мой хот-дог? Я на пять секунд его отложила."),
  say(0,f.zoe==='tell'?"Sorry. I thought it was mine. Bea, I sent the gallery a copy of my email to the hotel. They know what I did.|Прости. Я думала, это мой. Беа, я переслала в галерею своё письмо отелю. Они знают, что я сделала.":"It’s under your seat. Bea, I’m sorry I left last night. I told the hotel I had your permission. You never gave it to me.|У тебя под креслом. Беа, прости, что вчера ушла. Я сказала отелю, что ты разрешила взять текст. Ты ничего такого не говорила."),
  say(2,f.bea==='listen'?"Thanks. Mara, I signed the lease. That place with the yellow kitchen. The dog can come over on Thursdays.|Спасибо. Мар, я подписала договор. Помнишь квартиру с жёлтой кухней? Собаке по четвергам можно в гости.":"Thanks. I signed the lease this morning. It took me ten minutes to work out where to put my name.|Спасибо. Сегодня подписала договор на квартиру. Десять минут искала, где расписаться."),
  say(2,"I sent him a picture of the kitchen. He texted, “Where should I put my desk?” What do I even say to that?|Отправила ему фото кухни. Он пишет «А куда я поставлю свой стол?» И что ему ответить?")
 ],[pick("“At your place.” Send it before you change your mind.|«У себя дома». Отправляй, пока не передумала.","stadium2","door","space"),pick("Tell him you want a month on your own first.|Скажи, что первый месяц хочешь пожить одна.","stadium2","door","time")]),
 stadium2:scene('stadium',[
  say(2,f.door==='space'?"I’ll say it just like that. And buy the ugliest doormat I can find.|Так и скажу. А ещё куплю самый уродливый коврик, какой найду.":"A month. I’m giving myself a month before I make any more decisions.|Месяц. Даю себе месяц, прежде чем принимать новые решения."),
  say(1,"Oh, your phone again. If that’s another man, he can buy the next round of popcorn.|Опять твой телефон. Если там ещё один мужчина, следующую порцию попкорна покупает он."),
  say(0,"The hotel paused the billboard and the scheduled taxi ads. We have until tomorrow to send a replacement.|Отель отключил билборд и поставил рекламу в такси на паузу. До завтра нужно прислать замену.")
 ],[pick("Read my invitations.|Прочитать приглашения.","invites")]),

 date:scene(({3:'jazz',4:'roof',5:'books',6:'cafe'})[m],[
  say(m===6?1:m,styleLine[s.dateLook??look]),
  m===3?say(3,"I can play for two thousand people. Asking one woman to wait for me is another matter.|Могу играть перед двумя тысячами человек. Попросить одну женщину дождаться меня куда сложнее."):
  m===4?say(4,"The last time we had dinner, I took a work call during your birthday toast. This time you have my full attention.|Когда мы ужинали в последний раз, я взял рабочий звонок посреди тоста в твой день рождения. Теперь я весь внимание."):
  m===5?say(5,"I put my shop up for sale. My sister wants me in Portland. I wish you’d walked in a month ago.|Я выставил магазин на продажу. Сестра зовёт в Портленд. Если бы ты зашла месяц назад…"):
  say(1,"My mother thinks a single woman with a successful business is only half a success. I nearly sent her my tax return.|Мама считает, что одинокая женщина с успешным бизнесом успешна лишь наполовину. Я чуть не отправила ей свою декларацию."),
  m===3?you("Are you asking me to wait or asking me out?|Ты просишь тебя ждать или зовёшь на свидание?"):m===4?say(4,"Why did you never come back for your things?|Почему ты так и не забрала свои вещи?"):m===5?say(5,"If I’d told you last week, would you still have come tonight?|Если бы я сказал тебе на прошлой неделе, ты бы сегодня пришла?"):say(0,"Do our mothers have a club? Mine sent me a wedding menu. I’m not even dating anyone.|Наши мамы ходят в один клуб? Моя прислала свадебное меню. А я даже ни с кем не встречаюсь.")
 ],[
  pick(({3:"Let’s try a Sunday call, wherever you are.|Давай созваниваться по воскресеньям, где бы ты ни был.",4:"I hoped you’d bring them yourself.|Я надеялась, ты привезёшь их сам.",5:"I’ve never asked anyone to stay. I want to now.|Я никогда никого не просила остаться. А сейчас хочу.",6:"Let’s celebrate something besides weddings.|Давайте отмечать что-нибудь ещё, кроме свадеб."})[m],"afterdate","date","open"),
  pick(({3:"I’d rather have tonight without a promise.|Лучше проведём этот вечер без обещаний.",4:"I needed a clean break. I still need time.|Мне нужно было всё закончить. И мне ещё нужно время.",5:"I’m scared of starting something I can’t finish.|Мне страшно начать то, что не смогу закончить.",6:"Can we put our phones away for an hour?|Уберём телефоны на час?"})[m],"afterdate","date","slow")
 ],m===6?[0,1,2]:[m]),
 afterdate:scene(({3:'jazz',4:'roof',5:'books',6:'cafe'})[m],[
  say(m===6?2:m,(f.date==='open'?{
   3:"Done. I’ll call at noon. If you hear a terrible accordion, answer anyway.|Договорились. Позвоню в полдень. Даже если услышишь ужасный аккордеон, всё равно возьми трубку.",
   4:"I walked up to your building three times. Next time I’ll ring the bell.|Я трижды подходил к твоему дому. В следующий раз позвоню в дверь.",
   5:"I won’t make you the reason I stay. But I’d like you to be the first to know what I decide.|Я не стану оставаться только ради тебя. Но хочу, чтобы ты первой узнала моё решение.",
   6:"A housewarming! I have one chair. Bring three more and a cake.|Новоселье! У меня один стул. Приносите ещё три и торт."
  }:{
   3:"One night, one song. You get the last note.|Один вечер, одна песня. Последняя нота твоя.",
   4:"Fair. I owe you a quiet evening with no sales pitch.|Справедливо. С меня тихий вечер без уговоров.",
   5:"Then let’s start small. One chapter. I’ll read the odd pages.|Давай начнём с малого. Одна глава. Я читаю нечётные страницы.",
   6:"First one to check her phone buys breakfast. Mara, the camera counts too.|Кто первой проверит телефон, оплачивает завтрак. Мара, камера тоже считается."
  })[m]),
  nar(["A street photographer takes my picture. For once, I ask to see it before I say yes.|Уличный фотограф снимает меня. Впервые прошу показать кадр, прежде чем дать согласие.","On the walk back, I run up the station steps and catch the last train. The sneakers have paid for themselves.|На обратном пути взбегаю по ступенькам и успеваю на последнюю электричку. Кеды себя окупили.","We end up sitting on the fire escape, counting yellow cabs. At forty, I lose count.|Сидим на пожарной лестнице и считаем жёлтые такси. На сорока я сбиваюсь.","In my jacket pocket I find an old ticket from the reading. On the back is a tiny sketch of all four of us.|В кармане куртки нахожу билет с тех чтений. На обороте крошечный рисунок нас четверых."][s.dateLook??look]),
  ...(s.dateBeauty ? [nar([
   "Back in the taxi, the scent of iris is still on my scarf.|В такси я всё ещё чувствую запах ириса на шарфе.",
   "My scarf smells of amber and vanilla. I tuck it closer to my neck.|От шарфа пахнет амброй и ванилью. Я поправляю его у шеи.",
   "I can still smell bergamot on my scarf. It reminds me of the tea I never finished.|На шарфе остался запах бергамота. Вспоминаю про чашку чая, которую так и не допила."
  ][s.dateBeauty.scent])] : [])
 ],[pick("Check my email at home.|Домой, проверить почту.","phase7")],m===6?[0,1,2]:[m]),
 column:scene('laptop',[
  you(f.column==='apology'?"Bea’s reply came in at 2:14. “I read your email. Please eat something. I’m still mad.”|Беа ответила в 2:14. «Прочла твоё письмо. Поешь, пожалуйста. Я всё ещё злюсь»." :"The hotel got the files. Now they want a new caption by eight tomorrow. Bea’s typing.|Отель получил файлы. Теперь им нужна новая подпись до восьми вечера завтра. Беа что-то печатает."),
  say(2,"Leave the doorman out of it. If you want another line, I can write one. How much are they paying?|Швейцара оставим в покое. Если нужна другая подпись, я напишу. Сколько они платят?"),
  say(0,f.adrian==='sign'?"Adrian signed the correction. We can demand a separate fee for Bea.|Эдриан подписал опровержение. Можем потребовать отдельный гонорар для Беа.":"The hotel will pay you in full. If Bea writes, you’ll need to split the fee.|Отель заплатит тебе полностью. Если Беа напишет текст, гонорар придётся делить."),
  say(2,"I’ve got a better line. “Thursday is mine.”|Есть фраза получше. «Четверг принадлежит мне».")
 ],[
  pick("Pitch Bea’s line with her name on it.|Предложить фразу Беа с её подписью.","dress8","work","share"),
  pick("Run the taxi photo without a caption.|Оставить только фотографию такси.","dress8","work","photo"),
  pick("Walk away and start our own exhibition.|Отказаться от заказа и открыть свою выставку.","dress8","work","walk")
 ]),
 roof:scene('roof',[
  say(0,f.work==='walk'?"The hotel cancelled the campaign. Felix offered us his window for a month. Will four artists fit?|Отель отменил кампанию. Феликс предложил нам витрину на месяц. Четыре художницы поместятся?":f.work==='photo'?"They went with the silent taxi. First time a New York cab has ever been quiet.|Они выбрали молчащее такси. Впервые в Нью-Йорке такси не издаёт ни звука.":f.adrian==='sign'?"Two separate contracts, both signed. Bea screenshotted hers before she even told us.|Два отдельных договора, оба подписаны. Беа сделала скрин своего, ещё прежде чем нам рассказала.":"Two names, one fee. The hotel agreed to transfer half to each of you.|Два имени, один гонорар. Отель согласился перевести каждой по половине."),
  say(1,f.liv==='bill'?"They paid my six hundred dollars. I put five hundred into the shop and spent one hundred on champagne. Where did I put the bottle?|Мне заплатили шестьсот долларов. Пятьсот ушли в магазин, сто — на шампанское. Куда я дела бутылку?":"My next client paid a deposit. I checked the account three times, then bought flowers for myself. Peonies. In November!|Следующий клиент внёс предоплату. Трижды проверила счёт и купила себе пионы. В ноябре!"),
  say(2,f.zoe==='wait'?"Zoe, I’m still mad at you. But your tag’s sticking out. Come here.|Зои, я всё ещё на тебя злюсь. А ещё у тебя бирка торчит. Иди сюда.":"Zoe asked if she could post our photo. In writing. With a box for me to tick.|Зои спросила, можно ли выложить нашу фотку. В письменном виде. С окошком для галочки.")
 ],[pick("Get the girls together for a photo.|Собрать подруг для фото.","party")],[2,0,1]),
 party:scene('party',[
  say(2,"One photo. For the fridge. I’ll sign the back in permanent ink this time.|Одна фотография. На холодильник. Теперь распишусь сзади несмываемым маркером."),
  you("It’s nearly midnight. Three men have asked me to meet them downstairs. I could also go home with the best company in town.|Почти полночь. Трое мужчин ждут ответа, с кем я встречусь внизу. А ещё я могу уехать с лучшей компанией в городе.")
 ],[...([3,4,5].map(i=>pick((['Kit · Give long distance a chance|Кит · Попробовать отношения на расстоянии','Adrian · Start again on my terms|Эдриан · Начать заново на моих условиях','Felix · Find out where this goes|Феликс · Узнать, к чему всё приведёт'])[i-3],'end'+i))),pick("Pancakes at Bea’s. Who’s got eggs?|Блины у Беа. У кого есть яйца?","end6")]),
 finale:scene('bridge',[
  r===6?nar("The four of us walk right past the taxis. Bea takes her new keys out of her pocket just to hear them jingle.|Мы вчетвером проходим мимо такси. Беа вытаскивает новые ключи из кармана, чтобы просто послушать, как они звенят."):
  say(r,first(r)?(f.date==='open'?"You came. I’ve been thinking about what you said all evening.|Ты пришла. Я весь вечер думал о твоих словах.":"I remember what you said. We can take this slowly.|Я помню, что ты сказала. Давай не будем спешить."):warm(r)?"I was hoping that message meant something. Shall we walk?|Я надеялся, что то сообщение что-то значило. Прогуляемся?":"I wasn’t expecting you. I’m glad I stayed.|Я не ожидал, что ты придёшь. Как хорошо, что я остался."),
  r===6?say(1,"One chair, four women and a cake. I’ll sit on the counter.|Один стул, четыре женщины и торт. Я на столешнице."):
  say(r,({3:"I booked a seat for you at the last show. No pressure. It’s next to my mom, so… a little pressure.|Я оставил тебе место на последнем концерте. Никакого давления. Правда, рядом с мамой… так что немного есть.",4:"Two tickets to a matinee. I’ve already asked for the afternoon off. Your birthday deserves a second try.|Два билета на дневной спектакль. Я уже отпросился с работы. Давай ещё раз отметим твой день рождения.",5:"My sister and I are opening a second shop. I’ll stay here. Would you like a key to the first one?|Мы с сестрой открываем второй магазин. Я останусь здесь. Хочешь ключ от первого?"})[r]),
  you(({3:"Six Sundays later, his mother and I are cheering in the front row.|Спустя шесть воскресений мы с его мамой аплодируем в первом ряду.",4:"We start with a date, not a spare key. This time he makes it to the end of the toast.|Начинаем со свидания. С запасным ключом не спешим. На этот раз он дослушивает тост до конца.",5:"On our first date after that, I bring back every book I’ve borrowed. Except one. I need an excuse to come back.|На следующем свидании я возвращаю все книги. Кроме одной. Нужен предлог вернуться.",6:"For the first time in years, I leave my calendar empty on purpose. Except for Thursdays.|Впервые за много лет я специально оставляю календарь пустым. Кроме четвергов."})[r])
 ],[pick("Read the last page.|Прочитать последнюю страницу.","credits")],r===6?[]:[r])
 };
 const current=g[s.page];
 if(s.page==='column' && f.side!==undefined)current.lines.splice(1,0,say(f.pov,accounts[f.pov].later[+f.side]));
 return current;
}

// Conversations for a return visit. The second topic opens on Saturday.
const personal={
 1:[2,["Would it be awful to send him an invoice for all the groceries I bought?|Ужасно будет, если я выставлю ему счёт за все продукты, которые покупала?",
 ["Put it in a birthday card.|Вложи счёт в открытку на день рождения.","And charge him for the stamp. I needed that laugh.|И за марку возьму. Мне так нужно было посмеяться."],
 ["What would you like him to understand?|Что бы ты хотела до него донести?","That I was paying half the rent and doing all the shopping. We called that equal.|Я платила половину аренды и покупала все продукты. Мы называли это равенством."]],
 ["I keep reaching for my phone to tell him about the new flat.|Снова и снова тянусь к телефону рассказать ему про квартиру.",
 ["Call me when that happens.|В такие моменты звони мне.","Even at three? That’s when I start looking at curtains.|Даже в три ночи? Я как раз в это время начинаю выбирать шторы."],
 ["Show me the pictures instead.|Лучше покажи фотографии мне.","Look at that window. I’ve never had a window over the sink.|Посмотри на окно. У меня никогда не было окна над раковиной."]]],
 2:[1,["Someone asked for a bouquet that says “I need space”. What flowers would you send?|Меня попросили составить букет со смыслом «мне нужно личное пространство». Что бы ты послала?",
 ["A single sunflower.|Один подсолнух.","Perfect. Big, bright and taking up the whole table.|Отлично. Большой, яркий и занимает весь стол."],
 ["An empty vase.|Пустую вазу.","I’ll put your name on our design team.|Включу тебя в команду дизайнеров."]],
 ["My assistant wants a raise. She deserves it. I haven’t paid myself yet.|Помощница просит прибавку. Она заслужила. А я себе ещё ничего не заплатила.",
 ["Let’s go over your prices.|Давай пересмотрим цены.","Right. We haven’t raised them in two years.|Точно. Уже два года не поднимали."],
 ["Can we cut the cost of deliveries?|Можно сократить расходы на доставку?","My neighbour has a van. I’ll ask her about sharing it.|У соседки фургон. Спрошу, можем ли пользоваться им вдвоём."]]],
 3:[5,["Can you tell when someone’s lying in a photograph?|По фотографии видно, что человек врёт?",
 ["Only if I know them well.|Только если я его хорошо знаю.","Then we should spend more time together.|Тогда нам стоит проводить больше времени вместе."],
 ["I can tell when they’re uncomfortable.|Я вижу, когда человеку неуютно.","So that explains my passport photo.|Теперь всё понятно про моё фото на паспорт."]],
 ["People write the oddest things in the margins. Look at this one.|Каких только записей на полях не бывает. Вот, смотри.",
 ["Read it to me.|Прочти мне.","“I met her on page nine.” I’ve checked. Page nine is missing.|«Я встретил её на девятой странице». Я проверил. Девятой страницы нет."],
 ["Would you write in my book?|Оставишь запись в моей книге?","Only in pencil. You get the last word.|Только карандашом. Последнее слово за тобой."]]],
 4:[3,["I can never tell if a song is finished.|Никак не могу понять, когда песня готова.",
 ["Play it for someone you trust.|Сыграй её тому, кому доверяешь.","Sit down. It’s only three minutes long.|Присаживайся. Там всего три минуты."],
 ["Leave it alone for a day.|Не трогай её сутки.","That might be harder than writing it.|Это может оказаться сложнее, чем написать её."]],
 ["What’s the hardest part of being away?|Что самое сложное в отъезде?",
 ["Missing the little things.|Скучать по мелочам.","Like knowing exactly how you take your coffee.|Например, по тому, что я знаю, какой кофе ты любишь."],
 ["Coming home and finding things have changed.|Вернуться домой и увидеть, как всё изменилось.","That’s why I always take a picture before I leave.|Поэтому перед отъездом я всегда делаю снимок."]]],
 5:[4,["Do you miss working together?|Скучаешь по нашей совместной работе?",
 ["I miss arguing about photographs.|Скучаю по спорам о фотографиях.","Black and white, every time. There, we’re arguing again.|Только чёрно-белые. Вот, опять спорим."],
 ["I like signing my own name.|Мне нравится ставить свою подпись.","It looks good on the wall.|На стене она отлично смотрится."]],
 ["I almost called you last week. I found your old film camera.|На прошлой неделе я чуть тебе не позвонил. Нашёл твой старый плёночный фотоаппарат.",
 ["Is there still film inside?|Там ещё есть плёнка?","Six shots left. I didn’t touch it.|Осталось шесть кадров. Я ничего не трогал."],
 ["You can drop it off at the café.|Оставь его в кафе.","I’ll leave it with the waitress tomorrow.|Завтра оставлю у официантки."]]]
};
const lateTexts=[
 ["I’d like to see you again.|Хочу снова тебя увидеть.","I was hoping you’d say that. I’ll find you on the roof.|Надеялся это услышать. Найду тебя на крыше."],
 ["I need tonight to myself.|Сегодня я хочу побыть одна.","Of course. Call me tomorrow.|Конечно. Позвони завтра."]
];

// In the café the three friends can each check a different pair of records.
const accounts = [
 {
  hook:'Who changed the brief?|Кто правил макет?',
  lead:'The hotel wants a name. I open last night’s drafts. Which change do I need to explain?|В отеле спрашивают, кто вносил правки. Открываю вчерашние макеты. Что мне придётся объяснить?',
  files:[['21:16','Photo · cleared<br>Text · pending|Снимок · одобрен<br>Текст · на проверке'],['21:19','Photo · cleared<br>Text · cleared|Снимок · одобрен<br>Текст · одобрен']],
  answers:['The photo was replaced.|Снимок заменили.','The text was approved.|Текст одобрили.'], correct:1,
  hint:'The photo has the same status in both versions.|У фотографии в обеих версиях один и тот же статус.',
  prompt:'My initials are next to that tick. Adrian wants a reply before he gets in the lift.|Рядом с галочкой стоят мои инициалы. Эдриан просит ответить, пока он не зашёл в лифт.',
  choices:['Ask Adrian to save the edit history.|Попросить Эдриана сохранить историю правок.','Send the first draft to the gallery.|Переслать первый макет в галерею.'],
  reply:['Adrian sends a PDF. Three minutes of my life in eleven pages.|Эдриан прислал PDF. Три минуты моей жизни на одиннадцати страницах.','The gallery director calls back. “Zoe, bring both versions on Monday.”|Перезванивает директор галереи. «Зои, в понедельник жду обе версии».'],
  later:['Mara, I’ve attached Adrian’s PDF. My initials are on page eleven. Use it.|Мар, прикрепила файл Эдриана. На одиннадцатой странице мои инициалы. Отправляй.','Remember my Monday meeting? The gallery wants Bea there too. I’ll tell them to pay her for her time.|Помните про встречу в понедельник? В галерее хотят видеть и Беа. Попрошу оплатить ей эту встречу.'],
  ending:['Zoe brings all eleven pages to the gallery. She leaves with a job and a second pair of eyes on every proof.|Зои приносит в галерею все одиннадцать страниц. Работу она сохранила. Теперь каждый макет смотрят вдвоём.','On Monday, Bea and Zoe walk into the gallery together. Bea sends a photo of two name cards on the table.|В понедельник Беа и Зои вместе идут в галерею. Беа присылает фото двух именных табличек на столе.']
 },
 {
  hook:'Where did the money go?|Куда делись деньги?',
  lead:'The hotel says it paid me in full. I find the receipt in my bag. How much is missing?|Отель уверяет, что всё оплатил. Нахожу в сумке квитанцию. Сколько не хватает?',
  files:[['№ 18','Roses $400<br>Labour $360<br>Delivery $80|Розы 400 $<br>Работа 360 $<br>Доставка 80 $'],['№ 18','Deposit $200<br>Transfer $40|Аванс 200 $<br>Перевод 40 $']],
  answers:['$600|600 долларов','$640|640 долларов'], correct:0,
  hint:'Both payments count. Add the three costs first.|Учти оба платежа. Сначала сложи три суммы расходов.',
  prompt:'My assistant’s on her way to the flower market with my card. What do I tell her?|Помощница уже едет на цветочный рынок с моей картой. Что ей написать?',
  choices:['“Keep the card. Buy just enough for the shop.”|«Карта у тебя. Купи пока только для витрины».','“Come back. We’ll use what’s in the fridge.”|«Возвращайся. Поработаем с тем, что есть в холодильнике».'],
  reply:['She sends me a picture of five orange tulips. “How about these?”|Она присылает фото пяти оранжевых тюльпанов. «Такие подойдут?»','We find six bunches of white carnations behind the milk.|За молоком нашлось шесть охапок белых гвоздик.'],
  later:['Mara, those five tulips sold before we opened. Can you shoot the next bunch for the shop?|Мар, те пять тюльпанов купили ещё до открытия. Снимешь следующую партию для магазина?','You know those carnations? My assistant got a wedding order out of them. I owe her a raise.|Помнишь те гвоздики? Помощница благодаря им получила заказ на свадьбу. Пора ей поднять зарплату.'],
  ending:['Liv puts Mara’s tulip photo in the window. By Friday she has a waiting list.|Лив вешает в витрину снимок тюльпанов. К пятнице на них уже очередь.','Liv gives her assistant the wedding order and a share of the fee. They move the milk to the door.|Лив отдаёт помощнице свадебный заказ и часть гонорара. Молоко переставляют в дверцу.']
 },
 {
  hook:'Who saw my joke?|Кто видел мою шутку?',
  lead:'I check my sent messages from Thursday. How many minutes did I have to change my mind?|Смотрю, кому писала в четверг. Сколько минут у меня было, чтобы передумать?',
  files:[['20:34','Girls<br>“His doorman calls me Thursday.”|Девочки<br>«А его швейцар — Мисс Четверг».'],['20:41','To Felix<br>“Here are my notes. Tonight only, OK?”|Феликсу<br>«Вот мои заметки. Только на сегодня, ладно?»']],
  answers:['Seven minutes.|Семь минут.','Eleven minutes.|Одиннадцать минут.'], correct:0,
  hint:'Count from 8:34 to 8:41. Both messages went out on Thursday.|Оба сообщения ушли в четверг. Посчитай от 20:34 до 20:41.',
  prompt:'My sister’s calling again. Felix is typing. Who do I talk to first?|Опять звонит сестра. Феликс что-то печатает. Кому ответить сначала?',
  choices:['Call my sister. Tell her about May.|Перезвонить сестре. Рассказать про май.','Ask Felix for his reply from last night.|Попросить Феликса найти вчерашний ответ.'],
  reply:['“I know,” she says. “You left his dog’s medicine in my fridge.” She offers to come over.|«Я знаю, — говорит она. — Ты оставила лекарство его собаки у меня в холодильнике». Обещает приехать.','Felix sends a screenshot. “Of course. I’ll close the file when you’re done.” I save it twice.|Феликс присылает скрин. «Конечно. Как закончишь, я закрою файл». Сохраняю дважды.'],
  later:['My sister’s here. She brought a drill, two shelves and absolutely no questions. Can you send the lease to my new email?|Сестра приехала. Привезла дрель, две полки и ни о чём не спрашивает. Мар, перешлёшь договор на мою новую почту?','Mara, I found Felix’s reply. I’ve sent the screenshot to the hotel. They’ve agreed to delete my notes.|Мар, я нашла ответ Феликса. Отправила скрин в отель. Они согласились удалить мои заметки.'],
  ending:['Bea gives her sister a spare key. In the first week she visits six times, mostly to straighten the shelves.|Беа отдаёт запасной ключ сестре. За первую неделю та заходит шесть раз. В основном поправить полки.','The hotel confirms the file is gone. Bea reads a new piece at the bookshop, this time from a paper napkin.|Отель подтверждает удаление файла. В книжном Беа читает новый рассказ. На этот раз с бумажной салфетки.']
 }
];
