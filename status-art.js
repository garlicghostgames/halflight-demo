import {useMobileBudget} from './mobile-performance.js?build=portfolio-demo-inventory-128';
// Atlas rows and seal indices follow Tools/StatusHD.mjs. The entire combat
// overlay is baked. No sprite emits particles, allocates gradients or owns a clock.
import {DURATION} from './afflictions.js?build=portfolio-demo-inventory-128';
const keys=['bleeding','fractured','staggered','burning','chilled','frozen','shocked','poisoned','rooted','drenched','exposed','weakened','unstable','slowed','rot','strengthened'];
const index=Object.fromEntries(keys.map((name,i)=>[name,i]));
const colors=['#ff7586','#ffb35a','#ffcf50','#ff9555','#cbeaff','#70ecff','#ffef54','#a4ee60','#63efae','#7cc8ff','#ffe68f','#da9cff','#ff93fb','#87eada','#dbd471','#ffb767','#cadbf4','#ffc176'];
const order=[5,4,10,6,2,15,8,5,13,4,7,5,7,3,6,7];
const speeds=[16,12,18,22,12,10,18,14,12,21,14,16,14,14,11,16];
const source='./ue-status-seals.png';
let seals,frames;
const compact=useMobileBudget();
function load(url,done,fallback=null){
  if(typeof Image==='undefined')return;
  return new Promise(resolve=>{
    const image=new Image();
    image.onload=()=>{done(image);resolve()};
    image.onerror=()=>{if(fallback&&!image.src.endsWith(fallback.slice(2))){image.src=fallback;return;}console.warn('Unable to load '+url);resolve()};
    image.src=url;
  });
}
export const statusReady=Promise.all([load(source,i=>seals=i),load(compact?'./mobile-status-fx.webp':'./ue-status-fx.png',i=>frames=i,compact?'./ue-status-fx.png':null)]);
function seal(c,i,x,y,w){
  c.drawImage(seals,(i%6)*64,Math.floor(i/6)*64,64,64,Math.round(x),Math.round(y),w,w);
}
function sprite(c,i,x,y,time,scale,seed){
  const f=(Math.floor(time*speeds[i])+seed)&15;
  const u=frames.naturalWidth/2176;
  c.drawImage(frames,f*136*u,i*148*u,136*u,148*u,Math.round(x-68*scale),Math.round(y-120*scale),Math.round(136*scale),Math.round(148*scale));
}
function mark(c,i,x,y,afflictions,time){
  seal(c,i,x,y,11);
  const key=keys[i],remaining=(afflictions[key]-time)/DURATION[key];
  c.fillStyle='#0c0f1f';c.fillRect(x,y+11,11,1);
  c.fillStyle=colors[i];c.fillRect(x,y+11,Math.max(1,Math.ceil(11*Math.min(1,remaining))),1);
}
export function drawAfflictions(c,actor,p,time,height,density,local=false){
  if(!seals||actor.hp<=0)return;
  const enemy=!!actor.kind,boss=actor.kind==='boss',timers=actor.afflictions;
  const h=height*(actor.guardian?1.12:1),lift=actor.kind==='bat'||actor.kind==='wisp'?9:0;
  const x=Math.round(p.x),y=Math.round(p.y-lift),bar=Math.round(y-h-7);
  if(enemy&&!boss&&actor.armor>0)seal(c,timers?.fractured>time?17:16,x-(actor.guardian?37:26),bar-5,13);
  if(!timers)return;
  // Prioritize incapacitation effects. Only one layer is composited for ordinary crowds.
  let first=-1,next=-1;
  for(const name in timers){
    const row=index[name];
    if(!(timers[name]>time)||row===undefined)continue;
    if(first<0||order[row]>=order[first]){next=first;first=row}
    else if(next<0||order[row]>order[next])next=row;
  }
  if(first<0)return;
  if(frames&&density>0){
    const seed=typeof actor.id==='number'?actor.id:actor.id?.charCodeAt?.(0)||0;
    const scale=Math.max(.28,Math.min(1.25,h/106));
    if(next!==-1&&density>.6&&(boss||!enemy||actor.guardian)){
      const alpha=c.globalAlpha;c.globalAlpha=alpha*.64;
      sprite(c,next,x,y,time,scale,seed);
      c.globalAlpha=alpha;
    }
    sprite(c,first,x,y,time,scale,seed);
  }
  // Local and boss timers have their own HUD tracks. Keep world labels legible.
  if(local||boss)return;
  const top=bar-(actor.guardian||!enemy?27:actor.elite?20:14);
  const fill=c.fillStyle;
  mark(c,first,x-(next<0?5:12),top,timers,time);
  if(next>=0)mark(c,next,x+1,top,timers,time);
  c.fillStyle=fill;
}

