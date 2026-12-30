// The first 20 rows match the campaign's class order. Columns follow
// the armour families, including the matching weapon for each full set.
import {matchingWeapon} from './armor-sets.js?build=portfolio-demo-inventory-128';
import {GEAR_BASES} from './gear-bases.js?build=portfolio-demo-inventory-128';
import {DEFAULT_WEAPONS} from './weapons.js?build=portfolio-demo-inventory-128';
export const classes=Object.keys(DEFAULT_WEAPONS);
export const bottles=['flask','iron','ember','haste','stoneblood','focus','fortune','elixir'];
export const stones=['split','echo','blood','sunward','keen'];
export const cellSize=112, columns=13, rows=12;
const weaponCells=new Map(),gearCells=new Map(),known=new WeakMap();
for(const [y,role] of classes.entries())for(let x=0;x<columns;x++){
  const w=matchingWeapon(x,role);
  if(w)weaponCells.set(w.id,x+y*columns);
}
for(const [y,line] of Object.values(GEAR_BASES).entries())
  for(const [x,name] of line.entries())gearCells.set(name,x+(5+y)*columns);
gearCells.set('Sabaton',gearCells.get('Sabaton Boots'));
export function cellOf(it){
  if(!it)return -1;
  if(it.weaponId)return weaponCells.get(it.weaponId)??-1;
  if(it.potion||it.sigil){
    const i=it.potion?bottles.indexOf(it.potion):stones.indexOf(it.sigil);
    return i<0?-1:11*columns+i+(it.sigil?8:0);
  }
  const name=it.name;
  if(typeof name!=='string'||!name)return -1;
  const cached=known.get(it);if(cached?.name===name)return cached.id;
  const last=name.lastIndexOf(' '),prev=name.lastIndexOf(' ',last-1);
  const id=gearCells.get(name.slice(prev+1))??gearCells.get(name.slice(last+1))??-1;
  known.set(it,{name,id});return id;
}
function load(file){
  const src='./ue-gear-'+file+'.webp';
  if(typeof Image==='undefined')return {src};
  const image=new Image();
  const ready=new Promise(ok=>{image.onerror=()=>ok();image.onload=()=>image.decode?image.decode().then(ok,ok):ok();});
  image.src=src;
  return {src,image,ready};
}
const forge=load('icons'), gild=load('vaults');
export const gearReady=Promise.all([forge.ready,gild.ready]);
export function forgeIcon(it){
  const id=cellOf(it);
  if(id<0||!forge.image?.naturalWidth)return null;
  const el=document.createElement('i');
  el.setAttribute('aria-hidden','true');
  el.className='item-icon hf-forged'+(it.potion||it.sigil?' illustrated-shop-icon':'');
  el.style.backgroundImage='url('+forge.src+')';
  el.style.backgroundSize=columns*100+'% '+rows*100+'%';
  el.style.backgroundPosition=(100*(id%columns)/(columns-1))+'% '+(100*Math.floor(id/columns)/(rows-1))+'%';
  return el;
}
export function forgeDrop(c,it,x,y){
  if(!forge.image?.naturalWidth)return false;
  const id=cellOf(it);if(id<0)return false;
  const size=it.weaponId?25:21;
  const smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;
  c.drawImage(forge.image,(id%columns)*cellSize,Math.floor(id/columns)*cellSize,cellSize,cellSize,Math.round(x-size*.5),Math.round(y-size),size,size);
  c.imageSmoothingEnabled=smooth;return true;
}
const sites={coast:1,salt:1};
// Each network snapshot can contain a new object for the same chest.
const openedAt=new Map();
export function drawVault(c,zone,box,x,y,t){
  if(!gild.image?.naturalWidth)return false;
  const site=sites[zone]??0;
  let frame=0;
  if(typeof box==='boolean')frame=box?12:0;
  else{
    const key=box.id??box;
    if(!box.opened){
      if(openedAt.size>=128&&!openedAt.has(key))openedAt.delete(openedAt.keys().next().value);
      openedAt.set(key,-1);
    }
    else{
      let at=openedAt.get(key);
      if(at===-1)openedAt.set(key,at=t);
      frame=at==null||at>t?12:Math.max(1,Math.min(12,Math.floor((t-at)*36)+1));
      if(frame===12)openedAt.delete(key);
    }
  }
  const smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;
  c.drawImage(gild.image,frame*112,site*112,112,112,Math.round(x)-20,Math.round(y)-36,40,40);
  c.imageSmoothingEnabled=smooth;
  return true;
}
export function seal(c,family,x,y,size){
  if(!gild.image?.naturalWidth)return;
  c.drawImage(gild.image,family*112,224,112,112,x-size/2,y-size/2,size,size);
}
export const socket={
  greatsword:[0,-3,15],sword:[0,-3,13],rapier:[0,-2,10],daggers:[0,-3,9],sickles:[0,-4,9],
  longbow:[12,-9,10],recurvedBow:[14,-9,10],thornbow:[12,-9,10],runebow:[12,-9,9],
  axe:[0,-26,14],copperaxe:[0,-25,14],staff:[0,-25,12],orbStaff:[0,-24,12],crystalStaff:[0,-24,12],
  froststaff:[0,-23,11],greenstaff:[0,-21,12],crossbow:[0,-18,13],bonescythe:[0,-32,15],
  mace:[0,-26,11],hammer:[0,-31,15],flail:[0,-24,10],pistol:[-5,-6,9],grimoire:[0,-4,10],
  astralsword:[0,-3,14],stormfist:[0,-3,11],lute:[0,4,11],flask:[0,-7,9],clockstaff:[0,-19,9],
  trident:[0,-21,11],marionette:[0,-1,9]
};
export function inlay(c,w,time,charge,quality){
  if(!gild.image?.naturalWidth)return;
  const k=weaponCells.get(w.id),anchor=socket[w.shape];
  if(k==null||!anchor)return;
  const [x,y,d]=anchor;
  seal(c,k%13,x,y,d);
  if(charge>.16||quality>=3){
    const s=.5+.5*Math.sin(time*4.8+k);
    if(s>.58||charge>.5){
      c.fillStyle=w.accent;
      c.fillRect(x-2.6,y-.5,5.2,1);c.fillRect(x-.5,y-3,1,6);
      c.fillStyle='#ffffec';c.fillRect(x-1,y-1,2,2);
    }
  }
}
