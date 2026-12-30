import {setStatus,setForItem,matchingWeapon,ARMOR_SLOTS} from './armor-sets.js?build=portfolio-demo-shoreline-127';
import {setTechnique} from './set-techniques.js?build=portfolio-demo-shoreline-127';
import {GEAR_BASES} from './gear-bases.js?build=portfolio-demo-shoreline-127';
import {itemIcon} from './item-art.js?build=portfolio-demo-shoreline-127';
import {GEAR_SLOTS} from './weapons.js?build=portfolio-demo-shoreline-127';

const stats=[['power','Power'],['guard','Guard'],['vital','Vitality']];
export const describeSetBonus=bonus=>stats.filter(([key])=>bonus[key]).map(([key,name])=>'+'+bonus[key]+' '+name).join(' · ');

// Only worn pieces decide the color. A potential bonus stays gray until equipped.
export const setTone=status=>status.matched?'matched':status.complete?'active':'inactive';
export function setProgress(status){
 return status.count+'/4 armor'+(status.weaponMatches?' + weapon':'');
}
export function setSummary(status){
 const {set}=status;
 return set.name+' Set Bonus · '+setProgress(status)+' · Armor Set Bonus '+describeSetBonus(set.bonus)+' · Full Set Bonus '+describeSetBonus(set.weaponBonus);
}

// Compare full sets even when replacing one of four matching pieces with
// another family's armor. The selected family can differ from the active one.
export function armorPreview(equipment,classId,item,worn=false){
 const set=setForItem(item);
 if(!set||!classId)return null;
 const now=setStatus(equipment,classId,set);
 const projected=worn?equipment:{...equipment,[item.slot]:item};
 const next=worn?now:setStatus(projected,classId,set);
 const active=setStatus(equipment,classId);
 const future=worn?active:setStatus(projected,classId);
 const change=Object.fromEntries(stats.map(([key])=>[key,(future.bonus?.[key]??0)-(active.bonus?.[key]??0)]));
 const lost=active.complete&&!future.complete?active.set.name+' armor bonus'+(active.matched?' and weapon bonus':'')
            :active.matched&&!future.matched?active.set.name+' weapon bonus':'';
 const weapon=matchingWeapon(set,classId);
 const technique=setTechnique(weapon?.id);
 const lostTechnique=active.matched&&!future.matched?setTechnique(equipment.weapon.weaponId):null;
 return {set,now,next,change,lost,affectsStats:Object.values(change).some(Boolean),weapon,technique,lostTechnique};
}

export const techniqueTrigger='Basic attacks with a foe in range';
export function techniqueTitle(technique){
 return technique.name+' · '+technique.cooldown+'s cooldown';
}
export function setAttackRow(hero,weapon){
 const attack=hero.matchedWeapon&&setTechnique(weapon.id);
 return attack?['setAttack','✦',attack.name,techniqueTrigger+' · '+attack.cooldown+'s cooldown',attack.description]:null;
}

export function trackedSlots({set,now,weapon},equipment){
 return Object.fromEntries([...ARMOR_SLOTS,'weapon'].map(key=>{
   const held=equipment[key];
   const worn=key==='weapon'?now.weaponMatches:held?.slot===key&&(!held.classId||held.classId===weapon.classId)&&setForItem(held)?.id===set.id;
   return [key,worn];
 }));
}

function node(tag,cls,text){
 const n=document.createElement(tag);n.className=cls;
 if(text)n.textContent=text;return n;
}
export function armorPanel(view,equipment,item){
 const {set,now,next,lost,weapon,technique,lostTechnique}=view;
 const panel=node('section','armor-set');
 panel.dataset.setState=setTone(now);
 panel.setAttribute('aria-label',set.name+' Set Bonus');
 const head=node('div','set-heading');
 head.append(node('strong','',set.name+' Set Bonus'),node('span','set-count',now.count+(next.count!==now.count?' → '+next.count:'')+'/4'));
 panel.append(head);
 const row=node('div','set-pieces');
 for(const [key,worn] of Object.entries(trackedSlots(view,equipment))){
   const target=key==='weapon'?{weaponId:weapon.id,name:weapon.name}:{slot:key,name:GEAR_BASES[key][set.index]};
   const pending=!worn&&item.slot===key&&now!==next;
   const state=worn?'Equipped':pending?'On equip':'Missing';
   const cell=node('span','set-piece'+(worn?' worn-piece':pending?' pending-piece':''));
   cell.title=target.name+' · '+state;
   cell.setAttribute('aria-label',cell.title);
   cell.append(itemIcon(target),node('span','',GEAR_SLOTS[key]));
   if(worn||pending)cell.append(node('span','piece-state',worn?'✓':'+'));
   row.append(cell);
 }
 panel.append(row);
 function benefit(active,projected,bonus,label){
   const line=node('div','set-benefit'+(active?' active':projected?' pending':''));
   const heading=node('div','set-perk-title');
   heading.append(node('strong','',label),node('span','',active?'Active':projected?'On equip':'Inactive'));
   line.append(heading,node('span','',describeSetBonus(bonus)));
   panel.append(line);
 }
 benefit(now.complete,next.complete,set.bonus,'Armor Set Bonus');
 benefit(now.matched,next.matched,set.weaponBonus,'Full Set Bonus');
 panel.append(node('div','set-match'+(now.matched?' active':''),'4 armor pieces + '+weapon.name));
 if(technique){
   const state=now.matched?'active':next.matched?'pending':'locked';
   const attack=node('div','set-attack '+state);
   attack.append(node('strong','',techniqueTitle(technique)),
     node('span','set-trigger',(now.matched?'Active':next.matched?'On equip':'Full set')+' · '+techniqueTrigger),
     node('span','',technique.description));
   panel.append(attack);
 }
 if(lost)panel.append(node('div','set-loss','Removes '+lost+(lostTechnique?' and '+lostTechnique.name:'')));
 return panel;
}
