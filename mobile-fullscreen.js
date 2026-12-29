// Fullscreen is opt-in at a trusted game entry or via the settings toggle.
// Never force scroll position or retry after a denial or native exit.
export function createMobileFullscreen({doc=document,nav=navigator,media=matchMedia}={}){
 const root=doc.documentElement,button=doc.getElementById('fullscreen-toggle');
 const touch=media('(pointer: coarse), (any-pointer: coarse) and (max-width: 1050px)');
 let attempted=false;
 const state=()=>doc.fullscreenElement||doc.mozFullScreenElement||null;
 const request=()=>typeof root.requestFullscreen==='function'&&doc.fullscreenEnabled!==false?root.requestFullscreen.bind(root):
  typeof root.mozRequestFullScreen==='function'&&doc.fullscreenEnabled!==false&&doc.mozFullScreenEnabled!==false?root.mozRequestFullScreen.bind(root):null;
 const exit=()=>typeof doc.exitFullscreen==='function'?doc.exitFullscreen.bind(doc):typeof doc.mozCancelFullScreen==='function'?doc.mozCancelFullScreen.bind(doc):null;
 function refresh(){
  if(!button)return;
  const on=!!state(),available=!!request()&&!!exit();
  button.hidden=!(touch.matches&&available)&&!on;
  button.textContent=on?'Exit fullscreen':'Enter fullscreen';
  button.setAttribute('aria-pressed',String(on));
 }
 function activate(event,automatic=false){
  if(!event?.isTrusted||nav.userActivation?.isActive===false||(!touch.matches&&!state()))return false;
  if(automatic&&(attempted||state()))return false;
  const on=!!state(),action=on?exit():request();
  if(!action||!on&&!exit())return false;
  if(automatic)attempted=true;
  try{
   // Android Firefox and Chromium implement the standard API. The option
   // asks the browser to hide its own UI where supported; the browser decides.
   const result=on?action():root.requestFullscreen&&doc.fullscreenEnabled!==false?action({navigationUI:'hide'}):action();
   Promise.resolve(result).then(refresh,refresh);
   return true;
  }catch{refresh();return false;}
 }
 button?.addEventListener('click',event=>activate(event,false));
 for(const event of ['fullscreenchange','fullscreenerror','mozfullscreenchange','mozfullscreenerror'])doc.addEventListener(event,refresh);
 touch.addEventListener?.('change',refresh);
 refresh();
 return {enter:event=>activate(event,true),refresh};
}
