import {playerDamageProfile,hostileDamageProfile,typedFactor} from './damage-types.js?build=portfolio-demo-moonlit-133';
import {enemyTierFor,enemyTierDefinition,enemyPursuitScale,enemyPatrolScale} from './enemy-tiers.js?build=portfolio-demo-moonlit-133';
import {enemyDensityState,canAdmitEnemy,rememberEnemyAdmission} from './enemy-density.js?build=portfolio-demo-moonlit-133';
import {placeRegionHazards,updateRegionHazards} from './region-hazards.js?build=portfolio-demo-moonlit-133';
import {prepareRegion,attackRegion,stepRegionDash} from './region-enemies.js?build=portfolio-demo-moonlit-133';
import * as afflict from './afflictions.js?build=portfolio-demo-moonlit-133';
import {contactTime} from './contact.js?build=portfolio-demo-moonlit-133';
import {ashKeyForged,selectKilns,nextKiln} from './demo-absent.js';
import {selectLighthouses} from './coast-world.js?build=portfolio-demo-moonlit-133';
import {prepareAsh,attackAsh} from './demo-absent.js';
import {mountainTier} from './roaming.js?build=portfolio-demo-moonlit-133';
import {setBonus,armorAppearance} from './armor-sets.js?build=portfolio-demo-moonlit-133';
import {GEAR_SLOTS as LOOT_GEAR_SLOTS,rollGearBase,applyUniqueBonus} from './gear-bases.js?build=portfolio-demo-moonlit-133';
import {equalScreenMovement,collisionSteps} from './isometric-movement.js?build=portfolio-demo-moonlit-133';
import {projectilePassable} from './world.js?build=portfolio-demo-moonlit-133';
import {landPursuit,followingRoute} from './land-routes.js?build=portfolio-demo-moonlit-133';
import {healingTarget,healingVisible,healingRadius} from './healing-target.js?build=portfolio-demo-moonlit-133';
import {rollGearStats} from './gear-stats.js?build=portfolio-demo-moonlit-133';
import {inSalvageRange,groundGearAssessment,quickSalvageAssessment,equippedGearId,stepCloser} from './gear-comparison.js?build=portfolio-demo-moonlit-133';
import {GOLD_GIFTING_ENABLED} from './features.js?build=portfolio-demo-moonlit-133';
import {newExpeditionStats,recordExpedition,captureExpeditionResults} from './expedition-results.js?build=portfolio-demo-moonlit-133';
import {mixRegionalPack,mixPatrolSites} from './regional-packs.js?build=portfolio-demo-moonlit-133';
import {hordeEnemy,PATROL_POOLS} from './enemy-mix.js?build=portfolio-demo-moonlit-133';
import {prepareCoast,attackCoast} from './coast-combat.js?build=portfolio-demo-moonlit-133';
import { placeRoamSites,roamSafe,ROAM_ACTIVATE_RADIUS,roamSameRoom,roamLineClear } from './roaming.js?build=portfolio-demo-moonlit-133';
import {cycleMultipliers} from './cycle.js?build=portfolio-demo-moonlit-133';
import {difficultyFor,normalizeDifficulty} from './difficulty.js?build=portfolio-demo-moonlit-133';
import {createChapterClock,checkEclipse,eclipseMultiplier,reachChapterBoss,chapterClockSnapshot,patrolRespawnDelay,TEMPLE_RESTORATION_SECONDS,restorationRemaining} from './chapter-clock.js?build=portfolio-demo-moonlit-133';
import { xpNeeded, available, hasPassive, berserkerPower, arrowDamage } from './progression.js?build=portfolio-demo-moonlit-133';
import { CARDS,FIRST_CARD_LEVEL,MAX_CARD_RANK,MAX_CARD_TYPES,eligibleCards,cardRank,cardBonus,combinedBonus,upgradeStats,rangerVolley,skillCardBonus } from './upgrades.js?build=portfolio-demo-moonlit-133';
import { interceptAbilityShot,abilityAttackScale,abilityDecoyTarget,abilityEvent,abilityEnemyKilled,abilityProjectileHit,updateAbilityCards,updateAbilityActors,abilityActorsSnapshot,abilityRating } from './ability-cards.js?build=portfolio-demo-moonlit-133';
import { stockFor, salvageValue, SIGIL_LIMIT, POTION_LIMIT, POTION_STACK_LIMIT, potionCount, bagSlotsUsed, sigilId } from './market.js?build=portfolio-demo-moonlit-133';
import {onTempleApproach} from './temple-paths.js?build=portfolio-demo-moonlit-133';
import {permanentStats,sanitizeMetaRanks,permanentValue} from './meta-ranks.js?build=portfolio-demo-moonlit-133';
import {weaponPerformance,defendedHit,movementDistance,combatTotals} from './character-stats.js?build=portfolio-demo-moonlit-133';
import {sanitizeAbilityUnlocks} from './card-unlocks.js?build=portfolio-demo-moonlit-133';
import { planCast, directionsFor, morcantReadDuration } from './morcant.js?build=portfolio-demo-moonlit-133';
import {arenaRadius,entranceSeconds,insideArena,floorPattern,floorSafe} from './arena.js?build=portfolio-demo-moonlit-133';
import { PACK_PER_HERO, TEMPLE_PACK_LIMIT, templeZone, BAG_LIMIT, MAP_SCALE, MAPS, CLASSES, ENEMIES, ENEMY_RECOVERY, REGIONS, MORCANT_GATE_Y, SLOTS, RARITIES, RUNE_ORDER, ROUTE_WARDS, SEAL_GUARDIANS, angle, clamp, deltaAngle, distance, passable, seeded } from './world.js?build=portfolio-demo-moonlit-133';

import {NEW_CLASSES} from './demo-absent.js';
import {useSignature} from './weapon-signatures.js?build=portfolio-demo-moonlit-133';
import {useSetTechnique} from './set-techniques.js?build=portfolio-demo-moonlit-133';
import { WEAPONS, DEFAULT_WEAPONS, LOOT_WEAPONS, RELIC_WEAPONS, GEAR_SLOTS, weaponFor } from './weapons.js?build=portfolio-demo-moonlit-133';

import {placeShrines} from './shrine-sites.js?build=portfolio-demo-moonlit-133';
import {pairObjectives} from './objective-pairs.js?build=portfolio-demo-moonlit-133';
import {shrineOffer,applyShrineOffer} from './shrine-offers.js?build=portfolio-demo-moonlit-133';
export {shrineOffer};

const isCoast=zone=>zone==='coast'||zone==='salt';
const isAsh=zone=>zone==='cinder'||zone==='ash';
const chapterOf=zone=>isAsh(zone)?3:isCoast(zone)?2:1;
const bossRoom=id=>id==='sanctum'||id==='widow'||id==='saint';
const bellOrder=['Low','Deep','High'];
const encounterList=Object.entries(REGIONS).flatMap(([zone,map])=>map.encounters.map(encounter=>({...encounter,zone})));
// Only use clear stretches of the authored routes. The six-unit apron fits
// the entire set of personal chests and every guardian's spawn ring.
const candidatePools=new Map();
export function sealCandidates(zone){
  if(chapterOf(zone)>1)return REGIONS[zone].props.filter(p=>p.kind==='seal');
  if(candidatePools.has(zone))return candidatePools.get(zone);
  const region=REGIONS[zone],sites=[];
  const fixed=region.encounters.filter(e=>!SEAL_GUARDIANS[e.id]);
  function consider(x,y){
    const spot={x:Math.round(x),y:Math.round(y)};
    if(onTempleApproach(zone,spot.x,spot.y,2))return;
    if(distance(spot,region.spawn)<36||sites.some(q=>distance(q,spot)<5))return;
    if(fixed.some(e=>distance(spot,e)<34))return;
    if(region.props.some(p=>p.kind!=='seal'&&distance(p,spot)<18))return;
    for(let dx=-6;dx<=6;dx++)for(let dy=-6;dy<=6;dy++){
      if(!passable(zone,spot.x+dx,spot.y+dy,{},.55))return;
    }
    sites.push(Object.freeze(spot));
  }
  for(const path of region.paths)for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],dx=path[i][0]-x,dy=path[i][1]-y;
    const steps=Math.ceil(Math.hypot(dx,dy)/3);
    for(let j=0;j<=steps;j++)consider(x+dx*j/steps,y+dy*j/steps);
  }
  candidatePools.set(zone,Object.freeze(sites));
  return sites;
}

// Independent seeded draw varies both the region split and the identities.
export function selectHollowwoodSeals(seed,count){
  const rng=seeded(Math.imul(seed^0xa17f39b1,0x9e3779b9)^(seed>>>16));
  const forest=REGIONS.forest.props.filter(p=>p.kind==='seal').map(p=>p.id),cave=REGIONS.cave.props.filter(p=>p.kind==='seal').map(p=>p.id);
  const shuffle=pool=>{for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}return pool;};
  const inForest=count-(rng()<.5?1:0);
  return [...shuffle(forest).slice(0,inForest),...shuffle(cave).slice(0,count-inForest)];
}
function wardChain(id,seen=new Set()){
  if(!id||seen.has(id))return [];
  seen.add(id);
  return [...(ROUTE_WARDS[id]??[]).flatMap(prior=>wardChain(prior,seen)),id];
}
function poiRequirements(prop){return prop.requiredFights??wardChain(prop.guard);}
function missingPOIs(run,prop){
  const needed=prop.id==='cavemouth'&&run.progress.caveApproach?[run.progress.caveApproach]:poiRequirements(prop);
  return needed.filter(id=>!run.encounters[id]?.done).map(id=>{
    const f=run.fights.find(e=>e.id===id);
    return {id,name:f?.name??id,badge:f?.badge,color:f?.color};
  });
}

function placeSeals(run){
  // Architectural sites are seeded independently of combat and drops.
  if(run.chapter>1){
    const zone='coast';
    const candidates=sealCandidates(zone),count=run.partySize+4;
    const sites=selectLighthouses(candidates,seeded(Math.imul(run.seed^0xab19c1e1,0x9e3779b9)),count);
    run.progress.sealSites=sites.map(s=>({...s,zone}));
    run.progress.activeSeals=run.progress.sealSites.map(s=>s.id);
    run.fights=encounterList.filter(e=>chapterOf(e.zone)===run.chapter);
    return;
  }
  const rng=seeded(run.seed^0x56ced825);
  const sites=run.progress.sealSites=[];
  for(const zone of ['forest','cave']){
    const active=REGIONS[zone].props.filter(p=>p.kind==='seal'&&run.progress.activeSeals.includes(p.id));
    const pool=[...sealCandidates(zone)];
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    // Backtrack only if a draw leaves no room for the remaining seals.
    function choose(index,start){
      if(index===active.length)return true;
      for(let i=start;i<pool.length;i++){
        const spot=pool[i];
        if(sites.some(q=>q.zone===zone&&distance(q,spot)<45))continue;
        sites.push({...active[index],zone,...spot});
        if(choose(index+1,i+1))return true;
        sites.pop();
      }
      return false;
    }
    if(!choose(0,0))throw new Error('No valid seal layout in '+zone);
  }
  run.fights=encounterList.filter(e=>chapterOf(e.zone)===1).flatMap(e=>{
    const seal=sites.find(s=>s.guard===e.id);
    if(seal)return [{...e,x:seal.x,y:seal.y}];
    return SEAL_GUARDIANS[e.id]?[]:[e];
  });
}
// Roll once per expedition, after generated approaches have joined the POIs.
// Store actual lineups on run-local fights so map totals, retries and guests
// all use the same plan without consuming any combat or loot randomness.
function planPacks(run){
  // A dedicated stream leaves combat, loot, location and pack-size rolls intact.
  run.regionRandom=seeded(Math.imul(run.seed^0x686f6c6c,0x85ebca6b));
  const roll=seeded(Math.imul(run.seed^0x8bb2d4cb,0x9e3779b9));
  for(const fight of run.fights){
    if(bossRoom(fight.id))continue;
    const limit=templeZone(fight.zone)?TEMPLE_PACK_LIMIT:Infinity;
    let count=PACK_PER_HERO*run.partySize;
    fight.waves=fight.waves.map((template,index)=>{
      if(index)count=Math.min(limit,count+5+Math.floor(roll()*6));
      const line=Array.from({length:count},(_,i)=>template[i%template.length]);
      return mixRegionalPack(line,fight,run.regionRandom,true);
    });
  }
}
const itemPrefixes=[['Scratched','Threadbare','Ashen'],['Trailwise','Ironroot','Wolfhide'],['Moonwoven','Hearthbound','Cinderforged'],['Dreadward','Starfallen','Thorncrowned'],['Daybreak’s','Sun-Eater’s','First Light’s']];
const gearChance={enemy:.075,elite:.30,chest:.55,breakable:.10,clear:.30};
export const ROUTINE_GEAR_LOCAL_CAP=8,ROUTINE_GEAR_LOCAL_RADIUS=28;
const buttons=new Set(['skill','ultimate','roll','interact','equipGround','salvageGround','flask','retry']);
const allowedSlots=new Set(Object.keys(GEAR_SLOTS));
const neutral=()=>({x:0,y:0,aimX:0,aimY:0,attack:false,charge:false,until:0});
const coordinate=(value,fallback)=>typeof value==='number'&&Number.isFinite(value)?clamp(value,-400,400):fallback;

export function createPlayer(id,name,classId) {
  if(!Object.hasOwn(CLASSES,classId))throw Error("Class not included in this demo.");
  return {id,name,classId,ready:false,connected:true,kos:0};
}
export function createRun(players,seed,cycle=1,levels=null,difficulty='halflight',chapter=1){
 if(players.size!==1||[...players.values()].some(p=>!p.connected)||!([1,2].includes(chapter))||[...players.values()].some(p=>!Object.hasOwn(CLASSES,p.classId)))throw Error("Demo content not available.");
  const start=chapter===2?'coast':'forest',origin=REGIONS[start].spawn;
  const run={time:0,runId:globalThis.crypto.randomUUID(),seed,random:seeded(seed),next:1,players,enemies:[],shots:[],hazards:[],loot:[],goldDrops:[],shardDrops:[],effects:[],notes:[],encounters:{},progress:{seals:{},runes:false,braziers:false,altar:false,caches:{},campfires:{},campfireSites:[],campfireCooldowns:{}},campfireVote:null,runes:0,wicks:{},wipe:0,chapter:chapterOf(start),checkpoint:{zone:start,...origin}};

  const count=clamp([...players.values()].filter(p=>p.connected).length,1,6);
  run.partySize=count;
  run.difficulty=normalizeDifficulty(difficulty);run.cycle=cycle;run.cycleVote=null;run.cycleQuit=false;run.hordeNext=2;run.hordeSerial=0;
  run.chapterClock=createChapterClock(run.time);
  {}
  if(run.chapter===1)run.progress.activeSeals=selectHollowwoodSeals(seed,count+4);
  run.echoes=[];
  run.abilityActors=[];run.abilityRandom=seeded(Math.imul(seed^0x5138a97b,0x9e3779b9));
  run.rewardedKills=new Set();
  run.shardRandom=seeded(Math.imul(seed^0x95673a21,0x9e3779b9));
  // Independence keeps the previous seeded drop-chance sequence unchanged.
  run.shardQuantityRandom=seeded(Math.imul(seed^0x72c83fe5,0x85ebca6b));
  run.bossLootAwarded=false;
  run.bossChest=null;
  placeSeals(run);
  pairObjectives(run);
  planPacks(run);
  // One fire per active seal, on its guaranteed clear apron and perpendicular
  // to the chest rows; one fixed Sanctum fire. The initial spawn remains a checkpoint.
  run.progress.campfireSites=run.progress.sealSites.map((s,i)=>{
    const offset=5.25*(s.fireSide??(i%2?-1:1));
    return {kind:'beacon',id:'sealFire-'+s.id,sealId:s.id,name:s.name+' watchfire',zone:s.zone,x:s.x+offset,y:s.y-offset};
  });
  // Mara's permanent location replaces one forest seal's rest site, not an extra bonfire.
  if(run.chapter===1){
    const replaced=run.progress.campfireSites.find(f=>f.zone==='forest')??run.progress.campfireSites[0];
    const mara=REGIONS.forest.props.find(p=>p.id==='mara');
    const choices=[];
    for(const r of [5,6,7])for(let i=0;i<16;i++){
      const a=Math.PI*2*i/16,q={x:mara.x+Math.cos(a)*r,y:mara.y+Math.sin(a)*r};
      if(passable('forest',q.x,q.y,run.progress,.7)&&REGIONS.forest.props.every(p=>p===mara||distance(p,q)>3.2))choices.push(q);
    }
    if(!replaced||!choices.length)throw new Error("Mara's campfire has no open location");
    run.progress.campfireSites=run.progress.campfireSites.filter(f=>f!==replaced);
    // Solo retains exactly three fires even with five seals: Mara, one seal fire, Sanctum.
    if(count===1){const keep=run.progress.campfireSites.find(f=>f.zone==='cave')??run.progress.campfireSites[0];run.progress.campfireSites=[keep];}
    run.progress.campfireSites.push({...choices[0],kind:'beacon',id:'maraFire',name:"Mara's bonfire",zone:'forest'});
  }
  if(run.chapter>1){
    for(const zone of ['coast','salt'])for(const p of REGIONS[zone].props){
      if(p.kind==='beacon')run.progress.campfireSites.push({...p,zone});
    }
  }else run.progress.campfireSites.push({...REGIONS.temple.props.find(p=>p.id==='templeFire'),zone:'temple'});
  run.progress.shopSites=run.chapter>1?[]:[placeTravelingShop(run)];
  run.containers=placeContainers(run);
  run.roamSites=placeRoamSites(run);
  mixPatrolSites(run.roamSites,run.regionRandom);
  run.progress.shrines=placeShrines(run);
  for(const encounter of run.fights) run.encounters[encounter.id]={wave:0,next:0,active:false,done:false};
  let offset=0;
  for(const player of players.values()){
    const role=CLASSES[player.classId];player.metaRanks=sanitizeMetaRanks(player.metaRanks);player.unlockedAbilityCards=sanitizeAbilityUnlocks(player.unlockedAbilityCards);const permanent=permanentStats(player);
    const weaponId=DEFAULT_WEAPONS[player.classId];
    const weapon={id:uid(run),slot:'weapon',classId:player.classId,weaponId,name:WEAPONS[weaponId].name,rarity:permanent.starterGear-1,power:permanent.starterGear*3,guard:0,vital:0,starterAward:true};
    player.level=levels?.get(player.id)??1;player.cycleRewardMultiplier=cycleMultipliers(cycle).reward*difficultyFor(run.difficulty).reward;player.xp=0;player.upgradeRanks={};player.upgradeOffer=null;player.upgradePending=0;player.upgradeRoll=0;player.upgradeActions={shuffle:permanent.shuffle,dispel:permanent.dispel,forfeit:permanent.forfeit};player.upgradeActionMax={...player.upgradeActions};player.upgradeBanished=[];
    player.expedition=newExpeditionStats();player.gold=permanent.startingGold;player.starterGold=permanent.startingGold;player.metaSettlement=null;player.lightshardLoot=0;player.xpRemainder=0;player.goldRemainder=0;player.shopVisit=0;player.shopSeed=seed;player.sigils=[];player.combo=0;player.attackHeld=false;player.beast=false;player.dash=null;player.chargeBlocked=false;
    player.claimedShrines=[];player.shrineVisit=null;
    afflict.clear(player);
    player.attackUntil=0;player.abilityRuntime=null;player.lifestealRemainder=0;player.renewalCredit=0;player.healCredit=0;
    player.shrineStats={power:0,guard:0,vital:0,health:1};player.shrineQuotes=new Map();
    const spawnAngle=offset++/players.size*Math.PI*2+(players.size>2 ? .27 : 0);
    const spread=players.size<3?1.38:players.size>4?4.6:3.6;
    Object.assign(player,{traverse:null,ventWarning:false,zone:start,x:origin.x+Math.cos(spawnAngle)*spread,y:origin.y+Math.sin(spawnAngle)*spread,hp:Math.ceil(role.health*permanent.health),maxHp:Math.ceil(role.health*permanent.health),flasks:permanent.flasks,equipment:{weapon},gearHealth:null,bag:[],chargeStartedAt:null,weaponAttackAt:-10,weaponAttackKind:'attack',poseAction:'idle',poseAt:-10,cooldown:{attack:0,relic:0,setTechnique:0,charge:0,skill:0,ultimate:0,roll:0},statuses:{},facing:-Math.PI/2,input:neutral(),presses:[],down:false,reviveTaps:0,pendingRevive:null,kos:0});
    if(levels){syncHealth(player);player.hp=player.maxHp;}
  }
  const site=run.chapter===2?'lighthouse':'ward-seal';
  run.regionHazards=placeRegionHazards(run);
  clusterOrdinaryContainers(run);
  say(run,'Clear both matching areas for each '+site+'. Open the map to track a pair.',null);
  return run;
}

