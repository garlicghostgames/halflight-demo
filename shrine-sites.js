import {onTempleApproach} from './temple-paths.js?build=portfolio-demo-moonlit-133';
import { MAPS, seeded } from './world.js?build=portfolio-demo-moonlit-133';
import { mountainTier } from './roaming.js?build=portfolio-demo-moonlit-133';

const names={
  forest:['Thornlight Obelisk','Obelisk of the Pale Hart','Hallowed Yew Obelisk','Obelisk of the Lost Lantern','Blackroot Obelisk','Obelisk of the First Dawn','Obelisk of the Wandering Pilgrim','Silverleaf Obelisk','Obelisk of the Withered Bough','Obelisk of the Duskhollow'],
  cave:['Obelisk of Echoes','Obelisk of the Veiled Moon','Candlewell Obelisk','Whispering Obelisk','Obelisk of Still Stone','Obelisk of the Crystal Vigil','Obelisk of the Hollow Veil','Obelisk of the Quiet Passage','Obelisk of Buried Stars','Obelisk of the Glimmering Deep'],
  coast:['Obelisk of the Last Tide','Obelisk of Deep Bells','Obelisk of the Pearl Diver','Obelisk of the Salt Star','Obelisk of the White Gull','Obelisk of the Moonlit Shoal','Obelisk of the Sundered Mast','Obelisk of the Silver Current','Obelisk of the Sunken Crown','Obelisk of the Silent Reef'],
  cinder:['Obelisk of the First Spark','Obelisk of Red Glass','Obelisk of Fallen Embers','Obelisk of the Anvil','Obelisk of the Ashen Sun','Obelisk of the Cinder Crown','Obelisk of the Ember Veil','Obelisk of the Molten Dawn','Obelisk of the Silent Forge','Obelisk of the Blackened Peak']
};
const cache=new Map();
const offGround=new Set(['water','void','cliff','wall','lava','escarpment','bridge','ashbridge','boardwalk']);
const large=new Set(['lighthouse','shrine','seaGraves','leviathanBones','furnace','ashArch','saltArch','hoist','fishHut','tideMill','house','ashHouse','moonTallArch','moonArch','moonStatue','wreck']);
const near=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2<r*r;

// Stamp exclusions on integer walking nodes. A separate mask for the shrine
// footprint keeps a narrow but traversable path usable for reaching a clearing.
function exclude(grid,w,h,p,r){
  for(let y=Math.max(0,Math.ceil(p.y-r));y<=Math.min(h-1,p.y+r);y++){
    const dx=Math.sqrt(Math.max(0,r*r-(p.y-y)**2));
    grid.fill(1,y*w+Math.max(0,Math.ceil(p.x-dx)),y*w+Math.min(w,Math.floor(p.x+dx)+1));
  }
}
function clearings(zone){
  if(cache.has(zone))return cache.get(zone);
  const {width:w,height:h,spawn,tiles,props,blockerCells}=MAPS[zone];
  const blocked=new Uint8Array(w*h),occupied=new Uint8Array(w*h);
  for(let y=1;y<h;y++)for(let x=1;x<w;x++){
    const i=y*w+x;
    for(const k of [i,i-1,i-w,i-w-1]){
      const t=tiles[k];
      if(t==='bridge'||t==='boardwalk')occupied[i]=1;
      else if(offGround.has(t)){blocked[i]=1;break;}
    }
  }
  // Clearance at both ends of a unit step also covers the player's radius
  // between nodes, including corners of circular collision footprints.
  for(const list of blockerCells.values())for(const p of list)exclude(blocked,w,h,p,p.r+.65);
  for(const p of props){
    exclude(occupied,w,h,p,p.id?14:large.has(p.kind)?8:zone==='coast'?3.25:4.25);
    if(p.arrival&&['ladder','drop'].includes(p.kind))exclude(occupied,w,h,p.arrival,10);
  }
  exclude(occupied,w,h,spawn,23);
  const queue=new Int32Array(w*h),seen=new Uint8Array(w*h);
  let n=0;
  function visit(i){
    if(!seen[i]&&!blocked[i]&&i>w&&i<w*(h-1)&&i%w>0&&i%w<w-1){
      seen[i]=1;queue[n++]=i;
    }
  }
  visit(spawn.y*w+spawn.x);
  const ladders=new Map(props.filter(p=>p.kind==='ladder').map(p=>[p.y*w+p.x,p.arrival.y*w+p.arrival.x]));
  // The coast has narrow, winding sandbars. Use every node there and keep
  // a three-unit landing circle. Other biomes have room for four.
  const radius=zone==='coast'?3:4;
  const out=[];
  for(let head=0;head<n;head++){
    const i=queue[head],x=i%w,y=Math.floor(i/w);
    visit(i-1);visit(i+1);visit(i-w);visit(i+w);
    if(ladders.has(i))visit(ladders.get(i));
    if((zone!=='coast'&&(x%2||y%2))||occupied[i]||onTempleApproach(zone,x,y,3)||x<5||y<5||x>=w-5||y>=h-5)continue;
    let clear=true;
    for(let dy=-radius;dy<=radius&&clear;dy++)for(let dx=-radius;dx<=radius;dx++){
      const k=i+dy*w+dx;
      if(blocked[k]||offGround.has(tiles[k])){clear=false;break;}
    }
    if(clear)out.push({zone,x,y});
  }
  cache.set(zone,out);
  return out;
}

