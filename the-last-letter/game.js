'use strict';
const spots={
 station:[['letter',43,40,'Envelope','Конверт'],['bell',70,58,'Mr Bell','Мистер Белл'],['box',15,49,'Post box','Почтовый ящик']],
 bakery:[['emma',47,55,'Emma','Эмма'],['bun',69,54,'Buns','Булочки']],
 bridge:[['look',42,49,'River','Река'],['sign',84,53,'Road sign','Указатель']],
 lane:[['red',21,43,'Rose door','Розовая дверь'],['blue',50,43,'Blue door','Синяя дверь'],['green',79,43,'Green door','Зелёная дверь']]
};
const places={
 station:['Post office','Почта','11:42 PM'],bakery:['Bakery','Пекарня','11:48 PM'],bridge:['Bridge','Мост','11:53 PM'],lane:['Lantern Lane','Переулок','11:57 PM']
};
const clues={
 letter:['A house with three bells.','The house has three brass bells.','У дома три латунных колокольчика.'],
 bell:['Cross the bridge.','Mr Bell suggests crossing the old bridge.','Мистер Белл советует перейти старый мост.'],
 emma:['Nora has a blue door.','Nora paints her door blue every spring.','Каждую весну Нора красит дверь в синий цвет.'],
 bun:['A warm bun for Nora.','A cinnamon bun, wrapped in paper for Nora.','Булочка с корицей для Норы.'],
 look:['A light in the middle house.','A light is still on in the middle house.','В среднем доме ещё горит свет.'],
 sign:['Lantern Lane is across the bridge.','The sign points across the river to Lantern Lane.','Табличка указывает на Фонарный переулок за рекой.']
};
const endings={
 teaGift:['A place at the table','Nora cuts the bun in two. The clock strikes twelve. You have a new friend.','Nora cuts the cinnamon bun in two. You’re still talking over tea when the clock strikes twelve. Neither of you hears it.','Нора делит булочку пополам. За разговором вы даже не замечаете, как часы бьют двенадцать.','There’s room for one more.','Пусть за столом всегда найдётся место для человека, с которым хочется говорить до утра.','bakery'],
 gift:['A warm goodbye','Nora takes the bun. She stands by the window and waves goodbye.','You place the little paper bag in Nora’s hands. At the end of the lane, you turn back. She’s still waving from the window.','Ты передаёшь Норе пакет с булочкой. В конце переулка оглядываешься. Нора всё ещё машет тебе из окна.','This is for you.','Пусть у маленьких знаков внимания в этом году будет длинная жизнь.','lane'],
 tea:['One more cup','Nora makes tea for two. She tells you stories about the village until midnight.','Nora pours tea for two. By midnight you know why the bridge has three lanterns and where to find the best buns in Firwick.','Нора наливает чай на двоих. К полуночи ты уже знаешь, зачем мосту три фонаря и где в Фирвике лучшие булочки.','Tell me more.','Пусть в новом году будет много историй, про которые захочется сказать «Расскажи ещё».','bridge'],
 quiet:['The light in the window','You walk home. Nora is reading by the window. A bell rings. It’s midnight.','As the village bells ring in the new year, you look back. There’s Nora at the window, reading the first page all over again.','Под звон колоколов ты оглядываешься. Нора у окна снова перечитывает первую страницу.','I’m glad I stopped.','Пусть у тебя будет время остановиться и заметить, как много хорошего уже рядом.','lane'],
 post:['The next collection','The letter is safe. On 2 January, Nora finds it on her mat. She smiles.','On 2 January the postman slips the letter through a blue door. On the other side, Nora recognises the handwriting at once.','Второго января почтальон опускает письмо в прорезь синей двери. Нора сразу узнаёт почерк.','There’s still time.','Пусть в этом году можно будет всё делать в своём темпе. Даже чудеса иногда приходят второго января.','station']
};
let play,ru=false,short=true,waiting=false,walkTimer,gameKey;
const blankGame=()=>({scene:'station',seen:[],ending:'',history:[],frost:[],lit:[],crossed:false,minute:42,started:false,page:'intro',visited:[]});
function useGame(){
 stopWalk();gameKey='adventure';const sv=storage.get(gameKey,null);
 play=sv&&Object.hasOwn(places,sv.scene)&&['seen','history','frost','lit','visited'].every(k=>Array.isArray(sv[k]))?sv:blankGame();
 short=typeof play.easy==='boolean'?play.easy:true;ru=!!play.ru;
 document.querySelectorAll('input[name=level]').forEach(x=>{x.checked=x.value===(short?'easy':'full')});refreshPlayButton()
}
function savePlay(){play.easy=short;play.ru=ru;storage.set(gameKey,play)}
function refreshPlayButton(){
 $('start').textContent=play.ending?'Мой финал и открытка':play.started?'Продолжить игру':'Начать игру';
 $('open').textContent=play.started?$('start').textContent:'Открыть конверт';
 $('forYou').textContent=play.started?'Нажми на конверт, чтобы перечитать письмо.':'Тебе письмо от Иры.';
}
function switchLevel(v){short=v;document.querySelector('input[value='+(v?'easy':'full')+']').checked=true;savePlay()}
document.querySelectorAll('input[name=level]').forEach(b=>b.onchange=()=>switchLevel(b.value==='easy'));
const has=k=>play.seen.includes(k);
const know=k=>{if(!has(k))play.seen.push(k)};
const bi=(en,russian)=>ru?en+' · '+russian:en;
const say=(a,b)=>short?a:b;
function stopWalk(){clearTimeout(walkTimer);waiting=false;$('avatar').classList.remove('walk')}
function canGo(key){return key==='station'||(has('letter')&&(key!=='lane'||play.crossed))}
function gotoScene(key){
 if(waiting||play.ending||!canGo(key))return;
 play.scene=key;play.minute=Math.max(play.minute,+places[key][2].slice(3,5));turn('intro');window.scrollTo(0,0)
}
function turn(page){
 if(waiting)return;play.page=page;if(!play.visited.includes(page))play.visited.push(page);
 if(['bell','letter','look','sign','emma','bun'].includes(page))know(page);
 savePlay();draw()
}
function walk(key){
 if(waiting||play.ending)return;
 const pin=spots[play.scene].find(v=>v[0]===key);if(!pin)return;
 waiting=true;
 const instant=reduced.matches, pickup=key==='letter'&&!has('letter');
 if(!instant)noise('step');
 else if(key!=='blue'&&!pickup)noise('singleStep');
 $('avatar').style.left=pin[1]+'%';$('avatar').classList.add('walk');
 document.querySelectorAll('#spots button,#travel button,#choices button,#interactive button').forEach(b=>b.disabled=true);
 walkTimer=setTimeout(()=>{stopWalk();if(key==='blue')noise('door');play.at=pin[1];if(pickup){noise('lift');turn('frost')}
 else if(key==='bell'&&!has('letter'))turn('beforeBell');
 else if(key==='box'&&!has('letter'))turn('beforeBox');
 else if(key==='bun'&&!has('emma'))turn('beforeBun');
 else turn(key)},instant?1:520)
}
function end(key){play.ending=key;if(!play.history.includes(key))play.history.push(key);noise('bell');turn('end')}
function reset(){stopWalk();const h=play.history;play=blankGame();play.history=h;play.started=true;turn('intro');window.scrollTo(0,0)}
function nextMove(id){return ()=>{
 if(id.startsWith('@')){play.at=50;gotoScene(id.slice(1))}
 else if(id.startsWith('.'))walk(id.slice(1));
 else if(id.startsWith('!'))end(id.slice(1));
 else turn(id)
}}
function mainText(who,easy,regular,trans,options){
 $('who').textContent=who;$('line').textContent=say(easy,regular);$('translation').textContent=trans;$('translation').hidden=!ru;
 $('choices').replaceChildren(...options.map(([en,rt,id,full])=>{
   const b=action(full&&!short?full:en,typeof id==='function'?id:nextMove(id));if(ru&&rt)b.append(el('span','trans',rt));return b
 }))
}
function hintsNow(){
 const a=Object.keys(clues).filter(has).map(id=>{const c=clues[id],x=el('div','clue',say(c[0],c[1]));if(ru)x.append(el('span','trans',c[2]));return x});
 $('journalClues').replaceChildren(...(a.length?a:[el('p','hint',bi('Tap the envelope to start.','Сначала нажми на конверт.'))]));
 $('collection').replaceChildren(el('h3',null,'Финалы　'+play.history.length+' / 5'),...Object.entries(endings).map(([k,e])=>el('p',play.history.includes(k)?'found':'unknown',play.history.includes(k)?e[0]:'Ещё не открыт')))
}
function goal(){
 if(play.ending)return ['Your story is complete.','У этой истории есть финал.'];
 if(play.page==='frost')return ['Tap each snowflake.','Нажми на каждую снежинку.'];
 if(play.page==='bell')return ['Visit Emma or go to the bridge.','Зайди к Эмме или иди к мосту.'];
 if(play.page==='box')return ['Decide when to deliver the letter.','Реши, когда доставить письмо.'];
 if(play.page==='bun')return ['Take the bun to Lantern Lane.','Отнеси булочку в Фонарный переулок.'];
 if(['blue','nora','check'].includes(play.page))return ['Talk to Nora.','Поговори с Норой.'];
 if(!has('letter'))return ['Find the envelope and clear the snow.','Найди конверт и смахни снег.'];
 if(play.scene==='station')return ['Ask Mr Bell or visit the bakery.','Спроси мистера Белла или зайди в пекарню.'];
 if(play.scene==='bakery')return has('emma')?['Take a bun or go to the bridge.','Возьми булочку или иди к мосту.']:['Ask Emma about the address.','Спроси Эмму об адресе.'];
 if(play.scene==='bridge')return play.crossed?['Go to Lantern Lane.','Иди в Фонарный переулок.']:['Read the sign and light the lanterns.','Прочти указатель и зажги фонари.'];
 return ['Find the house with three bells.','Найди дом с тремя колокольчиками.']
}
function draw(){
 const scene=play.scene,loc=places[scene],p=play.page;
 $('location').textContent=ru?loc[1]:loc[0];$('time').textContent=play.ending==='post'?'2 JAN':play.ending?'12:00 AM':'11:'+play.minute+' PM';
 $('simple').textContent=short?'A1–A2':'B1–B2+';$('simple').setAttribute('aria-label',short?'Включить полную историю':'Перейти на короткие фразы');
 $('hint').setAttribute('aria-pressed',String(ru));$('hint').setAttribute('aria-label',ru?'Скрыть перевод':'Показать перевод');
 $('sceneArt').src=scene+'-pixel.png';$('sceneArt').alt=loc[0]+', Firwick, Scotland';
 $('avatar').style.left=(play.at||50)+'%';$('noraSprite').hidden=!(scene==='lane'&&['blue','nora','check','end'].includes(p));
 $('spots').replaceChildren(...(play.ending?[]:spots[scene].map(([key,x,y,eng,r])=>{
 const b=action(ru?r:eng,()=>walk(key),'spot');b.style.left=x+'%';b.style.top=y+'%';b.dataset.place=key;b.classList.toggle('done',play.visited.includes(key));return b
 })));
 $('travel').hidden=!!play.ending;
 $('travel').replaceChildren(...Object.entries(places).map(([key,v])=>{const b=action(ru?v[1]:v[0],nextMove('@'+key),'place');b.disabled=!canGo(key)||key===scene;b.classList.toggle('here',key===scene);return b}));
 $('step').textContent=play.ending?'FINALE':(Object.keys(places).indexOf(scene)+1)+' / 4';
 $('goal').textContent=$('journalGoal').textContent=bi(...goal());hintsNow();$('interactive').replaceChildren();
 const intro={
 station:['Firwick, Scotland','It’s nearly midnight. One letter is still here. The address is wet.','The last train has gone. A single letter lies on the steps of Firwick Post Office. Melting snow has blurred the address.','До полуночи несколько минут. На ступеньках почты осталось письмо. Талый снег размыл адрес.',[['Pick up the letter','Поднять письмо','.letter']]],
 bakery:['Market Street','The bakery is open. It smells of cinnamon. Emma is here.','Only the bakery is still open. The smell of cinnamon drifts into the street as Emma brings out a tray of warm buns.','Открыта только пекарня. Эмма выносит поднос с тёплыми булочками. В воздухе пахнет корицей.',[['Talk to Emma','Поговорить с Эммой','.emma'],['Look at the buns','Посмотреть на булочки','.bun']]],
 bridge:['The old bridge','Look! There is a sign by the bridge.','The path disappears into the snow. By the bridge you spot a wooden sign with a little ribbon tied around it.','Тропинку замело. У моста стоит деревянный указатель с ленточкой.',[['Read the sign','Прочитать указатель','.sign'],['Look across the river','Посмотреть на другой берег','.look']]],
 lane:['Lantern Lane','Three houses. Three doors. Who is waiting for a letter?','Three houses stand at the end of the lane. Somewhere behind those glowing windows someone is still waiting for a letter.','В конце переулка три дома. За одним из светящихся окон кто-то всё ещё ждёт письмо.',[['The rose door','Розовая дверь','.red'],['The blue door','Синяя дверь','.blue'],['The green door','Зелёная дверь','.green']]]
 };
 const travel=['Go to the bridge','К мосту','@bridge'],cross=['Cross the bridge','Перейти мост','@lane'],deliver=['Here’s your letter.','Вот ваше письмо.','nora','I think this might be yours. Happy New Year!'];
 const lines={
 intro:intro[scene],
 beforeBell:['Mr Bell','Can you get that letter for me?','Could you bring me that envelope on the steps? We nearly missed it.','Принесёшь конверт со ступенек? Чуть не забыли про него.',[['Get the letter','Взять конверт','.letter']]],
 beforeBox:['Post box','The next collection is on 2 January.','A little notice reads “Next collection on 2 January”. You spot a letter by the door.','Следующий сбор почты второго января. У входа лежит конверт.',[['Pick up the letter','Поднять письмо','.letter']]],
 frost:['The envelope','Tap the snow. What can you read?','Brush the snow off each patch of ink. Can you make out the address?','Коснись трёх снежных пятен на письме. Какие слова уцелели?',[]],
 letter:['The envelope','“… Lane. Three bells.” There is no name.','A few words are still legible. “… Lane, the house with three brass bells.” There’s no name.','«…переулок, дом с тремя латунными колокольчиками». Имя не разобрать.',[['Ask Mr Bell','Спросить у почтальона','.bell'],['Check the post box','Осмотреть почтовый ящик','.box']]],
 bell:['Mr Bell','Try Lantern Lane. Cross the old bridge. Ask Emma at the bakery first.','“Lantern Lane, perhaps? You’ll have to cross the old bridge. I’d ask Emma at the bakery first. She knows everyone.”','«Может, Фонарный переулок? До него идти через старый мост. Я бы сперва спросил Эмму в пекарне. Она всех знает».',[['Visit Emma','Зайти к Эмме','@bakery'],travel]],
 box:['Post box','The next collection is on 2 January. Leave the letter here?','The next collection isn’t until 2 January. Posting the letter here will bring your journey to an end.','Письмо заберут второго января. Если оставить его в ящике, история закончится.',[['I can take it myself.','Доставить самостоятельно','.bell'],['Post it here. End the story.','Отправить почтой и завершить историю','!post']]],
 beforeBun:['Emma','Fresh buns! Who is the letter for?','“They’re still warm! Are you looking for someone on Market Street?”','«Они ещё тёплые! Ты кого-то ищешь на Рыночной улице?»',[['Can you help me?','Можете мне помочь?','.emma','Could you help me with this address?']]],
 emma:['Emma','Three bells? That’s Nora’s house. Her door is blue. Would you like a bun for her?','“Three bells? That sounds like Nora. She paints her front door blue every spring. Would you take her a bun? She loves cinnamon.”','«Три колокольчика? Похоже на дом Норы. Каждую весну она красит дверь в синий. Захватишь ей булочку? Она любит корицу».',has('bun')?[travel]:[['Yes, please!','Взять булочку','.bun','I’d be happy to take her one.'],['Just the letter, thanks.','Доставить только письмо','@bridge']]],
 bun:['Emma','Here’s a bun for Nora. It’s warm!','“Here you are, wrapped in paper. Don’t let it get cold!”','«Вот, я завернула её в бумагу. Неси, пока тёплая!»',[travel]],
 look:['Across the river','I see a light in the middle house.','The river is almost still. A light comes on in the middle house and a curtain moves.','В среднем доме за рекой вспыхивает свет, колышется занавеска.',[['Read the sign','Прочитать указатель','.sign']]],
 sign:play.crossed?['The sign','The way is clear.','The lanterns are already lit. Lantern Lane is just across the bridge.','Фонари уже горят. Фонарный переулок за мостом.',[cross]]:['The sign','Turn on the lights. Middle, left, right.','To light the path, start with the lantern in the middle. Then light the one on the left. Save the right one for last.','Зажги фонари в таком порядке. Сначала средний, потом левый, затем правый.',[]],
 lit:['The bridge','The lights are on! We can cross now.','One by one the lanterns come to life. A narrow path appears on the far bank.','Фонари загораются один за другим. На другом берегу видна тропа.',[cross]],
 red:['At the rose door','Sorry, no bells here. Try next door.','“A letter? I’m afraid you want the house next door. I’ve only got this old knocker.”','«Письмо? Боюсь, тебе к соседям. У меня только старый дверной молоточек».',[['Try the blue door','К синей двери','.blue'],['Try the green door','К зелёной двери','.green']]],
 green:['At the green door','I’m waiting for a box. Try the blue door.','“I’m waiting for a parcel. Three bells, you say? Listen when you knock next door.”','«Я жду посылку. Три колокольчика, говоришь? Послушай, когда постучишь к соседям».',[['Try the blue door','К синей двери','.blue'],['Try the rose door','К розовой двери','.red']]],
 blue:['Nora','Ding, ding, ding! Three bells. “Is that letter for me?”','Three little bells ring as the blue door opens. “Oh! I thought the post had finished for the year. Is that for me?”','Звенят три колокольчика. «Ой, а я думала, в этом году почты уже не будет. Это мне?»',[deliver,['Is this your address?','Это ваш адрес?','check','Would you mind checking the address first?']]],
 check:['Nora','Yes! I know that writing. It’s my daughter’s.','“That’s my door, all right. And I’d know that handwriting anywhere. It’s my daughter’s.”','«Да, это моя дверь. А этот почерк я узнаю где угодно. Это моя дочь».',[deliver]],
 nora:['Nora','My daughter lives far away. Every year she sends me a letter. Would you like some tea?','“My daughter lives miles away. Every year I read her letter just before midnight.” Nora smiles. “Would you like to come in for tea?”','«Моя дочь живёт далеко. Каждый год я читаю её письмо перед полуночью». Нора улыбается. «Зайдёшь на чай?»',has('bun')?[['Share the bun and stay for tea','Разделить булочку за чаем','!teaGift'],['Give her the bun and go home','Оставить булочку и пойти домой','!gift'],['Stay for tea. Save the bun for later.','Выпить чаю, булочку оставить на потом','!tea']]:[['Yes, please.','Остаться на чай','!tea','I’d love to, thank you.'],['Happy New Year! Goodbye.','Поздравить и пойти домой','!quiet','Thank you, but I’d better head home. Happy New Year!']]]
 };
 if(play.ending){
   const f=endings[play.ending];mainText(f[0],f[1],f[2],f[3],[['Открытка на память','',()=>makePostcard(f[0],f[4],f[5],f[6])],['Другой финал','',reset],['Вернуться к письму','',()=>showGift()]]);
   $('step').textContent=play.history.length+' / 5';
 }else{mainText(...(lines[p]||intro[scene]));if(p==='frost')scratch();if(p==='sign'&&!play.crossed)lanterns()}
}


