import {angle,distance,deltaAngle} from './world.js?build=portfolio-demo-moonlit-133';
import {activeArmorSet,matchingWeapon,setForItem} from './armor-sets.js?build=portfolio-demo-moonlit-133';
import {WEAPONS} from './weapons.js?build=portfolio-demo-moonlit-133';

// The armour determines the attack pattern. The weapon adds a second property
// to that attack. A weapon's ordinary signature/relic remains independent.
const patterns={
  wayfarer: [2.8,.8, '#ffcc82','Pierce a line of foes.'],
  ironbound:[3.8,3.2,'#bed7ff','Bash foes away from the impact.'],
  cinderpeak:[3.6,4.2,'#ff804b','Scorch a cross with a hotter center.'],
  frostwing:[4.2,0,  '#98e8ff','Freeze a wide cone for 1s.'],
  hart:     [3.9,2.5,'#8aef87','Root a cluster for 1.8s.'],
  wolfjaw:  [3.3,4,  '#ff6978','Bite up to 3 foes, harder below half HP.'],
  moonwitch:[3.6,1.2,'#c39aff','Sweep a crescent twice.'],
  sunspire: [4.4,2.4,'#ffe47c','Burst in sunlight and heal allies near the impact.'],
  raven:    [3.7,3.8,'#b4afff','Chain lightning through up to 6 foes.'],
  tidescale:[3.9,1.8,'#63e2ee','Slow foes with a returning wave.'],
  lotus:    [4.1,4,  '#ffafdb','Draw foes into a second bloom.'],
  wraith:   [3.2,1,  '#ac92ff','Strike one foe 4 times with ghost needles.'],
  phoenix:  [4.5,4.6,'#ff9349','Detonate a fire core, then a wider blast.'],
};
const properties={warden:     ['Aegis','Gain a 12 HP shield for 3s.'],
ranger:     ['Longshot','Up to +55% damage at distance.'],
hexer:      ['Hexfire','Burn nearby foes twice.'],
shade:      ['Ambush','Deal +50% to healthy foes above 75% HP.'],
keeper:     ['Mercy','Heal the weakest nearby ally for 18.']};
const techniques=new Map();
export function setTechnique(weaponId){
  const cached=techniques.get(weaponId);
  if(cached)return cached;
  const set=setForItem({weaponId});
  if(!set)return null;
  const classId=WEAPONS[weaponId].classId;
  const [cooldown,r,color,pattern]=patterns[set.id], [title,property]=properties[classId];
  const info=Object.freeze({id:'set-'+weaponId,weaponId,classId,set:set.id,
    name:set.name+'’s '+title,description:pattern+' '+property,cooldown,r,color});
  techniques.set(weaponId,info);
  return info;
}

