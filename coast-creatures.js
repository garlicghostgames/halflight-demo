import {attackMotes,enemyGlow,strikeTime} from './enemy-fx.js?build=portfolio-demo-inventory-128';
// Same transparent 160 x 144 cells and foot baseline as strike-beasts and
// strike-horrors. Columns 0–4 and 5–9 are two separate action sequences.
export const COAST_HEIGHTS={crab:37,drowned:52,siren:63,skater:42,medusa:54,leviathan:68};
const rows={crab:0,drowned:1,siren:2,skater:3,medusa:4,leviathan:5,boss:6};
const shadows=[21,14,13,18,13,26,45];
const lights=['#ff7964','#6de7cf','#d481ed','#8285fa','#f67bb9','#54dabf'];
const phaseLight=['#56f3db','#ba76ff','#ff8257'];
const cell=160, height=144, tau=Math.PI*2;
const atlas=typeof Image!=='undefined'?new Image():null;
export const coastArtReady=atlas?new Promise(resolve=>{
  atlas.onload=()=>resolve(true);atlas.onerror=()=>resolve(false);
  atlas.src=new URL('./art/coast-strikes.png',import.meta.url).href;
}):Promise.resolve(false);

export function coastPose(e,t,now){
  const boss=e.kind==='boss',row=rows[e.kind],casting=e.castUntil>now;
  const launch=strikeTime(e,now),since=now-launch,rest=e.recoveryUntil-launch;
  const striking=since>=0&&since<rest;
  const moving=e.motion>.12||Math.abs(e.step||0)>.15;
  if(!boss&&e.frozen>now)return {row,col:0,shift:0};
  if(boss&&e.transitionUntil>now)return {row,col:7,shift:0};
  if(casting||striking){
    // Pattern increments at release. Preserve the same animation through
    // recovery even if a spectator joins during the attack.
    const turn=(e.pattern??0)-(casting?0:1);
    const mode=e.cast?.mode;
    const alternate=boss?['harpoon','undertow','maelstrom'].includes(mode):Boolean(turn&1);
    const line=boss&&mode==='harpoon'?7:row,base=alternate?5:0;
    if(casting){
      const wind=(now-e.castStart)/Math.max(.01,e.castUntil-e.castStart);
      const stage=wind<.14?0:wind<.61?1:2;
      return {row:line,col:base+stage,shift:-Math.round(wind*wind*(3-2*wind)*(boss?5:3))};
    }
    const contact=Math.min(rest*.35,boss?.32:.21);
    const extension=boss?11:e.kind==='drowned'&&alternate?25:e.kind==='leviathan'?14:e.kind==='medusa'&&alternate?20:8;
    return {row:line,col:base+(since<contact?3:4),shift:Math.round(extension*Math.max(0,1-since/contact)**2)};
  }
  const loop=Math.floor(t*8+(Number(e.id)||0))%4;
  if(boss&&moving)return {row:7,col:[0,1,2,3][loop],shift:0};
  if(e.kind==='skater')return {row,col:[0,1,2,4][loop],shift:0};
  if(e.kind==='medusa')return {row,col:[0,1,5,4][Math.floor(t*4)%4],shift:0};
  return {row,col:moving?[0,4,5,9][loop]:0,shift:0};
}

import {drawShoreHD} from './ue-enemy.js?build=portfolio-demo-inventory-128';
export function coastCreature(c,e,x,y,t,now,density=1){
  const boss=e.kind==='boss';
  if(!Object.hasOwn(rows,e.kind)||boss&&e.zone!=='salt'&&!e.widow)return false;
  if(!atlas?.naturalWidth)return true;
  const i=rows[e.kind],pose=coastPose(e,t,now),side=Math.cos(e.facing??0)-Math.sin(e.facing??0)>=0?1:-1;
  const active=e.castUntil>now||e.transitionUntil>now,scale=e.guardian?1.12:1;
  const glow=boss?phaseLight[(e.phase||1)-1]:e.guardian?.color??lights[i];
  const hover=[0,0,6,12,10,0,0][i],rise=Math.round(hover+(hover?Math.sin(t*3+Number(e.id||0))*2:Math.abs(e.step||0)*.7));
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(side*scale,scale);
  c.fillStyle='#080c2299';c.beginPath();c.ellipse(0,0,shadows[i],shadows[i]*.31,0,0,tau);c.fill();
  if(active||boss||hover||e.guardian){
    const z=boss?-53:-COAST_HEIGHTS[e.kind]*.54,r=(boss?65:27)+(active?9:0)+2*Math.sin(t*7);
    enemyGlow(c,glow,0,z,r,active?'ae':'61');
  }
  c.imageSmoothingEnabled=false;
  if(!drawShoreHD(c,e,t,now,pose,pose.shift-80,-139-rise))
    c.drawImage(atlas,pose.col*cell,pose.row*height,cell,height,pose.shift-80,-139-rise,cell,height);
  attackMotes(c,e,pose.shift+Math.round(shadows[i]*.53),-rise,boss?57:Math.round(COAST_HEIGHTS[e.kind]*.56),t,now,glow,density,true);
  if(active||boss||e.guardian||hover){
    const count=Math.round((boss?24:active?8:4)*density);
    for(let j=0;j<count;j++){
      const q=(t*.85+j*.618)%1;
      const X=Math.round((j%2?1:-1)*shadows[i]*(.83+.26*Math.sin(t*2+j*2.3))+pose.shift);
      const Y=Math.round(-q*(boss?108:COAST_HEIGHTS[e.kind])-rise);
      c.fillStyle=glow+(q<.2||q>.8?'65':'cc');c.fillRect(X,Y,1,j%3?1:2);
      if(boss&&j%4===0){c.fillRect(X-1,Y,3,1);c.fillRect(X,Y-2,1,5)}
    }
  }
  if(e.frozen>now||e.rooted>now){
    c.fillStyle=e.frozen>now?'#b0f6ffbf':'#a5d68ebf';
    for(let j=-2;j<=2;j++)c.fillRect(j*5,-rise-6-(j%2)*3,3,8);
  }
  c.restore();return true;
}
