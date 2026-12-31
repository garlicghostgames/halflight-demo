import {isMelee,isRanged} from './damage-types.js?build=portfolio-demo-moonlit-133';
import {permanentValue} from './meta-ranks.js?build=portfolio-demo-moonlit-133';
// Authoritative combat effects use simulation time. Clients receive absolute expiry
// times only. No visual actor or particle advances the combat simulation.
import {equippedProcs,weaponElement} from './item-status.js?build=portfolio-demo-moonlit-133';

export const DURATION=Object.freeze({
  bleeding:4,fractured:4,staggered:.45,burning:3,chilled:3,frozen:1,
  shocked:3,poisoned:5,rooted:1.25,drenched:5,exposed:4,weakened:4,
  unstable:4,slowed:3,rot:5,strengthened:4
});
// [player chance, hostile chance, initial condition]
export const ELEMENTS=Object.freeze({
  physical:[.10,.08,'bleeding'],earth:[.08,.06,'fractured'],fire:[.12,.10,'burning'],
  ice:[.11,.09,'chilled'],lightning:[.10,.07,'shocked'],poison:[.12,.10,'poisoned'],
  nature:[.06,.05,'rooted'],water:[.11,.09,'drenched'],holy:[.08,.06,'exposed'],
  shadow:[.10,.08,'weakened'],arcane:[.09,.07,'unstable'],blood:[.12,.10,'bleeding'],
  slow:[.11,.09,'slowed'],curse:[.10,.08,'rot']
});
const alias={blunt:'earth',storm:'lightning',spirit:'arcane',time:'arcane',sound:'arcane',
  frost:'ice',rot:'curse',bleeding:'blood',freezing:'ice',slowed:'slow'};
const canonical=id=>alias[id]??(ELEMENTS[id]?id:'physical');
const oldArmor={knight:.25,brute:.20,crab:.20,leviathan:.25,censor:.15,slag:.25};
const oldElements={wolf:'physical',husk:'shadow',wisp:'arcane',bat:'blood',spider:'poison',knight:'physical',brute:'earth',
  crab:'physical',drowned:'water',siren:'arcane',skater:'ice',leviathan:'water',medusa:'poison',
  coalhound:'fire',salamander:'fire',censor:'shadow',firemoth:'fire',slag:'earth',pyre:'fire'};
const spellElements={warden:'earth',ranger:'nature',hexer:'fire',shade:'shadow',keeper:'holy',berserker:'blood',
  frostweaver:'ice',arbalist:'lightning',reaper:'shadow',druid:'nature',gunslinger:'fire',prism:'arcane',
  spellbow:'arcane',astral:'arcane',tempest:'lightning',bard:'arcane',alchemist:'poison',
  chronist:'arcane',tideborn:'water',puppet:'shadow'};
