'use strict';
const letters=[
 [
  [
   "Camera roll|Галерея",
   "I took the group shot at the hotel last Saturday. There’s the same ice swan in the background. The left wing broke off before dinner.|В субботу я снимала в отеле. Сзади тот же лебедь изо льда. У него ещё до ужина отвалилось левое крыло."
  ],
  [
   "Dan · Saturday, 19:08|Дэн · суббота, 19:08",
   "“I’m at the hospital with Dad. I’ll call you tomorrow. Save me a drawer in that nice big wardrobe of yours.”|«Я с отцом в больнице. Завтра наберу. Оставь мне ящик в своём шикарном шкафу»."
  ],
  [
   "Table plan|Рассадка",
   "I did the seating. The couple getting married were Alice and June. Dan and Eve Rhodes sat together at table nine.|Я делала рассадку. Замуж выходили Элис и Джун. Дэн и Ева Роудс сидели вместе за девятым столом."
  ],
  [
   "Delivery · 19:20|Доставка · 19:20",
   "Dan signed for the extra roses himself. I asked what happened to the swan. He said, “My wife leaned on it.”|За вторую партию роз расписался сам Дэн. Я спросила, что с лебедем. Он говорит, мол, жена облокотилась."
  ]
 ],
 [
  [
   "Uncut video|Видео без монтажа",
   "My camera ran from 02:08 to 02:19. Zoe was helping me roll up the backdrop. Her hands are in the shot the whole time.|Камера писала с 02:08 до 02:19. Зои помогала мне сворачивать фон. Её руки всё время в кадре."
  ],
  [
   "Group chat|Общий чат",
   "02:14, Zoe’s account. “Stop inviting me. Vera was right about you.” The app says it was sent from a tablet.|02:14, аккаунт Зои. «Хватит меня звать. Вера была права насчёт вас». В приложении видно, что сообщение отправлено с планшета."
  ],
  [
   "Device list|Мои устройства",
   "Two devices. My phone, last active 01:55. Our kitchen tablet, active 02:14. I left it at home on the charger.|Два устройства. Телефон, последнее действие в 01:55. Планшет на кухне, активен в 02:14. Я оставила его дома на зарядке."
  ],
  [
   "Vera · 02:11|Вера · 02:11",
   "“I’m home. If Zoe’s still there, send a photo of who she’s with. Don’t tell her I asked.” I didn’t send one.|«Я дома. Если Зои ещё у вас, пришли фотку, с кем она сидит. Ей не говори, что я просила». Я ничего не отправила."
  ]
 ],
 [
  [
   "Shop window|Витрина",
   "The picture has the pink summer awning. I photographed the new green one going up in September.|На снимке розовый летний навес. В сентябре я фотографировала, как вешали новый, зелёный."
  ],
  [
   "Old post|Старая публикация",
   "I found the very same photo on the shop page. Even the pigeon on the sign is in the same spot.|Нашла точно такой же кадр на странице магазина. Даже голубь на вывеске сидит на том же месте."
  ],
  [
   "Vera · 21:53|Вера · 21:53",
   "“Yes, I sent those messages. I won’t let you turn your friends against my brother. Turn your location back on or I’ll send the gallery your private voice notes.”|«Да, я им написала. Я не дам тебе настроить подруг против моего брата. Включай геолокацию, иначе я отправлю твои личные голосовые в галерею»."
  ],
  [
   "Zoe · in person|Зои · у прилавка",
   "“Please don’t call her. I want somewhere to sleep where she won’t find me. And I want my sister to know I’m okay.”|«Только не звоните ей. Я хочу переночевать там, где она меня не найдёт. И чтобы сестра знала, что я в порядке»."
  ]
 ]
];
const shotsForClub=[
 {
  "day": 0,
  "place": "West Village · 18:12",
  "pic": "cafe",
  "lead": 1,
  "next": "Look at the keys|Рассмотреть ключи"
 },
 {
  "day": 0,
  "place": "West Village · 18:12",
  "pic": "bea",
  "lead": 1,
  "next": "Read the new message|Прочитать сообщение"
 },
 {
  "day": 0,
  "place": "West Village · 18:12",
  "pic": "call",
  "lead": 1,
  "next": "",
  "options": [
   "Call Eve before Dan gets home.|Позвонить Еве, пока Дэн не вернулся.",
   "Give Dan a chance to explain.|Сначала выслушать Дэна."
  ]
 },
 {
  "day": 0,
  "place": "West Village · 18:12",
  "pic": "call",
  "lead": 1,
  "next": "Show the girls the photo|Показать девочкам снимок"
 },
 {
  "day": 0,
  "place": "West Village · 18:12",
  "pic": "sofa",
  "lead": 1,
  "next": "Put the pieces together|Сравнить воспоминания",
  "options": null,
  "mail": 0
 },
 {
  "day": 0,
  "place": "Greenwich St · 19:06",
  "pic": "mara",
  "lead": 0,
  "next": "Go to 4B|Подняться к квартире 4B"
 },
 {
  "day": 0,
  "place": "Greenwich St · 19:06",
  "pic": "bea",
  "lead": 1,
  "next": "Ask about the other woman|Спросить о другой девушке"
 },
 {
  "day": 0,
  "place": "Greenwich St · 19:06",
  "pic": "call",
  "lead": 1,
  "next": "",
  "options": [
   "Tell Zoe in person tonight.|Сегодня же поговорить с Зои наедине.",
   "Ask Eve to put Claire in touch first.|Сперва попросить Еву связать вас с Клэр."
  ]
 },
 {
  "day": 0,
  "place": "Chelsea · 21:40",
  "pic": "proof",
  "lead": 2,
  "next": "Go back to Tuesday|Открыть чат за вторник"
 },
 {
  "day": 0,
  "place": "Chelsea · 21:40",
  "pic": "zoe",
  "lead": 2,
  "next": "Check the time|Сверить время",
  "options": null,
  "mail": 1
 },
 {
  "day": 0,
  "place": "Chelsea · 21:40",
  "pic": "sofa",
  "lead": 2,
  "next": "Walk Zoe to Liv’s shop|Проводить Зои в цветочную"
 },
 {
  "day": 0,
  "place": "Chelsea · 21:52",
  "pic": "liv",
  "lead": 3,
  "next": "Read what Vera sent|Прочитать сообщение Веры",
  "options": null,
  "mail": 2
 },
 {
  "day": 0,
  "place": "Chelsea · 21:52",
  "pic": "zoe",
  "lead": 2,
  "next": "Sit with Zoe|Остаться рядом"
 },
 {
  "day": 1,
  "place": "SoHo · 09:20",
  "pic": "late",
  "lead": 0,
  "next": "",
  "options": [
   "Meet Felix for twenty minutes.|Спуститься к Феликсу на двадцать минут.",
   "Ask him to bring breakfast upstairs.|Позвать его наверх с завтраком."
  ]
 },
 {
  "day": 1,
  "place": "SoHo · 09:20",
  "pic": "felix-coffee",
  "lead": 0,
  "next": "",
  "options": [
   "Tell him why you keep cancelling.|Сказать, почему ты отменяла свидания.",
   "Just ask for help with the move.|Пока попросить только о помощи с переездом."
  ]
 },
 {
  "day": 1,
  "place": "SoHo · 09:20",
  "pic": "felix-window",
  "lead": 0,
  "next": "Call the landlady|Набрать хозяйку квартиры"
 },
 {
  "day": 1,
  "place": "Mulberry St · 12:15",
  "pic": "bea",
  "lead": 1,
  "next": "",
  "options": [
   "“I’d like us to be roommates.”|«Я бы хотела жить с тобой».",
   "“I can take the sofa at Mara’s. Want to stay with your sister?”|«Я пока поживу у Мары. А ты хочешь к сестре?»"
  ]
 },
 {
  "day": 1,
  "place": "Mulberry St · 12:15",
  "pic": "zoe",
  "lead": 2,
  "next": "Pick up the last boxes|Забрать последние коробки"
 },
 {
  "day": 1,
  "place": "Chelsea · 19:25",
  "pic": "liv",
  "lead": 3,
  "next": "",
  "options": [
   "Go to his gig and wait for the break.|Прийти на концерт и дождаться перерыва.",
   "Send him a picture and ask him over.|Отправить фото и позвать его к себе."
  ]
 },
 {
  "day": 1,
  "place": "Chelsea · 19:25",
  "pic": "kit-date",
  "lead": 3,
  "next": "Ask about K17|Спросить про K17"
 },
 {
  "day": 1,
  "place": "Chelsea · 19:25",
  "pic": "kit",
  "lead": 3,
  "next": "Send the photo to Bea|Переслать снимок Беа"
 },
 {
  "day": 1,
  "place": "West Village · 22:08",
  "pic": "sofa",
  "lead": 1,
  "next": "Listen together|Включить громкую связь"
 },
 {
  "day": 1,
  "place": "West Village · 22:08",
  "pic": "call",
  "lead": 1,
  "next": "",
  "options": [
   "“When did you pick out my key?”|«Когда ты выбрал для меня ключ?»",
   "Save the message. Let the call go to voicemail.|Сохранить запись. Не брать трубку."
  ]
 },
 {
  "day": 1,
  "place": "West Village · 22:08",
  "pic": "bea",
  "lead": 1,
  "next": "Stay until she falls asleep|Посидеть с Беа, пока она не уснёт"
 },
 {
  "day": 2,
  "place": "SoHo · 10:30",
  "pic": "friends",
  "lead": 2,
  "next": "Meet Claire and Eve downstairs|Спуститься к Клэр и Еве"
 },
 {
  "day": 2,
  "place": "SoHo · 10:30",
  "pic": "supper",
  "lead": 1,
  "next": "Check the time|Посмотреть на часы"
 },
 {
  "day": 2,
  "place": "SoHo · 10:30",
  "pic": "bea",
  "lead": 1,
  "next": "",
  "options": [
   "Sign the lease with Zoe.|Подписать договор вместе с Зои.",
   "Move in with Mara for now. Take some time.|Пожить пока у Мары. Дать себе время."
  ]
 },
 {
  "day": 2,
  "place": "Brooklyn · 18:06",
  "pic": "terrace",
  "lead": 3,
  "next": "Find Felix|Отыскать Феликса"
 },
 {
  "day": 2,
  "place": "Brooklyn · 18:06",
  "pic": "felix-river",
  "lead": 0,
  "next": "One month later|Месяц спустя"
 },
 {
  "day": 3,
  "place": "New York · 18:00",
  "pic": "sofa",
  "lead": 2,
  "next": "Read Bea’s column|Прочитать колонку Беа"
 },
 {
  "day": 3,
  "place": "New York · 18:00",
  "pic": "late",
  "lead": 1,
  "next": "Finish the column|Дочитать"
 },
 {
  "day": 3,
  "place": "New York · 18:00",
  "pic": "friends",
  "lead": 1
 }
];
function tale(path){
 const a=shotsForClub.slice();
 if(path[2])a[14]={...a[14],pic:"felix-desk"};
 if(path[5])a[19]={...a[19],pic:"kit"};
 if(path[3])a[28]={...a[28],pic:"felix-desk"};
 if(path[4])a[26]={...a[26],options:["Sign for one month. Start looking for a roommate.|Снять на месяц. Начать искать соседку.","Move in with Mara for now. Take some time.|Пожить пока у Мары. Дать себе время."]};
 return a
}
