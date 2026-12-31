import {MAPS} from './world.js?build=portfolio-demo-moonlit-133';
import {restorationGate} from './temple-gates.js?build=portfolio-demo-moonlit-133';
import {drawGreatBrazier} from './great-brazier.js?build=portfolio-demo-moonlit-133';
import {createRestorationLandscape} from './restoration-landscape.js?build=portfolio-demo-moonlit-133';

const chapters=[
  ['temple','Temple of Thorns','Hollowwood','hollowwood-banner.webp','#ffe18b','#88f6af'],
  ['salt','Temple of Salt','Drowned Coast','drowned-coast.webp','#88f6ff','#a3baff'],
  ['ash','Temple of Ash','Cinder March','cinder-march.webp','#ffc273','#ff5738']
];
const TAU=2*Math.PI;
const clamp=x=>Math.min(1,Math.max(0,x));
function ease(x){const q=clamp(x);return q*q*(3-2*q);}
function shine(c,x,y,r,color,a){
  if(a<=0||r<=0)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.save();c.globalAlpha=clamp(a);c.globalCompositeOperation='lighter';
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function caption(c,w,h,label,y,alpha,size){
  if(alpha<=0)return;
  c.save();c.globalAlpha=clamp(alpha);
  c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px Georgia,serif';
  c.shadowColor='#050514';c.shadowBlur=7;c.lineWidth=3;c.strokeStyle='#0a101bb0';c.fillStyle='#fff3cc';
  c.strokeText(label,w/2,y*h,w*.88);c.fillText(label,w/2,y*h,w*.88);c.restore();
}

// A close shot of the same brazier used in the room, framed by the party.
import {kindle as kindleHD} from './ue-kindle.js?build=portfolio-demo-moonlit-133';
function kindle(c,w,h,t,theme,image,heroes,drawHero){
  if(kindleHD(c,w,h,t,theme,image,heroes,drawHero))return;
  const [zone,title,, ,gold,accent]=theme;
  const ignite=ease((t-1.24)/.56),rise=ease((t-2.35)/1.45);
  const scale=Math.min(h/393,w/368)*(.93+.11*ease(t/2.7)-rise*.16);
  const floor=h*.764,mid=w*.5;
  c.fillStyle='#071322';c.fillRect(0,0,w,h);
  if(image.naturalWidth){
    c.drawImage(image,0,0,image.naturalWidth*.54,image.naturalHeight,0,0,w,h*.81);
  }
  const facadeScale=h/133*(1.03+t*.011);
  c.save();c.translate(w*.72,h*.72);c.scale(facadeScale,facadeScale);
  restorationGate(c,chapters.indexOf(theme)+1,MAPS[['forest','coast','cinder'][chapters.indexOf(theme)]],t);
  c.restore();
  const dusk=c.createLinearGradient(0,0,0,h);
  dusk.addColorStop(0,'#040917b9');dusk.addColorStop(.52,ignite>.5?'#080c207c':'#060922ac');
  dusk.addColorStop(.78,'#080916ff');c.fillStyle=dusk;c.fillRect(0,0,w,h);
  c.save();c.translate(mid,floor);c.scale(scale,scale);
  // Receding rows of fitted basalt on the temple platform.
  const extent=w/scale/2;
  for(let j=-5;j<16;j++){
    const y=j*14,cell=41+j*1.6;
    for(let i=-Math.ceil(extent/cell)-1;i<=Math.ceil(extent/cell);i++){
      const x=(i+.5*(j&1))*cell;
      c.fillStyle=['#151729','#202334','#252437','#191c2c'][Math.abs(i*27+j*13)%4];
      c.fillRect(x,y,cell-1,13);
      c.fillStyle='#61627e52';c.fillRect(x,y,cell-2,1);
    }
  }
  const sun=.5+.5*Math.sin(t*6);
  shine(c,0,-106,211,accent,.07+.32*ignite);
  c.save();c.scale(1,.37);
  for(const r of [124,131,174,179]){
    c.strokeStyle=gold;c.globalAlpha=.17+ignite*.53;c.lineWidth=1.7;
    c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
  }
  for(let i=0;i<48;i++){
    c.rotate(TAU/48);
    c.fillStyle=i%3?accent:gold;c.globalAlpha=.18+.65*ease(t*1.7-i/48);
    c.fillRect(-1,135,2,i%3?8:24);
    if(!(i%3)){c.fillRect(-6,152,12,3);c.fillRect(-2,161,4,5);}
  }
  for(let i=0;i<3;i++){
    const travel=clamp((t-1.32-i*.44)/1.18);
    if(travel>0&&travel<1){
      c.globalAlpha=1-travel;c.strokeStyle=i%2?accent:gold;c.lineWidth=6*(1-travel)+.6;
      c.beginPath();c.arc(0,0,55+travel*610,0,TAU);c.stroke();
    }
  }
  c.restore();
  drawGreatBrazier(c,0,0,zone,t,ignite);
  const count=heroes.length;
  for(const [i,p] of heroes.entries()){
    const side=i%2?1:-1,step=Math.floor(i/2),maxX=Math.min(extent*.84,227);
    const x=count===1?-78:side*Math.min(maxX,77+step*(maxX-77)/2);
    const y=50-3*step*step;
    c.save();c.translate(x,y);c.scale(-side*.95,.95);
    drawHero(c,0,0,p.classId,{...p,facing:0,runTime:t,down:false,charging:false,rolling:false,attackAt:-10,poseAt:-10});
    c.restore();
  }
  c.globalCompositeOperation='lighter';
  for(let i=0;i<96;i++){
    const f=(t*(.32+(i%9)*.018)+i*.618)%1,a=i*2.398+t*1.15,r=16+(1-f)*(120+i%83);
    const x=ignite?Math.cos(a)*f*115:r*Math.cos(a),y=ignite?-117-f*236:-118+r*Math.sin(a)*.68;
    c.globalAlpha=(.36+.56*sun)*Math.sin(f*Math.PI);
    c.fillStyle=i%3?gold:accent;c.fillRect(Math.round(x),Math.round(y),i%3?2:3,2+Math.floor(ignite*3));
  }
  c.globalAlpha=1;
  if(t>2.37){
    const b=ease((t-2.37)/.53);
    for(let i=0;i<16;i++){
      const half=(4+i*.67+rise*62)*b,dx=Math.sin(i*44)*half*(2+sun);
      c.fillStyle=i%4?gold:accent;c.globalAlpha=.05+b*.14;
      c.beginPath();c.moveTo(-5,-122);c.lineTo(dx-half,-h/scale);c.lineTo(dx+half,-h/scale);c.lineTo(5,-122);c.fill();
    }
  }
  c.restore();
  shine(c,mid,floor-120*scale,Math.min(w,h)*.72,gold,.58*Math.exp(-(((t-1.48)/.18)**2))+.26*rise);
  caption(c,w,h,title,.119,ease(t/.55)*(1-ease((t-1.9)/.72)),Math.min(27,w*.061));
}

export function createRestoration(packet,drawHero){
  const chapter=packet.chapter??1,theme=chapters[chapter-1];
  const image=new Image();image.src='./art/'+theme[3];
  const heroes=packet.party.filter(p=>p.connected).slice(0,6);
  const landscape=createRestorationLandscape(chapter,packet);
  let warmed=false;
  return function draw(c,w,h,t,reduced=false){
    c.save();c.imageSmoothingEnabled=false;
    const local=t;
    // Build the painted map under the opening fade, before ignition.
    if(!warmed){landscape(c,w,h,0);warmed=true;}
    if(local<4)kindle(c,w,h,reduced?2.0:local,theme,image,heroes,drawHero);
    else landscape(c,w,h,reduced?4.65:Math.min(5,local-4));
    // The crest of the rising flame bridges the cut to the outdoor view.
    const flash=reduced?0:ease((local-3.52)/.47)*(1-ease((local-4.02)/.65));
    if(flash){c.globalAlpha=flash;c.fillStyle='#fff5ce';c.fillRect(0,0,w,h);c.globalAlpha=1;}
    const reveal=ease((local-7.34)/.95);
    if(reveal){
      const shade=c.createLinearGradient(0,h*.55,0,h);
      shade.addColorStop(0,'#07091900');shade.addColorStop(1,'#070919dc');
      c.fillStyle=shade;c.fillRect(0,h*.55,w,h*.45);
      caption(c,w,h,theme[2],.781,reveal,Math.min(59,h*.065,w*.081));
      caption(c,w,h,'L I G H T   R E S T O R E D',.861,reveal,Math.min(21,h*.023,w*.032));
    }
    c.globalAlpha=local<.32?1-local/.32:ease((local-9)/.5);
    c.fillStyle='#050711';c.fillRect(0,0,w,h);c.restore();
  };
}
