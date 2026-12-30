import {drawFloorAttack} from './arena-art.js?build=portfolio-demo-inventory-128';
import {ISO_TILE_X,ISO_TILE_Y} from './isometric-movement.js?build=portfolio-demo-inventory-128';

// Gameplay, guest movement and the projected warning layer share these bounds.
export const entranceSeconds=3.2;
export const arenaRadius=zone=>zone==='temple'?23:20;
export const insideArena=(area,hero,margin=.3)=>area.zone===hero.zone&&
  (hero.x-area.x)**2+(hero.y-area.y)**2<=(area.r-margin)**2;

// Each cast locks its floor pattern at windup. Only the pattern parameters
// travel over the network. Safe shapes are identical on host and clients.
const shapes={
  temple:{nova:0,roots:1,slam:2,rush:3,summon:4,cross:3,fissure:0,ring:2,riftRush:1,
    spiral:2,starfall:1,collapse:3,darkRush:0},
  salt:{net:3,harpoon:0,pearls:1,undertow:2,brood:4,breaker:0,maelstrom:3},
  ash:{censer:3,hammer:0,brand:1,crucible:2,summon:4,forge:0,supernova:3}
};
const captions=[
  ['Briar furrows','Reef channels','Forge rails'],
  ['Seed circles','Air pockets','Quench pools'],
  ['Heartwood rings','Ebb tide','Crucible rings'],
  ['Thorn crown','Salt star','Furnace wheel'],
  ['Twisted boughs','Riptide','Broken anvil']
];
export function floorPattern(boss){
  const type=shapes[boss.zone]?.[boss.cast.mode]??boss.pattern%5;
  const phase=boss.phase;
  return {type,phase,angle:boss.castDir+boss.pattern*.67+phase*.31};
}
export const floorName=(field,zone)=>captions[field.type][zone==='temple'?0:zone==='salt'?1:2];
const tau=Math.PI*2;
const cached=new WeakMap();
function geometry(field){
  if(cached.has(field))return cached.get(field);
  const {type,phase,angle}=field;
  const result={c:Math.cos(angle),s:Math.sin(angle),discs:[],rings:[],polys:[]};
  const half=2.25-(phase-1)*.32;
  if(type===0||type===4){
    // Straight lanes and a zigzag cut by the summoned pack.
    const peak=type===4?1.7:0;
    for(let k=-3;k<=3;k++){
      const bottom=[],top=[];
      for(let i=-6;i<=6;i++){
        const y=k*8.5+(i%2===0?peak:-peak)+(phase===2?1.3:0);
        top.push([i*5,y-half]);bottom.push([i*5,y+half]);
      }
      result.polys.push(top.concat(bottom.reverse()));
    }
  }else if(type===1){
    for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++){
      const x=col*9+(row%2)*4.5,y=row*7.8;
      if(x*x+y*y<26*26)result.discs.push([x,y,3.15-(phase-1)*.34]);
    }
  }else if(type===2){
    for(const radius of [3,11.5,20])result.rings.push([radius-half,radius+half]);
  }else{
    const n=7+phase,spread=tau/n*(.245-.027*(phase-1));
    for(let i=0;i<n;i++){
      const a=i*tau/n;
      result.polys.push([[0,0],[30*Math.cos(a-spread),30*Math.sin(a-spread)],[30*Math.cos(a+spread),30*Math.sin(a+spread)]]);
    }
  }
  cached.set(field,result);
  return result;
}
function contains(poly,x,y){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [ax,ay]=poly[i],[bx,by]=poly[j];
    if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
  }
  return inside;
}
export function floorSafe(field,area,p){
  if(!insideArena(area,p,0))return false;
  const {c,s,discs,rings,polys}=geometry(field);
  const dx=p.x-area.x,dy=p.y-area.y,x=dx*c+dy*s,y=dy*c-dx*s;
  const d=x*x+y*y;
  return discs.some(([a,b,r])=>(x-a)**2+(y-b)**2<=r*r)||
    rings.some(([a,b])=>d>=a*a&&d<=b*b)||polys.some(poly=>contains(poly,x,y));
}

// Stable jittered eruption points in projected space. Guest snapshots supply
// fresh objects, so reuse the pattern by its values rather than its identity.
let lastField,points;
function attackPoints(area,field){
  const key=[area.r,field.angle,field.phase,field.type].join('/');
  if(lastField===key)return points;
  lastField=key;points=[];
  const rows=Math.ceil(area.r*ISO_TILE_Y*Math.SQRT2/26);
  const cols=Math.ceil(area.r*ISO_TILE_X*Math.SQRT2/39);
  for(let i=-rows;i<=rows;i++)for(let j=-cols;j<=cols;j++){
    const hash=Math.imul(i*100+j,0x45d9f3b);
    const seed=(hash^(hash>>>16))>>>0;
    const x=j*39+(i%2)*19+seed%19-9,y=i*26+(seed>>>5)%15-7;
    const dx=.5*(x/ISO_TILE_X+y/ISO_TILE_Y),dy=.5*(y/ISO_TILE_Y-x/ISO_TILE_X);
    if(dx*dx+dy*dy>area.r*area.r||floorSafe(field,area,{zone:area.zone,x:area.x+dx,y:area.y+dy}))continue;
    points.push({x,y,seed,delay:Math.hypot(dx,dy)/area.r*.065+seed%37*.001});
  }
  return points;
}

