import {useMobileBudget} from './mobile-performance.js?build=portfolio-demo-inventory-128';
// Campaign ground hazards. The baked artwork (Tools/RegionHazardHD.mjs)
// is independent of hit testing. Never derive the danger boundary from the
// sprite bounds or quantize the countdown to the sprite's frame rate.
import {densityFor,reducedEffects} from './particle-light.js?build=portfolio-demo-inventory-128';
import {ISO_TILE_X,ISO_TILE_Y} from './isometric-movement.js?build=portfolio-demo-inventory-128';
const W=156,H=132,X=78,Y=90,COLS=22;
const TAU=2*Math.PI,HALF=Math.PI/2;
const styles={'foxglove-spores':[0,'#abef65'],
'grasping-roots':[1,'#f9c066'],
'shattered-runestones':[2,'#eeb0ff'],
'cursed-graves':[3,'#ba84ff'],
'riptide-surges':[4,'#6bebff'],
'sucking-silt':[5,'#e2bc77'],
'rime-vents':[6,'#b7faff'],
'drowned-relics':[7,'#75ffca']};
let tiles;
const compact=useMobileBudget();
export const regionHazardArtReady=typeof Image==='undefined'?Promise.resolve(false):new Promise(resolve=>{
  const img=new Image();
  img.onload=async()=>{
    // Some embedded runtimes decode eagerly and reject a second decode.
    if(img.decode){try{await img.decode()}catch{/* onload and dimensions decide */}}
    if((img.naturalWidth===W*COLS&&img.naturalHeight===H*8)||(compact&&img.naturalWidth===W*COLS/2&&img.naturalHeight===H*4))tiles=img;
    resolve(!!tiles);
  };
  img.onerror=()=>{if(compact&&!img.src.includes('ue-hazard-tiles.png'))img.src=new URL('./ue-hazard-tiles.png',import.meta.url).href;else resolve(false);};
  img.decoding='async';
  img.src=new URL(compact?'./mobile-hazard-tiles.webp':'./ue-hazard-tiles.png',import.meta.url).href;
});

