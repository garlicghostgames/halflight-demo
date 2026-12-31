import {isIndoorDoor,drawInteriorDoor} from './interior-door-art.js?build=portfolio-demo-moonlit-133';
import {drawSceneryComposition,collectSceneryRemnants,drawSceneryRemnant} from './scenery-composition.js?build=portfolio-demo-moonlit-133';
import {hostileDamageProfile,typeLabel} from './damage-types.js?build=portfolio-demo-moonlit-133';
import {enemyTierDefinition} from './enemy-tiers.js?build=portfolio-demo-moonlit-133';
import {useMobileBudget,surfaceScale,groupTerrainSamples,mobileGraphics,mobileRenderScale,mobileQualityRevision} from './mobile-performance.js?build=portfolio-demo-moonlit-133';
import {statusReady,drawAfflictions} from './status-art.js?build=portfolio-demo-moonlit-133';
import {drawRegionHazards,regionHazardArtReady} from './hazard-art.js?build=portfolio-demo-moonlit-133';
import {graveReady,layHollowrest,drawGraveSprite} from './graveyard-art.js?build=portfolio-demo-moonlit-133';
import {drawRegionTell,drawRegionShot,drawRegionImpact} from './region-enemies.js?build=portfolio-demo-moonlit-133';
import {civilian,townReady} from './civilians.js?build=portfolio-demo-moonlit-133';
import {drawBreakable,drawFragment} from './breakable-art.js?build=portfolio-demo-moonlit-133';
import {drawGreatBrazier,prepareGreatBrazier} from './great-brazier.js?build=portfolio-demo-moonlit-133';
import {drawShrineGround,drawShrine,prepareShrine,obeliskTitle,obeliskReach,blessingReceipts,cleansingClock} from './shrine-art.js?build=portfolio-demo-moonlit-133';
import {drawSetTechnique} from './set-technique-fx.js?build=portfolio-demo-moonlit-133';
import {armorGlow} from './particle-light.js?build=portfolio-demo-moonlit-133';
import {ISO_TILE_X as TX,ISO_TILE_Y as TY} from './isometric-movement.js?build=portfolio-demo-moonlit-133';
import {cameraScale,cameraZoomRevision} from './camera.js?build=portfolio-demo-moonlit-133';
import {drawEncounterRings,drawPairLinks,pinnedObjective,mapHitList} from './poi-markers.js?build=portfolio-demo-moonlit-133';
import {sealMapStatus,sealMapRadius,drawSealMapMarker,chooseMapCountPosition} from './map-seal-marker.js?build=portfolio-demo-moonlit-133';
import {objectiveTargets,placeObjectiveMarkers,drawObjectiveMarkers} from './objective-markers.js?build=portfolio-demo-moonlit-133';
import {blendNetworkPosition} from './network-interpolation.js?build=portfolio-demo-moonlit-133';
import {GuestMotion} from './guest-motion.js?build=portfolio-demo-moonlit-133';
import {RemotePlayout} from './remote-playout.js?build=portfolio-demo-moonlit-133';
import {combatTime} from './combat-timeline.js?build=portfolio-demo-moonlit-133';
import {drawAbilityActor,drawAbilityEffect,drawAbilityProjectile,drawCurseMark} from './ability-fx.js?build=portfolio-demo-moonlit-133';
import {summonProgress,summonReveal,summonGround} from './summon-fx.js?build=portfolio-demo-moonlit-133';
import {drawArenaBorder,drawArenaArrival,prewarmArena} from './arena-art.js?build=portfolio-demo-moonlit-133';
import {ashKeyForged} from './demo-absent.js';
import {ashGround,ashTile,ashMotion,ashProp,ashWeather,ashColors} from './demo-absent.js';
import {ASH_HEIGHTS,ashCreature,ashArtReady} from './demo-absent.js';
import {drawAshCast,ashMissile,ashImpact,ashHazard} from './demo-absent.js';
import {coastGround,coastTile,coastMotion,coastProp,coastWeather,coastColors,prepareCoastProp,coastLandmark,coastSceneArtReady} from './coast-art.js?build=portfolio-demo-moonlit-133';
import {COAST_HEIGHTS,coastCreature,coastArtReady} from './coast-creatures.js?build=portfolio-demo-moonlit-133';
import {impactCircle} from './warning-ink.js?build=portfolio-demo-moonlit-133';
import {drawCoastCast,coastMissile,coastImpact,coastHazard} from './coast-warnings.js?build=portfolio-demo-moonlit-133';
import {layCrossing,prepareCrossing,drawCrossingPost} from './temple-crossings.js?build=portfolio-demo-moonlit-133';
import {drawBossChest} from './boss-chest-art.js?build=portfolio-demo-moonlit-133';
import {drawTemple,templeSurround,templeDecorClear,elevations,templeGate,templeOpen,drawReturnPortal,drawArrival} from './temple-gates.js?build=portfolio-demo-moonlit-133';
import {caveVortex} from './portal-fx.js?build=portfolio-demo-moonlit-133';
import { heroFX, impactFX, relicFX, rollFX, motionFX, projectileFX, supportFX, chargeTip } from './combat-fx.js?build=portfolio-demo-moonlit-133';
import { drawFoe, enemyFX, missile, recoveryArc } from './enemy-fx.js?build=portfolio-demo-moonlit-133';
import { drawCast,forestMissile,summonMarks,rootTell } from './morcant.js?build=portfolio-demo-moonlit-133';
import {drawFloorWarning} from './arena.js?build=portfolio-demo-moonlit-133';
import { CLASSES, ENEMIES, MAPS, REGIONS, RARITIES, RUNE_ORDER, GATES, templeGateClosed, MORCANT_GATE_Y, morcantArenaGate, clamp, seeded, distance } from './world.js?build=portfolio-demo-moonlit-133';

import { rangerVolley,skillCardBonus } from './upgrades.js?build=portfolio-demo-moonlit-133';
import { WEAPONS, DEFAULT_WEAPONS } from './weapons.js?build=portfolio-demo-moonlit-133';
import { isRuin, ruinSprite, ruinShadow, groundedStone, environmentFire, environmentBrazier } from './ruin-art.js?build=portfolio-demo-moonlit-133';
import { renderHeroFrame, FRAME_DURATIONS } from './hero-frames.js?build=portfolio-demo-moonlit-133';
import { HERO_FRAME_ASSETS } from './hero-frame-assets.js?build=portfolio-demo-moonlit-133';
import { nocturneProp, nocturneTile, moonlight } from './nocturne.js?build=portfolio-demo-moonlit-133';
import {drawHollowwoodProp,drawHollowwoodTileDetail,usesHollowwoodProp,hollowwoodArtReady} from './hollowwood-art.js?build=portfolio-demo-moonlit-133';
import {drawVault,gearReady} from './ue-gear.js?build=portfolio-demo-moonlit-133';
import { drawDrop } from './item-art.js?build=portfolio-demo-moonlit-133';
import { scatter, basalt, masonryIvy, ART_STYLES, validStyle, hash, terrainColor, moonLight, weathering, runner } from './terrain.js?build=portfolio-demo-moonlit-133';
const style=validStyle(new URL(location.href).searchParams.get('art')||'moonlit');
const palette=ART_STYLES[style];
const mobileBudget=useMobileBudget();
const fastMobileArt=()=>mobileBudget&&mobileGraphics()!=='balanced';
// Tile dimensions are shared with authoritative screen-space movement.
export {CAMERA_ZOOM} from './camera.js?build=portfolio-demo-moonlit-133';
const CHUNK=8;
const heroIndex=Object.keys(CLASSES);
const tileSprites=new Map();
// Chunk surfaces own the finished ground. Reuse one temporary tile instead
// of retaining a canvas, texture, and drawing context per map square.
const groundTiles=new Map(),scratchTile=document.createElement('canvas');
scratchTile.width=36;scratchTile.height=20;
const scratchContext=scratchTile.getContext('2d',{willReadFrequently:true});
const scratchPixels=scratchContext.createImageData(36,20);
const samples=[];
for(let y=0;y<19;y++)for(let x=0;x<36;x++){
  const a=(x+.5-18)/TX,b=(y+.5-9)/TY,u=(a+b+1)/2,v=(b-a+1)/2;
  if(u>=-.02&&u<=1.02&&v>=-.02&&v<=1.02)samples.push({u:clamp(u,0,1),v:clamp(v,0,1),q:(y*36+x)*4});
}
const coarseSamples=groupTerrainSamples(samples);
let moonPixels=null, moonTextureW=0,moonTextureH=0;

const atlasSurfaces=new WeakMap();
function cleanAtlas(image,kind){
  const surface=document.createElement('canvas');surface.width=image.naturalWidth;surface.height=image.naturalHeight;
  const cc=surface.getContext('2d',{willReadFrequently:true});cc.drawImage(image,0,0);
  const img=cc.getImageData(0,0,surface.width,surface.height),data=img.data,source=data.slice(),w=surface.width,h=surface.height;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const at=(y*w+x)*4;if(source[at+3]<235)continue;
    let weight=2,sum=[source[at]*2,source[at+1]*2,source[at+2]*2];
    for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
      const q=((y+dy)*w+x+dx)*4;if(source[q+3]<235)continue;
      const d=Math.abs(source[q]-source[at])+Math.abs(source[q+1]-source[at+1])+Math.abs(source[q+2]-source[at+2]);
      if(d>110)continue;
      weight++;for(let k=0;k<3;k++)sum[k]+=source[q+k];
    }
    for(let k=0;k<3;k++){
      let v=sum[k]/weight;
      // Dampen foliage saturation and match the selected environment hue.
      if(kind==='prop'){
        const t=style==='moonlit'?[.84,1.02,1.18]:style==='gilded'?[1.12,.91,.73]:[.94,.97,.93];
        v=v*t[k];
      }
      data[at+k]=Math.round(v/4)*4;
    }
  }
  cc.putImageData(img,0,0);atlasSurfaces.set(image,surface);
}
function loadArt(name,loaded){
  const image=new Image();
  const ready=new Promise(resolve=>{
    image.onload=()=>{
      // Palette processing is optional when canvas readback is restricted.
      try{loaded?.(image)}catch(error){console.warn('Using original artwork for '+name,error)}
      finally{resolve()}
    };
    image.onerror=()=>resolve();
  });
  image.src=(name.startsWith('ue-heroes-')?'./':'./art/')+name+(name.endsWith('.webp')?'':name.startsWith('ue-heroes-')?'.webp':'.png');
  return {image,ready};
}

const heroFrameAtlases=Object.fromEntries(Object.keys(HERO_FRAME_ASSETS).map(id=>[id,loadArt('ue-heroes-'+id)]));
// Native sheets are optional. On a failed decode restore the original web
// animation sheets for that class rather than a motionless placeholder.
for(const [id,atlas] of Object.entries(heroFrameAtlases)){
  atlas.ready=atlas.ready.then(async()=>{
    if(atlas.image.naturalWidth)return;
    const keys=id==='beast'?HERO_FRAME_ASSETS.druid?.sheets:HERO_FRAME_ASSETS[id]?.sheets;
    for(const key of keys??[]){if(!heroFrameAtlases[key])heroFrameAtlases[key]=loadArt(key);}
    await Promise.all((keys??[]).map(key=>heroFrameAtlases[key].ready));
  });
}

const heroAtlas=loadArt('heroes');
const propAtlas=loadArt('forest-props',image=>cleanAtlas(image,'prop'));
const enemyAtlas=loadArt('monsters',image=>cleanAtlas(image,'enemy'));
const enemyKinds=['wolf','husk','wisp','bat','spider','knight','brute','boss'];
import {drawRegionalEnemy,regionHeights} from './ue-enemy.js?build=portfolio-demo-moonlit-133';
const enemyHeights={...regionHeights,...ASH_HEIGHTS,...COAST_HEIGHTS,wolf:35,husk:48,wisp:28,bat:30,spider:37,knight:52,brute:66,boss:108};

const moonAtlas=loadArt('moonlit-props'),rootWall=loadArt('morcant-roots');
const spoils=loadArt('nocturne-loot'),market=loadArt('loot-market');
const lootSheets={market,arsenal:loadArt('loot-arsenal'),regalia:loadArt('loot-regalia'),'regalia-rare':loadArt('loot-regalia-rare'),'shop-detailed':loadArt('loot-shop-detailed'),gear:loadArt('loot-gear'),weapons:loadArt('loot-weapons'),relics:loadArt('loot-relics')};
const strikes=[loadArt('strike-beasts'),loadArt('strike-horrors')];
const nature=loadArt('nocturne-nature'),creatures=loadArt('nocturne-enemies');
const moonMaterials=loadArt('moonlit-materials.webp',image=>{
  const source=document.createElement('canvas');source.width=image.naturalWidth;source.height=image.naturalHeight;
  const c=source.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);
  moonTextureW=source.width;moonTextureH=source.height;moonPixels=c.getImageData(0,0,source.width,source.height).data;
  groundTiles.clear();
});
import {ward as wardHD,camp as campHD,relicReady,vesselHD} from './ue-relic.js?build=portfolio-demo-moonlit-133';
export const artReady=Promise.all([hollowwoodArtReady,coastSceneArtReady,statusReady,graveReady,regionHazardArtReady,relicReady,elevations,ashArtReady,coastArtReady,rootWall.ready,market.ready,townReady,gearReady,...Object.values(lootSheets).map(s=>s.ready),spoils.ready,...strikes.map(s=>s.ready),...Object.values(heroFrameAtlases).map(a=>a.ready),heroAtlas.ready,propAtlas.ready,enemyAtlas.ready,moonAtlas.ready,moonMaterials.ready,nature.ready,creatures.ready]);
const floorColors={
  grass:['#23342d','#293b32','#394c38','#45583b'],
  moss:['#293e33','#314638','#47583e','#54664a'],
  road:['#494637','#55503c','#625c45','#777052'],
  water:['#142e34','#193a42','#26505a','#426a70'],
  bridge:['#514332','#65523c','#82654b','#a17b55'],
  slate:['#39403c','#444b44','#505751','#636a55'],
  cliff:['#22292c','#303638','#3f4946','#556154'],
  cave:['#242330','#2e2c39','#3a3748','#514358'],
  caveVein:['#2a2637','#342e43','#483850','#68516d'],
  brick:['#34333d','#3c3b46','#4a4954','#646472'],
  brickLight:['#3d3c47','#454450','#555563','#73717c'],
  carpet:['#482e3c','#533343','#623f50','#7a4d58'],
  gate:['#484444','#514b49','#675b51','#847260'],
  wall:['#3a3b43','#45464e','#555762','#777780'],
};
// Reusable tiny hand-colored terrain tiles. Preserve the diamond art mask and
// every semantic floor material; no world-space noise or per-tile ImageData.
const fastPalettes={
 sand:['#554e46','#6f6753','#877a5c','#9e9174'],shale:['#364248','#45575b','#53676b','#71888a'],
 boardwalk:['#51483c','#655845','#796b51','#938264'],saltstone:['#394a55','#4b6068','#687a80','#829399'],saltinlay:['#435665','#607885','#8da7aa','#b3c7bd'],saltgate:['#47545d','#657983','#9da8a5','#bac1b9'],
 lava:['#a82829','#d13d21','#f57c29','#ffc044'],ashpath:['#62413d','#795149','#945f50','#b37656'],
 scoria:['#4b2931','#603440','#784052','#9a5256'],escarpment:['#392330','#543343','#694253','#985b5f'],
 ashbridge:['#3c3039','#56404a','#82635d','#be8c58'],drystone:['#44313c','#5c434d','#795c62','#988078'],ironfloor:['#372d38','#51414e','#75606a','#96838d'],ashgate:['#50343e','#76505a','#9d706b','#c59981'],
 basalt:['#332631','#483541','#65515a','#87737c'],ash:['#402b36','#543746','#714951','#8a5b5c']
};
const fastTiles=new Map();
// Mobile terrain is baked once, so recognizable material silhouettes are
// inexpensive even on the lowest resolution. Water uses long horizontal
// reflections; vegetation uses upright blades, rather than shared noise.
const mobileTerrainColors={
 grass:['#284032','#354d34','#496444','#678454','#829d66'],
 moss:['#314436','#40593b','#566e46','#738b57','#8ca268']
};
const readableMobileMaterial=name=>name==='grass'||name==='moss'||name==='water';
function mobileShoreMask(map,x,y){
 let mask=0;
 for(const [i,[dx,dy]] of [[-1,0],[1,0],[0,-1],[0,1]].entries()){
  const a=x+dx,b=y+dy;
  if(a<0||b<0||a>=map.width||b>=map.height)continue;
  const next=map.tiles[b*map.width+a];
  if(next&&next!=='water'&&next!=='void'&&next!=='wall'&&next!=='bridge'&&next!=='boardwalk')mask|=1<<i;
 }
 return mask;
}
// Wet banks follow real adjacent water, not the tile grid. Bridge and
// boardwalk cells are deliberately excluded so safe crossings stay clear.
const bankLandTypes=new Set(['grass','moss','road','sand','shale','saltstone','slate']);
function mobileLandWaterMask(map,x,y,name){
 if(!bankLandTypes.has(name))return 0;
 let mask=0;
 for(const [i,[dx,dy]] of [[-1,0],[1,0],[0,-1],[0,1]].entries()){
  const a=x+dx,b=y+dy;
  if(a>=0&&b>=0&&a<map.width&&b<map.height&&map.tiles[b*map.width+a]==='water')mask|=1<<i;
 }
 return mask;
}
function waterEdgeDistance(mask,u,v){
 return Math.min(mask&1?u:2,mask&2?1-u:2,mask&4?v:2,mask&8?1-v:2);
}
const bankSmooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function mixBankColor(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*t));}
function mobileWetBank(color,name,mask,u,v,q){
 const edge=waterEdgeDistance(mask,u,v);
 if(edge>=.32)return color;
 const damp=1-bankSmooth(edge/.32);
 const stain=name==='sand'?[83,76,62]:name==='shale'||name==='saltstone'||name==='slate'?[35,54,57]:[62,48,34];
 const shadow=name==='sand'?[53,61,57]:[32,41,33];
 const wet=mixBankColor(color,stain,damp*.82);
 return mixBankColor(wet,shadow,(1-bankSmooth(edge/.09))*.65);
}
// A broad, world-space field of irregular depth and reflection patches.
// Its period (4096 x 2048 world pixels) exceeds the phone/tablet viewport;
// no per-tile wave stamp, no per-frame generation, and no sharp stripes.
// Lazily fill only the visible field cells, then cache the final terrain chunks.
let mobileWaterField,mobileWaterScratch,mobileWaterPixels;
function waterNoise(x,y,sx,sy,salt){
 const a=x/sx,b=y/sy,i=Math.floor(a),j=Math.floor(b);
 const u=a-i,v=b-j,ux=u*u*(3-2*u),vy=v*v*(3-2*v);
 const mx=512/sx-1,my=512/sy-1;
 const n00=hash(i&mx,j&my,salt),n10=hash((i+1)&mx,j&my,salt);
 const n01=hash(i&mx,(j+1)&my,salt),n11=hash((i+1)&mx,(j+1)&my,salt);
 return (n00+(n10-n00)*ux)*(1-vy)+(n01+(n11-n01)*ux)*vy;
}
function waterFieldCell(x,y){
 x&=511;y&=511; const k=y*512+x;
 let stored=mobileWaterField[k];
 if(!stored){
  const depth=waterNoise(x,y,32,32,117);
  const drift=waterNoise(x,y,32,16,219);
  const flow=waterNoise(x,y+(drift-.5)*6,16,4,327);
  const fleck=waterNoise(x,y+(drift-.5)*3,8,2,409);
  const value=.43*depth+.44*flow+.13*fleck;
  stored=1+Math.round(value*253);mobileWaterField[k]=stored;
 }
 return (stored-1)/253;
}
function sampleMobileWater(x,y){
 const fx=x/8,fy=y/4,ix=Math.floor(fx),iy=Math.floor(fy),u=fx-ix,v=fy-iy;
 const a=waterFieldCell(ix,iy),b=waterFieldCell(ix+1,iy);
 const c=waterFieldCell(ix,iy+1),d=waterFieldCell(ix+1,iy+1);
 return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;
}
function mobileWaterTile(map,col,row){
 if(!mobileWaterField){
  mobileWaterField=new Uint8Array(512*512);
  mobileWaterScratch=document.createElement('canvas');mobileWaterScratch.width=36;mobileWaterScratch.height=20;
  mobileWaterPixels=mobileWaterScratch.getContext('2d').createImageData(36,20);
 }
 const sea=map.zone==='coast'||map.zone==='salt',shore=mobileShoreMask(map,col,row);
 const base=sea?[36,72,89]:[32,61,80],light=sea?[59,104,121]:[55,93,110];
 const x0=(col-row)*TX-18+(sea?1379:0),y0=(col+row+1)*TY-9+(sea?719:0);
 const buf=mobileWaterPixels.data;
 for(const {u,v,q,texels} of coarseSamples){
  const X=(q/4)%36,Y=Math.floor(q/4/36);
  let f=clamp((sampleMobileWater(x0+X,y0+Y)-.5)*1.55+.5,0,1);
  // Underwater bank shadow and a broad, muted shallows transition only
  // where actual terrain borders the water; no artificial tile borders.
  const edge=waterEdgeDistance(shore,u,v);
  let rgb=[Math.round(base[0]+(light[0]-base[0])*f),Math.round(base[1]+(light[1]-base[1])*f),Math.round(base[2]+(light[2]-base[2])*f)];
  if(edge<.58){
   // A dark contact shadow, shallow submerged bank and irregular, muted
   // surf line. Woodland has green/silt shallows; coast has sea-foam.
   const waviness=(sampleMobileWater(x0+X+31,y0+Y-17)-.5)*.09;
   const e=clamp((edge+waviness)/.58,0,1);
   const contact=1-bankSmooth(e/.24);
   const shallow=(1-bankSmooth(e))*(1-contact);
   rgb=mixBankColor(rgb,sea?[77,114,119]:[62,99,89],shallow*.95);
   rgb=mixBankColor(rgb,sea?[23,42,48]:[21,40,39],contact*.9);
   const rim=Math.max(0,1-Math.abs(e-.42)/.26);
   const breaking=sampleMobileWater(x0+X-61,y0+Y+33);
   if(sea)rgb=mixBankColor(rgb,[111,145,145],rim*clamp((breaking-.20)*1.75,.28,.76));
   else rgb=mixBankColor(rgb,[79,117,106],rim*clamp((breaking-.26)*.9,.17,.42));
  }
  const [r,g,b]=rgb;
  for(const i of texels){buf[i]=r;buf[i+1]=g;buf[i+2]=b;buf[i+3]=255;}
 }
 mobileWaterScratch.getContext('2d').putImageData(mobileWaterPixels,0,0);
 return mobileWaterScratch;
}

