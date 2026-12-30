import {weaponHeight} from './combat-view.js?build=portfolio-demo-shoreline-127';
import {bakedLight,focusMark,castMark,shotTail,landingMark,shatter} from './ue-skill.js?build=portfolio-demo-shoreline-127';
import {contactTime} from './contact.js?build=portfolio-demo-shoreline-127';
/* Analytic particle paths, keyed by the simulation event id. Every client sees
   the same bursts, even when a snapshot first arrives halfway through one. */
import {ultimateEffects} from './ultimate-fx.js?build=portfolio-demo-shoreline-127';
import {densityFor,reducedEffects,scatterLight,fluidNoise} from './particle-light.js?build=portfolio-demo-shoreline-127';
import { WEAPONS } from './weapons.js?build=portfolio-demo-shoreline-127';
import { newPalettes, newChargeTips, newClassEffects } from './demo-absent.js';

const TAU=Math.PI*2;
const clip=x=>Math.min(1,Math.max(0,x));
const pop=x=>1-(1-clip(x))**3;
const hash=i=>{let n=Math.imul(i^0xd49a,0x2757ab); n=Math.imul(n^(n>>>14),0x45d9f3b);return ((n^(n>>>15))>>>0)/4294967296};
const ultimateFX=ultimateEffects({clip,pop,hash,path,glint,light,sparks,fluidNoise});
const expansion=newClassEffects({clip,pop,hash,path,glint,light,sparks,ribbon,scatterLight,fluidNoise});
const palettes={...newPalettes,
warden:['#ff984d','#ffdb87','#fff4d1'],
ranger:['#49c89b','#adf08a','#e8ffb2'],
hexer:['#a36af6','#fb82cf','#ffdfbe'],
shade:['#647aff','#53d4f0','#c6ffff'],
keeper:['#feb357','#ffdf9e','#fffae7']};
function path(c,color,alpha,points,w=0){
  if(alpha<.004)return;
  c.globalAlpha=.78*clip(alpha);c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  else{c.fillStyle=color;c.closePath();c.fill()}
}
function glint(c,x,y,r,col,alpha){
  if(r<.4||alpha<=0)return;
  x=Math.round(x);y=Math.round(y);r=Math.round(r);
  c.fillStyle=col;c.globalAlpha=.78*clip(alpha);
  c.fillRect(x-r,y,2*r+1,1);c.fillRect(x,y-r-1,1,2*r+3);
  if(r>2){c.globalAlpha*=.45;c.fillRect(x-1,y-1,3,3)}
}
function light(c,x,y,r,col,alpha){
  if(alpha<.01||r<1)return;
  if(bakedLight(c,x,y,r,col,alpha))return;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(.31,col+'72');g.addColorStop(1,col+'00');
  c.globalAlpha=.78*clip(alpha);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
// Gravity, drag, staggered birth time and a short, fading velocity streak.
function sparks(c,x,y,t,pal,seed,count,speed=1,drift=0){
  if(t<0||t>.55)return;
  if(reducedEffects())count=Math.min(3,count);
  for(let i=0;i<count;i++){
    const k=seed*73+i*5;
    const u=t-.058*hash(k),life=.18+.35*hash(k+1);
    if(u<0||u>=life)continue;
    const a=hash(k+2)*TAU,v=speed*(37+hash(k+3)*108);
    const vx=Math.cos(a)*v+drift,vy=Math.sin(a)*v*.71-v*.54;
    const drag=u*(1-u*.82),px=x+vx*drag,py=y+vy*drag+167*u*u;
    const speedFactor=1-1.64*u;
    const fade=1-(u/life)**2;
    const len=.012+.032*fade;
    if(i%3===0){
      path(c,pal[0],fade*.72,[px-vx*speedFactor*len,py-(vy*speedFactor+334*u)*len,px,py],1.35);
    }
    if(i%5===1)glint(c,px,py,2*fade,pal[2],fade*.7);
    else{
      c.globalAlpha=.78*fade;c.fillStyle=pal[i%3];
      c.fillRect(Math.round(px),Math.round(py),i%4?1:2,i%4?1:2);
    }
  }
}
// A ribbon is a tapered band, not a persistent full-circle attack marker.
// Reuse two strips of shared geometry. Paths are submitted synchronously
// before the next ribbon starts. Compute the taper once for all classes.
const band=new Float64Array(68),aura=new Float64Array(68);
const edge=band.subarray(0,34),inner=band.subarray(34);
const taper=Float64Array.from({length:17},(_,i)=>Math.sin(Math.PI*i/16)**.7);
function ribbon(c,pal,t,point,width,duration,tail=.55){
  const progress=t/duration,head=clip(progress),start=clip(progress-tail);
  if(head<=start)return;
  const fade=1-clip((progress-1)/tail);
  if(fade<.005)return;
  for(let i=0;i<=16;i++){
    const u=start+(head-start)*i/16,j=i*2,k=66-j;
    const thickness=width*taper[i]*fade;
    const [x,y]=point(u,0);
    band[j]=aura[j]=x;band[j+1]=aura[j+1]=y;
    const [ix,iy]=point(u,thickness);
    band[k]=ix;band[k+1]=iy;
    const [hx,hy]=point(u,thickness*1.7);
    aura[k]=hx;aura[k+1]=hy;
  }
  path(c,pal[0],.16*fade,aura);
  path(c,pal[1],.38*fade,band);
  if(width>=4)path(c,pal[1],.35*fade,edge,2.75);
  path(c,pal[2],.87*fade,edge,1.05);
  if(width>=4){
    // Flecks left in the wake drift away from the cutting edge.
    for(let i=1;i<15;i+=2){
      const s=i/16,u=start+(head-start)*s;
      const [px,py]=point(u,-(.25+hash(i)*.66)*width*(1-s));
      c.globalAlpha=.78*fade*(.25+.56*s);c.fillStyle=pal[i%3];
      c.fillRect(Math.round(px),Math.round(py),1+i%3%2,1);
    }
    path(c,pal[1],.26*fade,inner,.75);
    light(c,edge[16],edge[17],width*2.2,pal[0],.24*fade);
  }
  const x=edge[32],y=edge[33];
  light(c,x,y,width*1.6,pal[1],.46*fade);
  glint(c,x,y,2.5*fade,pal[2],fade);
}
function swing(c,f,t,pal,at){
  const dir=f.direction??0,r=f.r??2;
  const right=Math.cos(dir)-Math.sin(dir)>=0?1:-1;
  const fast=f.attack.startsWith('shade'),heavy=f.attack.endsWith('charge');
  const length=fast?.098:heavy?.21:.15;
  const whirl=heavy&&f.chargeKind==='whirl',thrust=f.weaponId==='glass-rapier';
  if(whirl){
    for(let i=0;i<2;i++){
      ribbon(c,pal,t+.03,(u,w)=>{
        const a=dir+i*Math.PI+u*TAU;
        const q=at(a,r*(.68+u*.32)-w/19);
        return [q.x,q.y-13-8*Math.sin(a)];
      },9,.32,.38);
    }
    return;
  }
  // A charged weapon has much more reach than the sprite. The inner trail
  // remains on the blade while the shockwave carries the additional distance.
  const blade=Math.min(fast?1.74:2.12,r);
  const contact=at(dir,blade*.91);
  for(let j=0;j<(fast&&!thrust?2:1);j++){
    const u=t+length*.53-j*.048;
    ribbon(c,pal,u,(s,w)=>{
      if(thrust){
        const q=at(dir,r*(.18+s));
        return [q.x,q.y-18+w*.8];
      }
      const a=dir+right*(s-.5)*(j?-1.76:1.76);
      const q=at(a,blade*(.58+Math.sin(s*Math.PI)*.38)-w/20);
      // The tip comes up behind the shoulder, clears the body and falls.
      const lift=fast?(j?8+24*s:32-24*s):5+47*(1-s)**1.25;
      return [q.x,q.y-lift+w*.4];
    },fast?6:heavy?14:9,length,fast?.93:1.06);
    if(heavy&&!thrust&&j===0)ribbon(c,pal,t,(s,w)=>{
      const q=at(dir+right*(s-.5)*2.36,blade+(r-blade)*pop(t/.17)-w/20);
      return [q.x,q.y-6+w*.5];
    },5,.17,.87);
  }
  sparks(c,contact.x,contact.y-9,t-.025,pal,f.id,heavy?21:fast?6:10,heavy?.97:.59,right*24);
}
function groundShock(c,f,t,pal,at,wall){
  if(t<0||t>.59)return;
  const radius=f.r??2;
  const k=pop(t/.32),fade=clip((.58-t)/.32);
  const n=wall?12:9;
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+.9)*TAU/n;
    const start=at(a,radius*.24),mid=at(a-.08,radius*(.5+hash(i)*.2)),end=at(a,radius*k);
    if(k>.66&&!wall){
      const crack=[start.x,start.y,(start.x+mid.x)*.5-3,start.y*.47+mid.y*.53+2,mid.x,mid.y,
        (mid.x+end.x)*.5+3,(mid.y+end.y)*.5-2,end.x,end.y];
      path(c,pal[0],.18*fade,crack,3);path(c,pal[2],.63*fade,crack,.8);
    }
    const q=at(b,radius*k);
    const height=(wall?27:5)*Math.sin(Math.PI*clip((t-.016*(i%3))/.56))**.6;
    const u=(end.x+q.x)/2,v=(end.y+q.y)/2;
    path(c,pal[0],.19*fade,[end.x,end.y,q.x,q.y,q.x,q.y-height,u,v-height*1.3,end.x,end.y-height]);
    path(c,pal[1],.62*fade,[end.x,end.y-height,u,v-height*1.3,q.x,q.y-height],1);
    if(wall){
      path(c,pal[1],.37*fade,[u,v,u,v-height*1.3],1.2);
      const reach=(q.x-end.x)*.27;
      path(c,pal[1],.46*fade,[u-reach,v-height*.86,u,v-height*.66,u+reach,v-height*.86,
        u+reach*.73,v-height*.48,u,v-height*.22,u-reach*.73,v-height*.48,u-reach,v-height*.86],.8);
      light(c,u,v-height*.6,17,pal[0],fade*.33);
      glint(c,u,v-height,3,pal[2],.8*fade);
    }else glint(c,end.x,end.y-height,2,pal[1],fade);
  }
}
function release(c,f,t,pal,at,magic,charged){
  const n=1;
  for(let i=0;i<n;i++){
    const a=(f.direction??0)+(i-(n-1)/2)*.21;
    const q=at(a,magic?1.48:1.07),x=q.x,y=q.y-27;
    const flare=1-clip(Math.abs(t)/.16);
    const left=Math.cos(a)<Math.sin(a);
    light(c,x,y,charged?34:21,pal[0],flare*.59);
    glint(c,x,y,flare*(charged?6:3),pal[2],flare);
    if(magic){
      for(let j=0;j<3;j++){
        ribbon(c,pal,t+.095,(s,w)=>{
          const angle=j*TAU/3+s*3.7,r=(1-s)*(charged?25:16)+w;
          return [x+Math.cos(angle)*r,y+Math.sin(angle)*r*.73];
        },3,.139,.56);
      }
    }else{
      for(const side of [-1,1])ribbon(c,pal,t+.016,(s,w)=>{
        const tip=at(a,1.02+s*(charged?3.6:1.72));
        const curl=Math.sin((.15+s*.85)*Math.PI)*(charged?8:4);
        return [tip.x,tip.y-27+s*5+side*(curl-w)];
      },charged?4:2,.116);
    }
    sparks(c,x,y,t,pal,f.id+i,n>1?6:charged?23:12,charged?.81:.51,left?-42:42);
  }
}
// The bow draws automatically. The ring contracts towards the nock and
// the same arrowhead that gathers here continues as the live projectile.
function starDraw(c,f,t,pal,at,density){
  const dir=f.direction??0;
  if(t>=0){release(c,f,t,pal,at,false,true);return;}
  const u=clip(1+t/(f.draw??.42)),q=at(dir,.95),o=at(dir,0);
  const x=q.x,y=q.y-24,angle=Math.atan2(q.y-o.y,q.x-o.x);
  c.save();c.translate(x,y);c.rotate(angle);
  light(c,0,0,18+25*u,'#46ffd4',u*.85);
  const radius=33-23*u;
  for(const side of [-1,1]){
    const strip=[];
    for(let i=0;i<=16;i++){
      const a=i/16*2.25+u*4+side*Math.PI/2;
      strip.push(Math.cos(a)*radius*.62,Math.sin(a)*radius);
    }
    path(c,'#89ffcb',.32+.58*u,strip,1.6);
    path(c,'#eaffb8',u,[3,0,-9,side*(3+4*u),-5,0]);
  }
  for(let i=0;i<Math.ceil(26*density);i++){
    const s=(hash(f.id+i*13)+u*.95)%1,a=i*2.4+u*1.2,r=(1-s)*(46-15*u);
    glint(c,Math.cos(a)*r,Math.sin(a)*r,1.8+s,pal[i%3],Math.sin(s*Math.PI));
  }
  path(c,'#70ffd5',u,[-15-14*u,0,4,0],3);
  glint(c,0,0,3+9*u*u,'#ffffdc',u);
  c.restore();
}

