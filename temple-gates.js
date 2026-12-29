// Shared projection with the three native Unreal buildings.
const gates=[{zone:'temple',id:'templedoor',left:0,right:767,x:405,bottom:705,top:418,sill:588,half:43,window:321,torches:[[-87,496],[90,496]],a:'#46e8aa',b:'#166372',c:'#ffedab'},
{zone:'salt',id:'saltdoor',left:769,right:1468,x:1108,bottom:705,top:448,sill:604,half:46,window:311,torches:[[-94,575],[82,575]],a:'#63dbff',b:'#5135a2',c:'#d2ffff'}];
const entry=Object.fromEntries(gates.map(g=>[g.id,g]));
const interior=Object.fromEntries(gates.map(g=>[g.zone,g]));
const scale=1.055,landmarkScale=3.45,pi=Math.PI,TAU=pi*2;
export const elevations=Promise.all(gates.map(async(g,i)=>{
    if(typeof Image==='undefined')return;
    const img=new Image();img.decoding='async';img.src='./ue-monument'+(i+1)+'.png';
    try{await img.decode();g.elevation=img;}catch{}
  }));
  export function templeSurround(c,g,x,y){
    if(globalThis.hfNativeWorld||!g.elevation)return;
    c.drawImage(g.elevation,x-1024/1.5625,y-1456/1.5625,2048/1.5625,1664/1.5625);
  }
  export const templeGate=id=>entry[id];
