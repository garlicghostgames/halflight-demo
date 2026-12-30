import {permanentValue} from './meta-ranks.js?build=portfolio-demo-polish-124';
import {REGION_ENEMIES} from './region-enemies.js?build=portfolio-demo-polish-124';
import {ashMelee} from './demo-absent.js';
// Universal triggered abilities. This module has no connection to transport or UI;
// authoritative simulation injects its normal combat primitives below.
import {distance,angle,clamp,passable,projectilePassable} from './world.js?build=portfolio-demo-polish-124';
import {coastMelee} from './coast-combat.js?build=portfolio-demo-polish-124';

const card=(id,name,color,trigger,baseCooldown,description)=>Object.freeze({id,name,color,kind:id,step:12,unit:'% power',classId:null,ability:true,trigger,baseCooldown,description});
export const ABILITY_CARDS=Object.freeze([
 card('iron-halo','Iron Halo','#ffcf71','orbit',1.2,'Orbiting spectral shields damage enemies on contact. Rank improves power and contact cadence.'),
 card('retribution','Retribution','#e9a144','hurt',5.3,'Taking a hit unleashes a retaliatory shockwave around you.'),
 card('bastion','Warding Gate','#f7d67e','periodic',12,'Open a gate that intercepts a limited number of enemy projectiles.'),
 card('spectral-quiver','Ghost Hunter','#b2ec4b','periodic',5,'One homing arrow. Each extra shot adds 5% damage and each bounce adds 3%.'),
 card('starfall','Starfall','#ecf79e','hit',4.8,'After four damaging hits, a star falls on your target, damaging nearby foes.'),
 card('pinning-shot','Spellbreaker','#72e4a0','periodic',7,'Interrupt a cast or push back a non-elite. Each extra shot adds 5% damage and each bounce adds 3%.'),
 card('ember-trail','Cinder Wire','#f98836','dodge',5.5,'Dodge to stretch a fiery tripwire. It snaps once when enemies cross.'),
 card('infernal-core','Infernal Core','#ff4d20','periodic',7,'Stand still near enemies for 1.1s to erupt in a blast of fire.'),
 card('doom-curse','Doom Curse','#a75bfd','hit',6.5,'Mark an enemy with a curse. Its death erupts and spreads the curse to other foes.'),
 card('shadow-double','Shade Lure','#a79be9','periodic',12,'Leave a stationary decoy that draws nearby melee enemies away.'),
 card('nightblade','Nightblade','#8cb5e8','dodge',4.5,'Dodging throws a fan of spectral blades forward.'),
 card('umbral-ambush','Umbral Ambush','#6c84e9','periodic',6,'A shadow appears behind a nearby enemy for a backstab.'),
 card('dawn-lantern','Dawn Lantern','#ffd98f','periodic',11,'A lantern focuses on the farthest foe. Each repeated beam adds 25% damage, up to 75%.'),
 card('radiant-pulse','Sun Capacitor','#fff7bd','heal',5,'Healing stores sunlight for 10s. Your next weapon or ability hit releases it as bonus damage.'),
 card('sanctuary','Hush Sigil','#e9e0ad','periodic',12,'Inscribe a sigil that weakens attacks from enemies inside it.'),
 card('ruinous-echo','Ruinous Echo','#f7a34c','attack',4.5,'After five basic attacks, sweep a spectral axe around yourself.'),
 card('bloodfire','Bloodfire','#f53b64','kill',3.5,'A crimson tether cuts through enemies between you and a foe you slay.'),
 card('warpath','Warpath','#ff9163','hit',5.5,'Travel eight tiles to charge a forward shockwave on your next hit.'),
 card('glacial-orbit','Shatterglass','#7ecaff','orbit',1.4,'Orbiting crystals gain a charge on contact. Every third charge shatters in a blast.'),
 card('winters-grasp','Frost Horizon','#b5f4f8','periodic',8,'Send out a ring of ice that hits harder near its outer edge.'),
 card('avalanche','Avalanche','#a4d9ff','periodic',4.8,'When three or more enemies surround you, fling ice shards at them.'),
 card('spectral-turret','Spectral Turret','#ddab69','periodic',10,'Summon an automatic turret that fires at nearby enemies.'),
 card('thunder-trap','Storm Rod','#f0e367','dodge',6,'Dodge to plant a rod. Lightning strikes it after 1.2s.'),
 card('chainstorm','Chainstorm','#a8acff','periodic',7,'Unleash lightning jumping between multiple nearby enemies.'),
 card('soul-wisp','Soul Wisp','#b98cff','kill',2.5,'Defeated enemies can release a wisp that returns to you with bonus XP.'),
 card('grave-bloom','Grave Bloom','#e195cb','periodic',6,'Reap a nearby foe below the health threshold. Bosses and guardians resist execution.'),
 card('soul-rend','Reaping Moon','#d565b9','attack',4.8,'Every fourth basic attack sends a returning crescent. Each extra shot adds 5% damage and each bounce adds 3%.'),
 card('thorn-garden','Thorn Garden','#8bdb60','periodic',8,'Grow barbs that hurt foes for each tile they travel inside the patch.'),
 card('spirit-wolf','Spirit Wolf','#66e2c4','periodic',12,'Call a spectral wolf that chases and mauls nearby enemies.'),
 card('living-vines','Bloodvine Bond','#36d68b','periodic',7,'Link two enemies with thorny vines. Hitting either sends part of the damage to the other.'),
 card('gravity-well','Gravity Well','#ab81ff','periodic',8,'Form a vortex on a nearby foe. Pull the pack together, then crush it in an arcane implosion.'),
 card('mirror-guard','Mirror Guard','#87edff','periodic',8.4,'A moving mirror catches hostile shots and returns them to their source. Each reflection spends a charge.'),
 card('seismic-rupture','Seismic Rupture','#ff9e56','charge',1.65,'Release a charged melee attack to tear a line of eruptions through the ground. Charge extends the fault.'),
 card('echo-fuse','Echo Fuse','#ff5b48','charge',1.8,'Charged melee swings and charged projectile impacts leave a fuse. It explodes after 0.7s for more damage at full charge.'),
 card('judgment','Judgment','#ffee95','hit',2.4,'Hit the same enemy four times within 4s to fire a holy beam through it and every foe in its path.'),
 card('phantom-arsenal','Phantom Arsenal','#92adff','periodic',10,'Conjure floating weapons that take turns striking nearby enemies. Haste speeds their attacks.'),
 card('riftstep','Riftstep','#df8bff','dodge',.8,'Dodge through enemies to mark them. A shadow blade slashes each marked foe after 0.52s.'),
]);
export const ABILITY_BY_ID=Object.freeze(Object.fromEntries(ABILITY_CARDS.map(c=>[c.id,c])));
export function abilityCooldown(id,rank,focus=1){
 return Math.max(.22,ABILITY_BY_ID[id].baseCooldown*(1-Math.max(0,rank-1)*.035)*Math.max(.15,focus));
}
// Rank labels intentionally show only the base ability's defining effect.
// The same helpers drive simulation and UI so every visible increase is real.
const summonCount=rank=>Math.min(3,1+Math.floor((rank-1)/3));
const gateCharges=rank=>3+Math.floor((rank-1)/2);
const gateRadius=rank=>3.4+(rank-1)*.12;
const interruptionPush=rank=>.9+.12*rank;
const wireRadius=rank=>.42+rank*.03;
const tetherRadius=rank=>.62+rank*.06;
const lureRange=rank=>6+rank*.3;
const solarShare=rank=>.5+.08*rank;
const hushStrength=rank=>.20+.02*(rank-1);
const shatterRadius=rank=>1.8+.12*rank;
const frostEdge=rank=>.8+.07*rank;
const linkShare=rank=>.2+.03*rank;
const orbitCount=rank=>2+Math.floor(rank/4);
const orbitRadius=rank=>2+rank*.055;
const quiverRange=rank=>18+(rank-1)*.50;
const ambushCount=rank=>1+Math.floor((rank-1)/3);
const ambushRange=rank=>18+(rank-1)*.40;
const nightbladeCount=rank=>3+Math.floor((rank-1)/3);
const nightbladeRange=rank=>12+(rank-1)*.40;
const avalancheCount=rank=>3+Math.floor(rank/4);
const avalancheRange=rank=>9+(rank-1)*.35;
const curseHops=rank=>1+Math.floor(rank/4);
const curseDuration=rank=>11+rank*.4;
const cloneDuration=rank=>3.4+rank*.18;
const lanternDuration=rank=>5+rank*.15;
const turretDuration=rank=>5.2+rank*.20;
const wolfDuration=rank=>6+rank*.25;
const chainCount=rank=>3+Math.floor(rank/3);
const chainRange=rank=>6.2+(rank-1)*.20;
const warpathPierces=rank=>2+Math.floor(rank/3);
const warpathCharge=rank=>8-(rank-1)*.22;
const rendRange=rank=>18+(rank-1)*.40;
const critWispChance=rank=>rank>=10?1:.30+rank*.055;
const wellRadius=rank=>4+.22*(rank-1);
const mirrorCharges=rank=>2+Math.floor((rank-1)/2);
const mirrorDuration=rank=>3.2+.2*(rank-1);
const ruptureLength=rank=>6+.45*(rank-1);
const fuseRadius=rank=>2.5+.14*(rank-1);
const verdictRadius=rank=>.56+.05*(rank-1);
const arsenalSize=rank=>2+Math.floor((rank-1)/4);
const arsenalLife=rank=>6+.30*(rank-1);
const riftRadius=rank=>.78+.04*(rank-1);
const measure=(value,symbol,label,precision=0)=>({value,symbol,label,precision});
const count=(value,singular,plural)=>({value,symbol:'',label:value===1?singular:plural,precision:0});
const radius=(value,label='radius')=>measure(value,'m',label,2);
const duration=(value,label='duration')=>measure(value,'s',label,2);
const mainStat=(id,rank)=>({
 'iron-halo':()=>[count(orbitCount(rank),'shield','shields'),radius(orbitRadius(rank),'orbit radius')],
 'retribution':()=>[radius(3.0+rank*.14,'shockwave radius')],
 'bastion':()=>[count(gateCharges(rank),'interception','interceptions'),radius(gateRadius(rank),'gate radius')],
 'spectral-quiver':()=>[radius(quiverRange(rank),'arrow range')],
 'starfall':()=>[radius(2.3+rank*.12,'impact radius')],
 'pinning-shot':()=>[radius(interruptionPush(rank),'knockback')],
 'ember-trail':()=>[radius(wireRadius(rank),'wire reach')],
 'infernal-core':()=>[radius(4.7+(rank-1)*.12,'eruption radius')],
 'doom-curse':()=>[count(curseHops(rank),'spread hop','spread hops'),duration(curseDuration(rank),'curse duration')],
 'shadow-double':()=>[radius(lureRange(rank),'lure radius'),duration(cloneDuration(rank),'decoy duration')],
 'nightblade':()=>[count(nightbladeCount(rank),'blade','blades'),radius(nightbladeRange(rank),'blade range')],
 'umbral-ambush':()=>[count(ambushCount(rank),'target','targets'),radius(ambushRange(rank),'ambush reach')],
 'dawn-lantern':()=>[count(summonCount(rank),'lantern','lanterns'),duration(lanternDuration(rank),'summon duration')],
 'radiant-pulse':()=>[measure(Math.round(solarShare(rank)*100),'%','healing as damage')],
 'sanctuary':()=>[measure(Math.round(hushStrength(rank)*100),'%','weaker attacks')],
 'ruinous-echo':()=>[radius(3.2+rank*.14,'sweep radius')],
 'bloodfire':()=>[radius(tetherRadius(rank),'tether reach')],
 'warpath':()=>[count(warpathPierces(rank),'pierce','pierces'),radius(warpathCharge(rank),'travel to charge')],
 'glacial-orbit':()=>[radius(shatterRadius(rank),'shatter radius'),count(orbitCount(rank),'crystal','crystals')],
 'winters-grasp':()=>[measure(Math.round(frostEdge(rank)*100),'%','extra edge damage')],
 'avalanche':()=>[count(avalancheCount(rank),'shard','shards'),radius(avalancheRange(rank),'shard range')],
 'spectral-turret':()=>[count(summonCount(rank),'turret','turrets'),duration(turretDuration(rank),'summon duration')],
 'thunder-trap':()=>[radius(2.7+rank*.08,'blast radius')],
 'chainstorm':()=>[count(chainCount(rank),'target','targets'),radius(chainRange(rank),'chain distance')],
 'soul-wisp':()=>[measure(4+rank,' XP','per wisp'),measure(Math.round(critWispChance(rank)*100),'%','drop chance')],
 'grave-bloom':()=>[measure(15+rank,'%','execute threshold')],
 'soul-rend':()=>[radius(rendRange(rank),'crescent reach')],
 'thorn-garden':()=>[radius(2.1+(rank-1)*.12,'thorn patch radius')],
 'spirit-wolf':()=>[count(summonCount(rank),'wolf','wolves'),duration(wolfDuration(rank),'summon duration')],
 'living-vines':()=>[measure(Math.round(linkShare(rank)*100),'%','linked damage')],
 'gravity-well':()=>[radius(wellRadius(rank),'pull radius')],
 'mirror-guard':()=>[duration(mirrorDuration(rank),'guard duration'),count(mirrorCharges(rank),'reflection','reflections')],
 'seismic-rupture':()=>[radius(ruptureLength(rank),'full charge length')],
 'echo-fuse':()=>[radius(fuseRadius(rank),'blast radius')],
 'judgment':()=>[radius(verdictRadius(rank)*2,'beam width')],
 'phantom-arsenal':()=>[duration(arsenalLife(rank),'summon duration'),count(arsenalSize(rank),'weapon','weapons')],
 'riftstep':()=>[radius(riftRadius(rank),'mark radius')]
})[id]?.()??[];
const statNumber=stat=>Number(stat.value.toFixed(stat.precision))+stat.symbol;
// The library also needs secondary measures (e.g. summon duration between count upgrades).
export function abilityStatLines(id,rank){
 return mainStat(id,clamp(Math.floor(rank||1),1,10)).map(stat=>({value:statNumber(stat),label:stat.label}));
}
export function abilityText(id,rank){
 rank=clamp(Math.floor(rank||1),1,10);
 const main=mainStat(id,rank)[0];return main?statNumber(main)+' '+main.label:'';
}
export function abilityRankIncreaseText(id,rank){
 rank=clamp(Math.floor(rank||1),1,10);
 const next=mainStat(id,rank);if(!next.length)return '';
 if(rank===1)return abilityText(id,rank);
 const prev=mainStat(id,rank-1);
 const index=next.findIndex((v,i)=>statNumber(v)!==statNumber(prev[i]));
 if(index<0)return abilityText(id,rank);
 return statNumber(prev[index])+' → '+statNumber(next[index])+' '+next[index].label;
}
export const abilityScale=rank=>1+.17*Math.max(0,rank-1)+.012*Math.max(0,rank-1)**2;
// Approximate effective offensive and defensive contribution so boss scaling
// continues to account for new run builds instead of treating cards as free power.
export function abilityRating(p){
 let offense=1,defense=1;
 const defensive=new Set(['bastion','sanctuary','shadow-double','mirror-guard']);
 for(const [id,rank] of Object.entries(p.upgradeRanks??{}))if(ABILITY_BY_ID[id]&&rank>0){
   const strength=abilityScale(Math.min(10,rank));
   if(defensive.has(id))defense+=.08*strength;
   else if(id!=='soul-wisp')offense+=.085*strength;
 }
 return {offense,defense};
}
const safeRank=(p,id)=>Math.max(0,Math.min(10,Math.floor(p.upgradeRanks?.[id]??0)));
const active=(run,p,E)=>p?.connected&&!p.down&&!E.cardShield(run,p);
const alive=(run,e,zone)=>e.zone===zone&&e.hp>0&&!(e.summonUntil>run.time)&&!(e.transitionUntil>run.time);
function state(p){return p.abilityRuntime??={cooldowns:{},counts:{},travel:0,last:null,orbits:{}};}
function ready(run,p,id){return (state(p).cooldowns[id]??0)<=run.time;}
function spend(run,p,id,E,cd=null){
 if(!safeRank(p,id)||!ready(run,p,id))return false;
 state(p).cooldowns[id]=run.time+(cd??abilityCooldown(id,safeRank(p,id),E.upgradeStats(p,run.time).cooldown));
 return true;
}
function damage(run,p,id,E,factor=1){
 const rank=safeRank(p,id);
 // Projectiles whose defining behavior requires one victim concentrate the
 // run's extra shots and bounces. Permanent basic-attack shots stay separate.
 if(id==='spectral-quiver'||id==='pinning-shot'||id==='soul-rend'){
   const {shots,bounces}=E.upgradeStats(p,run.time);
   factor*=1+.05*shots+.03*bounces;
 }
 return Math.max(1,Math.round((22+E.stats(p,run.time).power*.72)*abilityScale(rank)*factor));
}
function seen(run,from,e,E){const d=distance(from,e);return d<.1||E.clearReach(run,from,angle(from,e),d)>=d-.01;}
function foes(run,from,r,E,limit=Infinity){
 const near=[];const r2=r*r;
 for(const e of run.enemies)if(alive(run,e,from.zone)){const d=(e.x-from.x)**2+(e.y-from.y)**2;if(d<=r2)near.push({e,d});}
 near.sort((a,b)=>a.d-b.d||a.e.id-b.e.id);
 const result=[];for(const {e} of near){if(!seen(run,from,e,E))continue;result.push(e);if(result.length>=limit)break;}return result;
}
function visual(run,p,id,x,y,E,extra={}){
 E.effect(run,p.zone,'cardAbility',x,y,{cardId:id,hero:p.id,color:ABILITY_BY_ID[id].color,r:2,...extra});
}
function hit(run,p,id,e,E,factor=1){
 if(alive(run,e,p.zone))E.enemyDamage(run,e,damage(run,p,id,E,factor),p,0,id);
}
function area(run,p,id,x,y,r,E,factor=1,extra={}){
 for(const e of foes(run,{x,y,zone:p.zone},r,E))hit(run,p,id,e,E,factor);
 visual(run,p,id,x,y,E,{r,...extra});
}
function alongSegment(from,tx,ty,point,r){
 const dx=tx-from.x,dy=ty-from.y;
 const k=clamp(((point.x-from.x)*dx+(point.y-from.y)*dy)/(dx*dx+dy*dy||1),0,1);
 return Math.hypot(point.x-from.x-k*dx,point.y-from.y-k*dy)<=r;
}
// Apply area and lifetime once, when an effect is authored. Both its snapshot
// and its hit detection then read the same footprint. Cast delays are fixed.
const fields=new Set(['ward','wire','strike','rod','core','ground','sanctuary','clone','wave','gravity','mirror','rupture','fuse','rift']);
const lingering=new Set(['ward','wire','ground','link','sanctuary','clone','wolf','lantern','turret','wisp','gravity','mirror','arsenal']);
const supportBoon={area:'areaSize',persistence:'duration',rejuvenation:'healing',reach:'attackRange'};
const support=(run,p,E,key)=>p.upgradeRanks?.[key==='area'?'expansion':key]||p.metaRanks?.[supportBoon[key]]?E.upgradeStats(p,run.time)[key]??1:1;
const torment=p=>1+.05*safeRank(p,'torment')+permanentValue(p.metaRanks,'duration')/100;
function shoot(run,p,id,from,toward,E,factor=1,extra={}){
 const direction=typeof toward==='number'?toward:angle(from,toward);
 return E.projectile(run,p,direction,extra.range??18,extra.speed??18,damage(run,p,id,E,factor),{
   x:from.x,y:from.y,launch:run.time,color:ABILITY_BY_ID[id].color,attack:'ability:'+id,
   cardId:id,...extra,r:(extra.r??.35)*support(run,p,E,'area')});
}
function actor(E,run,p,id,x,y,life,extra={}){
 if(lingering.has(extra.type))life*=support(run,p,E,'persistence');
 const item={id:run.next++,owner:p.id,cardId:id,zone:p.zone,x,y,start:run.time,until:run.time+life,
  next:run.time,color:ABILITY_BY_ID[id].color,type:'field',r:2,...extra};
 if(fields.has(item.type))item.r*=support(run,p,E,'area');
 if((item.type==='ward'||item.type==='mirror')&&(p.upgradeRanks?.rejuvenation||p.metaRanks?.healing)){
   // Intercept charges are indivisible. Apply fractional protection to the
   // guard window instead of discarding the first few ranks of Rejuvenation.
   const capacity=item.charges*support(run,p,E,'rejuvenation');
   item.charges=Math.floor(capacity+1e-8);
   item.until=run.time+life*capacity/item.charges;
 }
 (run.abilityActors??=[]).push(item);
 return item;
}
function summonActors(E,run,p,id,type,count,life,extra={}){
 // Recharging a summon refreshes its group rather than accumulating endless copies.
 for(const old of run.abilityActors??[])if(old.owner===p.id&&old.cardId===id&&old.type===type)old.until=run.time;
 const powerFactor=1/Math.sqrt(count);
 for(let i=0;i<count;i++){
   const turn=(p.facing??0)+i*Math.PI*2/count,offset=count>1?1.15:0;
   const x=p.x+Math.cos(turn)*offset,y=p.y+Math.sin(turn)*offset,clear=passable(p.zone,x,y,run.progress,.2);
   const a=actor(E,run,p,id,clear?x:p.x,clear?y:p.y,life,{...extra,type,summonIndex:i,summonCount:count,powerFactor});
   if(type==='arsenal'){a.charges=i;a.direction=turn;a.next+=.15+i*.25;}
 }
}
// Focus still reduces summon recharge and time between strikes. Re-read
// Haste when scheduling each attack so existing summons inherit buffs.
function summonInterval(run,p,type,rank,E){
 const u=E.upgradeStats(p,run.time);
 const speed=u.cooldown/u.attackSpeed;
 if(type==='turret')return Math.max(.25,1.07*speed*(1-.027*(rank-1)));
 if(type==='lantern')return Math.max(.35,1.22*speed*(1-.025*(rank-1)));
 return Math.max(.26,.9*speed*(1-.025*(rank-1)));
}
function periodic(run,p,id,E){
 const rank=safeRank(p,id),rBonus=(rank-1)*.12;
 const reach=id==='infernal-core'?7:id==='spectral-quiver'?quiverRange(rank):id==='umbral-ambush'?ambushRange(rank):18;
 if(id==='infernal-core'&&(p.dash||p.input.x||p.input.y))return;
 const limit=id==='grave-bloom'||id==='pinning-shot'?Infinity:id==='umbral-ambush'?ambushCount(rank):id==='living-vines'?2:id==='avalanche'?avalancheCount(rank):1;
 const enemies=foes(run,p,id==='avalanche'?7*support(run,p,E,'area'):reach*support(run,p,E,'reach'),E,limit);
 let target=enemies[0];
 if(id==='grave-bloom')target=enemies.find(e=>e.kind!=='boss'&&!e.guardian&&e.hp/e.maxHp<=(15+rank)/100);
 if(id==='pinning-shot')target=enemies.find(e=>e.kind!=='boss'&&!e.guardian&&e.castUntil>run.time+distance(e,p)/24)??target;
 if(!target||id==='living-vines'&&(enemies.length<2||!seen(run,target,enemies[1],E))||id==='avalanche'&&enemies.length<3)return;
 if(!spend(run,p,id,E))return;
 switch(id){
 case 'gravity-well':
   actor(E,run,p,id,target.x,target.y,2,{type:'gravity',r:wellRadius(rank),pull:(.58+.02*(rank-1))*support(run,p,E,'impact')});
   return;
 case 'mirror-guard':
   for(const a of run.abilityActors??[])if(a.owner===p.id&&a.cardId===id)a.until=run.time;
   actor(E,run,p,id,p.x,p.y,mirrorDuration(rank),{type:'mirror',r:1.9,charges:mirrorCharges(rank)});
   return;
 case 'phantom-arsenal':
   summonActors(E,run,p,id,'arsenal',arsenalSize(rank),arsenalLife(rank),{r:.7,reach:9*support(run,p,E,'reach')});
   return;
 case 'bastion':
   actor(E,run,p,id,p.x,p.y,4+(rank-1)*.25,{type:'ward',r:gateRadius(rank),charges:gateCharges(rank)});break;
 case 'spectral-quiver':
 case 'pinning-shot':{
   // These are precision shots. Neither Multishot nor Ricochet redirects them.
   const hunter=id==='spectral-quiver';
   const shot=shoot(run,p,id,p,target,E,hunter?1.65:.9,{seeking:target.id,speed:24,r:hunter?.25:.34,noMultishot:true,range:hunter?quiverRange(rank):18});
   shot.bounces=0;
   visual(run,p,id,p.x,p.y,E,{direction:angle(p,target),r:1.7});return;
 }
 case 'infernal-core':actor(E,run,p,id,p.x,p.y,1.1,{type:'core',r:4.7+rBonus});break;
 case 'shadow-double':
   summonActors(E,run,p,id,'clone',1,cloneDuration(rank),{r:lureRange(rank),direction:p.facing});break;
 case 'avalanche':{
   for(let i=0;i<avalancheCount(rank);i++){
     const toward=enemies[i%enemies.length];
     shoot(run,p,id,p,toward,E,.8,{r:.26,range:avalancheRange(rank),speed:23,noMultishot:i>0});
   }
   break;
 }
 case 'umbral-ambush':{
   for(const [i,foe] of enemies.entries()){
     const a=angle(p,foe),pos={x:foe.x+Math.cos(a)*.9,y:foe.y+Math.sin(a)*.9};
     hit(run,p,id,foe,E,1.65*(i?.72:1));visual(run,p,id,pos.x,pos.y,E,{r:1.45,direction:a+Math.PI});
   }break;
 }
 case 'dawn-lantern':summonActors(E,run,p,id,'lantern',summonCount(rank),lanternDuration(rank),{r:1.1});break;
 case 'sanctuary':actor(E,run,p,id,p.x,p.y,4+rank*.22,{type:'sanctuary',r:3.1+rBonus,strength:hushStrength(rank)});break;
 case 'winters-grasp':actor(E,run,p,id,p.x,p.y,1.35,{type:'wave',r:5.5+rBonus,factor:1,edge:frostEdge(rank),hits:new Set()});break;
 case 'spectral-turret':summonActors(E,run,p,id,'turret',summonCount(rank),turretDuration(rank),{r:.7});break;
 case 'chainstorm':{
   const chain=[target],max=chainCount(rank)+E.upgradeStats(p,run.time).bounces;let cur=target;
   for(let i=1;i<max;i++){const next=foes(run,cur,chainRange(rank)*support(run,p,E,'reach'),E).find(q=>!chain.includes(q));if(!next)break;chain.push(next);cur=next;}
   let from=p;
   for(const [i,e] of chain.entries()){
     const fx=visual(run,p,id,e.x,e.y,E,{fromX:from.x,fromY:from.y,r:.8});
     hit(run,p,id,e,E,Math.pow(.88,i));from=e;
   }break;
 }
 case 'grave-bloom':
   visual(run,p,id,target.x,target.y,E,{r:1.2,execute:true});
   E.enemyDamage(run,target,Math.ceil(target.hp/E.upgradeStats(p,run.time).damage),p,0,id,{noCrit:true,execute:true});return;
 case 'thorn-garden':actor(E,run,p,id,target.x,target.y,4.5+rank*.2,{type:'ground',r:2.1+rBonus,tracks:new Map()});break;
 case 'spirit-wolf':summonActors(E,run,p,id,'wolf',summonCount(rank),wolfDuration(rank),{r:.7});break;
 case 'living-vines':{
   const other=enemies[1];
   for(const a of run.abilityActors??[])if(a.owner===p.id&&a.cardId===id)a.until=run.time;
   actor(E,run,p,id,target.x,target.y,4+rank*.2,{type:'link',r:.35,tx:other.x,ty:other.y,first:target.id,second:other.id,share:linkShare(rank)});
   break;
 }
 }
 visual(run,p,id,p.x,p.y,E,{r:1.05,pulse:true});
}
function orbit(run,p,id,E,dt){
 const rank=safeRank(p,id),runtime=state(p),count=orbitCount(rank),radius=orbitRadius(rank);
 const arcs=runtime.orbits[id]??={contacts:{}};
 // Only record one contact per enemy during this card's active recharge.
 const cd=abilityCooldown(id,rank,E.upgradeStats(p,run.time).cooldown);
 for(let i=0;i<count;i++){
   const turn=run.time*(id==='iron-halo'?2.2:-2.55)+i*Math.PI*2/count,ox=p.x+Math.cos(turn)*radius,oy=p.y+Math.sin(turn)*radius;
   if(!projectilePassable(p.zone,ox,oy,run.progress,.08))continue;
   for(const e of foes(run,{x:ox,y:oy,zone:p.zone},.78*support(run,p,E,'area'),E)){
     if((arcs.contacts[e.id]??0)>run.time)continue;
     arcs.contacts[e.id]=run.time+cd;
     if(id==='iron-halo')hit(run,p,id,e,E,.5);
     else{
       arcs.charges=((arcs.charges??0)+1)%3;
       if(!arcs.charges){
         const r=shatterRadius(rank)*support(run,p,E,'area');
         for(const other of foes(run,{x:ox,y:oy,zone:p.zone},r,E))hit(run,p,id,other,E,.95);
         visual(run,p,id,ox,oy,E,{r,shatter:true});continue;
       }
     }
     visual(run,p,id,ox,oy,E,{r:.7,charges:arcs.charges});
   }
 }
 for(const [k,v] of Object.entries(arcs.contacts))if(v<run.time-2)delete arcs.contacts[k];
}
export function abilityOrbits(run,p,E){
 if(!active(run,p,E))return [];
 const result=[];
 for(const id of ['iron-halo','glacial-orbit']){
   const rank=safeRank(p,id);if(!rank)continue;
   const count=orbitCount(rank),radius=orbitRadius(rank);
   for(let i=0;i<count;i++){const turn=run.time*(id==='iron-halo'?2.2:-2.55)+i*Math.PI*2/count;
    const x=p.x+Math.cos(turn)*radius,y=p.y+Math.sin(turn)*radius;
    if(projectilePassable(p.zone,x,y,run.progress,.08))result.push({id:p.id+':'+id+':'+i,owner:p.id,cardId:id,zone:p.zone,x,y,color:ABILITY_BY_ID[id].color,type:'orbit',r:.5,direction:turn,...(id==='glacial-orbit'?{charges:p.abilityRuntime?.orbits?.[id]?.charges??0}:{})});
   }
 }
 return result;
}
export function abilityActorsSnapshot(run,p,E){
 const actors=(run.abilityActors??[]).filter(a=>a.zone===p.zone&&a.until>run.time&&distance(a,p)<42);
 const out=actors.map(({id,owner,cardId,zone,x,y,start,until,color,type,r,direction,tx,ty,charges})=>({id,owner,cardId,zone,x,y,start,until,color,type,r,direction,tx,ty,charges}));
 for(const hero of run.players.values())if(hero.zone===p.zone&&distance(hero,p)<42)out.push(...abilityOrbits(run,hero,E));
 return out;
}
export function abilityMove(run,p,E){
 const s=state(p),last=s.last;
 if(last&&last.zone===p.zone){const d=distance(last,p);if(d<5)s.travel=Math.min(warpathCharge(Math.max(1,safeRank(p,'warpath'))),s.travel+d);}
 s.last={x:p.x,y:p.y,zone:p.zone};
}
export function updateAbilityCards(run,p,dt,E){
 if(!active(run,p,E))return;
 if(!Object.keys(p.upgradeRanks??{}).some(id=>ABILITY_BY_ID[id]))return;
 abilityMove(run,p,E);
 if(p.abilityRuntime.rift)traceRift(run,p,p.abilityRuntime,E);
 for(const [id,rank] of Object.entries(p.upgradeRanks)){
   const c=ABILITY_BY_ID[id];if(!c||rank<=0)continue;
   if(c.trigger==='periodic'&&ready(run,p,id))periodic(run,p,id,E);
   else if(c.trigger==='orbit')orbit(run,p,id,E,dt);
 }
}
function covers(run,a,zone,type){
 return a.type===type&&a.zone===zone&&a.until>run.time;
}
function ownerOf(run,a,E){
 const p=run.players.get(a.owner);
 return active(run,p,E)&&p.zone===a.zone&&safeRank(p,a.cardId)?p:null;
}
export function interceptAbilityShot(run,shot,E){
 if(!shot.hostile||shot.left<=0||shot.launch>run.time)return false;
 for(const a of run.abilityActors??[]){
   if(!(covers(run,a,shot.zone,'ward')||covers(run,a,shot.zone,'mirror'))||a.charges<=0||distance(a,shot)>a.r)continue;
   const p=ownerOf(run,a,E);
   if(!p||!seen(run,a,shot,E))continue;
   if(--a.charges===0)a.until=run.time;
   E.creditPrevention(run,p,shot.owner,shot.damage);
   if(a.type==='mirror'){
     const source=run.enemies.find(e=>e.id===shot.owner&&alive(run,e,a.zone)&&seen(run,shot,e,E));
     const direction=source?angle(shot,source):shot.direction+Math.PI;
     // Create a friendly copy. Hostile volley hit lists, damage scaling, and
     // delayed launches must never be inherited by a reflected projectile.
     shoot(run,p,a.cardId,shot,direction,E,1,{speed:Math.max(16,shot.speed),r:clamp(shot.r??.35,.25,.6),
       damage:Math.max(Math.round(shot.damage),damage(run,p,a.cardId,E,1.15))});
     visual(run,p,a.cardId,shot.x,shot.y,E,{r:.88,direction,charges:a.charges});
   }else visual(run,p,a.cardId,shot.x,shot.y,E,{r:.75,intercept:true,charges:a.charges});
   return true;
 }
 return false;
}
export function abilityAttackScale(run,ally,enemy,E,rawDamage=0){
 if(!enemy||enemy.zone!==ally.zone)return 1;
 let strength=0,protector;
 for(const a of run.abilityActors??[]){
   if(!covers(run,a,enemy.zone,'sanctuary')||a.strength<=strength||distance(a,enemy)>a.r)continue;
   const p=ownerOf(run,a,E);
   if(!p||!seen(run,a,enemy,E))continue;
   protector=p;strength=a.strength;
 }
 if(protector)E.creditHush(run,protector,enemy,ally,rawDamage,strength);
 return 1-strength;
}
const lureKinds=new Set(['wolf','bat','husk','knight','brute']);
export function abilityDecoyTarget(run,enemy,realTarget,E){
 if(!realTarget||enemy.castUntil||enemy.guardian||!(lureKinds.has(enemy.kind)||coastMelee(enemy.kind)||ashMelee(enemy.kind)||REGION_ENEMIES[enemy.kind]?.ranged===false))return null;
 let nearest=null,best=Infinity;
 for(const a of run.abilityActors??[]){
   if(!covers(run,a,enemy.zone,'clone'))continue;
   const d=distance(enemy,a);
   if(d>a.r||d>=best||!ownerOf(run,a,E)||!seen(run,enemy,a,E))continue;
   best=d;nearest=a;
 }
 // The AI records a player ID to validate its target. A decoy borrows the
 // caster's ID for that check but never enters the actual list of heroes.
 return nearest?{id:nearest.owner,zone:nearest.zone,x:nearest.x,y:nearest.y}:null;
}
function updateCrescent(run,p,a,dt,E){
 const prey=!a.returning&&run.enemies.find(e=>e.id===a.target&&alive(run,e,a.zone));
 if(a.reach<=0||prey&&!seen(run,a,prey,E))a.returning=true;
 const to=a.returning?p:prey??{x:a.tx,y:a.ty},dist=distance(a,to);
 a.direction=angle(a,to);
 const stride=Math.min(dist,dt*23*support(run,p,E,'velocity'),a.returning?Infinity:a.reach);
 a.x+=Math.cos(a.direction)*stride;a.y+=Math.sin(a.direction)*stride;
 if(!a.returning)a.reach-=stride;
 if(dist-stride>.55)return;
 if(a.returning){a.until=run.time;return;}
 a.returning=true;
 if(!prey)return;
 hit(run,p,a.cardId,prey,E,1.9);
 visual(run,p,a.cardId,a.x,a.y,E,{r:1.2,direction:a.direction});
}
function updateGravity(run,p,a,E){
 if(a.until<=run.time){
   area(run,p,a.cardId,a.x,a.y,a.r,E,1.22);
   return;
 }
 // Pull in short terrain-tested steps. Never move an encounter anchor.
 if(a.next>run.time)return;
 a.next=run.time+.08;
 for(const e of foes(run,a,a.r,E)){
   if(e.kind==='boss'||e.guardian)continue;
   const d=distance(e,a);
   if(d<=.42)continue;
   const travel=Math.min(d-.42,a.pull*(e.elite?.45:1)),steps=Math.ceil(travel/.16);
   const scale=travel/(d*steps),dx=(a.x-e.x)*scale,dy=(a.y-e.y)*scale;
   for(let i=0;i<steps;i++)E.move(run,e,dx,dy,.22);
 }
}
function updateRupture(run,p,a,E){
 // Step along the fault by distance, not per frame. Fast simulations and
 // skipped ticks still cover the whole segment, hitting each enemy once.
 const elapsed=clamp((run.time-a.start)/(a.until-a.start),0,1);
 while(a.step<a.steps&&(a.step+1)/a.steps<=elapsed+1e-6){
   const t=++a.step/a.steps;
   const x=a.x+(a.tx-a.x)*t,y=a.y+(a.ty-a.y)*t;
   const start=a.last??a;
   for(const e of foes(run,start,a.r+Math.hypot(x-start.x,y-start.y),E)){
     if(a.hits.has(e.id)||!alongSegment(start,x,y,e,a.r))continue;
     a.hits.add(e.id);
     hit(run,p,a.cardId,e,E,a.factor);
   }
   a.last={x,y,zone:a.zone};
   visual(run,p,a.cardId,x,y,E,{r:a.r,direction:a.direction});
 }
}
function updateArsenal(run,p,a,rank,E){
 const turn=run.time*1.55+a.summonIndex*2*Math.PI/a.summonCount;
 const x=p.x+1.35*Math.cos(turn),y=p.y+1.35*Math.sin(turn);
 const clear=projectilePassable(a.zone,x,y,run.progress,.08)&&seen(run,p,{x,y},E);
 a.x=clear?x:p.x;a.y=clear?y:p.y;a.direction=turn+Math.PI*.5;
 if(a.next>run.time)return;
 a.next=run.time+summonInterval(run,p,a.type,rank,E);
 const target=foes(run,a,a.reach,E,1)[0];
 if(!target)return;
 const direction=angle(a,target);
 hit(run,p,a.cardId,target,E,.73*a.powerFactor);
 visual(run,p,a.cardId,target.x,target.y,E,{fromX:a.x,fromY:a.y,direction,r:.82,charges:a.charges});
}
export function updateAbilityActors(run,dt,E){
 const actors=run.abilityActors??[];
 for(const a of [...actors]){
   const p=run.players.get(a.owner);
   if(!active(run,p,E)||p.zone!==a.zone){a.until=run.time;continue;}
   const rank=safeRank(p,a.cardId);if(!rank){a.until=run.time;continue;}
   const id=a.cardId;if(a.summonCount&&a.until<=run.time)continue;
   const powerFactor=a.powerFactor??1;
   if(a.type==='gravity'){updateGravity(run,p,a,E);continue;}
   if(a.type==='mirror'){a.x=p.x;a.y=p.y;continue;}
   if(a.type==='rupture'){updateRupture(run,p,a,E);continue;}
   if(a.type==='fuse'){
     if(a.until<=run.time)area(run,p,id,a.x,a.y,a.r,E,a.factor);
     continue;
   }
   if(a.type==='arsenal'){updateArsenal(run,p,a,rank,E);continue;}
   if(a.type==='verdict'||a.type==='rift'){
     const e=run.enemies.find(e=>e.id===a.target&&alive(run,e,a.zone));
     if(!e){a.until=run.time;continue;}
     a.x=e.x;a.y=e.y;
     if(a.type==='rift'&&a.until<=run.time){
       hit(run,p,id,e,E,1.75);
       visual(run,p,id,a.x,a.y,E,{r:1.8,direction:a.direction});
     }
     continue;
   }
   if(a.type==='lantern'){
     const direction=p.facing??0,offset=1.6;
     const turn=direction+(a.summonIndex??0)*Math.PI*2/(a.summonCount??1);
     a.x=p.x+Math.sin(turn)*offset;a.y=p.y-Math.cos(turn)*offset;a.direction=direction;
   }
   if(a.type==='strike'){
     if(run.time>=a.hitAt&&!a.done){a.done=true;area(run,p,id,a.x,a.y,a.r,E,a.factor);}
     continue;
   }
   if(a.type==='core'||a.type==='rod'){
     const core=a.type==='core';
     if(core&&(p.dash||distance(a,p)>.025)){
       a.until=run.time;
       state(p).cooldowns[id]=run.time+.2;
     }else if(a.until<=run.time){
       area(run,p,id,a.x,a.y,a.r,E,core?1.7:1.55,core?{overheat:true}:{strike:true});
     }
     continue;
   }
   if(a.type==='wave'){
     const progress=clamp((run.time-a.start)/(a.until-a.start),0,1);
     const currentR=Math.max(.6,a.r*progress);
     for(const e of foes(run,a,currentR,E))if(!a.hits.has(e.id)){a.hits.add(e.id);hit(run,p,id,e,E,a.factor*(1+(a.edge??0)*distance(a,e)/a.r));}
     a.visualR=currentR;continue;
   }
   if(a.until<=run.time)continue;
   if(a.type==='ward'||a.type==='sanctuary'||a.type==='clone')continue;
   if(a.type==='link'){
     const first=run.enemies.find(e=>e.id===a.first),second=run.enemies.find(e=>e.id===a.second);
     if(!first||!second||!alive(run,first,a.zone)||!alive(run,second,a.zone)||!seen(run,first,second,E))a.until=run.time;
     else Object.assign(a,{x:first.x,y:first.y,tx:second.x,ty:second.y});
   }else if(a.type==='wire'){
     const reach=Math.hypot(a.tx-a.x,a.ty-a.y)+a.r;
     const crossed=foes(run,a,reach,E).filter(e=>alongSegment(a,a.tx,a.ty,e,a.r));
     if(crossed.length){
       for(const e of crossed)hit(run,p,id,e,E,1.65);
       visual(run,p,id,a.x,a.y,E,{tx:a.tx,ty:a.ty,r:a.r,trigger:true});a.until=run.time;
     }
   }else if(a.type==='crescent'){
     updateCrescent(run,p,a,dt,E);
   }else if(a.type==='ground'){
     // Integrate actual displacement, never time spent standing on a thorn.
     const tracks=new Map();
     for(const e of foes(run,a,a.r,E)){
       const old=a.tracks.get(e.id);
       let walked=old?old.walked+distance(e,old):0;
       if(walked>=1-1e-8){
         const count=Math.floor(walked+1e-8);
         walked=Math.max(0,walked-count);
         hit(run,p,id,e,E,.5*count);visual(run,p,id,e.x,e.y,E,{r:.65});
       }
       tracks.set(e.id,{x:e.x,y:e.y,walked});
     }
     a.tracks=tracks;
   }else if(a.type==='wisp'){
     const dist=distance(a,p),stride=Math.min(dist,dt*9);
     a.direction=angle(a,p);a.x+=Math.cos(a.direction)*stride;a.y+=Math.sin(a.direction)*stride;
     if(dist-stride<.38){
       a.until=run.time;
       E.giveWispXP(run,p,a.xp);
       visual(run,p,id,p.x,p.y,E,{r:.85,returned:true,xp:a.xp});
     }
   }else if(a.type==='wolf'){
     const target=foes(run,a,16,E,1)[0];if(!target)continue;
     const d=distance(a,target),direction=angle(a,target);a.direction=direction;
     if(d>1.15){const move=Math.min(d-1.1,dt*9),x=a.x+Math.cos(direction)*move,y=a.y+Math.sin(direction)*move;if(passable(a.zone,x,y,run.progress,.2)){a.x=x;a.y=y;}}
     if(distance(a,target)<1.5&&a.next<=run.time){
       a.next=run.time+summonInterval(run,p,a.type,rank,E);
       hit(run,p,id,target,E,.85*powerFactor);visual(run,p,id,a.x,a.y,E,{r:1.2,direction});
     }
   }else if(a.next<=run.time){
     if(a.type==='turret'||a.type==='lantern'){
       a.next=run.time+summonInterval(run,p,a.type,rank,E);
       const beam=a.type==='lantern',targets=foes(run,a,15*support(run,p,E,'reach'),E,beam?Infinity:1);
       const target=beam?targets.at(-1):targets[0];
       if(!target){a.locked=null;continue;}
       a.direction=angle(a,target);
       if(!beam)shoot(run,p,id,a,target,E,.65*powerFactor,{speed:28,r:.27,volleyId:a.id});
       else{
         a.ramp=a.locked===target.id?Math.min(3,a.ramp+1):0;
         a.locked=target.id;
         hit(run,p,id,target,E,.67*powerFactor*(1+a.ramp*.25));
         visual(run,p,id,target.x,target.y,E,{fromX:a.x,fromY:a.y,r:.65,ramp:a.ramp});
       }
     }
   }
 }
 run.abilityActors=actors.filter(a=>a.until>run.time);
}
function chargedAbility(run,p,id,rank,event,E){
 const impact=event.type==='chargedImpact';
 // Melee creates its discharge at release. A ranged shot plants a fuse at
 // its first real collision. The shared cooldown gates pierces and volleys.
 if(impact?(id!=='echo-fuse'||!event.enemy):!event.melee)return;
 if(!spend(run,p,id,E))return;
 const direction=event.direction??p.facing,charge=clamp(event.charge??1,0,1);
 if(id==='seismic-rupture'){
   const length=ruptureLength(rank)*(.62+.38*charge)*support(run,p,E,'reach');
   const d=E.clearReach(run,p,direction,length,passable);
   actor(E,run,p,id,p.x,p.y,.52,{type:'rupture',direction,r:1.2,
     tx:p.x+d*Math.cos(direction),ty:p.y+d*Math.sin(direction),step:0,
     steps:clamp(Math.ceil(d/1.45),3,10),hits:new Set(),factor:.85+.9*charge});
 }else{
   const d=impact?0:E.clearReach(run,p,direction,(event.range??3)*.65);
   const x=impact?event.enemy.x:p.x+d*Math.cos(direction),y=impact?event.enemy.y:p.y+d*Math.sin(direction);
   actor(E,run,p,id,x,y,.7,{type:'fuse',direction,r:fuseRadius(rank),factor:.85+1.15*charge});
 }
}
function judgmentHit(run,p,enemy,rank,E){
 const id='judgment';
 if(!ready(run,p,id)||!alive(run,enemy,p.zone))return;
 // Keep separate tallies for each victim. Multishot and summons can feed
 // different marks without resetting the count on the main target.
 const marks=state(p).verdicts??=[];
 let mark=null;
 for(let i=marks.length-1;i>=0;i--){
   const a=marks[i];
   if(a.until<=run.time||a.zone!==p.zone)marks.splice(i,1);
   else if(a.target===enemy.id)mark=a;
 }
 if(!mark){
   if(marks.length>=8)marks.shift().until=run.time;
   marks.push(actor(E,run,p,id,enemy.x,enemy.y,4,{type:'verdict',r:.5,target:enemy.id,charges:1}));
   return;
 }
 if(mark.charges<3){mark.charges++;return;}
 if(!seen(run,p,enemy,E)||!spend(run,p,id,E))return;
 mark.until=run.time;
 const direction=angle(p,enemy),r=verdictRadius(rank)*support(run,p,E,'area');
 const length=Math.max(distance(p,enemy)+3,20*support(run,p,E,'reach'));
 const d=E.clearReach(run,p,direction,length),x=p.x+d*Math.cos(direction),y=p.y+d*Math.sin(direction);
 for(const e of foes(run,p,d+r,E))if(alongSegment(p,x,y,e,r))hit(run,p,id,e,E,1.62);
 visual(run,p,id,x,y,E,{fromX:p.x,fromY:p.y,r,direction});
}
function traceRift(run,p,s,E){
 const path=s.rift;
 if(path.zone!==p.zone||!safeRank(p,'riftstep')||run.time>path.until+.15){
   s.rift=null;
   return;
 }
 // Test actual displacement, including the last segment on roll recovery.
 // A wall or a shortened dodge cannot mark targets beyond the landing point.
 const d=distance(path,p);
 if(d>.001){
   for(const e of foes(run,path,d+path.r,E)){
     if(path.hits.has(e.id)||!alongSegment(path,p.x,p.y,e,path.r))continue;
     if(!path.hits.size&&!spend(run,p,'riftstep',E))break;
     path.hits.add(e.id);
     actor(E,run,p,'riftstep',e.x,e.y,.52,{type:'rift',r:riftRadius(safeRank(p,'riftstep')),target:e.id,direction:path.direction});
   }
   path.x=p.x;path.y=p.y;
 }
 if(!p.dash||run.time>=path.until)s.rift=null;
}
function handleEvent(run,p,event,E){
 const {type,sourceCard,enemy,amount,direction}=event,s=state(p);
 for(const [id,rank] of Object.entries(p.upgradeRanks??{})){
   const card=ABILITY_BY_ID[id];if(!card||rank<=0||id===sourceCard||id===event.originCard)continue;
   if(id==='radiant-pulse'&&type==='hit'&&sourceCard!=='living-vines'&&s.sun?.zone===p.zone&&s.sun.until>run.time&&alive(run,enemy,p.zone)){
     const power=s.sun.damage;s.sun=null;
     E.enemyDamage(run,enemy,power,p,0,id);
     visual(run,p,id,enemy.x,enemy.y,E,{r:1.25,fromX:p.x,fromY:p.y,discharge:true});
   }
   if((type==='charge'||type==='chargedImpact')&&card.trigger==='charge'){
     chargedAbility(run,p,id,rank,event,E);continue;
   }
   if(card.trigger!==type)continue;
   if(id==='judgment'){judgmentHit(run,p,enemy,rank,E);continue;}
   if(id==='riftstep'){
     if(p.dash&&ready(run,p,id))s.rift={x:p.x,y:p.y,zone:p.zone,until:p.dash.until,
       direction,r:riftRadius(rank)*support(run,p,E,'area'),hits:new Set()};
     continue;
   }
   if(type==='hit'&&id==='doom-curse'){
     if(enemy.hp>0&&(!enemy.abilityCurse||enemy.abilityCurse.until<=run.time)&&spend(run,p,id,E)){
       enemy.abilityCurse={owner:p.id,depth:0,until:run.time+curseDuration(rank)*torment(p)};
       visual(run,p,id,enemy.x,enemy.y,E,{r:1.1,mark:true});
     }
   }else if(type==='hit'&&id==='warpath'){
     if(s.travel+1e-6>=warpathCharge(rank)&&ready(run,p,id)&&spend(run,p,id,E)){
       s.travel=0;shoot(run,p,id,p,angle(p,enemy),E,1.3,{range:14,speed:20,r:.85,pierce:warpathPierces(rank)});
       visual(run,p,id,p.x,p.y,E,{direction:angle(p,enemy),r:1.5});
     }
   }else if(type==='hit'&&id==='starfall'){
     s.counts[id]=Math.min(4,(s.counts[id]??0)+1);
     if(s.counts[id]>=4&&spend(run,p,id,E)){s.counts[id]=0;actor(E,run,p,id,enemy.x,enemy.y,.5,{type:'strike',r:2.3+rank*.12,factor:1.35,hitAt:run.time+.40});visual(run,p,id,enemy.x,enemy.y,E,{r:2.3,telegraph:true});}
   }else if(type==='hurt'&&id==='retribution'&&amount>0&&spend(run,p,id,E)){
     area(run,p,id,p.x,p.y,(3.0+rank*.14)*support(run,p,E,'area'),E,1.05);
   }else if(type==='heal'&&id==='radiant-pulse'&&amount>0&&spend(run,p,id,E)){
     s.sun={zone:p.zone,until:run.time+10*support(run,p,E,'persistence'),damage:Math.max(1,Math.round(amount*solarShare(rank)))};
     visual(run,p,id,p.x,p.y,E,{r:1.35,charged:true});
   }else if(type==='kill'&&id==='bloodfire'&&enemy.zone===p.zone&&seen(run,p,enemy,E)&&spend(run,p,id,E)){
     const r=tetherRadius(rank)*support(run,p,E,'area');
     for(const e of foes(run,p,distance(p,enemy)+r,E)){
       if(alongSegment(p,enemy.x,enemy.y,e,r))hit(run,p,id,e,E,1.35);
     }
     visual(run,p,id,p.x,p.y,E,{r,fromX:enemy.x,fromY:enemy.y,tether:true});
   }else if(type==='kill'&&id==='soul-wisp'&&ready(run,p,id)){
     if(enemy.wispEligible===true&&run.abilityRandom()<critWispChance(rank)&&spend(run,p,id,E)){
       actor(E,run,p,id,enemy.x,enemy.y,8,{type:'wisp',r:.4,xp:4+rank});
       visual(run,p,id,enemy.x,enemy.y,E,{r:.8,direction:angle(enemy,p)});
     }
   }else if(type==='attack'&&(id==='ruinous-echo'||id==='soul-rend')){
     const required=id==='ruinous-echo'?5:4;s.counts[id]=Math.min(required,(s.counts[id]??0)+1);
     if(s.counts[id]>=required&&spend(run,p,id,E)){s.counts[id]=0;
       if(id==='ruinous-echo')area(run,p,id,p.x,p.y,(3.2+rank*.14)*support(run,p,E,'area'),E,1.25);
       else{
         const reach=rendRange(rank)*support(run,p,E,'reach');
         const target=foes(run,p,reach,E).find(e=>Math.cos(angle(p,e)-direction)>.35);
         const path=target?distance(p,target):E.clearReach(run,p,direction,reach);
         const endpoint=target??{x:p.x+path*Math.cos(direction),y:p.y+path*Math.sin(direction)};
         actor(E,run,p,id,p.x,p.y,3.5,{type:'crescent',r:.74,direction,reach,target:target?.id,tx:endpoint.x,ty:endpoint.y});
         visual(run,p,id,p.x,p.y,E,{r:1.2,direction});
       }
     }
   }else if(type==='dodge'&&id==='ember-trail'&&spend(run,p,id,E)){
     actor(E,run,p,id,p.x,p.y,4,{type:'wire',tx:p.dash.tx,ty:p.dash.ty,r:wireRadius(rank)});
     visual(run,p,id,p.x,p.y,E,{direction,r:1.1});
   }else if(type==='dodge'&&id==='nightblade'&&spend(run,p,id,E)){
     const blades=nightbladeCount(rank);
     for(let i=0;i<blades;i++)shoot(run,p,id,p,direction+(i-(blades-1)/2)*.29,E,.72,{range:nightbladeRange(rank),speed:25,r:.28,noMultishot:i>0});
     visual(run,p,id,p.x,p.y,E,{direction,r:1.7});
   }else if(type==='dodge'&&id==='thunder-trap'&&spend(run,p,id,E)){
     actor(E,run,p,id,p.x,p.y,1.2,{type:'rod',r:2.7+rank*.08});
     visual(run,p,id,p.x,p.y,E,{r:1.4});
   }
 }
}
// Any teammate can trigger a bond. Its transferred hit cannot echo through
// a second bond or feed the source hit back to its original victim.
function transmitHit(run,event,E){
 if(event.type!=='hit'||!event.enemy||event.sourceCard==='living-vines'||!(event.amount>0))return;
 const e=event.enemy;
 for(const a of run.abilityActors??[]){
   if(!covers(run,a,e.zone,'link')||!(a.first===e.id||a.second===e.id))continue;
   const p=ownerOf(run,a,E),otherId=a.first===e.id?a.second:a.first;
   if(!p)continue;
   const other=run.enemies.find(q=>q.id===otherId&&alive(run,q,e.zone));
   if(!other||!seen(run,e,other,E))continue;
   // Reflect actual health lost. The transfer is a hit for other cards,
   // but already includes the source hit's damage modifiers.
   E.enemyDamage(run,other,event.amount*a.share,p,0,a.cardId,{transferred:true,noCrit:true,originCard:event.sourceCard});
   visual(run,p,a.cardId,other.x,other.y,E,{r:.75,fromX:e.x,fromY:e.y,link:true});
 }
}
export function abilityEvent(run,p,event,E){
 if(!active(run,p,E)||event.type==='hit'&&!(event.amount>0))return;
 const own=Object.keys(p.upgradeRanks??{}).some(id=>ABILITY_BY_ID[id]);
 if(!own&&(event.type!=='hit'||!run.abilityActors?.length))return;
 // Set cooldowns before invoking damage; permit useful cross-card interactions but
 // never allow an uncontrolled same-stack chain.
 if((run.abilityDepth??0)>=4)return;
 run.abilityDepth=(run.abilityDepth??0)+1;
 try{if(own)handleEvent(run,p,event,E);transmitHit(run,event,E);}finally{run.abilityDepth--;}
}
export function abilityEnemyKilled(run,p,enemy,sourceCard,E){
 const curse=enemy.abilityCurse;
 if(curse&&curse.until>run.time&&(run.abilityDepth??0)<4){
   const caster=run.players.get(curse.owner);
   if(active(run,caster,E)&&caster.zone===enemy.zone&&safeRank(caster,'doom-curse')){
     const rank=safeRank(caster,'doom-curse'),depth=curse.depth??0;
     const limit=curseHops(rank);
     delete enemy.abilityCurse;
     run.abilityDepth=(run.abilityDepth??0)+1;
     try{
       const r=(2.8+rank*.13)*support(run,caster,E,'area'),near=foes(run,enemy,r,E);
       // Spread before damage to support chain explosions. Bounded hop count
       // and a maximum of two new marks on each blast prevent runaways.
       if(depth<limit)for(const target of near.filter(e=>!e.abilityCurse||e.abilityCurse.until<=run.time).slice(0,2)){
         target.abilityCurse={owner:caster.id,depth:depth+1,until:run.time+8*torment(caster)};
         visual(run,caster,'doom-curse',target.x,target.y,E,{mark:true,r:.8});
       }
       for(const e of near)hit(run,caster,'doom-curse',e,E,1.10/(1+depth*.22));
       visual(run,caster,'doom-curse',enemy.x,enemy.y,E,{r});
     }finally{run.abilityDepth--;}
   }
 }
 abilityEvent(run,p,{type:'kill',enemy,sourceCard},E);
}
export function abilityProjectileHit(run,p,shot,target,E){
 if(shot.cardId!=='pinning-shot'||!active(run,p,E)||!alive(run,target,p.zone))return;
 const rank=safeRank(p,shot.cardId);
 if(!rank)return;
 if(target.kind!=='boss'&&!target.guardian){
   if(target.castUntil>run.time){
     target.castUntil=0;target.lunge=0;target.cast=null;
     target.next=Math.max(target.next??0,run.time+.35*support(run,p,E,'impact')*torment(p));
   }else if(!target.elite){
     const push=interruptionPush(rank)*support(run,p,E,'impact'),steps=Math.ceil(push/.16);
     for(let i=0;i<steps;i++)E.move(run,target,Math.cos(shot.direction)*push/steps,Math.sin(shot.direction)*push/steps,.22);
   }
 }
 visual(run,p,shot.cardId,target.x,target.y,E,{r:.8,mark:true,direction:shot.direction});
}
