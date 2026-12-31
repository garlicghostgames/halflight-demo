const amount=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export const HUD_COUNT_DURATION=340;
// Render only integer values bounded by authoritative target. Gains ease up;
// spending, loss, settlement and resets immediately show the lower amount.
export function createHUDCounter(onRender,reduceMotion=()=>false){
 let current=0,target=0,from=0,start=0,end=0,displayed=-1,shownActive=false;
 function emit(active=false){const visible=Math.min(target,Math.max(0,Math.floor(current)));
  if(visible!==displayed||active!==shownActive){displayed=visible;shownActive=active;onRender(visible,active,target);}
 }
 function tick(now){
  if(!end||now>=end||reduceMotion()){current=target;end=0;emit();return;}
  const t=Math.max(0,Math.min(1,(now-start)/(end-start))),eased=1-Math.pow(1-t,2.6);
  current=from+(target-from)*eased;emit(true);
 }
 function set(value,now,{immediate=false}={}){
  const next=amount(value);
  if(immediate||reduceMotion()||next<target){current=target=next;end=0;emit();return;}
  if(next===target){tick(now);return;}
  tick(now);from=current;target=next;start=now;end=now+HUD_COUNT_DURATION;emit(true);
 }
 return {set,tick,get value(){return displayed;},get target(){return target;}};
}

// Local presentation of the authoritative snapshot: no game state or damage logic.
// A single short, HUD-only rim highlight marks actual health loss (not cap changes).
const healthViews=new WeakMap();
export function healthReadout(player){
 const max=Math.max(1,Number.isFinite(player.maxHp)?player.maxHp:1);
 const hp=Math.min(max,Math.max(0,Number.isFinite(player.hp)?player.hp:0));
 const ratio=hp/max;
 const state=player.down||hp===0?'down':ratio<=.25?'critical':ratio<=.5?'low':'normal';
 return {hp,max,ratio,state,text:Math.ceil(hp)+' / '+Math.ceil(max)};
}
export function updatePlayerHealthHUD(textNode,player,reset=false){
 const emblem=textNode.closest('.health-emblem'),meter=emblem.querySelector('.hp-bar'),fill=meter.querySelector('#health-amount');
 const read=healthReadout(player);
 let last=healthViews.get(emblem);
 if(!last||reset||last.player!==player.id){
  if(last)clearTimeout(last.timer);
  last={player:player.id,hp:read.hp,max:read.max,timer:0};
  healthViews.set(emblem,last);
  emblem.dataset.healthHit='false';
 }else if(read.max===last.max&&read.hp<last.hp){
  clearTimeout(last.timer);
  emblem.dataset.healthHit='true';
  last.timer=setTimeout(()=>{emblem.dataset.healthHit='false';last.timer=0;},320);
 }
 last.hp=read.hp;last.max=read.max;
 if(textNode.textContent!==read.text)textNode.textContent=read.text;
 const density=read.text.length>11?'tight':read.text.length>9?'compact':'normal';
 if(textNode.dataset.healthDensity!==density)textNode.dataset.healthDensity=density;
 const width=(100*read.ratio).toFixed(3)+'%';
 // CSSOM may canonicalise decimal zeros, so compare the stored numeric value.
 if(Math.abs(parseFloat(fill.style.width)-100*read.ratio)>.00051||!fill.style.width)fill.style.width=width;
 if(emblem.dataset.healthState!==read.state)emblem.dataset.healthState=read.state;
 for(const [name,value] of Object.entries({
  role:'meter','aria-label':'Health','aria-valuemin':'0','aria-valuemax':String(read.max),
  'aria-valuenow':String(read.hp),'aria-valuetext':read.text+' health'+(read.state==='normal'?'':', '+(read.state==='down'?'downed':read.state))
 })){if(meter.getAttribute(name)!==value)meter.setAttribute(name,value);}
 return read;
}
