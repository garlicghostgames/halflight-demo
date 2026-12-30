import {regionalResidents} from './regional-packs.js?build=portfolio-demo-shoreline-127';
// Perspective chart shared by the offline painter, actors and the camera.
// Coordinates stay in the campaign's original tile space up to this boundary.
export const width=1920,height=1080;
const W=width,H=height,{max,min,round,floor,sin,cos,hypot,sqrt,abs,PI}=Math;
const clamp=x=>max(0,min(1,x)),ease=t=>(t=clamp(t),t*t*(3-2*t)),tau=PI*2;
export function chart(m,ch){
  const mountain=ch===3;
  const lines=mountain?[0,23,46,58,160,172,272,284,m.height]:[0,m.height];
  const ys=mountain?[.203,.277,.31,.375,.50,.635,.744,.854,1.023]:[.239,1.027];
  const widths=mountain?[.33,.39,.43,.48,.59,.68,.78,.88,1.04]:[.62,.985];
  function lip(x){return mountain ? H*.257*(abs(x/W-.5)**1.64) : H*.044*((x/W-.5)**2)}
  function convert(n,coords,reverse){
    let i=0;while(i<coords.length-2&&n>coords[i+1])i++;
    const t=(n-coords[i])/(coords[i+1]-coords[i]);
    const z=reverse?lines:ys;
    return [z[i]+(z[i+1]-z[i])*t,widths[i]+(widths[i+1]-widths[i])*t];
  }
  function point(x,y){
    const [y0,scale]=convert(y,lines,false),u=(.5+(x/m.width-.5)*scale)*W;
    return {x:u,y:y0*H-lip(u)};
  }
  function inverse(x,y){
    const [v,scale]=convert((y+lip(x))/H,ys,true);
    return [(0.5+(x/W-.5)/scale)*m.width,v];
  }
  const temple=m.props.find(p=>p.kind==='portal'&&p.to===['','temple','salt','ash'][ch]);
  return {point,inverse,temple,o:point(temple.x,temple.y)};
}