const hpFraction=e=>e.hp/Math.max(1,e.maxHp??e.hp);
const point=e=>({x:e.x,y:e.y});
const defaultScale={reach:1,area:1,impact:1,rejuvenation:1};
export function useSetTechnique(run,p,weapon,damage,range,engine,u=defaultScale){
  const now=run.time;
  if(!weapon||p.down||p.cooldown.setTechnique>now||p.equipment?.weapon?.weaponId!==weapon.id)return false;
  const set=activeArmorSet(p.equipment,p.classId),equipped=p.equipment.weapon;
  if(!set||matchingWeapon(set,p.classId)?.id!==weapon.id||equipped.classId&&equipped.classId!==p.classId)return false;
  const info=setTechnique(weapon.id);
  const {clearReach,move,enemyDamage,restrain,restore,effect,projectile,living}=engine;
  const visible=(a,b,d=distance(a,b))=>clearReach(run,a,angle(a,b),d)>=d;
  // Keep checks for invalid zones and cheap geometry ahead of terrain rays.
  // A chain may round a corner but each segment still needs line of sight.
  function find(from,r,filter=()=>true,cap=8,sort=(a,b)=>a.d-b.d){
    const valid=[];
    for(const e of run.enemies){
      if(e.hp<=0||e.zone!==p.zone||e.summonUntil>now||e.transitionUntil>now)continue;
      const d=distance(from,e);
      if(d<=r&&filter(e,d))valid.push({e,d});
    }
    valid.sort(sort);
    const out=[];
    for(const {e,d} of valid){
      if(visible(from,e,d))out.push(e);
      if(out.length===cap)break;
    }
    return out;
  }
  const baseRange=range;
  range*=u.reach;
  const primary=find(p,range,e=>Math.abs(deltaAngle(p.facing,angle(p,e)))<=(baseRange<5?1.28:.63),1)[0];
  if(!primary)return false;
  const center={...point(primary),zone:p.zone},dir=angle(p,center),depth=distance(p,center);
  const ux=Math.cos(dir),uy=Math.sin(dir);
  const along=e=>(e.x-p.x)*ux+(e.y-p.y)*uy;
  const across=e=>Math.abs((e.x-p.x)*uy-(e.y-p.y)*ux);
  const r=info.r?info.r*u.area:range;
  const cluster=(radius,filter,cap=8)=>[primary,...find(center,radius,(e,d)=>e!==primary&&(!filter||filter(e,d)),cap-1)];
  // Keep the aimed enemy first, even when a full formation on the edge of
  // a wider attack would otherwise consume every slot before reaching it.
  const spread=(filter,reach=range)=>[primary,...find(p,reach,(e,d)=>e!==primary&&filter(e,d),7)];
  const allies=(origin,radius)=>living(run,p.zone).filter(q=>q.hp<q.maxHp&&distance(origin,q)<=radius*u.area&&visible(origin,q));
  const heal=(q,n)=>restore(run,q,n,info.color,null,p);
  function shove(e,origin,length){
    if(e.kind==='boss'||e.guardian||!length)return;
    if(length>0)length*=u.impact; // A pull is already capped at its destination.
    const a=angle(origin,e),steps=Math.ceil(Math.abs(length)/.18);
    const dx=Math.cos(a)*length/steps,dy=Math.sin(a)*length/steps;
    for(let i=0;i<steps;i++)move(run,e,dx,dy);
  }
  let targets=[primary];
  switch(info.set){
    case 'wayfarer': case 'tidescale':targets=spread(e=>along(e)>=0&&across(e)<=r);break;
    case 'cinderpeak':
      targets=cluster(r,e=>Math.abs(along(e)-depth)<=.7||across(e)<=.7);break;
    case 'frostwing':
      targets=spread(e=>Math.abs(deltaAngle(dir,angle(p,e)))<=.84);break;
    case 'wolfjaw':
      targets=[primary,...find(center,r,e=>e!==primary,2,(a,b)=>hpFraction(a.e)-hpFraction(b.e))];break;
    case 'moonwitch':
      targets=spread((e,d)=>Math.abs(depth-d)<=r&&Math.abs(deltaAngle(dir,angle(p,e)))<=1.32,Math.min(range,depth+r));break;
    case 'raven':
      while(targets.length<6){
        const next=find(targets.at(-1),r,e=>!targets.includes(e),1)[0];
        if(!next)break;
        targets.push(next);
      }
      break;
    case 'wraith':break;
    default:targets=cluster(r);
  }
  // Snapshot every target before displacements, so each client sees the
  // same contact positions. The network event never contains enemy objects.
  const marks=targets.map((e,i)=>{
    let delay=0;
    if(info.set==='raven')delay=i*.08;
    if(info.set==='phoenix'&&distance(center,e)>2.2)delay=.5;
    return {...point(e),delay};
  });
  const damageFor=(e,ratio)=>{
    const d=distance(p,e);
    switch(p.classId){
      case 'ranger':ratio*=1+.55*Math.min(1,d/10);break;
      case 'shade':if(hpFraction(e)>.75)ratio*=1.5;break;
      
      
    }
    return Math.max(1,Math.round(damage*ratio));
  };
  function strike(e,ratio,delay=0,slow=0){
    const n=damageFor(e,ratio);
    if(delay>0)run.echoes.push({at:now+delay,owner:p,target:e,damage:n,damageAction:"set",damageWeapon:weapon.id,damageSchool:["wayfarer","ironbound","wolfjaw"].includes(info.set)?"Physical":"Magical"});
    else enemyDamage(run,e,n,p,slow,null,{damageAction:"set",damageWeapon:weapon.id,damageForm:"Area",damageSchool:["wayfarer","ironbound","wolfjaw"].includes(info.set)?"Physical":"Magical"});
  }
  const chilled=primary.frozen>now||primary.slow>now;
  for(const [i,e] of targets.entries()){
    const d=distance(center,e);
    switch(info.set){
      case 'wayfarer':strike(e,.92+.08*i);break;
      case 'ironbound':strike(e,1.12);shove(e,e===primary?p:center,1.85);break;
      case 'cinderpeak':strike(e,d<1?1.65:1.02);break;
      case 'frostwing':restrain(run,e,1,true);strike(e,.86);break;
      case 'hart':restrain(run,e,1.8);strike(e,1.03);break;
      case 'wolfjaw':strike(e,hpFraction(e)<.5?2.18:1.16);break;
      case 'moonwitch':strike(e,.68,.36);strike(e,.64);break;
      case 'sunspire':strike(e,1.07);break;
      case 'raven':strike(e,1.23-.11*i,marks[i].delay);break;
      case 'tidescale':strike(e,.72,.55-.19*Math.min(1,distance(p,e)/range));strike(e,.62,0,1.3);break;
      case 'lotus':strike(e,1.11,.4);strike(e,.68);shove(e,center,-Math.max(0,d-.52));break;
      case 'wraith':for(let j=0;j<4;j++)strike(e,.58,.14*j);break;
      case 'phoenix':strike(e,1.39,.5);if(!marks[i].delay)strike(e,1.04);break;
    }
  }
  if(info.set==='sunspire')for(const q of allies(center,4))heal(q,12);
  // Only set damage uses this property. These extra shots don't recursively
  // start a basic attack, a class technique, or a second weapon signature.
  function bolt(e,speed,ratio,delay,extra){
    projectile(run,p,angle(p,e),Math.max(baseRange,(distance(p,e)+.75)/u.reach),speed,damageFor(e,ratio),{
      attack:p.classId+':set',weaponId:weapon.id,r:.3,color:info.color,noMultishot:true,launch:now+delay,...extra,
    });
  }
  switch(p.classId){
    case 'warden':{
      const s=p.statuses;
      s.soulShield=Math.max(s.soulShieldUntil>now?s.soulShield:0,Math.round(12*u.rejuvenation));
      s.soulShieldUntil=Math.max(s.soulShieldUntil??0,now+3);
      break;
    }
    case 'hexer':
      for(const e of cluster(1.75*u.area,null,5)){strike(e,.21,.23);strike(e,.21,.46);}
      break;
    case 'keeper':{
      const ally=allies(p,8).sort((a,b)=>hpFraction(a)-hpFraction(b))[0];
      if(ally)heal(ally,18);
      break;
    }
    
    
    
    
    
    
    
    
    
    
    
    
    
  }
  p.cooldown.setTechnique=now+info.cooldown;
  effect(run,p.zone,'setTechnique',p.x,p.y,{
    set:info.set,weaponId:weapon.id,classId:p.classId,owner:p.id,tx:center.x,ty:center.y,
    targets:marks,direction:dir,r,range,color:info.color,accent:weapon.accent,duration:.78,
  });
  return true;
}
