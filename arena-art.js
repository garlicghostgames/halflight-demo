// The ritual, collision ring and boss all use the same host clock. An arriving
// guest sees the current frame of the summons without restarting the sequence.
import {ISO_TILE_X,ISO_TILE_Y} from './isometric-movement.js?build=portfolio-demo-shoreline-127';
import {densityFor,reducedEffects} from './particle-light.js?build=portfolio-demo-shoreline-127';

const tau=Math.PI*2,{sin,cos,round}=Math;
const themes={
  temple:{dark:'#25192e',body:'#583344',rim:'#9b6560',shine:'#dda675',fire:'#c95af7',spark:'#f4c1ff'},
  salt:  {dark:'#102841',body:'#265776',rim:'#7098aa',shine:'#fff2ca',fire:'#3de2ec',spark:'#ccfff8'},
  ash:   {dark:'#210f20',body:'#492639',rim:'#874141',shine:'#ffc876',fire:'#ff5525',spark:'#ffeb9a'}
};
const clamp=x=>Math.min(1,Math.max(0,x));
function ease(a,b,u){const t=clamp((u-a)/(b-a));return t*t*(3-2*t);}
function dot(c,col,x,y,w=1,h=1){c.fillStyle=col;c.fillRect(round(x),round(y),w,h);}
function line(c,col,width,...points){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.stroke();
}
function halo(c,col,x,y,r){
  const light=c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,col+'c0');light.addColorStop(.35,col+'50');light.addColorStop(1,col+'00');
  c.fillStyle=light;c.fillRect(x-r,y-r,2*r,2*r);
}
function oval(c,col,weight,x,y,rx,ry,from=0,to=tau){
  c.beginPath();c.ellipse(x,y,rx,ry,0,from,to);
  if(weight){c.strokeStyle=col;c.lineWidth=weight;c.stroke();}
  else{c.fillStyle=col;c.fill();}
}

// Native-pixel tapered bands. Build each variant once, then use a small
// cropped blit to grow it out of the ground as the seal closes.
function tooth(c,x,y,dx,h,r,t,curve=0){
  for(let j=0;j<h;j++){
    const u=j/h,w=round((1-u)*r),a=round(x+u*dx+curve*sin(u*Math.PI));
    dot(c,t.dark,a-w-1,y-j,2*w+3);
    dot(c,t.body,a-w,y-j,2*w+1);
    dot(c,t.rim,a-w,y-j,1+Math.floor(w*.45));
    if(j%7<5||j>h-4)dot(c,t.shine,a-w,y-j);
    if(w>2)dot(c,t.dark,a+w-1,y-j);
  }
}