function starFlight(c,shot,time,density,projection){
  const core=shot.energy==='core';
  c.save();
  // Reveal the tail from the bow as the missile leaves the shooter.
  const trail=(shot.flight??26)*projection;
  if(trail<140){c.beginPath();c.rect(-trail,-50,trail+60,100);c.clip();}
  if(!core)c.scale(.54,.54);
  c.globalCompositeOperation='source-over';
  path(c,'#10283f',.94,[-95,-3,-22,-4,-34,-16,-5,-7,12,0,-5,7,-34,16,-22,4,-95,3]);
  c.globalCompositeOperation='lighter';
  light(c,-6,0,37,'#3effba',.76);
  path(c,'#1feea2',.45,[-139,0,-30,-9,7,0,-30,9]);
  path(c,'#74fff1',.87,[-113,0,-17,0],5);
  path(c,'#fffff4',1,[-93,0,5,0],2);
  for(const side of [-1,1]){
    path(c,'#57ffc2',.98,[10,0,-32,side*15,-21,side*4,-31,0]);
    path(c,'#ffffca',1,[11,0,-26,side*10,-14,0]);
    path(c,'#9bffe0',.86,[-69,side*2,-91,side*12,-108,side*12,-94,side*3]);
    const arc=[];
    for(let j=0;j<21;j++)arc.push(-14-j*6,side*(5+Math.sin(j*.54+time*18)*5)*(1-j/22));
    path(c,'#5affcd',.84,arc,1.5);
  }
  for(let i=0;i<Math.ceil((core?32:12)*density);i++){
    const u=(hash(shot.id+i)+time*2.7)%1;
    glint(c,-u*133,(hash(i+43)-.5)*(9+u*27),i%5?1:3,i%2?'#7affe8':'#fff8ad',1-u);
  }
  glint(c,0,0,8+Math.sin(time*30)*2,'#ffffeb',1);c.restore();
}
function rainOfArrows(c,f,t,pal,at){
  // The first arrows appear on the cast beat, the main volley lands at .65s.
  if(t<0)return;
  const count=f.arrows??23;
  for(let i=0;i<count;i++){
    const a=i*2.39996,r=(f.r??4)*Math.sqrt((i+.3)/count);
    const q=at(a,r),d=t-.53+(i%3===0?0:(hash(i+f.id)-.45)*.18);
    if(d<-.26||d>.24)continue;
    const h=clip(-d/.26)**1.45*125,x=q.x+h*.25,y=q.y-h;
    const fade=clip(1-d/.24)*clip((d+.26)*21);
    path(c,pal[0],fade*.47,[x,y,x+12,y-48],3.5);
    path(c,pal[1],fade,[x,y,x+7,y-28],1.5);
    path(c,'#f7ffac',fade,[x+5,y-20,x+4,y-31,x+7,y-27,x+12,y-29,x+6,y-18]);
    path(c,pal[2],fade,[x,y,x+4,y-16],1);
    path(c,pal[1],fade,[x,y,x-1.2,y-6,x+4,y-5]);
    if(d>=0){
      glint(c,x,y-2,3*fade,pal[2],fade);
      path(c,pal[1],fade,[x-4,y-7,x,y,x+6,y-9],1.3);
    }
  }
}
function witchfire(c,f,t,pal,at,ultimate){
  const r=f.r??3,count=ultimate?8:5;
  const open=pop((t+.12)/.24),fade=clip((.58-t)*3.7);
  const turns=ultimate?.95:.61;
  for(let i=0;i<count;i++){
    const a=TAU*i/count;
    const q=at(a+t*.4,r*.82*open),b=at(a+t*.4+TAU*2/count,r*.82*open);
    path(c,pal[0],.44*fade,[q.x,q.y,b.x,b.y],1.35);
    glint(c,q.x,q.y,3*open,pal[1],fade*.83);
    ribbon(c,pal,t-.019*(i%3),(s,w)=>{
      const u=at(a+s*turns*TAU,r*(.21+.63*Math.sin(Math.PI*s))-.037*w);
      return [u.x,u.y-(ultimate?61:38)*s*s-w*.6];
    },ultimate?9:6,.41,.45);
    if(t>0){
      const k=clip(t/.58),m=at(a+t*4,r*(.38+.58*hash(i+1)));
      glint(c,m.x,m.y-k*(30+hash(i+4)*33),2,pal[2],fade);
    }
  }
}
function nightglass(c,f,p,t,pal,at,screen,ultimate){
  const target=ultimate?p:screen(f.tx??f.x,f.ty??f.y);
  for(let i=0;i<(ultimate?7:3);i++){
    const u=t-i*(ultimate?.063:.026)+.052;
    if(u<0||u>.24)continue;
    const a=i*2.39996;
    const start=ultimate?at(a,f.r):p,end=ultimate?at(a+Math.PI,f.r):target;
    const lift=ultimate?i%3*7:8*i;
    ribbon(c,pal,u,(s,w)=>[
      start.x+(end.x-start.x)*s,
      start.y+(end.y-start.y)*s-7-lift+w-11*Math.sin(s*Math.PI)
    ],i%2?3:6,.12,.81);
    glint(c,end.x,end.y-7-lift,4,pal[2],1-clip(Math.abs(u-.12)*14));
  }
}
function chorus(c,f,t,pal,at,ultimate){
  if(t<0)return;
  const count=ultimate?14:9,r=f.r;
  for(let i=0;i<count;i++){
    const u=clip((t-.028*(i%4))/.49);
    if(!u||u===1)continue;
    const a=i*TAU/count;
    const q=at(a+.32*u,r*pop(u*2)*(.56+.42*hash(i)));
    const y=q.y-u*(ultimate?58:34),alpha=Math.sin(u*Math.PI);
    light(c,q.x,y,12,pal[0],.33*alpha);
    path(c,pal[0],.23*alpha,[q.x-4,y,q.x,q.y,q.x+4,y]);
    path(c,pal[2],alpha,[q.x,y-5,q.x,y+7],1.5);
    path(c,pal[2],alpha,[q.x-3,y-1,q.x+3,y-1],1.5);
    if(ultimate)for(const side of [-1,1]){
      path(c,pal[1],alpha*.82,[q.x+side*2,y,q.x+side*10,y-6+3*Math.cos(u*9),q.x+side*6,y+1,q.x+side*2,y+3]);
    }
  }
}
// A second, slower layer born along the strike or the spell's footprint.
// Ranged weapon reach is independent of the size of the hand / bow burst.
function motes(c,f,hero,move,t,pal,at,density){
  const ult=move==='ultimate',skill=move==='skill',charge=move==='charge';
  const area=hero!=='arbalist'&&(ult&&hero!=='ranger'||skill&&hero!=='shade')||charge&&['quake','whirl'].includes(f.chargeKind);
  const ranged=!f.beast&&['ranger','hexer','frostweaver','druid','arbalist'].includes(hero);
  const n=Math.ceil(density*(ult?35:area?25:charge?18:skill?16:hero==='shade'?10:14));
  const duration=area?.57:.46;
  if(t<-.08||t>duration+.12)return;
  for(let i=0;i<n;i++){
    const seed=i*7+f.id*47;
    const u=(t+.08-hash(seed)*.21)/duration;
    if(u<=0||u>=1)continue;
    const angle=area?i*2.39996:(f.direction??0)+(hash(seed+1)-.5)*(ranged?.91:1.78);
    const strength=hash(seed+2),a=angle+(hero==='hexer'?u*2.43:.23*u);
    const r=area?(f.r??3)*(.19+.8*strength)*pop(u*3):(.75+.83*strength)+u*(charge?2.2:1.23);
    const q=at(a,r);
    const x=Math.round(q.x+Math.sin(u*8+i)*2);
    const y=Math.round(q.y-(area?1:ranged?26:10)-u*(10+28*hash(seed+3)));
    const fade=Math.sin(Math.PI*u);
    c.globalAlpha=fade*.69;
    c.fillStyle=pal[i%3];
    if(hero==='ranger'||hero==='druid'&&!f.beast){
      const side=Math.sin(i+u*9)>0?1:-1;
      c.fillRect(x,y,2,1);c.fillRect(x+side,y-1,2,1);
      c.fillRect(x+side*2,y-2,1,1);
    }else if(hero==='hexer'){
      c.fillRect(x,y,2,2);
      c.globalAlpha*=.45;c.fillRect(x+Math.round(Math.sin(i+u*6)*2),y+2,1,3);
    }else if(hero==='keeper'||hero==='frostweaver'){
      if(i%3)glint(c,x,y,fade*1.7,pal[i%3],fade*.86);
      else c.fillRect(x,y,1,4);
    }else if(hero==='shade'||hero==='reaper'||f.beast){
      const sign=i%2?1:-1;
      for(let s=0;s<3;s++)c.fillRect(x+s*sign,y-s,1,s===1?3:2);
    }else{
      c.fillRect(x,y,1+i%2,1+i%3);c.globalAlpha*=.36;c.fillRect(x,y+3,1,2);
    }
  }
}
// All spell outlines are projected from the actual world-space footprint.
// Staggered births keep the rim visible without blanketing the target.
function iceCrown(c,f,t,pal,at,storm){
  const count=storm?18:12;
  for(let i=0;i<count;i++){
    const u=t-.14*hash(i+f.id);
    if(u<-.12||u>.62)continue;
    const a=i*TAU/count,r=f.r*(.82+.16*hash(i+3));
    const q=at(a,r),base=at(a+Math.PI/4,r*.25);
    const fade=clip((.62-u)*3.9)*clip((u+.12)*10);
    const h=(storm?54:36)*(.55+.45*hash(i*3))*pop(u/.19)*fade;
    const x=q.x,y=q.y,dx=(x-base.x)*.097,w=h*.19;
    path(c,pal[1],fade*.62,[base.x,base.y,x,y],.8);
    if(h>0){
      // A cold shadow makes the transparent facets readable against snow or flames.
      c.globalCompositeOperation='source-over';
      path(c,'#163885',.78*fade,[x-w,y,x-w+dx,y-h*.55,x+dx*1.6,y-h,x+w,y-h*.26,x+w*.65,y]);
      c.globalCompositeOperation='lighter';
      path(c,pal[0],fade,[x-w,y,x-w+dx,y-h*.55,x+dx*1.6,y-h,x+1,y-h*.33,x,y]);
      path(c,pal[1],fade*.72,[x+1,y-h*.33,x+dx*1.6,y-h,x+w,y-h*.26,x,y]);
      path(c,pal[2],fade,[x-w,y,x-w+dx,y-h*.55,x+dx*1.6,y-h],1);
      glint(c,x+dx*1.6,y-h,2.8*fade,pal[2],fade);
    }
    if(storm){
      const m=at(a+u*3,f.r*(.15+.7*hash(i+1)));
      const yy=m.y-87+u*149;
      path(c,pal[1],fade,[m.x-7,yy-13,m.x,yy],1.6);
      glint(c,m.x,yy,1.9,pal[2],fade);
    }
  }
}
function eruption(c,f,t,pal,at,screen,rage){
  if(f.fromX!=null&&f.fromY!=null){
    const a=screen(f.fromX,f.fromY),b=at(0,0);
    for(const side of [-1,1])ribbon(c,pal,t+.12,(u,w)=>[
      a.x+(b.x-a.x)*u+side*(7-w),a.y+(b.y-a.y)*u-8-Math.sin(u*Math.PI)*42
    ],6,.15,.64);
  }
  groundShock(c,f,t,pal,at,false);
  for(let i=0;i<(rage?16:10);i++){
    const k=clip((t-.13*hash(f.id+i))/.52);
    if(k<=0||k>=1)continue;
    const a=i*2.4,q=at(a,pop(k*2.3)*f.r*(.34+hash(i)*.65));
    const h=Math.sin(k*Math.PI)*(rage?51:27)*(.63+.37*hash(i+11));
    const x=q.x,y=q.y,w=5*(1-k),tip=x+7*Math.sin(10*k+i);
    path(c,pal[0],1-k,[x-w,y,x-2*w,y-h*.32,tip,y-h,x+w,y-h*.57,x+w*1.4,y]);
    path(c,pal[1],1-k,[x-w,y,x+1,y-h*.69,x+w,y]);
    glint(c,tip,y-h-3,1.6,pal[2],1-k);
  }
}
function bramble(c,f,t,pal,at,haven){
  const n=haven?13:9;
  for(let i=0;i<n;i++){
    const k=clip((t+.06-.12*hash(i+f.id))/.6);
    if(!k||k===1)continue;
    const a=(i+.5)*TAU/n,fade=Math.sin(k*Math.PI)**.65;
    const q=at(a,f.r*(.82+.17*hash(i+1)));
    const h=pop(k*3)*(haven?39:27)*(.61+.39*hash(i));
    const drift=8*Math.sin(a+k*4),x=q.x+drift,y=q.y-h;
    const midX=q.x-drift,midY=q.y-h*.62;
    const vine=[q.x,q.y,midX,midY,x,y];
    c.globalCompositeOperation='source-over';
    path(c,'#184e37',fade,vine,4);
    c.globalCompositeOperation='lighter';path(c,pal[1],fade,vine,1.6);
    for(const dir of [-1,1]){
      const u=midX+dir*h*.36;
      path(c,pal[1],fade,[midX,midY,u,midY-6,midX+dir*4,midY+2]);
      if(haven){
        const dx=dir*5*fade;
        path(c,pal[2],fade,[x,y,x+dx,y-2,x+dx*.5,y-6,x,y-3]);
      }else path(c,pal[2],fade,[x-1,y+5,x+dir*3,y-6,x+1,y+4]);
    }
    glint(c,x,y-4,2.8,pal[2],fade);
    if(haven){
      const petal=at(a+k*.6,f.r*(.25+.55*hash(i*7)));
      const py=petal.y-k*44;
      path(c,pal[2],fade,[petal.x,py-4,petal.x,py+4],2);
      path(c,pal[2],fade,[petal.x-3,py,petal.x+3,py],2);
    }
  }
}
function soulTide(c,f,t,pal,at,execute){
  const n=execute?9:6;
  for(let i=0;i<n;i++){
    const a=i*TAU/n;
    const u=t-i*.018;
    ribbon(c,pal,u+.03,(s,w)=>{
      const q=at(a+s*2.55,f.r*(1-s*.94));
      return [q.x,q.y-8-w-s*11-10*Math.sin(s*Math.PI)];
    },execute?9:6,.37,.45);
    if(u<0||u>.51)continue;
    const k=clip(u/.4),fade=Math.sin(k*Math.PI);
    const q=at(a+k*2.55,f.r*(1-k*.94));
    const x=Math.round(q.x),y=Math.round(q.y-11-k*11-10*Math.sin(k*Math.PI));
    // Little skull wisps converge on the drain point.
    c.globalAlpha=.84*fade;c.fillStyle=pal[2];
    c.fillRect(x-3,y-3,7,5);c.fillRect(x-2,y-4,5,8);
    c.globalCompositeOperation='source-over';c.fillStyle='#391154';
    c.fillRect(x-2,y-1,2,2);c.fillRect(x+1,y-1,2,2);
    c.globalCompositeOperation='lighter';
  }
  if(execute){
    const q=at(0,0),fade=clip(1-Math.abs(t-.28)*4);
    path(c,pal[0],fade*.67,[q.x-14,q.y-67,q.x,q.y,q.x+14,q.y-67]);
    path(c,pal[2],fade,[q.x,q.y-61,q.x,q.y-4],2);
    light(c,q.x,q.y-25,51,pal[1],fade*.74);
  }
}
function boltFlare(c,f,t,pal,at,count,step){
  const a=f.direction??0,q=at(a,1.18),flash=clip(1-Math.abs(t)*7);
  light(c,q.x,q.y-24,32,pal[0],flash);
  for(let i=0;i<count;i++){
    const d=a+(i-(count-1)/2)*step;
    ribbon(c,pal,t+.021,(s,w)=>{
      const end=at(d,1.13+3.7*s);
      return [end.x,end.y-24+w];
    },count>1?6:4,count>1?.15:.11,1.05);
  }
  sparks(c,q.x,q.y-22,t,pal,f.id,count>1?22:10,.77);
  for(let i=0;i<8;i++){
    const a=i*TAU/8+t*2,rad=6+12*pop((t+.05)*6);
    const x=q.x+rad*Math.cos(a),y=q.y-24+rad*Math.sin(a);
    path(c,pal[1],flash,[x,y,x-3*Math.sin(a),y+3*Math.cos(a)],2);
  }
}
function claw(c,f,t,pal,at){
  for(let i=-1;i<=1;i++){
    ribbon(c,pal,t+.066+i*.017,(s,w)=>{
      const q=at(f.direction+(s-.5)*1.8,f.r*(.65+.23*Math.sin(s*Math.PI)));
      return [q.x+i*3,q.y-32+s*30+i*5+w];
    },4,.15,.61);
  }
}
// A bright center keeps each small pixel motif visible on moonlit ground.
function mote(c,role,pal,x,y,phase,alpha){
  if(alpha<.04)return;
  x=Math.round(x);y=Math.round(y);
  const s=Math.sin(phase)>0?1:-1;
  c.globalAlpha=alpha*.82;c.fillStyle=pal[0];
  switch(role){
    case 'ranger':
    case 'hexer':
    case 'shade':
    
    
    case 'keeper':
      c.fillRect(x-1,y-3,3,8);c.fillRect(x-3,y-1,7,3);
      c.fillStyle=pal[1];c.fillRect(x,y-2,1,6);break;
    default:
      c.fillRect(x-1,y-3,3,7);c.fillRect(x-2,y-1,5,3);
      c.fillStyle=pal[1];c.fillRect(x,y-2,1,5);
  }
  c.fillStyle=pal[2];c.fillRect(x,y,1,1);
}