let mobileRippleStamp;
function mobileWaterRipple(c,p,seed,t){
 if(!mobileRippleStamp){
  mobileRippleStamp=document.createElement('canvas');mobileRippleStamp.width=20;mobileRippleStamp.height=5;
  const g=mobileRippleStamp.getContext('2d');
  g.fillStyle='#89a9b1';g.fillRect(2,2,12,1);g.fillRect(14,1,4,1);
  g.fillStyle='#527d91';g.fillRect(4,3,10,1);g.fillRect(13,2,4,1);
 }
 // Independent slow phases and tiny movements. No flashing or synchronized
 // pulse; a limited number of water tiles carry a quiet, short wavelet.
 const q=(t*(.27+(seed-.73)*.28)+seed*37)%1,fade=Math.sin(q*Math.PI);
 const width=14+Math.floor(((seed*97)%1)*4),drift=(seed>.865?1:-1)*(q-.5)*8;
 c.save();c.globalAlpha=.38*fade*fade;
 c.drawImage(mobileRippleStamp,Math.round(p.x-width/2+drift),Math.round(p.y-2+Math.sin(q*Math.PI*2)*1.3),width,5);
 c.restore();
}
function mobileMaterialIndex(name,variant,mask,u,v,q){
 const X=(q/4)%36,Y=Math.floor(q/4/36);
 const grain=hash(Math.floor(X/8)+variant*7,Math.floor(Y/6),137);
 let color=grain>.85?2:grain<.18?0:1;
 // Several overlapping tufts per tile, with larger blades surviving the
 // .48 render scale. A shadowed root and lighter tips remain distinct.
 for(let n=0;n<(variant%3===0?1:2);n++){
  const a=11+n*12+Math.floor(hash(variant,n,33)*6)-2;
  const b=9+Math.floor(hash(variant,n,65)*5);
  const d=b-Y,dx=X-a;
  if(d>=-1&&d<=1&&Math.abs(dx)<3)color=0;
  else if(d>0&&d<=7&&(Math.abs(dx+Math.floor(d*.44))<1.2||Math.abs(dx-Math.floor(d*.4))<1.2||Math.abs(dx)<1.1&&d<=5))color=d>=3?3:2;
  if(d>=5&&d<=7&&Math.abs(dx+Math.floor(d*.44))<1.2&&variant%3===0)color=4;
 }
 return color;
}
function fastTile(map,x,y,type,progress){
 const name=type==='ashbridge'&&!ashKeyForged(progress)?'lava':type;
 if(name==='water')return mobileWaterTile(map,x,y);
 const variant=Math.floor(hash(x,y,19)*6),readable=readableMobileMaterial(name);
 const bank=mobileLandWaterMask(map,x,y,name);
 const key=map.zone+':'+name+':'+variant+':'+bank;
 if(fastTiles.has(key))return fastTiles.get(key);
 const image=document.createElement('canvas');image.width=36;image.height=20;
 const colors=readable?mobileTerrainColors[name]:fastPalettes[name]??floorColors[name]??(volcanic(map.zone)?fastPalettes.ash:floorColors.slate);
 const ctx=image.getContext('2d'),data=ctx.createImageData(36,20),buf=data.data;
 const rgb=colors.map(t=>[parseInt(t.slice(1,3),16),parseInt(t.slice(3,5),16),parseInt(t.slice(5,7),16)]);
 for(const {u,v,q,texels} of readable?samples:coarseSamples){
  let shade;
  if(readable)shade=mobileMaterialIndex(name,variant,0,u,v,q);
  else{
   const n=hash(Math.floor(u*11)+variant*13,Math.floor(v*10),37);
   const joint=/brick|stone|gate|boardwalk|ironfloor|ashbridge/.test(name)&&((u*3+variant*.12)%1<.08||(v*3)%1<.08);
   const band=name==='lava'&&Math.sin(u*14+v*10+variant)>.82;
   shade=joint?0:band?3:n>.88?2:n>.38?1:0;
  }
  const color=bank?mobileWetBank(rgb[shade],name,bank,u,v,q):rgb[shade];
  for(const i of texels??[q]){buf[i]=color[0];buf[i+1]=color[1];buf[i+2]=color[2];buf[i+3]=255;}
 }
 ctx.putImageData(data,0,0);fastTiles.set(key,image);return image;
}
// Balanced still displays the original authored materials. Blend a small
// amount of the readable texture into those cached tiles on phones only.
// Desktop keeps the authored materials, adding only a narrow natural
// bank/shallows blend. Cache the 15 edge masks to avoid reading pixels
// from the canvas for every shoreline tile during chunk composition.
let desktopShoreScratch,desktopShoreContext;
const desktopShoreMasks=new Map();
function desktopShoreMask(mask,water){
 const key=mask+':'+water;
 let result=desktopShoreMasks.get(key);
 if(result)return result;
 result=document.createElement('canvas');result.width=36;result.height=20;
 const ctx=result.getContext('2d'),data=ctx.createImageData(36,20);
 for(const {u,v,q} of samples){
  const edge=waterEdgeDistance(mask,u,v),weight=1-bankSmooth(edge/(water?.55:.29));
  data.data[q+3]=Math.round(255*weight*(water?.82:.77));
 }
 ctx.putImageData(data,0,0);desktopShoreMasks.set(key,result);return result;
}
function desktopNaturalShoreline(surface,map,col,row,type,progress){
 const water=type==='water',mask=water?mobileShoreMask(map,col,row):mobileLandWaterMask(map,col,row,type);
 if(!mask)return surface;
 if(!desktopShoreScratch){
  desktopShoreScratch=document.createElement('canvas');desktopShoreScratch.width=36;desktopShoreScratch.height=20;
  desktopShoreContext=desktopShoreScratch.getContext('2d');
 }
 const ctx=desktopShoreContext;
 ctx.clearRect(0,0,36,20);ctx.save();
 ctx.drawImage(fastTile(map,col,row,type,progress),0,0);
 ctx.globalCompositeOperation='destination-in';
 ctx.drawImage(desktopShoreMask(mask,water),0,0);ctx.restore();
 surface.getContext('2d').drawImage(desktopShoreScratch,0,0);
 return surface;
}
function mobileTerrainClarity(surface,map,col,row,type,progress){
 if(!mobileBudget)return desktopNaturalShoreline(surface,map,col,row,type,progress);
 const bank=mobileLandWaterMask(map,col,row,type);
 if(!readableMobileMaterial(type)&&!bank)return surface;
 const c=surface.getContext('2d');
 c.save();c.globalAlpha=type==='water'?.62:bank?.34:.25;c.drawImage(fastTile(map,col,row,type,progress),0,0);c.restore();
 return surface;
}
const volcanic=zone=>zone==='cinder'||zone==='ash';
const ashMovingTiles=new Set(['lava','ashbridge','ashgate','escarpment']);
const ashTallProps=new Set(['ashTree','ashHouse','ashArch','chimney','obsidian','furnace','portal','ashPillar']);
const isCliffRoute=prop=>prop.kind==='ladder'||prop.kind==='drop';
function ashMarker(prop,progress){
  if(prop.kind==='beacon')return {label:'Campfire'};
  if(prop.kind==='valve'){
    const cool=progress.runes||progress.valves?.[Number(prop.id.at(-1))]===false;
    return {label:prop.name+' valve Ã‚Â· '+(cool?'cool':'hot'),color:cool?'#8ff5df':'#ff8758'};
  }
  if(prop.kind==='drop')return {label:'Drop Ã¢â€ â€œ',color:pointColors.drop};
  if(prop.kind==='ladder')return {label:prop.up?'Ladder Ã¢â€ â€˜':'Ladder Ã¢â€ â€œ',color:pointColors.ladder};
  if(prop.id==='ashdoor')return {label:prop.name+(ashKeyForged(progress)?'':' Ã‚Â· sealed'),color:ashKeyForged(progress)?'#8ff5df':'#f6ad65'};
  if(prop.kind==='seal')return {label:prop.name,color:progress.seals?.[prop.id]?'#89dec9':prop.color??'#ffbb5d'};
  return null;
}
const ashHeights={furnace:96,ladder:70,drop:64,valve:63,portal:138,seal:79,altar:160,beacon:46};
const mapColors={...ashColors,...coastColors,grass:'#263f34',moss:'#29483b',road:'#78684c',water:'#26556a',bridge:'#b39666',slate:'#6a7867',cliff:'#202827',cave:'#474250',caveVein:'#52445d',brick:'#595663',brickLight:'#686574',carpet:'#82515b',gate:'#ad8e68',wall:'#1f2028'};
const pointColors={ladder:'#72f1e7',drop:'#ff956e',valve:'#ff784a',furnace:'#ffc061',sanctuaryGate:'#f2c87f',bell:'#84efff',merchant:'#ffd475',beacon:'#ffcf7d',portal:'#be9ae7',seal:'#ffdd75',altar:'#ffdb86',rune:'#9bbad9',brazier:'#fcad75',cache:'#97c2a2',npc:'#e2c882'};
const omittedPoints=new Set(['camp','caveout','templeout','silkCache','gravesCache','gladeCache','moonRune','emberRune','wick1','wick2','mara']);
const px=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
function poly(c,color,points){
  c.fillStyle=color;c.beginPath();
  c.moveTo(Math.round(points[0][0]),Math.round(points[0][1]));
  for(let i=1;i<points.length;i++)c.lineTo(Math.round(points[i][0]),Math.round(points[i][1]));
  c.closePath();c.fill();
}
function line(c,color,ax,ay,bx,by,width=1){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(Math.round(ax),Math.round(ay));c.lineTo(Math.round(bx),Math.round(by));c.stroke();
}
function oval(c,color,x,y,rx,ry){
  c.fillStyle=color;c.beginPath();c.ellipse(Math.round(x),Math.round(y),rx,ry,0,0,Math.PI*2);c.fill();
}
function diamond(c,color,x,y,w,h){
  poly(c,color,[[x,y-h],[x+w,y],[x,y+h],[x-w,y]]);
}
function gem(c,color,x,y,w=4){
  diamond(c,'#131719',x,y,w+1,w+1);
  diamond(c,color,x,y,w,w);
  px(c,'#fff0c5',x-1,y-2,1,2);
}
const mobileGlows=new Map();
function glow(c,color,x,y,r,alpha=.16){
  if(mobileBudget&&/^#[0-9a-f]{6}$/i.test(color)){
    let image=mobileGlows.get(color);
    if(!image){
      image=document.createElement('canvas');image.width=image.height=80;
      const ink=image.getContext('2d'),gradient=ink.createRadialGradient(40,40,0,40,40,40);
      gradient.addColorStop(0,color);gradient.addColorStop(.24,color+'72');gradient.addColorStop(1,color+'00');
      ink.fillStyle=gradient;ink.fillRect(0,0,80,80);mobileGlows.set(color,image);
      if(mobileGlows.size>64)mobileGlows.delete(mobileGlows.keys().next().value);
    }
    c.save();c.globalAlpha=alpha;c.drawImage(image,x-r,y-r,r*2,r*2);c.restore();return;
  }
  const g=c.createRadialGradient(x,y,0,x,y,r);
  c.save();c.globalAlpha=alpha;g.addColorStop(0,color);g.addColorStop(.24,color+'72');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
// Small mineral spires share a light pool. A big hoard stays compact even
// with several piles visible. The full currency amount stays on the drop.
const crystalPoints=[[0,0,14,1],[-3,0,11,-4],[3,1,10,4],[-6,2,7,-4],[6,2,7,4],[-2,3,7,-2],[2,3,6,2],[-9,1,11,-4],[9,1,12,4]];
const clusters=new Map();
import {cacheLoot,luminance as lootHalo,goldStack,lootShaft} from './ue-gear-loot.js?build=portfolio-demo-moonlit-133';
cacheLoot(RARITIES);
function drawLightshards(c,p,shard,t){
  const n=Math.min(crystalPoints.length,Math.max(1,shard.amount||1));
  if(!clusters.has(n)){
    const img=document.createElement('canvas');img.width=34;img.height=23;
    const k=img.getContext('2d');k.translate(17,17);
    for(const [x,y,h,d] of crystalPoints.slice(0,n)){
      const u=x+d,b=y-h,m=y-h*.64;
      poly(k,'#123765',[[u,b-1],[u+4,m],[x+2,y],[x-2,y],[u-4,m]]);
      poly(k,'#83e8ff',[[u,b],[u+3,m],[x+1,y],[x-1,y],[u-3,m]]);
      poly(k,'#398dda',[[u+3,m],[x+1,y],[x-1,y],[u,m+1]]);
      poly(k,'#f4ffff',[[u,b],[u,m+1],[x-1,y-1],[u-3,m]]);
      line(k,'#fff',u-1,b+2,u+2,m);
    }
    clusters.set(n,img);
  }
  const x=Math.round(p.x),y=Math.round(p.y-2+Math.sin(t*2.4+shard.id));
  oval(c,'#0914289c',x,y+3,4+n,3);
  c.save();c.globalCompositeOperation='lighter';
  lootHalo(c,'#48ccff',x,y-6,19+n*1.2,.76+.15*Math.sin(t*3+shard.id));
  c.restore();c.drawImage(clusters.get(n),x-17,y-17);
  c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<Math.min(n,3);j++){
    const [a,b,h,d]=crystalPoints[j],k=(t*1.28+shard.id*.178+j*.38)%1;
    const strength=Math.pow(Math.sin(k*Math.PI),6),u=x+a+d,v=y+b-h+2;
    lootHalo(c,'#d6fbff',u,v,8+5*strength,.42+.55*strength);
    const r=1+Math.round(5*strength);
    pixelGlint(c,u,v,r);
  }
  c.restore();
}
function pixelGlint(c,x,y,r){
  px(c,'#93f5ffbb',x-r,y,2*r+1,1);px(c,'#b5faffcc',x,y-r-1,1,2*r+3);
  if(r>3)px(c,'#eaffff',x-1,y-1,3,3);
}
// The same soft shadow sits beneath every evergreen and oak.
let canopyShadow;
function drawCanopyShadow(c,x,y){
  if(!canopyShadow){
    canopyShadow=document.createElement('canvas');canopyShadow.width=70;canopyShadow.height=36;
    const dc=canopyShadow.getContext('2d');dc.scale(1,.5);glow(dc,'#0b1717',35,36,35,.3);
  }
  c.drawImage(canopyShadow,Math.round(x)-24,Math.round(y)-11);
}
function tileSprite(type,variant){
  const key=type+variant;
  if(tileSprites.has(key))return tileSprites.get(key);
  const canvas=document.createElement('canvas');
  canvas.width=36;canvas.height=20;
  const c=canvas.getContext('2d'),colors=floorColors[type],random=seeded(4421+variant*633);
  const diamondRows=(draw)=>{
    for(let y=0;y<19;y++){
      const r=Math.max(1,Math.round((1-Math.abs(y-TY)/(TY+1))*TX));
      draw(y,18-r,r*2+1);
    }
  };
  diamondRows((y,x,w)=>px(c,colors[0],x,y,w,1));
  for(let i=0;i<48;i++){
    const x=1+Math.floor(random()*34),y=1+Math.floor(random()*17);
    if(Math.abs(x-18)/17+Math.abs(y-9)/9>.84)continue;
    const w=Math.min(4,1+Math.floor(random()*5));
    px(c,colors[random()>.8?2:1],x,y,w,random()>.85?2:1);
    if((type==='grass'||type==='moss')&&random()>.74){
      px(c,colors[3],x,y-1,1,3);
      px(c,colors[3],x+1,y-2,1,3);
    }
  }
  if(['brick','brickLight','slate','carpet','wall','gate','cliff','bridge'].includes(type)){
    for(let i=-1;i<=1;i++){
      line(c,colors[2],9+i*4,9-i*2,18+i*4,14-i*2);
      line(c,colors[1],17+i*4,4+i*2,26+i*4,9+i*2);
    }
    if(type==='carpet'){
      line(c,colors[3],10,5,26,13);line(c,colors[2],11,4,27,12);
      px(c,colors[3],18,8,2,2);
    }
  }
  if(type==='water'){
    for(let t=0;t<4;t++){
      const x=9+random()*15,y=6+random()*6;
      px(c,colors[t%2+2],x,y,2+random()*4,1);
    }
  }
  tileSprites.set(key,canvas);return canvas;
}

const directions=[[-1,0],[1,0],[0,-1],[0,1]];
const moonTextureIndex={slate:0,grass:1,moss:1,water:2,brick:3,brickLight:3,gate:3,wall:3,road:4,bridge:3,cave:5,caveVein:5,cliff:5};
function mirror(n,size){
  const q=((Math.floor(n)%(size*2))+size*2)%(size*2);
  return q<size?q:size*2-q-1;
}
function moonSample(type,x,y,light){
  let index=moonTextureIndex[type];if(index==null)return null;
  const size=moonTextureW/3;
  // Foliage and water are seen from the side. Keep their leaves upright and
  // their reflections vertical while the masonry follows the isometric grid.
  const grass=index===1,water=index===2,cave=index===5;
  const sx=x-y,sy=x+y;
  let tx,ty;
  if(water){tx=sx*19+Math.sin(sy*1.8)*4;ty=sy*16;}
  else if(grass){tx=sx*31+Math.sin(sy*.8)*13;ty=sy*21+Math.sin(sx*.6)*14;}
  else if(cave){tx=x*46+y*12;ty=y*45-x*10;}
  else{
    const freq=type==='slate'?45:type==='road'?36:51;
    tx=x*freq+Math.sin(y*.45)*7;ty=y*freq+Math.sin(x*.64)*6;
  }
  const px=index%3*size+mirror(tx,size),py=Math.floor(index/3)*size+mirror(ty,size);
  const at=(py*moonTextureW+px)*4;
  const gain=light*(type==='moss'?1.09:type==='brickLight'?1.09:type==='caveVein'?1.14:type==='cliff'?.66:type==='brick'?.84:1);
  let r=moonPixels[at]*gain,g=moonPixels[at+1]*gain,b=moonPixels[at+2]*gain;
  if(type==='slate'){
    // Blend the surviving square flagstones into broken patches of cobble.
    const age=clamp((light+.12*(weathering(x,y)-.5)-1.09)*9,0,1);
    if(age>0){
      const square=at+size*moonTextureW*4;
      r+=(moonPixels[square]*gain-r)*age;
      g+=(moonPixels[square+1]*gain-g)*age;
      b+=(moonPixels[square+2]*gain-b)*age;
    }
  }
  if(grass){r*=1.18;g*=1.02;b=b*.84+6;}
  else if(cave){r=r*.82+b*.19;g*=.81;b=b*.97+7;}
  else if(water){g*=1.09;b=b*1.13+5;}
  else if(type==='road'){r*=.94;b+=9;}
  else if(type==='slate'&&index===0){r*=1.08;g*=1.06;b+=4;}
  return [r,g,b];
}
function moonGround(type,x,y,borders,u,v,edges){
  if(type==='carpet')return runner(x,y,borders,u,v);
  const light=moonLight(x,y),rgb=moonSample(type,x,y,light);
  if(!rgb)return terrainColor(style,type,x,y,borders,u,v);
  if(!edges)return rgb;
  const family=moonTextureIndex[type];
  let flecks;
  for(let i=0;i<4;i++){
    if(!(edges&(1<<i)))continue;
    const other=borders[i],d=i===0?u:i===1?1-u:i===2?v:1-v;
    if(d>.52)continue;
    flecks??=weathering(x,y);
    if(other==='void'||!other){
      const shade=clamp(.32+d*1.6+(flecks-.5)*.5,.23,1);
      for(let k=0;k<3;k++)rgb[k]*=shade;
      continue;
    }
    if(type==='water'||other==='water'){
      // A dark undercut shoreline with a broken silver rim below the bank.
      const lip=.12+flecks*.16;
      if(d>lip+.11)continue;
      const gain=type==='water'?(d<lip?.52:flecks>.47?1.68:1.06):(d<lip?.68:1.13);
      for(let k=0;k<3;k++)rgb[k]*=gain;
      continue;
    }
    const spread=family===1?.5-flecks:flecks-.5;
    const amount=clamp(.5-d*1.8+spread*1.9,0,1);
    if(!amount)continue;
    const next=moonSample(other,x,y,light);
    if(!next)continue;
    for(let k=0;k<3;k++)rgb[k]+=(next[k]-rgb[k])*amount;
  }
  return rgb;
}
// Each sampled texel is one world pixel. Keep the cache at native resolution
// and enlarge with nearest-neighbor sampling only at final composition.
function texturedTile(map,col,row,type,progress){
  if(fastMobileArt())return fastTile(map,col,row,type,progress);
  if(volcanic(map.zone))return ashTile(map,col,row,type,progress,mobileBudget);
  if(map.zone==='coast'||map.zone==='salt')return mobileTerrainClarity(coastTile(map,col,row,type,mobileBudget),map,col,row,type,progress);
  const borders=directions.map(([dx,dy])=>{
    const x=col+dx,y=row+dy;return x<0||y<0||x>=map.width||y>=map.height?'':map.tiles[y*map.width+x];
  });
  const key=type==='wall'||type==='gate'?map.zone+':'+col+':'+row:null;
  if(key&&groundTiles.has(key))return groundTiles.get(key);
  // Material boundaries are constant across a tile, including moss on grass.
  const moonlit=moonPixels&&style==='moonlit',family=moonTextureIndex[type];
  let edges=0;
  if(moonlit)for(let i=0;i<4;i++)if(moonTextureIndex[borders[i]]!==family)edges|=1<<i;
  const surface=scratchTile,cc=scratchContext,img=scratchPixels;
  // Directional, world-anchored light and damp pockets are baked into the
  // chunk. Interpolate four corners so the broader lighting crosses tiles
  // without a seam, and there is no new per-frame lighting cost.
  const floor=moonlit&&!['water','wall','gate','void','carpet'].includes(type);
  const broad=(x,y)=>.5+.31*Math.sin(x*.18+y*.09)+.19*Math.cos(x*.065-y*.24);
  const a=floor?broad(col,row):.5,b=floor?broad(col+1,row):.5;
  const d=floor?broad(col,row+1):.5,e=floor?broad(col+1,row+1):.5;
  for(const {u,v,q,texels} of mobileBudget?coarseSamples:samples){
    const gx=col+u,gy=row+v;
    const rgb=moonlit?moonGround(type,gx,gy,borders,u,v,edges):terrainColor(style,type,gx,gy,borders,u,v);
    if(floor){
      const light=(a+(b-a)*u)*(1-v)+(d+(e-d)*u)*v;
      const shade=.76+.39*light;
      rgb[0]*=shade*(.94+.12*light);rgb[1]*=shade;rgb[2]*=shade*(1.07-.07*light);
      if(type==='slate'&&light<.26){
        // The same authored moonlit moss material encroaches over low,
        // shaded corners of old paving, not over the entire courtyard.
        const moss=moonSample('moss',gx,gy,.83);
        const mix=(.26-light)*1.12;
        if(moss)for(let i=0;i<3;i++)rgb[i]+=(moss[i]-rgb[i])*mix;
      }
    }
    if(texels){for(const at of texels){img.data[at]=rgb[0];img.data[at+1]=rgb[1];img.data[at+2]=rgb[2];img.data[at+3]=255;}}
    else{img.data[q]=rgb[0];img.data[q+1]=rgb[1];img.data[q+2]=rgb[2];img.data[q+3]=255;}
  }
  cc.putImageData(img,0,0);
  if(style==='moonlit'&&map.zone!=='forest')scatter(cc,type,col,row,map.zone);
  cc.save();
  const color=v=>rgbCss(v);
  const lawn=type==='grass'||type==='moss';
  const detail=hash(col,row,200);
  if(style==='moonlit'&&type==='water'){
    // Skerries and rushes follow only the natural banks, leaving the bridge clear.
    const bank=borders.findIndex(s=>s==='grass'||s==='moss'||s==='road');
    if(bank>=0&&detail>.24){
      const x=18+(bank===0||bank===3?-6:6),y=9+(bank===0||bank===2?-3:3);
      oval(cc,'#0b2036',x,y+1,5,1.5);
      poly(cc,'#182940',[[x-4,y],[x-2,y-3],[x+2,y-4],[x+4,y],[x+2,y+2],[x-3,y+1]]);
      poly(cc,'#536180',[[x-4,y],[x-2,y-3],[x+2,y-4],[x,y],[x-2,y+1]]);
      px(cc,'#a0b7cb',x-2,y-3,2,1);
      px(cc,'#709ac2',x+2,y+2,4,1);
      if(detail>.52){
        for(let n=-2;n<=2;n++){
          const off=Math.round(hash(col+n,row,4)*Math.min(5,y-4));
          line(cc,n%2?'#8b9d59':'#495e3d',x+n+3,y+1,x+n*2+2,y-3-off);
          if(n%2)px(cc,'#e0cb82',x+n*2+2,y-4-off,1,2);
        }
      }
    }
  }else if((style!=='moonlit'||!moonPixels)&&lawn&&detail>.54){
    const leaf=palette.leaf.map((v,i)=>Math.round(v*.55+palette[type][i]*.45));
    const shadow=palette[type].map(v=>v-5);
    const x=10+Math.floor(hash(col,row,4)*16),y=7+Math.floor(hash(col,row,5)*5);
    px(cc,color(shadow),x-3,y+1,6,2);
    const tall=2+Math.floor(hash(col,row,61)*3), lean=hash(col,row,33)>.5?1:-1;
    line(cc,color(leaf),x-2,y,x-3,y-tall);line(cc,color(leaf),x,y,x+lean,y-tall-1);line(cc,color(leaf),x+1,y,x+3,y-2);
    if(detail>.9){px(cc,color(leaf.map(v=>v+8)),x+3,y-2,2,1);px(cc,color(leaf),x-5,y+3,2,1);}

  }else if((style!=='moonlit'||!moonPixels)&&type==='road'&&detail>.85){
    const stone=palette.stone.map((v,i)=>Math.round((v+palette.road[i]*2)/3));
    const x=13+Math.floor(hash(col,row,4)*10),y=7+Math.floor(hash(col,row,5)*4);
    px(cc,color(palette.road.map(v=>v-8)),x-1,y+1,5,2);
    px(cc,color(stone),x,y,3,1);px(cc,color(stone),x+1,y-1,2,1);if(detail>.96)px(cc,color(stone),x+5,y+2,2,1);
  }
  cc.restore();
  mobileTerrainClarity(surface,map,col,row,type,progress);
  if(key){
    const top=document.createElement('canvas');top.width=36;top.height=20;
    top.getContext('2d').drawImage(surface,0,0);groundTiles.set(key,top);
    if(groundTiles.size>256)groundTiles.delete(groundTiles.keys().next().value);
  }
  return surface;
}
const rgbCss=values=>'rgb('+values.map(v=>Math.max(0,Math.round(v))).join(',')+')';

import {stageEnemies} from './ue-enemy.js?build=portfolio-demo-moonlit-133';
import {lift} from './ue-steps.js?build=portfolio-demo-moonlit-133';
import {cameraAt,worldPointer,flightPosition} from './combat-view.js?build=portfolio-demo-moonlit-133';
import {preloadKindle} from './ue-kindle.js?build=portfolio-demo-moonlit-133';
// The normal atlas and armor sockets support these whole-body cells for
// every costume, including alternate weapons and the transformed druid.
// Stow weapons for the reach. The displayed action never enters combat state.
const useFrames=new WeakMap();
function obeliskCostume(asset,cleansing){
  if(!asset)return asset;
  if(!useFrames.has(asset)){
    const sheet=asset.actions.idle[0].sheet;
    const sequence=cells=>({...asset,armed:null,actions:{...asset.actions,interact:cells.map(n=>({
      sheet,rect:[n%6*80,Math.floor(n/6)*64,80,64],anchor:[40,58]
    }))}});
    useFrames.set(asset,[sequence([3,18,20,21,21,21,21,20,23,3]),
      sequence([3,18,26,26,26,18,20,21,21,21,21,20,23,3])]);
  }
  return useFrames.get(asset)[Number(cleansing)];
}
function usePose(ent,event,now,screen,p,track){
  const age=now-event.at;
  if(age<0||age>=1.14||track?.stoppedUse===event.id)return;
  // Never retake a pose once movement, a cast or another action interrupted it.
  if(ent.down||ent.rolling||ent.traverse||ent.charging||!ent.connected||
     ent.motion>.15||Math.hypot(ent.x-event.actorX,ent.y-event.actorY)>.12||
     (ent.poseAt??-10)>=event.at||now-(ent.poseAt??-10)<(FRAME_DURATIONS[ent.poseAction]??.32)){
    if(track)track.stoppedUse=event.id;
    return;
  }
  const target=screen(event.x,event.y),u=age/1.14;
  return {target,u,side:target.x>=p.x?1:-1,cleansing:event.cleanse};
}
function useLight(c,p,action){
  const {target,u,side,cleansing}=action;
  const reach=cleansing?.53:.28;
  const raised=cleansing&&u>=2/13&&u<5/13;
  const x=p.x+side*(raised?15:25),y=p.y-(raised?50:29);
  const col=cleansing?'#ccb2ff':'#ffdf83';
  c.save();
  if(raised){
    glow(c,col,x,y,13,.6);
    for(let i=0;i<6;i++){
      const a=i*1.047+u*6;
      gem(c,col,x+Math.cos(a)*9,y+Math.sin(a)*6,1.5);
    }
  }
  const k=(u-reach)/.34;
  if(k>=0&&k<1){
    const ty=target.y-56;
    c.globalAlpha*=Math.sin(k*Math.PI);
    glow(c,col,x,y,12,.8);
    for(let i=0;i<11;i++){
      const a=Math.max(0,Math.min(1,k*1.65-i*.054));
      const dx=x+(target.x-x)*a,dy=y+(ty-y)*a-Math.sin(a*Math.PI)*11;
      if(i===0)glow(c,col,dx,dy,11,.9);
      gem(c,i%3?col:'#fffceb',dx,dy+(cleansing?Math.sin(i*2.7)*2:0),2.5-i*.14);
    }
  }
  c.restore();
}

