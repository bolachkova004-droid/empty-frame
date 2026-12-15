'use strict';
const names=['Zoe','Liv','Bea','Kit','Adrian','Felix','Mara','New York'];
const namesRu=['Зои','Лив','Беа','Кит','Эдриан','Феликс','Мара','Нью-Йорк'];
const roles=['амбициозный куратор','владелица цветочного бизнеса','колумнистка об отношениях','пианист','арт-директор, бывший Мары','владелец книжного'];
const heroines=[
 {id:6,name:'Mara|Мара',role:'Photographer|Фотограф',want:'Prove that the city needs her eye.|Доказать, что городу нужен именно её взгляд.',need:'Ask for help before control becomes loneliness.|Попросить о помощи, пока контроль не превратился в одиночество.'},
 {id:0,name:'Zoe|Зои',role:'Curator|Куратор',want:'Turn her first exhibition into the event of the year.|Сделать свою первую выставку событием года.',need:'Stop measuring her success against Mara’s talent.|Перестать сравнивать свой успех с талантом Мары.'},
 {id:1,name:'Liv|Лив',role:'Founder|Предпринимательница',want:'Save the flower shop and never owe anyone again.|Спасти цветочную и больше никогда ни от кого не зависеть.',need:'Learn that money is safety, but it is not affection.|Понять, что деньги дают безопасность, но не заменяют близость.'},
 {id:2,name:'Bea|Беа',role:'Columnist|Колумнистка',want:'Be chosen loudly, completely and forever.|Быть выбранной громко, полностью и навсегда.',need:'Choose herself before asking anyone else to do it.|Выбрать себя прежде, чем требовать этого от других.'}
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
 "I put a green-and-pink case on my iPhone. Now I can find it in my bag. Shame I can’t do the same with my keys.|Надела на айфон зелёно-розовый чехол. Теперь хоть в сумке его нахожу. С ключами бы так.",
 ["Very subtle. I love it.|Очень скромно. Мне нравится.","Exactly. If I wanted subtle, I’d put it on silent.|Вот именно. Если бы я хотела скромности, поставила бы его на беззвучный."],
 ["How long did you spend choosing it?|Сколько времени ты выбирала чехол?","Less time than I spent choosing the charm. Don’t ask how long that took.|Меньше, чем подвеску. А сколько выбирала её, лучше не спрашивай."]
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
   ["I’m missing a whole evening. Did you record the reading?|У меня будто выпал целый вечер. Ты записывал чтения?","Yes. You can listen after sound check.|Да. Послушаешь после саундчека."]],
  4:["I just saw your photo on Houston Street. Can we talk before you call my boss?|Увидел твой снимок на Хьюстон-стрит. Поговорим, пока ты не позвонила моему боссу?",
   ["You still owe me dinner.|Ты всё ещё должен мне ужин.","And a real apology. Two separate things.|И нормальное извинение. Это две разные вещи."],
   ["Send me the original brief, please.|Пришли исходное задание, пожалуйста.","On it. Meet me in the hotel lobby.|Уже ищу. Встретимся в холле отеля."]],
  5:["Felix from the bookshop. I still have the event folder from that reading. I think you should see it.|Это Феликс из книжного. У меня осталась папка с материалами тех чтений. Думаю, тебе стоит её увидеть.",
   ["Do I need an appointment with your files? Or with you?|Нужно записаться на приём к твоим файлам? Или к тебе?","I’m free after six. My files are seeing other people.|После шести я свободен. Мои файлы встречаются и с другими."],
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
  nar("Manhattan. My first campaign went live on a screen on Houston Street at six. By 6:01 the video was all over my feed. Then my best friend video-called me, crying.|Манхэттен. В шесть запустили мою первую рекламу на экране на Хьюстон-стрит. Через минуту ролик был у меня по всей ленте. И тут позвонила лучшая подруга. По видео, в слезах."),
  say(2,"“He calls me baby. His doorman calls me Thursday.” Mara, that’s from our group chat. Why is it under YOUR photograph?|«Он зовёт меня малышкой. Его швейцар зовёт меня Четверг». Мара, это из нашего чата. Почему эта фраза под ТВОЕЙ фотографией?"),
  you("Bea, I sent them a picture of a taxi. I never gave them a single word.|Беа, я отправила им фото такси. Ни слова им не передавала."),
  say(2,"On Sunday it goes on taxi screens across the city. I can mute the comments, but I can’t switch off those screens. Meet me at the café.|В воскресенье рекламу пустят на экранах такси по всему городу. Я могу выключить уведомления, но эти экраны не выключу. Увидимся в кафе.")
 ],[pick('Open my wardrobe|Открыть шкаф','dress1')]),
 cafe:scene('cafe',[
  say(0,"I moved a gallery owner, two reporters and lunch with a woman I hate. You have twenty-two minutes. Make the scandal useful.|Я передвинула владельца галереи, двух журналистов и обед с женщиной, которую терпеть не могу. У вас двадцать две минуты. Сделаем скандал полезным."),
  say(1,"Twenty-two minutes? Fine. I’m billing the hotel for the pancakes and the emotional labour.|Двадцать две минуты? Ладно. Панкейки и эмоциональный труд я выставлю отелю отдельным счётом."),
  say(2,"Mum sent me a reel of the ad. She asked what happens on Fridays. I wanted one grand love story. I got a public punchline.|Мама прислала мне рилс с рекламой. Спросила, что происходит по пятницам. Я хотела одну великую любовь. А стала городской шуткой.")
 ],[pick("Do you want advice, or do you want me to listen?|Тебе нужен совет или просто выслушать?","cafe2","bea","listen"),pick("Who else knew the joke?|Кто ещё знал об этой шутке?","cafe2","bea","ask")],[2,0,1]),
 cafe2:scene('cafe',[
  say(2,f.bea==='listen'?"Just listen. I stayed because every bad night was followed by one perfect morning. I kept mistaking relief for love.|Просто послушай. После каждой ужасной ночи наступало одно идеальное утро. Я снова и снова принимала облегчение за любовь.":"That sounded like an interview. Fine. I copied it from our group chat into my notes for the reading. I write beautifully when I’m furious.|Прозвучало как допрос. Ладно. Я скопировала фразу из нашего чата в заметки для чтений. В ярости я пишу особенно красиво."),
  say(0,"The Thursday reading at Felix’s. Of course. I produced it, and everyone photographed my flowers instead of my name on the programme.|Четверговые чтения у Феликса. Конечно. Я их продюсировала, а все фотографировали цветы вместо моего имени в программке."),
  say(2,"I shared my notes with the bookshop for that night only. I’ll send you our chat screenshot so you can see exactly what I wrote.|Я дала книжному доступ к заметкам только на тот вечер. Пришлю тебе скрин нашего чата. Сама увидишь, что я написала."),
  say(1,"I did the flowers that night. I’ve still got the order. Walk me back to the shop.|Я тогда оформляла зал цветами. У меня остался заказ. Проводишь меня до магазина?")
 ],[pick("Let’s find that order.|Пойдём искать заказ.","phase2")],[2,0,1]),
 flowers:scene('flowers',[
  say(1,"Here. One hundred roses at four dollars each, twelve hours of labour, two delivery fees. The hotel still owes me exactly six hundred dollars.|Вот. Сто роз по четыре доллара, двенадцать часов работы и две доставки. Отель должен мне ровно шестьсот долларов."),
  you("Liv! Why didn’t you chase them up?|Лив! Почему не напомнила им об оплате?"),
  say(1,"Every time I call, they offer me ‘exposure’. Exposure does not pay rent. Money does. Help me write back without giving away another cent.|Каждый раз предлагают «рекламу». Реклама не платит аренду. Деньги платят. Помоги ответить так, чтобы я больше не отдала им ни цента.")
 ],[pick("Please settle the balance by Friday.|Прошу погасить долг до пятницы.","flowers2","liv","bill"),pick("I can’t take another order without a deposit.|Без предоплаты я не могу принять новый заказ.","flowers2","liv","deposit")],[1]),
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
  say(4,warm(4)?"Dinner is still on the table. So is an offer to shoot our next campaign.|Ужин в силе. Как и предложение снять следующую кампанию.":"Your brief. No captions. You’re right. Someone added the line on Wednesday.|Вот задание. Без подписей. Ты права. Фразу добавили в среду."),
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
  you("That’s my reflection in the monitor. I photographed the event notes and exported the whole shoot to the campaign folder. I was in such a rush I never checked what I’d shared.|В мониторе моё отражение. Я сняла заметки и отправила всю съёмку в папку кампании. Так торопилась, что даже не проверила, чем поделилась."),
  say(0,"And I pulled Bea’s line from that frame. Everyone was praising your photo. I wanted them to talk about my campaign too. I copied the photo’s approval onto the text without asking Bea.|А я взяла фразу Беа из того кадра. Все хвалили твой снимок. Я хотела, чтобы заговорили и о моей кампании. И перенесла разрешение с фото на текст, не спросив Беа."),
  say(2,"You two are whispering. That’s always expensive for somebody.|Вы перешёптываетесь. Обычно кому-то это дорого обходится.")
 ],[pick("Tell Bea exactly what we did.|Рассказать Беа всё как есть.","night","zoe","tell"),pick("Ask Zoe to explain it herself.|Попросить Зои самой всё объяснить.","night","zoe","wait")]),
 night:scene('laptop',[
  say(2,f.zoe==='tell'?"I’m angry. But thank you for telling me before I read it in the paper.|Я злюсь. Но спасибо, что сказала до того, как я прочла об этом в газете.":"Zoe says she needs until tomorrow. I can hear you typing from here, Mara.|Зои просит время до завтра. Мара, я отсюда слышу, как ты печатаешь."),
  you("Two in the morning. I write one line for my column, delete it, then write it again.|Два часа ночи. Пишу одну строчку для своей колонки, стираю, потом пишу снова.")
 ],[pick("Can an apology be bigger than a billboard?|Могут ли извинения быть больше рекламного щита?","dress5","column","apology"),pick("Who owns a story when four people lived it?|Чья это история, если её прожили четверо?","dress5","column","story")]),
 stadium:scene('stadium',[
  say(1,"We missed two home runs. At these prices, every missed inning is a personal financial injury.|Мы пропустили два хоум-рана. При таких ценах каждый пропущенный иннинг — личная финансовая травма."),
  say(0,f.zoe==='tell'?"I sent the correction. And I told the gallery why. I’m done pretending Mara’s applause didn’t get under my skin.|Я отправила исправление. И рассказала галерее почему. Хватит притворяться, будто аплодисменты Маре меня не задевали.":"Bea, I copied your words from Mara’s photo. I wanted the applause meant for her, so I kept quiet. You deserved the truth last night.|Беа, я переписала твою фразу со снимка Мары. Хотела, чтобы аплодировали мне, поэтому промолчала. Ты заслуживала правду ещё вчера."),
  say(2,f.bea==='listen'?"I got the keys. It’s tiny, but the new place is mine. You were the first person I wanted to tell.|Я получила ключи. Квартира крохотная, зато моя. Тебе я хотела сказать первой.":"I signed a lease this morning. Just my name on it. It looks a little lonely on the page.|Утром я подписала договор аренды. Только моё имя. На бумаге выглядит немного одиноко."),
  say(2,"Now he wants to move in. Every romantic part of me wants to hand him a key. The part that finally likes me wants to change the locks.|Теперь он хочет переехать ко мне. Вся моя романтичная натура хочет отдать ему ключ. А та часть, которая наконец полюбила себя, хочет сменить замки.")
 ],[pick("I love you. I also need my own front door.|Я люблю тебя. И мне нужна собственная дверь.","stadium2","door","space"),pick("You can love him and still take your time.|Можно любить и при этом не торопиться.","stadium2","door","time")]),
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
  m===3?you("Are you asking me to wait or asking me out?|Ты просишь тебя ждать или зовёшь на свидание?"):m===4?say(4,"Why did you never come back for your things?|Почему ты так и не забрала свои вещи?"):m===5?say(5,"Tell me something I can’t learn from the back of your book.|Расскажи о себе то, чего не прочтёшь на обложке твоей книги."):say(0,"Do our mothers have a club? Mine sent me a wedding menu. I’m not even dating anyone.|Наши мамы ходят в один клуб? Моя прислала свадебное меню. А я даже ни с кем не встречаюсь.")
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
 ],[pick("Go home and finish the column.|Домой, дописать колонку.","phase7")],m===6?[0,1,2]:[m]),
 column:scene('laptop',[
  you(f.column==='apology'?"Can an apology be bigger than a billboard? I start with the one person who needs to hear it.|Могут ли извинения быть больше рекламного щита? Начну с того, кому они нужны.":"Who owns a story when four people lived it? I pick up the phone and ask.|Чья это история, если её прожили четверо? Я беру телефон и спрашиваю."),
  say(2,"Use my photograph if you like. Keep the joke between us. If I write the new line, I want my name on it.|Можешь взять моё фото. Шутка пусть останется между нами. Если я напишу новую фразу, хочу видеть под ней своё имя."),
  say(0,f.adrian==='sign'?"Adrian signed the correction. We can demand a separate fee for Bea.|Эдриан подписал опровержение. Можем потребовать отдельный гонорар для Беа.":"The hotel will pay you in full. If Bea writes, you’ll need to split the fee.|Отель заплатит тебе полностью. Если Беа напишет текст, гонорар придётся делить."),
  say(2,"I’ve got a better line. “Thursday is mine.”|Есть фраза получше. «Четверг принадлежит мне».")
 ],[
  pick("Pitch Bea’s line with her name on it.|Предложить фразу Беа с её подписью.","dress8","work","share"),
  pick("Run the taxi photo without a caption.|Оставить только фотографию такси.","dress8","work","photo"),
  pick("Walk away and start our own exhibition.|Отказаться от заказа и открыть свою выставку.","dress8","work","walk")
 ]),
 roof:scene('roof',[
  say(0,f.work==='walk'?"The hotel cancelled the campaign. Felix offered us his window for a month. Will four artists fit?|Отель отменил кампанию. Феликс предложил нам витрину на месяц. Четыре художницы поместятся?":f.work==='photo'?"They went with the silent taxi. First time a New York cab has ever been quiet.|Они выбрали молчащее такси. Впервые в Нью-Йорке такси не издаёт ни звука.":f.adrian==='sign'?"Two separate contracts, both signed. Bea screenshotted hers before she even told us.|Два отдельных договора, оба подписаны. Беа сделала скрин своего, ещё прежде чем нам рассказала.":"Two names, one fee. The hotel agreed to transfer half to each of you.|Два имени, один гонорар. Отель согласился перевести каждой по половине."),
  say(1,f.liv==='bill'?"They paid my six hundred dollars. I put five hundred into the shop and spent one hundred on champagne. Growth.|Мне заплатили шестьсот долларов. Пятьсот ушли в магазин, сто — на шампанское. Вот это рост.":"My next client paid a deposit. I checked the account three times, then bought flowers for myself. Cash flow and character development.|Следующий клиент внёс предоплату. Я трижды проверила счёт, а потом купила цветы самой себе. Денежный поток и развитие характера."),
  say(2,f.zoe==='wait'?"I’m still furious with Zoe. But I’m not going to chase anyone for love or an apology tonight. I’m dancing.|Я всё ещё в ярости на Зои. Но сегодня я не стану бегать ни за любовью, ни за извинениями. Я танцую.":"The four of us have a new rule. Ask before you share. And never confuse being desired with being respected.|У нас новое правило. Сначала спроси, потом рассказывай. И никогда не путай желание с уважением.")
 ],[pick("Get the girls together for a photo.|Собрать подруг для фото.","party")],[2,0,1]),
 party:scene('party',[
  say(2,"One photo. For the fridge. I’ll sign the back in permanent ink this time.|Одна фотография. На холодильник. Теперь распишусь сзади несмываемым маркером."),
  you("It’s nearly midnight. Three men have asked me to meet them downstairs. I could also go home with the best company in town.|Почти полночь. Трое мужчин ждут ответа, с кем я встречусь внизу. А ещё я могу уехать с лучшей компанией в городе.")
 ],[...([3,4,5].map(i=>pick((['Kit · Give long distance a chance|Кит · Попробовать отношения на расстоянии','Adrian · Start again on my terms|Эдриан · Начать заново на моих условиях','Felix · Find out where this goes|Феликс · Узнать, к чему всё приведёт'])[i-3],'end'+i))),pick("I choose myself. Breakfast with the girls.|Выбираю себя. Завтрак с девчонками.","end6")]),
 finale:scene('bridge',[
  r===6?nar("The four of us walk right past the taxis. Bea takes her new keys out of her pocket just to hear them jingle.|Мы вчетвером проходим мимо такси. Беа вытаскивает новые ключи из кармана, чтобы просто послушать, как они звенят."):
  say(r,first(r)?(f.date==='open'?"You came. I’ve been thinking about what you said all evening.|Ты пришла. Я весь вечер думал о твоих словах.":"I remember what you said. We can take this slowly.|Я помню, что ты сказала. Давай не будем спешить."):warm(r)?"I was hoping that message meant something. Shall we walk?|Я надеялся, что то сообщение что-то значило. Прогуляемся?":"I wasn’t expecting you. I’m glad I stayed.|Я не ожидал, что ты придёшь. Как хорошо, что я остался."),
  r===6?say(1,"One chair, four women and a cake. I’ll sit on the counter.|Один стул, четыре женщины и торт. Я на столешнице."):
  say(r,({3:"I booked a seat for you at the last show. No pressure. It’s next to my mum, so… a little pressure.|Я оставил тебе место на последнем концерте. Никакого давления. Правда, рядом с мамой… так что немного есть.",4:"Two tickets to a matinee. I’ve already asked for the afternoon off. Your birthday deserves a second try.|Два билета на дневной спектакль. Я уже отпросился с работы. Давай ещё раз отметим твой день рождения.",5:"My sister and I are opening a second shop. I’ll stay here. Would you like a key to the first one?|Мы с сестрой открываем второй магазин. Я останусь здесь. Хочешь ключ от первого?"})[r]),
  you(({3:"Six Sundays later, his mother and I are cheering in the front row.|Спустя шесть воскресений мы с его мамой аплодируем в первом ряду.",4:"We start with a date, not a spare key. This time he makes it to the end of the toast.|Начинаем со свидания. С запасным ключом не спешим. На этот раз он дослушивает тост до конца.",5:"On our first date after that, I bring back every book I’ve borrowed. Except one. I need an excuse to come back.|На следующем свидании я возвращаю все книги. Кроме одной. Нужен предлог вернуться.",6:"For the first time in years, I leave my calendar empty on purpose. Except for Thursdays.|Впервые за много лет я специально оставляю календарь пустым. Кроме четвергов."})[r])
 ],[pick("Read the last page.|Прочитать последнюю страницу.","credits")],r===6?[]:[r])
 };
 return g[s.page];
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
 ["I need tonight to myself.|Сегодня я хочу побыть одна.","Of course. Good luck with the column.|Конечно. Удачи с колонкой."]
];
