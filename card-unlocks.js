// The anonymous player profile, lobby relay and game host all share the same
// bounded catalog. The first ten abilities are free, including legacy profiles.
export const ABILITY_UNLOCK_IDS=Object.freeze([
 'iron-halo','retribution','bastion','spectral-quiver','starfall','pinning-shot','ember-trail','infernal-core','doom-curse','shadow-double',
 'nightblade','umbral-ambush','dawn-lantern','radiant-pulse','sanctuary','ruinous-echo','bloodfire','warpath','glacial-orbit','winters-grasp',
 'avalanche','spectral-turret','thunder-trap','chainstorm','soul-wisp','grave-bloom','soul-rend','thorn-garden','spirit-wolf','living-vines',
 'gravity-well','mirror-guard','seismic-rupture','echo-fuse','judgment','phantom-arsenal','riftstep'
]);
// Keep the original save field so existing ability purchases survive the expansion.
export const EXPANSION_SUPPORT_IDS=Object.freeze([
 'velocity','reach','expansion','persistence','piercing','ferocity','rend','rejuvenation',
 'impact','magnetism','fleetfoot','skirmisher','tenacity','renewal','affliction','torment',
 'executioner','colossus','vanguard','deadeye','concentration','fortune-seeker','infusion'
]);
export const UNLOCKABLE_CARD_IDS=Object.freeze([...ABILITY_UNLOCK_IDS,...EXPANSION_SUPPORT_IDS]);
export const DEFAULT_ABILITY_UNLOCKS=Object.freeze(ABILITY_UNLOCK_IDS.slice(0,10));
export const ABILITY_UNLOCK_COST=50;
const abilityUnlockIds=new Set(UNLOCKABLE_CARD_IDS),defaultAbilityUnlocks=new Set(DEFAULT_ABILITY_UNLOCKS);
export function sanitizeAbilityUnlocks(value){
 const supplied=new Set();
 if(Array.isArray(value)){
  // Iterate this finite catalog rather than trusting arbitrary client keys.
  for(const id of UNLOCKABLE_CARD_IDS)if(value.includes(id))supplied.add(id);
 }
 return UNLOCKABLE_CARD_IDS.filter(id=>defaultAbilityUnlocks.has(id)||supplied.has(id));
}
export function abilityUnlocked(id,unlocked){
 return abilityUnlockIds.has(id)&&(defaultAbilityUnlocks.has(id)||Array.isArray(unlocked)&&unlocked.includes(id));
}
export function abilityUnlockCost(id){
 return abilityUnlockIds.has(id)&&!defaultAbilityUnlocks.has(id)?ABILITY_UNLOCK_COST:null;
}

export function availableCard(id,unlocked){
 return !abilityUnlockIds.has(id)||abilityUnlocked(id,unlocked);
}
