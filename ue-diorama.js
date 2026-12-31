import {elevations,templeGate,templeApertureGeometry,restorationGate,restorationMonumentScale,restorationPortalAnchor} from './temple-gates.js?build=portfolio-demo-moonlit-133';
import {regionalResidents} from './regional-packs.js?build=portfolio-demo-moonlit-133';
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
 const {o:origin,point}=chart(m,ch),hot=ch===3,zone=m.zone;
 // Reframe on the actual forest fork, tidal island and upper terrace.
 // Track a fixed world-space sill throughout the original camera pull.
 const o={x:origin.x+[0,20,7,21][ch],y:origin.y+[0,24,34,102][ch]};
 const light=['','#fcf6ad','#b9faff','#ffe27e'][ch],aura=['','#9fff94','#67eaff','#ff9534'][ch];
 let ready=false,failed=false,localGround=null;
 const exposures=new Image(),rim=new Image(),gate=templeGate([null,'templedoor','saltdoor','ashdoor'][ch]),monumentScale=restorationMonumentScale(ch);
 const decode=(image,file)=>new Promise((yes,no)=>{
   image.decoding='async'; image.onload=yes; image.onerror=no;
   image.src=new URL(file,import.meta.url).href;
 }).then(()=>image.decode?.());
 Promise.all([decode(exposures,'ue-diorama'+ch+'.webp'),decode(rim,'ue-diorama'+ch+'-rim.webp'),elevations])
  .then(()=>{ready=exposures.naturalWidth===W&&!!(gate&&templeApertureGeometry(gate)?.image);failed=!ready},()=>{failed=true});
 // Cinematic inlets. The two cached crops use the same chart coordinates
 // in both exposures, including the early local brazier illumination.
 // Hollowwood. Frame the clearing with groups from the lateral woods.
 // Source and destination use the same light exposure, depth and palette.
 const glades=new Map(),gladeX=824,gladeY=170;
 function glade(base){
   if(glades.has(base))return glades.get(base);
   const el=document.createElement('canvas');el.width=364;el.height=234;
   const a=el.getContext('2d');a.translate(-gladeX,-gladeY);a.imageSmoothingEnabled=false;
   function grove(u,v,w,h,x,y,flip=false){
     const patch=document.createElement('canvas');patch.width=w;patch.height=h;
     const b=patch.getContext('2d');b.drawImage(exposures,u,v+base,w,h,0,0,w,h);
     const pixels=b.getImageData(0,0,w,h),p=pixels.data;
     for(let j=0;j<h;j++)for(let i=0;i<w;i++){
       const r=hypot((i-w*.5)/(w*.5),(j-h*.54)/(h*.46));
       const d=(j*w+i)*4,grain=sin(j*.6+i*.71)*.03+sin(j*.21-i*.23)*.045;
       p[d+3]=255*clamp((1-r+grain)*4.1)*clamp(j/12)*clamp((h-j)/11);
     }
     b.putImageData(pixels,0,0);
     a.save();a.translate(x,y);if(flip)a.scale(-1,1);
     a.drawImage(patch,-w*.5,-h*.5);a.restore();
   }
   grove(1108,184,157,142,930,263,true);
   grove(1128,220,133,122,1096,263,true);
   grove(800,225,100,125,914,300);

   grove(1062,278,94,80,927,323,true);
   grove(1156,261,89,92,1119,302);
   // Patchy mounds, trailing grass and small stones on either side of
   // the trail. Leave both of the existing waystones visible at the fork.
   const day=!base;
   let seed=467;const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   for(const [cx,cy,rx,ry] of [[932,341,28,13],[953,351,11,13],[1034,350,30,11],[1061,352,19,9],[1080,345,32,10]]){
     for(let j=0;j<rx*ry*.63;j++){
       const q=r()*tau,v=sqrt(r()),x=round(cx+rx*cos(q)*v),y=round(cy+ry*sin(q)*v);
       a.globalAlpha=(1-v*.65)*.8;
       a.fillStyle=day?['#77844a','#828d4a','#a1a64d','#728349'][floor(4*r())]:'#243248';
       a.fillRect(x-2,y,2+floor(5*r()),2);
       if(r()<.4){
         a.globalAlpha*=.85;a.fillStyle=day?'#c1bf60':'#344365';
         a.fillRect(x,y-1,2,1);a.fillRect(x+1,y-2,1,1);
       }
     }
   }
   glades.set(base,el);return el;
 }

 const basinLayers=new Map();
 const basinX=hot?892:868,basinY=hot?371:292;
 function inlet(base){
   if(basinLayers.has(base))return basinLayers.get(base);
   const el=document.createElement('canvas'),w=el.width=hot?208:248,h=el.height=hot?96:158;
   const a=el.getContext('2d');a.imageSmoothingEnabled=false;
   const day=!base;
   const hash=(x,y)=>{let n=Math.imul(x+100,1283117)+Math.imul(y+93,374761393);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};
   // Shoreline profiles run left to right on the original terrain plane.
   // Each toe sits on a dry spur that joins the road below it.
   const shore=hot?
     [[892,404],[908,415],[918,425],[927,430],[935,434],[949,431],[955,430],[969,434],[982,445],[989,445],[1004,449],[1016,451],[1026,447],[1038,444],[1046,441],[1058,437],[1067,434],[1076,421],[1088,406],[1100,387]]:
     [[868,399],[896,405],[908,409],[918,411],[925,414],[934,421],[942,425],[950,426],[955,428],[962,429],[970,430],[976,426],[986,423],[1002,428],[1040,403],[1083,380],[1092,372],[1097,367],[1105,365],[1116,358]];
   const interp=(x,points)=>{
     let i=1;while(i<points.length-1&&points[i][0]<x)i++;
     const [u,v]=points[i-1],[j,k]=points[i];return v+(k-v)*(x-u)/(j-u);
   };
   const buf=document.createElement('canvas');buf.width=304;buf.height=h;
   const b=buf.getContext('2d'),sx=hot?795:824;
   b.drawImage(exposures,sx,basinY+base,304,h,0,0,304,h);
   const source=b.getImageData(0,0,304,h).data;
   const frame=a.createImageData(w,h),out=frame.data;
   const palette=hot?(day?[[81,38,46],[142,47,32],[200,60,19],[241,80,15],[255,126,22],[255,186,45],[255,233,114]]:
     [[39,20,39],[77,30,38],[118,38,29],[157,48,28],[201,75,23],[238,120,32],[255,191,69]]):null;
   const edge=[];
   for(let i=0;i<w;i++){
     const x=i+basinX;
     const toe=round(interp(x,shore)+sin(x*.35)*1.25+(hash(x>>2,3)-.5)*3+hash(x,7)*1.8);
     edge[i]=toe;
     for(let j=0;j<h;j++){
       const y=j+basinY,index=(j*w+i)*4;
       let alpha=1;
       if(hot){
         if(y>toe)continue;
         const v=sin(.107*x+.14*y)+sin(.21*y-.06*x)+.64*sin(x*.17+.36*y);
         const z=.14*sin(x*.55+y*.74)+.18*(hash(x>>1,y>>1)-.5)+.08*hash(x,y);
         const heat=clamp(.565+v*.114+z*.38-.37*clamp((y-toe+9)/8));
         const n=heat*5.999,l=floor(n);
         for(let k=0;k<3;k++)out[index+k]=palette[l][k]+(palette[l+1][k]-palette[l][k])*(n-l);
         alpha=clamp((y-380)/19)*clamp(i/28)*clamp((w-i)/19);
       }else{
         // Replace the baked pad and the east road with open water.
         // Reuse wave rows from the channel, preserving the reflected sun.
         if(y>toe||y<296)continue;
         const west=x<974||y>=398,bank=x<994&&x>894;
         let u,v;
         if(west){
           u=865+abs((x-868)%54-27);v=min(401,y);
           if(y>=398){u=994+abs((x-868)%56-28);v=y;}
         }else{
           u=min(1088,x);v=y<347?y:y<363?344-(y-347):395+round((y-363)*.4);
           if(u>1060&&v>384)u=1056-(u-1060);
         }
         if(y>400&&x>=994)continue;
         const start=west?297:337;
         alpha=clamp((y-start)/16)*clamp((x-872)/14);
         if(x>1092)alpha*=clamp((1110-x)/12);
         if(y>376&&x>=975&&y<398)alpha*=clamp((396-y)/16);
         if(!bank&&y>=391)alpha*=clamp((408-y)/14);
         if(y>=398&&x>978)alpha*=clamp((994-x)/16);
         const ii=((v-basinY)*304+u-sx)*4;
         for(let k=0;k<3;k++)out[index+k]=source[ii+k];
         if(y===toe&&bank){out[index]=day?154:58;out[index+1]=day?214:94;out[index+2]=day?199:111;}
       }
       out[index+3]=255*alpha;
     }
   }
   a.putImageData(frame,0,0);
   a.translate(-basinX,-basinY);
   for(let i=0;i<w;i++){
     const x=i+basinX,y=edge[i];
     if(hot){
       if(x<916||x>1072)continue;
       const n=floor(hash(x>>1,1)*3)+1;
       a.fillStyle=day?'#4a2631':'#2a1929';a.fillRect(x,y-1,1,n+2);
       a.fillStyle=day?'#804337':'#573032';a.fillRect(x,y-1,1,n);
       if(hash(x,2)>.45){a.fillStyle=day?'#ff8e33':'#da5821';a.fillRect(x,y-2,1,1);}
     }else if(x>901&&x<975){
       a.fillStyle=day?'#d7b477':'#726260';a.fillRect(x,y+1,1,3+floor(hash(i,2)*3));
       if(hash(i,8)>.48){a.fillStyle=day?'#c2e4d1':'#789699';a.fillRect(x,y-1,2,1);}
     }
   }
   // The summit gate stands on the near bank. Retain its original
   // crown above the recut inlet, using the matching exposure pixels.
   if(hot){
     a.save();a.beginPath();
     for(const [i,p] of [[1052,429],[1056,425],[1068,425],[1072,429],[1070,433],[1069,434],[1070,448],[1075,451],[1075,461],[1049,461],[1049,450],[1054,447],[1055,434],[1052,432]].entries()){
       if(i)a.lineTo(...p);else a.moveTo(...p);
     }
     a.closePath();a.clip();a.drawImage(exposures,1046,423+base,33,40,1046,423,33,40);a.restore();
   }
   basinLayers.set(base,el);return el;
 }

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
   const frameBias=[0,17,45,34][ch]*(1-pull);
   const x=clamp((o.x+frameBias-srcW*.5)/max(1,W-srcW))*(W-srcW);
   const y=max(0,(o.y-136)*(1-pull));
   const s=w/srcW;
   const progress=clamp((t-.64)/3.54),r=far*progress*(.72+.28*progress);
   const flash=Math.exp(-((t-.65)**2)*73);
   c.save();
   c.fillStyle='#111526';c.fillRect(0,0,w,h);
   c.scale(s,s);c.translate(-x,-y);
   c.imageSmoothingEnabled=true;
   const Y=max(0,y),sampleH=min(srcH,H-Y);
   const plane=(base)=>{
     c.drawImage(exposures,x,Y+base,srcW,sampleH,x,Y,srcW,sampleH);
     if(ch===1)c.drawImage(glade(base),gladeX,gladeY);else c.drawImage(inlet(base),basinX,basinY);
   };
   if(r<far)plane(H);
   if(r>=far)plane(0);
   else if(r>1){
      c.save();c.beginPath();c.ellipse(o.x,o.y,r,r/stretch,0,0,tau);c.clip();plane(0);c.restore();
   }
   // The sacred flame warms the real surrounding ground before the global
   // light front reaches it. Sample the same daylight exposure with a soft
   // regional mask, avoiding an isolated bright temple atop a dark cutout.
   if(!localGround){
     const el=document.createElement('canvas');el.width=500;el.height=238;
     const a=el.getContext('2d');a.drawImage(exposures,o.x-230,o.y-72,500,238,0,0,500,238);
     if(ch===1)a.drawImage(glade(0),gladeX-o.x+230,gladeY-o.y+72);else a.drawImage(inlet(0),basinX-o.x+230,basinY-o.y+72);
     a.globalCompositeOperation='destination-in';a.save();a.translate(250,119);a.scale(1,.476);
     const soft=a.createRadialGradient(0,0,58,0,0,250);
     soft.addColorStop(0,'#ffffffff');soft.addColorStop(.45,'#ffffffdd');soft.addColorStop(1,'#ffffff00');
     a.fillStyle=soft;a.fillRect(-250,-250,500,500);a.restore();localGround=el;
   }
   c.save();c.globalAlpha=(.32+.44*ease(t/.9))*(1-ease((progress-.21)/.22));
   if(c.globalAlpha>0)c.drawImage(localGround,o.x-230,o.y-72);c.restore();
   // Move from the close entrance to the chart's landmark scale.
   // The route endpoint and original camera / wave clock remain fixed.
   const distanceMix=ease((pull-.13)/.66);
   const detailMix=ease((pull-.20)/.60);
   const size=1+([0,.60,.55,.57][ch]-1)*distanceMix;
   const scale=monumentScale*size;

   c.save();c.translate(o.x,o.y);
   restorationGate(c,ch,m,t,scale,progress,null,detailMix,true);
   c.restore();
   c.save();c.globalCompositeOperation='lighter';
   for(const v of mist){
     const top=v.y+sin(t*.8+v.x)*14;
     flare(c,(v.x+53*t*(.36+v.k))%W,top,204+v.k*110,.037+.035*pull,14+v.k*19);
   }
   // The threshold opens into a sunlit nave. The rotating inner halo
   // shrinks with the portal and is culled once it falls below a few pixels.
   const opening=restorationPortalAnchor(ch,scale);
   const py=o.y+opening.y,pxGate=o.x;
   flare(c,pxGate,py,opening.w*.81,.18+flash*.12,opening.h*.85);
   if(pull<.82){
    c.save();c.translate(pxGate,py);
    for(let i=0;i<47;i++){
      const v=i*2.39+t*(.75+(i%4)*.41),k=(t*.64+i*.137)%1;
      const q=sin(k*PI);
      c.fillStyle=i%2?aura:light;c.globalAlpha=q*.74;
      const px=cos(v)*opening.w*.65*q,yy=opening.h*(.49-1.34*k)+sin(v)*3;
      c.fillRect(px,yy+px*.527,.43+.18*(i%3),.57+.75*q);
    }
    c.restore();
   }
   const ay=py-opening.h*.42;
   const pulse=1.5+6*flash+1.22*(1-pull);
   const strength=(.87-progress*.68)*(1-.38*detailMix);
   c.globalAlpha=strength;c.fillStyle=light;c.fillRect(pxGate-pulse,0,pulse*2,ay);
   c.fillStyle='#fffef8';c.fillRect(pxGate-.88,0,1.76,ay+1);
   flare(c,pxGate,ay,(96+flash*112)*size,(.63+.32*flash)*(1-.54*detailMix));
   flare(c,pxGate,ay,(164+flash*153)*size,(.94-.23*pull)*(1-.55*detailMix),(6+flash*18)*size);
   if(t>.7&&t<4.5){
     // Narrow golden shafts through the thinning clouds.
     c.fillStyle=light;
     for(let j=0;j<9;j++){
       const drift=sin(j*2.1+t*.8)*.102,end=((j-4)*.22+drift)*W;
       c.globalAlpha=.058*ease(t-.7)*ease(4.5-t);
       c.beginPath();c.moveTo(pxGate,ay);c.lineTo(pxGate+end,H);c.lineTo(pxGate+end+46+j%3*43,H);c.closePath();c.fill();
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