// Floor attacks use four native-pixel variants per pattern. Each spire is
// drawn from the tip down, so its silhouette stays crisp as it breaks ground.
const eruptions=new Map();
function thorns(c,type,h,s){
  const bark={dark:'#200f25',body:'#57182d',rim:'#ba3954',shine:'#ffb477'};
  const thistle={dark:'#390d30',body:'#bc264f',rim:'#ff6764',shine:'#ffe8a2'};
  const curve=type===4?10:s-3;
  if(type===1){
    // A closed carnivorous bud with a white-hot core.
    tooth(c,0,0,0,h,6,bark,4);
    for(let i=-2;i<=2;i++)tooth(c,i*3,-h+15,i*4,20-Math.abs(i)*5,5,thistle,-i*2);
    halo(c,'#ff6f13',0,7-h,12);dot(c,'#fffaa7',-1,3-h,3,7);
  }else if(type===2){
    for(const a of [-1,1]){
      tooth(c,a*6,0,-a*2,h,5,bark,a*9);
      tooth(c,a*11,-h*.4,a*6,h*.35,3,thistle,-a*3);
    }
  }else{
    tooth(c,0,0,6,h,8,bark,-curve);
    if(type===4)tooth(c,-6,0,0,h-6,5,thistle,curve);
    for(let j=1;j<=(type===3?5:2);j++){
      const dir=j%2?1:-1,level=j/(type===3?7:4);
      tooth(c,round(6*level-curve*sin(level*Math.PI)),-h*level,dir*(8+s),10,3,thistle,dir*3);
    }
    tooth(c,4,-h+9,3,10,2,thistle);
  }
  for(let j=-1;j<=1;j+=2)tooth(c,j*6,0,j*11,8+s,4,bark,-j*3);
}
function undertow(c,type,h,s){
  const bone={dark:'#291835',body:'#7b697b',rim:'#f2bd8f',shine:'#fff9d5'};
  const sea={dark:'#231e50',body:'#344c9a',rim:'#789de7',shine:'#e5efff'};
  if(type===0){
    tooth(c,-5,0,10,h,4,bone);
    tooth(c,1,-h+12,5,14,6,bone);
    line(c,'#ffefd8',2,-3,14-h,5,3-h,10,14-h);
    line(c,'#fff1c5',2,-5,1,1,-h+9);
  }else if(type===1||type===4){
    for(const sign of (type===1?[1]:[-1,1])){
      const r=type===1?9:5,k=type===1?1:.67;
      for(let j=0;j<h;j++){
        const u=j/h,w=1+round(r*(1-u)),x=round(sign*(9*k*sin(6*u+s*.4)+(type===4?7:0)));
        dot(c,'#211132',x-w-1,-j,2*w+3);dot(c,'#59346f',x-w,-j,2*w+1);
        dot(c,'#af75c8',x-w,-j,w);dot(c,'#eabab8',x-w,-j,1);
        if(j%5<2)dot(c,'#ffc1c1',x+w-2,-j,3);
      }
    }
  }else if(type===3){
    for(let a=-1;a<=1;a++)tooth(c,a*6,0,a*6,h-11*Math.abs(a),a?4:6,bone,-4);
  }
  const wave=type===2?h:11+s;
  for(let j=-2;j<=2;j++){
    const tip=round(wave*(1-.14*Math.abs(j))+(j+s+2)%3);
    tooth(c,j*6,2,5,tip,6,sea,type===2?-8:-3);
    dot(c,'#a7d7ff',j*6,3-tip,6,3);dot(c,'#fff4e6',j*6+3,-tip,6,3);
  }
}
function magma(c,type,h,s){
  const metal={dark:'#260e20',body:'#541b2c',rim:'#dd4525',shine:'#ffdc85'};
  const fire={dark:'#c32717',body:'#ff5e12',rim:'#ffb623',shine:'#fff9a8'};
  if(type===0||type===3){
    const n=type===0?1:2;
    for(let j=-n;j<=n;j++)tooth(c,5*j,0,4*j,h-Math.abs(j)*9,6,metal,-1);
    line(c,'#ffb023',2,-2,0,2,9-h/2,-2,4-h/2,1,6-h);
  }else if(type===1){
    halo(c,'#ff9209',0,6-h,18);
    for(let i=-9;i<=9;i++){
      const w=round(Math.sqrt(81-i*i)),y=6-h+i;
      dot(c,'#7c201b',-w-1,y,w*2+3);dot(c,'#ff7019',-w,y,w*2+1);
      dot(c,'#ffe75d',-w,y,1+w);dot(c,'#fff9ae',-w,y,2);
      if(i%3===0)dot(c,'#913322',w-4,y,4);
    }
  }else if(type===4){
    tooth(c,0,0,0,h-2,10,metal);
    for(let i=0;i<13;i++){
      const w=18-Math.floor(i*i/15);
      dot(c,'#310e20',-w,i-h,w*2+1);dot(c,i<4?'#ffb737':'#ae341c',-w+2,i-h,w*2-3);
      dot(c,'#ffc155',-w+2,i-h,2);
    }
    dot(c,'#ffe069',-2,4-h,4,6);
  }
  for(let i=-2;i<=2;i++){
    const height=type===2||type===1?h-8*Math.abs(i)-(type===1?5:0):8+s+(i*i)%3*3;
    tooth(c,6*i,1,i*2,height,5,fire,sin(i+s)*5);
    tooth(c,6*i,1,2,Math.max(3,height*.55),3,{...fire,dark:fire.rim,body:fire.shine},-3);
  }
}
function eruptionArt(zone,type){
  const key=zone+type;
  if(eruptions.has(key))return eruptions.get(key);
  const image=document.createElement('canvas');image.width=4*56;image.height=80;
  const c=image.getContext('2d');
  for(let s=0;s<4;s++){
    const h=31+s*4;
    c.save();c.translate(s*56+28,48);if(s&1)c.scale(-1,1);
    if(zone==='temple')thorns(c,type,h,s);
    else if(zone==='salt')undertow(c,type,h,s);
    else magma(c,type,h,s);
    c.translate(0,20);
    halo(c,'#ff590f',0,0,12);
    oval(c,'#490b23',0,0,0,14,4);
    if(zone==='salt'){
      oval(c,'#351236',0,0,0,17,5);
      oval(c,'#a49afa',2,0,0,17,5,.4+s,5+s);
      oval(c,'#fff3da',1,0,0,22,7,2+s,5.8+s);
      for(let i=0;i<4;i++)dot(c,'#fff3da',-15+i*8,-3+round(2*cos(i*3+s)),3,1);
    }else if(zone==='temple'){
      for(const sign of [-1,1]){
        const root=[0,1,sign*11,sign*4,sign*17,-3,sign*22,-1];
        line(c,'#310d29',5,...root);line(c,'#f27768',2,...root);
        line(c,'#ffbd86',1,sign*12,sign*4,sign*8,-6);
      }
    }else{
      const fault=[-24,3,-12,-2,2,1,8,-2-s,22,-3];
      line(c,'#61112a',5,...fault);line(c,'#ff8b27',3,...fault);line(c,'#fff3be',1,...fault);
    }
    c.restore();
  }
  eruptions.set(key,image);
  return image;
}

