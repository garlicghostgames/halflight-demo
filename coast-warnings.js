import {warning,volley} from './warning-ink.js?build=portfolio-demo-shoreline-127';
import { COAST_ENEMIES, eachPearl, widowRead } from './coast-combat.js?build=portfolio-demo-shoreline-127';

const tau=2*Math.PI;
const clip=n=>Math.min(1,Math.max(0,n));
const shore=zone=>zone==='coast'||zone==='salt';
const danger=warning.danger,foam=warning.safeEdge,safe=warning.safe;

function circle(c,x,y,rx,ry,color,w,from=0,to=tau){
  c.beginPath();c.ellipse(x,y,rx,ry,0,from,to);
  if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke();}
  else{c.fillStyle=color;c.fill();}
}
function path(c,pts,color,w){
  c.beginPath();c.moveTo(pts[0].x,pts[0].y);
  for(let i=1;i<pts.length;i++)c.lineTo(pts[i].x,pts[i].y);
  c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function channel(c,corners,bright){
  c.beginPath();c.moveTo(corners[0].x,corners[0].y);
  for(let i=1;i<corners.length;i++)c.lineTo(corners[i].x,corners[i].y);
  c.closePath();
  c.fillStyle=bright?'#08caab53':'#19c8aa33';c.fill();
  c.lineWidth=3;c.strokeStyle='#0c2d3eaa';c.stroke();
  c.lineWidth=1.35;c.strokeStyle=bright?foam:safe;c.stroke();
}
function bead(c,x,y,n,color){
  c.fillStyle=color;c.fillRect(x-n,y,2*n+1,1);c.fillRect(x,y-n,1,2*n+1);
}

function safeRoutes(c,cast,screen,wind,now){
  const {x,y,axis,mode}=cast;
  if(mode==='breaker'){
    const dx=Math.cos(axis),dy=Math.sin(axis);
    const q=(u,v)=>screen(x+u*dx-v*dy,y+u*dy+v*dx);
    const w=cast.channel;
    channel(c,[q(-10,-w),q(-10,w),q(10,w),q(10,-w)],wind);
    // Anchors down both edges distinguish the long sanctuary from the surf.
    for(let i=-9;i<=9;i+=3)for(const s of [-1,1]){
      const pos=q(i,s*w);
      bead(c,pos.x,pos.y,2,foam);
      path(c,[q(i-.35,s*.94),q(i,s*.4),q(i+.35,s*.94)],safe,1.5);
    }
    return;
  }
  if(mode!=='net'&&mode!=='maelstrom'&&mode!=='undertow')return;
  const at=(a,d)=>screen(x+Math.cos(a)*d,y+Math.sin(a)*d);
  for(let i=0;i<cast.lanes;i++){
    const a=axis+i*tau/cast.lanes;
    const near=mode==='undertow'?2.5:3.3;
    const corners=[];
    for(let j=-8;j<=8;j++)corners.push(at(a+cast.span*j/8,11));
    for(let j=8;j>=-8;j--)corners.push(at(a+cast.span*j/8,near));
    channel(c,corners,wind);
    for(let j=0;j<3;j++){
      const r=near+.3+j*2.12+(now*1.32%1);
      path(c,[at(a-.11,r),at(a,r+.68),at(a+.11,r)],foam,1.62);
    }
  }
}

// Project a footprint through the same camera transform used by the hit test.
// Future hits fill toward the outer rim, then pass to the normal hazard layer.
function mark(c,screen,m,wind){
  const p=screen(m.x,m.y),east=screen(m.x+m.r,m.y);
  const rx=Math.abs(east.x-p.x)*Math.SQRT2,ry=Math.abs(east.y-p.y)*Math.SQRT2;
  const color=m.style==='coral'?'#e7a274':'#dc8b9c';
  circle(c,p.x,p.y,rx,ry,'#4b143d64');
  circle(c,p.x,p.y,rx,ry,'#2b1227cd',3);
  circle(c,p.x,p.y,rx,ry,color,1.38);
  circle(c,p.x,p.y,rx,ry,warning.closing,1.65,-tau/4,tau*(wind-.25));
  circle(c,p.x,p.y,rx*wind,ry*wind,wind>.84?'#cc7c5554':'#af495544');
  for(let j=0;j<4;j++){
    const a=j*tau/4,cs=Math.cos(a),sn=Math.sin(a);
    const x=p.x+cs*rx,y=p.y+sn*ry;
    path(c,[{x:x-cs*5+sn*3,y:y-sn*3-cs*2},{x,y},{x:x-cs*5-sn*3,y:y-sn*3+cs*2}],color,1.35);
  }
}
export function coastHazard(c,h,now,screen){
  if(h.ally||h.marked==null||!['brine','coral'].includes(h.style))return false;
  mark(c,screen,h,clip((now-h.marked)/Math.max(.01,h.hit-h.marked)));
  return true;
}
export function drawCoastCast(c,e,p,now,screen){
  const cast=e.cast,boss=e.kind==='boss',wind=e.castUntil>now;
  if(!cast||(!wind&&(!boss||!widowRead(e,now))))return;
  const progress=wind?clip((now-e.castStart)/cast.wind):1;
  c.save();
  if(boss&&!(cast.field&&wind))safeRoutes(c,cast,screen,wind,now);
  if(wind){
    for(const m of cast.marks??[])mark(c,screen,m,clip((now-e.castStart)/(cast.wind+(m.delay??0))));
    if(cast.waves){
      const wall=cast.mode==='breaker',r=boss?11:e.kind==='skater'?7:9;
      c.beginPath();
      for(let i=0;i<(wall?2:1);i++)eachPearl(cast,i,(x,y,a)=>{
        const dx=Math.cos(a),dy=Math.sin(a);
        const start=screen(x,y),end=screen(x+dx*r,y+dy*r);
        c.moveTo(start.x,start.y);c.lineTo(end.x,end.y);
      });
      volley(c,progress);
      eachPearl(cast,0,(x,y,a)=>{
        const d=progress*(wall?3:r*.66);
        const pt=screen(x+Math.cos(a)*d,y+Math.sin(a)*d);
        bead(c,pt.x,pt.y,boss?2:1,progress>.82?warning.closing:danger);
      });
    }
    const r=boss?37:17;
    circle(c,p.x,p.y,r,r*.53,'#230d24b5',3);
    circle(c,p.x,p.y,r,r*.53,progress>.8?warning.closing:danger,1.8,-tau/4,tau*(progress-.25));
  }
  c.restore();
}

// Each pearl casts a shadow exactly on its collision track. A short bioluminescent
// trail faces the direction of travel and leaves the next incoming pearl legible.
export function coastMissile(c,s,p,behind,t,zone,density=1){
  if(!shore(zone)||!s.enemyKind)return false;
  const boss=s.enemyKind==='boss',tone=s.color??COAST_ENEMIES[s.enemyKind]?.color??'#ffa085';
  const r=boss?5:4;
  c.save();
  circle(c,p.x,p.y,r+1,r*.53,'#040821ba');
  c.translate(Math.round(p.x),Math.round(p.y)-7);
  c.rotate(Math.atan2(p.y-behind.y,p.x-behind.x));
  c.fillStyle=tone+'95';
  const motes=Math.round((boss?10:7)*density);
  for(let i=0;i<motes;i++){
    // A changing particle budget must not jump the surviving trail points.
    const f=(i*.618+t*2.8+s.id*.15)%1;
    const x=Math.round(-r-f*18),y=Math.round((i%2?1:-1)*(1+f*3)+Math.sin(5*f+t*13)*1.5);
    c.fillStyle=f>.7?tone+'61':i%3?tone+'cb':foam;
    c.fillRect(x,y,f>.65?1:2,1);
    if(i%3===0&&f<.4)c.fillRect(x,y-1,1,3);
  }
  circle(c,-3,0,r+4,r*.72,tone+'72');
  c.fillStyle='#200f32';c.fillRect(-r-1,-r+1,r*2+2,r*2-2);c.fillRect(-r+1,-r-1,r*2-2,r*2+2);
  c.fillStyle=tone;c.fillRect(-r,-r+2,r*2,r*2-4);c.fillRect(-r+2,-r,r*2-4,r*2);
  c.fillStyle='#fff7d9';c.fillRect(-1,-2,3,4);
  if(boss){
    c.fillStyle='#fffddf';c.fillRect(2,-3,2,1);
    c.globalCompositeOperation='lighter';
    c.globalAlpha=.3+.22*Math.sin(t*12+s.id);
    bead(c,0,0,8,tone);
  }
  c.restore();return true;
}

export function coastImpact(c,f,p,age,zone,density=1){
  if(!shore(zone)||!f.enemyKind)return false;
  const boss=f.enemyKind==='boss',pool=f.kind==='hazardHit',spikes=f.style==='coral';
  const u=age/(pool?.59:boss?.52:.36);
  if(u<0||u>=1)return true;
  const tone=boss?'#ff88b2':COAST_ENEMIES[f.enemyKind]?.color??'#5cd7ff';
  const radius=pool?f.r*24:boss?44:22,n=Math.round((pool?25:boss?41:19)*density);
  const crest=Math.sin(Math.PI*Math.sqrt(u));
  const angle=f.direction??0;
  const dx=Math.cos(angle)-Math.sin(angle),dy=Math.cos(angle)+Math.sin(angle);
  const slash=!pool&&['crab','drowned','leviathan'].includes(f.enemyKind);
  c.save();c.translate(p.x,p.y);
  c.globalAlpha=1-u*u;
  if(pool||boss){
    const r=radius*(.27+.73*Math.sqrt(u));
    circle(c,0,0,r,r*.53,tone+'c4',2.5*(1-u)+.4);
    circle(c,0,-crest*3,r*.82,r*.43,foam,1.25*(1-u)+.5);
    for(let i=0;i<(spikes?8:6);i++){
      const a=i*2.4+f.id,r0=radius*(.37+(i*5%9)*.065);
      const x=r0*Math.cos(a),y=r0*.53*Math.sin(a);
      const h=(spikes?23:11)*(1+i%3*.33)*crest;
      const tip={x:x+Math.cos(a)*5,y:y-h};
      if(spikes){
        c.beginPath();c.moveTo(x-4,y);c.lineTo(x-2,y-h*.68);c.lineTo(tip.x,tip.y);
        c.lineTo(x+3,y-h*.55);c.lineTo(x+5,y);c.closePath();c.fillStyle='#422052';c.fill();
        path(c,[{x:x+3,y},tip,{x:x-2,y:y-h*.68}],'#ff9b76',1.25);
      }else path(c,[{x,y},{x:x-2,y:y-h*.6},tip],'#78daee',1.35);
    }
  }else if(f.enemyKind==='siren'||f.enemyKind==='medusa'){
    const song=f.enemyKind==='siren';
    for(let i=0;i<3;i++){
      const q=u*1.5-i*.25;
      if(q<0||q>1)continue;
      const w=6+23*q;
      circle(c,dx*15,dy*7-18,w,song?w*.72:w*.45,tone,2.1-q*1.5);
      if(song)bead(c,dx*15+w*Math.cos(q*tau),dy*7-18+w*.72*Math.sin(q*tau),2,foam);
    }
  }else if(slash){
    for(const side of [-1,1]){
      const pts=[];
      for(let j=0;j<10;j++){
        const a=angle+side*(1.24-j*.106-u*.95);
        pts.push({x:27*(Math.cos(a)-Math.sin(a)),y:14*(Math.cos(a)+Math.sin(a))-7-(1-j/10)**2*16});
      }
      path(c,pts,tone,4*(1-u)+.4);path(c,pts,'#ffeacd',1.1);
    }
  }
  c.globalCompositeOperation='lighter';
  for(let j=0;j<n;j++){
    const a=j*2.4+f.id,d=radius*(.49+(j*7%11)*.064)*Math.sqrt(u);
    const x=d*Math.cos(a)+(pool||boss?0:dx*14),y=d*Math.sin(a)*.53-crest*(7+j%5*4)+(pool||boss?0:dy*7-14);
    c.fillStyle=j%3?foam:tone;
    c.fillRect(Math.round(x),Math.round(y),1+(j%2),1+Math.round(crest*(1+j%3)));
    if(j%4===0&&u<.7)c.fillRect(Math.round(x-3*Math.cos(a)),Math.round(y+4),1,2);
    if(j%5===1)bead(c,x,y,2,'#ffe9f5');
  }
  c.restore();return true;
}
