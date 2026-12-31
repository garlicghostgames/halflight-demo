import {groupTerrainSamples} from './mobile-performance.js?build=portfolio-demo-moonlit-133';
import {hash} from './terrain.js?build=portfolio-demo-moonlit-133';
import {COAST_MAPS} from './coast-world.js?build=portfolio-demo-moonlit-133';
import {clearTempleScenery} from './temple-paths.js?build=portfolio-demo-moonlit-133';

import {watch as lighthouseHD} from './ue-relic.js?build=portfolio-demo-moonlit-133';
export const coastColors={sand:'#927f73',shale:'#556577',boardwalk:'#b48762',saltstone:'#54768c',saltinlay:'#65a0ac',saltgate:'#edbc6c'};
const tau=2*Math.PI,{sin,cos,round,floor,abs,min,max,sqrt}=Math;
const clip=n=>max(0,min(1,n)),mod=(n,m)=>(n%m+m)%m;
const ink='#0e1529',copper='#a16c48',gold='#f9c583',aqua='#68dace',ice='#c6f7ff',stone='#384e6a';
function rect(c,color,x,y,w=1,h=1){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));}
function path(c,color,p,l=0){
  c.beginPath();c.moveTo(round(p[0]),round(p[1]));
  for(let i=2;i<p.length;i+=2)c.lineTo(round(p[i]),round(p[i+1]));
  if(l){c.lineWidth=l;c.strokeStyle=color;c.stroke();}
  else{c.fillStyle=color;c.fill();}
}
function oval(c,color,x,y,w,h,l=0){
  c.beginPath();c.ellipse(round(x),round(y),w,h,0,0,tau);
  if(l){c.strokeStyle=color;c.lineWidth=l;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function light(c,color,x,y,r,a){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(.4,color+'59');g.addColorStop(1,color+'00');
  c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function surface(w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const ctx=el.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;return ctx;
}
// Illustrated coastal scenery uses the approved atlas and existing hand-painted
// material sheet. Sample in world coordinates rather than repeating per tile.
const coastSceneImage=typeof Image==='function'?new Image():null;
const coastMaterialImage=typeof Image==='function'?new Image():null;
const coastDetailImage=typeof Image==='function'?new Image():null;
let coastSceneLoaded=false,coastDetailLoaded=false,coastMaterialPixels=null;
const scenePromise=coastSceneImage?new Promise(done=>{
  coastSceneImage.onload=()=>{coastSceneLoaded=coastSceneImage.naturalWidth===1774&&coastSceneImage.naturalHeight===887;done(coastSceneLoaded);};
  coastSceneImage.onerror=()=>done(false);
  coastSceneImage.src='./art/coast-moonlit-atlas.png?v=moonlit-1';
}):Promise.resolve(false);
const materialsPromise=coastMaterialImage?new Promise(done=>{
  coastMaterialImage.onload=()=>{
    const w=coastMaterialImage.naturalWidth,h=coastMaterialImage.naturalHeight;
    if(w!==768||h!==512){done(false);return;}
    const c=surface(384,256);
    c.drawImage(coastMaterialImage,0,0,384,256);
    coastMaterialPixels=c.getImageData(0,0,384,256).data;done(true);
  };
  coastMaterialImage.onerror=()=>done(false);
  coastMaterialImage.src='./art/moonlit-materials.webp';
}):Promise.resolve(false);
const detailsPromise=coastDetailImage?new Promise(done=>{
  coastDetailImage.onload=()=>{coastDetailLoaded=coastDetailImage.naturalWidth===1774&&coastDetailImage.naturalHeight===887;done(coastDetailLoaded);};
  coastDetailImage.onerror=()=>done(false);
  coastDetailImage.src='./art/coast-moonlit-details.png?v=moonlit-1';
}):Promise.resolve(false);
export const coastSceneArtReady=Promise.all([scenePromise,materialsPromise,detailsPromise]);
const mirrorTexture=n=>{const i=mod(floor(n),256);return i<128?i:255-i;};
function coastMaterialSample(x,y,type){
  if(!coastMaterialPixels)return null;
  const col=type==='sand'?1:0;
  const i=mirrorTexture(x+col*19),j=mirrorTexture(y+col*37);
  // Rounded slate-and-moss shale reads dry beside the original turquoise sea.
  const q=(((type==='shale'?0:128)+j)*384+col*128+i)*4;
  return q;
}
// Source rectangles are isolated, verified alpha bounds in the generated atlas.
// Each is fit to the prior logical prop size with its original world footpoint.
// Keep the more narrative-specific hulk, ghost wreck, and ruined lighthouse.
const portraitCells=[
  [21,61,416,376], [458,28,433,410], [952,0,313,452], [1323,43,449,390],
  [18,475,411,398], [468,534,402,333], [910,458,394,417], [1335,459,439,417]
];
function coastArtwork(kind,s){
  if(!coastSceneLoaded)return null;
  switch(kind){
    case 'fishHut':return [s%2,125,129,12,0];
    case 'tideMill':return [s%2,129,129,10,-18];
    case 'lighthouse':return [2,93,140,8,0];
    case 'saltArch':return [3,149,140,5,0];
    case 'wreck':return s===0?[4,149,119,8,0]:null;
    case 'netRack':return [5,83,76,8,0];
    case 'bell':return [6,64,83,6,0];
    case 'saltSpire':return [7,69,100,5,0];
    default:return null;
  }
}
function engravedBellCount(c,name,y){
  const count=name==='Low'?1:name==='Deep'?2:3;
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*5;
    rect(c,'#132533',x-2,y-1,5,5);rect(c,'#7ee8d8',x-1,y,3,3);rect(c,'#ddffef',x,y,1,1);
  }
}

// Detail atlas cells remain visual decorations attached to existing props;
// the barrel cell is intentionally NOT used to avoid implying fake loot.
const detailCells=[
  [20,114,393,312],[458,48,412,391],[884,142,438,282],[1354,165,412,257],
  [8,545,430,292],[448,508,430,323],[912,544,389,278],[1325,537,442,312]
];
function drawCoastDetail(c,index,x,y,maxW,maxH,flip=false){
  if(!coastDetailLoaded)return false;
  const [sx,sy,sw,sh]=detailCells[index],fit=Math.min(maxW/sw,maxH/sh),w=round(sw*fit),h=round(sh*fit);
  c.save();c.translate(round(x),round(y));if(flip)c.scale(-1,1);
  c.imageSmoothingEnabled=false;
  c.drawImage(coastDetailImage,sx,sy,sw,sh,-floor(w/2),-h,w,h);
  c.restore();return true;
}
function smallCoastArtwork(c,kind,s){
  if(kind==='piling')return drawCoastDetail(c,1,0,7,36,32);
  if(kind==='driftwood')return drawCoastDetail(c,5,0,7,47,31);
  if(kind==='kelp')return drawCoastDetail(c,6,0,5,39,34);
  return false;
}
function attachCoastDetails(c,kind,s){
  if(!coastDetailLoaded)return;
  // Never add a new entity, fake container, or block. Only enrich the
  // weathered feet of the actual ruin or worksite within its old canvas.
  switch(kind){
    case 'hoist':
      drawCoastDetail(c,7,-25,8,34,29,s%2===1);
      drawCoastDetail(c,6,27,10,22,13);break;
    case 'smoker':
      drawCoastDetail(c,2,-27,8,32,15,s%2===1);
      drawCoastDetail(c,6,26,10,23,16);break;
    case 'shrine':case 'seaGraves':case 'organ':
      drawCoastDetail(c,2,-25,8,34,19,s%2===1);
      drawCoastDetail(c,3,24,10,29,17,s%2===0);break;
    case 'leviathanBones':
      drawCoastDetail(c,4,-37,9,24,15);
      drawCoastDetail(c,6,36,9,24,16,s%2===1);break;
    case 'waypost':
      drawCoastDetail(c,6,-9,9,21,15,s%2===1);break;
    case 'coral':
      drawCoastDetail(c,4,-6,7,24,12,s%2===1);
      drawCoastDetail(c,6,9,9,14,11);break;
    default:break;
  }
}
function drawCoastArtwork(c,kind,s,name){
  if(smallCoastArtwork(c,kind,s))return true;
  const setup=coastArtwork(kind,s);if(!setup)return false;
  const [i,maxW,maxH,baseY,dx]=setup,[sx,sy,sw,sh]=portraitCells[i];
  const fit=Math.min(maxW/sw,maxH/sh),dw=round(sw*fit),dh=round(sh*fit);
  c.imageSmoothingEnabled=false;
  c.drawImage(coastSceneImage,sx,sy,sw,sh,round(dx-dw/2),baseY-dh,dw,dh);
  if(kind==='bell')engravedBellCount(c,name,baseY-dh+23);
  if(kind==='tideMill'){
    // Wheel, beam, smoke and original deck stay dynamic and in the same place.
    post(c,14,6,45,10);post(c,54,-7,47,9);
    path(c,ink,[11,-25,56,-45],10);path(c,timber[2],[11,-25,56,-45],7);
    path(c,timber[4],[11,-29,56,-49],1);
    strand(c,-6,-78,53,-59,16);lantern(c,48,-54);
  }
  return true;
}

// World-space texture samples cover exactly the compound diamonds used by the
// chunk compositor. Terrain is baked once. Only the foam and glints animate.
const samples=[],moonY=new Float64Array(19),ripples=new Float64Array(36);
// Each harmonic has a fixed local phase on the diamond. Rotate these
// precalculated offsets by the tile's world phase once per tile.
function harmonics(x,y){
  const a=.063*x+.025*y,b=.075*y+.014*x,d=.019*x+.03*y;
  return {sa:sin(a),ca:cos(a),sb:sin(b),cb:cos(b),sd:sin(d),cd:cos(d)};
}
for(let j=0;j<19;j++)for(let i=0;i<36;i++){
  const a=(i+.5-18)/17,b=(j+.5-9)/9,u=(a+b+1)/2,v=(b-a+1)/2;
  if(u>=-.02&&u<=1.02&&v>=-.02&&v<=1.02)samples.push({u:clip(u),v:clip(v),q:(j*36+i)*4,i,j,...harmonics(i,j)});
}
const coarseSamples=groupTerrainSamples(samples);
let tile,sheet;
const tides=new WeakMap();
const foamFrames=new Map(),footprints=new Map(),quays=new Map();
// Moonlight follows one continuous channel in world space. Tide bands are
// shared across diamond boundaries, so the reflection holds still on a pan.
const moon=(x,y)=>max(0,cos(.011*x+.57*sin(.018*y))-.8)*5;
const choir=[[72,119,7],[72,38,9],[72,15,4],[54,118,2],[90,118,2],[72,105,2]];
function tileAt(m,x,y){return x<0||y<0||x>=m.width||y>=m.height?'water':m.tiles[y*m.width+x];}
// Bake a 24-frame shoreline strip when the corresponding terrain first
// loads. A corner with several wet edges still needs just one draw.
function foamStrip(mask){
  if(!mask)return null;
  if(foamFrames.has(mask))return foamFrames.get(mask);
  const g=surface(24*40,24);
  for(let beat=0;beat<24;beat++)for(let k=0;k<4;k++)if(mask&(1<<k)){
    for(let n=0;n<9;n++){
      const u=n/9,z=sin(beat*tau/24+u*2.5);
      const v=.21+.13*z+.065*sin(n*3+k),a=k===0?v:k===1?1-v:u,b=k===2?v:k===3?1-v:u;
      const i=beat*40+18+(a-b)*17,j=10+(a+b-1)*9;
      rect(g,z>.6?'#edffff':'#91d7ded1',i,j,2+(n%2),1+(n%3===0));
      if(n%3===0)rect(g,'#73dfdf99',i+(k===0||k===3?5:-5),j+(k%2?-2:2),2);
    }
  }
  foamFrames.set(mask,g.canvas);return g.canvas;
}
export function coastTile(m,c,r,type,compact=false){
  if(!tile){tile=surface(36,20);sheet=tile.createImageData(36,20)}
  const neighbors=[tileAt(m,c-1,r),tileAt(m,c+1,r),tileAt(m,c,r-1),tileAt(m,c,r+1)];
  const sea=type==='water',sand=type==='sand',wood=type==='boardwalk',rock=type==='shale';
  const bank=neighbors.map(t=>sea?(t==='sand'||t==='shale'||t==='saltstone'):t==='water');
  const waterBank=!sea&&neighbors.includes('water');
  const beach=neighbors.map(t=>(sand&&t==='shale')||(rock&&t==='sand'));
  const site=!sand&&!rock&&!wood&&!sea&&choir.find(([x,y,d])=>abs(x-c)<=d+2&&abs(y-r)<=d+2);
  if(sea){
    if(!tides.has(m))tides.set(m,new Array(m.width*m.height));
    const h=hash(c,r,23);
    const foam=foamStrip(bank[0]|bank[1]<<1|bank[2]<<2|bank[3]<<3);
    tides.get(m)[r*m.width+c]={foam,h,phase:r*.9+c*.72+h*4.1,ray:moon((c-r)*17,(c+r+1)*9)};
  }
  const face=wood&&neighbors[0]!=='boardwalk'&&neighbors[1]!=='boardwalk';
  const buf=sheet.data,x0=(c-r)*17,y0=(c+r)*9;
  const {sa,ca,sb,cb,sd,cd}=harmonics(x0,y0);
  for(let i=0;i<36;i++)ripples[i]=sin((x0+i)*.16)*1.3+(x0+i)*.054;
  if(sea)for(let j=0;j<19;j++)moonY[j]=.57*sin(.018*(y0+j));
  const selected=compact?coarseSamples:samples;
  for(let n=0;n<selected.length;n++){
    const o=selected[n],{u,v,q,i,j,texels}=o;
    const X=c+u,Y=r+v,x=x0+i,y=y0+j;
    const speck=hash(x,y,42),block=hash(x>>1,y>>1,8);
    const ripple=sin(y*.21+ripples[i]);
    const fleck=(speck-.5)*8+(block-.5)*9;
    const ambient=(sa*o.ca+ca*o.sa)*3+(cb*o.cb-sb*o.sb)*6+(sd*o.cd+cd*o.sd)*5;
    const line=min(bank[0]?u:2,bank[1]?1-u:2,bank[2]?v:2,bank[3]?1-v:2);
    const edge=line+.047*ripple+.044*block;
    let R,G,B;
    if(sea){
      const stripe=sin(y*1.72+x*.071+ripple*2.3+hash(x>>2,y,5)*1.7);
      const white=clip((stripe-.68)*3.125)*max(0,ambient+5)*2.3;
      const ray=max(0,cos(.011*(x-18)+moonY[j])-.8)*5,shine=ray*(10+clip((stripe-.73)*4)*max(0,ripple+.38)*68);
      const wave=ripple*4+stripe*5+fleck*.55+white+shine;
      const bankLight=clip(1-edge),foam=edge<.18?(edge<.067?34:68+speck*82):edge<.33&&speck>.7?42:0;
      R=12+wave*.5+foam*.87+bankLight*13;
      G=48+ambient*1.5+wave+bankLight*50+foam;
      B=79+ambient*1.75+wave*1.3+bankLight*48+foam*.9;
    }else if(wood){
      const across=(face?X:Y)*3,along=face?Y:X;
      const a=mod(across,1),b=mod(along+(floor(across)%3)*.6,2.5);
      const board=(hash(floor(across),floor(along/2.5))*25-10);
      const cut=a<.16||b<.04?-36:a<.33||b<.10?23:sin(a*23+along*3)*6;
      const d=ambient+fleck+board+cut;
      R=91+d;G=75+d;B=74+d+(a<.29?13:0);
      if((b<.21||b>2.28)&&a>.4&&a<.67){R=39;G=34;B=41}
    }else if(sand){
      const wet=clip(1-edge*1.4);
      const bands=sin(.31*y+.086*x+sin(x*.09)+sin(y*.059));
      const d=ambient+fleck*.83+bands*5+ripple*4+(speck>.976?32:speck<.028?-23:0);
      R=120+d-52*wet;G=106+d-19*wet;B=101+d+9*wet;
      if(wet>.35&&bands>.7){G+=22;B+=26;}
      if(edge<.08&&speck>.27){R=129;G=183;B=186}
    }else{
      // Uneven shale and regular salt-stone blocks, with moonlit bevels.
      const A=(X+(rock?.062*ripple:0))*(rock?1.33:1);
      const U=(Y+(rock?.06*cos(x*.24+y*.28):0))*(rock?2:1);
      const aa=mod(A+(floor(U)%2)*.5,1),bb=mod(U,1);
      const slab=hash(floor(A+(floor(U)%2)*.5),floor(U),8)*22;
      const ridge=min(aa,bb)+.028*(block-.5)+.014*ripple;
      const seam=ridge<.063?-28:ridge<.126?21:max(aa,bb)>.925?-13:0;
      const d=ambient+slab+fleck+seam+4*ripple;
      R=(rock?46:40)+d;G=(rock?55:64)+d;B=(rock?73:83)+d;
      if(rock&&ripple>.75&&block>.62){R+=5;G+=17;B+=9}
      if(type==='saltinlay'){
        R-=14;G+=7;B+=7;
        if(m.zone!=='salt'){
          if(abs(u-v)<.045||abs(u+v-1)<.045){R+=26;G+=42;B+=36}
        }else{
          // Ancient teal marble aisle. Quiet brass edging follows the real
          // saltinlay terrain; spaced shell medallions replace the tile X grid.
          const rim=min(neighbors[0]!=='saltinlay'?u:2,neighbors[1]!=='saltinlay'?1-u:2,
            neighbors[2]!=='saltinlay'?v:2,neighbors[3]!=='saltinlay'?1-v:2);
          if(rim<.055){R=102+d;G=88+d;B=65+d}
          else if(rim<.12){R-=13;G-=12;B-=12}
          const mx=mod(X,4)-2,my=mod(Y,4)-2,ax=abs(mx),ay=abs(my),d1=ax+ay;
          const shell=abs(d1-1.07)<.048||abs(d1-1.22)<.04;
          const rib=ay<.56&&abs(ax-.55*ay)<.046||ax<.045&&ay<.69;
          if(rim>.23&&shell){R=104+d*.55;G=104+d*.55;B=80+d*.55}
          else if(rim>.23&&rib){R+=18;G+=26;B+=24}
        }
      }
      if(site){
        const [sx,sy,radius]=site,dx=X-sx,dy=Y-sy;
        const dist=sqrt(dx*dx+dy*dy)/radius,ang=Math.atan2(dy,dx);
        if(dist<1.06){
          const petal=.21+.58*abs(cos(ang*4)),rim=abs(dist-.95);
          const vein=abs(petal-dist),foil=abs(cos(ang*8));
          const l=ambient+seam*.45+fleck+slab*.6;
          if(rim<.016||abs(dist-.84)<.016||vein<.014||abs(dist-.15)<.02){R=167+l;G=136+l;B=93+l}
          else if(dist<.92&&dist>petal){R=31+l;G=52+l;B=83+l}
          else{R=14+l;G=74+28*foil+l;B=98+27*foil+l}
          if(dist>.855&&dist<.93&&abs(cos(ang*32))>.8){R=143;G=207;B=211}
        }
      }
    }
    if(rock||sand){
      const dist=min(beach[0]?u:1,beach[1]?1-u:1,beach[2]?v:1,beach[3]?1-v:1);
      const blend=clip(1-dist*2.7+(block-.5)*.67);
      const gravel=(speck-.5)*23+ambient+(block>.72?14:0);
      R+=(80+gravel-R)*blend;G+=(80+gravel-G)*blend;B+=(88+gravel-B)*blend;
    }
    if(!wood&&!sea&&!sand){
      const stain=sin(x*.072+y*.14)+.6*cos(y*.275)+.76*sin(.18*x-y*.067)+.25*ripple+.5*(block-.5);
      const age=clip((stain-1.06)*1.52);
      R-=age*17;G+=age*2;B-=age*16;
      if(age>.53&&speck>.72){R+=24;G+=27;B+=7}
      if(speck<.023&&block<.45){R-=26;G-=27;B-=22}
      if(speck>.983&&block>.58){R+=27;G+=26;B+=23}
    }
    if((rock||type==='saltstone')&&!site){
      const pool=sin(x*.086+y*.043)+sin(y*.17+sin(x*.06))+.55*ripple;
      if(pool>1.68){
        const weight=clip((pool-1.68)*1.6);
        const sheen=sin(y*2+x*.11+ripple*2)>.78?23:0;
        R+=(26+sheen-R)*weight;G+=(62+sheen-G)*weight;B+=(86+sheen*1.4-B)*weight;
      }
    }
    // Retain the sea, every narrow foam/wet boundary, and tactile puzzle
    // inlays exactly. The approved atlas only supplies the dry walking surface.
    if(!sea&&!wood&&!site&&(sand||rock||type==='saltstone')&&coastMaterialPixels){
      const q0=coastMaterialSample(x,y,type);
      const dry=waterBank?clip((line-.33)*2.25):1;
      const stillWater=(rock||type==='saltstone')&&sin(x*.086+y*.043)+sin(y*.17+sin(x*.06))+.55*ripple>1.68;
      const weight=dry*(stillWater?0:sand?.62:.86);
      R+=(coastMaterialPixels[q0]-R)*weight;
      G+=(coastMaterialPixels[q0+1]-G)*weight;
      B+=(coastMaterialPixels[q0+2]-B)*weight;
    }
    if(texels){for(const at of texels){buf[at]=R;buf[at+1]=G;buf[at+2]=B;buf[at+3]=255;}}else{buf[q]=R;buf[q+1]=G;buf[q+2]=B;buf[q+3]=255;}
  }
  tile.putImageData(sheet,0,0);
  const h=hash(c,r,211);
  if(sand&&h>.5){
    const a=13+hash(c,r)*10,b=6+hash(r,c)*6;
    if(h>.946&&h<.975){
      // Half-buried scallop shells with shadow, ribs and a salt-white lip.
      rect(tile,'#453b53',a-3,b+1,6,2);
      rect(tile,'#ae776e',a-3,b-1,7,3);rect(tile,'#e4ac92',a-2,b-2,5,3);
      for(let n=-2;n<=2;n+=2)rect(tile,'#f7d3ad',a+n,b-2+abs(n)*.5,1,2);
      rect(tile,'#df9582',a,b+1,2);
    }else if(h>=.975){
      for(let n=0;n<5;n++)path(tile,'#c87d60',[a,b,a+cos(n*tau/5)*4,b+sin(n*tau/5)*3],1.5);
      rect(tile,'#f5c691',a,b);
    }else for(let n=0;n<3;n++){
      const x=a+n*3-3,y=b+hash(c+n,r)*3-2;
      rect(tile,'#50475d',x,y+1,2,1);rect(tile,n===1?'#d5b897':'#ada9b5',x,y,2,1);
    }
  }
  if((rock||sand)&&bank.some(Boolean)&&h<.33){
    // Salt grass, periwinkles and pale flowers live on the high-water line.
    const bx=bank[0]?-.26:bank[1]?.26:0,by=bank[2]?-.26:bank[3]?.26:0;
    const a=18+(bx-by)*17,b=10+(bx+by)*9;
    for(let i=-3;i<=3;i++){
      const u=a+i,v=b+hash(i,c)*2;
      rect(tile,'#23323d',u-1,v-1,3,2);
      rect(tile,i%2?'#428278':'#385b53',u,v-3,1,3);
      rect(tile,i%2?'#86bba0':'#739983',u+(i<0?-1:1),v-4,1,2);
      if(i%3===0&&h<.17){rect(tile,'#996dc2',u-1,v-4,3,2);rect(tile,'#f4c5eb',u,v-5,2);}
    }
  }
  return tile.canvas;
}
export function coastMotion(c,m,x,y,p,type,state,t){
  if(type==='saltgate'){
    if(state.progress.runes||y!==89)return;
    c.save();c.translate(round(p.x),round(p.y));
    path(c,'#142536e8',[-10,-42,9,-32,9,5,-10,-5]);
    for(let i=0;i<3;i++){
      const z=i*6-8;
      rect(c,stone,z,z*.53-36,4,36);rect(c,'#a48367',z,z*.53-36,1,36);
    }
    for(const z of [-36,-11]){path(c,'#312c42',[-10,z-5,9,z+5],5);path(c,gold,[-10,z-7,9,z+3],1)}
    if(x%3===0){light(c,aqua,0,-21,19,.66);rect(c,ice,-1,-24,2,6)}
    c.restore();return;
  }
  if(type==='boardwalk'||type==='saltstone'||type==='saltinlay'){
    const wood=type==='boardwalk';
    for(const side of [-1,1]){
      if(tileAt(m,x+(side>0?1:0),y+(side<0?1:0))!=='water')continue;
      const a=round(p.x),b=round(p.y+9),h=wood?8:12;
      const postHere=wood&&(x+y)%2===0;
      const key=(wood?4:0)+(postHere?2:0)+(side>0?1:0);
      let face=quays.get(key);
      if(!face){
        const g=surface(40,32),d=17*side;g.translate(20,14);
        path(g,'#0a182a',[0,-1,d,-10,d,h-7,0,h+3]);
        for(let j=0;j<h;j+=4){
          path(g,wood?timber[1+(j?0:1)]:wall[side<0?1:0],[0,j,d,j-9],3.8);
          path(g,wood?timber[3]:wall[2],[0,j-1,d,j-10],.88);
          const w=j%8?6:12;
          rect(g,ink,w*side,j-w*.53,1,3);
        }
        path(g,wood?'#cc9566':'#81a3b0',[0,-1,d,-10],1.45);
        if(postHere)post(g,0,h+1,15,5);
        for(let i=0;i<5;i++){
          const k=4+i*2;
          rect(g,i%2?'#2e6162':'#50938d',k*side,h-k*.53-1,2,1+i%3);
        }
        face=g.canvas;quays.set(key,face);
      }
      c.drawImage(face,a-20,b-14);
      const swell=sin(t*2+x*.6+y);
      rect(c,'#67b8c69a',a+side*9-3,b+h+swell-3,7+swell*4);
    }
    return;
  }
  if(type!=='water')return;
  const tide=tides.get(m)?.[y*m.width+x];if(!tide)return;
  const {h,foam,ray,phase}=tide,wave=sin(t*1.8+phase);
  if(wave>.14){
    const a=p.x+h*15-8,b=p.y+sin(t*1.3+h*35)*3;
    rect(c,wave>.88?'#91daf5aa':'#61b3dc70',a-wave*5,b,round(11*wave),1);
    if(wave>.77){
      rect(c,'#ddffffb0',a+2,b+2,3,1);
      if(ray>.64){
        rect(c,'#d2fcffbb',a-6,b+3,6,1);
        if(h>.7&&wave>.95)rect(c,'#a5dcffd9',a-4,b+1,1,5);
      }
    }
  }
  if(!foam)return;
  const beat=floor(mod(t*2.1+(x+y)*2.5,tau)*24/tau);
  c.drawImage(foam,beat*40,0,40,24,round(p.x)-18,round(p.y)-10,40,24);
}

const wall=['#242d45','#3e536e','#5b7190','#8099b6','#afd8e2'];
const timber=['#272133','#4a3440','#6d4c47','#986654','#c9956d'];
const shingle=['#132138','#22344f','#355467','#40748a','#6aa1ae'];
const wine=['#2e1635','#512645','#7b2f4a','#9e405f','#ca6372'];
function rock(c,x,y,w,h,seed){
  const tilt=hash(seed,7)*.5-.25;
  const a=x+w*tilt,b=a+w*.36;
  oval(c,'#07152c7a',x+1,y+2,w*.98,w*.27);
  path(c,ink,[x-w,y,x-w*.57,y-h*.88,a,y-h-2,b+2,y-h,x+w,y-2,x+w*.61,y+3,x-w*.6,y+3]);
  path(c,wall[1],[x-w+1,y,x-w*.51,y-h*.8,a,y-h,b,y-h*.85,x+w-2,y,x+w*.6,y+2,x-w*.5,y+2]);
  path(c,wall[2],[x-w+2,y,x-w*.49,y-h*.81,a,y-h+1,a-1,y-2]);
  path(c,wall[3],[x-w*.52,y-h*.77,a,y-h+1,b,y-h*.85,x,y-h*.62]);
  path(c,wall[0],[x-w*.3,y+2,b,y-h*.75,x+w-3,y,x+w*.52,y+2]);
  rect(c,wall[4],a-2,y-h,4);
  for(let i=0;i<w*.6;i++)rect(c,i%2?wall[1]:wall[3],x+w*(hash(i,seed)-.71),y-h*.5*hash(seed,i+1),2);
}
function strand(c,x1,y1,x2,y2,drop,col='#b08765',thick=1){
  const ps=[];
  for(let i=0;i<=12;i++){const u=i/12;ps.push(x1+(x2-x1)*u,y1+(y2-y1)*u+u*(1-u)*drop*4)}
  path(c,ink,ps,thick+1);path(c,col,ps,thick);
}
function post(c,x,y,h,w=6){
  rect(c,ink,x-w/2-1,y-h,w+2,h);
  for(let i=0;i<w;i++)rect(c,timber[i<w*.25?3:i%2?1:2],x-w/2+i,y-h,1,h);
  for(let i=3;i<8;i+=2)rect(c,i===3?'#c59772':'#816150',x-w/2-1,y-h+i,w+2,1);
  oval(c,timber[4],x,y-h,w*.57,2);oval(c,timber[1],x,y-h,w*.38,1);
}
function lantern(c,x,y,seed=0){
  rect(c,ink,x-4,y-5,9,11);rect(c,copper,x-3,y-4,7,9);
  rect(c,'#ff963c',x-2,y-4,5,8);rect(c,'#fff5b6',x-1,y-2,3,5);
  path(c,ink,[x-6,y-4,x,y-9,x+6,y-4]);
  rect(c,gold,x-3,y-6,3);rect(c,'#ffaf52',x-3,y+4,6);
  light(c,'#ff9d44',x,y,22+seed,.55);
}
function reef(c,kind,seed){
  if(kind==='driftwood'){
    oval(c,'#10162665',0,0,22,6);
    const bend=[-20,4,-9,1,0,-6,12,-7,22,-13];
    path(c,ink,bend,6);path(c,timber[2],bend,4);
    path(c,timber[4],[-21,3,-9,0,-1,-7,10,-8,19,-13],1.5);
    path(c,timber[1],[-8,-2,-9,-10,-15,-17, -10,-14,-6,-10,-4,-3]);
    path(c,'#c6a790',[5,-9,11,-15,10,-20],2);
    rock(c,10,3,6,4,seed);
    return;
  }
  if(kind==='piling'){
    oval(c,'#18233887',0,0,10,5);post(c,-3,0,23,7);post(c,3,1,16,5);
    for(let j=0;j<3;j++)path(c,'#b18769',[-8,-10+j*2,7,-6+j*2],1);
    rect(c,ice,-8,0,5);rect(c,'#739cb3',2,2,8);return;
  }
  const coral=kind==='coral';
  const shades=coral?['#351c45','#743058','#c64977','#fa7d93','#ffbbab']:['#0e303b','#115255','#16736b','#3da596','#94ceb2'];
  rock(c,-3,0,7,6,seed);
  for(let i=0;i<7;i++){
    const x=i*2-8,h=(coral?13:8)+hash(seed,i)*14,lean=(i-3)*1.8;
    const a=x+lean,y=-h*.64,b=x+lean*1.33;
    const stem=[x,0,x+1,-h*.25,a,y,b,-h];
    path(c,shades[0],stem,4);path(c,shades[1+i%3],stem,2.4);
    if(coral){
      const s=i%2?1:-1;
      path(c,shades[2+i%2],[a,y,a+4*s,y-2,a+5*s,y-6],2);
      rect(c,shades[4],a+5*s,y-7,2,2);rect(c,shades[4],b,-h-1,2,2);
    }else{
      path(c,shades[3],[a-1,y,b-1,-h,b+2,-h-2,b+1,-h+3],1);
      rect(c,shades[4],b,-h,2);
    }
  }
  rock(c,4,0,5,4,seed+5);
}
function shards(c,x,y,h,s){
  for(let i=0;i<7;i++){
    const a=x+(i-3)*4,b=y+sin(i)*3,d=(i-3)*4+hash(i,s)*5,w=3+hash(s,i)*4;
    const z=b-h*(1-abs(i-3)*.19)*(.66+.34*hash(i+8,s));
    path(c,'#0b283c',[a-w-1,b,a+d-w-1,z+6,a+d,z-3,a+d+w+1,z+6,a+w,b]);
    path(c,'#37718b',[a-w,b,a+d-w,z+6,a+d,z,a+d+w,z+6,a+w,b]);
    path(c,'#74b6ca',[a-w,b,a+d-w,z+6,a+d,z,a+d+1,z+9,a,b-2]);
    path(c,'#c7faff',[a+d-w,z+6,a+d,z,a+d+w,z+6,a+d+1,z+9]);
    path(c,'#b6eced',[a-w,b-3,a+d-w,z+6],1);
    if(i%3===2)rect(c,'#daffff',a+d-2,z,5);
  }
}
function masonry(c,x,y,w,h,taper=0){
  const rows=round(h/6);
  const dz=h/rows;
  for(let i=0;i<rows;i++){
    const half=w-(taper*i/rows),top=y-round((i+1)*dz),step=round(dz);
    rect(c,ink,x-half-1,top-1,half*2+2,step+2);
    for(let j=-half;j<half;){
      const width=min(half-j,j===-half&&i%2?6:12);
      const lit=j<0?2:1;
      const tone=hash(i,j,3)>.77?lit+1:lit;
      rect(c,wall[tone],x+j,top,width-1,step-1);
      rect(c,wall[lit+1],x+j,top,width-2,1);
      rect(c,wall[lit+1],x+j+2,top+3,max(1,width/3),1);
      if(width>6)rect(c,wall[lit-1],x+j+width-5,top+step-2,3,1);
      if(j===-half)rect(c,wall[4],x+j,top,1,step-1);
      j+=width;
    }
  }
}
function cap(c,x,y,w){
  rect(c,ink,x-w-1,y-2,w*2+2,8);
  rect(c,wall[2],x-w,y,w*2,4);rect(c,wall[1],x,y,w,4);
  rect(c,wall[4],x-w,y-1,w*2);rect(c,wall[3],x-w,y,w);
}
function roof(c,x,y,w,h,colors){
  path(c,ink,[x-w-3,y+3,x,y-h-3,x+w+3,y+3]);
  for(let i=h;i>0;i-=4){
    const r=w*(1-(i-4)/h);
    for(let j=-r;j<r;j+=6){
      const a=j<0?2:1,z=hash(i,round(j))>.53?1:0;
      const width=min(6,r-j);
      rect(c,colors[a+z],x+j,y-i,width-1,4);
      rect(c,colors[a+z+1],x+j,y-i+3,width-1,1);
    }
  }
  path(c,wall[4],[x-w,y,x,y-h],1.4);path(c,ink,[x,y-h,x+w,y],2);
}
function tower(c){
  oval(c,'#0e1c3892',6,-1,42,14);
  masonry(c,0,0,27,74,12);
  for(let n=0;n<3;n++){
    const x=n%2?-6:5,y=-16-n*21;
    rect(c,ink,x-4,y-9,8,11);oval(c,ink,x,y-9,4,4);
    rect(c,'#91544a',x-2,y-9,4,9);rect(c,'#fdac50',x-1,y-9,2,7);
    rect(c,wall[3],x-5,y+2,10);
  }
  cap(c,0,-73,19);cap(c,0,-79,23);
  for(const s of [-1,1])path(c,copper,[s*13,-65,s*22,-80],3);
  rect(c,ink,-15,-105,30,25);
  for(let i=-14;i<=14;i+=7)rect(c,'#a78466',i,-104,1,25);
  cap(c,0,-107,18);roof(c,0,-109,22,24,shingle);
  path(c,gold,[0,-142,0,-130],2);path(c,wine[3],[0,-141,-21,-138,-13,-135,-24,-131,0,-133]);
  for(let i=-24;i<25;i+=8)rect(c,ink,i,-91,2,12);
  rect(c,copper,-24,-90,50);rect(c,gold,-24,-91,37);
  for(let n=0;n<7;n++)rock(c,n*10-30,5+sin(n*3)*3,8+hash(n,3)*6,7+hash(n,7)*9,n);
  reef(c,'kelp',3);
}
function belfry(c,name){
  oval(c,'#09182983',0,0,27,9);
  for(const s of [-1,1]){
    masonry(c,s*19,0,4,44);
    cap(c,s*19,-5,6);cap(c,s*19,-41,6);
  }
  cap(c,0,-47,25);roof(c,0,-49,27,19,shingle);
  const h=name==='Low'?1:name==='Deep'?2:3;
  for(let i=0;i<h;i++)rect(c,aqua,-5,-56+i*3,11);
  const w=16-h*2;
  rect(c,copper,-2,-44,5,9);oval(c,copper,0,-10,4,4);
  path(c,ink,[-w-4,-10,-w-2,-17,-w+3,-35,0,-41,w-3,-35,w+2,-17,w+4,-10]);
  path(c,'#8b5539',[-w-2,-13,-w+2,-21,-w+4,-34,0,-38,w-4,-34,w-2,-21,w+2,-13]);
  path(c,'#e29b57',[-w,-14,-w+4,-33,0,-37,2,-14]);
  path(c,'#ffefac',[-w+4,-18,-w+6,-32,-3,-34,-w+1+6,-18]);
  rect(c,gold,-w-2,-15,w*2+4,2);
  rect(c,'#582f33',-w,-21,w*2);rect(c,gold,-w,-20,w*2);
}
function arch(c){
  oval(c,'#0e182f77',3,0,64,14);
  for(const s of [-1,1]){
    const x=s*46;
    masonry(c,x,0,13,90,4);
    for(const y of [-5,-11,-67,-74,-83])cap(c,x,y,15);
    for(const i of [-5,2,6]){
      rect(c,wall[0],x+i,-63,3,51);rect(c,wall[3],x+i,-63,1,51);
    }
    roof(c,x,-90,15,33,shingle);
    path(c,gold,[x,-120,x,-133],1.5);
    rock(c,x,1,12,7,s+4);
    shards(c,x+5,2,23,s+1);
    lantern(c,x-s*9,-55);
  }
  for(let j=0;j<22;j++){
    const a=j*Math.PI/22,b=(j+.96)*Math.PI/22;
    const pt=(u,r)=>[cos(u)*r,-72-sin(u)*r*1.18];
    path(c,wall[1+(j%3)],[...pt(a,35),...pt(a,55),...pt(b,55),...pt(b,35)]);
    path(c,ice,[...pt(a,55),...pt(b,55)],1.5);
    path(c,gold,[...pt(a,36),...pt(b,36)],2);
    if(j%2)path(c,ink,[...pt(a,40),...pt(a,49),...pt(b,49),...pt(b,40)]);
  }
  oval(c,ink,0,-105,22,22);oval(c,gold,0,-105,20,20,1.4);
  for(let i=0;i<10;i++){
    const a=tau*i/10,b=a+tau/10,u=(a+b)*.5;
    path(c,i%2?'#5ce8dd':'#4c809c',[cos(a)*10,-105+sin(a)*10,cos(u)*19,-105+sin(u)*19,cos(b)*10,-105+sin(b)*10,cos(u)*4,-105+sin(u)*4]);
  }
  oval(c,ice,0,-105,4,4);light(c,'#31dada',0,-105,46,.38);
  for(const s of [-1,1]){
    strand(c,0,-85,s*36,-65,14);
    for(let j=0;j<3;j++)rect(c,'#8df2de',s*(10+j*8),-68+j*3,1,4+j);
  }
}
// Buildings use the same 17:9 axes as the walkable map. Extrude a footprint
// in these axes so eaves, siding, windows and steps share their slopes.
function hut(c,s){
  const length=52+(s%2)*6,depth=38,level=13,top=level+37+(s%2)*6;
  const xyz=(x,y,z)=>[x-y+8,(x+y)*9/17-z+15];
  const face=(color,...pts)=>path(c,color,pts.flatMap(p=>xyz(...p)));
  const edge=(color,w,...pts)=>path(c,color,pts.flatMap(p=>xyz(...p)),w);
  const eaves=top+3,crest=eaves+31,mid=-depth/2;
  const planks=s%2?['#322738','#57363c','#704842','#95614e','#c69567']:timber;
  const slate=s<2?shingle:wine;
  // A stone quay, timber piers and an uneven seaweed skirt.
  for(const side of [0,1]){
    const extent=side?depth:length,pt=(i,z,d=0)=>side?[d,-i,z]:[-i,d,z];
    for(let i=0;i<extent;i+=9){
      const b=min(extent,i+9);
      face(wall[side?1:0],pt(i,0),pt(b,0),pt(b,level),pt(i,level));
      edge(wall[side?3:2],1,pt(i,6),pt(b,6));edge(ink,1,pt(i,0),pt(i,10));
    }
    for(let i=0;i<=extent;i+=extent/3){
      const [x,y]=xyz(...pt(i,-1));post(c,x,y,18,7);
    }
    face(ink,pt(0,level),pt(extent,level),pt(extent,top+2),pt(0,top+2));
    for(let j=0;j<extent;j+=4){
      const col=planks[1+side+(hash(j,s)>.63?1:0)];
      edge(col,3.7,pt(j+2,level),pt(j+2,top));
      edge(planks[3],.75,pt(j+1,level+2),pt(j+1,top));
    }
    for(const k of [level,level+3,top-3,top]){
      edge(ink,4,pt(-1,k),pt(extent+1,k));edge(planks[3],1,pt(-1,k+1),pt(extent+1,k+1));
    }
    for(const k of [1,extent-1]){
      edge(ink,5,pt(k,level),pt(k,top));edge(planks[3],2,pt(k,level),pt(k,top));
    }
    function opening(u,bottom,h,w,door=false){
      const panel=(color,a,b,y,t)=>face(color,pt(a,y),pt(b,y),pt(b,t),pt(a,t));
      const k=bottom+h;
      panel(ink,u-2,u+w+2,bottom-2,k+2);
      panel(door?planks[1]:'#ad4124',u,u+w,bottom,k);
      if(door){
        for(let n=1;n<w;n+=3)edge(planks[3],1,pt(u+n,bottom),pt(u+n,k));
        for(const n of [bottom+3,k-3])edge(ink,2,pt(u,n),pt(u+w,n));
        edge(planks[4],1.4,pt(u+1,bottom+4),pt(u+w-1,k-4));
        const [x,y]=xyz(...pt(u+w-2,bottom+11));rect(c,gold,x,y,2,2);
      }else{
        panel('#ff9a42',u+1,u+w-1,bottom+1,k-1);
        panel('#ffea95',u+2,u+w-2,bottom+3,k-2);
        edge(ink,1.8,pt(u+w/2,bottom),pt(u+w/2,k));edge(ink,1.4,pt(u,k-h*.44),pt(u+w,k-h*.44));
        const [x,y]=xyz(...pt(u+w/2,k-h/2));light(c,'#ff9127',x,y,21,.5);
      }
      edge(planks[4],2,pt(u-2,bottom-1),pt(u+w+2,bottom-1));
    }
    if(side){opening(6,level+9,15,10);opening(22,level+9,15,10);}
    else{opening(7,level+1,25,14,true);opening(length-24,level+8,16,15);}
  }
  for(let i=0;i<5;i++){
    const z=level-i*2.6,y=i*2.7;
    face(planks[2],[-25,y,z],[-4,y,z],[-4,y+3,z],[-25,y+3,z]);
    edge(ink,3,[-25,y+3,z-1],[-4,y+3,z-1]);edge(planks[4],1,[-25,y+3,z],[-4,y+3,z]);
  }
  face(planks[1],[0,0,top],[0,-depth,top],[0,mid,crest]);
  for(let j=2;j<depth;j+=4)edge(planks[3],2,[0,-j,top],[0,-j,top+min(j,depth-j)*1.65]);
  const [gx,gy]=xyz(0,mid,top+11);
  oval(c,ink,gx,gy,7,9);oval(c,gold,gx,gy,5,6);
  rect(c,ink,gx-1,gy-7,2,15);rect(c,ink,gx-6,gy,12);
  const a=-length-5,b=5;
  for(const end of [-depth-5,6]){
    const roofPt=(i,t)=>[i,mid+(end-mid)*t,crest-(crest-top)*t-3*sin(t*Math.PI)];
    face(ink,roofPt(a,0),roofPt(b,0),roofPt(b,1),roofPt(a,1));
    for(let row=0;row<10;row++){
      const t=row/10,next=(row+1)/10;
      for(let i=a-(row%2)*3;i<b;i+=6){
        const x=max(a,i),z=min(b,i+5.8),rnd=hash(row,i,s),tone=end<0?1:1+(rnd>.24?1:0)+(rnd>.86?1:0);
        face(slate[tone],roofPt(x,t),roofPt(z,t),roofPt(z,next),roofPt(x,next));
        edge(slate[tone+1],.9,roofPt(x,next),roofPt(z-.4,next));
        edge(ink,.55,roofPt(x,t),roofPt(x,next));
      }
    }
    edge(ink,5,roofPt(a,1),roofPt(b,1));edge(slate[3],1.75,roofPt(a,1),roofPt(b,1));
    edge(ink,5,roofPt(b,0),roofPt(b,.6),roofPt(b,1));edge(planks[4],2,roofPt(b,0),roofPt(b,.6),roofPt(b,1));
  }
  edge(ink,5,[a,mid,crest],[b,mid,crest]);edge('#9badb7',2,[a,mid,crest+1],[b,mid,crest+1]);
  const [cx,cy]=xyz(-length+12,mid+5,crest-9);
  masonry(c,cx,cy,6,23);cap(c,cx,cy-25,7);
  const [lx,ly]=xyz(-4,1,level+23);
  lantern(c,lx,ly);strand(c,-47,-55,lx,ly-8,11);
  for(let i=0;i<5;i++){
    const x=-43+i*6,y=-48+i*3;
    path(c,i%2?'#748893':'#8fabba',[x,y,x-2,y+5,x+1,y+11,x+2,y+5]);
    rect(c,ice,x,y+4);
  }
  for(let i=0;i<23;i++){
    const u=hash(i,s),x=11+u*33,y=13-18*u;
    rect(c,i%2?'#284949':'#486e58',x,y-3,3,3);
    if(i%3===0)rect(c,'#92ad72',x-1,y-3,2,1);
  }
}
function scenery(c,kind,s){
  const beam=(a,b,x,y,w=5)=>{
    path(c,ink,[a,b,x,y],w+2);path(c,timber[2],[a,b,x,y],w);
    path(c,timber[4],[a,b-1,x,y-1],1);
  };
  const sail=(a,b,x,y)=>{
    const end=y+18+4*sin(s+1);
    path(c,ink,[a,b,x,y,x-1,end+2,a+4,b+17]);
    path(c,wine[2],[a+2,b+1,x-1,y+1,x-3,end,a+5,b+16]);
    path(c,'#cc8369',[a+1,b+1,x-1,y+1],1);
    for(let i=0;i<9;i++)rect(c,wine[3],a+4+i*2,b+3+i%3,1,8+i%4);
  };
  if(kind==='tideMill'){
    c.save();c.translate(-14,-5);hut(c,s);c.restore();
    post(c,14,6,45,10);post(c,54,-7,47,9);
    beam(11,-25,56,-45,8);
    strand(c,-6,-78,53,-59,16);lantern(c,48,-54);
  }else if(kind==='hoist'){
    for(let j=-3;j<=3;j++)post(c,j*10,-abs(j)*4,12,11);
    beam(-34,-17,0,-8);beam(0,-8,33,-18);
    post(c,-11,-12,76,12);
    beam(-10,-36,35,-87,7);beam(-22,-65,46,-92,9);
    beam(-26,-65,-11,-81);
    strand(c,-10,-84,42,-94,3,'#c3a580',1.5);
    for(const x of [39,44])path(c,'#d2b37f',[x,-91,x,-44],1.25);
    for(const [x,y] of [[42,-91],[-10,-53],[42,-44]]){
      oval(c,ink,x,y,6,6);oval(c,copper,x,y,4,4,2);rect(c,gold,x-1,y-1,2,2);
    }
    path(c,ink,[42,-42,31,-29,53,-29,42,-42],2);
    for(let i=0;i<4;i++){
      rect(c,timber[1+i%2],29,-30+i*4,25,4);rect(c,timber[3],29,-30+i*4,25,1);
    }
    for(const x of [32,48])rect(c,'#aea680',x,-31,2,17);
    sail(-36,-72,-14,-76);lantern(c,1,-47);
  }else if(kind==='smoker'){
    masonry(c,9,-31,11,54,3);cap(c,9,-85,11);
    masonry(c,0,-3,30,40,6);cap(c,0,-44,26);
    for(let i=0;i<5;i++)cap(c,0,-45-4*i,24-i*4);
    for(let j=0;j<2;j++){
      const x=j*25-13;
      oval(c,ink,x,-22,10,13);rect(c,ink,x-10,-22,20,19);
      oval(c,'#9d3825',x,-16,8,11);rect(c,'#ed752f',x-7,-15,14,8);
      for(let i=-2;i<=2;i++)rect(c,'#ffca61',x+i*3,-11-(i*i%3)*3,2,5+(i*i%3)*3);
      for(let i=-1;i<=1;i++)rect(c,ink,x+i*5,-22,2,15);
      light(c,'#ff843a',x,-14,26,.6);
    }
    for(let i=0;i<4;i++)beam(-39+i*2,-4,-22+i*2,-1,4);
    post(c,29,2,43);lantern(c,31,-35);
  }else if(kind==='netRack'){
    post(c,-34,-9,39);post(c,29,1,54);
    beam(-37,-46,33,-51,3);
    for(let i=0;i<16;i++){
      const u=i/15;
      const net=(a,b)=>[-32+56*a+4*b,-44-4*a+26*b+sin(a*Math.PI)*(5+6*b)];
      const p=net(u,0),q=net(u,1);
      path(c,'#917a62',[...p,...q],.95);
      if(i%2===0){
        const pts=[];for(let j=0;j<=8;j++)pts.push(...net(j/8,u));
        path(c,'#cfa67c',pts,.85);
      }
      if(i%3===1){
        const [x,y]=net(u,.24);
        path(c,'#4f6a79',[x,y,x-3,y+7,x,y+14,x+3,y+5]);
        rect(c,'#bad6ce',x-1,y+2,2,9);rect(c,ink,x,y+4);
      }
    }
    strand(c,-32,-45,28,-50,7);lantern(c,32,-40);
  }else if(kind==='leviathanBones'){
    if(s===3){
      // A huge bleached snout from the same sea beast as the ribs.
      for(const side of [-1,1]){
        const jaw=[side*6,-5,side*61,-17,side*46,-43,side*23,-54,side*7,-48,side*5,-22];
        path(c,'#413747',jaw,6);path(c,'#afa38a',jaw);
        path(c,'#e9dcb6',[side*13,-45,side*20,-51,side*43,-40,side*58,-19,side*40,-27]);
        oval(c,ink,side*28,-33,10,7);
        for(let j=0;j<6;j++){
          const x=side*(12+j*8),y=-9-j*1.5;
          path(c,'#e4dcbb',[x,y,x+5,y,x+1,y+8]);
        }
        creeper(c,side*42,-34,17,43);
      }
      light(c,'#51cfbe',-28,-33,25,.6);lantern(c,13,-24);
      return;
    }
    const bone=['#312a40','#64545a','#b8a28b','#eddeba'];
    for(let i=0;i<7;i++){
      const x=-46+i*15,y=-9+sin(i*2)*3,h=26+30*sin(.45*i);
      rock(c,x,y,11,8,s+i);
      const rib=[x,y,x-9,y-h*.41,x-6,y-h*.82,x+4,y-h,x+15,y-h-4];
      for(let j=0;j<4;j++)path(c,bone[j],rib.map((v,k)=>v-(k%2?j*.65:0)),11-j*3);
      path(c,bone[3],[x+5,y-h-4,x+23,y-h-6,x+9,y-h]);
      for(let u=0;u<5;u++)rect(c,bone[1],x-10+hash(i,u)*4,y-h*.42-u*2,2);
    }
    for(let i=-4;i<=4;i++)rock(c,10*i,1+sin(i)*3,9,6,10+i);
    strand(c,-38,-51,40,-49,23);sail(-17,-32,5,-29);
    lantern(c,-36,-38);
  }else if(kind==='waypost'){
    post(c,0,1,51,7);beam(-15,-42,15,-49,3);
    lantern(c,-12,-33);sail(0,-48,16,-54);
    rect(c,'#a6bfb1',-5,-29,12,3);
  }else if(kind==='seaGraves'){
    for(let i=-1;i<=1;i++){
      const h=22+hash(i,s)*18,x=i*22,y=i===0?0:-8;
      masonry(c,x,y,6,h);cap(c,x,y-h,9);
      rect(c,'#4dd8cc',x-1,y-h+9,2,10);rect(c,ice,x-3,y-h+12,7,1);
      rock(c,x,y,10,6,i+3);
    }
    strand(c,-21,-28,23,-27,12);lantern(c,-7,-9);
  }else if(kind==='organ'){
    for(let i=-5;i<=5;i++){
      const h=88-abs(i)*9+8*cos(i*3),x=i*7;
      rect(c,ink,x-4,-h,8,h);rect(c,'#926650',x-3,-h,6,h);rect(c,'#d5b584',x-2,-h,2,h);
      oval(c,ink,x,-h,4,2);oval(c,gold,x,-h,4,2,1);
      rect(c,ink,x-2,-h+8,4,8);rect(c,aqua,x-1,-h+12,2,3);
    }
    masonry(c,0,0,42,28);cap(c,0,-26,45);
    for(let i=-8;i<=8;i++){rect(c,ice,i*4,-21,3,8);if(i%3)rect(c,ink,i*4+2,-21,2,4);}
    for(const x of [-37,37])lantern(c,x,-35);
  }else if(kind==='shrine'){
    for(let i=0;i<4;i++)cap(c,0,-4-i*5,35-i*4);
    for(const x of [-19,19]){masonry(c,x,-18,6,43);cap(c,x,-60,8);cap(c,x,-24,8);}
    cap(c,0,-65,29);roof(c,0,-68,31,24,s%2?shingle:wine);
    path(c,gold,[-32,-68,0,-93,32,-68],1.4);
    oval(c,ink,0,-43,13,18);oval(c,copper,0,-43,11,16,2);
    path(c,aqua,[0,-58,7,-43,0,-29,-7,-43]);path(c,ice,[0,-55,2,-40,-4,-43]);
    light(c,'#36f4ff',0,-42,29,.69);
    for(const x of [-21,-10,12,25]){rect(c,'#f2dda2',x,-19,3,9);light(c,'#ff8831',x,-21,14,.78);rect(c,'#fff8aa',x,-23,2,5);}
    strand(c,-30,-67,30,-67,8);lantern(c,-27,-57);
  }
  for(let i=0;i<11;i++){
    const x=hash(i,s)*53-27,y=hash(s,i)*7;
    rect(c,'#182e3c',x,y,5,2);rect(c,i%3?'#5b8275':'#7ea38d',x,y-1,3,1);
  }
}
function wheel(c,t){
  c.save();c.translate(33,-29);c.scale(.79,1);c.transform(1,-.37,0,1,0,0);
  for(const d of [9,0]){
    c.save();c.translate(d,1);c.rotate(t*.25);
    for(const r of [27,31]){oval(c,ink,0,0,r,r,5);oval(c,d?timber[2]:timber[3],0,0,r,r,2);}
    for(let j=0;j<12;j++){
      c.rotate(tau/12);rect(c,ink,-2,1,5,33);rect(c,timber[2],-1,0,3,33);
      rect(c,timber[3],-5,29,11,5);rect(c,timber[4],-5,29,10);
    }
    c.restore();
  }
  oval(c,ink,0,1,9,9);oval(c,copper,0,0,7,7);oval(c,gold,0,0,4,4);c.restore();
}
function wreck(c,s){
  oval(c,'#08163377',0,0,74,11);
  for(let j=0;j<4;j++){
    const x=12+j*13,y=-13-j*4;
    path(c,ink,[x-6,y+12,x,y-13,x+5,y-21],7);
    path(c,timber[3],[x-6,y+12,x,y-13,x+5,y-21],4);
  }
  // The broken mast leans into the wind. Both ends of its sail are torn.
  path(c,ink,[-3,-8,-24,-103],8);
  path(c,timber[2],[-3,-8,-24,-103],5);
  path(c,timber[4],[-5,-13,-26,-103],1.5);
  path(c,ink,[-52,-72,22,-91],6);path(c,timber[3],[-52,-73,22,-92],3);
  path(c,wine[1],[-48,-71,19,-88,31,-52,19,-61,23,-38,13,-50,12,-39,0,-55,-5,-44,-8,-50,-6,-32,-24,-47,-25,-37,-42,-46]);
  path(c,wine[3],[-46,-70,-21,-77,-24,-59,-25,-45,-43,-53]);
  path(c,wine[2],[-14,-78,15,-85,27,-58,8,-64,2,-56,-2,-70,-7,-52]);
  path(c,'#d19b79',[-18,-76,-10,-65,-14,-56,-5,-64,-1,-75,-8,-69]);
  path(c,'#c17d76',[-47,-70,18,-87],1.3);
  strand(c,-25,-102,-67,-31,8);strand(c,21,-93,61,-28,23);
  strand(c,-52,-71,-37,-20,16);strand(c,-1,-25,31,-32,12);
  path(c,ink,[-75,-38,-42,-24,-1,-19,42,-25,72,-47,54,-10,20,1,-36,-2,-60,-14]);
  for(let i=0;i<4;i++){
    const k=i*5,h=hash(i,s)>.4?3:2;
    path(c,timber[h],[-70+i*4,-34+k,-41,-22+k,-1,-17+k,37,-22+k*.85,67-i*5,-39+k*1.6],4);
  }
  path(c,'#d3996b',[-74,-38,-42,-25,-1,-19,42,-25,72,-47],2.1);
  for(let i=-3;i<=3;i++){
    const x=i*15,y=-9-i*i;
    oval(c,ink,x,y,4,4);oval(c,'#be8b55',x,y,4,4,1);
    rect(c,'#69bcbe',x-2,y-2,2);
  }
  for(let i=0;i<6;i++)rock(c,i*15-50,4+i%2,7+hash(s,i)*10,5+hash(i,s)*11,i+s);
  for(const x of [-44,31]){
    c.save();c.translate(x,4);c.scale(.7,.7);reef(c,'coral',s+x);c.restore();
  }
  for(let i=0;i<12;i++)rect(c,i%2?'#abdae0':'#65acbd',-69+hash(i,s)*120,7+hash(i+s,8)*3,3+hash(s+1,i)*11);
}
// A deck split open by the Widow, overturned ribs, ropes and an oil-black
// tentacle still clinging to the keel.
function hulk(c,s){
  oval(c,'#0b1626ae',0,1,64,11);
  for(let j=0;j<8;j++){
    const x=-48+j*14,h=15+hash(j,s)*23;
    const arc=[x-5,-4,x-10,-h*.66,x-20,-h,x-27,-h-2];
    path(c,ink,arc,7);path(c,timber[2],arc,5);path(c,timber[4],arc,1.5);
  }
  path(c,ink,[-74,-23,-24,-31,46,-21,64,-42,58,-8,25,2,-42,0]);
  for(let i=0;i<5;i++){
    const x=-71+i*7,y=-23+i*5;
    path(c,timber[i%2?2:1],[x,y,-27,y-5,44,y+5,60-i*2,y-11],4);
    path(c,timber[3],[x,y-2,-27,y-7,44,y+3,60-i*2,y-13],1);
  }
  for(let j=0;j<5;j++)oval(c,ink,-33+j*17,-14+j*1.4,4,4);
  const tendril=[-9,-2,3,-24,27,-42,32,-63,21,-79,3,-76,-6,-64,0,-57,7,-63];
  path(c,'#161329',tendril,15);path(c,'#412351',tendril,10);path(c,'#954a8c',tendril,2);
  for(let j=0;j<11;j++){
    const x=j<5?-4+j*6:26+sin((j-5)*.69)*12,y=j<5?-9-j*7:-41-(j-5)*7;
    oval(c,'#ca739f',x,y,3,3);oval(c,'#571541',x,y,1.8,1.8);
  }
  for(let i=0;i<5;i++)rock(c,-37+i*18,5,7+hash(i,s)*8,8+i%3*3,i+s);
  light(c,'#b844df',15,-42,43,.32);
  strand(c,-63,-23,42,-17,17);
  for(let i=0;i<8;i++)rect(c,'#a6e1df',-58+hash(i,s)*103,4+i%3*3,8);
}
const works={tideMill:[198,184],hoist:[144,142],smoker:[118,139],netRack:[102,98],leviathanBones:[178,123],seaGraves:[107,92],shrine:[119,142],organ:[123,142],waypost:[80,95]};
const sizes={...works,saltArch:[182,182],lighthouse:[142,188],fishHut:[166,174],wreck:[178,149],saltSpire:[90,143],bell:[94,114],driftwood:[56,41],piling:[48,40],coral:[50,52],kelp:[50,48]};
const atlas=new Map();
// Slabs buried at different depths set the stonework into the floor.
// Salvaged bronze and patches of moss share the palette of the paving.
function plinth(c,w,s){
  for(let i=0;i<3;i++){
    const z=11-4*i,r=w-4*i;
    path(c,ink,[-r,z-6,-r+13,z-13,r,z-13,r,z-1,r-12,z+6,-r,z+6]);
    path(c,wall[1],[-r,z-6,-r+13,z-13,r,z-13,r-12,z-6]);
    path(c,wall[2],[-r,z-6,r-12,z-6,r-12,z-1,-r,z-1]);
    path(c,wall[0],[r-12,z-6,r,z-13,r,z-6,r-12,z+1]);
    rect(c,wall[3],-r,z-6,2*r-12);
    for(let j=-r;j<r-13;j+=10){
      rect(c,wall[0],j,z-6,1,5);
      rect(c,wall[3],j+1,z-5,2+(j+i)%3);
    }
  }
  for(let i=0;i<16;i++){
    const x=(i%2?1:-1)*(w-7-hash(i,s)*12),y=8+hash(i,8)*6;
    rock(c,x,y,2+hash(s,i)*5,3+hash(i,7)*5,i+s);
  }
}
function creeper(c,x,y,len,seed){
  let x0=x;
  for(let j=0;j<len;j++){
    x0+=hash(seed,j)>.5?1:-1;
    const d=hash(j,seed)>.45?1:-1;
    const q=x0+d*(1+hash(2,j)*3);
    rect(c,'#192430',x0-1,y+j,3,3);
    if(j%3!==1){
      rect(c,'#183942',q-2,y+j,5,4);
      rect(c,'#39705c',q-1,y+j,4,2);
      rect(c,j%2?'#829255':'#5a9375',q,y+j-1,2,2);
      if(hash(j,seed,88)>.77)rect(c,'#b3c572',q,y+j-1,2);
    }
  }
}
function erode(c,w,h,s,kind){
  const layer=c.getImageData(0,0,w,h),data=layer.data;
  for(let i=0;i<data.length;i+=4)if(data[i+3]>175){
    const x=(i/4)%w,y=floor(i/4/w);
    const chip=hash(x,y,s),slab=hash(x>>2,y>>1,s);
    const grain=round((chip-.5)*14+(slab-.5)*10);
    const salt=chip>.965&&slab>.46?27:chip<.037?-22:0;
    const shade=(x/w-.5)*-14;
    data[i]+=grain+salt+shade;data[i+1]+=grain+salt+shade;data[i+2]+=grain+salt;
  }
  c.putImageData(layer,0,0);
}
function ghostWreck(c){
  for(const d of [-1,1]){
    path(c,ink,[d*8,-3,d*28,-78],6);path(c,timber[3],[d*9,-3,d*29,-78],3);
    strand(c,d*29,-76,d*62,-15,13);
    const sail=[d*28,-70,d*59,-19,d*41,-26,d*42,-35,d*35,-28,d*27,-35,d*26,-25,d*19,-43];
    path(c,'#28465d',sail);path(c,'#82bcbe',sail,1.4);
    path(c,'#477983',[d*29,-64,d*46,-31,d*31,-42]);
    path(c,shingle[4],[d*28,-76,d*42,-75,d*30,-70]);
  }
  strand(c,-28,-71,29,-69,21);
  for(let i=-2;i<=2;i++)lantern(c,i*9,-46-i*i*1.7);
  path(c,ink,[-71,-31,-37,-22,32,-22,67,-38,55,-5,35,3,-54,3]);
  for(let j=0;j<4;j++){
    const y=-19+j*6;
    path(c,timber[2+(j%2)],[-65+j*5,y-7,-35,y,32,y,62-j*3,y-10],4);
    path(c,'#84b5bb',[-65+j*5,y-9,-35,y-2,32,y-2,62-j*3,y-12],.7);
  }
  for(let i=-4;i<=4;i++){
    const x=i*12,y=-12-i*i*.24;
    oval(c,ink,x,y,5,5);oval(c,aqua,x,y,3,3);light(c,'#56ffc9',x,y,15,.5);
  }
  for(let i=0;i<10;i++)rect(c,'#7fdcdd',-52+hash(i,8)*105,2+i%4,5);
}
function propSprite(kind,s,name){
  const key=kind+':'+s+':'+(kind==='bell'?name:'');
  if(atlas.has(key))return atlas.get(key);
  const [w,h]=sizes[kind],c=surface(w,h);
  const lift=h>90?30:12;
  c.translate(floor(w/2),h-lift);
  if(drawCoastArtwork(c,kind,s,name)){
    atlas.set(key,c.canvas);return c.canvas;
  }
  const footing={lighthouse:43,bell:32,shrine:41,organ:50,smoker:36,seaGraves:34}[kind];
  if(footing)plinth(c,footing,s);
  if(kind==='saltArch')for(const side of [-1,1]){
    c.save();c.translate(46*side,0);plinth(c,24,s+side);c.restore();
  }
  if(['bell','shrine','organ','smoker'].includes(kind)){
    // Recess the far side of each little chapel and expose its return wall.
    c.transform(.93,.19,0,1,-4,-3);
    const e=footing-9,h=kind==='organ'?24:kind==='shrine'?63:42;
    for(let i=13;i>0;i--){
      rect(c,i===13?ink:wall[1],e+i,-h-i*.7,2,h);
      if(i%4===0)rect(c,wall[2],e+i,-h-i*.7,1,h);
    }
    for(let i=0;i<h;i+=6)path(c,ink,[e,-i,e+13,-i-9],.7);
    if(kind==='shrine'||kind==='bell'){
      const r=kind==='shrine'?32:27,z=kind==='shrine'?91:68;
      path(c,ink,[-r,-h,0,-z,13,-z-8,r+14,-h-11,r,-h]);
      for(let i=0;i<12;i++){
        const x=i*r/12,y=-z+(z-h)*i/12;
        path(c,shingle[1+i%2],[x,y,x+13,y-9],3);
      }
      path(c,wall[3],[0,-z,13,-z-8,r+14,-h-11],1);
    }
  }
  if(Object.hasOwn(works,kind))scenery(c,kind,s);
  else if(kind==='lighthouse')tower(c);
  else if(kind==='fishHut')hut(c,s);
  else if(kind==='wreck'){
    if(s===2)ghostWreck(c);else if(s===1)hulk(c,s);else wreck(c,s);
  }
  else if(kind==='bell')belfry(c,name);
  else if(kind==='saltArch')arch(c);
  else if(kind==='saltSpire'){
    oval(c,'#09182983',1,0,27,9);
    rock(c,0,1,23,19,s);shards(c,0,-4,62+s*4,s);
    for(let i=0;i<4;i++)rock(c,-15+i*10,3,8,5+hash(i,s)*9,s+i);
  }else reef(c,kind,s);
  if(kind==='lighthouse'){
    for(let i=-21;i<=21;i+=2){
      const k=abs(i)/22;
      if(i>9)path(c,'#0d172757',[i,-1,i*.54,-72],2.6);
      if(i<-10)path(c,'#91d4ff23',[i,-3,i*.54,-72],2);
      if(k>.52&&hash(i,45)>.38)creeper(c,i,-26+hash(i,s)*12,12+hash(i,s)*9,i);
    }
    for(let i=0;i<4;i++)creeper(c,12+i*2,-77+i,9+i*4,s+i);
  }else if(kind==='saltArch'){
    for(const side of [-1,1]){
      for(let i=0;i<7;i++)creeper(c,side*(39+hash(i,s)*17),-82,9+hash(s,i)*29,s+i);
      for(let i=0;i<4;i++)creeper(c,side*(42+hash(i,s)*13),-21,18+i,i);
      for(let i=0;i<6;i++){
        const x=side*(25+i*4),y=-73-1.16*sqrt(55*55-x*x);
        creeper(c,x,y,6+hash(i,s)*17,i);
      }
    }
  }else if(kind==='bell'||kind==='shrine'||kind==='organ'){
    for(const sign of [-1,1])for(let i=0;i<3;i++)
      creeper(c,sign*(footing-14+i*2),kind==='organ'?-26:kind==='bell'?-43:-62,9+i*4,i+s);
  }else if(kind==='fishHut'||kind==='tideMill'){
    for(let i=0;i<3;i++)creeper(c,-40+i*3,-58,8+i*3,i+s);
  }
  if(w>80)erode(c,w,h,s,kind);
  attachCoastDetails(c,kind,s);
  atlas.set(key,c.canvas);return c.canvas;
}
const variant=p=>p.kind==='wreck'?p.hull:p.kind==='leviathanBones'&&p.x<55&&p.y>182?3:floor(hash(floor(p.x*10),floor(p.y*10))*4)%4;
// Only active sites carry a tower and a sweeping beam. A ruined shrine
// occupies the same solid footprint on other expeditions.
const dormantTowers=new WeakMap();
export function coastLandmark(p,progress){
  if(p.kind!=='lighthouse'||progress.activeSeals.includes(p.sealId))return p;
  if(!dormantTowers.has(p))dormantTowers.set(p,{...p,kind:'shrine'});
  return dormantTowers.get(p);
}
const coastMeshes=new Set(["fishHut","tideMill","hoist","smoker","netRack","leviathanBones","seaGraves","waypost","lamp","piling","saltSpire","coral","kelp","wreck","driftwood","organ","saltArch","pillar"]);
const coastWaterHeight=function basin(x,y,zone){
  // The channels are recessed far enough to reveal each span and its piers.
  // Ease the bed back into the ordinary coast far beyond the causeway.
  if(zone==='salt')return -.47;
  {}
  const coast=zone==='coast';
  if(!coast&&zone!=='cinder')return -.24;
  const u=Math.max(0,Math.abs(x-(coast?156:168))-4);
  const v=Math.max(0,(coast?40:27)-y,y-(coast?56:58));
  let t=Math.max(0,Math.min(1,(Math.sqrt(u*u+v*v)-9)/14));
  t=t*t*(3-2*t);
  return (coast?-3.1:-5.1)*(1-t)-.24*t;
};
export function prepareCoastProp(p){
  if(globalThis.hfNativeWorld&&coastMeshes.has(p.kind))return;
  if(Object.hasOwn(sizes,p.kind))propSprite(p.kind,variant(p),p.name);
}
const groundSizes={merchant:43,fishHut:53,tideMill:69,hoist:39,netRack:35,smoker:34,leviathanBones:63,seaGraves:38,organ:42,shrine:35,waypost:13,lighthouse:48,saltSpire:24,saltArch:67,bell:28,lamp:12,pillar:22,piling:12,portal:44,altar:29};
export function coastGround(c,p,x,y,t){
  if(globalThis.hfNativeWorld&&coastMeshes.has(p.kind))return;
  const w=groundSizes[p.kind];
  if(!w)return;
  const s=variant(p);
  c.save();c.translate(round(x),round(y));
  if(sizes[p.kind]){
    const img=propSprite(p.kind,s,p.name);
    c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.45;
    c.transform(1,0,-.52,-.28,2,3);
    if(p.kind==='fishHut'&&s>1)c.scale(-1,1);
    if(p.kind!=='lighthouse'||coastArtwork('lighthouse',s)||!lighthouseHD(c,s))c.drawImage(img,-floor(img.width/2),(img.height>90?30:12)-img.height);
    c.restore();
  }
  // Cache shadow pools and scattered fragments by footprint and variation.
  // Specular light still breathes independently over this baked layer.
  const key=w*4+s;
  let bed=footprints.get(key);
  if(!bed){
    const g=surface(w*4,w*2);g.translate(w*2,w);
    g.save();g.scale(1,.42);light(g,'#050f23',0,4,w*1.75,.9);light(g,'#040b1b',0,1,w,.72);g.restore();
    if(w!==12){
      for(let i=0;i<w*.74;i++){
        const a=i*2.4,b=.67+.55*hash(i,s,6);
        const u=round(cos(a)*w*b),v=round(sin(a)*w*b*.35);
        rect(g,'#0c172486',u-1,v+1,4,1);
        rect(g,i%4?'#354757':'#758388',u,v,1+i%3,1);
        if(i%8===0){
          rect(g,'#25645a',u,v-2,2,2);rect(g,'#779479',u+1,v-3);
          if(i%16===0&&w>22){
            rect(g,'#175453',u+1,v-6,1,5);
            rect(g,'#ad79ce',u,v-7,3,2);rect(g,'#e1cdff',u+1,v-8,2);
          }
        }
      }
    }
    bed=g.canvas;footprints.set(key,bed);
  }
  c.drawImage(bed,-w*2,-w);
  if(['merchant','fishHut','tideMill','smoker','lamp','shrine','bell','hoist'].includes(p.kind)){
    c.scale(1,.48);
    light(c,'#ff9a3b',-6,24,w+14,.34+sin(t*3+s)*.05);
    for(let i=0;i<9;i++)rect(c,'#ffc05e55',-16+hash(s,i)*24,13+hash(i,s)*24,1+i%4,2);
  }
  c.restore();
}
// Reuse authored non-blocking plant anchors, rather than stamping every
// beach tile. Kelp/coral in the sea stay on their original render path.
const vergePlants=new WeakMap();
const vergeDry=new Set(['sand','shale']);
const nearPoint=(a,b,r)=>Number.isFinite(b?.x)&&Number.isFinite(b?.y)&&(a.x-b.x)**2+(a.y-b.y)**2<r*r;
function dryVergeAnchor(p){
  if(vergePlants.has(p))return vergePlants.get(p);
  const map=COAST_MAPS.coast;
  let safe=!p.id&&['kelp','coral'].includes(p.kind)&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&!clearTempleScenery('coast',p.x,p.y);
  if(safe)for(const [dx,dy] of [[0,0],[-.70,-.70],[-.70,.70],[.70,-.70],[.70,.70]]){
    if(!vergeDry.has(tileAt(map,floor(p.x+dx),floor(p.y+dy)))){safe=false;break;}
  }
  // Sand can be a road, so use the actual authored route geometry, not only
  // terrain type. Leave broad clear travel lanes and temple approaches.
  if(safe)for(const line of map.paths){
    for(let i=1;i<line.length;i++){
      const [ax,ay]=line[i-1],[bx,by]=line[i],dx=bx-ax,dy=by-ay,d2=dx*dx+dy*dy;
      if(!d2)continue;
      const t=clip(((p.x-ax)*dx+(p.y-ay)*dy)/d2);
      if((p.x-ax-t*dx)**2+(p.y-ay-t*dy)**2<3.5**2){safe=false;break;}
    }
    if(!safe)break;
  }
  if(safe&&map.props.some(q=>q.id&&nearPoint(p,q,3)))safe=false;
  vergePlants.set(p,safe);return safe;
}
export function coastVergePlant(p,state){
  if(state.zone!=='coast'||!dryVergeAnchor(p))return false;
  // Preserve some muted coastal coral among the natural green reeds.
  if(p.kind==='coral'&&hash(floor(p.x*8),floor(p.y*8),117)<.28)return false;
  const progress=state.progress??{};
  const protectedSites=[...(progress.shrines??[]),...(progress.sealSites??[]),...(progress.shopSites??[]),...(progress.campfireSites??[]),...(state.containers??[]),...(state.loot??[]),...(state.bossChest?[state.bossChest]:[])];
  return !protectedSites.some(q=>(!q.zone||q.zone==='coast')&&nearPoint(p,q,2.65));
}
export function coastProp(c,p,x,y,state,t){
  if(globalThis.hfNativeWorld&&coastMeshes.has(p.kind)){
    const key=p.kind;
    if(key==='tideMill'||key==='fishHut'||key==='smoker'){
      const oven=key==='smoker',wheelHouse=key==='tideMill',h=(p.seed+Math.floor(p.x*3))%2;
      c.save();c.translate(round(x),round(y));
      if(wheelHouse)wheel(c,t);
      const cx=oven?9:wheelHouse?-32:-19,cy=oven?-86:-101-h*4-(wheelHouse?5:0);
      for(let i=0,n=oven?8:4;i<n;i++){
        const u=(t*.27+i/n+p.x*.312)%1;
        oval(c,oven?'#a1b3c01e':'#8da5c221',cx-u*26+sin(i+t)*3,cy-u*(oven?39:24),2+u*11,2+u*5);
      }
      if(oven)light(c,'#ef8028',0,-7,39,.28+.033*sin(t*7));
      else light(c,'#fd9329',wheelHouse?-13:0,-28,38,.21+.043*sin(t*3.4+p.x));
      c.restore();
    }else if(key==='saltSpire'){
      light(c,'#3ed9fa',x,y-30,43,.096+.038*sin(t*2.2+p.x));
    }else if(key==='wreck'){
      y-=20*coastWaterHeight(p.x,p.y,'coast');
      for(let k=0;k<14;k++){
        const a=hash(k,p.seed),b=sin(t*1.92+a*32);
        rect(c,b>.4?'#b2eafa':'#68b9c8a1',x+a*119-62,y+4+b*2+k%5,3+hash(3,k)*11,1);
      }
    }
    return true;
  }
  if(!Object.hasOwn(sizes,p.kind))return false;
  if(coastVergePlant(p,state)){
    const h=hash(floor(p.x*8),floor(p.y*8),149);
    // Same authored anchor, but a naturally smaller cluster of salt-tolerant
    // leaves and periwinkles from the real detail atlas. No new collision or
    // wet-bank pixel is drawn.
    if(drawCoastDetail(c,6,x,y,25+floor(h*8),20+floor(h*4),h>.5))return true;
  }
  const s=variant(p);
  const img=propSprite(p.kind,s,p.name);
  const flicker=.5+.5*sin(t*2.2+p.x);
  c.save();c.translate(round(x),round(y));
  if(['fishHut','wreck','driftwood','kelp','coral'].includes(p.kind)&&s>1)c.scale(-1,1);
  if(p.kind==='leviathanBones'&&s%2)c.scale(-.88,.92);
  if(p.kind==='fishHut')c.scale(.83+s*.06,.78+s*.084);
  if(['kelp','coral','saltSpire'].includes(p.kind)){
    const scale=.66+hash(floor(p.x),floor(p.y),18)*.48;
    c.scale(scale,scale);
  }
  if(p.kind==='lighthouse'){
    const lit=!!state.progress.seals?.[p.sealId];
    const color=lit?'#ffde83':'#b977ff';
    const dir=cos(t*.72+s);
    const reach=dir*230;
    const shaft=c.createLinearGradient(0,-94,reach,-52);
    shaft.addColorStop(0,color+'d1');shaft.addColorStop(.36,color+'41');shaft.addColorStop(1,color+'00');
    path(c,shaft,[0,-100,reach,-84,reach,-10,0,-89]);
    light(c,color,0,0,67,.32);
  }
  if(p.kind==='wreck'){
    // Reflections shear a few pixels from line to line with the swell.
    c.save();c.globalAlpha*=.24;
    for(let j=0;j<21;j+=2){
      const d=sin(j*1.7+t*2)*4;
      c.drawImage(img,0,img.height-34-2*j,img.width,2,round(d-img.width/2),8+j,img.width,1);
    }
    c.restore();c.translate(0,round(sin(t*1.34+s)*1.4));
  }
  if(p.kind!=='lighthouse'||coastArtwork('lighthouse',s)||!lighthouseHD(c,s))c.drawImage(img,-floor(img.width/2),(img.height>90?30:12)-img.height);
  if(p.kind==='tideMill')wheel(c,t);
  if(p.kind==='smoker'){
    for(let i=0;i<11;i++){
      const u=(t*.23+i/11)%1;
      oval(c,'#a1b3c023',9-u*28+sin(i+t)*4,-88-u*41,2+u*12,2+u*6);
    }
  }
  if(p.kind==='lighthouse'){
    const lit=!!state.progress.seals?.[p.sealId],color=lit?'#ffda73':'#b768ff';
    light(c,color,0,-94,72,.62+flicker*.32);
    for(let i=-2;i<2;i++)rect(c,color,7*i+1,-103,6,16);
    oval(c,lit?'#fff8d8':'#ecceff',0,-95,6+3*flicker,7);
    rect(c,ice,-19,-95,38);
  }else if(p.kind==='bell'){
    const index=['Low','Deep','High'].indexOf(p.name);
    const done=state.progress.runes||(state.runeCount??0)>index;
    const color=done?aqua:'#ffb462';light(c,color,0,-24,36,.29+.28*flicker);
    if(done)oval(c,'#81fffbaa',0,1,21+4*flicker,9+2*flicker,1.5);
    for(let i=0;i<5;i++){
      const phase=(i*.618+t*.39)%1;
      rect(c,done?ice:gold,sin(i+phase)*17,-5-phase*40,1,2);
    }
  }else if(p.kind==='wreck'){
    light(c,'#73dcdc',1,-11,31,.18+flicker*.19);
    for(let j=0;j<24;j++){
      const a=hash(j,9),b=sin(t*1.9+a*32);
      rect(c,b>.4?'#b2eafa':'#68b9c8a1',a*124-63,5+b*2+j%5,3+hash(3,j)*11,1);
    }
  }else if(p.kind==='fishHut'||p.kind==='tideMill'){
    light(c,'#ff9438',4,-28,38,.29+flicker*.18);
    for(let i=0;i<4;i++){
      const u=(t*.31+i*.25+s*.1)%1;
      oval(c,'#8da5c221',-19-u*28,-116-u*24,2+u*12,2+u*4);
    }
  }else if(p.kind==='saltSpire'){
    light(c,'#3ed9fa',0,-30,47,.17+.22*flicker);
  }
  c.restore();return true;
}
// Fixed particle seeds prevent repeated hashing in every weather pass.
const droplets=Array.from({length:280},(_,i)=>({
  seed:hash(i,28),u:hash(i,17),v:hash(i,22)
}));
let fog;
export function coastWeather(c,w,h,camera,zone,t){
  const coast=zone==='coast';
  if(!fog){
    fog=surface(365,74);
    fog.scale(1,.36);
    for(let i=0;i<13;i++)light(fog,'#a9d6f4',67+i*19,87+sin(i*2.1)*28,64,.27);
  }
  c.save();c.globalCompositeOperation='screen';
  c.globalAlpha=coast?.24:.16;
  for(let i=0;i<5;i++){
    const x=mod(i*213-t*(9+i)-camera.u*.84,w+420)-380;
    const y=mod(i*141+12*sin(i+t*.35)-camera.v*.83,h+80)-68;
    c.drawImage(fog.canvas,round(x),round(y));
  }
  const wind=sin(t*.75)*.25+.63;
  const n=min(280,ceilParticles(w,h,coast)),batch=Math.ceil(n/4);
  if(coast){c.strokeStyle='#cbe8ff';c.lineWidth=1;}
  for(let i=0;i<n;i++){
    const {seed,u,v}=droplets[i],speed=coast?121+seed*95:-7-seed*10;
    const x=mod(u*(w+20)-camera.u*.97-t*(coast?94+seed*46:4)+sin(t*.58+i)*4,w+20)-10;
    const y=mod(v*(h+15)-camera.v*.97+t*speed,h+15)-7;
    if(coast){
      // Four alpha groups share paths instead of stroking hundreds of drops.
      const group=i%batch;
      if(!group){c.beginPath();c.globalAlpha=.12+.065*(floor(i/batch));}
      const len=3+seed*6;
      c.moveTo(round(x),round(y));c.lineTo(round(x-len*wind),round(y+len));
      if(group===batch-1||i===n-1)c.stroke();
    }else{
      c.globalAlpha=.35+.28*sin(i+t*2);
      rect(c,i%4===0?gold:ice,x,y,1,i%2+1);
    }
  }
  c.restore();
}
function ceilParticles(w,h,coast){return Math.ceil(w*h/(coast?1200:4000))}
