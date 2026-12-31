import {REGIONS,passable,seeded,tileAt} from './world.js?build=portfolio-demo-moonlit-133';
import {roamSafe,roamSameRoom} from './roaming.js?build=portfolio-demo-moonlit-133';
import {regionalTheme} from './regional-packs.js?build=portfolio-demo-moonlit-133';
import {onTempleApproach} from './temple-paths.js?build=portfolio-demo-moonlit-133';

// The server owns the complete pulse. Warnings and hit windows use the same
// run clock in each client, regardless of local animation or network speed.
function field(kind,element,status,r,warning,active,cooldown,damage,push=0){
  return {kind,element,status,r,warning,active,cooldown,damage,push};
}
const forest={
  poison:field('foxglove-spores','poison','poisoned',2.85,1.3,2.3,8,8),
  nature:field('grasping-roots','nature','rooted',2.2,1.1,.55,8,10),
  arcane:field('shattered-runestones','arcane','unstable',2.65,1.5,.46,7,18),
  curse:field('cursed-graves','shadow','rot',2.45,1.45,1.9,9,12)
};
const regions={forest,
cave:forest,
coast:{
    water:field('riptide-surges','water','drenched',2.6,1.35,.7,7,13,2.4),
    slow:field('sucking-silt','earth','slowed',2.95,1.15,2.5,8,7,-1.3),
    freezing:field('rime-vents','ice','chilled',2.25,1.5,.68,7,16),
    curse:field('drowned-relics','shadow','weakened',2.55,1.55,1.8,9,12)
  }};
export const REGION_HAZARDS=Object.fromEntries(Object.values(regions).flatMap(region=>Object.values(region).map(d=>[d.kind,d])));

// Keep the encounter links and per-pulse victim list off the wire.
const states=new WeakMap();
const near=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2<r*r;
const unsafeTiles=new Set(['void','water','lava','cliff','escarpment','wall','gate','ashbridge','bridge','boardwalk']);
function clearFootprint({zone,x,y,r},progress){
  // Give players an escape margin, including on the diagonal. A centre-only
  // query would let a circle hang out over water or across a ledge.
  const margin=r+.75;
  if(!passable(zone,x,y,progress,margin))return false;
  for(let j=Math.floor(y-margin);j<=y+margin;j++)for(let i=Math.floor(x-margin);i<=x+margin;i++){
    const dx=Math.max(0,Math.abs(i+.5-x)-.5),dy=Math.max(0,Math.abs(j+.5-y)-.5);
    if(dx*dx+dy*dy<=margin*margin&&unsafeTiles.has(tileAt(zone,i,j)))return false;
  }
  return true;
}
function clearAccess(run,h){
  const {zone,r}=h,progress=run.progress;
  if(roamSafe(h,r,zone)||near(h,REGIONS[zone].spawn,18+r)||onTempleApproach(zone,h.x,h.y,r+1))return false;
  {}
  if(REGIONS[zone].props.some(p=>p.kind!=='seal'&&near(h,p,r+(p.kind==='merchant'?16:p.kind==='cache'?4:7))))return false;
  if(progress.shopSites.some(s=>s.zone===zone&&near(h,s,r+16))||
     progress.campfireSites.some(s=>s.zone===zone&&near(h,s,r+12))||
     progress.shrines.some(s=>s.zone===zone&&near(h,s,r+6))||
     progress.sealSites.some(s=>s.zone===zone&&near(h,s,r+6)))return false;
  return !run.containers[zone]?.some(c=>near(h,c,r+1.35));
}
function linksFor(run,h){
  const fights=run.fights.filter(f=>f.zone===h.zone&&near(f,h,f.radius+h.r+1)).map(f=>f.id);
  const seals=run.progress.sealSites.filter(s=>s.zone===h.zone&&near(s,h,16+h.r)).map(s=>s.id);
  return {fights,seals,struck:new Set()};
}
function cleared(run,state){
  for(const id of state.fights)if(run.encounters[id]?.done||run.progress[id]===true)return true;
  for(const id of state.seals)if(run.progress.seals[id])return true;
  return false;
}
export function placeRegionHazards(run){
  const rand=seeded(run.seed^0x2ecd8fb9),placed=[];
  // Only sample the flanks of reachable encounters and established patrols.
  // No new pathfinding, no temple rooms, no consumption of the loot/AI RNG.
  function flank(anchor,minimum,maximum,attempts,missing){
    const zone=anchor.zone,region=regions[zone];
    if(!region)return;
    const phase=rand()*Math.PI*2;
    for(let i=0;i<attempts;i++){
      const a=phase+i*2.39996323,d=minimum+rand()*(maximum-minimum);
      const x=Math.floor(anchor.x+Math.cos(a)*d)+.5,y=Math.floor(anchor.y+Math.sin(a)*d)+.5;
      const {kind,r}=region[regionalTheme(zone,x,y)];
      if(missing&&!missing.has(kind))continue;
      const h={id:placed.length+1,zone,kind,x,y,r,dir:a%(Math.PI*2),start:0,hit:0,end:0,ready:0};
      if(!roamSameRoom(zone,anchor,h)||unsafeTiles.has(tileAt(zone,x,y))||
         placed.some(p=>p.zone===zone&&near(p,h,p.r+r+7))||
         !clearAccess(run,h)||!clearFootprint(h,run.progress))continue;
      // An unobstructed approach keeps a site out of isolated pockets.
      let open=true;
      for(let step=1;step<d;step++)if(!passable(zone,anchor.x+(x-anchor.x)*step/d,anchor.y+(y-anchor.y)*step/d,run.progress,.28)){open=false;break;}
      if(!open)continue;
      const state=linksFor(run,h);
      if(cleared(run,state))continue;
      states.set(h,state);
      placed.push(h);
      missing?.delete(kind);
      return h;
    }
  }
  const graveyard=run.fights.find(f=>f.id==='hollowrest');
  // The ruined perimeter encloses a much smaller open burial court.
  if(graveyard&&!flank(graveyard,3.75,6.2,72))flank(graveyard,0,5,72);
  for(const f of run.fights)if(f!==graveyard)flank(f,5.5,12,16);
  const patrols=run.roamSites.slice();
  for(let i=patrols.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));
    [patrols[i],patrols[j]]=[patrols[j],patrols[i]];
  }
  for(const p of patrols){
    if(placed.length>=48)break;
    flank(p,2,9,12);
  }
  // A camp or a busy chest cluster can crowd out an entire coastal theme.
  // Retry closer to known walkable anchors, keeping every safety check.
  const outdoor=run.chapter===2?'coast':'forest';
  const missing=new Set(Object.values(regions[outdoor]).map(d=>d.kind));
  for(const h of placed)if(h.zone===outdoor)missing.delete(h.kind);
  if(missing.size)for(const anchor of [...run.fights,...patrols]){
    if(anchor.zone===outdoor)flank(anchor,1,9,36,missing);
    if(!missing.size)break;
  }
  return placed;
}

