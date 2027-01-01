/* A little theatre of two paper boats */
(()=>{
const base=document.querySelector('#lake'),front=document.querySelector('#glow'),c=base.getContext('2d'),f=front.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let w,h,d,y,seed,stars,lights,small,scale,frame=0,previous=0;
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const tau=2*Math.PI;
function grad(ctx,a,b,u,v,colors){let g=ctx.createLinearGradient(a,b,u,v);for(const [pos,color] of colors)g.addColorStop(pos,color);return g}
function halo(ctx,x,y,r,color,k=1){ctx.save();ctx.translate(x,y);ctx.scale(1,k);let g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()}
function path(ctx,points,col){ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);ctx.closePath();ctx.fillStyle=col;ctx.fill()}
function dot(ctx,x,y,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
function star(ctx,x,y,r,color){path(ctx,[x,y-r,x+.14*r,y-.16*r,x+.76*r,y,x+.14*r,y+.16*r,x,y+r,x-.14*r,y+.16*r,x-.76*r,y,x-.14*r,y-.16*r],color)}
function wood(x,bottom,size,color){
 const dx=(rnd()-.5)*size*.07,top=bottom-size;
 c.fillStyle=color;c.fillRect(x-size*.014,top+size*.22,size*.028,size*.82);
 for(let j=0;j<14;j++){
  const t=(j+1)/15,xx=x+dx*(1-t),yy=top+size*t,s=size*(.018+t*.128)*(.58+rnd()*.7);
  path(c,[xx,yy-size*.095,xx-s,yy+s*.44,xx-.41*s,yy+.17*s,xx-.6*s,yy+.46*s,xx,yy,xx+s*1.1,yy+s*.4,xx+s*.5,yy],color)
 }
}
function range(pts,col,tree,rough,water,end){
 let last=0,z=0;
 const ey=y+water*h;
 c.beginPath();c.moveTo(0,ey);
 const ridge=[];
 for(let i=0;i<=Math.ceil(w);i++){
  let t=i/w;
  while(last<pts.length-2&&t>pts[last+1][0])last++;
  let [a,b]=pts[last],[u,v]=pts[last+1];
  z=.94*z+(rnd()-.5)*rough;
  const yy=y-h*(b+(v-b)*(t-a)/(u-a))+z+rough*(1.9*Math.sin(i*.041)+1.2*Math.sin(i*.083)+.5*Math.sin(i*.15));
  c.lineTo(i,Math.min(ey,yy));ridge.push(yy)
 }
 c.lineTo(w,ey);c.closePath();c.fillStyle=col;c.fill();
 if(tree)for(let i=0;i<w;i+=.8+rnd()*tree*.09){
  if(ridge[Math.floor(i)]>ey-2)continue;
  const sz=tree*(.16+.84*rnd())*Math.min(1,(ey-ridge[Math.floor(i)])/tree*1.3);
  wood(i,ridge[Math.floor(i)]+3,sz,col);
 }
 if(end){
  let [l,r]=end;
  c.fillStyle=col;
  for(let i=0;i<125;i++){
   let k=rnd()*.018*h;
   c.globalAlpha=.6-k/(.018*h)*.55;c.fillRect(rnd()*l*w,ey+k,rnd()*l*w*.2,1.1);
   c.fillRect((r+rnd()*(1-r))*w,ey+k,rnd()*w*.055,1);
  }c.globalAlpha=1
 }
}
function scene(){
 seed=432;lights=[];stars=[];
 const rect=base.getBoundingClientRect();w=Math.round(rect.width);h=Math.round(rect.height);if(!w||!h)return;
 d=Math.min(2,window.devicePixelRatio||1);small=w/h<.87;scale=Math.min(w/670,h/730,1.4);y=h*(small?.699:.68);
 for(let cvs of [base,front]){cvs.width=w*d;cvs.height=h*d;cvs.getContext('2d').setTransform(d,0,0,d,0,0)}
 c.fillStyle=grad(c,0,0,0,y,[[0,'#0b112d'],[.33,'#202757'],[.61,'#44437b'],[.79,'#88609a'],[.93,'#ed8e90'],[1,'#fed2a1']]);c.fillRect(0,0,w,h);
 halo(c,w*.48,y,w*.45,'#ffb879a6',h/w*.46);
 halo(c,w*.04,y*.6,w*.34,'#47499066');
 for(let i=0;i<w*h/1020;i++){
  const x=rnd()*w,v=Math.pow(rnd(),1.17)*y*.93,r=rnd()**4*1.15+.22;
  c.globalAlpha=(.28+rnd()*.68)*(1-v/y*.6);dot(c,x,v,r,'#fff5db');if(r>1)stars.push([x,v,r,rnd()*tau])
 }c.globalAlpha=1;
 for(const [a,b,r] of [[.135,.24,5],[.29,.14,4],[.64,.116,3],[.91,.37,4],[.23,.46,3],[.76,.49,4],[.44,.093,4],[.067,.42,3]]){let x=w*a,t=h*b;halo(c,x,t,18,'#ffce9880');star(c,x,t,r,'#ffe8c8')}
 // moon
 let mx=w*(small?.802:.84),my=h*(small?.174:.215),mr=Math.min(w*.046,h*.041,50);
 halo(c,mx,my,mr*4,'#ffbb7a32');halo(c,mx,my,mr*1.8,'#ffca9744');
 c.save();c.translate(mx,my);c.rotate(-.53);c.beginPath();c.arc(0,0,mr,-1.23,1.23,true);c.bezierCurveTo(-mr*.71,mr*.57,-mr*.71,-mr*.57,Math.cos(1.23)*mr,-.94*mr);c.fillStyle='#ffedc5';c.shadowBlur=14;c.shadowColor='#ffd0a1';c.fill();c.restore();
 // wisps of cloud at sundown
 for(let j=0;j<26;j++){
  let a=rnd()*w,t=y*(.74+.23*rnd()),l=(.06+.23*rnd())*w;
  c.globalAlpha=.045+rnd()*.07;
  path(c,[a-l,t,a-.54*l,t-2,a-.25*l,t-3,a,t-2,a+.35*l,t-5,a+l,t-3,a+l*.18,t+1],j%2?'#ffe9b7':'#794483')
 }c.globalAlpha=1;
 c.fillStyle=grad(c,0,y,0,h,[[0,'#ed9594'],[.12,'#b06991'],[.37,'#59477c'],[.7,'#292854'],[1,'#0b1230']]);c.fillRect(0,y,w,h-y+1);
 halo(c,w/2,y,w*.26,'#ffda968c',h/w*.69);
 for(let k=0;k<1800;k++){
  let t=rnd()**1.5,x=rnd()*w,yy=y+t*(h-y),len=(1+rnd()*36)*(.3+t);
  c.fillStyle=k%2?'#fff2d21d':'#140e391d';c.fillRect(x,yy,len,.3+rnd()*.98)
 }
 for(let k=0;k<290;k++){
  let t=rnd()**2,xx=w*(.5+(rnd()+rnd()-1)*(.035+t*.24));
  c.globalAlpha=(1-t)*rnd()*.45;c.fillStyle='#fff4c4';c.fillRect(xx,y+t*(h-y),(2+rnd()*32)*(.35+t),.6+rnd()*1.25)
 }c.globalAlpha=1;
 range([[0,.19],[.11,.12],[.19,.13],[.24,.088],[.32,.104],[.415,.03],[.46,.049],[.53,.014],[.66,.102],[.68,.081],[.74,.117],[.81,.071],[1,.16]],'#875888',0,1.15,.001);
 range([[0,.16],[.09,.125],[.14,.134],[.23,.068],[.29,.074],[.37,.042],[.45,.017],[.53,-.01],[.62,.028],[.7,.04],[.81,.125],[.88,.109],[1,.18]],'#594779',0,.86,.005);
 range([[0,.14],[.1,.105],[.2,.049],[.28,.04],[.33,.012],[.42,.005],[.49,-.02],[.64,.005],[.73,.029],[.8,.046],[.9,.091],[1,.095]],'#353269',h*.017,.55,.009,[.43,.63]);
 for(let j=0;j<45;j++){
  const x=w*(j%2?.18+rnd()*.22:.66+rnd()*.23),v=y-(1.4+rnd()*4);
  dot(c,x,v,.5+rnd()*.75,'#ffd7a3');halo(c,x,v,5,'#ffad5c88');lights.push([x,v,rnd()*5])
 }
 range([[0,.123],[.07,.096],[.12,.073],[.19,.03],[.26,.014],[.32,-.013],[.365,-.028],[.45,-.08],[.57,-.09],[.7,-.02],[.8,.005],[.88,.057],[1,.141]],'#202144',h*.04,.29,.019,[.32,.7]);
 range([[0,.11],[.087,.059],[.13,.008],[.21,-.019],[.24,-.06],[.72,-.09],[.83,-.027],[.88,.016],[.94,.035],[1,.09]],'#0e1534',h*.087,.32,.035,[.216,.82]);
 for(let k=0;k<14;k++){let x=rnd()*.09;wood(w*x,y+.02*h,(.09-x)*h*1.72+.1*h*rnd(),'#0e1534');wood(w*(1-x),y+.016*h,(.09-x)*h*1.7+.13*h*rnd(),'#0e1534')}
 // grain
 const grit=document.createElement('canvas');grit.width=grit.height=190;let g=grit.getContext('2d'),im=g.createImageData(190,190);
 for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=rnd()<.5?255:0;im.data[i+3]=rnd()*12}
 g.putImageData(im,0,0);c.fillStyle=c.createPattern(grit,'repeat');c.fillRect(0,0,w,h);
 paint(0)
}
function boat(x,yy,s,side,t){
 f.save();f.translate(x,yy);f.scale(s*side,s);
 halo(f,0,-13,110,side>0?'#ff8b5066':'#ffbb6766',.72);
 halo(f,0,1,87,'#ff915d80',.17);
 for(let i=0;i<38;i++){
  let a=i/38,dx=Math.sin(i*31.4+i*21)*19+Math.sin(t*1.6+i*.7)*8;
  f.globalAlpha=(1-a)*(.33+.17*Math.sin(i+t));f.fillStyle=i%3?'#ffc672':'#ffede8';
  f.fillRect(dx-36*(1-a),2+i*1.9,Math.max(3,59*(1-a)+14*Math.cos(i*13+t)),1.28)
 }
 f.globalAlpha=1;f.rotate(.026*Math.sin(t+side));
 const p=(a,color)=>path(f,a,color);
 p([-68,-33,-2,-18,68,-31,5,-4],'#b75450');
 p([-41,-19,-2,-62,0,-6],side>0?'#ffab86':'#ffe5ac');
 p([-2,-62,39,-18,-2,-5],side>0?'#ffe5b8':'#fff5cd');
 p([-2,-62,-6,-17,-1,-10],'#ffcf95');
 p([-68,-33,34,-1,-36,0],side>0?'#ff846b':'#ffc480');
 p([-68,-33,-34,-19,20,-7],side>0?'#ffb088':'#ffdf94');
 p([68,-31,34,0,-36,0],grad(f,-28,0,63,-29,[[0,side>0?'#f78463':'#ffb96a'],[.67,'#ffdf98'],[1,'#fffad9']]));
 p([68,-31,10,-10,-34,0],'#fff4c2');p([-68,-33,-37,-20,-2,-11],'#ffe2b7');
 halo(f,13,-21,38,'#ffdf8170');f.restore()
}
function paint(t){
 f.clearRect(0,0,w,h);
 for(let [x,v,r,k] of stars){f.globalAlpha=.4+.37*Math.sin(t*1.5+k);star(f,x,v,r*2.7,'#ffeac7')}
 f.globalAlpha=1;
 for(let [x,v,k] of lights){
  for(let j=0;j<6;j++){
   f.fillStyle='#ffb05f55';f.fillRect(x+Math.sin(t*2+j+k)*2,y+9+j*2,2+Math.sin(t+j),.8)
  }
 }
 const s=Math.min(w/540,h/650,1.32),bt=h*(small?.827:.836),distance=104*s;
 boat(w*.5-distance+s*Math.sin(t*.51)*6,bt+Math.sin(t)*2,s,1,t);
 boat(w*.5+distance+s*Math.sin(t*.6)*5,bt-18*s+Math.sin(t+2)*2,s*.84,-1,t);
 for(let i=0;i<42;i++){
  let x=w*(.5+.47*Math.sin(i*42.148))+9*Math.sin(t*.9+i),v=y+h*(.12+.107*Math.cos(i*7.7)) +6*Math.cos(t+i);
  f.globalAlpha=.47+.42*Math.cos(t*1.31+i*81);halo(f,x,v,7,'#ffac5888');dot(f,x,v,.6+i%3*.4,'#ffe799')
 }f.globalAlpha=1;
 const m=t%13;if(m<1.6&&t>0){
  let x=(.38-.24*m)*w,v=(.05+.14*m)*h;
  f.globalAlpha=Math.sin(m*Math.PI/1.6);f.beginPath();f.moveTo(x,v);f.lineTo(x+w*.11,v-h*.064);
  f.strokeStyle=grad(f,x,v,x+w*.11,v-h*.064,[[0,'#fff6d5'],[1,'#ffffff00']]);f.lineWidth=1.2;f.stroke();f.globalAlpha=1
 }
}
function loop(t){if(!reduce.matches&&t-previous>40){paint(t/1000);previous=t}frame=requestAnimationFrame(loop)}
scene();frame=requestAnimationFrame(loop);
let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(scene,140)})
})();