export function sealLayoutKey(run){return run.progress.sealSites.map(s=>s.id+':'+s.zone+':'+s.x+':'+s.y).sort().join('|');}
export function createFreshRun(players,seed,cycle=1,levels=null,difficulty='halflight',previousLayout='',chapter=1){
 let next=createRun(players,seed,cycle,levels,difficulty,chapter);
 // A fresh seed may coincidentally produce the same arrangement. Reject that result.
 if(previousLayout){
  for(let i=0;i<64&&sealLayoutKey(next)===previousLayout;i++){
   seed=(seed+0x9e3779b9)>>>0;next=createRun(players,seed,cycle,levels,difficulty,chapter);
  }
  if(sealLayoutKey(next)===previousLayout)throw new Error('Could not generate a different seal layout');
 }
 return next;
}
function uid(run){return run.next++;}
// Keep layout randomness independent from combat. Place along actual routes
// and their side paths, with space to approach every chest and quest prop.
export function placeTravelingShop(run){
 const candidates=sealCandidates('forest').filter(p=>run.progress.sealSites.every(s=>s.zone!=='forest'||distance(s,p)>20)&&run.progress.campfireSites.every(s=>s.zone!=='forest'||distance(s,p)>15)&&run.fights.every(s=>s.zone!=='forest'||distance(s,p)>s.radius+10));
 if(!candidates.length)throw new Error('No clear traveling shop location');
 const random=seeded(run.seed^0x7313a0d1),point=candidates[Math.floor(random()*candidates.length)];
 return {...point,zone:'forest',kind:'merchant',id:'travelingShop',name:"Orrin's traveling shop"};
}
// Group existing ordinary supplies without consuming randomness or moving objectives.
// All independent placement choices (including hazards) have already been made.
function clusterOrdinaryContainers(run){
  const supplyStructure=new Set(['moonArch','moonTallArch','moonWall','moonStatue','moonFallen','saltArch','ashArch','shrine','fishHut','netRack','hoist','tideMill','smoker','waypost','ashHouse','chimney','furnace','house']);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  for(const [zone,list] of Object.entries(run.containers)){
    const props=MAPS[zone].props,region=REGIONS[zone],moved=new Set();
    const anchors=props.filter(p=>!p.id&&supplyStructure.has(p.kind));
    const reserved=[...(run.progress.sealSites??[]).filter(s=>s.zone===zone).map(s=>[s,10]),
      ...(run.progress.campfireSites??[]).filter(s=>s.zone===zone).map(s=>[s,3.5]),
      ...(run.progress.shopSites??[]).filter(s=>s.zone===zone).map(s=>[s,7]),
      ...(run.progress.shrines??[]).filter(s=>s.zone===zone).map(s=>[s,3.5]),
      ...(run.regionHazards??[]).filter(s=>s.zone===zone).map(s=>[s,s.r+1.35]),
      ...(run.roamSites??[]).filter(s=>s.zone===zone).map(s=>[s,3.2])];
    const ordinary=b=>!b.opened&&!b.owner&&!b.seal&&(b.kind==='barrel'||b.kind==='urn');
    for(const box of list){
      if(!ordinary(box))continue;
      const old={x:box.x,y:box.y};
      const candidates=[...anchors.map(p=>({p,rank:0})),...list.filter(p=>p!==box).map(p=>({p,rank:p.kind==='chest'?1:2}))].filter(({p})=>dist(old,p)<=13&&dist(old,p)>=5.9);
      candidates.sort((a,b)=>a.rank-b.rank||dist(old,a.p)-dist(old,b.p));
      // Preserve the original local route and its connected walkable room.
      const clear=q=>{
        if(dist(old,q)>9||dist(old,q)<1||!passable(zone,q.x,q.y,run.progress,1.15)||!roamSameRoom(zone,old,q))return false;
        if(zone==='temple'&&q.y<20*MAP_SCALE||(zone==='salt'||zone==='ash')&&q.y<64||onTempleApproach(zone,q.x,q.y,2))return false;
        if(reserved.some(([p,r])=>dist(p,q)<r)||props.some(p=>dist(p,q)<Math.sqrt(p.id?23:4)))return false;
        if(list.some(b=>b!==box&&dist(b,q)<4))return false;
        if(list.filter(b=>b!==box&&dist(b,q)<7).length>=3)return false;
        const d=dist(old,q),steps=Math.ceil(d/.5);
        for(let i=1;i<=steps;i++)if(!passable(zone,old.x+(q.x-old.x)*i/steps,old.y+(q.y-old.y)*i/steps,run.progress,.52))return false;
        return true;
      };
      // If already beside a building or a supply pair, retain original site.
      if(anchors.some(a=>dist(a,old)<5.5)||list.some(b=>b!==box&&dist(b,old)<5.6))continue;
      for(const {p,rank} of candidates){
        if(list.filter(b=>b!==box&&dist(b,p)<6).length>=3)continue;
        const base=Math.atan2(old.y-p.y,old.x-p.x);
        let selected=null;
        for(const r of rank===0?[3,4.5,5.2]:[4.2,4.8,5.3]){
          for(const step of [0,1,-1,2,-2,3,-3,4,-4]){
            const a=base+step*Math.PI/5,q={x:Math.round((p.x+Math.cos(a)*r)*2)/2,y:Math.round((p.y+Math.sin(a)*r)*2)/2};
            if(clear(q)){selected=q;break;}
          }
          if(selected)break;
        }
        if(selected){Object.assign(box,selected);moved.add(box.id);break;}
      }
    }
  }
}
function placeContainers(run){
  const rand=seeded(run.seed^0x24aa53b9),placed={};
  for(const [zone,region] of Object.entries(REGIONS)){
    if(chapterOf(zone)!==run.chapter)continue;
    const list=placed[zone]=[];
    function place(anchor,kind,near,far){
      for(let attempt=0;attempt<15;attempt++){
        const a=rand()*Math.PI*2,r=near+(far-near)*rand();
        const x=Math.round((anchor.x+Math.cos(a)*r)*2)/2;
        const y=Math.round((anchor.y+Math.sin(a)*r)*2)/2;
        if(zone==='temple'&&y<20*MAP_SCALE||(zone==='salt'||zone==='ash')&&y<64)continue;
        if(onTempleApproach(zone,x,y,2))continue;
        if(kind==='chest'&&distance(region.spawn,{x,y})<=5)continue;
        if(!passable(zone,x,y,run.progress,1.15))continue;
        if(run.progress.sealSites.some(s=>s.zone===zone&&distance(s,{x,y})<10)||run.progress.campfireSites.some(s=>s.zone===zone&&distance(s,{x,y})<3.5)||(run.progress.shopSites??[]).some(s=>s.zone===zone&&distance(s,{x,y})<7))continue;
        if(list.some(c=>(x-c.x)**2+(y-c.y)**2<16))continue;
        if(MAPS[zone].props.some(p=>(x-p.x)**2+(y-p.y)**2<(p.id?23:4)))continue;
        list.push({id:uid(run),zone,x,y,kind,opened:false});
        return;
      }
    }
    // A guaranteed detour off the main road, plus occasional side-path finds.
    const detour={forest:[8,3],cave:[2,3],temple:[1,0],coast:[1,2],salt:[1,1],cinder:[1,2],ash:[1,1]}[zone];
    const [dx,dy]=region.paths[detour[0]][detour[1]];
    place({x:dx,y:dy},'chest',2,4);
    place(region.spawn,zone==='forest'?'barrel':'urn',4.9,6.5);
    for(const path of region.paths){
      let until=rand()*7;
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],dx=path[i][0]-x,dy=path[i][1]-y;
        const length=Math.hypot(dx,dy);
        while(until<length){
          const offset=until/length;
          const side=path!==region.paths[0]&&Math.hypot(x-region.spawn.x,y-region.spawn.y)>10;
          const kind=side&&rand()<.16?'chest':rand()<(zone==='forest'?.78:.24)?'barrel':'urn';
          place({x:x+dx*offset,y:y+dy*offset},kind,2.5,zone==='cave'?5:7);
          until+=(6+rand()*6)*MAP_SCALE/2;
        }
        until-=length;
      }
    }
  }
  return placed;
}
function sealChests(run,zone,seal,relic){
  if(run.containers[zone].some(box=>box.seal===seal.id))return false;
  // Up to two rows in screen space. Keep an aisle around the broken seal.
  const party=[...run.players.values()],cols=party.length===2?2:Math.ceil(party.length/2);
  party.forEach((member,i)=>{
    const row=i<cols?0:1,n=row?party.length-cols:cols;
    const side=party.length===1?-.8:(i%cols-(n-1)/2)*(n===2?3.6:2.25);
    const depth=party.length===1?0:row?1.95:n===2?0:-3.25;
    let x=seal.x+depth+side,y=seal.y+depth-side;
    for(const f of [1,.85,.7,.55,.4]){
      x=seal.x+(depth+side)*f;y=seal.y+(depth-side)*f;
      if(passable(zone,x,y,run.progress,.38))break;
    }
    run.containers[zone].push({id:uid(run),kind:'chest',zone,x,y,seal:seal.id,owner:member.id,
      relic,opened:false,appears:run.time+.93});
  });
  return true;
}
function rewardContainer(run,p,box,delay=0){
  if(box.opened||box.owner&&box.owner!==p.id)return;
  box.opened=true;
  if(delay>0)box.breakAt=run.time+delay;
  const chest=box.kind==='chest',base=chest?12+Math.floor(run.random()*20):2+Math.floor(run.random()*8);
  scatterGold(run,box,base,run.time+delay);
  if(box.seal)dropItem(run,p.zone,box.x+.7,box.y+.6,2,p.classId,box.relic,box.relic,p.id,null,true);
  else if(chest){
    // Each player gets an independent gear roll, even if someone else opens
    // the chest. Owner binding also protects players sharing a class.
    for(const member of run.players.values())if(run.random()<gearChance.chest){
      dropItem(run,box.zone,box.x,box.y,1,member.classId,false,false,member.id);
    }
  }else if(run.random()<gearChance.breakable)dropItem(run,p.zone,box.x,box.y,0,p.classId);
  effect(run,p.zone,chest?'treasure':'shatter',box.x,box.y,{owner:p.id,containerKind:box.kind,color:'#ffd47c',delay});
}
function breakContainers(run,p,predicate,delay=p.poseAt===run.time?contactTime(p.classId,p.poseAction)??0:0){
  for(const box of run.containers[p.zone]){
    if(!box.opened&&box.kind!=='chest'&&predicate(box))rewardContainer(run,p,box,delay);
  }
}
function say(run,text,player=null){
  run.notes.push({id:uid(run),text,player,at:run.time});
}
function effect(run,zone,kind,x,y,extra={}){
  run.effects.push({id:uid(run),zone,kind,x,y,at:run.time,...extra});
}
// XP is shared across the expedition, including supporters and fallen allies.
// Restarts keep levels. A respawned wave cannot award its kill XP twice.
function queueUpgrade(run,p,{previous=[],keep=[]}={}){
 if(p.upgradeOffer||!p.upgradePending)return;
 const pool=eligibleCards(p);
 if(!pool.length){p.upgradePending=0;return;}
 // Independent seeded offers: rolling cards must not alter loot or enemy RNG.
 let salt=0;for(const ch of String(p.id))salt=(Math.imul(salt,31)+ch.charCodeAt(0))>>>0;
 const level=p.level-p.upgradePending+1,rng=seeded(run.seed^salt^Math.imul(level,0x9e3779b1)^Math.imul(p.upgradeRoll++,0x51ed270b));
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
 const kept=keep.filter(id=>pool.some(c=>c.id===id));
 const draws=[...kept,...pool.filter(c=>!kept.includes(c.id)).map(c=>c.id)].slice(0,permanentStats(p).cardChoices);
 // A shuffle cannot charge a player for getting the same cards in a different order.
 if(previous.length&&pool.length>draws.length&&draws.every(id=>previous.includes(id))){
   draws[draws.length-1]=pool.find(c=>!previous.includes(c.id)).id;
 }
 p.upgradeOffer={level,skipId:uid(run),canShuffle:pool.length>draws.length,options:draws.map(id=>({id:uid(run),cardId:id,rank:cardRank(p,id)+1}))};
}
export function migrateProjectileCaps(run,p){
 if(Object.hasOwn(p.upgradeRanks,'multishot')&&p.upgradeRanks.multishot>5)p.upgradeRanks.multishot=5;
 if(p.metaRanks?.projectiles>3)p.metaRanks.projectiles=3;
 const offer=p.upgradeOffer;
 if(offer?.options.some(c=>c.cardId==='multishot'&&c.rank>5)){
   const keep=offer.options.filter(c=>c.cardId!=='multishot'||c.rank<=5).map(c=>c.cardId);
   p.upgradeOffer=null;queueUpgrade(run,p,{keep});
 }
}
export function chooseUpgrade(run,p,id){
 if(!Number.isSafeInteger(id)||!p.upgradeOffer||!p.connected)return false;
 const offer=p.upgradeOffer,choice=offer.options.find(c=>c.id===id);
 if(id===offer.skipId){
   if(p.upgradeActions.forfeit<=0)return false;
   p.upgradeActions.forfeit--;
 }else{
   if(!choice||!eligibleCards(p).some(c=>c.id===choice.cardId)||choice.rank!==cardRank(p,choice.cardId)+1)return false;
   p.upgradeRanks[choice.cardId]=choice.rank;
   syncHealth(p);say(run,CARDS[choice.cardId].name+' · Rank '+choice.rank,p.id);
 }
 p.upgradeOffer=null;p.upgradePending=Math.max(0,p.upgradePending-1);queueUpgrade(run,p);
 return true;
}
export function shuffleUpgrade(run,p,id){
 const offer=p.upgradeOffer;
 if(!p.connected||!Number.isSafeInteger(id)||!offer||id!==offer.skipId||!offer.canShuffle||p.upgradeActions.shuffle<=0)return false;
 p.upgradeActions.shuffle--;p.upgradeOffer=null;
 queueUpgrade(run,p,{previous:offer.options.map(c=>c.cardId)});
 return true;
}
export function dispelUpgrade(run,p,id){
 const offer=p.upgradeOffer,choice=offer?.options.find(c=>c.id===id);
 if(!p.connected||!Number.isSafeInteger(id)||!choice||p.upgradeActions.dispel<=0)return false;
 if(p.upgradeBanished.includes(choice.cardId))return false;
 p.upgradeActions.dispel--;p.upgradeBanished.push(choice.cardId);p.upgradeOffer=null;
 // Banish only the selected card. Keep the other choices and draw a replacement if possible.
 queueUpgrade(run,p,{keep:offer.options.filter(c=>c.id!==id).map(c=>c.cardId)});
 say(run,CARDS[choice.cardId].name+' dispelled for this expedition.',p.id);
 return true;
}
// A modest capped level bonus rewards momentum without runaway XP compounding.
// Boons, sigils, difficulty, cycle and contributor eligibility still stack.
export function levelXPBonus(level){return 1+.35*(1-Math.exp(-Math.max(0,level-1)/18));}
export function grantXP(run,amount,scaleLevel=false,recipients=null){
  if(!Number.isSafeInteger(amount)||amount<=0)return;
  for(const p of run.players.values()){
    if(recipients&&!recipients.has(p.id))continue;
    const earned=amount*(scaleLevel?levelXPBonus(p.level):1)*cycleMultipliers(run.cycle).reward*difficultyFor(run.difficulty).reward*permanentStats(p).xpGain+(p.xpRemainder??0);p.xp+=Math.floor(earned+1e-9);p.xpRemainder=Math.max(0,earned-Math.floor(earned+1e-9));
    const before=p.level;
    while(p.xp>=xpNeeded(p.level)){
      p.xp-=xpNeeded(p.level);
      p.level++;
      if(p.level>=FIRST_CARD_LEVEL&&eligibleCards(p).length)p.upgradePending++;
    }
    queueUpgrade(run,p);
    if(p.level!==before){
      syncHealth(p);
      effect(run,p.zone,'ascend',p.x,p.y,{level:p.level,hero:p.id,color:CLASSES[p.classId].color});
    }
  }
}
function stats(player,now=Infinity){
  const bonus=(player.level??1)-1;
  const total={power:bonus+(player.statuses.ember>now?12:0),guard:permanentValue(player.metaRanks,'armor')+(player.statuses.iron>now?14:0),vital:bonus*4};
  for(const item of Object.values(player.equipment)){
    total.power+=item.power;
    total.guard+=item.guard;
    total.vital+=item.vital;
  }
  const extra=setBonus(player.equipment,player.classId);
  total.power+=extra.power;
  total.guard+=extra.guard;
  total.vital+=extra.vital;
  if(player.shrineStats){
    total.power+=player.shrineStats.power;
    total.guard+=player.shrineStats.guard;
    total.vital+=player.shrineStats.vital;
  }
  return total;
}
// Normalize permanent combined damage output to each class's starting weapon.
// Freeze the result on the boss rather than rebalancing in the middle of a fight.
export function morcantScaling(run){
  const heroes=[...run.players.values()];
  const count=run.partySize??Math.max(1,heroes.length);
  const ratings=heroes.map(p=>{
    const role=CLASSES[p.classId],gear=stats(p),weapon=weaponFor(p),u=upgradeStats(p),cards=abilityRating(p);
    return {
      power:Math.max(1,(role.damage+gear.power)/role.damage*weapon.damageScale/weapon.rateScale*u.damage*u.attackSpeed*(1+u.crit)*(1+.32*u.shots+.50*u.baseProjectiles+.04*u.bounces+.025*u.classRanks)*(1+.3*(1-u.cooldown))*cards.offense),
      defense:(role.health+gear.vital)/role.health*(1+Math.max(0,gear.guard)/18)*u.health*(p.shrineStats?.health??1)/u.resistance*(1+u.lifesteal*.5)*cards.defense
    };
  });
  const average=key=>ratings.length?ratings.reduce((n,r)=>n+r[key],0)/ratings.length:1;
  const averagePower=average('power'),averageDefense=average('defense');
  // The 200k authored base produced a very long solo fight at the new
  // progression pace, but short six-player fights. Scale HP by party size,
  // with a shallow bounded power response frozen at entrance. Extra damage
  // investment always pays off; do not normalize it away.
  const partyHealth=Math.pow(clamp(count,1,6),1.32);
  const powerHealth=clamp(Math.pow(averagePower/12,.22),.80,1.24);
  return {partySize:count,averagePower,averageDefense,healthMultiplier:.30*partyHealth*powerHealth,
    damageMultiplier:clamp(1+.35*(averageDefense-1),1,1.65)*(1+.10*(count-1))};
}
// All three bosses commit damage at windup. Summoned creatures retain
// their own attacks, even when they share a boss's encounter ID.
const bossStrikes=[
  {damage:4,hpLimit:.68},
  {damage:5,hpLimit:.82},
  {damage:6,hpLimit:.95},
];
function bossStrike(enemy){return bossStrikes[(enemy.phase??1)-1];}
function morcantDamage(enemy,base){
  return Math.round(base*(enemy.scaling?.damageMultiplier??1))*bossStrike(enemy).damage;
}
function syncHealth(player,swapping=false){
  const max=Math.ceil((CLASSES[player.classId].health+stats(player).vital)*upgradeStats(player).health*(player.shrineStats?.health??1));
  if(swapping&&!player.down&&player.hp>0&&player.maxHp>0){
    // Preserve the actual fraction even across consecutive swaps. Rounding
    // a different way on each swap can otherwise create or drain health.
    const prev=player.gearHealth;
    const fraction=prev?.hp===player.hp&&prev.max===player.maxHp?prev.fraction:player.hp/player.maxHp;
    player.hp=clamp(Math.round(max*fraction),1,max);
    player.gearHealth={fraction,hp:player.hp,max};
  }else{
    player.gearHealth=null;
    if(!player.down)player.hp=clamp(player.hp+Math.max(0,max-player.maxHp),0,max);
  }
  player.maxHp=max;
}
// Attach cosmetic metadata only while serializing a live, confirmed burst.
 // Weak keys keep the transient presentation out of saves and simulation state.
