const $=s=>document.querySelector(s),main=$('main'),head=$('header'),modal=$('dialog');
const art={
 compass:'<circle cx="16" cy="16" r="13"/><path d="M22 9l-3.5 9.5L9 23l4-10Z M13 13l5.5 5.5"/>',
 feather:'<path d="M4 29 22 10M8 25Q4 14 17 6q6-3 11-3l-2 10-7 3h6q-4 9-17 9Z"/>',
 star:'<path d="M16 2Q17 14 29 16 17 18 16 30 14 18 3 16 14 14 16 2ZM7 4v6M4 7h6m15 15v6m-3-3h6"/>',
 bell:'<path d="M5 23q4-3 3-10a8 8 0 0 1 16 0q-1 7 3 10H5Zm8 3q3 6 6 0M16 5V2M9 19h14"/>',
 drop:'<path d="M16 2C14 9 6 13 6 20a10 10 0 0 0 20 0C26 13 18 9 16 2ZM10 19q-1 5 5 7"/>',
 stone:'<path d="m2 20 7-11 11-4 8 7 2 9-10 6-14-1ZM2 20l10-2 8 9m-8-9 4-6-7-3m7 3h12"/>',
 leaf:'<path d="M7 25Q2 8 17 7q9-2 10-5 5 27-20 23ZM3 30l18-18M10 23l9-2m-5-3v-6"/>',
 flower:'<circle cx="16" cy="16" r="3"/><path d="M12 12C-1 3 9-1 16 9 22-2 33 4 21 12 35 9 32 22 21 20 30 31 16 33 16 22 12 34 1 28 11 19-1 23-2 10 12 12Z"/>',
 sun:'<circle cx="16" cy="16" r="7"/><path d="M16 2v3m0 22v3M2 16h3m22 0h3M6 6l2 2m16 16 2 2M6 26l2-2M24 8l2-2"/>',
 bag:'<path d="M6 12a10 9 0 0 1 20 0v15H6ZM12 4q4-6 8 0M10 27v-9h12v9M6 11q10 6 20 0m-10 2v3"/>',
 map:'<path d="m3 7 8-4 10 4 8-4v22l-8 4-10-4-8 4ZM11 3v22M21 7v22"/>',
 book:'<path d="M3 5q7-2 13 3 6-5 13-3v21q-7-2-13 3-6-5-13-3ZM16 8v21"/>',
 close:'<path d="m8 8 16 16M24 8 8 24"/>',
 menu:'<path d="M5 10h22M5 16h22M5 22h22"/>',
 tick:'<path d="M4 17l8 7L28 7"/>',
 mail:'<rect x="3" y="6" width="26" height="20" rx="3"/><path d="m4 8 12 10L28 8M4 24l9-9m15 9-9-9"/>',
 home:'<path d="M2 15 16 3l14 12M6 12v16h20V12M13 28V18h6v10"/>',
 clock:'<circle cx="16" cy="16" r="12"/><path d="M16 9v8l5 2"/>',
 user:'<circle cx="16" cy="10" r="6"/><path d="M5 28q0-9 11-9t11 9Z"/>'
};
const ico=(k,n=24)=>`<svg width="${n}" height="${n}" viewBox="0 0 32 32" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[k]}</svg>`;
const logo='<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.35"><path d="M24 44V16M24 3q0 8 7 9-7 1-7 9-1-8-7-9 7-1 7-9ZM24 41C12 36 7 27 7 14q12 4 12 16Q10 26 7 14m17 27Q41 35 41 14 28 18 29 30q9-3 12-16M3 30q10 0 15 10Q8 40 3 30Zm42 0q-10 0-15 10 10 0 15-10Z"/></svg>';
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(a,t,c='primary',more='')=>`<button data-a="${a}" class="${c}" ${more}>${t}</button>`;
const key='iris-shop-tropa-v1';
let route=[],place=0,item=0,seen=[[],[],[]],notes=[],wheels=[],view='',commit='',personal='',slot=-1;
const chosen=()=>route.map(([p,k])=>places[p].items[k]);
const rem=()=>[0,1,2].filter(p=>!route.some(r=>r[0]===p));
const hint=t=>'<div class="eyebrow">'+t+'</div>';
const title=t=>'<h2>'+t+'</h2>';
const para=t=>'<p>'+t+'</p>';
const safeStorage=(change=false)=>{try{if(change)localStorage.removeItem(key);return localStorage.getItem(key)}catch{return null}};
function clearRun(){resetTools();practice=false;puzzles={};deep=null;route=[];place=item=0;seen=[[],[],[]];notes=[];wheels=[];commit=personal='';slot=-1}
function show(frame,content,photo=''){
 view=frame;
 document.body.className=frame;
 head.innerHTML=getBar(frame);
 openJournal(frame,photo,content);
 window.scrollTo(0,0);
 if(['note','prologue','reflect','remember','plan','lock'].includes(frame)){
  const action=main.querySelector('section>.primary');
  if(action?.outerHTML){const dock=document.createElement('div');dock.className='nextDock';action.replaceWith(dock);dock.append(action)}
 }
 const t=main.querySelector('h1,h2');t.tabIndex=-1;t.focus({preventScroll:true})
}
function home(){clearRun();show('home',cover())}
function solved(p,j){const n=p*3+j;return puzzles[n]&&finished(n,puzzles[n])}
function picture(p,markers=false){
 return `<aside aria-label="${p===3?'Дом на опушке':places[p].title}"><div class="illustration loc${p}">${markers?places[p].items.map((o,j)=>btn('inspect'+j,'<span>'+(solved(p,j)?ico('tick',18):j+1)+'</span>','pin '+(solved(p,j)?'visited':''),`aria-label="Осмотреть. ${o.spot}" style="--px:${pins[p][j][0]}%;--py:${pins[p][j][1]}%;--oldx:${o.x}%;--oldy:${o.y}%;--x:${spots[p][j][0]}%;--y:${spots[p][j][1]}%"`)).join(''):''}</div></aside>`
}
function fork(){
 if(route.length===3)return lock();
 const remaining=rem();
 show('fork',hint('Лесная развилка')+title(route.length===0?'Куда пойдём сначала?':route.length===1?'Куда свернуть?':'Последняя тропа')+
 trace()+para(['У края леса тебя окликает почтальон. «Письмо пришло давно, но дом открывается раз в году. Как раз сегодня». Он протягивает тебе карту. На ней три тропы.','На карте проступает тонкая золотая линия. Она ведёт от первой находки к развилке. Вдали уже видно свет в окне.','Осталось одно пустое место в сумке. На карте у последней тропинки появляется карандашная пометка. «Здесь ты кое-что забыла».'][route.length])+
 '<div class="roads">'+[...remaining,...route.map(r=>r[0])].map(p=>{
 const o=places[p],k=route.findIndex(r=>r[0]===p);
 return btn('road'+p,`<div class="thumb loc${p}"></div><div><b>${o.title}</b><small>${k<0?o.path:'В сумке · '+chosen()[k].name}</small></div>`+ico(k<0?o.symbol:'tick'),'option road',k<0?'':'disabled')
 }).join('')+'</div><small>Порядок находок можно посмотреть в сумке.</small>')
}
function explore(){
 const o=places[place];
 show('explore',hint('Остановка '+(route.length+1)+' из 3 · '+o.short)+title(o.heading)+(window.matchMedia?.('(max-width:900px)').matches?'<details class="spotIntro"><summary>История места</summary>'+para(o.scene)+'</details>':para(o.scene))+
 '<div class="instruction">Выбери задание. Точки показывают, как находка меняет свет на Лунном пруду.</div><div class="choices">'+o.items.map((obj,j)=>btn('inspect'+j,`<i>${j+1}</i><span>${obj.spot}<small>${activities[place*3+j][1]}</small><small class="findName">${obj.name} · ${strokes[place*3+j][0]}</small></span><span class="waterSign">${printStroke(place*3+j,25)}</span>`+(solved(place,j)?ico('tick',20):seen[place].includes(j)?'<span class="started">Начато</span>':''),'option')).join('')+'</div>',picture(place,true))
}
function inspect(j){
 item=j;
 if(!seen[place].includes(j))seen[place].push(j);
 challenge()
}
function note(){
 const o=chosen().at(-1);
 show('note',hint('В сумке · '+route.length+' из 3')+'<div class="seal">'+ico(o.id,46)+'</div>'+title(o.name)+para(o.ask)+
 `<label for="thought">Что хочется запомнить?</label><textarea id="thought" placeholder="Можно оставить пару слов для себя…" maxlength="480">${esc(notes.at(-1))}</textarea><small>Запись попадёт в письмо. Поле можно оставить пустым.</small>`+btn('forward',deep?['Спуститься с башни','Выйти к мосту','Заглянуть за стеллаж'][place]:route.length===3?'Подойти к дому':'Дальше по тропе')+btn('undo','Выбрать другой предмет','link'),picture(place))
}
function take(){route.push([place,item]);notes.push(drafts[taskNo()]||'');wheels=[];note()}
function track(){trackDeep();if(view==='note'&&$('#thought'))notes[notes.length-1]=$('#thought').value.trim();if(view==='plan'&&$('#own'))personal=$('#own').value.trim()}
function lock(){
 if(!wheels.length)wheels=route.map((r,i)=>pondDone(i)?r[1]:(r[1]+1+Math.floor(Math.random()*2))%3);
 show('lock',hint('Дом на опушке')+title('Замок без ключа')+trace()+
 para('На двери три медных диска. Вокруг ручки вырезано «Вспомни, что нашла по дороге. Слева — первый знак, справа — последний».')+
 '<div class="discs">'+[0,1,2].map(j=>btn('spin'+j,'','disc')).join('')+'</div><small>Касайся дисков, пока под каждым не появится «Верно».</small><div class="feedback" aria-live="polite"></div>'+
 btn('unlock','Открыть дверь')+btn('assist','Показать порядок знаков','link')+btn('solve','Выставить из сумки','link')+pondLink(),picture(3));paintWheels()
}
function paintWheels(){
 document.querySelectorAll('.disc').forEach((el,j)=>{
 const o=places[route[j][0]].items[wheels[j]];
 el.innerHTML='<i>'+ico(o.id,33)+'</i><span>'+o.name+'</span>';
 el.setAttribute('aria-label','Диск '+(j+1)+'. '+o.name+'. Сменить знак');
 el.classList.toggle('right',wheels[j]===route[j][1]);if(wheels[j]===route[j][1])el.innerHTML+='<em>Верно</em>';else el.innerHTML+='<em>Сменить</em>'
 })
}
function unlock(){
 const good=route.map((r,j)=>r[1]===wheels[j]);
 if(good.every(Boolean)){deep?remember():plan();return}
 document.querySelectorAll('.disc').forEach((el,j)=>el.classList.toggle('right',good[j]));
 $('.feedback').textContent=good.some(Boolean)?'Верные знаки подсвечены. Поверни остальные.':'Пока ни один знак не совпал. Загляни в сумку.'
}
function plan(){
 show('plan',hint('За дверью')+title('Последняя строка')+para('На столе лежит открытый конверт. Внутри письмо, написанное твоей рукой. Для последней строки оставлено место. Что ты хочешь сделать в ближайшие дни?')+
 '<div class="choices">'+chosen().map((o,j)=>btn('step'+j,ico(o.id)+o.step,'option',`aria-pressed="${slot===j}"`)).join('')+'</div><input id="own" maxlength="180" aria-label="Свой шаг" placeholder="Или напиши свой вариант" value="'+esc(personal)+'">'+(deep?'<label for="when">Когда найдётся время?</label><input id="when" maxlength="120" placeholder="Например, в субботу после завтрака" value="'+esc(deep.when)+'">':'')+btn('read','Прочитать письмо')+'<small>Можно оставить эту строку пустой.</small>'+(deep?btn('revisit','Вернуться к вопросу','link'):''),deep?face(3):picture(3))
}
const letterParts=()=>{const parts=baseLetter();parts.splice(1,0,...keepsake().lines,...pondLines());return parts};
const baseLetter=()=>deep?deepLetter():['Привет. Помнишь, как однажды ты пошла через лес? Я пишу тебе из того дома, к которому вела тропа. Здесь тихо, горит лампа, а на столе лежат три твои находки.',...chosen().flatMap((o,i)=>[o.line,...(notes[i]?[notes[i]]:[])]),...(commit?['В ближайшие дни мне хочется сделать вот что.',commit]:[]),'Я оставлю свет в окне. Если захочется ещё раз пройти этим лесом, ты знаешь дорогу.'];
function letter(){
 track();commit=personal||(slot>=0?chosen()[slot].step:'');
 show('letter',hint('Дом на опушке · '+new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'}))+title('Письмо себе')+
 '<div class="tokens">'+chosen().map(o=>ico(o.id,27)).join('')+'</div>'+keepsake().picture+'<article>'+letterParts().map(s=>'<p>'+esc(s)+'</p>').join('')+'</article>'+btn('saveLetter','Скачать письмо · TXT')+btn('edit','Изменить последнюю строку','link')+btn('exit','Завершить путешествие','link'))
}
function download(){
 const txt='Тропа к себе\nПисьмо себе · '+new Date().toLocaleDateString('ru-RU')+'\n\n'+letterParts().join('\n\n')+'\n\n'+chosen().map(o=>o.name).join(' · ');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+txt],{type:'text/plain;charset=utf-8'}));a.download='Письмо-себе.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function popup(t,s){
 modal.innerHTML=btn('close',ico('close'),'control menu x','aria-label="Закрыть"')+'<h2 id="modalName">'+t+'</h2>'+s;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function info(){
 popup('Об игре',styleButton()+para('Это история для одного человека по мотивам книги Юлии Пирумовой «Все дороги ведут к себе». Сюжет, героиня и вопросы придуманы для игры.')+para('Пройди три тропы в любом порядке. У каждой детали своё задание. Можно пользоваться подсказками или пропустить задание. На каждой тропе забери одну находку. Все девять заданий доступны отдельно с главного экрана. У двери вспомни порядок находок. Если застрянешь, нажми «Подсказка».')+para('Полумесяц на карте ведёт к Лунному пруду. У каждой находки свой узор света. Их можно сочетать, чтобы зажечь все кувшинки. За каждый узор пруд выставит один диск на двери и добавит воспоминание в письмо. Заглянуть на пруд можно и через сумку. Это по желанию.')+para('На вопросы можно отвечать про себя. В конце получится письмо из выбранных мыслей и твоих слов. Его можно скачать в виде текста.')+para('На обложке есть и отдельная «Ночная запись». В ней нужно повторить сигнал из окон гостиницы.')+para('В меню можно сохранить путь или включить автосохранение. Пока сохранение выключено, при обновлении страницы несохранённые записи исчезнут. Игра не отправляет их на сервер.')+btn('close','Понятно'))
}
function bag(){
 popup('Дорожная сумка',pondLink()+(route.length?'<div class="inventory">'+route.map(([p,j],i)=>'<div>'+ico(places[p].items[j].id,30)+'<div><b>'+(i+1)+'. '+places[p].items[j].name+'</b><small>'+places[p].title+'</small></div></div>').join('')+'</div>'+para('Находки лежат в том порядке, в котором ты их собрала.')+btn('close','Вернуться'):para('В сумке пока только карта. На каждой из трёх троп ты сможешь выбрать один предмет.')+btn('close','Вернуться')))
}
function menu(){pauseGame()}
function save(){
 if(!storeRun())return saveFailure();
 popup('Путь сохранён',para(auto?'Изменения будут сохраняться автоматически.':'Чтобы сохранить следующие изменения, снова открой меню или включи автосохранение.')+btn('close','Продолжить')+btn('leave','На главную','link'))
}
function load(){
 try{
 const s=JSON.parse(safeStorage());({route,place,item,seen,notes,wheels,personal,slot}=s);deep=s.deep||null;puzzles=s.puzzles||{};practice=false;auto=!!s.auto;ripples=s.ripples||{};historyByTask=s.historyByTask||{};drafts=s.drafts||{};
 if(![...route].every(([p,j])=>Number.isInteger(p)&&Number.isInteger(j)&&places[p].items[j])||!notes.every(x=>typeof x==='string')||typeof personal!=='string')throw new Error();
 ({fork,explore,inspect:()=>inspect(item),note,lock,plan,letter,meet,reflect,prologue,remember,challenge})[s.view]()
 }catch{clearRun();popup('Путь не открылся',para('Попробуй начать новую историю.')+btn('go','Начать путь'))}
}
function confirmExit(newRun=false){
 if(newRun)return popup('Начать заново?',para('Сохранённое путешествие и личные записи будут удалены из этого браузера.')+btn('close','Вернуться')+btn('reset','Стереть и начать заново','link'));
 popup('Завершить путь?',para('Можно сохранить игру вместе с заметками в этом браузере или удалить все записи. Скачанное письмо останется у тебя.')+btn('saveExit','Сохранить и выйти')+btn('close','Вернуться в игру','link')+(safeStorage()&&!auto?btn('leave','Оставить прежнее сохранение и выйти','link'):'')+btn('erase','Выйти и стереть записи','link'))
}
document.addEventListener('input',e=>{if(e.target.id==='own'){slot=-1;document.querySelectorAll('.plan .option').forEach(x=>x.setAttribute('aria-pressed','false'));track()}maybeSave()});
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');if(!b||b.disabled||pen)return;
 const a=b.dataset.a.replace(/\d+$/,''),j=Number(b.dataset.a.slice(a.length));
 const close=()=>modal.close();
 switch(a){
 case 'pond':case 'poolStage':case 'poolTool':case 'poolHint':case 'poolUndo':case 'poolReset':case 'pad':pondAction(a,j,e.detail===0);break;
 case 'atlas':atlas();break;case 'tour':atlas(j);break;case 'info':info();break;case 'menu':menu();break;case 'bag':bag();break;case 'close':close();break;
 case 'go':close();clearRun();duration();break;case 'new':confirmExit(true);break;
 case 'fork':fork();break;case 'road':place=j;explore();break;case 'inspect':inspect(j);break;case 'explore':close();explore();break;
 case 'take':take();break;case 'undo':toDraft();explore();break;
 case 'previous':previous();break;
 case 'toggleAuto':auto=!auto;if(storeRun())menu();else saveFailure();break;
 case 'saveExit':if(storeRun()){close();home()}else saveFailure();break;
 case 'forward':track();deep?meet():fork();break;
 case 'art':changeArt(j);break;case 'still':toggleLamp();break;case 'pickPath':document.querySelectorAll('.pathPick').forEach((el,i)=>el.setAttribute('aria-pressed',i===j));$('#beginPath').dataset.a=j?'quick':'long';break;
 case 'long':close();startDeep();break;
 case 'quick':close();fork();break;
 case 'prompt':$('#focus').value=prompts[j];track();document.querySelectorAll('.prologue .option').forEach((x,k)=>x.setAttribute('aria-pressed',String(j===k)));break;
 case 'begin':case 'moveOn':track();fork();break;
 case 'answer':deep.answers[place]=j;reflect();break;
 case 'again':track();meet();break;
 case 'pass':deep.answers[place]=-1;fork();break;
 case 'last':track();plan();break;
 case 'revisit':track();remember();break;
 case 'spin':wheels[j]=(wheels[j]+1)%3;paintWheels();$('.feedback').textContent=route.every((r,i)=>r[1]===wheels[i])?'Знаки на месте. Можно открывать.':'';break;
 case 'unlock':unlock();break;
 case 'assist':popup('Три знака',para(chosen().map(x=>x.name).join(' · '))+para('Выставь эти знаки слева направо. На каждом диске три варианта.')+btn('close','Попробовать самой')+btn('solve','Выставить знаки за меня','link'));break;
 case 'solve':close();wheels=route.map(r=>r[1]);paintWheels();$('.feedback').textContent='Знаки на месте. Можно открывать.';break;
 case 'step':slot=slot===j?-1:j;personal=$('#own').value='';document.querySelectorAll('.plan .option').forEach((x,k)=>x.setAttribute('aria-pressed',String(k===slot)));break;
 case 'read':letter();break;case 'edit':plan();break;case 'saveLetter':download();break;
 case 'exit':confirmExit();break;case 'save':save();break;case 'load':load();break;
 default:if(a==='arcade')close();activityAction(a,j,b.dataset.a);break;
 case 'reset':close();safeStorage(true);clearRun();duration();break;case 'erase':safeStorage(true);case 'leave':close();home();break;
 }
 if(!['save','saveExit','toggleAuto','exit','menu','close','info','bag','art'].includes(a))maybeSave();
});
for(let i=0;i<32;i++){
 const glow=document.createElement('i');
 glow.style.cssText='left:'+Math.random()*99+'%;top:'+(30+68*Math.random())+'%;animation-delay:-'+Math.random()*12+'s;animation-duration:'+(5+Math.random()*7)+'s';$('#lights').append(glow)
}
