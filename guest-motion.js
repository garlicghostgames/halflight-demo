import * as afflict from './afflictions.js?build=portfolio-demo-shoreline-127';
import {CLASSES,passable} from './world.js?build=portfolio-demo-shoreline-127';
import {collisionSteps,equalScreenMovement} from './isometric-movement.js?build=portfolio-demo-shoreline-127';

// Only the rendered guest and its camera use this position. Game actions, damage,
// pickups and the map continue to use the host's authoritative snapshot.
const MAX_LEAD=.55, INPUT_TTL=.38, ROLL_TIME=.30;
const length=(x,y)=>Math.hypot(x,y);
const canStand=(frame,x,y)=>passable(frame.zone,x,y,frame.progress,.26);

function beginRoll(point,frame,command,at){
 const {x,y,aimX,aimY}=command;
 const direction=x||y?Math.atan2(y,x):length(aimX-point.x,aimY-point.y)>.14?
  Math.atan2(aimY-point.y,aimX-point.x):point.facing;
 const travel=equalScreenMovement(Math.cos(direction),Math.sin(direction));
 const dx=travel.x*4.62,dy=travel.y*4.62,steps=collisionSteps(dx,dy);
 const roll={direction,x:point.x,y:point.y,tx:point.x,ty:point.y,start:at,end:at+ROLL_TIME};
 for(let i=1;i<=steps;i++){
  const x=point.x+dx*i/steps,y=point.y+dy*i/steps;
  if(!canStand(frame,x,y))break;
  roll.tx=x;roll.ty=y;
 }
 return roll;
}

function advance(point,frame,from,to){
 if(to<=from)return;
 const roll=point.roll;
 if(roll){
  const fraction=Math.min(1,(to-roll.start)/(roll.end-roll.start));
  point.x=roll.x+(roll.tx-roll.x)*fraction;
  point.y=roll.y+(roll.ty-roll.y)*fraction;
  if(to<roll.end)return;
  point.roll=null;from=roll.end;
 }
 const input=point.input;
 if(!input||(!input.x&&!input.y))return;
 to=Math.min(to,input.at+INPUT_TTL);
 if(to<=from)return;
 const dt=to-from;
 const slowTime=Math.max(0,Math.min(to,point.recovery)-from);
 const penalty=(point.charging?.38*dt:.30*slowTime)*(1-(frame.self.combatStats?.skirmisher??0));
 const speed=point.speed*(dt-penalty)*afflict.mobility(point.actor,frame.time+(from-point.start));
 const travel=equalScreenMovement(input.x,input.y);
 const dx=travel.x*speed,dy=travel.y*speed,steps=collisionSteps(dx,dy);
 for(let i=0;i<steps;i++){
  if(dx&&canStand(frame,point.x+dx/steps,point.y))point.x+=dx/steps;
  if(dy&&canStand(frame,point.x,point.y+dy/steps))point.y+=dy/steps;
 }
}

// Anchor the host clock to the local time of the last processed input. An ack
// can stay unchanged while the host keeps walking, so subtract time already
// simulated before replaying inputs that are still travelling over the wire.
function anchor(frame,hero,history,now,previous){
 const ack=history.find(input=>input.seq===frame.inputAck);
 const first=history.find(input=>input.seq>frame.inputAck);
 const spent=Number.isFinite(frame.inputAckAt)?Math.max(0,frame.time-frame.inputAckAt):0;
 let start=Math.max(now-MAX_LEAD,Math.min(now,first?.at??now,ack?ack.at+spent:Infinity));
 // When the movement is unchanged, use the elapsed host simulation time.
 // The arrival jitter of identical keep-alive packets is not a speed change.
 if(previous?.ack&&ack&&(ack.x||ack.y)&&history.every(i=>i.seq<previous.ack.seq||i.seq>ack.seq||
    i.x===previous.ack.x&&i.y===previous.ack.y&&i.charge===previous.ack.charge&&!i.roll&&!i.cast&&!i.attack)){
  const projected=previous.start+frame.time-previous.frame.time;
  if(Math.abs(projected-start)<.055)start=Math.min(now,first?.at??now,projected);
 }
 return {frame,hero,start,ack,received:now};
}

function replay(base,history,now){
 const {frame,hero,start,ack}=base;
 const {self,time}=frame,stats=self.combatStats,cooldown=self.cooldown;
 const recovery=Math.max(hero.weaponAttackAt>=0?cooldown.attack:0,
  hero.poseAction==='skill'||hero.poseAction==='ultimate'?hero.poseAt+.28:0);
 const actor=hero.afflictions?hero:self;
 const point={start,actor,x:hero.x,y:hero.y,facing:hero.facing,input:ack,charging:hero.charging,
  speed:stats?.moveSpeed??CLASSES[hero.classId].speed,recovery:start+recovery-time,
  chargeStart:start-(hero.charge||0)*(stats?.chargeTime||1)};
 const target=self.rollTarget;
 let rollReady=start+(cooldown.roll??0)-time;
 let attackReady=start+(cooldown.attack??0)-time;
 const chargeReady=start+(cooldown.charge??0)-time;
 if(hero.rolling&&target&&target.until>time){
  point.roll={x:hero.x,y:hero.y,tx:target.x,ty:target.y,direction:hero.dashFacing,
   start,end:start+target.until-time};
 }
 let at=start;
 // A disconnected host must never allow indefinite speculative travel.
 now=Math.min(now,base.received+MAX_LEAD);
 for(const input of history){
  if(input.seq<=frame.inputAck||input.at>now)continue;
  const next=Math.max(input.at,start);
  advance(point,frame,at,next);
  at=next;point.input=input;
  const ax=input.aimX-point.x,ay=input.aimY-point.y;
  if(Number.isFinite(input.weaponAngle))point.facing=input.weaponAngle;
  else if(length(ax,ay)>.14)point.facing=Math.atan2(ay,ax);
  if(afflict.disabled(actor,time+(at-start))){point.charging=false;continue;}
  if(input.roll&&afflict.mobility(actor,time+(at-start))>0&&at>=rollReady&&!point.roll&&input.at>=start){
   point.roll=beginRoll(point,frame,input,at);
   rollReady=at+(stats?.dodgeCooldown??1.12);
  }
  const charging=input.charge&&!point.roll&&!input.cast&&!input.attack&&
   (point.charging||at>=Math.max(attackReady,chargeReady));
  if(charging&&!point.charging)point.chargeStart=at;
  point.charging=charging;
  if(input.attack&&!point.roll&&at>=attackReady&&input.at>=start){
   point.swing={seq:input.seq,at,prior:hero.weaponAttackAt};
   attackReady=at+1/(stats?.attackRate||3);
   point.recovery=Math.max(point.recovery,attackReady);
  }
  if(input.cast)point.recovery=Math.max(point.recovery,at+.28);
 }
 advance(point,frame,at,now);
 return point;
}

