'use strict';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const storage={
 get(key,otherwise){try{return JSON.parse(localStorage.getItem('iris-bot:firwick27:'+key))??otherwise}catch{return otherwise}},
 set(key,v){try{localStorage.setItem('iris-bot:firwick27:'+key,JSON.stringify(v));return true}catch{return false}}
};
let openingTimer;
function view(id){
 document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==id);
 window.scrollTo(0,0);
}
function snowfall(el,count){
 for(let i=0;i<count;i++){const f=document.createElement('i');f.className='flake';f.style.left=(i*43.72%100)+'%';f.style.width=f.style.height=(i%3+1)+'px';const dur=el.id==='snow'?6+i%7:10+i%9;f.style.animationDuration=dur+'s';f.style.animationDelay=-(i*1.79%dur)+'s';el.append(f)}
}
snowfall($('giftSnow'),85);snowfall($('snow'),42);
function showGift(open=true){
 clearTimeout(openingTimer);$('gift').classList.remove('opening');
 $('letter').hidden=!open;$('cover').hidden=open;$('gift').classList.toggle('unfolded',open);
 refreshPlayButton();view('gift');
}
function openEnvelope(resume=true){
 if($('gift').classList.contains('opening'))return;
 if(resume&&play.started){startGame();return}
 noise('paper');$('gift').classList.add('opening');
 openingTimer=setTimeout(()=>{showGift();$('salute').tabIndex=-1;$('salute').focus({preventScroll:true})},reduced.matches?1:880);
}
$('open').onclick=()=>openEnvelope();
$('mail').onclick=()=>openEnvelope(false);
$('toGame').onclick=()=>{
 $('levels').focus({preventScroll:true});
 $('levels').scrollIntoView({block:'center',behavior:reduced.matches?'auto':'smooth'});
};
function el(tag,cl,txt){
 const v=document.createElement(tag);if(cl)v.className=cl;if(txt!==undefined)v.textContent=txt;return v
}
function action(txt,fn,cl='choice'){const b=el('button',cl,txt);b.type='button';b.onclick=fn;return b}
function makePostcard(title,quote,caption,pic='lane'){
 const bg=new Image(),seal=new Image();
 bg.src=pic+'-pixel.png';seal.src='petal.svg';
 Promise.all([bg.decode().catch(()=>{}),seal.decode().catch(()=>{})]).then(()=>{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.width=1080;canvas.height=1920;
  ctx.fillStyle='#fcf8f2';ctx.fillRect(0,0,1080,1920);
  ctx.strokeStyle='#d3b6b9';ctx.lineWidth=3;ctx.strokeRect(45,45,990,1830);
  ctx.textAlign='center';ctx.textBaseline='middle';
  const fit=(str,y,size,style='Georgia',wide=876,col='#561935')=>{
    let s=size;do{ctx.font=s+'px '+style;s-=2}while(ctx.measureText(str).width>wide&&s>26);ctx.fillStyle=col;ctx.fillText(str,540,y,wide)
  };
  if(seal.naturalWidth)ctx.drawImage(seal,487,110,95,124);
  fit('I R I S   S C H O O L     /     2 0 2 7',285,29,'Arial');fit('С Новым годом!',403,71);
  fit(title,545,77,'Georgia');
  if(bg.naturalWidth){ctx.imageSmoothingEnabled=false;ctx.drawImage(bg,86,660,908,482)}
  fit('F I R W I C K   ·   S C O T L A N D',1195,25,'Arial',860,'#52644f');
  fit(quote,1335,55,'Georgia');ctx.font='41px Georgia';ctx.fillStyle='#321e2d';
  const lines=[];let line='';for(let word of caption.split(' ')){if(ctx.measureText(line+' '+word).width>815&&line){lines.push(line);line=''}line+=(line?' ':'')+word}if(line)lines.push(line);
  lines.forEach((v,i)=>ctx.fillText(v,540,1475+i*58,845));
  fit('С теплом, Ира',1743,50);const display=(url)=>{
   if($('download').href.startsWith('blob:')) URL.revokeObjectURL($('download').href);
   $('picture').src=url;$('download').href=url;
   if(!$('keepsake').open)$('keepsake').showModal()
  };
  canvas.toBlob(file=>display(file?URL.createObjectURL(file):canvas.toDataURL('image/png')),'image/png')
 });
}
