art.moon='<path d="M21 3A13 13 0 1 0 29 20 12 12 0 0 1 21 3ZM6 3v6M3 6h6"/>';
const spots=[[[71,32],[51,11],[37,72]],[[51,43],[75,63],[37,85]],[[18,82],[78,40],[52,26]]];
const sprig='<svg class="vine" viewBox="0 0 94 32" width="94" height="32" aria-hidden="true"><g stroke="#493621" stroke-width="1.45" stroke-linejoin="round"><path d="M92 16Q57 9 37 19T3 16M39 18Q30 19 24 11M52 14l13 6" fill="none"/><path fill="#92985c" d="M68 13q4-11 13-9-2 9-13 9ZM60 16q17 0 18 11-10-1-18-11ZM45 15Q29 15 30 3q11 1 15 12ZM35 20q-6 10-17 9 5-9 17-9ZM19 21Q8 23 5 15q10-2 14 6Z"/><g fill="#c97750" transform="translate(21,9)"><path d="M0-3C5-11 9-3 5 0Q12 6 3 6Q1 13-3 6Q-10 8-7 0Q-8-7 0-3Z"/><circle r="2.5" cy="1" fill="#ffda86"/></g></g></svg>';
const rule=(s='✦')=>'<div class="rule">'+sprig+'<span>'+s+'</span>'+sprig+'</div>';
const mapPic='<div class="illustration loc3 atlas"></div>';
const tab=(id,text,k)=>btn(id,ico(k,20)+'<span>'+text+'</span>','tab');
function tabs(){return '<nav class="tabs" aria-label="Закладки">'+tab('atlas','Карта','map')+tab('arcade','Задания','star')+tab('info','Об игре','book')+'</nav>'}
function cover(){
 const save=safeStorage();
 return '<div class="leafA">'+rule('Лесная история')+'<h1>Тропа <em>к себе</em></h1>'+btn('atlas',mapPic,'snapshot','aria-label="Рассмотреть карту леса"')+
 '<p>В доме за лесом тебя ждёт письмо. Чтобы открыть дверь, найди три знака.</p></div>'+
 '<div class="leafB">'+rule('✦')+'<h2>'+(save?'Твой дневник':'Выбери путь')+'</h2>'+
 (save?'<div class="saved">'+ico('book',45)+para('Твоя закладка на месте. Можно вернуться туда, где ты остановилась.')+'</div>'+btn('load','Продолжить путь','primary')+btn('new','Начать заново','link'):
 '<div class="paths" role="group" aria-label="Длина пути">'+[['Весь путь','20–30 минут','Встречи, выборы и личные записи','flower'],['Короткий путь','10–15 минут','Три находки и тайна замка','leaf']].map(([t,time,sub,id],i)=>btn('pickPath'+i,'<span class="badge">'+ico(id,29)+'</span><span><b>'+t+'</b><small>'+time+'</small><span class="extra">'+sub+'</span></span><i></i>','pathPick','aria-pressed="'+(!i)+'"')).join('')+'</div>'+btn('long',ico('feather',24)+'Начать путь','primary','id="beginPath"'))+
 '</div>'
}
function atlas(index=-1){
 const p=places[index];
 const pic=index<0?mapPic.replace('></div>','>'+places.map((o,i)=>btn('tour'+i,'<span>'+(i+1)+'</span>','pin','style="left:'+ [19,80,22][i]+'%;top:'+ [19,54,70][i]+'%" aria-label="'+o.title+'"')).join('')+pondPin()+'</div>'):'<div class="illustration loc'+index+'"></div>';
 popup(p?p.title:'Карта леса',pic+(p?para(p.scene)+btn('atlas','К карте','option'): '<div class="choices">'+places.map((o,i)=>btn('tour'+i,'<i>'+(i+1)+'</i>'+o.title+ico(o.symbol),'option')).join('')+'</div>')+btn('close','Закрыть карту','link'))
}
function styleButton(){
 return '<details class="settings"><summary>Оформление и свет</summary><div class="choices">'+['Дневник','Пиксельные сцены','Акварельные сцены'].map((l,i)=>btn('art'+i,l,'option','aria-pressed="'+(document.documentElement.dataset.look===['journal','pixel','book'][i])+'"')).join('')+btn('still','Живой свет','option pauseBtn','role="switch" aria-checked="'+!quiet()+'"')+'</div></details>'
}
const getPref=(s)=>{try{return localStorage.getItem('tropa-diary-'+s)}catch{return null}};
function pref(k,v){document.documentElement.dataset[k]=v;try{localStorage.setItem('tropa-diary-'+k,v)}catch{}}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function quiet(){return document.documentElement.dataset.light==='still'||reduced.matches}
function changeArt(i){
 pref('look',['journal','pixel','book'][i]);
 document.querySelectorAll('.settings [data-a^=art]').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
}
function lightLabel(){return ico(quiet()?'sun':'star',21)+(quiet()?'Спокойный свет':'Живой свет')}
function toggleLamp(){
 pref('light',quiet()?'live':'still');
 document.querySelectorAll('[data-a=still]').forEach(b=>{b.setAttribute('aria-checked',!quiet());b.innerHTML=lightLabel()})
}
function openJournal(frame,photo,content){
 if(frame==='home'){
  main.classList.remove('spread');
  head.innerHTML=btn('still',lightLabel(),'control lamp','aria-label="Живой свет" role="switch" aria-checked="'+(!quiet())+'"');
  head.insertAdjacentHTML("beforeend",'<a class="control catalogue" href="../#games">К играм</a>');
  head.insertAdjacentHTML("beforeend",'<button class="control enterNight">'+ico("moon",20)+'Ночная запись</button>');
  main.innerHTML='<section class="spread">'+tabs()+content+'</section>';
  return
 }
 const spread=frame!=='letter'&&frame!=='gallery'&&frame!=='challenge';
 let leftTitle='';
 if(frame==='fork'){
  photo='<aside>'+mapPic.replace('></div>','>'+places.map((o,i)=>btn('road'+i,'<span>'+(rem().includes(i)?i+1:ico('tick',20))+'</span>','pin','style="left:'+ [19,80,22][i]+'%;top:'+ [19,54,70][i]+'%" aria-label="'+o.title+' на карте" '+(rem().includes(i)?'':'disabled'))).join('')+pondPin()+'</div></aside>');
  leftTitle='Карта леса'
 }else if(['meet','reflect'].includes(frame))leftTitle=stories[place].who;
 else if(frame==='prologue')leftTitle='Дом за лесом';
 else if(['plan','remember','lock'].includes(frame))leftTitle=frame==='lock'?'Дом на опушке':'Твоя история';
 else if(spread)leftTitle=places[place].title;
 if(frame==='gallery')head.innerHTML=btn('front',ico('book',22)+'К дневнику','control')+'<span class="stripTitle">9 заданий</span>';
 main.classList.toggle('spread',spread);
 if(spread)photo=photo.replace('><div class="illustration','>'+rule('✦')+'<h3>'+leftTitle+'</h3><div class="illustration');
 main.innerHTML=photo+'<section>'+content+'</section>';
 if(spread){
  const aside=main.querySelector('aside'),section=main.querySelector('section');
  if(['explore','fork','meet','prologue','lock','reflect','plan','remember'].includes(frame)){
   const p=section.querySelector(':scope>p');
   if(p){p.classList.add('storyCopy');aside.append(p)}
  }
  aside.insertAdjacentHTML('beforeend',rule());
  if(frame==='fork'){
   aside.querySelector('.illustration').insertAdjacentHTML('afterend',pondLink());
   const bar='<div class="progress"><div><span>Найдено знаков</span><b>'+route.length+' из 3</b></div><progress max="3" value="'+route.length+'" aria-label="Найдено знаков"></progress></div>';section.querySelector('h2').insertAdjacentHTML('afterend',bar)
  }
 }
}
let lastLight=0;
document.addEventListener('pointermove',e=>{
 if(quiet()||Date.now()-lastLight<27)return;
 lastLight=Date.now();const doc=document.documentElement;
 doc.style.setProperty('--gx',Math.min(96,Math.max(4,100*e.clientX/innerWidth))+'%');
 doc.style.setProperty('--gy',100*e.clientY/innerHeight+'%')
},{passive:true});
document.documentElement.dataset.look=getPref('look')||'journal';
document.documentElement.dataset.light=getPref('light')||'live';
home()

// Navigation stays in the Mini App. Never send text, game state or player IDs to the parent.
if(window.parent!==window){
 const signal=event=>window.parent.postMessage('iris-tropa:'+event,location.origin);
 document.addEventListener('click',e=>{
  if(!e.target.closest('.catalogue')||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();signal('exit')
 });
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==window.parent||e.data!=='iris-tropa:back'||pen)return;
  const dialog=document.querySelector('dialog[open]');
  if(dialog){dialog.close();return}
  if(view==='home'){signal('exit');return}
  previous();maybeSave()
 });
 signal('ready')
}
