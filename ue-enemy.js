import {useMobileBudget} from './mobile-performance.js?build=portfolio-demo-shoreline-127';
// One cached sprite draw per enemy, regardless of phase, armor or material.
// Source data is rebuilt from Tools/EnemyHD.mjs. The simulation owns all
// action boundaries, including volleys and changing direction during a cast.
import {atlas} from './ue-enemy-data.js?build=portfolio-demo-shoreline-127';
// Keep only the active chapter's decoded images in memory, without duplicate bitmaps.
export const enemyHDReady=Promise.resolve(true);
const compact=useMobileBudget();
async function atlasImage(url,width,height){
 if(typeof Image==='undefined')return null;
 const image=new Image();image.decoding='async';
 try{
  await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=new URL(url,import.meta.url).href;});
  if(image.decode)await image.decode();
  return image.naturalWidth===width&&(!height||image.naturalHeight===height)?image:null;
 }catch{return null;}
}
async function originalImage(i){
 // The mobile world is a logical-pixel canvas: an atlas already authored
 // at 2x does not need two physical source pixels per displayed pixel.
 return (compact&&await atlasImage('./mobile-enemy-'+i+'.webp',1536))||
   atlasImage('./ue-enemy-'+i+'.webp',3072);
}
// Only the active chapter's regional page is resident. Load it in parallel
// with the original bestiary and terrain during the expedition load screen.
import {page as forest} from './ue-region-0.js?build=portfolio-demo-shoreline-127';
import {page as coast} from './ue-region-1.js?build=portfolio-demo-shoreline-127';
import {poseFrame} from './ue-region-sequence.js?build=portfolio-demo-shoreline-127';
const pages=[forest,coast];
const forms={...forest.models,...coast.models};
export const regionHeights=Object.freeze(Object.fromEntries(Object.entries(forms).map(([name,entry])=>[name,entry[1]])));
async function readyPixels(image){
  if(image&&typeof createImageBitmap==='function'){
    try{return await createImageBitmap(image);}catch{/* Older GPUs can use the decoded image. */}
  }
  return image;
}
async function regionalImage(n){
 const page=pages[n],suffix='?art='+page.art;
 return (compact&&await atlasImage('./mobile-region-'+n+'.webp'+suffix,page.width/2,page.height/2))||
   atlasImage('./ue-region-'+n+'.webp'+suffix,page.width,page.height);
}
let resident,pending,serial=0;
function discard(set){
  set?.pixels?.close?.();set?.regional?.close?.();
}
export async function stageEnemies(zone){
  const n=zone==='salt'||zone==='coast'?1:0;
  if(pending?.index===n)return pending.ready;
  if(resident?.index===n){
    if(pending){serial++;pending=null;}
    return;
  }
  const id=++serial;
  const ready=(async()=>{
    // Low-memory touch devices keep the existing compact bestiary for ordinary
    // enemies and use the chapter-specific page only for the new enemies.
    const lowMemory=typeof navigator!=='undefined'&&navigator.deviceMemory<=4&&globalThis.matchMedia?.('(pointer: coarse)').matches;
    const [pixels,regional]=await Promise.all([lowMemory?null:originalImage(n),regionalImage(n)]);
    const next={index:n,pixels,regional};
    if(id!==serial){discard(next);return;}
    discard(resident);resident=next;
  })();
  pending={index:n,ready};
  try{await ready;}finally{if(id===serial)pending=null;}
}
// Sprite anchors use the contact point on the ground, including flying poses.
// All material accents and motes are baked into each individual frame.
const emergency=[atlas.husk,atlas.drowned];
export function drawRegionalEnemy(c,e,x,y,t,now){
  const form=forms[e.kind];
  if(!form)return false;
  const n=form[0],img=resident?.index===n?resident.regional:null;
  if(!img&&resident?.index!==n&&!pending)void stageEnemies(e.zone);
  const casting=e.castUntil>now||e.recoveryUntil>now;
  const angle=(casting?e.castDir:null)??e.facing??0;
  const side=Math.cos(angle)-Math.sin(angle)>0?1:-1;
  const scale=e.guardian?1.12:1,shadow=form[1]*(form[3]?.2:.31);
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(side*scale,scale);
  c.fillStyle=form[3]?'#080a154f':'#080a1585';
  c.beginPath();c.ellipse(0,0,shadow,shadow*.31,0,0,Math.PI*2);c.fill();
  if(img){
    const p=form[2][poseFrame(e,t,now)];
    const u=img.naturalWidth/pages[n].width;
    c.drawImage(img,p[0]*u,p[1]*u,p[2]*u,p[3]*u,p[4],p[5],p[2]*.5,p[3]*.5);
  }else if(!stamp(c,emergency[n],0,-80,-139)){
    // The enemy remains a visible, targetable silhouette even if an image is
    // missing or unsupported (e.g. cached/offline mobile sessions).
    const h=form[1],a=['#91cda5','#85c5e6','#dfa078'][n];
    c.fillStyle='#181c25';c.strokeStyle=a;c.lineWidth=2;
    c.beginPath();c.moveTo(-h*.22,0);c.lineTo(-h*.29,-h*.48);c.lineTo(-h*.16,-h*.8);c.lineTo(0,-h);c.lineTo(h*.2,-h*.78);c.lineTo(h*.29,-h*.45);c.lineTo(h*.2,0);c.closePath();c.fill();c.stroke();
    c.fillStyle=a;c.fillRect(-h*.12,-h*.74,h*.08,h*.045);c.fillRect(h*.06,-h*.74,h*.08,h*.045);
  }
  c.restore();
  return true;
}
const morcant=['morcant','morcantP1','morcantP2'];
const widow=['widow','widowP1','widowP2'];
const harpoon=['harpoon','harpoonP1','harpoonP2'];

