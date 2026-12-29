// Absolute world positions, shared by simulation, client and atlas baker.
// The central crossing and each entrance stay free of collision.
export const REST={x:102,y:250};
export const GRAVE_BLOCKERS=[],GRAVE_SITES=[];
function place(kind,u,v,mirror=false,variant=0){
 const x=REST.x+u,y=REST.y+v;
 GRAVE_SITES.push({kind,x,y,mirror,variant,i:GRAVE_SITES.length});
 const hit=(a,b,r)=>GRAVE_BLOCKERS.push({x:x+a,y:y+b,r,kind:'graveStone'});
 if(kind==='chapel'||kind==='vault'){
  const span=kind==='chapel'?2:1,step=span===2?.77:1;
  for(let a=-span;a<=span;a++)for(let b=-span;b<=span;b++)hit(a*step,b*step,span===2?.55:.57);
 }else if(kind==='wall'){
  for(let i=-2;i<=2;i++)hit(mirror?0:i*.81,mirror?i*.81:0,.48);
 }else hit(0,0,kind==='monument'?.61:kind==='lantern'?.37:.38);
}
place('chapel',-9.9,-9.9);
place('vault',-12.5,5.2);
place('vault',5.2,-12.5,true);
for(let side=0;side<2;side++){
 const put=(k,u,v,i=0)=>place(k,side?v:u,side?u:v,!!side,i);
 put('wall',-7.3,-13.1,0);
 put('wall',-2.9,-13.1,1);
 put('wall',9,-13.1,2);
 put('wall',-8.3,13.1,2);
 put('wall',-3.4,13.1,1);
 put('wall',7,13.1,0);
 put('lantern',.25,-13.1);
 put('lantern',-.5,13.1);
 put('lantern',4.1,13.1);
 put('lantern',-7.15,-10.35);
 put('monument',-7.7,9.15);
 put('monument',11.85,9.35);
 for(const [i,[a,b]] of [[-4.6,-10.3],[-1.85,-10.3],[-5.1,-7.9],[-2.55,-7.9],[8.7,-10.3],[10.9,-10.3],[11.2,-7.3],[-5.1,9.1],[-2.4,9.1],[4.45,8.35],[6.9,9.2],[-8.5,4.6]].entries())put('grave',a,b,(i+side)%5);
}