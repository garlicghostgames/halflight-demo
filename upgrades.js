import {NEW_CLASSES} from './demo-absent.js';
import {permanentStats,permanentValue} from './meta-ranks.js?build=portfolio-demo-moonlit-133';
import {sigilStrength} from './market.js?build=portfolio-demo-moonlit-133';
import {ABILITY_CARDS,abilityText,abilityStatLines} from './ability-cards.js?build=portfolio-demo-moonlit-133';
import {availableCard} from './card-unlocks.js?build=portfolio-demo-moonlit-133';
// Run-only roguelike card library. Progression, simulation and UI share these values.
export const MAX_CARD_RANK=10,MAX_CARD_TYPES_PER_CATEGORY=5,MAX_CARD_TYPES=MAX_CARD_TYPES_PER_CATEGORY*2,FIRST_CARD_LEVEL=2;
export const cardMaxRank=id=>(typeof id==='string'?id:id?.id)==='multishot'?5:MAX_CARD_RANK;
export const CARD_CATEGORIES=Object.freeze(['ability','support']);
const def=(id,name,color,kind,step,unit,description,classId=null)=>Object.freeze({id,name,color,kind,step,unit,description,classId});
// Each class card's rank scales the named effect, not a shared damage multiplier.
const skillCard=(classId,id,name,kind,effect,step,unit)=>{
 const {color,skill}=NEW_CLASSES[classId];
 return def(id,name,color,kind,step,unit,skill+' '+effect,classId);
};
const skillCards=[];
// Linear, per-rank values. Keep these steps identical to the combat and reward math.
const supportCards=[
 def('velocity','Velocity','#88ecff','wing',10,'%','Projectiles travel faster without losing range.'),
 def('reach','Reach','#f5ce88','sword',5,'%','Strike farther with melee attacks and projectiles.'),
 def('expansion','Expansion','#dfabff','sun',5,'%','Widen the area covered by abilities.'),
 def('persistence','Persistence','#d6baff','hourglass',5,'%','Extend summons, traps and lingering effects.'),
 def('piercing','Piercing','#8be3ff','arrows',1,' targets','Projectiles pass through additional enemies.'),
 def('ferocity','Ferocity','#ff7e66','axe',5,'%','Increase the damage of critical strikes.'),
 def('rend','Rend','#ffa36e','sword',3,'%','Subtract percentage points from enemy armor.'),
 def('rejuvenation','Rejuvenation','#99f2ab','heart',5,'%','Strengthen healing and shields you grant.'),
 def('impact','Impact','#ffc582','axe',5,'%','Stagger enemies longer and push them farther.'),
 def('magnetism','Magnetism','#88ffff','bounce',10,'%','Collect gold and Lightshards from farther away.'),
 def('fleetfoot','Fleetfoot','#99d4ff','boot',4,'%','Recover your dodge roll sooner.'),
 def('skirmisher','Skirmisher','#abf6c8','wing',8,'%','Lose less movement speed while attacking or charging.'),
 def('tenacity','Tenacity','#86d9ff','shield',5,'%','Recover sooner from harmful status effects.'),
 def('renewal','Renewal','#91f69d','leaf',1,' HP/s','Regain health over time while alive.'),
 def('affliction','Affliction','#d9a0ff','skull',5,'%','Increase the damage of harmful effects over time.'),
 def('torment','Torment','#ed9cea','hourglass',5,'%','Make harmful statuses you inflict last longer.'),
 def('executioner','Executioner','#ff7c79','axe',4,'%','Deal more damage to enemies below 30% health.'),
 def('colossus','Colossus','#ffbe7c','shield',4,'%','Deal more damage to elites, guardians and bosses.'),
 def('vanguard','Vanguard','#ffb180','sword',4,'%','Deal more melee damage within 3 tiles.'),
 def('deadeye','Deadeye','#ffd771','target',4,'%','Deal more ranged damage from 7 tiles away or farther.'),
 def('concentration','Concentration','#dfb4ff','sun',4,'%','Deal more damage after standing still for 0.2s.'),
 def('fortune-seeker','Fortune Seeker','#ffda75','sun',5,'%','Earn more gold from expedition rewards.'),
 def('infusion','Infusion','#99e6ff','drop',2,'%','Add percentage points to the chance of inflicting a status.')
];
export const CARDS=Object.freeze(Object.fromEntries([
 def('might','Might','#ff5e58','sword',6,'%','Increase all damage, including unique weapon abilities.'),
 def('haste','Haste','#ffb340','wing',5,'%','Faster attacks, charges and summoned attacks.'),
 def('fortitude','Fortitude','#ff648f','heart',7,'%','Increase maximum health.'),
 def('bulwark','Bulwark','#56cdff','shield',3,'%','Reduce incoming damage.'),
 def('momentum','Momentum','#5bffaa','boot',3,'%','Increase movement speed.'),
 def('focus','Focus','#a98cff','hourglass',4,'%','Reduce skill, ultimate, relic and universal ability cooldowns.'),
 def('precision','Precision','#ffe569','target',3,'%','Chance to deal double damage.'),
 def('lifesteal','Lifesteal','#ff55b1','drop',.5,'%','Recover HP from actual damage dealt. Fractions add up across hits.'),
 def('multishot','Multishot','#7df7ff','arrows',1,' shots','Additional projectiles; melee attacks release spectral strikes.'),
 def('ricochet','Ricochet','#d2ff59','bounce',1,' bounces','Projectiles bounce to different nearby enemies; melee attacks release a spectral spark.'),
 def('evasion','Evasion','#999bff','phantom',15,' ms roll immunity','Stay invulnerable a little longer during a dodge roll.'),
 def('aegis','Aegis','#ffc774','shield',300,' ms','Shieldbreak extends your ward to allies within four tiles.','warden'),
 def('thorn-quiver','Thorn Quiver','#a5ff65','arrows',12,' barb damage','Rain of Arrows and Starpiercer lodge thorns for 6s. Foes tear them out on their next attack.','ranger'),
 def('wildfire','Wildfire','#ff784d','flame',4,'%/s','Cinder Bloom leaves burning ground for three seconds.','hexer'),
 def('phantom-echo','Phantom Echo','#76f6e3','phantom',6,'%','Ghoststep leaves an echo that repeats part of its strike.','shade'),
 def('sanctified-light','Sanctified Light','#fff0a0','sun',100,' ms dodge recharge','Lantern Rite clears hostile roots and recharges allies’ dodges.','keeper'),
 ...supportCards,
 ...skillCards,
 ...ABILITY_CARDS
].map(c=>[c.id,c])));
const list=Object.values(CARDS),exclusiveByClass=Object.fromEntries(list.filter(c=>c.classId).map(c=>[c.classId,c.id]));
const discrete=new Set(['multishot','ricochet','thorn-quiver','overclock',...supportCards.map(c=>c.id),...skillCards.map(c=>c.id)]);
export function rankBonus(id,rank){
 const card=CARDS[id];if(!card||!rank)return 0;
 rank=Math.max(0,Math.min(cardMaxRank(id),Math.floor(rank)));
 if(discrete.has(id))return rank*card.step;
 // Lifesteal uses half-percentage steps throughout the same curved progression.
 const scale=id==='lifesteal'?2:1;
 return Math.ceil(card.step*scale*rank*(1+.015*(rank-1))-1e-9)/scale;
}
export const cardRank=(p,id)=>Math.max(0,Math.min(cardMaxRank(id),p?.upgradeRanks?.[id]??0));
// Most possible cards are absent on any given hit. Skip table lookup and
// rank arithmetic for those, especially on large area attacks.
export const cardBonus=(p,id)=>p?.upgradeRanks?.[id]?rankBonus(id,p.upgradeRanks[id]):0;
// Permanent bonuses share the combat math but never grant a card, consume
// a run slot or make a locked upgrade eligible for an offer.
const boonByEffect=Object.freeze({magnetism:'magnetism',reach:'attackRange',expansion:'areaSize',
 persistence:'duration',rejuvenation:'healing',ferocity:'critDamage',renewal:'regen'});