export function drawFloorAttack(c,zone,type,origin,points,time,progress,age,fade,density){
  const art=eruptionArt(zone,type),windup=age<0;
  const spark=zone==='salt'?'#faf2ff':'#ffbb7d';
  const detail=densityFor(density),w=c.canvas.width,h=c.canvas.height;
  const motion=!reducedEffects();
  for(const pt of points){
    const x=origin.x+round(pt.x),y=origin.y+round(pt.y),s=pt.seed;
    if(x<-28||x>w+28||y<-14||y>h+50)continue;
    const variant=s%4,src=variant*56,local=age-pt.delay;
    const pulse=motion?sin(time*8+s)*.5+.5:.5;
    const rising=.14+.20*progress+.12*pulse;
    const reach=windup?rising:(.46+.54*ease(0,.13,local))*(1-ease(.21,.67,local));
    const full=36+variant*4,height=round(full*reach),scale=.62+.38*((s>>>8)%19)/18;
    const half=round(28*scale),size=round(height*scale);
    c.globalAlpha=fade*(windup?.28+.32*progress:.83);
    c.drawImage(art,src,56,56,24,x-28,y-12,56,24);
    c.globalAlpha=fade*(windup?.18+.39*progress:.98);
    if(height)c.drawImage(art,src,48-full,56,height,x-half,y-size,half*2,size);
    if(!motion||detail<.35)continue;
    c.globalAlpha=fade;
    const count=windup?1:detail>.6?4:2;
    for(let j=0;j<count;j++){
      const u=windup?(time*1.4+s*.31)%1:(local-.044*j)*1.95;
      if(u<0||u>1)continue;
      const px=x+sin(s+j*3.7)*(windup?11:26*u),py=y-(windup?u*23:sin(u*Math.PI)*(31+5*j));
      dot(c,j%2?'#ff912b':spark,px,py,2,j%2?2:3);
    }
  }
}
function root(c,s,h,t){
  tooth(c,-9,0,-12,12+s%4,5,t,3);
  tooth(c,7,0,11,13,5,t,-4);
  tooth(c,-3,1,8,h,7,t,-4);
  tooth(c,4,0,-5,h-3,4,t,5);
  tooth(c,-5,-7,-10,Math.floor(h*.54),3,t,3);
  tooth(c,5,-10,10,Math.floor(h*.45),3,t,-2);
  for(let i=0;i<12;i++){
    const x=(i%2?1:-1)*(4+(i*11+s)%14),y=-(i*9+s)%12;
    dot(c,'#152636',x-2,y-1,5,3);dot(c,'#386450',x-1,y-2,3,3);dot(c,'#9caf6f',x-1,y-2,2);
  }
  for(let i=0;i<5;i++){
    const x=round(4*sin(s+i*3.1)),y=-h*.51-i*2;
    dot(c,t.fire,x,y,2,3);dot(c,t.spark,x,y);
  }
}
function reef(c,s,h,t){
  // Ivory ribs, dark kelp and a vein of bioluminescence in the surf.
  const bone={dark:'#122035',body:'#997e79',rim:'#dfc9aa',shine:'#fff6df'};
  for(const sign of [-1,1]){
    tooth(c,sign*6,1,-sign*3,h-2,4,bone,sign*7);
    tooth(c,sign*9,0,sign*5,Math.floor(h*.64),3,bone,sign*3);
  }
  for(let j=0;j<5;j++){
    const a=j*6-13,b=-2-(j*7+s)%6;
    tooth(c,a,0,3,5-b,5,t,-2);dot(c,t.fire,a-2,b,4,2);dot(c,t.spark,a,b-1,3,1);
  }
  for(let i=0;i<3;i++)for(let j=0;j<9;j++){
    const x=-19+4*j,y=round(sin((i*4+j+s)*.9)*2-i*2);
    dot(c,'#197e94',x,y,5,3);dot(c,i===1?t.fire:t.spark,x+1,y,3);
  }
}
function furnace(c,s,h,t){
  for(const sign of [-1,1]){
    tooth(c,sign*10,1,sign*7,11+s%6,6,t);
    tooth(c,sign*5,0,sign*3,h-4,4,t);
  }
  dot(c,t.dark,-5,-h+7,11,h-5);dot(c,t.rim,-4,-h+7,2,h-6);
  dot(c,t.body,-2,-h+7,6,h-6);
  for(const y of [-5,9-h]){
    dot(c,'#190f1e',-8,y-1,17,5);dot(c,'#895047',-7,y,15,3);dot(c,'#f7a158',-7,y,8);
    for(const x of [-5,4])dot(c,t.shine,x,y+1,2);
  }
  for(let i=0;i<8;i++){
    const x=i*5-19,y=round(sin(s+i)*2)-2;
    dot(c,t.fire,x,y,5,2);dot(c,t.spark,x+1,y,2);
  }
  dot(c,t.fire,-1,13-h,3,h-20);dot(c,t.shine,0,14-h,1,h-22);
}
// One strip shared by every brazier. Stagger its frames so a firestorm
// does not cost one gradient and dozens of strokes per gate post.
let flames;
function fireStrip(t){
  if(flames)return flames;
  flames=document.createElement('canvas');flames.width=32*12;flames.height=32;
  const c=flames.getContext('2d');
  for(let i=0;i<12;i++){
    const a=i*tau/12,x=i*32+16;
    halo(c,t.fire,x,20,14);
    for(let k=-1;k<2;k++){
      const h=round((k?10:17)+4*sin(a+k*2));
      for(let j=0;j<h;j++){
        const p=j/h,dx=round(x+k*5+sin(a+p*6+k*4)*p*4),w=round((1-p)*(k?2:4));
        dot(c,p>.6?t.fire:'#ff8730',dx-w,25-j,w*2+1);
        if(p<.67)dot(c,p<.2?'#ffffd7':t.spark,dx-(w>>1),25-j,w+1);
      }
    }
  }
  return flames;
}
const ornaments=new Map();
function ornament(zone,s){
  const key=zone+s;
  if(ornaments.has(key))return ornaments.get(key);
  const image=document.createElement('canvas');image.width=60;image.height=66;
  const c=image.getContext('2d'),t=themes[zone],h=s===0?49:24+(s*13)%21;
  c.translate(30,59);
  oval(c,'#09081bc9',0,0,0,19,5);
  if(s%2)c.scale(-1,1);
  if(zone==='temple')root(c,s,h,t);
  else if(zone==='salt')reef(c,s,h,t);
  else furnace(c,s,h,t);
  halo(c,t.fire,0,-h*.53,14);
  if(!s){
    const y=-h+1;
    halo(c,t.fire,0,y,12);
    for(let i=-5;i<=5;i++){
      const w=round((5-Math.abs(i))*.68);
      dot(c,t.dark,-w-1,y+i,2*w+3);dot(c,t.fire,-w,y+i,2*w+1);
      if(Math.abs(i)<4)dot(c,t.spark,-1,y+i,2);
    }
  }
  const entry={image,h};ornaments.set(key,entry);return entry;
}

