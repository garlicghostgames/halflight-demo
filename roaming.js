
import {REGIONS,MAPS,MAP_SCALE,seeded,distance,passable,tileAt} from './world.js?build=portfolio-demo-inventory-128';
import {PATROL_POOLS,balancePatrolPack} from './enemy-mix.js?build=portfolio-demo-inventory-128';

export const ROAM_ACTIVATE_RADIUS=22;
const forest=REGIONS.forest;
const sanctuaries=forest.props.filter(p=>['beacon','portal','npc'].includes(p.kind));
const protectedRadius=p=>p.id==='town'||p.id==='mara'?29:p.id==='camp'?30:22;
export function roamSafe(p,padding=0,zone=p.zone??'forest'){
  if(zone==='forest')return sanctuaries.some(s=>distance(s,p)<protectedRadius(s)+padding);
  return REGIONS[zone].props.some(s=>['portal','beacon','merchant','altar'].includes(s.kind)&&distance(s,p)<Math.max(5,(s.kind==='portal'?18:15)+padding));
}
// Patrols do not cross a temple gate into the next room, even after unlock.
const templeRoom=y=>y<23*MAP_SCALE?0:y<37*MAP_SCALE?1:y<46*MAP_SCALE?2:3;
export function mountainTier(y){return y>=278?0:y>=166?1:2;}
export function roamSameRoom(zone,a,b){return zone==='ash'||zone==='salt'?(a.y<89)===(b.y<89):zone!=='temple'||templeRoom(a.y)===templeRoom(b.y);}
export function roamLineClear(zone,a,b,progress){
  if(!roamSameRoom(zone,a,b))return false;
  if(zone==='forest')return true;
  const d=distance(a,b),steps=Math.max(1,Math.ceil(d/.5));
  for(let i=0;i<=steps;i++)if(!passable(zone,a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps,progress,.18))return false;
  return true;
}

// Build a connected set of walkable candidate points once. A seed then chooses
// a different set of locations across the whole forest, not just named fights.
let bins;
function candidateBins(){
  if(bins)return bins;
  const {width,height}=MAPS.forest,visited=new Uint8Array(width*height),queue=[];
  function add(x,y){
    if(x<2||y<2||x>=width-2||y>=height-2||visited[y*width+x]||!passable('forest',x,y,{},.48))return;
    visited[y*width+x]=1;queue.push({x,y});
  }
  add(forest.spawn.x,forest.spawn.y);
  for(let i=0;i<queue.length;i++){
    const p=queue[i];
    for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]])if(passable('forest',p.x+dx*.5,p.y+dy*.5,{},.48))add(p.x+dx,p.y+dy);
  }
  bins=new Map();
  for(const p of queue){
    if(p.x%4||p.y%4||roamSafe(p,3))continue;
    const key=Math.floor(p.x/27)+':'+Math.floor(p.y/27);
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push({...p,road:['road','slate','bridge'].includes(tileAt('forest',p.x,p.y))});
  }
  return bins;
}
const kinds=PATROL_POOLS.forest;
export function placeRoamSites(run){
  if(run.chapter===2||run.chapter===3){
    const patrols=[];
    addRegionalPatrols(run,'coast',patrols);
    return patrols;
  }
  const rand=seeded(run.seed^0x7ec5a896),sites=[],fights=run.fights.filter(e=>e.zone==='forest');
  const safe=p=>!roamSafe(p,3)&&(run.progress.shopSites??[]).every(shop=>shop.zone!=='forest'||distance(shop,p)>=20)&&fights.every(e=>distance(e,p)>=e.radius+ROAM_ACTIVATE_RADIUS+2)&&
    run.progress.campfireSites.every(f=>f.zone!=='forest'||distance(f,p)>=17)&&
    !forest.props.some(q=>q.id&&q.kind!=='seal'&&distance(p,q)<8)&&
    !run.containers.forest.some(box=>distance(box,p)<3.2)&&sites.every(s=>distance(s,p)>=19);
  function make(p){
    const id=sites.length,pack=1+(rand()<.48?1:0);
    const members=Array.from({length:pack},(_,index)=>{
      let x=p.x,y=p.y;
      if(index){for(let i=0;i<10;i++){
        const a=rand()*Math.PI*2,r=1.8+rand()*2.5,q={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r};
        if(passable('forest',q.x,q.y,{},.5)&&!roamSafe(q,1)){x=q.x;y=q.y;break;}
      }}
      return {kind:kinds[Math.floor(rand()*kinds.length)],x,y,defeated:false,defeatedAt:null,spawned:false,generation:0};
    });
    sites.push({id,zone:'forest',x:p.x,y:p.y,members:balancePatrolPack(members,'forest',run.seed+id)});
  }
  // Alternate open terrain and paths. One group per inhabited cell; jitter and
  // exclusion distances prevent patrols from forming a conspicuous grid.
  for(const list of candidateBins().values()){
    const roadFirst=rand()<.36,choices=list.map(p=>({p,rank:rand()+(p.road===roadFirst?1:0)})).sort((a,b)=>b.rank-a.rank);
    const point=choices.find(({p})=>safe(p))?.p;if(point)make(point);
  }
  // Add patrols to particularly long quiet road segments if they remain clear.
  for(const path of forest.paths)for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[X,Y]=path[i],len=Math.hypot(X-x,Y-y);
    for(let d=11+rand()*9;d<len;d+=24+rand()*9){
      const p={x:Math.round(x+(X-x)*d/len),y:Math.round(y+(Y-y)*d/len)};
      if(passable('forest',p.x,p.y,{},.5)&&sites.every(s=>distance(s,p)>26)&&safe(p))make(p);
    }
  }
  addRegionalPatrols(run,'cave',sites);
  return sites;
}


