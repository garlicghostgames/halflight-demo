// A low-resolution, perspective painting of the actual overworld. The two
// exposures are prepared once. Only the light front and actors animate.
import {diorama} from './ue-diorama.js?build=portfolio-demo-moonlit-133';
import {MAPS,ENEMIES} from './world.js?build=portfolio-demo-moonlit-133';
import {restorationGate,restorationPortalAnchor} from './temple-gates.js?build=portfolio-demo-moonlit-133';
import {enemySprite} from './art.js?build=portfolio-demo-moonlit-133';
import {hash} from './terrain.js?build=portfolio-demo-moonlit-133';

const {sin,cos,floor,round,min,max,abs,sqrt,PI,hypot}=Math,TAU=PI*2;
const clamp=x=>min(1,max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mod=(x,n)=>(x%n+n)%n;
const palettes=[
  null,
  {sky:'#6e98c4',mist:'#ffe5a6',ridge:'#436a72',haze:'#b3d8b7',accent:'#a8ffac',
   trees:['#112f39','#145046','#287852','#629b4d','#b9d258'],light:'#ffdc79',roof:'#546495'},
  {sky:'#428acc',mist:'#fff2d3',ridge:'#33779a',haze:'#9fe3e4',accent:'#8af8ff',
   trees:['#173153','#175967','#1a887e','#56be94','#e6da81'],light:'#ffefa5',roof:'#137b9e'},
  {sky:'#765796',mist:'#ffc16a',ridge:'#803d52',haze:'#f89d61',accent:'#ffa850',
   trees:['#2e233b','#643248','#a33e3c','#eb782e','#ffce5b'],light:'#fff195',roof:'#9e3942'}
];
function surface(w,h,read=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:read});g.imageSmoothingEnabled=false;return g;
}
function box(g,color,x,y,w=1,h=1){
  g.fillStyle=color;g.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)));
}
function oval(g,color,x,y,w,h){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill();
}
function glow(g,color,x,y,r,a=1){
  const old=g.globalAlpha;g.globalAlpha*=a;
  const k=g.createRadialGradient(x,y,0,x,y,r);
  k.addColorStop(0,color);k.addColorStop(.37,color+'61');k.addColorStop(1,color+'00');
  g.fillStyle=k;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=old;
}
function noise(x,y,k){
  const u=floor(x),v=floor(y),a=x-u,b=y-v;
  return (hash(u,v,k)*(1-a)+hash(u+1,v,k)*a)*(1-b)+(hash(u,v+1,k)*(1-a)+hash(u+1,v+1,k)*a)*b;
}
function sky(g,w,h,o,p,ch){
  const y0=h*.202;
  const gradient=g.createLinearGradient(0,0,0,y0);
  gradient.addColorStop(0,p.sky);gradient.addColorStop(.68,ch===3?'#f5936d':'#f6dacc');gradient.addColorStop(1,p.mist);
  g.fillStyle=gradient;g.fillRect(0,0,w,h);
  const sun=o.x+w*.039;
  glow(g,'#fff396',sun,y0*.57,h*.27,.95);
  oval(g,'#fffde9',sun,y0*.56,h*.042,h*.042);
  // Sun-rimmed, stepped banks of cloud.
  for(let j=0;j<33;j++){
    const x=hash(j,ch)*w,y=hash(j,7)*y0*.82;
    const L=15+hash(j,11)*69;
    if(abs(x-sun)<h*.09)continue;
    for(let i=0;i<L;i++){
      const v=sin(i*PI/L)*(.5+noise((i+x)*.087,j,14))*10;
      box(g,'#fff4de34',x+i,y-v,1,v);box(g,'#fff9d99e',x+i,y,1);
    }
  }
  for(let j=0;j<4;j++){
    g.globalAlpha=.22+j*.17;
    for(let x=0;x<w;x++){
      const r=abs(x-sun)/w;
      const n=noise(x*.016,j,ch)*.64+noise(x*.044,j,22)*.3+noise(x*.19,j,12)*.16;
      const y=y0+(j-3)*h*.022-(n-.44)*h*.18*(.48+r*1.9)-r*r*h*.15;
      box(g,p.ridge,x,y,1,y0+12-y);
      if(n>.58)box(g,p.mist,x,y,1,1+hash(x,j)*4);
    }
  }
  g.globalAlpha=1;
  const haze=g.createLinearGradient(0,y0*.72,0,y0+6);haze.addColorStop(0,p.haze+'00');haze.addColorStop(1,p.haze+'c5');
  g.fillStyle=haze;g.fillRect(0,y0*.72,w,y0*.28+6);
}
const soil={
  grass:[85,133,61],moss:[72,127,75],road:[178,155,95],slate:[121,123,104],bridge:[160,113,69],cliff:[59,84,80],
  sand:[222,193,131],shale:[79,121,113],boardwalk:[170,120,83],saltstone:[139,153,141],
  basalt:[104,78,82],scoria:[139,74,63],drystone:[135,99,80],ashpath:[201,135,74],ironfloor:[160,107,78],ashbridge:[91,71,77],escarpment:[70,48,65],
};
function paintFloor(g,m,ch,w,h,o,proj){
  const top=round(proj.top),img=g.createImageData(w,h-top),a=img.data;
  const land=m.tiles,mw=m.width,mh=m.height;
  for(let y=top;y<h;y++){
    const v=(y-proj.top)/proj.dy,sy=floor(v),span=proj.scale(v);
    const inRow=sy>=0&&sy<mh,depth=clamp(sy/mh),haze=.43*(1-ease(depth*3.2));
    for(let x=0;x<w;x++){
      const u=(x-w*.5)/span+mw*.5,sx=floor(u),idx=sy*mw+sx;
      const edge=hash(x>>1,y,11),grain=hash(x,y,ch),k=hash(x>>2,y>>2,ch+3);
      const rough=sin(x*.103+y*.18)+.58*cos(x*.212-y*.21)+.74*sin(y*.094+x*.027);
      let kind=inRow&&sx>=0&&sx<mw?land[idx]:null;
      if(!kind)kind=ch===1?'moss':ch===2?'water':'lava';
      const bank=kind==='lava'||kind==='water';
      let r,b,d,green;
      if(bank){
        const streak=hash(x>>3,y,7)*.75+edge*.3;
        const shaft=clamp(1-abs(x-o.x+rough*14)/(w*.115))**2;
        const v=sin(y*.76+rough+x*.025)*.4+streak*.65;
        if(ch===3){
          const vein=sin(x*.085+y*.14+rough)+sin(y*.54+rough+edge*.5);
          d=clamp(.38+vein*.32+v*.26);r=158+92*d;green=36+87*d+64*d**6;b=30+16*d;
          if(d<.069){r=91+k*35;green=39;b=48;}
        }else{
          const sun=(v>.56?143:51)*shaft;
          r=20+v*27+sun;green=84+v*43+sun-depth*20;b=143+v*36+sun*.63-depth*18;
        }
        if(inRow&&sx>0&&sx<mw-1&&sy>0&&sy<mh-1){
          const coast=land[idx-mw]!==kind||land[idx-1]!==kind||land[idx+1]!==kind;
          if(coast){
            if(ch===3){r=254;green=140+grain*70;b=45;}
            else if(land[idx-mw]!==kind&&grain<.65){r=44;green=86;b=100;}
            else{r=148+grain*77;green=206+edge*42;b=210+grain*33;}
          }
        }
      }else{
        const base=soil[kind]||soil.grass;
        d=rough*7+(grain-.5)*19+(k-.5)*15+sin(x*.027+y*.052)*11;
        if(kind==='road'||kind==='ashpath'||kind==='sand')d*=.74;
        if(kind==='escarpment')d+=sin(x*.49)*14+(hash(x>>2,5)-.5)*31;
        r=base[0]+d;green=base[1]+d;b=base[2]+d*.66;
      }
      const j=((y-top)*w+x)*4;
      a[j]=r+(234-r)*haze;a[j+1]=green+((ch===3?137:226)-green)*haze;a[j+2]=b+((ch===3?120:207)-b)*haze;a[j+3]=255;
    }
  }
  g.putImageData(img,0,top);
}