// A short impulse follows the blade or muzzle, then breaks into drifting
// fragments. Larger spells scatter particles around their footprint.
function flourish(c,f,p,t,role,move,pal,at,density){
  const ultimate=move==='ultimate',skill=move==='skill',heavy=move==='charge';
  const ranged=!f.beast&&['ranger','hexer','arbalist','frostweaver','druid'].includes(role);
  const sweep=heavy&&['whirl','quake'].includes(f.chargeKind);
  const area=sweep||(skill||ultimate)&&role!=='arbalist'&&!(skill&&role==='shade'||ultimate&&role==='ranger');
  const span=ultimate?.61:skill?.56:heavy?.49:.38;
  if(t<-.06||t>span)return;
  const dir=f.direction??0,power=ultimate?1.5:skill?1.16:heavy?.82+.46*(f.charge??1):.76;
  const n=Math.ceil(density*(ultimate?35:skill?27:heavy?22:14));
  const radius=area?Math.min(6,f.r??3):ranged?1.32:Math.min(f.r??2,heavy?3:2.15);
  const side=Math.cos(dir)-Math.sin(dir)>=0?1:-1;
  const pulse=clip(1-Math.abs(t-.035)/.17);
  if(pulse>0){
    const focus=area?p:at(dir,radius*.85);
    const y=focus.y-(area?9:ranged?24:17);
    light(c,focus.x,y,32*power,pal[0],pulse*.47);
    glint(c,focus.x,y,Math.round(8*power*pulse),pal[2],pulse*.88);
  }
  // A pulse of light expands perpendicular to a launched shot.
  if(ranged&&!area&&t>0&&t<.32){
    const q=at(dir,1.25+pop(t/.32)*.82);
    const turn=Math.atan2((Math.cos(dir)+Math.sin(dir))*9,(Math.cos(dir)-Math.sin(dir))*17);
    const fade=(1-t/.32)**1.3;
    c.save();c.translate(q.x,q.y-(role==='ranger'?22:24));c.rotate(turn);
    for(let j=0;j<(ultimate?2:1);j++){
      const r=(8+15*pop(t/.28))*power*(1-j*.28);
      const ring=[];
      for(let i=0;i<=24;i++){
        const a=i*TAU/24;
        ring.push(Math.cos(a)*r*.45-j*17,Math.sin(a)*r);
      }
      path(c,pal[0],.6*fade,ring,4);
      path(c,pal[1],fade,ring,1.6);
      for(let i=0;i<48;i+=12)glint(c,ring[i],ring[i+1],4*fade,pal[2],fade);
    }
    c.restore();
  }
  // Segments of a broken corona chase one another, leaving the interior clear.
  if(area&&t>0){
    scatterLight(c,p.x,p.y,t/span,f.id,pal[1],radius*21,ultimate?28:18,density);
  }
  if(area&&t>0&&t<.45){
    const fade=Math.sin(Math.PI*t/.45),r=radius*(.48+.54*pop(t/.33));
    const pieces=ultimate?9:6;
    for(let i=0;i<pieces;i++){
      const a=i*TAU/pieces+t*1.42;
      const v=at(a,r),w=at(a+1.8/pieces,r+.09),z=at(a+3.4/pieces,r);
      path(c,pal[1],fade*.83,[v.x,v.y-3,w.x,w.y-4,z.x,z.y-3],1.35);
      if(ultimate)glint(c,w.x,w.y-4,3*fade,pal[2],fade);
    }
  }
  for(let i=0;i<n;i++){
    const k=193*f.id+i*13,b=hash(k),speed=hash(k+1);
    const u=(t+.045-b*span*.3)/(span*(.51+hash(k+2)*.26));
    if(u<=0||u>=1)continue;
    const sweepAngle=side*(b-.5)*1.93;
    const a=area?i*2.39996+u*.36:dir+(ranged?(b-.5)*.62:sweepAngle);
    const rad=area?radius*(.33+.67*speed)*pop(u*2.6):radius*(.76+speed*.29);
    const q=at(a,rad);
    const dx=Math.cos(a)-Math.sin(a),dy=Math.cos(a)+Math.sin(a);
    const drift=(8+speed*24)*pop(u)*power;
    const lift=area?5:ranged?24:7+29*(1-b)**1.25;
    const x=q.x+dx*drift+Math.sin(u*7+i)*2;
    const y=q.y-lift+dy*drift*.46-power*((14+hash(k+3)*38)*u-32*u*u);
    const fade=Math.sin(u*Math.PI);
    if(i%4===0)mote(c,role,pal,x,y,i+u*6,fade*.84);
    else if(i%4===1)glint(c,x,y,2.8*fade,pal[2],fade*.79);
    else{
      c.globalAlpha=fade*.83;c.fillStyle=pal[i%3];
      c.fillRect(Math.round(x),Math.round(y),2,2);
      c.globalAlpha*=.48;c.fillRect(Math.round(x-dx*2),Math.round(y-dy+1),1,2);
    }
  }
}