// Each slot is a separate load-screen job, so the existing time budget
// can yield to multiplayer messages between expensive canvas work.
export function prewarmArena(zone,slot){
  if(!themes[zone])return;
  eruptionArt(zone,slot);
  ornament(zone,slot*2);
  ornament(zone,slot*2+1);
  {}
}

export function drawArenaBorder(c,arena,time,screen,density=1){
  const t=themes[arena.zone];if(!t||arena.r<=0)return;
  const p=screen(arena.x,arena.y),rx=arena.r*ISO_TILE_X*Math.SQRT2,ry=arena.r*ISO_TILE_Y*Math.SQRT2;
  const u=clamp((time-arena.start)/(arena.end-arena.start));
  const w=c.canvas.hfWidth??c.canvas.width,h=c.canvas.hfHeight??c.canvas.height;
  if(p.x+rx<-32||p.x-rx>w+32||p.y+ry<-10||p.y-ry>h+74)return;
  const detail=densityFor(density),start=-Math.PI/2,arc=Math.PI*ease(.39,.87,u);
  c.save();c.globalAlpha=.72;
  oval(c,t.dark,15,p.x,p.y,rx,ry);
  oval(c,t.fire+'7a',2,p.x,p.y,rx-4,ry-2);
  if(u>.34&&u<.75){
    const v=ease(.34,.75,u);
    c.globalAlpha=.74*sin(Math.PI*v);
    oval(c,t.spark,1.4,p.x,p.y,rx*v,ry*v);
    oval(c,t.fire+'90',6,p.x,p.y,rx*v,ry*v);
  }
  if(arc<=0){c.restore();return;}
  c.globalAlpha=.94;
  oval(c,t.body,10,p.x,p.y,rx,ry,start-arc,start+arc);
  oval(c,t.fire,2,p.x,p.y,rx-6,ry-3,start-arc,start+arc);
  const n=Math.ceil(tau*rx/144)*6;
  // Draw from the far edge to the near edge, in two converging sweeps.
  for(let i=0;i<=n/2;i++)for(const side of [-1,1]){
    if(side<0&&(i===0||i===n/2))continue;
    const step=i*2/n,grow=ease(.38+.43*step,.53+.43*step,u);
    if(!grow)continue;
    const a=start+side*i*tau/n,x=p.x+round(cos(a)*rx),y=p.y+round(sin(a)*ry);
    if(x<-31||x>w+31||y<-8||y>h+74)continue;
    const ix=i*side+n,s=ix%6===0?0:1+((ix*317^ix*ix*191)>>>4)%9;
    const piece=ornament(arena.zone,s),height=Math.ceil(piece.h*grow)+12;
    c.globalAlpha=1;
    c.drawImage(piece.image,0,59-piece.h-7,60,height,x-30,y-height+5,60,height);
    const pulse=sin(time*3-ix*.66);
    if((s===0||grow<1)&&detail>.28){
      c.globalAlpha=grow<1?.9:.35+.2*pulse;
      halo(c,t.fire,x,y-piece.h*grow,18);
    }
    {}
    const count=detail<.38?1:grow<1?6:3;
    for(let j=0;j<count;j++){
      const k=(time*(.35+.11*j)+ix*.731+j*.38)%1;
      const fx=x+sin(ix*11+j*2+k*5)*(6+j*2),fy=y-(piece.h*grow+16)*k;
      c.globalAlpha=sin(Math.PI*k)*.9;
      dot(c,j%2?t.fire:t.spark,fx,fy,1+j%2,1);
    }
  }
  c.restore();
}