function shade(g,x,y,r){oval(g,'#091e3477',x+1,y+1,r,r*.31)}
function cedar(g,p,s){
  const tree=p.trees;
  shade(g,0,0,10);box(g,'#392231',-2,-19,4,20);
  box(g,'#997555',-1,-14,1,12);
  for(let j=0;j<5;j++){
    const w=10-j*1.5,y=-4-j*4;
    for(let i=-w;i<w;i++){
      const k=hash(i,j,s),z=y-9+abs(i/w)*8+k*3;
      box(g,tree[0],i,z,1,y-z+3);
      box(g,tree[i<0?1:2],i,z,1,2+k*3);
      if(k>.52)box(g,tree[i<0?2:k>.83?4:3],i,z-1,1,2);
    }
  }
}
function shard(g,ch,s){
  shade(g,0,0,8);
  const hue=ch===2?['#205b76','#3e98a0','#a7f8f2']:['#272135','#573646','#ff8b44'];
  for(let j=-2;j<=2;j++){
    const h=8+hash(s,j)*20-abs(j)*4;
    for(let i=0;i<h;i++){
      const x=j*(2+i*.09),w=i>h-6?1:2;
      box(g,hue[0],x-w,-i,w*2);box(g,hue[1],x,-i,w);if(i>h*.55)box(g,hue[2],x+w-1,-i);
    }
  }
}
function spire(g,x,y,w,h,p,roof=true){
  const z=y-h;
  box(g,'#292739',x-w-1,z,2*w+2,h);
  box(g,'#766474',x-w,z,2*w,h-1);box(g,'#b99380',x,z,w,h-1);
  box(g,'#f4d692',x+w-1,z,1,h-1);
  for(let i=0;i<h;i+=5){
    box(g,'#4437488a',x-w,z+i,2*w,1);
    for(let u=-w;u<w;u+=5)if(hash(x+u,i)>.42)box(g,'#39263599',x+u,z+i,1,4);
  }
  for(let i=0;i<2;i++){
    const v=z+i*8;
    box(g,'#30283d',x-w-2,v-2,2*w+4,3);box(g,'#f4cc88',x-w-2,v-2,2*w+4,1);
  }
  for(let v=z+3;v<y-3;v+=11)for(const u of [-2,2]){
    box(g,'#30283d',x+u-1,v-1,3,6);box(g,'#ffc553',x+u,v,1,4);box(g,'#fff8ca',x+u,v+1,1,2);
  }
  if(!roof)return;
  const top=2*w+5;
  for(let i=0;i<top;i++){
    const r=round((w+2)*(1-i/top));
    box(g,'#261e36',x-r-1,z-3-i,r*2+3);box(g,p.roof,x,z-3-i,r+1);
    box(g,i%3?'#db965d':'#fff6a9',x+r,z-3-i);
  }
  box(g,'#ffcf79',x,z-top-7,1,5);box(g,'#fffbd1',x-1,z-top-7,3);
}
function cathedral(g,p,ch){
  if(restorationGate(g,ch,MAPS[['','forest','coast','cinder'][ch]]))return;
  // Support the whole arcade over the summit, including the two outer
  // towers. Taper both sides into the visible rock.
  if(ch===3)for(let x=-120;x<=120;x++){
    const k=abs(x)/120,a=hash(x>>3,17),b=hash(x>>1,19);
    const depth=round((1-k)*48+6*a+4*b);
    const col=a>.69?'#3d243b':b>.36?'#622e43':'#4d2843';
    box(g,col,x,-8,1,depth+7);
    if(b>.77)box(g,'#873c41',x,-4,1,round(depth*.67));
    if(k>.3&&k<.83&&(abs(x)%47===0||abs(x)%47===1)){
      box(g,'#ff6531',x,-3,1,depth+5);box(g,'#ffc05a',x,1,1,depth*.74);
    }
  }
  // The sanctuary's retaining walls follow the foreshortened hillside.
  for(let i=-57;i<=57;i++){
    const f=abs(i)/57,q=hash(i>>2,4,ch);
    const top=-8+6*f+4*q,fall=8-f*8+q*4;
    box(g,ch===2?'#24536e':'#4a3647',i,top,1,fall-top);
    box(g,q>.55?'#96796e':'#6f5c63',i,top,1,fall-top-3);
    box(g,ch===1?'#82b05c':ch===2?'#ffe4b5':'#dd8751',i,top,1,3);
  }
  box(g,'#4a3647',-44,-11,88,6);
  for(const s of [-1,1]){
    spire(g,s*27,-12,6,ch===2?38:27,p);
    spire(g,s*42,-5,5,ch===3?24:18,p,false);
    for(let u=0;u<15;u++){
      box(g,'#463549',s*(23+u),-18+u*.5,2,10);box(g,'#efce94',s*(23+u),-19+u*.5,2);
    }
  }
  spire(g,0,-10,10,ch===3?50:44,p);
  box(g,'#2c223e',-18,-33,36,25);
  for(let x=-17;x<=17;x++){
    const top=-41+abs(x)*.67;
    box(g,x<0?'#856575':'#b58472',x,top,1,-10-top);
    box(g,'#553347',x,top-2,1,3);box(g,'#ffe3a2',x,top-3);
    if(abs(x)<9){
      const z=-31+abs(x)*.9;
      box(g,'#291c36',x,z,1,-10-z);box(g,'#e8ac65',x,z);
    }
  }
  for(const side of [-1,1]){
    spire(g,side*16,-7,4,30,p);
    box(g,'#872b40',side*31-2,-29,5,14);box(g,'#ffde90',side*31,-28,1,7);
  }
  if(ch===2){
    for(const x of [-27,0,27]){
      const r=x===0?13:8,y=x===0?-56:-51;
      for(let j=0;j<r;j++){
        const width=round(sqrt(r*r-j*j));
        box(g,'#1f415e',x-width,y-j*1.2,width*2+1,2);
        box(g,'#1c8ea7',x-width+2,y-j*1.2,max(1,width*1.36),1);
        box(g,'#8ce5e5',x+width*.47,y-j*1.2,2,1);
      }
      box(g,'#ffe2a0',x-r-1,y+1,2*r+3,2);box(g,'#fffcd7',x,y-r*1.2-5,1,7);
    }
  }
  if(ch===3)for(const k of [-1,1]){
    box(g,'#7b3047',k*33-4,-33,8,26);box(g,'#fb9d44',k*33-1,-30,2,18);
    for(let j=0;j<6;j++)box(g,'#251933',k*(37+j),-30-3*j,4,12);
    box(g,'#ff9b43',k*42-3,-45,7,8);box(g,'#ffed86',k*42-1,-49,3,11);
  }
  oval(g,'#4a263a',0,-34,6,6);oval(g,'#f8ae55',0,-34,5,5);
  box(g,'#fffad9',-1,-38,3,9);box(g,'#fffad9',-4,-35,9,2);
  box(g,'#ffe9a1',-4,-24,9,15);
  for(const a of [-3,0,3])box(g,'#a05f49',a,-22,1,12);
}
function house(g,p,s){
  shade(g,0,0,14);box(g,'#35273c',-9,-11,19,12);box(g,'#bd8060',-7,-10,15,9);
  for(const x of [-5,0,5]){box(g,'#332438',x-2,-8,4,6);box(g,'#ffed9c',x-1,-7,2,4);}
  for(let i=0;i<8;i++){
    box(g,'#302038',-11+i,-10-i,23-2*i);box(g,s%2?p.roof:'#aa443e',-10+i,-11-i,21-2*i);box(g,'#f7b679',10-i,-11-i);
  }
  box(g,'#463748',-7,-20,3,6);
}
function ship(g){
  oval(g,'#0c3d5999',2,2,15,3);box(g,'#4a2c36',-13,-3,27,3);box(g,'#ae6244',-10,-1,20,3);
  box(g,'#433043',0,-23,1,21);
  for(let i=1;i<14;i++){
    box(g,'#a03c54',-i*.66,-20+i,i*.64);
    box(g,'#fff0c2',2,-20+i,i*.59);
  }
  box(g,'#ee9443',0,-23,7,2);
}
function drawWorld(g,m,ch,w,h,p,project,o,proj){
  const stamps=new Map();
  function stamp(kind,x,y,r,s=0){
    const key=kind+s;
    let img=stamps.get(key);
    if(!img){
      const c=surface(42,65);c.translate(21,60);
      if(kind==='tree')cedar(c,p,s);
      if(kind==='shard')shard(c,ch,s);
      if(kind==='hut')house(c,p,s);
      if(kind==='boat')ship(c);
      if(kind==='tower'){shade(c,0,0,11);spire(c,0,0,5,25,p,ch!==3);}
      img=c.canvas;stamps.set(key,img);
    }
    g.drawImage(img,round(x-21*r),round(y-60*r),round(42*r),round(65*r));
  }
  const order=[];
  if(ch===1)for(let i=0;i<850;i++){
    const y=h*(.95+hash(i,19)*.114);
    order.push({kind:'tree',x:hash(i,1)*w,y,s:i%4,r:.45+hash(i,12)*.55});
  }
  for(const prop of m.props){
    const {kind,x,y}=prop;
    const pos=project(x,y),s=floor(hash(x,y)*4),k=pos.y/h;
    const size=(.43+k*.47)*min(1.35,w/625)*(ch===3?.62:1);
    const put=(kind,r=1,dx=0,dy=0)=>order.push({kind,x:pos.x+dx,y:pos.y+dy,r:size*r,s});
    if(kind==='ladder'&&prop.up){
      const z=project(prop.arrival.x,prop.arrival.y);
      const v=pos.y-z.y;
      for(let i=0;i<=v;i++){
        const x=z.x+(pos.x-z.x)*i/v;
        box(g,'#241527',x-4,z.y+i,9);box(g,'#ffad46',x-3,z.y+i);box(g,'#ffad46',x+3,z.y+i);
        if(i%3===0)box(g,'#ffdf99',x-3,z.y+i,7);
      }
    }else if(kind==='pine'||kind==='oak'||kind==='ashTree'){
      put('tree',.79+.35*hash(x,y));
      if(kind==='pine')put('tree',.58,s%2?-6:6,3);
    }else if(kind==='obsidian'||kind==='saltSpire')put('shard',.6+.4*hash(y,x));
    else if(['fishHut','house','ashHouse','tideMill','smoker'].includes(kind))put('hut',1.37);
    else if(['lighthouse','chimney','ashArch','furnace','moonTallArch','shrine','moonStatue'].includes(kind))put('tower',1.21);
    else if(kind==='wreck')put('boat',.88);
    else if(kind==='coral'||kind==='moonFlowers'){
      box(g,kind==='coral'?'#e37887':'#f5bf83',pos.x,pos.y,2,1);box(g,'#fff5b9',pos.x+2,pos.y-1);
    }else if(kind==='seal'&&ch!==2){
      put('tower',1);glow(g,p.light,pos.x,pos.y,15,.56);
    }
  }
  if(ch===1)for(let j=0;j<1450;j++){
    const y=proj.top+hash(j,9)*h*.85,side=j%2?-1:1,depth=(y-proj.top)/proj.dy;
    const x=w*.5+side*(m.width*proj.scale(depth)*.48+hash(j,17)*w*.31);
    if(x>-15&&x<w+15)order.push({kind:'tree',x,y,s:j%4,r:.34+hash(j,21)*.23+y/h*.38});
  }
  order.sort((a,b)=>a.y-b.y);
  for(const a of order){
    if(hypot((a.x-o.x),1.6*(a.y-o.y))<min(w*.073,51))continue;
    stamp(a.kind,a.x,a.y,a.r,a.s);
  }
  const r=min(w/776,h/464);
  g.save();g.translate(round(o.x),round(o.y));g.scale(r,r);cathedral(g,p,ch);g.restore();
  // Two banks of foreground trees form a natural frame.
  for(let j=0;j<46;j++){
    const side=j%2?-1:1,depth=j/46;
    const x=(side<0?0:w)-side*hash(j,28)*w*.11*depth;
    stamp(ch===3?'shard':'tree',x,h*(.83+depth*.26),(.6+2.6*depth)*min(1,w/540),j%4);
  }
}