export function drawHero(c,x,y,classId,state={}){
  const {side=1,ward,weaponId,charging,charge=0}=state;
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(side,1);
  if(state.worldContact){
    // Tight, neutral, pixel-grid contact beneath the actual hero feet.
    // No oversized gold disc or detached oval on stairs and uneven ground.
    px(c,'#10161836',-5,-3,10,1);px(c,'#10161872',-7,-2,14,2);px(c,'#10161836',-5,0,10,1);
  }else oval(c,'#101618a9',0,0,12,4);
  if(state.rage){
    const time=state.runTime??0;
    glow(c,'#ff6038',0,-17,36,.42);
    for(let i=0;i<8;i++){
      const q=(time*1.6+i*.618)%1;
      px(c,i%2?'#ff965b':'#ffda85',Math.sin(i*8+q)*16,-q*36,1,2);
    }
  }
  if(ward)oval(c,'#e6bc6556',0,0,15,5);
  if(charging){
    const weapon=WEAPONS[weaponId]??WEAPONS[DEFAULT_WEAPONS[classId]];
    const [tipX,tipY]=chargeTip(classId);
    glow(c,weapon.accent,tipX,tipY,17+charge*12,.24+charge*.23);
    c.strokeStyle=weapon.accent;c.lineWidth=1.4;c.beginPath();c.ellipse(0,1,15,6,0,-Math.PI/2,-Math.PI/2+charge*2*Math.PI);c.stroke();
  }
  // Use the same high-definition costume in the roster, inventory and expedition.
  const costume=state.obeliskUse?obeliskCostume(HERO_FRAME_ASSETS[classId],state.obeliskUse.cleansing):HERO_FRAME_ASSETS[classId];
  if(!renderHeroFrame(c,heroFrameAtlases,costume,classId,state)){
    if(heroAtlas.image.naturalWidth){
      const index=Math.max(0,heroIndex.indexOf(classId));
      c.imageSmoothingEnabled=false;
      c.drawImage(heroAtlas.image,index*54,0,54,58,-27,-55,54,58);
    }
  }
  c.restore();
}
// Travel uses the class's unarmed, whole-body poses. Each cell is a
// complete 80Ãƒâ€”64 drawing, including the second roster and outfit variants.
const travelFrames=new Map();
function travelPose(c,hero,frame,x,y,side){
  const id=hero.classId,source=HERO_FRAME_ASSETS[id];
  if(!source)return drawHero(c,x,y,id,hero);
  let frames=travelFrames.get(id);
  if(!frames){
    const sheet=source.actions.idle[0].sheet;
    frames=Array.from({length:30},(_,n)=>({
      sheet,anchor:[40,58],rect:[n%6*80,Math.floor(n/6)*64,80,64]
    }));
    travelFrames.set(id,frames);
  }
  const still={...source,armed:null,actions:{idle:[frames[frame]]}};
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(side,1);
  const drawn=renderHeroFrame(c,heroFrameAtlases,still,id,{beast:hero.beast});
  c.restore();
  if(!drawn)drawHero(c,x,y,id,hero);
}
const climbSteps=[5,6,7,18,19,26,19,3,10,11];
function cliffTravel(c,hero,p,time,screen){
  const route=hero.traverse;
  const phase=clamp((time-route.start)/Math.max(.01,route.end-route.start),0,1);
  const start=screen(route.x,route.y),end=screen(route.tx,route.ty);
  if(route.kind==='drop'){
    const arc=Math.sin(phase*Math.PI),lift=Math.round(13*arc);
    const frame=phase<.1?5:phase<.22?8:phase<.62?26:phase<.87?27:12;
    c.save();c.globalAlpha=.38+.62*phase;
    oval(c,'#120c1aa3',end.x,end.y+1,7+phase*7,3+phase*2);
    c.strokeStyle='#ffb56e';c.lineWidth=1;c.beginPath();
    c.ellipse(end.x,end.y,19-phase*5,8-phase*2,0,0,Math.PI*2);c.stroke();
    for(let i=0;i<7;i++){
      const q=(phase*3+i*.53)%1;
      px(c,i%3?'#df9171':'#fff3c3',p.x+(15+i%3*4)*(i%2?1:-1),p.y-lift-30-39*q,1,3+6*arc);
    }
    c.restore();
    travelPose(c,hero,frame,p.x,p.y-lift,hero.side);return;
  }
  // Anchor contacts to the actual rail pitch so hands and boots alternate
  // on the same rungs when the host and clients render at different rates.
  const topY=Math.min(start.y,end.y);
  const rung=Math.round((p.y-topY-4)/9),railY=topY+4+rung*9;
  const cadence=(phase*3)%1,step=Math.floor(cadence*climbSteps.length);
  const side=Math.floor(phase*3)%2?-1:1;
  const handY=railY-(step>=3&&step<=6?36:27);
  const upper=handY>topY-14;
  oval(c,'#150b1f87',p.x,p.y-18,16,20);
  travelPose(c,hero,climbSteps[step],p.x-3*side,railY-1,side);
  if(upper){
    // Gripping gauntlet, brass cuff and knuckles curl over the lit rail.
    const x=p.x+side*13;
    px(c,'#1c1321',x-3,handY-2,7,6);
    px(c,'#895045',x-2,handY-1,5,4);
    px(c,'#e09858',x-2,handY-1,4,2);
    px(c,'#ffe5a1',x-2,handY-1,3,1);
    px(c,'#472637',x+side,handY,1,2);
  }
  const shoe=p.x-side*6;
  px(c,'#25181e',shoe-3,railY-3,7,4);
  px(c,'#a26240',shoe-2,railY-3,5,2);
  px(c,'#ffcf80',shoe-1,railY-3,3,1);
  if(step===2||step===7)px(c,'#ffc658',shoe+side*4,railY+4,1,2);
}
function landingDust(c,p,age){
  const u=age/.34;
  c.save();c.globalAlpha=(1-u)*.87;
  for(let i=0;i<17;i++){
    const a=i*2.4,r=(8+u*(13+i%6*3)),x=p.x+Math.cos(a)*r;
    const y=p.y+Math.sin(a)*r*.34-Math.sin(u*Math.PI)*(5+i%5*2);
    if(i%3)oval(c,i%2?'#b17458':'#855453',x,y,1+u*4,1+u*2);
    else px(c,i%2?'#ffc35b':'#f6dfa4',x,y,2,2);
  }
  c.restore();
}
function tree(c,x,y,seed,oak,russet){
  const random=seeded(430+seed*37),h=oak?53+seed%5*3:58+seed%5*4;
  oval(c,'#0a1717a3',x+4,y-1,26,8);
  poly(c,'#18221e',[[x-9,y+1],[x-4,y-7],[x-4,y-h+11],[x+4,y-h+8],[x+4,y-7],[x+11,y+4],[x+3,y+1],[x-1,y+4]]);
  px(c,'#514638',x-3,y-16,3,15);px(c,'#675a42',x-2,y-12,1,8);
  if(oak){
    const clusters=[[-17,-31,18],[-12,-44,18],[2,-49,20],[18,-43,16],[20,-31,15],[-3,-33,24]];
    for(const [dx,dy,r] of clusters){
      const cy=y+dy-(h-53),cx=x+dx,bright=random()>.5;
      poly(c,'#142824',[[cx-r,cy+2],[cx-r+2,cy-8],[cx-5,cy-14],[cx+8,cy-14],[cx+r,cy-6],[cx+r+1,cy+5],[cx+6,cy+11],[cx-8,cy+9]]);
      poly(c,russet?(bright?'#704d47':'#5f4844'):(bright?'#36513b':'#2e4939'),[[cx-r+3,cy],[cx-r+5,cy-8],[cx-7,cy-12],[cx+7,cy-12],[cx+r-3,cy-6],[cx+r-1,cy+1],[cx+5,cy+5],[cx-8,cy+4]]);
      for(let i=0;i<13;i++){
        const xx=cx-r+4+random()*(r-4)*2,yy=cy-8+random()*9;
        const foliage=russet?['#9d6954','#7c594d','#5a3f3f']:['#667353','#496346','#203e31'];
        px(c,foliage[i%3],xx,yy,2+random()*5,1+random()*2);
      }
    }
  }else{
    for(let i=4;i>=0;i--){
      const cy=y-h+i*10,r=7+i*3+seed%3;
      const color=i%2?'#28453b':'#2b4a3f';
      poly(c,'#182e29',[[x,cy-9],[x+r+3,cy+14],[x+r-4,cy+13],[x+5,cy+17],[x-7,cy+15],[x-r-3,cy+14]]);
      poly(c,color,[[x,cy-9],[x+r,cy+11],[x+4,cy+10],[x,cy+14],[x-4,cy+10],[x-r,cy+11]]);
      poly(c,'#3b5b46',[[x,cy-6],[x+3,cy+1],[x-2,cy+5],[x-4,cy+9],[x-r+3,cy+10]]);
      for(let j=0;j<6;j++)px(c,j%2?'#45664e':'#345745',x-r*.65+random()*r*1.3,cy+4+random()*6,1+random()*4,1);
    }
  }
}
function flame(c,x,y,t,color='#ffc37b'){
  glow(c,color,x,y-5,22,.28+.04*Math.sin(t*6));
  environmentFire(c,x,y+2,t,15,21);
}
function treasureSprite(c,index,x,y){
  if(!spoils.image.naturalWidth)return;
  oval(c,'#0b10248c',x,y,index===4?6:11,index===4?2:4);
  c.drawImage(spoils.image,index%4*64,Math.floor(index/4)*64,64,64,Math.round(x)-32,Math.round(y)-59,64,64);
}
function treasureBurst(c,f,p,age){
  if(age>1)return;
  const chest=f.kind==='treasure';
  c.save();c.globalAlpha=clamp((1-age)*3,0,1);
  for(let i=0;i<(chest?14:10);i++){
    const a=f.id+i*2.4,u=Math.min(age*1.55,1),r=u*(i%4*4+9);
    const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r*.48-4*u*(1-u)*(15+i%5*4);
    if(!chest&&i%2){
      drawFragment(c,f,x,y,i,a+age*12);
    }else{
      oval(c,'#ac5b24',x,y,2,2);
      px(c,'#ffdf73',x-1,y-2,2,3);px(c,'#fffcdc',x-1,y-2,1,1);
    }
  }
  if(f.gold)rimLabel(c,'+'+f.gold+' gold',p.x,p.y-26-age*21,'#ffe696');c.restore();
}
function campfire(c,x,y,t,spent=false){
  if(spent){
    c.save();c.translate(Math.round(x),Math.round(y));oval(c,'#0d1619aa',0,0,19,8);
    for(let i=0;i<13;i++){const a=i*2.4,xx=Math.round(13*Math.cos(a)),yy=Math.round(6*Math.sin(a));oval(c,'#28282b',xx,yy,4,2.8);oval(c,'#62615b',xx,yy-1,3.4,2.1);}
    line(c,'#392e2b',-10,-3,10,3,4);line(c,'#2e2929',-10,3,10,-3,4);oval(c,'#807b6c',0,-1,6,2);px(c,'#b5ada0',-3,-2,4,1);c.restore();return;
  }
  if(spoils.image.naturalWidth){
    treasureSprite(c,6,x,y);
    c.save();c.globalCompositeOperation='lighter';
    glow(c,'#ff973d',x,y-13,43,.4+Math.sin(t*10)*.055);
    for(let i=0;i<9;i++){
      const d=(t*(17+i%4*4)+i*7.6)%28;
      px(c,i%2?'#f88527':'#ffd170',x+Math.sin(i*1.8+d*.13)*7,y-15-d,1,1+i%2);
    }
    c.restore();return;
  }
  c.save();c.translate(Math.round(x),Math.round(y));
  oval(c,'#090e22a8',1,0,20,8);
  for(let i=0;i<13;i++){
    const a=i*2.4,xx=Math.round(14*Math.cos(a)),yy=Math.round(6*Math.sin(a));
    oval(c,'#211b2b',xx,yy,4,3);oval(c,'#554756',xx,yy-1,3.6,2.4);
    px(c,yy<0?'#bf7c51':'#f79752',xx-2,yy-3,4,1);px(c,'#8f6758',xx+2,yy-2,1,2);
  }
  for(const side of [-1,1]){
    line(c,'#201222',-11,side*4,11,-side*4,5);
    line(c,'#9c5030',-11,side*4-1,11,-side*4-1,2);
    oval(c,'#e19157',11,-side*4,2,2);
  }
  const time=Math.floor(t*14);
  for(let j=0;j<10;j++){
    const xx=Math.round(Math.sin(j*2.7)*8),h=Math.round(6+hash(j,time,0)*9+8-Math.abs(xx));
    for(let a=0;a<h;a++){
      const dx=Math.round(Math.sin(a*.36+time*.55+j)*a*.12),w=Math.max(1,Math.round(5*(1-a/h)));
      px(c,a<h*.4?'#fff4aa':a<h*.72?'#ffb038':'#fa692c',xx+dx-Math.floor(w/2),-2-a,w,1);
    }
  }
  c.globalCompositeOperation='lighter';glow(c,'#ff943e',0,-7,42,.45+.035*Math.sin(t*11));
  for(let i=0;i<13;i++){
    const d=(t*(13+i%4*4)+i*7.6)%35;
    px(c,i%2?'#f88527':'#ffd170',Math.sin(i*1.8+d*.13)*7,-6-d,1,1+i%2);
  }
  c.restore();
}

function canvasTent(c,x,y){
  const dye=['#5f5648','#85785d','#959070','#a89a74','#756d54','#494339'];
  const left=[[x-21,y],[x-12,y-24],[x+8,y-30],[x+5,y+3],[x-5,y+6]];
  const right=[[x+7,y-30],[x+19,y-6],[x+16,y],[x+5,y+4]];
  oval(c,'#111b18ac',x+2,y+1,22,8);
  poly(c,dye[1],left);poly(c,dye[0],right);
  poly(c,'#372e29',[[x+8,y-22],[x+17,y-5],[x+15,y],[x+6,y+3]]);
  poly(c,'#9b805e',[[x+8,y-23],[x+13,y-14],[x+9,y-9],[x+7,y+2],[x+4,y+3]]);
  c.save();
  c.beginPath();c.moveTo(...left[0]);
  for(const p of left.slice(1))c.lineTo(...p);
  c.closePath();c.clip();
  const random=seeded(1487);
  for(let i=0;i<94;i++){
    const xx=x-21+random()*29,yy=y-30+random()*36;
    const color=dye[Math.floor(random()*dye.length)];
    px(c,color,xx,yy,2+Math.floor(random()*3),1);
  }
  line(c,'#94886d',x-10,y-23,x-14,y+1);
  line(c,'#6f6551',x-4,y-26,x-6,y+4);
  for(let i=0;i<6;i++)line(c,'#574b3f',x-15+i*2,y+i%3,x-14+i*2,y-4,1);
  c.restore();
  line(c,'#c1a77d',x-12,y-24,x+8,y-30);
  line(c,'#887654',x-12,y-24,x-22,y+1);
  line(c,'#696049',x-12,y-24,x-26,y+5);
  line(c,'#806b51',x+8,y-29,x+23,y+2);
  px(c,'#a48256',x-27,y+3,2,5);px(c,'#a48256',x+22,y,2,5);
}

function pillar(c,x,y,height=35){
  oval(c,'#14141996',x,y,14,5);
  poly(c,'#282833',[[x-8,y-2],[x-8,y-height],[x+1,y-height-4],[x+10,y-height],[x+10,y-3],[x+1,y+2]]);
  poly(c,'#52515c',[[x-7,y-3],[x-7,y-height],[x+1,y-height-3],[x+1,y]]);
  poly(c,'#3d3d49',[[x+1,y],[x+1,y-height-3],[x+9,y-height],[x+9,y-3]]);
  for(let r=8;r<height;r+=7){
    line(c,'#292d34',x-7,y-r,x+1,y-r+2);line(c,'#2c2c36',x+1,y-r+2,x+9,y-r);
    px(c,'#62616c',x-6,y-r+1,3,1);
  }
  diamond(c,'#6d6b75',x+1,y-height,10,4);
}
function arch(c,x,y,t,temple){
  const stone=temple?'#6d7168':'#50565a',rim=temple?'#9a9980':'#6e6e76';
  oval(c,'#0e1518b1',x,y,36,13);
  poly(c,'#211f2a',[[x-30,y],[x-30,y-33],[x-22,y-50],[x,y-63],[x+22,y-50],[x+30,y-33],[x+30,y]]);
  poly(c,stone,[[x-26,y],[x-26,y-33],[x-18,y-47],[x,y-58],[x+18,y-47],[x+26,y-33],[x+26,y]]);
  poly(c,'#090e12',[[x-15,y],[x-15,y-32],[x-11,y-41],[x,y-50],[x+11,y-41],[x+15,y-32],[x+15,y]]);
  for(const side of [-1,1]){
    for(let j=1;j<6;j++){
      px(c,rim,x+side*20-3,y-j*6,6,1);
      px(c,'#303537',x+side*24-3,y-j*6+2,6,2);
    }
    flame(c,x+side*28,y-23,t+side);
  }
  for(let i=0;i<4;i++){
    const yy=y+i*3;px(c,'#717465',x-16-i*3,yy,32+i*6,1);px(c,'#3e4945',x-17-i*3,yy+1,34+i*6,2);
  }
  if(temple){gem(c,'#edba7d',x,y-49,3);glow(c,'#e9a85d',x,y-20,31,.25);}
}
// Keep the rune's cut stone texture through the split, then let the spent
// fragments settle into the same pile on every client.
let sealArt;
function fractureSeal(){
  const tile=document.createElement('canvas');
  tile.width=40;tile.height=48;
  const g=tile.getContext('2d',{willReadFrequently:true});
  if(!wardHD(g,'root',20,45)&&!groundedStone(g,'seal',20,45,moonAtlas.image))return null;
  const pixels=g.getImageData(0,0,40,48).data;
  const rng=seeded(19331);
  const shards=Array.from({length:24},(_,i)=>{
    const chip=document.createElement('canvas');chip.width=40;chip.height=48;
    return {chip,ctx:chip.getContext('2d'),x:10+(i%4+rng())*5,y:9+((i>>2)+rng())*6,
      spread:(rng()-.5)*22,z:(rng()-.5)*13,lift:5+rng()*16,spin:(rng()-.5)*5,delay:rng()*.13};
  });
  for(let y=0;y<48;y++)for(let x=0;x<40;x++){
    const k=(y*40+x)*4;if(!pixels[k+3])continue;
    let best=Infinity,part;
    for(const s of shards){
      const d=(s.x-x)**2+(s.y-y)**2+rng()*3;
      if(d<best){best=d;part=s;}
    }
    // Remove the luminous inscription from the fallen shards.
    const l=Math.round((pixels[k]+pixels[k+1]+pixels[k+2])/3);
    part.ctx.fillStyle='rgba('+Math.round(l*.69)+','+Math.round(l*.75)+','+Math.round(l*.94)+','+(pixels[k+3]/255)+')';
    part.ctx.fillRect(x,y,1,1);
  }
  return {tile,shards:shards.sort((a,b)=>a.z-b.z)};
}
function wardSeal(c,p,x,y,state){
  const broken=state.progress.seals[p.id],clock=state.time;
  const effect=broken&&state.effects.find(e=>e.seal===p.id);
  const age=effect?clock-effect.at:broken?2:-1;
  const wave=Math.sin((effect?effect.at:clock)*2.5+p.x);
  const hover=13+wave*3;
  const light={kiln1:'#ff8837',kiln2:'#f85f40',kiln3:'#ffcb5a',root:'#cf88ff',tide:'#51e6ff',ember:'#ff9249',briar:'#a1ff71',echo:'#ab93ff',ash:'#ff6343',frost:'#94f5ff'}[p.id]??'#e0b6ff';
  const art=sealArt??=fractureSeal();
  c.save();c.translate(Math.round(x),Math.round(y));
  oval(c,'#0c102891',0,1,broken?17:11-wave,broken?5:3.6);
  if(age<.14){
    const cy=-hover-19;
    const pulse=.82+.16*Math.sin(clock*3.5);
    c.save();c.scale(1,.38);glow(c,light,0,0,41,pulse*.75);c.restore();
    glow(c,light,0,cy,47,pulse*.77);
    if(!wardHD(c,p.id,0,Math.round(-2*hover)*.5)){
      if(art)c.drawImage(art.tile,-20,Math.round(-45-hover));
      else pillar(c,0,-hover,33);
    }
    c.globalCompositeOperation='lighter';
    glow(c,light,3,cy,20,pulse*.75);
    for(let i=0;i<15;i++){
      const phase=(i*.618+clock*.37)%1,a=i*2.4+clock*.8;
      const dx=14*Math.cos(a),dy=-3-phase*53+Math.sin(a)*4;
      c.globalAlpha=Math.sin(phase*Math.PI);
      px(c,i%3?light:'#fff8db',dx,dy,1,i%3?2:3);
    }
    c.globalAlpha=1;
    for(let j=0;j<3;j++){
      const a=clock*1.4+j*Math.PI*2/3;
      diamond(c,'#fff7cc',Math.cos(a)*12,-2+Math.sin(a)*4,1.5,1.5);
    }
    if(broken){
      glow(c,'#ffecd1',2,cy,54,.95);
      for(let i=0;i<7;i++){
        const a=i*2.4;
        line(c,'#ffffe5',2,cy,2+Math.cos(a)*11,cy+Math.sin(a)*17,1.4);
      }
    }
  }else if(art){
    for(const s of art.shards){
      const startY=s.y-45-hover,fall=.29+(45-s.y)*.006;
      const u=clamp((age-.14-s.delay)/fall,0,1.4),v=Math.min(u,1);
      const dx=s.x-20+v*(s.spread+(s.x-20)*.64);
      const dy=startY+(s.z-startY)*v*v-s.lift*4*v*(1-v)-(u>1?Math.sin((u-1)*7.854)*2.7:0);
      c.save();c.translate(Math.round(dx),Math.round(dy));c.rotate(u*s.spin);
      c.drawImage(s.chip,-s.x,-s.y);c.restore();
    }
    if(age<1.32){
      const k=(age-.14)/1.18;
      glow(c,light,0,-23,68,Math.max(0,1-k*3));
      for(let i=0;i<32;i++){
        const a=i*2.4,r=(18+i%8*6)*Math.sqrt(k);
        c.globalAlpha=(1-k)*.92;
        px(c,i%3?light:'#fff4c7',Math.cos(a)*r,-27+Math.sin(a)*r*.65-18*k,1+i%2,2);
        if(k>.28&&i<14){
          c.globalAlpha=.27*Math.sin((k-.28)*4.36);
          oval(c,'#bfb2d1',Math.cos(a)*r*.7,Math.sin(a)*6-8*k,4+5*k,2+4*k);
        }
      }
    }
  }
  c.restore();
}
/* The monumental altar uses the game's original stone and brass palette,
   deliberately pixel-snapped so the tall relief shares the sprite artwork. */
