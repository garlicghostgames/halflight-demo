// Short sprite cycles for the roster. These render authored hero poses and
// weapon flourishes directly. No world, combat simulation or audio is created.
import {heroFX,motionFX,rollFX,projectileFX,impactFX} from './combat-fx.js?build=portfolio-demo-shoreline-127';
import {weaponFor} from './weapons.js?build=portfolio-demo-shoreline-127';
import {CLASSES} from './world.js?build=portfolio-demo-shoreline-127';
import {cardPicture} from './card-icons.js?build=portfolio-demo-shoreline-127';

export const cycles={attack:1.68,charge:2.75,roll:1.95,skill:2.2,dodgeAbility:2.4,ultimate:2.68};
const poses={attack:'attack',charge:'chargedRelease',roll:'dodge',dodgeAbility:'dodge',skill:'skill',ultimate:'ultimate'};
const offsets={attack:.4,charge:.68,skill:.53,roll:.35,dodgeAbility:.7,ultimate:.86};
const crests={warden:'aegis',
ranger:'thorn-quiver',
hexer:'wildfire',
shade:'phantom-echo',
keeper:'sanctified-light'};
const point=(x,y)=>({x,y});
const direction=-Math.PI/4;
export function poseAt(id,key,time){
 const weapon=weaponFor({classId:id});
 const phase=time%cycles[key],hold=key==='charge'?weapon.chargeTime:0;
 const age=(phase-.16-hold)*(key==='attack'||key==='roll'||key==='dodgeAbility'?.67:.79);
 return {classId:id,weaponId:weapon.id,side:1,runTime:time,poseAt:time-age,
  poseAction:age<0?'idle':poses[key],charging:hold>0&&phase>=.16&&age<0,
  charge:hold>0?Math.max(0,Math.min(1,(phase-.16)/hold)):0,
  rolling:poses[key]==='dodge'&&age>=0&&age<.3,fxDensity:.68};
}
const elements=['#ff9955','#75e7ff','#c0a5ff'];
// Each row describes a real release, including delayed shots and class rolls.
// The preview compresses travel, never the number or order of projectiles.
export function previewShots(id,key,cycle=0){
 const shot=(spread=0,delay=0,offset=0,color)=>({spread,delay,offset,color});
 const fan=(n,step)=>Array.from({length:n},(_,i)=>shot((i-(n-1)/2)*step));
 if(key==='roll')return [];
 if(key==='dodgeAbility'){
  if(id==='ranger')return [shot()];
  if(id==='arbalist')return fan(3,.29);
  if(id==='gunslinger')return fan(2,.24);
  return [];
 }
 if(key==='ultimate'||key==='skill'){
  if(id==='arbalist')return key==='ultimate'?fan(7,.137):[shot()];
  return id==='ranger'&&key==='ultimate'?[shot()]:[];
 }
 if(key==='attack'){
  if(id==='prism')return [shot(0,0,0,elements[cycle%3])];
  if(id==='tempest')return cycle%3===2?[shot()]:[];
 }
 if(key==='charge'){
  if(id==='prism')return elements.map((color,i)=>shot((i-1)*.32,0,0,color));
  if(id==='spellbow'||id==='alchemist')return fan(3,.32);
  if(id==='astral')return [-12,0,12].map(y=>shot(0,0,y));
  if(id==='chronist')return [shot(),shot(0,.29)];
  if(id==='puppet')return Array.from({length:5},(_,i)=>shot(Math.sin(i*Math.PI/2)*.18,i*.083));
  if(id==='tideborn')return [shot()];
 }
 return CLASSES[id].range>5?[shot()]:[];
}
function missiles(c,id,key,shots,fx,p,time,age){
 const reverse=id==='gunslinger'&&key==='dodgeAbility';
 const arrow=id==='ranger'||id==='arbalist',star=id==='ranger'&&key==='ultimate';
 const heavy=key==='charge'||id==='arbalist'&&key==='skill';
 const sign=reverse?-1:1;
 for(const [i,s] of shots.entries()){
  const u=(age-s.delay)/(star?.45:heavy?.35:.29);
  if(u<0||u>1)continue;
  const vial=id==='alchemist',chord=id==='bard'&&heavy;
  const x=p.x+sign*(14+u*66),y=p.y+s.offset+s.spread*(8+60*u)-(vial?(heavy?14:6)*Math.sin(Math.PI*u):0);
  const projectile={...fx,id:fx.id+i,charge:heavy?1:0,color:s.color??fx.color,energy:star?'core':null};
  c.save();c.translate(x,y-22);
  const size=star?.57:vial&&heavy?.93:shots.length>1?.67:heavy?1:.83;
  c.scale(size,size);c.translate(0,22);
  projectileFX(c,projectile,point(0,0),point(-sign*14,-s.spread*14),time,shots.length>1?.36:.55);
  if(chord){
   c.fillStyle='#ffbdff';c.fillRect(-5,-33,2,15);c.fillRect(4,-35,2,15);
   c.fillRect(-5,-35,11,4);c.fillRect(-10,-21,7,5);c.fillRect(-1,-23,7,5);
  }
  // In gameplay the renderer supplies the head after drawing the streak.
  if(!star&&['ranger','arbalist','hexer','druid','frostweaver'].includes(id)){
   c.translate(0,arrow?-22:-24);c.rotate(Math.atan(s.spread));
   c.fillStyle=heavy?'#fff4af':CLASSES[id].color;
   if(arrow){
    c.fillRect(-16,-1,16,2);c.beginPath();c.moveTo(5,0);c.lineTo(-3,-4);c.lineTo(-3,4);c.fill();
   }else{c.beginPath();c.arc(0,0,heavy?7:4,0,Math.PI*2);c.fill();}
   c.fillStyle='#ffffdf';c.fillRect(-3,-1,5,2);
  }
  c.restore();
 }
}

