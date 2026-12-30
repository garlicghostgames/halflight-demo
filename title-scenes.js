// Title scenes use the illustration's own coordinates. CSS handles the still
// artwork and the copy, including reduced motion and chapters with no scene yet.
import {menuWeather} from './menu-weather.js?build=portfolio-demo-shoreline-127';
const W=910,H=337,TAU=Math.PI*2;
const cycle=x=>x-Math.floor(x);
const noise=i=>cycle(Math.sin(15.17*i+3.74)*43837.291);
const {sin,cos,round}=Math;
export function bannerFrame(w,h,px=.5,py=.5,chapter=0){
 const sw=chapter===2?2172:W,sh=chapter===2?724:H,scale=Math.max(w/sw,h/sh);
 return {scale,x:(w-sw*scale)*px,y:(h-sh*scale)*py};
}
export function cloudVeil(){
 // Cache the soft edges of a bank of cloud once instead of building gradients per frame.
 const bank=document.createElement('canvas');bank.width=234;bank.height=50;
 const c=bank.getContext('2d');
 for(let i=0;i<54;i++){
  const x=20+noise(i)*194,y=28+sin(x*.12)*3+noise(i+66)*10-7,r=7+noise(i+25)*12;
  const a=c.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,'#96c4ef99');a.addColorStop(.64,'#7596c477');a.addColorStop(1,'#7596c400');
  c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r);
 }
 c.globalCompositeOperation='destination-in';
 const fade=c.createLinearGradient(0,0,234,0);
 for(const [at,color] of [[0,'#0000'],[.3,'#000'],[.62,'#000'],[1,'#0000']])fade.addColorStop(at,color);
 c.fillStyle=fade;c.fillRect(0,0,234,50);
 return bank;
}
function glow(c,x,y,r,color,strength){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(.48,color+'77');g.addColorStop(1,color+'00');
 c.globalAlpha=strength;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1;
}
function trail(c,points,close=false){
 c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
 if(close)c.closePath();
}
function sky(c,t,sea,cloud){
 c.save();
 const border=sea?[[230,0],[910,0],[910,98],[832,88],[768,116],[716,136],[680,111],[677,49],[659,6],[644,56],[641,97],[605,83],[581,126],[543,134],[484,201],[301,177]]:
 [[267,0],[461,0],[493,46],[580,66],[582,94],[542,91],[515,127],[444,139],[331,189]];
 trail(c,border,true);c.clip();
 const x=sea?498:464,y=sea?103:93;
 glow(c,x,y,64,'#deefff',.12+.08*sin(.95*t));
 for(let i=0;i<64;i++){
  const a=noise(i)*550+340,b=noise(i+74)*(sea?100:64);
  c.globalAlpha=.45+.42*sin(t*(1+noise(i)*2)+i*6);c.fillStyle=i%5?'#b6ddff':'#fff6d3';
  c.fillRect(round(a),round(b),1.2,1.2);
 }
 for(let i=0;i<6;i++){
  c.globalAlpha=(i%2?.27:.17)*(.85+.15*sin(t*.6+i));
  const speed=i%2?7:12;
  const pos=cycle((t*speed+i*173)/935)*935+73;
  c.drawImage(cloud,pos,(i%3)*34+(sea?0:7)+sin(i+t*.3)*2,240+(i%3)*46,46);
 }
 c.globalAlpha=1;
 for(let i=0;i<4;i++){
  const s=cycle(t/15+.29-i*.018);
  const bx=330+s*399,by=(sea?107:93)-s*60+sin(s*TAU*1.4+i*.43)*5+(i%2?i*3:-i*3);
  if(bx>630||bx<342)continue;
  const k=(i?.72:1)*(sea?1.12:1.02),wing=sin(10.4*t+i*1.6)*2.8-1.4;
  c.save();c.translate(round(bx),round(by));c.scale(k,k);
  c.fillStyle=sea?'#e5edff':'#0a1928';c.globalAlpha=sea?.9:.96;
  trail(c,[[-7,wing-1],[-3,wing*.9],[-.4,-.3],[2,-1],[6,wing-2],[4,wing*.7+1],[1,.8],[-.5,1.7],[-4,wing*.6+.6]],true);c.fill();
  c.restore();
 }
 c.restore();
}
function lanterns(c,t,lights){
 c.save();c.globalCompositeOperation='lighter';
 for(const [i,[x,y,r]] of lights.entries()){
  const phase=i*6.2+t*(1.62+noise(i));
  const a=.27+.125*sin(phase)+.061*sin(phase*2.6)+.038*sin(phase*6.4);
  glow(c,x,y,r,'#ff9622',a);
  glow(c,x,y,r*.38,'#ffe06c',a*.6);
 }
 c.restore();
}
const canopy=[[388,0,1],[428,3,.96],[459,4,1.08],[488,-7,1.35],[527,21,.82],[565,7,.66],[580,29,.87],[609,23,.65],[839,3,.8],[872,24,.95],[906,21,.94],[904,78,.78]];
const leafColors=['#163b36','#25503b','#316a43','#5e8741','#9dae45','#69953b','#34633d'];
function leaf(c,x,y,alpha,color,lit){
 c.save();c.translate(round(x),round(y));c.rotate(alpha);
 c.fillStyle=color;c.fillRect(-3,0,6,2);c.fillRect(-2,-1,3,1);
 c.fillStyle=lit;c.fillRect(0,-1,2,1);c.fillRect(3,0,1,1);c.restore();
}
const groveLamps=[[688,116,34],[646,143,13],[723,142,12],[679,189,13],[696,191,14],[652,184,8],[740,109,7],[690,206,24]];
function hollowwood(c,t){
 lanterns(c,t,groveLamps);
 for(const [i,[x,y,size]] of canopy.entries()){
  const bend=sin(t*1.74+i*.75)+.55*sin(t*3.23+i*.5);
  c.save();c.translate(x,y);c.rotate(.33+bend*.105);c.scale(size,size);
  c.strokeStyle='#091d25';c.lineWidth=2;
  trail(c,[[0,0],[-4,9],[-14,17],[-22,19]]);c.stroke();
  for(let j=0;j<21;j++){
   const s=j/20,k=i*70+j;
   const xx=-s*22+noise(k)*17-9,yy=5+16*s+noise(k+28)*12-6;
   const a=(j%2?1:-1)*(.56+noise(k))+.28*sin(t*2.5+k)+bend*.22;
   leaf(c,xx,yy,a,leafColors[Math.floor(noise(k+9)*5)],leafColors[3+j%4]);
  }
  c.restore();
 }
 // Wind, gravity and the leaf's own tumbling phase act at different rates.
 for(let i=0;i<17;i++){
  const age=cycle(t/(7+noise(i)*6)+noise(i+30));
  const x=373+noise(i+60)*449+age*173+sin(age*18+i)*19,y=age*346+6+9*sin(age*10+i);
  c.globalAlpha=Math.min(1,age*12,(1-age)*8)*.9;
  leaf(c,x,y,t*2.5+i*2.7,leafColors[(i%4)+2],i%2?'#d4cf69':'#9db949');
 }
 c.globalAlpha=1;
 for(let i=0;i<23;i++){
  const phase=t*.78+i;
  const x=385+noise(i+35)*537+sin(phase)*12,y=216+noise(i+5)*103+cos(phase*1.31)*11;
  const a=Math.max(0,.18+.76*sin(t*1.45+i*15.5));
  if(!a)continue;
  glow(c,x,y,6,'#abd953',a*.46);
  c.globalAlpha=a;c.fillStyle='#ffffa5';c.fillRect(round(x),round(y),1.8,1.8);c.globalAlpha=1;
 }
 for(const [x,y] of [[793,256],[418,262]]){
  glow(c,x,y,19,'#bb7aff',.19+.14*sin(t*2+x));
 }
}
const coastLamps=[[663,64,28],[622,137,23],[644,188,11],[578,226,14],[664,218,7],[706,156,8],[832,175,7],[868,148,7],[886,162,7]];
function surf(c,t){
 c.save();
 trail(c,[[195,251],[455,255],[466,247],[498,264],[657,274],[710,243],[703,276],[628,337],[191,337]],true);c.clip();
 // Near swells have longer crests and move faster than the horizon.
 for(let i=0;i<180;i++){
  const depth=noise(i),speed=1.5+depth*2,phase=t*speed*.82+i;
  const x=197+cycle(noise(i+187)+t*(.009+depth*.024))*520;
  const y=253+depth*depth*86+sin(phase)*depth*2;
  const reflection=Math.abs(x-476+depth*14)<8+depth*37;
  const width=2+depth*14+noise(i+321)*8;
  c.globalAlpha=(reflection?.53:.34)*(.57+.42*sin(phase+i*8));
  c.fillStyle=reflection?'#ffde9a':x>560?'#84f8ff':'#7bc6f4';
  for(let j=0;j<3;j++)c.fillRect(round(x+j*width*.33),round(y+sin(phase+j)*depth*1.9),round(width/3)+1,1+Number(depth>.87));
 }
 c.restore();
 // Each breaker climbs the rocks, scatters into droplets and recedes.
 for(const [i,[x,y]] of [[678,267],[702,251],[819,248],[737,242]].entries()){
  const s=cycle(t/(2.7+i*.21)+i*.38);
  for(let j=0;j<36;j++){
   const h=(5+noise(j)*23)*4*s*(1-s);
   const dx=(noise(j+25)-.42)*(28+s*17);
   c.globalAlpha=sin(Math.PI*s)*.8;c.fillStyle=j%3?'#c1fbff':'#5bbadf';
   c.fillRect(round(x+dx+7*s),round(y-h+sin(j)*5-dx*.58),1+noise(j),1.7);
  }
 }
 c.globalAlpha=1;
}
function drownedCoast(c,t){
 surf(c,t);
 lanterns(c,t,coastLamps);
 // The beacon turns about its lantern, widening as it faces the viewer.
 const phase=t*.84,dx=cos(phase),sweep=sin(phase);
 // The still painting shows the lamp pointing east. Return the sky
 // behind it to twilight as the light swings away from that bearing.
 c.save();c.translate(680,64);c.scale(11.2,1);
 const night=c.createRadialGradient(9,0,2,9,0,17);
 night.addColorStop(0,'#13224a');night.addColorStop(.57,'#14264afc');night.addColorStop(1,'#15244800');
 c.globalAlpha=.99-Math.max(0,dx)**20*.96;c.fillStyle=night;c.fillRect(-.2,-18,21,36);c.restore();
 c.save();c.translate(663,63);c.rotate(Math.atan2(sweep*.23,dx));
 const span=245*Math.hypot(dx,sweep*.23),spread=8+23*Math.abs(sweep);
 const beam=c.createLinearGradient(0,0,span,0);
 beam.addColorStop(0,'#ffe8a1b0');beam.addColorStop(.36,'#ffd16d55');beam.addColorStop(1,'#ffce7d00');
 c.globalCompositeOperation='lighter';c.fillStyle=beam;c.globalAlpha=.78+.21*sweep;
 trail(c,[[0,-3],[span,-spread],[span,spread],[0,3]],true);c.fill();
 c.restore();
 glow(c,663,64,39,'#ffcd67',.48+.26*sweep);
 for(const [i,[x,y]] of [[515,212],[602,222],[696,246],[886,188],[745,292]].entries()){
  const a=sin(t*1.3+i);
  glow(c,x,y,17,'#a557ff',.22+.13*a);
  for(let j=0;j<7;j++){
   const p=cycle(i+noise(j)+t*.35);
   c.globalAlpha=.8*sin(Math.PI*p);c.fillStyle='#c790ff';
   c.fillRect(round(x+11*sin(p*3+j)+a*5),round(y-p*23),1.4,1.6);
  }
  c.globalAlpha=1;
 }
}