// Locations on the held charge frames, relative to the feet facing right.
const chargeTips={...newChargeTips,
warden:[-8,-69],
ranger:[25,-32],
hexer:[18,-62],
shade:[19,-41],
keeper:[-12,-62]};
export function chargeTip(role){return chargeTips[role]??[13,-28]}
export function motionFX(c,hero,p,time,density=1){
  density=densityFor(density);
  if(hero.down||hero.rolling||reducedEffects())return;
  const role=hero.classId,pal=palettes[role];
  if(!pal)return;
  if(!hero.charging&&(hero.poseAction==='ultimate'||hero.poseAction==='skill'))ultimateFX.channel(c,hero,p,time-hero.poseAt,pal,density,chargeTips[role]);
  if(hero.charging){
    const power=clip(hero.charge??0),[tx,ty]=chargeTip(role);
    const focus=p.x+tx*(hero.side??1),cy=p.y+ty;
    c.save();c.globalCompositeOperation='lighter';
    focusMark(c,role,hero,p,time,power,focus,cy,density);
    const n=Math.ceil((12+power*17)*density);
    for(let i=0;i<n;i++){
      const u=(time*1.78+i*.618034)%1;
      const a=hash(i+93)*TAU+u*3.4+time*1.4;
      const radius=36+hash(i+8)*21,r=(1-u)**1.4*radius+4;
      const x=focus+Math.cos(a)*r,y=cy+Math.sin(a)*r*.72+12*(1-u);
      const fade=Math.sin(u*Math.PI)*(.48+power*.48);
      if(i%4===0){
        const trail=[];
        for(let j=0;j<=4;j++){
          const v=Math.max(0,u-j*.022),d=(1-v)**1.4*radius+4;
          trail.push(focus+Math.cos(a+(v-u)*3.4)*d,cy+Math.sin(a+(v-u)*3.4)*d*.72+12*(1-v));
        }
        path(c,pal[1],fade*.58,trail,1.25);
      }
      if(i%5===0)mote(c,role,pal,x,y,a,fade);
      else glint(c,x,y,1.4+power,pal[i%3],fade);
    }
    if(power>.95){
      const pulse=.5+.5*Math.sin(time*12);
      glint(c,focus,cy,6+pulse*3,pal[2],.8);
      for(let i=0;i<6;i++){
        const a=i*TAU/6+time*2;
        glint(c,p.x+Math.cos(a)*22,p.y+Math.sin(a)*8,2,pal[1],.6+.3*pulse);
      }
    }
    c.restore();
  }else if(hero.motion>.25&&time-(hero.poseAt??-10)>.3){
    const speed=Math.hypot(hero.du,hero.dv);
    if(!(speed>.001))return;
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<Math.ceil(7*density);i++){
      const u=(time*2.9+i*.618)%1;
      const s=i%2?1:-1,d=2+u*(8+hash(i)*14);
      const x=p.x-d*hero.du/speed+s*(3+4*u),y=p.y-d*hero.dv/speed-7*Math.sin(u*2.6);
      c.globalAlpha=hero.motion*.48*(1-u);c.fillStyle=pal[i%3];
      c.fillRect(Math.round(x),Math.round(y),1+i%2,1);
    }
    c.restore();
  }
}

export function projectileFX(c,shot,p,behind,time,density=1){
  density=densityFor(density);
  if(shot.enemyKind||!shot.attack)return;
  const role=shot.attack.split(':')[0],base=palettes[role];
  const material=WEAPONS[shot.weaponId];
  const pal=base&&!shot.energy?(signaturePalettes[shot.weaponId]??relicPalettes[shot.weaponId]??
    (material?.arsenal?[material.color,material.accent,base[2]]:base)):base;
  if(!pal)return;
  const dx=p.x-behind.x,dy=p.y-behind.y,len=Math.hypot(dx,dy);
  if(!len)return;
  shotTail(c,shot,role,p,dx,dy,time,density);
  if(shot.attack.endsWith(':ultimate'))ultimateFX.trail(c,shot,role,p,Math.atan2(dy,dx),time,base,density);
  if(newPalettes[role]){
    expansion.projectile(c,shot,role,p,Math.atan2(dy,dx),time,density,material);
    return true;
  }
  const arrow=role==='ranger'||role==='arbalist';
  const height=weaponHeight(role);
  const boost=shot.charge||shot.attack.endsWith(':relic')||shot.attack.endsWith(':ultimate'),tail=boost?49:30;
  c.save();c.translate(p.x,p.y-height);c.rotate(Math.atan2(dy,dx));c.globalCompositeOperation='lighter';
  if(shot.energy){starFlight(c,shot,time,density,len/.4);c.restore();return;}
  path(c,pal[0],boost?.45:.32,[0,-2,-tail,0,0,2]);
  // Twin curved streaks peel from the shaft, then converge. The bright
  // projectile tip stays ahead of all sparks so its heading is unmistakable.
  if(density>.48){
    for(let side=-1;side<=1;side+=2){
      const wake=[];
      for(let j=0;j<=8;j++){
        const u=j/8,amp=Math.sin(u*Math.PI)*(boost?6:3);
        wake.push(-u*tail,side*amp*(.67+.33*Math.cos(6*u-11*time+(shot.id??0))));
      }
      path(c,pal[1],boost?.67:.43,wake,1);
    }
    glint(c,-3,0,boost?3:1.5,pal[2],.84);
  }
  for(let i=0;i<Math.ceil((boost?18:10)*density);i++){
    const u=(time*3.85+hash(shot.id+i)*.8+i*.618)%1;
    const y=(i%2?1:-1)*Math.sin(u*4+i)*u*(boost?15:9);
    if(i%5===0)mote(c,role,pal,-tail*u,y,i+u,.78*(1-u));
    else{
      c.globalAlpha=(1-u)*.85;c.fillStyle=pal[i%3];
      c.fillRect(-Math.round(tail*u),Math.round(y),2,1);
    }
  }
  c.restore();
}

