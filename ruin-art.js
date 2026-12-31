import {caveVortex} from './portal-fx.js?build=portfolio-demo-moonlit-133';
/* Ground the carved silhouettes with contact shadows and small plants placed
   at the visible foot of each pier. All coordinates are in atlas pixels. */
const seedValue=(a,b)=>{let n=Math.imul(a+17,374761393)^Math.imul(b+114,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};
const cache=new Map();
function path(c,points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
function polygon(c,col,points){c.fillStyle=col;path(c,points);c.fill()}
function outline(c,col,width,points){c.strokeStyle=col;c.lineWidth=width;path(c,points);c.stroke()}
const alias={portal:'moonArch',pillar:'moonWall',lamp:'moonBrazier',seal:'moonRune',altar:'moonRune'};
const contacts={
  moonTallArch:[[37,225,34],[84,232,24],[152,230,22],[226,220,26]],
  moonArch:[[75,227,40],[192,230,23]],
  moonWall:[[78,215,22],[121,229,30],[165,234,24]],
  moonFallen:[[95,215,22],[141,235,28],[171,243,19]],
  moonStatue:[[83,235,35],[126,239,36],[174,239,26]],
  moonBrazier:[[128,241,32]],moonRune:[[128,239,31]]
};
const names=new Set([...Object.keys(contacts),...Object.keys(alias)]);
export function isRuin(kind){return names.has(kind)}
function getRuin(kind,texture,atlas,variant=0){
  const name=alias[kind]??kind,key=name+':'+(variant%4);
  if(!contacts[name]||!atlas?.naturalWidth)return null;
  if(cache.has(key))return cache.get(key);
  const surface=document.createElement('canvas'),shadow=document.createElement('canvas');
  surface.width=shadow.width=328;surface.height=shadow.height=304;
  const c=surface.getContext('2d'),sh=shadow.getContext('2d');
  c.translate(36,0);sh.translate(36,0);
  let seed=variant%4*67;
  for(const [x,y,r] of contacts[name]){
    sh.save();sh.translate(x,y-1);sh.scale(1,.4);
    const g=sh.createRadialGradient(0,0,0,0,0,r*1.55);
    g.addColorStop(0,'#090d20e0');g.addColorStop(.6,'#0b102885');g.addColorStop(1,'#0b102800');
    sh.fillStyle=g;sh.fillRect(-r*2,-r*2,r*4,r*4);sh.restore();
    // Broken clusters leave visible gaps for the underlying roots and stone.
    for(let j=0;j<3;j++){
      const k=++seed,bx=x+(seedValue(k,0)-.5)*r*1.6,by=y+seedValue(k,1)*6-2;
      for(let i=0;i<6;i++){
        const a=++seed,xx=Math.round(bx+(seedValue(a,0)-.5)*14),yy=Math.round(by-5*seedValue(a,2));
        const h=3+Math.floor(seedValue(a,3)*9),lean=seedValue(a,4)*9-4;
        polygon(c,'#243338',[[xx-2,yy],[xx+lean,yy-h],[xx+2,yy+1]]);
        polygon(c,i%2?'#657447':'#475c41',[[xx,yy],[xx+lean,yy-h],[xx+2,yy-1]]);
        c.fillStyle=i%3?'#7f9049':'#b1b659';c.fillRect(Math.round(xx+lean),yy-h,1.8,2.2);
        if(h>10&&j===1){
          c.fillStyle='#453674';c.fillRect(xx-2,yy-h-3,6,5);
          c.fillStyle='#9976c4';c.fillRect(xx,yy-h-5,4,6);
          c.fillStyle='#dcb5f6';c.fillRect(xx,yy-h-5,2,2);
        }
      }
    }
  }
  const item={surface,shadow};cache.set(key,item);return item;
}
function foundation(c,kind,x,y,texture,atlas,variant=0,flip=false,layer){
  const item=getRuin(kind,texture,atlas,variant);if(!item)return false;
  const size=architecture[alias[kind]??kind][1]*(.97+.024*(variant%3));
  c.save();c.translate(Math.round(x),Math.round(y-1));if(flip)c.scale(-1,1);
  c.drawImage(item[layer],-size*164/256,-size*250/256,size*328/256,size*304/256);c.restore();return true;
}
export function ruinShadow(c,k,x,y,t,a,v,f){return foundation(c,k,x,y,t,a,v,f,'shadow')}
export function ruinSprite(c,k,x,y,t,a,v,f){
  if(k==='portal')return true;
  return foundation(c,k,x,y,t,a,v,f,'surface');
}

const architecture={moonStatue:[0,110],moonArch:[1,116],moonTallArch:[2,150],moonFallen:[3,113],moonBrazier:[4,78],moonWall:[5,106],moonRune:[7,78],moonBridge:[8,155]};
const blended=new Map();

// Small environment fires share a bounded 48-frame pixel atlas. All animation
// uses the present game's clock; no timers, geometry movement, or per-lamp state.
const fireFrames=new Map();
const firePalette=['#7b271c','#b74621','#f17b29','#ffb441','#ffe38a','#fff3bf'];
export function environmentFire(c,x,y,t,width=25,height=32,phase=0){
  if(!Number.isFinite(t))t=0;
  const count=48,frame=((Math.floor((t+phase)*18)%count)+count)%count;
  let image=fireFrames.get(frame);
  if(!image){
    const cols=29,rows=38,a=frame/count*Math.PI*2,sin=Math.sin;
    image=document.createElement('canvas');image.width=cols;image.height=rows;
    const d=image.getContext('2d');
    const root=30;
    // All lobes share a hot foot; slower, longer bends are delayed as they rise.
    const tongues=[[-6,15,5.1,2.3],[5,20,4.7,4.8],[-2,25,5.8,0],[2,18,3.8,5.7]];
    for(let iy=1;iy<=root;iy++){
      const z=root-iy;
      for(let ix=1;ix<cols-1;ix++){
        let outer=0,core=0;
        for(const [offset,length,r,seed] of tongues){
          const h=length*(.95+.18*sin(a*2+seed)+.09*sin(a*5+seed*2));
          const u=z/h;if(u>=1)continue;
          const bend=u*(4.8*sin(a*2-u*5+seed)+2.3*sin(a*3-u*8+seed));
          const cx=14+offset*(1-u*.53)+bend;
          const wide=r*(1-u)**.61*(.9+.13*sin(a*3-u*5+seed));
          const rag=.76+.24*sin(ix*2.1+iy*3.7+a*3+seed);
          const f=1-Math.abs(ix-cx)/(wide*rag+.45);
          outer=Math.max(outer,f);core=Math.max(core,f*(1-u*.83));
        }
        if(outer<=0)continue;
        const tone=outer<.14?0:outer<.32?1:core<.25?2:core<.49?3:core<.75?4:5;
        d.fillStyle=firePalette[tone];d.fillRect(ix,iy,1,1);
      }
    }
    // Tiny drifting embers lift out of the flame and fade instead of flashing.
    for(let i=0;i<5;i++){
      const v=(frame/count*(i%2?2:1)+i*.217)%1,xx=Math.round(14+Math.sin(i*3.16+v*4)*5+v*Math.sin(i*1.9)*5),yy=Math.round(14-v*13);
      if(v<.12||v>.89)continue;
      d.globalAlpha=Math.sin(Math.PI*v)*.8;d.fillStyle=i%2?'#ffae55':'#ffe3a0';d.fillRect(xx,yy,1,i%3?1:2);
    }
    d.globalAlpha=1;fireFrames.set(frame,image);
  }
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(image,Math.round(x-width/2),Math.round(y-height*30/38),Math.round(width),Math.round(height));c.restore();
}


// A bed of charred timber and embers makes the flame emerge from a physical
// fuel source rather than a bright, straight polygon. Two cached pixel layers
// allow the nearest log to occlude the very base of the fire.
let fuelBed,frontFuel;
function prepareFuel(){
  if(fuelBed)return;
  const make=()=>{const p=document.createElement('canvas');p.width=32;p.height=18;return p};
  fuelBed=make();frontFuel=make();
  const d=fuelBed.getContext('2d'),f=frontFuel.getContext('2d');
  const dot=(g,col,x,y,w=1,h=1)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const oval=(g,col,cx,cy,rx,ry)=>{
    for(let yy=-ry;yy<=ry;yy++){
      const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(yy/ry)**2)));
      dot(g,col,cx-w,cy+yy,2*w+1);
    }
  };
  oval(d,'#1c1416',16,9,14,6);oval(d,'#382426',16,9,12,5);
  // Bright cracks and dark charcoal chips sit within the circular iron lip.
  for(let i=0;i<29;i++){
    const x=5+(i*7)%23,y=6+(i*11)%7;
    if(((x-16)/13)**2+((y-9)/5.7)**2>1)continue;
    dot(d,i%4===0?'#be4423':i%4===1?'#684039':i%4===2?'#2e2020':'#e16f36',x,y,1+i%3,1);
  }
  const log=(g,x0,y0,x1,y1,r)=>{
    const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0)),at=(i,d)=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n+d];
    for(let i=0;i<=n;i++){
      const [x,y]=at(i,0);
      dot(g,'#1c1419',x-1,y-r,3,2*r+1);
      dot(g,i%4?'#6b402a':'#855435',x-1,y-r+1,3,r);
      dot(g,'#412a26',x,y+1,2,Math.max(1,r-1));
      if(i%5===1)dot(g,'#b06a42',x,y-r+1,1);
      if(i%7===2)dot(g,'#c84c2b',x,y+r-1,1);
    }
    oval(g,'#301d1b',x1,y1,2,r);oval(g,'#936240',x1,y1,1,Math.max(1,r-1));
    dot(g,'#3b2622',x1,y1);
  };
  log(d,6,6,23,10,2);log(d,9,11,24,5,2);
  log(f,6,12,24,11,2);
}
export function environmentBrazier(c,x,y,t,width=25,phase=0){
  prepareFuel();
  const w=Math.round(width), h=Math.round(w*.52), left=Math.round(x-w/2),top=Math.round(y-h*.5);
  c.save();c.imageSmoothingEnabled=false;const opacity=c.globalAlpha,unit=w/26,clock=t+phase;
  // Puffs are faint, physically rising particles. They widen and dissipate
  // above the flame. No large transparent cloud or extra light pass.
  for(let i=0;i<3;i++){
    const age=((clock*(.23+i*.025)+i*.367)%1+1)%1;
    const X=Math.round(x+unit*(Math.sin(clock*1.55+i*2)*1.7+age*4)),Y=Math.round(y-unit*(18+age*30));
    const size=Math.max(1,Math.round(unit*(1+age*2.1)));
    c.globalAlpha=opacity*.13*Math.sin(age*Math.PI);c.fillStyle='#a19b9b';
    c.fillRect(X-size,Y,2*size,size);c.fillRect(X,Y-size,size,size);
  }
  c.globalAlpha=opacity;c.drawImage(fuelBed,left,top,w,h);
  const flameHeight=Math.round(w*1.65);
  environmentFire(c,x,y+unit*.1,t,w*1.12,flameHeight,phase);
  c.drawImage(frontFuel,left,top,w,h);
  // Small glowing embers rise from the exposed wood, bend, and fade.
  for(let i=0;i<7;i++){
    const age=((clock*(.46+i*.037)+i*.619)%1+1)%1;
    if(age>.87)continue;
    const xx=Math.round(x+unit*(Math.sin(i*8.9)*5+age*(Math.sin(i*2.4)*5+3)));
    const yy=Math.round(y-unit*(2+age*(25+i%3*5)));
    const size=Math.max(1,Math.round(unit*(age<.38?1.3:.8)));
    c.globalAlpha=opacity*Math.sin(Math.PI*age)*.9;c.fillStyle=i%3===0?'#fff0b1':'#ff9950';c.fillRect(xx,yy,size,size+(i%4===0?1:0));
  }
  c.globalAlpha=opacity;
  for(let i=0;i<4;i++){
    const a=.5+.45*Math.sin(clock*4+i*2.3);
    c.globalAlpha=opacity*a;c.fillStyle=i%2?'#f18c3a':'#b94120';
    c.fillRect(Math.round(x+unit*(i*3-5)),Math.round(y+unit*1.6),Math.max(1,Math.round(unit)),Math.max(1,Math.round(unit)));
  }
  c.restore();
}