function pool(run,zone){
  const {width:w,height:h}=MAPS[zone],busy=new Uint8Array(w*h);
  const hold=(points,r)=>{for(const p of points??[])if(p.zone===zone)exclude(busy,w,h,p,r);};
  hold(run.progress.sealSites,18);
  hold(run.progress.campfireSites,14);
  hold(run.progress.shopSites,14);
  for(const p of run.fights)if(p.zone===zone)exclude(busy,w,h,p,p.radius+2);
  for(const p of run.containers[zone])exclude(busy,w,h,p,p.kind==='chest'?7:5);
  for(const p of run.roamSites)if(p.zone===zone){
    exclude(busy,w,h,p,7);
    for(const member of p.members)exclude(busy,w,h,member,6);
  }
  return clearings(zone).filter(p=>!busy[p.y*w+p.x]);
}

export const MIN_OBELISKS=5,MAX_OBELISKS=10;
function drawCount(rng){
  // Divide the 32-bit generator into six equal buckets. Reject the four
  // excess states instead of slightly biasing one of the six allowed counts.
  const span=MAX_OBELISKS-MIN_OBELISKS+1,bucket=Math.floor(0x100000000/span);
  let roll;do roll=Math.floor(rng()*0x100000000);while(roll>=bucket*span);
  return MIN_OBELISKS+Math.floor(roll/bucket);
}

function packSites(count,zones,candidates,chapter,rng,minGap,far=false){
  const result=[];
  for(let i=0;i<count;i++){
    // Hollowwood keeps at least one site in each accessible region, with
    // remaining spots preferring the forest. Later chapters spread their
    // first three sites over the same districts as the original generator.
    const preferred=zones[i]??zones[0];
    const order=[preferred,...zones.filter(z=>z!==preferred)];
    let chosen=null;
    for(const zone of order){
      const options=candidates[zone];
      const sector=p=>Math.min(2,Math.floor(p.x*3/MAPS[zone].width));
      const district=chapter>1&&i<3?options.filter(p=>sector(p)===i):options;
      const groups=district!==options&&district.length?[district,options]:[options];
      for(const choices of groups){
        // Retain the original comfortable spacing, relaxing it only to the
        // existing minimum when room is scarce. Never relax terrain, clearance
        // or critical-object exclusions to hit a requested count.
        for(const gap of [62,32,18,12].filter(d=>d>=minGap)){
          const sites=choices.filter(p=>result.every(s=>s.zone!==zone||!near(p,s,gap)));
          if(!sites.length)continue;
          if(far&&result.some(s=>s.zone===zone)){
            let best=-1,spread=[];
            for(const p of sites){
              const nearest=Math.min(...result.filter(s=>s.zone===zone).map(s=>(p.x-s.x)**2+(p.y-s.y)**2));
              if(nearest>best){best=nearest;spread=[p];}else if(nearest===best)spread.push(p);
            }
            chosen=spread[Math.floor(rng()*spread.length)];
          }else chosen=sites[Math.floor(rng()*sites.length)];
          break;
        }
        if(chosen)break;
      }
      if(chosen)break;
    }
    if(!chosen)return null;
    result.push(chosen);
  }
  return result;
}

export function placeShrines(run){
  const chapterSeed=run.seed^Math.imul(run.chapter,0x27d4eb2d);
  const rng=seeded(Math.imul(chapterSeed^0x967cb617,0x9e3779b9));
  const curses=seeded(Math.imul(chapterSeed^0x8c07ebd5,0x85ebca6b));
  const count=drawCount(rng);
  const zones=run.chapter===2?['coast']:['forest','cave'];
  const candidates=Object.fromEntries(zones.map(z=>[z,pool(run,z)]));
  // Retry unlucky greedy arrangements without changing the already drawn
  // count or consuming the independent curse/reward/combat streams. A
  // farthest-first packing is the deterministic bounded backup.
  let sites=packSites(count,zones,candidates,run.chapter,rng,18);
  for(let retry=0;!sites&&retry<12;retry++)sites=packSites(count,zones,candidates,run.chapter,rng,18,retry>5);
  for(let retry=0;!sites&&retry<24;retry++)sites=packSites(count,zones,candidates,run.chapter,rng,12,retry>7);
  if(!sites)throw Error('No reachable Obelisk layout for '+count+' sites in chapter '+run.chapter);
  const result=[];
  for(const [i,spot] of sites.entries()){
    const titles=names[spot.zone].filter(name=>!result.some(s=>s.name===name));
    const name=titles[Math.floor(rng()*titles.length)];
    result.push({...spot,id:'shrine-'+(i+1),kind:'offering',name,cursed:curses()<.35});
  }
  return result;
}
