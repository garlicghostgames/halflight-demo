
/* Small, non-musical transients for genuine menu actions. No audio downloads. */
const CUES=Object.freeze({
 navigate:{duration:.024,hz:1480,noise:.66,peak:.64},
 confirm:{duration:.043,hz:920,noise:.52,peak:.77},
 back:{duration:.033,hz:570,noise:.66,peak:.68}
});
export function menuFeedbackSamples(kind,rate=48000){
 const spec=CUES[kind]??CUES.navigate,count=Math.max(1,Math.round(rate*spec.duration)),out=new Float32Array(count);
 let seed=0x51d7348b+Math.round(spec.hz),last=0;
 for(let i=0;i<count;i++){
   seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
   let white=(seed>>>0)/2147483648-1,crisp=(white-last)*.5;last=white;
   const t=i/rate,attack=Math.min(1,t/.0013),decay=Math.exp(-t/(spec.duration*.19)),end=Math.min(1,(spec.duration-t)/.004);
   out[i]=spec.peak*attack*decay*Math.max(0,end)*(spec.noise*crisp+(1-spec.noise)*Math.sin(2*Math.PI*spec.hz*t));
 }
 out[0]=0;out[count-1]=0;return out;
}
export function createMenuFeedback(ctx){
 const cache=new Map();let last=-Infinity;
 return (kind,volume=1)=>{
   if(!ctx||ctx.state==='closed'||!Number.isFinite(volume)||volume<=0||ctx.currentTime-last<.058)return false;
   const name=CUES[kind]?kind:'navigate';
   let buffer=cache.get(name);
   if(!buffer){const data=menuFeedbackSamples(name,ctx.sampleRate);buffer=ctx.createBuffer(1,data.length,ctx.sampleRate);buffer.copyToChannel(data,0);cache.set(name,buffer)}
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   gain.gain.value=.20*Math.min(1,volume);source.buffer=buffer;source.connect(gain);gain.connect(ctx.destination);
   source.onended=()=>{source.disconnect();gain.disconnect()};source.start();last=ctx.currentTime;return true;
 };
}
export function installMenuFeedback({getContext,volume,inputDevice,activePanel}){
 let current=null,play=null,pointerAt=-Infinity,keyAt=-Infinity;
 function cue(kind){if(document.hidden)return false;const amount=volume();if(!(amount>0))return false;try{const ctx=getContext();if(!ctx)return false;if(ctx!==current){current=ctx;play=createMenuFeedback(ctx)}if(ctx.state==='suspended'){const started=performance.now();ctx.resume().then(()=>{if(performance.now()-started<120&&!document.hidden&&volume()>0&&ctx.state==='running')play(kind,volume())}).catch(()=>{});return true}return play(kind,amount)}catch{return false}}
 const target=e=>e.target?.closest?.('button,a[href],select,[role=tab],input:not([type=range])');
 const valid=n=>n&&!n.disabled&&!n.closest('[hidden],#music-player')&&n.id!=='sound-toggle'&&n.id!=='effects-volume'&&n.id!=='music-volume'&&!!n.getClientRects().length&&
   (!!n.closest('#front,#controls,#pack,#world-map,#upgrade-panel,#campfire-vote,#outcome,#leave-confirm-dialog,#draft-exit-dialog,#shrine-dialog')||['gear-help','bag-button','map-button','mini-button','touch-log','upgrade-open'].includes(n.id));
 const back=n=>/back|cancel|close|stay|leave-stay|selection-stay|resume/i.test(n.id)||n.classList.contains('close');
 document.addEventListener('pointerdown',()=>{pointerAt=performance.now()},true);
 document.addEventListener('keydown',e=>{
   if(['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key)&&!e.repeat)keyAt=performance.now();
   if(e.key==='Escape'&&!e.repeat&&!e.defaultPrevented&&activePanel()&&!e.target?.closest?.('#music-player'))cue('back');
 },true);
 document.addEventListener('focusin',e=>{let n=target(e);if(valid(n)&&performance.now()-pointerAt>300&&(inputDevice()==='pad'||performance.now()-keyAt<350))cue('navigate')});
 document.addEventListener('click',e=>{let n=target(e);if(!valid(n)||n.matches('input,select'))return;cue(back(n)?'back':n.matches('[role=tab],[data-setting-tab]')?'navigate':'confirm')},true);
 document.addEventListener('change',e=>{if(e.target?.matches('select')&&valid(e.target))cue('navigate')},true);
 return {back:()=>cue('back'),navigate:()=>cue('navigate')};
}