export function supportFX(c,f,p,t,density=1){
  density=densityFor(density);
  if(t<0||t>.64)return;
  const heal=f.kind==='heal',pal=[f.color??'#7deca2',heal?'#a4ffcf':'#ffe094','#fff9da'];
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<Math.ceil((heal?13:29)*density);i++){
    const u=(t-hash(f.id+i)*.15)/.48;
    if(u<=0||u>=1)continue;
    const a=i*2.39996+u*.7,r=heal?16+4*Math.sin(u*4+i):48*pop(u);
    const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r*.47-u*(heal?55:21);
    const fade=Math.sin(u*Math.PI);
    if(i%4===0)mote(c,heal?'keeper':'warden',pal,x,y,a,fade*.85);
    else glint(c,x,y,2.6*fade,pal[i%3],fade);
  }
  c.restore();
}


export function heroFX(c,f,p,age,screen,density=1,simulationAge=age){
  density=densityFor(density);
  const [hero,move]=f.attack.split(':'),base=palettes[hero];
  if(!base||age<0||age>Math.max(.85,(f.flight??0)+(f.draw??0)))return;
  castMark(c,f,hero,move,p,age,simulationAge,density,!!newPalettes[hero]);
  if(move==='ultimate')ultimateFX.cast(c,f,p,age,screen,density,simulationAge,hero,base,!!newPalettes[hero]);
  if(newPalettes[hero])return expansion.cast(c,f,hero,move,p,age,screen,density,simulationAge,WEAPONS[f.weaponId]);
  const ultimate=move==='ultimate',charged=move==='charge',skill=move==='skill';
  const releaseAt=f.draw??contactTime(hero,charged?'chargedRelease':move)??.12;
  // Let the windup advance smoothly but never draw the hit before release.
  const t=simulationAge<releaseAt?Math.min(-.00001,age-releaseAt):age-releaseAt;
  if(!skill&&!ultimate&&t>.54)return;
  const item=WEAPONS[f.weaponId];
  const pal=item&&!skill&&!ultimate?signaturePalettes[item.id]??relicPalettes[item.id]??[item.arsenal?item.color:base[0],item.accent,base[2]]:base;
  const at=(a,r)=>screen(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r);
  c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';
  motes(c,f,hero,move,t,pal,at,density);
  flourish(c,f,p,t,hero,move,pal,at,density);
  if(skill||ultimate){
    const surge=1-clip(Math.abs(t)/.27);
    light(c,p.x,p.y-6,ultimate?82:52,pal[0],.39*surge);
    if(hero==='berserker')eruption(c,f,t,pal,at,screen,ultimate);
    if(hero==='frostweaver')iceCrown(c,f,t,pal,at,ultimate);
    if(hero==='arbalist')boltFlare(c,f,t,pal,at,ultimate?7:1,.16);
    if(hero==='reaper')soulTide(c,f,t,pal,at,ultimate);
    if(hero==='druid')bramble(c,f,t,pal,at,ultimate);
    if(hero==='warden')groundShock(c,f,t,pal,at,ultimate);
    if(hero==='keeper')chorus(c,f,t,pal,at,ultimate);
    if(hero==='hexer')witchfire(c,f,t,pal,at,ultimate);
    if(hero==='shade')nightglass(c,f,p,t,pal,at,screen,ultimate);
    if(hero==='ranger'){
      if(ultimate)starDraw(c,f,t,pal,at,density);else rainOfArrows(c,f,t,pal,at);
    }else sparks(c,p.x,p.y-4,t,pal,f.id,Math.ceil((ultimate?35:21)*density),ultimate?1.6:1);
  }else if(hero==='arbalist'){
    boltFlare(c,f,t,pal,at,1,0);
  }else if(hero==='druid'&&f.beast&&!charged){
    claw(c,f,t,pal,at);
  }else if(hero==='ranger'||hero==='hexer'||hero==='frostweaver'||hero==='druid'&&!f.beast){
    release(c,f,t,pal,at,hero!=='ranger',charged);
  }else{
    swing(c,f,t,pal,at);
    if(charged&&f.chargeKind==='quake')groundShock(c,f,t,pal,at,false);
  }
  c.restore();
}
const heights={boss:42,brute:30,wisp:27,knight:23,husk:20,wolf:14,spider:11,bat:21};
export function impactFX(c,f,p,age,screen,density=1){
  density=densityFor(density);
  if(age<0||age>.55)return;
  const {enemyKind:k,crit,fatal}=f;
  const power=(crit?1.4:1)*(fatal?1.24:1)*(k==='boss'?1.42:1);
  const x=p.x+(hash(f.id)-.5)*8,y=p.y-(heights[k]??17);
  const color=f.color??'#ffe3ab';
  const flash=1-clip(age/.127),pal=[k==='wisp'?'#83aeff':k==='boss'?'#ff6555':'#f09965',color,'#fff5e3'];
  c.save();c.globalCompositeOperation='lighter';
  light(c,x,y,21*power,color,.67*flash);
  glint(c,x,y,5*power*flash,pal[2],flash);
  if(crit||fatal)for(const dir of [-1,1]){
    const r=12*power*(1-flash*.42);
    path(c,color,.84*flash,[x-r,y-dir*r*.56,x+1,y-2,x+r,y+dir*r*.56,x-1,y+2]);
  }
  const fragments=shatter(c,f,x,y,age,power,density,color);
  if(!fragments)sparks(c,x,y,age,pal,f.id,Math.ceil(density*(fatal?25:crit?18:9)),power*.84);
  if(!fragments&&(crit||fatal)&&density>.52&&age<.31){
    const travel=pop(age/.31),alpha=(1-travel)*.89;
    for(let j=0;j<Math.ceil(6*density);j++){
      const a=hash(f.id+j)*TAU,dirX=Math.cos(a),dirY=Math.sin(a);
      const r=power*travel*(13+hash(j*17+f.id)*16);
      const tx=x+r*dirX,ty=y+r*dirY*.77+52*age*age;
      path(c,pal[j%2],alpha,[tx,ty,tx-8*dirX-2*dirY,ty-6*dirY+2*dirX,tx-13*dirX,ty-10*dirY],1.4);
    }
  }
  if(crit||fatal)scatterLight(c,x,y,age/.49,f.id,color,17*power,10,density);
  if(fatal)for(let i=0;i<Math.ceil(10*density);i++){
    const a=age/.55,dx=(hash(f.id+i)-.5)*32;
    glint(c,x+dx+4*Math.sin(a*7+i),p.y-5-a*(25+hash(i+3)*41),1.7,pal[i%3],Math.sin(Math.PI*a)*.8);
  }
  c.restore();
}

const signaturePalettes={
  'moon-edge':['#4573d6','#abdaff','#fff4ce'],
  'ironroot-axe':['#867441','#b0d651','#ffe6ab'],
  frostbough:['#4786e3','#8de8ff','#f7ffff'],
  'briar-sting':['#369553','#a5ff70','#f6ffb6'],
  'moon-orb':['#693fe6','#ae93ff','#edebff'],
  'cinder-crystal':['#fb4217','#ff992d','#fff4bc'],
  'wraith-needles':['#6a5dc9','#de95ff','#f4efff'],
  'crescent-reapers':['#37bc89','#adfeaf','#feffea'],
  'sanctum-maul':['#6174b5','#d39350','#ffeac2'],
  'star-chime':['#649cff','#abdfff','#fffdc9'],
  'twin-crags':['#50476a','#9eaccc','#ffe397'],
  'rust-howler':['#c70e3e','#ff5b29','#ffd895'],
  hoarfrost:['#3952e0','#b6b8ff','#ebfbff'],
  'ice-spindle':['#2276c0','#5dffe9','#defff2'],
  rook:['#3566b6','#77bbff','#ffe5aa'],
  kestrel:['#458638','#ccef83','#fff8b4'],
  'widows-hook':['#9e1f6d','#ff77a7','#ffcfef'],
  'soul-rake':['#057486','#56dfd4','#aaffde'],
  rosebrier:['#a33458','#fc7195','#ffedc0'],
  'willow-wand':['#209790','#91ffaf','#f4ffcd']
};