const acceptedObelisks=new WeakMap();
export function claimShrine(run,p,site,key){
  if(!applyShrineOffer(run,p,site,key))return false;
  syncHealth(p);
  effect(run,p.zone,'burst',site.x,site.y,{r:2.1,color:site.cursed?'#e585ff':'#ffe397'});
  acceptedObelisks.set(run.effects.at(-1),{obelisk:site.id,owner:p.id,actorX:p.x,actorY:p.y,cleanse:!!site.cursed});
  return true;
}
function partyLootClass(run){
  const roles=[...new Set([...run.players.values()].filter(p=>p.connected).map(p=>p.classId))];
  return roles[Math.floor(run.random()*roles.length)]??'warden';
}
// Direct probability weights. Move luck percentage points from the lowest eligible tier into
// the higher pool in its existing proportions. A guaranteed minimum folds lower weights into it;
// restricted pools (the boss) instead renormalize only the authored eligible tiers.
export function rarityWeights(minimum=0,luck=0,restricted=false,base=RARITIES.map(r=>r.weight)){
  const last=base.length-1;
  minimum=clamp(Math.floor(minimum),0,last);
  // A one-tier pool cannot have a probability below 100%, so preserve the top
  // tier at the requested cap and place the remaining chance in its neighbor.
  if(minimum===last)return base.map((_,i)=>i===last?90:i===last-1?10:0);
  const weights=base.map((w,i)=>i<minimum?0:w);
  if(restricted){const sum=weights.reduce((a,b)=>a+b,0);for(let i=minimum;i<=last;i++)weights[i]=weights[i]*100/sum;}
  else for(let i=0;i<minimum;i++)weights[minimum]+=base[i];
  const higher=weights.slice(minimum+1).reduce((a,b)=>a+b,0);
  const shift=(points)=>{if(!higher||points<=0)return;const pool=weights.slice(minimum+1).reduce((a,b)=>a+b,0);weights[minimum]-=points;for(let i=minimum+1;i<=last;i++)weights[i]+=points*weights[i]/pool;};
  shift(Math.max(0,weights[minimum]-90));
  shift(Math.min(weights[minimum],clamp(luck,0,1)*100));
  // Cap any tier, redistributing excess across the other positive eligible tiers.
  for(let i=minimum;i<=last;i++)if(weights[i]>90){
    const excess=weights[i]-90;weights[i]=90;
    const recipients=weights.map((x,j)=>j!==i&&j>=minimum?Math.max(0,90-x):0),capacity=recipients.reduce((a,b)=>a+b,0);
    for(let j=minimum;j<=last;j++)if(j!==i&&capacity)weights[j]+=excess*recipients[j]/capacity;
  }
  return weights;
}
export const SEAL_CHEST_BASE_WEIGHTS=Object.freeze([0,0,75,20,5]);
export const sealChestRarityWeights=luck=>rarityWeights(2,luck,false,SEAL_CHEST_BASE_WEIGHTS);
export function rollRarity(roll,weights){let cumulative=0;for(let i=0;i<weights.length;i++){cumulative+=weights[i];if(roll<cumulative)return i;}return weights.length-1;}
function dropItem(run,zone,x,y,minimum=0,preferredClass=null,forceWeapon=false,forceRelic=false,owner=null,exactRarity=null,sealReward=false) {
  const roll=run.random()*100;
  const weaponRoll=forceWeapon||run.random()<.27;
  const classId=LOOT_WEAPONS[preferredClass]?preferredClass:partyLootClass(run);
  const recipient=owner?run.players.get(owner):[...run.players.values()].find(p=>p.classId===classId&&p.connected);
  const luck=permanentStats(recipient).luck+(recipient?.statuses?.fortune>run.time?.10:0);const rarity=exactRarity??rollRarity(roll,sealReward?sealChestRarityWeights(luck):rarityWeights(minimum,luck));
  if(weaponRoll){
    const options=LOOT_WEAPONS[classId].filter(id=>!WEAPONS[id].relic||rarity>=2);
    const weaponId=forceRelic?RELIC_WEAPONS[classId]:options[Math.floor(run.random()*options.length)], def=WEAPONS[weaponId];
    const item=rollGearStats({id:uid(run),slot:'weapon',rarity,name:def.name,weaponId,classId,power:3+rarity*3,guard:0,vital:0},run.seed,recipient?.level??1);
    run.loot.push({id:item.id,item,zone,x,y,owner});
    return item;
  }
  const slot=LOOT_GEAR_SLOTS[Math.floor(run.random()*LOOT_GEAR_SLOTS.length)];
  const prefixes=itemPrefixes[rarity],prefix=prefixes[Math.floor(run.random()*prefixes.length)];
  const base={id:uid(run),slot,classId,rarity,...rollGearBase(slot,rarity,prefix,run.random())};
  const item=applyUniqueBonus(rollGearStats(base,run.seed,recipient?.level??1));
  run.loot.push({id:item.id,item,zone,x,y,owner});
  return item;
}
// Pickup auto-equips only empty compatible slots; all replacements remain manual.
function emptyGearSlot(player,item){
  if(!item||!allowedSlots.has(item.slot)||item.classId&&item.classId!==player.classId)return null;
  if(item.slot==='weapon'&&(!WEAPONS[item.weaponId]||WEAPONS[item.weaponId].classId!==player.classId||item.classId!==player.classId))return null;
  if(item.slot==='ring1')return !player.equipment.ring1?'ring1':!player.equipment.ring2?'ring2':null;
  return player.equipment[item.slot]?null:item.slot;
}
export function equip(run,player,id,slot,automatic=false){
  if(!allowedSlots.has(slot)||!Number.isSafeInteger(id))return false;
  const index=player.bag.findIndex(item=>item.id===id);
  if(index<0)return false;
  const item=player.bag[index];
  if(item.slot!==slot&&!(item.slot==='ring1'&&slot==='ring2'))return false;
  if(item.classId&&item.classId!==player.classId)return false;
  if(slot==='weapon'&&(!WEAPONS[item.weaponId]||WEAPONS[item.weaponId].classId!==player.classId||item.classId!==player.classId))return false;
  const previous=player.equipment[slot];
  if(automatic&&previous)return false;
  if(slot==='weapon')player.chargeStartedAt=null;
  // Swap in place, even with a full pack. No pickup, capacity check or new ID.
  if(previous)player.bag[index]=previous;
  else player.bag.splice(index,1);
  player.equipment[slot]=item;
  syncHealth(player,!!previous);
  say(run,automatic?'Picked up and equipped '+item.name+' ('+(RARITIES[item.rarity]?.name??'Gear')+').':'Equipped '+item.name+'.'+(previous?' Returned '+previous.name+' to backpack.':''),player.id);
  return true;
}
export function giveGold(run,p,to,amount){
  if(!GOLD_GIFTING_ENABLED)return false;
  const recipient=run.players.get(to);
  if(!p?.connected||run.players.get(p.id)!==p||!recipient?.connected||p===recipient||
     !Number.isSafeInteger(amount)||amount<1||amount>p.gold||!Number.isSafeInteger(recipient.gold+amount))return false;
  const giftedStipend=Math.min(p.starterGold??0,amount);p.starterGold=(p.starterGold??0)-giftedStipend;recipient.starterGold=(recipient.starterGold??0)+giftedStipend;
  p.gold-=amount;recordExpedition(p,'goldGiven',amount);
  recipient.gold+=amount;recordExpedition(recipient,'goldReceived',amount);
  say(run,'Gave '+amount+' gold to '+recipient.name+'.',p.id);
  say(run,p.name+' gave you '+amount+' gold.',recipient.id);
  for(const hero of [p,recipient])effect(run,hero.zone,'trade',hero.x,hero.y,{gold:hero===p?-amount:amount,owner:hero.id});
  return true;
}
export function salvage(run,player,id){
  if(!player?.connected||run.players.get(player.id)!==player||!Number.isSafeInteger(id)||equippedGearId(player.equipment,id))return false;
  const index=player.bag.findIndex(item=>item.id===id);
  if(index<0)return false;
  if(!groundGearAssessment(player.bag[index],player.equipment,player.classId).allowed||!canLoot(player,player.bag[index]))return false;
  const [item]=player.bag.splice(index,1);
  return awardSalvagedGear(run,player,item);
}
function awardSalvagedGear(run,player,item){
  const gold=awardGold(player,salvageValue(item));
  if(item.starterAward)player.starterGold=(player.starterGold??0)+gold;
  say(run,'Salvaged '+item.name+' for '+gold+' gold.',player.id);
  effect(run,player.zone,'trade',player.x,player.y,{gold,owner:player.id});
  return true;
}
function awardGold(p,base,shared=false){
 const total=base*(p.cycleRewardMultiplier??1)*permanentStats(p).goldGain*(1+cardBonus(p,'fortune-seeker')/100)+(p.goldRemainder??0),gold=Math.floor(total+1e-9);
 p.goldRemainder=Math.max(0,total-gold);p.gold+=gold;recordExpedition(p,shared?'goldShared':'goldPersonal',gold);return gold;
}
// One physical pile can hold a separate claim for each eligible player.
// Keep the claim list on the host and send each hero only their own piles.
function scatterGold(run,source,amount,appears,boss=false){
 const {zone,x,y}=source,offset=boss?1.18:source.kind==='chest'?.88:.39;
 const pile={id:uid(run),zone,x,y,amount,kind:'gold',name:boss?'Boss hoard':'Gold',appears,pickupAt:appears+.43};
 if(boss)pile.bossChest=source.id;
 if(source.owner)pile.owner=source.owner;
 // Try the camera side first, without changing the loot RNG sequence.
 for(const a of [.78,2.36,-.78,-2.36]){
   const dx=Math.cos(a)*offset,dy=Math.sin(a)*offset;
   if(passable(zone,x+dx,y+dy,run.progress,.17)&&passable(zone,x+dx*.5,y+dy*.5,run.progress,.17)){
     pile.x+=dx;pile.y+=dy;break;
   }
 }
 run.goldDrops.push(pile);
}
const goldAvailable=(d,p)=>d.zone===p.zone&&(!d.owner||d.owner===p.id)&&!d.claimed?.includes(p.id);
export const MORCANT_GOLD_REWARD=500;
export const SHARD_DROP_CHANCE=Object.freeze({regular:.025,elite:.16});
export const SHARD_DROP_QUANTITY=Object.freeze({regular:Object.freeze([1,2]),elite:Object.freeze([2,4]),guardian:Object.freeze([3,5]),boss:Object.freeze([18,30])});
export function lightshardDropAmount(enemy,roll,quantityRoll=.5){
  const q=clamp(quantityRoll,0,1-Number.EPSILON);
  const uniform=([minimum,maximum])=>minimum+Math.floor(q*(maximum-minimum+1));
  if(enemy.kind==='boss')return uniform(SHARD_DROP_QUANTITY.boss);
  if(enemy.guardian)return uniform(SHARD_DROP_QUANTITY.guardian);
  if(enemy.elite)return roll<SHARD_DROP_CHANCE.elite?uniform(SHARD_DROP_QUANTITY.elite):0;
  return roll<SHARD_DROP_CHANCE.regular?(q<.8?1:2):0;
}
function dropLightshard(run,enemy){
  // The old seeded rarity stream still advances exactly once per rewarded kill.
  // The separate seeded quantity stream cannot perturb those drop chances.
  const amount=lightshardDropAmount(enemy,run.shardRandom(),run.shardQuantityRandom());
  if(!amount)return;
  let x=enemy.x,y=enemy.y;
  if(enemy.kind==='boss'){for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]])if(passable(enemy.zone,x+dx,y+dy,run.progress,.35)){x+=dx;y+=dy;break;}}
  const drop={id:uid(run),kind:'shard',name:'Lightshard',amount,boss:enemy.kind==='boss',zone:enemy.zone,x,y,pickupAt:run.time+.4};
  run.shardDrops.push(drop);
}
function collectShardDrop(run,drop,collector){
  if(!run.shardDrops.some(d=>d.id===drop.id))return false;
  run.shardDrops=run.shardDrops.filter(d=>d.id!==drop.id);
  for(const player of run.players.values())if(player.connected)player.lightshardLoot=(player.lightshardLoot??0)+drop.amount;
  effect(run,drop.zone,'burst',drop.x,drop.y,{r:1.4,color:'#f4feff',style:'shard',shardId:drop.id,shardAmount:drop.amount});
  // Pickup is visible via the persistent pending-wallet total; no floating or feed text.
  return true;
}
function currencyRadius(p){return 1.72*(1+combinedBonus(p,'magnetism')/100);}
function updateCurrencyPickups(run){
  if(!run.shardDrops.length&&!run.goldDrops.length)return;
  const heroes=[];
  for(const p of run.players.values())if(p.connected&&!p.down&&!p.traverse&&!cardShield(run,p))heroes.push({p,r:currencyRadius(p)});
  for(let i=run.goldDrops.length-1;i>=0;i--){
    const drop=run.goldDrops[i];
    if((drop.pickupAt??drop.appears??0)>run.time||drop.bossChest&&!run.bossChest?.opened)continue;
    for(const {p,r} of heroes){
      if(!goldAvailable(drop,p)||(p.x-drop.x)**2+(p.y-drop.y)**2>r*r)continue;
      const gold=awardGold(p,drop.amount);
      (drop.claimed??=[]).push(p.id);
      effect(run,p.zone,'treasure',drop.x,drop.y,{gold,owner:p.id,containerKind:'gold',color:'#ffd47c'});
      if(drop.owner||drop.claimed.length>=run.players.size){run.goldDrops.splice(i,1);break;}
    }
  }
  for(const drop of [...run.shardDrops]){
    // Let the physical drop and its one-shot crystal clinks be visible first.
    if((drop.pickupAt??0)>run.time)continue;
    const collector=heroes.find(({p,r})=>p.zone===drop.zone&&distance(p,drop)<r)?.p;
    if(collector)collectShardDrop(run,drop,collector);
  }
}
function bossChestSpot(run,enemy){
  const altar=REGIONS[enemy.zone].props.find(p=>p.kind==='altar');
  // Reserve room for the lid and the fan of drops, away from the brazier.
  for(const r of [0,1.5,3,4.5,6,7.5])for(let i=0;i<(r?16:1);i++){
    const a=i*Math.PI/8,x=enemy.x+Math.cos(a)*r,y=enemy.y+Math.sin(a)*r;
    if(altar&&distance(altar,{x,y})<5.5)continue;
    if(passable(enemy.zone,x,y,run.progress,1.5))return {x,y};
  }
  return {x:enemy.x,y:enemy.y};
}
function takeGear(run,p,drop){
  const slot=emptyGearSlot(p,drop.item);
  if(!slot&&bagSlotsUsed(p.bag)>=BAG_LIMIT)return false;
  p.bag.push(drop.item);
  run.loot=run.loot.filter(item=>item.id!==drop.id);
  if(!slot||!equip(run,p,drop.item.id,slot,true))say(run,'Picked up '+drop.item.name+' ('+(RARITIES[drop.item.rarity]?.name??'Starting gear')+').',p.id);
  return true;
}
function collectBossChest(run,activator){
  const box=run.bossChest;
  if(!box.opened){
    say(run,'Wait for the boss chest to open before lighting the brazier.',activator.id);
    return false;
  }
  // Include downed and disconnected heroes. Leave overflow on the ground
  // for manual pickup, without swapping or destroying any equipment.
  for(const drop of run.loot){
    if(drop.bossChest!==box.id)continue;
    const owner=run.players.get(drop.owner);
    if(owner&&visibleLoot(drop,run,owner))takeGear(run,owner,drop);
  }
  return true;
}
export function convertibleGold(p){return Math.max(0,(p.gold??0)-(p.starterGold??0));}
function atShop(run,p){
  return !p.down&&p.connected&&[...REGIONS[p.zone].props,...(run.progress.shopSites??[]).filter(a=>a.zone===p.zone)].some(a=>a.kind==='merchant'&&distance(a,p)<2.5);
}
export function buy(run,p,id){
  if(!Number.isSafeInteger(id)||!atShop(run,p))return false;
  const offer=stockFor(p.classId,p.shopSeed,p.equipment).find(o=>o.id===id);
  if(!offer||p.gold<offer.price)return false;
  if(offer.sigil){
    if(p.sigils.length>=SIGIL_LIMIT||p.sigils.some(s=>sigilId(s)===offer.sigil))return false;
    p.sigils.push({id:offer.sigil,rarity:offer.sigilRarity});
  }else if(offer.potion==='flask'){
    if(p.flasks>=permanentStats(p).flasks)return false;
    p.flasks++;
  }else{
    if(offer.potion&&(potionCount(p.bag)>=POTION_LIMIT||potionCount(p.bag,offer.potion)>=POTION_STACK_LIMIT))return false;
    if(bagSlotsUsed(p.bag)>=BAG_LIMIT&&(!offer.potion||!potionCount(p.bag,offer.potion)))return false;
    const {price,setOffer,...item}=offer;
    p.bag.push({...item,id:uid(run)});
  }
  p.gold-=offer.price;recordExpedition(p,'goldSpent',offer.price);p.starterGold=Math.max(0,(p.starterGold??0)-offer.price);
  say(run,'Bought '+offer.name+' for '+offer.price+' gold.',p.id);
  effect(run,p.zone,'trade',p.x,p.y,{gold:-offer.price,owner:p.id});
  return true;
}
export function consume(run,p,id){
  if(p.down||!Number.isSafeInteger(id))return false;
  const index=p.bag.findIndex(item=>item.id===id),item=p.bag[index];
  if(!item||!['ember','iron','haste','stoneblood','focus','fortune','elixir'].includes(item.potion))return false;
  if(item.potion==='elixir'){
    if(p.hp>=p.maxHp)return false;
    restore(run,p,Math.ceil(p.maxHp*.4),item.color??'#fff6bc');
  }else if(item.potion==='focus'){
    const cds=p.abilityRuntime?.cooldowns??{};
    if(!['skill','ultimate','relic'].some(key=>(p.cooldown[key]??0)>run.time)&&!Object.values(cds).some(value=>value>run.time))return false;
    for(const key of ['skill','ultimate','relic'])p.cooldown[key]=run.time;
    for(const key of Object.keys(cds))cds[key]=run.time;
    for(const orbit of Object.values(p.abilityRuntime?.orbits??{}))orbit.contacts={};
  }else{
    const duration=['iron','ember'].includes(item.potion)?120:60;
    p.statuses[item.potion]=Math.max(run.time,p.statuses[item.potion]??0)+duration;
  }
  p.bag.splice(index,1);
  effect(run,p.zone,'heal',p.x,p.y,{r:1.6,color:item.color??(item.potion==='iron'?'#76ceff':'#ec92ff')});
  say(run,item.name+' used.',p.id);
  return true;
}
export const REVIVE_GOAL=16,REVIVE_DRAIN=.65;
const REVIVE_RANGE=1.95;
function reviveTarget(run,p,id=null){
  if(!p.connected||p.down)return null;
  const fallen=[...run.players.values()].filter(a=>a!==p&&a.connected&&a.down&&a.zone===p.zone&&(id===null||a.id===id)
    &&distance(p,a)<REVIVE_RANGE&&clearReach(run,p,angle(p,a),distance(p,a),passable)>=distance(p,a));
  const ally=nearest(p,fallen);
  return ally?{kind:'revive',id:ally.id,name:ally.name,x:ally.x,y:ally.y,zone:ally.zone,reviveTaps:ally.reviveTaps??0,reviveGoal:REVIVE_GOAL}:null;
}
// Keep physical tap counts across inputs arriving before one tick. Pin them to
// the fallen hero so another helper finishing first cannot trigger nearby loot.
function queueRevive(run,p,input){
  if(!Array.isArray(input.press)||!input.press.includes('interact'))return;
  const taps=input.press.slice(0,8).filter(k=>k==='interact').length;
  if(!taps||input.menuOpen||p.down||!p.connected)return;
  const tagged=Object.hasOwn(input,'reviveTargetId');
  const id=tagged?input.reviveTargetId:reviveTarget(run,p)?.id;
  if(!p.presses.includes('interact'))p.pendingRevive=!tagged&&id==null?null:{id,taps:0};
  if(p.pendingRevive&&p.pendingRevive.id===id)p.pendingRevive.taps=Math.min(REVIVE_GOAL,p.pendingRevive.taps+taps);
}
export function submitInput(run,player,input) {
  if(run.cycleVote||run.cycleQuit||run.completed)return;
  if(run.campfireVote)return; // No gameplay input is queued during the unanimous pause.
  const x=coordinate(input.x,0),y=coordinate(input.y,0),length=Math.max(1,Math.hypot(x,y));
  // The edge and the explicit tap may arrive together. A tap survives a
  // release between simulation ticks, but never queues a string of attacks.
  const weaponAngle=Number.isFinite(input.weaponAngle)&&Math.abs(input.weaponAngle)<=Math.PI?input.weaponAngle:null;
  const tap=Array.isArray(input.press)&&input.press.slice(0,8).includes('attack');
  if(input.cancelCharge||player.down)player.attackUntil=0;
  else if(tap||input.attack===true&&!player.attackHeld){
    // An aim update or button release can arrive before this buffered strike.
    player.attackUntil=Math.max(run.time+.15,(player.dash?.until??0)+.15);
    const dx=coordinate(input.aimX,player.x)-player.x,dy=coordinate(input.aimY,player.y)-player.y;
    player.attackAngle=weaponAngle??(Math.hypot(dx,dy)>.14?Math.atan2(dy,dx):player.facing);
  }
  player.attackHeld=input.attack===true;
  if(player.input.charge&&!input.charge&&!input.cancelCharge)player.releaseAngle=weaponAngle;
  if(input.charge||input.cancelCharge)player.releaseAngle=null;
  player.input={weaponAngle,menuOpen:input.menuOpen===true,x:x/length,y:y/length,aimX:coordinate(input.aimX,player.x),aimY:coordinate(input.aimY,player.y),attack:input.attack===true,charge:input.charge===true&&!input.cancelCharge,until:run.time+.38};
  if(input.cancelCharge===true){player.chargeStartedAt=null;player.chargeBlocked=true;player.presses=[];player.pendingRevive=null;}
  if(!player.input.charge&&!input.cancelCharge)player.chargeBlocked=false;
  queueRevive(run,player,input);
  if(Array.isArray(input.press)) for(const button of input.press.slice(0,8)) if(buttons.has(button)&&!player.presses.includes(button)){
    player.presses.push(button);
    if(button==='skill'||button==='ultimate')(player.castAims??={})[button]={aimX:player.input.aimX,aimY:player.input.aimY};
    if(button==='interact'||button==='equipGround'||button==='salvageGround')(player.lootTargets??={})[button]=Object.hasOwn(input,'lootTargetId')?(Number.isSafeInteger(input.lootTargetId)?input.lootTargetId:-1):null;
    if(player.classId==='keeper'&&(button==='skill'||button==='ultimate')){
      (player.healingAims??={})[button]={x:coordinate(input.healAimX,player.input.aimX),y:coordinate(input.healAimY,player.input.aimY)};
    }
  }
}
function move(run,entity,dx,dy,radius=.26){
  const wasX=entity.x,wasY=entity.y,scale=afflict.mobility(entity,run.time);
  dx*=scale;dy*=scale;
  const same=(x,y)=>entity.roamSite==null&&!entity.horde||roamSameRoom(entity.zone,{x,y},{x:entity.homeX,y:entity.homeY});
  if(same(entity.x+dx,entity.y)&&passable(entity.zone,entity.x+dx,entity.y,run.progress,radius)) entity.x+=dx;
  if(same(entity.x,entity.y+dy)&&passable(entity.zone,entity.x,entity.y+dy,run.progress,radius)) entity.y+=dy;
  if(entity.classId&&(wasX!==entity.x||wasY!==entity.y))afflict.moving(entity,run.time);
}
function living(run,zone){return [...run.players.values()].filter(p=>p.connected&&!p.down&&p.zone===zone);}
export function cardShield(run,p){return run.partySize>1&&!!p?.upgradeOffer&&p.connected&&!p.down;}
function enemyTargets(run,zone){return living(run,zone).filter(p=>!p.traverse&&!cardShield(run,p));}
function animatePlayer(run,p,action){p.poseAction=action;p.poseAt=run.time;}
// Each enemy owns independent, rolling attribution. A hit or effective ally
// support in the past 15 seconds earns the full kill reward, never a divided share.
export const KILL_XP_WINDOW=15;
function enemyContact(run,enemy,hero,weight=0){
  if(!enemy||!hero?.connected||enemy.zone!==hero.zone)return;
  if(!enemy.xpCombat)Object.defineProperty(enemy,'xpCombat',{value:new Map(),configurable:true});
  enemy.xpCombat.set(hero.id,run.time);
  if(!(weight>0))return;
  if(!enemy.xpContributions)Object.defineProperty(enemy,'xpContributions',{value:new Map(),configurable:true});
  const ledger=enemy.xpContributions,entries=(ledger.get(hero.id)??[]).filter(event=>run.time-event.at<=KILL_XP_WINDOW);
  const recent=entries.at(-1);
  if(recent?.at===run.time)recent.weight+=weight;
  else entries.push({at:run.time,weight});
  ledger.set(hero.id,entries);
}
function damageXPWeight(enemy,actual){return actual/Math.max(1,Math.ceil(enemy.maxHp*(enemy.kind==='boss'?.02:.05)));}
function supportXPWeight(hero,amount){return amount/Math.max(1,Math.ceil(hero.maxHp*.05));}
function supportContribution(run,healer,hero,amount){
  if(!(amount>0)||!healer?.connected||healer.id===hero.id||healer.zone!==hero.zone)return;
  for(const enemy of run.enemies){
    if(enemy.hp<=0||enemy.zone!==hero.zone||enemy.summonUntil>run.time)continue;
    if(run.time-(enemy.xpCombat?.get(hero.id)??-Infinity)<=KILL_XP_WINDOW)
      enemyContact(run,enemy,healer,supportXPWeight(hero,amount));
  }
}
function killXPRecipients(run,enemy){
  const result=new Set();
  for(const [id,events] of enemy.xpContributions??[]){
    const weight=events.reduce((sum,event)=>sum+(run.time-event.at<=KILL_XP_WINDOW?event.weight:0),0);
    if(weight>=1-1e-9&&run.players.get(id)?.connected)result.add(id);
  }
  return result;
}
function applyWard(run,hero,healer,until,overwrite=false){
  // A ward grants fixed damage reduction. Its effective protection scales by duration.
  until+=(until-run.time)*combinedBonus(healer??hero,'rejuvenation')/100;
  if(overwrite||until>(hero.statuses.ward??0)){
    hero.statuses.ward=until;hero.statuses.wardSource=healer?.id??hero.id;
  }
}
function revive(run,p,amount=.55,healer=null){
  animatePlayer(run,p,'revive');
  p.down=false;p.reviveTaps=0;p.pendingRevive=null;p.presses=[];
  const before=p.hp;p.hp=Math.min(p.maxHp,Math.round(p.maxHp*amount*(1+combinedBonus(healer,'rejuvenation')/100)*afflict.healing(p,run.time)));if(healer){recordExpedition(healer,"healingDone",Math.max(0,p.hp-before));recordExpedition(p,"healingReceived",Math.max(0,p.hp-before));supportContribution(run,healer,p,p.hp-before);}
  applyWard(run,p,healer,run.time+2,true);
  effect(run,p.zone,'heal',p.x,p.y,{r:1.2,color:'#f9d584'});
}
// Ambient gear frequency is independent of rarity and Luck. Keep an unclaimed
// local pile manageable without ever deleting drops or restricting guaranteed
// quest/chest/boss rewards. Shared-class items count for every eligible hero.
export function routineGearChance(run,enemy,player){
  const nearby=run.loot.filter(d=>d.zone===enemy.zone&&(!d.owner||d.owner===player.id)&&canLoot(player,d.item)&&
    (distance(d,enemy)<=ROUTINE_GEAR_LOCAL_RADIUS||player.zone===d.zone&&distance(d,player)<=ROUTINE_GEAR_LOCAL_RADIUS)).length;
  const saturation=nearby>=ROUTINE_GEAR_LOCAL_CAP?0:nearby>=7?.20:nearby>=5?.45:nearby>=3?.75:1;
  return (enemy.elite?gearChance.elite:gearChance.enemy)*saturation;
}
function enemyDamage(run,enemy,n,player,status=0,sourceCard=null,options={}){
  if(enemy.hp<=0||enemy.summonUntil>run.time||enemy.kind==='boss'&&enemy.transitionUntil>run.time)return;
  if(status)enemy.slow=Math.max(enemy.slow,run.time+status*afflict.inflicted(player)*(enemy.kind==='boss'?.35:1));
  const u=upgradeStats(player,run.time),critical=!options.noCrit&&u.crit>0&&run.random()<u.crit;
  const element=options.transferred?null:afflict.attackType(player,sourceCard,options,run.time);
  const damageType=playerDamageProfile(player,sourceCard,options,run.time);
  if(options.execute&&enemy.kind!=='boss'&&!enemy.guardian)n=enemy.hp;
  else if(!options.transferred){
    // Replay damage was already resolved against this target when the HP was lost.
    const replay=Math.min(n,Math.max(0,options.preMitigated??0));n-=replay;
    let frost=0;
    {}
    if(player.classId==='shade'&&hasPassive(player)&&enemy.hp<enemy.maxHp*.5)n*=1.35;
    {}
    n=n*u.damage*afflict.strike(player,enemy,element,run.time,critical,damageType)*typedFactor(damageType,[{element,share:1}],player.damageTypeBonuses)*(1+frost);
    if(options.lingering)n*=1+cardBonus(player,'affliction')/100;
    n+=replay;
  }
  n=Math.max(0,Math.round(n));
  const actual=Math.min(enemy.hp,n);
  enemy.hp=Math.max(0,enemy.hp-n);recordExpedition(player,'damageDealt',actual);if(actual>0)enemyContact(run,enemy,player,damageXPWeight(enemy,actual));
  if(actual>0){
    if(!options.dot)enemy.hurtUntil=run.time+.16;
    afflict.onHit(run,enemy,player,element,actual,{...options,damageType});
  }
  const hpBefore=player.hp;
  if(u.lifesteal>0&&actual>0&&!player.down&&hpBefore<player.maxHp){
    // Store thousandths of an HP so splitting damage into tiny hits cannot
    // multiply healing. Discard any excess when the missing health is filled.
    const credit=(player.lifestealRemainder??0)+Math.round(actual*u.lifesteal*(u.rejuvenation??1)*afflict.healing(player,run.time)*1000);
    player.hp=Math.min(player.maxHp,hpBefore+Math.floor(credit/1000));
    player.lifestealRemainder=player.hp===player.maxHp?0:credit%1000;
  }
  const healed=Math.max(0,player.hp-hpBefore);recordExpedition(player,'healingReceived',healed);recordExpedition(player,'healingDone',healed);

  // An arriving projectile or scheduled pulse belongs to its original cast,
  // even when a different action starts on this tick.
  const immediate=!sourceCard&&!options.hitSource&&player.poseAt===run.time;
  const delay=options.draw??(immediate?contactTime(player.classId,player.poseAction)??0:0);
  const hitSource=options.hitSource??(player.classId+':'+(sourceCard?'card':immediate?player.poseAction:'echo'));
  const color=CLASSES[player.classId].color;
  const phaseBreak=enemy.kind==='boss'&&!enemy.hp&&(enemy.phase??1)<3;
  effect(run,enemy.zone,'number',enemy.x,enemy.y,{value:n,color,delay,crit:critical});
  if(!options.dot)effect(run,enemy.zone,'impact',enemy.x,enemy.y,{hitSource,...({}),enemyKind:enemy.kind,enemyFacing:enemy.facing,color,delay,fatal:!enemy.hp&&!phaseBreak,crit:critical||n>CLASSES[player.classId].damage*1.65});
  if(phaseBreak){advanceMorcantPhase(run,enemy);if(healed)abilityEvent(run,player,{type:'heal',amount:healed,sourceCard},cardEngine);return;}
  if(enemy.hp){if(!options.noHitProc)abilityEvent(run,player,{type:'hit',enemy,amount:actual,sourceCard,originCard:options.originCard},cardEngine);if(healed)abilityEvent(run,player,{type:'heal',amount:healed,sourceCard},cardEngine);return;}
  // Reward a killing blow before awarding XP. A kill at level 11 cannot use a level 12 effect.
  if(hasPassive(player)){
    {}
    {}
  }
  {}
  if(enemy.roamSite!=null){
    const member=run.roamSites?.[enemy.roamSite]?.members[enemy.roamMember];
    if(member&&member.generation===enemy.roamGeneration&&!member.defeated){member.defeated=true;member.defeatedAt=run.time;}
  }
  recordExpedition(player,'kills');
  const rewardKey=enemy.rewardKey??enemy.id;
  if(!run.rewardedKills.has(rewardKey)){
    run.rewardedKills.add(rewardKey);
    dropLightshard(run,enemy);
    // Group encounters already scale health with party size. Every active
    // contributor earns the same base XP, including qualifying supports.
    const reward=enemy.kind==='boss'?150:enemy.guardian?60:enemy.horde?8:enemy.elite?24:14;
    const recipients=killXPRecipients(run,enemy);
    enemy.wispEligible=recipients.has(player.id);
    grantXP(run,reward,true,recipients);
  }
  if(enemy.kind==='boss'){
    clearMorcantAttacks(run,enemy);
    if(!run.bossLootAwarded){
      run.bossLootAwarded=true;
      const box=run.bossChest={id:uid(run),kind:'bossChest',zone:enemy.zone,chapter:run.chapter,...bossChestSpot(run,enemy),spawnAt:run.time,opensAt:run.time+2.1,opened:false};
      scatterGold(run,box,MORCANT_GOLD_REWARD,box.opensAt,true);
      for(const member of run.players.values()){
        const count=1+Math.floor(run.random()*3);
        // Positive x+y points towards the camera. Keep every beam in
        // front of the open lid and spread the owner's items horizontally.
        const offset=Math.PI/4+(run.random()-.5)*.26;
        for(let i=0;i<count;i++){
          const a=offset+(i-(count-1)/2)*(count===2?1.7:1.18);
          let x=box.x,y=box.y;
          // Walk outward to avoid throwing treasure across a wall or ledge.
          for(let step=1;step<=16;step++){
            const r=step*.2;
            const px=box.x+Math.cos(a)*r,py=box.y+Math.sin(a)*r;
            if(!passable(enemy.zone,px,py,run.progress,.32))break;
            x=px;y=py;
          }
          const weights=rarityWeights(3,permanentStats(member).luck+(member.statuses?.fortune>run.time?.10:0),true); const rarity=run.random()<weights[4]/100?4:3;
          dropItem(run,enemy.zone,x,y,rarity,member.classId,false,false,member.id,rarity);
          Object.assign(run.loot.at(-1),{bossChest:box.id,appears:box.opensAt});
        }
      }
    }
    say(run,run.chapter===2?'The Brine Widow sinks beneath the tide. Clear her brood and light the Tideheart Brazier.':'Morcant has fallen. Clear his pack and light the Everthorn Brazier.');
  }else if(enemy.guardian||run.random()<routineGearChance(run,enemy,player)){
    dropItem(run,enemy.zone,enemy.x,enemy.y,enemy.guardian?2:enemy.elite?1:0,player.classId);
  }
  if(enemy.kind!=='boss'&&run.random()<.20&&player.flasks<permanentStats(player).flasks){
    player.flasks++;
    say(run,'Found a flask charge.',player.id);
  }
  if(!options.noHitProc)abilityEvent(run,player,{type:'hit',enemy,amount:actual,sourceCard,originCard:options.originCard},cardEngine);
  abilityEnemyKilled(run,player,enemy,sourceCard,cardEngine);
  if(healed)abilityEvent(run,player,{type:'heal',amount:healed,sourceCard},cardEngine);
}
function playerDamage(run,p,n,sourceEnemy=null,options={}){
  if(p.traverse)return 0;
  if(p.down||cardShield(run,p)||p.statuses.evade>run.time)return 0;
  // Every hostile hit flows here (including already airborne shots, hazards,
  // direct lunges and Morcant charges). Apply the multiplier exactly once.
  if(!options.dot)n*=eclipseMultiplier(run.chapterClock)*cycleMultipliers(run.cycle).damage*difficultyFor(run.difficulty).damage;

  const enemy=typeof sourceEnemy==='object'?sourceEnemy:run.enemies.find(e=>e.id===sourceEnemy);
  const element=afflict.hostileType(enemy,options);
  const damageType=hostileDamageProfile(enemy,{...options,element});
  if(!options.dot)n*=afflict.outgoing(enemy,run.time)*afflict.incoming(p,element,run.time);
  if(enemy?.kind==='boss'){
    if(p.statuses.arenaWard>run.time)return 0;
    // Convert the phase ceiling to raw damage using permanent armor alone.
    // Wards, passives, tonics, cards and shields can still reduce a capped hit.
    const armorFactor=defendedHit(1,{},run.time,stats(p),{resistance:1});
    n=Math.min(n,Math.floor(p.maxHp*bossStrike(enemy).hpLimit)/armorFactor);
  }
  if(!options.dot)n*=abilityAttackScale(run,p,enemy,cardEngine,n)*typedFactor(damageType,[{element,share:1}],p.damageTypeResistance,true);
  if(enemy?.hp>0)enemyContact(run,enemy,p);
  const gear=afflict.guard(p,run.time,stats(p,run.time));
  let hit=options.dot?n:Math.max(3,Math.round(defendedHit(n,p,run.time,gear)));
  if(enemy?.hp>0&&p.statuses.ward>run.time){
    const protector=run.players.get(p.statuses.wardSource);
    if(protector&&protector.id!==p.id){
      const unprotected=Math.max(3,Math.round(defendedHit(n,{...p,statuses:{...p.statuses,ward:0}},run.time,gear)));
      creditPrevention(run,protector,enemy,unprotected-hit,p);
    }
  }
  if(p.statuses.soulShieldUntil>run.time&&p.statuses.soulShield>0){
    const absorbed=Math.min(hit,p.statuses.soulShield);p.statuses.soulShield-=absorbed;hit-=absorbed;
  }
  if(p.hp===p.maxHp||hit>=p.hp)p.lifestealRemainder=0;
  recordExpedition(p,'damageTaken',Math.min(p.hp,hit));p.hp=Math.max(0,p.hp-hit);
  if(p.hp>0&&hit>0)afflict.onHit(run,p,enemy,element,hit,{...options,damageType});
  if(!options.dot&&p.hp>0&&hit>0)abilityEvent(run,p,{type:'hurt',amount:hit},cardEngine);
  if(!options.dot&&hit>0&&p.hp>0&&p.chargeStartedAt==null&&run.time-(p.poseAt??-10)>.25)animatePlayer(run,p,'hurt');
  effect(run,p.zone,'number',p.x,p.y,{value:hit,color:'#ff886f'});
  if(p.hp===0){
    afflict.clear(p);
    p.down=true;p.reviveTaps=0;p.pendingRevive=null;
    animatePlayer(run,p,'down');
    p.kos++;
    delete p.dash;
    p.chargeStartedAt=null;
    say(run,p.name+' fell. An ally can revive them.');
  }
  return hit;
}
function attackEnemies(run,p,predicate,damage,slow=0,sourceCard=null,origin,damageContext){
  for(const enemy of run.enemies) if(enemy.zone===p.zone&&enemy.hp>0&&predicate(enemy)) enemyDamage(run,enemy,damage,p,slow,sourceCard,damageContext?{...origin,...damageContext}:origin);
  breakContainers(run,p,predicate,origin||sourceCard?0:undefined);
}
function near(x,y,r){
  return p=>Math.hypot(p.x-x,p.y-y)<r;
}
function aimAt(p,reach,target=p.input){
  const direction=angle(p,{x:target.aimX,y:target.aimY});
  const length=Math.min(reach,Math.hypot(target.aimX-p.x,target.aimY-p.y));
  return {direction,x:p.x+Math.cos(direction)*length,y:p.y+Math.sin(direction)*length};
}
function projectile(run,entity,direction,range,speed,damage,extra={}){
  const delay=extra.hostile?0:(extra.chargeKind ? .09 : .12);
  const u=upgradeStats(entity,run.time);
  if(extra.hostile&&entity.enemyScaling)damage=Math.round(damage*entity.enemyScaling.damageMultiplier);
  const shot={id:uid(run),owner:entity.id,zone:entity.zone,x:entity.x,y:entity.y,direction,left:range,speed,damage,launch:run.time+delay,enemyKind:entity.kind,...extra};
  shot.damageType=extra.hostile?hostileDamageProfile(entity,{...extra,damageForm:"Projectile"}):playerDamageProfile(entity,extra.cardId,{...extra,damageForm:"Projectile"},run.time);
  if(!extra.hostile){
    shot.speed*=u.velocity;
    shot.left*=u.reach;
    if(u.piercing)shot.pierce=(shot.pierce??0)+u.piercing;
    if(shot.blast)shot.blast*=u.area;
    if(shot.basicSplash)shot.basicSplash*=u.area;
  }
  // Fan attacks share a visual facing while each shot keeps its own angle.
  if(extra.shape&&NEW_CLASSES[entity.classId])shot.direction=direction;
  if(!extra.hostile&&u.bounces){shot.bounces=u.bounces;shot.bounceRetention=u.bounceRetention;}
  run.shots.push(shot);
  // One set of extra shots for each ability activation, not for every native arrow.
  const baseShots=extra.attack?.endsWith(':attack')?u.baseProjectiles:0;
  if(!extra.hostile&&(u.shots+baseShots)>0&&!extra.noMultishot){
    // Each summoned turret owns a volley even when several fire on one tick.
    const key=run.time+':'+(extra.attack??'attack')+':'+(extra.volleyId??'');
    if(!entity.projectileSets||entity.projectileSets.time!==run.time)entity.projectileSets={time:run.time,keys:new Set()};
    if(!entity.projectileSets.keys.has(key)){
      entity.projectileSets.keys.add(key);
      shot.multiHit=(shot.multiHit??1)+u.shots+baseShots;
      for(let i=0;i<u.shots+baseShots;i++){
        const offset=(i%2?1:-1)*(Math.floor(i/2)+1)*.10;
        // A charged duplicate is the charged attack itself, not a weak basic
        // shot: preserve its full range, speed, lifetime, pierce, splash, radius
        // and damage. Ordinary extra shots keep their intentional retention.
        const charged=!!extra.chargeKind;
        run.shots.push({...shot,id:uid(run),direction:direction+offset,
          damage:charged?damage:Math.max(1,Math.round(damage*(i<baseShots?1:u.extraShotDamage))),
          ...(charged?{}:{pierce:shot.attack==='puppet:skill'||shot.cardId==='warpath'?shot.pierce:u.piercing,blast:0}),...(shot.hitIds?{hitIds:[...shot.hitIds]}:{})});

      }
    }
  }
  return shot;
}
// Project a segment in the same quarter-tile increments used by missiles.
function clearReach(run,from,direction,range,clear=projectilePassable){
  const dx=Math.cos(direction),dy=Math.sin(direction),steps=Math.ceil(range/.25);
  for(let i=1;i<=steps;i++){
    const d=range*i/steps;
    if(!clear(from.zone,from.x+dx*d,from.y+dy*d,run.progress,.04))return range*(i-1)/steps;
  }
  return range;
}
// Large projectiles and blast radii can overlap an actor on the other side
// of a wall before their center reaches it. Trace only actual hit candidates.
function unobstructedHit(run,from,target){
  const d=distance(from,target);
  return clearReach(run,from,angle(from,target),d)>=d;
}
function healingScale(run,hero,healer){
  return (1+combinedBonus(healer,'rejuvenation')/100)*afflict.healing(hero,run.time);
}
function restore(run,hero,hp,color,sourceCard=null,healer=hero){
  if(!hp||hero.down||hero.hp>=hero.maxHp)return;
  const amount=hp*healingScale(run,hero,healer)+(hero.healCredit??0);
  hp=Math.floor(amount+1e-9);
  hero.healCredit=hero.hp+hp>=hero.maxHp?0:Math.max(0,amount-hp);
  if(!hp)return;
  const before=hero.hp;
  hero.hp=Math.min(hero.maxHp,hero.hp+hp);recordExpedition(hero,'healingReceived',hero.hp-before);recordExpedition(healer,'healingDone',hero.hp-before);supportContribution(run,healer,hero,hero.hp-before);
  effect(run,hero.zone,'heal',hero.x,hero.y,{r:1.1,color});
  abilityEvent(run,hero,{type:'heal',amount:hero.hp-before,sourceCard},cardEngine);
}
function restrain(run,e,duration,freeze=false,caster=null){
  return afflict.apply(run,e,freeze?'frozen':'rooted',caster,{duration,guaranteed:true});
}
function creditPrevention(run,protector,sourceEnemy,amount,ally=protector){
  if(!(amount>0)||!protector?.connected||!ally?.connected||protector.zone!==ally.zone)return;
  const enemy=typeof sourceEnemy==='object'?sourceEnemy:run.enemies.find(e=>e.id===sourceEnemy);
  if(enemy?.hp>0)enemyContact(run,enemy,protector,supportXPWeight(ally,amount));
}
function creditHush(run,protector,enemy,ally,rawDamage,strength){
  if(!enemy||!protector||!ally||strength<=0)return;
  const gear=stats(ally,run.time),u=upgradeStats(ally,run.time);
  const hit=n=>Math.max(3,Math.round(defendedHit(n,ally,run.time,gear,u)));
  const prevented=hit(rawDamage)-hit(rawDamage*(1-strength));
  creditPrevention(run,protector,enemy,prevented,ally);
}
function giveWispXP(run,p,amount){
  grantXP(run,amount,false,new Set([p.id]));
}
const cardEngine={stats,upgradeStats,enemyDamage,restore,restrain,clearReach,projectile,effect,cardShield,move,creditPrevention,creditHush,enemyContact,giveWispXP};
const signatureEngine={clearReach,move,enemyDamage,restrain,restore,effect,projectile,living};
function triggerRelic(run,p,weapon,damage,range){
  if(!weapon.relic||p.cooldown.relic>run.time)return;
  const u=upgradeStats(p,run.time),direction=p.facing,x=p.x,y=p.y;
  const enemies=run.enemies.filter(e=>e.zone===p.zone&&e.hp>0);
  const visible=(a,b)=>clearReach(run,a,angle(a,b),distance(a,b))>=distance(a,b);
  const nearestIn=(from,r,cone=Math.PI)=>enemies.filter(e=>distance(from,e)<=r&&Math.abs(deltaAngle(direction,angle(from,e)))<=cone)
    .sort((a,b)=>distance(from,a)-distance(from,b)).filter(e=>visible(from,e));
  let targets=[],r=range;
  switch(weapon.id){
    case 'cindermaw':{
      r=(4.3)*u.area;
      targets=nearestIn(p,r);
      if(!targets.length)return;
      for(const foe of targets)enemyDamage(run,foe,Math.round(damage*1.34),p,1.2,null,{damageAction:"relic",damageWeapon:weapon.id});
      breakContainers(run,p,near(x,y,r));
      break;
    }
    case 'winterglass':
    case 'elderheart':{
      const frost=weapon.id==='winterglass';
      r=(frost?3.2:3.8)*u.area;
      const anchor=nearestIn(p,range*u.reach,.72)[0];
      if(!anchor)return;
      targets=nearestIn(anchor,r);
      for(const foe of targets){
        restrain(run,foe,frost?1.6:2,frost,p);
        enemyDamage(run,foe,Math.round(damage*(frost?1.34:1.02)),p,0,null,{damageAction:"relic",damageWeapon:weapon.id});
      }
      if(!frost)for(const ally of living(run,p.zone)){
        if(distance(p,ally)<5*u.area&&visible(p,ally))restore(run,ally,18,weapon.accent,null,p);
      }
      break;
    }
    case 'thunderlock':{
      if(!nearestIn(p,range*u.reach,.65).length)return;
      for(const a of [direction-.19,direction,direction+.19]){
        targets.push({x:x+Math.cos(a)*range,y:y+Math.sin(a)*range});
        projectile(run,p,a,range,36,Math.round(damage*.82),{
          r:.36,pierce:3,attack:'arbalist:relic',weaponId:weapon.id,color:weapon.accent
        });
      }
      break;
    }
    case 'pale-harvest':{
      r=(4.5)*u.area;
      targets=nearestIn(p,r,1.93);
      if(!targets.length)return;
      for(const foe of targets)enemyDamage(run,foe,Math.round(damage*1.12),p,0,null,{damageAction:"relic",damageWeapon:weapon.id});
      restore(run,p,Math.min(28,targets.length*7),weapon.accent);
      break;
    }
    case 'duskfall':{
      r=clearReach(run,p,direction,7);
      const dx=Math.cos(direction),dy=Math.sin(direction);
      const inRift=e=>{
        const along=(e.x-x)*dx+(e.y-y)*dy;
        return along>=0&&along<=r&&Math.abs((e.y-y)*dx-(e.x-x)*dy)<=1.15&&visible(p,e);
      };
      if(!enemies.some(inRift))return;
      targets=[{x:x+dx*r,y:y+dy*r}];
      attackEnemies(run,p,inRift,Math.round(damage*1.6),2,null,undefined,{damageAction:"relic",damageWeapon:weapon.id});
      break;
    }
    case 'wildsong':{
      const prey=nearestIn(p,range*u.reach,1.18);
      if(!prey.length)return;
      for(let i=0;i<3;i++){
        const e=prey[i%prey.length];
        targets.push(e);
        projectile(run,p,angle(p,e)+(i-1)*.32,range,29,Math.round(damage*.66),{
          r:.31,slow:1.55,attack:'ranger:relic',weaponId:weapon.id,color:weapon.accent,seeking:e.id
        });
      }
      break;
    }
    case 'astral-spire':{
      let e=nearestIn(p,range*u.reach,.65)[0];
      if(!e)return;
      while(e&&targets.length<5){
        targets.push(e);
        enemyDamage(run,e,Math.round(damage*1.22*.9**(targets.length-1)),p,.6,null,{damageAction:"relic",damageWeapon:weapon.id});
        e=nearestIn(e,5).find(next=>!targets.includes(next));
      }
      break;
    }
    case 'nightbloom':{
      r=(5)*u.area;
      const prey=nearestIn(p,r);
      if(!prey.length)return;
      for(let i=0;i<3;i++){
        const e=prey[i%prey.length];
        targets.push(e);
        run.echoes.push({at:run.time+.12+i*.14,owner:p,target:e,damage:Math.round(damage*.8),damageAction:"relic",damageWeapon:weapon.id});
      }
      break;
    }
    case 'daystar':{
      r=(5.5)*u.area;
      const area=e=>distance(p,e)<=r&&visible(p,e);
      if(!enemies.some(area))return;
      targets=living(run,p.zone).filter(area);
      for(const ally of targets){
        restore(run,ally,16,CLASSES[p.classId].color,null,p);
        applyWard(run,ally,p,run.time+1.6);
      }
      attackEnemies(run,p,area,Math.round(damage*.93),0,null,undefined,{damageAction:"relic",damageWeapon:weapon.id});
      break;
    }
    default:return;
  }
  p.cooldown.relic=run.time+weapon.relic.cooldown*u.cooldown;
  effect(run,p.zone,'relic',x,y,{weaponId:weapon.id,classId:p.classId,color:weapon.accent,direction,r,targets:targets.map(({x,y})=>({x,y}))});
}
// Hero techniques use the same projectile, hit, reward and collision paths as
// regular attacks. Delayed pulses carry only data so the host can resume them.
const prismElements=[
  {color:'#ff9955',blast:1.18},
  {color:'#75e7ff',slow:1.9},
  {color:'#c0a5ff',pierce:3},
];
function techniqueStrike(run,p,damage,range,art){
  const id=p.classId,role=CLASSES[id],dir=p.facing,c=art.charge??0;
  const passive=hasPassive(p);
  Object.assign(art,{shape:role.mark,hero:p.id});
  const fire=(offset,speed,scale=1,extra={})=>projectile(run,p,dir+offset,range,speed,Math.round(damage*scale),{...art,r:.38,...extra});
  if(!role.ranged){
    const monk=id==='tempest',radius=(range+(monk&&c?.8:.25))*(1+combinedBonus(p,'reach')/100),arc=monk?(c?Math.PI:1.1):(c?1.65:.63);
    spectralStrikes(run,p,dir,range,damage,art);
    attackEnemies(run,p,e=>distance(p,e)<radius&&Math.abs(deltaAngle(dir,angle(p,e)))<=arc&&
      clearReach(run,p,angle(p,e),distance(p,e),passable)>=distance(p,e),damage,monk&&c?1.6:0);
    if(monk&&!c){
      p.combo=((p.combo??0)+1)%(passive?2:3);
      if(!p.combo)projectile(run,p,dir,14,28,Math.round(damage*.75),{...art,r:.45,pierce:2,noMultishot:true});
    }
    if(!monk&&c)projectile(run,p,dir,18,19,Math.round(damage*.66),{...art,r:1.12,pierce:8,slow:1,noMultishot:true});
    effect(run,p.zone,'slash',p.x,p.y,{...art,r:radius});
    return;
  }
  switch(id){
    case 'gunslinger':
      if(!c&&passive){
        p.combo=((p.combo??0)+1)%6;
        if(!p.combo){fire(0,37,1.5,{r:.48,blast:2.2,color:'#ffac4e'});break;}
      }
      fire(0,c?44:37,1,c?{pierce:1+Math.floor(c*4),r:.42+c*.18}:{r:.32});
      break;
    case 'prism':
      if(c){
        for(const i of [1,0,2])fire((i-1)*.17,24,.68,prismElements[i]);
      }else{
        const element=p.combo??0;
        p.combo=(element+1)%3;
        art.color=prismElements[element].color;
        fire(0,22,1,element===2&&passive?{...prismElements[2],blast:1.18,slow:1.9}:prismElements[element]);
      }
      break;
    case 'spellbow':
      for(const a of c?[0,-.16,.16]:[0])fire(a,29,c?.7:1,{slow:.85,pierce:c>=.85?3:0,...(c===1&&passive?{root:1.2}:{})});
      break;
    case 'astral':
      for(const side of c?(passive?[0,-1,1,-2,2]:[0,-1,1]):[0])fire(0,25,c?.76:1,{pierce:c?4:1,r:.46,lateral:side*1.12});
      break;
    case 'bard':
      fire(0,21,1,c?{blast:1.8+c,r:.86,slow:1.6}:{pierce:2,r:.63});
      break;
    case 'alchemist':
      for(const a of c?[0,-.23,.23]:[0])fire(a,19,c?.55:1,{blast:c?1.62:1.12,slow:passive?1.5:0});
      break;
    case 'chronist':
      if(c)for(const lag of [.09,.38])fire(0,25,.66,{pierce:3,slow:1.65,launch:run.time+lag});
      else fire(0,23,1,{slow:1.25});
      break;
    case 'puppet':
      if(c)for(let i=0;i<5;i++)fire(Math.sin(i*1.57)*.08,32,.32,{launch:run.time+.09+i*.083});
      else fire(0,31,1,{r:.33});
      break;
  }
  effect(run,p.zone,'cast',p.x,p.y,{...art,r:range});
}
function techniqueRoll(run,p,nearby){
  const id=p.classId,d=p.dash,role=CLASSES[id];
  const art={attack:id+':roll',weaponId:weaponFor(p).id,shape:role.mark,hero:p.id,color:role.color,r:.32,launch:run.time,noMultishot:true};
  if(id==='gunslinger')for(const a of [-.09,.09])projectile(run,p,d.direction+Math.PI+a,role.range,35,d.damage,art);
  if(id==='prism')for(let i=0;i<3;i++)projectile(run,p,p.facing+i*Math.PI*2/3,15,20,d.damage,{...art,...prismElements[i]});
  if(id==='bard')for(const e of nearby)restrain(run,e,.55,true,p);
  if(id==='alchemist')restore(run,p,6,role.color);
  if(id==='chronist')p.cooldown.skill=Math.max(0,p.cooldown.skill-1);
  if(id==='astral')scheduleTechnique(run,p,{...art,x:p.x,y:p.y,r:d.radius,damage:d.damage+8,direction:p.facing},.32);
}
function techniqueLanding(run,p,d){
  return;
  for(const e of run.enemies){
    if(e.zone!==p.zone||e.hp<=0||e.summonUntil>run.time||distance(p,e)>d.radius||clearReach(run,p,angle(p,e),distance(p,e))<distance(p,e))continue;
    enemyDamage(run,e,d.damage,p,1.35,null,{damageAction:"roll"});
  }
}
// Check the endpoint as well as the intervening tiles. This bounds targeted
// casts at the first solid obstacle, including the unopened temple gates.
function techniquePoint(run,from,dir,reach,moveRadius=0){
  const point={zone:from.zone,x:from.x,y:from.y};
  const steps=Math.ceil(reach/.2);
  for(let i=1;i<=steps;i++){
    const x=from.x+Math.cos(dir)*reach*i/steps,y=from.y+Math.sin(dir)*reach*i/steps;
    if(moveRadius?!passable(from.zone,x,y,run.progress,moveRadius):!projectilePassable(from.zone,x,y,run.progress))break;
    point.x=x;point.y=y;
  }
  return point;
}
function scheduleTechnique(run,p,data,wait=0){
  const pulse={...data,zone:p.zone,hero:p.id,at:run.time+wait,draw:wait>0?0:contactTime(p.classId,p.poseAction)??0};
  if(wait<=0)resolveTechnique(run,p,pulse);
  else (run.techniques??=[]).push(pulse);
}
function updateTechniques(run){
  if(!run.techniques?.length)return;
  run.techniques=run.techniques.filter(pulse=>{
    const p=run.players.get(pulse.hero);
    if(!p?.connected||p.zone!==pulse.zone||p.down)return false;
    if(pulse.at>run.time)return true;
    resolveTechnique(run,p,pulse);
    return false;
  });
}
function resolveTechnique(run,p,pulse){
  const {r,attack,weaponId,color,direction,hero,shape,damage,slow=0,heal=0}=pulse;
  const {x,y,zone}=pulse.follow?p:pulse;
  const origin={x,y,zone};
  const art={r,attack,weaponId,color,direction,hero,shape,pulse:pulse.pulse??0,draw:pulse.draw??0};
  const inside=e=>distance(origin,e)<r&&clearReach(run,origin,angle(origin,e),distance(origin,e))>=distance(origin,e);
  if(pulse.doll){
    const target=nearest(origin,run.enemies.filter(e=>e.zone===zone&&e.hp>0&&!(e.summonUntil>run.time)&&inside(e)));
    if(target)art.direction=angle(origin,target);
    effect(run,zone,'cast',x,y,{...art,r:1,life:.5});
    projectile(run,p,art.direction,r,26,damage,{...art,...origin,launch:run.time,r:.38,pierce:pulse.pierce??0,noMultishot:art.pulse>0});
    return;
  }
  const affected=e=>e.zone===zone&&e.hp>0&&!(e.summonUntil>run.time||e.transitionUntil>run.time)&&inside(e);
  // Count the initial group before movement or lethal hits change who is inside.
  const caught=pulse.pressure?run.enemies.filter(affected):null;
  const pressure=caught?clamp(caught.length-1,0,5)*pulse.pressure:0;
  for(const e of caught??run.enemies){
    if(!caught&&!affected(e))continue;
    let impact=damage+pressure;
    if(pulse.pull&&!e.guardian&&e.kind!=='boss'){
      const dir=angle(e,origin),reach=distance(e,origin)*.72,steps=Math.ceil(reach/.2);
      for(let i=0;i<steps;i++)move(run,e,Math.cos(dir)*reach/steps,Math.sin(dir)*reach/steps,.22);
    }
    if(pulse.root||pulse.freeze)restrain(run,e,pulse.root||pulse.freeze,!!pulse.freeze,p);
    if(pulse.mark){
      (p.runeMarks??=new WeakMap()).set(e,{until:run.time+6,damage:pulse.mark,phase:e.phase});
    }
    // Streak and HP history belong to this cast. Different players and
    // overlapping casts cannot complete one another's finishers.
    if(pulse.streak){
      const hits=(pulse.streak.get(e)??0)+1;
      pulse.streak.set(e,hits);
      if(hits===3)impact*=1+pulse.finisher/100;
    }
    let preMitigated=0;
    if(pulse.history){
      if(!pulse.replay)pulse.history.set(e,{hp:e.hp,phase:e.phase});
      else{
        const first=pulse.history.get(e);
        // Fold the replay into this strike. Never generate a recursive hit.
        if(first&&first.phase===e.phase){preMitigated=Math.min(damage,Math.max(0,first.hp-e.hp)*pulse.replay/100);impact+=preMitigated;}
      }
    }
    if(impact)enemyDamage(run,e,impact,p,slow,null,{hitSource:attack,weaponId,damageForm:p.classId==="alchemist"?"Damage over time":"Area",draw:art.draw,tint:art.color,preMitigated});
  }
  if(damage)breakContainers(run,p,inside,art.draw);
  if(heal)for(const ally of living(run,zone))if(inside(ally))restore(run,ally,heal,color,null,p);
  effect(run,zone,'burst',x,y,{...art,fromX:pulse.fromX,fromY:pulse.fromY});
  if(!pulse.count)return;
  // Fragments and outgoing arrows fly past the blast's core. Without this
  // exclusion every projectile would disappear into the same point target.
  const core=pulse.converge?[]:run.enemies.filter(e=>e.zone===zone&&distance(origin,e)<(e.kind==='boss'?1.4:.95)).map(e=>e.id);
  for(let i=0;i<pulse.count;i++){
    const a=direction+i*Math.PI*2/pulse.count;
    const start=pulse.converge?techniquePoint(run,origin,a,6):origin;
    projectile(run,p,pulse.converge?a+Math.PI:a,pulse.converge?distance(start,origin)+2:16,23,pulse.shotDamage,
      {...art,...start,launch:run.time,r:.42,pierce:pulse.pierce??0,noMultishot:i>0,hitIds:[...core]});
  }
}
function chargedRuneBonus(run,owner,shot,enemy){
  if(shot.attack!=='spellbow:charge'||!owner.runeMarks||enemy.transitionUntil>run.time)return 0;
  const mark=owner.runeMarks.get(enemy);
  if(!mark)return 0;
  owner.runeMarks.delete(enemy);
  if(mark.until<=run.time||mark.phase!==enemy.phase)return 0;
  effect(run,shot.zone,'burst',enemy.x,enemy.y,{hero:owner.id,attack:'spellbow:skill',weaponId:shot.weaponId,
    color:NEW_CLASSES.spellbow.color,direction:shot.direction,shape:'runebow',r:1.35});
  return mark.damage;
}
// Scale only damage authored by the ultimate. Apply it once when creating the
// cast, so delayed hits and projectiles keep it after the hero changes pose.
const ULTIMATE_DAMAGE=3;
function techniqueSkill(run,p,ultimate,aim,attack,weaponId,power,bonus,u){
  const role=CLASSES[p.classId],direction=p.facing,zone=p.zone;
  const origin={x:p.x,y:p.y,zone};
  const point=techniquePoint(run,p,direction,distance(p,aim));
  const art={attack,weaponId,color:role.color,direction,hero:p.id,shape:role.mark};
  const hit=(center,r,base,extra={},wait=0)=>{
    const pulse={...art,...center,r:extra.doll?r:r*u.area,damage:base,...extra};
    if(ultimate){
      pulse.damage*=ULTIMATE_DAMAGE;
      if(pulse.shotDamage)pulse.shotDamage*=ULTIMATE_DAMAGE;
    }
    scheduleTechnique(run,p,pulse,wait);
  };
  switch(p.classId){
    
    
    
    
    
    
    
    
    
    
  }
}
function startRoll(run,p,direction){
  const role=CLASSES[p.classId],id=p.classId,vector=equalScreenMovement(Math.cos(direction),Math.sin(direction));
  const dx=vector.x*4.62,dy=vector.y*4.62,steps=collisionSteps(dx,dy);
  let tx=p.x,ty=p.y;
  for(let step=1;step<=steps;step++){
    const x=p.x+dx*step/steps,y=p.y+dy*step/steps;
    if(!passable(p.zone,x,y,run.progress,.26))break;
    tx=x;ty=y;
  }
  // Latch the unlock at launch. A mid-roll level up must not activate landing effects.
  if(!available(p.level,'dodgeAbility')){
    p.dash={direction,x:p.x,y:p.y,tx,ty,until:run.time+.3,basic:true};
    effect(run,p.zone,'roll',p.x,p.y,{color:role.color,r:1,hero:p.id,basic:true,direction,tx,ty});
    return;
  }
  if(id==='ranger'&&hasPassive(p))p.statuses.runningStart=run.time+2;
  const radius=(1+combinedBonus(p,'expansion')/100)*({warden:1.25,ranger:1,hexer:2.55,shade:1.25,keeper:3.6,berserker:2.25,frostweaver:2.6,arbalist:1,reaper:2.8,druid:p.beast?1.4:2.75}[id]??role.rollRadius);
  const power=stats(p,run.time).power,damage=Math.round(14+power*.45);
  p.dash={direction,x:p.x,y:p.y,tx,ty,until:run.time+.3,radius,damage,hit:new Set()};
  const visible=e=>e.zone===p.zone&&e.hp>0&&clearReach(run,p,angle(p,e),distance(p,e))>=distance(p,e);
  const nearby=run.enemies.filter(e=>distance(p,e)<radius&&visible(e));
  if(NEW_CLASSES[id])techniqueRoll(run,p,nearby);
  let aimDir=p.facing;
  if(id==='warden')applyWard(run,p,p,run.time+.95);
  if(id==='keeper')for(const ally of living(run,p.zone))if(distance(ally,p)<radius)restore(run,ally,10,role.color,null,p);
  if(id==='ranger'||id==='arbalist'){
    const target=nearest(p,run.enemies.filter(e=>distance(p,e)<role.range&&visible(e)));
    if(target)aimDir=angle(p,target);
    for(const offset of id==='ranger'?[0]:[-.25,0,.25]){
      projectile(run,p,aimDir+offset,role.range,28,id==='ranger'?damage+6:Math.ceil(damage*.57),
        {attack:id+':roll',color:role.color,weaponId:weaponFor(p).id,launch:run.time,r:.32});
    }
  }
  if(id==='reaper'){
    for(const e of nearby)enemyDamage(run,e,damage,p,0,null,{damageAction:"roll"});
    restore(run,p,Math.min(15,nearby.length*5),role.color);
  }
  if(id==='frostweaver'||(id==='druid'&&!p.beast))for(const e of nearby)restrain(run,e,id==='druid'?1:.65,id==='frostweaver',p);
  effect(run,p.zone,'roll',p.x,p.y,{color:role.color,r:1,radius,hero:p.id,classId:id,beast:p.beast,direction,aimDir,tx,ty});
}
function stepRoll(run,p,dt){
  const d=p.dash,phase=clamp(1-(d.until-run.time-dt)/.3,0,1);
  const x=p.x,y=p.y;
  p.x=d.x+(d.tx-d.x)*phase;
  p.y=d.y+(d.ty-d.y)*phase;
  if(x!==p.x||y!==p.y)afflict.moving(p,run.time);
  if(d.basic){
    if(phase>=1)p.dash=null;
    return;
  }
  if(p.classId==='shade'||p.beast||p.classId==='tempest'||p.classId==='puppet'){
    const dx=p.x-x,dy=p.y-y;
    for(const e of run.enemies){
      if(e.zone!==p.zone||e.hp<=0||d.hit.has(e.id))continue;
      const k=clamp(((e.x-x)*dx+(e.y-y)*dy)/(dx*dx+dy*dy||1),0,1);
      if(Math.hypot(e.x-x-dx*k,e.y-y-dy*k)<d.radius){
        d.hit.add(e.id);
        enemyDamage(run,e,d.damage+(p.beast?0:6),p,p.beast||p.classId==='tempest'?1:0,null,{damageAction:'roll'});
      }
    }
  }
  if(phase<1)return;
  const slam=p.classId==='berserker';
  if(slam||p.classId==='hexer'){
    for(const e of run.enemies){
      if(e.zone!==p.zone||e.hp<=0||distance(e,p)>d.radius)continue;
      if(slam&&!e.guardian&&e.kind!=='boss')afflict.apply(run,e,'staggered',p,{duration:.48,guaranteed:true});
      enemyDamage(run,e,d.damage+(slam?0:9),p,0,null,{damageAction:"roll"});
    }
  }
  techniqueLanding(run,p,d);
  p.dash=null;
}
export const HEXER_BASIC_SPLASH=Object.freeze({radius:1.1,secondaryDamage:.4});
function useAttack(run,p){
  const role=p.beast?CLASSES.druid.beast:CLASSES[p.classId], weapon=weaponFor(p), direction=p.facing;
  const u=upgradeStats(p,run.time),attack=weaponPerformance(p.classId,p.beast,weapon,stats(p,run.time).power,{damageMultiplier:u.damage,attackSpeed:u.attackSpeed,rage:p.statuses.rage>run.time});
  const damage=attack.baseDamage,range=attack.reach,meleeRange=range*u.reach;
  p.cooldown.attack=run.time+attack.attackInterval;
  p.weaponAttackAt=run.time;p.weaponAttackKind='attack';animatePlayer(run,p,'attack');
  const art={color:weapon.color,direction,attack:p.classId+':attack',weaponId:weapon.id,beast:p.beast};
  abilityEvent(run,p,{type:'attack',direction,baseDamage:damage},cardEngine);
  if(!weapon.newArsenal)triggerRelic(run,p,weapon,damage,range);
  if(NEW_CLASSES[p.classId])techniqueStrike(run,p,damage,range,art);
  else if(role.ranged||p.classId==='ranger'||p.classId==='hexer'){
    const speed=p.classId==='ranger'?27:21;
    const extra=p.classId==='hexer'?{basicSplash:HEXER_BASIC_SPLASH.radius}:{};
    projectile(run,p,direction,range,speed,arrowDamage(p,run.time,damage),{...art,r:.39,...extra});
    effect(run,p.zone,'cast',p.x,p.y,{...art,r:range});
  }else if(p.beast){
    spectralStrikes(run,p,direction,range,damage,art);
    const sweep=e=>distance(p,e)<meleeRange&&Math.abs(deltaAngle(direction,angle(p,e)))<1.48;
    const hit=run.enemies.some(e=>e.zone===p.zone&&e.hp>0&&!(e.summonUntil>run.time)&&sweep(e));
    attackEnemies(run,p,sweep,damage);
    if(hit)restore(run,p,5+Math.ceil(cardRank(p,'primal-instinct')*.5*(1+.015*(cardRank(p,'primal-instinct')-1))),CLASSES.druid.color);
    effect(run,p.zone,'slash',p.x,p.y,{...art,r:meleeRange});
  }else{
    spectralStrikes(run,p,direction,range,damage,art);
    attackEnemies(run,p,e=>distance(p,e)<meleeRange+.35&&Math.abs(deltaAngle(direction,angle(p,e)))<1.12,damage);
    effect(run,p.zone,'slash',p.x,p.y,{...art,r:meleeRange});
  }
  if((weapon.signature||weapon.newArsenal&&weapon.relic)&&p.cooldown.relic<=run.time)useSignature(run,p,weapon,damage,range,u.cooldown,signatureEngine,u);
  useSetTechnique(run,p,weapon,damage,range,signatureEngine,u);
}
function spectralStrikes(run,p,direction,range,damage,art){
 const u=upgradeStats(p,run.time),base=art.attack?.endsWith(':attack')?u.baseProjectiles:0,count=(u.shots+base)||Number(u.bounces>0);if(!count)return;
 for(let i=0;i<count;i++)projectile(run,p,direction+(i-(count-1)/2)*.13,Math.max(4,range*2.2),18,art.chargeKind?damage:Math.round(damage*u.extraShotDamage),{...art,r:.28,noMultishot:true});
}
function releaseCharge(run,p,weapon,charge){
  if(charge<.16||!weapon.chargeKind)return;
  charge=clamp(charge,0,1);
  const role=p.beast?CLASSES.druid.beast:CLASSES[p.classId],direction=p.facing,kind=p.beast?'whirl':weapon.chargeKind;
  const dmg=Math.round((role.damage+stats(p,run.time).power)*weapon.damageScale*(1.25+charge*1.62));
  const range=role.range*weapon.rangeScale*(1.16+charge*.43),meleeRange=range*(1+combinedBonus(p,'reach')/100);
  const art={color:weapon.accent,direction,attack:p.classId+':charge',weaponId:weapon.id,charge,chargeKind:kind,beast:p.beast};
  const recovery=.38+.36*charge;
  p.cooldown.attack=run.time+Math.max(role.rate*weapon.rateScale,recovery)/upgradeStats(p,run.time).attackSpeed;
  p.cooldown.charge=run.time+(recovery+.15)/upgradeStats(p,run.time).attackSpeed;
  p.weaponAttackAt=run.time;p.weaponAttackKind='charge';animatePlayer(run,p,'chargedRelease');
  abilityEvent(run,p,{type:'charge',direction,charge,range:meleeRange,melee:!(role.ranged||kind==='piercing'||kind==='magic')},cardEngine);
  if(NEW_CLASSES[p.classId])return techniqueStrike(run,p,dmg,range,art);
  if(kind==='piercing'){
    projectile(run,p,direction,range,32,dmg,{...art,r:.34+charge*.18,pierce:charge>=.85?2:0});
    effect(run,p.zone,'cast',p.x,p.y,{...art,r:range});
  }else if(kind==='magic'){
    projectile(run,p,direction,range,19+charge*5,dmg,{...art,r:.48+charge*.45,blast:(.8+charge*.85)*(p.classId==='hexer'&&hasPassive(p)?1.8:1)});
    effect(run,p.zone,'cast',p.x,p.y,{...art,r:range});
  }else if(kind==='quake'||kind==='whirl'){
    spectralStrikes(run,p,direction,range,dmg,art);
    const r=(meleeRange+charge*.65)*(1+combinedBonus(p,'expansion')/100);
    attackEnemies(run,p,near(p.x,p.y,r),dmg,kind==='quake'?(.45+charge*.9):0);
    effect(run,p.zone,'burst',p.x,p.y,{...art,r});
  }else{
    spectralStrikes(run,p,direction,range,dmg,art);
    const cone=weapon.shape==='rapier'?.52:1.12+charge*.22;
    attackEnemies(run,p,e=>distance(p,e)<meleeRange+.35&&Math.abs(deltaAngle(direction,angle(p,e)))<cone,dmg);
    effect(run,p.zone,'slash',p.x,p.y,{...art,r:meleeRange});
  }
}
function useSkill(run,p,ultimate){
  const role=CLASSES[p.classId], key=ultimate?'ultimate':'skill';
  if(!available(p.level,key)||p.cooldown[key]>run.time)return;
  // Snapshot both card effects at cast time. Scheduled volleys and delayed
  // blast damage keep the same rank even if the next card is chosen mid-cast.
  const u=upgradeStats(p,run.time);
  const bonus=!ultimate&&NEW_CLASSES[p.classId]?skillCardBonus(p.classId,u.classRanks):0;
  p.cooldown[key]=run.time+(ultimate?25:role.cooldown)*u.cooldown;
  animatePlayer(run,p,ultimate?'ultimate':'skill');
  const power=stats(p,run.time).power, attack=p.classId+':'+key;
  const weaponId=weaponFor(p).id;
  const aim=aimAt(p,12,p.castAims?.[key]);
  if(distance(p,aim)>.14)p.facing=aim.direction;
  if(hasPassive(p)){
    {}
    {}
  }
  if(NEW_CLASSES[p.classId])return techniqueSkill(run,p,ultimate,aim,attack,weaponId,power,bonus,u);
  let x=p.x,y=p.y,r=(3.3)*u.area;
  switch(p.classId){
    
    
    
    
    
    case 'warden':
      r=(ultimate?4.7:2.9)*u.area;
      for(const ally of living(run,p.zone)) if(distance(p,ally)<(ultimate?6:1)*u.area)applyWard(run,ally,p,run.time+(ultimate?6:3),true);
      if(!ultimate&&cardRank(p,'aegis'))for(const ally of living(run,p.zone))if(distance(p,ally)<4*u.area)applyWard(run,ally,p,run.time+3+cardBonus(p,'aegis')/1000);
      attackEnemies(run,p,near(x,y,r),ultimate?(116+power*2)*ULTIMATE_DAMAGE:55+power,2.4);
      for(const enemy of run.enemies) if(enemy.kind!=='boss'&&enemy.zone===p.zone&&enemy.hp>0&&near(x,y,r)(enemy)){
        afflict.apply(run,enemy,'staggered',p,{duration:ultimate?2.2:1.6,guaranteed:true});
      }
      break;
    case 'ranger':{
      const {quiver,angles,sideDamage}=rangerVolley(p,run.time);
      if(!ultimate){
        ({x,y}=aim);
        r=(4.15)*u.area;
        run.hazards.push({id:uid(run),zone:p.zone,x,y,r,color:role.color,ally:p.id,hit:run.time+.65,
          damage:76+power,quiver,slow:2.3,style:'rain',attack,weaponId});
        effect(run,p.zone,'burst',x,y,{r,color:role.color,attack,weaponId,arrows:23+quiver});
        return;
      }
      const draw=.42,bow=WEAPONS[weaponId],damage=Math.round((235+power*3)*bow.damageScale);
      for(const [i,offset] of angles.entries()){
        projectile(run,p,p.facing+offset,Math.max(48,role.range*bow.rangeScale),32,(i?Math.round(damage*sideDamage):damage)*ULTIMATE_DAMAGE,{
          attack,weaponId,quiver,color:'#83ffbe',energy:i?'side':'core',r:(i?.48:1.08)*u.area,
          launch:run.time+draw,noMultishot:true
        });
      }
      effect(run,p.zone,'cast',x,y,{hero:p.id,draw,direction:p.facing,color:'#83ffbe',attack,weaponId});
      return;
    }
    case 'hexer':
      ({x,y}=aim);
      r=(ultimate?4.7:2.8)*u.area;
      attackEnemies(run,p,near(x,y,r),ultimate?(132+power*2)*ULTIMATE_DAMAGE:70+power,ultimate?4:1);
      if(!ultimate&&cardRank(p,'wildfire')){
        // Keep full one-second ticks, then credit just the remaining partial tick.
        const duration=3*u.persistence,burn=Math.ceil((70+power)*cardBonus(p,'wildfire')/100);
        for(let i=0;i<duration;i++)run.hazards.push({id:uid(run),zone:p.zone,x,y,r,color:role.color,ally:p.id,
          hit:run.time+Math.min(i+1,duration),damage:Math.ceil(burn*Math.min(1,duration-i)),style:'wildfire',attack,weaponId});
      }
      break;
    case 'shade':
      if(!ultimate){
        const struck=new Set();
        p.statuses.evade=Math.max(p.statuses.evade??0,run.time+.5);
        const step=Math.min(.46,distance(p,aim)/10);
        for(let i=0;i<10;i++){
          move(run,p,Math.cos(p.facing)*step,Math.sin(p.facing)*step);
          attackEnemies(run,p,e=>distance(p,e)<1.7*u.area&&!struck.has(e.id)&&struck.add(e.id),70+power);
        }
        if(cardRank(p,'phantom-echo'))for(const target of run.enemies.filter(e=>struck.has(e.id)&&e.hp>0))run.echoes.push({at:run.time+.35,owner:p,target,damage:Math.ceil((70+power)*cardBonus(p,'phantom-echo')/100),damageAction:"skill"});
        effect(run,p.zone,'blink',x,y,{tx:p.x,ty:p.y,color:role.color,attack,weaponId});
        return;
      }
      r=(3.65)*u.area;
      p.statuses.evade=Math.max(p.statuses.evade??0,run.time+2.6);
      attackEnemies(run,p,near(x,y,r),(147+power*2)*ULTIMATE_DAMAGE,1);
      break;
    case 'keeper':{
      const target=healingTarget(p,run.players.values(),p.healingAims?.[key]??aim,ultimate,run.progress);
      if(p.healingAims)delete p.healingAims[key];
      x=target.x;y=target.y;r=(healingRadius(ultimate))*u.area;
      // Purge only hostile root telegraphs inside this cast. The boss can still lay new ones.
      if(!ultimate&&cardRank(p,'sanctified-light')){
        run.hazards=run.hazards.filter(h=>{
          if(h.ally!=null||h.zone!==p.zone||h.style!=='roots'||distance(target,h)>r||!healingVisible(p.zone,target,h,run.progress))return true;
          effect(run,p.zone,'heal',h.x,h.y,{r:h.r,color:role.color});
          return false;
        });
      }
      if(distance(p,target)>.14)p.facing=angle(p,target);
      for(const ally of run.players.values()){
        if(!ally.connected||ally.zone!==p.zone||distance(target,ally)>r||!healingVisible(p.zone,target,ally,run.progress))continue;
        if(ally.down){
          if(ultimate)revive(run,ally,.7,p);
        }else{
          restore(run,ally,Math.round(((ultimate?88:39)+power)*(hasPassive(p)?1.3:1)),role.color,null,p);
          if(!ultimate&&cardRank(p,'sanctified-light'))ally.cooldown.roll=Math.max(0,ally.cooldown.roll-cardBonus(p,'sanctified-light')/1000);
        }
      }
      // Dawn Chorus centres on the healed ally, even when auto-targeted.
      // Keep the support effects and Lantern Rite independent of this blast.
      if(ultimate)for(const foe of run.enemies){
        if(foe.zone!==p.zone||foe.hp<=0||distance(target,foe)>=r||!healingVisible(p.zone,target,foe,run.progress))continue;
        enemyDamage(run,foe,(88+power*2)*ULTIMATE_DAMAGE,p);
      }
      break;
    }
  }
  effect(run,p.zone,'burst',x,y,{r,color:role.color,attack,direction:p.facing,weaponId,beast:p.beast});
}
function routeAvailable(run,encounter){
  // Open exploration POIs activate on arrival in any order; actual room gates remain sequential.
  if(encounter.id==='archive')return run.encounters.vestibule.done;
  if(encounter.id==='wickhall')return run.progress.runes;
  if(encounter.id==='widow'||encounter.id==='saint')return run.progress.runes;
  if(encounter.id==='sanctum')return run.progress.braziers;
  return true;
}
function sameRoom(p,id){
  {}
  {}
  if(p.zone==='salt')return id==='widow'?p.y<66:p.y>89;
  if(p.zone!=='temple')return true;
  if(id==='sanctum')return p.y<MORCANT_GATE_Y;
  if(id==='wickhall')return p.y<37*MAP_SCALE&&p.y>23*MAP_SCALE;
  if(id==='archive')return p.y<46*MAP_SCALE&&p.y>37*MAP_SCALE;
  return p.y>46*MAP_SCALE;
}
export function enemyLevelScaling(run){
 const heroes=[...run.players.values()].filter(p=>p.connected),averageLevel=heroes.length?heroes.reduce((n,p)=>n+(p.level??1),0)/heroes.length:1;
 const broken=Object.values(run.progress.seals??{}).filter(Boolean).length;
 // Keep HP close to the authored level curve while shifting later pressure
 // toward damage. Elapsed pressure is bounded and cannot snowball with XP.
 const elapsed=clamp((run.time-run.chapterClock.start)/run.chapterClock.duration,0,1);
 const rank=Math.max(0,averageLevel-1);
 return {averageLevel,healthMultiplier:1+.05*rank+.24*elapsed+.045*broken,damageMultiplier:1+.022*rank+.26*elapsed+.02*broken};
}
export function spawnEnemy(run,zone,kind,x,y,group,encounter,index,guardian=null){
  const def=ENEMIES[kind], elite=kind==='boss'||kind==='slag'||kind==='brute'||kind==='leviathan'||((kind==='knight'||def.champion===true)&&index===0);
  const scaling=kind==='boss'?morcantScaling(run):null;
  const rewardKey=[encounter,run.encounters[encounter]?.wave,kind,index].join('/');
  const tier=enemyTierFor(run.seed,rewardKey,kind,guardian),grade=enemyTierDefinition(tier);
  const enemyScaling=kind==='boss'?null:enemyLevelScaling(run);
  if(grade)enemyScaling.damageMultiplier*=grade.damage;
  const scale=scaling?.healthMultiplier??(bossRoom(encounter)?1+(group-1)*.44:group)*enemyScaling.healthMultiplier;
  const baseHP=guardian?.hp??def.hp;
  const scaledHP=2*Math.round(baseHP*.5*scale*(elite&&(kind==='knight'||def.champion)?1.28:1));
  const hp=kind==='boss'?Math.round(baseHP*scale):Math.round(scaledHP*(grade?.health??1)*eclipseMultiplier(run.chapterClock)*cycleMultipliers(run.cycle).health*difficultyFor(run.difficulty).health);
  if(kind==='boss')reachChapterBoss(run.chapterClock,run.time);
  const summonAt=run.time,summonUntil=run.time+(kind==='boss'?entranceSeconds:guardian?1.18:.92);
  const enemy={id:uid(run),zone,kind,x,y,hp,maxHp:hp,...(scaling?{scaling}:{enemyScaling}),groupSize:group,rewardKey,encounter,elite,guardian,...(tier==null?{}:{tier}),summonAt,summonUntil,facing:0,next:summonUntil+.18+run.random()*.38,castUntil:0,castStart:0,recoveryUntil:0,attackAt:-10,slow:0,stun:0,pattern:0,phase:1,homeX:x,homeY:y};
  if(def.regional){enemy.element=def.element;enemy.armor=def.armor;}
  run.enemies.push(enemy);rememberEnemyAdmission(run,enemy);effect(run,zone,'spawn',x,y,{r:kind==='boss'?2.8:1.1,color:guardian?.color??def.color,enemyKind:kind,summonDuration:summonUntil-summonAt});
  return enemy;
}
// Concentric ranks keep the expanded six-player formations distinct. Only
// consider positions reachable from the encounter, including narrow rooms.
function formation(run,encounter,count,turn,allies,avoid=2.25){
  const taken=run.enemies.filter(e=>e.zone===encounter.zone&&e.hp>0&&distance(e,encounter)<15);
  const points=[];
  for(const [r,n] of [[4.8,16],[7.2,26],[9.4,34],[3.1,12],[6,22],[8.3,31],[10.7,38],[11.9,40],[2.5,9],[4.35,23],[7.75,41],[10.3,51],[13.1,49],[14.4,56]]){
    const seats=Math.max(1,Math.min(n,count-points.length));
    for(let i=0;i<n&&points.length<count;i++){
      const a=turn+r*.31+Math.PI*2*(i<seats?i/seats:(i+.5)/n);
      const q={x:encounter.x+r*Math.cos(a),y:encounter.y+r*Math.sin(a)};
      if(!sameRoom({zone:encounter.zone,y:q.y},encounter.id)||!passable(encounter.zone,q.x,q.y,run.progress,.32)||
         !roamLineClear(encounter.zone,encounter,q,run.progress)||allies.some(p=>distance(p,q)<avoid)||
         taken.some(p=>distance(p,q)<1.1))continue;
      points.push(q);taken.push(q);
    }
    if(points.length===count)break;
  }
  return points;
}
// Ordinary spawns are separate from boss entrance and cast-specific summons.
// A per-tick shared ceiling bounds bursts even when several POIs wake together.
const ORDINARY_SPAWNS_PER_TICK=4;
function scatterSeed(run,encounter,wave,index,attempt=0){
 let key=run.seed^0x6e617475;
 for(const c of String(encounter))key=Math.imul(key^c.charCodeAt(0),0x85ebca6b);
 return (key^Math.imul(wave+1,0x9e3779b9)^Math.imul(index+1,0xc2b2ae35)^Math.imul(attempt+1,0x27d4eb2d))>>>0;
}
function ordinarySpawnBudget(run){return run.ordinarySpawnBudget??ORDINARY_SPAWNS_PER_TICK;}
function spendOrdinarySpawn(run){run.ordinarySpawnBudget=ordinarySpawnBudget(run)-1;}
function encounterPending(run,encounter,state,kinds){
 const count=kinds.length,span=Math.min(2.35,Math.max(.48,count*.055));
 const random=seeded(scatterSeed(run,encounter.id,state.wave,0));
 const due=kinds.map((kind,index)=>({kind,index,due:run.time+(index===0?0:span*(index+random()*.55)/Math.max(1,count-1+.55)),attempt:0}));
 return due;
}
function scatteredEncounterPoint(run,encounter,state,entry){
 const heroes=[...run.players.values()].filter(p=>p.connected&&p.zone===encounter.zone);
 const taken=run.enemies.filter(e=>e.zone===encounter.zone&&e.hp>0&&distance(e,encounter)<24);
 const rand=seeded(scatterSeed(run,encounter.id,state.wave,entry.index,entry.attempt));
 const maxRadius=Math.min(21,14.6+entry.attempt*.7);
 for(let i=0;i<28;i++){
   // Vary the direction and distance independently; no visible rings or ranks.
   const a=rand()*Math.PI*2,r=2.7+Math.sqrt(rand())*(maxRadius-2.7),q={x:encounter.x+Math.cos(a)*r,y:encounter.y+Math.sin(a)*r};
   if(!sameRoom({zone:encounter.zone,y:q.y},encounter.id)||heroes.some(p=>distance(p,q)<2.65)||taken.some(e=>distance(e,q)<1.35)||!passable(encounter.zone,q.x,q.y,run.progress,.5)||!roamLineClear(encounter.zone,encounter,q,run.progress))continue;
   return q;
 }
 // Narrow rooms may have only a few legal gaps. A safe existing formation
 // search is a last resort; never substitute the encounter center or reuse an
 // occupied position. Leave this entry pending until such a gap opens.
 if(entry.attempt>=3){
  const q=formation(run,encounter,1,rand()*Math.PI*2,heroes,2.65)[0];
  if(q&&passable(encounter.zone,q.x,q.y,run.progress,.5)&&!taken.some(e=>distance(e,q)<1.35))return q;
 }
 return null;
}
function releaseEncounterScatter(run,encounter,state){
 const pending=state.pendingSpawns;if(!pending?.length)return;
 // Do not spawn out of the player's current area after they have left it.
 if(!living(run,encounter.zone).some(p=>distance(p,encounter)<=encounter.radius+16&&sameRoom(p,encounter.id)))return;
 const defending=!['coast','cinder'].includes(encounter.zone)||run.progress.sealSites.some(s=>s.guard===encounter.id);
 const group=state.group;
 for(let tries=0;tries<3&&ordinarySpawnBudget(run)>0&&pending.length;tries++){
  const next=pending.findIndex(p=>p.due<=run.time+1e-9);if(next<0)break;
  const entry=pending[next];
  const guardian=defending&&entry.index===0&&state.wave===encounter.waves.length?SEAL_GUARDIANS[encounter.id]:null;
  const density=enemyDensityState(run);
  const progressSlot=()=>!run.enemies.some(e=>e.hp>0&&e.encounter===encounter.id);
  if(!guardian&&density.blockedEncounters.has(encounter.id))return;
  if(!guardian&&!canAdmitEnemy(run,encounter.zone,encounter,21)&&!progressSlot()){
    density.blockedEncounters.add(encounter.id);return;
  }
  const q=scatteredEncounterPoint(run,encounter,state,entry);
  if(!q){entry.attempt++;entry.due=run.time+.18+Math.min(.2,entry.attempt*.02);continue;}
  if(!guardian&&!canAdmitEnemy(run,encounter.zone,q)&&!progressSlot()){
    density.blockedEncounters.add(encounter.id);return;
  }
  pending.splice(next,1);spendOrdinarySpawn(run);
  spawnEnemy(run,encounter.zone,entry.kind,q.x,q.y,group,encounter.id,entry.index,guardian);
  if(guardian)say(run,guardian.name+' emerges to defend the '+(run.chapter===3?'kiln.':run.chapter===2?'lighthouse.':'seal.'));
 }
}
function allowOrdinaryOverlap(run,encounter,state){
 // Encounters that own a seal/guardian, gate or temple sequence keep their
 // original wave-clear contract. Ordinary packs can trickle in as the last
 // few foes remain, without ever overlapping a guardian-specific wave.
 return state.wave<encounter.waves.length&&!bossRoom(encounter.id)&&!templeZone(encounter.zone)&&!SEAL_GUARDIANS[encounter.id]&&!ROUTE_WARDS[encounter.id]&&!Object.values(ROUTE_WARDS).some(ids=>ids.includes(encounter.id))&&!run.progress.sealSites.some(x=>x.guard===encounter.id||poiRequirements(x).includes(encounter.id));
}