function nightExposure(day,w,h){
  const shade=surface(w,h),image=day.getImageData(0,0,w,h),data=image.data;
  // Preserve highlights under a bank of violet storm clouds.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    const luma=(data[i]*.26+data[i+1]*.55+data[i+2]*.19);
    const veil=sin(x*.044+cos(y*.079))*sin(y*.073+x*.014)*.5+.5;
    const luminance=luma*(.31+.22*veil);
    data[i]=7+luminance*.65;
    data[i+1]=5+luminance*.7;
    data[i+2]=22+luminance*1.13;
  }
  shade.putImageData(image,0,0);
  return shade.canvas;
}
function projectWorld(m,w,h){
  const top=h*.203,dy=h*.772/m.height;
  const scale=y=>w*(.61+.37*y/m.height)/m.width;
  const point=(x,y)=>({x:w*.5+(x-m.width*.5)*scale(y),y:top+y*dy});
  return {top,dy,scale,point};
}
function setup(ch,packet,w,h){
  const zone=['','forest','coast','cinder'][ch],goal=['','temple','salt','ash'][ch];
  const m=MAPS[zone],temple=m.props.find(p=>p.kind==='portal'&&p.to===goal);
  const proj=ch===3?mountainProjection(m,w,h):projectWorld(m,w,h),point=proj.point,o=point(temple.x,temple.y);
  const p=palettes[ch],day=surface(w,h,true);
  sky(day,w,h,o,p,ch);
  // Remove the local entrance tiles from the fallback paint pass only.
  // Keep the live map, projected entities and distant roads untouched.
  const tiles=m.tiles.slice(),cx=Math.floor(temple.x),cy=Math.floor(temple.y);
  for(let y=cy-1;y<[0,50,58,58][ch];y++)for(let x=cx-6;x<=cx+(ch===2?45:6);x++){
    const i=y*m.width+x,k=tiles[i],near=abs(x-cx)<=5;
    if(ch===1&&near&&(k==='slate'||k==='road'))tiles[i]='moss';
    if(ch===2&&((near&&k==='saltstone')||(x>=cx&&y<=46&&k==='boardwalk')))tiles[i]='water';
    if(ch===3&&near&&(k==='drystone'||k==='ashbridge'))tiles[i]='lava';
  }
  const terrain={...m,tiles};
  if(ch===3)volcano(day,terrain,w,h,o,proj);else paintFloor(day,terrain,ch,w,h,o,proj);
  drawWorld(day,m,ch,w,h,p,point,o,proj);
  const innerLight=day.createLinearGradient(0,proj.top,0,h*.45);
  innerLight.addColorStop(0,p.haze+'00');innerLight.addColorStop(.23,p.haze+'47');innerLight.addColorStop(1,p.haze+'00');
  day.fillStyle=innerLight;day.fillRect(0,proj.top,w,h*.45);
  const dusk=nightExposure(day,w,h);
  // The brazier has already ignited. The temple is the first landmark
  // to regain colour, ahead of the wave travelling through the valley.
  const lamp=dusk.getContext('2d'),unit=min(w/776,h/464);
  lamp.save();lamp.translate(round(o.x),round(o.y));lamp.scale(unit,unit);
  lamp.globalAlpha=1;restorationGate(lamp,ch,m);lamp.restore();
  const stretch=min(1.35,max(.65,w/h*.86));
  const distance=(x,y)=>hypot(x-o.x,(y-o.y)*stretch);
  const far=max(distance(0,h),distance(w,h))+12;
  const enemies=[],species=new Set(m.encounters.flatMap(site=>site.waves.flat()));
  function addEnemy(v,minimum){
    if(!Number.isFinite(v.x)||!Number.isFinite(v.y)||!species.has(v.kind)||!ENEMIES[v.kind])return;
    const at=point(v.x,v.y),d=distance(at.x,at.y);
    if(d<30||at.y>h-6||enemies.some(a=>hypot(a.x-at.x,(a.y-at.y)*1.6)<minimum))return;
    const seed=floor(hash(v.x,v.y)*2048);
    const hp=ENEMIES[v.kind].hp;
    const actor={id:seed,x:v.x,y:v.y,zone,kind:v.kind,hp,maxHp:hp,phase:1,pattern:seed%2,
      facing:at.x<o.x?0:Math.PI,attackAt:-100,castStart:-100,castUntil:-100,recoveryUntil:-100,step:0};
    // Invert the light front's acceleration so a burst keeps advancing
    // during the final hold, after the wave has left the last corner.
    const arrival=.6+3.7*(sqrt(.76*.76+.96*d/far)-.76)/.48;
    enemies.push({...at,arrival,seed,actor});
  }
  for(const v of (packet?.restorationEnemies??[]).slice(0,64))addEnemy(v,22);
  for(const site of m.encounters??[]){
    const wave=site.waves[0],kind=wave[floor(hash(site.x,site.y)*wave.length)];
    addEnemy({...site,kind},28);
    if(hash(site.x,site.y)>.6)addEnemy({x:site.x+13,y:site.y+3,kind:wave[1]},20);
  }
  const sparkle=[];
  for(let j=0;j<500;j++){
    const x=hash(j,7)*w,y=hash(j,41)*h;
    sparkle.push({x,y,d:distance(x,y),k:hash(j,48)});
  }
  const movie=surface(w,h);
  const water=[];
  if(ch===2)for(let i=0;i<400;i++){
    const x=hash(i,212)*m.width,y=hash(i,8)*m.height;
    if(m.tiles[floor(y)*m.width+floor(x)]!=='water')continue;
    const q=point(x,y);
    water.push({...q,d:distance(q.x,q.y)});
  }
  return {p,w,h,o,day:day.canvas,dusk,movie,stretch,far,enemies,sparkle,falls:proj.falls,water};
}
function apparition(g,a,t,age,p,w,h){
  const q=clamp(age/.54),s=a.seed,frame=t*3+s;
  const x=a.x+sin(frame)*1.5,y=a.y+sin(frame*.6)*2;
  const scale=(.49+a.y/h*.3)*min(1,w/552);
  if(age<.14){
    g.save();g.translate(round(x),round(y));g.scale(scale,scale);
    if(age>0)g.globalAlpha=1-age/.14;
    a.actor.step=sin(frame)*.65;
    enemySprite(g,a.actor,0,0,t,t,.4);
    if(age>0)glow(g,'#fff3ac',0,-11,27,1);
    g.restore();
  }
  if(age<0||q>=1)return;
  g.save();g.globalAlpha=1-q*q;
  glow(g,p.light,x,y-7,22*(1-q)+6,1-q*.6);
  const beam=sin(q*PI);
  box(g,'#fff9c4',x,y-11-beam*19,2,18+beam*10);
  box(g,'#ffffff',x-7*beam,y-11,14*beam);

  for(let i=0;i<18;i++){
    const b=hash(i,s),d=q*(14+31*b);
    const u=x+cos(i*2.4)*d,j=y-7+sin(i*2.4)*d*.62-q*q*31;
    box(g,i%3?'#fffcd8':p.light,u,j,1+(i%4===0),1+2*(1-q));
  }
  g.restore();
}
function ringPath(g,o,r,t){
  g.beginPath();
  for(let i=0;i<=180;i++){
    const a=i*TAU/180;
    const d=r+(sin(11*a-t*3)+sin(21*a+t*5)+.55*sin(73*a))*min(2,r*.06);
    g.lineTo(o.x+d*cos(a),o.y+d*sin(a));
  }
  g.closePath();
}
function wave(g,s,t,r){
  const {o,p,day,w,h,stretch}=s;
  const alpha=clamp(r/19)*clamp((4.36-t)*5);
  if(t>=4.3){g.drawImage(day,0,0);return;}
  if(r<1)return;
  g.save();g.translate(o.x,o.y);g.scale(1,1/stretch);g.translate(-o.x,-o.y);
  ringPath(g,o,r,t);
  g.save();g.clip();g.setTransform(1,0,0,1,0,0);g.drawImage(day,0,0);g.restore();
  g.globalCompositeOperation='screen';
  const stop=r+41,k=g.createRadialGradient(o.x,o.y,max(0,r-86),o.x,o.y,stop);
  const peak=min(86,r)/(min(86,r)+41);
  k.addColorStop(0,p.accent+'00');k.addColorStop(peak*.68,p.accent+'83');
  k.addColorStop(peak,p.light);k.addColorStop(peak+.12,'#fffcbfa8');k.addColorStop(1,p.accent+'00');
  g.globalAlpha=alpha;g.fillStyle=k;g.fillRect(o.x-stop,o.y-stop,stop*2,stop*2);
  for(const [offset,width,color] of [[-14,1,p.accent],[-5,6,p.light],[0,3,'#fffef6'],[9,1,'#fffcb9']]){
    ringPath(g,o,max(0,r+offset),t+offset*.019);g.lineWidth=width;g.strokeStyle=color;g.stroke();
  }
  g.restore();
}