// Hit positions are frozen at cast time. Use only the recorded age and seed
// so remote clients can join a burst midway without replaying past particles.
function signatureFX(c,f,p,age,screen,density){
  const id=f.weaponId,pal=signaturePalettes[id];
  if(!pal||age<0||age>=1.15)return;
  const t=age-(f.delay??.1);
  const at=(a,r)=>screen(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r);
  const dir=f.direction??0,r=f.r||3;
  const targets=(f.targets??[]).slice(0,5).map(q=>screen(q.x,q.y));
  const q=targets[0]??at(dir,r);
  const count=n=>Math.max(1,Math.ceil(n*density));
  c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';
  const flash=clip(1-Math.abs(t)*6);
  light(c,p.x,p.y-18,29,pal[0],flash*.6);
  glint(c,p.x,p.y-18,4*flash,pal[2],flash);
  sparks(c,p.x,p.y-18,t,pal,f.id,count(15),.73);
  scatterLight(c,p.x,p.y-7,t/.52,f.id,pal[0],29,13,density);
  // Faceted spurs have a dark underside even against bright floors.
  function spur(x,y,dx,dy,w,a){
    if(a<.02)return;
    const n=w/Math.max(1,Math.hypot(dx,dy)),u=-dy*n,v=dx*n;
    const mx=x+dx*.33,my=y+dy*.33;
    c.globalCompositeOperation='source-over';
    path(c,'#101629',a,[x,y,mx-u*1.25,my-v*1.25,x+dx,y+dy,mx+u*1.25,my+v*1.25]);
    c.globalCompositeOperation='lighter';
    path(c,pal[0],a,[x,y,mx-u,my-v,x+dx,y+dy,mx+u,my+v]);
    path(c,pal[1],a*.88,[x,y,mx+u,my+v,x+dx,y+dy]);
    path(c,pal[2],a,[mx+u,my+v,x+dx,y+dy],1);
  }
  function impact(o,u,i,power=1){
    if(u<0||u>.54)return;
    const a=clip(1-u*4);
    light(c,o.x,o.y-15,24*power,pal[0],a*.81);
    glint(c,o.x,o.y-15,6*a*power,pal[2],a);
    sparks(c,o.x,o.y-13,u,pal,f.id+i,count(13),power);
    scatterLight(c,o.x,o.y-7,u/.5,f.id+i,pal[1],22*power,9,density);
  }
  function dart(a,b,u,curve,width,travel){
    ribbon(c,pal,u,(k,w)=>[a.x+(b.x-a.x)*k,a.y-18+(b.y-a.y)*k-curve*Math.sin(Math.PI*k)+w],width,travel,.74);
  }
  function thorns(a,b,u,n,height){
    for(let i=1;i<=n;i++){
      const k=i/n,v=u-k*.21,h=pop(v*13)*clip((.67-v)*3);
      if(h<.02)continue;
      const x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k;
      const side=(i&1)?1:-1;
      const lift=(.53+.47*hash(i+f.id))*height*h;
      const bend=side*lift*.32;
      const xx=x-bend*.28,yy=y-lift*.48;
      const stalk=[x,y,xx,yy,x+bend,y-lift];
      c.globalCompositeOperation='source-over';
      path(c,'#281b36',h,stalk,5);
      path(c,id==='rosebrier'?'#39825a':'#89593f',h,stalk,3.6);
      c.globalCompositeOperation='lighter';
      path(c,pal[1],.72*h,stalk,1);
      spur(xx,yy,-bend*1.45,-lift*.34,2.8*h,h);
      if(id==='rosebrier'){
        const bx=x+bend,by=y-lift;
        c.fillStyle=pal[0];c.fillRect(Math.round(bx)-3,Math.round(by)-2,7,4);
        c.fillStyle=pal[1];c.fillRect(Math.round(bx)-2,Math.round(by)-3,4,4);
      }
      if(i%2)glint(c,x+bend,y-lift,2*h,pal[2],h);
    }
  }
  switch(id){
    case 'moon-edge':
      for(let i=0;i<2;i++){
        const u=t+.06-i*.19;
        ribbon(c,pal,u,(k,w)=>{
          const v=i?1-k:k;
          const a=at(dir+(v-.5)*1.88,r*(.55+.45*Math.sin(v*Math.PI))-w/20);
          return [a.x,a.y-14-12*Math.sin(v*Math.PI)*(i?-1:1)];
        },9,.23,.68);
        impact(q,u-.1,i);
      }
      break;
    case 'ironroot-axe':
      for(let i=-1;i<=1;i++)thorns(p,at(dir+i*.52,r),t+.05,6,i?24:33);
      break;
    case 'frostbough':
      targets.slice(0,3).forEach((o,i)=>{
        const u=t+.06-i*.038;
        dart(p,o,u,12+i*8,4,.14);
        impact(o,u-.14,i);
        for(let j=-1;j<=1;j++){
          const h=pop((u-.11)*11)*clip((.57-u)*3);
          spur(o.x+j*5,o.y,j*11*h,(j?-22:-36)*h,4*h,h);
        }
      });
      break;
    case 'briar-sting':
      for(let i=0;i<10;i++){
        const a=TAU*i/10,k=pop((t+.05)*4),fade=k*clip((.85-t)*4);
        const x=q.x+Math.cos(a)*r*21*(1.1-k*.35),y=q.y+Math.sin(a)*r*11*(1.1-k*.35);
        const endX=(q.x-x)*.48*k,endY=(-19+(q.y-y)*.6)*k;
        const tendril=[x,y,x+endX*.83,y+endY*.38,x+endX,y+endY];
        c.globalCompositeOperation='source-over';
        path(c,'#112f36',fade,tendril,5);path(c,'#488644',fade,tendril,3);
        c.globalCompositeOperation='lighter';
        path(c,pal[1],fade*.7,tendril,1);
        spur(x+endX*.83,y+endY*.38,-endX*.48,-10*fade,3*fade,fade);
        if(i%2===0)glint(c,x,y-7,2,pal[1],fade);
      }
      break;
    case 'moon-orb':{
      const a=clip((t+.1)*7)*clip((.77-t)*3),rad=15*a;
      c.globalCompositeOperation='source-over';
      path(c,'#170e3d',a,[q.x-rad,q.y-13,q.x,q.y-13-rad,q.x+rad,q.y-13,q.x,q.y-13+rad]);
      c.globalCompositeOperation='lighter';
      for(let j=0;j<3;j++)ribbon(c,pal,t+.05,(k,w)=>{
        const theta=TAU*(j/3+k*1.4),d=(1-k)*r*20+4-w;
        return [q.x+d*Math.cos(theta),q.y-13+d*.52*Math.sin(theta)];
      },5,.53,.39);
      impact(q,t-.48,1,1.33);
      break;
    }
    case 'cinder-crystal':
      for(let j=1;j<=2;j++){
        const u=age-j*.28;
        if(u<-.18||u>.5)continue;
        impact(q,u,j,1.4);
        for(let i=0;i<10;i++){
          const a=TAU*i/10+j,h=pop(u*12)*clip((.33-u)*5);
          const x=q.x+r*17*Math.cos(a),y=q.y+r*9*Math.sin(a);
          glint(c,x,y,2,pal[1],clip(1-Math.abs(u)*6));
          if(h>0){
          const lift=h*(13+17*hash(i)),drift=6*Math.sin(a+u*19)*h;
          path(c,pal[0],h,[x-5,y,x-2+drift,y-lift*.55,x+drift*1.5,y-lift,x+4+drift,y-lift*.52,x+5,y]);
          path(c,pal[1],h,[x-3,y,x+drift,y-lift*.64,x+2,y]);
          glint(c,x+drift,y-lift-8*u,1,pal[2],h);
        }
        }
      }
      break;
    case 'wraith-needles':
      for(let i=0;i<4;i++){
        const u=age-i*.1,theta=TAU*i/4+.52;
        const dx=53*Math.cos(theta),dy=45*Math.sin(theta);
        dart({x:q.x+dx,y:q.y+dy},q,u,0,3,.1);
        if(u>0&&u<.17){
          const k=clip(u*10),a=clip((.17-u)*14);
          spur(q.x+dx*(1.35-k),q.y-18+dy*(1.35-k),-dx*.47,-dy*.47,2.2,a);
        }
        impact(q,u-.1,i,.76);
      }
      break;
    case 'crescent-reapers':
      for(let i=0;i<2;i++)ribbon(c,pal,t+.05,(k,w)=>{
        const o=at(dir+i*Math.PI+k*TAU,r*(.64+.36*k)-w/20);
        return [o.x,o.y-8-21*(i?1-k:k)];
      },8,.36,.46);
      break;
    case 'sanctum-maul':
      for(let i=0;i<14;i++){
        const a=TAU*i/14,k=pop((t+.04)*3.5),o=at(a,r*k),next=at(a+TAU/14,r*k);
        path(c,pal[1],k*clip(1-t*2),[o.x,o.y,next.x,next.y],1.5);
        const h=k*clip((.54-t)*3);
        spur(o.x,o.y,(o.x-p.x)*.21*h,((o.y-p.y)*.22-13)*h,6*h,h);
        if(i%3===0)sparks(c,o.x,o.y,t-.21,pal,f.id+i,count(6),.65);
      }
      break;
    case 'star-chime':{
      const ally=targets[1];
      dart(p,q,t+.07,8,5,.15);impact(q,t-.08,0);
      if(!ally)break;
      dart(p,ally,t,36,4,.27);
      for(let j=0;j<5;j++){
        const a=TAU*j/5+t*3,h=clip(1-Math.abs(t-.33)*2.35);
        glint(c,ally.x+17*Math.cos(a),ally.y-20-35*pop(t*1.6)+7*Math.sin(a),4*h,pal[2],h);
      }
      break;
    }
    case 'twin-crags':
      for(let j=0;j<2;j++){
        const o=targets[j]??q,u=t-j*.136,h=pop(u*14)*clip((.61-u)*4);
        const side=j?1:-1;
        for(let i=-1;i<=1;i++)spur(o.x+side*11+i*6,o.y,-side*13*h,(i?-27:-46)*h,10*h,h);
        impact(o,u,j,1.22);
      }
      break;
    case 'rust-howler':
      for(let j=0;j<3;j++){
        const u=t+.08-j*.092,k=pop(u*3.5),a=k*clip((.44-u)*4);
        if(!a)continue;
        for(let i=0;i<12;i++){
          const o=at(TAU*i/12,r*k),h=i%2?10:18,next=at(TAU*(i+1)/12,r*k);
          path(c,pal[0],a*.84,[o.x,o.y-4-j*7,next.x,next.y-4-j*7],2);
          spur(o.x,o.y-4-j*7,(o.x-p.x)*.16,(o.y-p.y)*.17-h*k,3*a,a);
        }
      }
      break;
    case 'hoarfrost':
      for(let i=0;i<6;i++){
        const theta=TAU*i/6,dx=Math.cos(theta),dy=Math.sin(theta);
        const h=pop((t+.06)*7)*clip((.63-t)*3.5),d=pop((t-.24)*3)*36;
        spur(q.x+d*dx,q.y-17+d*dy,21*dx*h,21*dy*h,5*h,h);
      }
      impact(q,t-.24,0,1.25);
      break;
    case 'ice-spindle':
      for(let i=0;i<12;i++){
        const theta=TAU*i/12+pop((t+.09)*3)*.94;
        const k=pop((t+.04)*3.7),a=k*clip((.6-t)*3.25),o=at(theta,r*k);
        spur(o.x,o.y-11,-(o.x-p.x)*.28,-(o.y-p.y)*.28,4*a,a);
        glint(c,o.x,o.y-11,2*a,pal[2],a);
      }
      break;
    case 'rook':{
      const end=targets.at(-1)??q;
      dart(p,end,t+.08,0,9,.17);impact(q,t,0,1.25);
      for(let i=0;i<3;i++){
        const o={x:p.x+(end.x-p.x)*(i+1)/4,y:p.y+(end.y-p.y)*(i+1)/4},u=t-i*.047;
        sparks(c,o.x,o.y-19,u,pal,f.id+i,count(9),.94);
      }
      break;
    }
    case 'kestrel':
      for(let i=0;i<3;i++){
        const u=age-i*.1;
        // The tracking bolts themselves are simulated and drawn by projectileFX.
        const nozzle=at(dir,1.35);
        dart(p,nozzle,u-.055,(1-i)*8,4,.065);
        impact(nozzle,u-.12,i,.67);
      }
      break;
    case 'widows-hook':{
      const k=pop((t-.04)*2.6),a=clip((.62-t)*4)*clip((t+.1)*9);
      const end={x:q.x+(p.x-q.x)*k*.65,y:q.y+(p.y-q.y)*k*.65};
      for(let i=0;i<12;i++){
        const u=i/12,v=(i+.75)/12;
        const x=p.x+(end.x-p.x)*u,y=p.y-16+(end.y-p.y)*u;
        path(c,pal[i%2],a,[x,y,p.x+(end.x-p.x)*v,p.y-16+(end.y-p.y)*v],2);
      }
      spur(end.x,end.y-8,-9*a,-19*a,6*a,a);
      impact(q,t,0);
      break;
    }
    case 'soul-rake':
      dart(q,p,t+.05,25,7,.25);
      for(let j=0;j<2;j++)ribbon(c,pal,t-.11,(k,w)=>{
        const a=k*TAU+j*Math.PI;
        return [p.x+(23-w)*Math.cos(a),p.y-7-29*k+9*Math.sin(a)];
      },6,.42,.55);
      break;
    case 'rosebrier':
      thorns(p,targets.at(-1)??q,t+.08,10,31);
      for(let j=0;j<5;j++){
        const a=TAU*j/5+t,h=pop(t*6)*clip((.81-t)*3);
        spur(q.x,q.y-15,17*Math.cos(a)*h,17*Math.sin(a)*h,7*h,h);
      }
      break;
    case 'willow-wand':
      targets.forEach((o,i)=>{
        const u=t+.06-i*.12,start=i?targets[i-1]:p;
        dart(start,o,u,23,4,.2);
        const k=clip(u*5),a=clip((.54-u)*3)*clip(u*14);
        const x=start.x+(o.x-start.x)*k,y=start.y-18+(o.y-start.y)*k-23*Math.sin(k*Math.PI)-pop((u-.2)*3)*25;
        light(c,x,y,14,pal[0],a);glint(c,x,y,4,pal[2],a);
      });
      break;
  }
  c.restore();
}