function spawnWave(run,encounter,state){
  if(bossRoom(encounter.id)){
    const {zone,x,y}=encounter;
    run.progress.arena={zone,x,y,r:arenaRadius(zone),start:run.time,end:run.time+entranceSeconds};
    run.progress.morcantArenaLocked=zone==='temple';
    for(const p of run.players.values())if(p.connected)p.dash=null;
    say(run,zone==='salt'?'The tide rises. The Brine Widow seals the apse.':'Ancient roots seal the arena around Morcant.');
  }
  state.active=true;
  state.wave++;
  const kinds=encounter.waves[state.wave-1];
  const group=state.group??=Math.max(1,[...run.players.values()].filter(p=>p.connected).length);
  if(bossRoom(encounter.id)){
    // Boss entrance, arena lock, and its authored summon location stay intact.
    for(const [index,kind] of kinds.entries())spawnEnemy(run,encounter.zone,kind,encounter.x,encounter.y,group,encounter.id,index,null);
  }else{
    state.pendingSpawns=encounterPending(run,encounter,state,kinds);
    releaseEncounterScatter(run,encounter,state);
  }
  if(state.wave===1)say(run,encounter.name+(kinds[0]==='boss'?' awakens.':' encounter started.'));
  else say(run,encounter.name+' - more creatures emerge.');
}
function updateEncounters(run){
  for(const encounter of run.fights){
    const state=run.encounters[encounter.id];
    if(state.done)continue;
    const close=living(run,encounter.zone).filter(p=>distance(p,encounter)<=encounter.radius&&sameRoom(p,encounter.id));
    if(!close.length)delete state.waitingFor;
    if(!state.active&&close.length&&routeAvailable(run,encounter)){
      if(bossRoom(encounter.id)){
        const area={...encounter,r:arenaRadius(encounter.zone)};
        const outside=[...run.players.values()].filter(p=>p.connected&&(p.down||!insideArena(area,p,.6)));
        if(outside.length){
          if(state.waitingFor!==outside.length||run.time-(state.lastGatherNote??-100)>5){
            state.waitingFor=outside.length;state.lastGatherNote=run.time;
            say(run,'Gather everyone inside the arena and revive fallen allies. Waiting for '+outside.length+(outside.length===1?' hero.':' heroes.'));
          }
          continue;
        }
        // Keep the hero camera fixed. Wait for the lead player to be close
        // enough to witness the entrance, even when playing solo.
        if(!close.some(p=>distance(p,encounter)<=12)){
          state.waitingFor=0;
          continue;
        }
        delete state.waitingFor;
      }
      spawnWave(run,encounter,state);continue;
    }
    if(!state.active)continue;
    if(state.pendingSpawns?.length){
      releaseEncounterScatter(run,encounter,state);
      if(state.pendingSpawns.length)continue; // All promised foes count, even if none are materialized yet.
    }
    let alive=0;for(const e of run.enemies)if(e.encounter===encounter.id&&e.hp>0)alive++;
    const overlap=allowOrdinaryOverlap(run,encounter,state);
    const remainingLimit=overlap?Math.max(1,Math.min(3,Math.floor((encounter.waves[state.wave-1]?.length??1)*.12))):0;
    if(alive>remainingLimit)continue;
    if(state.wave===encounter.waves.length){
      if(alive)continue;
      state.done=true;
      run.progress[encounter.id]=true;
      if(bossRoom(encounter.id))delete run.progress.arena;
      if(encounter.id==='sanctum'){run.progress.morcantArenaLocked=false;say(run,'Morcant has fallen. The roots recede and the eastern gate to the First Light Sanctuary opens. Light its brazier to finish the expedition.');}
      if(!bossRoom(encounter.id)){
        grantXP(run,35,true);
        const linked=run.progress.sealSites.filter(seal=>!run.progress.seals[seal.id]&&poiRequirements(seal).includes(encounter.id));
        if(linked.length){
          // A guardian co-located with its seal already unlocks that seal's
          // personal chests through its ritual. Other required POIs award a
          // personal chest at their own victory, exactly once.
          const coLocated=linked.some(seal=>seal.zone===encounter.zone&&distance(seal,encounter)<1);
          if(!coLocated&&sealChests(run,encounter.zone,{...encounter,id:'area:'+encounter.id},false))
            say(run,'A personal reward chest awaits each hero at '+encounter.name+'.');
        }else if(!SEAL_GUARDIANS[encounter.id]&&run.random()<gearChance.clear)dropItem(run,encounter.zone,encounter.x,encounter.y,encounter.waves.length>2?1:0);
        say(run,encounter.name+' cleared.');
      }
      continue;
    }
    // Only ordinary packs get a short rolling transition; gated/guardian battles retain their clear timing.
    if(!state.next)state.next=run.time+(overlap?.35:(run.progress.sealSites.some(s=>s.guard===encounter.id)?1.25:1.75));
    if(state.next<=run.time&&living(run,encounter.zone).some(p=>distance(p,encounter)<=encounter.radius+16&&sameRoom(p,encounter.id))){
      state.next=0;
      spawnWave(run,encounter,state);
    }
  }
}
function nearest(origin,entities){return entities.reduce((best,entity)=>!best||distance(origin,entity)<distance(origin,best)?entity:best,null);}
function addHazard(run,e,target,r,delay,damage,style){
  run.hazards.push({id:uid(run),owner:e.id,zone:e.zone,x:target.x,y:target.y,r,hit:run.time+delay,damage:Math.round(damage*(e.enemyScaling?.damageMultiplier??1)),color:e.guardian?.color??'#f49569',style,enemyKind:e.kind,damageType:hostileDamageProfile(e,{style,damageForm:'Area',hazard:true})});
}
// Reserve materialization sites at windup, and never silently relocate them
// onto a hero who dodged the warning. Minions join the boss's encounter.
function planSummons(run,e){
  const allies=living(run,e.zone),group=Math.max(1,allies.length);
  const cap=8+group*2;
  const alive=run.enemies.filter(a=>a.encounter===e.encounter&&a.hp>0&&a.kind!=='boss').length;
  const count=Math.min(cap-alive,2+e.phase+group);
  if(count<=0)return [];
  const pool=e.zone==='salt'?['crab','medusa','drowned','skater','siren']:['wolf','husk','wisp','spider','bat'];
  return formation(run,{x:e.x,y:e.y,zone:e.zone,id:e.encounter},count,e.castDir,allies,2.5)
    .map((q,i)=>({...q,kind:pool[(i+e.phase-1)%pool.length]}));
}
function releaseSummons(run,e){
  const group=Math.max(1,living(run,e.zone).length);
  for(const [index,q] of e.cast.summons.entries()){
    spawnEnemy(run,e.zone,q.kind,q.x,q.y,group,e.encounter,'call-'+e.phase+'-'+e.pattern+'-'+index);
  }
  e.pattern++;
}
function markRoots(run,e,q,r,delay,damage,trail){
  if(!sameRoom({zone:e.zone,y:q.y},e.encounter)||!passable(e.zone,q.x,q.y,run.progress,.05))return;
  addHazard(run,e,q,r,delay,morcantDamage(e,damage),'roots');
  Object.assign(run.hazards.at(-1),{color:trail?'#ffb455':'#ff8878',marked:run.time,...trail});
}
// The host schedules the next warning after the previous tell, eruption
// and attack animation. Extra players never shorten the readable gap.
const bossBreather=e=>e.phase===3?.36:e.phase===2?.44:.52;
function finishBossCast(run,e){
  const cast=e.cast;
  const duration=e.zone==='temple'&&cast?morcantReadDuration(cast):
    Math.max(.78,cast?.hold??0,cast?.linger??0);
  let end=Math.max(e.recoveryUntil,run.time+duration);
  // Includes rings, delayed aftershocks, brine pools and fissures. The
  // ground impact sprites finish within .62 seconds of their damage tick.
  for(const h of run.hazards)if(h.owner===e.id&&!h.ally)end=Math.max(end,h.hit+.62);
  e.next=Math.max(e.next,end+bossBreather(e));
}
function huntWithVines(run,e){
  const hunt=e.hunt;
  if(!hunt||run.time<hunt.next)return;
  const delay=.86-.07*e.phase;
  for(const p of enemyTargets(run,e.zone)){
    if(!sameRoom(p,e.encounter))continue;
    const prev=hunt.track.find(q=>q.id===p.id);
    // Sample once per pulse. Each new root stays locked for the whole tell.
    const q={id:p.id,x:p.x,y:p.y};
    const segment=prev&&distance(prev,q)<8?prev:q;
    markRoots(run,e,q,1.60+.12*e.phase,delay,49+3*e.phase,{vineX:segment.x,vineY:segment.y});
    if(prev)Object.assign(prev,q);else hunt.track.push(q);
  }
  hunt.next=run.time+.49-.04*e.phase;
  if(--hunt.left<=0){
    e.hunt=null;
    // Vines are sampled throughout the cast, including the last pulse.
    e.next=Math.max(e.next,run.time+delay+.62+bossBreather(e));
  }
}
function clearMorcantAttacks(run,e){
  e.hunt=null;
  e.floorImpact=null;
  run.shots=run.shots.filter(s=>s.owner!==e.id||!s.hostile);
  run.hazards=run.hazards.filter(h=>h.owner!==e.id||h.ally);
}
function advanceMorcantPhase(run,e){
  afflict.clear(e);
  e.phase=(e.phase??1)+1;
  e.hp=e.maxHp;
  e.transitionStart=run.time;e.transitionUntil=run.time+2.35;
  Object.assign(e,{pattern:0,cast:null,rush:null,castUntil:0,castStart:0,recoveryUntil:e.transitionUntil,next:e.transitionUntil+.30,stun:0,slow:0,rooted:0,frozen:0,attackAt:-10});
  clearMorcantAttacks(run,e);
  effect(run,e.zone,'bossShift',e.x,e.y,{phase:e.phase,color:e.phase===2?'#bfa0fa':'#ffac70',r:6});
  if(e.zone==='salt')say(run,e.phase===2?'Phase II • The Undertow pulls the drowned from the deep.':'Phase III • The Black Tide rises. Find the gaps in the waves.');
  else say(run,e.phase===2?'Phase II: The Unfettered · Morcant restores his full health.':'Phase III: Last Dark · Morcant restores his full health.');
  const group=Math.max(1,living(run,e.zone).length);
  for(let i=0;i<(e.phase===2?2:3);i++){
    const a=i*2.4+e.phase*.4;
    const x=e.x+Math.cos(a)*7,y=e.y+Math.sin(a)*5;
    if(passable(e.zone,x,y,run.progress,.3))spawnEnemy(run,e.zone,e.zone==='salt'?(i%2?'crab':'medusa'):(i%2?'husk':'wisp'),x,y,group,e.encounter,e.phase*10+i);
  }
}
function prepareMorcant(run,e){
  e.cast=planCast(e);
  const cast=e.cast,damage=ENEMIES.boss.damage;
  // Lock the ground patterns at cast start, visibly marking danger before impact.
  const mark=(p,r,delay,n,style,color)=>{
    if(!passable(e.zone,p.x,p.y,run.progress,.05)||!sameRoom({zone:e.zone,y:p.y},e.encounter))return;
    addHazard(run,e,p,r,cast.wind+delay,morcantDamage(e,n),style);
    Object.assign(run.hazards.at(-1),{color,marked:run.time});
  };
  const around=(a,r)=>({x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r});
  const allies=enemyTargets(run,e.zone).filter(p=>sameRoom(p,e.encounter));
  if(['roots','fissure','starfall'].includes(cast.mode)){
    const start=run.random()*Math.PI*2;
    for(let i=0;i<6+e.phase*3;i++){
      const spot=around(start+i*2.39996,3.5+run.random()*10);
      markRoots(run,e,spot,1.45+run.random()*.55,cast.wind+.1+(i%3)*.29,damage+6);
    }
    cast.vines=true;
  }
  if(['rush','riftRush','darkRush'].includes(cast.mode)){
    const dir=e.castDir,speed=[14,16,18][e.phase-1],width=[1.03,1.14,1.27][e.phase-1];
    const lengthLimit=[9,11,13][e.phase-1];let length=0;
    for(let d=.2;d<=lengthLimit;d+=.2){const q=around(dir,d);if(!passable(e.zone,q.x,q.y,run.progress,.65)||!sameRoom({zone:e.zone,y:q.y},e.encounter))break;length=d;}
    cast.charge={x:e.x,y:e.y,dir,speed,width,length,damage:morcantDamage(e,damage+e.phase*4)};
    if(cast.mode==='riftRush')for(let d=2;d<=length;d+=2.25)mark(around(dir,d),1.37,d/speed+.75,damage,'roots','#bc91fe');
    if(cast.mode==='darkRush')mark(around(dir,length),3.15,length/speed+.53,damage+16,'slam','#ff8f6c');
  }else if(cast.mode==='roots'){
    for(const ally of allies)mark(ally,2.44,.15,damage+6,'roots','#e890bb');
  }else if(cast.mode==='slam'){
    mark(e,5.5,.12,damage+16,'slam','#f49569');
    for(let i=0;i<10;i++)if(i!==2&&i!==7)mark(around(cast.axis+i*Math.PI/5,8.1),2,.6,damage,'roots','#ee9957');
  }else if(cast.mode==='fissure'){
    for(let i=1;i<=6;i++)mark(around(e.castDir,i*2),1.35,.12+i*.16,damage,'roots','#c991ff');
    for(const s of [-1,1])for(let i=2;i<=4;i++)mark(around(e.castDir+s*.8,i*2),1.18,.48+i*.17,damage,'roots','#c991ff');
  }else if(cast.mode==='ring'){
    for(let i=0;i<10;i++)if(i!==2&&i!==7)mark(around(cast.axis+i*Math.PI/5,6.4),1.65,.24,damage+8,'slam','#aeadff');
  }else if(cast.mode==='starfall'){
    for(const ally of allies){
      mark(ally,2.25,.10,damage+12,'slam','#f6ca87');
      const a=angle(e,ally)+Math.PI/2;
      for(const s of [-1,1])mark({x:ally.x+Math.cos(a)*s*3.4,y:ally.y+Math.sin(a)*s*3.4},1.55,.68,damage,'slam','#ffc67a');
    }
  }else if(cast.mode==='collapse'){
    mark(e,2.8,.10,damage+16,'slam','#ff8269');
    for(let i=0;i<8;i++)if(i!==1&&i!==5)mark(around(cast.axis+i*Math.PI/4,5.3),1.7,.55,damage+8,'slam','#ff9871');
    for(let i=0;i<12;i++)if(i!==3&&i!==9)mark(around(cast.axis+i*Math.PI/6,9.1),1.65,1.05,damage,'slam','#ffd08b');
  }
}
// A single bundle per ranger. A second hit refreshes the barbs until
// the foe commits an attack, including a boss or a ranged caster.
function lodgeBarbs(run,e,owner,rank){
  if(!rank||e.hp<=0||e.summonUntil>run.time||e.transitionUntil>run.time)return;
  (e.barbs??=new Map()).set(owner.id,{until:run.time+6,damage:rank*12});
}
function enemyAttack(run,e,p,def){
  if(e.barbs){
    const pending=e.barbs;delete e.barbs;
    for(const [id,barbs] of pending){
      const ranger=run.players.get(id);
      if(barbs.until<=run.time||!ranger?.connected||ranger.zone!==e.zone)continue;
      effect(run,e.zone,'burst',e.x,e.y,{r:1.15,color:'#a5ff65',attack:'ranger:barbs'});
      enemyDamage(run,e,barbs.damage,ranger,0,null,{damageAction:"barbs",damageSchool:"Physical",damageDelivery:"Ranged",damageForm:"Contact"});
      if(e.hp<=0||e.transitionUntil>run.time)return;
    }
  }
  effect(run,e.zone,'enemyStrike',e.x,e.y,{r:def.range,direction:e.castDir,color:e.guardian?.color??def.color,attack:e.kind+':enemy',enemyKind:e.kind,phase:e.phase,variant:e.guardian?e.encounter:e.cast?.mode??e.kind,
    ...(e.guardian&&e.encounter==='court'?{waves:e.pattern%2?2:1,spacing:.58}:e.cast?.waves!=null?{waves:e.cast.waves,spacing:e.cast.spacing}:{}),
    ...(e.cast?.charge?.speed?{rushDuration:e.cast.charge.length/e.cast.charge.speed}:{}),
    ...(isAsh(e.zone)?{extraTail:e.kind==='salamander'&&e.cast?.marks?.length>1}:{})});
  if(e.kind==='boss'&&e.cast?.field&&run.progress.arena){
    // A rush or target change can remove the cast before the eruption ends.
    e.floorImpact={field:e.cast.field,at:run.time};
    // Resolve the marked floor before the attack volley. A brief grace
    // interval prevents simultaneous hits from the floor and the first shot.
    for(const hero of enemyTargets(run,e.zone)){
      const safe=floorSafe(e.cast.field,run.progress.arena,hero);
      if(!safe)playerDamage(run,hero,Math.round(hero.maxHp*(.35+.08*e.phase)),e,{floor:true,damageForm:"Area"});
      hero.statuses.arenaWard=run.time+(safe?.46:.25);
    }
  }
  if(e.cast?.summons)return releaseSummons(run,e);
  if(def.regional)return attackRegion(run,e,def,{projectile,playerDamage,enemyTargets,unobstructedHit,effect});
  if(isAsh(e.zone))return attackAsh(run,e,def,{projectile,morcantDamage,addHazard});
  if(isCoast(e.zone))return attackCoast(run,e,def,{projectile,morcantDamage,addHazard});
  if(e.kind==='boss'){
    e.pattern++;
    const cast=e.cast;
    if(cast.vines){
      e.hunt={left:3+e.phase,next:run.time+.12,track:[]};
    }
    if(cast.charge){e.rush={...cast.charge,traveled:0,hits:[]};e.facing=e.castDir;return;}
    for(let wave=0;wave<cast.waves;wave++){
      for(const a of directionsFor(cast,wave)){
        projectile(run,e,a,21,cast.speed,morcantDamage(e,Math.round(def.damage*.5*.67)*2),{
          hostile:true,color:wave%2?'#ff9554':'#dcfc83',r:.32,launch:run.time+wave*cast.spacing
        });
      }
    }
    // Ground hazards were placed and telegraphed at cast start.
    return;
  }
  if(e.guardian){
    e.pattern++;
    if(e.encounter==='pyre'||e.encounter==='hollow'){
      const echo=e.encounter==='hollow';
      for(let wave=0;wave<2;wave++){
        for(let i=-2;i<=2;i++){
          const dir=e.castDir+i*(echo ? .36 : .24)+(wave ? .14 : 0);
          projectile(run,e,dir,14,echo?8.6:6.8,19,{hostile:true,color:e.guardian.color,r:.33,launch:run.time+wave*.48,volley:e.id+'-'+e.pattern+'-'+wave});
        }
      }
      if(!echo)for(const ally of enemyTargets(run,e.zone))if(distance(e,ally)<12)addHazard(run,e,ally,1.85,1.28,24,'slam');
    }else if(e.encounter==='thicket'||e.encounter==='vault'){
      const ice=e.encounter==='vault';
      for(let i=-2;i<=2;i++){
        const a=e.castDir+i*.57,dist=ice?4.3:3.2;
        addHazard(run,e,{x:e.x+Math.cos(a)*dist,y:e.y+Math.sin(a)*dist},ice?1.45:1.22,.85+Math.abs(i)*.19,20,'roots');
      }
      if(ice)addHazard(run,e,e,2.45,1.32,23,'slam');
    }else if(e.encounter==='court'){
      for(let w=0;w<(e.pattern%2?1:2);w++)for(let i=0;i<11;i++)projectile(run,e,(i+w*.5)/11*Math.PI*2+e.pattern*.19,12,7.1,20,{hostile:true,color:e.guardian.color,r:.37,launch:run.time+w*.58,volley:e.id+'-'+e.pattern+'-'+w});
    }else if(e.encounter==='heart'){
      for(const ally of enemyTargets(run,e.zone)){
        addHazard(run,e,ally,2.1,1,23,'roots');
        if(e.pattern%2===0)for(const sign of [-1,1])addHazard(run,e,{x:ally.x+sign*2.1,y:ally.y-sign*2.1},1.8,1.4,23,'roots');
      }
    }else{
      for(let i=1;i<=4;i++){
        const d=i*1.68;
        const mark={x:e.x+Math.cos(e.castDir)*d,y:e.y+Math.sin(e.castDir)*d};
        addHazard(run,e,mark,1.45,.44+i*.15,24,'slam');
        if(i===3&&e.pattern%2===0)for(const s of [-1,1])addHazard(run,e,{x:mark.x+s*Math.sin(e.castDir)*2.8,y:mark.y-s*Math.cos(e.castDir)*2.8},1.42,1.27,22,'slam');
      }
    }
    return;
  }
  e.pattern++;
  const ahead=d=>({x:e.x+Math.cos(e.castDir)*d,y:e.y+Math.sin(e.castDir)*d});
  if(e.lunge){
    const dist=e.lunge;
    for(const ally of enemyTargets(run,e.zone)){
      const along=clamp((ally.x-e.x)*Math.cos(e.castDir)+(ally.y-e.y)*Math.sin(e.castDir),0,dist);
      if(distance(ally,ahead(along))<.78)playerDamage(run,ally,Math.round((def.damage+3)*(e.enemyScaling?.damageMultiplier??1)),e);
    }
    Object.assign(e,ahead(dist));e.lunge=0;
  }else if(e.kind==='wisp'||e.kind==='spider'){
    for(const a of e.fan)projectile(run,e,a,11,e.kind==='wisp'?8.5:10,def.damage,{hostile:true,color:def.color,r:.35,volley:e.id+'-'+e.pattern});
    if(e.kind==='spider')addHazard(run,e,ahead(e.aimDistance),1.5,.82,12,'roots');
  }else if(e.kind==='brute'){
    addHazard(run,e,ahead(1.3),2.1,.37,def.damage,'slam');
    addHazard(run,e,ahead(4.5),1.85,.86,def.damage-4,'slam');
  }else{
    if(e.kind==='husk'&&e.pattern%2===0)addHazard(run,e,ahead(1.8),1.65,.77,13,'roots');
    if(e.kind==='knight')addHazard(run,e,ahead(1.15),2.4,.67,18,'slam');
    for(const ally of enemyTargets(run,e.zone))if(distance(e,ally)<def.range+.4&&Math.abs(deltaAngle(e.castDir,angle(e,ally)))<1.15)playerDamage(run,ally,Math.round(def.damage*(e.enemyScaling?.damageMultiplier??1)),e);
  }
}
function stepMorcantRush(run,e,dt){
  const rush=e.rush,remaining=Math.max(0,rush.length-rush.traveled),travel=Math.min(remaining,dt*rush.speed);
  const steps=Math.max(1,Math.ceil(travel/.18));let blocked=false;
  for(let i=0;i<steps;i++){
    const d=rush.traveled+travel/steps,x=rush.x+Math.cos(rush.dir)*d,y=rush.y+Math.sin(rush.dir)*d;
    if(!passable(e.zone,x,y,run.progress,.65)||!sameRoom({zone:e.zone,y},e.encounter)){blocked=true;break;}
    e.x=x;e.y=y;rush.traveled=d;
    for(const p of enemyTargets(run,e.zone))if(!rush.hits.includes(p.id)&&distance(e,p)<rush.width+.22){
      rush.hits.push(p.id);
      if(!(p.statuses.thorn>run.time)){
        const evading=p.statuses.evade>run.time;playerDamage(run,p,rush.damage,e,{rush:true,damageForm:"Contact"});if(!evading)p.statuses.thorn=run.time+.34;
      }
    }
  }
  if(blocked||rush.traveled>=rush.length-.001){
    e.rush=null;e.recoveryUntil=run.time+ENEMY_RECOVERY.boss;e.next=Math.max(e.next,e.recoveryUntil+bossBreather(e));
  }
}
// A seal fight has its own fixed wave budget. Keep nearby ambient spawns
// out while that fight is occupied, including the brief altar/reward ritual
// after its last wave. Retire a cleared bubble once everyone leaves.
const SEAL_BUBBLE_EXIT_PADDING=5,SEAL_SPAWN_BUFFER=22;
function inSealBubble(hero,bubble,padding=0){
  return hero.zone===bubble.zone&&distance(hero,bubble)<=bubble.radius+padding;
}
function updateSealSpawnBubbles(run){
  const bubbles=run.sealSpawnBubbles??=new Map(),retiredRituals=run.retiredSealRituals??=new Set();
  const heroes=[...run.players.values()].filter(p=>p.connected&&!p.down);
  const active=new Set(run.progress.activeSeals??[]),seals=(run.progress.sealSites??[]).filter(s=>active.has(s.id));
  // Keep unrelated patrols and reinforcements out of every active POI, including its wave breaks.
  const candidates=new Map();
  for(const encounter of run.fights){
    const state=run.encounters[encounter.id],key='fight:'+encounter.id;
    if(!state?.active||state.done||bossRoom(encounter.id))continue;
    candidates.set(key,{id:key,zone:encounter.zone,x:encounter.x,y:encounter.y,radius:encounter.radius,encounter:encounter.id});
  }
  // Underroot may place the seal away from both prerequisite POIs. Give the
  // actual ready ritual a small local bubble, not blanket protection of the cave.
  for(const seal of seals){
    const key='ritual:'+seal.id;
    if(run.progress.seals[seal.id]||retiredRituals.has(key)||missingPOIs(run,seal).length)continue;
    if(run.fights.some(e=>poiRequirements(seal).includes(e.id)&&e.zone===seal.zone&&distance(e,seal)<1))continue;
    candidates.set(key,{id:key,zone:seal.zone,x:seal.x,y:seal.y,radius:7,ritual:true});
  }
  for(const [key,bubble] of bubbles){
    if(!heroes.some(p=>inSealBubble(p,bubble,SEAL_BUBBLE_EXIT_PADDING))){
      bubbles.delete(key);if(bubble.ritual)retiredRituals.add(key);
    }
  }
  for(const [key,bubble] of candidates){
    if(!bubbles.has(key)&&heroes.some(p=>inSealBubble(p,bubble)))bubbles.set(key,bubble);
  }
}
function insideOccupiedSeal(run,p){for(const bubble of run.sealSpawnBubbles?.values()??[])if(inSealBubble(p,bubble,SEAL_BUBBLE_EXIT_PADDING))return true;return false;}
function protectedSealSpawn(run,zone,point){for(const bubble of run.sealSpawnBubbles?.values()??[])if(inSealBubble({...point,zone},bubble,SEAL_SPAWN_BUFFER))return true;return false;}
function updateRoaming(run){
  if(!run.roamSites?.length)return;
  const groups=Object.create(null),exploring=Object.create(null),occupants=Object.create(null);
  const delay=patrolRespawnDelay(run.chapterClock,run.time,enemyLevelScaling(run).averageLevel);
  for(const site of run.roamSites){
    const zone=site.zone??'forest',allPlayers=groups[zone]??=enemyTargets(run,zone);
    const allOccupants=occupants[zone]??=[...run.players.values()].filter(p=>p.connected&&p.zone===zone);
    if(!allPlayers.length||templeZone(zone))continue;
    // Most side trails lie outside the active camera area. Check range
    // before doing any collision probes, and skip already occupied sites.
    const players=exploring[zone]??=allPlayers.filter(p=>!insideOccupiedSeal(run,p));
    const radius=site.activateRadius??ROAM_ACTIVATE_RADIUS;
    if(!players.some(p=>(p.x-site.x)**2+(p.y-site.y)**2<radius*radius))continue;
    if(!site.members.some(m=>!m.spawned||m.defeated&&m.defeatedAt!=null&&run.time-m.defeatedAt>=delay))continue;
    if(!players.some(p=>distance(p,site)<radius&&roamLineClear(zone,p,site,run.progress)))continue;
    for(const [index,member] of site.members.entries()){
      const respawn=member.defeated&&member.defeatedAt!=null&&run.time-member.defeatedAt>=delay;
      if(!respawn&&(member.spawned||member.defeated))continue;
      // Keep the previous corpse slot until the wave is due AND its point is
      // free, rather than spawning directly on a hero or existing living enemy.
      if(!canAdmitEnemy(run,zone,member))continue;
      if(protectedSealSpawn(run,zone,member)||!players.some(p=>distance(p,member)<ROAM_ACTIVATE_RADIUS&&roamLineClear(zone,p,member,run.progress))||allOccupants.some(p=>distance(p,member)<2.4)||run.enemies.some(e=>e.hp>0&&e.zone===zone&&distance(e,member)<1.4)||!passable(zone,member.x,member.y,run.progress,.5))continue;
      if(ordinarySpawnBudget(run)<=0)continue;
      const generation=member.generation+(respawn?1:0);
      if(member.scatterGeneration!==generation){
        const random=seeded(scatterSeed(run,'roam'+site.id,generation,index));
        member.scatterGeneration=generation;
        member.scatterAt=run.time+(index===0?0:.17+random()*.3);
      }
      if(run.time+1e-9<member.scatterAt)continue;
      if(respawn){member.generation++;member.defeated=false;member.defeatedAt=null;}
      delete member.scatterAt;delete member.scatterGeneration;
      member.spawned=true;spendOrdinarySpawn(run);
      const group=Math.max(1,Math.ceil(players.length*.65));
      const e=spawnEnemy(run,zone,member.kind,member.x,member.y,group,'roam:'+site.id,index);
      e.roamSite=site.id;e.roamMember=index;e.roamGeneration=member.generation;
      // A periodic generation earns XP once; retrying the same generation
      // retains its identity and cannot issue a duplicate reward.
      e.rewardKey=['roam',site.id,index,member.generation].join('/');
    }
  }
}
// Escalating reinforcement waves use ordinary summon/attack/recovery animations.
export function hordePressure(run,clusterSize){
  const party=clamp([...run.players.values()].filter(p=>p.connected).length,1,6);
  const group=clamp(clusterSize??party,1,party);
  const elapsed=Math.max(0,run.time-run.chapterClock.start);
  const level=enemyLevelScaling(run).averageLevel;
  const broken=Object.values(run.progress.seals??{}).filter(Boolean).length;
  const fraction=broken/Math.max(1,run.progress.activeSeals.length);
  // Reinforcements grow gradually. Never compound a multiplier for every seal.
  const pressure=clamp((Math.max(elapsed/1800,(level-1)/40)*.65+fraction*.55)*difficultyFor(run.difficulty).pressure,0,1);
  return {pressure,broken,interval:Math.round((2-.75*pressure)*100)/100,
    batch:2+Math.round(2*pressure)+group-1,
    localCap:6+Math.round(4*pressure)+3*(group-1),globalCap:PACK_PER_HERO*party};
}
function updateHordes(run){
  if(run.chapterClock.bossReachedAt!==null||run.completed||run.wipe)return;
  if(run.time<run.hordeNext||ordinarySpawnBudget(run)<=0)return;
  const pressure=hordePressure(run),solo=run.partySize===1,slices=3;
  run.hordeNext=run.time+pressure.interval/slices;
  const occupants=[...run.players.values()].filter(p=>p.connected),heroes=occupants.filter(p=>!p.down);
  // Keep the original cleanup rate; tiny spawn pulses must not triple this scan.
  if(run.time>=(run.hordePruneAt??0)){
    run.hordePruneAt=run.time+pressure.interval;
    run.enemies=run.enemies.filter(e=>!e.horde||heroes.some(p=>p.zone===e.zone&&distance(e,p)<(solo?25:58)));
  }
  const credits=run.hordeScatterCredits??=new Map(),mixCredits=run.hordeScatterMixCredits??=new Map();
  let count=run.enemies.filter(e=>e.horde&&e.hp>0).length;
  if(count>=pressure.globalCap)return;
  const kinds=PATROL_POOLS;
  const served=[];let spawned=0;
  for(const p of heroes){
    if(cardShield(run,p)||insideOccupiedSeal(run,p))continue;
    if(count>=pressure.globalCap||ordinarySpawnBudget(run)<=0)break;
    if(!kinds[p.zone]||templeZone(p.zone)||roamSafe(p,0,p.zone)||(run.progress.shopSites??[]).some(f=>f.zone===p.zone&&distance(f,p)<13)||run.progress.campfireSites.some(f=>f.zone===p.zone&&distance(f,p)<12)||served.some(q=>q.zone===p.zone&&distance(p,q)<16))continue;
    served.push(p);
    if(!canAdmitEnemy(run,p.zone,p))continue;
    const clusterSize=heroes.filter(h=>h.zone===p.zone&&!cardShield(run,h)&&!insideOccupiedSeal(run,h)&&distance(h,p)<23).length;
    const localPressure=hordePressure(run,clusterSize);
    let nearby=run.enemies.filter(e=>e.hp>0&&e.zone===p.zone&&distance(e,p)<23).length;
    // Fractional credits preserve the old density/average spawn rate for each
    // nearby party cluster while distributing the old burst into three pulses.
    const key=p.id,credit=(credits.get(key)??0)+localPressure.batch/slices;
    const allotment=Math.floor(credit+1e-8);credits.set(key,Math.max(0,credit-allotment));
    const mixCredit=Math.min(1,(mixCredits.get(key)??0)+1/slices);mixCredits.set(key,mixCredit);
    const batch=Math.min(allotment,localPressure.localCap-nearby,pressure.globalCap-count,ordinarySpawnBudget(run));
    if(batch<=0)continue;
    // hordeEnemy's role is determined by serial, independently of its
    // species roll. Forecast those slots without consuming spawn RNG.
    const start=run.hordeSerial;
    const line=Array.from({length:batch},(_,i)=>hordeEnemy(p.zone,start+i,run.seed,0));
    // The region-specific replacement chance is still once per original interval.
    if(mixCredit>=1-1e-8){mixCredits.set(key,0);mixRegionalPack(line,p,run.regionRandom);}
    for(let i=0;i<batch&&nearby<localPressure.localCap&&count<pressure.globalCap&&ordinarySpawnBudget(run)>0;i++){
      let spot=null;
      for(let j=0;j<28;j++){
        // Seed the first attempts across the party's path, then try all sides.
        const moving=solo&&j<6&&i<2&&Math.hypot(p.input.x,p.input.y)>.2;
        const a=moving?Math.atan2(p.input.y,p.input.x)+(i?1:-1)*(.18+run.random()*.65):run.random()*Math.PI*2;
        const r=solo?8.5+run.random()*4.5:10+run.random()*5,q={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r};
        if(!canAdmitEnemy(run,p.zone,q))continue;
        if(protectedSealSpawn(run,p.zone,q)||!passable(p.zone,q.x,q.y,run.progress,.55)||!roamSameRoom(p.zone,p,q)||!roamLineClear(p.zone,p,q,run.progress)||roamSafe(q,0,p.zone)||run.progress.campfireSites.some(f=>f.zone===p.zone&&distance(f,q)<10)||(run.progress.shopSites??[]).some(f=>f.zone===p.zone&&distance(f,q)<12)||occupants.some(h=>h.zone===p.zone&&distance(h,q)<7)||run.enemies.some(e=>e.hp>0&&e.zone===p.zone&&distance(e,q)<1.4))continue;
        spot=q;break;
      }
      if(!spot)continue;
      const original=hordeEnemy(p.zone,run.hordeSerial,run.seed,run.random());
      const planned=line[run.hordeSerial-start];
      const kind=ENEMIES[planned]?.regional?planned:original;
      const e=spawnEnemy(run,p.zone,kind,spot.x,spot.y,1+.12*(clusterSize-1),'horde',run.hordeSerial++);
      e.horde=true;e.rewardKey='horde/'+run.hordeSerial;count++;nearby++;spawned++;spendOrdinarySpawn(run);
    }
  }
  // No accumulated backlog for separated/disconnected groups or blocked terrain.
  for(const key of credits.keys())if(!heroes.some(p=>p.id===key)){credits.delete(key);mixCredits.delete(key);}
}
function roamPatrol(run,e,dt){
  const home={x:e.homeX,y:e.homeY},a=run.time*.59+e.id*2.399;
  const point=distance(e,home)>6?home:{x:home.x+Math.cos(a)*4.1,y:home.y+Math.sin(a)*4.1};
  const d=distance(e,point);if(d<.3)return;
  const dir=angle(e,point),step=Math.min(d,ENEMIES[e.kind].speed*enemyPatrolScale(e.tier,!!e.guardian||e.kind==='boss')*dt*.46);
  e.facing=dir;move(run,e,Math.cos(dir)*step,Math.sin(dir)*step);
}
// Ordinary pursuit uses the current target's class speed. Temporary speed
// boosts keep their full advantage. Rolls, lunges and charges are attacks.
export function pursuitRatio(run){
  const rank=Math.max(0,enemyLevelScaling(run).averageLevel-1);
  const minutes=Math.max(0,run.time-run.chapterClock.start)/60;
  const harder=(difficultyFor(run.difficulty).pressure-1)*.04+.008*(run.cycle-1);
  return Math.min(.96,.90+harder+Math.max(rank*.002,minutes*.003));
}
function updateEnemies(run,dt){
  const pace=pursuitRatio(run);
  const speedFor=new Map();
  for(const p of run.players.values()){
    const base=CLASSES[p.classId].speed;
    // Charging a weapon temporarily restricts the hero's stride.
    const stride=p.chargeStartedAt==null?1:.62*upgradeStats(p,run.time).movement*(p.statuses.rage>run.time?1.2:1);
    speedFor.set(p.id,base*pace*Math.min(1,stride));
  }
  for(const e of run.enemies){
    if(e.hp<=0||e.summonUntil>run.time||e.kind==='boss'&&e.transitionUntil>run.time)continue;
    if(e.floorImpact&&run.time-e.floorImpact.at>1)e.floorImpact=null;
    if(e.targetId&&cardShield(run,run.players.get(e.targetId))){e.targetId=null;e.cast=null;e.castUntil=0;e.lunge=0;e.rush=null;e.recoveryUntil=run.time+.35;e.next=e.kind==='boss'?Math.max(e.next,e.recoveryUntil+bossBreather(e)):e.recoveryUntil+.12;}
    if(e.hunt)huntWithVines(run,e);
    if(e.kind==='boss'&&e.rush){stepMorcantRush(run,e,dt);continue;}
    if(afflict.disabled(e,run.time)){
      // A disabled enemy must not finish a stale tell on its first free tick.
      if(e.kind!=='boss'&&e.castUntil){e.cast=null;e.castUntil=0;e.lunge=0;e.fan=null;e.next=run.time+.18;}
      e.followThrough=null;
      continue;
    }
    if(e.stun>run.time){e.followThrough=null;continue;}
    const immobile=e.rooted>run.time||afflict.mobility(e,run.time)===0;
    if(e.followThrough){
      if(immobile)e.followThrough=null;
      else stepRegionDash(run,e,{passable,sameRoom,roamSameRoom});
    }
    const def=ENEMIES[e.kind],realTarget=nearest(e,enemyTargets(run,e.zone).filter(p=>(e.roamSite!=null||e.horde)?roamSameRoom(e.zone,p,{x:e.homeX,y:e.homeY}):sameRoom(p,e.encounter)));
    const target=realTarget&&(abilityDecoyTarget(run,e,realTarget,cardEngine)??realTarget);
    if(!target){e.hunt=null;e.castUntil=0;e.cast=null;e.lunge=0;e.targetId=null;continue;}
    e.targetId=target.id;
    const d=distance(e,target);
    const detouring=followingRoute(e,target),chaseRange=detouring?31:22;
    if((e.roamSite!=null||e.horde)&&(roamSafe(target,-8,e.zone)||(run.progress.shopSites??[]).some(f=>f.zone===e.zone&&distance(f,target)<11)||run.progress.campfireSites.some(f=>f.zone===e.zone&&distance(f,target)<9)||(!e.horde&&distance(e,{x:e.homeX,y:e.homeY})>(detouring?37:28))||d>chaseRange)){
      e.castUntil=0;e.lunge=0;
      if(d<46&&e.recoveryUntil<=run.time)roamPatrol(run,e,dt);
      continue;
    }
    if(e.castUntil){
      if(e.castUntil<=run.time){
        enemyAttack(run,e,target,def);
        e.castUntil=0;
        e.attackAt=run.time;
        const recover=ENEMY_RECOVERY[e.kind]*(e.kind==='boss'?Math.max(.62,1-(e.phase-1)*.1-.035*((e.scaling?.partySize??1)-1)):1);
        const hold=isAsh(e.zone)?(e.cast?.hold??0):e.cast?.vines?1.95+e.phase*.16:e.zone==='temple'&&e.kind==='boss'&&e.cast?.waves?(e.cast.waves-1)*e.cast.spacing+.35:0;
        e.recoveryUntil=run.time+Math.max(recover,hold);
        e.next=e.recoveryUntil+.14+run.random()*.24;
        if(e.kind==='boss'&&e.hp>0&&!(e.transitionUntil>run.time))finishBossCast(run,e);
      }
      continue;
    }
    if(e.recoveryUntil>run.time)continue;
    if(def.regional&&e.cast)e.cast=null;
    if(e.kind==='boss'&&e.next<=run.time+.55){
      // Last launch times differ by spell and arrows can hit a wall early.
      // Never block on unrelated summoned enemies or player projectiles.
      if(e.hunt||run.shots.some(s=>s.hostile&&s.owner===e.id&&s.left>0))
        e.next=Math.max(e.next,run.time+bossBreather(e));
    }
    if(d>chaseRange&&e.kind!=='boss')continue;
    const direction=angle(e,target);
    e.facing=direction;
    const range=e.kind==='boss'?(e.zone==='temple'?17:11):e.guardian&&chapterOf(e.zone)===1?5.6:def.range;
    const dive=!immobile&&!e.guardian&&(e.kind==='wolf'||e.kind==='bat')&&d>2.35&&d<(e.kind==='bat'?4.8:4.2)&&e.pattern%2===0;
    const waypoint=e.kind==='boss'?null:landPursuit(run,e,target,d<range,sameRoom);
    if(waypoint===false)continue;
    if(!waypoint&&(d<range||dive||e.kind==='boss'&&run.progress.arena)&&e.next<=run.time){
      e.lunge=0;
      if(dive){
        // Lock the path at windup, stopping before walls or room boundaries.
        for(let i=.2;i<=d+.3;i+=.2){
          const x=e.x+i*Math.cos(direction),y=e.y+i*Math.sin(direction);
          if(!passable(e.zone,x,y,run.progress,.26)||!((e.roamSite!=null||e.horde)?roamSameRoom(e.zone,{x,y},{x:e.homeX,y:e.homeY}):sameRoom({zone:e.zone,y},e.encounter)))break;
          e.lunge=i;
        }
        if(e.lunge<d-.65){e.next=run.time+.24;continue;}
      }
      if(!e.guardian&&(e.kind==='wisp'||e.kind==='spider')){
        e.aimDistance=d;
        e.fan=(e.kind==='wisp'?[-.29,0,.29]:e.pattern%2?[-.18,.18]:[0]).map(offset=>direction+offset);
      }
      e.castDir=direction;
      e.castStart=run.time;
      if(def.regional)prepareRegion(run,e,target,def,{passable,sameRoom,roamSameRoom,immobile,unobstructedHit});
      else if(isAsh(e.zone))prepareAsh(run,e,target,{living,passable,addHazard,morcantDamage,sameRoom});
      else if(isCoast(e.zone))prepareCoast(run,e,target,{living,passable,addHazard,morcantDamage,sameRoom});
      else if(e.kind==='boss')prepareMorcant(run,e);
      if(e.cast?.mode==='summon'||e.cast?.mode==='brood'){
        e.cast.summons=planSummons(run,e);
        if(!e.cast.summons.length){
          // The pack is still alive. Skip the call instead of adding an empty turn.
          e.pattern++;e.cast=null;e.next=run.time+.1;continue;
        }
      }
      e.castUntil=run.time+(e.lunge ? .68 : (e.cast?.wind??def.wind));
      if(e.kind==='boss'&&run.progress.arena&&e.cast)e.cast.field=floorPattern(e);
      effect(run,e.zone,'enemyWindup',e.x,e.y,{enemyKind:e.kind,phase:e.phase,variant:e.cast?.mode,windup:e.castUntil-run.time});
      continue;
    }
    if(immobile)continue;
    let dx=0,dy=0;
    if(waypoint){
      e.facing=angle(e,waypoint);
      dx=Math.cos(e.facing);dy=Math.sin(e.facing);
    }else if(d>range*.81){
      dx=Math.cos(direction);dy=Math.sin(direction);
      // Flank a crowded approach instead of queuing behind the front rank.
      // Keep the steering direction stable between ticks and turn inward at contact.
      if(e.kind!=='boss'&&d>range+1&&d<11&&e.id%3!==0&&run.enemies.some(other=>
        other!==e&&other.zone===e.zone&&other.hp>0&&(other.x-e.x)**2+(other.y-e.y)**2<16)){
        const flank=(e.id%3===1?1:-1)*Math.min(.41,(d-range-1)*.14);
        const turn=direction+flank;
        dx=Math.cos(turn);dy=Math.sin(turn);
      }
    }else if(d<range*.5&&(def.ranged||e.kind==='wisp'||e.kind==='spider')){
      dx=-Math.cos(direction)*.72;dy=-Math.sin(direction)*.72;
    }
    for(const other of run.enemies){
      if(other===e||other.zone!==e.zone||other.hp<=0)continue;
      const ox=e.x-other.x,oy=e.y-other.y;
      if(Math.abs(ox)>=1.2||Math.abs(oy)>=1.2)continue;
      const gap=Math.sqrt(ox*ox+oy*oy);
      if(gap>.01&&gap<1.2){
        const push=(1.2-gap)/gap;
        dx+=ox*push;dy+=oy*push;
      }
    }
    // Normalize after separation so a dense pack cannot accelerate a unit.
    const speed=(speedFor.get(target.id)??0)*enemyPursuitScale(def,e.tier,!!e.guardian||e.kind==='boss')*dt*(e.slow>run.time?.42:1)/Math.max(1,Math.hypot(dx,dy));
    const prevX=e.x,prevY=e.y;
    move(run,e,dx*speed,dy*speed);
    if((dx||dy)&&prevX===e.x&&prevY===e.y){
      const sign=e.id%2?1:-1;
      move(run,e,-dy*speed*sign,dx*speed*sign);
    }
  }
}
// Each energy arrow can touch several overlapping enemies in a single
// simulation step. Piercing never consumes a rank of Ricochet or turns the bolt.
function pierceWithStarpiercer(run,owner,shot){
  const seen=shot.pierced??=new Set();
  for(const e of run.enemies){
    if(e.zone!==shot.zone||e.hp<=0||e.summonUntil>run.time||e.transitionUntil>run.time||seen.has(e.id))continue;
    if((e.x-shot.x)**2+(e.y-shot.y)**2>=(shot.r+(e.kind==='boss'?.9:.45))**2||!unobstructedHit(run,shot,e))continue;
    seen.add(e.id);
    enemyDamage(run,e,shot.damage,owner,0,null,{hitSource:shot.attack,weaponId:shot.weaponId,damageType:shot.damageType,damageForm:"Projectile",tint:shot.color,element:shot.element,multiHit:shot.multiHit});
    if(shot.quiver)lodgeBarbs(run,e,owner,shot.quiver);
    if(shot.energy!=='core'||!shot.bounces)continue;
    const targets=run.enemies.filter(q=>q.zone===shot.zone&&q.hp>0&&!seen.has(q.id)&&!(q.summonUntil>run.time)&&
      !(q.transitionUntil>run.time)&&distance(q,shot)<=7&&clearReach(run,shot,angle(shot,q),distance(q,shot))>=distance(q,shot));
    const next=nearest(shot,targets);
    if(next){
      const shard=projectile(run,owner,angle(shot,next),8,27,Math.round(shot.damage*shot.bounceRetention),{
        x:shot.x,y:shot.y,launch:run.time,attack:'ranger:shard',weaponId:shot.weaponId,r:.34,
        color:'#b6fff1',seeking:next.id,hitIds:[...seen],noMultishot:true
      });
      shard.bounces=shot.bounces-1;
      shot.bounces=0;
    }
  }
}
function updateShots(run,dt){
  updateTechniques(run);
  if(run.echoes.length)run.echoes=run.echoes.filter(({at,owner,target,damage,damageAction,damageWeapon,damageSchool})=>{
    if(!owner.connected||owner.down||owner.zone!==target.zone||target.hp<=0)return false;
    if(run.time<at)return true;
    enemyDamage(run,target,damage,owner,0,null,{damageAction:damageAction??"echo",damageWeapon,damageSchool,...(damageAction==="set"?{damageForm:"Area"}:{})});
    return false;
  });
  const targets=new Map();
  for(const shot of run.shots){
    if(shot.enemyKind==='boss'&&!run.enemies.some(e=>e.id===shot.owner&&e.hp>0&&!(e.transitionUntil>run.time))){shot.left=0;continue;}
    if(shot.launch>run.time||shot.energy&&!shot.released){
      if(shot.hostile)continue;
      const owner=run.players.get(shot.owner);
      if(!owner||owner.down||owner.zone!==shot.zone){shot.left=0;continue;}
      shot.x=owner.x;shot.y=owner.y;
      if(shot.lateral){
        const start=techniquePoint(run,owner,shot.direction+Math.sign(shot.lateral)*Math.PI/2,Math.abs(shot.lateral));
        shot.x=start.x;shot.y=start.y;
      }
      if(shot.energy==='core'){
        const fx=run.effects.find(f=>f.attack===shot.attack&&f.hero===owner.id&&f.at+f.draw===shot.launch);
        if(fx){fx.x=owner.x;fx.y=owner.y;}
      }
      if(shot.launch>run.time)continue;
      shot.released=true;
    }
    if(shot.seeking){
      const target=run.enemies.find(e=>e.id===shot.seeking&&e.hp>0);
      if(target)shot.direction+=clamp(deltaAngle(angle(shot,target),shot.direction),-dt*8,dt*8);
      else shot.seeking=null;
    }
    const travel=Math.min(shot.left,dt*shot.speed);
    const steps=Math.ceil(travel/.25);
    for(let i=0;i<steps;i++){
      shot.x+=Math.cos(shot.direction)*travel/steps;
      shot.y+=Math.sin(shot.direction)*travel/steps;
      if(!projectilePassable(shot.zone,shot.x,shot.y,run.progress)){shot.left=0;break;}
      const owner=run.players.get(shot.owner);
      if(shot.hostile){
        if(interceptAbilityShot(run,shot,cardEngine)){shot.left=0;break;}
        if(!targets.has(shot.zone))targets.set(shot.zone,enemyTargets(run,shot.zone));
        const hit=targets.get(shot.zone).find(p=>!p.down&&!(p.statuses.evade>run.time)&&(!shot.volley||!shot.hits?.includes(p.id))&&!(shot.enemyKind==='boss'&&p.statuses.thorn>run.time)&&distance(p,shot)<shot.r+.22&&unobstructedHit(run,shot,p));
        if(hit){
          // A spread covers more ground, but cannot triple-hit at point-blank range.
          if(shot.volley)for(const sibling of run.shots)if(sibling.volley===shot.volley)(sibling.hits??=[]).push(hit.id);
          playerDamage(run,hit,shot.damage,shot.owner,{element:shot.element,multiHit:shot.multiHit,enemyKind:shot.enemyKind,damageType:shot.damageType,damageForm:"Projectile"});if(shot.enemyKind==='boss')hit.statuses.thorn=run.time+.36;shot.left=0;break;}
      }else if(owner){
        breakContainers(run,owner,c=>(c.x-shot.x)**2+(c.y-shot.y)**2<(shot.r+.46)**2&&unobstructedHit(run,shot,c),0);
        if(shot.energy){pierceWithStarpiercer(run,owner,shot);continue;}
        const hit=run.enemies.find(e=>e.hp>0&&!(e.summonUntil>run.time)&&e.zone===shot.zone&&(!shot.seeking||e.id===shot.seeking)&&!(shot.hitIds??[]).includes(e.id)&&distance(e,shot)<shot.r+(e.kind==='boss'?.9:.45)&&unobstructedHit(run,shot,e));
        if(hit){
          if(shot.chargeKind&&owner.upgradeRanks?.['echo-fuse']&&!shot.echoFuse){
            shot.echoFuse=true;
            abilityEvent(run,owner,{type:'chargedImpact',enemy:hit,charge:shot.charge,direction:shot.direction},cardEngine);
          }
          if(shot.root)restrain(run,hit,shot.root,false,owner);
          if(shot.blast){
            attackEnemies(run,owner,e=>e.id===hit.id||distance(e,hit)<shot.blast&&unobstructedHit(run,hit,e),shot.damage,shot.slow,shot.cardId,{hitSource:shot.attack,weaponId:shot.weaponId,damageType:shot.damageType,damageForm:"Projectile",tint:shot.color,element:shot.element,multiHit:shot.multiHit});
            effect(run,shot.zone,'burst',hit.x,hit.y,{color:shot.color,r:shot.blast,weaponId:shot.weaponId,charge:shot.charge,chargeKind:'magic'});
          }else{
            enemyDamage(run,hit,shot.damage+chargedRuneBonus(run,owner,shot,hit),owner,shot.slow,shot.cardId,{hitSource:shot.attack,weaponId:shot.weaponId,damageType:shot.damageType,damageForm:"Projectile",tint:shot.color,element:shot.element,multiHit:shot.multiHit});
            // Hexer's normal staff shot has a modest secondary burst. It never
            // hits its primary twice, rolls a secondary crit, counts extra
            // on-hit procs, or repeats the splash on later ricochet impacts.
            if(shot.basicSplash&&!shot.splashUsed){
              shot.splashUsed=true;
              const secondary=Math.max(1,Math.round(shot.damage*HEXER_BASIC_SPLASH.secondaryDamage));
              for(const e of run.enemies){
                if(e===hit||e.id===hit.id||e.hp<=0||e.zone!==hit.zone||e.summonUntil>run.time)continue;
                const d=distance(hit,e);
                if(d>shot.basicSplash||clearReach(run,hit,angle(hit,e),d)<d)continue;
                enemyDamage(run,e,secondary,owner,0,null,{noCrit:true,noHitProc:true,hitSource:shot.attack,weaponId:shot.weaponId,damageType:shot.damageType,damageForm:"Projectile",tint:shot.color,element:shot.element,multiHit:shot.multiHit});
              }
              effect(run,hit.zone,'hexerSplash',hit.x,hit.y,{color:shot.color,r:shot.basicSplash,weaponId:shot.weaponId});
            }
          }
          if(shot.cardId)abilityProjectileHit(run,owner,shot,hit,cardEngine);
          (shot.hitIds??=[]).push(hit.id);
           if(shot.pierce>0){shot.pierce--;shot.seeking=null;continue;}
           if(shot.bounces>0){
             const candidates=run.enemies.filter(e=>e.zone===shot.zone&&e.hp>0&&!(e.summonUntil>run.time)&&!shot.hitIds.includes(e.id)&&distance(e,shot)<=7&&clearReach(run,shot,angle(shot,e),distance(shot,e))>=distance(shot,e));
             const next=nearest(shot,candidates);
             if(next){shot.bounces--;shot.damage=Math.max(1,Math.round(shot.damage*shot.bounceRetention));shot.direction=angle(shot,next);shot.seeking=next.id;shot.left=distance(shot,next)+1+travel;break;}
           }
           shot.left=0;break;
        }
      }
    }
    if(shot.energy)shot.flight=(shot.flight??0)+travel;
    shot.left-=travel;
  }
  run.shots=run.shots.filter(s=>s.left>0);
}
// The causeway is solid after quenching, but trapped gas still vents through it.
// One clock for the whole party, with a clear lane and time to cross between blasts.
function updateSpillway(run){
  if(run.time<(run.nextVent??0)||!ashKeyForged(run.progress))return;
  const close=living(run,'cinder').filter(p=>Math.abs(p.x-168)<13&&Math.abs(p.y-52)<14);
  if(!close.length)return;
  for(const p of close)if(!p.ventWarning){
    say(run,'The causeway is venting! Weave between the red circles or dodge the eruption.',p.id);
    p.ventWarning=true;
  }
  run.ventSide=-(run.ventSide??-1);
  run.nextVent=run.time+2.05;
  for(let i=0;i<3;i++){
    const x=168+(i===1?-1:1)*2.5*run.ventSide,y=56-i*4;
    run.hazards.push({id:uid(run),zone:'cinder',x,y,r:3,marked:run.time,hit:run.time+1.38,
      damage:32,color:'#ff8252',style:'magma',enemyKind:'spillway'});
  }
}
function updateHazards(run){
  for(const hazard of run.hazards){
    if(hazard.hit>run.time)continue;
    if(hazard.enemyKind==='boss'&&!run.enemies.some(e=>e.id===hazard.owner&&e.hp>0&&!(e.transitionUntil>run.time)))continue;
    const check=near(hazard.x,hazard.y,hazard.r);
    if(hazard.ally){
      const owner=run.players.get(hazard.ally);
      if(owner){
        attackEnemies(run,owner,e=>e.zone===hazard.zone&&check(e),hazard.damage,hazard.slow??1.4,null,{hitSource:hazard.attack??owner.classId+':hazard',damageAction:hazard.style==='aftershock'?'aftershock':hazard.style==='wildfire'?'skill':undefined,damageForm:hazard.style==='wildfire'?'Damage over time':'Area',element:hazard.element,multiHit:hazard.multiHit,lingering:hazard.style==='wildfire'});
        if(hazard.quiver&&owner.zone===hazard.zone)for(const e of run.enemies){
          if(e.zone===hazard.zone&&check(e))lodgeBarbs(run,e,owner,hazard.quiver);
        }
      }
    }else{
      for(const p of enemyTargets(run,hazard.zone))if(check(p)&&!(hazard.enemyKind==='boss'&&p.statuses.thorn>run.time)){
        const evading=p.statuses.evade>run.time;playerDamage(run,p,hazard.damage,hazard.owner,{element:hazard.element,multiHit:hazard.multiHit,enemyKind:hazard.enemyKind,damageType:hazard.damageType,style:hazard.style,damageForm:"Area",hazard:true});
        if(hazard.enemyKind==='boss'&&!evading)p.statuses.thorn=run.time+.34;
      }
    }
    effect(run,hazard.zone,hazard.ally?'burst':'hazardHit',hazard.x,hazard.y,{r:hazard.r,color:hazard.color,enemyKind:hazard.enemyKind,style:hazard.style});
  }
  run.hazards=run.hazards.filter(h=>h.hit>run.time);
}
export const CAMPFIRE_VOTE_SECONDS=20,CAMPFIRE_COOLDOWN_SECONDS=30,CAMPFIRE_RADIUS=8;
const connectedIds=run=>[...run.players.values()].filter(p=>p.connected).map(p=>p.id);
const nearCampfire=(p,fire)=>p.zone===fire.zone&&distance(p,fire)<=CAMPFIRE_RADIUS;
const campfireNearbyCount=(run,fire)=>[...run.players.values()].filter(p=>p.connected&&nearCampfire(p,fire)).length;
const campfireCooldown=(run,fire)=>Math.max(0,(run.progress.campfireCooldowns[fire.id]??0)-run.time);
function clearCampfireInput(run){for(const p of run.players.values())if(p.connected){p.input={...neutral(),aimX:p.x,aimY:p.y};p.presses=[];p.attackUntil=0;p.attackHeld=false;p.chargeStartedAt=null;p.chargeBlocked=false;}}
const unsafeFire=(run,fire)=>run.enemies.some(e=>e.zone===fire.zone&&e.hp>0&&distance(e,fire)<6.5);
function cancelCampfireVote(run,message){
  const vote=run.campfireVote;if(!vote)return;
  run.progress.campfireCooldowns[vote.fireId]=run.time+CAMPFIRE_COOLDOWN_SECONDS;
  run.campfireVote=null;clearCampfireInput(run);
  say(run,message+' Campfire preserved. Wait 30 seconds before trying again.');
}
function validateCampfireVote(run,dt=0){
  const vote=run.campfireVote;if(!vote)return false;
  // Run time is frozen. Use a private monotonic clock as an upper bound so
  // a throttled browser-host cannot extend the countdown by slowing its ticks.
  vote.remaining=Math.max(0,Math.min(vote.remaining-Math.max(0,dt),(vote.deadlineMs-performance.now())/1000));
  if(vote.remaining<=1e-9){cancelCampfireVote(run,'Campfire vote timed out.');return false;}
  const current=connectedIds(run);
  if(current.length!==vote.required.length||current.some(id=>!vote.required.includes(id))){cancelCampfireVote(run,'Party connection changed.');return false;}
  const fire=run.progress.campfireSites.find(f=>f.id===vote.fireId),initiator=run.players.get(vote.initiator);
  if(!fire||run.progress.campfires[fire.id]||run.completed||run.wipe||!initiator||initiator.down||initiator.zone!==fire.zone||distance(initiator,fire)>2.8||campfireNearbyCount(run,fire)!==vote.required.length||unsafeFire(run,fire)){
    cancelCampfireVote(run,'Rest interrupted.');return false;
  }
  return true;
}
function consumeCampfire(run,fire){
  // Consume exactly once in the simulation, not when opening a local UI.
  if(run.progress.campfires[fire.id])return false;
  run.progress.campfires[fire.id]=true;
  const hadVote=!!run.campfireVote;run.campfireVote=null;if(hadVote)clearCampfireInput(run);
  run.checkpoint={zone:fire.zone,x:fire.x,y:fire.y};
  for(const hero of run.players.values())if(hero.connected&&!hero.down){
    recordExpedition(hero,'healingReceived',hero.maxHp-hero.hp);hero.hp=hero.maxHp;hero.flasks=Math.max(permanentStats(hero).flasks,hero.flasks);
    effect(run,hero.zone,'heal',hero.x,hero.y,{r:1.5,color:'#ffce79'});
  }
  say(run,fire.name+' used. Living party rested and refilled flasks.');
  return true;
}
export function voteCampfire(run,player,id,approve){
  if(!Number.isSafeInteger(id)||typeof approve!=='boolean'||!player?.connected||!run.campfireVote||run.campfireVote.id!==id)return false;
  if(!validateCampfireVote(run))return false;
  const vote=run.campfireVote;
  if(!vote.required.includes(player.id)||vote.yes.includes(player.id))return false;
  if(!approve){cancelCampfireVote(run,player.name+' declined the rest.');return true;}
  vote.yes.push(player.id);
  if(vote.yes.length===vote.required.length)return consumeCampfire(run,run.progress.campfireSites.find(f=>f.id===vote.fireId));
  return true;
}
function activateBeacon(run,p,prop){
  if(run.progress.campfires[prop.id]){say(run,'This campfire is spent for the expedition.',p.id);return;}
  if(run.completed||run.wipe||p.down)return;
  if(campfireCooldown(run,prop)>0){say(run,'Campfire cooling down: '+Math.ceil(campfireCooldown(run,prop))+'s left.',p.id);return;}
  if(prop.sealId&&!run.progress.seals[prop.sealId]){say(run,run.chapter===2?'Relight the nearby lighthouse before resting.':'Break the nearby ward-seal before resting.',p.id);return;}
  if(unsafeFire(run,prop)){say(run,'Drive nearby enemies away before resting.',p.id);return;}
  if(run.campfireVote){say(run,'A campfire vote is already in progress.',p.id);return;}
  const required=connectedIds(run);
  const nearby=campfireNearbyCount(run,prop);
  if(nearby!==required.length){say(run,'Gather the entire party near the campfire ('+nearby+'/'+required.length+').',p.id);return;}
  if(required.length===1){consumeCampfire(run,prop);return;}
  clearCampfireInput(run);
  run.campfireVote={id:uid(run),fireId:prop.id,name:prop.name,initiator:p.id,required,yes:[p.id],remaining:CAMPFIRE_VOTE_SECONDS,deadlineMs:performance.now()+CAMPFIRE_VOTE_SECONDS*1000};
  say(run,p.name+' wants the party to rest at '+prop.name+'.');
}
const canLoot=(p,item)=>!item.classId||item.classId===p.classId;
const visibleReward=(a,run,p)=>(!a.owner||a.owner===p.id)&&!(a.appears>run.time);
const visibleLoot=(drop,run,p)=>visibleReward(drop,run,p)&&canLoot(p,drop.item);
export function interactable(run,p,lootTargetId=null){
  if(p.traverse)return null;
  if(lootTargetId!==null&&lootTargetId!==undefined){
    const drop=run.loot.find(d=>d.id===lootTargetId&&d.zone===p.zone&&visibleLoot(d,run,p)&&distance(p,d)<1.72);
    return drop?{...drop,kind:'loot'}:null;
  }
  const ally=reviveTarget(run,p);
  if(ally)return ally;
  const candidates=[];
  for(const drop of run.loot)if(drop.zone===p.zone&&visibleLoot(drop,run,p))candidates.push({...drop,kind:'loot'});
  for(const prop of REGIONS[p.zone].props){
    if(!prop.id||prop.kind==='seal'||prop.kind==='beacon'||prop.kind==='sanctuaryGate')continue;
    if(prop.kind==='portal'&&templeZone(prop.to)&&(p.y<prop.y-1||Math.abs(p.x-prop.x)>2))continue;
    candidates.push(prop);
  }
  for(const fire of run.progress.campfireSites)if(fire.zone===p.zone)candidates.push(fire);
  for(const shop of run.progress.shopSites??[])if(shop.zone===p.zone)candidates.push(shop);
  for(const site of run.progress.shrines??[])if(site.zone===p.zone&&!p.claimedShrines.includes(site.id))candidates.push(site);
  for(const seal of run.progress.sealSites)if(seal.zone===p.zone&&!run.progress.seals[seal.id])candidates.push(seal);
  for(const box of run.containers[p.zone])if(box.kind==='chest'&&!box.opened&&visibleReward(box,run,p)&&distance(p,box)<1.95)candidates.push(box);
  const nearby=candidates.filter(c=>distance(p,c)<(c.kind==='portal'?2.55:c.kind==='offering'?2.5:c.kind==='loot'?1.72:1.95));
  return nearest(p,nearby.filter(c=>!c.item||canLoot(p,c.item)))??nearest(p,nearby);
}
// Both explicit ground actions are pinned to an exact eligible drop.
function assessGroundGear(run,p,drop){
 if(!inSalvageRange(p,drop))return {allowed:false,reason:stepCloser};
 return quickSalvageAssessment(drop.item,p.equipment,{classId:p.classId,targetId:drop.id});
}
function eligibleGroundAction(run,p,lootTargetId){
 if(!p?.connected||run.players.get(p.id)!==p||p.down||p.traverse||p.input?.menuOpen||run.wipe||run.completed||run.campfireVote||cardShield(run,p)||!Number.isSafeInteger(lootTargetId))return null;
 const drop=run.loot.find(d=>d.id===lootTargetId&&d.zone===p.zone&&visibleLoot(d,run,p));
 if(!inSalvageRange(p,drop))return null;
 const assessment=assessGroundGear(run,p,drop);
 return assessment.allowed?{drop,...assessment}:null;
}
export function salvageGround(run,p,lootTargetId=null){
 const target=eligibleGroundAction(run,p,lootTargetId);
 if(!target)return false;
 run.loot=run.loot.filter(d=>d!==target.drop);
 animatePlayer(run,p,'interact');
 return awardSalvagedGear(run,p,target.drop.item);
}
export function equipGround(run,p,lootTargetId=null){
 const target=eligibleGroundAction(run,p,lootTargetId);
 if(!target)return false;
 const {drop,slot,previous}=target,item=drop.item;
 // Equip immediately, preserving the previous item with its original ID.
 // At full bag capacity the old gear replaces this ground drop, reserved
 // to its owner, rather than disappearing or exceeding pack capacity.
 run.loot=run.loot.filter(d=>d!==drop);
 let returned='';
 if(previous){
  if(bagSlotsUsed(p.bag)<BAG_LIMIT){p.bag.push(previous);returned=' Returned '+previous.name+' to backpack.';}
  else{run.loot.push({id:previous.id,item:previous,zone:drop.zone,x:drop.x,y:drop.y,owner:p.id});returned=' Backpack full: '+previous.name+' is on the ground for you.';}
 }
 if(slot==='weapon')p.chargeStartedAt=null;
 p.equipment[slot]=item;syncHealth(p,!!previous);
 animatePlayer(run,p,'interact');say(run,'Equipped '+item.name+'.'+returned,p.id);
 return true;
}
// The browser can submit only the ID and the exact quote it displayed.
export function acceptShrine(run,p,id,key){
  if(!p?.connected||p.down||p.traverse||run.wipe||run.completed||run.campfireVote||p.claimedShrines.includes(id))return false;
  const site=run.progress.shrines?.find(s=>s.id===id);
  if(!site||site.zone!==p.zone||distance(p,site)>=2.5||typeof key!=='string')return false;
  const offer=shrineOffer(run,p,site);
  if(!offer||offer.blocked||offer.key!==key)return false;
  if(!claimShrine(run,p,site,key))return false;
  say(run,site.name+' · '+offer.reward,p.id);
  return true;
}
function interact(run,p,revival,lootTargetId=null){
  if(p.input.menuOpen)return;
  if(revival&&!run.players.has(revival.id))return;
  const prop=revival?reviveTarget(run,p,revival.id):interactable(run,p,lootTargetId);
  if(!prop)return;
  if(prop.kind!=='offering')animatePlayer(run,p,'interact');
  const tell=text=>say(run,text,p.id);
  if(prop.kind==='offering'){p.shrineVisit={id:prop.id,serial:uid(run)};return;}
  if(prop.kind==='merchant'){p.shopVisit=uid(run);return;}
  if(prop.kind==='chest'){rewardContainer(run,p,prop);return;}
  if(prop.kind==='revive'){
    const ally=run.players.get(prop.id);
    ally.reviveTaps=Math.min(REVIVE_GOAL,prop.reviveTaps+(revival?.taps??1));
    if(ally.reviveTaps>=REVIVE_GOAL-1e-9){
      revive(run,ally,.55,p);
      tell('Revived '+prop.name+'.');
    }
    return;
  }
  if(prop.kind==='loot'){
    if(!canLoot(p,prop.item)){tell(prop.item.name+' · '+(CLASSES[prop.item.classId]?.name??'Matching class')+' only');return;}
    if(!takeGear(run,p,prop))tell('Pack full. Equip or salvage an item.');
    return;
  }
  if(prop.kind==='sign'||prop.kind==='npc'){tell(prop.message);return;}
  if(prop.kind==='beacon'){activateBeacon(run,p,prop);return;}
  if(prop.kind==='ladder'||prop.kind==='drop'){
    const drop=prop.kind==='drop',duration=drop?.68:1.8;
    if(!passable(p.zone,prop.arrival.x,prop.arrival.y,run.progress))return;
    p.dash=null;p.chargeStartedAt=null;p.attackUntil=0;p.attackHeld=false;
    p.facing=prop.up?-3*Math.PI/4:Math.PI/4;
    p.traverse={kind:prop.kind,start:run.time,end:run.time+duration,x:prop.x,y:prop.y,tx:prop.arrival.x,ty:prop.arrival.y};
    p.x=prop.x;p.y=prop.y;p.statuses.evade=run.time+duration+.28;
    effect(run,p.zone,drop?'ledgeDrop':'climb',p.x,p.y,{duration});
    return;
  }
  const missing=missingPOIs(run,prop);
  if(missing.length){
    tell('Clear '+missing.map(e=>e.badge?e.badge+' '+e.name:e.name).join(' and ')+' to '+(prop.kind==='seal'?(run.chapter===2?'relight ':'break ')+prop.name:prop.kind==='portal'?'enter '+prop.name:'unlock '+prop.name)+'.');
    return;
  }
  if(prop.kind==='seal'){
    if(run.progress.seals[prop.id]){tell(prop.name+(run.chapter===2?' is already lit.':' is already broken.'));return;}
    run.progress.seals[prop.id]=true;
    // The ritual never shortens a wilderness pack's active cooldown.
    say(run,run.chapter===2?'The lighthouse draws more enemies. Reinforcements intensify.':'The broken seal draws more enemies. Reinforcements intensify.');
    grantXP(run,60,true);
    const relic=Object.keys(run.progress.seals).length===1;
    sealChests(run,p.zone,prop,relic);
    say(run,relic?'Your class relic awaits in your own chest.':'A personal chest awaits each hero beside '+(run.chapter===2?'the lighthouse.':'the seal.'));
    effect(run,p.zone,'burst',prop.x,prop.y,{r:3,color:'#ffc979',seal:prop.id});
    if(run.chapter===2)say(run,prop.name+' relit • '+Object.keys(run.progress.seals).length+' / '+run.progress.activeSeals.length);
    else say(run,prop.name+' broken • '+Object.keys(run.progress.seals).length+' / '+run.progress.activeSeals.length+' ward-seals');
    return;
  }
  if(prop.kind==='portal'){
    if(prop.id==='ashdoor'&&!ashKeyForged(run.progress)){tell('Quench all '+run.progress.activeSeals.length+' mountain kilns to forge the gate key.');return;}
    if(prop.id==='saltdoor'&&!run.progress.activeSeals.every(id=>run.progress.seals[id])){tell('Relight all '+run.progress.activeSeals.length+' lighthouses to open the Temple of Salt.');return;}
    if(prop.id==='templedoor'&&Object.keys(run.progress.seals).length<run.progress.activeSeals.length){tell('Break all '+run.progress.activeSeals.length+' ward-seals to enter.');return;}
    p.dash=null;
    p.zone=prop.to;
    Object.assign(p,prop.arrival);
    p.input=neutral();
    p.chargeStartedAt=null;
    p.statuses.evade=run.time+.7;
    {}
    if(p.zone==='salt'&&run.checkpoint.zone!=='salt')run.checkpoint={zone:'salt',...REGIONS.salt.spawn};
    if(p.zone==='temple'&&run.checkpoint.zone!=='temple')run.checkpoint={zone:'temple',...REGIONS.temple.spawn};
    tell(REGIONS[p.zone].name);
    return;
  }
  if(prop.kind==='cache'){
    if(run.progress.caches[prop.id]){tell('This cache is empty.');return;}
    run.progress.caches[prop.id]=true;
    dropItem(run,p.zone,prop.x-.8,prop.y+.65,2,p.classId,true);
    if(run.random()<.25)dropItem(run,p.zone,prop.x+.8,prop.y+.65,1,p.classId);
    effect(run,p.zone,'burst',prop.x,prop.y,{r:1.25,color:'#eabd71'});
    return;
  }
  if(prop.kind==='valve'){
    if(run.progress.runes){tell('Pressure released. The iron gate is open.');return;}
    const index=Number(prop.id.at(-1));
    run.progress.valves=run.progress.valves.map((hot,i)=>Math.abs(index-i)<=1?!hot:hot);
    const hot=run.progress.valves;
    run.runes=hot.filter(v=>!v).length;
    effect(run,p.zone,'valve',prop.x,prop.y,{r:2,color:hot[index]?'#ff602f':'#66f8e1'});
    for(const wheel of REGIONS.ash.props.filter(q=>q.kind==='valve')){
      effect(run,p.zone,'burst',wheel.x,wheel.y,{color:hot[Number(wheel.id.at(-1))]?'#ff4c21':'#91fff0',r:1.65});
    }
    if(run.runes===3){
      run.progress.runes=true;grantXP(run,65,true);
      say(run,'The pressure drops. The iron gate opens to the north.');
    }else say(run,'Hot pipes • '+['West','North','East'].filter((_,i)=>hot[i]).join(' · '));
    return;
  }
  if(prop.kind==='bell'){
    if(run.progress.runes){tell('The drowned gate is open.');return;}
    const correct=prop.name===bellOrder[run.runes];
    run.runes=correct?run.runes+1:0;
    effect(run,p.zone,'burst',prop.x,prop.y,{r:2,color:correct?'#7ffff8':'#fd7b99',bell:prop.name});
    if(run.runes===bellOrder.length){
      run.progress.runes=true;
      grantXP(run,65,true);
      say(run,'Three bells answer. The tide recedes from the northern gate.');
    }else if(correct)say(run,prop.name+' bell • '+run.runes+' / 3');
    else say(run,'The bells fall silent. Read the inscription south of the choir.');
    return;
  }
  if(prop.kind==='rune'){
    if(!run.encounters.archive.done){tell('Clear the Rune Archive first.');return;}
    if(run.progress.runes){tell('The Rune Gate is open.');return;}
    if(prop.name===RUNE_ORDER[run.runes]){
      run.runes++;
      if(run.runes===RUNE_ORDER.length){
        run.progress.runes=true;
        grantXP(run,50,true);
        say(run,'The Rune Gate opens.');
      }else tell(prop.name+' answers • '+run.runes+' / 3');
      effect(run,p.zone,'burst',prop.x,prop.y,{r:1.3,color:'#f3ba7d'});
    }else{
      run.runes=0;
      say(run,'The runes go dark. Read the weathered inscription.',p.id);
    }
    return;
  }
  if(prop.kind==='brazier'){
    if(!run.encounters.wickhall.done){tell('Clear the Hall of Wicks first.');return;}
    if(run.progress.braziers){tell('The Wick Gate is open.');return;}
    run.wicks[prop.id]=run.time+18;
    const lit=Object.values(run.wicks).filter(t=>t>run.time).length;
    if(lit===3){
      run.progress.braziers=true;
      grantXP(run,50,true);
      say(run,'The Wick Gate opens. Rest at the sanctum fire before facing Morcant.');
    }else tell(lit+' / 3 braziers lit.');
    return;
  }
  if(prop.kind==='altar'&&!run.progress.altar){
    {}
    if(run.chapter===2&&!run.encounters.widow.done){tell('Defeat the Brine Widow and her brood first.');return;}
    if(run.chapter===1&&!run.encounters.sanctum.done){tell('Defeat Morcant and his remaining minions first.');return;}
    if(run.bossChest&&!collectBossChest(run,p))return;
    for(const shard of [...run.shardDrops])if(shard.boss&&shard.zone===p.zone)collectShardDrop(run,shard,p);
    // Record distant survivors once for the map-wide light wave. They are
    // banished, not credited as kills or used to trigger more card effects.
    const outer=run.chapter===1?'forest':run.chapter===2?'coast':'cinder';
    run.restorationEnemies=run.enemies.filter(e=>e.hp>0&&e.zone===outer).slice(0,64)
      .map(e=>({x:roundPosition(e.x),y:roundPosition(e.y),kind:e.kind}));
    run.enemies=[];run.shots=[];run.hazards=[];
    run.progress.altar=true;
    run.completed=run.time;
    run.restorationEndsAt=performance.now()+TEMPLE_RESTORATION_SECONDS*1000;
    for(const member of run.players.values()){member.metaSettlement={gold:convertibleGold(member)};member.gold-=member.metaSettlement.gold;}
    run.expeditionResults=captureExpeditionResults(run,member=>combatTotals(member,run.time,stats(member,run.time)));
    effect(run,p.zone,'burst',prop.x,prop.y,{r:6,color:'#ffcf78'});
    say(run,run.chapter===2?'The Temple of Salt shines. The lighthouses of Gullhaven guide the fleet home.':'First Light returns to Hollowwood.');
    run.cycleVote={required:[...run.players.values()].filter(a=>a.connected).map(a=>a.id),yes:[]};
  }
}
function retry(run){
  delete run.progress.arena;
  run.progress.morcantArenaLocked=false;
  if(run.campfireVote)cancelCampfireVote(run,'The party fell.');
  run.wipe=0;
  run.enemies=[];
  for(const site of run.roamSites??[])for(const member of site.members){member.spawned=member.defeated;delete member.scatterAt;delete member.scatterGeneration;}
  run.hordeScatterCredits?.clear();run.hordeScatterMixCredits?.clear();delete run.hordePruneAt;delete run.enemyDensity;
  run.shots=[];
  run.techniques=[];
  run.echoes=[];
  run.abilityActors=[];
  run.hazards=[];
  for(const state of Object.values(run.encounters))if(!state.done){Object.assign(state,{active:false,next:0,wave:0});delete state.pendingSpawns;}
  for(const [index,p] of [...run.players.values()].entries()){
    const x=run.checkpoint.x+(index%3-1)*2.3,y=run.checkpoint.y+Math.floor(index/3)*2.3;
    const spot=passable(run.checkpoint.zone,x,y,run.progress)?{x,y}:run.checkpoint;
    afflict.clear(p);
    p.abilityRuntime=null;
    Object.assign(p,run.checkpoint,spot,{traverse:null,flasks:Math.max(p.flasks,permanentStats(p).flasks),input:neutral(),dash:null,chargeStartedAt:null,cooldown:{attack:0,relic:0,setTechnique:0,charge:0,skill:0,ultimate:0,roll:0}});
    revive(run,p,1);
  }
  say(run,'The party has regrouped at the last fire.');
}
export function voteCycle(run,player,runId,again){
 if(restorationRemaining(run)>0)return false;
 if(runId!==run.runId||!run.completed||run.cycleQuit||!run.cycleVote||!player?.connected||!run.cycleVote.required.includes(player.id)||typeof again!=='boolean')return false;
 if(!again){run.cycleQuit=true;return true;}
 if(!run.cycleVote.yes.includes(player.id))run.cycleVote.yes.push(player.id);
 return true;
}
function advanceCycle(run){
 if(restorationRemaining(run)>0)return;
 const vote=run.cycleVote;if(!vote||run.cycleQuit)return;
 if(vote.required.some(id=>!run.players.get(id)?.connected)){run.cycleQuit=true;return;}
 if(!vote.required.length||!vote.required.every(id=>vote.yes.includes(id)))return;
 // Preserve object references held by the local server and browser transport.
 const levels=new Map([...run.players.values()].map(p=>[p.id,p.level]));
 for(const [id,p] of run.players)if(!p.connected)run.players.delete(id);
 let seed=globalThis.crypto.getRandomValues(new Uint32Array(1))[0];if(seed===run.seed)seed=(seed+1)>>>0;
 const next=createFreshRun(run.players,seed,run.cycle+1,levels,run.difficulty,sealLayoutKey(run),run.chapter??1);
 for(const key of Object.keys(run))delete run[key];
 Object.assign(run,next);
}
export function tick(run,dt) {
  if(run.completed){advanceCycle(run);return;}
  // A separate vote clock runs while gameplay, eclipse and respawns are frozen.
  if(run.campfireVote){validateCampfireVote(run,dt);return;}
  const connected=[...run.players.values()].filter(p=>p.connected);
  if(run.partySize===1&&connected.length===1&&connected[0].input.menuOpen){if(run.wipe&&connected[0].presses.includes('retry')){connected[0].presses=[];retry(run);}return;}
  run.time+=dt;
  const box=run.bossChest;
  if(box&&!box.opened&&run.time>=box.opensAt){
    box.opened=true;
    effect(run,box.zone,'treasure',box.x,box.y,{containerKind:'bossChest',color:['','#94efff','#57ffd6','#ff984d'][box.chapter]});
    say(run,'The chest opens! Collect your personal Insane / PEAK gear. Make pack space before lighting the brazier.');
  }
  // Drain once for the elapsed simulation time, then count all new taps.
  // This keeps helpers independent of party order and credits a full last tap.
  for(const hero of run.players.values())if(hero.down&&hero.reviveTaps>0){
    hero.reviveTaps=Math.max(0,hero.reviveTaps-REVIVE_DRAIN*dt);
  }
  if(checkEclipse(run.chapterClock,run.time)){
    // Existing living foes retain their percentage of remaining health.
    // No resurrection of defeated foes or repeat multiplication after retry.
    const multiplier=eclipseMultiplier(run.chapterClock);
    for(const enemy of run.enemies)if(enemy.hp>0&&enemy.kind!=='boss'){enemy.hp*=multiplier;enemy.maxHp*=multiplier;}
    say(run,"ECLIPSE — the last light fades. Enemy health and damage are tenfold.");
  }
  if(!run.wipe)afflict.tick(run,enemyDamage,playerDamage);
  if(connected.length&&connected.every(p=>p.down)){
    if(!run.wipe){run.wipe=run.time;run.progress.morcantArenaLocked=false;delete run.progress.arena;say(run,'The party fell. Regroup at the last fire.');}
    if(connected.some(p=>p.presses.includes('retry')))retry(run);
  }else {
    run.wipe=0;
    const arena=run.progress.arena;
    if(arena){
      // A returning player must not be trapped on the wrong side of the border.
      for(const [i,p] of connected.entries())if(!insideArena(arena,p,0)){
        const spots=[[0,13],[-4,12],[4,12],[-8,10],[8,10],[0,9]];
        const [dx,dy]=spots.slice(i).concat(spots.slice(0,i)).find(([x,y])=>passable(arena.zone,arena.x+x,arena.y+y,run.progress,.5))??[0,0];
        Object.assign(p,{zone:arena.zone,x:arena.x+dx,y:arena.y+dy,traverse:null,dash:null,input:neutral(),presses:[],chargeStartedAt:null});p.statuses.evade=Math.max(p.statuses.evade??0,run.time+2);
        say(run,p.name+' was reunited with the party inside the sealed arena.');
      }
    }
  }
  for(const p of connected){
    const presses=p.presses.splice(0).filter(key=>available(p.level,key));
    const revival=p.pendingRevive;p.pendingRevive=null;
    if(p.traverse){
      const t=p.traverse,u=clamp((run.time-t.start)/(t.end-t.start),0,1);
      const fraction=t.kind==='drop'?u*u:u*u*(3-2*u);
      p.x=t.x+(t.tx-t.x)*fraction;p.y=t.y+(t.ty-t.y)*fraction;
      p.attackUntil=0;p.chargeStartedAt=null;p.dash=null;
      if(u===1){
        p.traverse=null;p.input=neutral();p.attackHeld=false;
        effect(run,p.zone,'burst',p.x,p.y,{r:t.kind==='drop'?1.5:.75,color:'#ecad78'});
      }
      continue;
    }
    if(p.down){p.chargeStartedAt=null;p.attackUntil=0;continue;}
    const renewal=p.hp<p.maxHp?combinedBonus(p,'renewal'):0;
    if(renewal){
      // Batch in whole seconds so regeneration cannot flood heal triggers or visual effects.
      p.renewalCredit=(p.renewalCredit??0)+dt;
      const elapsed=Math.floor(p.renewalCredit+1e-9);
      if(elapsed){
        p.renewalCredit=Math.max(0,p.renewalCredit-elapsed);
        restore(run,p,elapsed*renewal,'#91f69d','renewal');
      }
    }else p.renewalCredit=0;
    if(cardShield(run,p)){p.input=neutral();p.presses=[];p.dash=null;p.chargeStartedAt=null;p.attackHeld=false;p.attackUntil=0;continue;}
    if(afflict.disabled(p,run.time)){p.dash=null;p.chargeStartedAt=null;p.attackUntil=0;p.attackHeld=false;p.chargeBlocked=!!p.input.charge;continue;}
    if(p.input.until<run.time){p.input={...p.input,x:0,y:0,attack:false,charge:false};p.chargeStartedAt=null;}
    const direction=aimAt(p,10).direction;
    if(Number.isFinite(p.input.weaponAngle))p.facing=p.input.weaponAngle;
    else if(Math.hypot(p.input.aimX-p.x,p.input.aimY-p.y)>.14)p.facing=direction;
    if(presses.includes('roll')&&p.cooldown.roll<=run.time&&afflict.mobility(p,run.time)>0){
      // A new roll cancels charging but a simultaneous attack is buffered through the short dodge.
      p.chargeStartedAt=null;p.chargeBlocked=!!p.input.charge;
      const rollStats=upgradeStats(p,run.time);
      p.cooldown.roll=run.time+1.12*rollStats.dodgeCooldown;
      animatePlayer(run,p,'dodge');
      p.statuses.evade=Math.max(p.statuses.evade??0,run.time+rollStats.dodgeDuration);
      startRoll(run,p,p.input.x||p.input.y?Math.atan2(p.input.y,p.input.x):p.facing);
      abilityEvent(run,p,{type:'dodge',direction:p.dash.direction},cardEngine);
      if(available(p.level,'aftershock')){
        run.hazards.push({id:uid(run),zone:p.zone,x:p.x,y:p.y,r:2.45*rollStats.area,color:CLASSES[p.classId].color,ally:p.id,hit:run.time+.55,damage:38+stats(p,run.time).power,style:'aftershock'});
      }
    }
    if(p.dash){
      if(p.attackUntil>=run.time)p.attackUntil=Math.max(p.attackUntil,p.dash.until+.15);
      // A distinct skill/ultimate press during the dodge is not lost. Execute on recovery.
      if(!p.input.menuOpen)for(const action of ['skill','ultimate'])if(presses.includes(action)&&!p.presses.includes(action))p.presses.push(action);
      stepRoll(run,p,dt);
    }else{
      const weapon=weaponFor(p),role=CLASSES[p.classId];
      const otherAction=presses.includes('skill')||presses.includes('ultimate')||presses.includes('interact')||presses.includes('equipGround')||presses.includes('salvageGround');
      const explicitAttack=p.attackUntil>=run.time&&p.attackUntil>0;
      // A fresh attack or skill interrupts charge even if the charge button stays held.
      // Only the interrupted charge requires its own release before charging again.
      if(otherAction||explicitAttack){p.chargeStartedAt=null;p.chargeBlocked=!!p.input.charge;}
      const charging=weapon.chargeTime>0&&p.input.charge&&!otherAction&&!explicitAttack&&!p.chargeBlocked;
      if(charging||p.chargeStartedAt!=null)p.attackUntil=0;
      if(charging&&p.chargeStartedAt==null&&p.cooldown.attack<=run.time&&(p.cooldown.charge??0)<=run.time){
        p.chargeStartedAt=run.time;
        {}
        effect(run,p.zone,'chargeStart',p.x,p.y,{soundSignature:p.classId+':chargeStart',weaponId:weapon.id,color:weapon.color,direction:p.facing});
      }
      if(!charging&&p.chargeStartedAt!=null){
        const power=(run.time-p.chargeStartedAt)*upgradeStats(p,run.time).attackSpeed/weapon.chargeTime;
        p.chargeStartedAt=null;
        if(Number.isFinite(p.releaseAngle))p.facing=p.releaseAngle;
        p.releaseAngle=null;
        releaseCharge(run,p,weapon,power);
      }
      // Movement is still responsive, but firing, casting and attack recovery trade speed for damage.
      const attackNow=p.attackUntil>=run.time&&p.cooldown.attack<=run.time;
      const basicRecovery=p.weaponAttackAt>=0&&p.cooldown.attack>run.time;
      const castNow=['skill','ultimate'].some(a=>presses.includes(a)&&p.cooldown[a]<=run.time);
      const castRecovery=['skill','ultimate'].includes(p.poseAction)&&run.time-p.poseAt<.28;
      const combatMovement=p.chargeStartedAt!=null?.62:(attackNow||basicRecovery||castNow||castRecovery)?.70:1;
      const speed=movementDistance(p,run.time,dt,combatMovement);
      const travel=equalScreenMovement(p.input.x,p.input.y),dx=travel.x*speed,dy=travel.y*speed,steps=collisionSteps(dx,dy);
      for(let i=0;i<steps;i++)move(run,p,dx/steps,dy/steps);
      if(p.attackUntil>=run.time&&p.cooldown.attack<=run.time){
        p.attackUntil=0;
        if(Number.isFinite(p.attackAngle))p.facing=p.attackAngle;
        p.attackAngle=null;
        useAttack(run,p);
      }
      if(presses.includes('skill'))useSkill(run,p,false);
      if(presses.includes('ultimate'))useSkill(run,p,true);
    }
    const equippedGround=presses.includes('equipGround')&&equipGround(run,p,p.lootTargets?.equipGround);
    const salvagedGround=!equippedGround&&presses.includes('salvageGround')&&salvageGround(run,p,p.lootTargets?.salvageGround);
    if(!equippedGround&&!salvagedGround&&presses.includes('interact'))interact(run,p,revival,p.lootTargets?.interact);
    if(p.lootTargets){delete p.lootTargets.equipGround;delete p.lootTargets.salvageGround;delete p.lootTargets.interact;}
    if(run.campfireVote)return; // Freeze immediately upon opening the popup.
    if(presses.includes('flask')&&p.flasks>0&&p.hp<p.maxHp){
      p.flasks--;
      animatePlayer(run,p,'flask');
      restore(run,p,Math.round(p.maxHp*.56),'#e7a273');
    }
    updateAbilityCards(run,p,dt,cardEngine);
  }
  updateAbilityActors(run,dt,cardEngine);
  run.ordinarySpawnBudget=ORDINARY_SPAWNS_PER_TICK;
  updateEncounters(run);
  updateSealSpawnBubbles(run);
  updateRoaming(run);
  updateHordes(run);
  updateEnemies(run,dt);
  updateShots(run,dt);
  {}
  updateRegionHazards(run,playerDamage,move,effect);
  updateHazards(run);
  updateCurrencyPickups(run);
  run.enemies=run.enemies.filter(e=>e.hp>0);
  run.effects=run.effects.filter(e=>run.time-e.at<1.35);
  run.notes=run.notes.filter(n=>run.time-n.at<12).slice(-24);
}

