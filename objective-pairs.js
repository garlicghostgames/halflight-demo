import {MAPS,REGIONS,distance,passable} from './world.js?build=portfolio-demo-shoreline-127';
import {mountainTier,roamLineClear} from './roaming.js?build=portfolio-demo-shoreline-127';

// Pair letters remain readable on a crowded map and without color perception.
const colors=['#68eddb','#ffad69','#da9aff','#b4ed72','#ff869e','#77b7ff','#ffe275','#80e9ff','#ffa3dd','#c3b8ff'];
const localNames={
  forest:['Thornwalk','Wolfswood','Tallow Hill','Crows’ Refuge','Hunter’s Trace','The Winding Yew','Grimhollow','The Lost Mill','Stillwater','Hunter’s Grave'],
  coast:['Rookery Shoal','The Breakers','Keel Strand','Spindrift','Lowwater','Tern Point','Drowned Moor','Siren’s Wake','Black Shoal','Pearl Dunes'],
  cinder:['Charcoal Ridge','Ashfall','The Slag Kilns','Red Scar','The Black Forge','Ember Hollow','Bellows Bend','Furnace Row','Soot Road','The Scoria Fields']
};
const navigation=new Map();
const empty={};
const formationSpace=new Map();
function roomForPack(zone,p){
  const key=zone+'-'+p.x+'-'+p.y;
  if(!formationSpace.has(key)){
    let rays=0;
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      const q={zone,x:p.x+9*Math.cos(a),y:p.y+9*Math.sin(a)};
      if(passable(zone,q.x,q.y,empty,.45)&&roamLineClear(zone,p,q,empty))rays++;
    }
    formationSpace.set(key,rays);
  }
  return formationSpace.get(key);
}
// Walk from the objective, on its own side of any water or cliffs. Cache only
// static walkability. The selection and the encounter list belong to the run.
function nearbyLand(seal){
  const {zone,x,y}=seal,{width:w,height:h}=MAPS[zone];
  if(!navigation.has(zone))navigation.set(zone,{open:new Uint8Array(w*h),seen:new Int32Array(w*h),queue:new Int32Array(w*h),gen:0});
  const nav=navigation.get(zone),{open,seen,queue}=nav,gen=++nav.gen;
  const origin=Math.round(y)*w+Math.round(x);
  queue[0]=origin;seen[origin]=gen;
  let head=0,tail=1;
  const steps=[-1,1,-w,w];
  for(let depth=0;head<tail&&depth<88;depth++){
    const stop=tail;
    while(head<stop){
      const cell=queue[head++];
      for(const step of steps){
        const k=cell+step;
        if(seen[k]===gen||k<w||k>=w*(h-1))continue;
        const u=k%w,v=Math.floor(k/w);
        if(u<1||u>=w-1||zone==='cinder'&&mountainTier(v)!==mountainTier(y))continue;
        if(!open[k])open[k]=passable(zone,u,v,{},.45)?1:2;
        if(open[k]===2)continue;
        seen[k]=gen;queue[tail++]=k;
      }
    }
  }
  return {queue,tail,w,reachable:f=>seen[Math.round(f.y)*w+Math.round(f.x)]===gen};
}

function approach(run,seal,local,used,index){
  const {zone}=seal,land=nearbyLand(seal);
  const nearest=local.filter(e=>!e.optional&&!used.has(e.id)&&land.reachable(e)&&distance(e,seal)<=69)
    .sort((a,b)=>distance(a,seal)-distance(b,seal))[0];
  if(nearest)return nearest;
  // A remote seal still needs its own second fight. Place a themed pack in
  // reachable open space, never across a cliff or at another seal's feet.
  const {spawn,props}=REGIONS[zone],{queue,tail,w}=land;
  const landmarks=props.filter(p=>p.kind!=='seal'&&p.id);
  let best,score=Infinity;
  for(let j=0;j<tail;j+=3){
    const p={x:queue[j]%w,y:Math.floor(queue[j]/w)};
    const d=distance(p,seal);
    if(d<22||d>68||distance(p,spawn)<24)continue;
    let value=Math.abs(42-d)+j/tail*5;
    if(value>=score||landmarks.some(q=>distance(q,p)<9))continue;
    const gap=Math.min(...local.map(q=>distance(q,p)-q.radius));
    if(gap<7||!passable(zone,p.x,p.y,empty,.8))continue;
    value+=Math.max(0,15-gap)*13;
    // Leave space for subsequent approaches on a narrow peninsula.
    if(zone==='coast'&&seal.guard!=='shrouds'&&distance(p,{x:267,y:246})<30)value+=70;
    if(value>=score)continue;
    const rays=roomForPack(zone,p);
    if(rays<6)continue;
    value+=Math.max(0,13-rays)*6;
    if(value>=score)continue;
    score=value;best=p;
    if(score<1.5)break;
  }
  // Extremely crowded layouts can borrow an existing nearby approach.
  // Keep a run playable even if future terrain changes close a clearing.
  if(!best){
    const fallback=local.filter(q=>!q.optional&&q.id!==seal.guard&&land.reachable(q)).sort((a,b)=>distance(a,seal)-distance(b,seal))[0];
    if(fallback)return fallback;
    throw Error('No reachable approach for '+seal.id);
  }
  const template=local.find(f=>f.id===seal.guard);
  return {...best,zone,id:'approach-'+seal.id,name:localNames[zone][index],radius:Math.min(12,Math.floor(Math.min(...local.map(q=>distance(q,best)-q.radius)))-1),waves:template.waves};
}

export function pairObjectives(run){
  const sites=run.progress.sealSites,used=new Set(sites.map(s=>s.guard));
  // Pilgrim Steps and Crowglass Ridge guard the entrance independently.
  used.add('stairs');used.add('ridge');
  // Outside the western cave, The Lantern Graves guard the descent.
  // This is the only cross-zone pair. Its outside half gates entry.
  if(sites.some(s=>s.zone==='cave')){run.progress.caveApproach='glimpse';used.add('glimpse');}
  const fights=run.fights=run.fights.map(f=>({...f}));
  const zones=new Set(sites.map(s=>s.zone));
  for(const zone of zones){
    const local=fights.filter(e=>e.zone===zone);
    const seals=sites.filter(s=>s.zone===zone);
    for(const [i,seal] of seals.entries()){
      const primary=local.find(f=>f.id===seal.guard);
      const other=zone==='cave'?fights.find(f=>f.id===run.progress.caveApproach):approach(run,seal,local,used,i);
      if(!fights.includes(other)){local.push(other);fights.push(other);}
      used.add(other.id);
      const index=sites.indexOf(seal),pair=String.fromCharCode(65+index),color=colors[index];
      Object.assign(seal,{pair,color,requiredFights:[other.id,primary.id]});
      Object.assign(other,{pair,color,badge:pair+'1',objectiveId:seal.id});
      Object.assign(primary,{pair,color,badge:pair+'2',objectiveId:seal.id});
    }
  }
  const counts={};
  for(const f of fights)if(!f.pair){
    const i=counts[f.zone]??0;counts[f.zone]=i+1;
    f.color=['#ffd5a2','#9fc4dd','#dbc7ff','#ffb3ad','#a8d8ae'][i%5];f.badge='P'+(i+1);
  }
}