function stamp(c,record,j,x,y){
  if(!record)return false;
  const img=resident?.index===record[0]?resident.pixels:null,cell=record[1][j];
  if(!img||!cell)return false;
  const u=img.naturalWidth/3072;
  c.drawImage(img,cell[0]*u,cell[1]*u,cell[2]*u,cell[3]*u,x+cell[4],y+cell[5],cell[2]*.5,cell[3]*.5);
  return true;
}
export function drawForestHD(c,e,t,frame,action,frozen,x,y){
  if(resident?.index!==0||!resident.pixels)return false;
  const boss=e.kind==='boss',record=atlas[boss?morcant[(e.phase||1)-1]:e.kind];
  if(!record)return false;
  let slot=frame;
  if(!action&&(!frozen||boss)){
    const stride=e.motion>.12||Math.abs(e.step||0)>.15;
    const phase=stride&&Number.isFinite(e.walkPhase)?e.walkPhase*(4/Math.PI):t*(stride?12:e.kind==='bat'?12:7)+(Number(e.id)||0)*.63;
    slot=record[2]+(stride?8:0)+(Math.floor(phase)&7);
  }
  return stamp(c,record,slot,x,y);
}
export function drawShoreHD(c,e,t,now,pose,x,y){
  if(resident?.index!==1||!resident.pixels)return false;
  const boss=e.kind==='boss',record=atlas[boss?(pose.row===7?harpoon:widow)[(e.phase||1)-1]:e.kind];
  if(!record)return false;
  let slot=pose.col;
  if(!(e.castUntil>now||e.transitionUntil>now||e.frozen>now||e.attackAt>=0&&e.recoveryUntil>now&&e.attackAt<=now)){
    const stride=e.motion>.12||Math.abs(e.step||0)>.15;
    const phase=t*(stride?12:e.kind==='skater'?10:7)+(Number(e.id)||0)*.63;
    slot=record[2]+(stride?8:0)+(Math.floor(phase)&7);
  }
  return stamp(c,record,slot,x,y);
}
export function drawAshHD(c,e,pose,x,y){return false;}