function blendedStone(atlas,name){
  const key=name;if(blended.has(key))return blended.get(key);
  const pair=architecture[name];if(!pair||!atlas?.naturalWidth)return null;
  const [index,size]=pair;
  const surface=document.createElement('canvas');surface.width=surface.height=256;
  const c=surface.getContext('2d',{willReadFrequently:true});
  c.drawImage(atlas,index%4*256,Math.floor(index/4)*256,256,256,0,0,256,256);
  if(name==='moonBrazier')c.clearRect(0,0,256,115); // preserve rim and ember bed
  // Open the sky and distant trees left in the deep reveals of the source art.
  // Keep the interior bevel of the arch and its supporting piers.
  c.save();c.globalCompositeOperation='destination-out';
  if(name==='moonTallArch'){
    polygon(c,'#000',[[105,221],[106,120],[110,105],[122,87],[133,101],[138,120],[138,220]]);
    polygon(c,'#000',[[38,203],[39,136],[45,116],[53,106],[65,120],[70,136],[70,205]]);
    polygon(c,'#000',[[175,209],[177,101],[185,81],[198,63],[215,81],[223,101],[223,198]]);
  }
  if(name==='moonArch'){
    polygon(c,'#000',[[116,248],[118,182],[126,166],[143,153],[163,168],[170,187],[170,248]]);
  }
  c.restore();
  const image=c.getImageData(0,0,256,256),p=image.data,original=p.slice();
  for(let x=0;x<256;x++){
    let bottom=-1;for(let y=255;y>=0;y--){if(original[(y*256+x)*4+3]>70){bottom=y;break}}
    if(bottom<0)continue;
    for(let y=0;y<=bottom;y++){
      const at=(y*256+x)*4;if(!original[at+3])continue;
      if(original[at+3]<110){p[at+3]=0;continue;}
      const low=Math.max(0,Math.min(1,(y-188)/68)),nearBase=bottom>=218&&y>=bottom-24;
      // Cool local lighting; warm candle pixels retain their hue and intensity.
      const r=original[at],g=original[at+1],b=original[at+2],warm=r>g*1.21&&r>b*1.35&&r>125;
      if(!warm){
        const grade=1-.12*low;
        p[at]=Math.min(255,Math.round(r*.89*grade+4));
        p[at+1]=Math.min(255,Math.round(g*.92*grade+4));
        p[at+2]=Math.min(255,Math.round(b*.94*grade+5));
      }
      if(nearBase&&!warm){
        const edge=(bottom-y)/24,feather=Math.max(0,Math.min(1,edge*1.5+seedValue(x>>2,y>>2)*.28-.22));
        p[at+3]=Math.round(original[at+3]*feather);
      }
    }
  }
  c.putImageData(image,0,0);const result={surface,size};blended.set(key,result);return result;
}
let candlelight;
function pool(c,x,y,r,alpha=1,squash=1){
  if(!candlelight){
    candlelight=document.createElement('canvas');candlelight.width=candlelight.height=160;
    const b=candlelight.getContext('2d'),g=b.createRadialGradient(80,80,0,80,80,80);
    g.addColorStop(0,'#ffebafa8');g.addColorStop(.22,'#ffad5386');
    g.addColorStop(.6,'#ff7f382f');g.addColorStop(1,'#ff542000');
    b.fillStyle=g;b.fillRect(0,0,160,160);
  }
  const opacity=c.globalAlpha;c.globalAlpha*=alpha;
  c.drawImage(candlelight,x-r,y-r*squash,r*2,r*2*squash);c.globalAlpha=opacity;
}
function candles(c,x,y,n,t){
  pool(c,x,y-7,27,.82+.15*Math.sin(t*5+x));
  for(let i=0;i<n;i++){
    const a=x+(i-(n-1)/2)*5,b=y+(i%2)*2,h=4+(i*7+Math.abs(x))%6;
    c.fillStyle='#73422c';c.fillRect(a-2,b-h,5,h+2);
    c.fillStyle='#dc904e';c.fillRect(a-1,b-h,3,h);
    c.fillStyle='#fff0a9';c.fillRect(a-1,b-h,1,h-1);
    const k=Math.round(Math.sin(t*6+i*4+x)*1.2);
    polygon(c,'#ff9828',[[a-2,b-h-2],[a+k,b-h-8],[a+2,b-h-3],[a+1,b-h],[a-1,b-h]]);
    c.fillStyle='#fffada';c.fillRect(a-1,b-h-4,2,4);
  }
}
function banner(c,x,y,lean){
  c.save();c.translate(x,y);c.transform(1,lean,0,1,0,0);
  const cloth=c.createLinearGradient(-10,0,10,0);
  for(const [i,k] of ['#430f2d','#b54346','#7b2234','#531731','#9b3338','#401735'].entries())cloth.addColorStop(i/5,k);
  const hem=[[-10,0],[10,0],[10,55],[7,51],[7,59],[0,52],[-5,61],[-6,55],[-10,60]];
  polygon(c,cloth,hem);outline(c,'#411c2b',1.6,hem);
  c.fillStyle='#452733';c.fillRect(-14,-2,28,4);
  c.fillStyle='#d69c5c';c.fillRect(-14,-2,28,1.5);
  for(const s of [-1,1]){
    c.fillRect(s*8,4,1,47);
    polygon(c,'#fbcc88',[[s*13,-1],[s*15,-4],[s*18,-1],[s*15,2]]);
  }
  polygon(c,'#efbd7d',[[0,11],[2,18],[1,24],[6,20],[5,25],[1,27],[0,42],[-1,27],[-5,25],[-6,20],[-1,24],[-2,18]]);
  outline(c,'#e5a66b',1,[[0,15],[5,26],[0,34],[-5,26]]);
  c.restore();
}
function lancet(c){
  const frame=[[103,211],[103,119],[109,104],[122,85],[135,102],[141,120],[141,211]];
  const glass=c.createLinearGradient(0,90,0,208);
  glass.addColorStop(0,'#893336');glass.addColorStop(.35,'#ff9f4b');glass.addColorStop(.8,'#ffe082');glass.addColorStop(1,'#da7333');
  polygon(c,glass,frame);
  c.save();path(c,frame);c.clip();
  for(let i=0;i<90;i++){
    c.fillStyle=['#fff9c054','#db522670','#f67b3e99'][i%3];
    c.fillRect(104+Math.floor(seedValue(i,1)*35),90+Math.floor(seedValue(i,2)*120),4,7);
  }
  c.strokeStyle='#392031';c.lineWidth=2;
  for(let i=-4;i<=8;i++)for(const s of [-1,1]){
    c.beginPath();c.moveTo(122,106+i*15);c.lineTo(122+24*s,142+i*15);c.stroke();
  }
  c.fillStyle='#331e31';c.fillRect(120,128,4,90);c.fillRect(100,159,45,4);
  c.beginPath();c.arc(122,119,10,0,2*Math.PI);c.lineWidth=4;c.stroke();
  c.restore();outline(c,'#361e2e',5,frame);
}
function rose(c){
  // Leaded glass with tiny gold highlights picked out on the carved stone.
  c.save();c.translate(0,112);
  function ring(x,y,r,fill,stroke,width){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=width;c.stroke();
  }
  ring(0,0,22,'#391f37','#212037',5);
  ring(0,0,21,'#21182f','#a08378',2);
  for(let i=0;i<8;i++){
    ring(0,-12,5,i%2?'#f89b54':'#d06749','#97706b',1.3);
    polygon(c,'#ffed9c',[[0,-15],[2,-12],[0,-9],[-2,-12]]);
    c.rotate(Math.PI/4);
  }
  ring(0,0,6,'#de8957','#cda582',1.5);
  polygon(c,'#fff2ac',[[0,-6],[1,-1],[5,0],[1,1],[0,6],[-1,1],[-5,0],[-1,-1]]);
  pool(c,0,0,33,.55);c.restore();
}
function ivy(c,x,y,seed){
  for(let n=0;n<5;n++){
    let a=x-18+8*n,b=y;
    const count=3+Math.floor(seedValue(n,seed)*9);
    for(let j=0;j<count;j++){
      const drift=seedValue(seed+j,n)*4-2;
      const color=seedValue(n+j,seed+1);
      const sign=j%2?1:-1;
      a+=drift;b+=3;
      c.fillStyle='#262838';c.fillRect(a,b,2,5);
      polygon(c,color>.5?'#525d37':'#383f36',[[a,b],[a+6*sign,b-2],[a+5*sign,b+3],[a+3*sign,b+5]]);
      c.fillStyle=color>.8?'#bec563':color>.4?'#839446':'#617343';
      c.fillRect(a+3*sign,b-1,2,2);c.fillRect(a+sign,b,2,2);
    }
  }
}
let facade;
function cathedral(c,atlas,t){
  const arch=blendedStone(atlas,'moonTallArch');if(!arch)return false;
  if(!facade){
    facade=document.createElement('canvas');facade.width=456;facade.height=304;
    const d=facade.getContext('2d');d.translate(228,8);d.imageSmoothingEnabled=false;
    // Mirror at the keystone, forming a single continuous nave and two aisles.
    for(const s of [1,-1]){
      d.save();d.scale(s,1);d.translate(-198,0);
      lancet(d);
      polygon(d,'#180f24',[[169,202],[171,90],[198,53],[198,202]]);
      d.fillStyle='#533242';d.fillRect(183,109,2,89);d.fillRect(189,107,2,91);
      d.drawImage(arch.surface,0,0,198,256,0,0,198,256);
      pool(d,122,160,60,.54);
      banner(d,157,99,-.12);
      d.restore();
    }
    rose(d);ivy(d,-97,41,24);ivy(d,94,40,30);
    // Individually jointed stair treads take light from the votives at each end.
    for(let i=0;i<7;i++){
      const y=195+i*8,w=26+i*5;
      for(let j=-w;j<w;){
        const z=Math.min(w,j+(j===-w&&i%2?9:18));
        d.fillStyle='#171629';d.fillRect(j,y,z-j,9);
        d.fillStyle=['#40415e','#505275','#393f64'][(i+j+90)%3];d.fillRect(j,y,z-j-1,7);
        d.fillStyle=['#898eb8','#7e83a5','#676d8a'][(i-j+92)%3];d.fillRect(j,y,z-j-1,3);
        d.fillStyle='#bac6da';d.fillRect(j,y+2,z-j-2,1);
        for(let k=0;k<12;k++){
          d.fillStyle=k%2?'#afadc450':'#261a4640';
          d.fillRect(j+Math.floor((z-j)*seedValue(i+k,j)),y+Math.floor(7*seedValue(i-k,j)),2,1);
        }
        j=z;
      }
    }
    for(const s of [-1,1]){
      d.save();d.translate(s*60,208);d.scale(s,1);
      d.drawImage(blendedStone(atlas,'moonBrazier').surface,-74,-110,172,172);
      pool(d,12,-32,51,.9);d.restore();
    }
  }
  c.save();c.scale(.51,.51);
  c.save();c.scale(1,.22);
  const shade=c.createRadialGradient(0,-25,0,0,-25,222);
  shade.addColorStop(0,'#0b1023cc');shade.addColorStop(.76,'#1116325c');shade.addColorStop(1,'#0d122500');
  c.fillStyle=shade;c.fillRect(-222,-247,444,444);c.restore();
  c.drawImage(facade,-228,-254);
  for(const s of [1,-1]){
    candles(c,s*17,-54,3,t);candles(c,s*40,-20,4,t);
    pool(c,s*72,-73,50,.45+Math.sin(t*4+s)*.08);
    environmentBrazier(c,s*72,-69,t,37,s*.77);
  }
  pool(c,0,-60,44,.65,.62);c.restore();return true;
}
// Per-variant trim stays attached to masonry even while the candles flicker.
const carvings=new Map();
function trimmedStone(sprite,name,variant,portal){
  if(name!=='moonTallArch'&&name!=='moonWall'&&name!=='moonArch')return sprite.surface;
  const key=name+':'+Math.floor(variant%3)+':'+portal;
  if(carvings.has(key))return carvings.get(key);
  const tile=document.createElement('canvas');tile.width=tile.height=256;
  const b=tile.getContext('2d');
  if(name==='moonTallArch')lancet(b);
  b.drawImage(sprite.surface,0,0);
  if(name==='moonTallArch'){
    pool(b,122,153,54,.55);banner(b,156,95,-.12);
    ivy(b,229,32,4);ivy(b,57,85,12);
  }else if(name==='moonWall'&&variant%3===1)ivy(b,93,114,1);
  else if(name==='moonArch'&&portal)banner(b,76,121,-.17);
  carvings.set(key,tile);return tile;
}
export function groundedStone(c,kind,x,y,atlas,variant=0,flip=false,t=0,id=''){
  const name=alias[kind]??kind;
  const sprite=blendedStone(atlas,name);if(!sprite)return false;
  const size=sprite.size*(.97+.024*(variant%3));
  c.save();c.translate(Math.round(x),Math.round(y-1));if(flip)c.scale(-1,1);
  const old=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
  if(id==='templedoor'&&cathedral(c,atlas,t)){c.restore();return true}
  c.scale(size/256,size/256);c.translate(-128,-250);
  c.drawImage(trimmedStone(sprite,name,variant,kind==='portal'),0,0);
  if(id==='cavemouth'||id==='caveout'){
    // Actual moonArch opening, above its stone sill. Light softly feathers
    // across inner jambs; no extra luminous border or hard clip.
    const opening=[[116,243],[118,182],[126,166],[143,153],[163,168],[170,187],[170,243]].map(([x,y])=>[(x-143)/27,(y-199)/46]);
    caveVortex(c,143,199,27,46,t,opening);
  }
  if(name==='moonTallArch'){

    candles(c,89,214,4,t);candles(c,172,219,3,t);
  }else if(name==='moonStatue'){
    pool(c,187,136,50,.85+.1*Math.sin(4*t));pool(c,190,221,39,.82);
  }else if(name==='moonArch'&&kind==='portal'){
    candles(c,99,224,4,t);candles(c,184,221,3,t);
  }else if(name==='moonBrazier'){
    pool(c,126,110,72,.49+.075*Math.cos(t*5+x));
    environmentBrazier(c,128,117,t,55,x*.017);
  }
  c.imageSmoothingEnabled=old;c.restore();return true;
}
