const STYLE_NAMES=['woodland','moonlit','gilded'];
export const ART_STYLES=Object.freeze({
  woodland:{grass:[33,57,42],moss:[43,67,46],road:[91,76,58],slate:[63,75,68],cave:[45,48,57],caveVein:[57,55,70],brick:[62,66,70],brickLight:[77,78,76],water:[33,57,63],bridge:[87,73,54],cliff:[42,49,48],carpet:[77,48,52],gate:[74,66,57],wall:[54,57,61],ambient:'#0e251b',edge:[58,75,48],leaf:[84,112,66],stone:[117,102,78],accent:'#ffd18b'},
  moonlit:{grass:[29,48,57],moss:[40,61,68],road:[68,72,82],slate:[56,68,82],cave:[37,43,58],caveVein:[49,60,84],brick:[47,55,72],brickLight:[64,73,88],water:[24,47,78],bridge:[69,62,73],cliff:[38,42,60],carpet:[55,44,74],gate:[57,64,78],wall:[43,52,68],ambient:'#111e38',edge:[55,73,83],leaf:[70,101,106],stone:[102,115,132],accent:'#c2e4ff'},
  gilded:{grass:[55,44,38],moss:[73,58,43],road:[106,83,61],slate:[76,65,65],cave:[47,39,51],caveVein:[71,48,65],brick:[67,52,61],brickLight:[88,63,67],water:[48,45,59],bridge:[87,61,48],cliff:[54,43,49],carpet:[88,42,46],gate:[82,64,48],wall:[58,45,54],ambient:'#301b23',edge:[90,68,48],leaf:[126,96,53],stone:[135,110,81],accent:'#fdda9a'},
});
export function validStyle(name){return STYLE_NAMES.includes(name)?name:'woodland'}
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function hash(x,y,salt=0){
  let n=Math.imul(x+salt,374761393)+Math.imul(y+salt,668265263);n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967295;
}
function noise(x,y,scale,salt=0){
  const ax=x/scale,ay=y/scale,i=Math.floor(ax),j=Math.floor(ay);
  const u=smooth(ax-i),v=smooth(ay-j);
  return mix(mix(hash(i,j,salt),hash(i+1,j,salt),u),mix(hash(i,j+1,salt),hash(i+1,j+1,salt),u),v);
}
// Courtyard and forest light are anchored in map space. Large gaps between
// trees cast pools of blue light. Tiny gaps mark where moss breaks the paving.
export function moonLight(x,y){
  return .78+.49*noise(x,y,5.6,114)+.14*noise(x,y,1.6,87);
}
export function weathering(x,y){
  return .68*noise(x,y,.67,79)+.32*noise(x,y,.17,32);
}
// Deep wine brocade on the temple runner. Worn gold embroidery follows the
// existing runner edges; sparse root-medallions share its world-space weave.
export function runner(x,y,borders,u,v){
  const across=x*16,along=y*16,ix=Math.floor(across),iy=Math.floor(along);
  const hem=Math.min(borders[0]==='carpet'?1:u,borders[1]==='carpet'?1:1-u,
    borders[2]==='carpet'?1:v,borders[3]==='carpet'?1:1-v)*16;
  const thread=hash(ix,iy,18),pile=noise(across,along,12,161);
  const row=Math.floor(along/88),mx=((across+44*(row&1))%88+88)%88-44,my=((along%88)+88)%88-44;
  const a=Math.abs(mx),b=Math.abs(my),diamond=a+b;
  const border=diamond>19&&diamond<21||diamond>23&&diamond<24;
  const trunk=a<1.3&&b<13,root=Math.abs(a-.64*b)<1&&my>3&&b<11;
  const limb=Math.abs(a-.68*(-my+5))<1.15&&my<1&&my>-13;
  const bud=(a-6.5)**2+(my+8)**2<5.5||(a-3.8)**2+(my+12)**2<3.4;
  const crown=diamond<2.2||trunk||root||limb||bud;
  const fleck=(thread-.5)*7+(pile-.5)*12+Math.sin(iy*.63)*1.5;
  const braid=Math.abs((ix+iy)%6-3)<1;
  let dye=[75,29,47];
  if(border)dye=[113,69,61];
  if(crown&&diamond<19)dye=[148,105,69];
  if(diamond>26&&diamond<27.2&&hash(Math.floor(ix/4),Math.floor(iy/4),19)>.5)dye=[101,51,53];
  if(hem<.7)dye=[177,132,80];
  else if(hem<1.7)dye=[55,28,41];
  else if(hem<3.1)dye=braid?[147,102,62]:[119,78,52];
  else if(hem<4.2)dye=[54,26,39];
  const worn=(thread>.987?9:thread<.02?-8:0);
  return dye.map((c,k)=>c+fleck*(k===0?1:.75)+worn);
}
// Broad clusters, restrained contrast and only occasional deliberate details.
export function terrainColor(style,type,x,y,neighbors,u,v){
  const p=ART_STYLES[validStyle(style)],base=p[type]??p.grass;
  const localX=Math.floor(x*13)/13,localY=Math.floor(y*13)/13;
  const broad=(noise(localX,localY,3.7,12)-.5)*13+(noise(localX,localY,1.15,9)-.5)*7;
  const softly=(noise(localX,localY,.46,3)-.5)*5;
  let c=[...base];
  const edges=[u,1-u,v,1-v];let weights=0,blend=[0,0,0];
  for(let i=0;i<4;i++){
    const b=p[neighbors[i]];
    if(!b||neighbors[i]===type)continue;
    const factor=.5*(1-smooth(clamp(edges[i]/(.30+noise(x,y,.5,15)*.08),0,1)));
    if(factor>0){weights+=factor;for(let k=0;k<3;k++)blend[k]+=b[k]*factor;}
  }
  if(weights){const weight=Math.min(.8,weights);for(let k=0;k<3;k++)c[k]=mix(c[k],blend[k]/weights,weight);}
  const lawn=type==='grass'||type==='moss';
  const patch=noise(x,y,1.8,29);
  if(lawn){
    const clump=noise(localX,localY,.62,81),large=noise(x,y,2.3,4);
    const m=clamp((clump-.42)*.8+(large-.5)*.22,0,.27);
    for(let k=0;k<3;k++)c[k]=mix(c[k],p.leaf[k],m);
    if(patch<.31)for(let k=0;k<3;k++)c[k]*=.94;
  }
  let shade=broad+softly;
  if(type==='road'){const rut=noise(localX,localY,1.4,33),clay=noise(localX,localY,.58,98);shade+=(rut-.5)*9+(clay>.67?5:clay<.28?-4:0);}
  if(type==='water')shade+=(Math.sin((x+y)*2.1)*1.3);
  if(type==='slate'||type==='brick'||type==='brickLight'||type==='bridge'||type==='carpet'){
    const seam=Math.min(u,1-u,v,1-v);
    if(seam<.035)shade-=9;
    if(u<.065||v<.065)shade+=4;
  }
  return c.map(z=>clamp(Math.round((z+shade)/2)*2,0,255));
}