export function combinedBonus(p,id){
 const boon=boonByEffect[id];
 return cardBonus(p,id)+(boon?permanentValue(p?.metaRanks,boon):0);
}
export function cardCategory(card){
 const c=typeof card==='string'?CARDS[card]:card;
 return c?(c.ability?'ability':'support'):null;
}
export function ownedCardsByCategory(ranks={}){
 const result={ability:[],support:[]};
 for(const [id,rank] of Object.entries(ranks??{})){
   const category=cardCategory(id);if(category&&Number.isFinite(rank)&&rank>0)result[category].push([id,Math.min(cardMaxRank(id),Math.floor(rank))]);
 }
 return result;
}
export function eligibleCards(p){
 const owned=ownedCardsByCategory(p.upgradeRanks);
 return list.filter(c=>!(p.upgradeBanished??[]).includes(c.id)&&(!c.classId||c.classId===p.classId)&&availableCard(c.id,p.unlockedAbilityCards)&&cardRank(p,c.id)<cardMaxRank(c.id)&&
   (cardRank(p,c.id)>0||owned[cardCategory(c)].length<MAX_CARD_TYPES_PER_CATEGORY));
}
export function skillCardBonus(classId,rank){
 if(!NEW_CLASSES[classId]||!Number.isFinite(rank))return 0;
 return Math.round(rankBonus(exclusiveByClass[classId],rank)*100)/100;
}
// Combat uses whole milliseconds. Divide only for labels so small gains
// such as a 15 ms dodge bonus retain all three decimal places.
const durationBonus=value=>'+'+(value/1000)+' s';
function skillCardStat(classId,rank){
 const extra=skillCardBonus(classId,rank);
 if(!extra)return null;
 const unit=CARDS[exclusiveByClass[classId]].unit;
 if(unit.startsWith(' ms'))return {value:durationBonus(extra),label:unit.slice(3).trim()};
 if(unit.startsWith('%'))return {value:'+'+extra+'%',label:unit.slice(1).trim()};
 if(unit.startsWith(' HP '))return {value:'+'+extra+' HP',label:unit.slice(4)};
 return {value:'+'+extra,label:unit===' tiles'&&extra===1?'tile':unit.trim()};
}
const statText=stat=>(stat.value+' '+stat.label).trim();
export function skillCardDetail(classId,rank){
 const stat=skillCardStat(classId,rank);
 return stat?statText(stat):'';
}
// Shared by the full comparison and the short, current-rank inventory label.
export function cardStatLines(id,rank){
 const c=CARDS[id];
 if(!c)return [];
 if(c.ability)return abilityStatLines(id,rank);
 if(NEW_CLASSES[c.classId]){
  const stat=skillCardStat(c.classId,rank);
  return stat?[stat]:[];
 }
 const v=rankBonus(id,rank),duration=durationBonus(v),pct='+'+v+'%';
 if(id==='primal-instinct')return [
  {value:duration,label:'root duration'},
  {value:'+'+Math.ceil(.5*rank*(1+.015*(rank-1)))+' HP',label:'claw healing'}
 ];
 const named={
  velocity:[pct,'projectile speed'],reach:[pct,'attack range'],expansion:[pct,'ability area'],
  persistence:[pct,'effect duration'],piercing:['+'+v,v===1?'pierced target':'pierced targets'],
  ferocity:[pct,'critical damage'],rend:[pct,'armor penetration'],rejuvenation:[pct,'healing and shielding'],
  impact:[pct,'stagger and knockback'],magnetism:[pct,'pickup radius'],fleetfoot:['-'+v+'%','dodge cooldown'],
  skirmisher:['-'+v+'%','attack slowdown'],tenacity:['-'+v+'%','incoming status duration'],
  renewal:['+'+v+' HP/s','regeneration'],affliction:[pct,'damage over time'],torment:[pct,'inflicted status duration'],
  executioner:[pct,'finishing damage'],colossus:[pct,'elite and boss damage'],vanguard:[pct,'close-range melee damage'],
  deadeye:[pct,'long-range ranged damage'],concentration:[pct,'stationary damage'],'fortune-seeker':[pct,'expedition gold'],
  infusion:[pct,'status chance'],
  might:[pct,'damage'],haste:[pct,'attack and charge speed'],fortitude:[pct,'max health'],
  bulwark:[pct,'damage resistance'],momentum:[pct,'movement speed'],focus:['-'+v+'%','ability cooldown'],
  precision:[pct,'critical hit chance'],lifesteal:[pct,'of damage as HP'],
  multishot:['+'+v,v===1?'projectile':'projectiles'],ricochet:['+'+v,v===1?'bounce':'bounces'],
  evasion:[duration,'roll immunity'],aegis:[duration,'protection duration'],
  'thorn-quiver':['+'+v,'barb damage'],
  wildfire:[v+'%','burn damage / sec'],'phantom-echo':[v+'%','echo strike damage'],
  'sanctified-light':[duration,'dodge recharge'],'unending-rage':[duration,'rage per kill'],
  'shattering-frost':[pct,'frozen-target damage'],
  overclock:[v+'%','charge preloaded'],soulbound:[v+'%','overheal to shield']
 };
 const [value,label]=named[id]??['+'+v+c.unit,''];
 return [{value,label}];
}
export function cardText(id,rank){
 if(CARDS[id]?.ability)return abilityText(id,rank);
 return cardStatLines(id,rank).map(statText).join(' / ');
}

