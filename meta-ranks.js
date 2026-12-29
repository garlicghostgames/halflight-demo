// Shared, bounded permanent rank configuration. The anonymous profile wallet
// is stored by the player; the host only accepts valid, capped numeric ranks.
const permanentDef=(id,name,color,icon,max,baseCost,step,unit,description,group)=>Object.freeze({id,name,color,icon,max,baseCost,step,unit,description,group});
export const PERMANENT_UPGRADES=Object.freeze([
 permanentDef('cardChoices','Foresight','#d7a9ff','cards',2,30,1,' choice','Reveal one additional card on every level-up or Shuffle. Rank 2 reveals five choices.','Card control'),
 permanentDef('shuffle','Shuffle','#7df7ff','shuffle',3,20,1,' use','Start each run with more Shuffle charges.','Card control'),
 permanentDef('dispel','Dispel','#c9a1ff','dispel',3,20,1,' use','Start each run with more Dispel charges.','Card control'),
 permanentDef('forfeit','Forfeit','#f6bc78','forfeit',3,15,1,' use','Start each run with more Forfeit charges.','Card control'),
 permanentDef('health','Vigor','#ff7d96','heart',5,12,5,'%','Increase maximum health throughout every expedition.','Survival'),
 permanentDef('damage','Valor','#ff7a65','sword',5,15,4,'%','Deal more damage throughout every expedition.','Survival'),
 permanentDef('flasks','Wellspring','#9eeed6','flask',3,25,1,' flask','Increase your healing flask capacity from 2 to 5.','Survival'),
 permanentDef('moveSpeed','Swiftstep','#78f4ae','boot',5,12,3,'%','Move faster throughout every expedition.','Survival'),
 permanentDef('projectiles','Twinflight','#6de9ff','arrows',2,30,1,' projectile','Add one base-attack projectile per rank; melee weapons emit spectral strikes.','Survival'),
 permanentDef('resistance','Iron Ward','#7fbaff','shield',5,15,3,'%','Reduce damage received throughout every expedition.','Survival'),
 permanentDef('startingGold','Provision','#ffdb7b','coin',5,10,20,' gold','Start with more gold to spend; the free stipend cannot be exchanged for shards.','Fortune'),
 permanentDef('xpGain','Wisdom','#a9d8ff','star',5,15,5,'%','Earn more XP from encounters and milestones.','Fortune'),
 permanentDef('goldGain','Prosperity','#f4ce63','coins',5,15,5,'%','Earn more gold from treasure and salvaged finds.','Fortune'),
 permanentDef('lightshardGain','Radiance','#b6f7ff','crystals',5,40,10,'%','Earn 10% more Lightshards per rank from drops, milestones and successful gold conversion. Fractions carry over.','Fortune'),
 permanentDef('starterGear','Armory','#bdc3d8','gear',3,30,1,' tier','Improve the rarity and power of your class starting weapon.','Fortune'),
 permanentDef('luck','Fortune’s Favor','#f8e986','luck',5,20,5,'%','Each rank adds 5 percentage points to the higher rarity pool; individual tiers are capped at 90%.','Fortune'),
 permanentDef('statusChance','Hexcraft','#be95ff','statusChance',5,20,1,' pp','Add one percentage point per rank to each eligible status chance on hit.','Mastery'),
 permanentDef('magnetism','Lodestar','#86e3ff','magnetism',5,12,10,'%','Collect gold and Lightshards from farther away. Walk near a pile to pick it up.','Fortune'),
 permanentDef('attackRange','Longarm','#f7ba68','attackRange',5,15,3,'%','Extend melee reach and projectile travel range.','Mastery'),
 permanentDef('areaSize','Dominion','#c99cff','areaSize',5,18,4,'%','Increase ability radius, including traps and lingering fields.','Mastery'),
 permanentDef('duration','Hourglass','#9ddaea','duration',5,18,5,'%','Extend summons, traps, lingering effects and harmful statuses you inflict.','Mastery'),
 permanentDef('healing','Grace','#89eab7','healing',5,15,5,'%','Improve healing and shielding you provide, including your own recovery.','Survival'),
 permanentDef('armor','Bastion Plate','#b0c6ee','armor',5,18,1,' Guard','Add flat armor to your Guard before gear and other bonuses.','Survival'),
 permanentDef('critDamage','Deathblow','#ff947f','critDamage',5,15,5,'%','Add five percentage points per rank to the damage of a critical hit.','Mastery'),
 permanentDef('cooldown','Quickening','#9daadf','cooldown',5,25,3,'%','Shorten skill, ultimate, ability card, relic and dodge cooldowns.','Mastery'),
 permanentDef('regen','Second Wind','#7bf6c6','regen',5,20,.5,' HP/s','Regenerate health every second while alive, even in combat.','Survival')
]);
const permanentById=Object.fromEntries(PERMANENT_UPGRADES.map(u=>[u.id,u]));
export function sanitizeMetaRanks(value){
 const result={};if(!value||typeof value!=='object'||Array.isArray(value))return result;
 for(const u of PERMANENT_UPGRADES){const n=value[u.id];if(Number.isSafeInteger(n)&&n>0)result[u.id]=Math.min(u.max,n);}
 return result;
}
export function permanentRank(ranks,id){const v=ranks?.[id];return Number.isSafeInteger(v)?Math.max(0,Math.min(permanentById[id]?.max??0,v)):0;}
export function permanentValue(ranks,id){return permanentRank(ranks,id)*(permanentById[id]?.step??0);}
export function permanentCost(id,rank){
 const u=permanentById[id];if(!u||!Number.isSafeInteger(rank)||rank<0||rank>=u.max)return null;
 return u.baseCost*2**rank;
}
export function permanentText(id,rank){
 const u=permanentById[id];if(!u)return '';
 const n=u.step*rank;
 if(['shuffle','dispel','forfeit'].includes(id))return (2+n)+' starting charges';
 if(id==='cardChoices')return (3+n)+' card choices';
 if(id==='flasks')return (2+n)+' flask capacity';
 if(id==='projectiles')return '+'+n+' attack projectile'+(n===1?'':'s');
 if(id==='lightshardGain')return '+'+n+'% Lightshards';
 if(id==='cooldown')return (n?'−':'')+n+'% cooldown';
 if(id==='statusChance')return '+'+n+' percentage point'+(n===1?'':'s');
 if(id==='luck')return n+'% higher-tier chance';
 if(id==='starterGear')return ['Starter','Boring','Cool','Awesome'][rank]??'Starter';
 return '+'+n+u.unit;
}
export function permanentStats(player){
 const ranks=player?.metaRanks;
 return {damage:1+permanentValue(ranks,'damage')/100,health:1+permanentValue(ranks,'health')/100,
  xpGain:1+permanentValue(ranks,'xpGain')/100,goldGain:1+permanentValue(ranks,'goldGain')/100,lightshardGain:1+permanentValue(ranks,'lightshardGain')/100,
  startingGold:permanentValue(ranks,'startingGold'),flasks:2+permanentValue(ranks,'flasks'),starterGear:permanentValue(ranks,'starterGear'),
  movement:1+permanentValue(ranks,'moveSpeed')/100,resistance:1-permanentValue(ranks,'resistance')/100,baseProjectiles:permanentValue(ranks,'projectiles'),luck:permanentValue(ranks,'luck')/100,
  cardChoices:3+permanentValue(ranks,'cardChoices'),shuffle:2+permanentValue(ranks,'shuffle'),dispel:2+permanentValue(ranks,'dispel'),forfeit:2+permanentValue(ranks,'forfeit')};
}
