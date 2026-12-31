// Authored Hollowwood moonlit sprite sheet. Pixel art is sampled at logical
// resolution, then the normal gameplay camera applies nearest-neighbor zoom.
// All placements use existing authoritative prop positions and collision data.
let sheet=null;
export const hollowwoodArtReady=typeof Image==='undefined'?Promise.resolve(false):
 (async()=>{const image=new Image();image.decoding='async';
  await new Promise((yes,no)=>{image.onload=yes;image.onerror=no;image.src=new URL('./art/hollowwood-moonlit-atlas.png',import.meta.url).href;});
  if(image.decode)await image.decode();sheet=image;return true;
 })().catch(()=>false);
const CELL=160;
function random(x,y,s=0){let n=Math.imul(Math.floor(x*97)+17,374761393)^Math.imul(Math.floor(y*97)+59,668265263)^Math.imul(s+11,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function stamp(c,index,x,y,scale=1,flip=false){
 if(!sheet)return false;
 const size=Math.round(CELL*scale),foot=Math.round(155*scale);
 c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);
 c.drawImage(sheet,index%4*CELL,Math.floor(index/4)*CELL,CELL,CELL,-Math.round(size/2),-foot,size,size);
 c.restore();return true;
}
// The new atlas has native pixel silhouettes rather than painted scenery.
// Slight scale/flip variation follows the established per-prop seed.
const silhouettes={oak:[0,1,29],pine:[1,.94,21],rock:[3,.73,14],fern:[4,1,9],moonFlowers:[5,1,8],lamp:[6,.90,9],house:[7,.98,35],moonArch:[8,.84,29],moonTallArch:[8,1.05,34],moonWall:[9,.91,23],moonStatue:[10,.92,22]};
function pixelShadow(c,x,y,width,deep){
 // Shallow stepped contact lies beneath the sprite's actual foot, not a
 // second canopy/cast shadow. Preserve the ground texture at the perimeter.
 const rx=Math.max(2,Math.round(width*.56)),ry=Math.max(1,Math.round(rx*.16));
 for(let k=-ry;k<=ry;k++){
  const r=Math.round(rx*Math.sqrt(Math.max(0,1-(k/(ry+1))**2)));
  c.fillStyle=Math.abs(k)===ry?'#0a142820':deep?'#0a14284d':'#0a14283a';
  if(r)c.fillRect(Math.round(x-r),Math.round(y+k),2*r+1,1);
 }
}
export function usesHollowwoodProp(p){return !!(sheet&&Object.hasOwn(silhouettes,p.kind));}
export function drawHollowwoodProp(c,p,x,y,t,glow){
 let k=p.kind;if(!sheet||!silhouettes[k])return false;
 const seed=Number.isFinite(p.seed)?p.seed:Math.floor(p.x*13+p.y*7),v=Math.abs(Math.floor(seed))%7;
 let [index,s,shadow]=silhouettes[k];
 if(k==='oak'&&(p.russet||v===2||v===5))index=2;
 // Replace selected pine silhouettes with the broad ancient oak at the
 // same existing tree anchor; this breaks dense rows of identical firs.
 if(k==='pine'&&(v===1||v===3)){index=0;s*=.92;shadow=26;}
 // Chapel, walls, large arches and other fixed architecture stay at established
 // anchor/footing scale; natural clutter can vary slightly per existing seed.
 const natural=['oak','pine','rock','fern','moonFlowers'].includes(k);
 if(natural)s*=.88+v*.034;
 const flip=k==='moonArch'||k==='moonTallArch'||k==='moonWall'?(seed%2===1):v%2===1;
 const deep=k==='pine'||k==='oak'||k==='house'||k.startsWith('moon')&&k!=='moonFlowers';
 c.save();
 // Rooted plants already contain their contact foliage. Never stack black
 // discs below every fern in the massed sanctuary-step understory.
 if(k==='moonArch'||k==='moonTallArch'){
  for(const sign of [-1,1])pixelShadow(c,x+sign*39*s,y-3*s,10*s,true);
 }else if(k!=='fern'&&k!=='moonFlowers')pixelShadow(c,x,y-2,shadow*s,deep);
 stamp(c,index,x,y,s,flip);c.restore();
 // Keep ambient light attached to the new lantern/window pixels. Existing
 // campfire, obelisk, liquid, temple entry and altar effects are untouched.
 const side=flip?-1:1;
 if(k==='lamp')glow?.(c,'#ffbd70',x+side*10*s,y-45*s,19*s,.17+.035*Math.sin(t*5+seed));
 if(k==='house')glow?.(c,'#ffbf70',x+side*23*s,y-46*s,19*s,.10+.015*Math.sin(t*2+seed));
 if(k==='moonStatue')glow?.(c,'#ffaf56',x+side*20*s,y-20*s,18*s,.16+.025*Math.sin(t*6+seed));
 return true;
}
// Hollowrest's grouped chapel, monument and lamps use the same atlas. Other
// wall/grave/vault silhouettes and the authored ground plan/physics remain intact.
export function drawHollowwoodGrave(c,kind){
 if(kind==='chapel')return stamp(c,11,0,17,1.15);
 if(kind==='monument')return stamp(c,10,0,5,.76);
 if(kind==='lantern')return stamp(c,6,0,3,.72);
 return false;
}
const dirt=['#282b3f','#3d3c51','#5b5267','#756880','#8c8499'];
const grass=['#172c36','#233e48','#37525a','#66785a','#8b945e'];
const leaf=['#26423f','#365b50','#4d7564','#688b7d'];
function pixel(c,color,x,y,w=1,h=1){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
function stone(c,x,y,seed,size=1){
 // Broken flat flagstones slant along the 2:1 projection. Pixel clusters,
 // staggered seam and a cool-lit top edge match the approved actual art.
 const w=4+Math.floor(seed*5)*size,h=2+Math.floor(seed*2)*size;
 pixel(c,dirt[0],x+1,y+1,w,h+2);pixel(c,dirt[1],x,y,w,h+1);
 pixel(c,dirt[2],x+1,y-1,w-1,h);pixel(c,dirt[3],x+1,y-1,Math.max(1,w-2),1);
 if(seed>.42)pixel(c,dirt[4],x+2,y-1,Math.max(1,w-4),1);
 pixel(c,'#171f31',x+w-1,y+1,1,h);
}
function sprig(c,x,y,r,salt){
 const n=2+Math.floor(r*3);pixel(c,grass[0],x-2,y,5,2);
 for(let i=0;i<n;i++){const v=(i%2?-1:1),h=2+Math.floor(random(x,y,salt+i)*3),col=leaf[(salt+i)%leaf.length];
  pixel(c,col,x+v*i,y-h,1,h);pixel(c,leaf[2],x+v*(i+1),y-h-1,1,2);}
 if(r>.95){pixel(c,'#5e4175',x+1,y-3,2,2);pixel(c,'#9669aa',x+1,y-4,1,1);}
}
// Existing authored props already provide major foliage groups. Reserve a
// tiny deterministic micro-patch only in unoccupied natural soil, with broad
// empty gaps. No new props, blockers, map markers or interactables are created.
const forestExclusions=new WeakMap();
function exclusionMask(map){
 if(forestExclusions.has(map))return forestExclusions.get(map);
 const {width,height}=map,mask=new Uint8Array(width*height);
 const clear=(x,y,r)=>{for(let b=Math.max(0,Math.floor(y-r));b<=Math.min(height-1,Math.ceil(y+r));b++)for(let a=Math.max(0,Math.floor(x-r));a<=Math.min(width-1,Math.ceil(x+r));a++)if(Math.hypot(a+.5-x,b+.5-y)<=r)mask[b*width+a]=1;};
 for(const p of map.props??[]){const built=['house','moonTallArch','moonArch','moonWall','moonStatue','moonFallen','tent','pillar'].includes(p.kind);clear(p.x,p.y,p.id?3.5:built?3:1.6);}
 for(const e of map.encounters??[])clear(e.x,e.y,4);
 forestExclusions.set(map,mask);return mask;
}
export function hollowwoodNaturalPatch(map,x,y){
 if(map.zone!=='forest'||!Number.isInteger(x)||!Number.isInteger(y))return false;
 const {width,height,tiles}=map,soil=t=>t==='grass'||t==='moss';
 if(x<1||y<1||x>=width-1||y>=height-1||!soil(tiles[y*width+x]))return false;
 // The hand-dressed Thorn temple banks and Hollowrest courtyard remain intact.
 if(x>=160&&x<=216&&y<=58||x>=86&&x<=120&&y>=232&&y<=267)return false;
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(!soil(tiles[(y+j)*width+x+i]))return false;
 if(exclusionMask(map)[y*width+x])return false;
 const gx=Math.floor(x/7),gy=Math.floor(y/7);
 if(random(gx,gy,45)<.42)return false;
 const cx=gx*7+1+Math.floor(random(gx,gy,41)*5),cy=gy*7+1+Math.floor(random(gx,gy,42)*5);
 const second=random(gx,gy,47)>.7&&x===cx+(random(gx,gy,48)>.5?1:-1)&&y===cy;
 return x===cx&&y===cy||second;
}
// Clipped, deterministic micro-props baked once with the terrain chunk. Never
// paint foliage on paths, liquids, temple steps or authored prop footprints.
export function drawHollowwoodTileDetail(c,map,x,y,kind,left,top){
 if(map.zone!=='forest'||!['grass','moss','road'].includes(kind))return;
 if(kind!=='road'&&!hollowwoodNaturalPatch(map,x,y))return;
 const {width,height,tiles}=map;
 for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]){const a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<width&&b<height&&['water','bridge'].includes(tiles[b*width+a]))return;}
 const r=random(x,y,1);
 c.save();c.translate(Math.round(left),Math.round(top));c.beginPath();c.moveTo(18,0);c.lineTo(35,9);c.lineTo(18,18);c.lineTo(1,9);c.closePath();c.clip();
 if(kind==='road'){
  // Dirty, irregular patches of exposed paving; not a repeating tile border.
  if(r>.37){const sx=11+Math.round(random(x,y,2)*8),sy=6+Math.round(random(x,y,3)*4);stone(c,sx,sy,r);
    if(r>.76)stone(c,Math.min(23,sx+5),sy+4,random(x,y,4)*.65);}
  if(r<.24){pixel(c,'#535364',13,8,2,1);pixel(c,'#756d7e',22,11,2,1);}
 }else{
  // Low native-pixel grasses in compact natural patches, not repetitive
  // white highlights. Real fern and foxglove sprites remain the major forms.
  const sx=12+Math.round(random(x,y,5)*10),sy=8+Math.round(random(x,y,6)*3);
  for(let i=0;i<2;i++)sprig(c,sx+i*3-1,sy+(i%2),random(x,y,7+i),i+Math.floor(r*37));
 }
 c.restore();
}
