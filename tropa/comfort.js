let drafts={},historyByTask={},auto=false,pen=null;
function resetTools(){ripples={};pools.clear();drafts={};historyByTask={};pen=null;auto=false}
function storeRun(){
 if(practice||view==='home'||view==='gallery')return false;
 track();
 try{localStorage.setItem(key,JSON.stringify({route,place,item,seen,notes,view,wheels,personal,slot,deep,puzzles,drafts,auto,historyByTask,ripples}));return true}
 catch{auto=false;return false}
}
function maybeSave(){
 if(auto&&!practice&&view!=='home'&&!storeRun())saveFailure()
}
function saveFailure(){popup('Сохранение недоступно',para('Браузер не смог записать прогресс. Путь открыт до обновления страницы. В меню можно попробовать сохранить ещё раз.')+btn('close','Продолжить'))}
function pauseGame(){
 popup('Меню',group('pauseInfo',ico('map',22)+(deep?'Весь путь':'Короткий путь')+' · Находки '+route.length+' из 3')+
 btn('close','Вернуться в игру')+btn('save','Сохранить сейчас','option pauseBtn')+btn('toggleAuto','Автосохранение <b>'+(auto?'Включено':'Выключено')+'</b>','option pauseBtn','role="switch" aria-checked="'+auto+'"')+
 '<small>Сохранение включает личные заметки. Их сможет прочесть любой, кто пользуется этим профилем браузера.</small>'+
 btn('saveExit','Сохранить и выйти','option pauseBtn')+styleButton()+btn('info','Об игре','link')+btn('exit','Завершить путь','link'))
}
function getBar(frame){
 if(frame==='home')return '<div class="brand">'+logo+'<span>Лесная история</span></div><nav>'+btn('info',ico('book',21)+'Об игре','control')+'</nav>';
 if(frame==='gallery')return btn('front','На главную','control')+'<span class="stripTitle">Все задания</span>';
 if(practice)return btn('arcade','К заданиям','control')+'<span class="stripTitle">'+places[place].short+' · '+(item+1)+' из 3</span>';
 const here=['explore','challenge','note','meet','reflect','inspect'].includes(frame);
 const count=route.length-(['note','meet','reflect'].includes(frame)?1:0);
 const caption=here?places[place].short:frame==='fork'?'Развилка':frame==='letter'?'Письмо':frame==='prologue'?'Карта':'Дом';
 const label=frame==='prologue'||(frame==='fork'&&!route.length&&!deep)?'Выйти':frame==='explore'?'К карте':'Назад';
 return btn('previous',label,'control prev')+
 '<div class="journey"><span>'+caption+'</span><div class="lineSteps" aria-hidden="true">'+[0,1,2].map(j=>'<i class="'+(j<count?'passed':j===count?'present':'')+'"></i>').join('')+'</div></div>'+
 '<nav>'+btn('bag',ico('bag',21)+'<span>Сумка</span> '+route.length+'/3','control','aria-label="Сумка, собрано '+route.length+' из 3"')+btn('menu',ico('menu',23),'control menu','aria-label="Меню"')+'</nav>'
}
function toDraft(){track();drafts[taskNo()]=notes.pop();route.pop()}
function previous(){
 track();
 if(practice)return view==='gallery'?home():gallery();
 switch(view){
 case 'fork':case 'lock':
  if(!route.length)return deep?prologue():confirmExit();
  [place,item]=route.at(-1);
  if(deep)return deep.answers[place]>=0?reflect():meet();
  return note();
 case 'prologue':return confirmExit();
 case 'explore':return fork();
 case 'challenge':case 'inspect':return explore();
 case 'note':toDraft();return challenge();
 case 'meet':return note();
 case 'reflect':return meet();
 case 'remember':return lock();
 case 'plan':return deep?remember():lock();
 case 'letter':return plan()
 }
}
const histories=n=>historyByTask[n]??=[];
function plain(s){const {msg,...state}=s;return JSON.stringify(state)}
function record(n,before){
 if(before===plain(puzzles[n]))return;
 const stack=histories(n);
 stack.push(before);if(stack.length>64)stack.shift()
}
function undoMove(n,s){
 const stack=histories(n);
 if(stack.length){const prior=JSON.parse(stack.pop());if(n===8)prior.color=s.color;puzzles[n]=prior}
 else if(n===0&&s.path.length>1||n===2&&s.path.length){s.path.pop();s.msg=''}
 else if(n===3&&s.play.length){s.play.pop();s.msg=''}
}
const canUndo=(n,s)=>!!(histories(n).length||(n===0&&s.path.length>1)||(n===2&&s.path.length)||(n===3&&s.play.length));
function starRoute(path){
 if(path.length===9)return path;
 const v=path.at(-1),used=drawn({path});
 for(const w of [3,0,1,2,4]){
  const e=edge(v,w);
  if(v!==undefined&&(!edges.includes(e)||used.includes(e)))continue;
  const r=starRoute([...path,w]);if(r)return r
 }
}
function walkTo(s){
 const hasStar=s.path.includes(13),queue=[[s.path.at(-1)]],visited=new Set();
 while(queue.length){
  const chain=queue.shift(),from=chain.at(-1);
  if(hasStar?[4,24].includes(from):from===13)return chain[1];
  if(visited.has(from))continue;
  visited.add(from);
  for(const i of [from+1,from+5,from-1,from-5]){
   if(i>=0&&i<25&&nearby(from,i)&&!obstacles.includes(i)&&(hasStar||![4,24].includes(i)))queue.push([...chain,i])
  }
 }
}
function guidance(n,s){
 switch(n){
 case 0:return [walkTo(s),s.path.includes(13)?'Теперь можно идти к капле или к листу.':'Коснись подсвеченной клетки на пути к звезде.'];
 case 1:return [s.words.indexOf(0),'Выбери другую фразу на подсвеченной полоске.'];
 case 2:{
 const sol=starRoute(s.path);
 if(!sol)return ['rewind','Отсюда уже не провести все линии. Отмени ход.'];
 return [sol[s.path.length],s.path.length?'Продолжай с подсвеченной звезды.':'Начни с нижней левой звезды.']}
 case 3:return s.peek?['peek','Закрой узор. Подсветка подскажет следующий знак.']:[s.tune[s.play.length],'Сейчас нужен знак «'+symbols[bells[s.tune[s.play.length]]]+'».'];
 case 4:{
 const i=[0,1,2,5,4,3,6,7,8].find(k=>s.dirs[k]%(pipes.includes(k)?2:4)!==[1,1,2,1,1,3,0,1,1][k]);
 return [i,'Поворачивай подсвеченный желоб, пока вода не пройдёт дальше.']}
 case 5:{
 const goal=[1,3,2,1],i=s.pick.findIndex((v,k)=>v!==goal[k]);
 return ['duty'+(4*i+goal[i]),'Для дела «'+chores[i]+'» подойдёт «'+how[goal[i]]+'».']}
 case 6:{
 const i=s.flip.length===1?s.deck.findIndex((v,j)=>v===s.deck[s.flip[0]]&&j!==s.flip[0]):s.deck.findIndex((v,j)=>!s.paired.includes(j));
 return [i,s.flip.length===1?'Здесь вторая карточка из пары.':'Открой подсвеченную карточку.']}
 case 7:{
 const target=s.list.findIndex((v,i)=>i!==v);
 if(s.sel<0)return [s.list.indexOf(target),'Найди горшок «'+symbols[pots[target]]+'».'];
 return [s.list[s.sel],'Поставь выбранный горшок на место № '+(s.list[s.sel]+1)+'.']}
 case 8:return !s.color?['ink1','Выбери цвет вместо ластика.']:[[24,16,22,10,17,31].find(i=>!s.pixels[i]),'Можно начать здесь. Две половинки цветка рисуются одновременно.']
 }
}
function assisted(n,s){
 if(!tipOpen||finished(n,s))return '';
 const [key,text]=guidance(n,s);
 const id=typeof key==='number'?'cell'+key:key;
 main.querySelector('[data-a="'+id+'"]')?.classList?.add('suggested');
 return text
}
function directLoads(s){
 const used=loadSize(s);
 return group('chores',chores.map((name,i)=>group('chore','<b>'+name+'</b>'+group('picks',[1,2,3].map(d=>btn('duty'+(4*i+d),how[d]+' <b>'+(d===1?weights[i]:d===2?Math.ceil(weights[i]/2):0)+'</b>','pick','aria-label="'+name+' · '+how[d]+'" aria-pressed="'+(s.pick[i]===d)+'"')).join('')))).join(''))+
 legend('Вес '+used+' из 5 · '+(used>5?'Сними лишний вес':s.pick.includes(0)?'Распредели все дела':[1,2,3].some(d=>!s.pick.includes(d))?'Используй все три варианта':'Можно идти'))
}
function selectStrip(i){
 const s=puzzles[1];
 popup('Полоска '+(i+1),group('choices',options[i].map((t,j)=>btn('phrase'+(i*10+j),t+(s.words[i]===j?ico('tick',20):''),'option')).join('')))
}
function drawStroke(e){
 if(!pen||pen.id!==e.pointerId||view!=='challenge'||taskNo()!==8)return;
 const box=pen.box;
 const x=Math.floor(7*(e.clientX-box.left)/box.width),y=Math.floor(7*(e.clientY-box.top)/box.height);
 if(x<0||y<0||x>6||y>6){pen.prev=null;return}
 const [x0,y0]=pen.prev||[x,y],count=Math.max(1,Math.abs(x0-x),Math.abs(y0-y));
 const s=puzzles[8];
 for(let i=1;i<=count;i++){
  const p=Math.round(y0+(y-y0)*i/count)*7+Math.round(x0+(x-x0)*i/count);
  playMove(8,s,p)
 }
 pen.prev=[x,y];
 main.querySelectorAll('.paint button').forEach((el,i)=>el.style.background=inks[s.pixels[i]])
}
function endStroke(e){
 if(!pen||pen.id!==e.pointerId)return;
 record(8,pen.before);pen=null;paintTask();maybeSave()
}
document.addEventListener('pointerdown',e=>{
 if(view!=='challenge'||taskNo()!==8||pen||e.button!==0||!e.target.closest('.paint .tile'))return;
 const grid=main.querySelector('.paint');
 if(!grid.setPointerCapture)return;
 grid.setPointerCapture(e.pointerId);
 pen={id:e.pointerId,box:grid.getBoundingClientRect(),before:plain(puzzles[8])};
 e.preventDefault();drawStroke(e)
});
document.addEventListener('pointermove',drawStroke);
document.addEventListener('pointerup',endStroke);
document.addEventListener('pointercancel',endStroke);

document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||/^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)||e.altKey||pen)return;
 if(e.key==='Escape'){if(view!=='home'){e.preventDefault();previous();maybeSave()}return}
 if(view!=='challenge')return;
 const n=taskNo(),dirs={ArrowRight:1,ArrowLeft:-1,ArrowDown:5,ArrowUp:-5};
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();activityAction('rewind',0,'rewind');maybeSave();return
 }
 if(n===0&&dirs[e.key]){
  e.preventDefault();
  const here=puzzles[n].path.at(-1),k=here+dirs[e.key];
  if(k>=0&&k<25&&nearby(here,k)){activityAction('cell',k,'cell'+k);maybeSave()}
  return
 }
 const tile=e.target.closest('.tile');
 if(!tile||!dirs[e.key])return;
 const list=[...main.querySelectorAll('.tile')],w=[5,1,0,4,3,0,4,4,7][n];
 if(!w)return;
 const shift=dirs[e.key],d=Math.abs(shift)===5?Math.sign(shift)*w:shift;
 e.preventDefault();
 for(let i=list.indexOf(tile)+d;i>=0&&i<list.length;i+=d)if(!list[i].disabled){list[i].focus();break}
});
