// Enemy classes describe movement style; tier is a separate, immutable host roll.
// Weighted multipliers preserve the existing mean health/damage across encounters.
export const ENEMY_TIERS=Object.freeze([
 Object.freeze({name:'Lame',color:'#d96e66',chance:.60,health:.90,damage:.94,speed:.97}),
 Object.freeze({name:'Goofy',color:'#e6cf60',chance:.30,health:1.08,damage:1.06,speed:1}),
 Object.freeze({name:'Freaky',color:'#f19b50',chance:.10,health:1.36,damage:1.18,speed:1.04})
]);
export const enemyTierDefinition=tier=>Number.isInteger(tier)?ENEMY_TIERS[tier]??null:null;
// Hash the stable reward identity independently from the expedition RNG.
// Regenerating an already-seen reward cannot reroll its tier; bosses & named
// seal guardians keep their existing bespoke health and attack pacing.
export function enemyTierFor(seed,rewardKey,kind,guardian){
 if(kind==='boss'||guardian)return null;
 let h=(Number(seed)>>>0)^0x4f5b19c3;
 for(const ch of String(rewardKey))h=Math.imul(h^ch.charCodeAt(0),0x01000193)>>>0;
 h=Math.imul(h^(h>>>16),0x7feb352d)>>>0;
 h=Math.imul(h^(h>>>15),0x846ca68b)>>>0;
 const roll=((h^(h>>>16))>>>0)/4294967296;
 return roll<.60?0:roll<.90?1:2;
}
// Authored type speeds (currently 1.75--4.18) reflect mass and movement style.
// Retain target-relative pursuit pressure but separate the lumbering golems,
// deliberate ranged casters, ordinary melee and nimble hunters. Boss/guardian
// paths and attack lunges remain untouched.
export function enemyPursuitScale(def,tier,special=false){
 if(special)return 1;
 const speed=Number.isFinite(def?.speed)?def.speed:2.8;
 const type=Math.max(.68,Math.min(1,.68+(speed-1.75)*.14));
 return Math.min(1.04,type*(enemyTierDefinition(tier)?.speed??1));
}
export function enemyPatrolScale(tier,special=false){
 return special?1:enemyTierDefinition(tier)?.speed??1;
}