const targetedSkill=new Set(['ranger','hexer','frostweaver','druid','prism','spellbow','astral','bard','alchemist','chronist','tideborn','puppet']);
const targetedUltimate=new Set(['reaper','druid','prism','spellbow','astral','alchemist','puppet']);
const impacts={
 prism:[1,3],astral:[3,1],tempest:[1,5],bard:[1,3],alchemist:[5,8],chronist:[2,2],puppet:[3,4]
};
function pulseTiming(id,ult){
 const count=impacts[id]?.[+ult]??1;
 const delay=count===1?0:id==='astral'?.23:id==='chronist'?(ult?.86:.58):id==='alchemist'?.17:1.05/(count-1);
 return {count,delay};
}
// The strike follows the actual dash trigger (departure, trail, landing
// or projectile). Pure defense, recovery and utility remain solo.
const dodgeHits={ranger:[84,.14],
shade:[36,.16],
hexer:[74,.30]};
export function previewTarget(id,key,age,shots,release){
 const special=key==='skill'||key==='ultimate',ult=key==='ultimate';
 if(key==='roll'||special&&id==='keeper')return null;
 if(key==='dodgeAbility'){
  if(!dodgeHits[id])return null;
  const [x,at,status]=dodgeHits[id];
  return {x,y:61,hitAge:age-at,status};
 }
 const ranged=shots.length>0&&id!=='tempest'&&id!=='tideborn';
 const x=ranged?84:id==='puppet'&&special?88:77;
 let hit=release+(ranged?(id==='ranger'&&ult?.25:key==='charge'?.19:.16):.04);
 if(special){
  if(id==='gunslinger')hit=ult?.94:.71;
  else if(id==='ranger'&&!ult)hit=.65;
  else if(id==='puppet')hit=.22;
  else if(impacts[id])hit=.13;
  const {count,delay}=pulseTiming(id,ult);
  for(let i=1;i<count&&age>=hit+delay;i++)hit+=delay;
 }else if(key==='charge'){
  for(const s of shots)if(age>=release+.19+s.delay)hit=release+.19+s.delay;
 }
 const status=special&&(id==='frostweaver'||id==='chronist'||id==='prism'&&!ult)?'frozen':
  key==='skill'&&(id==='druid'||id==='spellbow')?'rooted':null;
 return {x,y:61,hitAge:age-hit,status};
}
// Use compact, timed versions of the game's area and impact events. They
// are independent from the caster's pose, so the hero cannot hide a summon.
function castPreview(c,id,key,fx,p,age,targeted){
 const ult=key==='ultimate',small=targeted||id==='gunslinger';
 const cast=(at,t,options={},scale=1,density=.6)=>{
  if(t<0||t>1)return;
  c.save();c.translate(at.x,at.y);c.scale(scale,scale);
  const local=point(0,0),project=(x,y)=>point((x-y)*12,(x+y)*6);
  heroFX(c,{...fx,...options},local,t,project,density);
  c.restore();
 };
 if(key==='attack'||key==='charge'){
  cast(p,age,{},.94);
  return;
 }
 if(id==='gunslinger'){
  const flight=ult?.72:.55,draw=ult?.22:.16;
  const landing=point(77,60),dx=(landing.x-p.x)/(.59*24);
  cast(point(p.x,p.y-5),age,{draw,flight,tx:dx,ty:-dx,r:1.25},.59);
  const t=age-flight-draw;
  cast(landing,t,{kind:'burst',draw:0,r:ult?2.1:1.3},.64);
  if(!ult&&t>=0&&t<.27)for(let j=0;j<6;j++){
   const a=j*Math.PI/3;
   c.fillStyle='#ffe898';c.fillRect(landing.x+Math.cos(a)*103*t,landing.y+Math.sin(a)*74*t,3,2);
  }
  return;
 }
 if(id==='puppet'){
  const n=ult?3:1;
  for(let j=0;j<n;j++){
   const q=point(ult?61+j*16:72,ult&&j===1?42:64);
   for(let pulse=0;pulse<(ult?4:3);pulse++){
    const t=age-.12-pulse*.34;
    if(t<0||t>.34)continue;
    cast(q,t,{id:41+j,draw:0,r:1},ult?.58:.86,.25);
    c.fillStyle='#ff9cab';c.fillRect(q.x+80*t,q.y-14,8,1);
   }
  }
  return;
 }
 const {count,delay}=pulseTiming(id,ult);
 const size=small?.74:ult?.84:.85;
 for(let i=0;i<count;i++){
  const t=age-i*delay;
  const at=targeted?point(75,61):p;
  const extra={id:13+i*7,pulse:i};
  if(count>1)extra.draw=.13;
  if(id==='prism'&&ult)extra.r=1.1+.29*i;
  if(!ult&&(id==='berserker'||id==='tempest')){extra.fromX=-1.5;extra.fromY=1.5;}
  if(id==='tideborn'&&ult)extra.r=1.45;
  if(id==='shade'&&!ult){extra.tx=2.6;extra.ty=-2.6;}
  const center=id==='tideborn'&&ult?point(39+Math.max(0,t-.18)*65,61):at;
  cast(center,t,extra,size,count===1?.72:.4);
 }
}
export function drawLoop(c,id,key,time,drawHero,drawEnemy){
 const pose=poseAt(id,key,time),weapon=weaponFor(pose);
 const age=time-pose.poseAt,dodge=poses[key]==='dodge',ult=key==='ultimate';
 const special=key==='skill'||ult;
 const targeted=special&&(ult?targetedUltimate:targetedSkill).has(id);
 const shots=previewShots(id,key,Math.floor(time/cycles[key]));
 const rollX=key==='roll'||!dodgeHits[id]?53:dodgeHits[id][0]<48?68:44;
 const p=point(dodge?rollX:
  targeted||special&&id==='gunslinger'?31:shots.length?33:id==='shade'&&!ult?39:special?47:41,63);
 const fx={id:13,x:0,y:0,tx:2.3,ty:-2.3,direction,classId:id,attack:id+':'+(dodge?'roll':key),
  color:shots[0]?.color??CLASSES[id].color,weaponId:weapon.id,chargeKind:weapon.chargeKind,
  charge:key==='charge'?1:0,r:targeted?(ult?1.6:1.39):ult?2.18:1.67,basic:key==='roll',pulse:0};
 if(id==='ranger'&&ult)fx.draw=.42;
 c.clearRect(0,0,108,84);c.save();c.imageSmoothingEnabled=false;
 const release=dodge?.02:fx.draw??(key==='charge'?.09:ult?.23:.12);
 const target=previewTarget(id,key,age,shots,release);
 if(target)drawEnemy?.(c,target.x,target.y,time,target.hitAge,target.status);
 if(key==='charge'&&CLASSES[id].range<5)fx.r=2.55;
 if(age>=0){
  if(key==='skill'&&id==='druid')pose.beast=age>.22;
  if(ult&&id==='berserker')pose.rage=age>.2&&age<1.35;
  if((id==='warden'||id==='tideborn')&&ult)pose.ward=age>.18&&age<1.28;
 }
 if(pose.charging)motionFX(c,pose,p,time,.65);
 if(!dodge&&age>=0)castPreview(c,id,key,fx,p,age,targeted);
 if(special&&['astral','chronist','tideborn','tempest'].includes(id)){
  c.save();c.translate(p.x,p.y);c.scale(.86,.86);drawHero(c,0,0,id,pose);c.restore();
 }else drawHero(c,p.x,p.y,id,pose);
 if(dodge&&age>=0&&age<.8){
  const x=p.x-(rollX===68?40:24);
  c.save();c.translate(x,p.y);c.scale(.72,.72);
  const travel=(p.x-x)/(.72*24);
  rollFX(c,{...fx,tx:travel,ty:-travel,radius:2.5},point(0,0),age,(x,y)=>point((x-y)*12,(x+y)*6),.62);
  c.restore();
 }
 missiles(c,id,key,shots,fx,p,time,age-release);
 if(key==='charge'&&weapon.chargeKind==='heavy'&&id!=='tideborn'&&age>.09&&age<.41){
  const u=(age-.09)/.32;
  c.save();c.translate(p.x,p.y-20);
  c.globalCompositeOperation='lighter';c.lineCap='round';
  for(const [width,tone] of [[7,fx.color],[2,'#fff4bf']]){
   c.strokeStyle=tone;c.lineWidth=width*(1-u*.8);c.globalAlpha=(1-u)*(width===7?.48:1);
   c.beginPath();c.ellipse(0,0,32+u*19,24,0,-1.34+u,Math.min(1.1,-1.2+u*7));c.stroke();
  }
  c.restore();
 }
 if(key==='charge'&&['bard','druid','frostweaver','hexer','alchemist'].includes(id)&&target.hitAge>=0&&target.hitAge<.45){
  const u=target.hitAge/.45;
  c.save();c.globalAlpha=1-u;c.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){
   c.strokeStyle=i===0?'#fff7cb':fx.color;c.lineWidth=2.4-i*.5;
   c.beginPath();c.arc(target.x,target.y-18,2+u*(16+i*6),0,Math.PI*2);c.stroke();
  }
  c.restore();
 }
 if(target&&target.hitAge>=0&&target.hitAge<.42){
  c.save();c.translate(target.x,target.y-7);c.scale(.59,.59);
  impactFX(c,{id:73,enemyKind:'husk',color:fx.color},point(0,0),target.hitAge,null,.46);
  c.restore();
 }
 c.restore();
}
export function abilityImage(id,key){
 const display=document.createElement('span');display.className='move-image';display.setAttribute('aria-hidden','true');
 if(!Object.hasOwn(cycles,key)){
  display.classList.add('move-crest');
  display.innerHTML=cardPicture(key==='aftershock'?'ruinous-echo':crests[id]);
 }else{
  const canvas=document.createElement('canvas');
  canvas.width=108;canvas.height=84;canvas.dataset.move=key;
  display.append(canvas);
 }
 return display;
}
export function rosterLoops(details,drawHero,drawEnemy){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let id,items=[],visible=false,handle=0,previous=-1,elapsed=0;
 function draw(){
  for(const {key,c} of items){
   const time=reduced.matches?(key==='skill'&&id==='ranger'?.92:key==='charge'?weaponFor({classId:id}).chargeTime+.5:offsets[key]):elapsed+offsets[key];
   drawLoop(c,id,key,time,drawHero,drawEnemy);
  }
 }
 function frame(now){
  if(previous<0||now-previous>=1000/30-1){
   if(previous>=0)elapsed+=Math.min(.08,(now-previous)/1000);
   previous=now;draw();
  }
  handle=requestAnimationFrame(frame);
 }
 function sync(){
  cancelAnimationFrame(handle);previous=-1;
  if(!items.length||!visible||document.hidden)return;
  draw();if(!reduced.matches)handle=requestAnimationFrame(frame);
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(details);
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener('change',sync);
 return classId=>{
  id=classId;elapsed=0;
  items=[...details.querySelectorAll('canvas[data-move]')].map(canvas=>({key:canvas.dataset.move,c:canvas.getContext('2d')}));
  sync();
 };
}