let altarStonePattern;
function stoneFace(c,color,points){
 poly(c,color,points);
 if(moonMaterials.image.naturalWidth){
   if(!altarStonePattern){
     const tile=document.createElement('canvas'),size=moonMaterials.image.naturalWidth/3;
     tile.width=96;tile.height=96;
     tile.getContext('2d').drawImage(moonMaterials.image,0,size,size,size,0,0,96,96);
     altarStonePattern=c.createPattern(tile,'repeat');
   }
   if(altarStonePattern){
     c.save();c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();c.globalAlpha=.45;c.fillStyle=altarStonePattern;c.fillRect(-360,-400,720,500);c.restore();
   }
 }
}
// One overlapping thicket per four tiles. The slope of the roots follows
// the gate projection. Only the heartwood and drifting spores animate.
const heartwood=[[.245,.51],[.395,.69],[.42,.59],[.59,.63]];
function drawMorcantRoot(c,p,x,t){
 if(x%4!==2)return;
 const i=Math.min(3,Math.floor(hash(x,91,13)*4));
 const w=111,h=104+Math.floor(hash(x,79,8)*17),left=p.x-Math.round(w*.5+6),top=p.y-Math.round(h*.83-6);
 c.save();
 c.translate(left,top);
 c.save();c.translate(w*.5,h*.83);c.rotate(.48);oval(c,'#0b091a99',0,2,54,10);c.restore();
 if(rootWall.image.naturalWidth){
   c.drawImage(rootWall.image,(i%2)*256,(i>>1)*128,256,128,0,0,w,h);
 }else{
   poly(c,'#281e36',[[4,h*.61],[5,7],[w,h*.42],[w,h],[0,h*.61]]);
 }
 // Tapered rootlets break up the straight contact line against the nave.
 for(let k=0;k<4;k++){
   const s=hash(x,k,17),rx=12+k*17,ry=Math.round(h*.71+rx*.27);
   const tail=rx-6-Math.round(15*s),end=ry+9+Math.round(s*8);
   line(c,'#130f21ac',rx,ry-2,rx-3,ry+6,5);
   line(c,'#21192f',rx-3,ry+5,tail,end,2);
   line(c,'#534159',rx-4,ry+4,tail,end-1,1);
   line(c,'#1b152a',tail,end,tail-7,end-2,1);
 }
 const [u,v]=heartwood[i],cx=Math.round(w*u),cy=Math.round(h*v),pulse=.5+.5*Math.sin(t*2.7+x);
 glow(c,'#b544fa',cx,cy,15+6*pulse,.27+.18*pulse);
 gem(c,'#f0bdff',cx,cy,1+pulse);
 for(let k=0;k<4;k++){
   const f=(t*.42+hash(x,k,551))%1;
   c.globalAlpha=Math.sin(Math.PI*f)*.9;
   px(c,k%2?'#f1beff':'#c577ef',cx+Math.sin(t*1.6+x+k*2)*7,cy-5-f*28,1+(k%2),2);
 }
 c.restore();
}
function drawSanctuaryGate(c,x,y,state,t){
 const open=!!state.progress.sanctum;
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(.69,.69);
 // Twin gateposts and an illuminated keystone make the now-open passage obvious.
 for(const sign of [-1,1]){
   const a=sign*92;
   oval(c,'#0a0d17a1',a,0,35,14);
   px(c,'#333a43',a-19,-116,38,112);stoneFace(c,'#777b76',[[a-15,-110],[a+13,-110],[a+13,-8],[a-15,-8]]);
   for(let i=0;i<6;i++)px(c,'#313841',a-15,-94+i*16,28,2);
 }
 stoneFace(c,'#626966',[[-111,-115],[-88,-147],[0,-192],[88,-147],[111,-115],[91,-108],[69,-132],[0,-167],[-69,-132],[-91,-108]]);
 stoneFace(c,'#9d9b81',[[-111,-115],[-88,-147],[0,-192],[88,-147],[111,-115],[92,-128],[78,-146],[0,-182],[-78,-146],[-92,-128]]);
 diamond(c,open?'#ffe2a1':'#715b65',0,-174,12,13);
 if(open){glow(c,'#eaba6f',0,-129,92,.26+.06*Math.sin(t*2));glow(c,'#fef0b5',0,-174,25,.52);}
 else {
   for(let i=-5;i<=5;i++){const a=i*14;px(c,'#252a34',a-2,-101,4,101);px(c,'#6b6870',a,-99,2,96);}
   px(c,'#68565a',-78,-53,156,7);
 }
 rimLabel(c,open?'FIRST LIGHT SANCTUARY':'SANCTUARY SEALED',0,-204,open?'#ffe4aa':'#b2a1a5',11);
 c.restore();
}
// Thorns is a woodland trail. Bake the banks, root clusters and fern
// understory once per page so a dense treeline costs one clipped blit.
let thornBank;
function prepareThornTrail(){
  if(thornBank||!nature.image.naturalWidth)return;
  const m=MAPS.forest,random=seeded(47810),items=[];
  const put=(kind,x,y)=>{const seed=Math.floor(random()*999);if(!templeDecorClear('forest',x,y,kind))items.push({kind,x,y,seed});};
  for(let y=26;y<50;y++)for(let x=168;x<208;x++){
    if(m.tiles[y*m.width+x]!=='cliff')continue;
    const d=Math.abs(x+.5-188),a=x+.12+random()*.76,b=y+.12+random()*.76;
    if(d>6&&random()<.22){
      // The stairs project over the inside bank. Give the canopy a clean
      // silhouette at the edge of the plinth instead of cutting off its crown.
      const du=(a-188-b+24)*TX,dv=(a-188+b-24)*TY;
      const kind=random()<.6?'pine':'oak';
      if(Math.abs(du)<146 && dv<171)put('fern',a,b);
      else put(kind,a,b);
    }
    if(random()<.35||d<5.2){
      put(random()<.23?'rock':random()<.31?'moonFlowers':'fern',a,b);
      if(d<6)put(random()<.62?'fern':'mushroom',a,b+.63);
    }
  }
  for(let j=0;j<74;j++){
    const y=27+random()*25;
    put(j%5===0?'moonFlowers':'fern',188+(j%2?-1:1)*((y<32?3:4)-random()*.85),y);
  }
  const img=document.createElement('canvas');img.width=1336;img.height=772;
  const k=img.getContext('2d');k.imageSmoothingEnabled=false;
  const anchor=(x,y)=>({x:680+(x-188-y+38)*TX,y:468+(x-188+y-38)*TY});
  items.sort((a,b)=>a.x+a.y-b.x-b.y);
  for(const item of items){
    const {x,y}=anchor(item.x,item.y);
    if(!drawHollowwoodProp(k,item,x,y,0,glow))nocturneProp(k,nature.image,item,x,y,0,glow,oval);
  }
  thornBank=img;
}
function forestTrail(c,screen,onScreen,sorted,t){
  const p=screen(188,38);
  if(!onScreen(p,683,480,310))return;
  prepareThornTrail();
  if(thornBank){
    const x=p.x-680,y=p.y-468,dx=Math.max(0,x),dy=Math.max(0,y);
    const w=Math.min(c.canvas.width,x+thornBank.width)-dx,h=Math.min(c.canvas.height,y+thornBank.height)-dy;
    if(w>0&&h>0)c.drawImage(thornBank,dx-x,dy-y,w,h,dx,dy,w,h);
  }
  for(let i=0;i<22;i++){
    const x=p.x+Math.cos(i*5.91)*260+Math.sin(i+t*.8)*8,y=p.y+Math.sin(i*3.71)*96+Math.cos(i+t*.94)*6;
    const a=Math.sin(t*1.84+i*3);
    if(a>0&&x>0&&x<c.canvas.width&&y>0&&y<c.canvas.height){
      glow(c,'#e2ff74',x,y,10,.7*a);px(c,'#fbffac',x,y,1,1);
    }
  }
  for(const y of [35,43,49])for(const sign of [-1,1]){
    const x=188+3.65*sign,at=screen(x,y);
    if(onScreen(at,38,72,30))sorted.push({p:at,prop:{kind:'lamp',seed:y,x,y},d:x+y});
  }
}
function drawProp(c,p,x,y,state,t,deferNames){
  if(p.nativeBrazier){
    glow(c,'#ffc27c',x,y-49,26,.27+.06*Math.sin(t*7+p.x));
    environmentBrazier(c,x,y-43,t,25,p.x*.131+p.y*.071);
    return;
  }
  if(p.kind==='beacon'&&campHD(c,x,y,t+p.x*.41,state.zone,!!state.progress.campfires?.[p.id]))return;
  if(p.kind==='altar'){drawGreatBrazier(c,x,y,state.zone,t,state.progress.altar?1:0);return;}
  if(volcanic(state.zone)&&ashProp(c,p,x,y,state,t))return;
  if((state.zone==='coast'||state.zone==='salt')&&coastProp(c,p,x,y,state,t))return;
  if(p.kind==='seal'){wardSeal(c,p,x,y,state);return;}
  if(p.kind==='sanctuaryGate'){drawSanctuaryGate(c,x,y,state,t);return;}
  const {kind,seed}=p;
  if(style==='moonlit'){
    if(state.zone==='forest'&&drawHollowwoodProp(c,p,x,y,t,glow))return;
    const flip=(seed??0)%2===1&&kind!=='portal'&&kind!=='seal'&&kind!=='altar';
    if(nocturneProp(c,nature.image,p,x,y,t,glow,oval))return;
    if(isRuin(kind)&&groundedStone(c,kind,x,y,moonAtlas.image,seed??0,flip,t,p.id)){
      // Re-composite low foundation rubble and moss over the feet, so the
      // ruin's cutout edge actually intersects its surrounding vegetation.
      c.save();c.globalAlpha*=.83;ruinSprite(c,kind,x,y,moonMaterials.image,moonAtlas.image,seed??0,flip);c.restore();
      if(kind==='lamp'||kind==='moonBrazier')glow(c,'#ffc27c',x,y-33,29,.32+Math.sin(t*6+p.x)*.05);
      return;
    }
  }
  if(propAtlas.image.naturalWidth){
    const spruce=seed%3===0?3:0;
    const index={pine:spruce,oak:p.russet?2:1,rock:4,fern:5,mushroom:5,lamp:6,pillar:state.zone==='forest'?7:null}[kind];
    if(Number.isInteger(index)){
      const scale=.91+(seed??0)%5*.046;
      const width=Math.round(92*scale),height=Math.round(84*scale);
      c.save();
      c.translate(Math.round(x),Math.round(y));
      if(seed%2===1)c.scale(-1,1);
      if(index<=3)oval(c,'#101c1a75',0,0,index===3?16:24,7);
      const dx=-Math.round(width/2),dy=-Math.round(81*scale);
      c.drawImage(atlasSurfaces.get(propAtlas.image)??propAtlas.image,index%4*92,Math.floor(index/4)*84,92,84,dx,dy,width,height);
      if(kind==='lamp')glow(c,'#ffc283',0,-24,29,.36+Math.sin(t*7+p.x)*.05);
      c.restore();return;
    }
  }
  if(kind==='oak'||kind==='pine'){tree(c,x,y,seed,kind==='oak',p.russet);return;}
  if(kind==='rock'){
    oval(c,'#142421b8',x+2,y,11,4);
    poly(c,'#222b2c',[[x-9,y],[x-11,y-5],[x-5,y-12],[x+3,y-13],[x+8,y-8],[x+9,y-1],[x+1,y+2]]);
    poly(c,'#525e51',[[x-9,y-5],[x-4,y-11],[x+3,y-11],[x+8,y-7],[x+3,y-5],[x-3,y-3]]);
    px(c,'#72835e',x-5,y-9,5,2);return;
  }
  if(kind==='fern'||kind==='mushroom'){
    for(let j=0;j<3;j++){
      const xx=x+j*4-4,yy=y-j%2*3;
      px(c,kind==='fern'?'#627a55':'#8b6558',xx,yy-4,3,2);
      px(c,kind==='fern'?'#4a6748':'#a28b71',xx+1,yy-3,1,4);
    }
    return;
  }
  if(kind==='crystal'){
    for(let i=0;i<3;i++){
      const xx=x+(i-1)*4,h=6+(i===1?9:0);
      poly(c,'#504257',[[xx-3,y],[xx-3,y-h+4],[xx,y-h],[xx+3,y-h+4],[xx+3,y]]);
      px(c,'#9d80a9',xx-1,y-h+4,2,h-6);
    }
    glow(c,'#a484c3',x,y-7,16,.27);return;
  }
  if(kind==='pillar'){pillar(c,x,y);return;}
  if(kind==='tent'){
    canvasTent(c,x,y);return;
  }
  if(kind==='house'){
    oval(c,'#14201bb0',x,y,32,10);
    poly(c,'#4d4a40',[[x-27,y-7],[x-27,y-29],[x+3,y-42],[x+27,y-28],[x+27,y-9],[x+1,y+5]]);
    poly(c,'#302c2b',[[x-27,y-7],[x-27,y-29],[x+1,y-15],[x+1,y+5]]);
    poly(c,'#51434a',[[x-32,y-27],[x-19,y-52],[x+9,y-63],[x+31,y-32],[x+2,y-14]]);
    poly(c,'#765858',[[x-32,y-27],[x-19,y-52],[x+9,y-63],[x-1,y-35],[x+2,y-14]]);
    for(let i=0;i<5;i++)line(c,i%2?'#8d6b63':'#674f51',x-29+i*2,y-28-i*4,x-1+i*2,y-17-i*5);
    px(c,'#241d20',x+8,y-14,8,13);px(c,'#cc9057',x+19,y-20,5,6);return;
  }
  if(kind==='lamp'){px(c,'#58483a',x-1,y-17,3,18);px(c,'#a17d54',x-1,y-16,1,14);flame(c,x,y-18,t+p.x);return;}
  if(kind==='portal'){
    arch(c,x,y,t,p.id==='templedoor');
    if(p.id==='cavemouth'||p.id==='caveout'){
      const opening=[[-15,-3],[-15,-32],[-11,-41],[0,-50],[11,-41],[15,-32],[15,-3]].map(([u,v])=>[u/15,(v+26)/24]);
      caveVortex(c,x,y-26,15,24,t,opening);
    }
  }
  else if(kind==='beacon'){
    campfire(c,x,y,t,!!state.progress.campfires?.[p.id]);
  }else if(kind==='sign'){
    if(spoils.image.naturalWidth)return treasureSprite(c,5,x,y);
    px(c,'#574433',x-1,y-15,2,15);px(c,'#8e704d',x-8,y-17,15,7);px(c,'#c8a172',x-7,y-16,11,1);px(c,'#b99a6d',x-5,y-13,8,1);
  }else if(kind==='merchant'){
    oval(c,'#0e0a1f99',x,y,37,10);
    if(!civilian(c,p.id,x,y,t)&&p.id==='quartermaster'){
    if(market.image.naturalWidth){
      c.drawImage(market.image,0,0,112,112,Math.round(x)-48,Math.round(y)-91,96,96);
      glow(c,'#ffae55',x-34,y-60,32,.4+.07*Math.sin(t*4));
    }else canvasTent(c,x,y);}
    if(!deferNames)rimLabel(c,p.name??'OrrinÃ¢â‚¬â„¢s shop',x,y-(p.id==='quartermaster'?96:80),'#ffdc8e',13);
  }else if(kind==='npc'){
    civilian(c,p.id,x,y,t);
    if(!deferNames)rimLabel(c,p.name,x,y-64,'#ffe3a6',13);
  }else if(kind==='rune'||kind==='brazier'||kind==='cache'){
    const active=kind==='rune'?state.progress.runes||RUNE_ORDER.indexOf(p.name)<state.runeCount:kind==='brazier'?state.progress.braziers||state.wicks[p.id]>state.time:state.progress.caches[p.id];
    if(kind==='rune'){
      diamond(c,'#545360',x,y,14,7);
      diamond(c,active?'#f3bd77':'#978cbe',x,y-3,6,4);
      if(active)glow(c,'#f6c378',x,y-4,29,.4);
      if(p.name==='Root'){px(c,'#f1ddbd',x,y-6,1,5);px(c,'#f1ddbd',x-2,y-4,5,1);}
      if(p.name==='Moon'){px(c,'#f1ddbd',x-1,y-6,2,4);px(c,'#605a77',x,y-6,1,3);}
      if(p.name==='Ember')px(c,'#f1ddbd',x,y-6,2,4);
    }else if(kind==='cache'){
      if(drawVault(c,state.zone,!!active,x,y,t))return;
      if(spoils.image.naturalWidth)return treasureSprite(c,active?1:0,x,y);
      px(c,'#332821',x-8,y-7,16,7);px(c,'#976b49',x-9,y-10,18,4);
      px(c,active?'#5c481f':'#e4b46d',x-1,y-7,3,4);
    }else{
      if(spoils.image.naturalWidth){treasureSprite(c,7,x,y);if(active)flame(c,x,y-26,t+p.x);return;}
      diamond(c,'#625660',x,y,8,4);px(c,'#4c414a',x-3,y-12,6,12);
      px(c,'#936a55',x-6,y-14,12,4);
      if(active)flame(c,x,y-14,t+p.x);
    }
  }
}
// Roster previews use the idle Hollowwood husk, with no simulated enemy AI.
export function drawPreviewEnemy(c,x,y,t,hitAge,status){
  const recoil=hitAge>=0&&hitAge<.24?Math.sin(Math.PI*hitAge/.24):0;
  const target={id:7,kind:'husk',zone:'forest',facing:Math.PI,step:0,attackAt:-10};
  if(status&&hitAge>=0&&hitAge<.61)target[status]=t+.61-hitAge;
  c.save();c.translate(Math.round(x+recoil*3),Math.round(y-recoil*2));c.scale(.68,.68);
  enemySprite(c,target,0,0,t,t,.45);
  c.restore();
}
export function enemySprite(c,e,x,y,t,runTime,density=1){
  if(drawRegionalEnemy(c,e,x,y,t,runTime))return;
  if(volcanic(e.zone)&&ashCreature(c,e,x,y,t,runTime,density))return;
  if(coastCreature(c,e,x,y,t,runTime,density))return;
  const side=Math.cos(e.facing)-Math.sin(e.facing)>0?1:-1;
  const index=enemyKinds.indexOf(e.kind),sheet=strikes[index>>2]?.image;
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(side,1);
  if(sheet?.naturalWidth){
    const height=enemyHeights[e.kind];
    oval(c,'#10151b96',0,0,height*.36,height*.12);
    drawFoe(c,e,index,sheet,t,runTime,density,fastMobileArt());c.restore();return;
  }
  const pulse=Math.floor(t*7+e.id)%2;
  const color=ENEMIES[e.kind].color;
  if(creatures.image.naturalWidth||enemyAtlas.image.naturalWidth){
    const index=enemyKinds.indexOf(e.kind),height=enemyHeights[e.kind];
    const size=e.guardian?1.12:1;
    const hover=e.kind==='wisp'?8:e.kind==='bat'?11:0;
    const flying=hover>0;
    const sway=flying?Math.sin(t*3+e.id)*2:Math.abs(e.step)*.72;
    oval(c,'#10151b96',0,0,height*.29,height*.1);
    if(e.guardian)glow(c,e.guardian.color,0,-25,49,.35);
    if(e.kind==='wisp')glow(c,'#8aa9ff',2,-25,44,.51);
    const anticipating=e.castUntil>runTime;
    c.translate(anticipating?-2:0,-Math.round(hover+sway));
    c.scale(size,size*(anticipating?.94:1));
    if(creatures.image.naturalWidth)nocturneTile(c,creatures.image,index,0,0);
    else c.drawImage(atlasSurfaces.get(enemyAtlas.image)??enemyAtlas.image,index%4*112,Math.floor(index/4)*118,112,118,-56,-113,112,118);
    if(e.kind==='boss'&&e.phase>1)glow(c,e.phase===3?'#ffce7d':'#f19270',11,-51,25,.3);
    c.restore();
    return;
  }
  if(e.kind==='wolf'){
    oval(c,'#121820af',0,0,14,4);
    poly(c,'#211e2a',[[-19,-12],[-13,-15],[-9,-12],[-4,-15],[6,-15],[12,-19],[18,-16],[19,-11],[12,-8],[9,-6],[8,0],[5,0],[4,-5],[-4,-4],[-7,-1],[-10,-1],[-9,-8]]);
    poly(c,'#61586d',[[-14,-13],[-8,-11],[-5,-14],[8,-13],[12,-17],[17,-14],[11,-9],[7,-7],[-7,-7]]);
    px(c,color,-7,-13,8,2);px(c,'#efb485',14,-14,2,1);
    px(c,'#514858',-8,-5,2,4+pulse);px(c,'#72657b',6,-5,2,4-pulse);
  }else if(e.kind==='wisp'||e.kind==='bat'){
    const z=e.kind==='wisp'?17+pulse:15+pulse*2;
    oval(c,'#121820ab',0,0,9,3);
    if(e.kind==='wisp'){
      glow(c,'#8ce4da',0,-z,27,.36);
      poly(c,'#366b70',[[-8,-z],[-3,-z-8],[3,-z-12],[2,-z-5],[8,-z-3],[7,-z+3],[2,-z+7],[-1,-z+12],[-4,-z+5]]);
      diamond(c,'#87d8cb',0,-z,5,6);px(c,'#d9f5d4',-1,-z-2,2,3);
    }else{
      poly(c,'#3d3246',[[-21,-z-4-pulse*5],[-19,-z+5],[-12,-z+2],[-8,-z+6],[-3,-z+3],[2,-z+6],[9,-z+2],[17,-z+5],[21,-z-4-pulse*5],[6,-z-2],[-5,-z-3]]);
      poly(c,color,[[-19,-z-3-pulse*5],[-7,-z-2],[-3,-z+3],[-12,-z]]);
      poly(c,color,[[4,-z+3],[8,-z-2],[19,-z-3-pulse*5],[13,-z]]);
      px(c,'#d49380',-3,-z,2,1);px(c,'#d49380',2,-z,2,1);
    }
  }else if(e.kind==='spider'){
    oval(c,'#131719a6',0,0,15,5);
    for(let i=0;i<4;i++){
      const yy=-10+i*3;
      line(c,'#543d3a',-4,yy,-11-i,yy-3,2);line(c,'#906b54',-11-i,yy-3,-17+i,yy+2+pulse,1);
      line(c,'#543d3a',4,yy,11+i,yy-3,2);line(c,'#906b54',11+i,yy-3,17-i,yy+3-pulse,1);
    }
    oval(c,'#604a42',-2,-9,7,6);oval(c,'#8b6b55',-3,-11,5,3);oval(c,'#6e4a42',5,-6,5,4);
    px(c,'#f5a97e',7,-8,2,1);px(c,'#f5a97e',8,-5,2,1);
  }else{
    const scale=e.kind==='boss'?2.5:e.kind==='brute'?1.62:1;
    c.scale(scale,scale);
    oval(c,'#111319aa',0,0,15,4);
    const wood=e.kind!=='knight',base=wood?'#463c38':'#3a3a4d',highlight=wood?'#74604b':'#705f75';
    poly(c,'#1c1a23',[[-13,-19],[-9,-26],[-5,-28],[-5,-34],[-2,-38],[4,-38],[7,-31],[6,-26],[12,-22],[15,-9],[11,-5],[8,-7],[7,0],[-7,0],[-8,-6],[-13,-5]]);
    px(c,base,-6,-12,5,11);px(c,highlight,3,-12,4,10);
    poly(c,base,[[-12,-20],[-8,-25],[-1,-28],[9,-25],[13,-20],[7,-10],[-6,-8]]);
    poly(c,highlight,[[-9,-21],[-7,-24],[4,-25],[8,-21],[4,-15],[-7,-14]]);
    px(c,color,-10,-23,5,2);px(c,color,7,-22,5,2);
    px(c,base,-13,-17,4,10);px(c,highlight,10,-16,4,9);
    px(c,highlight,-5,-33,11,7);px(c,color,-3,-37,7,4);
    px(c,'#261e26',-4,-31,10,3);px(c,'#f0a177',0,-31,5,1);
    if(wood){
      for(const dir of [-1,1]){
        poly(c,base,[[dir*3,-33],[dir*9,-44],[dir*12,-47],[dir*11,-39],[dir*16,-43],[dir*14,-35],[dir*5,-31]]);
        line(c,color,dir*5,-34,dir*11,-44);
        px(c,'#8a7657',dir*8-2,-23,4,2);
      }
    }else{
      px(c,'#b5aabd',-4,-34,8,2);line(c,color,11,-9,21,-27,3);line(c,'#b98b6d',8,-14,15,-10,2);
    }
    if(e.kind==='boss'){
      glow(c,'#e78a60',0,-20,19,.38);
      gem(c,e.phase===3?'#fbe48d':'#f6a374',1,-20,4);
      px(c,'#df956b',-7,-9,3,1);px(c,'#df956b',6,-12,4,1);
    }
  }
  c.restore();
}
function hazardRing(c,x,y,r,color,t,style,ally=false){
  const rx=r*TX*1.39,ry=r*TY*1.39;
  if(rx<.1)return;
  oval(c,style==='wildfire'?'#ff722644':ally?'#82bc8e35':'#d257453c',x,y,rx,ry);
  c.save();c.strokeStyle=style==='wildfire'?'#ffb35c':color;c.globalAlpha=.75;c.lineWidth=1.4;
  c.setLineDash(style==='roots'?[4,3]:[]);c.lineDashOffset=0;
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.stroke();c.restore();
}
const mobileLabels=new Map();
function rimLabel(c,text,x,y,color='#efe0c5',size=10){
  if(fastMobileArt()){
    const key=size+':'+color+':'+text;
    let img=mobileLabels.get(key);
    if(!img){
      img=document.createElement('canvas');const cc=img.getContext('2d');cc.font='bold '+size+'px system-ui';
      img.width=Math.ceil(cc.measureText(text).width)+10;img.height=Math.ceil(size*1.5)+8;
      cc.font='bold '+size+'px system-ui';cc.textAlign='center';cc.lineWidth=size>=12?4:3;cc.strokeStyle='#080e20';
      cc.strokeText(text,img.width/2,size+4);cc.fillStyle=color;cc.fillText(text,img.width/2,size+4);
      if(mobileLabels.size>=192)mobileLabels.delete(mobileLabels.keys().next().value);
      mobileLabels.set(key,img);
    }else{mobileLabels.delete(key);mobileLabels.set(key,img);}
    c.drawImage(img,Math.round(x-img.width/2),Math.round(y-size-4));return;
  }
  c.font='bold '+size+'px system-ui';c.textAlign='center';c.lineWidth=size>=12?4:3;c.strokeStyle='#080e20';
  c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y);
}

