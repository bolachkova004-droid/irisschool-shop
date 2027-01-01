'use strict';
const el=id=>document.getElementById(id),stage=el('stage'),bar=el('bar'),modal=el('modal');
const shapes={
boat:'<path d="M2 14l6 7h16l6-7-14 4zM7 15l8-11 9 11M15 4l1 14M8 21l8-3"/><path d="M21 7h5m-2.5-2.5v5M3 9h3M4.5 7.5v3"/>',
spark:'<path d="M13 4c0 8-3 11-10 12 7 1 10 4 10 12 1-8 4-11 11-12-7-1-10-4-11-12ZM24 2v9m-4.5-4.5h9M25 22v6m-3-3h6"/>',
heart:'<path d="M16 26C8 21 3 16 3 10a7 7 0 0 1 13-3 7 7 0 0 1 13 3c0 6-5 11-13 16Z"/>',
moon:'<path d="M25 22A13 13 0 0 1 11 3a13 13 0 1 0 14 19ZM23 4v10m-5-5h10M15 13v5m-2.5-2.5h5"/>',
help:'<circle cx="16" cy="16" r="12"/><path d="M12 12a4 4 0 1 1 6 3.5q-2 1-2 3M16 23h.1"/>',
pause:'<path d="M11 7v18m10-18v18" stroke-width="3.5"/>',
hide:'<rect x="7" y="13" width="18" height="15" rx="4"/><path d="M11 13V9a5 5 0 1 1 10 0v4M16 19v3"/>',
swap:'<path d="M27 12A11.5 11.5 0 0 0 7 9l-3 4m0-7v7h7M5 20a11.5 11.5 0 0 0 20 3l3-4m0 7v-7h-7"/>',
close:'<path d="M8 8l16 16M24 8 8 24"/>',
check:'<path d="M6 17l7 7L27 8" stroke-width="3"/>',
talk:'<path d="M4 13c0-6 5-10 12-10s12 4 12 10-5 10-12 10h-2l-8 5 1-8q-3-3-3-7ZM10 13h.5m5 0h.5m5 0h.5"/>',
clock:'<circle cx="16" cy="16" r="12"/><path d="M16 9v8l4 2"/>',
phone:'<rect x="8" y="3" width="16" height="26" rx="3"/><path d="M14 25h4"/>'
};
function icon(k,size=24){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shapes[k]+'</svg>'}
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(a,t,cl='primary',ex='')=>`<button type="button" class="${cl}" data-a="${a}" ${ex}>${t}</button>`;
const shuffle=x=>{let a=[...x];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const crest=`<svg class="crest" width="146" height="46" viewBox="0 0 146 46" fill="none" aria-hidden="true">
<g stroke="#ffdfaa" stroke-linecap="round" opacity=".8"><path d="M8 29l24-10 21 8 20-16 20 16 21-8 24 10" stroke-opacity=".46"/>
<path d="M31 14v10m-5-5h10M114 14v10m-5-5h10"/></g>
<g fill="#ffe4b9"><circle cx="8" cy="29" r="1.8"/><circle cx="53" cy="27" r="2.3"/><circle cx="93" cy="27" r="2.3"/><circle cx="138" cy="29" r="1.8"/><path d="M73 0Q74 10 83 11 74 12 73 23 72 12 63 11 72 10 73 0Z"/></g></svg>`;
let mode=0,n=4,names=['',''],i=0,deck=[],pool={},used={},screen='home',answer=-1,guess=-1,plan='',when='',custom='',starCount=0;
const topics=()=>themes[mode], person=j=>safe(names[j]||('Игрок '+(j+1)));
const active=()=>!['home','setup','end'].includes(screen);
function view(content,cls='panel'){
 document.body.className=screen;
 bar.innerHTML='<div class="brand">'+icon('boat',35)+(screen==='home'?'Игра для двоих':'Между нами')+'</div><nav>'+btn('help',icon('help',21)+'<span>Как играть</span>','help','aria-label="Как играть"')+(active()?btn('pause',icon('pause',22),'circle','aria-label="Пауза"'):'')+'</nav>';
 stage.innerHTML='<section class="'+cls+'">'+content+'</section>';
 window.scrollTo(0,0);
 const h=stage.querySelector('h1,h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
}
function start(){
 screen='home';names=['',''];deck=[];answer=guess=-1;custom=plan=when='';starCount=0;
 view(crest+'<h1>Между <em>нами</em></h1><p>Угадайте ответы друг друга<br>и расскажите то, о чём редко говорите.</p>'+btn('setup','Начать игру')+'<div class="meta"><span>'+icon('phone',18)+'Один телефон</span><b>·</b><span>'+icon('clock',18)+'10–30 минут</span></div>','intro')
}
function setup(){
 screen='setup';
 view(`<h2>Ваш вечер</h2><p class="hint">Введите имена или оставьте поля пустыми.</p>
 <div class="names">${names.map((a,j)=>`<input autocomplete="off" aria-label="Игрок ${j+1}" maxlength="18" value="${safe(a)}" id="p${j}" placeholder="Игрок ${j+1}">`).join('')}</div>
 <div class="label">О чём поговорим?</div><div class="stack" id="themes">${themes.map((m,j)=>btn('theme',icon(m.icon,27)+'<span><strong>'+m.name+'</strong><small>'+m.sub+'</small></span><i></i>','choice',`data-j="${j}" aria-pressed="${mode===j}"`)).join('')}</div>
 <div class="label">Сколько времени у вас есть?</div>
 <div class="row" id="length">${[4,8].map((k,j)=>btn('length',`<span><strong>${j?'20–30':'10–15'} минут</strong><small>${k} ${j?'раундов':'раунда'}</small></span>`,'choice',`data-j="${k}" aria-pressed="${n===k}"`)).join('')}</div>
 <p class="error" role="alert" id="error" hidden>Выберите разные имена, чтобы было понятно, чей ход.</p>
 ${btn('play','Начать первый раунд')+btn('home','На главную','link')}`,'panel settings')
}
function draw(type){
 if(!pool[type].length){
 const previous=deck[i]?.card;pool[type]=shuffle(topics()[type].filter(x=>!used[type].includes(x)&&x!==previous&&!deck.slice(i+1).some(r=>r.card===x)))
 }
 return pool[type].pop()
}
function play(){
 names=[el('p0').value.trim(),el('p1').value.trim()];
 if(person(0).toLowerCase()===person(1).toLowerCase()){el('error').hidden=false;return}
 i=0;deck=[];starCount=0;used={stories:[],guesses:[]};
 for(const k of Object.keys(used))pool[k]=shuffle(topics()[k]);
 for(let j=0;j<n;j++){let type=j%4<2?'guesses':'stories';deck.push({type,who:j%2,card:draw(type)})}
 round()
}
function progress(filled=i){
 return '<div class="progress" aria-label="Раунд '+(i+1)+' из '+n+'">'+Array.from({length:n},(_,k)=>'<span class="'+(k<filled?'lit':i===k?'now':'')+'"></span>').join('')+'</div><div class="kicker">'+topics().name+' · Раунд '+(i+1)+' из '+n+'</div>'
}
function change(){return btn('replace',icon('swap',18)+'Другая карточка','link')}
function round(){
 answer=guess=-1;
 if(deck[i].type==='guesses')question(false);else story(0)
}
function question(second){
 const {card,who}=deck[i],a=person(who),b=person(1-who);
 screen=second?'guess':'secret';
 view(progress()+`<div class="turn">${second?b:a}, ${second?'угадай ответ партнёра':'выбери свой ответ'}</div>
 <h2>${card[0]}</h2><p class="hint">${second?'Прочитай вопрос от лица партнёра. Какой у него ответ?':'Выбери один вариант втайне от партнёра.'}</p>
 <div class="stack options">${card.slice(1,5).map((text,j)=>btn('pick','<i></i><span>'+text+'</span>','choice',`data-j="${j}" aria-pressed="false"`)).join('')}</div>
 ${btn(second?'reveal':'pass',second?'Сравнить ответы':'Скрыть ответ','primary','disabled')+change()}`)
}
function pass(){
 screen='pass';
 view('<div class="emblem">'+icon('hide',38)+'</div><p class="kicker">Ответ скрыт</p><h2>Теперь твой ход,<br><em>'+person(1-deck[i].who)+'</em></h2><p>Передайте телефон. На следующем экране нужно угадать ответ партнёра.</p>'+btn('guess','Телефон у меня'),'panel compact')
}
function reveal(){
 screen='reveal';
 const {card,who}=deck[i];
 view(progress(i+1)+'<h2>'+(guess===answer?'Угадали!':'Есть о чём поговорить')+'</h2><p>'+card[0]+'</p><div class="pair">'+
 [[who,'Ответ',answer],[1-who,'Догадка',guess]].map(([j,label,k])=>'<div><small>'+label+' · '+person(j)+'</small>'+card[k+1]+'</div>').join('')+'</div><div class="ask">'+icon('talk',23)+'<div>'+card[5]+'</div></div>'+nextButton()+btn('replace','Заменить вопрос','link'))
}
function nextButton(){return btn('next',i===n-1?'Выбрать общее дело':i%2===0?'Поменяться ролями':'Следующий раунд')}
function story(step){
 const {card,who}=deck[i],a=person(who),b=person(1-who);
 screen='talk'+step;
 let pages=[
 `<div class="turn">${a}, расскажи</div><h2>${card[0]}</h2><p>${card[1]}</p><div class="ask">${icon('talk')}<div>${b}, пока просто слушай. Дай партнёру закончить мысль.</div></div>${btn('mirror','История рассказана')}`,
 `<div class="turn">${b}, твоя очередь</div><h2>Верно ли я тебя понимаю?</h2><p>Перескажи главное своими словами, без советов. Спроси, всё ли удалось уловить.</p><blockquote>«Ты говоришь, что… Я ничего не упускаю?»</blockquote><div class="hint">${a}, поправь или дополни, если хочется.</div>${btn('empathy','Да, всё верно')+btn('retell','Хочется уточнить','link')}`,
 `<div class="turn">${b}, продолжи</div><h2>Что за этим стоит?</h2><p>Объясни, что тебе понятно в словах партнёра. Можно смотреть на ситуацию по-разному.</p><blockquote>«Теперь я понимаю, почему для тебя это важно. Мне кажется, тебе было… Я правильно понимаю?»</blockquote><p class="hint">${a}, назови своё чувство. Можно просто сказать, что пока трудно подобрать слова.</p>${nextButton()}`
 ];
 view(progress()+pages[step]+change())
}
function finishRound(){
 const r=deck[i];used[r.type].push(r.card);i++;starCount++;answer=guess=-1;
 if(i===n){plan='';custom='';plans()}else round()
}
function plans(){
 screen='plans';
 view('<div class="kicker">Финал · Все звёзды собраны</div><h2>Что мы сделаем вдвоём?</h2><p class="hint">Выберите то, что хочется обоим.</p><div class="stack options">'+topics().plans.map((p,j)=>btn('plan','<i></i><span>'+p+'</span>','choice',`data-j="${j}" aria-pressed="${p===plan}"`)).join('')+'</div><input id="idea" aria-label="Своя идея" placeholder="Или впишите свою идею" maxlength="160" value="'+safe(custom)+'">'+btn('date','Выбрать время','primary',plan?'':'disabled')+btn('skip','Завершить без планов','link'))
}
function date(){
 screen='date';view('<p class="kicker">Общее дело</p><h2>Когда попробуем?</h2><p>'+safe(plan)+'</p><div class="stack options">'+['Сегодня','Завтра','В ближайшие выходные','На следующей неделе'].map(t=>btn('when',t,'choice centered')).join('')+'</div>'+btn('plans','Выбрать другое дело','link'))
}
function constellation(){
 const vertices=[[90,75],[24,27],[90,14],[156,27],[51,4],[129,4],[56,54],[124,54]];
 return '<svg class="skyheart" viewBox="0 -6 180 90" role="img" aria-label="Собраны все звёзды"><path d="M90 75 56 54 24 27 51 4 72 6 90 14 108 6 129 4 156 27 124 54Z" fill="none" stroke="#ffd293" stroke-opacity=".6"/>'+vertices.map(([x,y],k)=>k<n?`<g transform="translate(${x} ${y})"><path class="spark" style="animation-delay:${k*.12}s" d="M0 -9Q1 -1 8 0 1 1 0 9 -1 1 -8 0 -1 -1 0 -9" fill="#ffe5ae"/></g>`:`<circle cx="${x}" cy="${y}" r="2" fill="#ffd49a"/>`).join('')+'</svg>'
}
function finish(){
 screen='end';answer=guess=-1;deck=[];pool={};used={};
 view(constellation()+'<h2>'+person(0)+' <em>и</em> '+person(1)+'</h2><p>Скажите друг другу, какой момент этого разговора хочется запомнить.</p>'+(plan?'<div class="promise"><div class="kicker">'+safe(when)+'</div>'+safe(plan)+'</div>':'')+btn('again','Сыграть ещё')+btn('home','Завершить и стереть имена','link'),'panel compact')
}
function dialog(title,content){
 modal.innerHTML=btn('close',icon('close'),'circle x','aria-label="Закрыть"')+'<h2 id="modalTitle">'+title+'</h2>'+content;
 modal.showModal();modal.scrollTop=0
}
function help(){
 dialog('Как играть',`<p>Играйте вдвоём на одном устройстве. Имена можно не вводить.</p>
 <h3>Угадайте ответ</h3><p>Один выбирает вариант и скрывает его. Второй берёт телефон и пробует угадать. Откройте ответы вместе и обсудите, что вас удивило.</p>
 <h3>Расскажите историю</h3><p>Один говорит, другой пересказывает услышанное, проверяет, всё ли понял, и пробует назвать чувства партнёра. Затем роли меняются.</p>
 <h3>Соберите созвездие</h3><p>За каждый пройденный раунд вы получаете общую звезду. Совпадения не влияют на результат. В финале можно выбрать общее дело.</p>
 <p>Любую тему можно пропустить. Если разговор стал неприятным, нажмите паузу и остановитесь. Ответы остаются в памяти открытой страницы и исчезнут при перезагрузке.</p>
 <p class="note">По мотивам книги Харвилла Хендрикса и Хелен Хант «Любовь на всю жизнь. Руководство для пар». В основе игры — Имаго-диалог, знаки заботы и совместное представление о будущем. Вопросы придуманы для игры.</p>${btn('close','Понятно')}`)
}
function mark(b){for(const x of b.parentNode.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b))}
document.addEventListener('input',e=>{
 if(e.target.id==='idea'){
 custom=e.target.value;plan=custom.trim();stage.querySelectorAll('.options button').forEach(x=>x.setAttribute('aria-pressed','false'));stage.querySelector('[data-a=date]').disabled=!plan
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');if(!b||b.disabled)return;
 const action=b.dataset.a,j=Number(b.dataset.j);
 switch(action){
 case 'home':modal.close();start();break;
 case 'help':help();break;
 case 'pause':dialog('Пауза','<p>Продолжайте, когда оба будете готовы. Если завершить игру сейчас, имена и ответы исчезнут.</p>'+btn('close','Продолжить')+btn('home','Завершить игру','link'));break;
 case 'close':modal.close();break;
 case 'again':case 'setup':setup();break;
 case 'theme':mark(b);mode=j;break;
 case 'length':mark(b);n=j;break;
 case 'play':play();break;
 case 'pick':mark(b);if(screen==='secret')answer=j;else guess=j;stage.querySelector('.primary').disabled=false;break;
 case 'pass':pass();break;
 case 'guess':question(true);break;
 case 'reveal':reveal();break;
 case 'replace':deck[i].card=draw(deck[i].type);round();break;
 case 'retell':story(0);break;
 case 'mirror':story(1);break;
 case 'empathy':story(2);break;
 case 'next':finishRound();break;
 case 'plan':mark(b);custom=el('idea').value='';plan=topics().plans[j];stage.querySelector('[data-a=date]').disabled=false;break;
 case 'plans':plans();break;
 case 'date':date();break;
 case 'when':when=b.textContent;finish();break;
 case 'skip':plan=custom='';finish();break;
 }
});
start();