const cardElements={
  'iron-halo':'earth',retribution:'holy',bastion:'earth','spectral-quiver':'arcane',starfall:'arcane','pinning-shot':'nature',
  'ember-trail':'fire','infernal-core':'fire','doom-curse':'shadow','shadow-double':'shadow',nightblade:'shadow',
  'umbral-ambush':'shadow','dawn-lantern':'holy','radiant-pulse':'holy',sanctuary:'holy','ruinous-echo':'earth',
  bloodfire:'blood',warpath:'earth','glacial-orbit':'ice','winters-grasp':'ice',avalanche:'ice',
  'spectral-turret':'physical','thunder-trap':'lightning',chainstorm:'lightning','soul-wisp':'arcane',
  'grave-bloom':'shadow','soul-rend':'shadow','thorn-garden':'nature','spirit-wolf':'arcane','living-vines':'nature',
  'gravity-well':'arcane','mirror-guard':'arcane','seismic-rupture':'earth','echo-fuse':'fire',judgment:'holy',
  'phantom-arsenal':'physical',riftstep:'shadow'
};
const rank=(p,id)=>Math.min(10,Math.max(0,p?.upgradeRanks?.[id]??0));
const active=(e,id,t)=>e?.afflictions?.[id]>t;
export const inflicted=p=>1+.05*rank(p,'torment')+permanentValue(p?.metaRanks,'duration')/100;
export const healing=(e,t)=>active(e,'rot',t)?.75:1;
export const disabled=(e,t)=>active(e,'staggered',t)||active(e,'frozen',t);
export function mobility(e,t){
  if(disabled(e,t)||active(e,'rooted',t))return 0;
  if(e.slow>t)return 1; // Enemy movement already applies its stronger legacy slow.
  return active(e,'slowed',t)?.60:active(e,'chilled',t)?.72:1;
}
export function moving(p,t){p.lastCombatMove=t;}
export function clear(e){
  delete e.afflictions;delete e.afflictDots;delete e.afflictBursts;
  delete e.lastCombatMove;delete e.controlGuardUntil;
}
export function armor(e,t){
  if(!e.kind)return 0;
  let amount=e.armor??oldArmor[e.kind]??0;
  if(e.kind==='boss')amount=.2+.1*Math.min(2,Math.max(0,(e.phase??1)-1));
  else if(amount>0&&(e.elite||e.guardian))amount=Math.min(.35,Math.max(.25,amount+.10));
  return Math.max(0,Math.min(.4,amount))*(active(e,'fractured',t)?.5:1);
}
export function view(e,t){
  const a=armor(e,t),out=a?{armor:a}:{};
  let timers;
  if(e.afflictions)for(const key in e.afflictions)if(e.afflictions[key]>t)(timers??={})[key]=e.afflictions[key];
  if(e.kind){
    if(e.slow>t)(timers??={}).slowed=e.slow;
    if(e.frozen>t)(timers??={}).frozen=e.frozen;
    if(e.rooted>t)(timers??={}).rooted=e.rooted;
    if(e.stun>t&&!(e.frozen>t))(timers??={}).staggered=e.stun;
  }
  if(timers)out.afflictions=timers;
  return out;
}
// Separate random stream keeps loot, packs and room layout independent of
// whether a blow rolled a status or the area contained extra targets.
function roll(run){
  let x=run.conditionSeed??(((run.seed|0)^0x6d2b79f5)>>>0||1);
  x^=x<<13;x^=x>>>17;x^=x<<5;
  run.conditionSeed=x>>>0;
  return run.conditionSeed/4294967296;
}
export function attackType(p,sourceCard,o,t){
  if(o.element)return canonical(o.element);
  if(cardElements[sourceCard])return cardElements[sourceCard];
  {}
  const action=o.hitSource?.split(':')[1]??(p.poseAt===t?p.poseAction:null);
  if(action==='attack'||action==='charge'||action==='basic'||action==='relic'||!action&&!sourceCard)
    return canonical(weaponElement(p));
  return spellElements[p.classId]??'physical';
}
export function hostileType(e,o){
  return canonical(o.element??e?.element??(e?.kind==='boss'?(e.zone==='salt'?'water':'nature'):oldElements[e?.kind??o.enemyKind]));
}
export function outgoing(e,t){return 1+(active(e,'strengthened',t)?.15:0)-(active(e,'weakened',t)?.15:0);}
export function incoming(e,type,t){
  let x=(active(e,'exposed',t)?1.15:1)*(active(e,'shocked',t)?1.08:1);
  if(type==='lightning'&&active(e,'drenched',t))x*=1.25;
  if(type!=='physical'&&active(e,'unstable',t))x*=1.25;
  return x;
}
export function strike(p,e,type,t,crit,damageType=null){
  const distance=(p.x-e.x)**2+(p.y-e.y)**2;
  let bonus=e.hp<e.maxHp*.3?rank(p,'executioner'):0;
  if(e.elite||e.guardian||e.kind==='boss')bonus+=rank(p,'colossus');
  if(distance<=9&&(!damageType||isMelee(damageType)))bonus+=rank(p,'vanguard');
  else if(distance>=49&&(!damageType||isRanged(damageType)))bonus+=rank(p,'deadeye');
  if(!p.dash&&!p.traverse&&!(p.lastCombatMove>t-.20))bonus+=rank(p,'concentration');
  const resistance=Math.max(0,armor(e,t)-rank(p,'rend')*.03);
  return (1-resistance)*(1+.04*bonus)*(crit?2+.05*rank(p,'ferocity')+permanentValue(p.metaRanks,'critDamage')/100:1)*outgoing(p,t)*incoming(e,type,t);
}
export const guard=(p,t,gear)=>active(p,'fractured',t)?{...gear,guard:gear.guard*.5}:gear;

