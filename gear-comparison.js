import {itemStatus} from './item-status.js?build=portfolio-demo-inventory-128';
import {setStatus,setForItem,setBonus} from './armor-sets.js?build=portfolio-demo-inventory-128';
import {WEAPONS,GEAR_SLOTS} from './weapons.js?build=portfolio-demo-inventory-128';
import {weaponPerformance} from './character-stats.js?build=portfolio-demo-inventory-128';
// Ground actions use the same eligible pickup radius, not a separate one-tile test.
export const GROUND_GEAR_REACH=1.72;
export const inSalvageRange=(hero,drop)=>!!hero&&!!drop&&hero.zone===drop.zone&&Math.hypot(hero.x-drop.x,hero.y-drop.y)<GROUND_GEAR_REACH;
export const stepCloser='Move closer to the item';
export const ringScore=item=>(Number(item?.power)||0)+(Number(item?.guard)||0)+(Number(item?.vital)||0)/4;
export function quickSlot(item,equipment){
 if(item.slot!=='ring1')return item.slot;
 if(!equipment.ring1)return 'ring1';
 if(!equipment.ring2)return 'ring2';
 return ringScore(equipment.ring1)<ringScore(equipment.ring2)?'ring1':'ring2';
}
/** Explicit ground actions may equip or salvage any eligible gear, regardless of upgrade value. */
export function groundGearAssessment(item,equipment={},classId=null){
 const slot=item&&Object.hasOwn(GEAR_SLOTS,item.slot)?quickSlot(item,equipment):null;
 const previous=slot?equipment[slot]:null;
 const valid=!!slot&&!item.potion&&(!item.classId||item.classId===classId)&&
  (slot!=='weapon'||!!WEAPONS[item.weaponId]&&WEAPONS[item.weaponId].classId===classId&&item.classId===classId);
 return {allowed:valid,slot,previous,reason:valid?'':'Not compatible gear'};
}

/** Conservative one-button salvage: never destroy a useful increase or unique ability. */
export function quickSalvageAssessment(item,equipment={},context={}){
 const slot=item&&Object.hasOwn(GEAR_SLOTS,item.slot)?quickSlot(item,equipment):null;
 const previous=slot?equipment[slot]:null;
 const stop=reason=>({allowed:false,reason,slot,previous});
 if(!slot||item.potion||item.classId&&context.classId&&item.classId!==context.classId)return stop('Not compatible gear');
 if(!previous)return stop('Empty equipment slot');
 for(const [key,name] of [['power','Power'],['guard','Guard'],['vital','Vitality']])if((Number(item[key])||0)>(Number(previous[key])||0))return stop(name+' increase');
 const incomingProc=itemStatus(item),priorProc=itemStatus(previous);
 if(incomingProc?.chance>0){
  if(!priorProc||priorProc.chance<=0||incomingProc.element!==priorProc.element)return stop('New elemental status');
  if(incomingProc.chance>priorProc.chance)return stop('Higher status chance');
 }
 const set=setForItem(item);
 if(set&&set.id!==setForItem(previous)?.id){
  const status=setStatus(equipment,context.classId??item.classId,set);
  if(set.unique||status.count||status.weaponMatches)return stop('Missing '+set.name+' set piece');
 }
 if(slot==='weapon'){
  const incoming=WEAPONS[item.weaponId],equipped=WEAPONS[previous.weaponId];
  if(!incoming||!equipped)return stop('Unverified weapon');
  if(incoming.relic&&incoming.id!==equipped.id)return stop('Unique relic ability');
  if(incoming.chargeKind&&(incoming.chargeKind!==equipped.chargeKind||incoming.chargeName!==equipped.chargeName))return stop('Different charged ability');
  if(incoming.chargeTime&&(!equipped.chargeTime||incoming.chargeTime<equipped.chargeTime))return stop('Faster charge');
  const classId=context.classId??incoming.classId,total=Number(context.totalPower)||0,opts=context.modifiers??{};
  const before=weaponPerformance(classId,!!context.beast,equipped,total,opts);
  const setPower=setBonus({...equipment,weapon:item},classId).power-setBonus(equipment,classId).power;
  const after=weaponPerformance(classId,!!context.beast,incoming,total-(previous.power??0)+(item.power??0)+setPower,opts);
  if(after.hitDamage>before.hitDamage)return stop('Hit damage increase');
  if(after.attackRate>before.attackRate+1e-9)return stop('Faster attacks');
  if(after.reach>before.reach+1e-9)return stop('Longer reach');
 }
 return {allowed:true,reason:'No stat increases',slot,previous};
}
