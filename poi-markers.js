// Selection is local to this view, never a command sent to the party.
let pin;
export function pinObjective(state,site){
  pin=site&&!state.progress.seals[site.id]?{id:site.id,run:state.runId}:null;
}
export function pinnedObjective(state){
  if(!pin||pin.run!==state.runId||state.progress.seals[pin.id])return;
  return state.progress.sealSites.find(s=>s.id===pin.id&&(s.zone===state.zone||state.zone==='forest'&&s.zone==='cave'));
}
export function nearestObjective(state,hero){
  const pinned=pinnedObjective(state);
  if(pinned)return pinned;
  let closest,range=Infinity;
  for(const s of state.progress.sealSites){
    if(s.zone!==state.zone||state.progress.seals[s.id])continue;
    const d=Math.hypot(s.x-hero.x,s.y-hero.y);
    if(d<range){range=d;closest=s;}
  }
  return closest;
}

// World-space ring uses the same projection and actual trigger radius as
// the host. Keep the floor clear, especially when spells cover a whole pack.
export function drawEncounterRings(c,state,hero,screen){
  for(const a of state.requiredAreas??[]){
    if(a.zone!==hero.zone||a.status==='cleared'||!a.color)continue;
    if(Math.abs(Math.hypot(hero.x-a.x,hero.y-a.y)-a.radius)>28)continue;
    const o=screen(a.x,a.y),u=screen(a.x+1,a.y),v=screen(a.x,a.y+1);
    c.save();c.transform(u.x-o.x,u.y-o.y,v.x-o.x,v.y-o.y,o.x,o.y);
    c.beginPath();c.arc(0,0,a.radius,0,2*Math.PI);
    c.lineWidth=.20;c.globalAlpha=.44;c.strokeStyle='#080b19';c.stroke();
    c.lineWidth=.10;c.strokeStyle=a.color;c.globalAlpha=a.status==='active'?.82:.57;
    c.setLineDash(a.status==='active'?[1.45,.16]:[.7,.38]);c.stroke();c.restore();
  }
}

export function drawPairLinks(c,areas,seals,ox,oy,scale,large,selected){
  c.save();
  for(const {point,x,y,status} of seals){
    if(status==='broken'||!point.color)continue;
    const a=areas.find(q=>q.objectiveId===point.id&&q.id!==point.guard);
    if(!a)continue;
    const active=point.id===selected;
    c.globalAlpha=a.status==='cleared'?.3:active?1:large?.79:.61;
    c.beginPath();c.moveTo(x,y);c.lineTo(ox+a.x*scale,oy+a.y*scale);
    c.setLineDash([]);c.lineWidth=active?4:3;c.strokeStyle='#070b14';c.stroke();
    c.setLineDash(large?[4,3]:[2,1]);c.lineWidth=active?2.5:1.6;c.strokeStyle=point.color;c.stroke();
  }
  c.restore();
}

// Hotspots include the offset count badge as well as the combat circle.
const hits=new WeakMap();
export function mapHitList(canvas){
  const items=[];hits.set(canvas,items);return items;
}
export function mapSiteAt(canvas,state,event){
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*canvas.width/rect.width,y=(event.clientY-rect.top)*canvas.height/rect.height;
  let id,best=Infinity;
  for(const item of hits.get(canvas)??[]){
    const d=Math.hypot(x-item.x,y-item.y);
    if(d<=item.r&&d<best){id=item.id;best=d;}
  }
  return state.progress.sealSites.find(s=>s.id===id);
}
