// Presentation-only budget. The authoritative simulation and input cadence
// remain unchanged; desktop and native host retain their original quality.
export function useMobileBudget(){
 return !globalThis.hfNativeWorld&&!!globalThis.matchMedia?.('(pointer: coarse)').matches;
}
export function surfaceScale(mobile,dpr=1){
 return {world:mobile?1:2,marker:Math.min(mobile?1:2,dpr||1)};
}
// Keep the original diamond mask; group texels into 2x2 blocks instead of
// computing four neighboring procedural samples. The exact geometry, props,
// boundaries, collision and simulation remain unchanged.
export function groupTerrainSamples(samples,width=36){
 const groups=new Map();
 for(const sample of samples){
  const pixel=sample.q/4,x=pixel%width,y=Math.floor(pixel/width);
  const key=Math.floor(x/2)+':'+Math.floor(y/2);
  let group=groups.get(key);
  if(!group){group={...sample,texels:[]};groups.set(key,group);}
  group.texels.push(sample.q);
 }
 return [...groups.values()];
}
// Use a deadline instead of every second frame. 90 Hz / 120 Hz screens
// can present at the 60 Hz target rather than accidentally cap at 45.
export function renderDeadline(now,due,step=1000/60){
 if(step===0)return {render:true,due:0};
 if(due&&now+1.15<due)return {render:false,due};
 return {render:true,due:!due||now-due>step*2?now+step:due+step};
}


// Phone-only graphics quality. Auto starts with the inexpensive renderer, then
// changes resolution in bounded steps based on completed frames (not RAF).
export const validMobileGraphics=v=>['auto','performance','balanced'].includes(v)?v:'auto';
let mode='auto',scale=.72,qualityRevision=0,goodWindows=0,targetHz=60,highCooldown=0,highWindows=0;
try{mode=validMobileGraphics(globalThis.localStorage?.getItem('halflight-demo-mobile-graphics-v1'));}catch{}
try{const requested=new URL(globalThis.location.href).searchParams.get('graphics');if(['auto','performance','balanced'].includes(requested))mode=requested;}catch{}
export function mobileGraphics(){return mode}
export function fastMobileArt(){return useMobileBudget()&&mode!=='balanced'}
export function mobileRenderScale(){return mode==='balanced'?1:mode==='performance'?.48:scale}
export function mobileQualityRevision(){return qualityRevision}
export function setMobileGraphics(value){
 const next=validMobileGraphics(value);if(next===mode)return;
 mode=next;scale=.72;goodWindows=0;targetHz=60;highCooldown=0;highWindows=0;qualityRevision++;
 try{globalThis.localStorage?.setItem('halflight-demo-mobile-graphics-v1',mode);}catch{}
}
export function adaptiveMobileScale(current,fps,good=0){
 if(fps<43)return {scale:Math.max(.48,Math.round((current-.10)*100)/100),good:0};
 if(fps>=57){good++;if(good>=5)return {scale:Math.min(.82,Math.round((current+.06)*100)/100),good:0};}
 else good=0;
 return {scale:current,good};
}
// Balanced follows the display refresh; explicit Performance aims at 60.
// Auto probes high refresh only after sustained smooth presentation on a
// capable display. A slow probe backs off.
export function mobileTargetHz(){return mode==='balanced'?Infinity:mode==='performance'?60:targetHz}
export function observeMobilePerformance(fps,refresh){
 if(!useMobileBudget()||mode!=='auto')return;
 if(highCooldown>0)highCooldown--;
 if(targetHz===120){
  if(fps<70){targetHz=60;highCooldown=20;highWindows=0;goodWindows=0;}
  return;
 }
 const next=adaptiveMobileScale(scale,fps,goodWindows);
 if(next.scale!==scale){scale=next.scale;qualityRevision++;}
 goodWindows=next.good;
 if(((scale>=.82&&fps>=57)||refresh>=85&&refresh<98&&scale>=.65&&fps>=43)&&refresh>=80&&highCooldown===0){
  if(++highWindows>=4){targetHz=120;highWindows=0;}
 }else highWindows=0;
}
