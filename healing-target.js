import {distance,projectilePassable} from './world.js?build=portfolio-demo-shoreline-127';

export const healingReach=ultimate=>ultimate?10:8;
export const healingRadius=ultimate=>ultimate?6:4.2;
export function healingVisible(zone,a,b,progress){
 const d=distance(a,b),steps=Math.max(1,Math.ceil(d/.3));
 for(let i=1;i<=steps;i++)if(!projectilePassable(zone,a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps,progress,.05))return false;
 return true;
}
export function healingTarget(caster,party,aim,ultimate,progress,directional=false){
 const reach=healingReach(ultimate);
 const candidates=Array.from(party).filter(a=>a.id!==caster.id&&a.connected&&a.zone===caster.zone&&(a.down?ultimate:a.hp<a.maxHp)&&distance(caster,a)<=reach&&healingVisible(caster.zone,caster,a,progress));
 const byDistance=(a,b)=>distance(caster,a)-distance(caster,b);
 if(aim&&distance(caster,aim)>.14){
  const direct=candidates.filter(a=>distance(a,aim)<1.25).sort((a,b)=>distance(a,aim)-distance(b,aim));
  if(direct.length)return direct[0];
  if(directional){
   const dx=aim.x-caster.x,dy=aim.y-caster.y,len=Math.hypot(dx,dy);
   const error=a=>Math.acos(Math.max(-1,Math.min(1,((a.x-caster.x)*dx+(a.y-caster.y)*dy)/(Math.max(.01,distance(caster,a))*len))));
   const aligned=candidates.filter(a=>error(a)<.42).sort((a,b)=>error(a)-error(b)||byDistance(a,b));
   if(aligned.length)return aligned[0];
  }
 }
 return candidates.sort((a,b)=>(ultimate?Number(b.down)-Number(a.down):0)||byDistance(a,b))[0]??caster;
}