function scratch(){
 const slip=el('div','slip');
 ['… Lane','three','bells'].forEach((word,n)=>{
  const cleared=play.frost.includes(n);
  const b=action(cleared?word:'❆',()=>{
    if(play.frost.includes(n))return;
    play.frost.push(n);noise('brush');savePlay();
    if(play.frost.length===3){turn('letter')}else scratch();
  },'ice'+(cleared?' clear':''));
  b.disabled=cleared;b.setAttribute('aria-label',cleared?word:bi('Clear patch ','Убрать снег ')+(n+1));slip.append(b)
 });
 $('interactive').replaceChildren(slip)
}
function lanterns(miss=false){
 const order=[1,0,2];
 const lights=el('div','lanterns'),msg=el('p','direction');
 [['Left','Слева'],['Middle','Посередине'],['Right','Справа']].forEach(([name,ruLabel],index)=>{
   const on=play.lit.includes(index);
   const b=action('',()=>{
     if(index!==order[play.lit.length]){lanterns(true);return}
     noise('lamp');play.lit.push(index);savePlay();
     if(play.lit.length===3){play.crossed=true;turn('lit')}else lanterns()
   },'lamp'+(on?' lit':''));
   b.append(el('span','glass'),el('span',null,ru?ruLabel:name));b.disabled=on;lights.append(b);
 });
 msg.textContent=miss?bi('Try the glowing outline.','Выбери фонарь с подсвеченной рамкой.'):'';
 if(miss)lights.children[order[play.lit.length]].classList.add('prompt');
 $('interactive').replaceChildren(lights,msg);
}
function startGame(){
 view('game');play.started=true;savePlay();draw();
}
$('start').onclick=startGame;
$('back').onclick=()=>{stopWalk();showGift()};
$('hint').onclick=()=>{stopWalk();ru=!ru;savePlay();draw()};
$('simple').onclick=()=>{stopWalk();switchLevel(!short);draw()};
$('journal').onclick=()=>{hintsNow();$('notes').showModal()};
$('restart').onclick=()=>{
 $('restartAsk').returnValue='';
 $('restartAsk').showModal()
};
$('restartAsk').onclose=()=>{if($('restartAsk').returnValue==='restart')reset()};
