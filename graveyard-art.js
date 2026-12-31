// One shared texture contains the chapel masonry, graves, ground
// shadows, inlays and foliage. Contacts use the same footprints as world.js.
import {REST,GRAVE_SITES} from './grave-layout.js?build=portfolio-demo-moonlit-133';
import {drawHollowwoodGrave} from './hollowwood-art.js?build=portfolio-demo-moonlit-133';
let sheet=null;
export const graveReady=typeof Image==='undefined'?Promise.resolve(false):
 (async()=>{const sprite=new Image();sprite.decoding='async';
  await new Promise((yes,no)=>{sprite.onload=yes;sprite.onerror=no;sprite.src=new URL('./ue-hollowrest.png',import.meta.url).href;});
  if(sprite.decode)await sprite.decode();
  sheet=sprite;return true;
 })().catch(()=>false);
// Source atlas coordinates expressed in logical pixels, packed at 2x.
export const sections={
 chapel:[0,540,190,204,95,154,76],vault:[190,540,154,170,77,129,58],
 monument:[346,540,84,106,42,90,30],lantern:[430,540,58,79,29,65,15],
 wall0:[490,540,125,105,62,64,53], wall1:[618,540,125,105,62,64,53], wall2:[746,540,125,105,62,64,53],
 ...Object.fromEntries(Array.from({length:5},(_,i)=>['grave'+i,[350+i*69,660,68,84,34,61,20]]))
};
const frames=GRAVE_SITES.map(g=>sections[g.kind+(['wall','grave'].includes(g.kind)?g.variant:'')]);
const frame=g=>frames[g.i];
const {sin,cos,round}=Math;
function gleam(c,x,y,r,tone,amount){
 const was=c.globalAlpha;c.globalAlpha=amount*was;
 c.drawImage(sheet,(870+tone*42)*2,680*2,84,84,x-r,y-r,r*2,r*2);c.globalAlpha=was;
}
function flame(c,x,y,t,holy,scale=1){
 const w=sin(t*9)+.7*sin(t*13);
 gleam(c,x,y,scale*(19+w*2),holy?0:1,.85);
 c.fillStyle=holy?'#ffae4c':'#bd7cef';
 c.fillRect(x-2,y-4,4,6);c.fillRect(x-1+w,y-6+w,2,4);
 c.fillStyle=holy?'#fff6af':'#ecffff';c.fillRect(x-1,y-3,2,4);
}
export function layHollowrest(c,project,onScreen,sorted,t,encounter,detail=1){
 if(!sheet)return;
 const at=project(REST.x,REST.y);
 if(!onScreen(at,484,353,288))return;
 const x=at.x,y=at.y,holy=!!encounter?.done;
 c.drawImage(sheet,0,0,1920,1072,x-480,y-268,960,536);
 if(onScreen(at,111)){
  c.save();
  // The unquiet spirits converge when a wave starts, then ascend as
  // votive sparks when the last restless soul is put to rest.
  const pulse=t*(encounter?.active?1.2:.62);
  c.translate(x,y);c.scale(1,9/17);
  const n=round(10*detail);
  for(let i=0;i<n;i++){
    const a=i*6.283/n+pulse*.29,h=(t*.28+i*.619)%1,d=43+sin(t+i*2)*3;
    const u=cos(a)*d,v=sin(a)*d-h*h*49;
    c.globalAlpha=(.55+.42*sin(i+1.9*t))*sin(h*Math.PI);
    gleam(c,u,v,13,holy?0:1,.9);
    c.fillStyle=holy?'#ffea91':'#eac4ff';c.fillRect(u-1,v-2,2,4);
  }
  c.restore();
 }
 for(const g of GRAVE_SITES){
  const p=project(g.x,g.y),f=frame(g);
  if(onScreen(p,f[4],f[5],f[3]-f[5]))sorted.push({grave:g,holy,p,d:g.x+g.y+(g.kind==='chapel'?1.5:g.kind==='vault'?1:.04)});
 }
}
export function drawGraveSprite(c,item,t,heroes,detail=1){
 const {grave:g,p,holy}=item,[u,v,w,h,ox,oy,reach]=frame(g);
 c.save();c.translate(p.x,p.y);if(g.mirror)c.scale(-1,1);
 if(heroes.some(q=>Math.abs(q.x-p.x)<reach+5&&q.y<=p.y+12&&p.y-q.y<oy-3))c.globalAlpha*=.42;
 const newArt=drawHollowwoodGrave(c,g.kind);
 if(!newArt)c.drawImage(sheet,u*2,v*2,w*2,h*2,-ox,-oy,w,h);
 t+=g.i*.742;
 if(g.kind==='lantern')flame(c,newArt?7:0,newArt?-28:-34,t,true,newArt?.63:1);
 if(g.kind==='chapel'||g.kind==='vault'){
  const k=g.kind==='chapel'?1:.77;c.scale(k,k);
  if(newArt){gleam(c,-27,-25,15,0,.40+.05*sin(t*7));gleam(c,27,-25,15,0,.40+.05*sin(t*6));}
  else{flame(c,-31,0,t,true);flame(c,31,0,t+2,true);}
  gleam(c,0,-41,31,holy?0:1,.47+.21*sin(t*2));
  if(holy)gleam(c,0,-73,32,0,.85+.13*sin(t*2));
  for(let i=0;i<5*detail;i++){
   const a=(t*.25+i*.218)%1;
   c.fillStyle=holy?'#ffe295':'#ecc3fe';c.fillRect(round(sin(t*.84+i*7.2)*12),round(6-a*49),1,2);
  }
 }
 if(g.kind==='monument'){
   const y=(newArt?-14:-49)+sin(t*1.7)*2;
   if(newArt)gleam(c,13,y,13,holy?0:1,.35+.06*sin(t*6));else flame(c,0,y,t,holy,.81);
 }
 if(detail>0&&g.kind==='grave'&&!holy&&g.i%4===1){
  const x=5*cos(t),y=-26+sin(t*2)*3;
  gleam(c,x,y,12,1,.5);c.fillStyle='#e0c2fe';c.fillRect(x-.75,y-1,1.5,2);
 }
 c.restore();
}