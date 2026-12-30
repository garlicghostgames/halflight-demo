import {warning,lineCue,volley,impactCircle} from './warning-ink.js?build=portfolio-demo-inventory-128';
// One deterministic pattern drives the preview and the authoritative volleys.
const tau=2*Math.PI;
export function planCast(e){
  const phase=e.phase;
  const cycle=phase===1?['nova','roots','slam','rush','summon']:
    phase===2?['cross','fissure','ring','riftRush','summon','nova','roots']:
    ['spiral','starfall','collapse','darkRush','summon','spiral','roots','cross'];
  const mode=cycle[e.pattern%cycle.length],sign=e.pattern%2?-1:1;
  const waves=mode==='spiral'?7:mode==='cross'?5:mode==='nova'?4:0;
  const timing={rush:.94,riftRush:1.02,darkRush:1.1,collapse:1.33,starfall:1.08,
    ring:1.12,fissure:1.02,slam:.96,summon:1.22};
  return {mode,waves,phase,x:e.x,y:e.y,axis:e.castDir+sign*(.72+.13*Math.sin(e.pattern*2)),
    span:[.29,.22,.18][phase-1],count:mode==='cross'?3:2,
    twist:mode==='spiral'?sign*.145:mode==='cross'?sign*.105:0,
    speed:8.65+phase*.68,spacing:phase===3?.22:.26,
    wind:timing[mode]??1.18-.08*phase};
}
export const laneAxis=(cast,wave)=>cast.axis+wave*cast.twist;
export function directionsFor(cast,wave){
  const n=cast.mode==='spiral'?36:24+cast.phase*4,angles=[];
  const axis=laneAxis(cast,wave),period=tau/cast.count;
  for(let i=0;i<n;i++){
    const a=tau*(i+(wave%2)*.5)/n+axis;
    const off=((a-axis+period/2)%period)-period/2;
    if(Math.abs(off)>cast.span+.20)angles.push(a);
  }
  return angles;
}
export const morcantReadDuration=cast=>Math.max(2.1,((cast.waves??0)-1)*(cast.spacing??0)+1.65);
export function bossRead(e,now){
  if(e.transitionUntil>now)return 'Morcant is regenerating · Prepare for phase '+e.phase;
  const cast=e.cast;if(!cast)return '';
  const waiting=e.castUntil>now;
  if(!waiting&&now>e.attackAt+morcantReadDuration(cast))return '';
  if(cast.mode==='summon')return waiting?'Call of the Wild · Watch the green sigils':'The pack has arrived';
  const names={nova:'Briar storm',spiral:'Thorn spiral',cross:'Bramble crossfire'};
  if(cast.waves)return names[cast.mode]+(cast.twist?' · Follow the turning teal lanes':' · Stay in a teal lane');
  if(cast.charge){if(e.rush)return 'Charge incoming · Stay clear of the path';if(!waiting)return 'Morcant recovering · Counterattack';return ({rush:'Rootbound rush',riftRush:'Rift charge',darkRush:'Last Dark stampede'})[cast.mode]+' · Dodge sideways';}
  return ({roots:'Hunting vines · Keep moving past the roots',slam:'Earthshatter · Get outside the ring',fissure:'Vine rupture · Cross the cracks and keep moving',ring:'Crown of thorns · Find a gap in the ring',starfall:'Wild overgrowth · Keep moving out of the circles',collapse:'World collapse · Escape the spreading rings'})[cast.mode]??'Leave the marked ground';
}
export function drawCast(c,e,p,now,screen){
  const cast=e.cast;if(!cast||!bossRead(e,now))return;
  const wind=e.castUntil>now;
  if(cast.charge){
    if(!wind)return;
    const {x,y,dir,length,width}=cast.charge,co=Math.cos(dir),si=Math.sin(dir);
    const pt=(d,s)=>screen(x+co*d-si*s,y+si*d+co*s);
    const corners=[pt(0,width),pt(length,width),pt(length,-width),pt(0,-width)];
    c.save();c.beginPath();corners.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();
    c.fillStyle='#b648446c';c.fill();lineCue(c,warning.danger,1.8);
    const progress=Math.min(1,(now-e.castStart)/cast.wind);
    // An advancing gold point on each rail counts down the charge.
    c.fillStyle=warning.closing;
    for(const side of [-1,1]){
      const tip=pt(length*progress,width*side);
      c.fillRect(tip.x-2,tip.y-2,4,4);
    }
    c.beginPath();
    for(let i=1;i<length;i+=1.7){
      const a=pt(i-.45,-width*.48),b=pt(i+.27,0),d=pt(i-.45,width*.48);
      c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(d.x,d.y);
    }
    lineCue(c,progress>.65?warning.closing:warning.danger,1.4);
    c.restore();return;
  }
  if(!cast.waves||(!wind&&now-e.attackAt>(cast.waves-1)*cast.spacing+1.65))return;
  const point=(a,r)=>screen(cast.x+Math.cos(a)*r,cast.y+Math.sin(a)*r);
  c.save();c.lineWidth=1;
  if(wind){
    c.beginPath();
    for(const angle of directionsFor(cast,0)){
      const a=point(angle,1.4),b=point(angle,9);
      c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
    }
    const progress=Math.min(1,Math.max(0,(now-e.castStart)/cast.wind));
    volley(c,progress);
    // While the floor is armed, reserve jade for the actual safe floor.
    if(cast.field){c.restore();return;}
  }
  // Each traveling band shows the actual opening for its own wave.
  for(let wave=0;wave<(wind||!cast.twist?1:cast.waves);wave++){
    const r=(now-e.attackAt-wave*cast.spacing)*cast.speed;
    if(!wind&&cast.twist&&(r<1.8||r>20))continue;
    const inner=wind||!cast.twist?3:Math.max(3,r-1.2),outer=wind||!cast.twist?17:Math.max(4,r+1.2);
    for(let i=0;i<cast.count;i++){
      const a=laneAxis(cast,wave)+i*tau/cast.count;
      c.beginPath();
      for(const d of [1,-1])for(let j=-8;j<=8;j++){
        const q=point(a+d*j*cast.span/8,d===1?outer:inner);
        c.lineTo(q.x,q.y);
      }
      c.closePath();c.fillStyle='#54b69e42';c.fill();
      lineCue(c,warning.safe,1.45,warning.under);
      const mid=(inner+outer)/2,dir=Math.sign(cast.twist);
      const chevron=dir?[point(a-dir*.06,mid-.63),point(a+dir*.07,mid),point(a-dir*.06,mid+.63)]:
        [point(a-.09,mid),point(a,mid+.7),point(a+.09,mid)];
      c.beginPath();for(const q of chevron)c.lineTo(q.x,q.y);
      lineCue(c,warning.safeEdge,1.4,warning.under);
    }
  }
  c.restore();
}

