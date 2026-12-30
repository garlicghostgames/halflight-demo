// Positions are in projected world pixels. Nothing here affects the hit test.
const colors={wolf:'#96ccff',husk:'#ffc780',wisp:'#a88cff',bat:'#e376d9',spider:'#a3ed77',knight:'#ffb385',brute:'#ffc877',boss:'#ff635e'};
const tau=Math.PI*2;
function streak(c,color,width,x,y,X,Y){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
}
// Reuse the smooth falloff across enemies, without quantizing their pulsing
// radii. A small palette of native textures also covers missile glows.
const lights=new Map();
export function enemyGlow(c,color,x,y,r,core='b0'){
  const key=color+core;
  let image=lights.get(key);
  if(!image){
    const browser=typeof document!=='undefined';
    if(browser){image=document.createElement('canvas');image.width=image.height=128;}
    const target=browser?image.getContext('2d'):c;
    const u=browser?64:x,v=browser?64:y,radius=browser?64:r;
    const g=target.createRadialGradient(u,v,0,u,v,radius);
    g.addColorStop(0,key);if(core==='b0')g.addColorStop(.38,color+'42');g.addColorStop(1,color+'00');
    target.fillStyle=g;target.fillRect(u-radius,v-radius,2*radius,2*radius);
    if(!browser)return;
    if(lights.size>=64)lights.delete(lights.keys().next().value);
    lights.set(key,image);
  }
  c.drawImage(image,x-r,y-r,2*r,2*r);
}
const light=enemyGlow;

// Volleys are queued on the host at attackAt + wave * spacing. Recoil
// restarts on each projectile release, even on a late guest snapshot.
export function strikeTime(e,now){
  const cast=e.cast;
  if(!(cast?.waves>1&&cast.spacing>0&&now>=e.attackAt))return e.attackAt;
  // Ignore sub-nanosecond round-off at an exact release timestamp.
  const wave=Math.min(cast.waves-1,Math.floor((now-e.attackAt+1e-9)/cast.spacing));
  return Math.min(now,e.attackAt+wave*cast.spacing);
}
// Anchored wind-up flecks gather at the hand, then trail off as the
// attacker recovers. The phase comes from the attack clock, never frame count.
export function attackMotes(c,e,x,y,rise,t,now,color,density=1,wet=false){
  const wind=e.castUntil>now,boss=e.kind==='boss',age=now-strikeTime(e,now);
  const q=wind?Math.min(1,Math.max(0,(now-e.castStart)/Math.max(.001,e.castUntil-e.castStart))):
    age>=0&&e.recoveryUntil>now?Math.min(1,age/(boss?.5:.3)):1;
  if(!wind&&q>=1||e.frozen>now||e.rush)return;
  const radius=boss?40:e.guardian?26:19,seed=(e.id??0)*.37;
  const n=Math.round((boss?26:12)*density);
  c.save();c.globalCompositeOperation='lighter';
  const opacity=c.globalAlpha*(wind?.34+.63*q:1-q);
  for(let i=0;i<n;i++){
    const v=(i*.618+t*1.58)%1,a=seed+i*2.4+t*(wet?2.4:1.55);
    const r=wind?radius*(.23+.99*(1-v))*(1.1-.62*q):radius*(.45+q*(1.1+.08*(i%5)));
    const xx=Math.round(x+Math.cos(a)*r),yy=Math.round(y-rise+Math.sin(a)*r*.61-(wind?0:q*rise*.32));
    c.globalAlpha=opacity*Math.min(1,v*5,(1-v)*5);
    c.fillStyle=i%3?color:wet?'#c5ffff':'#fff0b7';
    c.fillRect(xx,yy,1+(i&1),2);
    if(i%5===0){c.fillRect(xx-1,yy,4,1);c.fillRect(xx,yy-2,1,5);}
    else if(wet&&i%3===0)c.fillRect(xx+1,yy-2,1,1);
  }
  // One short flare at the end of anticipation, not a second warning radius.
  if(wind&&q>.72){
    const k=(q-.72)/.28,l=Math.round((boss?10:6)*k);
    c.globalAlpha=opacity*k;c.fillStyle='#fff8df';
    c.fillRect(x-l,y-rise,l*2+1,1);c.fillRect(x,y-rise-l,1,2*l+1);
  }
  c.restore();
}

