'use strict';
const $=q=>document.querySelector(q), main=$('main'), head=$('header'), modal=$('dialog');
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const shuffle=items=>{const a=items.slice();for(let i=a.length-1;i>0;--i){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const button=(txt,fn,cls='choice',args='')=>'<button type="button" class="'+cls+'" data-act="'+actions.push(fn)+'" '+args+'>'+txt+'</button>';
const primary=(txt,fn)=>'<div class="dock">'+button(txt,fn,'mainBtn')+'</div>';
const link=(txt,fn)=>button(txt,fn,'textBtn');
const msg=s=>'<p>'+s+'</p>', hint=s=>'<small>'+s+'</small>', note=(title,s)=>'<div class="note"><b>'+title+'</b>'+s+'</div>';
const stops=[
 ['Train','Два рычага','С места поезд сдвинется только вдвоём. Финик выдаёт вам по рычагу и разворачивает ленту из пяти сигналов.','Один телефон, две руки','bell'],
 ['Tea','Пароль из купе','Дверь в вагон-ресторан примерзла. Её откроют два слова. Попробуйте объяснить их друг другу через общие воспоминания.','Тайные ассоциации','scarf'],
 ['Fair','Немое кино','Уличный кинотеатр остался без звука. Придётся сыграть две новогодние сцены, по одной на каждого.','Пантомима','mitten'],
 ['Shop','Багаж вверх дном','Кот уснул на посылках и стёр адреса. У каждого сохранилась половина инструкции. Телефон придётся передать, а подсказки запомнить.','Логика на двоих','ticket'],
 ['Dawn','Лёд на витрине','Мороз спрятал за узорами пять пар ёлочных игрушек и две кошачьи лапки. Открывайте их по очереди и помогайте друг другу.','Общая память','paw'],
 ['Fair','Тайная ярмарка','В киоске осталось пять билетов на зимние свидания. Каждый тайно выберет три. Кот продаст только то, что понравилось вам обоим.','Свидание вслепую','house'],
 ['Post','Почта в полночь','В почтовом ящике два пустых конверта. Напишите друг другу по строчке. Их можно будет открыть только под бой курантов.','Письма в будущее','mail']
];
const key='iris-shop-midnightDuo-27-v1';
let actions=[],g=null,r={},screen='',rebuild,engineTimer=0;
const name=i=>esc(g.names[i]),at=()=>g.results.length, station=()=>stops[at()], starCount=()=>g.results.filter(v=>v.star).length;
function getSave(){try{const a=JSON.parse(localStorage.getItem(key));if(a?.names?.length===2&&Array.isArray(a.results)&&a.results.length<=7)return a}catch{}return null}
function modalBox(title,body){modal.innerHTML='<h2 id="modalHeading">'+title+'</h2>'+button('×',()=>modal.close(),'close','aria-label="Закрыть"')+body;if(!modal.open)modal.showModal();modal.scrollTop=0}
function closeDo(fn){return ()=>{modal.close();fn()}}
function confirmBox(title,body,ok,fn){modalBox(title,msg(body)+button(ok,closeDo(fn),'mainBtn')+link('Отмена',()=>modal.close()))}
function save(){
 try{localStorage.setItem(key,JSON.stringify(g));modalBox('Билет сохранён',msg('Вернитесь в этот браузер и нажмите «Продолжить». На устройстве останутся имена и итоги завершённых остановок, включая готовую открытку, если она уже есть.')+button('Хорошо',()=>modal.close(),'mainBtn'))}
 catch{modalBox('Сохранить не удалось',msg('Браузер запрещает хранение данных. Оставьте вкладку открытой, чтобы продолжить игру.'))}
}
function saveCheck(){confirmBox('Сохранить билет?','В этом браузере останутся имена и итоги пройденных остановок. В финале сохранятся и оба письма. Предыдущий билет будет заменён.','Сохранить здесь',save)}
function menu(){
 const isGame=g&&at()<7&&!['route','result'].includes(screen);
 modalBox('Ваш поезд',msg(g?('Остановок пройдено '+at()+' из 7. Золотых звёзд на билете — '+starCount()+'.'):'Играйте с одного экрана. На тайных ходах отворачивайтесь до передачи телефона.')+
 (isGame?button('Начать эту остановку заново',()=>confirmBox('Повторить задание?','Ходы на этой остановке сбросятся.','Начать заново',start),'secondary')+button('Пропустить остановку',()=>confirmBox('Едем дальше?','На билете останется серебряная отметка. Ответы этого раунда исчезнут.','Пропустить',()=>finish(false,{},'Финик пробил запасной билет.')),'secondary'):'')+
 (g?button('Сохранить пройденное',saveCheck,'secondary'):'')+
 (getSave()?button('Удалить сохранённый билет',()=>confirmBox('Удалить билет?','Сохранённая копия исчезнет из этого браузера. Текущая игра останется открытой.','Удалить',()=>{try{localStorage.removeItem(key)}catch{}if(!g)home()}),'secondary'):'')+
 (screen!=='home'?button('На главный экран',askHome,'secondary')+button('К играм',askCatalogue,'secondary'):'')+
 hint('Сохранение вручную. Тайные ходы до конца раунда в билет не попадают.'))
}
function askHome(){if(!g){modal.close();home();return}confirmBox('Выйти из игры?','Останется только билет, который вы сохранили вручную.','Выйти',home)}
function how(){modalBox('Как играть',msg('Сядьте рядом. Один телефон положите между вами. Для рычагов нужны два пальца или клавиши A и L.')+msg('На тайном ходу смотрит только тот, чьё имя на экране. Перед передачей нажмите кнопку внизу, чтобы спрятать ответ.')+msg('У вас семь остановок. За успех вы получите золотую звезду. Серебряная отметка тоже пропускает дальше. В конце звёзды изменят ваш салют.')+hint('Можно сыграть за вечер или сохранять билет после каждой остановки в меню.'))}
function render(kind,art,label,title,html,style='task'){
 clearTimeout(engineTimer);if(modal.open)modal.close();screen=kind;document.body.className=style;
 let track=g?'<div class="time" aria-label="Пройдено '+at()+' из 7">'+stops.map((s,i)=>'<i class="'+(i<at()?'on':i===at()?'now':'')+'"></i>').join('')+'<em>'+Math.min(7,at()+1)+'/7</em></div>':'';
 head.innerHTML=kind==='home'?button('К играм',leaveCatalogue,'control')+'<div class="brand">'+icon('ticket')+' Рейс 2027</div>'+button('Как играть',how,'control'):
 button(kind==='setup'?'‹ Назад':icon('ticket',23)+' Билет',kind==='setup'?home:showRoute,'control')+track+button('Меню',menu,'control');
 main.innerHTML=(art?'<div class="picture '+(art==='Polar'?'town':'')+'"><img alt="" src="'+art+'.png">'+(kind==='route'?'<strong>РЕЙС 2027　·　'+times[at()]+'</strong>':'')+'</div>':'')+
 '<section>'+(label?'<div class="label">'+label+'</div>':'')+(title?'<h2 tabindex="-1">'+title+'</h2>':'')+html+'</section>';
 window.scrollTo(0,0);$('main h2')?.focus({preventScroll:true})
}
function showRoute(){
 if(!g)return home();
 modalBox('Билет на двоих',msg(name(0)+' + '+name(1))+'<div class="stack">'+stops.map((s,i)=>'<div class="stop '+(i===at()?'glint':'')+'">'+icon(i<at()?g.results[i].star?'star':'ticket':s[4],19)+' '+(i+1)+' · '+s[1]+(i===at()?'　‹':'')+'</div>').join('')+'</div>'+button('Сохранить пройденное',saveCheck,'secondary')+link('Вернуться',()=>modal.close()))
}
function leaveCatalogue(){
 if(window.parent===window)location.assign('../#games');
 else window.parent.postMessage('iris-duo:exit',location.origin)
}
function askCatalogue(){
 if(!g){leaveCatalogue();return}
 const collected=at(),done=collected===7;
 const copy=done?'Вместе с билетом в браузере останется открытка с обоими письмами.':'В браузере останутся имена и итоги '+collected+' из 7 остановок. Незавершённое задание начнётся заново.';
 modalBox('Вернуться к играм?',msg(copy+' Сохранение заменит предыдущий билет на этом устройстве.')+
 button('Сохранить билет и выйти',()=>{
  try{localStorage.setItem(key,JSON.stringify(g))}
  catch{modalBox('Билет не сохранён',msg('Браузер не разрешил сохранение. Можно продолжить поездку.')+link('Продолжить',()=>modal.close()));return}
  leaveCatalogue()
 },'mainBtn')+button('Продолжить поездку',()=>modal.close(),'secondary')+link('Выйти без сохранения',leaveCatalogue))
}
function backToTrip(){
 if(modal.open)modal.close();
 else if(screen==='home')leaveCatalogue();
 else if(screen==='setup')home();
 else askCatalogue()
}
if(window.parent!==window)window.addEventListener('message',e=>{
 if(e.origin===location.origin&&e.source===window.parent&&e.data==='iris-duo:back')backToTrip()
});
function home(){
 g=null;r={};const old=getSave();
 render('home','','','','<h1 aria-label="Полночь на двоих">'+titleArt+'</h1>'+msg('Семь остановок до Нового года.<br>Сможете довести поезд до полуночи?')+
 button(old?'Продолжить '+old.results.length+'/7　→':'Взять два билета　→',old?()=>{g=old;route()}:setup,'mainBtn')+(old?link('Новая игра',setup)+link('Удалить билет',menu):hint('Для пары　·　Один экран　·　20–30 минут')),'home')
}
function setup(){
 g=null;
 render('setup','Train','31 декабря　·　23:00','Кто едет в 2027-й?',msg('«Машинист ушёл за мандаринами. А у меня лапки». Кот-проводник Финик протягивает вам ключи от поезда.')+
 '<div class="names">'+[0,1].map(i=>'<div><label for="n'+i+'">Билет № '+(i+1)+'</label><input id="n'+i+'" maxlength="14" placeholder="Игрок '+(i+1)+'" autocomplete="off"></div>').join('')+'</div>'+hint('Можно оставить поля пустыми. Поезд ждёт, пока вы играете. Реального отсчёта до полуночи нет.')+primary('Занять места',()=>{const names=[0,1].map(i=>$('#n'+i).value.trim()||'Игрок '+(i+1));if(names[0]===names[1])names.forEach((s,i)=>names[i]=s+' '+(i+1));g={names,results:[]};route()}),'route')
}
const times=['23:05','23:14','23:22','23:31','23:39','23:48','23:59'];
function route(){
 r={};if(at()===7)return finale();
 const [art,title,story,what]=station();
 render('route',art,'Остановка '+(at()+1)+' из 7　·　'+what,title,msg(story)+'<div class="rail">'+stops.map((s,i)=>'<span class="'+(i<=at()?'lit':'')+'">'+icon(i<at()?g.results[i].star?'star':'ticket':s[4],28)+'</span>').join('')+'</div>'+hint(at()===0?'За каждую остановку можно получить звезду для салюта. Задание можно повторить или пропустить в меню.':'Нужен перерыв? Сохраните игру через «Билет».')+primary(at()===0?'За рычаги':'Начать задание',start),'route')
}
function start(){r={};[initEngine,()=>initAct(1),()=>initAct(2),initGifts,initMemory,initDates,initPost][at()]()}
function finish(star,data={},s='',extra=''){
 const index=at(), st=station();g.results.push({star,...data});r={};
 if(index===6)return finale();
 render('result',st[0],star?'Золотая звезда　·　'+starCount()+'/7':'Серебряная отметка',star?'Есть звезда!':'Поезд идёт дальше',msg(s)+extra+link('Сохранить пройденное',saveCheck)+primary('Дальше　·　'+stops[at()][1],route),'route')
}
function hand(i,fn,info='Пусть '+name(1-i)+' пока отвернётся.'){
 render('hand',station()[0],'Тайный ход　·　'+station()[1],'Телефон у тебя, '+name(i)+'?',msg(info)+hint('Когда экран видишь только ты, открой задание.')+primary('Открыть мой ход',fn),'route')
}
function together(fn,s='Оба ответа спрятаны.'){
 render('reveal',station()[0],'Вместе　·　'+station()[1],'Можно смотреть вдвоём',msg(s)+primary('Открыть вместе',fn),'route')
}
document.addEventListener('click',e=>{const t=e.target.closest('button[data-act]');if(t&&t.isConnected&&!t.disabled)actions[+t.dataset.act-1]?.()});

function initEngine(){
 r={signal:[3,...shuffle([1,2,Math.random()<.5?1:2]),3],n:0,calm:false,pressed:0,locked:false,miss:0};engine()
}
function engine(){
 render('signal','Train','Машинное отделение','Запускаем поезд',msg('Положите телефон между вами. У каждого своя кнопка. Следуйте сигналу под полосками. Если нужны оба рычага, жмите почти одновременно.')+
 '<div class="lights"></div><div class="caption" id="cue" aria-live="polite"></div><div class="two pads">'+[0,1].map((i)=>'<button data-pad="'+i+'">'+icon(i?'bell':'mitten',30)+name(i)+' <span>'+(i?'L':'A')+'</span></button>').join('')+'</div><div class="feedback" aria-live="polite" id="feed"></div>'+link('Без ограничения по времени',()=>{r.calm=!r.calm;resetLever();signal()}),'task');
 document.querySelectorAll('[data-pad]').forEach((el,i)=>{
  el.onpointerdown=e=>{e.preventDefault();lever(i)};
  el.onclick=e=>{if(e.detail===0)lever(i)}
 });signal()
}
function resetLever(){clearTimeout(engineTimer);r.locked=false;r.pressed=0}
function signal(text=''){
 $('.lights').innerHTML=r.signal.map((_,i)=>'<i class="'+(i<r.n?'lit':'')+'"></i>').join('');
 const v=r.signal[r.n];$('#cue').innerHTML=(r.n+1)+'/5　'+(v===3?'Оба рычага!':'Только '+name(v-1));
 $('#feed').textContent=text||(v!==3?'Нажимает только один игрок.':r.calm?'Можно нажимать по одному.':'Нажмите оба рычага с разницей до секунды.');
 $('.textBtn').textContent=r.calm?'Включить игру на скорость':'Без ограничения по времени';
 document.querySelectorAll('[data-pad]').forEach((el,i)=>el.classList.toggle('active',!!(r.pressed&(1<<i))))
}
function lever(i){
 if(screen!=='signal'||modal.open||r.locked||r.pressed&(1<<i))return;
 const value=r.signal[r.n];r.pressed|=1<<i;signal('Теперь второй рычаг!');
 if(r.pressed&~value)return stalled('Лишний рычаг! Повторите сигнал.');
 if(value!==r.pressed){if(!r.calm)engineTimer=setTimeout(()=>stalled('Чуть быстрее! Попробуйте вместе.'),1000);return}
 clearTimeout(engineTimer);r.locked=true;$('#feed').textContent='Получилось!';$('.lights').children[r.n].classList.add('lit');
 engineTimer=setTimeout(()=>{resetLever();if(++r.n===5)finish(true,{},'Пять сигналов приняты. Из трубы вылетает облако конфетти, а Финик торжественно назначает вас машинистами.');else signal()},530)
}
function stalled(s){clearTimeout(engineTimer);r.miss++;r.locked=true;$('#feed').textContent=s;engineTimer=setTimeout(()=>{resetLever();signal(s)},500)}
document.addEventListener('keydown',e=>{if(screen==='signal'&&!e.repeat&&['KeyA','KeyL'].includes(e.code))lever(+ (e.code==='KeyL'))});
const words=['Мандарин','Хлопушка','Подарок','Варежка','Какао','Гирлянда','Коньки','Бенгальский огонь','Снеговик','Салют','Шарф','Санки','Снежинка','Куранты','Имбирный пряник','Сугроб','Оливье','Хвоя','Снежный шар','Лыжи'];
const scenes=['Кот пытается стащить мишуру с ёлки','Ты несёшь ёлку в крошечный лифт','Ты распутываешь гирлянду, а она опять запуталась','Ты катаешься на коньках впервые','У тебя примёрз язык к сладкому льду','Ты даришь подарок и вдруг узнаёшь свою вещь','Ты чистишь мандарин в огромных варежках','Ты строишь снеговика, который постоянно падает','Ты тащишь на санках очень ленивого кота','Ты фотографируешь салют, а телефон разрядился','Ты крадёшься за последним куском торта','Ты заворачиваешь в подарок очень сердитого гуся','Ты пытаешься тихо открыть хлопушку','Ты загадываешь желание, но чихаешь под бой курантов','Ты пытаешься надеть на кота праздничный свитер','Ты прячешь подарок за спиной от любопытного кота'];
function initAct(mode){
 r={mode,n:0,won:0,deck:shuffle(mode===1?words:scenes),answers:[]};nextAct()
}
function nextAct(){
 r.cards=r.deck.splice(0,r.mode===1?6:4);r.target=r.cards[0];r.clue='';r.options=shuffle(r.cards);r.tries=0;
 hand(r.n,actCard)
}
function actCard(){
 const secret=r.mode===1;
 render('act','','Раунд '+(r.n+1)+'/2　·　'+name(r.n),secret?'Придумай свой шифр':'Твоя роль',msg(secret?'Загадай это слово через одно ваше общее воспоминание. Скажи вслух или напиши короткую подсказку. Само слово и его части под запретом.':'Запомни сцену. Спрячь экран, передай телефон и покажи её без слов и звуков.')+
 '<div class="startext">'+r.target+'</div>'+
 (secret?'<label for="clue">Подсказка для второго игрока</label><input id="clue" maxlength="64" autocomplete="off" placeholder="Например, у нас на кухне в три ночи">':'')+
 link(secret?'Другое слово':'Другая сцена',()=>{r.cards.push(r.cards.shift());r.target=r.cards[0];actCard()})+
 primary('Спрятать и передать',()=>{r.clue=secret?$('#clue').value.trim():'';hand(1-r.n,guess,secret?'Теперь угадай слово по вашей личной подсказке.':'Сначала посмотри пантомиму. Когда появится версия, открой варианты.')}),'snowcase')
}
function guess(){
 const secret=r.mode===1;
 render('guess','','Раунд '+(r.n+1)+'/2　·　'+name(1-r.n),secret?'Что за слово?':'Что это за сцена?',secret?note('Твоя подсказка',esc(r.clue)||'Послушай подсказку вслух.'):'<p>Выбери, что показывает '+name(r.n)+'.</p>');
 function choose(v,i){
  if(v!==r.target&&r.tries===0){r.tries++;const b=$('#opt'+i);b.disabled=true;$('#retry').textContent=secret?'Ещё попытка. Попроси вторую подсказку.':'Ещё попытка. Попроси повторить сцену.';return}
  if(v===r.target)r.won++;
  const right=v===r.target;
  r.answers.push(r.target);
  render('guessed',station()[0],'Вместе　·　Раунд '+(r.n+1)+'/2',right?'Угадано!':'Вот что загадали',note('Ответ',esc(r.target))+msg(secret?'Расскажите друг другу, какая деталь в подсказке навела на мысль об ответе.':'Сыграйте вдвоём последние три секунды этой сцены в замедленной съёмке.')+primary(r.n?'Проверить билет':'Поменяться ролями',()=>{
   if(!r.n){r.n++;nextAct()}else finish(r.won>0,{answers:r.answers},'Угадано '+r.won+' из 2. '+(secret?'Финик открыл вагон и уже пьёт сливки из вашей чашки.':'В первом ряду аплодирует целая семья снеговиков.'))
  }),'route')
 }
 $('section').insertAdjacentHTML('beforeend','<div class="'+(secret?'two':'stack')+'">'+r.options.map((v,i)=>button(v,()=>choose(v,i),'choice','id="opt'+i+'"')).join('')+'</div><div class="feedback" id="retry" aria-live="polite">По две попытки на каждого.</div>')
}
function initGifts(){
 const items=[['bell','Бубенец'],['star','Звезда'],['mitten','Варежка'],['scarf','Шарф']];
 r={items,truth:shuffle(items),slots:[]};
 const [a,b,c,d]=r.truth.map(x=>x[1]);
 r.clues=['Соседи по полке — «'+a+'» и «'+b+'», именно в таком порядке. «'+c+'» где-то правее, чем «'+a+'».','На полке вплотную друг к другу лежат «'+c+'» и «'+d+'», в таком порядке. «'+b+'» где-то левее, чем «'+d+'».'];
 hand(0,()=>readClue(0))
}
function readClue(i){
 render('clue','Shop','Листок '+(i+1)+'/2　·　'+name(i),'Запомни свою часть',note('Слева направо, от 1 до 4',r.clues[i])+hint('Объясни свою часть второму игроку, когда откроется полка. Листок можно перечитать.')+primary(i?'Спрятать и открыть полку':'Спрятать и передать',i?shelf:()=>hand(1,()=>readClue(1))),'route')
}
function shelf(){
 render('shelf','Shop','Вместе　·　Багаж','Порядок посылок',msg('Обменяйтесь подсказками. Выбирайте вещи слева направо. Нажмите на вещь в ряду, чтобы убрать её.')+
 '<div class="track"></div><div class="two" id="goods"></div><div class="feedback" id="shelfMsg" aria-live="polite"></div>'+
 '<div class="two">'+[0,1].map(i=>button('Листок '+(i+1)+' · '+name(i),()=>modalBox('Листок '+(i+1),msg(r.clues[i])+link('Спрятать',()=>modal.close())),'choice')).join('')+'</div>'+
 link('Подсказка Финика',()=>modalBox('Финик шепчет',msg('Ищите две неразлучные пары. С первой позиции всё выглядит так. Сначала «'+r.truth[0][1]+'», следом «'+r.truth[1][1]+'».')+link('На полку',()=>modal.close())))+
 primary('Проверить багаж',checkGifts),'task');paintShelf()
}
function paintShelf(){
 $('.track').innerHTML=r.items.map((v,i)=>{const a=r.slots[i];return button(a?icon(a[0])+hint(a[1]):i+1,()=>{r.slots.splice(i,1);paintShelf()},'tile '+(a?'placed':''),a?'aria-label="Убрать '+a[1]+'"':'disabled')}).join('');
 $('#goods').innerHTML=r.items.map(v=>button(icon(v[0],22)+v[1],()=>{r.slots.push(v);paintShelf()},'choice',r.slots.includes(v)?'disabled':'')).join('');
 $('#shelfMsg').textContent=r.slots.length===4?'Все посылки на месте. Проверим?':'На полке '+r.slots.length+' из 4';
 $('.dock button').disabled=r.slots.length!==4
}
function checkGifts(){
 const n=r.slots.filter((v,i)=>r.truth[i]===v).length;
 if(n===4)return finish(true,{},'Каждый подарок попадёт по адресу. Одна коробка почему-то мурлычет.');
 $('#shelfMsg').textContent='Верных позиций — '+n+' из 4. Переставьте вещи или перечитайте листки.'
}

const ornaments={
 star:['Звезда','Вместе досчитайте до трёх и одновременно назовите место, где хотите встретить следующий Новый год.'],
 mitten:['Варежка','Один рисует пальцем в воздухе зимний предмет, другой угадывает.'],
 scarf:['Шарф','Придумайте название для вашего дуэта. В него должно попасть слово «снег».'],
 bell:['Бубенец','Один отстукивает по столу короткий ритм, второй отвечает тем же ритмом вдвое медленнее.'],
 house:['Домик','За три хода по очереди украсьте воображаемый дом вещами, которые не продаются в магазинах.'],
 paw:['Лапка','Финик просит вас на три секунды замереть в позе кота, который только что уронил ёлку.']
};
function initMemory(){
 const deck=Object.keys(ornaments);
 r={deck:shuffle([...deck,...deck]),shown:[],done:[],n:0,turn:0};
 render('memory','Dawn','По очереди　·　6 пар','Отогрейте витрину',msg('Открывайте по две льдинки за ход. Подсказывать друг другу можно. Под каждой парой спрятан фант.')+'<div class="caption" id="who"></div><div class="tiles"></div><div class="feedback" aria-live="polite" id="mem"></div><div id="next"></div>','task');paintMemory()
}
function paintMemory(){
 const [a,b]=r.shown,full=b!==undefined,match=full&&r.deck[a]===r.deck[b];
 $('#who').innerHTML='Ходит '+name(r.turn)+'　·　'+(r.done.length/2)+'/6';
 $('.tiles').innerHTML=r.deck.map((k,i)=>{
  const found=r.done.includes(i),up=found||r.shown.includes(i);
  return button(up?icon(k,31):'<span>✧</span>',()=>{r.shown.push(i);if(r.shown.length===2)r.n++;paintMemory()},'tile '+(found?'found':up?'up':''),'aria-label="'+(i+1)+' · '+(up?ornaments[k][0]:'Льдинка')+'" '+(up||full?'disabled':''))
 }).join('');
 $('#mem').textContent=full?(match?ornaments[r.deck[a]][1]:'Запомните, что где лежит. Ход переходит второму игроку.'):'Выберите '+(a===undefined?'первую':'вторую')+' льдинку.';
 $('#next').innerHTML=full?primary(match?(r.done.length===10?'Забрать звезду':'Фант выполнен　→'):'Закрыть и передать',()=>{
 if(match)r.done.push(a,b);
 if(r.done.length===12)return finish(true,{moves:r.n},'Вы собрали все шесть пар за '+r.n+' ходов. Финик разрешает выбрать лоток с билетами на ярмарке.');
 r.turn=1-r.turn;r.shown=[];paintMemory()
 })+(match?link('Пропустить фант',()=>$('.dock button').click()):''):'';
 if(full)$('#mem').scrollIntoView({block:'nearest'})
}
const dates=[
 ['Кино в темноте','Выберите друг другу по фильму. Решите жребием, чей смотрите первым. Телефоны оставьте на кухне.'],
 ['Фотоохота за огнями','Найдите и сфотографируйте три огонька. Один похож на вас, второй на вашего человека, третий на вашу пару.'],
 ['Завтрак в пижамах','Один готовит что-нибудь из трёх ингредиентов, другой накрывает стол как в отеле.'],
 ['Зимняя почта','Купите или нарисуйте две открытки. Напишите их друг другу, спрячьте дома и обменяйтесь картами с подсказками.'],
 ['Прогулка по жребию','На трёх перекрёстках бросьте монету. Орёл ведёт направо, решка налево. По пути придумайте имена встречным снеговикам.'],
 ['Слепая дегустация','Каждый выбирает три знакомых угощения. По очереди закрывайте глаза и угадывайте, что приготовил второй.'],
 ['Секретное кафе','Один придумывает зимний напиток, второй рисует меню и даёт вашему кафе смешное название.'],
 ['Музей вашего года','Найдите в телефонах по три фото. Придумайте названия экспонатам и проведите друг для друга экскурсию.'],
 ['Домашняя премьера','Снимите на телефон немой трейлер о том, как в вашем доме исчез последний мандарин. Смотрите сразу вдвоём.'],
 ['Отпуск на ковре','Постелите плед, соберите пикник и выберите на карте крошечный город, куда однажды отправитесь вместе.']
];
function initDates(){r={list:shuffle(dates).slice(0,5),picks:[[],[]],n:0};hand(0,chooseDate)}
function chooseDate(){
 const i=r.n;
 render('dates','','Выбор '+(i+1)+'/2　·　'+name(i),'Три зимних свидания',msg('Выбери три идеи, на которые хочется согласиться. Нажми ещё раз, чтобы снять отметку. Покажем только совпадения.')+'<div class="stack"></div><div class="feedback" id="qty" aria-live="polite"></div>'+primary('Запечатать выбор',()=>{
 if(!i){r.n++;hand(1,chooseDate)}else{
 const both=shuffle(r.picks[0].filter(x=>r.picks[1].includes(x)));r={both};
 together(ourDates,'У вас точно есть общее желание. Посмотрим, какое?')
 }
 }),'snowcase');paintPicks()
}
function paintPicks(){
 const picks=r.picks[r.n];
 $('.stack').innerHTML=r.list.map((v,i)=>{const a=picks.indexOf(v);return button('<span>'+v[0]+hint(v[1])+'</span>'+(a>=0?icon('star',18):''),()=>{if(a>=0)picks.splice(a,1);else picks.push(v);paintPicks();$('.stack').children[i].focus({preventScroll:true})},'choice','aria-pressed="'+(a>=0)+'" '+(picks.length===3&&a<0?'disabled':''))}).join('');
 $('#qty').textContent='Выбрано '+picks.length+' из 3';$('.dock button').disabled=picks.length!==3
}
function ourDates(){
 render('shared','Fair','Совпадения　·　'+r.both.length,'Билет для двоих',msg(r.both.length>1?'Выберите одно общее желание для открытки или доверьте жеребьёвку коту.':'Оба выбрали это свидание!')+
 '<div class="stack">'+r.both.map(v=>button('<span>'+v[0]+hint(v[1])+'</span>',()=>book(v))).join('')+'</div>'+(r.both.length>1?link('Пусть выберет Финик',()=>book(shuffle(r.both)[0])):''),'route')
}
function book(v){
 render('book','Fair','Ваше свидание',v[0],msg(v[1])+'<label for="date">Когда идём?</label><input id="date" maxlength="36" placeholder="Например, 3 января в 18:00" autocomplete="off">'+link('Назад к совпадениям',ourDates)+primary('Положить билет в карман',()=>finish(true,{date:v,when:$('#date').value.trim()||'На новогодних каникулах'},'Договорились! Время и идея свидания появятся на вашей открытке.')),'route')
}
const prompts=['Какую маленькую традицию хочется взять в 2027 год?','За какой незаметный поступок хочется сказать спасибо?','Что вы сделаете вместе, когда выпадет следующий снег?','Представь вас через год. Какое приключение вы будете вспоминать со смехом?'];
const defaults=['Хочу, чтобы в новом году у нас было больше вечеров, когда мы забываем посмотреть на часы.','Давай в январе выберем один день и проведём его так, как будто мы впервые в этом городе.','Спасибо, что с тобой можно смеяться до слёз даже по дороге за хлебом.','В новом году зову тебя собирать целую коллекцию наших маленьких приключений.'];
function initPost(){r={notes:[],n:0};hand(0,writePost)}
function writePost(){
 const n=r.n;let p=Math.floor(Math.random()*prompts.length),h=n;
 render('write','Post','Отправитель　·　'+name(n),'Письмо под ёлку','<p id="prompt">'+prompts[p]+'</p>'+link('Другой вопрос',()=>{$('#prompt').textContent=prompts[++p%prompts.length]})+'<label for="letter">Для кого　·　'+name(1-n)+'</label><textarea id="letter" rows="4" maxlength="170" autocomplete="off" placeholder="Хочу сказать тебе…"></textarea>'+link('Предложить пожелание',()=>{const t=$('#letter');const fill=()=>{t.value=defaults[h++%4]};if(t.value&&!defaults.includes(t.value))confirmBox('Заменить текст?','Текущая строчка исчезнет.','Заменить',fill);else fill()})+hint('До 170 знаков. Можно оставить конверт пустым и сказать всё вслух.')+
 primary('Запечатать конверт',()=>{
  r.notes[n]=$('#letter').value.trim()||'Моё пожелание прозвучит вслух. Посмотри на меня.';
  if(!n){r.n=1;hand(1,writePost)}else together(chimes,'Конверты запечатаны. Положите телефон между вами и приготовьтесь встретить Новый год.')
 }),'task')
}
function chimes(){
 r.n=0;
 render('clock','Together','23:59　·　Вместе','Двенадцать ударов',msg('По очереди отбивайте куранты. На каждом третьем ударе вслух закончите фразу на экране.')+'<div class="lights"></div><div class="caption" aria-live="polite"></div><div class="two pads"></div>','task');
 ring()
}
function ring(){
 $('.lights').innerHTML=Array.from({length:12},(_,i)=>'<i class="'+(i<r.n?'lit':'')+'"></i>').join('');
 const q=['В этом году ты меня удивляешь тем, что…','Я до сих пор смеюсь, когда вспоминаю…','Однажды я хочу проснуться с тобой в…','В январе я обещаю нам…'];
 $('.caption').textContent=(r.n+1)+'/12　'+((r.n+1)%3?'Передай ритм':q[Math.floor(r.n/3)]);
 $('.pads').innerHTML=[0,1].map(i=>button(icon('bell',29)+name(i),()=>{if(++r.n===12)finish(true,{notes:r.notes});else ring()},'choice',i!==r.n%2?'disabled':'')).join('')
}

function details(){
 const k=starCount(),date=g.results[5],notes=g.results[6].notes||[];
 const extras=g.results[1].answers;
 return {
  title:k===7?'Северное сияние':k>=4?'Мандариновый салют':'Снег из конфетти',
  story:k===7?'Финик забирается на крышу вагона. Семь ваших звёзд вытягиваются в изумрудную ленту от одного края неба до другого.':k>=4?'В небе раскрываются золотые дольки. Финик протягивает вам последний мандарин и просит поделить поровну.':'Финик открывает окно. В купе влетает вихрь разноцветных снежинок. Одна застревает у него на усах.',
  fields:[
  ...(extras?[['Наш пароль',extras.join(' + ')]]:[]),
  ...(date.date?[[date.when,date.date[0]+'\n'+date.date[1]]]:[]),
  ...notes.map((v,i)=>[g.names[i]+' → '+g.names[1-i],v])
  ]
 }
}
function finale(){
 const d=details();document.documentElement.dataset.show=starCount()===7?'north':starCount()>=4?'warm':'snow';
 render('final','Together','00:00　·　1 января 2027','С Новым годом, '+name(0)+' и '+name(1)+'!',msg(d.story)+note(d.title,'Золотых звёзд на вашем билете — '+starCount()+' из 7.')+primary('Открыть нашу открытку',card),'midnight route')
}
function card(){
 const d=details();
 render('card','','Рейс 2027　·　'+d.title,'Для нас двоих','<article>'+msg(name(0)+' + '+name(1))+'<div class="picture"><img src="Together.png" alt="Двое у новогодней ёлки"></div>'+d.fields.map(([t,v])=>note(esc(t),esc(v))).join('')+msg('«Ваш поезд прибыл. А вот и ключи от целого года».\n\nВаш проводник Финик')+'</article>'+button('Сохранить открытку',exportCard,'mainBtn')+link('Сохранить билет в браузере',saveCheck)+link('Ещё раз увидеть салют',finale)+link('Новая поездка',askHome),'letter midnight')
}
async function exportCard(){
 const d=details(),people=g.names.join(' + ');
 const im=new Image();im.src='Together.png';
 try{
 await im.decode();await document.fonts.ready;
 const c=document.createElement('canvas'),x=c.getContext('2d');c.width=1080;
 function draw(pass){
  let y=96;
  function line(s,font,dy,color){
   x.font=font;x.fillStyle=color;
   const out=[];
   for(const para of s.split('\n')){
    let row='';
    for(const word of para.split(/\s+/u)){
     let val=row?row+' '+word:word;
     if(row&&x.measureText(val).width>902){out.push(row);val=word}
     if(x.measureText(val).width>902){
      let tmp='';for(const ch of val){if(x.measureText(tmp+ch).width>902){out.push(tmp);tmp=''}tmp+=ch}val=tmp
     }
     row=val
    }
    out.push(row)
   }
   for(const row of out){if(pass)x.fillText(row,86,y,906);y+=dy}
  }
  if(pass){x.fillStyle='#ffeed3';x.fillRect(0,0,1080,c.height);x.lineWidth=4;x.strokeStyle='#a94f3e';x.strokeRect(29,29,1022,c.height-58)}
  line('РЕЙС  2027    /    '+d.title.toUpperCase(),'bold 30px Manrope',92,'#96412d');
  line(people,'68px Play',80,'#3b253d');
  if(pass){x.imageSmoothingEnabled=false;x.drawImage(im,86,y-32,908,681)}
  y+=728;
  for(const [t,v] of d.fields){line(t,'bold 34px Manrope',55,'#94352c');line(v,'38px Manrope',55,'#372139');y+=35}
  line('С Новым годом!    ·    Ваш Финик','42px Play',78,'#8e3f2a');
  return y
 }
 c.height=draw(false);draw(true);
 const src=c.toDataURL('image/png');
 modalBox('Ваша открытка',msg('На телефоне можно удерживать картинку и выбрать сохранение в Фото.')+'<a class="mainBtn" href="'+src+'" download="Midnight-2027.png">Скачать PNG</a><img class="exported" alt="Открытка 2027" src="'+src+'">'+link('Закрыть',()=>modal.close()))
 }catch{modalBox('Можно сделать снимок экрана',msg('Браузер не смог собрать файл. Письма остались на открытке в игре.'))}
}
home()
if(window.parent!==window)window.parent.postMessage('iris-duo:ready',location.origin);