export const rooted=(e,t)=>active(e,'rooted',t);
const dotPower={bleeding:.10,burning:.15,poisoned:.085};
const hard=id=>id==='rooted'||id==='frozen'||id==='staggered';
function remove(e,id){
  if(e.afflictions)delete e.afflictions[id];
  if(e.afflictDots)delete e.afflictDots[id];
}
export function apply(run,e,id,source,o={}){
  if(!(DURATION[id]>0)||e.hp<=0||e.down)return false;
  const t=run.time,buff=id==='strengthened',resisted=e.kind==='boss'||e.guardian;
  let length=o.duration??DURATION[id];
  if(!buff){
    length*=inflicted(source)*(1-rank(e,'tenacity')*.05);
    if(id==='staggered')length*=1+.05*rank(source,'impact');
    if(resisted){
      if(hard(id))id='slowed';
      length*=e.kind==='boss'&&!o.guaranteed?.4:.5;
    }
  }
  if(length<=0)return false;
  if(hard(id)){
    // Shares a lockout across roots, stun and freeze. Scripted skill effects
    // still land. Repeated random rolls cannot chain-control a target.
    if(!o.guaranteed&&e.controlGuardUntil>t)return false;
    e.controlGuardUntil=t+length+(e.kind?.85:2);
    if(id==='frozen')remove(e,'chilled');
    if(e.kind){
      if(id==='rooted'){
        e.rooted=Math.max(e.rooted??0,t+length);
        if(e.lunge&&e.castUntil>t){e.castUntil=0;e.lunge=0;}
      }else{
        if(id==='frozen')e.frozen=Math.max(e.frozen??0,t+length);
        e.stun=Math.max(e.stun??0,t+length);e.castUntil=0;
      }
    }
  }
  if(id==='slowed'&&e.kind)e.slow=Math.max(e.slow??0,t+length);
  if(id==='drenched')remove(e,'burning');
  if(id==='burning')remove(e,'drenched');
  const a=e.afflictions??={};
  a[id]=Math.max(a[id]??0,t+length);
  if(dotPower[id]){
    // One damage stream per condition. Refreshing never resets the next pulse
    // and weaker hits cannot overwrite a more potent active application.
    const streams=e.afflictDots??={},prev=streams[id];
    const damage=Math.max(1,(o.damage??10)*dotPower[id]*(1+.05*rank(source,'affliction')));
    if(!prev||prev.until<=t||damage>=prev.damage){
      streams[id]={damage,source:source?.id,next:prev?.until>t?prev.next:t+1,until:a[id],fraction:prev?.until>t?prev.fraction:0};
    }else prev.until=a[id];
  }
  return true;
}
function choose(run,e,type){
  if(type==='earth'&&roll(run)<.35)return 'staggered';
  if(type==='arcane'&&roll(run)<.4)return 'weakened';
  if(type==='ice'&&(active(e,'drenched',run.time)||active(e,'chilled',run.time)))return 'frozen';
  return ELEMENTS[type][2];
}
// For n impacts with known multiplicity, at least one proc has exactly the
// un-split chance. Rapid recurrences from legacy casts share a short window.
export const normalized=(p,n)=>n<=1?p:1-Math.pow(1-p,1/n);
function countHits(e,source,o,t){
  if(o.multiHit>1)return Math.min(64,o.multiHit);
  if(source?.id==null||o.hazard)return 1;
  // No unbounded enemy-id map on the player. Incoming attacks share at most
  // eight recent actor entries. A monster records at most six party members.
  const recent=e.afflictBursts??=[];
  let oldest=0;
  for(let i=0;i<recent.length;i++){
    const r=recent[i];
    if(r.id===source.id){
      if(r.until>t)return Math.min(12,++r.count*2);
      r.until=t+.18;r.count=1;return 1;
    }
    if(r.until<recent[oldest].until)oldest=i;
  }
  recent[recent.length<8?recent.length:oldest]={id:source.id,until:t+.18,count:1};
  return 1;
}
function tryProc(run,e,source,type,base,chance,mult,damage){
  const probability=normalized(Math.min(.95,base+chance)*(e.kind==='boss'?.65:e.guardian?.8:1),mult);
  if(roll(run)>=probability)return;
  const id=choose(run,e,type);
  if(id==='exposed'&&source)apply(run,source,'strengthened',source);
  apply(run,e,id,source,{damage});
}
export function onHit(run,e,source,type,damage,o={}){
  if(o.dot||o.transferred||damage<=0||e.hp<=0)return;
  if(type!=='physical'&&active(e,'unstable',run.time))remove(e,'unstable');
  if(o.status||o.forceStatus){
    apply(run,e,o.status??o.forceStatus,source,{damage,duration:o.duration,guaranteed:!o.hazard});
    return;
  }
  const player=!!source?.classId,mult=countHits(e,source,o,run.time);
  const infusion=rank(source,'infusion')*.02+permanentValue(source?.metaRanks,'statusChance')/100;
  let base=ELEMENTS[type][player?0:1];
  if(player){
    for(const bonus of equippedProcs(source)){
      if(bonus.element===type)base+=bonus.chance;
      else tryProc(run,e,source,bonus.element,bonus.chance,infusion,mult,damage);
    }
  }
  tryProc(run,e,source,type,base,infusion,mult,damage);
}
function update(run,e,enemyDamage,playerDamage){
  if(!e.afflictions||e.hp<=0||e.down)return;
  const t=run.time;
  for(const id in e.afflictions){
    const d=e.afflictDots?.[id];
    if(d&&(d.next<=t||d.until<=t)){
      // Pro-rate the final fraction of a second, so even the first rank of
      // Torment or Tenacity is reflected in the total damage over time.
      const count=d.until<=t?d.until-(d.next-1):1+Math.floor(t-d.next);
      d.next+=count;
      const amount=d.damage*count+d.fraction,n=Math.round(amount);d.fraction=amount-n;
      // Damage already includes the original hit's per-attacker modifiers,
      // mitigation and difficulty. A tick cannot trigger more status rolls.
      if(e.kind){
        const owner=run.players.get(d.source);
        if(owner&&n>0)enemyDamage(run,e,n,owner,0,null,{dot:true,noCrit:true,noHitProc:true,transferred:true,hitSource:'status:'+id,element:id==='bleeding'?'blood':id==='burning'?'fire':'poison'});
      }else if(n>0)playerDamage(run,e,n,null,{dot:true,element:id==='bleeding'?'blood':id==='burning'?'fire':'poison'});
      if(e.hp<=0||!e.afflictions)return;
    }
    if(e.afflictions[id]<=t)remove(e,id);
  }
  for(const id in e.afflictions)return;
  delete e.afflictions;delete e.afflictDots;
}
export function tick(run,enemyDamage,playerDamage){
  for(const p of run.players.values())if(p.afflictions)update(run,p,enemyDamage,playerDamage);
  for(const e of run.enemies)if(e.afflictions)update(run,e,enemyDamage,playerDamage);
}