export function objective(run,hero=null) {
  const fight=run.encounters[['sanctum','widow','saint'][run.chapter-1]];
  if(run.progress.arena){
    const boss=run.enemies.find(e=>e.kind==='boss'&&e.hp>0);
    if(!boss)return {title:'Clear the arena',detail:'Defeat the remaining minions to open the border.'};
    return {title:['Defeat Morcant','Defeat the Brine Widow','Defeat the Furnace Saint'][run.chapter-1],
      detail:'Stand in jade when the floor flashes. Dodge the follow-up strikes.'};
  }
  if(fight?.waitingFor!=null)return fight.waitingFor===0?
    {title:'Approach the center',detail:'Move closer to the center to awaken the boss.'}:
    {title:'Gather the party',detail:'Bring everyone inside and revive fallen allies. Waiting for '+fight.waitingFor+'.'};
  {}
  if(run.chapter===2){
    const remaining=run.progress.sealSites.filter(s=>!run.progress.seals[s.id]);
    const total=run.progress.activeSeals.length;
    if(run.progress.altar)return {title:'The tide recedes',detail:'The Temple of Salt shines over Gullhaven.'};
    if(run.encounters.widow.done)return {title:'Restore the Temple of Salt',detail:'Light the Tideheart Brazier at the north end of the chamber.'};
    if(run.progress.runes)return {title:'Defeat the Brine Widow',detail:'Rest beyond the gate, then gather the party in the apse to the north.'};
    if(run.checkpoint.zone==='salt')return run.encounters.choir.done?
      {title:'Ring the bells • '+run.runes+' / 3',detail:'Read the inscription south of the choir. Ring the three bells in order.'}:
      {title:'Silence the drowned choir',detail:'Clear the chamber of bells north of the nave.'};
    if(!remaining.length)return {title:'Enter the Temple of Salt',detail:'Follow the central causeway north to Widow’s Landing.'};
    const detail=remaining.length>3?'Clear each marked shore and relight its lighthouse.':remaining.map(s=>s.name).join(' · ');
    return {title:'Relight the lighthouses • '+(total-remaining.length)+' / '+total,detail};
  }
  if(run.progress.altar)return {title:'First Light restored',detail:'Hollowwood is free. One of five temples shines.'};
  if(run.encounters.sanctum.done)return {title:'Restore the light',detail:'Follow the opened eastern gate into the First Light Sanctuary. Light the Everthorn Brazier to complete the expedition.'};
  if(run.progress.morcantArenaLocked)return {title:'Defeat Morcant',detail:'The roots have sealed the arena. Defeat Morcant and his remaining minions.'};
  if(run.progress.braziers)return {title:'Challenge Morcant',detail:'Visit the shop by the Sanctum fire, then gather the entire party inside the arena.'};
  if(run.progress.runes)return {title:'The Hall of Wicks',detail:'Clear the hall and light all three braziers within 18 seconds.'};
  if(run.checkpoint.zone==='temple')return {title:'The Rune Gate',detail:'Clear the rooms and solve the inscription’s riddle.'};
  const seals=Object.keys(run.progress.seals).length;
  const active=run.progress.activeSeals;
  if(seals===active.length)return {title:'Open the Temple of Thorns',detail:run.encounters.ridge.done?'Clear the Pilgrim Steps and enter the temple to the north.':'Clear Crowglass Ridge to reach the Pilgrim Steps.'};
  const remaining=active.filter(id=>!run.progress.seals[id]);
  const forest=run.progress.sealSites.filter(p=>p.zone==='forest'&&remaining.includes(p.id)).length;
  const detail=[forest&&'Hollowwood ×'+forest,remaining.length>forest&&'Underroot Cave ×'+(remaining.length-forest)].filter(Boolean).join(' · ');
  return {title:'Break the ward-seals',detail,count:seals+'/'+active.length};
}