export class GuestMotion {
 constructor(){this.reset();}
 reset(){
  this.history=[];this.base=null;this.swing=null;this.offsetX=0;this.offsetY=0;this.last=0;
 }
 note(seq,input,at=performance.now()/1000){
  if(!Number.isSafeInteger(seq)||!input||seq<=(this.history.at(-1)?.seq??0))return;
  const x=input.menuOpen?0:input.x||0,y=input.menuOpen?0:input.y||0;
  const divisor=Math.max(1,length(x,y)),press=input.menuOpen?[]:input.press??[];
  this.history.push({seq,at,x:x/divisor,y:y/divisor,aimX:input.aimX,aimY:input.aimY,weaponAngle:input.weaponAngle,
   roll:press.includes('roll'),attack:!input.menuOpen&&(input.attack||press.includes('attack')),
   charge:!!input.charge&&!input.menuOpen&&!input.cancelCharge,
   cast:press.includes('skill')||press.includes('ultimate')});
  if(this.history.length>96)this.history.shift();
 }
 sample(frame,hero,now,visualTime){
  if(!Number.isSafeInteger(frame.inputAck)||hero.down||hero.connected===false||hero.traverse||
   hero.cardShield||frame.campfireVote||frame.completed||frame.wipe||frame.cycleVote||frame.cycleQuit){
   if(this.base||this.history.length)this.reset();
   return null;
  }
  const previous=this.base;
  if(previous&&(previous.frame.runId!==frame.runId||previous.frame.zone!==frame.zone||
   previous.hero.id!==hero.id||frame.time<previous.frame.time||now-this.last>.65||
   length(hero.x-previous.hero.x,hero.y-previous.hero.y)>10))this.reset();
  // Settle small disagreements gently during motion, and converge quickly
  // when stationary. Never stretch a correction through a wall or teleport.
  const moving=this.history.at(-1);
  const decay=Math.exp(-Math.max(0,now-this.last)*(moving?.x||moving?.y?9:16));
  this.offsetX*=decay;this.offsetY*=decay;this.last=now;
  let point;
  if(this.base?.frame!==frame){
   const old=this.base&&replay(this.base,this.history,now);
   this.base=anchor(frame,hero,this.history,now,this.base);
   while(this.history.length&&this.history[0].seq<frame.inputAck)this.history.shift();
   point=replay(this.base,this.history,now);
   // Decay only the disagreement with the host. Never ease the player's
   // own keystrokes or apply a second camera interpolation pass.
   if(old){
    this.offsetX+=old.x-point.x;this.offsetY+=old.y-point.y;
    if(length(this.offsetX,this.offsetY)>3.5)this.offsetX=this.offsetY=0;
   }
  }else point=replay(this.base,this.history,now);
  let x=point.x+this.offsetX,y=point.y+this.offsetY;
  if((this.offsetX||this.offsetY)&&!canStand(frame,x,y)){
   this.offsetX=this.offsetY=0;x=point.x;y=point.y;
  }
  // Show the local weapon pose on press. Match its original start time to
  // the confirmed strike so the response cannot restart the same swing.
  // All damaging effects and projectiles are still drawn from the host.
  if(point.swing&&point.swing.seq!==(this.swing?.seq))this.swing=point.swing;
  if(this.swing&&frame.inputAck>=this.swing.seq){
   if(hero.poseAction!=='attack'||hero.weaponAttackAt===this.swing.prior)this.swing=null;
   else{
    this.swing.confirmed??=hero.weaponAttackAt;
    if(this.swing.confirmed!==hero.weaponAttackAt)this.swing=null;
   }
  }
  const pose={...hero,x,y,rolling:!!point.roll,charging:!!point.charging,facing:point.facing};
  if(point.roll){
   pose.poseAction='dodge';pose.dashFacing=point.roll.direction;pose.charging=false;
   pose.poseAt=visualTime-(ROLL_TIME-Math.max(0,point.roll.end-now));
  }else if(point.charging){
   pose.charge=Math.min(1,Math.max(0,now-point.chargeStart)/(frame.self.combatStats?.chargeTime||1));
  }else if(this.swing){
   pose.poseAction='attack';pose.poseAt=visualTime-Math.max(0,now-this.swing.at);
  }else if(hero.poseAction==='dodge')pose.poseAction='idle';
  return pose;
 }
}