function displace(run,p,h,push,move){
  const pull=push<0,a=pull?Math.atan2(h.y-p.y,h.x-p.x):h.dir;
  const length=pull?Math.min(-push,Math.hypot(h.y-p.y,h.x-p.x)):push;
  const count=Math.ceil(length/.18);
  if(!count)return;
  const dx=Math.cos(a)*length/count,dy=Math.sin(a)*length/count;
  for(let i=0;i<count;i++)move(run,p,dx,dy);
}
export function updateRegionHazards(run,playerDamage,move,effect){
  const fields=run.regionHazards,t=run.time;
  if(!fields?.length)return;
  for(let i=fields.length-1;i>=0;i--){
    const h=fields[i],def=REGION_HAZARDS[h.kind];
    let state=states.get(h);
    if(!state){state=linksFor(run,h);states.set(h,state);}
    // Retire a live trap immediately when its encounter or seal clears,
    // including during wind-up. A second pass through the area stays safe.
    if(cleared(run,state)){fields.splice(i,1);continue;}
    if(t<h.hit||t>=h.end&&t<h.ready)continue;
    if(t<h.end&&state.sounded!==h.hit){
      state.sounded=h.hit;
      effect?.(run,h.zone,'regionHazard',h.x,h.y,{style:h.kind});
    }
    for(const p of run.players.values()){
      if(p.zone!==h.zone||!p.connected||p.down||p.traverse||p.upgradeOffer)continue;
      if(t>=h.ready){
        if(!near(p,h,h.r+4.5)||!roamSameRoom(h.zone,p,h))continue;
        h.start=t;h.hit=t+def.warning;h.end=h.hit+def.active;h.ready=h.end+def.cooldown;
        state.struck.clear();
        break;
      }
      if(!near(p,h,h.r)||state.struck.has(p.id))continue;
      // A successful dodge beats the whole pulse, including lingering fields.
      state.struck.add(p.id);
      if(p.dash||p.statuses.evade>t)continue;
      const dealt=playerDamage(run,p,def.damage,null,{element:def.element,status:def.status,hazard:true,hazardKind:def.kind,damageForm:"Area"});
      if(def.push&&dealt>0&&!p.down)displace(run,p,h,def.push,move);
    }
  }
}
