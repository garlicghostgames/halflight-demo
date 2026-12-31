/* Original, non-musical transients for menu navigation and deliberate actions. */
const CUES=Object.freeze({
 hover:{duration:.021,hz:1820,noise:.72,peak:.42,gain:.12},
 navigate:{duration:.024,hz:1480,noise:.66,peak:.64,gain:.20},
 confirm:{duration:.043,hz:920,noise:.52,peak:.77,gain:.20},
 back:{duration:.033,hz:570,noise:.66,peak:.68,gain:.20}
});
export function menuFeedbackSamples(kind,rate=48000){
 const spec=CUES[kind]??CUES.navigate,count=Math.max(1,Math.round(rate*spec.duration)),out=new Float32Array(count);
 let seed=0x51d7348b+Math.round(spec.hz),last=0;
 for(let i=0;i<count;i++){
   seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
   const white=(seed>>>0)/2147483648-1,crisp=(white-last)*.5;last=white;
   const t=i/rate,attack=Math.min(1,t/.0013),decay=Math.exp(-t/(spec.duration*.19)),end=Math.min(1,(spec.duration-t)/.004);
   out[i]=spec.peak*attack*decay*Math.max(0,end)*(spec.noise*crisp+(1-spec.noise)*Math.sin(2*Math.PI*spec.hz*t));
 }
 out[0]=0;out[count-1]=0;return out;
}
export function createMenuFeedback(ctx){
 const cache=new Map(),active=new Set();let lastNavigation=-Infinity;
 return (kind,volume=1)=>{
   if(!ctx||ctx.state!=='running'||!Number.isFinite(volume)||volume<=0)return false;
   const name=kind==='nav'?'navigate':CUES[kind]?kind:'navigate',navigation=name==='hover'||name==='navigate';
   // Throttle only transient navigation, never swallow a deliberate click.
   if(navigation&&ctx.currentTime-lastNavigation<.072)return false;
   let buffer=cache.get(name);
   if(!buffer){const data=menuFeedbackSamples(name,ctx.sampleRate);buffer=ctx.createBuffer(1,data.length,ctx.sampleRate);buffer.copyToChannel(data,0);cache.set(name,buffer)}
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   gain.gain.value=CUES[name].gain*Math.min(1,volume);source.buffer=buffer;source.connect(gain);gain.connect(ctx.destination);
   // Even maliciously fast input cannot leave an unbounded queue of voices.
   if(active.size>=8){const older=active.values().next().value;active.delete(older);try{older.stop()}catch{}}
   active.add(source);source.onended=()=>{active.delete(source);source.disconnect();gain.disconnect()};
   source.start();if(navigation)lastNavigation=ctx.currentTime;return true;
 };
}
const MENU_TARGET='button,a[href],select,input,[role=button],[role=tab],[data-catalog-focus],[data-inventory-read],[data-inspect-card]';
const HUD_MENUS=new Set(['gear-help','bag-button','map-button','mini-button','touch-log','upgrade-open']);
const NAV_KEYS=new Set(['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown','w','a','s','d','W','A','S','D']);
export function installMenuFeedback({getContext,volume,inputDevice,activePanel,canPlay=()=>true}){
 let current=null,play=null,resuming=null,pendingCue=null,lastHovered=null,pointerPosition=null,pointerAt=-Infinity,keyNavAt=-Infinity,padNavAt=-Infinity;
 let intentAt=-Infinity,serial=0,usedSerial=-1,keyNavSerial=0,heardKeyNav=-1;
 const available=()=>!document.hidden&&canPlay()&&volume()>0;
 function context(){
   const ctx=getContext();
   if(ctx&&ctx!==current){current=ctx;play=createMenuFeedback(ctx);resuming=null;pendingCue=null;}
   return ctx;
 }
 function resume(ctx){
   if(!resuming){
     resuming=Promise.resolve(ctx.resume()).catch(()=>{}).finally(()=>{if(ctx===current)resuming=null});
   }
   return resuming;
 }
 function prime(){
   if(!available())return;
   try{const ctx=context();if(ctx?.state==='suspended')resume(ctx)}catch{}
 }
 function cue(kind){
   if(!available())return false;
   try{
     const ctx=context();if(!ctx)return false;
     if(ctx.state==='running'){pendingCue=null;return play(kind,volume());}
     // Browser autoplay requires a gesture. Never spam resume from mere hover.
     if(ctx.state!=='suspended'||kind==='hover')return false;
     const action=kind==='confirm'||kind==='back';
     // Firefox/Chromium can take a moment to open their first audio device.
     // Keep only the latest deliberate gesture during startup, never a burst
     // of stale hover/focus cues; normal running-context clicks are immediate.
     if(pendingCue?.action&&!action)return false;
     const pending={kind,action,at:performance.now()};pendingCue=pending;
     resume(ctx).then(()=>{
       if(pendingCue!==pending)return;pendingCue=null;
       if(ctx===current&&performance.now()-pending.at<(pending.action?900:220)&&available()&&ctx.state==='running')play(pending.kind,volume());
     });
     return true;
   }catch{return false}
 }
 const target=node=>node?.closest?.(MENU_TARGET)??null;
 function valid(n){
   if(!n||n.disabled||n.closest('[hidden],[inert],[aria-disabled=true]')||n.matches('[type=hidden]')||!n.getClientRects().length)return false;
   const style=getComputedStyle(n);
   if(style.visibility==='hidden'||style.visibility==='collapse'||style.pointerEvents==='none')return false;
   if(['effects-volume','music-volume','menu-music-volume','sound-toggle'].includes(n.id))return false;
   const dialog=n.closest('dialog');
   if(dialog)return !!dialog.open;
   if(document.querySelector('dialog[open]'))return false;
   return !!activePanel()?.contains?.(n)||HUD_MENUS.has(n.id);
 }
 const isBack=n=>/(?:^|[-_])(back|cancel|close|stay|resume|no)(?:$|[-_])/i.test(n.id)||n.classList.contains('close')||/^(?:back|cancel|close|stay|leave|deny)$/i.test(n.textContent.trim());
 const activateInput=n=>n.matches('button,a[href],[role=button],[role=tab],input[type=checkbox],input[type=radio],input[type=button],input[type=submit],input[type=reset]');
 const beginIntent=()=>{intentAt=performance.now();serial++};
 function acceptAction(e){
   if(e.isTrusted){usedSerial=serial;return true}
   // Controller/keyboard handlers call the visible buttons programmatically.
   // One synthetic activation is allowed per real input, not per nested proxy click.
   if(performance.now()-intentAt>180||usedSerial===serial)return false;
   usedSerial=serial;return true;
 }
 function direct(kind){
   if(kind==='nav'||kind==='navigate'||kind==='hover')return cue(kind);
   if(performance.now()-intentAt<180){if(usedSerial===serial)return false;usedSerial=serial;}
   return cue(kind);
 }
 document.addEventListener('pointerdown',e=>{
   if(!e.isTrusted)return;
   pointerAt=performance.now();
   if(valid(target(e.target)))prime();
 },true);
 function hoverPointer(e){
   if(!e.isTrusted||e.pointerType==='touch'||(e.pointerType!=='mouse'&&e.pointerType!=='pen'))return;
   // DOM refreshes can retarget a stationary pointer. Only real movement
   // may enter a new control; pointermove covers browser-specific retargeting.
   if(pointerPosition?.x===e.clientX&&pointerPosition?.y===e.clientY)return;
   pointerPosition={x:e.clientX,y:e.clientY};
   const node=target(e.target);
   if(node===lastHovered)return;
   lastHovered=node;if(valid(node))cue('hover');
 }
 document.addEventListener('pointerover',hoverPointer,true);
 document.addEventListener('pointermove',hoverPointer,true);
 document.addEventListener('pointerout',e=>{
   if(e.pointerType!=='touch'&&!e.relatedTarget){lastHovered=null;pointerPosition=null;}
 },true);
 document.addEventListener('keydown',e=>{
   if(!e.isTrusted||document.hidden)return;
   if(!e.repeat)beginIntent();
   const scope=activePanel(),editing=e.target?.closest?.('input:not([type=button]):not([type=checkbox]):not([type=radio]):not([type=range]),textarea,[contenteditable]');
   if(scope&&!e.repeat)prime();
   if(scope&&NAV_KEYS.has(e.key)&&(!editing||e.key==='Tab')){
     keyNavAt=performance.now();const generation=++keyNavSerial,previous=document.activeElement;
     // Firefox may update activeElement without dispatching focusin in an
     // inactive/headless document. Verify the actual changed focus after the
     // input event and default action, without playing twice if focus fired.
     setTimeout(()=>{if(generation===keyNavSerial&&document.activeElement!==previous)focusFeedback(target(document.activeElement));},0);
   }
   if(e.key==='Escape'&&!e.repeat&&!e.defaultPrevented&&scope&&scope.id!=='upgrade-panel')direct('back');
 },true);
 function focusFeedback(node){
   const now=performance.now();if(!valid(node))return;
   if(now-keyNavAt<350&&keyNavAt>=pointerAt){
     if(heardKeyNav!==keyNavSerial){heardKeyNav=keyNavSerial;cue('navigate');}
   }else if(inputDevice()==='pad'&&now-padNavAt<200&&padNavAt>=pointerAt)cue('navigate');
 }
 // Capturing the standard focus event also covers browsers that do not
 // deliver bubbling focusin consistently. The keyboard post-event check
 // uses the same intent identity, so it cannot produce a duplicate tick.
 document.addEventListener('focus',e=>focusFeedback(target(e.target)),true);
 document.addEventListener('click',e=>{
   const node=target(e.target);
   if(node?.id==='sound-toggle'){pendingCue=null;return;}
   if(e.defaultPrevented||!valid(node)||!activateInput(node)||!acceptAction(e))return;
   cue(isBack(node)?'back':'confirm');
 },true);
 document.addEventListener('input',e=>{if(e.target?.id==='effects-volume'&&Number(e.target.value)<=0)pendingCue=null;},true);
 document.addEventListener('change',e=>{
   const node=target(e.target);
   if(node?.matches('select')&&valid(node)&&acceptAction(e))cue('confirm');
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){lastHovered=null;pointerPosition=null;pendingCue=null;keyNavAt=padNavAt=-Infinity;keyNavSerial++;}});
 window.addEventListener('blur',()=>{lastHovered=null;pointerPosition=null;pendingCue=null;keyNavAt=padNavAt=-Infinity;keyNavSerial++;});
 return {back:()=>direct('back'),confirm:()=>direct('confirm'),navigate:()=>cue('navigate'),play:direct,
  hover:node=>valid(node)&&cue('hover'),
  padIntent:tokens=>{beginIntent();if(tokens&&[12,13,14,15].some(i=>tokens.has('button:'+i)))padNavAt=performance.now();if(activePanel())prime();}
 };
}
