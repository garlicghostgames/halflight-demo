import {WEAPONS,GEAR_SLOTS} from './weapons.js?build=portfolio-demo-moonlit-133';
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

// Explicit salvage is permitted for every valid unequipped item, including
// upgrades, relics, and Classy gear. An equipped ID is never salvageable.
export const equippedGearId=(equipment,id)=>Number.isSafeInteger(id)&&Object.values(equipment??{}).some(item=>item?.id===id);
export function quickSalvageAssessment(item,equipment={},context={}){
 const result=groundGearAssessment(item,equipment,context.classId??item?.classId??null);
 if(!result.allowed)return result;
 if(equippedGearId(equipment,item?.id)||equippedGearId(equipment,context.targetId))return {...result,allowed:false,reason:'Equipped gear'};
 return result;
}