// Required areas retain one planned enemy count throughout all waves of the fight.
export function requiredEncounterAreas(run){
  const required=new Set();
  const include=id=>{if(!id||required.has(id))return;required.add(id);for(const prior of ROUTE_WARDS[id]??[])include(prior);};
  for(const seal of run.progress.sealSites??[])for(const id of poiRequirements(seal))required.add(id);
  for(const id of ['stairs','vestibule','archive','wickhall','choir','foundry'])if(run.fights.some(e=>e.id===id))include(id);
  // Optional battles share the same counter while active. The map keeps
  // showing only progression areas outside combat.
  for(const e of run.fights)if(!bossRoom(e.id)&&run.encounters[e.id].active&&!run.encounters[e.id].done)required.add(e.id);
  const alive=new Map();
  for(const e of run.enemies)if(e.hp>0&&required.has(e.encounter))alive.set(e.encounter,(alive.get(e.encounter)??0)+1);
  return run.fights.filter(e=>required.has(e.id)).map(e=>{
    const state=run.encounters[e.id];
    const total=e.waves.reduce((n,w)=>n+w.length,0);
    const unspawned=(state.pendingSpawns?.length??0)+e.waves.slice(state.wave).reduce((n,w)=>n+w.length,0);
    const remaining=state.done?0:Math.min(total,unspawned+(alive.get(e.id)??0));
    const seal=run.progress.sealSites?.find(s=>s.guard===e.id&&distance(s,e)<.01);
    return {id:e.id,zone:e.zone,x:e.x,y:e.y,radius:e.radius,name:e.name,color:e.color,badge:e.badge,objectiveId:e.objectiveId,sealId:seal?.id,sealName:seal?.name,prerequisite:e.id==='archive'&&!run.encounters.vestibule?.done?'The Sunless Vestibule':e.id==='wickhall'&&!run.progress.runes?'Solve the rune tablets':undefined,total,remaining,status:state.done?'cleared':state.active?'active':routeAvailable(run,e)?'ready':'locked'};
  });
}

