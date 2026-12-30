import {onTempleApproach} from './temple-paths.js?build=portfolio-demo-shoreline-127';
import { MAPS, seeded } from './world.js?build=portfolio-demo-shoreline-127';
import { mountainTier } from './roaming.js?build=portfolio-demo-shoreline-127';

const names={
  forest:['Thornlight Shrine','Shrine of the Pale Hart','Hallowed Yew','Shrine of the Lost Lantern','Blackroot Shrine'],
  cave:['Shrine of Echoes','Shrine of the Veiled Moon','The Candlewell','Whispering Shrine','Shrine of Still Stone'],
  coast:['Shrine of the Last Tide','Shrine of Deep Bells','Shrine of the Pearl Diver','Shrine of the Salt Star','Shrine of the White Gull'],
  cinder:['Shrine of the First Spark','Shrine of Red Glass','Shrine of Fallen Embers','Shrine of the Anvil','Shrine of the Ashen Sun']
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

export function placeShrines(run){
  const chapterSeed=run.seed^Math.imul(run.chapter,0x27d4eb2d);
  const rng=seeded(Math.imul(chapterSeed^0x967cb617,0x9e3779b9));
  const curses=seeded(Math.imul(chapterSeed^0x8c07ebd5,0x85ebca6b));
  const count=3+Math.floor(rng()*3),result=[];
  const zones=run.chapter===2?['coast']:['forest','cave'];
  const candidates=Object.fromEntries(zones.map(z=>[z,pool(run,z)]));
  for(let i=0;i<count;i++){
    const zone=zones[i]??zones[0];
    const options=candidates[zone];
    const sector=p=>Math.min(2,Math.floor(p.x*3/MAPS[zone].width));
    const district=run.chapter>1&&i<3?options.filter(p=>sector(p)===i):options;
    const choices=district.length?district:options;
    const apart=d=>choices.filter(p=>result.every(s=>s.zone!==zone||!near(p,s,d)));
    let sites=apart(62);
    if(!sites.length)sites=apart(32);
    if(!sites.length)sites=apart(18);
    if(!sites.length)sites=options.filter(p=>result.every(s=>s.zone!==zone||!near(p,s,12)));
    if(!sites.length)throw Error('No reachable shrine clearing in '+zone);
    const spot=sites[Math.floor(rng()*sites.length)];
    const titles=names[zone].filter(name=>!result.some(s=>s.name===name));
    const name=titles[Math.floor(rng()*titles.length)];
    result.push({...spot,id:'shrine-'+(i+1),kind:'offering',name,cursed:curses()<.35});
  }
  return result;
}
