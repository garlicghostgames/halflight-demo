import {pinnedObjective} from './poi-markers.js?build=portfolio-demo-inventory-128';
import {mountainTier} from './roaming.js?build=portfolio-demo-inventory-128';
import {ashKeyForged,nextKiln} from './demo-absent.js';
import {REGIONS} from './world.js?build=portfolio-demo-inventory-128';

function nextPortal(from,to,regions){
 if(from===to)return null;
 const visited=new Set([from]),queue=[{zone:from,first:null}];
 while(queue.length){
  const item=queue.shift();
  for(const portal of regions[item.zone]?.props??[]){
   if(portal.kind!=='portal'||!portal.to||visited.has(portal.to))continue;
   const first=item.first??portal;
   if(portal.to===to)return first;
   visited.add(portal.to);queue.push({zone:portal.to,first});
  }
 }
 return null;
}
const prop=(regions,zone,id)=>regions[zone]?.props.find(p=>p.id===id);
// A straight bearing to a kiln on another terrace leads into a cliff.
// Route each hero via the nearest usable crossing, even when the party splits.
function ashTargets(state,hero,regions,zone,progress){
 const objects=regions[zone]?.props??[];
 const route=(p,label=p?.name,marker='route')=>p?[{...p,label,marker,count:1}]:[];
 {}
 return [];
 if(state.encounters?.saint?.done)return route(prop(regions,zone,'ashAltar'),'Sunforge Brazier','final');
 if(progress.runes){
  if(hero.y>78)return route(prop(regions,zone,'ashFire'),'Last Ember');
  if(state.enemies?.some(e=>e.kind==='boss'&&Math.hypot(hero.x-e.x,hero.y-e.y)<14))return [];
  return route(regions.ash.encounters.find(e=>e.id==='saint'),'Furnace Saint');
 }
 if(!state.encounters?.foundry?.done)return route(prop(regions,zone,'valveVerse'),'Heart Foundry');
 return objects.filter(p=>p.kind==='valve').flatMap(p=>route(p,p.name+(progress.valves?.[Number(p.id.at(-1))]?' · Hot':' · Cool')));
}
// Only current run objectives, rather than every authored candidate point.
export function objectiveTargets(state,hero,regions=REGIONS){
 if(!state||!hero||state.completed||state.progress?.altar)return [];
 const progress=state.progress??{},chapter=state.chapter??1,zone=hero.zone??state.zone;
 // A pin guides both fights, then the interaction. Without a pin,
 // standing beside a locked objective points to its other fight.
 const chosen=pinnedObjective(state);
 const focus=chosen??progress.sealSites?.find(s=>s.zone===zone&&s.pair&&!progress.seals?.[s.id]&&Math.hypot(hero.x-s.x,hero.y-s.y)<12);
 if(focus&&(zone!=='cinder'||mountainTier(focus.y)===mountainTier(hero.y))){
   const needed=(state.requiredAreas??[]).filter(a=>a.zone===zone&&a.objectiveId===focus.id&&a.status!=='cleared');
   if(needed.length)return needed.map(a=>({...a,label:a.name,marker:'fight',kind:a.sealId?'seal':'encounter',count:1}));
   if(focus.zone===zone)return [{...focus,label:focus.name,marker:'seal',count:1}];
   const portal=nextPortal(zone,focus.zone,regions);
   if(portal)return [{...portal,marker:'route',label:portal.name,color:focus.color,count:1}];
 }
 {}
 const final=chapter===2?state.encounters?.widow?.done:state.encounters?.sanctum?.done;
 if(final){
  const finalZone=chapter===2?'salt':'temple';
  if(zone!==finalZone){
   const portal=nextPortal(zone,finalZone,regions);
   return portal?[{...portal,marker:'final',label:portal.name,count:1}]:[];
  }
  // The sanctuary is east of the arena; the actual entrance is the safe waypoint.
  const gate=chapter===1&&prop(regions,'temple','firstLightGate');
  const altar=prop(regions,finalZone,chapter===2?'saltAltar':'altar');
  const target=gate&&hero.x<gate.x+3?gate:altar;
  return target?[{...target,marker:'final',label:target===gate?'First Light Sanctuary':target.name,count:1}]:[];
 }
 const active=new Set(progress.activeSeals??(progress.sealSites??[]).map(s=>s.id));
 const remaining=(progress.sealSites??[]).filter(s=>active.has(s.id)&&!progress.seals?.[s.id]);
 const targets=[],routed=new Map();
 for(const seal of remaining){
  if(seal.zone===zone){
   targets.push({...seal,marker:'seal',label:seal.name,count:1});
  }else{
   if(zone==='forest'&&seal.zone==='cave'&&progress.caveApproach){
     const guard=state.requiredAreas?.find(a=>a.id===progress.caveApproach);
     if(guard&&guard.status!=='cleared'){
       targets.push({...guard,marker:'fight',kind:'encounter',label:guard.name,count:1});continue;
     }
   }
   const portal=nextPortal(zone,seal.zone,regions);
   if(!portal)continue;
   const existing=routed.get(portal.id);
   if(existing)existing.count++;
   else routed.set(portal.id,{...portal,color:seal.color,marker:'route',label:portal.name,count:1});
  }
 }
 // Once all required seals are cleared, guide the party toward the temple entrance.
 if(!remaining.length&&active.size&&zone!==(chapter===2?'salt':'temple')){
  const portal=nextPortal(zone,chapter===2?'salt':'temple',regions);
  if(portal)routed.set(portal.id,{...portal,marker:'route',label:portal.name,count:1});
 }
 return targets.concat([...routed.values()]);
}
const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
const box=(x,y,hw,hh)=>({left:x-hw,right:x+hw,top:y-hh,bottom:y+hh});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const inside=(p,r)=>p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom;
// Coordinates are CSS pixels, independent of camera zoom and world raster resolution.
// Orbit the hero on an inset ellipse, searching radially first (exact bearing),
// then alternate small angular offsets around HUD rather than hugging display edges.
export function placeObjectiveMarkers(targets,project,{width:w,height:h,blocked=[],origin={x:w/2,y:h*.51}}){
 if(w<100||h<100)return [];
 const small=Math.min(w,h)<580,markerSize=small?26:32,halo=markerSize+4;
 const margin=small?16:25,rect={left:margin,right:w-margin,top:margin,bottom:h-margin},occupied=[],placed=[];
 const avoid=[...blocked],clear=(x,y,hw,hh)=>{const b=box(x,y,hw,hh);return b.left>=5&&b.right<=w-5&&b.top>=5&&b.bottom<=h-5&&!avoid.some(a=>intersects(a,b))&&!occupied.some(a=>intersects(a,b));};
 const display=(t,x,y,edge,angle,hw,hh)=>{placed.push({...t,x,y,edge,angle,size:edge?markerSize:15});occupied.push(box(x,y,hw+4,hh+4));};
 const points=targets.map(t=>({target:t,point:project(t.x,t.y,t)})).sort((a,b)=>Math.hypot(a.point.x-origin.x,a.point.y-origin.y)-Math.hypot(b.point.x-origin.x,b.point.y-origin.y));
 const rx=Math.max(halo,w*.39),ry=Math.max(halo,h*.36),minOrbit=Math.min(w,h)*(small?.19:.23);
 const bearingDifference=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 function along(angle,scale){
   const co=Math.cos(angle),si=Math.sin(angle),distance=1/Math.hypot(co/rx,si/ry);
   const radius=Math.max(minOrbit,distance*scale);
   return {x:origin.x+co*radius,y:origin.y+si*radius};
 }
 for(const {target:t,point:p} of points){
  const dx=p.x-origin.x,dy=p.y-origin.y,angle=Math.atan2(dy,dx);
  // Overhead glyph remains anchored to the object, with slightly more visual room.
  const height=Number.isFinite(p.height)?p.height:t.kind==='altar'?100:t.kind==='sanctuaryGate'?90:t.kind==='portal'?60:46;
  const floating={x:p.x,y:p.y-height};
  if(inside(p,rect)){
   const top=clamp(floating.y,rect.top,rect.bottom);
   const spot=[top,top+25,top+50,top-25].find(y=>y<=p.y-21&&clear(floating.x,y,18,24));
   if(spot!=null){display(t,floating.x,spot,false,Math.PI/2,18,24);continue;}
  }
  const ideal=along(angle,1);
  const group=t.marker!=='fight'&&placed.find(q=>q.edge&&q.marker===t.marker&&bearingDifference(q.angle,angle)<.16&&Math.hypot(q.x-ideal.x,q.y-ideal.y)<halo*2.2);
  if(group){group.count+=t.count;continue;}
  // The first candidates are on the exact direction and preserve a comfortably
  // empty central combat area. Only shift angularly for actual obstruction.
  const scales=[1,.92,.83,.74,.66,1.06,1.13,.58], offsets=[0,.10,-.10,.20,-.20,.32,-.32,.45,-.45,.58,-.58,.72,-.72];
  let spot;
  for(const offset of offsets){
   for(const scale of scales){
    const q=along(angle+offset,scale);
    if(clear(q.x,q.y,halo,halo)){spot=q;break;}
   }
   if(spot)break;
  }
  if(spot){display(t,spot.x,spot.y,true,angle,halo,halo);continue;}
  // Constrained mobile or expanded minimap: cluster close bearings first.
  const near=placed.filter(q=>q.edge&&q.marker===t.marker).sort((a,b)=>bearingDifference(a.angle,angle)-bearingDifference(b.angle,angle))[0];
  if(t.marker!=='fight'&&near&&bearingDifference(near.angle,angle)<.65){near.count+=t.count;continue;}
  // In unusually crowded HUD arrangements, probe the rest of the ellipse.
  // Direction arrow always retains the real bearing even at a displaced position.
  for(let i=7;i<=20&&!spot;i++)for(const sign of [1,-1]){
   const off=i*.105*sign;
   for(const scale of [1,.85,.7]){
    const q=along(angle+off,scale);
    if(clear(q.x,q.y,halo,halo)){spot=q;break;}
   }
   if(spot)break;
  }
  if(spot){display(t,spot.x,spot.y,true,angle,halo,halo);continue;}
  if(near)near.count+=t.count;
 }
 return placed;
}
function glyph(c,kind,color,x,y,size){
 c.save();c.translate(x,y);c.strokeStyle=color;c.fillStyle=color;c.lineWidth=1.5;
 c.beginPath();c.moveTo(0,-size);c.lineTo(size*.8,0);c.lineTo(0,size);c.lineTo(-size*.8,0);c.closePath();c.stroke();
 if(kind==='route'){c.beginPath();c.arc(0,0,size*.38,0,Math.PI*2);c.stroke();}
 else if(kind==='final'){c.beginPath();c.moveTo(0,-size*.62);c.lineTo(0,size*.62);c.moveTo(-size*.48,0);c.lineTo(size*.48,0);c.stroke();}
 else {c.beginPath();c.moveTo(-size*.35,-size*.38);c.lineTo(size*.3,0);c.lineTo(-size*.25,size*.4);c.stroke();}
 c.restore();
}
export function drawObjectiveMarkers(c,markers,t=0){
 c.save();c.textAlign='center';c.textBaseline='middle';
 for(const m of markers){
  const color=m.color??(m.marker==='final'?'#fff39e':m.marker==='route'?'#9de7ff':'#ffd16c');
  const size=m.size??30, y=m.y+(m.edge?0:Math.sin(t*3.2+m.x*.013)*2.5),x=m.x;
  c.save();c.translate(x,y);
  c.shadowColor='#070711';c.shadowBlur=7;
  if(m.edge){
   const r=size*.66,tip=size*.94;
   // Strong, readable medallion with a bright double rim and substantial arrow.
   c.fillStyle='#080a12f5';c.strokeStyle='#000';c.lineWidth=4;
   c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke();
   c.strokeStyle=color;c.lineWidth=2.4;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
   c.globalAlpha=.25;c.lineWidth=1;c.beginPath();c.arc(0,0,r-4,0,Math.PI*2);c.stroke();c.globalAlpha=1;
   if(m.badge){c.fillStyle=color;c.font='bold 14px system-ui';c.fillText(m.badge,0,0);}else glyph(c,m.marker,color,0,0,r*.57);
   c.save();c.rotate(m.angle);c.shadowBlur=3;c.fillStyle=color;c.strokeStyle='#08080c';c.lineWidth=3.1;
   c.beginPath();c.moveTo(tip+3,0);c.lineTo(r-3,-7.5);c.lineTo(r-3,7.5);c.closePath();c.stroke();c.fill();c.restore();
  }else{
   c.fillStyle='#0a0c14f5';c.strokeStyle='#08090c';c.lineWidth=4;c.beginPath();c.arc(0,0,13,0,Math.PI*2);c.fill();c.stroke();
   c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.arc(0,0,13,0,Math.PI*2);c.stroke();if(m.badge){c.fillStyle=color;c.font='bold 12px system-ui';c.fillText(m.badge,0,0);}else glyph(c,m.marker,color,0,0,8.5);
   c.fillStyle=color;c.strokeStyle='#08090c';c.lineWidth=2;c.beginPath();c.moveTo(-5,14);c.lineTo(5,14);c.lineTo(0,21);c.closePath();c.stroke();c.fill();
  }
  if(m.count>1){
   const cx=m.edge?size*.56:12,cy=m.edge?size*.57:11;
   c.shadowBlur=2;c.fillStyle='#0c1019';c.strokeStyle=color;c.lineWidth=1.6;c.beginPath();c.arc(cx,cy,8.5,0,Math.PI*2);c.fill();c.stroke();
   c.font='bold 11px system-ui';c.fillStyle='#fff';c.fillText(String(m.count),cx,cy+.3);
  }
  c.restore();
 }
 c.restore();
}
