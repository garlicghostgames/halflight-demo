import {GEAR_BASES} from './gear-bases.js?build=portfolio-demo-shoreline-127';
import {DEFAULT_WEAPONS,LOOT_WEAPONS,WEAPONS,SET_WEAPON_FAMILIES} from './weapons.js?build=portfolio-demo-shoreline-127';

export const ARMOR_SLOTS=Object.freeze(['helmet','chest','gloves','boots']);
const stats=(power,guard,vital)=>Object.freeze({power,guard,vital});
const none=stats(0,0,0);

// Keep the four armor rows aligned with the existing loot illustrations.
// The second bonus stacks on the first. Jewelry never occupies a set slot.
export const ARMOR_SETS=Object.freeze([
  ['Wayfarer',  stats(4,2,18), stats(2,1,10)],
  ['Ironbound', stats(0,6,12), stats(0,3, 8)],
  ['Cinderpeak',stats(8,1, 0), stats(4,0, 6)],
  ['Frostwing', stats(2,4,14), stats(1,2, 8)],
  ['Hart',      stats(3,1,28), stats(2,0,16)],
  ['Wolfjaw',   stats(7,0,14), stats(5,0, 0)],
  ['Moonwitch', stats(5,3, 6), stats(3,1, 6)],
  ['Sunspire',  stats(2,3,22), stats(0,2,14)],
  ['Raven',     stats(6,2, 6), stats(3,2, 0)],
  ['Tidescale', stats(1,4,22), stats(1,1,14)],
  ['Lotus',     stats(2,6,28), stats(2,3,16)],
  ['Wraith',    stats(8,4,12), stats(5,2, 6)],
  ['Phoenix',   stats(11,1,14),stats(7,0,10)]
].map(([name,bonus,weaponBonus],index)=>Object.freeze({
  index,id:name.toLowerCase(),name,unique:index>=10,bonus,weaponBonus,
  combined:stats(bonus.power+weaponBonus.power,bonus.guard+weaponBonus.guard,bonus.vital+weaponBonus.vital)
})));

const byBase=Object.fromEntries(ARMOR_SLOTS.map(slot=>[slot,new Map(GEAR_BASES[slot].map((base,i)=>[base,ARMOR_SETS[i]]))]));
byBase.boots.set('Sabaton',byBase.boots.get('Sabaton Boots'));
const byWeapon=new Map(),weaponsByClass=new Map();
for(const [classId,starter] of Object.entries(DEFAULT_WEAPONS)){
  const drops=LOOT_WEAPONS[classId].map(id=>WEAPONS[id]);
  const original=drops.find(w=>!w.signature&&!w.relic&&!w.arsenal);
  const weapons=[WEAPONS[starter],original,...SET_WEAPON_FAMILIES.map(name=>WEAPONS[name+'-'+classId]),
    ...drops.filter(w=>w.signature),drops.find(w=>w.relic)];
  weaponsByClass.set(classId,weapons);
  weapons.forEach((w,i)=>byWeapon.set(w.id,ARMOR_SETS[i]));
}
function resolveSet(value){
  if(typeof value==='string')return ARMOR_SETS.find(s=>s.id===value);
  return ARMOR_SETS[typeof value==='number'?value:value?.index];
}
export function matchingWeapon(set,classId){
  return weaponsByClass.get(classId)?.[resolveSet(set)?.index]??null;
}

export function setForItem(item){
  if(!item)return null;
  if(item.weaponId)return byWeapon.get(item.weaponId)??null;
  const {slot,name}=item;
  if(!Object.hasOwn(byBase,slot)||typeof name!=='string')return null;
  // Resolve longer names first, e.g. Raven Mantle before Mantle. Prefixes
  // added by the rarity generator or the merchant do not change membership.
  const last=name.lastIndexOf(' '),previous=name.lastIndexOf(' ',last-1);
  return byBase[slot].get(name.slice(previous+1))??byBase[slot].get(name.slice(last+1))??null;
}
function piece(equipment,slot,classId){
  const item=equipment[slot];
  if(item?.slot!==slot||item.weaponId||item.classId&&item.classId!==classId)return null;
  return setForItem(item);
}
function matches(equipment,classId,set){
  const w=equipment.weapon;
  return !!set&&!!w&&(!w.classId||w.classId===classId)&&matchingWeapon(set,classId)?.id===w.weaponId;
}

// The stat path only needs a completed set. Avoid allocating a partial
// progress table in combat and repeated per-player snapshots.
export function activeArmorSet(equipment,classId){
  const set=piece(equipment,'helmet',classId);
  if(!set||piece(equipment,'chest',classId)!==set||piece(equipment,'gloves',classId)!==set||piece(equipment,'boots',classId)!==set)return null;
  return set;
}
export function setBonus(equipment,classId){
  const set=activeArmorSet(equipment,classId);
  return !set?none:matches(equipment,classId,set)?set.combined:set.bonus;
}
export function armorAppearance(equipment,classId){
  const set=activeArmorSet(equipment,classId);
  return {armorSet:set?.id??null,matchedWeapon:matches(equipment,classId,set)};
}

// The UI can inspect a specific set or the best partial match, breaking
// ties in equipment-slot order. Both comparisons use the actual bonuses.
export function setStatus(equipment={},classId,requested){
  const counts=new Map();
  for(const slot of ARMOR_SLOTS){
    const set=piece(equipment,slot,classId);
    if(set)counts.set(set,(counts.get(set)??0)+1);
  }
  let set=resolveSet(requested)??null;
  if(requested==null)for(const [candidate,n] of counts)if(n>(counts.get(set)??0))set=candidate;
  const count=counts.get(set)??0,complete=count===ARMOR_SLOTS.length;
  const weaponMatches=matches(equipment,classId,set),matched=complete&&weaponMatches;
  return {set,count,complete,matched,weaponMatches,bonus:matched?set.combined:complete?set.bonus:none};
}