// Cache ground in small projected chunks; only visible chunks are composited each frame.
const terrainChunks=new Map(), propBuckets=new Map();
function buckets(map){
  if(propBuckets.has(map.zone))return propBuckets.get(map.zone);
  const result=new Map();
  for(const prop of map.props){
    if(prop.kind==='seal'||prop.kind==='beacon')continue; // Run-specific sites use the live progress list.
    const k=Math.floor(prop.x/CHUNK)+','+Math.floor(prop.y/CHUNK);
    if(!result.has(k))result.set(k,[]);
    result.get(k).push(prop);
  }
  propBuckets.set(map.zone,result);return result;
}
// Lighting, cracks and ivy are fixed in world space. Reuse their composite
// across frames, while the original gate check still controls visibility.
const masonryCache=new Map();
function masonry(c,map,x,y,p,type){
  const key=map.zone+':'+type+':'+x+':'+y+':'+Boolean(moonPixels);
  let face=masonryCache.get(key);
  if(!face){
    face=document.createElement('canvas');face.width=44;face.height=54;
    const ink=face.getContext('2d');ink.imageSmoothingEnabled=false;
    paintMasonry(ink,map,x,y,{x:22,y:36},type);
    masonryCache.set(key,face);
    if(masonryCache.size>192)masonryCache.delete(masonryCache.keys().next().value);
  }
  c.drawImage(face,Math.round(p.x)-22,Math.round(p.y)-36);
}
function paintMasonry(c,map,x,y,p,type){
  const gate=type==='gate',height=gate?19:23;
  const sx=Math.round(p.x),sy=Math.round(p.y);
  for(const side of [-1,1]){
    c.save();c.translate(sx,sy+TY);c.transform(side,-TY/TX,0,1,0,0);
    px(c,'#191b33',0,-height,TX, height);
    if(gate){
      for(let j=1;j<TX;j+=5){
        px(c,'#83614e',j,-height,3,height);px(c,'#c49863',j,-height,1,height);
      }
      for(let j=-height+4;j<=-4;j+=8){
        px(c,'#614134',0,j-1,TX,3);px(c,'#bd8d63',0,j,TX,1);
        px(c,'#ecc376',6,j,1,1);
      }
    }else{
      for(let j=0;j<height;j+=6){
        const length=j%12?6:12;
        for(const [dx,w] of [[0,length],[length,TX-length]]){
          const n=hash(x+dx,y+j,103);
          px(c,side===1?'#34334d':n>.5?'#54546c':'#464962',dx,-height+j,w-1,5);
          px(c,side===1?'#494e6b':'#777690',dx,-height+j,w-1,1);
          if(n>.7)px(c,'#252a47',dx+1,-height+j+4,2,1);
          if(n>.4)px(c,'#b8b5cb55',dx+1,-height+j,2,1);
          px(c,'#17193355',dx+w-3,-height+j+2,2,2);
        }
      }
    }
    c.restore();
  }
  c.drawImage(texturedTile(map,x,y,type),sx-18,sy-height-9,36,20);
  line(c,'#9794b8',sx-TX,sy-height,sx,sy-height+TY);
  line(c,'#2d2c47',sx,sy-height+TY,sx+TX,sy-height);
  if(gate){
    const tone=x%3===0?'#ecd3a1':'#ca915d';
    diamond(c,'#4e3147',sx,sy-height,8,5);
    diamond(c,tone,sx,sy-height,6,3);
    diamond(c,'#563148',sx,sy-height,4,2);
    px(c,'#fbd291',sx,sy-height-3,1,6);
  }else if(hash(x,y,82)>.46){
    if(hash(x,y,82)>.74)masonryIvy(c,sx,sy-height,x,y);
    for(let j=0;j<12;j++){
      const u=hash(x+j,y,19)*8,v=hash(x,y+j,46)*8;
      px(c,j%3?'#495936':'#82914a',sx-u,sy-height+8-u*.5+v,2,2);
    }
  }
}
const chunkKey=(map,bx,by)=>style+':'+Boolean(moonPixels)+':'+fastMobileArt()+':'+map.zone+':'+bx+':'+by;
function terrainChunk(map,bx,by,progress){
  const key=chunkKey(map,bx,by);
  // A different lobby may revisit the same chunk with its bridge still lava.
  // Only rebuild affected chunks when the world changes, in either direction.
  const cached=terrainChunks.get(key);
  if(cached&&(!cached.bridge||cached.forged===ashKeyForged(progress))&&(!cached.gate||cached.open===!!progress.runes)){
    // Re-entering an older zone must not immediately evict its warmed chunks.
    terrainChunks.delete(key);terrainChunks.set(key,cached);
    return cached;
  }
  const ashZone=volcanic(map.zone);
  let bridge=false,gate=false;
  const x0=bx*CHUNK,y0=by*CHUNK;
  const u=(x0-y0-CHUNK)*TX,v=(x0+y0)*TY;
  const surface=document.createElement('canvas');
  surface.width=CHUNK*2*TX+4;surface.height=CHUNK*2*TY+4;
  const cc=surface.getContext('2d');cc.imageSmoothingEnabled=false;const dynamic=[];
  let bedrock=null;
  for(let y=y0;y<Math.min(map.height,y0+CHUNK);y++)for(let x=x0;x<Math.min(map.width,x0+CHUNK);x++){
    const type=map.tiles[y*map.width+x];
    if(!type||type==='void')continue;
    const underBridge=map.zone==='cinder'&&x>=164&&x<172&&y>=27&&y<58;
    const thicket=map.zone==='forest'&&x>=168&&x<208&&y>=26&&y<50&&type==='cliff';
    const floor=thicket?'moss':underBridge?'lava':type==='wall'?({forest:'cliff',coast:'water',cinder:'lava'}[map.zone]??type):type;
    const tile=texturedTile(map,x,y,floor,progress);
    if(type==='ashbridge'||map.zone==='cinder'&&(
        map.tiles[y*map.width+x-1]==='ashbridge'||map.tiles[y*map.width+x+1]==='ashbridge'||
        map.tiles[(y-1)*map.width+x]==='ashbridge'||map.tiles[(y+1)*map.width+x]==='ashbridge'))bridge=true;
    if(type==='ashgate')gate=true;
    if(!fastMobileArt()&&!ashZone&&style==='moonlit'&&map.zone!=='forest'&&directions.some(([dx,dy])=>map.tiles[(y+dy)*map.width+x+dx]==='void')){
      if(!bedrock){
        const base=document.createElement('canvas');base.width=surface.width+36;base.height=surface.height+65;
        bedrock=base.getContext('2d');bedrock.imageSmoothingEnabled=false;bedrock.translate(18,30);
      }
      const gx=(x-y)*TX-u-16,gy=(x+y+1)*TY-v-7;
      for(const [dx,dy] of directions){
        if(map.tiles[(y+dy)*map.width+x+dx]!=='void')continue;
        const high=dx+dy<0;
        const dxTile=(dx-dy)*TX*.52,dyTile=(dx+dy)*TY*.52;
        const reach=7+Math.floor(hash(x+dx,y+dy,18)*6);
        for(let n=reach;n>0;n--){
          bedrock.globalAlpha=.12+.69*(1-n/reach);
          const drift=Math.floor(hash(x+n,y)*3);
          bedrock.drawImage(tile,gx+dxTile+drift,gy+dyTile+n*(high?-2:2),36,20);
        }
        if(map.zone==='cave'){
          bedrock.globalAlpha=1;
          basalt(bedrock,gx+dxTile+18,gy+dyTile+9,x,y,high);
        }
      }
    }
    cc.drawImage(tile,Math.round((x-y)*TX-u)-18+2,Math.round((x+y+1)*TY-v)-9+2,36,20);
    if(map.zone==='forest'&&style==='moonlit')drawHollowwoodTileDetail(cc,map,x,y,floor,Math.round((x-y)*TX-u)-18+2,Math.round((x+y+1)*TY-v)-9+2);
    const quay=(type==='saltstone'||type==='saltinlay'||type==='boardwalk')&&
      (map.tiles[y*map.width+x+1]==='water'||map.tiles[(y+1)*map.width+x]==='water');
    if(ashZone?ashMovingTiles.has(floor):quay||floor==='wall'||floor==='gate'||floor==='saltgate'||floor==='water'){
      dynamic.push({x,y,type:floor,u:(x-y)*TX,v:(x+y+1)*TY,waterRipple:mobileBudget&&floor==='water'?hash(x,y,74):0});
    }
  }
  const chunk={surface,u:u-2,v:v-2,dynamic,bedrock:bedrock?.canvas};
  if(bridge){chunk.bridge=true;chunk.forged=ashKeyForged(progress);}
  if(gate){chunk.gate=true;chunk.open=!!progress.runes;}
  terrainChunks.set(key,chunk);
  if(terrainChunks.size>(fastMobileArt()?140:272))terrainChunks.delete(terrainChunks.keys().next().value);
  return chunk;
}
// Keep the exact same projection, clipping and terrain order during loading
// and live play. Extra padding is used only when preparing the arrival area.
function visitGround(map,progress,me,w,h,shiftX,shiftY,visibleProps,visit,extra=0){
  const zone=map.zone,chunkProps=buckets(map);
  // A ladder spans 14 world squares on each axis. Include both landings
  // while the camera is partway over a terrace, even on a narrow viewport.
  const bound=Math.ceil((w+extra*2)/TX/4+(h+extra*2)/TY/4)+(12);
  const marginY=(zone==='cinder'||zone==='salt'||zone==='ash'?310:zone==='temple'?480:zone==='forest'||zone==='coast'?240:190)+extra;
  const marginX=(zone==='coast'?232:zone==='temple'?480:155)+extra;
  const minBX=Math.max(0,Math.floor((me.x-bound)/CHUNK)),maxBX=Math.min(Math.ceil(map.width/CHUNK)-1,Math.floor((me.x+bound)/CHUNK));
  const minBY=Math.max(0,Math.floor((me.y-bound)/CHUNK)),maxBY=Math.min(Math.ceil(map.height/CHUNK)-1,Math.floor((me.y+bound)/CHUNK));
  const pad=(zone==='forest'?12:zone==='temple'&&progress.morcantArenaLocked?100:52)+extra;
  for(let by=minBY;by<=maxBY;by++)for(let bx=minBX;bx<=maxBX;bx++){
    const left=(bx*CHUNK-by*CHUNK-CHUNK)*TX+shiftX,top=(bx+by)*CHUNK*TY+shiftY;
    if(left>w+marginX||left+CHUNK*2*TX<-marginX||top>h+marginY||top+CHUNK*2*TY<-marginY)continue;
    const props=chunkProps.get(bx+','+by);
    if(props)visibleProps.push(...props);
    // Tall props above use wider bounds than the ground below.
    const cx=left+CHUNK*TX,cy=top+CHUNK*TY;
    const dx=Math.max(0,-cx-pad,cx-w-pad),dy=Math.max(0,-cy-pad,cy-h-pad);
    if(dx*TY+dy*TX<=CHUNK*TX*TY)visit(bx,by);
  }
}
// Extents from each sprite's ground anchor: half-width, height above, spill
// below. Reserve room for the lighthouse beam, smoke, labels and shadows.
const sceneryBounds={
  altar:[170,300,60],
  offering:[76,132,26],
  coral:[31,50,16],kelp:[31,48,16],driftwood:[32,35,17],piling:[28,35,17],
  saltSpire:[58,137,38],saltArch:[96,158,35],lighthouse:[232,168,70],wreck:[96,122,35],
  tideMill:[104,162,38],fishHut:[90,156,38],smoker:[65,144,32],waypost:[43,72,33],
  fern:[51,92,30],rock:[55,95,32],moonFlowers:[52,88,32],crystal:[76,125,33],
  pine:[92,154,32],oak:[92,154,32],house:[106,180,32],lamp:[55,110,40],
  obsidian:[37,74,28],ashTree:[53,101,26],chainPost:[34,54,26],vent:[40,70,30],
  chimney:[55,178,30],furnace:[75,169,45],ashArch:[88,163,32],
  ladder:[95,95,34],drop:[95,95,34],sign:[37,43,19],cache:[35,47,20]
};
export function createView(canvas) {
  const c=canvas.getContext('2d',{alpha:!mobileBudget});
  let logicalW=1,logicalH=1, stageView=null, frameKey='';
  let cssWidth=1,cssHeight=1,viewportDirty=true,markerAt=-Infinity,viewportRevision=-1,cameraViewportRevision=-1;
  if(mobileBudget){
    if(globalThis.ResizeObserver)new ResizeObserver(()=>{viewportDirty=true;}).observe(canvas);
    window.addEventListener('resize',()=>{viewportDirty=true;});
  }
  const nativeKinds=[["pine","oak","rock","house","moonWall","moonArch","moonTallArch","moonFallen","moonStatue","pillar","crystal","fern","moonFlowers","lamp"],["fishHut","tideMill","hoist","smoker","netRack","leviathanBones","seaGraves","waypost","lamp","piling","saltSpire","coral","kelp","wreck","driftwood","organ","saltArch","pillar"],["ashHouse","ashTree","obsidian","furnace","vent","ashArch","lamp","chainPost","chimney"]].map(k=>new Set(k));
  const tidalOverlays=new Set(["fishHut","tideMill","smoker","wreck","saltSpire"]);
  const hdZones={forest:1,cave:2,temple:3,coast:4,salt:5,cinder:6,ash:7};
  function hdView(map,me,progress,w,h,shiftX,shiftY,paused){
    const z=hdZones[map.zone];
    const next=[z,Math.round(camera.u*100),Math.round(camera.v*100),w,h,+(z===6&&ashKeyForged(progress)),+!!paused].join(',');
    if(frameKey!==next){
      console.log('HF_CAM:'+next); frameKey=next;
    }
    // Ground is now resident in Unreal. Only query the animated 2D interactions
    // and portraits that fall inside the original isometric camera and overscan.
    if(stageView&&stageView.map===map&&stageView.w===w&&stageView.h===h&&
        Math.abs(shiftX-stageView.x)<45&&Math.abs(shiftY-stageView.y)<45)return stageView;
    const props=[],dynamic=[];
    visitGround(map,progress,me,w,h,shiftX,shiftY,props,(a,b)=>{
      if(z!==3 && z!==5 && z!==7)return;
      for(let y=b*CHUNK;y<Math.min(map.height,(b+1)*CHUNK);y++)for(let x=a*CHUNK;x<Math.min(map.width,(a+1)*CHUNK);x++){
        const type=map.tiles[y*map.width+x];
        if(type==='gate'||type==='ashgate'||type==='saltgate')dynamic.push({x,y,type,u:(x-y)*TX,v:(x+y+1)*TY});
      }
    },53);
    const group=z<=3?0:z<=5?1:2;
    stageView={map,x:shiftX,y:shiftY,w,h,dynamic,props:props.filter(p=>!nativeKinds[group].has(p.kind)||group===2||group===1&&tidalOverlays.has(p.kind)||group===0&&p.kind==="lamp").map(p=>group===0&&p.kind==="lamp"?{...p,nativeBrazier:true}:p)};
    return stageView;
  }
  const reticle=document.getElementById('cursor-ring');
  // UI markers have a dedicated full-DPR transparent layer. The pixel-art
  // world remains low-resolution, but objective arrows stay sharp and readable.
  let markerCanvas=null,markerContext=null;
  if(canvas.id==='scene'&&canvas.parentElement){
    markerCanvas=canvas.parentElement.querySelector('#objective-markers')??document.createElement('canvas');
    markerCanvas.id='objective-markers';markerCanvas.setAttribute('aria-hidden','true');
    markerCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:auto';
    if(!markerCanvas.parentElement)canvas.parentElement.insertBefore(markerCanvas,canvas.parentElement.querySelector('.game-hud'));
    markerContext=markerCanvas.getContext('2d');
  }
  function clearMarkerLayer(){
    if(!markerCanvas)return;
    const dpr=surfaceScale(mobileBudget,window.devicePixelRatio).marker,w=Math.max(1,Math.round(cssWidth*dpr)),h=Math.max(1,Math.round(cssHeight*dpr));
    if(markerCanvas.width!==w||markerCanvas.height!==h){markerCanvas.width=w;markerCanvas.height=h;}
    markerContext.setTransform(1,0,0,1,0,0);markerContext.clearRect(0,0,w,h);
  }
  const camera={u:0,v:0,zone:null};
  const guestMotion=new GuestMotion(),remotePlayout=new RemotePlayout();
  const receiveBlessings=blessingReceipts();
  let cleansingAge=cleansingClock();
  const tracks=new Map();let vignetteKey='',vignette;
  let climbing='';
  let renderedHero=null;
  const pointer=(clientX,clientY,weapon=false)=>worldPointer(clientX,clientY,
    canvas.getBoundingClientRect(),camera,logicalW,logicalH,climbing,weapon?renderedHero:null);
  function ground(x,y){return {x:(x-y)*TX-camera.u+logicalW/2,y:(x+y)*TY-camera.v+logicalH*.51};}
  function screen(x,y){const p=ground(x,y);if(climbing)p.y-=lift(climbing,x,y);return p;}
  function smooth(entity,dt,t,networkGuest=false,stamp=null,predicted=null,buffered=null){
    if(predicted)entity=predicted;
    if(!tracks.has(entity.id))tracks.set(entity.id,{x:entity.x,y:entity.y,step:0,walkPhase:0,motion:0});
    const p=tracks.get(entity.id);
    const d=distance(p,entity),f=1-Math.exp(-dt*26),oldX=p.x,oldY=p.y;
    if(predicted){delete p.netStamp;p.x=entity.x;p.y=entity.y;}
    else if(networkGuest&&buffered){delete p.netStamp;p.x=buffered.x;p.y=buffered.y;}else if(networkGuest)blendNetworkPosition(p,entity,t,stamp);
    else{delete p.netStamp;if(d>5||d<.001){p.x=entity.x;p.y=entity.y;}else{p.x+=(entity.x-p.x)*f;p.y+=(entity.y-p.y)*f;}}
    const dx=p.x-oldX,dy=p.y-oldY,travel=Math.hypot(dx,dy);
    if(travel<2){p.walkPhase=(p.walkPhase+travel*(entity.classId?2.05:3.75))%(Math.PI*2);p.motion+=(Math.min(1,travel/Math.max(.001,dt)/3)-p.motion)*(1-Math.exp(-dt*15));}
    else{p.motion=0;p.walkPhase=0;}
    if(Math.abs(dx-dy)>.002&&travel<2)p.moveSide=dx-dy>=0?1:-1;
    p.step=d>.022?Math.round(Math.sin(p.walkPhase)*2):0;
    p.seen=t;
    if(entity.traverse?.kind==='drop')p.landing=entity.traverse;
    if(p.landing&&(visualTime>p.landing.end+.34||visualTime<p.landing.start||entity.down))p.landing=null;
    return {...entity,landing:p.landing,x:p.x,y:p.y,step:p.step,walkPhase:p.walkPhase,motion:p.motion,moveSide:p.moveSide,du:(dx-dy)*TX,dv:(dx+dy)*TY};
  }
  let markerHudTime=-Infinity,markerHudDimensions='',markerHudRects=[];
  function markerHudBounds(w,h,t){
    const key=w+':'+h+':'+(document.querySelector('#mini-button')?.dataset.expanded??'');
    if(t-markerHudTime<(mobileBudget?.125:.065)&&t>=markerHudTime&&key===markerHudDimensions)return markerHudRects;
    markerHudTime=t;markerHudDimensions=key;markerHudRects=[];
    const base=canvas.getBoundingClientRect(),pad=12;
    if(!base.width||!base.height)return markerHudRects;
    for(const node of document.querySelectorAll('.game-header,.quest-hud,.right-hud,.boss-hud,.lower-hud > *,.touch-stick')){
      if(node.hidden||node.getClientRects().length===0)continue;
      const b=node.getBoundingClientRect();
      if(!b.width||!b.height)continue;
      markerHudRects.push({left:b.left-base.left-pad,right:b.right-base.left+pad,top:b.top-base.top-pad,bottom:b.bottom-base.top+pad});
    }
    return markerHudRects;
  }
  let lastTime=-1,visualTime=0,arrivalAt=-100;
  const touchViewport=globalThis.matchMedia?.('(pointer: coarse)');
  function fitViewport(force=false){
    if(mobileBudget&&!force&&!viewportDirty&&logicalW>1&&viewportRevision===mobileQualityRevision()&&cameraViewportRevision===cameraZoomRevision())return;
    viewportRevision=mobileQualityRevision();cameraViewportRevision=cameraZoomRevision();
    viewportDirty=false;cssWidth=canvas.clientWidth;cssHeight=canvas.clientHeight;
    // Match the art's own pixel grid at normal zoom. CSS scales the final
    // composite once, so individual sprites don't shimmer during camera pans.
    const resolution=globalThis.__hfWide?Math.min(cssWidth/1760,cssHeight/970):cameraScale(cssWidth,cssHeight,touchViewport?.matches);
    const width=Math.round(cssWidth/resolution),height=Math.round(cssHeight/resolution);
    logicalW=canvas.hfWidth=Math.max(1,width);logicalH=canvas.hfHeight=Math.max(1,height);
    const k=mobileBudget?mobileRenderScale():mobileGraphics()==='performance'?1:surfaceScale(false).world;
    const pw=Math.max(1,Math.round(k*logicalW)),ph=Math.max(1,Math.round(k*logicalH));
    if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
    c.setTransform(pw/logicalW,0,0,ph/logicalH,0,0);
    c.imageSmoothingEnabled=false;
  }
  // One static terrain blit per frame. Rebuild only on a change to the
  // terrain or when the camera leaves the 48px overscan strip. Keep water,
  // fire, shadows and depth-sorted scenery on their live passes.
  let groundView;
  // While walking, fill the next leading edge a chunk at a time between
  // frames. Never queue a second camera view or keep working after a turn.
  function prepareLeadingEdge(view,me,progress,dx,dy,border){
    const job= view.warmSerial=(view.warmSerial??0)+1;
    const {map,w,h,x,y}=view,scale=(border+6)/Math.max(Math.abs(dx),Math.abs(dy));
    const aheadX=x+Math.round(dx*scale),aheadY=y+Math.round(dy*scale),queue=[];
    visitGround(map,progress,me,w,h,aheadX,aheadY,[],(bx,by)=>{
      if(!terrainChunks.has(chunkKey(map,bx,by)))queue.push([bx,by]);
    },border+2);
    const schedule=globalThis.requestIdleCallback?
      fn=>mobileBudget?globalThis.requestIdleCallback(fn):globalThis.requestIdleCallback(fn,{timeout:48}):fn=>setTimeout(fn,8);
    function next(idle){
      if(groundView!==view||document.hidden||!queue.length||mobileBudget&&view.warmSerial!==job)return;
      if(mobileBudget&&idle&&idle.timeRemaining()<2.5){schedule(next);return;}
      const [bx,by]=queue.shift();
      terrainChunk(map,bx,by,progress);
      if(queue.length)schedule(next);
    }
    if(queue.length)schedule(next);
  }
  // Consider a destination only when the overscan window changes. No timers
  // or distance checks run from the normal frame loop. Keep only a small key
  // after completion so the queue does not retain a gameplay snapshot.
  const doors=new WeakMap();
  let warming=null;
  function prepareApproach(view,me,progress){
    if(!globalThis.requestIdleCallback||!globalThis.requestAnimationFrame)return;
    const {map,w,h}=view;
    let list=doors.get(map);
    if(!list){
      list=map.props.filter(p=>p.kind==='portal'&&p.arrival&&MAPS[p.to]);
      doors.set(map,list);
    }
    const door=list.find(p=>(p.x-me.x)**2+(p.y-me.y)**2<=(warming?.door===p?27:21)**2);
    if(!door){warming=null;return;}
    const dest=MAPS[door.to],at=door.arrival;
    const layout=dest.zone==='ash'&&!!progress.runes;
    if(warming?.door===door&&warming.w===w&&warming.h===h&&warming.layout===layout&&warming.moon===view.moon)return;
    const job=warming={door,w,h,layout,moon:view.moon};
    const tasks=[],nearby=[];
    const sx=w/2-(at.x-at.y)*TX,sy=h*.51-(at.x+at.y)*TY;
    let index=0,planned=false,estimate=1.5,attempts=0;
    function plan(){
      visitGround(dest,progress,at,w,h,sx,sy,nearby,(bx,by)=>{
        const old=terrainChunks.get(chunkKey(dest,bx,by));
        if(old&&!old.bridge&&!old.gate)return;
        const x=(bx+.5)*CHUNK-at.x,y=(by+.5)*CHUNK-at.y;
        tasks.push({bx,by,d:((x-y)*TX)**2+((x+y)*TY)**2});
      },49);
      tasks.sort((a,b)=>a.d-b.d);
      // Do not let a second large camera working set evict the active one.
      tasks.length=Math.min(tasks.length,64);
      if(dest.zone==='salt'||dest.zone==='coast'){
        for(const prop of nearby){
          if(prop.kind==='altar'||Math.abs(prop.x-at.x)+Math.abs(prop.y-at.y)>27)continue;
          tasks.push({prop});
          if(tasks.length>=80)break;
        }
      }
      planned=true;
    }
    function valid(){
      if(warming!==job)return false;
      if(groundView?.map!==map||document.hidden){warming=null;return false;}
      return true;
    }
    function schedule(){
      requestAnimationFrame(()=>{if(valid())requestIdleCallback(work);});
    }
    function work(idle){
      if(!valid())return;
      // One cache entry per presented frame at most. Never force an idle
      // timeout into a busy combat frame. Defer to pending input as well.
      if(idle.timeRemaining()>=estimate+.65&&!globalThis.navigator?.scheduling?.isInputPending?.()){
        if(!planned)plan();
        else{
          const {bx,by,prop}=tasks[index++],started=performance.now();
          if(prop)prepareCoastProp(coastLandmark(prop,progress));
          else terrainChunk(dest,bx,by,progress);
          estimate=Math.min(4,Math.max(1,(performance.now()-started)*1.2,estimate*.78));
        }
      }
      if(!planned||index<tasks.length){
        if(++attempts<120)schedule();
        else warming=null;
      }
    }
    schedule();
  }
  // The native version has dimensional contact shadows and pools of
  // lamplight. In the canvas fallback, bake a small shared soft texture under
  // actual map props so rocks, buildings, pillars and lamps have volume
  // without dynamic blur, extra particles or new collision obstacles.
  const groundPoolCache=new Map();
  function groundPool(color){
    if(groundPoolCache.has(color))return groundPoolCache.get(color);
    const layer=document.createElement('canvas');layer.width=128;layer.height=128;
    const ink=layer.getContext('2d'),g=ink.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,color+'a0');g.addColorStop(.37,color+'6e');g.addColorStop(1,color+'00');
    ink.fillStyle=g;ink.fillRect(0,0,128,128);groundPoolCache.set(color,layer);return layer;
  }
  function groundPropPools(ink,props,x,y,map){
    const darkness=map.zone==='coast'||map.zone==='salt'?'#081b2b':'#0b1021';
    for(const prop of props){
      let radius=0,height=0;
      if(prop.kind==='pine'||prop.kind==='oak'||prop.kind==='ashTree'){radius=76;height=48;}
      else if(prop.kind==='rock'||prop.kind==='obsidian'||prop.kind==='pillar'||prop.kind==='moonFallen'||prop.kind==='moonStatue'){radius=42;height=24;}
      else if(isRuin(prop.kind)||['house','fishHut','tideMill','ashHouse','lighthouse','smoker','wreck','sanctuaryGate'].includes(prop.kind)){radius=112;height=56;}
      // Atlas-backed Hollowwood structures have their own precise foot contact.
      // Do not stack the former 152/224px offset pool beneath them.
      if(map.zone==='forest'&&usesHollowwoodProp(prop)){radius=0;height=0;}
      const px=(prop.x-prop.y)*TX+x,py=(prop.x+prop.y)*TY+y;
      if(radius&&px+radius>=0&&py+height>=0&&px-radius<=ink.canvas.width&&py-height<=ink.canvas.height){
        ink.drawImage(groundPool(darkness),px-radius*.7,py-height*.38,radius*2,height*2);
      }
      if(['lamp','moonBrazier','brazier','furnace'].includes(prop.kind)){
        ink.save();ink.globalAlpha=.52;ink.globalCompositeOperation='screen';
        const color=prop.kind==='furnace'?'#ff803b':'#e5a462';
        ink.drawImage(groundPool(color),px-88,py-50,176,100);ink.restore();
      }
    }
  }
  function drawGround(map,me,progress,w,h,shiftX,shiftY){
    const fast=fastMobileArt(),border=fast?96:mobileBudget?64:48,x=Math.round(shiftX),y=Math.round(shiftY);
    const factor=fast?.65:1;
    const forged=map.zone==='cinder'&&ashKeyForged(progress);
    const open=map.zone==='ash'&&!!progress.runes;
    const roots=map.zone==='temple'&&!!progress.morcantArenaLocked;
    if(!groundView||groundView.map!==map||groundView.w!==w||groundView.h!==h||
       groundView.forged!==forged||groundView.open!==open||groundView.roots!==roots||groundView.fast!==fast||
       groundView.moon!==!!moonPixels||Math.abs(x-groundView.x)>border||Math.abs(y-groundView.y)>border){
      const layer=groundView?.layer??document.createElement('canvas');
      const lw=Math.round((w+border*2)*factor),lh=Math.round((h+border*2)*factor);
      if(layer.width!==lw||layer.height!==lh){layer.width=lw;layer.height=lh;}
      const ink=layer.getContext('2d'),props=[],grounds=[],dynamic=[];
      ink.imageSmoothingEnabled=false;
      ink.setTransform(1,0,0,1,0,0);ink.clearRect(0,0,layer.width,layer.height);
      ink.setTransform(factor,0,0,factor,0,0);
      visitGround(map,progress,me,w,h,shiftX,shiftY,props,(bx,by)=>{
        const chunk=terrainChunk(map,bx,by,progress);
        grounds.push(chunk);
        if(chunk.bedrock)ink.drawImage(chunk.bedrock,chunk.u+x+border-18,chunk.v+y+border-30);
      },border+1);
      for(const chunk of grounds){
        ink.drawImage(chunk.surface,chunk.u+x+border,chunk.v+y+border);
        // A corner of a chunk can be visible while most animated tiles
        // cannot reach this camera window, even at the edge of its buffer.
        for(const tile of chunk.dynamic){
          const pad=border+(tile.type==='water'?24:102);
          if(tile.u+x>=-pad&&tile.u+x<=w+pad&&tile.v+y>=-pad&&tile.v+y<=h+pad)dynamic.push(tile);
        }
      }
      if(!fast&&style==='moonlit')groundPropPools(ink,props,x+border,y+border,map);
      const previous=groundView;
      groundView={map,w,h,x,y,forged,open,roots,fast,moon:!!moonPixels,layer,props,dynamic};
      prepareApproach(groundView,me,progress);
      if(previous?.map===map){
        const dx=x-previous.x,dy=y-previous.y,delta=Math.max(Math.abs(dx),Math.abs(dy));
        if(delta>border&&delta<border*2)prepareLeadingEdge(groundView,me,progress,dx,dy,border);
      }
    }
    if(mobileBudget){
      const dx=x-groundView.x,dy=y-groundView.y,delta=Math.max(Math.abs(dx),Math.abs(dy));
      const heading=Math.round(Math.atan2(dy,dx)*4/Math.PI);
      if(delta>border*.38&&heading!==groundView.prewarmHeading){groundView.prewarmHeading=heading;prepareLeadingEdge(groundView,me,progress,dx,dy,border);}
    }
    c.drawImage(groundView.layer,(border+groundView.x-x)*factor,(border+groundView.y-y)*factor,w*factor,h*factor,0,0,w,h);
    return groundView;
  }
  async function prepareLevel(state,onProgress=()=>{},isCurrent=()=>true){
    const kindleReady=Promise.all([preloadKindle(state.zone),stageEnemies(state.zone)]);
    const me=state.party.find(p=>p.id===state.me),map=MAPS[state.zone];
    if(!me||!map||!isCurrent())return;
    cleansingAge=cleansingClock();
    stageView=null;frameKey='';tracks.clear();guestMotion.reset();remotePlayout.reset();groundView=null;warming=null;lastTime=-1;
    fitViewport(true);
    const w=logicalW,h=logicalH,queue=[],props=[];
    const shiftX=w/2-(me.x-me.y)*TX,shiftY=h*.51-(me.x+me.y)*TY;
    // A buffer on all four sides covers the first dash out of spawn. Reuse
    // the same bounded caches the camera relies on during exploration.
    visitGround(map,state.progress,me,w,h,shiftX,shiftY,props,(bx,by)=>{
      if(!globalThis.hfNativeWorld)queue.push(()=>terrainChunk(map,bx,by,state.progress));
    },CHUNK*TY*2);
    if(!globalThis.hfNativeWorld&&map.zone==='forest')queue.push(prepareThornTrail);
    if(map.zone==='coast'||map.zone==='cinder')queue.push(()=>prepareCrossing(map.zone,state.progress));
    if(['temple','salt','ash'].includes(map.zone))queue.push(()=>prepareGreatBrazier(map.zone));
    // The loader runs in the outdoor zone, well before the first boss cast.
    const bossZone=({forest:'temple',cave:'temple',coast:'salt',cinder:'ash'})[map.zone]??map.zone;
    for(let i=0;i<5;i++)queue.push(()=>prewarmArena(bossZone,i));
    if(['forest','cave','coast','cinder'].includes(map.zone))queue.push(()=>prepareShrine(map.zone));
    if(map.zone==='coast'||map.zone==='salt'){
      for(const prop of props)if(prop.kind!=='altar'&&(!globalThis.hfNativeWorld||!nativeKinds[1].has(prop.kind)||tidalOverlays.has(prop.kind)))queue.push(()=>prepareCoastProp(coastLandmark(prop,state.progress)));
    }
    queue.push(()=>miniature(map,state.progress));
    // Minimap baking traverses an entire level. Charge that cost to the
    // existing level load screen, never to an approach or portal frame.
    for(const door of map.props){
      if(door.kind!=='portal'||!MAPS[door.to])continue;
      const target=MAPS[door.to];
      queue.push(()=>miniature(target,state.progress));
      queue.push(()=>buckets(target));
      // Populate both sides during expedition loading. Long walks can evict
      // these entries, so prepareApproach also checks for missing tiles.
      if(globalThis.hfNativeWorld)continue;
      const entrances=[[target,door.arrival],[map,door]];
      {}
      for(const [dest,at] of entrances){
        if(!at)continue;
        const nearby=[];
        const sx=w/2-(at.x-at.y)*TX,sy=h*.51-(at.x+at.y)*TY;
        visitGround(dest,state.progress,at,w,h,sx,sy,nearby,(bx,by)=>{
          if(queue.length<235)queue.push(()=>terrainChunk(dest,bx,by,state.progress));
        },dest===map?112:80);
        if(dest.zone==='coast'||dest.zone==='salt')
          for(const p of nearby)if(p.kind!=='altar')queue.push(()=>prepareCoastProp(coastLandmark(p,state.progress)));
      }
    }
    let start=performance.now();
    for(let i=0;i<queue.length;i++){
      if(!isCurrent())return;
      queue[i]();
      if(i+1<queue.length&&performance.now()-start>=6){
        onProgress((i+1)/queue.length);
        // Yield to input, painting and the host transport even in tabs where
        // the browser has suspended animation frames.
        if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
        else await new Promise(resolve=>setTimeout(resolve,0));
        start=performance.now();
      }
    }
    await kindleReady;
    if(isCurrent())onProgress(1);
  }
  function render(state,dt,t,aimTarget=null,previewAction=null,networkGuest=false,frozen=false){
    fitViewport();
    if(globalThis.hfNativeWorld)c.clearRect(0,0,logicalW,logicalH);else px(c,palette.ambient,0,0,logicalW,logicalH);
    const fast=fastMobileArt();
    const markerDue=!mobileBudget||!state||!!aimTarget||camera.zone!==state.zone||t-markerAt>=(fast?.075:.030)||t<markerAt;
    if(markerDue){clearMarkerLayer();markerAt=t;}
    if(!state)return;
    frozen=frozen||!!state.campfireVote;
    if(frozen){dt=0;t=state.time;networkGuest=false;guestMotion.reset();}
    const frameStamp=state.frameSeq??state.time;if(networkGuest)remotePlayout.prepare(t);else if(remotePlayout.frames.length)remotePlayout.reset();
    // Advance between network snapshots without getting ahead of a delayed host.
    visualTime=combatTime(visualTime,lastTime,state.time,dt,frozen);lastTime=state.time;
    if(camera.zone!==state.zone){
      const door=({forest:'temple',coast:'salt',cinder:'ash'})[camera.zone];
      arrivalAt=door===state.zone?state.time:-100;
      tracks.clear();camera.zone=state.zone;
    }
    // Thin decorative particles first. Telegraphs and impact cues stay at full strength.
    const detail=(globalThis.hfAdaptive===false?1:(globalThis.hfDensity??1))*(fast?.45:mobileBudget?.80:1);
    const boss=state.enemies.find(e=>e.kind==='boss');
    const warningActive=boss&&(boss.castUntil>state.time||state.hazards.some(a=>a.owner===boss.id));
    const fxDensity=(warningActive?.63:1)*clamp(42*detail/Math.max(42,state.effects.length+state.shots.length*2),fast?.18:.32,1)*(globalThis.hfParticles??1);
    const foeDensity=Math.min(fxDensity,Math.max(fast?.18:.32,24/Math.max(24,state.enemies.length)));
    const party=state.party.filter(p=>p.zone===state.zone).map(p=>smooth(p,dt,t,networkGuest,frameStamp,
      networkGuest&&p.id===state.me?guestMotion.sample(state,p,t,visualTime):null,networkGuest&&p.id!==state.me?remotePlayout.position(p,"party"):null));
    const me=party.find(p=>p.id===state.me);
    if(!me)return;
    // Project the very same position used to draw the local hero.
    // No second easing pass, group framing or zoom when allies move in and out.
    const marine=state.zone==='coast'||state.zone==='salt',ashZone=volcanic(state.zone);
    const zone=state.zone,map=MAPS[zone],w=logicalW,h=logicalH;
    climbing=globalThis.hfNativeWorld?zone:'';
    renderedHero=me;
    Object.assign(camera,cameraAt(me,w,h,climbing));
    if(globalThis.__hfWide){
      const entrance=map.props.find(p=>p.kind==='portal'&&templeGate(p.id));
      if(entrance){camera.u=(entrance.x-entrance.y)*TX;camera.v=(entrance.x+entrance.y)*TY-292;}
    }
    const onScreen=(p,m=26,above=m,below=m)=>p.x>-m&&p.y>-below&&p.x<w+m&&p.y<h+above;
    c.save();
    const shiftX=-camera.u+w/2,shiftY=-camera.v+h*.51;
    const {dynamic,props}=globalThis.hfNativeWorld?hdView(map,me,state.progress,w,h,shiftX,shiftY,frozen):drawGround(map,me,state.progress,w,h,shiftX,shiftY);
    const visibleProps=state.progress.sealSites.filter(s=>s.zone===zone).concat((state.progress.campfireSites??[]).filter(s=>s.zone===zone),(state.progress.shopSites??[]).filter(s=>s.zone===zone),props);
    for(const site of state.progress.shrines??[])if(site.zone===zone)visibleProps.push(site);
    for(const {x,y,type,u,v,waterRipple} of dynamic){
      const p={x:u+shiftX,y:v+shiftY};
      if(ashZone){
        if(fast&&type==='lava')continue;
        if(onScreen(p,type==='escarpment'?50:type==='ashgate'?84:28))ashMotion(c,map,x,y,p,type,state,t);
        continue;
      }
      const roots=zone==='temple'&&type==='gate'&&morcantArenaGate(x,y);
      if(!onScreen(p,roots?100:23,roots?100:type==='water'?14:48,roots?44:25))continue;
      if(mobileBudget&&type==='water'){if(waterRipple>.73)mobileWaterRipple(c,p,waterRipple,t);continue;}
      if(marine){if(!fast||type!=='water')coastMotion(c,map,x,y,p,type,state,t);continue;}
      if(type==='water'){
        if(fast)continue;
        if(style==='moonlit'){
          const seed=hash(x,y,74),phase=seed*37+t*1.73,crest=Math.sin(phase);
          if(crest>.13){
            const cx=p.x+Math.cos(phase)*4,cy=p.y+Math.round(8*seed-4);
            px(c,crest>.86?'#a1dcffc9':'#69bafc89',cx-4,cy,Math.round(8*crest),1);
            if(crest>.68)px(c,'#deefffc5',cx-1,cy+2,3,1);
          }
          continue;
        }
        const shimmer=Math.sin(t*1.7+x*.4);
        if(shimmer>.18)px(c,shimmer>.7?'#4d7981':'#335963',p.x-6,p.y+1,7+shimmer*7,1);
      }
      if(roots){
        if(state.progress.morcantArenaLocked&&y===MORCANT_GATE_Y)drawMorcantRoot(c,p,x,t);
        continue;
      }
      if(type==='wall'||type==='gate'&&templeGateClosed(x,y,state.progress)){
        if(style==='moonlit'){masonry(c,map,x,y,p,type);continue;}
        const height=type==='wall'?20:16;
        poly(c,'#363941',[[p.x-TX,p.y],[p.x,p.y+TY],[p.x+TX,p.y],[p.x+TX,p.y-height],[p.x-TX,p.y-height]]);
        poly(c,'#4b4c58',[[p.x-TX,p.y-height],[p.x,p.y+TY-height],[p.x,p.y+TY],[p.x-TX,p.y]]);
        diamond(c,type==='gate'?'#7e6c57':'#666774',p.x,p.y-height,TX,TY);
      }
    }
    drawSceneryComposition(c,map,state,me,screen,onScreen);
    const sorted=[];
    collectSceneryRemnants(map,me,screen,onScreen,sorted);
    if(zone==='forest'||zone==='coast'||zone==='cinder'){
      const door=REGIONS[zone].props.find(p=>p.kind==='portal'&&templeGate(p.id));
      const pos=ground(door.x,door.y);
      const gate=templeGate(door.id);
      if(onScreen(pos,1510,1200,605))templeSurround(c,gate,pos.x,pos.y,t,glow,map);
      // The portal can enter the viewport long before the ground chunk
      // containing its interaction point. Schedule the landmark only once.
      if(onScreen(pos,452,704,89)){
        sorted.push({prop:door,p:pos,d:door.x+door.y-1.5});
      }
    }
    if(zone==='forest')forestTrail(c,ground,onScreen,sorted,t);
    else layCrossing(c,zone,state.progress,ground,onScreen,sorted,t);
    if(zone==='forest')layHollowrest(c,ground,onScreen,sorted,t,state.encounters?.hollowrest,fxDensity);
    for(const site of visibleProps){
      const prop=marine?coastLandmark(site,state.progress):site;
      const p=screen(prop.x,prop.y);
      const bounds=sceneryBounds[prop.kind];
      if(prop.kind==='portal'&&templeGate(prop.id))continue;
      // A sacred beam remains visible as its stone approaches from below.
      const beam=prop.kind==='offering'&&!prop.cursed&&!state.claimedShrines?.includes(prop.id);
      const visible=bounds?onScreen(p,bounds[0],beam?obeliskReach:bounds[1],bounds[2]):onScreen(p,prop.grand?480:prop.kind==='sanctuaryGate'?280:150);
      if(visible)sorted.push({prop,p,d:prop.x+prop.y});
      if(prop.kind==='offering'){
        if(visible)drawShrineGround(c,p.x,p.y,prop,state.claimedShrines?.includes(prop.id));
        continue;
      }
      if(prop.kind==='altar')continue; // The ceremonial pavement is part of the brazier.
      // The shadow or the top of a ladder may still be visible when its
      // sprite isn't. Cull each ground layer independently of depth sorting.
      if(ashZone&&onScreen(p,118,prop.kind==='ladder'&&prop.up?310:80,82))ashGround(c,prop,p.x,p.y,t,state.progress);
      if(marine&&(!globalThis.hfNativeWorld||!nativeKinds[1].has(prop.kind))&&onScreen(p,185,84,80))coastGround(c,prop,p.x,p.y,t);
      if(!fast&&!ashZone&&style==='moonlit'&&prop.kind!=='seal'&&isRuin(prop.kind)&&!isIndoorDoor(zone,prop)&&onScreen(p,165)&&!(zone==='forest'&&usesHollowwoodProp(prop))){
        const flip=(prop.seed??0)%2===1&&!['portal','seal','altar'].includes(prop.kind);
        ruinShadow(c,prop.kind,p.x,p.y,moonMaterials.image,moonAtlas.image,prop.seed??0,flip);

      }
      if(prop.kind==='beacon'&&!state.progress.campfires?.[prop.id]||prop.kind==='lamp'||prop.kind==='moonBrazier'){
        const radius=prop.kind==='beacon'?62:38;
        const light='#ffc875';
        if(!fast&&onScreen(p,radius+2))glow(c,light,p.x,p.y-1,radius,.19+.025*Math.sin(t*3+prop.x));
      }else if((prop.kind==='pine'||prop.kind==='oak')&&onScreen(p,47,12,26)&&!(zone==='forest'&&usesHollowwoodProp(prop))){
        if(!fast)drawCanopyShadow(c,p.x,p.y);
      }
    }
    const arena=state.progress.arena;
    if(!arena)drawEncounterRings(c,state,me,screen);
    if(arena?.zone===zone)drawArenaBorder(c,arena,visualTime,screen,foeDensity);
    // Paint the broad floor wash first so it cannot cover small delayed hits.
    if(arena?.zone===zone)drawFloorWarning(c,arena,boss,visualTime,screen,foeDensity);
    drawRegionHazards(c,state,visualTime,screen,onScreen,foeDensity);
    for(const a of state.hazards){
      const p=screen(a.x,a.y);if(!onScreen(p,Math.max(160,(a.r??0)*TX*1.42+8)))continue;
      const clock=Math.min(a.hit??Infinity,visualTime);
      if(ashZone&&ashHazard(c,a,p,clock,screen,foeDensity))continue;
      if(marine&&coastHazard(c,a,clock,screen))continue;
      if(a.style==='roots'&&a.marked!=null)rootTell(c,a,p,clock,screen,foeDensity);
      else if(a.enemyKind==='boss'&&a.marked!=null){
        const fraction=clamp((clock-a.marked)/Math.max(.01,a.hit-a.marked),0,1);
        impactCircle(c,p,a.r*TX*Math.SQRT2,a.r*TY*Math.SQRT2,fraction);
      }
      else hazardRing(c,p.x,p.y,a.r,a.color,t,a.style,!!a.ally);
    }
    for(const ent of party){
      if(!ent.connected)continue;
      const p=screen(ent.x,ent.y);if(onScreen(p,76))sorted.push({ent,p,d:ent.x+ent.y+.04});
    }
    for(const enemy of state.enemies){
      // A cast can reach the camera even with its boss outside the viewport.
      const pad=enemy.kind==='boss'&&enemy.cast?Infinity:enemy.castUntil>state.time?440:enemy.kind==='boss'?150:115;
      if(!onScreen(screen(enemy.x,enemy.y),pad+32)){tracks.delete(enemy.id);continue;}
      const ent=smooth(enemy,dt,t,networkGuest,frameStamp,null,networkGuest?remotePlayout.position(enemy,"enemy"):null),p=screen(ent.x,ent.y);if(!onScreen(p,pad))continue;
      // Smooth the warning up to contact. Only a host release ends the tell.
      const castTime=ent.castUntil>state.time?Math.min(visualTime,ent.castUntil-.00001):visualTime;
      const regional=drawRegionTell(c,ent,p,castTime,screen,foeDensity);
      if(!regional&&ashZone)drawAshCast(c,ent,p,castTime,screen,foeDensity);
      if(!regional&&marine)drawCoastCast(c,ent,p,castTime,screen);
      if(ent.kind==='boss'){
        if(!ashZone&&ent.cast?.summons&&ent.castUntil>state.time)summonMarks(c,ent,castTime,screen,foeDensity);
        if(!marine&&!ashZone)drawCast(c,ent,p,castTime,screen);
        if(ent.rush){
          const q=ent.rush,color=ent.phase===1?'#f4ba73':ent.phase===2?'#c9a0ff':'#ff9469';
          glow(c,color,p.x,p.y-28,62,.52);
          for(let i=0;i<6;i++){
            const d=.5+i*.45,a=screen(ent.x-Math.cos(q.dir)*d,ent.y-Math.sin(q.dir)*d);
            c.save();c.globalAlpha=.58*(1-i/7);line(c,color,a.x,a.y-14-i%3*5,p.x,p.y-19-i%3*5,2);c.restore();
          }
        }
        if(ent.transitionUntil>state.time){
          const u=clamp((state.time-ent.transitionStart)/(ent.transitionUntil-ent.transitionStart),0,1),color=ent.phase===2?'#bd99ff':'#ffb079';
          glow(c,color,p.x,p.y-36,100,.53+.20*Math.sin(t*9));
          c.save();c.strokeStyle=color;c.lineWidth=2;c.globalAlpha=.75;
          for(let i=0;i<3;i++){const r=20+((u+i/3)%1)*64;c.beginPath();c.ellipse(p.x,p.y,r,r*.48,0,0,Math.PI*2);c.stroke();}
          c.restore();rimLabel(c,'Regenerating',p.x,p.y-110,'#fff3cb',12);
        }
      }
      if(!regional&&!marine&&!ashZone&&ent.castUntil>state.time){
        const wind=clamp((castTime-(ent.castStart??state.time))/Math.max(.01,ent.castUntil-(ent.castStart??state.time)),0,1);
        const arcR=ent.kind==='boss'?2.0:1.0;
        oval(c,'#c87b4b30',p.x,p.y,arcR*TX,arcR*TY);
        c.save();c.strokeStyle=wind>.75?'#ffd395':'#e6a476';c.lineWidth=1.6;
        c.beginPath();c.ellipse(p.x,p.y,arcR*TX,arcR*TY,0,-Math.PI/2,-Math.PI/2+wind*Math.PI*2);c.stroke();c.restore();
        const projected={x:ent.x+Math.cos(ent.castDir)*1.1,y:ent.y+Math.sin(ent.castDir)*1.1};
        const q=screen(projected.x,projected.y);
        // Boss slams already have a fixed, timed host footprint above.
        if(ent.kind!=='boss'&&ent.lunge){
          const co=Math.cos(ent.castDir),si=Math.sin(ent.castDir);
          const point=(d,s)=>screen(ent.x+co*d-si*s,ent.y+si*d+co*s);
          const edges=[[0,.78],[ent.lunge,.78],[ent.lunge,-.78],[0,-.78]].map(pair=>point(...pair));
          poly(c,'#eb5a484a',edges.map(a=>[a.x,a.y]));
          for(const k of [0,2])line(c,'#ffae70',edges[k].x,edges[k].y,edges[k+1].x,edges[k+1].y,1.5);
          const arrow=point(wind*ent.lunge,0);
          gem(c,'#ffcf74',arrow.x,arrow.y,3);
        }else if(ent.kind!=='boss'&&ent.fan){
          for(const a of ent.fan){
            const end=screen(ent.x+Math.cos(a)*9,ent.y+Math.sin(a)*9);
            line(c,wind>.75?'#ffd28ec2':'#f79a6388',p.x,p.y,end.x,end.y);
          }
        }else if(ent.kind!=='boss')hazardRing(c,q.x,q.y,.91,'#f7a278',t,'windup');
      }
      recoveryArc(c,ent,p,castTime);
      sorted.push({ent,p,d:ent.x+ent.y,enemy:true});
    }
    for(const box of state.containers??[]){
      if(box.breakAt<=visualTime)continue;
      const p=screen(box.x,box.y);
      if(onScreen(p,box.seal?60:35,box.seal?70:35,box.seal?50:35))sorted.push({box,p,d:box.x+box.y-.02});
    }
    for(const drop of state.loot){
      const p=screen(drop.x,drop.y);if(onScreen(p,55,98+26*drop.item.rarity,38))sorted.push({drop,p,d:drop.x+drop.y+.01});
    }
    for(const shardDrop of state.shardDrops??[]){const p=screen(shardDrop.x,shardDrop.y);if(onScreen(p,36,56,21))sorted.push({shardDrop,p,d:shardDrop.x+shardDrop.y+.016});}
    for(const goldDrop of state.goldDrops??[]){const p=screen(goldDrop.x,goldDrop.y);if(onScreen(p,90,48,29))sorted.push({goldDrop,p,d:goldDrop.x+goldDrop.y+.015});}
    if(state.bossChest?.zone===zone){
      const box=state.bossChest,p=screen(box.x,box.y);
      if(onScreen(p,146,195,56))sorted.push({bossChest:box,p,d:box.x+box.y-.5});
    }
    sorted.sort((a,b)=>a.d-b.d);
    const deferNames=!!globalThis.hfAtmosphere||ashZone||touchViewport?.matches;
    const lootLabels=[],labels=[],heroPoints=party.filter(hero=>hero.connected).map(hero=>screen(hero.x,hero.y));
    for(const item of sorted){
      const {p,ent,prop,enemy,drop}=item;
      if(item.sceneryRemnant){drawSceneryRemnant(c,map,item.sceneryRemnant,p,(g,x,y,variant,flip,kind)=>groundedStone(g,kind,x,y,moonAtlas.image,variant,flip));continue;}
      if(item.grave){drawGraveSprite(c,item,t,heroPoints,fxDensity);continue;}
      if(item.crossing){
        c.save();
        if(heroPoints.some(q=>p.y>q.y&&p.y-q.y<82&&Math.abs(p.x-q.x)<25))c.globalAlpha=.48;
        drawCrossingPost(c,p.x,p.y,item.crossing,t,glow);
        c.restore();continue;
      }
      if(item.bossChest){
        c.save();
        if(heroPoints.some(q=>p.y>q.y&&p.y-q.y<91&&Math.abs(p.x-q.x)<57))c.globalAlpha=.57;
        drawBossChest(c,p.x,p.y,zone,visualTime-item.bossChest.spawnAt,t);
        c.restore();continue;
      }
      if(item.box){
        const box=item.box,chest=box.kind==='chest';
        const other=box.seal&&box.owner!==state.me;
        if(other)c.globalAlpha=.62;
        if(chest&&!box.opened&&!other)glow(c,'#ffb346',p.x,p.y-9,25,.31+.07*Math.cos(t*4));
        if(chest){if(!drawVault(c,zone,box,p.x,p.y,t))treasureSprite(c,box.opened?1:0,p.x,p.y);}
        else if(!vesselHD(c,box,p.x,p.y))drawBreakable(c,box,p.x,p.y);
        if(other){
          c.globalAlpha=1;
          const owner=state.party.find(a=>a.id===box.owner);
          if(!box.opened&&owner){
            const name=owner.name.length>10?owner.name.slice(0,9)+'Ã¢â‚¬Â¦':owner.name;
            labels.push({text:name,x:p.x,y:p.y-29,color:CLASSES[owner.classId].color});
          }
          continue;
        }
        if(chest&&!box.opened){
          if(box.seal){
            oval(c,'#ffce6b52',p.x,p.y+1,17,6);
            gem(c,'#ffda84',p.x,p.y-46+Math.sin(t*4)*1.5,4);
            labels.push({text:box.relic?'Your relic':'Your chest',x:p.x,y:p.y-29,color:'#ffe3a1'});
            glow(c,'#ffd98e',p.x,p.y-10,58,.4);
          }
          const s=Math.sin(t*3+box.x);
          if(s>.18)gem(c,'#fff8b4',p.x+6,p.y-15,2*s);
        }
      }else if(prop){
        const foreground=heroPoints.some(q=>{
          return p.y>=q.y&&p.y-q.y<(ashZone?143:117)&&Math.abs(p.x-q.x)<(ashZone?60:45);
        });
        c.globalAlpha=foreground&&(ashZone?ashTallProps.has(prop.kind):['pine','oak','house','tent','portal','moonTallArch','moonArch','moonStatue','moonWall','wreck','fishHut','lighthouse','saltSpire','bell','saltArch'].includes(prop.kind))?.38:1;
        const gate=prop.kind==='portal'&&templeGate(prop.id);
        if(gate){
          c.globalAlpha=1;
          if(drawTemple(c,gate,p.x,p.y,t,state.progress,glow)){
            if(gate.zone==='temple' && nature.image.naturalWidth && p.y>-155 && p.y<h){
              // Break up the foot of the raised nave with live, near-bank
              // foliage. Leave the diagonal stair-to-path connection open.
              for(const [u,v,kind] of [
                [-215,73,'fern'],[-184,78,'moonFlowers'],[-151,80,'fern'],[-119,78,'rock'],[-103,79,'fern'],
                [36,84,'fern'],[61,77,'moonFlowers'],[80,85,'rock'],[103,80,'fern'],[137,77,'moonFlowers'],
                [162,84,'fern'],[186,91,'pine'],[221,80,'rock']
              ]){
                const item={kind,seed:u+228,x:188+u/34+v/18,y:24-u/34+v/18};
                if(templeDecorClear('forest',item.x,item.y,item.kind))continue;
                if(!drawHollowwoodProp(c,item,Math.round(p.x+u),Math.round(p.y+v),t,glow))nocturneProp(c,nature.image,item,Math.round(p.x+u),Math.round(p.y+v),t,glow,oval);
              }
            }
            c.globalAlpha=1;
            if(distance(prop,me)<18&&!templeOpen(state.progress)){
              labels.push({text:prop.name+' · Sealed',x:p.x,y:Math.max(15,p.y-279),color:'#ffdf99',size:11});
            }
            continue;
          }
        }
        const cavePortal=prop.id==='cavemouth'||prop.id==='caveout';
        if(cavePortal)glow(c,'#77c6e8',p.x+6,p.y-24,58,.47+.11*Math.sin(t*2));
        if(prop.kind==='altar'&&heroPoints.some(q=>p.y>=q.y&&p.y-q.y<140&&Math.abs(p.x-q.x)<92))c.globalAlpha=.48;
        if(prop.kind==='offering'){
          const spent=state.claimedShrines?.includes(prop.id);
          if(foreground)c.globalAlpha=.48;
          const release=spent&&state.effects.find(f=>f.obelisk===prop.id&&f.owner===state.me);
          const releaseAge=spent&&prop.cursed?cleansingAge(state,prop.id,release,visualTime):
            release?Math.max(0,visualTime-release.at):2;
          // Give the rising light clearance above the point of the stone.
          const clearance=release&&!prop.cursed?40*Math.max(0,Math.min(1,releaseAge*3,(1.32-releaseAge)*3)):0;
          drawShrine(c,p.x,p.y,prop,t,spent,true,releaseAge);
          c.globalAlpha=1;
          if(distance(prop,me)<8)labels.push({
            text:obeliskTitle(prop.name)+(spent?(prop.cursed?' · Cleansed':' · Spent'):prop.cursed?' · Cursed':''),x:p.x,y:p.y-clearance-(spent&&prop.cursed?115-70*Math.max(0,Math.min(1,(releaseAge-1.27)*1.95)):115),
            color:spent?'#c1bfbd':prop.cursed?'#ff9db2':'#ffedb4',size:11
          });
          continue;
        }
        if(isIndoorDoor(zone,prop))drawInteriorDoor(c,zone,p.x,p.y,t,moonAtlas.image);
        else{
          drawProp(c,prop,p.x,p.y,state,t,deferNames);
          if(prop.kind==='portal'&&!cavePortal)drawReturnPortal(c,zone,p.x,p.y,t,glow,style==='moonlit',prop.seed??0);
        }
        c.globalAlpha=1;
        if(cavePortal&&distance(prop,me)<23){
          labels.push({text:prop.id==='cavemouth'?'Underroot Cave':'Return to Hollowwood',x:p.x,y:p.y-(style==='moonlit'?86:72),color:'#c3f5ff',size:12});
        }
        if(marine&&distance(prop,me)<14&&(prop.kind==='bell'||prop.kind==='seal'||prop.kind==='portal')){
          const lit=prop.kind==='seal'&&state.progress.seals[prop.id];
          const label=prop.kind==='bell'?prop.name+' bell':prop.name+(lit?' Ã¢â‚¬Â¢ lit':'');
          labels.push({text:label,x:p.x,y:p.y-(prop.kind==='bell'?60:prop.kind==='seal'?79:89),color:lit?'#ffde93':'#bbf4f5',size:10});
        }
        if(deferNames&&(prop.kind==='merchant'||prop.kind==='npc')){
          const shop=prop.kind==='merchant';
          labels.push({text:prop.name??'OrrinÃ¢â‚¬â„¢s shop',x:p.x,y:p.y-(prop.id==='quartermaster'?98:shop?86:77),color:shop?'#ffdc8e':'#ffe3a6',size:13});
        }
        if(ashZone&&prop.id&&ashHeights[prop.kind]&&distance(prop,me)<(isCliffRoute(prop)?8:11)){
          const info=ashMarker(prop,state.progress);
          const label=isCliffRoute(prop)?prop.name:info?.label??prop.name;
          if(label&&prop.kind!=='beacon'&&(!isCliffRoute(prop)||!me.traverse)){
            const done=prop.kind==='seal'&&state.progress.seals[prop.id];
            const text=label+(done?' Ã‚Â· quenched':'');
            const half=text.length*3.3+4;
            let x=p.x,y=p.y-ashHeights[prop.kind];
            if(y<12&&p.y>0){
              // Use the side of tall gates when the top is off-screen.
              x=p.x+(p.x+66+2*half<w?1:-1)*(66+half);
              y=Math.max(14,p.y-50);
            }
            if(heroPoints.some(q=>Math.abs(q.x-x)<half+16&&y>q.y-54&&y<q.y+12))y=me.traverse?y:Math.max(14,h*.51-65);
            labels.push({text,x,y,color:info?.color??'#ffde9d',size:10});
          }
          continue;
        }
        if(!cavePortal&&prop.id&&prop.kind!=='seal'&&(pointColors[prop.kind]||prop.kind==='sign')&&distance(prop,me)<8){
          const marker=prop.kind==='beacon'&&state.progress.campfires?.[prop.id]?'#8a8a82':pointColors[prop.kind]??'#a79873';
          const y=p.y-({merchant:115,portal:69,npc:76,seal:46,altar:state.progress.altar?266:171,sanctuaryGate:140,beacon:22,sign:23}[prop.kind]??22);
          gem(c,marker,p.x,y+Math.sin(t*2)*2,2);
        }
      }else if(item.shardDrop){
        drawLightshards(c,p,item.shardDrop,t);
      }else if(item.goldDrop){
        const g=item.goldDrop,x=Math.round(p.x),y=Math.round(p.y);
        const age=Math.max(0,visualTime-(g.appears??0)),fall=Math.min(1,age/.39);
        const bounce=fall<1?Math.sin(Math.PI*fall)*20:Math.max(0,Math.sin(Math.PI*(age-.39)/.16))*(age<.55?3:0);
        const shine=.5+.5*Math.sin(t*3.5+g.id),small=!g.bossChest;
        c.save();c.translate(x,Math.round(y-bounce));if(small)c.scale(.65,.65);
        goldStack(c,0,0,shine);
        for(let i=0;i<(small?3:5);i++){const ph=(t*.55+i*.2)%1;gem(c,'#fff4c6',Math.sin(i*9)*20,-6-ph*36,1.7*Math.sin(ph*Math.PI));}
        c.restore();
        if(distance(me,g)<(small?5:10)&&fall===1)lootLabels.push({x,y:y+17,text:g.amount+' gold',color:'#ffe19a'});
      }else if(drop){
        const tier=Math.max(0,Math.min(RARITIES.length-1,drop.item.rarity??0)),color=RARITIES[tier].color;
        const x=Math.round(p.x),y=Math.round(p.y),height=95+tier*26;
        c.save();c.globalCompositeOperation='lighter';
        const shine=(Math.sin(t*3+drop.id)+1)*.5;
        lootShaft(c,x,y,tier,shine);
        c.globalAlpha=.55+shine*.37;
        diamond(c,'#fff6de',x,y-15,8+tier*2+shine*4,1.1);
        diamond(c,'#fff6de',x,y-15,1,10+shine*9);
        for(let i=0;i<8+2*tier;i++){
          const u=(t*.46+i*.618+drop.id*.143)%1;
          c.globalAlpha=.85*Math.sin(u*Math.PI);
          px(c,i%2?color:'#ffefd6',x+Math.sin(i*17+t+drop.id)*(11+tier*2),y-height*u,1+i%2,2+i%4);
        }
        c.restore();
        drawDrop(c,lootSheets,drop.item,x,y-3+Math.sin(t*2.6+drop.id)*1.3);

      }else if(enemy){
        const summon=summonProgress(ent,visualTime);
        if(summon<1&&ent.kind==='boss'&&arena?.zone===zone){
          drawArenaArrival(c,ent,p,summon,visualTime,foeDensity,
            (x,y)=>enemySprite(c,ent,x,y,t,visualTime,foeDensity));
        }else if(summon<1){
          summonGround(c,p.x,p.y,ent,summon);
          const reveal=summonReveal(summon),height=(ashZone&&ent.kind==='boss'?124:enemyHeights[ent.kind]??44)*(ent.guardian?1.12:1)+18;
          if(reveal>0){
            c.save();c.beginPath();c.rect(p.x-115,p.y-height*reveal,230,height*reveal+7);c.clip();
            c.globalAlpha=.25+.75*reveal;enemySprite(c,ent,p.x,p.y+(1-reveal)*height*.68,t,state.time,foeDensity);c.restore();
          }
        }else{
          // Ease through charge and release between packets, without allowing
          // the predicted attack pose to precede the server's strike event.
          const poseTime=ent.castUntil>state.time?Math.min(visualTime,ent.castUntil-.00001):visualTime;
          enemySprite(c,ent,p.x,p.y,t,poseTime,foeDensity);
        }
        if(summon>=1&&(ent.afflictions||ent.armor))drawAfflictions(c,ent,p,visualTime,enemyHeights[ent.kind]??34,foeDensity);
        const grade=enemyTierDefinition(ent.tier);
        if(summon>=1&&ent.kind!=='boss'&&(grade||ent.armor||ent.hp<ent.maxHp||ent.elite||ent.castUntil>state.time)){
          const hh=(enemyHeights[ent.kind]??34)*(ent.guardian?1.12:1)+(['bat','wisp'].includes(ent.kind)?16:7);
          const width=ent.guardian?46:24;
          const barColor=ent.guardian?.color??grade?.color??'#bd6c62';
          px(c,'#1e1a20',p.x-width/2,p.y-hh,width,4);
          px(c,barColor,p.x-width/2+1,p.y-hh+1,(width-2)*ent.hp/ent.maxHp,2);
          if(aimTarget&&distance(ent,aimTarget)<1.15){
            const cast=ent.cast,form=cast?.fan||cast?.waves||['wisp','spider','siren','medusa','censor','firemoth','pyre'].includes(ent.kind)?'Projectile':cast?.marks?.length?'Area':'Contact';
            labels.push({text:typeLabel(hostileDamageProfile(ent,{damageForm:form}),{includeForm:false}),x:p.x,y:p.y-hh-19,color:'#ddd5c3'});
          }
          if(ent.guardian)labels.push({text:ent.guardian.name,x:p.x,y:p.y-hh-5,color:barColor});
          else if(ent.elite)gem(c,'#f5b77c',p.x,p.y-hh-5,2);
        }
      }else{
        const local=ent.id===state.me;
        const facing=ent.rolling?ent.dashFacing??ent.facing:ent.facing;
        const aimSide=Math.cos(facing)-Math.sin(facing)>=0?1:-1;
        const moving=ent.motion>.15&&!ent.rolling&&!ent.charging&&state.time-(ent.poseAt??-10)>.3;
        const pose={...ent,worldContact:true,fxDensity,side:moving?(ent.moveSide??aimSide):aimSide,runTime:visualTime};
        if(ent.classId==='ranger'&&!ent.down&&!ent.rolling){
          const star=state.effects.find(f=>f.hero===ent.id&&f.attack==='ranger:ultimate'&&visualTime-f.at<f.draw+.16);
          if(star)Object.assign(pose,{poseAction:'ultimate',poseAt:star.at,charging:false,facing:star.direction,
            side:Math.cos(star.direction)>=Math.sin(star.direction)?1:-1,runTime:visualTime});
        }
        if(ent.traverse&&!ent.down){
          cliffTravel(c,pose,p,visualTime,screen);
          if(!local)labels.push({text:ent.name,x:p.x,y:p.y-72,color:CLASSES[ent.classId].color});
          continue;
        }
        if(ent.landing&&visualTime>=ent.landing.end)landingDust(c,screen(ent.landing.tx,ent.landing.ty),visualTime-ent.landing.end);
        if(ent.armorSet&&!ent.down)armorGlow(c,pose,p,visualTime,fxDensity);
        motionFX(c,pose,p,visualTime,fxDensity);
        const event=state.effects.find(f=>f.obelisk&&f.owner===ent.id);
        const use=event&&usePose(pose,event,visualTime,screen,p,tracks.get(ent.id));
        if(use)Object.assign(pose,{side:use.side,obeliskUse:use,poseAction:'interact',poseAt:pose.runTime-use.u*.36});
        drawHero(c,p.x,p.y,ent.classId,pose);
        if(use)useLight(c,p,use);
        if(ent.afflictions&&!ent.down)drawAfflictions(c,ent,p,visualTime,53,fxDensity,local);
        if(ent.cardShield){c.save();const cx=p.x,cy=p.y-24,rx=29,ry=35+Math.sin(t*3)*1.2,g=c.createRadialGradient(cx-7,cy-10,2,cx,cy,39);g.addColorStop(0,'rgba(213,244,255,.10)');g.addColorStop(.7,'rgba(115,203,255,.12)');g.addColorStop(1,'rgba(149,225,255,.30)');c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);c.fillStyle=g;c.fill();c.strokeStyle='#bcefff';c.lineWidth=1.7;c.shadowColor='#6de5ff';c.shadowBlur=9;c.stroke();c.restore();if(!local)labels.push({text:'Choosing card',x:cx,y:cy-ry-12,color:'#baecff'});}
        if(!local||ent.down)labels.push({text:ent.down?'Fallen Ã‚Â· '+ent.name:ent.name,x:p.x,y:p.y-(ent.down?23:ent.classId==='hexer'?58:53),color:ent.down?'#f39a84':CLASSES[ent.classId].color});
      }
    }
    receiveBlessings(c,state,party,screen,visualTime);
    const volley=state.zone==='temple'&&state.shots.length?state.enemies.find(e=>e.kind==='boss')?.cast:null;
    for(const shot of state.shots){
      if(networkGuest&&!onScreen(screen(shot.x,shot.y),100)){tracks.delete('shot:'+shot.id);tracks.delete(shot.id);continue;}
      let s=shot;
      if(networkGuest&&Number.isFinite(shot.speed)&&Number.isFinite(shot.left)){
        const key='shot:'+shot.id;
        if(!tracks.has(key))tracks.set(key,{});
        s=flightPosition(tracks.get(key),shot,t,frameStamp,zone,state.progress,shot.hero===state.me?.085:remotePlayout.projectileLead());
      }else if(networkGuest)s=smooth(shot,dt,t,true,frameStamp);
      const p=screen(s.x,s.y);
      if(!onScreen(p,s.energy?92:48))continue;
      const behind=screen(s.x-Math.cos(s.direction)*.4,s.y-Math.sin(s.direction)*.4);
      if(s.cardId){drawAbilityProjectile(c,s,p,behind,visualTime,fxDensity);continue;}
      if(s.enemyKind&&drawRegionShot(c,s,p,behind,t,foeDensity))continue;
      if(ashZone&&ashMissile(c,s,p,behind,t,zone,foeDensity))continue;
      if(state.zone==='temple'&&s.enemyKind==='boss'){forestMissile(c,s,p,behind,t,volley,foeDensity);continue;}
      const novel=projectileFX(c,s,p,behind,visualTime,fxDensity);
      if(!novel&&!s.energy&&(!marine||!coastMissile(c,s,p,behind,t,state.zone,foeDensity)))missile(c,s,p,behind,t);
    }
    // Keep the hero's dodge point visible under dense thorn waves.
    if(volley?.waves&&!me.down&&state.shots.some(s=>s.enemyKind==='boss')){
      const focus=screen(me.x,me.y);
      oval(c,'#141023',focus.x,focus.y,7,4);
      oval(c,'#fffae2',focus.x,focus.y,5,2.8);
      oval(c,'#269b83',focus.x,focus.y,2,1.4);
    }
    for(const a of state.abilityActors??[])if(onScreen(screen(a.x,a.y),150))drawAbilityActor(c,a,screen,visualTime,fxDensity);
    for(const e of state.enemies)if(e.abilityCurse&&onScreen(screen(e.x,e.y),40))drawCurseMark(c,screen(e.x,e.y),e,state.time);
    if(visualTime-arrivalAt<.85)drawArrival(c,zone,w*.5,h*.51,visualTime-arrivalAt,glow);
    for(const f of state.effects){
      if(f.obelisk)continue; // Replaced by the world-anchored release at the stone.
      const age=visualTime-f.at-(f.delay??0),p=screen(f.x,f.y);
      if(f.kind==='setTechnique'){
        // A long-range attack can cross the viewport with its owner offscreen.
        if(age>=0)drawSetTechnique(c,f,p,age,screen,fxDensity);
        continue;
      }
      // Traversal is drawn from each hero's live pose, including on guests.
      if(f.kind==='climb'||f.kind==='ledgeDrop')continue;
      if((f.cardId!=='judgment'&&!onScreen(p,150))||f.kind==='regionHazard'||f.kind==='chargeStart'||f.kind==='enemyWindup'||f.kind==='spawn')continue;
      if(age<0){
        if(f.kind==='impact'&&f.fatal)enemySprite(c,{zone:state.zone,kind:f.enemyKind,facing:f.enemyFacing??0,id:f.id,phase:1,attackAt:-1},p.x,p.y,t,state.time);
        continue;
      }
      if(f.kind==='cardAbility'){if(age<.72)drawAbilityEffect(c,f,p,age,screen,fxDensity);continue;}
      if(f.kind==='enemyStrike'||f.kind==='hazardHit'){
        if(age<.7){
          if(drawRegionImpact(c,f,p,age,foeDensity))continue;
          const handled=ashZone?ashImpact(c,f,p,age,zone,foeDensity):marine&&coastImpact(c,f,p,age,zone,foeDensity);
          if(!handled)enemyFX(c,f,p,age,foeDensity,fast);
        }
        continue;
      }
      if(f.kind==='heal'||f.style==='aftershock')supportFX(c,f,p,age,fxDensity);
      if(f.kind==='impact'){if(age<.55)impactFX(c,f,p,age,screen,fxDensity);continue;}
      if(f.kind==='relic'||f.kind==='signature'){if(age<1.25)relicFX(c,f,p,age,screen,fxDensity);continue;}
      if(f.kind==='roll'&&(f.basic||f.classId)){
        if(age<.8){
          const hero=party.find(a=>a.id===f.hero);
          rollFX(c,hero&&age<.3?{...f,liveX:hero.x,liveY:hero.y}:f,p,age,screen,fxDensity);
        }
        continue;
      }
      if(f.kind==='ascend'){
        const u=clamp(age/1.32,0,1),x=p.x,y=p.y;
        c.save();c.globalCompositeOperation='lighter';
        glow(c,'#ffdb85',x,y-24,63,.66*(1-u));
        c.globalAlpha=(1-u)*.89;
        c.strokeStyle='#ffdd90';c.lineWidth=1.5;
        c.beginPath();c.ellipse(x,y,14+26*u,6+11*u,0,0,Math.PI*2);c.stroke();
        for(let i=0;i<24;i++){
          const a=i*2.4+u*2,rad=12+(i%6)*2.1,dy=((i*.62+u)%1);
          c.globalAlpha=(1-u)*Math.sin(dy*Math.PI);
          diamond(c,i%3?'#fff7af':f.color,x+Math.cos(a)*rad,y+Math.sin(a)*6-dy*86,1+i%2,3+i%4);
        }
        c.restore();
        if(u<.8&&f.hero===me.id&&f.level)rimLabel(c,'Level '+f.level,x,y-56-u*26,'#ffeb9b',13);
        continue;
      }
      if(f.kind==='trade'){
        if(f.gold&&age<.95)rimLabel(c,(f.gold>0?'+':'')+f.gold+' gold',p.x,p.y-47-age*25,'#ffcf73');
        continue;
      }
      if(f.kind==='treasure'&&f.containerKind==='bossChest')continue;
      if(f.kind==='treasure'||f.kind==='shatter'){treasureBurst(c,f,p,age);continue;}
      if(f.attack){if(age<.85||age<(f.flight??0)+(f.draw??0))heroFX(c,f,p,age,screen,fxDensity);continue;}
      if(f.kind==='number'){
        if(age<.85){
          c.globalAlpha=clamp(1.4-age*1.5,0,1);
          rimLabel(c,f.crit?String(f.value)+'!':String(f.value),p.x+f.id%15-7,p.y-30-age*24,f.crit?'#ffe08a':f.color,f.crit?16:10);
          c.globalAlpha=1;
        }
        continue;
      }
      if(age>.69)continue;
      c.globalAlpha=Math.max(0,1-age/.69);
      if(f.kind==='slash'){
        const start=f.direction-1.08+age*.5,end=f.direction+1;
        const points=[];
        for(let i=0;i<=12;i++){
          const a=start+(end-start)*i/12,q=screen(f.x+Math.cos(a)*f.r,f.y+Math.sin(a)*f.r);
          points.push([q.x,q.y-9-i%3]);
        }
        for(let i=1;i<points.length;i++)line(c,f.color,...points[i-1],...points[i],i>3&&i<10?3:1);
      }else if(f.kind==='blink'){
        const q=screen(f.tx,f.ty);line(c,f.color,p.x,p.y-11,q.x,q.y-11,3);
      }else if(f.kind==='cast'){
        const q=screen(f.x+Math.cos(f.direction)*.7,f.y+Math.sin(f.direction)*.7);
        gem(c,f.color,q.x,q.y-15,5);
      }else{
        const radius=(f.r??1.5)*(.33+age*.94);
        hazardRing(c,p.x,p.y,radius,f.color,t,'burst',true);
        for(let i=0;i<9;i++){
          const a=i*2.399+f.id,rr=radius*(.3+i%4*.2),q=screen(f.x+Math.cos(a)*rr,f.y+Math.sin(a)*rr);
          px(c,f.color,q.x,q.y-age*(18+i*2),i%2+1,2);
        }
      }
      c.globalAlpha=1;
    }
    if(!fast){
      if(ashZone)ashWeather(c,w,h,camera,zone,t);
      else if(marine)coastWeather(c,w,h,camera,zone,t);
      else if(style==='moonlit')moonlight(c,w,h,camera,zone,t);
    }
    // Place shard and shared-gold tags without obscuring adjacent loot.
    c.save();c.font='bold 8px system-ui';c.textAlign='center';
    const placed=[];
    for(const tag of lootLabels){
      const half=Math.ceil(c.measureText(tag.text).width/2)+5;
      const x=clamp(tag.x,half,w-half);
      let y=tag.y;
      while(y<h-4&&placed.some(b=>Math.abs(b.y-y)<14&&Math.abs(b.x-x)<b.half+half+2))y+=14;
      if(y>=h-4)continue;
      placed.push({x,y,half});
      px(c,'#091021e8',x-half,y-9,2*half,12);
      px(c,tag.color,x-half,y-9,1,12);
      c.fillStyle=tag.color;c.fillText(tag.text,x,y);
    }
    c.restore();
    if(!globalThis.hfNames?.(labels))for(const entry of labels)rimLabel(c,entry.text,entry.x,entry.y,entry.color,entry.size??10);
    if(zone==='forest'){
      for(let i=0;i<35;i++){
        const x=(i*67.53+Math.cos(t*.26+i)*21)%w,y=(i*45.21+Math.sin(t*.48+i)*18)%h;
        if(Math.sin(i*2+t*.8)>.4)px(c,'#b9ae6d9b',x,y,1+(i%7===0),1);
      }
    }
    for(const peer of party){
      const p=screen(peer.x,peer.y);
      if(peer.id===state.me||!peer.connected||onScreen(p,-13))continue;
      const x=clamp(p.x,22,w-22),y=clamp(p.y,47,h-62);
      gem(c,CLASSES[peer.classId].color,x,y,4);
      rimLabel(c,peer.name,x,y+13);
    }
    if(aimTarget&&previewAction){
      const id=me.classId,ult=previewAction==='ultimate',role=CLASSES[id];
      const bonus=ult?0:skillCardBonus(id,state.self?.upgradeRanks?.[id==='gunslinger'?'black-powder':'thunderheart']??0);
      const radius={gunslinger:ult?6.5:3.1*(1+bonus/100),prism:ult?6.2:3.35,spellbow:ult?4.4:3.2,astral:ult?5.3:2.8,
       tempest:ult?4.6:2.55,bard:ult?5.8:3.65,alchemist:ult?6:3.4,chronist:ult?6:3.25,tideborn:ult?4:3.7,puppet:ult?2.25:.65,warden:ult?4.7:2.9,hexer:ult?4.7:2.8,ranger:ult?0:4.15,keeper:ult?6:4.2,shade:ult?3.65:0,berserker:ult?4:2.8,frostweaver:ult?5.5:3.2,reaper:ult?4.6:3.6,druid:ult?5:3.1}[id];
      const length=id==='tempest'&&!ult?6+bonus:
        id==='keeper'?(ult?10:8):
        ['hexer','druid','frostweaver','gunslinger','prism','spellbow','astral','alchemist','puppet'].includes(id)||
        !ult&&['bard','chronist','tideborn'].includes(id)||(id==='ranger'&&!ult||id==='reaper'&&ult)?12:!ult&&id==='berserker'?6:!ult&&id==='shade'?4.6:0;
      const dir=Math.atan2(aimTarget.y-me.y,aimTarget.x-me.x),dist=Math.min(length,distance(aimTarget,me));
      const raw=state.party.find(p=>p.id===state.me);
      const p=screen(raw.x,raw.y);
      const q=screen(raw.x+Math.cos(dir)*dist,raw.y+Math.sin(dir)*dist);
      c.save();c.strokeStyle=role.color;c.lineWidth=1.2;c.setLineDash([5,3]);c.lineDashOffset=-t*14;
      if((id==='ranger'&&ult)||id==='arbalist'){
        const reach=role.range*(WEAPONS[me.weaponId]?.rangeScale??1);
        const angles=id==='arbalist'?(ult?[-.48,-.32,-.16,0,.16,.32,.48]:[0]):rangerVolley(state.self??{},state.time).angles;
        for(const offset of angles){
          const end=screen(raw.x+Math.cos(dir+offset)*reach,raw.y+Math.sin(dir+offset)*reach);
          if(id==='ranger'&&offset===0){
            const dx=-Math.sin(dir)*1.08,dy=Math.cos(dir)*1.08;
            const edge=screen(raw.x+dx,raw.y+dy),w=edge.x-p.x,h=edge.y-p.y;
            poly(c,'#77ffd527',[[p.x+w,p.y+h],[end.x+w,end.y+h],[end.x-w,end.y-h],[p.x-w,p.y-h]]);
          }
          line(c,role.color,p.x,p.y-14,end.x,end.y-14,1.25);
        }
      }else{
        if(dist)line(c,role.color,p.x,p.y,q.x,q.y,1);
        const ring=r=>{c.beginPath();c.ellipse(q.x,q.y,r*TX*Math.SQRT2,r*TY*Math.SQRT2,0,0,2*Math.PI);c.stroke();};
        if(radius){
          oval(c,role.color+'24',q.x,q.y,radius*TX*Math.SQRT2,radius*TY*Math.SQRT2);
          ring(radius);if(id==='warden'&&ult)ring(6);
        }else ring(.65);
        diamond(c,'#ffefa7',q.x,q.y,4,2);
      }
      c.restore();
    }
    if(aimTarget&&(!previewAction||document.documentElement.dataset.inputDevice==='pad')&&markerContext&&reticle?.naturalWidth){
      // Use the same gold ring as the UI, independent of the world's pixel zoom.
      const q=screen(aimTarget.x,aimTarget.y),cw=canvas.clientWidth,ch=canvas.clientHeight;
      if(cw>0&&ch>0){
        const x=clamp(q.x*cw/w,14,cw-14),y=clamp(q.y*ch/h,14,ch-14);
        markerContext.save();
        markerContext.setTransform(markerCanvas.width/cw,0,0,markerCanvas.height/ch,0,0);
        markerContext.drawImage(reticle,Math.round(x)-24,Math.round(y)-24,48,48);
        markerContext.restore();
      }
    }
    for(const [id,p] of tracks)if(t-p.seen>4)tracks.delete(id);
    c.restore();
    const key=canvas.width+':'+canvas.height+':'+style;
    if(!fast&&key!==vignetteKey){
      // Rasterize once per viewport instead of shading the full scene each frame.
      vignetteKey=key;vignette=document.createElement('canvas');vignette.width=w;vignette.height=h;
      const dc=vignette.getContext('2d'),gradient=dc.createRadialGradient(w*.5,h*.48,h*.16,w*.5,h*.48,w*.66);
      gradient.addColorStop(0,'#00000000');gradient.addColorStop(.62,'#00000000');gradient.addColorStop(1,palette.ambient+'57');
      dc.fillStyle=gradient;dc.fillRect(0,0,w,h);
    }
    if(!fast)c.drawImage(vignette,0,0);
    const markerTargets=markerDue?objectiveTargets(state,me):[];
    if(markerTargets.length){
      const cssW=cssWidth,cssH=cssHeight,scaleX=cssW/w,scaleY=cssH/h;
      if(cssW>0&&cssH>0){
        // Do not cover nearby names, valve states or ladder prompts with
        // objective arrows. Convert world-canvas label extents to CSS pixels.
        const blocked=markerHudBounds(cssW,cssH,t).slice();
        if(deferNames&&labels.length){
          c.save();
          for(const entry of labels){
            const size=entry.size??10;
            c.font='bold '+size+'px system-ui';
            const half=c.measureText(entry.text).width/2+3;
            blocked.push({left:(entry.x-half)*scaleX,right:(entry.x+half)*scaleX,top:(entry.y-size-3)*scaleY,bottom:(entry.y+4)*scaleY});
          }
          c.restore();
        }
        const markers=placeObjectiveMarkers(markerTargets,(x,y,target)=>{
          const q=screen(x,y),height=templeGate(target.id)?284:ashZone&&ashHeights[target.kind]?ashHeights[target.kind]+24:target.kind==='sanctuaryGate'?210:target.kind==='altar'?184:target.kind==='portal'?76:target.zone==='coast'?82:67;
          return {x:q.x*scaleX,y:q.y*scaleY,height:Math.min(height*scaleY,cssH*.43)};
        },{width:cssW,height:cssH,blocked,origin:{x:cssW*.5,y:cssH*.51}});
        if(markerContext){
          markerContext.save();markerContext.scale(markerCanvas.width/cssW,markerCanvas.height/cssH);drawObjectiveMarkers(markerContext,markers,t);markerContext.restore();
        }else{c.save();c.scale(1/scaleX,1/scaleY);drawObjectiveMarkers(c,markers,t);c.restore();}
      }
    }
    return visualTime;
  }
  function primeActors(zone){
    // Draw with the real gameplay context behind level-loading. The next
    // preparation frame clears this isolated pose before the ready signal.
    const kind=zone==='coast'||zone==='salt'?'drowned':volcanic(zone)?'coalhound':'husk';
    const e={id:7,kind,zone,facing:Math.PI,step:0,attackAt:-10,motion:.8};
    c.save();enemySprite(c,e,logicalW*.44,logicalH*.53,0,0,.45);c.restore();
  }
  const project=(x,y)=>{const p=screen(x,y),r=canvas.getBoundingClientRect();return {x:r.left+p.x*r.width/logicalW,y:r.top+p.y*r.height/logicalH};};
  return {primeActors,nativePan:()=>({x:(camera.u/TX+camera.v/TY)*.5,y:(camera.v/TY-camera.u/TX)*.5}),nativeLift:(x,y)=>lift(climbing,x,y),render,pointer,project,prepareLevel,
    noteGuestInput:(seq,input)=>guestMotion.note(seq,input),noteNetworkFrame:(packet,now)=>remotePlayout.note(packet,now),networkPlayoutStats:()=>remotePlayout.stats(),
    resetGuestMotion:()=>{renderedHero=null;guestMotion.reset();remotePlayout.reset();tracks.clear();groundView=null;}};
}