// All detail is painted into the native-resolution chunk once. Use the map
// coordinate as a seed so revisiting an evicted chunk doesn't move the leaves.
export function scatter(c,type,col,row,zone){
  const roll=hash(col,row,203);
  if(roll<.83)return;
  const x=13+Math.floor(hash(col,row,9)*10),y=8+Math.floor(hash(col,row,31)*3);
  if(type==='grass'||type==='moss'){
    c.fillStyle='#0b1d30b0';c.fillRect(x-4,y,9,2);
    for(let i=-2;i<=2;i++){
      const h=2+Math.floor(hash(col+i,row,22)*4),a=x+i,b=y-h;
      c.fillStyle=i%2?'#374f40':'#416156';c.fillRect(a,b,1,h+1);
      c.fillStyle=i%2?'#728c56':'#74a287';c.fillRect(a+Math.sign(i),b-1,1,2);
      if(roll>.948&&!(i%2)){
        c.fillStyle='#553a76';c.fillRect(a-1,b-1,3,2);
        c.fillStyle='#be93d7';c.fillRect(a-1,b-2,2,2);
        c.fillStyle='#f1cada';c.fillRect(a,b-2,1,1);
      }
    }
  }else if(type==='cave'||type==='caveVein'){
    if(roll<.91)return;
    const vein=type==='caveVein'&&roll>.955;
    for(let i=-1;i<=1;i++){
      const a=x+i*3,b=y+Math.floor(hash(col+i,row,7)*3),h=vein?2+Math.floor(hash(col,row+i,15)*4):i?1:2;
      c.fillStyle='#0e1429';c.fillRect(a-2,b,5,1);
      c.fillStyle=vein?'#483b80':'#303854';c.fillRect(a-1,b-h,3,h);
      c.fillStyle=vein?'#967ac4':'#556082';c.fillRect(a-1,b-h,1,h);
      c.fillStyle=vein?'#add7f9':'#8991aa';c.fillRect(a-1,b-h-1,2,1);
    }
  }else if(type==='road'||type==='slate'||type==='brick'||type==='brickLight'){
    if(roll<.905)return;
    const leaf=zone==='forest'&&roll>.94;
    for(let i=0;i<3;i++){
      const a=x+Math.floor(hash(col+i,row,1)*11)-5,b=y+Math.floor(hash(col,row+i,12)*5)-2;
      c.fillStyle='#161933bb';c.fillRect(a-1,b,4,1);
      c.fillStyle=leaf?i?'#815835':'#8a633f':'#3c405d';c.fillRect(a,b-1,3,1);
      c.fillStyle=leaf?i?'#b89757':'#d2a16b':'#82829b';c.fillRect(a+1,b-2,2,1);
    }
  }
}