// Blue-gray countdown indicates an opening for a counterattack. During boss
// transitions or stampedes the attacker isn't vulnerable yet.
export function recoveryArc(c,e,p,now){
  if(e.rush||e.transitionUntil>now||e.castUntil>now||!(e.attackAt>=0&&e.recoveryUntil>now))return;
  // Multi-wave attacks continue after the first launch, so only count
  // the window following the final scheduled projectile.
  const start=e.attackAt+Math.max(0,(e.cast?.waves??0)-1)*(e.cast?.spacing??0);
  if(now<start)return;
  const rest=Math.min(1,(e.recoveryUntil-now)/Math.max(.01,e.recoveryUntil-start));
  const r=e.kind==='boss'?35:e.guardian?21:14,a0=.16*tau,a1=a0+rest*.25*tau;
  c.save();
  c.translate(Math.round(p.x),Math.round(p.y)+1);
  c.beginPath();c.ellipse(0,0,r,r*.52,0,a0,a1);c.lineWidth=3;c.strokeStyle='#091932bb';c.stroke();
  c.strokeStyle='#acd3e4cc';c.lineWidth=1.4;c.stroke();
  c.fillStyle='#fbf7e5';c.fillRect(Math.round(r*Math.cos(a1))-1,Math.round(r*.52*Math.sin(a1))-1,2,2);
  c.restore();
}
import {drawForestHD} from './ue-enemy.js?build=portfolio-demo-inventory-128';
export function drawFoe(c,e,index,image,t,now,density=1,simplified=false){
  const boss=index===7,air=index===2||index===3;
  const frozen=e.frozen>now,rooted=e.rooted>now;
  const casting=e.castUntil>now,wind=casting?Math.max(0,Math.min(1,(now-e.castStart)/Math.max(.01,e.castUntil-e.castStart))):0;
  const age=now-strikeTime(e,now);
  const recover=!casting&&age>=0&&now<e.recoveryUntil&&age<(boss?.68:.48);
  const fast=index===0||index===2||index===3||index===4;
  let frame=0;
  if(boss&&e.rush)frame=Math.floor(t*12)%2?3:4;
  else if(casting)frame=wind<.18?0:wind<(fast?.89:.64)?1:2;
  else if(recover){
    const volley=e.cast?.waves>1&&now<e.attackAt+(e.cast.waves-1)*e.cast.spacing;
    frame=volley?(age<e.cast.spacing*.62?3:2):age<(boss?.24:.15)?3:4;
  }
  else if(air)frame=[0,1,0,4][Math.floor(t*(index===3?9:4)+e.id)%4];
  else if(index===0&&e.motion>.18)frame=[0,1,2,4][Math.floor(e.walkPhase/Math.PI*2)%4];
  if(frozen&&!boss)frame=0;
  const float=air?11+(frozen?0:Math.sin(t*3+e.id)*2):0;
  const lift=wind*wind*(3-2*wind);
  const step=casting||recover?0:Math.abs(e.step||0);
  const recoil=recover&&!e.rush?Math.max(0,1-age/(boss?.35:.23)):0;
  const x=frozen?0:Math.round((boss?9:5)*recoil*recoil-(boss?5:3)*lift);
  const y=Math.round(-float+(frozen?0:lift*(boss?4:2)-1.6*step-2*Math.sin(recoil*Math.PI)));
  const color=e.guardian?.color??(boss?e.phase===3?'#ff7359':e.phase===2?'#c374ff':'#c6d779':colors[e.kind]);
  c.save();
  if(e.guardian)c.scale(1.12,1.12);
  if((!simplified&&air)||boss||casting||e.guardian)light(c,color,x,y-(boss?49:20),boss?64:air?34:22);
  if(!drawForestHD(c,e,t,frame,casting||recover||!!e.rush||e.transitionUntil>now,frozen,x-80,y-139))
    c.drawImage(image,frame*160,(index%4)*144,160,144,x-80,y-139,160,144);
  if(rooted||frozen){
    c.save();
    const reach=boss?23:13;
    const fade=Math.min(1,((frozen?e.frozen:e.rooted)-now)*4);
    c.globalAlpha=.76*fade;
    if(frozen){
      c.globalCompositeOperation='lighter';
      light(c,'#53d3ff',x,y-15,boss?54:35);
      for(let i=-2;i<=2;i++){
        const xx=x+i*reach*.53,yy=y+4-Math.abs(i);
        const h=(i%2?17:9)+5*Math.abs(i);
        c.fillStyle='#3787cb';c.beginPath();c.moveTo(xx-5,yy);
        c.lineTo(xx+i*2,yy-h);c.lineTo(xx+4,yy);c.fill();
        streak(c,'#b5faff',1.1,xx-5,yy,xx+i*2,yy-h);
      }
    }else{
      for(const sign of [-1,1]){
        const edge=x+sign*reach;
        streak(c,'#142b24',4,edge+5*sign,y+5,x-4*sign,y-7);
        streak(c,'#7abc49',1.5,edge+5*sign,y+5,x-4*sign,y-7);
        streak(c,'#9dea84',2,edge,y+2,edge-2*sign,y-11);
        streak(c,'#e8fd8c',1,edge,y-5,edge+sign*5,y-10);
      }
    }
    c.restore();
  }
  if(casting||recover)attackMotes(c,e,x+(boss?14:8),y,boss?53:air?17:19,t,now,color,simplified&&!boss?Math.min(.22,density):density);
  if(casting||boss||index===2&&!simplified){
    c.globalCompositeOperation='lighter';
    c.globalAlpha=casting?.55+.42*wind:.4;
    const count=Math.round((boss?23:casting?8:7)*density);
    for(let i=0;i<count;i++){
      const a=i*2.4+t*2.7,u=(t*1.55+i*.37)%1,r=(boss?48:22)*(1-u*.8);
      const sx=x+Math.cos(a)*r,sy=y+Math.sin(a)*r*.46-u*(boss?62:30);
      c.fillStyle=i%3?color:'#fff4cd';c.fillRect(Math.round(sx),Math.round(sy),1+(i%2),1+(i%3));
    }
    if(boss)light(c,color,x+6,y-(frame<3?69:42),10+3*(e.phase??1)+Math.sin(t*6)*3);
  }
  c.restore();
}
export function enemyFX(c,f,p,age,density=1,simplified=false){
  const kind=f.enemyKind,boss=kind==='boss',hazard=f.kind==='hazardHit',slam=f.style==='slam'||f.variant==='slam'||kind==='brute';
  const u=age/(hazard?.68:boss?.61:.36);if(u<0||u>=1)return;
  const color=f.style==='roots'?f.color??'#e6b569':boss?(f.phase===3?'#ff8857':f.phase===2?'#cb8aff':'#b4ea72'):colors[kind]??f.color??'#ffad86';
  const dx=Math.cos(f.direction??0),dy=Math.sin(f.direction??0);
  const side=dx-dy>=0?1:-1;
  c.save();c.translate(p.x,p.y);c.scale(side,1);
  c.globalAlpha=Math.min(1,1.4-u*1.4);
  if(simplified&&!boss){
    // Preserve the impact shape, color and timing without dozens of
    // decorative particles or blend changes. Wind-up warnings are separate.
    c.strokeStyle=color;c.lineWidth=2.5*(1-u)+.7;c.beginPath();
    if(hazard||slam){const r=hazard?f.r*17:30;c.ellipse(0,0,r*Math.sqrt(u),r*.52*Math.sqrt(u),0,0,tau);}
    else c.arc(8,-20,26+5*u,-1.4+u,.5+u*1.3);
    c.stroke();c.restore();return;
  }
  if(hazard||boss||slam){
    const r=hazard?f.r*17:boss?54:30;
    const n=Math.round((boss?23:15)*Math.max(.56,density));
    for(let i=0;i<n;i++){
      const a=i*2.4+f.id,rr=r*(.42+.57*((i*7%13)/13)),x=Math.cos(a)*rr,y=Math.sin(a)*rr*.52;
      const local=Math.min(1,Math.max(0,(u-.12*rr/Math.max(.01,r))*1.15));
      const h=(12+i%5*5)*Math.sin(Math.PI*Math.sqrt(local));
      if(f.style==='roots'){
        const tip=x+Math.cos(a)*8;
        c.fillStyle='#2a1732';c.beginPath();c.moveTo(x-4,y);c.lineTo(x-3,y-h*.55);c.lineTo(tip,y-h);c.lineTo(x+3,y-h*.46);c.lineTo(x+4,y);c.fill();
        streak(c,'#574437',2.5,x+1,y-1,tip,y-h);
        streak(c,color,1.4,x-2,y-h*.53,tip,y-h);
        if(h>9){
          const dir=i%2?-1:1;
          streak(c,'#33412f',3,x,y-h*.38,x+dir*6,y-h*.65);
          streak(c,'#b7ca71',1,x,y-h*.4,x+dir*7,y-h*.65);
          c.fillStyle='#fff0b1';c.fillRect(Math.round(tip),Math.round(y-h),2,2);
        }
      }else if(slam){
        streak(c,'#351d27',3,x*.32,y*.32,x,y);streak(c,color,1,x*.32,y*.32,x,y);
        c.fillStyle=i%2?'#75617c':'#3e374e';c.fillRect(x,y-h,3+i%4,3+i%3);
      }
    }
    c.globalCompositeOperation='lighter';
    c.strokeStyle=color;c.lineWidth=3*(1-u)+.5;c.beginPath();c.ellipse(0,0,r*Math.sqrt(u),r*.52*Math.sqrt(u),0,0,tau);c.stroke();
    light(c,color,0,-5,r);
  }else if(kind==='wisp'||kind==='spider'){
    light(c,color,18,-21,24);
    if(kind==='spider'){
      for(let i=0;i<7;i++){
        const a=i*tau/7,x=18+Math.cos(a)*(9+17*u),y=-19+Math.sin(a)*(6+11*u);
        streak(c,'#d3ffaab0',1,18,-19,x,y);
        c.fillStyle='#eaffa7';c.fillRect(x-1,y-1,2,2);
      }
    }else{
      c.beginPath();c.ellipse(18,-21,7+u*19,11+u*24,.34,0,tau);c.lineWidth=2*(1-u)+.5;c.strokeStyle=color;c.stroke();
    }
  }else{
    c.globalCompositeOperation='lighter';
    const claw=kind==='wolf'||kind==='bat';
    // The fingers share an angle and width. Stroke each tapered segment
    // once across all fingers and batch their white edge into a single pass.
    for(let i=1;i<=15;i++){
      const a=(u*.83+i/23)*1.95-1.27;
      const x=Math.cos(a),y=-24+Math.sin(a)*23;
      const X=Math.cos(a-.09),Y=-24+Math.sin(a-.09)*23;
      c.beginPath();
      for(let j=0;j<(claw?3:1);j++){
        const r=(claw?27:38)+j*3;
        c.moveTo(6+X*r,Y+j*4);c.lineTo(6+x*r,y+j*4);
      }
      c.strokeStyle=color;c.lineWidth=(claw?2:5)*Math.sin(i/16*Math.PI);c.stroke();
    }
    c.beginPath();
    for(let j=0;j<(claw?3:1);j++){
      const a=(u*.83+8/23)*1.95-1.27-.09,b=(u*.83+15/23)*1.95-1.27;
      const r=(claw?27:38)+j*3;
      c.moveTo(6+Math.cos(a)*r,-24+j*4+Math.sin(a)*23);
      c.ellipse(6,-24+j*4,r,23,0,a,b);
    }
    c.strokeStyle='#fff3e4';c.lineWidth=1;c.stroke();
  }
  c.globalCompositeOperation='lighter';
  const fragments=Math.round((boss?58:hazard?33:21)*density);
  for(let i=0;i<fragments;i++){
    const a=i*2.4+f.id,r=(9+i%7*4)*(boss?2.2:1),s=Math.sqrt(u);
    const x=(boss||hazard?0:21)+Math.cos(a)*r*s,y=-11+Math.sin(a)*r*s*.57-u*(1-u)*(40+11*(i%5));
    streak(c,i%4?color:'#fff4be',i%3?1:2,x,y,x-Math.cos(a)*4,y-Math.sin(a)*4+1);
    if(i%5===1&&u<.68){
      c.fillStyle=color;c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5);
    }
    if(i%2===0){
      c.fillStyle=i%4===0?'#ffe7a9':color;
      c.fillRect(Math.round(x+Math.cos(a)*8),Math.round(y-9*u),1+(i%3===0),2);
    }
  }
  c.restore();
}
export function missile(c,s,p,b,t){
  const bolt=s.attack?.startsWith('arbalist'),frost=s.attack?.startsWith('frostweaver'),briar=s.attack?.startsWith('druid');
  const arrow=s.attack?.startsWith('ranger')||bolt,magic=s.attack?.startsWith('hexer')||frost||briar;
  const seeking=s.attack==='ranger:relic';
  const color=colors[s.enemyKind]??s.color;
  c.save();c.translate(p.x,p.y-(arrow?22:magic?24:16));c.rotate(Math.atan2(p.y-b.y,p.x-b.x));
  if(bolt){
    const thunder=s.attack==='arbalist:relic';
    streak(c,'#281c28',5,-15,0,4,0);
    streak(c,'#b27e43',3,-15,0,4,0);
    streak(c,'#fff8bf',1,-11,-1,6,-1);
    for(const side of [-1,1]){
      streak(c,color,2.4,-11,side,-16,side*3);
      streak(c,'#f5c588',1.8,5,0,-1,side*3);
    }
    c.globalCompositeOperation='lighter';
    light(c,thunder?'#43cfff':'#ffbc52',4,0,s.charge?17:11);
    streak(c,color,1.5,-41,0,-12,0);
    if(thunder)for(let i=0;i<7;i++){
      const a=i*3.83+t*33;
      streak(c,'#78ebfc',1.2,-i*5,4*Math.sin(a),-i*5-5,4*Math.sin(a+3.83));
    }
  }else if(arrow){
    streak(c,'#242037',3,-16,0,2,0);streak(c,'#efdaab',1.5,-16,0,2,0);
    for(const side of [-1,1]){streak(c,color,2,-12,0,-16,side*2);streak(c,'#edfbea',1.4,3,0,-1,side*2);}
  }
  c.globalCompositeOperation='lighter';
  if(seeking){
    light(c,'#80ef9b',1,0,13);
    for(const side of [-1,1])for(let j=0;j<8;j++){
      const a=j*.55+t*17;
      c.globalAlpha=(1-j/9)*.86;
      streak(c,side>0?'#ffd575':'#73fe9e',1.5,-j*5,side*Math.sin(a)*5,-(j+1)*5,side*Math.sin(a+.55)*5);
    }
    c.globalAlpha=1;
    streak(c,'#fff4c3',2,-7,0,5,0);
  }
  if(frost){
    const r=s.charge?9:5;
    light(c,color,0,0,r*3);
    for(let i=-1;i<=1;i++){
      const h=r*(i===0?1:.58),x=i===0?0:-8,y=i*r*.8;
      c.fillStyle=i?'#5ea4fa':'#8defff';
      c.beginPath();c.moveTo(x+1.9*h,y);c.lineTo(x,y-h*.68);
      c.lineTo(x-2*h,y);c.lineTo(x,y+h*.68);c.fill();
      streak(c,'#e8fdff',1.4,x-h*1.8,y,x+h*1.9,y);
    }
  }else if(briar){
    light(c,color,0,0,s.charge?29:19);
    for(let i=0;i<5;i++){
      const a=i*1.257+t*10;
      const x=Math.cos(a)*(s.charge?11:8),y=Math.sin(a)*(s.charge?10:6);
      c.fillStyle=i%2?'#56e58f':'#9cd445';c.beginPath();c.moveTo(x,y);
      c.lineTo(x*.55-y*.28,y*.55+x*.28);c.lineTo(0,0);c.lineTo(x*.55+y*.28,y*.55-x*.28);c.fill();
    }
    c.fillStyle='#fff6aa';c.fillRect(-2,-2,4,4);
  }else if(!arrow){
    const r=s.charge?7:4;light(c,color,0,0,r*3.4);
    c.fillStyle=color;c.beginPath();c.ellipse(0,0,r*1.2,r,0,0,tau);c.fill();
    c.fillStyle='#fffce0';c.fillRect(-2,-2,4,4);
  }
  const count=seeking||s.charge?21:magic||arrow?15:11;
  for(let j=0;j<count;j++){
    const u=(j*.173+t*2.8)%1;c.globalAlpha=(1-u)*.85;
    c.fillStyle=j%2?color:'#ffecbd';
    const y=Math.sin(j*13+s.id)*u*(arrow?5:10);
    c.fillRect(Math.round(-u*(s.hostile?26:seeking?52:38)),Math.round(y),2,1+j%2);
  }
  c.restore();
}
