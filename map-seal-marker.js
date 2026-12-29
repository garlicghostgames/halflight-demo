// The symbols retain their shape across both minimap sizes and the full map.
export const SEAL_MARKER_STYLES=Object.freeze({
 ready:{color:'#ffdd75',halo:'#a87a25',label:'Seal ready / guarded'},
 fighting:{color:'#ff996c',halo:'#b64b32',label:'Seal encounter active'},
 prerequisite:{color:'#e5baff',halo:'#8f61bc',label:'Seal requires another encounter'},
 broken:{color:'#93b89b',halo:'#4e6a54',label:'Seal broken'}
});
export function sealMapStatus(point,state,area){
 if(state.progress?.seals?.[point.id])return 'broken';
 if(area?.status==='active')return 'fighting';
 const requirements=state.sealRequirements?.[point.id]??[];
 if(area?.status==='locked'||requirements.some(r=>!area||r.id!==area.id))return 'prerequisite';
 return 'ready';
}
export function sealMapRadius(large,status){return status==='broken'?(large?8:5.5):(large?11:7.8);}
export function drawSealMapMarker(c,x,y,large,status,accent){
 const style=SEAL_MARKER_STYLES[status]??SEAL_MARKER_STYLES.ready,broken=status==='broken';
 const color=!broken&&accent||style.color,halo=!broken&&accent||style.halo,r=sealMapRadius(large,status);
 const circle=(radius)=>{c.beginPath();c.arc(0,0,radius,0,Math.PI*2);};
 const diamond=(radius)=>{c.beginPath();c.moveTo(0,-radius);c.lineTo(radius*.82,0);c.lineTo(0,radius);c.lineTo(-radius*.82,0);c.closePath();};
 c.save();c.translate(Math.round(x),Math.round(y));if(!large&&accent)c.scale(.64,.64);c.lineJoin='round';c.lineCap='round';
 if(!broken){
  circle(r+2.5);c.fillStyle='#071014df';c.fill();c.strokeStyle=halo;c.lineWidth=1.5;
  if(status==='prerequisite')c.setLineDash([2.5,2]);c.stroke();c.setLineDash([]);
 }
 diamond(r);c.fillStyle='#10171b';c.fill();c.strokeStyle=color;c.lineWidth=broken?1.2:2;c.stroke();
 if(!broken){
  c.strokeStyle='#fff5cf';c.lineWidth=1.1;
  // Four ritual ticks, deliberately unlike the plain POI diamond.
  for(const side of [-1,1]){
   c.beginPath();c.moveTo(side*(r+1.2),0);c.lineTo(side*(r+3.2),0);c.stroke();
  }
 }
 c.strokeStyle=broken?color:'#fff8e8';c.lineWidth=broken?1.4:1.55;c.beginPath();
 if(broken){c.moveTo(-r*.42,0);c.lineTo(-r*.10,r*.3);c.lineTo(r*.43,-r*.36);c.stroke();}
 else if(status==='prerequisite'){
  c.roundRect(-r*.35,-.2,r*.7,r*.58,1);c.stroke();c.beginPath();c.arc(0,-.4,r*.23,Math.PI,0);c.stroke();
 }else{
  c.moveTo(0,-r*.55);c.lineTo(-r*.35,-r*.08);c.lineTo(0,r*.12);c.lineTo(r*.35,-r*.08);c.lineTo(0,-r*.55);c.moveTo(0,r*.12);c.lineTo(0,r*.55);c.stroke();
 }
 c.restore();
}
// Count badges stay close to their combat area, but must not obscure a seal.
export function chooseMapCountPosition(x,y,half,w,h,avoid=[],preferOffset=false){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),offset=half+13;
 const offsets=preferOffset?[[offset,0],[-offset,0],[0,18],[0,-18],[offset,15],[-offset,15],[0,0]]:[[0,0],[offset,0],[-offset,0],[0,18],[0,-18],[offset,15],[-offset,15]];
 const candidates=offsets.map(([dx,dy])=>({x:clamp(x+dx,half+2,w-half-2),y:clamp(y+dy,9,h-9)}));
 const overlap=q=>avoid.reduce((sum,a)=>sum+Math.max(0,Math.min(q.x+half,a.x+a.rx)-Math.max(q.x-half,a.x-a.rx))*Math.max(0,Math.min(q.y+7,a.y+a.ry)-Math.max(q.y-7,a.y-a.ry)),0);
 return candidates.reduce((best,q)=>!best||overlap(q)<overlap(best)?q:best,null);
}