export function mapPoints(zone,progress,requiredAreas=[]){
  const locations=REGIONS[zone].props.filter(p=>p.id&&pointColors[p.kind]&&!omittedPoints.has(p.id)&&p.kind!=='seal'&&p.kind!=='beacon')
    .concat(progress.sealSites.filter(p=>p.zone===zone),(progress.shrines??[]).filter(p=>p.zone===zone),(progress.campfireSites??[]).filter(p=>p.zone===zone),(progress.shopSites??[]).filter(p=>p.zone===zone))
    .map(p=>({...p,color:p.kind==='offering'?(p.cursed?'#ff7897':'#adfceb'):p.kind==='beacon'&&progress.campfires?.[p.id]?'#777a73':p.color??pointColors[p.kind],label:p.kind==='sanctuaryGate'?p.name+(progress.sanctum?' (open)':' (sealed)'):p.kind==='beacon'?'Campfire':p.id==='rootRune'?'Rune tablets':p.id==='wick3'?'Braziers':p.name}));
  if(volcanic(zone))for(const point of locations)Object.assign(point,ashMarker(point,progress));
  const cave=progress.sealSites.find(s=>s.zone==='cave');
  if(zone==='forest'&&cave){
    const entrance=locations.find(p=>p.id==='cavemouth');
    if(entrance)Object.assign(entrance,{color:cave.color,pair:cave.pair,objectiveId:cave.id});
  }
  return [...locations,...requiredAreas.filter(a=>a.zone===zone).map(a=>({...a,label:a.name,kind:'encounter'}))];
}
// An ember shoreline outlines walkable space even when the whole march
// is compressed into the minimap. Keep the lava interior dark behind labels.
function ashMapColor(map,x,y,progress){
  const i=y*map.width+x,tiles=map.tiles,type=tiles[i];
  const forged=ashKeyForged(progress);
  if(type==='ashbridge'&&forged)return '#fff3ae';
  if(type==='ashgate')return progress.runes?'#fdd899':'#f66939';
  if(type==='lava'||type==='ashbridge'){
    const bank=j=>tiles[j]&&tiles[j]!=='lava'&&(tiles[j]!=='ashbridge'||forged)&&tiles[j]!=='escarpment';
    if(bank(i-1)||bank(i+1)||bank(i-map.width)||bank(i+map.width))return '#ee8446';
    const vein=Math.sin(y*.45+x*.13+Math.sin(x*.25))+Math.cos(x*.24-y*.32);
    return vein>1.88?'#853336':vein>.3?'#602335':'#501d31';
  }
  if(type==='escarpment')return tiles[i-map.width]!==type?'#95615a':tiles[i+map.width]!==type?'#170f1d':'#281b2d';
  if(type==='ashpath'||type==='ironfloor')return '#bd8b67';
  if(type==='basalt'||type==='drystone')return '#6f5760';
  return mapColors[type]??'#221221';
}
const miniatureCache=new Map();
function miniature(map,progress){
  const zone=map.zone,ashZone=volcanic(zone);
  const mapKey=zone;
  if(!miniatureCache.has(mapKey)){
    const base=document.createElement('canvas');base.width=map.width;base.height=map.height;
    // One pixel per square. Upload once instead of routing 100,000+ fill
    // calls through the canvas command queue on the first HUD update.
    const b=base.getContext('2d'),image=b.createImageData(map.width,map.height);
    const data=image.data,colors=new Map();
    for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
      const i=y*map.width+x,offset=i*4;
      const color=ashZone?ashMapColor(map,x,y,progress):mapColors[map.tiles[i]]??'#141a1c';
      let rgb=colors.get(color);
      if(rgb===undefined){rgb=parseInt(color.slice(1),16);colors.set(color,rgb);}
      data[offset]=rgb>>16;data[offset+1]=(rgb>>8)&255;data[offset+2]=rgb&255;data[offset+3]=255;
    }
    b.putImageData(image,0,0);
    miniatureCache.set(mapKey,base);
  }
  return miniatureCache.get(mapKey);
}
const firePixels=['.....#.....','....#r#....','...#rr#....','..##ror##..','.#rroyorr#.','.#royyyor#.','.#roywyor#.','..#royor#..','.##r###r##.','#bbwwwbbwb#','.###bbb###.','....###....'];
function drawMapFire(c,x,y,size,spent){
  const ink=spent?{'#':'#080f15',r:'#69717a',o:'#889096',y:'#adb1b6',w:'#d4d5d4',b:'#89837b'}:
    {'#':'#140e17',r:'#ff5c22',o:'#ff9c18',y:'#ffe560',w:'#fff6c8',b:'#c98752'};
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(size,size);
  for(let row=0;row<firePixels.length;row++)for(let i=0;i<11;i++){
    const color=ink[firePixels[row][i]];
    if(color){c.fillStyle=color;c.fillRect(i-5,row-6,1.02,1.02);}
  }
  c.restore();
}
export function drawMap(canvas,state,large=false){
  if(!state)return;
  const zone=state.zone,map=MAPS[zone],c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const scale=Math.min((w-(large?22:8))/map.width,(h-(large?22:8))/map.height),ox=(w-map.width*scale)/2,oy=(h-map.height*scale)/2;
  const ashZone=volcanic(zone);
  px(c,ashZone?'#1a101a':'#101917',0,0,w,h);c.imageSmoothingEnabled=false;
  c.drawImage(miniature(map,state.progress),ox,oy,map.width*scale,map.height*scale);
  if(zone==='temple'&&state.progress.morcantArenaLocked)px(c,'#ed9a70',ox+12*4*scale,oy+MORCANT_GATE_Y*scale,27*4*scale,Math.max(2,2*scale));
  const occupied=[],deferredLabels=[],fullMapLabels=large&&(canvas.clientWidth||w)>=320,showSealLabels=large&&(canvas.clientWidth||w)>=220;
  function mapLabel(text,x,y,preferred,force=false){
    c.font='bold 10px system-ui';
    const half=c.measureText(text).width/2+3;
    const left=clamp(x,half,w-half);
    for(const offset of [preferred,preferred<0?16:-8,-21,29,-34,42]){
      const baseline=y+offset;
      if(baseline<12||baseline>h-3||occupied.some(a=>Math.abs(a.x-left)<a.half+half&&Math.abs(a.y-baseline)<13))continue;
      occupied.push({x:left,y:baseline,half});
      rimLabel(c,text,left,baseline);
      return;
    }
    if(force){rimLabel(c,text,left,y+preferred);occupied.push({x:left,y:y+preferred,half});}
  }
  const areas=(state.requiredAreas??[]).filter(a=>a.zone===zone);
  const activeAreas=areas.filter(a=>a.status!=='cleared');
  const mapLocations=mapPoints(zone,state.progress,areas);
  const hitList=mapHitList(canvas),selected=pinnedObjective(state)?.id;
  if(ashZone)for(const point of mapLocations){
    if(!isCliffRoute(point)||!point.arrival||point.up===false)continue;
    const x=ox+point.x*scale,y=oy+point.y*scale,u=ox+point.arrival.x*scale,v=oy+point.arrival.y*scale;
    line(c,'#1c1022',x,y,u,v,large?5:3);
    line(c,point.color,x,y,u,v,large?2:1);
    if(point.kind==='drop')poly(c,point.color,[[u-3,v-5],[u+3,v-5],[u,v+1]]);
  }
  const seals=mapLocations.filter(p=>p.kind==='seal').map(point=>{const area=areas.find(a=>a.sealId===point.id);const status=sealMapStatus(point,state,area);return {point,area,status,x:ox+point.x*scale,y:oy+point.y*scale,r:sealMapRadius(large,status)+4};});
  const links=[...seals];
  const mouth=mapLocations.find(p=>p.id==='cavemouth'&&p.objectiveId);
  if(mouth&&!state.progress.seals[mouth.objectiveId]){
    links.push({point:{...mouth,id:mouth.objectiveId},x:ox+mouth.x*scale,y:oy+mouth.y*scale});
    hitList.push({x:ox+mouth.x*scale,y:oy+mouth.y*scale,r:15,id:mouth.objectiveId});
  }
  drawPairLinks(c,areas,links,ox,oy,scale,large,selected);
  // Draw the actual activation radii before icons so the combat areas read as circles.
  for(const area of activeAreas){
    const x=ox+area.x*scale,y=oy+area.y*scale,r=Math.max(large?10:7,area.radius*scale);
    c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    const color=area.color??'#ffc36d';
    c.fillStyle=color+(area.status==='active'?'63':area.status==='locked'?'15':'32');c.fill();
    c.strokeStyle=color;c.lineWidth=area.status==='active'||selected&&area.objectiveId===selected?2.8:large?1.65:1.15;
    if(area.objectiveId)hitList.push({x,y,r:Math.max(r,12),id:area.objectiveId});
    if(area.status==='locked')c.setLineDash([3,3]);c.stroke();c.restore();
  }
  for(const point of mapLocations){
    if(point.kind==='encounter'&&state.requiredAreas)continue;
    if(point.kind==='seal'||point.kind==='beacon')continue; // All seals get dedicated rune markers after counts.
    const x=ox+point.x*scale,y=oy+point.y*scale;
    if(point.kind==='offering'){
      const spent=state.claimedShrines?.includes(point.id);
      const color=spent?'#79827e':point.color;
      c.save();c.translate(Math.round(x),Math.round(y));if(!large)c.scale(.7,.7);
      c.fillStyle='#080916';c.fillRect(-5,-5,10,11);c.fillRect(-3,-8,6,4);c.fillRect(-7,3,14,5);
      c.fillStyle=color;c.fillRect(-3,-4,6,8);c.fillRect(-2,-6,4,3);c.fillRect(-1,-7,2,2);c.fillRect(-5,5,10,2);
      c.fillStyle='#101326';c.fillRect(-1,-2,2,4);
      if(point.cursed&&!spent){c.fillStyle='#62081e';c.fillRect(-3,-1,6,2);c.fillStyle='#fff1dc';c.fillRect(-1,-1,2,2);}
      c.restore();
      if(large&&!spent)deferredLabels.push([point.cursed?'Cursed Obelisk':'Obelisk',x,y,-10]);
      continue;
    }
    if(ashZone&&point.kind==='valve'){
      const size=large?6:4;
      oval(c,'#100f1c',x,y,size+1,size+1);oval(c,point.color,x,y,size,size);
      oval(c,'#261c32',x,y,size-2,size-2);px(c,'#f5efcf',x-1,y-1,2,2);
      if(fullMapLabels)deferredLabels.push([point.label,x,y,-10]);
      continue;
    }
    if(ashZone&&isCliffRoute(point)){
      const r=large?3:2;
      if(point.kind==='ladder'){
        px(c,'#121623',x-r-1,y-r-1,2*r+3,2*r+3);
        for(const a of [-r,r])px(c,point.color,x+a,y-r,1,2*r+1);
        for(const a of [-1,1])px(c,point.color,x-r,y+a,r*2,1);
      }else gem(c,point.color,x,y,r);
      if(fullMapLabels&&point.up!==false)deferredLabels.push([point.label,x,y,point.up?14:-9]);
      continue;
    }
    const cleared=point.kind==='altar'&&state.progress.altar||point.kind==='encounter'&&state.encounters[point.id]?.done;
    gem(c,cleared?'#a1c89b':point.color,x,y,large?4:3);
    if(fullMapLabels&&point.label&&(!['cache','beacon'].includes(point.kind)||!seals.length))deferredLabels.push([point.label,x,y,point.kind==='merchant'?13:-8]);
  }
  // Count marker: remaining across ALL waves, not the currently spawned enemies.
  const countAvoid=seals.map(s=>({x:s.x,y:s.y,rx:s.r,ry:s.r}));
  for(const p of state.party)if(p.connected&&p.zone===zone)countAvoid.push({x:ox+p.x*scale,y:oy+p.y*scale,rx:5,ry:5});
  for(const area of areas){
    const x=ox+area.x*scale,y=oy+area.y*scale;
    if(area.status==='cleared'&&area.sealId)continue; // The ready seal gets its own icon.
    if(area.status==='cleared'&&(!area.objectiveId||state.progress.seals[area.objectiveId])){gem(c,'#a1c89b',x,y,large?3:2);continue;}
    if(!large&&area.status!=='active'){
      if(!area.sealId){oval(c,'#0d1415',x,y,3,3);oval(c,area.color,x,y,2,2);}
      continue;
    }
    const size=large?12:10,label=large?area.badge+' '+(area.remaining||'Ã¢Å“â€œ'):String(area.remaining);
    c.save();c.font='bold '+size+'px system-ui';c.textAlign='center';c.textBaseline='middle';
    const half=Math.max(6,c.measureText(label).width/2+3);
    const position=chooseMapCountPosition(x,y,half,w,h,countAvoid,!!area.sealId),bx=position.x,by=position.y;
    countAvoid.push({x:bx,y:by,rx:half+1,ry:8});occupied.push({x:bx,y:by,half:half+1});
    c.fillStyle='#0b111cf7';c.strokeStyle=area.color??'#e8c988';c.lineWidth=area.status==='active'?1.8:1;
    if(area.objectiveId)hitList.push({x:bx,y:by,r:half,id:area.objectiveId});
    if(Math.abs(bx-x)>3||Math.abs(by-y)>3){c.beginPath();c.moveTo(x,y);c.lineTo(bx,by);c.stroke();}
    c.beginPath();c.roundRect(bx-half,by-7,half*2,14,4);c.fill();c.stroke();
    c.fillStyle=area.color??'#fff3dd';c.fillText(label,bx,by+.5);c.restore();
    if(fullMapLabels&&!area.objectiveId)deferredLabels.push([area.prerequisite?'Clear '+area.prerequisite:area.name,x,y,-Math.max(12,area.radius*scale+3)]);
  }
  // Seal fires sit only five tiles from the stone. Offset their icons from
  // the diamond and its counter, with a leader back to the actual fire.
  for(const point of mapLocations.filter(p=>p.kind==='beacon')){
    const x=ox+point.x*scale,y=oy+point.y*scale;
    const spent=!!state.progress.campfires?.[point.id];
    const pos=chooseMapCountPosition(x,y,large?7:4,w,h,countAvoid,false);
    const size=large?1.55:1;
    countAvoid.push({...pos,rx:6*size,ry:7*size});occupied.push({...pos,half:6*size});
    if(Math.hypot(pos.x-x,pos.y-y)>7)line(c,spent?'#949495':'#eaba73',x,y,pos.x,pos.y,1);
    drawMapFire(c,pos.x,pos.y,size,spent);
    if(large)deferredLabels.unshift(['Campfire',pos.x,pos.y,17]);
  }
  // Ritual diamonds are always on top of combat circles and other map markers.
  for(const seal of seals){
    drawSealMapMarker(c,seal.x,seal.y,large,seal.status,seal.point.color);
    hitList.push({x:seal.x,y:seal.y,r:seal.r,id:seal.point.id});
    if(showSealLabels&&seal.status!=='broken')mapLabel(seal.point.label,seal.x,seal.y,-seal.r-4);
  }
  for(const seal of seals)occupied.push({x:seal.x,y:seal.y,half:seal.r});
  for(const label of deferredLabels)mapLabel(...label);
  for(const p of state.party){
    if(p.zone!==zone||!p.connected)continue;
    const x=ox+p.x*scale,y=oy+p.y*scale;
    oval(c,'#0d1415',x,y,5,5);
    oval(c,p.id===state.me?'#fff1ce':CLASSES[p.classId].color,x,y,3,3);
    if(large&&state.party.filter(q=>q.connected).length>1)mapLabel(p.id===state.me?'You':p.name,x,y,15);
  }
}
