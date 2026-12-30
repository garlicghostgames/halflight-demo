import {roleIndex} from './ue-skill-palette.js?build=portfolio-demo-inventory-128';
import {unproject,lift} from './ue-steps.js?build=portfolio-demo-inventory-128';
import {projectilePassable} from './world.js?build=portfolio-demo-inventory-128';
import {ISO_TILE_X as TX,ISO_TILE_Y as TY} from './isometric-movement.js?build=portfolio-demo-inventory-128';

// Weapon tips, trails and mouse rays must use the same vertical origin.
// Targeted floor abilities and pickups still use the terrain intersection.
export function weaponHeight(role){
 if(role==='ranger'||role==='arbalist'||roleIndex[role]>=10)return 22;
 return ['hexer','frostweaver','druid'].includes(role)?24:16;
}
export function worldPointer(x,y,bounds,camera,w,h,zone,hero){
 const u=(x-bounds.left)*w/bounds.width-w*.5+camera.u;
 const v=(y-bounds.top)*h/bounds.height-h*.51+camera.v;
 const point=unproject(zone,u,v+(hero?weaponHeight(hero.classId):0));
 if(hero){
  const dx=point.x-hero.x,dy=point.y-hero.y;
  point.weaponAngle=Math.hypot(dx,dy)>.02?Math.atan2(dy,dx):hero.facing;
 }
 return point;
}

// Quantize the translation once at the 2x canvas resolution. Static sprites,
// ground, outlines and warnings retain their world-space offsets throughout a pan.
export function cameraAt(hero,w,h,zone){
 const u=(hero.x-hero.y)*TX,v=(hero.x+hero.y)*TY-lift(zone,hero.x,hero.y);
 return {u:w*.5-Math.round(w-2*u)*.5,v:h*.51-Math.round(1.02*h-2*v)*.5};
}

// Present confirmed missiles immediately. Coast between packets for at most
// 85 ms, stopping at geometry, remaining range, or a change in trajectory.
// The host alone decides hits, ricochets, lifetimes and damage.
export function flightPosition(track,shot,now,stamp,zone,progress,coastLimit=.085){coastLimit=Math.max(.085,Math.min(.12,Number(coastLimit)||.085));
 const dx=Math.cos(shot.direction),dy=Math.sin(shot.direction);
 if(track.stamp!==stamp){
  const dt=now-track.seen;
  const forward=(track.x-shot.x)*dx+(track.y-shot.y)*dy;
  const across=(track.x-shot.x)*dy-(track.y-shot.y)*dx;
  const same=dt>=0&&dt<Math.max(.12,coastLimit*1.5)&&Math.cos(track.angle-shot.direction)>.998&&Math.abs(across)<.08;
  // Never rewind along an unchanged path on a burst of late packets.
  track.ahead=same?Math.max(0,Math.min(forward,shot.speed*Math.max(.065,coastLimit*.76))):0;
  track.stamp=stamp;track.at=now;track.angle=shot.direction;
 }
 const seconds=Math.min(coastLimit,Math.max(0,now-track.at));
 const travel=Math.min(shot.left,shot.speed*seconds+track.ahead*Math.exp(-seconds*12));
 let x=shot.x,y=shot.y;
 for(let d=0;d<travel;){
  d=Math.min(travel,d+.24);
  const nx=shot.x+d*dx,ny=shot.y+d*dy;
  if(!projectilePassable(zone,nx,ny,progress))break;
  x=nx;y=ny;
 }
 track.x=x;track.y=y;track.seen=now;
 return {...shot,x,y};
}