// The map stores the climb as two escarpment belts and a final lava cut.
// Expand the steep sections without changing either terrace's route layout.
// Each cliff lip bows towards the camera; the inverse is used by the raster.
function mountainProjection(m,w,h){
  const bounds=[0,46,58,160,172,272,284,m.height];
  const heights=[.19,.256,.36,.49,.613,.741,.849,1.012];
  const spans=[.42,.43,.46,.55,.66,.76,.86,1.03];
  function row(y){
    let i=0;while(i<6&&y>bounds[i+1])i++;
    const k=(y-bounds[i])/(bounds[i+1]-bounds[i]);
    return {height:(heights[i]+(heights[i+1]-heights[i])*k)*h,scale:(spans[i]+(spans[i+1]-spans[i])*k)*w/m.width};
  }
  const lip=x=>h*(abs(x/w-.5)**1.59)*.285;
  function point(x,y){
    const a=row(y),u=w*.5+(x-m.width*.5)*a.scale;
    return {x:u,y:a.height-lip(u)};
  }
  function inverse(x,y){
    const v=(y+lip(x))/h;
    let i=0;while(i<6&&v>heights[i+1])i++;
    const k=(v-heights[i])/(heights[i+1]-heights[i]);
    const u=m.width*(.5+(x/w-.5)/(spans[i]+(spans[i+1]-spans[i])*k));
    return {u,v:bounds[i]+(bounds[i+1]-bounds[i])*k,i,k};
  }
  return {top:h*heights[0],point,inverse,falls:[]};
}
function volcano(g,m,w,h,o,proj){
  const top=floor(.147*h),mw=m.width;
  const bg=g.getImageData(0,top,w,h-top),a=bg.data;
  for(let x=0;x<w;x++){
    const n=x/w-.5,side=abs(n),j0=x*.012;
    const ridge=[0,1,2].map(j=>.37+j*.18-side*.29-.13*noise(x*.019,j,9)-.038*noise(x*.087,j,3));
    for(let y=top;y<h;y++){
      const index=((y-top)*w+x)*4,height=y/h;
      const dot=hash(x,y,9),grain=hash(x>>1,y>>1,2),fog=cos(y*.135+sin(x*.014))+sin(y*.054+x*.023);
      const field=proj.inverse(x,y);
      const {u,v,i,k}=field;
      const idx=floor(v)*mw+floor(u),kind=u>=0&&u<mw&&v>=0?m.tiles[idx]:null;
      const spill=kind==='lava'&&u>4&&u<mw-4;
      const under=kind&&kind!=='lava'&&kind!=='escarpment';
      const rim=.075+max(0,height-.222)*.61+.03*noise(y*.057,x*.02,10);
      const facets=noise(x*.037,y*.049,3)-.5;
      const cliff=side-rim+.048*facets+.019*sin(x*.033+y*.084)+grain*.007;
      let r,b,green;
      if(!under&&(cliff>0||height<.18)){
        if(height<ridge[0]){
          // Fade through a luminous inversion into ravines below cloud level.
          const a0=ease((height-.147)/.04);
          r=a[index]*(1-a0)+(249+fog*3)*a0;
          green=a[index+1]*(1-a0)+(170+fog*13)*a0;
          b=a[index+2]*(1-a0)+(108+fog*10)*a0;
        }else{
          const j=height>ridge[2]?2:height>ridge[1]?1:0;
          const peak=ridge[j],mist=clamp((height-peak)*4.9);
          const contrast=sin(x*.088-y*.055)*6+facets*31+dot*9;
          const cloud=clamp(fog*.7+mist-1.1)*.53;
          r=172-j*49+contrast+mist*48+cloud*65;
          green=74-j*22+contrast*.66+mist*40+cloud*67;
          b=84-j*13+contrast*.79+mist*21+cloud*53;
          if(height<peak+.007){r+=60;green+=36;}
        }
      }else{
        const grain2=sin(x*.23+y*.36+fog)*.5+dot-.5;
        const cut=i===1||i===3||i===5;
        const margin=u<-.5||u>mw+.5||cliff>-.025&&spill;
        if((cut&&!under)||margin||!kind){
          // Vertical basalt columns rake outwards as the mountain broadens.
          const steer=(x-w*.5)/(1+height*.31)-y*n*.11;
          const warp=steer+1.1*sin(y*.13+x*.05)+facets*2+grain*.45;
          const col=floor(warp/6),lip=mod(warp,6),seed=hash(col,i);
          const ledge=mod(y+seed*17+lip*.73+fog*.5,17);
          const face=lip<1?-31:lip<2?17:lip>4?-11:0;
          const edge=ledge<1.4?-14:ledge<2.4?10:0;
          const c=face+edge+seed*28+facets*20+grain2*9;
          const fire=clamp(1+cliff*15)+clamp(k-.69)*1.4;
          r=62+c+fire*53;green=30+c*.61+fire*10;b=51+c*.77;
          if(cut&&k<.045+seed*.08){r+=72;green+=40;b+=19;}
          if(seed>.805&&lip<1.85&&sin(y*.072+col)>.2){r=205+dot*46;green=53+grain*27;b=20;}
          if(abs(cliff)<.005){r=245;green=110;b=35;}
        }else if(spill){
          const lava=sin(x*.09+y*.16+fog)+cos(y*.53+fog+grain*.36);
          const z=clamp(.5+lava*.25+grain2*.15);
          r=151+99*z;green=31+82*z+75*z**6;b=28+15*z;
          if(z<.13){r=103;green=37;b=42;}
        }else{
          const base=soil[kind]||soil.basalt;
          const j=facets*28+grain2*13+sin(j0+y*.35)*7;
          r=base[0]+j;green=base[1]+j;b=base[2]+j;
        }
      }
      if(!under&&cliff>0){
        const stratus=clamp(fog*.48+cos(x*.013+y*.18)*.28+.22)*.39;
        const at=ease((height-.147)/.042);
        const dapple=height>.27?(grain-.5)*6:0;
        r=a[index]*(1-at)+(r+(255-r)*stratus+dapple)*at;
        green=a[index+1]*(1-at)+(green+(201-green)*stratus+dapple)*at;
        b=a[index+2]*(1-at)+(b+(156-b)*stratus+dapple)*at;
      }
      a[index]=r;a[index+1]=green;a[index+2]=b;a[index+3]=255;
    }
  }
  g.putImageData(bg,0,top);
  // Where the lava crosses an edge, carry its hot stream down the exposed face.
  for(const [start,end] of [[46,58],[160,172],[272,284]]){
    for(let x=24;x<mw-16;x+=11){
      if(m.tiles[(start-1)*mw+x]!=='lava'||m.tiles[end*mw+x]!=='lava')continue;
      if(start===46&&(x<121||x>215))continue;
      if(hash(x,start)<.36)continue;
      const from=proj.point(x,start-1),to=proj.point(x,end+1);
      proj.falls.push({from,to});
      const thick=1+floor(hash(start,x)*2.4);
      for(let y=round(from.y);y<=round(to.y);y++){
        const f=(y-from.y)/(to.y-from.y),u=round(from.x+(to.x-from.x)*f+.65*sin(y*.27+x));
        box(g,'#ff431f8a',u-thick-2,y,thick*2+5);box(g,'#ff6e16',u-thick,y,thick*2+1);
        box(g,y%6?'#ffce46':'#fff7a3',u,y,thick);
      }
      glow(g,'#ff9e27',to.x,to.y,9,.78);
    }
  }
  // The exact authored roads stay visible even where a foreshortened ledge
  // occupies less than one pixel per tile.
  for(const route of m.paths)for(let i=1;i<route.length;i++){
    const [x0,y0]=route[i-1],[x1,y1]=route[i];
    const n=ceilRouteSteps(x0,y0,x1,y1);
    for(let a=0;a<=n;a++){
      const u=x0+(x1-x0)*a/n,v=y0+(y1-y0)*a/n,q=proj.point(u,v);
      // Omit the old summit approach in the low-resolution fallback.
      if(v>=58)box(g,'#ffce849a',q.x-1,q.y,2,1);
    }
  }
}
function ceilRouteSteps(x,y,u,v){return max(1,Math.ceil(hypot(x-u,y-v)*4))}


