'use strict';
const names=['Zoe','Liv','Bea','Kit','Adrian','Felix','Mara','New York'];
const namesRu=['Зои','Лив','Беа','Кит','Эдриан','Феликс','Мара','Нью-Йорк'];
const roles=['амбициозный куратор','владелица цветочного бизнеса','колумнистка об отношениях','пианист','арт-директор, бывший Мары','владелец книжного'];
const heroines=[
 {id:6,name:'Mara|Мара',role:'Photographer|Фотограф',want:'The hotel bought my photo of the yellow cab.|Отель купил мой снимок жёлтого такси.',need:'Find out how the hotel got the words.|Узнать, откуда у отеля текст.'},
 {id:2,name:'Bea|Беа',role:'Columnist|Колумнистка',want:'My sister thinks I stopped seeing Dan in May.|Сестра думает, что с мая я не вижусь с Дэном.',need:'Keep my private life out of the ad.|Убрать из рекламы мою личную историю.'},
 {id:0,name:'Zoe|Зои',role:'Curator|Куратор',want:'I set up the reading and put the ad together for the hotel.|Я организовала чтения и собирала макет для отеля.',need:'Find the version the hotel approved.|Найти версию, которую утвердил отель.'},
 {id:1,name:'Liv|Лив',role:'Florist|Флорист',want:'I did the flowers for the reading. The hotel still owes me $600.|Я оформляла зал для чтений. Отель ещё должен мне 600 долларов.',need:'Get paid before the next order.|Получить деньги до следующего заказа.'}
];
const locations=['Квартира','Кафе','Цветочная','Книжный','Джаз-клуб','Отель'];
const places=['home','cafe','flowers','books','jazz','hotel'];
const manPlace={3:4,4:5,5:3,6:1};
const times=['Пт · 18:01','Пт · 18:20','Пт · 19:10','Пт · 20:05','Пт · 23:40','Сб · 13:15','Сб · 19:30','Сб · 23:25','Вс · 19:45','Пн · 06:10'];
const wardrobe=['Scarlet · Красное платье','SoHo · Костюм с кедами','Downtown · Джинсы и водолазка','Noir · Шёлк и кожаная куртка','Taxi · Тренч и ботильоны','Varsity · Бомбер и кеды','Jade · Атласное платье','Ivy · Свитер и тартан'];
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
 "I can see the ad from the bookshop. How long has it been up?|Рекламу даже от книжного видно. Она давно там висит?",
 ["Since six. I just found out too.|С шести. Я сама только что увидела.","Six? That’s when my sister gets off work. Great.|С шести? Как раз в это время сестра с работы выходит. Отлично."],
 ["Want me to come get you?|За тобой приехать?","I’m two blocks from the café. I can walk.|Я в двух кварталах от кафе. Дойду пешком."]
];
const styleLine=[
 "The red dress is doing all the talking. I’ll try to get a word in.|Красное платье уже всё сказало за тебя. Попробую вставить хоть слово.",
 "A suit and sneakers. Are we signing a deal or running away?|Костюм и кеды. Мы заключаем сделку или сбегаем?",
 "Jeans. Good. I know a fire escape with a better view than the hotel.|Джинсы. Отлично. Я знаю пожарную лестницу, откуда вид лучше, чем из отеля.",
 "Silk and leather. I can’t tell if you’re here to dance or steal my car.|Шёлк и кожа. Ты пришла танцевать или угнать мою машину?",
 "I spotted that coat three blocks away. For a second I thought my cab was here.|Твой плащ за три квартала видно. Издалека прямо как жёлтое такси.",
 "Wait, is that my old school jacket? Check the left pocket for gum.|Погоди, это же бомбер моей школы! Проверь, в левом кармане может быть жвачка.",
 "You got the green one! We walked past that window four times.|Всё-таки купила зелёное! Мы же четыре раза мимо той витрины прошли.",
 "Those boots are perfect. Fancy a walk through the park after this?|В таких сапогах можно весь парк обойти. Прогуляемся потом?"
];
const clues={
 3:"The reading started at 8:40 pm. The third speaker came on 15 minutes later.|Чтения начались в 20:40. Третья участница вышла через 15 минут.",
 4:"Your camera was seven minutes fast. Search your photos by camera time, using the 24-hour clock.|Твоя камера спешила на семь минут. Ищи снимок по времени на камере в 24-часовом формате.",
 5:"The camera flash went off six minutes before Bea came on. She was the third speaker.|Вспышка сработала за шесть минут до выхода Беа. Она выступала третьей."
};
const texts={
  3:["You left a lens cap on my piano. Is that how photographers flirt?|Ты оставила крышку объектива на моём рояле. Фотографы так флиртуют?",
   ["Only with good pianists.|Только с хорошими пианистами.","I’ll practise till you get here.|Буду репетировать до твоего прихода."],
   ["Kit, did you record the reading last night?|Кит, ты вчера записывал чтения?","Yes. You can listen after sound check.|Да. Послушаешь после саундчека."]],
  4:["I just saw your photo on Houston Street. Can we talk before you call my boss?|Увидел твой снимок на Хьюстон-стрит. Поговорим, пока ты не позвонила моему боссу?",
   ["You still owe me dinner.|Ты всё ещё должен мне ужин.","And a real apology. Two separate things.|И нормальное извинение. Это две разные вещи."],
   ["Send me the original brief, please.|Пришли исходное задание, пожалуйста.","On it. Meet me in the hotel lobby.|Уже ищу. Встретимся в холле отеля."]],
  5:["Felix here. Bea asked me to check the video from the bookshop. I found a flash right by the stage.|Это Феликс. Беа попросила проверить видео из книжного. Прямо у сцены видна вспышка.",
   ["What time do you close? I could bring dinner.|Во сколько закрываешься? Я могу захватить ужин.","Nine. There’s a dumpling place next door. I’ll get plates.|В девять. Тут за углом отличные дамплинги. С меня тарелки."],
   ["Can you keep the original version?|Можешь сохранить исходную версию?","Already copied it. I’ll show you in person.|Уже сделал копию. Покажу при встрече."]]
};
const invitations={
 3:["One night before the tour. Come play a terrible duet with me?|Один вечер до гастролей. Сыграем ужасный дуэт?","I’ve saved the easy half of the piano for you.|Для тебя придержал лёгкую половину рояля."],
 4:["Can we try dinner again? This time I’ll leave my phone at reception.|Попробуем ещё раз поужинать? Телефон оставлю на ресепшене.","The terrace. I’m already here. For once.|На террасе. Я уже здесь. Хоть раз."],
 5:["Two coffees, one bookshop, no customers. Is that a date?|Два кофе, один книжный и ни одного покупателя. Это свидание?","I’m putting up the CLOSED sign. First time I’ve enjoyed doing it.|Вешаю табличку «Закрыто». Впервые с удовольствием."]
};
const pick=(label,next,key,val)=>[label,next,key,val];
const callChoices=[
 ["No, Bea. What did your sister say?|Нет, Беа. Что сестра сказала?",
 "She sent me a link to a moving company. I haven’t called her back yet.|Прислала ссылку на сайт грузчиков. Я ей пока не перезвонила."],
 ["No. I just forwarded you the email. Look at the time.|Нет. Я переслала тебе письмо. Посмотри на время.",
 "Eight o’clock. I hadn’t even sent you the joke yet. Okay. Then how did it get there?|Восемь ровно. Я вам тогда ещё даже не написала. Ладно. А как она туда попала?"]
];
function scenes(s){
 const {flags:f,look,meet:m,partner:r}=s, warm=i=>f['text'+i]==='warm',first=i=>i===m;
 const scene=(bg,lines,opts=[],actors=[])=>({bg,lines,opts,actors}),
 say=(person,t)=>[person,t], you=t=>[6,t], nar=t=>[7,t];
 const g={
 intro:scene('laptop',[
  say(2,"I’m standing under your photo, Mara. People are taking pictures of it. Did you give the hotel my joke?|Мар, я стою под твоей фотографией. Люди уже на телефоны снимают. Это ты отдала мою шутку в отель?"),
  say(2,callChoices[f.call??0][1]),
  you(f.call===1?"I don’t know. Zoe put the ad together. She was in the chat too.|Не знаю. Макет делала Зои. Она тоже была в чате.":"Bea, I sent Zoe the photo before you wrote to us. I’m forwarding you the email now.|Беа, я отправила Зои фото до того, как ты нам написала. Сейчас перешлю тебе письмо."),
  say(2,"Get Zoe and Liv. I’ll be at our café. And Mara? Please don’t put this in the group chat.|Позови Зои и Лив. Я буду в нашем кафе. И Мар… только давай без общего чата.")
 ],[pick('Open my wardrobe|Открыть гардероб','dress1')]),
 cafe:scene('cafe',[
  say(1,"Bea, have some toast. You’ve been stirring that coffee for ten minutes.|Беа, возьми тост. Ты уже десять минут помешиваешь кофе."),
  you("Zoe, you’re in our chat. Didn’t you see what Bea said about her sister?|Зои, ты же в нашем чате. Ты не видела, что Беа написала про сестру?"),
  say(0,"I only caught up on the chat this morning. I got the line from a photo of the reading. Bea, I thought you’d read it on stage.|Я только утром прочитала чат. А строчку взяла с фотографии из книжного. Беа, я думала, ты это со сцены прочитала."),
  say(2,"I skipped that part. Half the front row had their phones out. I didn’t want my sister to see it online.|Я пропустила этот кусок. Половина первого ряда снимала на телефон. Не хотела, чтобы сестра увидела запись в сети."),
  say(0,"Oh, Bea. I’ll call the hotel. The same ad goes on the screens in cabs on Sunday at eight.|Беа, господи. Я сейчас позвоню в отель. В воскресенье в восемь вечера эту же рекламу запустят в такси.")
 ],[pick("Bea, have you talked to your sister yet?|Беа, ты уже поговорила с сестрой?","cafe2","bea","listen"),pick("Who else had a copy of your story?|У кого ещё был твой текст?","cafe2","bea","ask")],[2,0,1]),
 cafe2:scene('cafe',[
  say(2,f.bea==='listen'?"“Next time, hire movers.” I can’t blame her. We got the sofa stuck on the third floor.|«В следующий раз найми грузчиков». Я её понимаю. Мы с этим диваном на третьем этаже застряли.":"Felix, the owner of the bookshop. I sent him the latest draft right before the reading.|У Феликса, хозяина книжного. Я прислала ему последнюю версию прямо перед выступлением."),
  say(2,"For about five minutes I thought it would make a great ending. I added it to my notes. Felix put the file on the little screen by the microphone. I’ll ask him to check the video.|Мне на минуту показалось, что это отличный финал колонки. Я вписала шутку в заметки. Феликс вывел их на экран рядом с микрофоном. Попрошу его посмотреть видео."),
  you("Wait. If someone took a photo of that screen, the words would be in the folder. Who had a camera near the stage?|Погоди. Если кто-то снял экран, понятно, как текст попал в папку. Кто был с камерой у сцены?"),
  say(1,"I have the crew list at my flower shop. The hotel sent it with the order for the roses. Let’s go get it.|У меня в цветочной есть список тех, кто работал в зале. Отель прислал его вместе с заказом на розы. Пойдём за ним.")
 ],[pick("Choose whose story to follow|Выбрать героиню для следующей сцены","pov")],[2,0,1]),
 flowers:scene('flowers',[
  say(1,"Found the list. And look what came in under it. They want roses for Sunday. A hundred of them.|Нашла список. А вот и новый заказ. Им на воскресенье нужны розы. Сто штук."),
  you("Did they ever pay you for Thursday?|Они хоть за четверг заплатили?"),
  say(1,"Still six hundred short. I’ve typed “Sorry to bother you” three times. Will you help me write it?|Ещё шестьсот должны. Я уже три раза написала «Извините за беспокойство». Поможешь написать?")
 ],[pick("Please send the remaining $600 today.|Пожалуйста, переведите оставшиеся 600 долларов сегодня.","flowers2","liv","bill"),pick("Please pay the $600 and a deposit for Sunday.|Прошу погасить долг в 600 долларов и внести аванс за воскресенье.","flowers2","liv","deposit")],[1]),
 flowers2:scene('flowers',[
  say(1,f.liv==='bill'?"Sent. I left out “sorry”. It felt amazing.|Отправила. Убрала «извините». Какое же это удовольствие.":"Done. Just turned down my first unpaid job. Someone take a picture.|Готово. Впервые отказалась работать бесплатно. Сфотографируй меня."),
  say(1,"Here we are. Kit, the pianist, recorded the sound. Felix filmed the stage. And the hotel’s art director was… oh.|Вот. Кит, пианист, записывал звук. Феликс снимал сцену на видео. А за рекламу отеля отвечает… Ой."),
  you("Adrian. My ex. Of course. He set up the photo folder. I need all three of them to help me find that shot.|Эдриан. Мой бывший. Ну конечно. Он настраивал папку для съёмки. Чтобы найти тот кадр, мне придётся поговорить со всеми тремя.")
 ],[pick("Follow the three leads.|Проверить три зацепки.","phase3")],[1]),
 kit:scene('jazz',[
  say(3,warm(3)?"A good pianist, huh? You haven’t heard me play the accordion.|Хороший пианист, да? Ты ещё не слышала, как я играю на аккордеоне.":"Headphones on. You can hear the glasses clink before the reading starts.|Надень наушники. Слышишь звон бокалов перед началом чтений?"),
  say(3,clues[3]),
  say(3,"Hear the click? Then Zoe says, “Please put that camera down.” I stopped playing right there.|Слышишь щелчок? А потом Зои говорит «Уберите камеру, пожалуйста». Вот тут я перестал играть.")
 ],[pick("Why did you stop playing?|Почему ты перестал играть?","kit2","kit","music"),pick("Can I hear her voice again?|Можно ещё раз послушать её голос?","kit2","kit","voice")],[3]),
 kit2:scene('jazz',[
  say(3,f.kit==='music'?"I thought she meant me. I had my phone out to record the set. Then I saw the flash by the screen.|Я думал, она мне. У меня телефон стоял на рояле, я записывал концерт. А потом у экрана сверкнула вспышка.":"Here. That’s Zoe. If Felix has the flash on video, count back from Bea’s first words.|Вот. Это Зои. Если на видео Феликса видно вспышку, отсчитай время назад от первых слов Беа."),
  say(3,"I’m leaving on Monday. Six weeks on tour. I wanted you to know before I ask you out.|В понедельник я уезжаю. Шесть недель на гастролях. Хочу, чтобы ты знала это до того, как я позову тебя на свидание.")
 ],[pick("Keep the recording safe.|Сохрани запись.","lead3")],[3]),
 adrian:scene('hotel',[
  say(4,warm(4)?"I still owe you dinner. First, the hotel folder. Every shot from your camera went straight into it.|Я помню про ужин. Сначала про папку отеля. Каждый кадр с твоей камеры автоматически попадал туда.":"Your camera was sending previews straight to the hotel folder. Even the test shots.|С твоей камеры в папку отеля автоматически уходили копии всех снимков. Даже пробных."),
  say(4,"You took a picture of the lobby clock at nine. Your file says 9:07. Look.|В девять ты сняла часы в холле. А на файле 21:07. Смотри."),
  say(4,clues[4]),you("I only cleared the taxi photo. Who checked the rights to the text?|Я одобрила только фото такси. Кто проверял разрешение на текст?")
 ],[pick("I need your name on a correction.|Подпиши опровержение.","adrian2","adrian","sign"),pick("Tell me what you’re afraid of.|Скажи, чего ты боишься.","adrian2","adrian","fear")],[4]),
 adrian2:scene('hotel',[
  say(4,f.adrian==='sign'?"I’ll sign it. I approved the final ad without checking Zoe’s form. Send Bea my copy.|Подпишу. Я утвердил рекламу, даже не проверив форму Зои. Отправь мой экземпляр Беа.":"If I admit I took Zoe’s word for it, I could lose my job. But I did. I never checked.|Если скажу, что просто поверил Зои на слово, могу остаться без работы. Но я так и сделал. Ничего не проверял."),
  say(4,"I’ve taken down the billboard. Send me the original shot and Bea’s message to Felix. I’ll need both to cancel the taxi ads before Sunday at eight.|Билборд я отключил. Пришли исходный снимок и сообщение Беа Феликсу. Чтобы отменить рекламу в такси до восьми вечера в воскресенье, мне нужно и то и другое.")
 ],[pick("I’ll find the proof.|Я найду доказательство.","lead4")],[4]),
 felix:scene('books',[
  say(5,warm(5)?"I’ve put the plates away. Come round the counter. You can see the flash on the video from here.|Тарелки я пока убрал. Заходи за прилавок. Отсюда хорошо видно вспышку на видео.":"Here’s the stage video. I marked the flash and the moment Bea stepped up to the mic.|Вот запись со сцены. Я отметил вспышку и момент, когда Беа подошла к микрофону."),
  say(5,clues[5]),say(5,"The hotel sent me a tiny preview. I can see a chipped mug and someone in the glass. Whose cup was that?|Отель прислал крошечную копию кадра. Видно кружку со сколом и чьё-то отражение в стекле. Чья это чашка?")
 ],[pick("That’s my mug. Was I alone?|Моя. Я там была одна?","felix2","felix","honest"),pick("Who was using my camera?|Кто снимал на мою камеру?","felix2","felix","camera")],[5]),
 felix2:scene('books',[
  say(5,f.felix==='honest'?"No. Your camera was on the counter. Half the room had a go with it.|Нет. Камера лежала на прилавке. Половина зала успела ею поснимать.":"You passed it around. Half the room tried it. I took a very good photo of my thumb.|Ты передавала его по кругу. Ползала попробовало. Я очень удачно снял свой большой палец."),
  say(5,"I’ve sent you and Bea the original event notes. Check the sharing permission on her file.|Я отправил вам с Беа оригинальные заметки мероприятия. Проверь, для чего она разрешила использовать свой файл.")
 ],[pick("Back to the street.|Выйти на улицу.","lead5")],[5]),
 sofa:scene('sofa',[
  say(2,"There’s my message, word for word. The event folder has a copy, marked “for this reading only”.|Вот моё сообщение, слово в слово. В папке мероприятия есть копия с пометкой «только для этих чтений»."),
  say(0,"This is the little preview I used. I can read the words, but I can’t see who’s in the glass. Bea’s gone to call her sister. Can we find the original before she gets back?|Вот копия, с которой я брала текст. Слова читаются, а кто отражается в стекле, не разобрать. Беа вышла позвонить сестре. Успеем найти оригинал?"),
  you("The originals are sorted by the time on my camera. Let’s work out when that flash went off.|У меня снимки разложены по времени на камере. Давай посчитаем, когда сработала вспышка.")
 ],[pick("Search by time.|Искать по времени.","pin")]),
 truth:scene('laptop',[
  you("That bracelet. You gave it to me for my birthday. It’s me, Zoe. I was testing the flash. I forgot those shots went straight to the hotel.|Этот браслет… Ты мне его на день рождения подарила. Зои, это я. Проверяла вспышку. Я забыла, что и эти кадры сразу уходят в отель."),
  say(0,"I saw the green tick on your taxi picture. The hotel wanted a line by nine thirty. I copied Bea’s words from the test shot and ticked the same box for the text. I never asked her.|На фото такси стояла зелёная галочка. Отель ждал подпись к половине десятого. Я переписала слова Беа с пробного кадра и поставила такую же галочку у текста. Её я не спросила."),
  say(2,"It’s me. Can I come back in? Did you find it?|Это я. Можно войти? Нашли снимок?")
 ],[pick("Bea, come in. I’ll show you what we did.|Беа, заходи. Я покажу, что мы натворили.","night","zoe","tell"),pick("Zoe, tell her yourself. I’ll go make coffee.|Зои, расскажи ей сама. Я пока сварю кофе.","night","zoe","wait")]),
 night:scene('laptop',[
  say(2,f.zoe==='tell'?"So nobody sent the hotel our chat. I’m sorry I thought you did. I’m still mad about that picture, Mara.|Значит, нашу переписку никто не отправлял. Прости, что я на тебя подумала. За снимок я всё ещё злюсь, Мар.":"Zoe says she’ll explain tomorrow. I saw the test shot. Please send it to Adrian tonight, Mara.|Зои говорит, что всё объяснит завтра. Я видела пробный кадр. Мар, отправь его Эдриану сегодня, пожалуйста."),
  you("Bea forwards her message to Felix and says I can send it with the photo. It’s two in the morning. I’m still at my desk.|Беа пересылает мне своё сообщение Феликсу и разрешает приложить к снимку. Два часа ночи. Я всё ещё за столом.")
 ],[pick("Apologize to Bea first, then send both files.|Сначала извиниться перед Беа, потом отправить оба файла.","dress5","column","apology"),pick("Send both files now. Talk to Bea at the game.|Отправить файлы сейчас. Поговорить с Беа на матче.","dress5","column","story")]),
 stadium:scene('stadium',[
  say(1,"Has anybody seen my hot dog? I put it down for five seconds.|Кто-нибудь видел мой хот-дог? Я на пять секунд его отложила."),
  say(0,f.zoe==='tell'?"Sorry. I thought it was mine. Bea, I told the gallery about the box I ticked. They know what I did.|Прости. Я думала, это мой. Беа, я рассказала в галерее про ту галочку. Они знают, что я сделала.":"It’s under your seat. Bea, I’m sorry I left last night. I told the hotel I had your permission. You never gave it to me.|У тебя под креслом. Беа, прости, что вчера ушла. Я сказала отелю, что ты разрешила взять текст. Ты ничего такого не говорила."),
  say(2,f.bea==='listen'?"Thanks. Mara, I signed the lease. That place with the yellow kitchen. The dog can come over on Thursdays.|Спасибо. Мар, я подписала договор. Помнишь квартиру с жёлтой кухней? Собаке по четвергам можно в гости.":"Thanks. I signed the lease this morning. It took me ten minutes to work out where to put my name.|Спасибо. Сегодня подписала договор на квартиру. Десять минут искала, где расписаться."),
  say(2,"I sent him a picture of the kitchen. He texted, “Where should I put my desk?” What do I even say to that?|Отправила ему фото кухни. Он пишет «А куда я поставлю свой стол?» И что ему ответить?")
 ],[pick("“At your place.” Send it before you change your mind.|«У себя дома». Отправляй, пока не передумала.","stadium2","door","space"),pick("Tell him you want a month on your own first.|Скажи, что первый месяц хочешь пожить одна.","stadium2","door","time")]),
 stadium2:scene('stadium',[
  say(2,f.door==='space'?"Sent. Exactly like that. And buy the ugliest doormat I can find.|Так и написала. А ещё куплю самый уродливый коврик, какой найду.":"I asked him for a month. He sent a picture of the dog looking sad.|Попросила месяц. Прислал фотографию грустной собаки."),
  say(1,"Mara, your phone’s buzzing in my bag. Three messages. How many dates have you got tonight?|Мар, в моей сумке твой телефон разрывается. Три сообщения. У тебя сегодня сколько свиданий?"),
  say(0,"Adrian got both files. They’ve pulled the taxi ad. We can send a new one by eight tomorrow or cancel the whole thing.|Эдриан получил оба файла. Рекламу в такси сняли с показа. До восьми вечера завтра можем прислать замену или отказаться от заказа.")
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
  nar(["A street photographer takes my picture. For once, I ask to see it before I say yes.|Уличный фотограф снимает меня. Впервые прошу показать кадр, прежде чем дать согласие.","On the walk back, I run up the station steps and catch the last train. The sneakers have paid for themselves.|На обратном пути взбегаю по ступенькам и успеваю на последнюю электричку. Кеды себя окупили.","We end up sitting on the fire escape, counting yellow cabs. At forty, I lose count.|Сидим на пожарной лестнице и считаем жёлтые такси. На сорока я сбиваюсь.","In my jacket pocket I find an old ticket from the reading. On the back is a tiny sketch of all four of us.|В кармане куртки нахожу билет с тех чтений. На обороте крошечный рисунок нас четверых.",
   "It starts to pour. I pull my collar up and we share a paper bag of hot chestnuts under an awning.|Льёт как из ведра. Я поднимаю воротник, и мы вдвоём едим горячие каштаны под навесом.",
   "There really is gum in the pocket. Also a ticket for a Knicks game from 2009.|В кармане и правда жвачка. А ещё билет на матч «Никс» за 2009 год.",
   "The dress catches the light in a shop window. I ask for a picture of the two of us.|В витрине так красиво отражается зелёный атлас, что я прошу нас сфотографировать.",
   "We walk all the way to the reservoir. By the time we get there I know every dog on our block.|Мы доходим до водохранилища. По дороге я успеваю выучить клички всех собак в нашем квартале."][s.dateLook??look]),
  ...(s.dateBeauty ? [nar([
   "Back in the taxi, the scent of iris is still on my scarf.|В такси я всё ещё чувствую запах ириса на шарфе.",
   "My scarf smells of amber and vanilla. I tuck it closer to my neck.|От шарфа пахнет амброй и ванилью. Я поправляю его у шеи.",
   "I can still smell bergamot on my scarf. It reminds me of the tea I never finished.|На шарфе остался запах бергамота. Вспоминаю про чашку чая, которую так и не допила."
  ][s.dateBeauty.scent])] : [])
 ],[pick("Check my email at home.|Домой, проверить почту.","phase7")],m===6?[0,1,2]:[m]),
 column:scene('laptop',[
  you(f.column==='apology'?"Bea’s reply came in at 2:14. “I read your email. Please eat something. I’m still mad.”|Беа ответила в 2:14. «Прочла твоё письмо. Поешь, пожалуйста. Я всё ещё злюсь»." :"I apologized at the game. Bea stole a handful of my popcorn and took my hand. Now she’s typing.|На матче я попросила прощения. Беа стащила горсть попкорна и взяла меня за руку. А сейчас что-то печатает."),
  say(2,"Leave the doorman out of it. If you want another line, I can write one. How much are they paying?|Швейцара оставим в покое. Если нужна другая подпись, я напишу. Сколько они платят?"),
  say(0,f.adrian==='sign'?"Adrian signed the correction. We can demand a separate fee for Bea.|Эдриан подписал опровержение. Можем потребовать отдельный гонорар для Беа.":"The hotel will pay you in full. If Bea writes, you’ll need to split the fee.|Отель заплатит тебе полностью. Если Беа напишет текст, гонорар придётся делить."),
  say(2,"I’ve got it. “Thursday is mine.” You can use that if you put my name under it. Or we can keep it for our own show.|Придумала. «Четверг принадлежит мне». Можешь взять, если поставишь моё имя. Или оставим для нашей выставки.")
 ],[
  pick("Pitch Bea’s line with her name on it.|Предложить фразу Беа с её подписью.","dress8","work","share"),
  pick("Run the taxi photo without a caption.|Оставить только фотографию такси.","dress8","work","photo"),
  pick("Walk away and start our own exhibition.|Отказаться от заказа и открыть свою выставку.","dress8","work","walk")
 ]),
 roof:scene('roof',[
  say(0,f.work==='walk'?"It’s official. No taxi ads. Felix just cleared his window for our show. Liv, can you bring the roses?|Всё, рекламы в такси не будет. Феликс уже освободил витрину для нашей выставки. Лив, принесёшь розы?":f.work==='photo'?"They went with the silent taxi. First time a New York cab has ever been quiet.|Они выбрали молчащее такси. Впервые в Нью-Йорке такси не издаёт ни звука.":f.adrian==='sign'?"Two separate contracts, both signed. Bea screenshotted hers before she even told us.|Два отдельных договора, оба подписаны. Беа сделала скрин своего, ещё прежде чем нам рассказала.":"Two names, one fee. The hotel agreed to transfer half to each of you.|Два имени, один гонорар. Отель согласился перевести каждой по половине."),
  say(1,f.liv==='bill'?"They paid my six hundred dollars. I put five hundred into the shop and spent one hundred on champagne. Where did I put the bottle?|Мне заплатили шестьсот долларов. Пятьсот ушли в магазин, сто — на шампанское. Куда я дела бутылку?":"The hotel paid the six hundred and a deposit. I checked three times. Then I bought myself peonies.|Отель перевёл шестьсот и аванс. Я трижды проверила. Потом купила себе пионы."),
  say(2,f.zoe==='wait'?"Zoe, I’m still mad at you. But your tag’s sticking out. Come here.|Зои, я всё ещё на тебя злюсь. А ещё у тебя бирка торчит. Иди сюда.":"Zoe asked if she could post our photo. In writing. With a box for me to tick.|Зои спросила, можно ли выложить нашу фотку. В письменном виде. С окошком для галочки.")
 ],[pick("Get the girls together for a photo.|Собрать подруг для фото.","party")],[2,0,1]),
 party:scene('party',[
  say(2,"Mara, can you take my picture for the column? I want you to do it. And this one of us goes on my fridge.|Мар, снимешь меня для колонки? Хочу, чтобы это была ты. А эту, где мы вместе, повешу на холодильник."),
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
  files:[['20:34','Girls<br>“He calls me baby. His doorman calls me Miss Thursday.”|Девочки<br>«Он зовёт меня малышкой. А его швейцар — Мисс Четверг».'],['20:41','To Felix<br>“Here are my notes. Tonight only, OK?”|Феликсу<br>«Вот мои заметки. Только на сегодня, ладно?»']],
  answers:['Seven minutes.|Семь минут.','Eleven minutes.|Одиннадцать минут.'], correct:0,
  hint:'Count from 8:34 to 8:41. Both messages went out on Thursday.|Оба сообщения ушли в четверг. Посчитай от 20:34 до 20:41.',
  prompt:'My sister’s calling again. Felix is typing. Who do I talk to first?|Опять звонит сестра. Феликс что-то печатает. Кому ответить сначала?',
  choices:['Call my sister. Tell her about May.|Перезвонить сестре. Рассказать про май.','Ask Felix for his reply from last night.|Попросить Феликса найти вчерашний ответ.'],
  reply:['“I had a feeling,” she says. “You left the dog’s medicine in my fridge.” She offers to come over.|«Я догадывалась, — говорит она. — Ты оставила собачьи лекарства в моём холодильнике». Обещает приехать.','Felix sends a screenshot. “Of course. I’ll close the file when you’re done.” I save it twice.|Феликс присылает скрин. «Конечно. Как закончишь, я закрою файл». Сохраняю дважды.'],
  later:['My sister’s here. She brought a drill, two shelves and absolutely no questions. Can you send the lease to my new email?|Сестра приехала. Привезла дрель, две полки и ни о чём не спрашивает. Мар, перешлёшь договор на мою новую почту?','Mara, I found Felix’s reply. I’ve sent the screenshot to the hotel. They’ve agreed to delete my notes.|Мар, я нашла ответ Феликса. Отправила скрин в отель. Они согласились удалить мои заметки.'],
  ending:['Bea gives her sister a spare key. In the first week she visits six times, mostly to straighten the shelves.|Беа отдаёт запасной ключ сестре. За первую неделю та заходит шесть раз. В основном поправить полки.','The hotel confirms the file is gone. Bea reads a new piece at the bookshop, this time from a paper napkin.|Отель подтверждает удаление файла. В книжном Беа читает новый рассказ. На этот раз с бумажной салфетки.']
 }
];
