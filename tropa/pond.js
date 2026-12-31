// Bits 0–8 run from the top left to the bottom right of the pond.
const strokes=[
 ['столбик', [1,4,7]], ['диагональ вверх',[2,4,6]], ['крестик',[1,3,4,5,7]],
 ['уголок вниз',[3,4,5,7]], ['луч вверх',[1,4]], ['ряд',[3,4,5]],
 ['лепестки',[0,2,4,6,8]], ['диагональ вниз',[0,4,8]], ['луч вправо',[4,5]]
];
function stamp(tool,at){
 let bits=0;
 for(const v of strokes[tool][1]){
  const x=at%3+v%3-1,y=Math.floor(at/3)+Math.floor(v/3)-1;
  if(x>=0&&x<3&&y>=0&&y<3)bits|=1<<(y*3+x)
 }
 return bits
}
const countOn=m=>m===0?0:1+countOn(m&(m-1));
function solve(tools){
 const paths=Array(512),queue=[0]; paths[0]=[];
 const moves=tools.flatMap(tool=>Array.from({length:9},(_,at)=>({tool,at,mask:stamp(tool,at)})));
 for(const current of queue){
  for(const move of moves){
   const next=current^move.mask;
   if(paths[next])continue;
   paths[next]=paths[current].concat(move);
   queue.push(next)
  }
 }
 return paths
}
function design(tools){
 const paths=solve(tools),partial=tools.length===1?[]:tools.map(t=>solve(tools.filter(k=>k!==t)));
 const target=1+tools.length;
 let best=-Infinity,mask=0;
 paths.forEach((path,bits)=>{
  const depth=path.length;
  if(depth<2 || depth>target || countOn(bits)<3 || new Set(path.map(m=>m.tool)).size!==tools.length)return;
  const bonus=partial.filter(x=>!x[bits]||x[bits].length>depth).length;
  const quality=bonus*100+depth*18+countOn(bits)*2+path.filter(m=>countOn(m.mask)>1).length+Math.sin(bits*tools.at(-1)+bits);
  if(quality>best){best=quality;mask=bits}
 });
 return {paths,mask}
}
const pools=new Map();
const verses=[
 'Стрелка компаса повернулась к узкой тропке в траве. Сегодня я сама решу, куда она ведёт.',
 'Я пустила перо по воде. Ветер, который весь день торопил меня, понёс его так бережно, что я невольно замедлила шаг.',
 'Я зачерпнула звезду ладонью. Стоило разжать пальцы, и она снова оказалась на небе. Ещё успею.',
 'Я позвонила у самой воды. С другого берега ответили сразу, словно давно ждали, когда я позову.',
 'В последней капле отразилось целое небо. Мельница уже спала, и я тоже разрешила себе отдохнуть.',
 'Я положила камешек на берег. Как непривычно было идти дальше с пустой ладонью.',
 'Мак коснулся воды. На мгновение весь пруд стал алым. Хочу почаще замечать, от чего у меня так загораются глаза.',
 'Лист доплыл до коряги, чуть повернулся и двинулся дальше. Я тоже могу поискать другой путь.',
 'У меня на ладони взошло маленькое солнце. Я прикрыла его пальцами от ветра и понесла домой.'
];
let ripples={},level=0,showWay=false;
const gifts=()=>route.map(([p,k])=>p*3+k);
const locationKey=i=>gifts().slice(0,i+1).join('-');
const pondDone=i=>i<route.length&&ripples[locationKey(i)]?.mask===0;
const seals=()=>gifts().filter((_,i)=>pondDone(i)).length;
const pondLines=()=>gifts().filter((_,i)=>pondDone(i)).map(n=>verses[n]);
function printStroke(n,size=29){
 return '<svg class="stroke" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 30 30">'+times(9,i=>'<circle cx="'+(5+i%3*10)+'" cy="'+(5+Math.floor(i/3)*10)+'" r="'+(i===4?4.7:3.5)+'" fill="currentColor" opacity="'+(strokes[n][1].includes(i)?1:.18)+'"/>')+'</svg>'
}
function pondPin(){
 return btn('pond','<span>'+ico('moon',20)+'</span>','pin crescent'+(route.length?' ready':''),'style="left:75%;top:82%" aria-label="Лунный пруд на карте"')
}
function pondLink(){
 const sub=!route.length?'Тропа откроется с первой находкой':seals()===3?'Все три отражения собраны':seals()===route.length?'Все доступные узоры собраны':'Зажги кувшинки · '+seals()+' из 3';
 return btn('pond',ico('moon',26)+'<span><b>Лунный пруд</b><small>'+sub+'</small></span>','pondDoor')
}
function refreshWater(){
 document.querySelectorAll('main .pondDoor').forEach(el=>el.outerHTML=pondLink())
}
function openPond(i){
 if(!route.length){
  popup('Лунный пруд','<div class="nightPool closedPool">'+ico('moon',52)+'</div>'+para('Кот остановился у воды. На камне осталась вмятина, будто сюда клали что-то из дорожной сумки.')+para('Забери любую находку на одной из троп. Вернись к полумесяцу на карте, чтобы зажечь кувшинки и выставить первый диск замка.')+btn('close','Вернуться'));
  return
 }
 const next=gifts().findIndex((_,j)=>!pondDone(j));
 level=i??(next<0?route.length-1:next);
 showWay=false;
 const id=locationKey(level);
 if(!pools.has(id))pools.set(id,design(gifts().slice(0,level+1)));
 const game=pools.get(id),s=ripples[id];
 if(!s||!Number.isInteger(s.mask)||!game.paths[s.mask]||!Array.isArray(s.undo)||!Number.isInteger(s.tool)||s.tool<0||s.tool>level){
  ripples[id]={mask:game.mask,tool:level,undo:[]}
 }
 popup('Лунный пруд','<div id="pondGame"></div>');
 renderPond();
}
const lily='<svg aria-hidden="true" viewBox="0 0 80 74"><ellipse cx="40" cy="40" rx="38" ry="30" fill="none" stroke="#99cbc3" opacity=".28"/><path d="M37 37 22 17C35 7 61 10 69 29S61 62 42 65C10 67 0 37 16 22Z" fill="var(--pad)" stroke="#0f2722" stroke-width="2"/><path d="M38 37 37 16M38 37 57 20M38 37 66 40M38 37 54 56M38 37 29 59M38 37 12 38" stroke="#afcb91" opacity=".55"/><g class="lilyFlower" transform="translate(39 37)">'+times(8,i=>'<path transform="rotate('+45*i+')" d="M0 3Q-14-10 0-23Q13-10 0 3" fill="'+(i%2?'#fff3c9':'#ffce94')+'" stroke="#8c512e" stroke-width="1.25"/>')+'<circle r="6" fill="#ec863e" stroke="#94522d" stroke-width="1.5"/></g></svg>';
function renderPond(focus){
 const box=$('#pondGame'),nums=gifts().slice(0,level+1),id=locationKey(level),s=ripples[id],n=nums[s.tool],game=pools.get(id),hint=game.paths[s.mask][0];
 const nav='<div class="poolSteps" role="group" aria-label="Узоры пруда">'+times(3,i=>btn('poolStage'+i,(pondDone(i)?ico('tick',16):'')+'Узор '+(i+1),'stage','aria-pressed="'+(i===level)+'" '+(i>=route.length?'disabled':'')))+'</div>';
 if(pondDone(level)){
  const next=gifts().findIndex((_,j)=>!pondDone(j));
  box.innerHTML=nav+'<div class="nightPool prizePool">'+times(3,i=>'<span class="lit">'+lily+'</span>')+'</div><h3 tabindex="-1">Узор ожил</h3>'+para(verses[nums[level]])+
   '<p class="poolReward">'+ico('moon',19)+'<span>Диск № '+(level+1)+' на двери выставлен. Эта строка войдёт в письмо.</span></p>'+
   (next>=0?btn('poolStage'+next,'К узору '+(next+1)):'')+btn('close',view==='lock'?'К двери':'Вернуться в лес',next>=0?'link':'primary');
  box.querySelector('h3').focus({preventScroll:true});modal.scrollTop=0;return
 }
 const guided=showWay&&hint;
 const clue=guided?'Выбери «'+places[Math.floor(hint.tool/3)].items[hint.tool%3].name+'» и коснись кувшинки № '+(hint.at+1)+'.':'Светятся '+(9-countOn(s.mask))+' из 9 · Ходов '+s.undo.length;
 box.innerHTML=nav+'<p class="poolIntro">Зажги все кувшинки. Касание меняет свет по узору находки. Светлые погаснут, тёмные зажгутся.</p>'+
 '<div class="poolTools">'+nums.map((t,i)=>btn('poolTool'+i,printStroke(t)+'<span>'+chosen()[i].name+'</span>','poolTool item'+t+(guided&&hint.tool===t?' toolHint':''),'aria-label="'+chosen()[i].name+', '+strokes[t][0]+'" aria-pressed="'+(i===s.tool)+'"')).join('')+'</div>'+
 '<div class="nightPool pondBoard" role="group" aria-label="Кувшинки">'+times(9,i=>{
  const lit=!(s.mask&(1<<i));
  return btn('pad'+i,lily+(guided&&hint.at===i&&hint.tool===n?'<b>'+(i+1)+'</b>':''),'lilyPad'+(lit?' lit':''),'aria-label="Кувшинка '+(i+1)+(lit?', светится':', темна')+'" aria-pressed="'+lit+'"')
 })+'</div><div class="poolStatus" role="status">'+clue+'</div><div class="poolFooter">'+btn('poolUndo','Отмена','',s.undo.length?'':'disabled')+btn('poolHint',showWay?'Скрыть':'Подсказка','','aria-pressed="'+showWay+'"')+btn('poolReset','Сначала','',s.undo.length?'':'disabled')+'</div>';
 const pads=[...box.querySelectorAll('.lilyPad')];
 function preview(i){const bits=i<0?0:stamp(n,i);pads.forEach((pad,v)=>pad.classList.toggle('affected',!!(bits&(1<<v))))}
 pads.forEach((el,i)=>{
  el.onpointerenter=e=>{if(e.pointerType==='mouse')preview(i)};
  el.onpointerleave=el.onblur=()=>preview(-1);
  el.onfocus=()=>preview(i)
 });
 if(focus)box.querySelector('[data-a="'+focus+'"]:enabled')?.focus({preventScroll:true})
}
function pondAction(a,j,keyboard){
 if(a==='pond'){openPond();return}
 if(!$('#pondGame')||!modal.open)return;
 if(a==='poolStage'){if(j<route.length)openPond(j);return}
 const id=locationKey(level),s=ripples[id];
 if(!s||!s.mask)return;
 switch(a){
  case 'poolTool':s.tool=j;break;
  case 'poolHint':showWay=!showWay;break;
  case 'poolUndo':if(s.undo.length)s.mask=s.undo.pop();break;
  case 'poolReset':s.mask=pools.get(id).mask;s.undo=[];break;
  case 'pad':
   s.undo.push(s.mask);s.mask^=stamp(gifts()[s.tool],j);
   if(!s.mask){
    if(wheels.length===3){wheels[level]=route[level][1];if(view==='lock'){paintWheels();$('.feedback').textContent=''}}
    refreshWater();if(view==='letter')letter()
   }
   break;
  default:return
 }
 renderPond(keyboard?a+(['pad','poolTool'].includes(a)?j:''):null)
}