function render(s,ch,t){
  const {o,p,w,h,dusk,movie:g,far,sparkle,enemies}=s;
  const q=max(0,(t-.6)/3.7),r=far*q*(.76+.24*q);
  g.drawImage(dusk,0,0);
  wave(g,s,t,r);
  if(s.falls)for(const {from,to} of s.falls){
    const q=mod(t*1.27+from.x*.1,1);
    const x=from.x+(to.x-from.x)*q,y=from.y+(to.y-from.y)*q;
    if(hypot(x-o.x,(y-o.y)*s.stretch)<r){
      box(g,'#fff5a48f',x,y,1,4);
      box(g,'#ffe2a8',to.x+sin(t*4+to.y)*5,to.y-sin(q*PI)*6,1,2);
    }
  }
  for(const w0 of s.water){
    if(w0.d>r)continue;
    const v=sin(t*2.7+w0.y+w0.x*.14);
    if(v>.47)box(g,v>.92?'#fffcd7b5':'#acf8ff74',w0.x-v*4,w0.y,9*v);
  }
  const progress=clamp((t-.6)/3.7);
  const flash=Math.exp(-((t-.61)**2)*83);
  const beat=clamp(t*2.3);
  const a=restorationPortalAnchor(ch),y=o.y+min(w/776,h/464)*(a?a.y-a.h*.42:-21);
  g.save();g.globalCompositeOperation='screen';
  if(t>.57){
    const shine=clamp((t-.57)*2);
    g.globalAlpha=shine*.058;
    for(let i=0;i<14;i++){
      const x=(i*.117+.1)*w;
      g.beginPath();g.moveTo(o.x,y);
      g.lineTo(x-w*.036,h);g.lineTo(x+w*.04,h);g.fillStyle=p.mist;g.fill();
    }
    g.globalAlpha=1;
    glow(g,p.light,o.x+w*.039,h*.111,h*.33,.32*shine);
  }
  glow(g,p.accent,o.x,y,26+beat*42+flash*h*.56,.32*beat+.56*flash);
  const pillar=(3+flash*27+beat*3)*(1-.54*progress);
  g.globalAlpha=beat*(1-progress*.8);
  box(g,p.light,o.x-pillar*.5,0,pillar,y);
  box(g,'#fffde2',o.x-pillar*.17,0,pillar*.34,y+2);
  box(g,'#fff4a3',o.x-18-flash*80,y-1,36+160*flash,2);
  glow(g,'#ffffdf',o.x,y,17+flash*38,.95);
  g.restore();
  for(const a of enemies){
    const age=t-a.arrival;
    if(age<.54)apparition(g,a,t,age,p,w,h);
  }
  for(const a of sparkle){
    const d=r-a.d;
    if(d>-17&&d<58&&r>3){
      const k=clamp((d+17)/75);
      g.globalAlpha=sin(k*PI);
      box(g,a.k>.44?'#fffcd6':p.accent,a.x+sin(a.k*73+t*4)*6,a.y-k*k*32,1+(a.k>.91),2+3*a.k);
    }else if(a.k>.78){
      g.globalAlpha=.52+.4*sin(t*2+a.k*482);
      box(g,d>0?p.light:'#a397dc',a.x+sin(t*2+a.k*32)*4,mod(a.y-t*(4+8*a.k),h),1,2);
    }
  }
  g.globalAlpha=1;
  if(t>2.3)for(let j=0;j<7;j++){
    const x=w*(.24+hash(j,11)*.35+.072*(t-2.3)),v=h*(.125+hash(j,22)*.094)-t;
    const rise=sin(t*7+j)*2.2;
    g.globalAlpha=clamp((t-2.3)*.87);
    box(g,p.ridge,x,v,2);box(g,p.ridge,x-2,v+rise,2);box(g,p.ridge,x+2,v+rise,2);
  }
  g.globalAlpha=1;
}
export function createRestorationLandscape(chapter,packet={}){
  const ch=chapter===2?2:1;
  const hd=diorama(ch,packet,MAPS[['','forest','coast','cinder'][ch]],ENEMIES,enemySprite);
  let scene;
  return function draw(ctx,w,h,t){
    if(w>0&&h>0&&hd(ctx,w,h,t))return;
    if(!(w>0&&h>0))return;
    const aspect=w/h,H=round(min(688,714/aspect,514/sqrt(aspect))),W=round(H*aspect);
    if(!scene||scene.w!==W||scene.h!==H)scene=setup(ch,packet,W,H);
    render(scene,ch,t);
    // Pan from the lit temple to the whole valley. Crop in source coordinates
    // to keep the same geometry on tall handheld and wide desktop displays.
    const size=min(W/776,H/464);
    const start=min(6,H/(106*size));
    // Ease the visible area, rather than enlarging the shot linearly. The
    // first frame is the facade, the last shows the full route to its door.
    const pull=.66*ease(t/2.96)+.34*ease(t/4.46);
    const crop=(1-pull)/start+pull,z=1/crop;
    const x=(1-crop)*scene.o.x;
    const y=max(0,scene.o.y-size*42-H/(2*start))*(1-pull);
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(scene.movie.canvas,x,y,W/z,H/z,0,0,w,h);
    // Reproject the actual facade above the low-resolution map on the close
    // shot. A full-resolution window, portal and spires survive the zoom.
    if(t<1.32){
      const sx=z*w/W,sy=z*h/H,alpha=1-ease((t-.62)/.7);
      ctx.save();ctx.translate((round(scene.o.x)-x)*sx,(round(scene.o.y)-y)*sy);
      ctx.scale(size*sx,size*sy);ctx.globalAlpha=alpha;
      restorationGate(ctx,ch,MAPS[['','forest','coast','cinder'][ch]],t);
      const flash=Math.exp(-((t-.61)**2)*83),power=clamp(t*2.3);
      ctx.globalAlpha=alpha*power;ctx.globalCompositeOperation='screen';
      const aperture=restorationPortalAnchor(ch),beam=aperture?aperture.y-aperture.h*.42:-21;
      glow(ctx,scene.p.accent,0,beam,24+flash*62,.5+.4*flash);
      const radius=1.35+8*flash;
      ctx.fillStyle='#fff6bc';ctx.fillRect(-radius,-190,2*radius,190+beam);
      ctx.fillStyle='#fffef8';ctx.fillRect(-.56,-190,1.12,190+beam);
      ctx.fillRect(-12-flash*23,beam-.45,24+46*flash,1.1);
      ctx.restore();
    }
    ctx.restore();
  };
}
