// HD combat artwork. The game clock controls every visible frame, including
// late network arrivals. These are GPU blits from one startup-decoded sheet.
import {roleIndex,lensIndex} from './ue-skill-palette.js?build=portfolio-demo-inventory-128';
import {contactTime} from './contact.js?build=portfolio-demo-inventory-128';
const atlas=typeof Image==='function'?new Image():null;
if(atlas)atlas.src='./ue-skill.png';
const can=c=>atlas?.naturalWidth===2048&&atlas.complete&&typeof c.drawImage==='function';
const sat=t=>t<0?0:t>1?1:t;
const ease=t=>1-(1-sat(t))**3;
const {sin,PI}=Math;
const colors=[0,1,2,3,0,4,5,0,6,1,4,6,3,3,0,2,1,0,5,7];
function cell(c,i,y,x,cy,d,a){
 if(d<=.5||a<.02)return;
 c.globalAlpha=sat(a);
 c.drawImage(atlas,i*96,y,96,96,x-d*.5,cy-d*.5,d,d);
}
function wheel(c,i,x,y,r,a,angle){
 if(r<5||a<=.023)return;
 c.save();c.translate(x,y);c.scale(1,9/17);c.rotate(angle);c.globalAlpha=sat(a);
 c.drawImage(atlas,i%10*192,1024+(i>=10?192:0),192,192,-r,-r,2*r,2*r);
 c.restore();
}
export function bakedLight(c,x,y,r,col,a){
 const i=lensIndex[col];if(i===undefined||!can(c))return false;
 c.globalAlpha=sat(a)*.78;
 c.drawImage(atlas,(i%32)*64,(i>>5)*64+1600,64,64,x-r,y-r,2*r,2*r);
 return true;
}
export function focusMark(c,role,hero,p,time,power,x,y,density){
 const i=roleIndex[role];if(i===undefined||power<.28||density<.48||!can(c))return;
 const k=ease((power-.28)/.71),pulse=sin(time*6+i);
 // Held weapons acquire the class device just before full charge.
 cell(c,i,1408,x,y,20+15*k+1.4*pulse,k*(.54+.1*pulse));
 if(power>.82)wheel(c,i,p.x,p.y-1,25+3*k,.47*sat((power-.82)*6),time*(hero.side??1)*.74);
}
export function castMark(c,f,role,move,p,age,sim,density,isNew){
 if(density<.26||!can(c))return;
 const i=roleIndex[role];if(i===undefined)return;
 const full=move==='ultimate',skill=move==='skill',charge=move==='charge';
 if(!full&&!skill&&!charge&&move!=='attack')return;
 const blast=isNew&&f.kind==='burst';
 const at=f.draw??(blast?0:isNew&&full?.22:contactTime(role,charge?'chargedRelease':move)??.12);
 const t=sim<at?Math.min(-.0001,age-at):age-at;
 if(t<0||t>(full?.6:skill?.46:.24)||f.flight)return;
 const radius=Math.min(6.4,f.r??2.8)*24;
 const directional=(role==='ranger'&&full)||role==='arbalist'||(role==='shade'&&skill);
 const repeat=role==='puppet'||role==='alchemist';
 c.save();c.globalCompositeOperation='lighter';
 if(skill||full){
  const span=repeat?.39:full?.6:.46;
  const life=sat(t/span),u=ease(t/.185),fade=sat((span-t)/.24)*sat(t/.058);
  const r=directional?32:Math.max(24,radius),spin=i%2?1:-1;
  // An open filigree keeps the target, warnings and arc of the weapon visible.
  wheel(c,i,p.x,p.y,(.28+.68*u)*r,(full?.77:.48)*fade,spin*(.46*life+.42*u));
  if(full&&density>.5&&!repeat)wheel(c,i,p.x,p.y,r*(.42+.28*u),.29*fade,spin*(-.87*life-.31*u));
  if(full||density>.48){
   const d=full?48:31;
   const dx=directional?21:Math.min(48,r*.35);
   // The luminous token rises out of a crest rather than hovering over the damage readout.
   const left=Math.cos((f.direction??0)+PI/4)>=0;
   const x=p.x+(left?-1:1)*dx;
   const y=p.y-(directional?19:8)-u*(full?33:21)-life*27;
   cell(c,i,1408,x,y,d*(.72+.35*u),fade*(full?.92:.72));
  }
 }else{
  // Short directional shedding from the weapon edge. No halo before contact.
  const dir=(f.direction??0)+PI/4;
  const a=Math.atan2(sin(dir)*9,Math.cos(dir)*17);
  const ranged=role==='ranger'||role==='arbalist'||role==='gunslinger'||role==='spellbow'||role==='prism'||role==='hexer'||role==='frostweaver'||role==='puppet'||role==='alchemist'||role==='chronist'||role==='druid'&&!f.beast;
  const life=t/(charge?.24:.16),k=ease(life),d=ranged?24:Math.min(radius,49);
  if(life<=1){
   c.translate(p.x,p.y-(ranged?24:19));c.rotate(a);
   const len=charge?49:32,x=d*(.68+.34*k);
   cell(c,i,1504,x-len*.30,0,len,.62*(1-life));
   if(charge&&density>.47)cell(c,i,1408,x,0,22+18*k,.52*(1-life));
  }
 }
 c.restore();
}
export function shotTail(c,s,role,p,dx,dy,time,density){
 if(density<.42||!can(c))return;
 const i=roleIndex[role];if(i===undefined)return;
 const large=s.charge||s.attack.endsWith(':ultimate'),main=s.energy==='core';
 const w=(main?158:large?70:44)*(1+.063*sin(time*17+(s.id??0)));
 const h=role==='ranger'||role==='arbalist'||i>=10?22:role==='hexer'||role==='frostweaver'||role==='druid'?24:16;
 c.save();c.globalCompositeOperation='lighter';c.translate(p.x,p.y-h);c.rotate(Math.atan2(dy,dx));
 cell(c,i,1504,-w*.303,0,w,main?.88:large?.7:.46);c.restore();
}
export function landingMark(c,role,p,t,density){
 if(t<0||t>.33||density<.5||!can(c))return;
 const i=roleIndex[role];if(i===undefined)return;
 const u=t/.33;
 wheel(c,i,p.x,p.y,14+26*ease(u),.52*(1-u),u*.61);
}
export function shatter(c,f,x,y,t,power,density,col){
 if(density<.26||!can(c))return false;
 const source=f.hitSource??f.attack;
 const role=typeof source==='string'?source.split(':',1)[0]:f.classId;
 let row=f.element==='fire'?4:f.element==='ice'?5:f.element==='storm'?6:colors[roleIndex[role]];
 if(row===undefined){
  const n=parseInt(col.slice?.(1)??'',16);
  const r=n>>16&255,g=n>>8&255,b=n&255;
  row=b>g&&r>g*1.25?(r>b?7:6):b>r?(g>r*1.5?5:3):g>r?1:g<110?4:0;
 }
 const u=sat(t/.5);
 if(u>=1)return true;
 const k=f.id??0,full=f.crit||f.fatal;
 const scale=(.67+((k*13>>>0)%13)*.016)*Math.min(power,1.46);
 c.save(); c.translate(x,y);c.scale((k&1?-1:1)*scale,scale);
 c.globalAlpha=sat((full?.96:.77)*Math.min(1,density+.38)*(1-u*u));
 c.drawImage(atlas,Math.floor(u*16)*128,row*128,128,128,-64,-74,128,128);
 c.restore();return true;
}
