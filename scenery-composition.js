// Ground-only scenery composition. All gameplay map props, blocker cells,
// tiles and container coordinates remain unchanged. These weathered remnants
// make the existing standing architecture read as ruined places rather than
// isolated objects, without inventing solid walls or fake loot containers.
const architecture=new Set(['moonArch','moonTallArch','moonWall','moonStatue','moonFallen','saltArch','ashArch','shrine','seaGraves','organ','fishHut','netRack','hoist','tideMill','smoker','waypost','ashHouse','chimney','furnace','house']);
const masonry=new Set(['moonArch','moonTallArch','moonWall','moonStatue','moonFallen','saltArch','ashArch','shrine','seaGraves','organ']);
const worksite=new Set(['fishHut','netRack','hoist','tideMill','smoker','waypost','ashHouse','chimney','furnace','house']);
const unsafe=new Set(['water','void','cliff','wall','lava','escarpment','bridge','ashbridge','boardwalk','ashgate','gate']);
const palettes={
 forest:{stone:['#28313a','#475060','#656e80','#8391a0'],moss:'#435852',wood:['#25272e','#3b4147','#5b5955','#777673'],cloth:'#343945',dust:'#343843'},
 cave:{stone:['#363642','#535866','#737b82','#9c9995'],moss:'#46555a',wood:['#322c34','#5a4842','#7e6761','#97847b'],cloth:'#4a444f',dust:'#3b3b48'},
 temple:{stone:['#332f42','#565166','#797381','#9a9291'],moss:'#535f51',wood:['#393139','#574638','#80624c','#a18a69'],cloth:'#594144',dust:'#454054'},
 coast:{stone:['#3c5150','#657775','#89938a','#adb0a2'],moss:'#526d62',wood:['#343c3d','#5c5a4d','#85836c','#b4a88c'],cloth:'#566054',dust:'#625a47'},
 salt:{stone:['#33394d','#596577','#7d8893','#adb3b1'],moss:'#46635e',wood:['#34333e','#555867','#78838c','#9aa8a6'],cloth:'#495562',dust:'#424d5e'},
 cinder:{stone:['#3f383b','#5d5050','#80706a','#a28b76'],moss:'#514745',wood:['#372f32','#584742','#7b6252','#a38a6a'],cloth:'#514141',dust:'#4b3934'},
 ash:{stone:['#39333a','#54444a','#7c6768','#a09183'],moss:'#564a44',wood:['#383033','#66514b','#897262','#b29a80'],cloth:'#503c41',dust:'#453638'}
};
const plans=new WeakMap(),sprites=new Map(),runDressing=new Map(),CELL=16;
let activeRun=null;
const sq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
const key=(x,y)=>Math.floor(x/CELL)+':'+Math.floor(y/CELL);
function hash(x,y,salt=0){
 let n=Math.imul(Math.floor(x*16)^Math.imul(Math.floor(y*16),0x45d9f3b)^salt,0x85ebca6b);
 n=Math.imul(n^n>>>16,0x27d4eb2d);
 return ((n^n>>>15)>>>0)/4294967296;
}
function safe(map,x,y,r=.66){
 if(x<2||y<2||x>=map.width-2||y>=map.height-2)return false;
 for(const [dx,dy] of [[0,0],[-r,-r],[-r,r],[r,-r],[r,r]]){
  const t=map.tiles[Math.floor(y+dy)*map.width+Math.floor(x+dx)];
  if(!t||unsafe.has(t)||t==='carpet')return false;
 }
 return true;
}
function bucket(index,p){
 const k=key(p.x,p.y);
 if(!index.has(k))index.set(k,[]);
 index.get(k).push(p);
}
function nearby(index,p,r){
 const found=[];
 for(let y=Math.floor((p.y-r)/CELL);y<=Math.floor((p.y+r)/CELL);y++)for(let x=Math.floor((p.x-r)/CELL);x<=Math.floor((p.x+r)/CELL);x++){
  const list=index.get(x+':'+y);
  if(list)found.push(...list);
 }
 return found;
}
function createPlan(map){
 const index=new Map(),anchors=new Map(),occupied=new Set();
 const props=map.props.filter(p=>!p.id&&architecture.has(p.kind)&&!p.sealId);
 for(const p of props)bucket(anchors,p);
 const landmarks=map.props.filter(p=>p.id||p.sealId);
 const protectedPoint=(p)=>landmarks.some(q=>sq(p,q)<(q.kind==='portal'?64:16));
 const add=(x,y,kind,axis,seed=0,allow=false)=>{
  const p={x,y},k=Math.round(x*1.5)+':'+Math.round(y*1.5);
  if(occupied.has(k)||!safe(map,x,y,kind==='camp'?1.1:.72)||!allow&&protectedPoint(p))return;
  // A modest local cluster, not layers of remnants stamped over the same street.
  if(nearby(index,p,2.7).filter(q=>sq(q,p)<2.7**2).length>=2)return;
  // A trace should remain under/near the standing ruin instead of covering
  // another upright object's footing. No extra prop enters MAPS.
  occupied.add(k);bucket(index,{...p,kind,axis,seed});
 };
 const joined=new Set();
 for(const [i,p] of props.entries()){
  if(!safe(map,p.x,p.y,.3)||protectedPoint(p))continue;
  const stone=masonry.has(p.kind),axis=(p.seed??i)%2,seed=Math.floor(hash(p.x,p.y,61)*6);
  const orient=(u,v)=>axis?[v,u]:[u,v];
  const append=(u,v,kind)=>{
   const [dx,dy]=orient(u,v);
   add(p.x+dx,p.y+dy,kind,axis,seed);
  };
  if(stone){
   // Broken foundations stay tightly attached to an existing feature. A ruin
   // may have one worn shoulder or a scattering of rubble, not a new row of
   // identical colonnades or a complete imaginary building outline.
   const side=seed%2?1:-1;
   if(p.kind==='moonFallen'){if(seed%3===0)append(side*1.1,.5,'rubble');}
   else if(p.kind==='moonWall'){append(0,.75,'court');if(seed%2)append(side*1.55,.5,'footing');}
   else {
    append(0,.65,'court');
    append(side*1.65,.15,'footing');
    if(seed%3!==0)append(-side*1.75,.6,'rubble');
    if(seed%3===1)append(side*.85,1.75,'flagstone');
   }
  }else if(worksite.has(p.kind)){
   // Faded ground under a real workshop; not a stamped boardwalk.
   if(seed%3!==1)append(0,.9,'yard');
   if(seed%3===2)append(seed%2?-1.5:1.5,1.3,'planks');
  }
  // Closely neighbouring surviving ruins can share a single worn patch, but
  // do not draw imaginary corridors through clearings, roads or between houses.
  if(!stone||p.kind==='moonFallen')continue;
  const match=nearby(anchors,p,11).filter(q=>q!==p&&masonry.has(q.kind)&&q.kind!=='moonFallen'&&sq(p,q)>=16&&sq(p,q)<=100)
    .sort((a,b)=>sq(p,a)-sq(p,b))[0];
  if(!match)continue;
  const a=p.x+':'+p.y,b=match.x+':'+match.y,pair=a<b?a+'|'+b:b+'|'+a;
  if(joined.has(pair))continue;joined.add(pair);
  const x=(p.x+match.x)*.5,y=(p.y+match.y)*.5;
  if(hash(p.x,p.y,79)>.40)add(x,y,'court',axis,seed);

 }
 return {index,anchors};
}
export function sceneryPlan(map){
 const old=plans.get(map);if(old)return old;
 const result=createPlan(map);plans.set(map,result);return result;
}
const poly=(c,color,points)=>{
 c.fillStyle=color;c.beginPath();c.moveTo(Math.round(points[0][0]),Math.round(points[0][1]));
 for(let i=1;i<points.length;i++)c.lineTo(Math.round(points[i][0]),Math.round(points[i][1]));
 c.closePath();c.fill();
};
const px=(c,color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
const line=(c,color,a,b)=>{
 c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.moveTo(Math.round(a[0])+.5,Math.round(a[1])+.5);c.lineTo(Math.round(b[0])+.5,Math.round(b[1])+.5);c.stroke();
};
function diamond(x,y,r,s){return [[x,y-s],[x+r,y],[x,y+s],[x-r,y]];}
function tile(c,x,y,w,h,pal,n,raised=0){
 const a=diamond(x,y,w,h),b=a.map(([u,v])=>[u,v+raised]);
 if(raised){
  poly(c,pal[0],[a[3],a[2],b[2],b[3]]);poly(c,pal[1],[a[2],a[1],b[1],b[2]]);
 }
 poly(c,pal[0],a);
 const inset=a.map(([u,v])=>[x+(u-x)*.88,y+(v-y)*.80]);
 poly(c,pal[n%2?1:2],inset);
 line(c,pal[2],inset[3],inset[0]);
 if(n%3===0){
  line(c,pal[0],[x-2,y-2],[x+1,y]);line(c,pal[0],[x+1,y],[x+4,y+1]);
 }
}
function texture(c,t,p,x,y,scale,n){
 const pal=p[t];
 for(let i=0;i<9;i++){
  const u=(hash(n+i,3,87)-.5)*scale,v=(hash(n,5+i,92)-.5)*scale*.47;
  px(c,i%3?pal[0]:pal[3],x+u,y+v,hash(i,n,41)>.7?2:1,1);
 }
}
function buildSprite(zone,kind,seed,axis){
 const palette=palettes[zone]??palettes.forest,p=palette.stone,w=palette.wood;
 const image=document.createElement('canvas');image.width=128;image.height=86;
 const c=image.getContext('2d');c.imageSmoothingEnabled=false;c.translate(64,43);
 // Broken edge underlays are not opaque dark discs. Small blocks and dust
 // reveal the real biome surface between them.
 const baseScale=kind==='court'||kind==='yard'||kind==='camp'||kind==='supply'?.8:kind==='footing'?.55:.43;
 c.globalAlpha=kind==='footing'||kind==='rubble'?.14:.20;
 poly(c,palette.dust,[[-27,0],[-12,-12],[3,-11],[25,-3],[20,9],[6,14],[-16,10]].map(([x,y])=>[x*baseScale,y*baseScale]));
 c.globalAlpha=1;
 if(kind==='court'){
  c.globalAlpha=.30;
  for(const [i,[x,y]] of [[-17,-2],[-4,-7],[10,-3],[21,3],[4,6],[-11,4]].entries()){
   const h=seed+i;
   if((h%7)!==0)tile(c,x,y,9+(h%3),4+(h%2),p,h);
  }
  c.globalAlpha=.32;
  for(let i=0;i<5;i++)px(c,palette.moss,-21+i*8,2+(i%2)*5,3,1);
  c.globalAlpha=.28;texture(c,'stone',palette,0,3,38,seed);c.globalAlpha=1;
 }else if(kind==='flagstone'){
  tile(c,-7,-1,9,4,p,seed);tile(c,6,3,7,3,p,seed+2);
  if(seed%2)tile(c,11,-4,5,3,p,seed+4);
  texture(c,'stone',palette,0,2,22,seed);
 }else if(kind==='wallremnant'){
  // Low collapsed blocks, not a tall wall. Two staggered rows, exposed mortar,
  // broad broken capstones, moss and scattered individual chunks.
  const d=axis?-1:1;
  for(let i=0;i<5;i++){
   const x=(i-2)*10*d,y=(i-2)*4;
   if((seed+i)%7===0)continue;
   tile(c,x,y+3,8,4,p,seed+i,3+(i+seed)%3);
   if((i+seed)%4!==0)tile(c,x,y-2,7,4,p,seed+i+2,3+(i+seed)%4);
   line(c,p[3],[x-6,y-3],[x,y-6]);px(c,palette.moss,x-4,y+2,4,2);
   px(c,p[0],x+2,y+2,2,2);
  }
  for(let i=0;i<5;i++){const x=(hash(i,seed,66)-.5)*50,y=7+hash(i,seed,67)*9;tile(c,x,y,4+(i%3),2,p,seed+i,1);}
  texture(c,'stone',palette,0,2,45,seed);
 }else if(kind==='footing'){
  // A broken masonry base, barely standing a few pixels over the walking
  // surface. Angled stones expose the old lime seams and encourage a
  // traversable reading instead of an invisible tall collision plane.
  const d=axis?-1:1;
  for(let i=0;i<3;i++){
   const x=(i-1)*8*d+(hash(i,seed,77)-.5)*3,y=(i-1)*3+(hash(seed,i,26)-.5)*2;
   if((i+seed)%5===0)continue;
   tile(c,x,y,5+i%2,3,p,seed+i,1+(i+seed)%2);
   px(c,palette.moss,x-2,y,2,1);
  }
  if(seed%2)tile(c,7*d,5,3,2,p,seed+4,1);
  texture(c,'stone',palette,0,2,18,seed);
 }else if(kind==='rubble'){
  for(let i=0;i<7;i++){
   const x=(hash(i,seed,16)-.5)*38,y=(hash(seed,i,35)-.5)*15;
   tile(c,x,y,2+Math.floor(hash(i,seed,42)*5),2,p,seed+i,i%3===0?1:0);
  }
 }else if(kind==='planks'||kind==='yard'||kind==='camp'||kind==='supply'){
  const flip=axis?-1:1;
  const rows=kind==='supply'?6:kind==='planks'?3:kind==='yard'?4:4; c.globalAlpha=.56;
  for(let i=0;i<rows;i++){
   const x=(i-(rows-1)/2)*7*flip,y=(i-(rows-1)/2)*3;
   const l=(kind==='supply'?28:kind==='yard'?17:12)+Math.floor(hash(i,seed,52)*5);
   const path=[[x-l*flip,y-7],[x+3*flip,y+1],[x+l*flip,y+7],[x+12*flip,y+2]];
   poly(c,w[0],path);
   poly(c,w[i%3===0?2:1],[[x-l*flip,y-6],[x+3*flip,y],[x+l*flip,y+6],[x+11*flip,y+2]]);
   line(c,w[0],[x-l*flip,y-6],[x+l*flip,y+6]);
   px(c,w[2],x-2*flip,y-1,1,1);
   for(let n=0;n<9;n++){const q=(hash(n,i+seed,82)-.5)*l*1.7;line(c,n%3?w[0]:w[2],[x+q*flip,y+q*.34-2],[x+(q+2+hash(n,seed,11)*5)*flip,y+(q+3)*.34-2]);}
  }
  if(kind==='camp'){
   // Tattered canvas packing groundsheet, split rope and flat broken slats.
   // No dummy barrels/crates/chests (every actual loot object stays distinct).
   poly(c,'#27272a',[[-19,-7],[3,-14],[23,-4],[18,6],[-4,12],[-19,4]]);
   poly(c,palette.cloth,[[-17,-6],[4,-12],[20,-4],[16,3],[-3,10],[-16,3]]);
   line(c,w[3],[-15,-4],[-3,2]);line(c,w[0],[-3,2],[15,-5]);
   c.strokeStyle=w[2];c.lineWidth=1;c.beginPath();c.ellipse(20,7,7,3,.15,.25,Math.PI*1.85);c.stroke();
   line(c,w[2],[20,9],[13,12]);
   for(let i=0;i<4;i++){px(c,w[3],-22+i*3,8+i%2,2,1);px(c,w[0],8+i*2,11-i%2,2,1);}
  }
  if(kind==='supply'){
   poly(c,w[0],[[-33,-14],[-19,-16],[35,10],[23,13]]);poly(c,w[2],[[-33,-15],[-20,-17],[35,8],[23,11]]);
   for(let k=0;k<5;k++){const x=-26+k*11,y=8+(k%3)*3;tile(c,x,y,4,2,p,seed+k,2);}
   for(let k=0;k<5;k++){const x=-31+k*8,y=-10+k*3; for(let n=0;n<5;n++)px(c,n%2?w[0]:w[2],x+n*2,y+n%3,2,1);}
  }
  texture(c,'wood',palette,1,1,32,seed); c.globalAlpha=1;
 }
 return image;
}
function sprite(zone,kind,seed,axis){
 const id=zone+':'+kind+':'+seed+':'+axis;
 let image=sprites.get(id);
 if(!image){image=buildSprite(zone,kind,seed,axis);sprites.set(id,image);}
 return image;
}
function draw(c,map,entry,project,onScreen){
 const p=project(entry.x,entry.y);
 if(!onScreen(p,60,40,40))return;
 const image=sprite(map.zone,entry.kind,entry.seed,entry.axis);
 c.drawImage(image,Math.round(p.x)-64,Math.round(p.y)-43);
}
function containerEntries(map,state){
 // Persist the ground dressing when an actual breakable is smashed. It is
 // scoped by expedition, never adds/changes loot or an authoritative state.
 if(activeRun!==state.runId){runDressing.clear();activeRun=state.runId;}
 let scene=runDressing.get(map.zone);
 if(!scene){scene=new Map();runDressing.set(map.zone,scene);}
 for(const b of state.containers??[]){
  if(b.seal||scene.has(b.id)||!safe(map,b.x,b.y,1.0))continue;
  scene.set(b.id,{x:b.x,y:b.y,kind:b.kind==='chest'&&['temple','salt','ash','cave'].includes(map.zone)?'court':'camp',axis:Math.floor(hash(b.x,b.y,43)*2),seed:Math.floor(hash(b.x,b.y,45)*6)});
 }
 return scene;
}
export function drawSceneryComposition(c,map,state,me,project,onScreen){
 const {index}=sceneryPlan(map);
 c.save();c.imageSmoothingEnabled=false;
 for(const entry of nearby(index,me,56))if(!['wallremnant','rubble','footing'].includes(entry.kind))draw(c,map,entry,project,onScreen);
 const scene=containerEntries(map,state),settled=new Set(),items=[...scene.values()];
 for(const item of items){
  if(sq(item,me)>56*56||settled.has(item))continue;
  // A supply site is a shared, continuous yard, not an individual pedestal.
  // Separate solitary barrels from decoration; retain actual loot visual.
  const neighbors=items.filter(p=>p!==item&&!settled.has(p)&&sq(item,p)<=7.8**2).sort((a,b)=>sq(item,a)-sq(item,b)).slice(0,3);
  if(!neighbors.length)continue;
  const group=[item,...neighbors];for(const p of group)settled.add(p);
  const center={x:group.reduce((n,p)=>n+p.x,0)/group.length,y:group.reduce((n,p)=>n+p.y,0)/group.length};
  const axis=Math.abs(neighbors[0].x-item.x)>Math.abs(neighbors[0].y-item.y)?0:1;
  // One shared surface under a cluster of real loot; no repeated strip
  // from every barrel to the centre, and no false supply objects.
  if(safe(map,center.x,center.y,1.25))draw(c,map,{...center,kind:'yard',axis,seed:item.seed},project,onScreen);

 }
 // An approach is laid into the walkable ground just beyond the existing
 // Obelisk ring. Preserve the active glow, rune, interaction and blessing.
 for(const obelisk of state.progress?.shrines??[]){
  if(obelisk.zone!==map.zone||sq(obelisk,me)>56*56)continue;
  const axis=Math.floor(hash(obelisk.x,obelisk.y,125)*2),sign=hash(obelisk.x,obelisk.y,216)>.5?1:-1;
  for(let i=0;i<3;i++){
   const a=(2.6+i*1.05)*sign,x=obelisk.x+(axis?a:0),y=obelisk.y+(axis?0:a);
   if(safe(map,x,y,.76))draw(c,map,{x,y,kind:'flagstone',axis,seed:(i+3)%6},project,onScreen);
  }
 }
 c.restore();
}


// Low pixel-grid rubble belongs in the normal depth sort, with no faded
// cropped atlas columns, smoothing, rotation or enlarged source silhouettes.
export function collectSceneryRemnants(map,me,project,onScreen,sorted){
 const {index}=sceneryPlan(map);
 for(const entry of nearby(index,me,56)){
  if(!['wallremnant','rubble','footing'].includes(entry.kind))continue;
  const p=project(entry.x,entry.y);if(!onScreen(p,45,28,24))continue;
  sorted.push({sceneryRemnant:entry,p,d:entry.x+entry.y-.04});
 }
}
export function drawSceneryRemnant(c,map,entry,p){
 const fragment=sprite(map.zone,entry.kind,entry.seed,entry.axis);
 c.save();c.imageSmoothingEnabled=false;
 c.drawImage(fragment,Math.round(p.x)-64,Math.round(p.y)-43);c.restore();
}
