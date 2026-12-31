'use strict';
useGame();
showGift(false);
// A new tab navigates back normally. Inside the catalog, keep its scroll position.
if(window.parent!==window){
 $('catalog').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  try{
   if(window.parent.location.origin!==location.origin)return;
   e.preventDefault();
   window.parent.postMessage('iris-firwick:exit',location.origin);
  }catch{}
 };
}