const relicPalettes={
  duskfall:['#fb4028','#ff9247','#fff6b1'],
  wildsong:['#44eb9e','#efcb57','#edffad'],
  'astral-spire':['#3973ff','#43d9fc','#d2faff'],
  nightbloom:['#7a48f6','#d076f4','#ffe3ff'],
  daystar:['#fd9740','#ffe270','#ffffde'],
  cindermaw:['#ff1c15','#ff872c','#fffcc0'],
  winterglass:['#4271ff','#5eeaff','#e8feff'],
  thunderlock:['#36c6ff','#ffc03a','#fffeda'],
  'pale-harvest':['#7224c9','#c172f4','#d5ffff'],
  elderheart:['#19c486','#6af34c','#fff6a9']
};
function fissure(c,p,q,t,pal,id){
  if(t<-.05)return;
  const dx=q.x-p.x,dy=q.y-p.y,len=Math.max(1,Math.hypot(dx,dy));
  const n=Math.max(8,Math.min(26,Math.round(len/6)));
  let last=p;
  for(let i=1;i<=n;i++){
    const a=i/n,delay=a*.21,age=t-delay;
    if(age<0)return;
    const bend=i===n?0:(hash(id+i)-.5)*10;
    const x=p.x+a*dx-bend*dy/len,y=p.y+a*dy+bend*dx/len;
    const fade=clip((.89-age)*1.7);
    if(fade>0){
      const crack=[last.x,last.y,x,y];
      c.globalCompositeOperation='source-over';
      path(c,'#281028',fade,crack,5.2);
      c.globalCompositeOperation='lighter';
      path(c,pal[0],fade,crack,3.5);
      path(c,pal[2],fade,crack,1.1);
      if(i%2===1){
        const side=i%4===1?1:-1;
        const h=pop(age*12)*clip((.64-age)*2)*(13+26*hash(i+id*17));
        const x1=x-dy/len*side*10,y1=y+dx/len*side*10;
        path(c,pal[0],fade,[x,y,x1,y1,x1+side*7,y1-3],1.6);
        path(c,pal[0],fade*.72,[x-4,y,x-3,y-h*.53,x+side*4,y-h,x+4,y-h*.45,x+6,y]);
        path(c,pal[1],fade*.98,[x-2,y,x+side*3,y-h*.72,x+2,y]);
        light(c,x,y-h*.27,17,pal[0],.38*fade);
        sparks(c,x,y,age,pal,id+i,5,.91);
      }
    }
    last={x,y};
  }
  sparks(c,q.x,q.y,t-.21,pal,id,23,1.48);
}
function wildsong(c,p,targets,t,pal,id){
  // Only the initial fan is drawn here. The three simulated, homing arrows
  // carry their own double helix of leaves all the way to the moving targets.
  for(let i=0;i<targets.length;i++){
    const q=targets[i],a=Math.atan2(q.y-p.y,q.x-p.x)+(i-1)*.33;
    const dx=Math.cos(a),dy=Math.sin(a);
    const x=p.x+dx*14,y=p.y-21+dy*14;
    const u=t+.06;
    ribbon(c,pal,u,(s,w)=>{
      const curl=(i-1)*Math.sin(s*Math.PI)*13-w;
      return [x+dx*52*s-dy*curl,y+dy*52*s+dx*curl];
    },5,.19,.81);
    for(let j=0;j<12;j++){
      const k=(u-.11*hash(i*13+j))/.62;
      if(k<=0||k>=1)continue;
      const alpha=Math.sin(k*Math.PI);
      const dist=(16+hash(id+j)*51)*pop(k);
      const side=(j%2?1:-1)*(6+8*hash(i+j))*Math.sin(k*4+i);
      const xx=Math.round(x+dx*dist-side*dy),yy=Math.round(y+dy*dist+side*dx-13*k);
      const flip=Math.sin(i+j+k*7)<0?1:-1;
      c.fillStyle=pal[(j+i)%3];c.globalAlpha=.72*alpha;
      c.fillRect(xx,yy,3,1);c.fillRect(xx+flip,yy-1,2,1);
      c.fillRect(xx+2*flip,yy-2,1,1);
    }
  }
  sparks(c,p.x,p.y-20,t,pal,id,18,.84);
}
function chain(c,p,targets,t,pal,id){
  let x=p.x,y=p.y-26;
  for(let i=0;i<targets.length;i++){
    const q=targets[i],u=t-i*.06;
    if(u<0)break;
    const dx=q.x-x,dy=q.y-18-y;
    const len=Math.max(1,Math.hypot(dx,dy)),steps=Math.min(48,Math.ceil(len/8)+1);
    if(u<.56){
      const seed=id*43+i*73;
      const fade=clip(1-u/.55)*(.72+.28*Math.cos(u*45));
      const bolt=[x,y];
      for(let j=1;j<=steps;j++){
        const a=j/steps,offset=(fluidNoise(hash,seed+j,u*14)-.5)*Math.min(18,len*.42)*Math.sin(a*Math.PI);
        const X=x+dx*a+dy/len*offset,Y=y+dy*a-dx/len*offset;
        bolt.push(X,Y);
        if(j%4===2){
          const side=j%8===2?1:-1;
          const x1=X+dy/len*7*side,y1=Y-dx/len*7*side;
          path(c,pal[1],fade,[X,Y,x1,y1,x1+dx/len*6,y1+dy/len*6,x1+dy/len*11*side,y1-dx/len*11*side],.87);
        }
      }
      path(c,pal[0],.28*fade,bolt,7);
      path(c,pal[1],.75*fade,bolt,2.75);
      path(c,pal[2],fade,bolt,1);
      light(c,q.x,q.y-18,24,pal[0],fade);
      glint(c,q.x,q.y-18,6*fade,pal[2],fade);
    }
    sparks(c,q.x,q.y-17,u,pal,id+i,13,1.08);
    x=q.x;y=q.y-18;
  }
}
function bloom(c,p,targets,t,pal,id){
  for(let i=0;i<targets.length;i++){
    const q=targets[i],u=t-i*.14;
    if(u<-.12||u>.67)continue;
    const a=i*2.4,side=i%2?1:-1;
    for(const dir of [-1,1]){
      ribbon(c,pal,u+.085-(dir+1)*.019,(k,w)=>{
        const x=(k-.5)*54,y=dir*(15-30*k)+Math.sin(k*Math.PI)*8-w;
        return [q.x+x*Math.cos(a)-y*Math.sin(a),q.y-19+x*Math.sin(a)+y*Math.cos(a)];
      },7,.15,.6);
    }
    for(let j=0;j<9;j++){
      const k=clip((u-.04*hash(id+j))/.53);
      if(!k||k===1)continue;
      const angle=TAU*j/9+k*side*1.57;
      const r=pop(k)*(15+hash(id+j)*21),x=q.x+r*Math.cos(angle),y=q.y-18+r*.72*Math.sin(angle)-k*10;
      const dx=Math.cos(angle)*6,dy=Math.sin(angle)*6;
      path(c,pal[j%2],.84*Math.sin(k*Math.PI),[x-dx,y-dy,x-dy*.38,y+dx*.38,x+dx,y+dy,x+dy*.38,y-dx*.38]);
    }
    sparks(c,q.x,q.y-18,u,pal,id+i,11,.97);
  }
}
function solar(c,f,p,targets,t,pal,screen){
  if(t<0)return;
  const k=pop(t/.42),fade=clip((.89-t)*1.55);
  const r=f.r??5.5;
  for(let i=0;i<24;i++){
    const a=TAU*i/24;
    const q=screen(f.x+Math.cos(a)*k*r,f.y+Math.sin(a)*k*r);
    const x=q.x-p.x,y=q.y-p.y,s=i%3===0?.56:.85;
    const u=p.x+x*s,v=p.y+y*s;
    path(c,pal[0],.39*fade,[u-y*.035,v+x*.021,q.x,q.y,u+y*.035,v-x*.021]);
    path(c,pal[2],.59*fade,[u,v,q.x,q.y],.95);
    glint(c,q.x,q.y,(i%3?1.5:3)*fade,pal[1],fade*k);
    if(i%3===0)sparks(c,q.x,q.y,t-.18,pal,f.id+i,5,.82);
  }
  light(c,p.x,p.y-5,74,pal[0],.34*fade);
  for(const q of targets){
    const a=clip((t-.07)/.91),strength=Math.sin(a*Math.PI);
    if(!strength)continue;
    const y=q.y-55*pop(a*2);
    light(c,q.x,y,20,pal[0],strength*.61);
    path(c,pal[1],.27*strength,[q.x-3,q.y,q.x-9,y,q.x+9,y,q.x+3,q.y]);
    glint(c,q.x,y,6,pal[2],strength);
    for(let j=0;j<12;j++){
      const theta=j*TAU/12+a*3;
      glint(c,q.x+Math.cos(theta)*13,y+Math.sin(theta)*4,1,pal[1],strength);
    }
  }
  sparks(c,p.x,p.y-4,t,pal,f.id,29,1.57);
}
export function relicFX(c,f,p,age,screen,density=1){
  density=densityFor(density);
  const item=WEAPONS[f.weaponId];
  if(item?.newArsenal)return expansion.signature(c,f,p,age,screen,density,item);
  if(f.kind==='signature')return signatureFX(c,f,p,age,screen,density);
  const pal=relicPalettes[f.weaponId];
  if(!pal||age<0||age>=1.25)return;
  const t=age-.12,targets=(f.targets??[]).map(q=>screen(q.x,q.y));
  const origin=['winterglass','elderheart'].includes(f.weaponId)?f.targets?.[0]??f:f;
  const at=(a,r)=>screen(origin.x+Math.cos(a)*r,origin.y+Math.sin(a)*r);
  c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';
  const burst=1-clip(Math.abs(t)*5);
  light(c,p.x,p.y-17,34,pal[0],.56*burst);
  glint(c,p.x,p.y-19,6*burst,pal[2],burst);
  sparks(c,p.x,p.y-19,t,pal,f.id,Math.ceil(25*density),1.35);
  scatterLight(c,p.x,p.y-11,t/.59,f.id,pal[1],35,17,density);
  for(let i=0;i<Math.min(targets.length,4);i++){
    sparks(c,targets[i].x,targets[i].y-14,t-i*.035,pal,f.id+i,Math.ceil(12*density),1.06);
  }
  switch(f.weaponId){
    case 'cindermaw':eruption(c,f,t,pal,at,screen,true);break;
    case 'winterglass':iceCrown(c,f,t,pal,at,true);break;
    case 'thunderlock':boltFlare(c,f,t,pal,at,3,.19);break;
    case 'pale-harvest':soulTide(c,f,t,pal,at,false);break;
    case 'elderheart':bramble(c,f,t,pal,at,true);break;
    case 'duskfall':if(targets.length)fissure(c,p,targets[0],t,pal,f.id);break;
    case 'wildsong':wildsong(c,p,targets,t,pal,f.id);break;
    case 'astral-spire':chain(c,p,targets,t,pal,f.id);break;
    case 'nightbloom':bloom(c,p,targets,t,pal,f.id);break;
    case 'daystar':solar(c,f,p,targets,t,pal,screen);break;
  }
  c.restore();
}
const rollDust=['#ae9e8c','#dfd3bb'];
// The origin and destination are both recorded by the host. A late snapshot
// can still reconstruct the swept trail without guessing through walls.
export function rollFX(c,f,p,age,screen,density=1){
  density=densityFor(density);
  if(age<0||age>=.8)return;
  const role=f.classId,beast=role==='druid'&&f.beast;
  const pal=f.basic?rollDust:palettes[role]??palettes.warden;
  const dir=f.direction??0,aim=f.aimDir??dir;
  const endX=f.tx??f.x,endY=f.ty??f.y;
  const end=screen(endX,endY),k=clip(age/.3),land=age-.3;
  const x=k<1&&f.liveX!=null?f.liveX:f.x+(endX-f.x)*k;
  const y=k<1&&f.liveY!=null?f.liveY:f.y+(endY-f.y)*k;
  const q=screen(x,y);
  const dx=q.x-p.x,dy=q.y-p.y;
  const startAt=(a,r)=>screen(f.x+r*Math.cos(a),f.y+r*Math.sin(a));
  const endAt=(a,r)=>screen(endX+r*Math.cos(a),endY+r*Math.sin(a));
  const u=clip(land/.31),fade=1-u;
  c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';
  if(!f.basic)landingMark(c,role,end,land,density);
  if(!f.basic&&land>=0)sparks(c,end.x,end.y-3,land,pal,f.id+41,Math.ceil(16*density),.9);
  // Follow only the distance traveled, including when the roll stops at a wall.
  const distance=Math.hypot(dx,dy);
  if(!f.basic&&land>=0)scatterLight(c,end.x,end.y,land/.47,f.id,pal[1],31,16,density);
  if(!f.basic&&distance>2&&land<.23){
    const opacity=(1-clip(land/.23))*clip(distance/15);
    for(const side of [-1,1]){
      const trail=[];
      for(let i=0;i<=10;i++){
        const s=i/10,curve=side*Math.sin(s*Math.PI)*(7+4*Math.cos(s*5-age*12));
        const x=p.x+dx*s-curve*dy/distance,y=p.y+dy*s+curve*dx/distance-5-12*s;
        trail.push(x,y);
        if(i%(density>.55?2:4)===0)mote(c,role,pal,x,y-5*s,i+age*12,opacity*.76);
      }
      path(c,pal[0],opacity*.52,trail,3);
      path(c,pal[1],opacity*.85,trail,1);
    }
  }
  // Dust inherits the hero's momentum. Small motes settle independently
  // along the completed part of the roll.
  if(age<.66){
    for(let i=0;i<Math.ceil(25*density);i++){
      const s=(i*.618034)%1,h=hash(f.id*32+i),t=age-s*.3;
      if(t<0||t>.35)continue;
      const ratio=s/Math.max(k,.001),strength=1-t/.35;
      const px=p.x+dx*ratio+(h-.5)*(10+36*t);
      const py=p.y+dy*ratio-t*(27+56*h)+92*t*t;
      if(!f.basic&&i%5===0)glint(c,px,py,1.5,pal[2],strength);
      else{
        c.globalAlpha=strength*.68;c.fillStyle=pal[i%2];
        c.fillRect(Math.round(px),Math.round(py),1+i%2,2);
      }
    }
  }
  if(f.basic){c.restore();return;}
  if(newPalettes[role]){
    expansion.roll(c,f,p,q,age);
  }else if(role==='shade'||beast){
    // Opposed, crossing cuts for Shade. Parallel raking claws for Beast.
    const count=beast?3:2;
    for(let j=0;j<count;j++){
      const side=j-(count-1)/2;
      ribbon(c,pal,age-.016*j,(s,w)=>{
        const ratio=s/Math.max(k,.001);
        return [p.x+dx*ratio+side*4,p.y+dy*ratio-12+w+
          (beast?side*6-9*Math.sin(s*Math.PI):side*35*Math.cos(s*Math.PI))];
      },beast?4:7,.3,.56);
    }
    if(!beast)for(let j=0;j<3;j++){
      const t=age-j*.092;
      if(t<0||t>.25)continue;
      const v=j*.31/Math.max(k,.001),a=clip(t/.19);
      const cx=p.x+dx*v,cy=p.y+dy*v-16;
      for(const sign of [-1,1]){
        path(c,pal[1],1-a,[cx-12*a,cy+12*a*sign,cx+12*a,cy-12*a*sign],1.5);
      }
    }
    sparks(c,end.x,end.y-12,land,pal,f.id,12,.73);
  }else if(role==='warden'){
    const alpha=clip(age*18)*clip((.76-age)*3.4);
    const cx=q.x,cy=q.y-21;
    const size=pop(age*9);
    const outline=[-16,-12,0,-17,16,-12,14,3,8,11,0,16,-8,11,-14,3,-16,-12];
    const shield=s=>outline.map((v,i)=>(i%2?cy:cx)+v*size*s);
    path(c,pal[0],.22*alpha,shield(1));
    path(c,pal[1],.9*alpha,shield(1),1.7);
    path(c,pal[2],.66*alpha,shield(.79),.8);
    path(c,pal[2],alpha,[cx-5,cy-4,cx,cy+4,cx+5,cy-4],2.1);
    glint(c,cx,cy-16,3,pal[2],alpha);
    light(c,cx,cy,31,pal[0],.32*alpha);
  }else if(role==='ranger'){
    release(c,{...f,attack:'ranger:roll',direction:aim},age,pal,startAt,false,false);
    for(let i=0;i<10;i++){
      const t=age-.021*i;
      if(t<0||t>.45)continue;
      const s=Math.min(1,i*.069/Math.max(k,.001)),a=t*11+i;
      const xx=p.x+dx*s+Math.cos(a)*12,yy=p.y+dy*s-8-Math.sin(t*7)*19;
      const d=Math.cos(a)*5;
      path(c,pal[i%2],1-t/.45,[xx-d,yy+3,xx-2,yy-2,xx+d,yy-3,xx+2,yy+2]);
    }
  }else if(role==='hexer'){
    const burst=clip(1-Math.abs(land)*5);
    light(c,q.x,q.y-17,21+burst*31,pal[0],.6*fade);
    for(let i=0;i<8;i++){
      const angle=TAU*i/8;
      ribbon(c,pal,land+.03,(s,w)=>{
        const at=endAt(angle+s*.63,(f.radius??2.8)*pop(s));
        return [at.x,at.y-9-w-21*Math.sin(s*Math.PI)];
      },7,.22,.72);
    }
    sparks(c,end.x,end.y-8,land,pal,f.id,31,1.6);
  }else if(role==='keeper'){
    chorus(c,{...f,r:f.radius??3.2},age,pal,startAt,false);
    for(let i=0;i<2;i++){
      const t=age-i*.13;
      if(t<0||t>.48)continue;
      const points=[];
      for(let j=0;j<=22;j++){
        const q=startAt(j*TAU/22,(f.radius??3.2)*pop(t/.43));
        points.push(q.x,q.y-2);
      }
      path(c,pal[1],1-t/.48,points,1.4);
    }
  }else {}
  c.restore();
}
export function brawlFX(c,f,p,age,screen){
  if(age<0||age>.45)return;
  const t=age-.065,dir=f.direction??0,reach=(f.r??1.62)*.86;
  const q=screen(f.x+Math.cos(dir)*reach,f.y+Math.sin(dir)*reach);
  const dx=q.x-p.x,dy=q.y-p.y,length=Math.max(1,Math.hypot(dx,dy));
  const pal=palettes[f.classId]??palettes.warden;
  const fade=clip(1-Math.abs(t)*9);
  c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';
  for(const side of [-1,1]){
    ribbon(c,pal,t+.065,(u,w)=>{
      const d=side*(5*Math.sin(Math.PI*u)-w);
      const a=.43+.57*u;
      return [p.x+a*dx-d*dy/length,p.y+a*dy-20+d*dx/length];
    },1.6,.079,.62);
  }
  if(t>=0){
    glint(c,q.x,q.y-20,3.2*fade,pal[2],fade);
    light(c,q.x,q.y-20,12,pal[1],.49*fade);
    sparks(c,q.x,q.y-20,t,pal,f.id,8,.43,dx*.87);
  }
  c.restore();
}
