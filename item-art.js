import {forgeIcon,forgeDrop} from './ue-gear.js?build=portfolio-demo-inventory-128';
import {gearArt} from './gear-bases.js?build=portfolio-demo-inventory-128';
import {illustratedShopIcon,detailedShopArt} from './shop-item-art.js?build=portfolio-demo-inventory-128';
import {WEAPONS,DEFAULT_WEAPONS,LOOT_WEAPONS} from './weapons.js?build=portfolio-demo-inventory-128';
export const ARMORY=[];
// Atlas order is independent of the display prefix and rarity of each roll.
const gear=['Hood','Visor','Crown','Vestments','Brigandine','Mantle','Grips','Gauntlets','Handwraps','Greaves','Treads','Sabaton','Band','Signet','Loop','Talisman','Pendant','Reliquary'];
const weapons=['wardens-steel','moon-edge','ironroot-axe','dawn-breaker',
  'rangers-yew','frostbough','briar-sting','lunar-bow',
  'hexers-ember','moon-orb','cinder-crystal','star-shard',
  'shades-fangs','wraith-needles','crescent-reapers','glass-rapier',
  'keepers-bell','sanctum-maul','star-chime','solstice-mace'];
const relics=['duskfall','wildsong','astral-spire','nightbloom','daystar'];
const slots={helmet:1,chest:4,gloves:7,boots:9,ring1:12,ring2:13,amulet:15};
export function iconFor(item){
  if(item.weaponId&&WEAPONS[item.weaponId]?.newArsenal)return WEAPONS[item.weaponId].newArsenal;
  if(item.weaponId&&WEAPONS[item.weaponId]?.arsenal)return WEAPONS[item.weaponId].arsenal;
  const detailed=detailedShopArt(item);
  if(detailed)return {atlas:'shop-detailed',x:detailed.column,y:detailed.row,cols:5,rows:2};
  if(!item.weaponId&&item.name){const art=gearArt(item);if(art)return art;}
  if(item.potion){
    const i={flask:1,iron:2,ember:3}[item.potion]??1;
    return {atlas:'market',x:i%2,y:i>>1,cols:2,rows:2};
  }
  const armory=ARMORY.indexOf(item.weaponId);
  if(armory>=0)return {atlas:'armory',x:armory%5,y:Math.floor(armory/5),cols:5,rows:5};
  const relic=relics.indexOf(item.weaponId);
  if(relic>=0)return {atlas:'relics',x:relic,y:0,cols:5,rows:1};
  const weapon=!!item.weaponId;
  const index=weapon?weapons.indexOf(item.weaponId):gear.indexOf(item.name?.endsWith('Sabaton Boots')?'Sabaton':item.name?.split(' ').at(-1));
  const i=index<0?slots[item.slot]??0:index;
  const cols=weapon?4:3,rows=weapon?5:6;
  return {atlas:weapon?'weapons':'gear',x:i%cols,y:Math.floor(i/cols),cols,rows};
}
export function itemIcon(item){
  const crest=forgeIcon(item);if(crest)return crest;
  const illustrated=["flask","iron","ember"].includes(item?.potion)?null:illustratedShopIcon(item);if(illustrated)return illustrated;
  if(item?.sigil||item?.color&&item?.potion){const el=document.createElement('i');el.className='item-icon';el.setAttribute('aria-hidden','true');el.style.color=item.color;const stamp=item.sigil?'<path d="M24 5l16 19-16 19L8 24zM14 24h20M24 14v20"/>':'<path d="M18 6h12v8l-3 4 11 12Q43 42 24 43T10 30l11-12-3-4zM14 30h20M20 35h8"/>';el.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="currentColor" opacity=".10"/><g stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">'+stamp+'</g></svg>';return el;}
  const {atlas,x,y,cols,rows}=iconFor(item);
  const el=document.createElement('i');el.className='item-icon';
  el.setAttribute('aria-hidden','true');
  el.style.backgroundImage='url(./art/loot-'+atlas+'.png)';
  el.style.backgroundSize=cols*100+'% '+rows*100+'%';
  el.style.backgroundPosition=(100*x/(cols-1))+'% '+(100*y/Math.max(1,rows-1))+'%';
  return el;
}
export function drawDrop(c,sheets,item,x,y){
  if(forgeDrop(c,item,x,y))return true;
  const {atlas,x:col,y:row,cols,rows}=iconFor(item);
  const img=sheets[atlas]?.image;if(!img?.naturalWidth)return false;
  const sw=img.naturalWidth/cols,sh=img.naturalHeight/rows;
  const size=item.weaponId?23:18;
  c.drawImage(img,col*sw,row*sh,sw,sh,Math.round(x-size/2),Math.round(y-size),size,size);
  return true;
}