// Static-per-tick data is shared across recipients rather than recomputed
// separately for each host and guest. Personal gear/wallet/loot stay private.
export function sharedSnapshot(run){
  const party=[...run.players.values()].map(a=>({...armorAppearance(a.equipment,a.classId),...afflict.view(a,run.time),level:a.level,weaponId:weaponFor(a).id,weaponRarity:a.equipment.weapon?.rarity??-1,charging:a.chargeStartedAt!=null,charge:a.chargeStartedAt!=null?clamp((run.time-a.chargeStartedAt)*upgradeStats(a,run.time).attackSpeed/weaponFor(a).chargeTime,0,1):0,weaponAttackAt:a.weaponAttackAt,weaponAttackKind:a.weaponAttackKind,poseAction:a.poseAction,poseAt:a.poseAt,id:a.id,name:a.name,classId:a.classId,zone:a.zone,x:a.x,y:a.y,hp:a.hp,maxHp:a.maxHp,down:a.down,reviveTaps:a.reviveTaps??0,reviveGoal:REVIVE_GOAL,connected:a.connected,facing:a.facing,rolling:!!a.dash,...(a.traverse?{traverse:{...a.traverse}}:{}),dashFacing:a.dash?.direction,ward:a.statuses.ward>run.time,cardShield:cardShield(run,a),beast:a.beast,rage:a.statuses.rage>run.time}));
  return {party,objective:objective(run),requiredAreas:requiredEncounterAreas(run),sealRequirements:Object.fromEntries((run.progress.sealSites??[]).map(s=>[s.id,run.progress.seals[s.id]?[]:missingPOIs(run,s)]))};
}
const visualEnemyKeys=['id','kind','zone','hp','maxHp','encounter','elite','guardian','tier','summonAt','summonUntil','facing','attackAt','castUntil','castStart','castDir','cast','recoveryUntil','phase','rush','lunge','fan','frozen','rooted','transitionStart','transitionUntil','abilityCurse','widow','saint','pattern','roamSite'];
const roundPosition=n=>Math.round(n*1000)/1000;
function visualEnemy(e,now){
 // Never ship pursuit/respawn/XP/simulation-only state to every render client.
 const result={x:roundPosition(e.x),y:roundPosition(e.y),...afflict.view(e,now)};
 if(e.hurtUntil>now)result.hurtUntil=e.hurtUntil;
 for(const key of visualEnemyKeys)if(e[key]!==undefined)result[key]=e[key];
 // Reuse the cast's field when it is still present in the snapshot.
 if(e.floorImpact&&!e.cast?.field)result.floorImpact=e.floorImpact;
 return result;
}
export function snapshot(run,p,shared=null){
  const common=shared??sharedSnapshot(run);
  const local=a=>a.zone===p.zone;
  const inView=a=>local(a)&&(a.x-p.x)**2+(a.y-p.y)**2<42**2;
  const nearby=interactable(run,p),salvageAssessment=nearby?.kind==='loot'?assessGroundGear(run,p,nearby):null;
  return {
    time:run.time,chapter:run.chapter,difficulty:run.difficulty,cycle:run.cycle,cycleMultipliers:cycleMultipliers(run.cycle),nextCycleMultipliers:cycleMultipliers(run.cycle+1),cycleVote:run.cycleVote?{required:[...run.cycleVote.required],yes:[...run.cycleVote.yes]}:null,cycleQuit:run.cycleQuit,restorationRemaining:restorationRemaining(run),chapterClock:chapterClockSnapshot(run.chapterClock,run.time),runId:run.runId,zone:p.zone,me:p.id,party:common.party,enemies:run.enemies.filter(e=>local(e)&&(e.kind==='boss'||inView(e))).map(e=>visualEnemy(e,run.time)),
    gold:p.gold,containers:run.containers[p.zone].filter(box=>(box.seal?box.appears<=run.time:visibleReward(box,run,p))&&(!box.opened||box.breakAt>run.time||box.kind==='chest')&&(box.x-p.x)**2+(box.y-p.y)**2<42**2),
    shots:run.shots.filter(s=>inView(s)&&!(s.launch>run.time)).map(({id,x,y,direction,speed,left,attack,color,charge,enemyKind,weaponId,shape,energy,flight,cardId})=>({id,x,y,direction,speed,left,attack,color,charge,enemyKind,weaponId,shape,energy,flight,cardId})),
    bossChest:run.bossChest?.zone===p.zone?{...run.bossChest}:null,
    abilityActors:abilityActorsSnapshot(run,p,cardEngine),hazards:run.hazards.filter(inView).map(({damageType,...h})=>h),regionHazards:(run.regionHazards??[]).filter(inView),loot:run.loot.filter(d=>inView(d)&&visibleLoot(d,run,p)),goldDrops:run.goldDrops.filter(d=>inView(d)&&goldAvailable(d,p)&&visibleReward(d,run,p)).map(({claimed,...pile})=>pile),shardDrops:run.shardDrops.filter(inView),effects:run.effects.filter(f=>inView(f)&&((f.kind!=='trade'&&f.containerKind!=='gold')||f.owner===p.id)).map(f=>acceptedObelisks.has(f)?{...f,...acceptedObelisks.get(f)}:f.gold&&f.owner!==p.id?{...f,gold:undefined}:f),
    notes:run.notes.filter(n=>!n.player||n.player===p.id),objective:common.objective,completed:run.completed,expeditionResults:run.expeditionResults??null,wipe:run.wipe,
    progress:run.progress,runeCount:run.runes,wicks:run.wicks,
    ...(run.completed?{restorationEnemies:run.restorationEnemies}:{}),
    checkpoint:run.checkpoint,encounters:run.encounters,requiredAreas:common.requiredAreas,sealRequirements:common.sealRequirements,campfireVote:run.campfireVote?{...run.campfireVote,required:[...run.campfireVote.required],yes:[...run.campfireVote.yes]}:null,
    self:{...(p.dash?{rollTarget:{x:p.dash.tx,y:p.dash.ty,until:p.dash.until}}:{}),level:p.level,xp:p.xp,xpNeeded:xpNeeded(p.level),sigils:p.sigils,shopSeed:p.shopSeed,flaskCapacity:permanentStats(p).flasks,haste:p.statuses.haste,stoneblood:p.statuses.stoneblood,fortune:p.statuses.fortune,upgradeRanks:p.upgradeRanks,unlockedAbilityCards:[...p.unlockedAbilityCards],abilityCooldowns:{...(p.abilityRuntime?.cooldowns??{})},upgradeOffer:p.upgradeOffer,upgradePending:p.upgradePending,upgradeActions:p.upgradeActions,upgradeActionMax:p.upgradeActionMax,upgradeBanished:p.upgradeBanished,metaSettlement:p.metaSettlement,lightshardLoot:p.lightshardLoot,lightshardGainRank:p.metaRanks?.lightshardGain??0,convertibleGold:convertibleGold(p),flasks:p.flasks,equipment:p.equipment,bag:p.bag,cooldown:p.cooldown,stats:stats(p,run.time),combatStats:combatTotals(p,run.time,stats(p,run.time)),shopVisit:p.shopVisit,atShop:atShop(run,p),iron:p.statuses.iron,ember:p.statuses.ember,weaponId:weaponFor(p).id,beast:p.beast,rage:p.statuses.rage},
    claimedShrines:[...p.claimedShrines],
    nearby:nearby?{kind:nearby.kind,id:nearby.id,...(nearby.kind==='offering'?{cursed:nearby.cursed,offer:p.shrineVisit?.id===nearby.id?shrineOffer(run,p,nearby):null,visit:p.shrineVisit?.id===nearby.id?p.shrineVisit.serial:0}:{}),...(nearby.kind==='revive'?{reviveTaps:nearby.reviveTaps,reviveGoal:REVIVE_GOAL}:{}),requiredPOIs:missingPOIs(run,nearby),name:nearby.kind==='chest'?(nearby.seal?'Open your '+(nearby.relic?'relic':run.chapter===2?'lighthouse':'seal')+' chest':'Open treasure chest'):nearby.name??nearby.item?.name??'Read inscription',amount:nearby.kind==='gold'||nearby.kind==='shard'?nearby.amount:undefined,rarity:nearby.item?.rarity,classId:nearby.item?.classId,weaponId:nearby.item?.weaponId,eligible:!nearby.item||canLoot(p,nearby.item),quickSalvage:salvageAssessment?.allowed,salvageReason:salvageAssessment?.reason,...(nearby.kind==='beacon'?{spent:!!run.progress.campfires[nearby.id],sealed:!!nearby.sealId&&!run.progress.seals[nearby.sealId],restCooldown:Math.ceil(campfireCooldown(run,nearby)),partyNearby:campfireNearbyCount(run,nearby),partyTotal:connectedIds(run).length}:{})}:null,
  };
}
