// The expansion uses a single offline atlas for the blades, glyphs, glows and
// fragments. All timing comes from replicated simulation time, never local RNG.
import {ISO_HORIZONTAL_PIXELS as TILE,ISO_TILE_X,ISO_TILE_Y} from './isometric-movement.js?build=portfolio-demo-inventory-128';
const sheet=typeof Image==='function'?new Image():null;
if(sheet)sheet.src='./ue-card-combat.png';
const tau=2*Math.PI,skew=ISO_TILE_Y/ISO_TILE_X;
const colors=['#bd92ff','#99f4ff','#ffa64d','#ff7048','#ffdf78','#8facff','#ef80ff'];
const ids=new Map(['gravity-well','mirror-guard','seismic-rupture','echo-fuse','judgment','phantom-arsenal','riftstep'].map((x,i)=>[x,i]));
const clamp=x=>Math.max(0,Math.min(1,x));
const heading=(d=0)=>Math.atan2(skew*(Math.sin(d)+Math.cos(d)),Math.cos(d)-Math.sin(d));
function stamp(c,i,x,y,w,h=w,rot=0,alpha=1){
 if(w<=0||h<=0||alpha<=0)return;
 c.save();c.translate(x,y);if(rot)c.rotate(rot);c.globalAlpha*=alpha;
 c.drawImage(sheet,(i&7)*96,(i>>3)*96,96,96,-w/2,-h/2,w,h);c.restore();
}
function glow(c,i,x,y,w,h,a){
 const mode=c.globalCompositeOperation;
 c.globalCompositeOperation='lighter';stamp(c,i,x,y,w,h,0,a);c.globalCompositeOperation=mode;
}
function star(c,x,y,len,rot=0,a=1){
 stamp(c,7,x,y,len*.68,len,rot,a);
}
function band(c,x,y,r,color,width=1,start=0,len=tau){
 if(r<1)return;
 c.beginPath();c.ellipse(x,y,r,r*skew,0,start,start+len);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function ray(c,x,y,x2,y2,color,size){
 c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineWidth=size;c.strokeStyle=color;c.stroke();
}
// The same world-space seed sequence survives quality transitions. Lower motion
// retains direction, readable radii and charge counts without decorative trails.
function sparks(c,i,x,y,r,u,density,n,drop=0){
 if(density<=.25||u<=0||u>=1)return;
 const alpha=c.globalAlpha;c.globalAlpha*=Math.sin(Math.PI*u)**.6;
 for(let j=0;j<n*density;j++){
  const a=j*2.39996+i,dist=r*(.45+.55*((13*j)%17)/17)*Math.sqrt(u);
  const px=Math.round(x+Math.cos(a)*dist),py=Math.round(y+Math.sin(a)*dist*.67-drop*4*u*(1-u)*(j%5+2)/6);
  c.fillStyle=j%3===0?'#fff9d9':colors[i];
  if(j%7===0)star(c,px,py,9+3*(j%3),a);
  else c.fillRect(px,py,1+(j%2),2+(j%3));
 }
 c.globalAlpha=alpha;
}
function whirl(c,x,y,r,t,density){
 c.save();c.translate(x,y);c.scale(1,skew);c.rotate(t);
 stamp(c,16,0,0,r*2,r*2,0,.53);
 if(density>.45)stamp(c,16,0,0,r*1.4,r*1.4,t*.6,.47);
 c.restore();
}
function gravity(c,x,y,r,u,t,density){
 const inhale=clamp((1-u)*5),open=clamp(u*8),turn=t*(density>.25?2.6:.38);
 const size=r*open*(.32+inhale*.68);
 band(c,x,y,r,'#ad82ff99',1);
 glow(c,0,x,y,size*2,size*1.2,.33);
 whirl(c,x,y,size,turn,density);
 if(density>.25)for(let i=0;i<24*density;i++){
  const z=(t*1.34+i*.091)%1,a=i*2.39996+z*2.85;
  const d=size*(1-z*.84),xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d*skew;
  if(i%4===0)star(c,xx,yy,10,i);
  else{c.fillStyle=i%3?'#e8d6ff':'#988eff';c.fillRect(Math.round(xx),Math.round(yy),2,2)}
 }
 const lift=9+3*(1-inhale);
 stamp(c,16,x,y-lift,49*open,49*open,-turn*1.8);
 c.fillStyle='#0d0426';c.beginPath();c.arc(x,y-lift,8*open,0,tau);c.fill();
 band(c,x,y-lift,15*open,'#efdeff',1.5,turn,4.2);
}
function guard(c,x,y,r,t,charges,density){
 const a=t*(density>.25?2.2:.35),count=Math.max(1,Math.min(10,charges||1));
 band(c,x,y,r,'#91ecff66');
 for(let i=0;i<3;i++)band(c,x,y,r,'#aaf4ff',1.5,a+i*tau/3,1.05);
 for(let i=0;i<count;i++){
  const ang=a+i*tau/count,px=x+Math.cos(ang)*r,py=y+Math.sin(ang)*r*skew-19;
  const size=(count>4?26:34)+Math.sin(ang)*3;
  const alpha=c.globalAlpha;c.globalAlpha*=.84+.16*Math.sin(ang);
  glow(c,1,px,py,size*1.44,size*1.62,.48);
  stamp(c,12,px,py,size*(1.08+Math.sin(ang)*.19),size,-Math.cos(ang)*.14);
  if(density>.25)star(c,px-4,py+Math.sin(a*3)*size*.28,8+3*Math.cos(a*4));
  c.globalAlpha=alpha;
 }
}
function fault(c,x,y,tip,u,density){
 const dx=tip.x-x,dy=tip.y-y,len=Math.max(1,Math.hypot(dx,dy));
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
 const n=Math.min(28,Math.max(4,Math.ceil(len/7))),limit=Math.min(n,Math.floor(n*(u+.12)*1.24));
 c.beginPath();c.moveTo(0,0);
 for(let j=1;j<=limit;j++){
  const px=j*len/n,py=j<n?Math.sin(j*23.7)*4:0;
  c.lineTo(px,py);
  if(j%3===0&&density>.25){c.lineTo(px+3,py*3);c.lineTo(px+8,py*3.5);c.moveTo(px,py)}
 }
 c.strokeStyle='#200f20';c.lineWidth=6;c.stroke();c.strokeStyle='#eb5317';c.lineWidth=3;c.stroke();
 c.strokeStyle='#ffef9e';c.lineWidth=1;c.stroke();
 c.restore();
}
function fuse(c,x,y,r,u,density){
 const beat=1+.1*Math.sin(u*(12+u*16)),rad=34*beat+8*u;
 band(c,x,y,r,'#ff6a4890');band(c,x,y,r,'#ffc783',2,-Math.PI/2,tau*(1-u));
 band(c,x,y,r*(1-u),'#ff7e64b0',1);
 glow(c,3,x,y-9,rad*2.2,rad*1.9,.4+.5*u);
 stamp(c,14,x,y-10,rad,rad,.11*Math.sin(u*30));
 const wick=x+12*(1-u);
 ray(c,x,y-10-rad*.38,wick,y-10-rad*.5,'#ffdd84',2);
 star(c,wick,y-10-rad*.5,11+u*10,u*10);
 if(density>.25)sparks(c,2,wick,y-10-rad*.5,12,u*3%1,density,8,8);
}
function verdict(c,x,y,t,charges,density){
 const yy=y-51-(density>.25?Math.cos(t*4)*2:0);
 glow(c,4,x,yy,47,40,.2+.12*charges);
 stamp(c,15,x,yy,25+3*charges,25+3*charges);
 for(let i=-1;i<=1;i++){
  const lit=i+1<charges;
  c.fillStyle=lit?'#fff6ac':'#403140';
  c.fillRect(x+7*i-2,yy+15,4,4);
  if(lit)star(c,x+7*i,yy+17,8);
 }
}
function weapon(c,x,y,t,a,density){
 const kind=(a.charges??0)&3,angle=heading(a.direction);
 const yy=y-28+Math.sin(t*4+kind)*3;
 glow(c,5,x,yy,56,49,.65);
 stamp(c,8+kind,x,yy,39,39,angle+.15*Math.sin(t*3));
 if(density>.25)star(c,x+15*Math.cos(angle),yy+15*Math.sin(angle),10+6*Math.sin(t*9+kind));
}
function mark(c,x,y,r,u,density){
 glow(c,6,x,y-22,61,54,.37);
 stamp(c,22,x,y-22,30+4*u,27*(1-u*.72),0,.94);
 const dist=(1-u)*r+11;
 for(let j=0;j<2;j++){
  const s=j?1:-1;
  band(c,x,y,dist,'#f199ff',1.5,j*Math.PI+u,1.8);
  if(density>.25)stamp(c,23,x+dist*s,y-20+s*6,7,18,.57,.8);
 }
}
export function drawExpansionActor(c,a,screen,time,density){
 const i=ids.get(a.cardId);
 if(i===undefined||!sheet?.naturalWidth)return false;
 const p=screen(a.x,a.y),x=p.x,y=p.y,r=TILE*(a.r??1);
 const start=a.start??time,t=Math.max(0,time-start),u=clamp(t/Math.max(.001,(a.until??time+.1)-start));
 c.save();c.shadowBlur=0;
 switch(i){
  case 0:gravity(c,x,y,r,u,t,density);break;
  case 1:guard(c,x,y,r,t,a.charges,density);break;
  case 2:fault(c,x,y,screen(a.tx??a.x,a.ty??a.y),u,density);break;
  case 3:fuse(c,x,y,r,u,density);break;
  case 4:verdict(c,x,y,time,a.charges??1,density);break;
  case 5:weapon(c,x,y,time,a,density);break;
  case 6:mark(c,x,y,r,u,density);break;
 }
 c.restore();return true;
}


// Short-lived effects use the shared cardAbility age window. The first frames
// carry the actual hit, the remaining frames leave only settling fragments.
function implode(c,x,y,r,u,density){
 const f=(1-u)**2;
 glow(c,0,x,y-8,r*1.9*f+36,r*f+35,.93);
 whirl(c,x,y,r*f,u*6,density);
 band(c,x,y,r*(1-f),'#e4c6ff',1+f*1.5);
 star(c,x,y-8,79*f,.18);
 stamp(c,7,x,y-8,r*1.6*f,16,0,.9);
 sparks(c,0,x,y-8,r,u,density,23,19);
}
function shatter(c,x,y,angle,u,density){
 const faded=1-u;
 glow(c,1,x,y-16,68,54,.8*faded);
 stamp(c,12,x,y-16,52*faded,52*faded,-.2,Math.max(0,1-u*3));
 for(let j=0;j<3+7*density;j++){
  const a=angle+j*2.39996,d=Math.sqrt(u)*(22+4*(j%5));
  stamp(c,23,x+Math.cos(a)*d,y-16+Math.sin(a)*d*.7+u*(u-.4)*31,8*faded,15*faded,a+u*3);
 }
 star(c,x,y-16,64*faded,angle);
 sparks(c,1,x,y-16,54,u,density,16);
}
function erupt(c,x,y,r,u,density){
 glow(c,2,x,y,r*2.3,r*1.45,.74);
 band(c,x,y,r*Math.sqrt(u),'#ffc37d',1.4);
 for(let j=-1;j<=1;j++){
  const z=clamp((u-.05*Math.abs(j))*1.1),h=(j?32:51)*clamp(z*6)*(1-z**2);
  const px=x+j*r*.39;
  stamp(c,13,px,y-h*.36,h*.63,h,j*.4,.94);
  if(density>.25)stamp(c,18+(Math.floor(z*8)&3),px,y,19*(1-z),10,0,.76);
 }
 sparks(c,2,x,y,r*1.33,u,density,12,36);
}
function detonate(c,x,y,r,u,density){
 const z=Math.sqrt(u),frame=18+(Math.floor(u*12)&3);
 glow(c,3,x,y-10,r*2.6,r*1.92,.9);
 band(c,x,y,z*r,'#ff9965',3);
 band(c,x,y,z*r*.91,'#fff8ad',1);
 for(let j=0;j<3+6*density;j++){
  const a=j*2.39996,span=r*(1-u)*(.54+.47*(j%2)),dist=r*z*(j%3+2)*.2;
  stamp(c,frame,x+Math.cos(a)*dist,y+Math.sin(a)*dist*skew-18*z,span,span*(1+.3*(j%2)),a*.13,.9);
 }
 stamp(c,frame,x,y-12,r*(1-u),r*(1-u)*1.3);
 star(c,x,y-14,65*(1-u)**2,.16);
 sparks(c,3,x,y-14,r*1.16,u,density,29,35);
}
// Draw depth-aware beams from the authoritative endpoints. Their central line
// and edge wisps scale with the combat width even at oblique angles.
function sentence(c,p,origin,r,u,density){
 const dx=p.x-origin.x,dy=p.y-origin.y,len=Math.hypot(dx,dy);
 const angle=Math.atan2(dy,dx),f=(1-u)**2;
 const width=Math.max(2,r*Math.hypot(Math.sin(angle),skew*Math.cos(angle)));
 c.save();c.translate(origin.x,origin.y-16);c.rotate(angle);
 ray(c,0,0,len,0,'#ff962e54',width*3.7*f+.5);
 ray(c,0,0,len,0,'#ffbe3dad',width*2*f+.5);
 ray(c,0,0,len,0,'#fffdee',width*1.08*f+1);
 for(let j=-1;j<=1;j+=2){
  const off=width*(1+u)*j;
  ray(c,0,off*.4,len,off,'#fff3a6',1);
  if(density>.25)for(let k=0;k<3;k++){
   const x=len*((u*2.2+.32*k+.06*j)%1);
   star(c,x,off,10+12*f);
  }
 }
 c.restore();
 glow(c,4,origin.x,origin.y-16,61,61,.84);
 stamp(c,15,origin.x,origin.y-18,39,39,0,.98);
 glow(c,4,p.x,p.y-16,85,85,.87);
 star(c,p.x,p.y-16,77*f,angle);
 sparks(c,4,p.x,p.y-16,53,u,density,19);
}
function strike(c,p,origin,kind,u,density){
 const dx=p.x-origin.x,dy=p.y-origin.y+12;
 const angle=Math.atan2(dy,dx),len=Math.hypot(dx,dy),z=1-(1-clamp(u*5))**3;
 // A tapered weapon wake ends at the blade rather than jumping past it.
 c.save();c.translate(origin.x,origin.y-28);c.rotate(angle);
 const lead=z*len,trail=Math.max(0,(z-1+u)*len);
 c.beginPath();c.moveTo(trail,0);c.quadraticCurveTo((lead+trail)*.5,-10,lead,-6);
 c.lineTo(lead,6);c.closePath();c.fillStyle='#859aff6e';c.fill();
 ray(c,trail,0,lead,0,'#d2faff',1.3);
 glow(c,5,lead,0,68,56,.72);
 // The arsenal casts a translucent spectral double of the orbiting weapon.
 stamp(c,8+kind,lead,0,45,45,kind===1?u*5:.16*(u-.5),.76);
 if(density>.25)stamp(c,7,lead-7,0,46*(1-u),8,0,.5);
 c.restore();
 if(u>.08){
  star(c,p.x,p.y-16,48*(1-u),angle+.45);
  sparks(c,5,p.x,p.y-16,43,clamp((u-.08)*1.22),density,15);
 }
}
function slash(c,x,y,angle,u,density){
 const theta=angle+Math.PI*.32;
 glow(c,6,x,y-18,77,63,.78);
 c.save();c.translate(x,y-18);c.rotate(theta);
 for(let j=0;j<2;j++){
  const t=clamp((u-j*.1)*1.2),f=1-t,start=53*(t**2-1),end=56*clamp(t*9);
  c.beginPath();c.moveTo(start,4);c.quadraticCurveTo(0,-f*22,end,-4);
  c.quadraticCurveTo(-12,f*12,start,4);c.fillStyle=j?'#f98dff':'#a446ff';c.fill();
  ray(c,start,4,end,-4,'#fff6ff',2*f+.3);
  star(c,end,-4,21*f);c.rotate(Math.PI*.42);
 }
 c.restore();
 sparks(c,6,x,y-18,47,u,density,15);
}
export function drawExpansionEffect(c,f,p,age,screen,density){
 const i=ids.get(f.cardId);
 if(i===undefined||!sheet?.naturalWidth)return false;
 const u=clamp(age/.72),r=(f.r??1)*TILE,x=p.x,y=p.y;
 c.save();c.shadowBlur=0;c.globalAlpha*=1-u**1.3;
 switch(i){
  case 0:implode(c,x,y,r,u,density);break;
  case 1:shatter(c,x,y,heading(f.direction),u,density);break;
  case 2:erupt(c,x,y,r,u,density);break;
  case 3:detonate(c,x,y,r,u,density);break;
  case 4:sentence(c,p,screen(f.fromX??f.x,f.fromY??f.y),r,u,density);break;
  case 5:strike(c,p,screen(f.fromX??f.x,f.fromY??f.y),(f.charges??0)&3,u,density);break;
  case 6:slash(c,x,y,heading(f.direction),u,density);break;
 }
 c.restore();return true;
}
export function drawExpansionProjectile(c,s,p,behind,time,density){
 if(s.cardId!=='mirror-guard'||!sheet?.naturalWidth)return false;
 c.save();c.shadowBlur=0;
 c.translate(p.x,p.y-14);c.rotate(Math.atan2(p.y-behind.y,p.x-behind.x));
 if(density>.25){
  glow(c,1,-8,0,65,30,.65);
  for(let j=0;j<3;j++)stamp(c,23,-19-6*j,Math.sin(time*12+j*4)*3,4,9,time*8+j,.76-j*.2);
 }
 stamp(c,17,0,0,33,33);
 star(c,5,0,10+4*Math.cos(11*time));
 c.restore();return true;
}