// Basalt spurs around the outer edge of the lower galleries. Chunk ground
// covers the lower facets so none of the spurs obscure the walkable space.
const basaltStamps=new Map();
export function basalt(c,x,y,col,row,up){
  const variant=Math.floor(hash(col,row,22)*12),key=variant*2+Number(up);
  let stamp=basaltStamps.get(key);
  if(!stamp){
    stamp=document.createElement('canvas');stamp.width=26;stamp.height=26;
    basaltStamp(stamp.getContext('2d'),13,up?24:1,variant,up);
    basaltStamps.set(key,stamp);
  }
  c.drawImage(stamp,Math.round(x)-13,Math.round(y)-(up?24:1));
}
function basaltStamp(c,x,y,variant,up){
  const sign=up?-1:1;
  for(let j=-1;j<=1;j++){
    const a=Math.round(x)+j*6,b=Math.round(y),h=8+Math.floor(hash(variant,j,6)*16);
    for(let i=0;i<h;i++){
      const w=Math.ceil((h-i)*5/h),dx=a+Math.floor((i/h)*j*2),dy=b+i*sign;
      c.fillStyle=i<h*.35?'#212b48':'#171e37';c.fillRect(dx-w,dy,w,1);
      c.fillStyle='#10182f';c.fillRect(dx,dy,w,1);
      if(i>h*.72){
        c.fillStyle=i>=h-2?'#5f7093':'#38476c';c.fillRect(dx-w,dy,1,1);
      }else if(i%6===0){
        c.fillStyle='#344061';c.fillRect(dx-w,dy,w,1);
      }
    }
  }
}

export function masonryIvy(c,x,y,col,row){
  for(let i=0;i<3;i++){
    const a=4+i*4,b=Math.floor(a*.5),len=3+Math.floor(hash(col+i,row,31)*6);
    let u=x-a;
    for(let j=0;j<len;j++){
      const v=y+7-b+j*2,d=j%2?1:-1;
      u+=Math.floor(hash(col+i,row+j,16)*3)-1;
      c.fillStyle='#182035';c.fillRect(u,v,1,3);
      c.fillStyle=j<4?'#56643e':'#374742';c.fillRect(u+d-1,v,3,2);
      c.fillStyle=j<3?'#abb76a':'#768850';c.fillRect(u+d,v,1,1);
    }
  }
}