// Start the selected chapter's image decodes during the brazier sequence.
// Fast passes never read pixels, rebuild terrain or resize a backing canvas.
export function diorama(ch,packet,m,foes,enemySprite){
 const {o,point}=chart(m,ch),hot=ch===3,zone=m.zone;
 const light=['','#fcf6ad','#b9faff','#ffe27e'][ch],aura=['','#9fff94','#67eaff','#ff9534'][ch];
 let ready=false,failed=false;
 const exposures=new Image(),rim=new Image(),temple=new Image();
 const decode=(image,file)=>new Promise((yes,no)=>{
   image.decoding='async'; image.onload=yes; image.onerror=no;
   image.src=new URL(file,import.meta.url).href;
 }).then(()=>image.decode?.());
 Promise.all([decode(exposures,'ue-diorama'+ch+'.webp'),decode(rim,'ue-diorama'+ch+'-rim.webp'),decode(temple,'ue-monument'+ch+'.png')])
  .then(()=>{ready=exposures.naturalWidth===W&&temple.naturalWidth>0;failed=!ready},()=>{failed=true});
 const stretch=1.29,distance=(x,y)=>hypot(x-o.x,(y-o.y)*stretch);
 const far=max(distance(0,H),distance(W,H))+8;
 let state=ch*893;
 const roll=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const species=new Set(m.encounters.flatMap(k=>k.waves.flat()));
 for(const [kind,def] of Object.entries(foes))if(def.regional&&def.chapter===ch)species.add(kind);
 const mobs=[],mist=[],sparks=[],water=[],falls=[];
 function place(v){
   if(!Number.isFinite(v.x)||!Number.isFinite(v.y)||!species.has(v.kind)||!foes[v.kind]||mobs.length>=22)return;
   const at=point(v.x,v.y),d=distance(at.x,at.y);
   if(d<173||at.y>H-12||mobs.some(k=>hypot(k.x-at.x,1.45*(k.y-at.y))<113))return;
   const id=floor(roll()*2048),hp=foes[v.kind].hp;
   mobs.push({...at,d,arrival:.64+3.54*(sqrt(.72**2+1.12*d/far)-.72)/.56,
    actor:{id,x:v.x,y:v.y,zone,kind:v.kind,hp,maxHp:hp,phase:1,pattern:id&1,facing:at.x<o.x?0:PI,
    attackAt:-100,castStart:-100,castUntil:-100,recoveryUntil:-100,step:0}});
 }
 for(const v of (packet?.restorationEnemies??[]).slice(0,64))place(v);
 // Fill empty ground only after placing actual survivors. Keep the same
 // spacing, sprite budget and arrival times as the original panorama.
 for(const [i,site] of m.encounters.entries()){
   const local=(site.id==='hollowrest'||i%3===0)&&regionalResidents(zone,site.x,site.y);
   const kinds=local?.length?local:Array.from(new Set(site.waves.flat()));
   place({x:site.x,y:site.y,kind:kinds[floor(roll()*kinds.length)]});
 }
 for(let i=0;i<180;i++){
   const x=roll()*W,y=roll()*H;
   sparks.push({x,y,k:roll(),d:distance(x,y)});
 }
 for(let i=0;i<10;i++)mist.push({x:roll()*W,y:132+roll()*205,k:roll()});
 if(ch!==1)for(let i=0;i<216;i++){
   const x=roll()*m.width,y=roll()*m.height;
   if(m.tiles[floor(y)*m.width+floor(x)]!==(hot?'lava':'water'))continue;
   const p=point(x,y);
   if(hot&&abs(p.x-W*.5)>W*(p.y/H-.17)*.76)continue;
   water.push({...p,k:roll(),d:distance(p.x,p.y)});
 }
 if(hot){
   // Use the same authored spillways as the panorama's rocky shelves.
   const noise=(x,y,s)=>{let n=Math.imul(x+s,374761393)+Math.imul(y-s,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};
   for(const [a,b] of [[160,172],[272,284]])for(let x=15;x<m.width-22;x+=11){
     if(m.tiles[(a-1)*m.width+x]!=='lava'||m.tiles[b*m.width+x]!=='lava'||noise(x,a,12)>.81)continue;
     const u=point(x,a-.5),v=point(x,b+.7);
     if(abs(u.x-W/2)<=W*(u.y/H-.184)*.72)falls.push({u,v,x,d:distance(u.x,u.y)});
   }
 }
 const star=document.createElement('canvas');star.width=star.height=128;
 const ink=star.getContext('2d'),grad=ink.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'#fffde4');grad.addColorStop(.13,light+'b4');grad.addColorStop(.45,aura+'45');grad.addColorStop(1,aura+'00');
 ink.fillStyle=grad;ink.fillRect(0,0,128,128);
 function flare(c,x,y,r,alpha,yr=r){c.globalAlpha=clamp(alpha);c.drawImage(star,x-r,y-yr,2*r,2*yr)}
 function purge(c,a,t){
   const age=t-a.arrival;
   if(age>=.53)return;
   const {x,y,actor}=a,p=clamp(age/.53),s=actor.id,color=sin(p*PI);
   if(age<.13){
     c.save();const size=(.67+y/H*.5);
     c.translate(x+2*sin(t*2+s),y+sin(t*4+s)*2);
     c.scale(size,size);
     c.globalAlpha=1-clamp(age/.13);
     actor.step=.21*sin(t*3+s);
     enemySprite(c,actor,0,0,t,t,.32);
     c.restore();
   }
   if(age<=0)return;
   c.save();c.globalCompositeOperation='lighter';
   flare(c,x,y-23,81*(1-p)+9,1-p*.63);
   c.fillStyle=light;c.globalAlpha=1-p*p;c.fillRect(x-2,y-30-83*color,4,39+65*color);
   c.fillStyle='#fffdeb';c.fillRect(x-27*color,y-22,54*color,3);
   for(let i=0;i<13;i++){
     const angle=i*2.4+s,r=(i%7+3)*10*p;
     c.fillRect(x+cos(angle)*r,y-23+sin(angle)*r*.63-p*p*87,2+(i%3),6-4*p);
   }
   c.restore();
 }
 return (c,w,h,t)=>{
   if(failed)return false;
   if(!ready)return t<.1;
   const pull=.68*ease(t/3.2)+.32*ease(t/4.75);
   const crop=.156+.844*pull;
   const aspect=w/h;
   const srcW=min(W,H*aspect)*crop,srcH=srcW/aspect;
   const x=clamp((o.x-srcW*.5)/max(1,W-srcW))*(W-srcW);
   const y=max(0,(o.y-136)*(1-pull));
   const s=w/srcW;
   const progress=clamp((t-.64)/3.54),r=far*progress*(.72+.28*progress);
   const flash=Math.exp(-((t-.65)**2)*73);
   c.save();
   c.fillStyle='#111526';c.fillRect(0,0,w,h);
   c.scale(s,s);c.translate(-x,-y);
   c.imageSmoothingEnabled=true;
   const Y=max(0,y),sampleH=min(srcH,H-Y);
   const plane=(base)=>c.drawImage(exposures,x,Y+base,srcW,sampleH,x,Y,srcW,sampleH);
   if(r<far)plane(H);
   if(r>=far)plane(0);
   else if(r>1){
      c.save();c.beginPath();c.ellipse(o.x,o.y,r,r/stretch,0,0,tau);c.clip();plane(0);c.restore();
   }
   // The gameplay monument is always drawn at source resolution. Its portal
   // stays pinned to the exact point used by the camera and expanding wave.
   const tw=ch===3?370:ch===2?398:385;
   const th=tw*temple.naturalHeight/temple.naturalWidth;
   c.drawImage(temple,o.x-tw*.5,o.y-th*1456/1664,tw,th);
   c.save();c.globalCompositeOperation='lighter';
   for(const v of mist){
     const top=v.y+sin(t*.8+v.x)*14;
     flare(c,(v.x+53*t*(.36+v.k))%W,top,204+v.k*110,.037+.035*pull,14+v.k*19);
   }
   // The threshold opens into a sunlit nave. The rotating inner halo
   // shrinks with the portal and is culled once it falls below a few pixels.
   const py=o.y-43;
   flare(c,o.x,py,22,.73,35);
   flare(c,o.x,py,9,.84+flash*.15,25);
   flare(c,o.x,py+20,27,.61,5);
   if(pull<.82){
    c.save();c.translate(o.x,py);
    c.lineWidth=.37;c.strokeStyle=light;c.globalAlpha=.81;
    for(let i=0;i<3;i++){
     const v=t*(i%2?2.1:-1.4)+i*2.09;
     c.beginPath();c.ellipse(0,0,8+i*.94,13+i*1.13,0,v,v+3.99);c.stroke();
    }
    for(let i=0;i<47;i++){
      const v=i*2.39+t*(.75+(i%4)*.41),k=(t*.64+i*.137)%1;
      const q=sin(k*PI);
      c.fillStyle=i%2?aura:light;c.globalAlpha=q;
      c.fillRect(cos(v)*(12+i%5)*q,18-51*k+sin(v)*3,.43+.18*(i%3),.57+.75*q);
    }
    c.restore();
   }
   const ay=o.y-60;
   const pulse=1.5+6*flash+1.22*(1-pull);
   const strength=(.87-progress*.68);
   c.globalAlpha=strength;c.fillStyle=light;c.fillRect(o.x-pulse,0,pulse*2,ay);
   c.fillStyle='#fffef8';c.fillRect(o.x-.88,0,1.76,ay+1);
   flare(c,o.x,ay,96+flash*112,.63+.32*flash);
   flare(c,o.x,ay,164+flash*153,.94-.23*pull,6+flash*18);
   if(t>.7&&t<4.5){
     // Narrow golden shafts through the thinning clouds.
     c.fillStyle=light;
     for(let j=0;j<9;j++){
       const drift=sin(j*2.1+t*.8)*.102,end=((j-4)*.22+drift)*W;
       c.globalAlpha=.058*ease(t-.7)*ease(4.5-t);
       c.beginPath();c.moveTo(o.x,o.y-71);c.lineTo(o.x+end,H);c.lineTo(o.x+end+46+j%3*43,H);c.closePath();c.fill();
     }
   }
   if(r>1&&r<far){
    c.translate(o.x,o.y);c.scale(1,1/stretch);
    const alpha=clamp(r/71)*clamp((far-r)/102);
    for(const [n,b,a,color] of [[0,128,.083,aura],[-6,61,.14,aura],[0,29,.29,light],[0,7,.95,'#fffeec'],[17,1.8,.81,light],[-26,1.4,.85,aura]]){
      c.globalAlpha=a*alpha;c.strokeStyle=color;c.lineWidth=b;c.beginPath();c.arc(0,0,max(1,r+n),0,tau);c.stroke();
    }
   }
   c.restore();
   for(const a of mobs)if(a.x>x-65&&a.x<x+srcW+65&&a.y<y+srcH+75)purge(c,a,t);
   c.save();c.globalCompositeOperation='lighter';
   for(const a of falls){
     if(a.d>r)continue;
     const f=(a.x*.037+t*1.03)%1,j=a.u.y+(a.v.y-a.u.y)*f;
     const x=a.u.x+(a.v.x-a.u.x)*f+sin(j*.083+a.x)*2.7+sin(j*.23+a.x);
     flare(c,x,j,5,.72,17);
     flare(c,a.v.x,a.v.y,23,.31+.13*sin(t*4+a.x),9);
   }
   for(const a of water){
     if(a.d>r)continue;
     const f=sin(t*4.23+a.x);
     if(f<.12)continue;
     c.globalAlpha=.5*f;c.fillStyle=hot?'#ffba58':'#adf7fe';
     c.fillRect(a.x+f*5,a.y-(hot?f*12:0),hot?2:12*f,hot?5:2);
   }
   for(const a of sparks){
     const age=r-a.d;const fading=age>0&&age<140;
     if(!fading&&(a.k<.75||age<0))continue;
     const q=fading?age/140:1;
     c.globalAlpha=fading?sin(q*PI):.37+.29*sin(a.x+t*2);
     c.fillStyle=a.k<.67?light:'#ffffda';
     const bx=a.x+sin(t*2.6+a.k*68)*13,by=a.y-q*q*54;
     c.fillRect(bx,by,1+3*a.k,4+3*a.k);
     if(fading&&a.k>.62)c.fillRect(bx-4,by+2,10,1.5);
   }
   c.restore();
   // Swifts and gulls use their own depth plane at the horizon.
   if(t>2.09&&!hot){
    c.save();c.strokeStyle='#2a3952';c.globalAlpha=ease(t-2.09)*.74;
    c.lineWidth=2;
    for(let j=0;j<9;j++){
      const u=140+247*(t-2.09)+j*110,v=88+38*sin(j*1.41)+16*sin(j+t*1.2);
      const wing=sin(j*1.9+t*6.4)*6;
      c.beginPath();c.moveTo(u-11,v-wing*.73);c.quadraticCurveTo(u-5,v-wing,u,v+2);
      c.quadraticCurveTo(u+5,v-wing,u+11,v-wing*.73);c.stroke();
    }
    c.restore();
   }
   // The near banks roll apart while the horizon comes to rest.
   if(y+srcH>H*.5&&pull>.2){
     const k=1+(1-pull)*.5;
     c.drawImage(rim,(1-k)*W*.5,H-H*.5*k+(1-pull)*244,W*k,H*.5*k);
   }
   c.restore();
   return true;
 };
}
