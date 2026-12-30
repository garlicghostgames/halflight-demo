import {NEW_CLASSES} from './demo-absent.js';
import { CLASSES } from './world.js?build=portfolio-demo-shoreline-127';

export const LEVEL_CAP=Infinity;
export const unlockAt=Object.freeze({skill:4,aftershock:6,dodgeAbility:7,ultimate:10,classPassive:12});
// First card remains at 45 XP. The build develops deliberately: early class
// unlocks, then a steeper midgame before the late build approaches maturity.
// Costs still grow indefinitely, so extending a run or cycle never bypasses them.
export function xpNeeded(level){
 const steps=Math.max(0,level-1);
 return 45+26*Math.min(steps,11)
  +30*Math.min(28,Math.max(0,steps-11))
  +18*Math.min(61,Math.max(0,steps-39))
  +22*Math.max(0,steps-100);
}
export const available=(level,action)=>level>=(unlockAt[action]??1);
export const passives={
  aftershock:{name:'Aftershock',description:'Leave a rune when you dodge. It explodes after 0.55s, damaging and slowing nearby foes.'}
};
const passive=(name,description)=>Object.freeze({name,description});
export const classPassives=Object.freeze({warden:passive('Unbroken Oath','Take 25% less damage while protected by a ward.'),
ranger:passive('Running Start','For 2s after dodging, your basic arrows deal 35% more damage.'),
hexer:passive('Firestorm','Charged fireballs explode in an 80% wider radius.'),
shade:passive('Final Cut','Deal 35% more damage to foes below half health.'),
keeper:passive('Sacred Flame','Your skill and ultimate restore 30% more health to living targets.')});
// These conditional modifiers also drive the stats shown in the backpack.
export const hasPassive=p=>available(p.level,'classPassive');
export function passiveDefense(p,now){
  if(!hasPassive(p))return 1;
  if(p.classId==='warden'&&p.statuses?.ward>now)return .75;
  {}
  return 1;
}
export const berserkerPower=p=>1;
export const arrowMultiplier=(p,now)=>p.classId==='ranger'&&p.statuses?.runningStart>now?1.35:1;
export const arrowDamage=(p,now,base)=>Math.round(base*arrowMultiplier(p,now));
export function milestones(classId){
  const role=CLASSES[classId];
  const names={dodgeAbility:dodges[classId][0],classPassive:classPassives[classId].name};
  return Object.entries(unlockAt).map(([key,level])=>({key,level,name:names[key]??role[key]??passives[key].name}));
}

export const dodges={warden:['Ironbound','Raise a shield that reduces incoming damage for 0.95s.'],
ranger:['Parting Shot','Fire an arrow at the nearest visible enemy as you roll.'],
hexer:['Flashfire','Explode in a burst of fire where you land.'],
shade:['Blade Slip','Cut through enemies along the path of your roll.'],
keeper:['Mercy Step','Heal yourself and nearby allies for 10 HP.'],
...Object.fromEntries(Object.entries(NEW_CLASSES).map(([id,role])=>[id,[role.roll,role.rollText]]))};
