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