// Keep the ordinary boss renderer as the single source for the character's
// animation. Only the ritual around it and the physical entrance differ.
export function drawArenaArrival(c,ent,p,u,time,density,drawSprite){
  const zone=ent.zone,t=themes[zone],ash=zone==='ash',salt=zone==='salt';
  const open=ease(0,.25,u),fade=1-ease(.70,1,u),detail=densityFor(density);
  const emerge=ease(.14,.65,u),drop=clamp((u-.16)/.4);
  const reduced=reducedEffects();
  c.save();c.translate(p.x,p.y);
  c.globalAlpha=open*fade;
  halo(c,t.fire,0,-32,100);
  oval(c,'#090b1cda',0,0,0,78*open,38*open);
  for(let i=0;i<3;i++){
    const a=.5*i+time*(i===1?-1:1),r=(75-8*i)*open;
    oval(c,i===1?t.spark:t.fire,1.6,0,0,r,r*.49,a,a+5.65);
  }
  // The broken radial lines are roots, foam crests or molten fissures.
  for(let i=0;i<18;i++){
    const a=tau*i/18+time*.35,dx=cos(a),dy=sin(a)*.49,r=(48+(i*7)%22)*open;
    const x=r*dx,y=r*dy;
    dot(c,t.spark,x,y,3,2);
    if(i%3||detail<.4)continue;
    line(c,t.fire,2,x,y,x*.76-5*dy,y*.76+4*dx,x*.57+4*dy,y*.57-2*dx,x*.24,y*.24);
    if(ash){
      for(let k=0;k<10;k++){
        const py=y-k*11+round(5*sin(4*u+k*.21));
        oval(c,'#56212a',3,x,py,k%2?1:4,6);
        line(c,t.shine,1,x-2,py-5,x-3,py-1);
      }
    }else if(!salt){
      tooth(c,round(x),round(y),round(-dx*29),round((28+19*(i%2))*open),5,t,dx*10);
    }
  }
  if(salt)for(let j=0;j<3;j++){
    const v=(j/3+u*2.2)%1;
    c.globalAlpha=sin(v*Math.PI)*fade;
    oval(c,t.spark,2,0,0,85*v,40*v,time+j,time+j+4.5);
  }
  if(u>.12){
    const lift=ash?-178*(1-drop*drop):salt?114*(1-emerge)-10*sin(emerge*Math.PI):108*(1-emerge);
    c.save();
    if(!ash){c.beginPath();c.rect(-134,-214,268,222);c.clip();}
    c.globalAlpha=ease(.12,.30,u);
    drawSprite(0,reduced?0:round(lift));
    c.restore();
  }
  const burst=clamp((u-(ash?.55:.50))/.38);
  if(burst>0&&burst<1){
    c.globalAlpha=.88*(1-burst);
    const radius=20+109*Math.sqrt(burst);
    oval(c,t.fire,5,0,0,radius,radius*.46);
    oval(c,t.spark,1.6,0,0,radius+3,radius*.46+1);
    halo(c,t.spark,0,-6,92*(1-burst));
  }
  for(let i=0;i<Math.floor(66*detail);i++){
    const k=(i*.618+u*1.77)%1,a=i*2.4+time*1.3,r=(32+i%46)*(1-k*.48);
    const x=r*cos(a),y=r*sin(a)*.47-(salt?75*4*k*(1-k):102*k);
    c.globalAlpha=sin(k*Math.PI)*open*fade;
    dot(c,i%3?t.fire:t.spark,x,y,i%3?2:3,ash?4:2);
    if(i%4===0)dot(c,t.spark,x+1,y-2,1,5);
  }
  c.restore();
}