// Only the two persistent HUD strips have text. Reuse their nodes, update timers
// on the HUD's existing packet cadence, and leave the DOM alone between ticks.
let playerTrack,bossTrack;
function install(){
  const style=document.createElement('style');
  style.textContent=`
  #play .hf-effects{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:3px;max-width:min(90vw,740px);pointer-events:none}
  #play .hf-effects:empty{display:none}
  #play #boss-hud .hf-effects{margin:3px auto 0}
  #play .hf-effect{display:inline-flex;align-items:center;gap:4px;color:var(--ink);font:600 13px/1 system-ui;letter-spacing:0;background:linear-gradient(#182032f5,#080f1aec);border:1px solid #a1815880;border-bottom-color:var(--ink);border-radius:3px;padding:1px 6px 1px 2px;white-space:nowrap}
  #play .hf-effect i{width:25px;height:25px;background-image:url("${source}");background-size:600% 300%}
  #play .hf-effect time{font:700 13px/1 system-ui;font-variant-numeric:tabular-nums;min-width:3ch;color:#fff3d8}
  #play .hf-effects.hf-compact .hf-effect span{display:none}
  @media(max-width:1200px){#play #boss-hud .hf-effect span{display:none}}
  @media(max-width:720px),(max-width:1050px) and (max-height:600px),(pointer:coarse){
    #play .lower-hud .hf-effects{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--screen-bottom) + 132px);width:80vw}
    #play .hf-effect{padding:0 3px 0 0;gap:1px}
    #play .hf-effect span{display:none}
    #play .hf-effect i{width:19px;height:19px}
    #play .hf-effect time{font-size:11px}
  }`;
  document.head.append(style);
  function row(where,label,prepend){
    const root=document.createElement('div');
    root.className='hf-effects';root.setAttribute('aria-label',label);root.setAttribute('role','group');
    if(prepend)where.before(root);else where.append(root);
    return {root,slots:[]};
  }
  playerTrack=row(document.getElementById('experience'),'Your conditions',true);
  bossTrack=row(document.getElementById('boss-hud'),'Boss conditions',false);
}
function updateChip(track,i,name,readout){
  const slots=track.slots;
  let item=slots[i];
  if(!item){
    const node=document.createElement('div'),icon=document.createElement('i'),label=document.createElement('span'),text=document.createElement('time');
    node.className='hf-effect';node.style.setProperty('--ink',colors[i]);
    icon.style.backgroundPosition=(i%6)*20+'% '+Math.floor(i/6)*50+'%';
    label.textContent=name;node.title=name;node.append(icon,label,text);item=slots[i]={node,text};
  }
  if(item.text.textContent!==readout)item.text.textContent=readout;
  if(!item.node.parentNode)track.root.append(item.node);
}
const labels=keys.map(k=>k[0].toUpperCase()+k.slice(1));
function sync(track,actor,time,isBoss){
  const timers=actor?.afflictions;
  let count=0;
  const armor=isBoss&&actor?.armor>0?(timers?.fractured>time?17:16):-1;
  for(let i=0;i<18;i++){
    const remaining=(timers?.[keys[i]]??0)-time;
    if(i===armor){
      updateChip(track,i,'Armor',Math.round(100*actor.armor)+'%');count++;
    }else if(i<16&&remaining>0){
      updateChip(track,i,labels[i],(Math.ceil(10*remaining)/10).toFixed(1)+'s');count++;
    }else if(track.slots[i]?.node.parentNode)track.slots[i].node.remove();
  }
  const compact=count>(isBoss?3:4);
  if(track.compact!==compact){track.root.classList.toggle('hf-compact',compact);track.compact=compact}
}
export function syncStatusHUD(me,boss,time){
  if(!playerTrack){
    if(!me?.afflictions&&!boss?.armor&&!boss?.afflictions)return;
    install();
  }
  sync(playerTrack,me?.down?null:me,time,false);
  sync(bossTrack,boss,time,true);
}
