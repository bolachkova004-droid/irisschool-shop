let puzzles={},practice=false,tipOpen=false;
const activities=[
 ['Две тропы','Проведи огонёк','Дойди до звезды, затем до капли или листа. Касайся соседних клеток или нажимай стрелки на клавиатуре.','От старта трижды шагни вправо, потом дважды вниз. Со звездой можно выйти к любому из двух знаков.'],
 ['Слова на ветру','Перепиши чужой совет','Коснись полоски и выбери свои слова. Измени хотя бы две части совета.','Коснись полоски, чтобы увидеть все варианты. Здесь можно собрать любую фразу, которая тебе подходит.'],
 ['Дом из звёзд','Соедини звёзды','Начни с нижней звезды. Касайся звёзд по очереди, чтобы зажечь каждую линию ровно один раз.','Начни в нижнем углу. Пройди по стене вверх и обведи крышу треугольником. Сохрани нижнюю линию напоследок.'],
 ['Лесное эхо','Запомни перезвон','Запомни пять знаков слева направо. Закрой узор и повтори его. Если ошибёшься, верные знаки останутся.','Попробуй проговорить названия знаков вслух. Можно заглядывать в узор сколько угодно раз.'],
 ['Обходной канал','Направь воду','Касайся желобов, чтобы повернуть их. Доведи воду от верхней левой трубы до нижней правой.','В каждом ряду вода идёт в обратную сторону. Сначала собери верхний ряд, затем спустись по правому краю.'],
 ['Ноша на завтра','Раздели дела','Выбери по одному варианту для каждого дела. Используй все три способа и уложись в 5 единиц веса.','Вместе вы делите вес пополам с округлением вверх. Возьми хотя бы одно дело целиком, одно раздели и одно оставь на завтра.'],
 ['Гербарий','Найди пары','Переворачивай по две карточки. Найди четыре пары одинаковых знаков.','Если знаки разные, запомни их места. При следующем ходе обе карточки закроются.'],
 ['Соседи по полке','Расставь растения','Выбери два горшка, чтобы поменять их местами. Верные подсказки отмечены галочкой.','У правой стенки должно быть солнце. Поставь цветок слева от него, а каплю поставь на другой край полки.'],
 ['Первый цветок','Выведи свой сорт','Выбери цвет и рисуй пальцем или мышью. Лепестки отразятся с другой стороны. Закрась хотя бы пять клеток.','Для начала поставь точки сверху и по бокам от серединки. Ластик стирает сразу оба симметричных пикселя.']
];
const taskNo=()=>place*3+item;
const mix=a=>{for(let i=a.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[a[i],a[k]]=[a[k],a[i]]}return a};
const cards=['flower','leaf','star','sun'],bells=['star','leaf','drop','sun'],pots=['drop','star','flower','sun'];
const symbols={drop:'Капля',leaf:'Лист',star:'Звезда',sun:'Солнце',flower:'Цветок'};
const options=[
 ['Мне надо','Мне хочется','Я могу','Я разрешаю себе'],
 ['успеть всё','взять паузу','спросить о помощи','сделать первый шаг','передумать','сказать «нет»'],
 ['прямо сейчас','в своём темпе','без объяснений','когда буду готова','уже сегодня']
];
const edges=['01','02','12','13','24','34','14','23'],pts=[[50,10],[17,39],[83,39],[17,87],[83,87]];
const chores=['Занести дрова','Отвезти муку','Вымыть вёдра','Дать корм курам'],weights=[2,3,2,1],how=['Решить','Беру','Вместе','Завтра'];
const inks=['#183943','#ff8a85','#ffd276','#cb9df7','#87e1c4','#fff4d7'],inkNames=['Ластик','Мак','Янтарь','Сирень','Мята','Молоко'];
function fresh(n){
 switch(n){
 case 0:return {path:[0]};
 case 1:return {words:[0,0,0]};
 case 2:return {path:[]};
 case 3:{const a=mix([0,1,2,3]);a.splice(2,0,a[0]);return {tune:a,play:[],peek:true}}
 case 4:return {dirs:[1,0,0,2,1,3,2,1,1]};
 case 5:return {pick:[0,0,0,0]};
 case 6:return {deck:mix([0,1,2,3,0,1,2,3]),flip:[],paired:[]};
 case 7:{let list=mix([0,1,2,3]);if(list.join('')==='0123')list.reverse();return {list,sel:-1}}
 case 8:return {pixels:Array(49).fill(0),color:1}
 }
}
const phrase=s=>options.map((list,i)=>list[s.words[i]]).join(' ')+'.';
const edge=(a,b)=>a<b?''+a+b:''+b+a;
const drawn=s=>s.path.slice(1).map((v,i)=>edge(v,s.path[i]));
const loadSize=s=>s.pick.reduce((a,t,i)=>a+(t===1?weights[i]:t===2?Math.ceil(weights[i]/2):0),0);
const sorted=s=>[s.list[3]===3,s.list.indexOf(0)+1===s.list.indexOf(1),s.list.indexOf(1)+1===s.list.indexOf(2)];
const pipes=[0,1,4,7,8];
// Directions are clockwise from north. Each tile has exactly two ports.
const ports=(s,i)=>[s.dirs[i],(s.dirs[i]+(pipes.includes(i)?2:1))%4];
function water(s){
 const wet=[];let i=0,from=3;
 while(i>=0&&i<9&&!wet.includes(i)){
  const pair=ports(s,i);
  if(!pair.includes(from))break;
  wet.push(i);
  const out=pair.find(x=>x!==from);
  if(i===8&&out===1)return {wet,win:true};
  if((i%3===0&&out===3)||(i%3===2&&out===1))break;
  i+=[-3,1,3,-1][out];from=(out+2)%4
 }
 return {wet,win:false}
}
function finished(n,s){
 switch(n){
 case 0:return s.path.includes(13)&&[4,24].includes(s.path.at(-1));
 case 1:return s.words.filter(Boolean).length>=2;
 case 2:return s.path.length===9;
 case 3:return s.play.join('')===s.tune.join('');
 case 4:return water(s).win;
 case 5:return loadSize(s)<=5&&[1,2,3].every(x=>s.pick.includes(x))&&!s.pick.includes(0);
 case 6:return s.paired.length===8;
 case 7:return sorted(s).every(Boolean);
 case 8:return s.pixels.filter(Boolean).length>=5
 }
}
const obstacles=[5,7,11,14,16,18,21];
const nearby=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1;
function playMove(n,s,k){
 s.msg='';
 if(finished(n,s)&&![1,5,8].includes(n))return;
 switch(n){
 case 0:
 if(!nearby(s.path.at(-1),k)||obstacles.includes(k))s.msg='Выбери свободную соседнюю клетку.';
 else if([4,24].includes(k)&&!s.path.includes(13))s.msg='Сначала доберись до звезды.';
 else s.path.push(k);
 break;
 case 1:s.words[k]=(s.words[k]+1)%options[k].length;break;
 case 2:{
 const v=s.path.at(-1),line=edge(v,k);
 if(v!==undefined&&!edges.includes(line))s.msg='Между этими звёздами нет линии.';
 else if(drawn(s).includes(line))s.msg='Здесь уже светло. Попробуй другую линию или отмени ход.';
 else s.path.push(k);
 break}
 case 3:
 if(s.peek)return;
 if(k===s.tune[s.play.length])s.play.push(k);
 else{s.msg='Попробуй другой знак или ещё раз открой узор.'}
 break;
 case 4:s.dirs[k]=(s.dirs[k]+1)%4;break;
 case 5:s.pick[k]=(s.pick[k]+1)%4;break;
 case 6:
 if(s.paired.includes(k))return;
 if(s.flip.length===2)s.flip=[];
 if(s.flip.includes(k))return;
 s.flip.push(k);
 if(s.flip.length===2&&s.deck[k]===s.deck[s.flip[0]]){s.paired.push(...s.flip);s.flip=[]}
 break;
 case 7:
 if(s.sel<0)s.sel=k;
 else{[s.list[k],s.list[s.sel]]=[s.list[s.sel],s.list[k]];s.sel=-1}
 break;
 case 8:s.pixels[k]=s.pixels[k+6-2*(k%7)]=s.color;break
 }
}
const cell=(k,t,name,cls='',attrs='')=>btn('cell'+k,t,'tile '+cls,'aria-label="'+name+'" '+attrs);
const group=(cls,v)=>'<div class="'+cls+'">'+v+'</div>';
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const legend=t=>group('legend',t);
const glyph=(id,size=28)=>ico(id,size);