const regionalBins=new Map();
const unlockedGates={vestibule:true,runes:true,braziers:true};
function regionalCandidates(zone){
  if(regionalBins.has(zone))return regionalBins.get(zone);
  const region=REGIONS[zone],{width,height}=MAPS[zone],visited=new Uint8Array(width*height),queue=[];
  function add(x,y){
    if(x<2||y<2||x>=width-2||y>=height-2||visited[y*width+x]||!passable(zone,x,y,unlockedGates,.48))return;
    visited[y*width+x]=1;queue.push({x,y});
  }
  add(region.spawn.x,region.spawn.y);
  for(let i=0;i<queue.length;i++){
    const p=queue[i];
    for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]])if(passable(zone,p.x+dx*.5,p.y+dy*.5,unlockedGates,.48))add(p.x+dx,p.y+dy);
  }
  const bins=new Map();
  for(const p of queue){
    // Keep Morcant's chamber free of ordinary patrols and never summon in a gate.
    if(p.x%4||p.y%4||(zone==='salt'||zone==='ash')&&p.y<96||zone==='temple'&&(templeRoom(p.y)===0||[23,37,46].some(y=>Math.abs(p.y-y*MAP_SCALE)<6))||roamSafe(p,3,zone))continue;
    const key=Math.floor(p.x/22)+':'+Math.floor(p.y/22);
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push(p);
  }
  regionalBins.set(zone,bins);return bins;
}
function addRegionalPatrols(run,zone,sites){
  const region=REGIONS[zone],rand=seeded(run.seed^(zone==='cave'?0x1bc883ef:0xa5dabb91));
  const kinds=PATROL_POOLS[zone];
  const fights=run.fights.filter(e=>e.zone===zone),fires=run.progress.campfireSites.filter(f=>f.zone===zone);
  // The narrow paths between POIs often have no room for a full 22-tile
  // trigger radius. Place lookouts there with shorter activation ranges so
  // they never wake up while the party is still inside a neighboring POI.
  const clearance=p=>fights.reduce((gap,e)=>Math.min(gap,distance(e,p)-e.radius-2),ROAM_ACTIVATE_RADIUS);
  const safe=p=>!roamSafe(p,3,zone)&&clearance(p)>=12&&
    fires.every(f=>distance(f,p)>=17)&&(run.progress.shopSites??[]).every(s=>s.zone!==zone||distance(s,p)>=18)&&
    !region.props.some(q=>q.id&&q.kind!=='seal'&&distance(p,q)<8)&&
    !run.containers[zone].some(box=>distance(box,p)<3.2)&&sites.every(s=>s.zone!==zone||distance(s,p)>=17);
  for(const list of regionalCandidates(zone).values()){
    const choices=list.map(p=>({p,rank:rand()})).sort((a,b)=>b.rank-a.rank);
    const p=choices.find(({p})=>safe(p))?.p;if(!p)continue;
    const members=[{kind:kinds[Math.floor(rand()*kinds.length)],x:p.x,y:p.y,defeated:false,defeatedAt:null,spawned:false,generation:0}];
    // Occasional regional pairs; each member's own point must be safe and same-room.
    if(rand()<.3){
      for(let i=0;i<10;i++){
        const a=rand()*Math.PI*2,r=2.2+rand()*2.1,q={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r};
        if(!passable(zone,q.x,q.y,unlockedGates,.5)||!roamLineClear(zone,p,q,unlockedGates)||!safe(q))continue;
        members.push({kind:kinds[Math.floor(rand()*kinds.length)],x:q.x,y:q.y,defeated:false,defeatedAt:null,spawned:false,generation:0});break;
      }
    }
    sites.push({id:sites.length,zone,x:p.x,y:p.y,activateRadius:clearance(p),members:balancePatrolPack(members,zone,run.seed+sites.length)});
  }
}
