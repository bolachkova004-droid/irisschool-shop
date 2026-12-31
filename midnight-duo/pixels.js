const letters={' ':[0],Л:[7,9,9,9,9,9,17],Ч:[17,17,17,15,1,1,1],Ь:[16,16,16,30,17,17,30],А:[14,17,17,31,17,17,17],В:[30,17,17,30,17,17,30],И:[17,17,19,21,25,17,17],
 Б:[31,16,16,30,17,17,30],Ю:[38,41,41,57,41,41,38],Р:[30,17,17,30,16,16,16],О:[14,17,17,17,17,17,14],П:[31,17,17,17,17,17,17],Т:[31,4,4,4,4,4,4],Е:[31,16,16,30,16,16,31],Я:[15,17,17,15,5,9,17],Н:[17,17,17,31,17,17,17],Ы:[33,33,33,57,37,37,57],Х:[17,17,10,4,10,17,17],Д:[30,18,18,18,18,34,127,65],Й:[14,0,17,17,19,21,25,17,17]
};
function word(s,tone){
 let x=0,d='';
 for(const c of s){
  const w=c===' '?3:Math.max(...letters[c]).toString(2).length;
  letters[c].forEach((bits,y)=>{for(let k=0;k<w;k++)if((bits>>(w-1-k))&1)d+='M'+(x+k)+' '+(y+(c==='Й'?0:2))+'h1v1h-1z'});
  x+=w+1
 }
 return '<svg aria-hidden="true" viewBox="0 0 '+(x-1)+' 10.6" style="width:'+((x-1)*100/60)+'%" shape-rendering="crispEdges"><path fill="#422338" d="'+d+'" transform="translate(0 .8)"/><path fill="#ce7850" d="'+d+'" transform="translate(0 .4)"/><path fill="'+tone+'" d="'+d+'"/></svg>'
}
const titleArt=['ПОЛНОЧЬ','НА ДВОИХ'].map((l,i)=>word(l,i===1?'#ffe9c3':'#ffce76')).join('');
const shapes={
 star:['.....y.....','....yyy....','....ywy....','yyyywwwyyyy','.ywwwwwwby.','..ywwwbby..','...ywyby...','..yybbbyy..','..ybb.bby..','.yb.....by.'],
 mitten:['...rrrrrr..','..rwwrrrbr.','..rwrrrrbr.','..rrrwrrbr.','r.rrwwwrbr.','rrrrrwrrbr.','.rrrrrrbb..','..rrrbbb...','..wwwwww...','..aaaaaa...'],
 bell:['....yy.....','...bbbb....','..ywwwyy...','..ywwyyy...','..ywyyyb...','..yyyyyb...','.yyyyyybb..','ywwwwyyybb.','bbbbbbbbbb.','....yy.....'],
 moon:['....wwww...','..wwwa.....','.wwwa......','.wwa.......','wwwa.......','wwwa.......','.wwwa......','.awwwa....w','..awwwwwww.','....aaaa...'],
 house:['.....r.....','....rrr....','...rrwrr.r.','..rrwwwrrr.','.rrwwwwwrr.','rrgyygyygrr','.wgyygyygw.','.wgggggggw.','.wggrrrggw.','.wggryrggw.','.wggrbrggw.'],
 mail:['wwwwwwwwwww','rwwwwwwwwwr','wrrwwwwwrrw','wwwrwwwrwww','wwwwrrrwwww','wwwrrbrrwww','wrrwwwwwwrw','rwwwwwwwwwr','aaaaaaaaaaa'],
 scarf:['..rrrrrrr..','.rwwrrrrrr.','.rrrrrrrrr.','..bbbbbbb..','..rrr.rrr..','..rwr.rrr..','..rrr.wyw..','..rrr.rrr..','..ywy.rrr..','..rrr.r.r..','..r.r......'],
 ticket:['wwwwwwwwwww','wgggggggggw','.gwwwwgwyg.','wggrrrgwwgw','wgwwwwgwwgw','wgrrrrgwwgw','.gwwwwgwyg.','wgggggggggw','wwwwwwwwwww'],
 paw:['...ww.ww...','...ww.ww...','.w.ww.ww.w.','www.....www','www..w..www','.w..www..w.','...wwwww...','..wwwwwww..','..www.www..']
};
function icon(k,size=26){
 const colors={w:'#fff4d3',r:'#ff715b',b:'#b84636',y:'#ffcd56',g:'#44aea1',a:'#99b9da'};
 const path=shapes[k].map((l,y)=>[...l].map((c,x)=>c==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+colors[c]+'"/>').join('')).join('');
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 11 11" shape-rendering="crispEdges">'+path+'</svg>'
}
const sky=document.querySelector('#sky'),brush=sky.getContext('2d');
const flakes=Array.from({length:170},()=>[Math.random(),Math.random(),.45+Math.random(),Math.random()*7]);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let lastTime=0;
function winterSky(t){
 requestAnimationFrame(winterSky);
 if(document.hidden||t-lastTime<(motion.matches?900:41))return;
 lastTime=t;
 const w=sky.width=Math.ceil(innerWidth/2),h=sky.height=Math.ceil(innerHeight/2),now=motion.matches?0:t/1000;
 brush.fillStyle='#fffbf2';
 for(let i=0;i<flakes.length;i++){
  const [x,y,z,b]=flakes[i],a=10*Math.sin(b+now*.54);
  brush.globalAlpha=z*.52;brush.fillRect(Math.floor((x*w+a+now*4+w)%w),Math.floor((h*y+now*17*z)%h),z>1.3?2:1,z>1.3?2:1)
 }
 if(document.body.classList.contains('midnight')&&!motion.matches){
  const show=document.documentElement.dataset.show;for(let i=0;i<(show==='north'?7:show==='warm'?5:3);i++){
   const f=(now*.39+i*.37)%1,x=w*((.12+i*.217)%1),y=h*(.12+(i%2)*.13);brush.globalAlpha=(1-f);
   brush.fillStyle=(show==='north'?['#94ffcb','#fbeaff','#72bffc','#77ffed']:show==='warm'?['#ffd166','#fff5a9','#ff8d8d','#ffbe55']:['#fff','#eac3ff','#8fd6fc','#ff94c8'])[i%4];
   for(let j=0;j<20;j++){const a=j*Math.PI/10,r=(32+j%2*22)*Math.sqrt(f);brush.fillRect(Math.floor(x+r*Math.cos(a)),Math.floor(y+r*Math.sin(a)+f*f*19),2,2)}
  }
 }
}
requestAnimationFrame(winterSky)
