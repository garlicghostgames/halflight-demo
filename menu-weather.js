import {useMobileBudget} from './mobile-performance.js?build=portfolio-demo-inventory-128';
// Viewport effects have their own clock because the banner can scroll out of
// view, or disappear while choosing a class. The canvas never receives input.
import {drawWeatherHD,hdWeatherReady} from './ue-weather.js?build=portfolio-demo-inventory-128';
const {sin,cos,round,abs,min,max}=Math;
const fract=n=>n-Math.floor(n);
const seed=Float32Array.from({length:2048},(_,i)=>fract(sin(12.31+i*73.417)*43254.327));
const rnd=i=>seed[i&2047];
const clamp=x=>min(1,max(0,x));
function line(c,color,size,...points){
 c.beginPath();c.moveTo(round(points[0]),round(points[1]));
 for(let i=2;i<points.length;i+=2)c.lineTo(round(points[i]),round(points[i+1]));
 if(size){c.strokeStyle=color;c.lineWidth=size;c.stroke()}
 else{c.fillStyle=color;c.fill()}
}
function glow(c,x,y,r,color,a){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(.3,color+'66');g.addColorStop(1,color+'00');
 c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
// Keep the brightest specks in the margins and out of the reading area.
function strength(x,y,w,h){
 const side=clamp(1-min(x,w-x)/(w*.12)),edge=clamp((y/h-.91)*12);
 const sky=clamp((.22-y/h)*12)*clamp((abs(x/w-.5)-.13)*8);
 return .5+.46*max(side*side,sky,edge);
}
function leaf(c,x,y,angle,tilt,scale,light){
 c.save();c.translate(round(x),round(y));c.rotate(angle);c.scale(scale,scale*tilt);
 c.fillStyle='#13281c';c.fillRect(-6,-1,11,3);c.fillRect(-3,-3,6,7);
 c.fillStyle=light?'#92ab43':'#48875a';c.fillRect(-4,-2,7,5);c.fillRect(1,-1,4,3);c.fillRect(4,-1,2,1);
 c.fillStyle=light?'#d6cf61':'#8dc56d';c.fillRect(-3,-2,5,2);c.fillRect(-5,-1,3,2);
 c.fillStyle=light?'#766831':'#2c6045';c.fillRect(-7,1,6,1);c.fillRect(-2,0,5,1);
 c.restore();
}
function grove(c,w,h,t){
 const small=w<700;
 // Hanging sprays curve into the upper corners. Individual tips sway in gusts.
 for(const sign of [-1,1]){
  c.save();if(sign===1){c.translate(w,0);c.scale(-1,1)}
  const reach=min(365,w*.24),depth=min(118,h*.135,w*.13),shift=sign===1?63:0;
  // Receding layers of shadow, then brighter tips on the nearest boughs.
  for(let b=0;b<3;b++){
   const x1=reach*(1-b*.26),y1=depth*(b*.35+.17);
   const wood=b===1?'#0d1e1d':'#101a19';
   line(c,wood,0,0,-8,x1*.83,-8,x1*.48,y1*.47,x1*.23,y1*.58,0,y1);
   line(c,wood,5,0,y1*.53,x1*.31,y1*.45,x1*.59,y1*.10,x1,y1*.19);
   for(let j=0;j<8;j++){
    const k=shift+b*105+j,u=j/8;
    const x=x1*u,y=y1*(.49-u*.42),sway=sin(t*.86+k)*3;
    const dx=x1*.18+sway,dy=depth*(.13+rnd(k+70)*.18)*(1-u*.52);
    line(c,wood,2,x,y,x+dx*.46,y+dy*.75,x+dx,y+dy);
    for(let n=0;n<13;n++){
     const q=n/12,index=k*17+n;
     const px=x+q*dx+7*rnd(index),py=y+dy*q*(1.65-q*.65);
     const f=.59+.12*sin(t*1.7+index);
     c.globalAlpha=.7+rnd(index)*.29;
     leaf(c,px,py,(n%2?-.23:1.87)+f+rnd(index+810)*.63,.86,(small?.8:1.35)*(.6+rnd(index+29)),index%7===0);
    }
   }
  }
  c.restore();
 }
 // Unbroken shadow under two wind-swept banks of blades. The near bank
 // catches the fireflies along its tips, especially in the taller corners.
 const unit=min(1,h/810,w/750+.26);
 c.globalAlpha=1;c.fillStyle='#081914';c.fillRect(0,h-6,w,6);
 for(let layer=0;layer<2;layer++){
  for(let i=0;i<w/2;i++){
   const x=i*2,k=i+layer*419;
   const tuft=.54+.24*sin(x*.063+layer*3)+.17*sin(x*.156)+.15*sin(x*.021);
   const edge=clamp(1-min(x,w-x)/min(155,.21*w));
   const height=(6+(6+22*tuft+edge*edge*48)*(.34+.79*rnd(k)))*(layer?.74:1)*unit;
   const wind=sin(t*1.41+x*.018)+.4*sin(t*2.64+x*.031);
   const lean=(wind*.18+(rnd(k+881)-.54)*.77)*height;
   const tip=x+lean,y=h-height;
   const color=layer?(i%5?'#0d271c':'#214528'):(i%3?'#27512e':'#486932');
   line(c,color,0,x-3,h,x+lean*.34-1,h-height*.52,tip,y,x+lean*.4+2,h-height*.48,x+3,h);
   if(k%7===0){
    line(c,layer?'#639137':'#93ac48',1,tip,y,tip-lean*.44,y+height*.24);
    if(k%21===0){c.fillStyle='#caca5e';c.fillRect(round(tip),round(y),2,2)}
   }
  }
 }
}
function leaves(c,w,h,t){
 const small=w<700;
 const amount=min(108,max(36,round(w*h/14700)));
 for(let i=0;i<amount;i++){
  const z=rnd(i+101),u=fract(rnd(310+i)+t/(11+z*10)),a=i*2.6+u*21;
  const gust=sin(t*.69+u*3)*28+sin(a)*20;
  const x=fract(rnd(140+i)+u*.18+(gust+17*cos(a*.5))/(w+40))*(w+40)-20;
  const y=u*(h+42)-21+sin(a*1.3)*6;
  c.globalAlpha=strength(x,y,w,h)*(.62+z*.38);
  leaf(c,x,y,i*.81+a*.65+sin(a)*.78,.28+abs(cos(a*1.6))*.72,(small?.54:.76)+z*.64,i%3!==0);
 }
 // Fireflies lift from the grass.
 for(let i=0;i<min(90,w/13);i++){
  const x=rnd(i+802)*w+sin(t*.88+i)*17,y=h-rnd(i+996)**2*h*.5+cos(t+i)*13;
  const a=strength(x,y,w,h)*max(0,sin(t*1.48+i*9.71));
  if(!a)continue;
  glow(c,x,y,10,'#b7f854',a*.6);c.globalAlpha=a;c.fillStyle='#fffc9f';c.fillRect(round(x),round(y),2,2);
 }
}
function gull(c,x,y,s,phase,alpha,dir){
 const beat=sin(phase*7.3)*(.6+.4*sin(phase*1.94)),a=beat*5-1,b=a+sin(phase*7.3-.88)*4;
 c.save();c.translate(round(x),round(y));c.scale(dir*s,s);
 c.globalAlpha=alpha;
 for(const [col,size] of [['#0a243e',3.4],['#b2d2e8',1.9]]){
  line(c,col,size,-12,b-1,-6,a-1,0,0,5,a-1,11,b);
 }
 line(c,'#ffedcd',1.6,-2,-1,2,0,4,-1);
 c.restore();
}
function coast(c,w,h,t){
 // Two flocks bank independently, with a glide between wingbeats.
 for(let i=0;i<14;i++){
  const j=i%7,side=i<7?1:-1,u=fract(t/(side>0?28:39)+(side>0?.22:.135));
  const d=u*(w+350)-104-j*(w<620?15:24);
  const y=min(h*.14,w*.14)*(side>0?.43:.54)+sin(u*12)*h*.026+(j%2?1:-1)*j*(w<620?3:5)+sin(t*.8+i)*4;
  const x=side>0?d:w-d;
  if(x< -30||x>w+30)continue;
  gull(c,x,y,(w<620?.64:1.06)*(.65+rnd(i+28)*.65),t+i*.71,strength(x,y,w,h),side);
 }
 const base=w<760?46:min(73,max(35,h*.061));
 // Pixel columns keep foam crests sharp. The shallower near waves move faster.
 for(let layer=0;layer<3;layer++){
  const speed=t*(1.35+layer*.49),depth=base*(.68-layer*.205);
  const washes=['#194563','#125078','#092640'],foam=['#4686a5','#69c9e0','#98e6f9'];
  for(let x=0;x<w;x+=3){
   const phase=x*.021-speed+layer*3.4,a=sin(phase+sin(x*.008+t*.55))*.48+.26*sin(phase*1.9-speed*.36)+.1*sin(x*.16-speed);
   const rim=clamp(1-min(w-x,x)/min(90,w*.1));
   const y=h-round(depth*(1+a*.39+rim*rim*.8)+2.5*sin(phase*.44+t));
   c.globalAlpha=(w<760?.39:.56)+layer*.12;c.fillStyle=washes[layer];c.fillRect(x,y,3,h-y);
   c.globalAlpha=.47+.38*a;c.fillStyle=foam[layer];c.fillRect(x,y,3,a>.28?3:1);
   if(a>.3){
    c.fillStyle='#d7faff';c.fillRect(x,y-2,3,2);
    const q=fract(t*1.45+rnd(x+layer*116));
    if(q<.8)c.fillRect(x+round(q*13),round(y-62*q*(.8-q)*a),2,2);
   }
  }
 }
 for(let i=0;i<w*.12;i++){
  const x=fract(rnd(i+10)+t*(.021+.041*rnd(i)))*w;
  c.globalAlpha=.26+.23*sin(3*t+i);
  c.fillStyle=i%6?'#87d3ef':'#ffdeab';
  c.fillRect(round(x),h-round(3+rnd(561+i)*base*.43+sin(t*3+i)*2),3+round(rnd(i+86)*16),1);
 }
}
function furnace(c,w,h,t){
 // A broad ruby haze behind the panels, with hot amber confined to the rim.
 // Overlapping pools pulse out of phase so the light travels along the edge.
 const size=min(178,w*.31),rim=min(105,h*.13);
 c.save();c.translate(0,h);c.scale(1,rim/(size*1.6));c.globalCompositeOperation='lighter';
 const count=Math.ceil(w/(size*1.45));
 for(let i=0;i<=count;i++){
  const x=w*i/count,z=sin(t*2.4+i)+.41*sin(t*4.8+i*3.2);
  glow(c,x,size*.08,size*(1.6+.15*z),'#e32a0c',.47+.06*z);
  glow(c,x,0,size*.71,'#fc6c1c',.34+.07*z);
  glow(c,x,0,size*.31,'#ffae43',.26+.05*z);
 }
 c.restore();
 for(const x of [0,w])glow(c,x,h,min(w*.36,h*.31),'#ea350b',.4+.06*sin(t*1.65+x));
}
function cinders(c,w,h,t){
 for(let i=0;i<min(470,100+w*.21);i++){
  const z=rnd(i+815),u=fract(rnd(i)+t/(4+5*rnd(i+161))),speed=i%4?1:.6;
  const y=h*(1.014-u*(.19+z*z*.93)),a=i+u*11.5;
  const x=fract(rnd(i+989)+u*.076+(13*sin(a)+6*cos(a*1.6))/w)*w;
  const heat=min(.68,max(strength(x,y,w,h),clamp((y/h-.87)*7)*.54));
  const alpha=heat*min(1,(1-u)*4)*(.73+.25*sin(t*5+i));
  const r=i%7?1+round(z):2,light=i%4===0;
  if(!(i%3))glow(c,x,y,2+r,'#ff621d',alpha*.35);
  c.globalAlpha=alpha;c.fillStyle=light?'#ffcb72':i%3?'#fa641a':'#cf2d0b';
  c.fillRect(round(x),round(y),r,round((1+speed)*r));
  if(i%7===0){
   c.globalAlpha*=.4;
   c.fillRect(round(x+cos(a)*3),round(y)+6,2,3);
  }
 }
}
// Both canvases sit beneath the menu. Translucent panels reveal the scene
// without allowing a spark or leaf to paint over text and controls.
const motions=[grove,coast,furnace],motes=[leaves,null,cinders];
export function drawMenuWeather(c,chapter,seconds,particles=null,lite=false){
 const {width:w,height:h}=c.canvas;
 c.clearRect(0,0,w,h);
 if(particles)particles.clearRect(0,0,w,h);
 if(!motions[chapter]||!w||!h)return;
 if(drawWeatherHD(c,chapter,seconds,lite))return;
 c.save();motions[chapter](c,w,h,seconds);c.restore();
 if(particles&&motes[chapter]){particles.save();motes[chapter](particles,w,h,seconds);particles.restore()}
}
export function menuWeather(front,reduced,paintBanner){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 const specks=document.createElement('canvas'),particles=specks.getContext('2d');
 if(!front||!c||!particles)return ()=>{};
 canvas.id='menu-weather';specks.id='menu-particles';
 for(const layer of [canvas,specks]){
  layer.className='menu-ambience';layer.hidden=true;layer.setAttribute('aria-hidden','true');
 }
 front.after(canvas,specks);
 const mobile=useMobileBudget();
 let chapter=-1,t=0,id=0,last=0,due=0,cost=0,lag=0,slow=mobile;
 const play=front.querySelector('#front-play');
 const staticCatalog=()=>mobile&&play?.hidden;
 const step=()=>1000/(mobile?20:slow?24:30);
 function paint(){
   const start=performance.now();
   drawMenuWeather(c,chapter,t,specks.hidden?null:particles,slow);
   paintBanner?.(t);
   cost+=.085*(min(36,performance.now()-start)-cost);
 }
 function tick(now){
   if(now>=due-.3){
     const delta=max(0,now-last);
     lag+=.075*(min(95,delta)-lag);
     if(!slow&&(cost>6||lag>45))slow=true;
     if(!mobile&&slow&&cost<3.75&&lag<43)slow=false;
     const delay=step();
     due+=delay;
     if(due<now)due=now+delay;
     t+=min(100,delta)*.001;last=now;paint();
   }
   id=requestAnimationFrame(tick);
 }
 function update(){
  cancelAnimationFrame(id);
  canvas.hidden=front.hidden||document.hidden||reduced.matches||window.hfMenuMotion===false||!motions[chapter];
  specks.hidden=canvas.hidden||hdWeatherReady()||!motes[chapter];
  if(canvas.hidden)return;
  // Bound the cost on 4K and high-density phones, independent of menu zoom.
  const w=canvas.clientWidth,h=canvas.clientHeight,s=mobile?min(.72,960/w,640/h):min(1,1920/w,1152/h);
  for(const layer of [canvas,specks]){
   layer.width=layer.hidden?1:round(w*s);layer.height=layer.hidden?1:round(h*s);
  }
  last=performance.now();due=last+step();paint();
  if(!staticCatalog())id=requestAnimationFrame(tick);
 }
 new MutationObserver(update).observe(front,{attributes:true,attributeFilter:['hidden']});
 if(mobile&&play)new MutationObserver(update).observe(play,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('resize',update);
 window.addEventListener('hf-weather-ready',update);
 window.addEventListener('hf-vista-ready',update);
 document.addEventListener('visibilitychange',update);
 reduced.addEventListener('change',update);
 return index=>{if(index!==chapter){chapter=index;t=0;update()}};
}
