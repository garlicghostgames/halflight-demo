import {drawExpansionActor,drawExpansionEffect,drawExpansionProjectile} from './ue-card-combat.js?build=portfolio-demo-shoreline-127';
// Field, orbit, summon, projectile and trigger visuals for all universal cards.
// Every shape is drawn in the game's world projection and uses its card border color.
import {densityFor,scatterLight} from './particle-light.js?build=portfolio-demo-shoreline-127';
import {CARD_ICONS} from './card-icons.js?build=portfolio-demo-shoreline-127';
let sprites;
function motif(c,id,x,y,size,flip=false,turn=0){
 const cell=CARD_ICONS[id];
 if(!cell||typeof Image==='undefined')return false;
 if(!sprites){sprites=new Image();sprites.src='./art/card-icons.png';}
 if(!sprites.naturalWidth)return false;
 c.save();c.shadowBlur=0;c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);if(turn)c.rotate(turn);
 c.drawImage(sprites,cell.x,cell.y,80,80,-size/2,-size/2,size,size);c.restore();return true;
}
const TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const colorOf=a=>a.color??'#fff2bd';
const ring=(ctx,screen,x,y,r,phase=0)=>{
 ctx.beginPath();
 for(let i=0;i<=48;i++){const ang=i/48*TAU+phase,p=screen(x+Math.cos(ang)*r,y+Math.sin(ang)*r);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);}
 ctx.closePath();
};
function line(c,x,y,xx,yy,w=1){c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();}
function diamond(c,x,y,w,h,col='#fff8e2'){c.fillStyle=col;c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.lineTo(x-w,y);c.closePath();c.fill();}
function luminous(c,x,y,r,col,alpha=.23){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff5d7');g.addColorStop(.19,col);g.addColorStop(1,'#0000');c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();}
function rune(c,x,y,r,sides,rot=0){
 c.beginPath();for(let i=0;i<=sides;i++){const a=i/sides*TAU+rot,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;i?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.closePath();c.stroke();
}
function plume(c,x,y,seed,col,phase){
 c.fillStyle=col;
 const t=clamp(phase,0,1);
 c.beginPath();c.moveTo(x-4,y);c.quadraticCurveTo(x-8,y-10,x+Math.sin(seed)*5,y-19-8*t);c.quadraticCurveTo(x+11,y-6,x+4,y);c.closePath();c.fill();
 diamond(c,x,y-5,2,7,'#fff7bf');
}
function frostCrystal(c,x,y,w,h,col){
 c.save();c.strokeStyle='#defeff';c.fillStyle=col;c.lineWidth=1;
 c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x+2,y+h*.5);c.lineTo(x-w,y+4);c.closePath();c.fill();c.stroke();
 line(c,x,y-h,x+1,y+h*.4,.75);c.restore();
}
function shield(c,x,y,col){
 c.save();c.fillStyle='#353146';c.strokeStyle=col;c.lineWidth=1.8;
 c.beginPath();c.moveTo(x-6,y-7);c.lineTo(x+6,y-7);c.lineTo(x+7,y);c.quadraticCurveTo(x+4,y+6,x,y+9);c.quadraticCurveTo(x-5,y+5,x-7,y);c.closePath();c.fill();c.stroke();diamond(c,x,y,2.5,4,col);c.restore();
}
function leaf(c,x,y,col,rot=.4){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.beginPath();c.moveTo(0,7);c.quadraticCurveTo(-9,-2,0,-10);c.quadraticCurveTo(9,-2,0,7);c.fill();c.strokeStyle='#deffd0';line(c,0,7,0,-8,.7);c.restore();}
function arrow(c,x,y,d,col,r=8){
 c.save();c.translate(x,y);c.rotate(d);c.strokeStyle=col;line(c,-r,0,r,0,2);c.fillStyle='#fff9e2';c.beginPath();c.moveTo(r,0);c.lineTo(r-5,-3);c.lineTo(r-5,3);c.closePath();c.fill();line(c,-r+1,-3,-r+5,0,1.5);line(c,-r+1,3,-r+5,0,1.5);c.restore();
}
function blade(c,x,y,col,ang){
 c.save();c.translate(x,y);c.rotate(ang);c.fillStyle=col;c.beginPath();c.moveTo(-7,3);c.lineTo(12,-2);c.lineTo(8,2);c.lineTo(-7,5);c.closePath();c.fill();c.strokeStyle='#f7fdff';line(c,-7,3,12,-2,1);c.restore();
}
// Cinder Wire and Bloodvine Bond share endpoints with the simulation. Neither
// should display a circular damage marker. Their silhouettes stay legible at
// the lowest particle budget, including before any icon atlas is available.
function stroke(c,col,x,y,xx,yy,w=1){c.strokeStyle=col;line(c,x,y,xx,yy,w);}
function crescent(c,x,y,turn,s,col){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(s,s);
 c.fillStyle='#492765';c.strokeStyle=col;c.lineWidth=1.6;
 c.beginPath();c.moveTo(-7,-15);c.quadraticCurveTo(22,0,-7,15);
 c.quadraticCurveTo(9,0,-7,-15);c.fill();c.stroke();
 stroke(c,'#ffe3fa',3,-6,6,0,1.4);stroke(c,'#ffe3fa',6,0,3,6,1.4);
 diamond(c,-2,0,2,5,col);c.restore();
}
function shadeLure(c,x,y,t,col){
 const bob=Math.round(2*Math.sin(t*4));
 c.save();c.translate(Math.round(x),Math.round(y)+bob);
 c.shadowBlur=0;
 for(let k=-1;k<=1;k++){
   const xx=k*5;
   c.fillStyle=k?'#6846a9':'#382466';c.beginPath();c.moveTo(xx-6,-25);
   c.quadraticCurveTo(xx-5,-12,xx*2+5*Math.sin(t*6+k),2-4*Math.abs(k));
   c.quadraticCurveTo(xx+5,-8,xx+5,-25);c.fill();
 }
 c.fillStyle='#33245c';c.strokeStyle=col;c.lineWidth=1.3;
 c.beginPath();c.moveTo(-10,-26);c.lineTo(-7,-36);c.lineTo(-1,-41);c.lineTo(6,-37);
 c.lineTo(10,-26);c.lineTo(6,-20);c.lineTo(-6,-20);c.closePath();c.fill();c.stroke();
 c.fillStyle='#160e31';c.fillRect(-6,-32,12,8);c.fillRect(-4,-34,8,12);
 for(const side of [-1,1]){
   stroke(c,'#ff71c2',side*2,-28,side*5,-30,1.8);
   stroke(c,col,side*6,-23,0,-16,1.4);
   const u=(t*1.7+(side+1)*.2)%1;
   for(let i=0;i<2;i++)stroke(c,col,side*(11+i*5+u*4),-28,side*(13+i*5+u*4),-23);
 }
 diamond(c,0,-16,2.5,4,'#fcebfe');c.restore();
}
function solar(c,x,y,s,turn,col){
 for(let j=0;j<8;j++){
   const a=j*TAU/8+turn,u=Math.cos(a)*s,v=Math.sin(a)*s;
   stroke(c,col,x+u*7,y+v*7,x+u*(j%2?10:13),y+v*(j%2?10:13),1.6);
 }
 c.fillStyle='#b97822';c.beginPath();c.arc(x,y,5*s,0,TAU);c.fill();
 diamond(c,x,y,4*s,6*s,'#fffad8');stroke(c,'#ffeb96',x-4*s,y,x+4*s,y,1.5);
}
function connection(c,a,p,screen,time,density){
 const q=screen(a.tx??a.x,a.ty??a.y),dx=q.x-p.x,dy=q.y-p.y;
 const wire=a.type==='wire',height=wire?6:16;
 const angle=Math.atan2(dy,dx),normalX=-Math.sin(angle),normalY=Math.cos(angle);
 const color=colorOf(a),n=Math.max(6,Math.min(40,Math.ceil(Math.hypot(dx,dy)/7)));
 c.shadowBlur=0;
 if(wire){
   for(const root of [p,q]){
     stroke(c,'#170e1b',root.x,root.y,root.x,root.y-13,5);
     stroke(c,'#c15824',root.x,root.y,root.x,root.y-13,2);
     diamond(c,root.x,root.y-10,4,6,color);diamond(c,root.x,root.y-10,2,4,'#fffbc1');
   }
   c.save();c.globalAlpha*=.14;stroke(c,color,p.x,p.y-height,q.x,q.y-height,a.r*32);c.restore();
   stroke(c,'#83301c',p.x,p.y-height,q.x,q.y-height,4);
   stroke(c,color,p.x,p.y-height,q.x,q.y-height,1.8);
   for(let j=0;j<Math.ceil(7*density);j++){
     const u=(j*.53+time*.56)%1;
     diamond(c,p.x+dx*u,p.y+dy*u-height,1.5,3+Math.sin(time*12+j),'#fff2b0');
   }
 }else{
   for(const side of [-1,1]){
     let px=p.x,py=p.y-height;
     for(let j=1;j<=n;j++){
       const u=j/n,bend=side*5*Math.sin(u*Math.PI)*Math.sin(u*19-time*5);
       const x=p.x+dx*u+bend*normalX,y=p.y+dy*u+bend*normalY-height+6*Math.sin(u*Math.PI);
       stroke(c,side===1?'#6c9d41':'#a62a52',px,py,x,y,2.6);
       if(j%3===0)stroke(c,side===1?color:'#ff83ad',x,y,x+side*normalX*5+2,y+side*normalY*5-2,1.8);
       px=x;py=y;
     }
   }
   for(const root of [p,q]){
     const yy=root.y-height;
     diamond(c,root.x,yy,5,8,'#7e2449');diamond(c,root.x,yy,3,5,'#ff668f');
     for(const side of [-1,1])leaf(c,root.x+side*5,yy+1,color,side*.87);
   }
   for(let i=0;i<Math.ceil(4*density);i++){
     const u=(time*.84+i*.5)%1,h=i>1?1-u:u;
     diamond(c,p.x+dx*h,p.y+dy*h-height+6*Math.sin(h*Math.PI),1.7,3,'#ffd5ba');
   }
 }
}
function gate(c,a,screen,time,fade,col){
 const n=8;
 c.shadowBlur=0;
 c.strokeStyle=col;c.lineWidth=1.3;c.globalAlpha=fade*.65;ring(c,screen,a.x,a.y,a.r);c.stroke();
 for(let j=0;j<n;j++){
   const u=j*TAU/n,v=(j+1)*TAU/n;
   const p=screen(a.x+Math.cos(u)*a.r,a.y+Math.sin(u)*a.r);
   const q=screen(a.x+Math.cos(v)*a.r,a.y+Math.sin(v)*a.r);
   const h=12+Math.sin(time*2+j)*1.8;
   c.globalAlpha=fade*.11;c.fillStyle=col;c.beginPath();
   c.moveTo(p.x,p.y);c.lineTo(p.x,p.y-h);c.lineTo(q.x,q.y-h);c.lineTo(q.x,q.y);c.closePath();c.fill();
   c.globalAlpha=fade*.62;stroke(c,col,p.x,p.y-h,q.x,q.y-h);
   stroke(c,'#522f20',p.x,p.y,p.x,p.y-h,3);stroke(c,col,p.x,p.y,p.x,p.y-h,1.4);
   diamond(c,p.x,p.y-h,2.6,5,'#fff3c7');
 }
 // Each pip is a real remaining intercept.
 const cap=screen(a.x,a.y),charges=Math.max(0,Math.min(7,a.charges??0));
 c.globalAlpha=fade;
 for(let j=0;j<charges;j++){
   const x=cap.x+6*(j-(charges-1)/2),y=cap.y-a.r*12.72-22;
   diamond(c,x,y,3.4,5.3,'#312138');diamond(c,x,y,2.2,3.7,col);
 }
}
function hush(c,a,p,screen,time,fade,col){
 c.shadowBlur=0;c.globalAlpha=.095*fade;ring(c,screen,a.x,a.y,a.r);c.fill();
 c.globalAlpha=.75*fade;c.lineWidth=1.2;ring(c,screen,a.x,a.y,a.r);c.stroke();
 const x=p.x,y=p.y-10;
 c.globalAlpha=.9*fade;c.fillStyle='#403149';c.beginPath();
 c.moveTo(x-9,y+4);c.lineTo(x-6,y);c.quadraticCurveTo(x-6,y-9,x,y-9);
 c.quadraticCurveTo(x+6,y-9,x+6,y);c.lineTo(x+9,y+4);c.closePath();c.fill();c.stroke();
 diamond(c,x,y+6,1.8,2.2,col);stroke(c,'#46354a',x-10,y+8,x+10,y-12,4);
 stroke(c,col,x-10,y+8,x+10,y-12,2);
 // Short vertical strokes collapse inward like a damped vibration.
 for(let i=0;i<24;i++){
   const theta=TAU*i/24;
   const q=screen(a.x+a.r*.88*Math.cos(theta),a.y+a.r*.88*Math.sin(theta));
   const h=1+7*(.5+.5*Math.sin(time*2.4))*(.5+.5*Math.sin(theta*8+time*3.1));
   stroke(c,col,q.x,q.y,q.x,q.y-h,1.55);
 }
}
function chargedActor(c,a,p,screen,t,phase,density){
 const {x,y}=p,col=colorOf(a);
 c.shadowBlur=0;c.fillStyle=col;c.strokeStyle=col;
 if(a.type==='wisp'){
   const dir=a.direction??0,q=screen(a.x+Math.cos(dir),a.y+Math.sin(dir));
   const ang=Math.atan2(q.y-y,q.x-x);
   c.translate(x,y-20+Math.sin(t*8)*2);
   c.rotate(ang);
   for(let i=0;i<3;i++){
     c.strokeStyle=i===1?'#fffbe1':col;c.lineWidth=2-i*.44;
     c.beginPath();c.moveTo(-2,i-1);
     c.quadraticCurveTo(-11,(i-1)*11,-17-i*2,Math.sin(t*9+i)*5);c.stroke();
   }
   c.rotate(-ang);luminous(c,0,0,24,col,.55);
   c.fillStyle='#64459c';c.strokeStyle=col;c.beginPath();c.arc(0,0,6,0,TAU);c.fill();c.stroke();
   c.fillStyle='#fffce7';c.fillRect(-3,-2,2,3);c.fillRect(1,-2,2,3);return;
 }
 c.globalAlpha=.53;c.lineWidth=1.2;ring(c,screen,a.x,a.y,a.r);c.stroke();
 c.globalAlpha=.97;
 if(a.type==='core'){
   // Stationary charge. Embers converge inward until the instantaneous burst.
   const count=Math.ceil(8+11*density);
   for(let i=0;i<count;i++){
     const turn=TAU*i/count+t*2.2,dist=a.r*(1-phase)*(.5+.5*((i*7)%13)/12);
     const q=screen(a.x+Math.cos(turn)*dist,a.y+Math.sin(turn)*dist);
     diamond(c,q.x,q.y-3,1.5,2.3,'#ffb145');
   }
   luminous(c,x,y-3,19+phase*24,col,.4+.36*phase);
   c.strokeStyle='#ffb650';c.lineWidth=3;c.beginPath();
   c.ellipse(x,y,17,8,0,-Math.PI*.5,-Math.PI*.5+TAU*phase);c.stroke();
 }else{
   const h=27;
   stroke(c,'#241931',x,y,x,y-h,6);stroke(c,'#d4943b',x,y,x,y-h,3);
   stroke(c,'#ffecc3',x-1,y-3,x-1,y-h,1);
   for(const side of [-1,1]){
     stroke(c,'#6a4262',x+side*7,y,x,y-8,3);
     stroke(c,col,x+side*5,y-15,x,y-15,2);
   }
   diamond(c,x,y-h,5,9,'#72567f');diamond(c,x,y-h,2+2*phase,5+2*phase,'#fff3a3');
   luminous(c,x,y-h,11+phase*19,col,phase*.67);
   for(let i=0;i<3;i++){
     const a0=TAU*i/3+t*5,u=Math.cos(a0),v=Math.sin(a0);
     const radius=(1-phase)*22;
     stroke(c,col,x+u*radius,y-h+v*radius,x+u*(radius+4),y-h+v*(radius+4),1.8);
   }
 }
}
export function drawAbilityActor(c,a,screen,time,density=1){
 density=densityFor(density);
 if(drawExpansionActor(c,a,screen,time,density))return;
 const p=screen(a.x,a.y),x=p.x,y=p.y,col=colorOf(a),t=time-(a.start??time);
 const duration=Math.max(.001,(a.until??time+.1)-(a.start??time)),phase=clamp(t/duration,0,1),pulse=.65+.18*Math.sin(time*9+a.x),fade=Math.min(1,Math.max(.05,(a.until??time+.3)-time)*4);
 if(a.type==='rod'||a.type==='core'||a.type==='wisp'){
   c.save();chargedActor(c,a,p,screen,time,phase,density);c.restore();return;
 }
 if(a.type==='wire'||a.type==='link'||a.type==='ward'||a.type==='sanctuary'||a.type==='clone'||a.type==='crescent'){
   c.save();c.globalAlpha=fade;c.strokeStyle=col;c.fillStyle=col;
   if(a.type==='wire'||a.type==='link')connection(c,a,p,screen,time,density);
   else if(a.type==='ward')gate(c,a,screen,time,fade,col);
   else if(a.type==='sanctuary')hush(c,a,p,screen,time,fade,col);
   else if(a.type==='clone'){
     // Small inward chevrons show the lure's actual radius without painting
     // a damage ring around the stationary decoy.
     const count=Math.ceil(4+density*4),reach=a.r*(1-((t*.91)%1)*.35);
     c.globalAlpha=fade*.49;
     for(let i=0;i<count;i++){
       const turn=i*TAU/count;
       const point=screen(a.x+Math.cos(turn)*reach,a.y+Math.sin(turn)*reach);
       const axis=Math.atan2(point.y-y,point.x-x);
       for(const side of [-1,1])stroke(c,col,point.x,point.y,point.x+6*Math.cos(axis+side*.73),point.y+6*Math.sin(axis+side*.73),1.4);
     }
     c.globalAlpha=fade;shadeLure(c,x,y,time,col);
   }
   else{
     const u=a.direction??0,q=screen(a.x+Math.cos(u),a.y+Math.sin(u)),ang=Math.atan2(q.y-y,q.x-x);
     luminous(c,x,y-15,23,col,.5);
     if(density>.45)for(let i=2;i>0;i--){
       c.globalAlpha=fade*(.4-.11*i);
       crescent(c,x-i*8*Math.cos(ang),y-15-i*8*Math.sin(ang),ang-time*9+i*.46,.95-i*.16,col);
     }
     c.globalAlpha=fade;crescent(c,x,y-15,ang-time*9,1.1,col);
   }
   c.restore();return;
 }
 // An actor's motes use the card hue. Individual births fade in and
 // out, with no new allocation or randomization between snapshots.
 if(density>.42&&t>=0){
   const ground=a.r&&['ground','strike','wave'].includes(a.type);
   const radius=ground?Math.min(103,a.r*20)*(a.type==='wave'?phase:1):15;
   const n=Math.floor((ground?15:7)*density);
   c.save();c.globalCompositeOperation='lighter';c.fillStyle=col;
   for(let i=0;i<n;i++){
     const u=(t*1.42+i*.618+1)%1,bearing=2.39996*i+time*.78;
     const r=radius*(.84+.13*Math.cos(u*4+i));
     const xx=Math.round(x+r*Math.cos(bearing)),yy=Math.round(y+r*.51*Math.sin(bearing)-u*18-(ground?2:9));
     c.globalAlpha=fade*Math.sin(Math.PI*u)*.78;
     c.fillRect(xx,yy,1+i%2,2);
     if(i%3===0)c.fillRect(xx-1,yy+1,3,1);
   }
   c.restore();
 }
 c.save();c.globalAlpha=fade;c.strokeStyle=col;c.fillStyle=col;c.shadowColor=col;c.shadowBlur=density>.55?4:0;
 if(a.type==='orbit'){
   luminous(c,x,y-16,21,col,.34);
   if(a.cardId==='iron-halo'){if(!motif(c,a.cardId,x,y-16,22,false,time*3))shield(c,x,y-16,col);}else{
     frostCrystal(c,x,y-13,5,11,col);
     for(let j=0;j<(a.charges??0);j++){
       const u=time*4+j*Math.PI;
       diamond(c,x+Math.cos(u)*10,y-13+Math.sin(u)*6,2.5,4.5,'#fffce4');
     }
   }
 }else if(a.type==='wave'){
   const radius=Math.max(.6,a.r*phase);
   // Frost Horizon's crest grows brighter and taller at its strongest edge.
   c.globalAlpha=Math.min(1,Math.max(0,(1-phase)*13))*(.38+phase*.59);
   c.shadowBlur=0;c.strokeStyle=col;c.lineWidth=1.45+phase*2.8;
   ring(c,screen,a.x,a.y,radius);c.stroke();
   c.globalAlpha*=.55;c.strokeStyle='#fffcea';c.lineWidth=1;ring(c,screen,a.x,a.y,Math.max(.1,radius-.39));c.stroke();
   const count=Math.ceil(6+14*density);
   for(let i=0;i<count;i++){
     const a0=i/count*TAU+phase*.5,q=screen(a.x+Math.cos(a0)*radius,a.y+Math.sin(a0)*radius);
     frostCrystal(c,q.x,q.y-4,1.7+phase*3,3+(i%2?18:10)*phase*phase,col);
   }
 }else if(['ground','strike'].includes(a.type)){
   c.shadowBlur=density>.55?4:0;c.globalAlpha*=.75;
   ring(c,screen,a.x,a.y,a.r);c.lineWidth=1.8;c.stroke();
   c.globalAlpha*=.16;ring(c,screen,a.x,a.y,a.r);c.fill();c.globalAlpha=fade*.72;
   ring(c,screen,a.x,a.y,a.r*.81,time*.06);c.lineWidth=1;c.stroke();
   if(a.type==='ground'){
     for(let i=0;i<8;i++){const rad=i*2.4,d=a.r*(.18+.7*((i*13)%8)/7),q=screen(a.x+Math.cos(rad)*d,a.y+Math.sin(rad)*d);
       const xx=q.x+Math.sin(i)*6;
       stroke(c,'#6c9651',q.x,q.y,xx,q.y-12,2.4);
       stroke(c,col,xx,q.y-12,xx-3,q.y-16,1.4);
       leaf(c,q.x+2,q.y-7,col,i*.5);
       if(i%2)diamond(c,xx,q.y-12,2.4,3.5,'#dc6270');
     }
   }else{
     c.globalAlpha=fade*.9;const progress=phase;ring(c,screen,a.x,a.y,a.r*(.5+progress*.5));c.lineWidth=2;c.stroke();
     if(a.cardId==='starfall'){const h=90*(1-progress)+7;luminous(c,x,y-h,22,col,.55);if(!motif(c,a.cardId,x,y-h,32,true)){diamond(c,x,y-h,7,13,col);line(c,x,y-h-7,x-15,y-h-31,3);}}
   }
 }else if(a.type==='lantern'){
   const y0=y-29+Math.sin(time*5)*2;
   luminous(c,x,y0,28,col,.65);c.strokeStyle='#fff8d2';c.fillStyle='#463b26';
   if(motif(c,'dawn-lantern',x,y0,30)){c.restore();return;}
   rune(c,x,y0,7,4,Math.PI/4);diamond(c,x,y0,4,6,col);line(c,x-5,y0-7,x+5,y0-7,2);line(c,x-5,y0+7,x+5,y0+7,2);line(c,x,y0-11,x,y0-7,1.5);
 }else if(a.type==='turret'){
   if(motif(c,'spectral-turret',x,y-14,36,Math.cos((a.direction??0)+Math.PI/4)<0)){c.restore();return;}
   c.fillStyle='#242630';c.strokeStyle=col;c.lineWidth=2;c.fillRect(x-7,y-10,14,11);c.strokeRect(x-7,y-10,14,11);
   diamond(c,x,y-6,3,3,col);const q=screen(a.x+Math.cos(a.direction??0),a.y+Math.sin(a.direction??0)),ang=Math.atan2(q.y-y,q.x-x);
   line(c,x,y-12,x+Math.cos(ang)*13,y-12+Math.sin(ang)*13,3);luminous(c,x,y-8,16,col,pulse*.4);
 }else if(a.type==='wolf'){
   const q=screen(a.x+Math.cos(a.direction??0),a.y+Math.sin(a.direction??0)),ang=Math.atan2(q.y-y,q.x-x);
   if(motif(c,'spirit-wolf',x,y-16+2*Math.sin(time*10),36,Math.cos(ang)<0)){c.restore();return;}
   c.translate(x,y-8);c.rotate(ang);c.globalAlpha*=.8;c.fillStyle=col;
   c.beginPath();c.ellipse(0,0,12,5,0,0,TAU);c.fill();c.beginPath();c.moveTo(7,-3);c.lineTo(13,-10);c.lineTo(14,-3);c.lineTo(20,0);c.lineTo(12,3);c.closePath();c.fill();
   c.strokeStyle=col;line(c,-10,0,-18,-5,3);line(c,-6,3,-7+Math.sin(time*17)*3,9,2);line(c,6,3,7-Math.sin(time*17)*3,9,2);diamond(c,13,-2,1.1,1.1,'#fffce5');
 }
 c.restore();
}
// Bloodfire strikes the entire recorded segment instantly. Its two burning
// edges snap inward, then embers run from the fallen enemy to the caster.
function bloodfire(c,f,p,screen,age,density){
 const fromX=f.fromX??f.x,fromY=f.fromY??f.y,start=screen(fromX,fromY);
 const dx=f.x-fromX,dy=f.y-fromY,d=Math.hypot(dx,dy);
 const col=colorOf(f),u=age/.72,fade=(1-u)**1.2;
 const x=start.x,y=start.y-11,sx=p.x-x,sy=p.y-11-y;
 c.save();c.shadowBlur=0;c.globalAlpha=fade;
 if(d>.01){
   // Project the normal in world space so the band uses the actual hit width.
   const width=(f.r??.68)*Math.max(.08,1-age/.31);
   const side=screen(fromX-dy/d*width,fromY+dx/d*width);
   const nx=side.x-start.x,ny=side.y-start.y;
   c.globalAlpha=fade*.19;c.fillStyle='#d31c43';c.beginPath();
   c.moveTo(x-nx,y-ny);c.lineTo(x+nx,y+ny);
   c.lineTo(x+sx+nx,y+sy+ny);c.lineTo(x+sx-nx,y+sy-ny);c.closePath();c.fill();
   c.globalAlpha=fade*.94;
   stroke(c,'#580a30',x,y,x+sx,y+sy,6*fade);
   stroke(c,col,x,y,x+sx,y+sy,3.7*fade);
   stroke(c,'#ffd3a5',x,y,x+sx,y+sy,1.4*fade);
   for(const sign of [-1,1]){
     c.strokeStyle=col;c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);
     for(let i=1;i<=12;i++){
       const v=i/12,h=sign*Math.sin(Math.PI*v)*(.65+.24*Math.sin(v*18-u*11));
       c.lineTo(x+sx*v+nx*h,y+sy*v+ny*h);
     }
     c.stroke();
   }
   const n=Math.ceil(Math.min(24,5+d*1.6)*density);
   for(let i=0;i<n;i++){
     const v=(i*.618+u*1.12)%1,drift=Math.sin(i*5+u*3)*4;
     const xx=x+sx*v,yy=y+sy*v+drift;
     stroke(c,i%2?'#ffca8e':col,xx-3,yy+5,xx+3,yy-5,1.4);
     diamond(c,xx+1,yy-4-(i%4)*u*9,1.55,3,'#ff9750');
   }
 }
 c.globalAlpha=fade;
 diamond(c,x,y,3,8,col);stroke(c,'#ffb06f',x-6,y+8,x+6,y-9,1.6);
 c.restore();
}
// A casting spark belongs at the caster. Contact, discharge and link effects
// use the recorded hit position, without implying an extra damage area.
function cardMoment(c,f,p,screen,age,density){
 const id=f.cardId,col=colorOf(f),{x,y}=p,u=age/.72,k=1-(1-u)**3;
 const r=f.r??1,dir=f.direction??0,ahead=screen(f.x+Math.cos(dir),f.y+Math.sin(dir));
 const ang=Math.atan2(ahead.y-y,ahead.x-x),n=Math.max(3,Math.ceil(12*density));
 switch(id){
 case 'infernal-core':{
   if(!f.overheat){diamond(c,x,y-3,3,5,col);break;}
   // The blast reaches its entire radius on the impact frame.
   luminous(c,x,y-3,r*17,col,.53*(1-u));
   const count=5+Math.ceil(8*density);
   for(let i=0;i<count;i++){
     const a=i*TAU/count,d=r*(.7+.3*Math.sin(68*i));
     const q=screen(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d);
     const z=screen(f.x+Math.cos(a+.13)*d*.46,f.y+Math.sin(a+.13)*d*.46);
     stroke(c,'#ff672a',x,y-2,z.x,z.y,3.4*(1-u));stroke(c,'#ffba51',z.x,z.y,q.x,q.y,1.9);
     if(i%2===0)plume(c,q.x,q.y-u*19,i,col,1-u);
     else diamond(c,z.x,z.y-u*28,2,5,'#ffbb64');
   }
   break;
 }
 case 'thunder-trap':
   if(f.strike){
     c.shadowBlur=0;
     const bright=1-clamp(u/.63,0,1);
     const trunk=[[-10,-139],[6,-100],[-12,-84],[4,-65],[-4,-46],[0,-27]];
     for(let i=1;i<trunk.length&&bright>.01;i++){
       const [x1,y1]=trunk[i-1],[x2,y2]=trunk[i];
       stroke(c,'#aa91ff',x+x1,y+y1,x+x2,y+y2,5*bright);
       stroke(c,'#fffee6',x+x1,y+y1,x+x2,y+y2,2.2*bright);
     }
     for(let i=0;i<n;i++){
       const a=i*TAU/n,q=screen(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r);
       const xx=x+(q.x-x)*.51+Math.sin(i*5)*4;
       stroke(c,col,x,y-27,xx,(q.y+y)*.5-7,1.7);
       stroke(c,'#fffee6',xx,(q.y+y)*.5-7,q.x,q.y);
       diamond(c,q.x,q.y-3,2,5,col);
     }
   }else diamond(c,x,y-28,3,7,col);
   break;
 case 'dawn-lantern':{
   if(f.fromX==null){diamond(c,x,y-24,2,5,col);break;}
   const origin=screen(f.fromX,f.fromY),ramp=clamp(f.ramp??0,0,3),beam=1.5+ramp;
   c.globalAlpha*=1-clamp(u/.78,0,1);
   stroke(c,'#efa436',origin.x,origin.y-29,x,y-14,beam+2);
   stroke(c,'#fff7c9',origin.x,origin.y-29,x,y-14,beam);
   for(let i=0;i<=ramp;i++){
     const h=(u*2+i*.23)%1;
     diamond(c,origin.x+(x-origin.x)*h,origin.y-29+(y-origin.y+15)*h,2,5,'#fffef4');
   }
   luminous(c,x,y-14,14+6*ramp,col,.5);break;
 }
 case 'soul-wisp':
   for(let i=0;i<5;i++){
     const a=i*TAU/5+u*4,d=f.returned?21*(1-k):7+5*k;
     diamond(c,x+d*Math.cos(a),y-12+d*Math.sin(a)*.6-19*k,2,5,col);
   }
   if(f.returned)luminous(c,x,y-26,28,col,.49);
   break;
 case 'grave-bloom':{
   const lift=14+15*k;
   for(let i=0;i<7;i++){
     const a=i*TAU/7+u*.7,d=7+14*k;
     diamond(c,x+d*Math.cos(a),y-lift+d*Math.sin(a)*.63,4,8,i%2?col:'#a456ae');
   }
   if(f.execute){
     c.fillStyle='#ffe4df';c.fillRect(x-6,y-lift-6,12,10);c.fillRect(x-4,y-lift+3,8,5);
     c.fillStyle='#431a49';c.fillRect(x-4,y-lift-3,3,4);c.fillRect(x+1,y-lift-3,3,4);
     stroke(c,'#fff2de',x-15,y+3,x+16,y-lift-15,2);
   }
   break;
 }
 case 'thorn-garden':
   for(const sign of [-1,1]){
     const xx=x+sign*8;
     stroke(c,col,x,y,xx,y-19*k,2);diamond(c,xx,y-19*k,1.8,4,'#cef984');
   }
   break;
 case 'bastion':
   if(f.intercept){
     shield(c,x,y-13,col);
     for(let j=0;j<n;j++){
       const a=j*TAU/n;
       stroke(c,j%2?col:'#fffced',x+Math.cos(a)*k*12,y-13+Math.sin(a)*k*12,
        x+Math.cos(a)*k*24,y-13+Math.sin(a)*k*24,1.5);
     }
   }else for(const side of [-1,1]){
     stroke(c,col,x+side*7,y,x+side*7,y-26*k,3);
     diamond(c,x+side*7,y-26*k,3,5,'#fffae6');
   }
   break;
 case 'spectral-quiver':
   c.translate(x,y-18);c.rotate(ang);
   for(const side of [-1,1]){
     c.strokeStyle=col;c.beginPath();c.moveTo(-9,side*14);
     c.quadraticCurveTo(9,side*9,11,0);c.lineWidth=1.6;c.stroke();
     stroke(c,'#f1ffc6',-9,side*14,-9+18*k,0,1);
   }
   diamond(c,11,0,3,2,'#f8ffde');
   break;
 case 'pinning-shot':
   if(f.mark){
     // Broken seal, split down the middle.
     for(const side of [-1,1]){
       const xx=x+side*(3+12*k),yy=y-26-7*k;
       c.strokeStyle=col;c.lineWidth=2;c.beginPath();
       c.arc(xx,yy,8,side>0?-Math.PI*.5:Math.PI*.5,side>0?Math.PI*.5:Math.PI*1.5);c.stroke();
       stroke(c,'#f4ffdb',xx,yy-8,xx-side*3,yy,1.3);stroke(c,col,xx-side*3,yy,xx,yy+8);
     }
     stroke(c,'#ffffff',x+7,y-38-k*4,x-7,y-20,2);
   }else{
     c.translate(x,y-15);c.rotate(ang);
     for(const side of [-1,1])stroke(c,col,-4,side*(3+7*k),11,0,2);
   }
   break;
 case 'ember-trail':{
   const q=screen(f.tx??f.x,f.ty??f.y);
   if(f.trigger){
     for(let j=0;j<=n;j++){
       const v=j/n,h=8+k*(11+7*Math.sin(j*5));
       const xx=x+(q.x-x)*v+Math.sin(j)*u*6,yy=y+(q.y-y)*v;
       stroke(c,col,xx,yy-3,xx+3,yy-h,2);
       diamond(c,xx+3,yy-h,1.8,4,'#ffe8a4');
     }
   }else diamond(c,x,y-7-k*9,4,8,col);
   break;
 }
 case 'shadow-double':
   for(const sign of [-1,1])for(let j=0;j<3;j++){
     diamond(c,x+sign*(6+6*j)*(1-k),y-5-26*k-j*3,1.75,5,col);
   }
   break;
 case 'radiant-pulse':
   if(f.discharge&&f.fromX!=null){
     const q=screen(f.fromX,f.fromY);
     if(u<.45){
       stroke(c,'#f6b646',q.x,q.y-34,x,y-16,5*(1-u/.45));
       stroke(c,'#ffffeb',q.x,q.y-34,x,y-16,1.5);
     }
     solar(c,x,y-16,1.65-.6*k,k*2,col);
   }else{
     const yy=y-16-k*34;
     luminous(c,x,yy,22,col,.56);solar(c,x,yy,.68+.39*k,k*3,col);
   }
   break;
 case 'sanctuary':
   for(const side of [-1,1])for(let j=0;j<3;j++){
     const xx=x+side*(13+j*6)*(1-k*.7);
     stroke(c,col,xx,y-9,xx,y-10-(1-k)*(18-j*6),1.6);
   }
   break;
 case 'glacial-orbit':
   if(f.shatter){
     for(let i=0;i<n;i++){
       const a=i*TAU/n,q=screen(f.x+r*k*Math.cos(a),f.y+r*k*Math.sin(a));
       diamond(c,q.x,q.y-9-14*Math.sin(u*Math.PI),2.5,i%2?4:7,i%2?col:'#eafcff');
     }
   }else{
     const charge=f.charges??1;
     for(let j=0;j<Math.min(3,charge);j++)diamond(c,x+(j-charge*.45)*6,y-11-k*12,2,5,col);
   }
   break;
 case 'winters-grasp':
   for(let i=0;i<6;i++){
     const a=i*TAU/6;
     stroke(c,col,x,y-5,x+Math.cos(a)*17*k,y-5+Math.sin(a)*10*k,1.35);
   }
   break;
 case 'avalanche':
   for(let i=0;i<3;i++){
     const a=i*TAU/3+k*.5;
     frostCrystal(c,x+Math.cos(a)*k*18,y-15+Math.sin(a)*k*10,3,7,col);
   }
   break;
 case 'living-vines':
   if(f.link&&f.fromX!=null){
     const q=screen(f.fromX,f.fromY);
     for(let j=0;j<Math.ceil(5*density);j++){
       const v=clamp(k*1.3-j*.075,0,1);
       diamond(c,q.x+(x-q.x)*v,q.y+(y-q.y)*v-16+6*Math.sin(v*Math.PI),3-j*.32,5-j*.45,j?'#ff7795':'#fff4c8');
     }
     diamond(c,x,y-16,4,7,'#f95681');
   }else for(const sign of [-1,1])leaf(c,x+sign*7,y-6-k*10,col,sign*(1.2-.53*k));
   break;
 case 'soul-rend':
   for(const sign of [-1,1]){
     const a=ang+sign*.88;
     stroke(c,col,x,y-14,x+Math.cos(a)*k*16,y-14+Math.sin(a)*k*16,1.5);
   }
   break;
 default:return false;
 }
 return true;
}
export function drawAbilityEffect(c,f,p,age,screen,density=1){
 if(age<0||age>=.72)return;
 density=densityFor(density);
 if(drawExpansionEffect(c,f,p,age,screen,density))return;
 const col=colorOf(f),phase=clamp(age/.72,0,1),alpha=(1-phase)**.7,x=p.x,y=p.y,r=f.r??1,id=f.cardId;
 if(id==='bloodfire')return bloodfire(c,f,p,screen,age,density);
 scatterLight(c,x,y-6,phase,f.id,col,Math.min(84,r*18+9),21,density);
 c.save();c.strokeStyle=col;c.fillStyle=col;c.shadowColor=col;c.shadowBlur=density>.6?4:0;c.globalAlpha=alpha;
 if(cardMoment(c,f,p,screen,age,density)){c.restore();return;}
 if(f.fromX!=null){
   const a=screen(f.fromX,f.fromY);c.strokeStyle=col;
   if(id==='chainstorm'){c.beginPath();c.moveTo(a.x,a.y-12);for(let j=1;j<7;j++){const k=j/7;c.lineTo(a.x+(x-a.x)*k+Math.sin(j*11+f.id)*5,a.y-12+(y-a.y)*k+Math.cos(j*5)*5);}c.lineTo(x,y-15);c.lineWidth=2.9;c.stroke();}
   else line(c,a.x,a.y-20,x,y-14,3.2);
   diamond(c,x,y-12,3,7,'#fffde0');luminous(c,x,y-14,18,col,.50);c.restore();return;
 }
 if(f.mark){rune(c,x,y-19,10+phase*13,6,phase*2);diamond(c,x,y-24,4,6,col);c.restore();return;}
 if(['nightblade','warpath','umbral-ambush','spirit-wolf'].includes(id)){
   const a=f.direction??0,q=screen(f.x+Math.cos(a),f.y+Math.sin(a)),ang=Math.atan2(q.y-y,q.x-x);
   if(id==='umbral-ambush'){for(let i=-1;i<=1;i++)blade(c,x+i*4,y-17+i*3,col,ang+i*.5);}
   else{for(let i=0;i<(id==='nightblade'?3:1);i++)blade(c,x+Math.cos(ang)*phase*16,y-11+Math.sin(ang)*phase*16,col,ang+(i-1)*.3);}
 }
 if(id==='doom-curse'){
   rune(c,x,y-8,r*12*(.5+phase*.7),6,phase*2);for(let i=0;i<7;i++)diamond(c,x+Math.cos(i*2.399)*r*13*phase,y-6+Math.sin(i*2.399)*r*6*phase-phase*14,2,5,col);
 }else if(id==='iron-halo'||id==='retribution'){for(let i=0;i<5;i++){const a=i*TAU/5,q=screen(f.x+Math.cos(a)*r*phase,f.y+Math.sin(a)*r*phase);shield(c,q.x,q.y-5,col);}}
 else if(id==='starfall'){const y0=y-35+phase*32;diamond(c,x,y0,5,12,col);luminous(c,x,y0,28,col,.60);}
 else{for(let i=0;i<8;i++){const a=i*TAU/8,q=screen(f.x+Math.cos(a)*r*phase,f.y+Math.sin(a)*r*phase);diamond(c,q.x,q.y-6,2.5,5,col);}}
 c.lineWidth=1.8;ring(c,screen,f.x,f.y,Math.max(.15,r*(.25+phase*.75)));c.stroke();luminous(c,x,y-8,18+5*r,col,.25);
 c.restore();
}
export function drawAbilityProjectile(c,s,p,behind,time=0,density=1){
 density=densityFor(density);
 if(drawExpansionProjectile(c,s,p,behind,time,density))return;
 const col=colorOf(s),ang=Math.atan2(p.y-behind.y,p.x-behind.x);
 c.save();c.strokeStyle=col;c.shadowColor=col;
 if(density>.42){
   c.save();c.translate(p.x,p.y-13);c.rotate(ang);c.globalCompositeOperation='lighter';
   c.fillStyle=col;
   for(let i=0;i<Math.floor(11*density);i++){
     const u=(i*.618+time*3.9)%1;
     c.globalAlpha=(1-u)*.85;
     c.fillRect(-4-28*u,Math.sin(5*u+i)*u*9,3,1+(i%2));
   }
   c.restore();
 }
 c.shadowBlur=density>.6?5:0;
 line(c,behind.x,behind.y-13,p.x,p.y-13,2.3);luminous(c,p.x,p.y-13,14,col,.50);
 if(s.cardId==='spectral-quiver'||s.cardId==='pinning-shot'){
   c.translate(p.x,p.y-13);c.rotate(ang);
   if(s.cardId==='spectral-quiver'){
     // The tracking arrow has curling spirit feathers.
     for(const side of [-1,1]){
       c.lineWidth=1.65;c.beginPath();c.moveTo(-4,0);
       c.quadraticCurveTo(-12,side*(10+2*Math.sin(time*19)),-25,side*3);c.stroke();
     }
     arrow(c,0,0,0,col,11);diamond(c,3,0,2.5,2,'#fff8b4');
   }else{
     // Spellbreaker's forked broadhead carries the split-seal motif.
     stroke(c,col,-14,0,7,0,2.25);
     for(const side of [-1,1]){
       stroke(c,'#ecffeb',13,side,3,side*5,2);
       stroke(c,col,3,side*5,7,0,1.5);
       stroke(c,col,-14,side*4,-7,0,1.8);
     }
   }
 }
 else if(s.cardId==='spectral-turret')arrow(c,p.x,p.y-13,ang,col);
 else if(s.cardId==='avalanche')frostCrystal(c,p.x,p.y-13,3.5,7,col);
 else blade(c,p.x,p.y-13,col,ang);
 c.restore();
}
export function drawCurseMark(c,p,enemy,time){
 if(!enemy.abilityCurse||enemy.abilityCurse.until<=time)return;
 c.save();c.strokeStyle='#a75bfd';c.shadowColor='#a75bfd';c.shadowBlur=5;c.globalAlpha=.7+.2*Math.sin(time*6);rune(c,p.x,p.y-34,8,6,time*.8);diamond(c,p.x,p.y-34,2,4,'#dcb2ff');c.restore();
}
