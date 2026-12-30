// Shared player combat totals. The simulation and inventory use the same arithmetic;
// target-specific modifiers, dodges and shields are not presented as permanent stats.
import {passiveDefense,berserkerPower,arrowMultiplier} from './progression.js?build=portfolio-demo-inventory-128';
import {CLASSES} from './world.js?build=portfolio-demo-inventory-128';
import {weaponFor} from './weapons.js?build=portfolio-demo-inventory-128';
import {upgradeStats} from './upgrades.js?build=portfolio-demo-inventory-128';

export function weaponPerformance(classId,beast,weapon,power,{damageMultiplier=1,attackSpeed=1,rage=false,arrowScale=1,berserkerScale=1,critMultiplier=2}={}){
 const role=beast?CLASSES.druid.beast:CLASSES[classId];
 const baseDamage=Math.round((role.damage+power)*weapon.damageScale);
 const attackInterval=role.rate*weapon.rateScale/((rage?1.5:1)*attackSpeed);
 const basic=Math.round(baseDamage*arrowScale)*berserkerScale*damageMultiplier;
 return {baseDamage,hitDamage:Math.round(basic),critDamage:Math.round(basic*critMultiplier),
  attackInterval,attackRate:1/attackInterval,reach:role.range*weapon.rangeScale};
}

// Normal defended hit before the existing 3 HP minimum, rounding and one-off shields.
export function defendedHit(hit,p,now,gear,u=upgradeStats(p,now)){
 if(p.beast)hit*=.75;
 if(p.statuses?.ward>now)hit*=.43;
 return hit*passiveDefense(p,now)*90/(90+gear.guard*5)*u.resistance;
}
export function movementDistance(p,now,dt=1,combatMovement=1,u=upgradeStats(p,now)){
 const pace=combatMovement+(1-combatMovement)*(u.skirmisher??0);
 return CLASSES[p.classId].speed*dt*u.movement*pace*(p.statuses?.rage>now?1.2:1);
}
export function combatTotals(p,now,gear){
 const weapon=weaponFor(p),role=CLASSES[p.classId],u=upgradeStats(p,now),rage=p.statuses?.rage>now;
 const arrowScale=arrowMultiplier(p,now),berserkerScale=berserkerPower(p);
 const perf=weaponPerformance(p.classId,p.beast,weapon,gear.power,{damageMultiplier:u.damage,attackSpeed:u.attackSpeed,rage,arrowScale,berserkerScale,critMultiplier:u.critMultiplier});
 const ranged=!p.beast&&(role.ranged||p.classId==='ranger'||p.classId==='hexer');
 const extraShots=u.shots+u.baseProjectiles;
 const projectiles=ranged?1+extraShots:(extraShots||Number(u.bounces>0));
 return {power:gear.power,guard:gear.guard,maxHealth:p.maxHp,hitDamage:perf.hitDamage,critDamage:perf.critDamage,attackRate:perf.attackRate,reach:perf.reach*u.reach,skirmisher:u.skirmisher,
  reachMultiplier:u.reach,critMultiplier:u.critMultiplier,areaMultiplier:u.area,durationMultiplier:u.persistence,
  healingMultiplier:u.rejuvenation,currencyRadius:1.72*u.magnetism,statusChance:u.statusChance,healthRegen:u.renewal,
  moveSpeed:movementDistance(p,now,1,1,u),damageResistance:1-defendedHit(1,p,now,gear,u),crit:u.crit,lifesteal:u.lifesteal,
  cooldownReduction:1-u.cooldown,skillCardRank:u.classRanks,skillCooldown:role.cooldown*u.cooldown,ultimateCooldown:25*u.cooldown,dodgeCooldown:1.12*u.dodgeCooldown,dodgeDuration:u.dodgeDuration,
  chargeTime:weapon.chargeTime?weapon.chargeTime/u.attackSpeed:0,relicCooldown:(weapon.signature?.cooldown??weapon.relic?.cooldown??0)*u.cooldown,
  projectiles,projectileLabel:ranged?'Projectiles':'Spectral strikes',bounces:u.bounces,arrowScale,berserkerScale,damageMultiplier:u.damage,attackSpeed:u.attackSpeed,rage};
}
