// Remote visual playout on authoritative simulation time. Local prediction,
// gameplay commands, damage, inventory, rewards and host state are untouched.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const validPoint=e=>e&&Number.isFinite(e.x)&&Number.isFinite(e.y);
export class RemotePlayout{
 constructor(){this.reset();}
 reset(){this.frames=[];this.run=null;this.zone=null;this.cursor=null;this.lastRender=null;this.jitter=0;this.spike=0;this.delay=.075;this.started=false;this.underruns=0;this.wasStarved=false;this.a=this.b=null;}
 note(state,arrival=performance.now()/1000){
  if(!state||!Number.isFinite(state.time)||!Number.isFinite(arrival))return;
  if(this.run!==state.runId||this.zone!==state.zone||this.frames.length&&state.time<this.frames.at(-1).time){this.reset();this.run=state.runId;this.zone=state.zone;}
  const last=this.frames.at(-1),time=state.time;
  if(last&&time===last.time)return;
  // A discontinuity after a prolonged outage or a new level must not animate
  // seconds of stale state. Seed fresh confirmed coordinates instead.
  if(last&&(arrival-last.arrival>.55||time-last.time>.55)){this.reset();this.run=state.runId;this.zone=state.zone;}
  else if(last){
   const residual=Math.abs(Math.max(0,arrival-last.arrival)-(time-last.time));
   this.jitter=.88*this.jitter+.12*Math.min(.2,residual);
   this.spike=Math.max(Math.min(.12,residual),this.spike*.92);
   const desired=clamp(.060+2.3*this.jitter+.45*this.spike,.060,.145);
   this.delay+= (desired-this.delay)*(desired>this.delay?.40:.045);
  }
  const points=new Map();
  for(const p of state.party??[])if(p.zone===state.zone&&p.connected!==false&&validPoint(p))points.set('p:'+p.id,{x:p.x,y:p.y});
  for(const e of state.enemies??[])if(validPoint(e))points.set('e:'+e.id,{x:e.x,y:e.y});
  this.frames.push({time,arrival,points});
  while(this.frames.length>24)this.frames.shift();
 }
 prepare(now){
  if(!this.frames.length||!Number.isFinite(now)){this.a=this.b=null;return;}
  const first=this.frames[0],last=this.frames.at(-1);
  if(this.cursor===null)this.cursor=first.time;
  const dt=this.lastRender===null?0:clamp(now-this.lastRender,0,.05);this.lastRender=now;
  if(!this.started&&last.time-first.time>=this.delay)this.started=true;
  if(this.started){
   // Advance a monotonic playout cursor rather than restarting interpolation
   // on every packet. Arrival bursts change target delay, not actor velocity.
   const estimated=last.time+clamp(now-last.arrival,0,.035);
   const target=clamp(estimated-this.delay,first.time,last.time);
   if(this.cursor<first.time)this.cursor=first.time;
   const speed=clamp(1+(target-this.cursor)*3.5,.84,1.14);
   const next= Math.min(last.time,this.cursor+dt*speed);
   const starved=dt>0&&next>=last.time-.0001&&now-last.arrival>.065;
   if(starved&&!this.wasStarved)this.underruns++;
   this.wasStarved=starved;this.cursor=Math.max(this.cursor,next);
  }
  const right=this.frames.findIndex(f=>f.time>=this.cursor);
  this.b=right<0?last:this.frames[right];this.a=right<=0?this.b:this.frames[right-1];
 }
 position(entity,kind){
  if(!this.a||!this.b||!validPoint(entity))return null;
  const key=(kind==='party'?'p:':'e:')+entity.id,a=this.a.points.get(key),b=this.b.points.get(key);
  if(!a||!b)return null;
  const dist=Math.hypot(b.x-a.x,b.y-a.y);
  if(dist>5)return this.cursor>=this.b.time?b:a; // teleport, not a movement tween
  const t=this.a===this.b?1:clamp((this.cursor-this.a.time)/(this.b.time-this.a.time),0,1);
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
 }
 projectileLead(){return clamp(.085+this.jitter*.55+this.spike*.20,.085,.12);}
 stats(){return {delayMs:Math.round(this.delay*1000),jitterMs:Math.round(this.jitter*1000),buffered:this.frames.length,underruns:this.underruns};}
}