export function drawTitleScene(c,chapter,time,frame,cloud){c.clearRect(0,0,c.canvas.width,c.canvas.height);if(chapter!==0&&chapter!==1)return;c.save();c.translate(frame.x,frame.y);c.scale(frame.scale,frame.scale);sky(c,time,chapter===1,cloud);if(chapter===0)hollowwood(c,time);else drownedCoast(c,time);c.restore();}
export function titleScenes(banner){
 if(!banner||typeof IntersectionObserver==='undefined'||typeof ResizeObserver==='undefined')return ()=>{};
 const canvas=document.createElement('canvas'),context=canvas.getContext('2d');
 if(!context)return ()=>{};
 canvas.className='title-scenery';canvas.setAttribute('aria-hidden','true');banner.prepend(canvas);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false,chapter=-1,frame,cloud,elapsed=0;
 function paintBanner(seconds){
  elapsed=seconds;
  if(visible&&frame&&!canvas.hidden)drawTitleScene(context,chapter,elapsed,frame,cloud??=cloudVeil());
 }
 const weather=menuWeather(banner.closest('#front'),reduced,paintBanner);
 function sync(){
  const w=banner.clientWidth,h=banner.clientHeight;
  const on=visible&&!document.hidden&&!reduced.matches&&window.hfMenuMotion!==false&&w&&h&&(chapter===0||chapter===1);
  canvas.hidden=!on;
  if(!on)return;
  const scale=Math.min(devicePixelRatio||1,2,2172/w);
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  const style=getComputedStyle(banner);
  frame=bannerFrame(canvas.width,canvas.height,parseFloat(style.backgroundPositionX)/100,parseFloat(style.backgroundPositionY)/100,chapter);
  paintBanner(elapsed);
 }
 window.addEventListener('hf-vista-ready',sync);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(banner);
 new ResizeObserver(sync).observe(banner);
 reduced.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 return index=>{chapter=index;sync();weather(index)};
}
