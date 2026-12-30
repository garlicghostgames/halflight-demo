import {approaches} from './temple-paths.js?build=portfolio-demo-shoreline-127';
import {ISO_TILE_X as X,ISO_TILE_Y as Y} from './isometric-movement.js?build=portfolio-demo-shoreline-127';
import {templeOpen} from './temple-gates.js?build=portfolio-demo-shoreline-127';

const layouts={...approaches,cinder:{cx:168,start:27,end:58,door:23}};
const colors={
  coast:['#0d1425','#192336','#28394e','#435573','#7589a6','#b2ccd6','#6ae3ff'],
  cinder:['#190e1d','#2b1a2d','#543043','#775061','#a66a62','#fd9750','#ff4925']
};
const {round,sin,cos,PI}=Math;
const cache=new Map();
function line(c,col,x,y,u,v,width=1){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(round(x),round(y));c.lineTo(round(u),round(v));c.stroke();
}
function pixel(c,col,x,y,w=1,h=1){c.fillStyle=col;c.fillRect(round(x),round(y),w,h);}
function diamond(c,col,x,y,w,h){
  c.fillStyle=col;c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.closePath();c.fill();
}
// Build stable masonry once in the same projection as the walkable surface.
// Open arches reveal the live waves or lava underneath.
function masonry(zone,n,r){
  const p=colors[zone],img=document.createElement('canvas');
  const left=(n+r)*X+22,top=r*Y+35;
  img.width=left+r*X+23;img.height=top+(n+r)*Y+134;
  const c=img.getContext('2d');c.translate(left,top);
  let seed=713;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const ash=zone==='cinder',count=ash?Math.round(n/6):zone==='coast'?4:3,span=n*X/count;
  const edge=(u,offset=0)=>[(r-u)*X,(r+u)*Y+offset];
  const log=(s,a,b,h,color,width)=>line(c,color,(s-a)*X,(s+a)*Y+h,(s-b)*X,(s+b)*Y+h,width);
  for(let i=0;i<=n*X;i++){
    const u=i/span%1,depth=round((ash?97:40)-(ash?74:26)*Math.sqrt(Math.max(0,1-((u-.5)*2.35)**2)));
    const x=r*X-i,y=round(r*Y+i*Y/X);
    pixel(c,'#0c0c1d9c',x-3,y+3,4,depth+8);
    for(let h=0;h<depth;h++){
      const j=(h%6===5||(i+Math.floor(h/6)%2*5)%11===0)?0:h>31?1:1+Math.floor(rand()*1.51);
      pixel(c,p[j],x,y+h);
    }
    if(ash){
      pixel(c,'#170e22ce',x,y+depth,1,7);
      pixel(c,'#ffa038',x,y+depth,1,1);
      pixel(c,'#410f20aa',x,y+depth-10,1,8);
      if(depth>51)pixel(c,'#d94d2499',x,y+depth-23,1,23);
    }
    pixel(c,p[3],x,y+depth-5,1,4);pixel(c,p[4],x,y+depth-6);
    if(i%7<2)pixel(c,p[1],x,y+depth-6,1,6);
  }
  for(let i=0;i<=count;i++){
    const [x,y]=edge(i*n/count);
    const height=ash?96:36;
    if(ash){
      diamond(c,'#882127',x,y+height+3,24,11);
      diamond(c,'#ff9e33',x,y+height,22,10);
      diamond(c,'#351326',x,y+height-2,20,10);
    }
    diamond(c,p[0],x,y+height,16,8);diamond(c,p[3],x,y+height-3,15,7);
    for(let k=1;k<=height/6;k++){
      const m=y+height-k*6;pixel(c,p[0],x-9,m,19,7);
      pixel(c,p[2],x-8,m,8,6);pixel(c,p[1],x,m,9,6);pixel(c,p[3],x-8,m,1,5);
    }
    if(ash){
      for(let j=0;j<4;j++)diamond(c,p[3],x,y+height-4-j*2,17-j,5);
      line(c,'#ff873b',x-9,y+height-14,x-9,y+height-43);
    }
    diamond(c,p[4],x,y,13,6);
  }
  if(ash){
    // This deck is separate from the flowing river, including the span
    // conjured by the kilns. The walkable plane is at the level of the banks.
    for(let j=0;j<n;j++)for(let i=-r;i<r;i++){
      const x=(i-j)*X,y=(i+j+1)*Y;
      diamond(c,'#170f20',x,y,18,10);
      diamond(c,'#875051',x,y-1,16,8);
      diamond(c,rand()<.5?'#392333':'#442a38',x,y,16,8);
      for(let k=0;k<30;k++){
        const a=rand()*.85-.425,b=rand()*.85-.425;
        pixel(c,rand()<.48?'#f49a5d37':'#0e0d2948',x+(a-b)*X,y+(a+b)*Y,1+Math.floor(rand()*2));
      }
    }
  }
  for(const side of [-1,1]){
    for(const d of [.98,1.56]){
      log(side*(r-d),0,n,0,p[0]+'ad',3);log(side*(r-d),0,n,-1,'#e0b5719c',1);
    }
    const s=side*r;
    for(let u=0;u<n;u+=.5){
      const v=u+.485;
      log(s,u,v,0,p[0],10);
      log(s,u,v,-3,p[2],9);
      log(s,u,v,-5,p[3+Math.floor(rand()*2)],7);
      log(s,u,v,-8,p[5],1);
    }
  }
  for(let j=0;j<=n;j+=n/count){
    const x=-X*j,y=Y*j;
    for(const side of [-1,1])log(side*(r-1),j,j-.01,0,p[5],3);
    diamond(c,p[0]+'ac',x,y,17,9);diamond(c,'#c7a465',x,y,14,7);
    diamond(c,p[2],x,y,11,6);diamond(c,p[6],x,y,5,3);diamond(c,'#fff1bd',x,y,2,1);
  }
  return {img,left,top};
}
// Bright, low streaks cross from the far side to the near side beneath
// the deck. Every stone pier breaks the stream into a hot eddy.
const streams=Array.from({length:235},(_,i)=>({
  at:i*.285412, rate:.076+(i%11)*.006, depth:i*.618033%1,
  light:.24+.5*((i*3)%13)/13, ink:i%5?'#ff8324':'#fff9ac', width:i%4===0?2:1
}));
function moltenCurrent(c,t,n,s){
  c.save();
  c.globalCompositeOperation='lighter';
  const w=c.canvas.width,h=c.canvas.height;
  for(let i=0;i<streams.length;i++){
    const a=streams[i],u=((a.at+t*a.rate)%1)*17-8,v=a.depth*n;
    const x=(u-v)*X,y=(u+v)*Y+83+3*sin(i*3+t*2);
    if(x+s.x<-24||x+s.x>w||y+s.y<-18||y+s.y>h)continue;
    const l=6+7*(sin(i*5+t)+1);
    c.globalAlpha=a.light*Math.max(0,Math.min(1,(u+8)*.5,(9-u)*.5));
    line(c,a.ink,x,y,x+l,y+l*.53+2*sin(i+t),a.width);
  }
  c.restore();
}
export function prepareCrossing(zone,progress){
  if(globalThis.hfNativeWorld)return;
  if(zone==='coast'&&!cache.has('coast16'))cache.set('coast16',masonry('coast',16,4));
  {}
}
export function layCrossing(c,zone,progress,screen,onScreen,sorted,t){
  const a=layouts[zone];if(!a||zone==='forest')return;
  const {cx,start,end}=a,r=4,ash=zone==='cinder';
  const s=screen(cx,start),open=!ash||templeOpen(progress),n=(open?end:46)-start;
  if(s.x<-185||s.x>c.canvas.width+710||s.y<-501||s.y>c.canvas.height+184)return;
  const native=globalThis.hfNativeWorld;
  if(!native){
  const key=zone+n;
  if(!cache.has(key))cache.set(key,masonry(zone,n,r));
  const {img,left,top}=cache.get(key);
  if(ash){c.save();c.translate(s.x,s.y);moltenCurrent(c,t,end-start,s);c.restore();}
  c.drawImage(img,round(s.x)-left,round(s.y)-top);
  }
  const post=(x,y,side,type)=>{
    const p=screen(x,y);
    if(onScreen(p,57,109,30))sorted.push({crossing:{zone,type,side},p,d:x+y-.1});
  };
  if(native&&ash){
    for(const side of [-1,1]){
      // Keep the older joints and the matching standards in the same places
      // when the final two arches appear over the river.
      const ys=open?[start+19/3,start+38/3,46,52,58]:[start+19/3,start+38/3,46,58];
      for(let i=0;i<ys.length;i++)post(cx+side*r,ys[i],side,i?'standard':'lamp');
    }
    return;
  }
  for(const side of [-1,1]){
    const count=ash?Math.round(n/6):zone==='coast'?4:3;
    for(let i=ash?1:0;i<=count;i++){
      post(cx+side*r,start+i*n/count,side,i===0||i===count||(ash&&i%2===0)?'standard':'lamp');
    }
    if(!open)post(cx+side*r,end,side,'standard');
  }
}
export function drawCrossingPost(c,x,y,post,t,glow){
  const {zone,side,type}=post,p=colors[zone],sea=zone==='coast';
  const tall=type==='standard',h=tall?42:20;
  c.save();c.translate(round(x),round(y));
  if(!globalThis.hfNativeWorld){
  diamond(c,'#0c0a16ac',0,0,17,8);
  for(let i=0;i<h;i++){
    const w=i<5?12:i<9?10:i>h-6?11:8;
    const f=i%7===0?0:i%7===6?3:2;
    pixel(c,p[f],-w,-i,w,1);pixel(c,p[Math.max(f-1,0)],0,-i,w,1);
    pixel(c,p[4],-w,-i,1,1);pixel(c,p[3],0,-i);
    if(i%7===6)diamond(c,p[3],0,-i,w,3);
  }
  diamond(c,p[0],0,-h+1,14,7);diamond(c,p[4],0,-h-2,14,6);diamond(c,p[3],0,-h-3,11,4);
  diamond(c,'#d1954a',0,8-h,3,5);diamond(c,'#fff5bc',0,8-h,1,3);
  }
  const flicker=sin(t*9+x*.03)*.07+sin(t*5-y*.06)*.06;
  if(tall&&!sea){
    line(c,'#201422',side*8,-h,side*8,-h-49,3);line(c,'#ef9f47',side*8,-h,side*8,-h-49);
    diamond(c,'#fbce61',side*8,-h-50,3,6);
    for(let i=0;i<44;i++){
      const dx=side*(9+sin(i*.1)*sin(t*2.6+i*.13)*3),v=-h-44+i;
      if(i<40||i%2)pixel(c,i%17<7?'#781125':'#a91b28',dx+(side<0?-16:0),v,16,1);
      if(i<41){pixel(c,'#ec8744',dx+side*15,v);pixel(c,'#db742e',dx+side*2,v);}
      if(i>7&&i<32)pixel(c,'#ffca68',dx+side*8,v);
      if(i>11&&i<23)pixel(c,'#ffe478',dx+side*(8+5*sin(PI*(i-11)/12)),v,2);
    }
    line(c,'#ffc563',side*6,-h-45,side*28,-h-45,2);
  }
  c.translate(0,-h);
  if(sea){
    pixel(c,'#251d32',-6,-21,13,18);pixel(c,'#bf6829',-5,-19,11,14);
    pixel(c,'#ffcc60',-4,-18,9,12);pixel(c,'#fff7ab',-3,-16,6,8);
    for(const u of [-5,0,5])pixel(c,'#613d2e',u,-19,1,14);
    for(let i=0;i<8;i++)pixel(c,p[i%2?1:3],i-7,-20-i,15-i*2,1);
    pixel(c,'#ffc977',-1,-29,3,4);
  }else{
    diamond(c,'#1c1321',0,-6,12,6);diamond(c,'#eb984d',0,-8,11,4);
    for(let i=0;i<9;i++){
      const u=i*2-8,v=round(7+(9-Math.abs(u))*(1+.59*sin(i+t*8)));
      pixel(c,'#ff5927',u,-7-v,2,v);pixel(c,'#ffbc38',u,-6-v*.8,2,round(v*.74));
      pixel(c,'#fff6af',u,-7-v*.5,2,round(v*.47));
    }
  }
  glow(c,sea?'#ffcc63':'#ff932d',0,-14,tall?42:31,c.globalAlpha*(.59+flicker));
  for(let i=0;i<6;i++){
    const k=(t*.6+i*.618)%1;
    pixel(c,i%2?p[6]:'#fff1ad',sin(t*3+i*7)*9,-18-k*23,1,2);
  }
  c.restore();
}