// Pixel clusters for two alternating missiles. Cache each orientation so a
// full spiral uses only small sprite blits and no per-projectile gradients.
const leaves=[
 ['..aa.................','...abb...............','....abc....aa........','....abbcaabb.........','.....abcbca.....aa...','..aaaaacdccaaaabacaa.','abbbcdddddddeeeeeedca','..aaaaacdccaaaabacaa.','.....abcbca.....aa...','....abbcaabb.........','....abc....aa........','...abb...............','..aa.................'],
 ['......aa.............','...a.aabaa...........','...abbaacaa..aa......','....abcbbca.aca......','....aabcddbcbaaaaa...','..aaaaabcddcccbbaaa..','aaabbbbbcddeeeeedddca','..aaaaabcddcccbbaaa..','....aabcddbcbaaaaa...','....abcbbca.aca......','...abbaacaa..aa......','...a.aabaa...........','......aa.............']
];
const sprites=new Map();
function thornSprite(red,angle){
  const sector=Math.round(angle*32/tau),key=sector+(red?64:0);
  if(sprites.has(key))return sprites.get(key);
  const sprite=document.createElement('canvas');sprite.width=40;sprite.height=40;
  const c=sprite.getContext('2d');
  c.translate(20,20);c.rotate(sector*tau/32);
  const colors=red?['#32142a','#962843','#ec5421','#ffae36','#fff3a7']:['#141d2a','#285537','#73a42f','#c6f454','#ffffd9'];
  const g=c.createRadialGradient(2,0,1,2,0,15);g.addColorStop(0,colors[3]+'b0');g.addColorStop(1,colors[2]+'00');
  c.fillStyle=g;c.fillRect(-16,-16,32,32);
  const mask=leaves[Number(red)];
  for(let y=0;y<mask.length;y++)for(let x=0;x<mask[y].length;x++){
    const id=mask[y].charCodeAt(x)-97;if(id<0)continue;
    c.fillStyle=colors[id];c.fillRect(x-12,y-6,1.2,1.2);
  }
  sprites.set(key,sprite);return sprite;
}
export function forestMissile(c,s,p,b,t,cast,density=1){
  const a=Math.atan2(p.y-b.y,p.x-b.x),red=s.color==='#ff9554';
  const dx=Math.cos(a),dy=Math.sin(a),x=p.x,y=p.y-12;
  const r=cast?Math.hypot(s.x-cast.x,s.y-cast.y):8;
  const half=10+Math.round(6*Math.min(1,Math.max(0,(r-2.1)/2.6)));
  if(half===10){c.drawImage(thornSprite(red,a),x-10,y-10,20,20);return;}
  c.fillStyle='#0d0f2285';c.fillRect(x-4,y+11,8,3);
  const count=Math.round(6*density);
  for(let i=0;i<count;i++){
    const q=(i*.618+t*2.2+s.id*.173)%1,d=7+q*17,w=Math.sin(s.id+i*17+t*10)*(1+4*q);
    c.fillStyle=q>.7?(red?'#ff803869':'#90c96362'):i%3===0?'#fff5b7':red?'#ff804bcf':'#b8ee5dcb';
    c.fillRect(Math.round(x-dx*d+dy*w),Math.round(y-dy*d-dx*w),q>.68?1:2,q>.45?1:2);
  }
  c.drawImage(thornSprite(red,a),x-half,y-half,half*2,half*2);
}
export function summonMarks(c,e,now,screen,density=1){
  const q=(now-e.castStart)/e.cast.wind,sea=e.zone==='salt';
  const color=sea?'#84bbcc':'#bfcd83';
  c.save();
  for(const spot of e.cast.summons){
    const p=screen(spot.x,spot.y);c.save();c.translate(p.x,p.y);
    c.strokeStyle=color;c.fillStyle=sea?'#17529182':'#43561f96';
    c.beginPath();c.ellipse(0,0,21,11,0,0,tau);c.fill();lineCue(c,color);
    c.lineWidth=2;c.beginPath();c.ellipse(0,0,16,8,0,-Math.PI/2,-Math.PI/2+q*tau);c.stroke();
    const n=Math.round(12*density);
    for(let i=0;i<n;i++){
      const a=i*tau/n+q*3;
      c.fillStyle=color;c.fillRect(Math.round(Math.cos(a)*19),Math.round(Math.sin(a)*9-(q+i*.16)%1*24),2,3);
    }
    c.beginPath();c.moveTo(-5,-6);c.lineTo(0,-12);c.lineTo(5,-6);c.lineTo(0,0);c.closePath();c.stroke();c.restore();
  }
  c.restore();
}
export function rootTell(c,h,p,now,screen,density=1){
  const u=Math.min(1,Math.max(0,(now-h.marked)/(h.hit-h.marked)));
  const rx=h.r*17*Math.SQRT2,ry=h.r*9*Math.SQRT2;
  c.save();
  if(h.vineX!=null){
    const start=screen(h.vineX,h.vineY),dx=p.x-start.x,dy=p.y-start.y;
    c.beginPath();c.moveTo(start.x,start.y);
    for(let k=1;k<=12;k++){
      const t=k/12,w=Math.sin(t*tau)*.095;
      c.lineTo(start.x+dx*t-dy*w,start.y+dy*t+dx*w);
    }
    c.lineWidth=6;c.strokeStyle='#291722';c.stroke();
    c.lineWidth=3;c.strokeStyle='#97973c';c.stroke();c.lineWidth=1;c.strokeStyle='#f7dd77';c.stroke();
  }
  c.translate(p.x,p.y);
  // Keep the damage footprint clear beneath the thorns. Pulses of sap
  // run down the coils and disappear at ground level just before impact.
  const count=Math.round(9*density);
  for(let i=0;i<count;i++){
    const a=i*2.4+h.id+u*.65,v=(u*1.6+i*.618)%1;
    const r=1-.68*v;
    const x=Math.round(Math.cos(a)*rx*r),y=Math.round(Math.sin(a)*ry*r-v*(6+u*8));
    c.fillStyle=i%2?h.color:'#ffe09f';c.fillRect(x,y,1,2);
    if(v>.52&&v<.78)c.fillRect(x-1,y,3,1);
  }
  impactCircle(c,{x:0,y:0},rx,ry,u);
  for(let j=0;j<5;j++){
    const a=j*1.257+h.id,x=Math.cos(a)*rx*.66,y=Math.sin(a)*ry*.66;
    c.fillStyle='#33182a';c.beginPath();c.moveTo(x-3,y);c.lineTo(x+2,y-4-u*12);c.lineTo(x+3,y);c.fill();
    c.fillStyle=u>.72?warning.closing:warning.danger;c.fillRect(Math.round(x),Math.round(y-4-u*12),2,4);
  }
  c.restore();
}