export function upgradeStats(p,now=Infinity){
 const pct=id=>combinedBonus(p,id)/100;
 const timeScale=1-permanentValue(p.metaRanks,'cooldown')/100;
 const sigils=p.sigils??[],strength=id=>sigilStrength(sigils,id);
 const shots=cardRank(p,'multishot')+strength('split'),bounces=cardRank(p,'ricochet')+strength('echo');
 const permanent=permanentStats(p),exclusive=exclusiveByClass[p.classId];
 return {damage:(1+pct('might'))*permanent.damage,attackSpeed:(1+pct('haste'))*(p.statuses?.haste>now?1.2:1),health:(1+pct('fortitude'))*permanent.health,resistance:(1-pct('bulwark'))*permanent.resistance*(1-.05*strength('sunward'))*(p.statuses?.stoneblood>now?.8:1),
  movement:(1+pct('momentum'))*permanent.movement*(p.statuses?.haste>now?1.15:1),cooldown:(1-pct('focus'))*timeScale,dodgeCooldown:(1-pct('fleetfoot'))*timeScale,dodgeDuration:.38+cardBonus(p,'evasion')/1000,crit:pct('precision')+.05*strength('keen'),lifesteal:(cardBonus(p,'lifesteal')+strength('blood'))/100,
  critMultiplier:2+pct('ferocity'),velocity:1+pct('velocity'),reach:1+pct('reach'),area:1+pct('expansion'),persistence:1+pct('persistence'),
  piercing:cardBonus(p,'piercing'),rejuvenation:1+pct('rejuvenation'),impact:1+pct('impact'),
  magnetism:1+pct('magnetism'),skirmisher:pct('skirmisher'),renewal:combinedBonus(p,'renewal'),statusChance:permanentValue(p.metaRanks,'statusChance')/100+pct('infusion'),
  shots,baseProjectiles:permanent.baseProjectiles,bounces,extraShotDamage:.55+.005*shots,bounceRetention:.80+.005*bounces,
  classRanks:cardRank(p,exclusive)};
}

 // Preview and combat share the same fan. Permanent projectile ranks only
 // affect basic attacks and therefore don't enter this calculation.
export function rangerVolley(p,now){
  const u=upgradeStats(p,now),quiver=cardRank(p,'thorn-quiver');
  const extras=u.shots,angles=[0],spacing=Math.min(.105,.68/Math.max(1,Math.ceil(extras/2)));
  for(let i=0;i<extras;i++)angles.push((i%2?1:-1)*(1+(i>>1))*spacing);
  return {angles,quiver,sideDamage:u.extraShotDamage};
}