function ring(c,rx,ry,fill,stroke,w,fraction=1){
  c.beginPath();
  c.ellipse(0,0,rx,ry,0,fraction===1?0:-HALF,fraction===1?TAU:TAU*fraction-HALF);
  if(fill){c.fillStyle=fill;c.fill()}
  c.lineWidth=w;c.strokeStyle=stroke;c.stroke();
}
function arrow(c,x,y,angle,color){
  const dx=Math.cos(angle),dy=Math.sin(angle);
  c.beginPath();c.moveTo(x-5*dx+4*dy,y-5*dy-4*dx);
  c.lineTo(x,y);c.lineTo(x-5*dx-4*dy,y-5*dy+4*dx);
  c.lineWidth=3.7;c.strokeStyle='#180914';c.stroke();
  c.lineWidth=1.65;c.strokeStyle=color;c.stroke();
}
// Tide and basalt push along a world-space heading. Silt pulls inward.
function direction(c,h,rx,ry,row,age){
  const pulse=1-(age*2%1)*.14;
  if(row===5){
    for(let j=0;j<4;j++){
      const a=j*HALF+.78,dx=Math.cos(a)*rx,dy=Math.sin(a)*ry;
      arrow(c,dx*pulse,dy*pulse,Math.atan2(-dy,-dx),'#fff8ca');
    }
  }else if(row===4||row===10){
    const a=(h.dir||0)+Math.PI/4,dx=Math.cos(a)*rx,dy=Math.sin(a)*ry;
    const angle=Math.atan2(dy,dx),x=dx*(1.94-pulse),y=dy*(1.94-pulse);
    arrow(c,x,y,angle,'#fff8ca');
    arrow(c,x-6*Math.cos(angle),y-6*Math.sin(angle),angle,'#fff8ca');
  }
}
function motes(c,row,color,seed,rx,ry,t,count,strength){
  if(!count)return;
  const fall=row===8,orbit=row===2||row===5||row===7;
  const opacity=c.globalAlpha;
  c.fillStyle=color;
  for(let i=0;i<count;i++){
    const phase=t*(fall?1.8:.7)+seed+i*.3967;
    const f=phase-Math.floor(phase);
    const a=seed+i*2.4+(orbit?f*TAU:0),r=.44+(i*.1157)%.52;
    const ht=ry*strength*(fall?2.15:orbit?.55:1.4);
    const x=Math.round(rx*r*Math.cos(a)+(fall?f*-12:Math.sin(t*3+i)*3));
    const y=Math.round(ry*r*Math.sin(a)-(fall?1-f:f)*ht);
    c.globalAlpha=opacity*Math.sin(f*Math.PI);
    c.fillRect(x,y,i%3?1:2,fall?4:2);
    if(i%4===0&&f>.35&&f<.68)c.fillRect(x-1,y+1,4,1);
  }
  c.globalAlpha=opacity;
}
export function drawRegionHazards(c,state,visualTime,screen,onScreen,fxDensity=1){
  const sites=state.regionHazards;
  if(!sites?.length)return;
  const density=densityFor(fxDensity),still=reducedEffects();
  for(const h of sites){
    if(h.zone!==state.zone||!Object.prototype.hasOwnProperty.call(styles,h.kind)||!(h.r>0))continue;
    const p=screen(h.x,h.y);
    const rx=ISO_TILE_X*Math.SQRT2*h.r,ry=ISO_TILE_Y*Math.SQRT2*h.r;
    if(!onScreen(p,rx*1.25+7,rx*1.75+6,ry*1.25+7))continue;
    const [row,color]=styles[h.kind];
    const now=visualTime,elapsed=now-h.start,age=now-h.hit;
    const live=h.hit>0&&elapsed>=0&&now<h.end,warning=live&&age<0,active=live&&!warning;
    const fade=h.end>0&&now>=h.end&&now<h.end+.42;
    const fraction=warning?Math.min(1,elapsed/Math.max(.001,h.hit-h.start)):1;
    const seed=h.x*.51+h.y*.67;
    const frame=warning?1+Math.min(4,Math.floor(5*fraction)):
      active?still?9:6+Math.floor(age*11/Math.min(.84,h.end-h.hit))%11:
      fade?17+Math.min(4,Math.floor(5*(now-h.end)/.42)):0;
    c.save();
    c.translate(p.x,p.y);c.lineJoin='round';c.lineCap='round';
    if(live){
      ring(c,rx,ry,active?'#ff321a4a':'#fa302b37','#170b19ed',4);
      ring(c,rx,ry,null,active?'#ff6537':'#ef4143',2.1);
      // A gold sweep marks the safe reaction time left before the pulse.
      if(warning)ring(c,rx,ry,null,'#fff0b6',1.6,fraction);
      else ring(c,rx-2,ry-2,null,'#ffd393c9',.9);
    }
    if(tiles){
      const scale=rx/68;
      c.imageSmoothingEnabled=false;
      if(!live&&!fade)c.globalAlpha*=.88;
      const u=tiles.naturalWidth/(W*COLS);
      c.drawImage(tiles,frame*W*u,row*H*u,W*u,H*u,-X*scale,-Y*scale,W*scale,H*scale);
    }else if(!live){
      // Keep a visible ground marker if the texture is still decoding.
      ring(c,rx*.52,ry*.52,color+'39',color,1);
    }
    if(live){
      direction(c,h,rx,ry,row,still?0:elapsed);
      if(active&&!still&&age<.19){
        const k=.25+age*3.8;
        ring(c,rx*k,ry*k,null,color,1.6);
      }
    }
    if(!still)motes(c,row,color,seed,rx,ry,now,
      Math.ceil(density*(active?15:warning?8:2)),live?.55+fraction*.45:.48);
    c.restore();
  }
}
