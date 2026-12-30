import {WEAPONS,weaponFor,GEAR_SLOTS} from './weapons.js?build=portfolio-demo-shoreline-127';
import {GEAR_BASES} from './gear-bases.js?build=portfolio-demo-shoreline-127';
import {setForItem,ARMOR_SETS} from './armor-sets.js?build=portfolio-demo-shoreline-127';

// Derive the same affix for old saves, shop stock, drops, and replicated items.
// No additional random draws, saved fields or network traffic.
const effects={
 physical:'Bleeding',blood:'Bleeding',earth:'Fractured or Staggered',fire:'Burning',
 ice:'Chilled or Frozen',lightning:'Shocked',poison:'Poisoned',nature:'Rooted',
 water:'Drenched',holy:'Exposed',shadow:'Weakened',arcane:'Unstable or Weakened'
};
const byFamily={
 wayfarer:'physical',ironbound:'earth',cinderpeak:'fire',frostwing:'ice',hart:'nature',
 wolfjaw:'blood',moonwitch:'arcane',sunspire:'holy',raven:'lightning',tidescale:'water',
 lotus:'poison',wraith:'shadow',phoenix:'fire'
};
const starters={
 gunslinger:'physical',prism:'arcane',spellbow:'arcane',astral:'arcane',tempest:'lightning',
 bard:'arcane',alchemist:'poison',chronist:'arcane',tideborn:'water',puppet:'shadow'
};
// Named weapons retain their identity even when worn with a differently themed set.
const named={
 physical:'wardens-steel rangers-yew shades-fangs glass-rapier kings-ransom brasswind rook kestrel',
 nature:'ironroot-axe briar-sting wildsong hazelthorn rosebrier willow-wand autumn-crook elderheart',
 holy:'dawn-breaker keepers-bell solstice-mace daystar',
 arcane:'lunar-bow star-shard astral-spire soul-rake',
 water:'moon-edge moon-orb',poison:'nightbloom',
 shadow:'duskfall wraith-needles dirge widows-hook grave-tithe pale-harvest',
 ice:'frostbough rimewood hoarfrost ice-spindle aurora-prism winterglass',
 blood:'crescent-reapers redfang rust-howler bloodlock',fire:'hexers-ember cinder-crystal cindermaw',
 earth:'twin-crags sanctum-maul',lightning:'star-chime thunderlock'
};
const weaponElements=new Map();
for(const [element,ids] of Object.entries(named))for(const id of ids.split(' '))weaponElements.set(id,element);
for(const w of Object.values(WEAPONS)){
 if(weaponElements.has(w.id))continue;
 const family=setForItem({weaponId:w.id})?.id;
 weaponElements.set(w.id,(family==='wayfarer'&&starters[w.classId])||byFamily[family]||'physical');
}
export function weaponElement(p){return weaponElements.get(weaponFor(p).id)??'physical';}

const jewelry={};
for(const slot of ['ring1','amulet']){
 jewelry[slot]=new Map(GEAR_BASES[slot].map((base,index)=>[base,byFamily[ARMOR_SETS[index].id]]));
}
function jewelryElement(item){
 if(typeof item.name!=='string')return;
 const names=jewelry[item.slot==='ring2'?'ring1':item.slot],last=item.name.lastIndexOf(' ');
 return names.get(item.name.slice(item.name.lastIndexOf(' ',last-1)+1))??names.get(item.name.slice(last+1));
}
const slots=Object.keys(GEAR_SLOTS),empty=Object.freeze([]),cache=new WeakMap();
export const ELEMENT_GEAR_CAP=.20;
export function itemStatus(item){
 if(!item||item.sigil||item.potion||!Object.hasOwn(GEAR_SLOTS,item.slot)||!Number.isInteger(item.rarity)||item.rarity< -1||item.rarity>4)return null;
 const weapon=item.slot==='weapon',jewel=item.slot==='ring1'||item.slot==='ring2'||item.slot==='amulet';
 if(!weapon&&item.weaponId)return null;
 const element=weapon?weaponElements.get(item.weaponId):jewel?jewelryElement(item):byFamily[setForItem(item)?.id];
 if(!element)return null;
 // Starting equipment gets the innate weapon roll only. Bonuses use half-points.
 const units=item.rarity<0?0:weapon?4+2*item.rarity:(jewel?2:1)+item.rarity;
 return {element,chance:units/200};
}

// The hit path checks eight immutable item references. Aggregate once per swap,
// including swaps that mutate the existing equipment object in place.
export function equippedProcs(p){
 const equipment=p?.equipment;
 if(!equipment)return empty;
 let entry=cache.get(equipment);
 if(entry&&entry.classId===p.classId){
  let i=0;
  while(i<slots.length&&entry.items[i]===equipment[slots[i]])i++;
  if(i===slots.length)return entry.procs;
 }
 const items=slots.map(slot=>equipment[slot]),totals=new Map();
 for(let i=0;i<slots.length;i++){
  const item=items[i];
  if(!item||item.classId&&p.classId&&item.classId!==p.classId)continue;
  if(item.slot!==slots[i]&&!(slots[i]==='ring2'&&item.slot==='ring1'))continue;
  const proc=itemStatus(item);
  if(!proc?.chance)continue;
  totals.set(proc.element,(totals.get(proc.element)??0)+Math.round(proc.chance*200));
 }
 const procs=Object.freeze(Array.from(totals,([element,n])=>Object.freeze({element,chance:Math.min(ELEMENT_GEAR_CAP,n/200)})));
 cache.set(equipment,{classId:p.classId,items,procs,totals});
 return procs;
}

export const percentPoints=chance=>Math.round(chance*200)/2;
export const elementTitle=element=>element.charAt(0).toUpperCase()+element.slice(1);
export const statusName=element=>effects[element];

export function statusComparisonRows(item,previous,player){
 const incoming=itemStatus(item),worn=itemStatus(previous);
 const elements=new Set();
 if(incoming?.chance)elements.add(incoming.element);
 if(worn?.chance)elements.add(worn.element);
 if(player?.equipment&&elements.size)equippedProcs(player);
 const totals=cache.get(player?.equipment)?.totals;
 const rows=[];
 for(const element of elements){
  const old=element===worn?.element?percentPoints(worn.chance):0;
  const value=element===incoming?.element?percentPoints(incoming.chance):0;
  if(totals){
   // Display effective totals for swaps that also change an armor set.
   const held=(totals.get(element)??0)/2;
   rows.push({label:elementTitle(element)+' bonus',old:Math.min(held,percentPoints(ELEMENT_GEAR_CAP)),value:Math.max(0,Math.min(held-old+value,percentPoints(ELEMENT_GEAR_CAP))),unit:'%'});
  }else rows.push({label:elementTitle(element)+' bonus',old,value,unit:'%'});
 }
 return rows;
}
