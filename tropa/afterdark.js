(()=>{
 const q=(s,p=document)=>p.querySelector(s);
 const descriptions=['О чём тебе хочется попросить?','Где ты можешь никуда не спешить?','Что тебе стоит оставить до утра?'];
 async function enter(){
  if(q('#hotel'))return;
  const dialog=document.createElement('dialog');dialog.id='hotel';dialog.setAttribute('aria-label','Ночная запись');
  dialog.innerHTML='<div class="movie"><div class="nightKeys">'+[1,2,3].map(i=>'<button aria-label="Окно '+i+'" class="windowKey" disabled>'+i+'</button>').join('')+'</div><div class="movieBar"><button class="control goBack">К дневнику</button><div>Лесной отель <span>23:17</span></div></div><div class="message"><h2>Ночная запись</h2><p aria-live="polite">Включаем рекордер…</p><div class="nightTools"><button class="playTape" disabled>Смотреть сигнал</button><button class="lantern" aria-pressed="false">Подсказка</button></div></div></div>';
  document.body.append(dialog);dialog.showModal();
  const host=q('.movie'),p=q('.message p'),title=q('.message h2'),keys=[...dialog.querySelectorAll('.windowKey')],play=q('.playTape'),help=q('.lantern');
  let scene,bag=[],phase='intro',index=0,serial=0,stopped=false,hinted=false,delay;
  const reset=()=>{bag=[0,1,2];for(let i=2;i>=1;i--){let j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}bag.push(bag[1])};
  reset();
  q('.goBack').onclick=()=>dialog.close();
  dialog.onclose=()=>{stopped=true;clearTimeout(delay);serial++;scene?.dispose();dialog.remove()};
  function light(n,display){
   keys.forEach((b,i)=>b.classList.toggle('shine',i===n));
   scene?.signal(n,display)
  }
  function showHints(){
   help.setAttribute('aria-pressed',String(hinted));help.textContent=hinted?'Скрыть':'Подсказка';
   keys.forEach((b,i)=>b.classList.toggle('next',hinted&&phase==='echo'&&i===bag[index]))
  }
  function guide(){
   p.textContent='Повтори сигнал, нажимая на окна. '+index+' из 4.'+(hinted?' Порядок — '+bag.map(x=>x+1).join(' · '):'')
  }
  function begin(){
   const token=++serial;
   clearTimeout(delay);index=0;phase='watch';showHints();play.disabled=true;help.disabled=true;keys.forEach(b=>b.disabled=true);
   title.textContent='Запомни окна';play.textContent='Повторить сигнал';
   function step(i){
    if(stopped||serial!==token)return;
    if(i===4){
     phase='echo';guide();title.textContent='Твой ход';keys.forEach(b=>b.disabled=false);showHints();play.disabled=false;help.disabled=false;return
    }
    const n=bag[i];light(n,'PLAY   '+(i+1)+' / 4');p.textContent='Вспышка '+(i+1)+' из 4. Окно '+(n+1)+'.';
    delay=setTimeout(()=>{light(-1,'...');delay=setTimeout(()=>step(i+1),320)},1050)
   }
   step(0)
  }
  function pick(i){
   if(phase!=='echo')return;
   clearTimeout(delay);scene?.focus(i);light(i,'ECHO    0'+(i+1));
   if(i!==bag[index]){
    p.textContent='Сейчас другое окно. Попробуй ещё раз с того же места.';light(-1,'RETRY');return
   }
   index++;showHints();
   if(index===4){
    phase='won';keys.forEach(b=>b.disabled=true);title.textContent='Запись восстановлена';
    p.textContent='На дисплее проступает строка. «'+descriptions[bag[0]]+'»';
    light(1,'END   23:18');play.textContent='Вернуться к книге';help.textContent='Ещё раз';help.setAttribute('aria-pressed','false');
   }else{guide();delay=setTimeout(()=>light(-1,'ECHO   '+index+'/4'),330)}
  }
  play.onclick=()=>phase==='won'?dialog.close():begin();
  help.onclick=()=>{if(phase==='won'){reset();hinted=false;begin()}else{hinted=!hinted;showHints();if(phase==='echo')guide();else p.textContent=hinted?'Запусти сигнал, затем нажимай подсвеченные окна по очереди.':'Четыре вспышки в трёх окнах. Запомни их порядок и повтори.'}};
  keys.forEach((b,i)=>{b.onclick=()=>pick(i);b.onfocus=()=>scene?.focus(i)});
  dialog.addEventListener('keydown',e=>{if(['1','2','3'].includes(e.key)&&!e.repeat)pick(+e.key-1)});
  try{
   const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance'});if(!context)throw new Error('WebGL 2');
   const m=await import('./night.js');if(stopped)return;
   scene=m.courtyard(host,quiet(),canvas,context);
  }catch(err){
   if(err.message!=='WebGL 2')console.warn('Переключение на графический режим',err);host.classList.add('stillScene');host.querySelector('canvas')?.remove();
   host.insertAdjacentHTML('afterbegin','<div class="facade"><i></i><i></i><i></i><b></b></div>');
   const facade=q('.facade');facade.append(q('.nightKeys'));
   keys.forEach((v,i)=>{v.style.left=(32.8+i*17.4)+'%';v.style.top='29%'});
   if(!quiet()){
    host.onpointermove=e=>{host.style.setProperty('--beamX',e.clientX+'px');host.style.setProperty('--beamY',e.clientY+'px')};
    host.onpointerdown=host.onpointermove;
    host.insertAdjacentHTML('afterbegin','<div class="drizzle" aria-hidden="true"></div>')
   }
  }
  p.textContent='Четыре вспышки в трёх окнах. Запомни их порядок и повтори.';play.disabled=false;
 }
 document.addEventListener('click',e=>{if(e.target.closest('.enterNight'))enter()})
})();
