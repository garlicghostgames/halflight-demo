import {MAPS,passable,projectilePassable} from './world.js?build=portfolio-demo-inventory-128';
import {roamSameRoom} from './roaming.js?build=portfolio-demo-inventory-128';

// A pack shares a reverse search from its target instead of running a full
// pathfinder per monster. Only blocked approaches need a field. Flood one
// small neighborhood, expanding it on demand over several simulation ticks.
const radius=36,side=radius*2+1,area=side*side;
const fields=new WeakMap(),orders=new WeakMap();
const ranged=new Set(['spider','wisp','siren','medusa','firemoth','censor','pyre']);
const offsets=[1,-1,side,-side];
function clear(zone,from,x,y,progress,shot=false){
  const dx=x-from.x,dy=y-from.y;
  const n=Math.ceil(Math.hypot(dx,dy)/.28);
  for(let i=1;i<=n;i++){
    const u=from.x+dx*i/n,v=from.y+dy*i/n;
    if(shot?!projectilePassable(zone,u,v,progress):!passable(zone,u,v,progress,.26))return false;
  }
  return true;
}
function newField(run,e,target,sameRoom,roaming){
  const zone=e.zone,x=Math.floor(target.x)-radius,y=Math.floor(target.y)-radius;
  const path=new Int16Array(area),queue=new Uint16Array(area),allowed=new Uint8Array(side);
  for(let row=1;row<side-1;row++){
    const spot={zone,y:y+row+.5};
    allowed[row]=roaming?roamSameRoom(zone,spot,target):sameRoom(spot,e.encounter);
  }
  // One invalid sentinel at each edge keeps neighbor indexing within bounds.
  for(let row=0;row<side;row++){
    if(!allowed[row])path.fill(-1,row*side,row*side+side);
    else path[row*side]=path[row*side+side-1]=-1;
  }
  let tail=0;
  for(let j=radius-1;j<=radius+1;j++)for(let i=radius-1;i<=radius+1;i++){
    const k=j*side+i;
    if(!path[k]&&clear(zone,target,x+i+.5,y+j+.5,run.progress)){
      path[k]=k;
      queue[tail++]=k;
    }
  }
  return {path,queue,x,y,head:0,tail,time:run.time,tx:target.x,ty:target.y};
}
function nextStep(run,e,target,sameRoom){
  let nav=fields.get(run);
  if(!nav)fields.set(run,nav={maps:new Map()});
  if(nav.time!==run.time){nav.time=run.time;nav.budget=750;}
  const roaming=e.roamSite!=null||e.horde;
  const key=e.zone+':'+(roaming?'roam:':'room:')+target.id;
  let field=nav.maps.get(key);
  if(!field||run.time-field.time>2||Math.hypot(target.x-field.tx,target.y-field.ty)>2.5){
    field=newField(run,e,target,sameRoom,roaming);
    nav.maps.set(key,field);
  }
  const {path,queue,x,y}=field;
  let k=(Math.floor(e.y)-y)*side+Math.floor(e.x)-x;
  while(nav.budget>0&&field.head<field.tail&&!path[k]){
    const cell=queue[field.head++];
    nav.budget--;
    for(const offset of offsets){
      const next=cell+offset;
      if(path[next])continue;
      const u=x+next%side+.5,v=y+Math.floor(next/side)+.5;
      if(!passable(e.zone,u,v,run.progress,.30)){path[next]=-1;continue;}
      // Both centers can be clear while a round pillar clips their shared
      // edge. Keep that cell eligible for a different approach.
      if(MAPS[e.zone].blockerReach&&!passable(e.zone,u-(offset%side)*.5,v-Math.trunc(offset/side)*.5,run.progress,.30))continue;
      path[next]=cell;
      queue[field.tail++]=next;
    }
  }
  // A tree or building may cover the cell center but leave a walkable rim.
  // Rejoin the field at a neighboring center reachable from that rim.
  if(path[k]<0)for(const offset of offsets){
    const near=k+offset;
    if(path[near]>0&&clear(e.zone,e,x+near%side+.5,y+Math.floor(near/side)+.5,run.progress)){k=near;break;}
  }
  if(!(path[k]>0))return false;
  // Look ahead around each bend. This cuts out grid zigzags but never
  // shortcuts across a water corner or the solid radius of a building.
  let waypoint=false;
  for(let i=0;i<6;i++){
    const u=x+k%side+.5,v=y+Math.floor(k/side)+.5;
    if(!clear(e.zone,e,u,v,run.progress))break;
    waypoint={x:u,y:v};
    if(k===path[k])break;
    k=path[k];
  }
  return waypoint;
}

// Allow for the temporary increase in distance while rounding an inlet.
export function followingRoute(enemy,target){
  const order=orders.get(enemy);
  return !!order?.waypoint&&order.id===target.id;
}

// null means a clear direct approach, false means the search is not ready.
export function landPursuit(run,e,target,inRange,sameRoom){
  const last=orders.get(e);
  if(last&&last.id===target.id&&last.inRange===inRange&&last.until>run.time&&
    (!last.waypoint||Math.hypot(last.waypoint.x-e.x,last.waypoint.y-e.y)>.37))return last.waypoint;
  const shot=inRange&&ranged.has(e.kind);
  const waypoint=clear(e.zone,e,target.x,target.y,run.progress,shot)?null:nextStep(run,e,target,sameRoom);
  const delay=waypoint===false ? .025 : .112+(e.id%5)*.012;
  orders.set(e,{id:target.id,inRange,waypoint,until:run.time+delay});
  return waypoint;
}