export const templeOpen=progress=>!!progress.activeSeals?.length&&progress.activeSeals.every(id=>progress.seals?.[id]);
export function restorationGate(c,chapter){
    const g=gates[chapter-1];if(!g?.elevation)return false;
    c.save();c.imageSmoothingEnabled=true;c.drawImage(g.elevation,-93,-132,186,151);c.restore();
    return true;
  }
  function aperture(c){
  c.beginPath();c.moveTo(-1,1);c.lineTo(-1,-.22);
  c.quadraticCurveTo(-1,-.68,0,-1);c.quadraticCurveTo(1,-.68,1,-.22);
  c.lineTo(1,1);c.closePath();
}
function swirl(c,g,x,y,w,h,t,lit){
  c.save();c.translate(x,y);c.scale(w,h);aperture(c);c.clip();
  const alpha=c.globalAlpha;
  const grad=c.createRadialGradient(0,.14,0,0,.14,1.24);
  grad.addColorStop(0,lit?'#fffeed':'#140f23');
  grad.addColorStop(.23,lit?g.a:'#271830');grad.addColorStop(.58,g.b);
  grad.addColorStop(.82,lit?g.a:'#4f3344');grad.addColorStop(1,'#141322');
  c.fillStyle=grad;c.fillRect(-1,-1,2,2);
  c.lineCap='round';
  if(lit){
    for(let i=0;i<4;i++){
      c.strokeStyle=i%2?g.c:'#fffdec';c.globalAlpha=alpha*(i%2?.8:.39);
      c.lineWidth=i%2?.054:.089;c.beginPath();
      for(let j=0;j<30;j++){
        const r=.09+j*.042,a=i*pi/2+r*4.95-t*2.62;
        c.lineTo(Math.cos(a)*r,.14+Math.sin(a)*r*.85);
      }
      c.stroke();
    }
    c.globalAlpha=alpha;aperture(c);c.strokeStyle=g.c;c.lineWidth=.105;c.stroke();
  }else{
    for(const direction of [-1,1]){
      for(const [col,w] of [['#0c0c1a',.29],['#96714f',.16],['#edba69',.066]]){
        c.beginPath();c.moveTo(-1,direction*.55);c.lineTo(1,-direction*.55);
        c.strokeStyle=col;c.lineWidth=w;c.stroke();
      }
    }
    c.fillStyle='#3d1e2a';c.strokeStyle='#fed27f';c.lineWidth=.08;
    c.beginPath();c.ellipse(0,0,.53,.30,0,0,TAU);c.fill();c.stroke();
    c.fillStyle='#ffe5aa';c.beginPath();c.ellipse(0,-.04,.15,.08,0,0,TAU);c.fill();
    c.fillRect(-.085,0,.17,.133);
  }
  c.restore();
}
export function drawTemple(c,g,x,y,t,progress,glow){
  if(!globalThis.hfNativeWorld&&!g.elevation)return false;
  const lit=templeOpen(progress),alpha=c.globalAlpha;
  const yy=sy=>(sy-g.bottom)*scale+62;
  const h=(g.sill-g.top)*scale*.5,w=g.half*scale,cy=yy((g.top+g.sill)*.5);
  x=Math.round(x);y=Math.round(y);

  c.save();c.translate(x,y);
  // The beacon sweeps across the sea and fades before it reaches the HUD.
  if(g.zone==='salt'&&y+yy(96)>-92){
    const u=140*scale,v=yy(96),r=530*Math.sin(t*.78);
    const beam=c.createLinearGradient(u,v,u+r,v+34);
    beam.addColorStop(0,'#fff6bfab');beam.addColorStop(1,'#ffefad00');
    c.fillStyle=beam;c.beginPath();c.moveTo(u,v-5);c.lineTo(u+r,v+7);c.lineTo(u+r,v+62);c.lineTo(u,v+5);c.fill();
    glow(c,g.c,u,v,134,alpha*.63);
  }
  if(y+yy(g.window)>-130)glow(c,'#ffb548',g.zone==='salt'?18:0,g.zone==='salt'?-371:yy(g.window),128,alpha*(.41+.14*Math.sin(t*2)));
  for(const [u,v] of g.torches){
    if(y+yy(v)<-94||x+u*scale<-94||x+u*scale>c.canvas.width+94)continue;
    const f=Math.sin(t*6.4+u)*.11+Math.sin(t*14+v)*.04;
    glow(c,'#ff9f38',u*scale,yy(v),93,alpha*(.56+f));
  }
  if(x<-140||x>c.canvas.width+140||y+cy+h<-48||y+cy-h>c.canvas.height+48){c.restore();return true;}
  swirl(c,g,0,cy,w,h,t,lit);
  if(lit){
    glow(c,g.a,0,cy,124,alpha*(.5+.12*Math.sin(t*3.7)));
    glow(c,g.a,0,yy(g.sill),88,alpha*.52);
  }
  for(let i=0;i<(lit?34:13);i++){
    const k=(t*.52+i*.618)%1,angle=i*2.4+t*1.8;
    c.globalAlpha=alpha*Math.sin(k*pi);
    c.fillStyle=i%3?g.c:lit?g.a:'#ffb640';
    const u=lit?Math.sin(angle)*(w+7+k*5):g.torches[i%2][0]*scale+Math.sin(angle)*4;
    const v=lit?yy(g.sill)+6-k*(h*2+19):yy(g.torches[i%2][1])-k*19;
    c.fillRect(Math.round(u),Math.round(v),i%4?1:2,2);
  }
  c.restore();return true;
}
export function drawReturnPortal(c,zone,x,y,t,glow){
  const g=interior[zone];if(!g||zone==='ash')return; // Ash has its own iron portal.
  glow(c,g.a,x,y-24,38,.44*c.globalAlpha);
  swirl(c,g,x,y-25,14,23,t,true);
}
export function drawArrival(c,zone,x,y,age,glow){
  const g=interior[zone];if(!g||age<0||age>.84)return;
  const k=age/.84;
  c.save();c.translate(x,y);
  glow(c,g.a,0,-22,70,1-k);
  for(let i=0;i<3;i++){
    const r=Math.max(0,k-i*.11);
    c.globalAlpha=Math.min(1,r*12)*(1-k);
    c.strokeStyle=i===1?g.c:g.a;c.lineWidth=2;
    c.beginPath();c.ellipse(0,0,14+56*r,6+26*r,0,0,TAU);c.stroke();
  }
  for(let i=0;i<30;i++){
    const a=i*2.4+k*3,r=19+k*23;
    c.globalAlpha=(1-k)*.94;c.fillStyle=i%2?g.c:g.a;
    c.fillRect(Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r*.46-k*(42+i%7*11)),2,3);
  }
  c.restore();
}