// The three phases share the same unrotated paths across snapshots. The
// rotation is applied by the canvas transform, exactly as in floorSafe.
const pathCache=new Map();
function warningPaths(field,radius){
  const key=radius*100+field.phase*5+field.type;
  if(pathCache.has(key))return pathCache.get(key);
  const {discs,rings,polys}=geometry(field),safe=new Path2D(),bounds=new Path2D();
  bounds.arc(0,0,radius,0,tau);
  for(const [x,y,r] of discs){safe.moveTo(x+r,y);safe.arc(x,y,r,0,tau);}
  for(const [a,b] of rings)for(const r of [a,b]){safe.moveTo(r,0);safe.arc(0,0,r,0,tau);}
  for(const poly of polys){
    safe.moveTo(...poly[0]);
    for(let i=1;i<poly.length;i++)safe.lineTo(...poly[i]);
    safe.closePath();
  }
  const danger=new Path2D(bounds);danger.addPath(safe);
  const entry={safe,bounds,danger};
  pathCache.set(key,entry);
  return entry;
}

let attackLayer,mask;
function layer(w,h){
  if(!attackLayer){
    attackLayer=document.createElement('canvas').getContext('2d');
  }
  const c=attackLayer;
  if(c.canvas.width!==w||c.canvas.height!==h){
    c.canvas.width=w;c.canvas.height=h;c.imageSmoothingEnabled=false;
  }else c.clearRect(0,0,w,h);
  return c;
}

export function drawFloorWarning(ctx,area,boss,time,screen,density=1){
  const field=boss?.cast?.field??boss?.floorImpact?.field;
  if(!area||!field)return;
  // A client may interpolate up to the hit, but only the host can release it.
  const casting=!!boss.castUntil,hit=boss.castUntil||boss.floorImpact?.at||boss.attackAt;
  if(!hit||(!casting&&(time>=hit+.78||time<hit)))return;
  const age=casting?-1:time-hit;
  const progress=casting?Math.max(0,Math.min(1,(time-boss.castStart)/(hit-boss.castStart))):1;
  const fade=casting?1:Math.min(1,(.78-age)/.42);
  const {safe,bounds,danger}=warningPaths(field,area.r);
  const o=screen(area.x,area.y),u=screen(area.x+1,area.y),v=screen(area.x,area.y+1);
  const fx=layer(ctx.canvas.width,ctx.canvas.height);
  const a=u.x-o.x,b=u.y-o.y,c=v.x-o.x,d=v.y-o.y;
  // Rasterize the danger cutout once per cast. Camera movement translates
  // the native-resolution mask, keeping it aligned to the same pixel grid
  // as the sprites and the terrain.
  if(!mask||mask.angle!==field.angle||mask.path!==danger){
    const image=mask?.image??document.createElement('canvas');
    const w=Math.ceil(area.r*Math.hypot(a,c))*2+4,h=Math.ceil(area.r*Math.hypot(b,d))*2+4;
    if(image.width!==w||image.height!==h){image.width=w;image.height=h;}
    const cut=image.getContext('2d');
    cut.clearRect(0,0,w,h);cut.save();
    cut.transform(a,b,c,d,image.width/2,image.height/2);cut.rotate(field.angle);
    cut.clip(bounds);cut.fill(danger,'evenodd');cut.restore();
    mask={angle:field.angle,path:danger,image};
  }
  // Match the main canvas backing scale so danger, safe outline and
  // telegraph texture all translate by the same physical pixel.
  const scale=ctx.getTransform().a;
  fx.save();
  fx.scale(scale,scale);
  fx.globalAlpha=fade*(casting?.38+.11*progress:.32+.18*Math.max(0,1-age*6));
  fx.fillStyle=casting?'#aa3e49':age<.12?'#bf684b':'#9f3a45';
  fx.fillRect(0,0,fx.canvas.width,fx.canvas.height);
  fx.save();
  fx.transform(a,b,c,d,o.x,o.y);fx.rotate(field.angle);
  fx.lineJoin='round';
  fx.strokeStyle='#b05143';fx.globalAlpha=.30*fade;
  fx.lineWidth=casting?.55+progress*.85:1.2;fx.stroke(safe);
  fx.strokeStyle='#d99369';fx.globalAlpha=fade*.45;
  fx.lineWidth=.43;fx.stroke(safe);
  fx.restore();
  drawFloorAttack(fx,area.zone,field.type,o,attackPoints(area,field),time,progress,age,fade*.64,density);
  fx.globalAlpha=1;
  fx.globalCompositeOperation='destination-in';
  fx.drawImage(mask.image,o.x-mask.image.width/2,o.y-mask.image.height/2);
  fx.restore();
  ctx.save();
  ctx.drawImage(fx.canvas,0,0,fx.canvas.width/scale,fx.canvas.height/scale);
  ctx.transform(a,b,c,d,o.x,o.y);ctx.rotate(field.angle);
  ctx.clip(bounds);
  ctx.fillStyle='#409e86';ctx.globalAlpha=fade*(casting?.33+.08*progress:.15);ctx.fill(safe,'evenodd');
  ctx.globalAlpha=fade;ctx.lineJoin='round';
  ctx.lineWidth=.265;ctx.strokeStyle='#321e28db';ctx.stroke(safe);
  // Keep jade entirely inside the playable shape. At the center of a
  // radial cast, a centered outline can color the adjacent danger wedge.
  ctx.clip(safe,'evenodd');
  ctx.lineWidth=.20;ctx.strokeStyle='#75c4ac';ctx.stroke(safe);
  if(casting){
    ctx.lineWidth=.20;ctx.strokeStyle='#acd3b8';ctx.lineCap='round';ctx.setLineDash([.38,1.45]);
    ctx.stroke(safe);
  }
  ctx.restore();
}