const tree='<svg width="34" height="34" viewBox="0 0 16 16" aria-hidden="true"><path fill="#81544a" d="M7 11h2v5H7z"/><path fill="#398675" d="M7 0h2v2h2v2h2v2h-2v2h2v2h2v3H1v-3h2V8h2V6H3V4h2V2h2z"/><path fill="#135452" d="M8 1h1v1h2v2h2v2h-2v2h2v2h2v3H8z"/></svg>';
function bouquet(s){
 return '<svg class="bloom" viewBox="0 0 9 11" shape-rendering="crispEdges" role="img" aria-label="Мой цветок"><path fill="#388051" d="M4 4h1v4h2V7h1v2H5v2H4V9H2V8H1V7h2v1h1z"/>'+s.pixels.map((c,i)=>c?'<rect x="'+(1+i%7)+'" y="'+(1+Math.floor(i/7))+'" width="1" height="1" fill="'+inks[c]+'"/>':'').join('')+'</svg>'
}
function boardHTML(n,s){
 switch(n){
 case 0:return group('maze',times(25,i=>{
 const here=i===s.path.at(-1),rock=obstacles.includes(i),goal=i===4?'drop':i===24?'leaf':i===13&&!s.path.includes(13)?'star':'';
 return cell(i,here?'◆':rock?tree:goal?glyph(goal):s.path.includes(i)?'▪':'', (here?'Ты здесь':rock?'Сосна':goal?symbols[goal]:'Тропа')+', ряд '+(1+Math.floor(i/5))+', столбец '+(1+i%5),here?'here':rock?'rock':goal?'goal':nearby(i,s.path.at(-1))?'near':'',rock?'disabled':'')
 }))+legend((s.path.includes(13)?'★ Звезда с тобой':'☆ Найди звезду')+' · Шаги '+(s.path.length-1));
 case 1:return group('poem',options.map((list,i)=>cell(i,list[s.words[i]],'Полоска '+(i+1)+'. '+list[s.words[i]],s.words[i]?'changed':'')).join(''))+legend('Замени две или три полоски · '+s.words.filter(Boolean).length+' из 3');
 case 2:return group('sky','<svg viewBox="0 0 100 100" aria-hidden="true">'+edges.map(e=>{const [a,b]=e.split('').map(i=>pts[i]);return '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" class="'+(drawn(s).includes(e)?'lit':'')+'"/>'}).join('')+'</svg>'+pts.map(([x,y],i)=>cell(i,'✦','Звезда '+(i+1)+(s.path.at(-1)===i?', здесь линия':''),s.path.at(-1)===i?'current':'','style="left:'+x+'%;top:'+y+'%"')).join(''))+legend('Зажжено линий · '+drawn(s).length+' из 8');
 case 3:return group('tune',s.tune.map((v,i)=>'<span class="'+(s.play.length>i?'lit':'')+'">'+(s.peek||i<s.play.length?glyph(bells[v],24)+'<small>'+symbols[bells[v]]+'</small>':'·')+'</span>').join(''))+group('chimes',bells.map((id,i)=>cell(i,glyph(id,30)+'<small>'+symbols[id]+'</small>',symbols[id],'',s.peek?'disabled':'')).join(''))+btn('peek',s.peek?'Закрыть узор и повторить':'Показать узор','qsmall');
 case 4:{
 const flow=water(s),ends=['50 0','100 50','50 100','0 50'];
 return group('canal',times(9,i=>{
 const [a,b]=ports(s,i);
 return cell(i,'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M'+ends[a]+' L50 50 '+ends[b]+'"/><path d="M'+ends[a]+' L50 50 '+ends[b]+'"/></svg>','Желоб '+(i+1)+'. '+[a,b].map(x=>['верх','право','низ','лево'][x]).join(' и ')+(flow.wet.includes(i)?', с водой':''),flow.wet.includes(i)?'wet':'')
 }))+legend('Вода в желобах · '+flow.wet.length+' из 9')}
 case 5:return directLoads(s);
 case 6:return group('pairs',s.deck.map((v,i)=>{
 const done=s.paired.includes(i),open=done||s.flip.includes(i);
 return cell(i,open?glyph(cards[v],34):'✦','Карточка '+(i+1)+(open?'. '+symbols[cards[v]]:''),done?'matched':open?'turned':'',done?'disabled':'')
 }).join(''))+legend('Найдено пар · '+s.paired.length/2+' из 4');
 case 7:return group('shelf',s.list.map((v,i)=>cell(i,glyph(pots[v],34)+'<i></i><small>'+symbols[pots[v]]+'</small>',symbols[pots[v]]+', место '+(i+1),s.sel===i?'selected':'')).join(''))+group('clues',['Солнце стоит у правого края.','Капля сразу слева от звезды.','Цветок сразу справа от звезды.'].map((t,i)=>'<div class="'+(sorted(s)[i]?'yes':'')+'">'+(sorted(s)[i]?'✓ ':'· ')+t+'</div>').join(''));
 case 8:return group('paint',s.pixels.map((v,i)=>cell(i,'','Пиксель '+(i+1)+', '+(v?inkNames[v]:'пустой'),'','style="background:'+inks[v]+'"')).join(''))+'<div class="stem"></div>'+group('inks',inks.map((c,i)=>btn('ink'+i,i?(s.color===i?'✓':''):'×','ink','style="background:'+c+'" aria-label="'+inkNames[i]+'" aria-pressed="'+(s.color===i)+'"')).join(''))+legend(inkNames[s.color]+' · Закрашено '+s.pixels.filter(Boolean).length+' из 49')
 }
}
function prize(n,s){
 return [
  ()=>s.path.at(-1)===4?'Ты вышла к воде. В отражении неба появилась стрелка компаса.':'Тропа вывела тебя на поляну. Под сосной блеснул компас.',
  ()=>phrase(s),
  ()=>'В окне звёздного дома зажёгся свет. Один луч опустился тебе на ладонь.',
  ()=>'Знаки вспыхнули в такт. На другом берегу кто-то помахал тебе в ответ.',
  ()=>'Вода пошла в обход. В тишине слышно, как с лопасти падает последняя капля.',
  ()=>{const a=s.pick.indexOf(3);return 'Одно дело точно подождёт до завтра — '+chores[a].toLowerCase()+'. В сумке свободно '+(5-loadSize(s))+' из 5.'},
  ()=>'Между двумя листами бумаги сохранился тонкий красный мак.',
  ()=>'Всем хватило места. У самой форточки развернулся новый лист.',
  ()=>practice?'Твой цветок распустился. Можешь добавить ещё несколько штрихов.':'Этот цветок украсит твоё письмо. Можно добавить ещё несколько штрихов.'
 ][n]()
}
function keepsake(){
 const found=i=>route.some(([p,k])=>p*3+k===i)&&puzzles[i]&&finished(i,puzzles[i]);
 return {picture:found(8)?bouquet(puzzles[8]):'',lines:[
 ...(found(0)?[puzzles[0].path.at(-1)===4?'В тот вечер для меня было важно выйти к воде.':'В тот вечер я выбрала тропу к лесной поляне.']:[]),
 ...(found(1)?['Мои слова на ветру',phrase(puzzles[1])]:[]),
 ...(found(5)?['До завтра подождёт вот что.',chores.filter((_,i)=>puzzles[5].pick[i]===3).join(' · ')]:[])
 ]}
}
function gallery(){
 practice=true;
 show('gallery',hint('Отдельная игра')+title('Все задания')+para('Выбери любое задание. Здесь можно пробовать сколько угодно раз. Сохранение твоего путешествия останется на месте.')+group('stacks',places.map((p,i)=>group('stack','<div class="thumb loc'+i+'"></div><h3>'+p.short+'</h3>'+p.items.map((o,k)=>{
 const n=i*3+k;return btn('demo'+n,ico(o.id,24)+activities[n][0]+(puzzles[n]&&finished(n,puzzles[n])?ico('tick',20):''),'option')
 }).join(''))).join(''))+btn('front','На главную','link'))
}
function challenge(){
 tipOpen=false;
 const n=taskNo(),[name,,rule]=activities[n];
 puzzles[n]??=fresh(n);
 show('challenge','<div class="brief">'+hint(places[place].items[item].spot)+title(name)+para(rule)+(practice?'':btn('tale',ico('book',18)+'История','link tale'))+'</div><div id="board"></div><div id="outcome" role="status"></div><div id="actions"></div>');
 paintTask()
}
function paintTask(focus=''){
 const n=taskNo(),s=puzzles[n],win=finished(n,s),o=places[place].items[item];
 $('#board').innerHTML=boardHTML(n,s);
 const label=practice?(n===8?'Все задания':'Следующее задание'):['Взять компас','Взять перо','Взять звезду','Взять колокольчик','Взять каплю','Взять камешек','Взять мак','Взять лист','Взять солнце'][n];
 const next=practice?(n===8?'arcade':'nextDemo'):'take';
 $('#actions').innerHTML=group('tools',
 btn('rewind','Отмена','tool',canUndo(n,s)?'aria-label="Отменить ход"':'aria-label="Отменить ход" disabled')+
 (win?btn('restart','Ещё раз','tool'):btn('clue',tipOpen?'Скрыть':'Подсказка','tool','aria-pressed="'+tipOpen+'"'))+
 btn('taskMenu','<svg width="24" height="12" viewBox="0 0 24 12" fill="currentColor" aria-hidden="true"><circle cx="4" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="20" cy="6" r="2"/></svg>','tool more','aria-label="Действия с заданием"'))+
 (win?btn(next,(practice?'':ico(o.id,20))+label,'primary advance'):btn(practice?'arcade':'skipTask',practice?'К заданиям':'Пропустить','passTask'));
 const help=assisted(n,s);
 $('#outcome').innerHTML=win?group('won',ico('tick',22)+esc(prize(n,s))):help||esc(s.msg||'');
 if(focus){
  const next=main.querySelector('[data-a="'+focus+'"]:not(:disabled)')||main.querySelector('#actions .primary');
  next?.focus({preventScroll:true})
 }
}
function activityAction(a,k,full){
 if(a==='arcade'){gallery();return}
 if(a==='front'){home();return}
 if(a==='demo'){place=Math.floor(k/3);item=k%3;challenge();return}
 if(a==='challenge'){challenge();return}
 if(view!=='challenge')return;
 const n=taskNo(),s=puzzles[n],before=plain(s);
 switch(a){
 case 'cell':
  if(n===1)return selectStrip(k);
  playMove(n,s,k);break;
 case 'phrase':modal.close();s.words[Math.floor(k/10)]=k%10;full='cell'+Math.floor(k/10);break;
 case 'duty':s.pick[Math.floor(k/4)]=k%4;break;
 case 'ink':s.color=k;break;
 case 'clue':s.msg='';tipOpen=!tipOpen;break;
 case 'peek':s.peek=!s.peek;s.msg='';break;
 case 'rewind':undoMove(n,s);break;
 case 'restart':modal.close();puzzles[n]=fresh(n);tipOpen=false;break;
 case 'nextDemo':place=Math.floor((n+1)/3);item=(n+1)%3;challenge();return;
 case 'tale':return popup(places[place].items[item].spot,para(places[place].items[item].tale)+btn('close','К заданию'));
 case 'taskMenu':return popup(activities[n][0],para(activities[n][3])+btn('close','Продолжить')+btn('restart','Начать задание заново','link')+btn(practice?'arcade':'explore',practice?'Все задания':'Выбрать другой предмет','link'));
 case 'skipTask':take();return;
 default:return
 }
 if(!['ink','rewind','clue'].includes(a))record(n,before);
 paintTask(full)
}
