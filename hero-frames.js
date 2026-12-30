import { WEAPONS, DEFAULT_WEAPONS } from './weapons.js?build=portfolio-demo-inventory-128';
import { densityFor } from './particle-light.js?build=portfolio-demo-inventory-128';
import { drawWeaponShape } from './weapon-art.js?build=portfolio-demo-inventory-128';
// A frame is a complete, individually drawn pose. No body-part transforms,
// rotations, cutouts, interpolation or silhouette scaling during animation.
export const FRAME_DURATIONS=Object.freeze({dodge:.32,attack:.29,melee:.24,chargedRelease:.44,skill:.58,ultimate:.78,flask:.52,interact:.36,hurt:.24,down:.75,revive:.55});
export const FRAME_ACTIONS=Object.freeze(['idle','walk','dodge','attack','charge','chargedRelease','skill','ultimate','flask','interact','hurt','down','revive']);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const cycle=(x)=>((x%1)+1)%1;
// Contact cells in the painted sequences. Time anticipation independently
// of follow-through, so switching weapons never shifts the release pose.
const contacts={warden:[3,2,3,3],
ranger:[4,1,3,5],
hexer:[3,1,3,3],
shade:[3,1,3,3],
keeper:[4,2,3,3]};
const expansionCells=[3,1,2,3];
const moves={attack:0,chargedRelease:1,skill:2,ultimate:3};
import {contactTime} from './contact.js?build=portfolio-demo-inventory-128';
export {contactTime};
export function selectHeroFrame(state,actions,role=state.classId){
  const t=state.runTime??0,age=Math.max(0,t-(state.poseAt??-100));
  const duration=state.poseAction==='attack'&&role==='shade'?.19:FRAME_DURATIONS[state.poseAction];
  const action=state.down?'down':state.rolling?'dodge':state.charging?'charge':duration&&age<duration?state.poseAction:(state.motion??0)>.05?'walk':'idle';
  const frames=actions[action]??actions.idle;if(!frames?.length)return null;
  const span=action===state.poseAction?duration:FRAME_DURATIONS[action];
  const phase=action==='idle'?cycle(t*.65):action==='walk'?cycle((state.walkPhase??0)/(Math.PI*2)):action==='charge'?clamp(state.charge??0,0,1):clamp(age/(span??1),0,1);
  let position=phase*frames.length;
  const release=role&&contactTime(role,action);
  if(release&&frames.length>1){
    const cell=Math.min(frames.length-1,(contacts[role]??expansionCells)[moves[action]]);
    // Stay continuous when the clock crosses release between display frames.
    position=age<release?cell*age/release:cell+(frames.length-cell)*(age-release)/(span-release);
    position=Math.min(frames.length,position+1e-8);
  }
  const index=Math.min(frames.length-1,Math.floor(position));
  return {action,index,phase,subframe:position-index,frame:frames[index],drawPhase:release?clamp((age+1e-9)/release,0,1):1};
}
function bowTension(shape,{action,drawPhase}){
  if(drawPhase>=1)return 0;
  if(action==='chargedRelease')return 1;
  if(action==='attack'||(shape!=='runebow'&&action==='ultimate'))return Math.min(1,.23+drawPhase*.98);
  return 0;
}
import {HERO_ATLAS} from './ue-heroes.js?build=portfolio-demo-inventory-128';
// Match the original attack contact cell even on the special two-handed sheets.
// Travel and revive also use these crops. Negative offsets are in atlas pixels.
function heroCrop(book,f,action,index){
  const [x,y,w]=f.rect;
  const n=w===96?30+x/96:x/80+6*(y/64);
  if(action==='idle'&&n===(index<6?(index===3?2:0):1))return book[120+index]??book[n];
  if(action==='ultimate')return book[80+n]??book[n];
  if(action==='charge'||action==='skill'||action==='chargedRelease')return book[40+n]??book[n];
  return book[n];
}
function stampPose(c,image,crop,scale,trail=0){
  const [x,y,w,h,dx,dy]=crop;
  c.drawImage(image,x,y,w,h,(dx*.5+trail)*scale,dy*.5*scale,w*.5*scale,h*.5*scale);
}
export function renderHeroFrame(c,images,asset,classId,state){
  if(!asset)return false;
  const actions=state.weaponId===DEFAULT_WEAPONS[classId]&&asset.armed?asset.armed:asset.actions;
  const pick=selectHeroFrame(state,actions,classId);if(!pick)return false;
  const beast=classId==='druid'&&state.beast;
  const key=beast?'beast':classId;
  const f=pick.frame,tex=images[key]?.image??images[key];
  const book=tex?.naturalWidth?HERO_ATLAS[key]:null;
  const crop=book&&heroCrop(book,f,pick.action,pick.index);
  // Standalone callers may still provide original logical cells, including
  // user-drawn sheets with arbitrary bounds. Keep those anchors and scale.
  const image=crop?tex:(images[f.sheet]?.image??images[f.sheet]);
  if(!image?.naturalWidth)return false;
  const [ax,ay]=f.anchor,scale=asset.scale??1;
  const old=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;

  const sprite=crop?image:(asset.costume&&typeof document!=="undefined"?outfitSheet(image,beast?"beast":asset.costume,actions):image);
  // Leave one translucent copy of the previous whole pose at peak speed.
  // It disappears over the next frame, with the current silhouette fully opaque.
  const detail=densityFor(state.fxDensity??1);
  if(pick.action==='dodge'&&pick.index>0&&detail>.6){
    const prev=actions.dodge[pick.index-1];
    if(prev.sheet===f.sheet&&prev!==f){
      const alpha=c.globalAlpha;
      c.globalAlpha=alpha*.28*(1-pick.subframe)*detail;
      if(crop)stampPose(c,image,heroCrop(book,prev,'dodge',pick.index-1),scale,-4);else c.drawImage(sprite,...prev.rect,(-prev.anchor[0]-4)*scale,-prev.anchor[1]*scale,prev.rect[2]*scale,prev.rect[3]*scale);
      c.globalAlpha=alpha;
    }
  }
  if(crop)stampPose(c,image,crop,scale);else c.drawImage(sprite,...f.rect,-ax*scale,-ay*scale,f.rect[2]*scale,f.rect[3]*scale);
  // Grip metadata is authored per whole pose, not inferred from rotating a cutout.
  const weapon=WEAPONS[state.weaponId]??WEAPONS[DEFAULT_WEAPONS[classId]];
  const thrown=weapon?.shape==='flask'&&pick.phase<.86&&pick.drawPhase===1&&moves[pick.action]!==undefined;
  if(!beast&&!thrown&&f.grip&&weapon&&pick.action!=='melee'){
    const size=asset.weaponScale??.7;
    const bow=['longbow','recurvedBow','thornbow','runebow'].includes(weapon.shape);
    const bend=weapon.id==='lunar-bow'?19:weapon.shape==='recurvedBow'?15:13;
    function equip([gx,gy,angle],hand){
      // The bow origin is on its string. Blades are drawn from the crossguard.
      const dx=bow?-bend*size:0,dy=bow?0:-5*size;
      const x=(gx-ax)*scale+dx*Math.cos(angle)-dy*Math.sin(angle)+(bow?2:0);
      const y=(gy-ay)*scale+dx*Math.sin(angle)+dy*Math.cos(angle);
      const draw=bow?bowTension(weapon.shape,pick):0;
      if(!bow&&asset.trail!==0&&detail>.53&&pick.index>0&&(pick.action==='attack'||pick.action==='chargedRelease'||pick.action==='skill')){
        const prev=actions[pick.action][pick.index-1],last=hand===-1?prev.offhand:prev.grip;
        if(last){
          // Trace the tip between two real grip bearings. The painted body
          // and its held weapon remain locked to this pose throughout.
          const reach=(asset.trail??(weapon.shape==='daggers'?27:weapon.shape==='crossbow'?21:38))*size;
          const tx=x+Math.sin(angle)*reach,ty=y-Math.cos(angle)*reach;
          const ox=(last[0]-prev.anchor[0])*scale+Math.sin(last[2])*(reach-dy),oy=(last[1]-prev.anchor[1])*scale-Math.cos(last[2])*(reach-dy);
          const speed=Math.hypot(tx-ox,ty-oy),fade=(1-pick.subframe)*detail;
          if(speed>11&&fade>.06){
            const mx=(ox+tx)/2+Math.sin(angle)*speed*.16,my=(oy+ty)/2-Math.cos(angle)*speed*.16;
            c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=fade*.52;
            c.fillStyle=weapon.accent;c.beginPath();c.moveTo(ox,oy);
            c.quadraticCurveTo(mx,my,tx,ty);c.lineTo(tx-5*Math.sin(angle),ty+5*Math.cos(angle));
            c.quadraticCurveTo(mx-3*Math.sin(angle),my+3*Math.cos(angle),ox,oy);c.fill();
            c.fillStyle='#ffffe6';c.fillRect(Math.round(tx),Math.round(ty),2,2);
            c.restore();
          }
        }
      }
      drawWeaponShape(c,weapon,{x,y,angle,hand,held:true,scale:size,charge:state.charging?state.charge??0:draw,
        rarity:state.weaponRarity??-1,action:pick.action,phase:pick.phase,time:state.runTime??0});
    }
    if(f.offhand)equip(f.offhand,-1);
    equip(f.grip,f.offhand?1:0);
  }
  c.imageSmoothingEnabled=old;return true;
}

// Each costume is rasterized once into transparent cells. Head coordinates
// are individually pinned to the brow in each of the 30 full-body drawings.
const brows={
  berserker:[[46,15],[42,14],[45,16],[46,19],[46,26],[49,31],[47,21],[47,19],[47,17],[47,21],[47,19],[47,17],[47,34],[50,34],[48,40],[34,44],[29,34],[44,31],[45,22],[48,28],[46,24],[49,23],[51,29],[45,22],[49,29],[44,19],[42,17],[33,21],[49,39],[58,51]],
  frostweaver:[[43,15],[41,15],[45,16],[44,19],[45,20],[48,23],[48,19],[47,18],[47,17],[47,19],[46,18],[46,17],[46,29],[46,30],[47,39],[34,43],[29,32],[45,31],[44,20],[46,25],[45,20],[47,19],[48,24],[44,21],[47,27],[45,18],[44,17],[33,21],[49,39],[54,50]],
  arbalist:[[44,15],[44,15],[45,16],[46,19],[47,26],[49,31],[47,21],[47,19],[47,17],[47,21],[47,19],[47,17],[47,34],[49,34],[48,40],[34,44],[29,34],[44,31],[45,22],[48,28],[46,23],[49,23],[51,29],[45,22],[49,29],[44,19],[42,17],[33,21],[49,39],[58,51]],
  reaper:[[44,18],[41,16],[44,19],[45,21],[46,27],[48,31],[46,22],[46,19],[45,19],[46,22],[46,19],[45,19],[47,34],[49,34],[48,40],[34,44],[29,34],[44,31],[45,22],[48,28],[46,23],[49,23],[51,29],[45,22],[49,29],[44,19],[42,17],[33,21],[49,39],[58,51]],
  druid:[[43,15],[41,14],[44,16],[44,19],[46,25],[48,30],[47,20],[46,19],[46,17],[47,20],[46,19],[46,17],[47,34],[49,34],[48,40],[34,44],[29,34],[44,31],[45,22],[48,28],[46,23],[49,23],[51,29],[45,22],[49,29],[44,19],[42,17],[33,21],[49,39],[58,51]]
};
const threads={
  berserker:['100d20 442032 86362d d46229 fca244 fff6b7','0e0b20 39152b 861828 d13122 ff6232 ffc715'],
  arbalist:['090d1d 243251 345279 4777a7 71bfcc c1fff3','130e25 4d2b30 8a5234 d58a3b efc661 fff6ba'],
  reaper:['100a1b 29173e 502466 9b4abf e4a3f4 feecff','070921 152346 394584 736be2 c0a3ff fffaff'],
  frostweaver:['101030 213078 225ba4 499ee9 8cdafa f1ffff','12224e 304b92 5e95d3 a0d8f2 e2ffff ffffff'],
  druid:['0d1723 183934 286143 4a9041 8ec350 f7ed96','180e29 48232f 774139 ac632b e49742 ffe18d'],
  beast:['0a0c19 1d2234 303c50 4a555a 746c5b b4b393','051223 0c282b 224743 3c7252 98b762 eafa9d']
};
const pins={
  // Ivory horns and a scale-plated copper helm.
  berserker:[
  'o.....................o',
  'owo..................wo',
  'owgo......ooo.......wgo',
  '.owgo...ogwwgoo....wgo.',
  '.owgbo.oggbgbbbo.owgbo.',
  '..oggboogbbrbrbbogbbo..',
  '...obbboorrrrbboobbo...',
  '....ooborrhrrrbbboo....',
  '......oggggwgwwggo.....',
  '......obbbbgwgbbbo.....',
  '......obrooogoooro.....',
  '......obo.ffo.fo.o.....',
  '......obo...o...o......',
  '......oo....o..........'],
  frostweaver:[
  '..........w...........',
  '..........iw..........',
  '....w....wiic....w....',
  '....iw...wiic...wi....',
  'w...wiw..wicc..wic..w.',
  'iw..wicw.wicc.wicc.wi.',
  'wic..wicwiacccicc.wic.',
  '.wic.aicaaiaaccacwic..',
  '..wic.aawwwiacccica...',
  '...wiiiiiawiaaiiia....',
  '....aaaac.wc.aaaa.....',
  '.........ci...........'],
  arbalist:[
  '.....ooooo..........',
  '...ogggggboo........',
  '..ogwgboobbbbo......',
  '.oggbobbbbgggbo.....',
  'ogboobggggbbbbooo...',
  'obogggbboooggoooo...',
  'ooobbbooigiooigioo..',
  '.ogbbooicwioocwioo..',
  '.obboooicccooccco...',
  '..oo..obbbboobbbo...',
  '.......ooogoogo.....',
  '.........obbo.......'],
  reaper:[
  '......ooooooo......',
  '....oovvvvvvvoo....',
  '...ovvuuuuvvvvvo...',
  '..ouvvppuvuuuvvvo..',
  '.ouvvuvvvvpuuvvvo..',
  '.ovvvvuuuuuuuvvvo..',
  'ovvvvuuoosssoouvvo.',
  'ouvvuoswwwwwwsoovo.',
  'ovvuoswwwwwwwwsovo.',
  'ovvuoosoooosooosoo.',
  '.ovuoouppuosppooo..',
  '.ovuoosouooosooso..',
  '..ovuooswsooosso...',
  '...ovuoswswswso....',
  '....ovuoossosoo....',
  '.....oouooooo......'],
  druid:[
  '..g.................g..',
  '..gb...g.......g...bg..',
  'g.bg..gb.......bg..gb.g',
  'gb.gb.gb.......bg.bg.bg',
  '.bg.gbg.........gbg.gb.',
  '..ggggb.........bgggg..',
  '....bbgb...l...bgbb....',
  '...lnnbgb.lll.bgbnnl...',
  '....llnngblnlbgnnll....',
  '.....lgggwwwwwgggl.....',
  '......nnnggwggnnn......',
  '.........bglgb.........',
  '..........blb..........'],
  beast:[
  '.oo..................oo.',
  '.ohoo..............ooho.',
  '.ohmmoo...ooooo...omhoo.',
  '..ohbmooohhhhmmmoombho..',
  '..ohbmohwhhhmmmdmoobo...',
  '..ommmhwhhhhmmdmmmhho...',
  '...omhwhmhmmmmmddmmmo...',
  '..ohhmmddhmmddmmddmmo...',
  '..ommmdddoooooohhoooo...',
  '.ohhmmdoolllloodollloo..',
  '.ommdmdoolwloohooolwoo..',
  'ohhmmmmdodoohhhhhhhoo...',
  '.ommmdmddohhhhssssoooo..',
  '..omdmmdohhhsssooooobo..',
  '.ommdmdohhhssssooooooo..',
  '..ommdmdoommssooooobo...',
  '...omddmdoooworrrwoo....',
  '....ommmddoosoossoo.....',
  '.....oommmmooohhoo......',
  '.......oommdmmoo........',
  '.........ooooo..........']
};
const colors={o:'#100d21',w:'#fff7d6',s:'#c4b2a4',g:'#e3a854',b:'#75402a',f:'#ffda39',r:'#be3927',h:'#828488',m:'#4a5062',d:'#26293a',i:'#abfbff',c:'#489de7',a:'#2d538f',l:'#aff65e',n:'#267247',v:'#402055',u:'#221533',p:'#c764fe'};
const fabrics=new Map();
function outfitSheet(image,id,actions){
  if(fabrics.has(id))return fabrics.get(id);
  const canvas=document.createElement('canvas');
  canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
  const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);
  // Some privacy settings return clear pixels or deny canvas reads. Keep
  // the drawn body underneath its tint even if no recolor can be read.
  let data;
  try{data=c.getImageData(0,0,canvas.width,canvas.height)}
  catch{fabrics.set(id,image);return image}
  const p=data.data;
  const tones=threads[id].map(r=>r.split(' ').map(hex=>hex.match(/../g).map(i=>parseInt(i,16))));
  const coords=brows[id==='beast'?'druid':id];
  for(let k=0;k<p.length;k+=4){
    if(!p[k+3])continue;
    const x=k/4%480,y=Math.floor(k/1920),cell=Math.floor(x/80)+6*Math.floor(y/64);
    const [hx,hy]=coords[cell],r=p[k],g=p[k+1],b=p[k+2];
    const face=x%80>hx-3&&x%80<hx+10&&y%64>=hy&&y%64<hy+11;
    if(face&&!['beast','reaper'].includes(id)&&r>b+10&&g>b)continue;
    const rich=id==='berserker'?r>g*1.9:id==='druid'?y%64<hy+8:id==='arbalist'?r>g*1.22:id==='frostweaver'?r>b*.95:g>b*.86;
    const pal=tones[+rich],v=Math.min(4.999,(r*.29+g*.49+b*.22)/(id==='reaper'?33:50));
    const low=Math.floor(v);
    for(let j=0;j<3;j++)p[k+j]=pal[low][j]+(pal[low+1][j]-pal[low][j])*(v-low);
  }
  const tint=document.createElement('canvas');
  tint.width=canvas.width;tint.height=canvas.height;
  tint.getContext('2d').putImageData(data,0,0);
  c.save();c.globalCompositeOperation='source-atop';c.drawImage(tint,0,0);c.restore();
  for(let i=0;i<30;i++){
    const [hx,hy]=coords[i];
    const left=(i%6)*80,top=Math.floor(i/6)*64;
    const mask=pins[id],offset={berserker:9,arbalist:6,reaper:10,frostweaver:10,druid:10,beast:10}[id];
    const hidden=i>=13&&i<=16;
    if(!hidden){
      const dy=i===29?-3:0;
      if(id==='beast'){
        // Ruffed shoulders and ragged neck fur grow around the wolf mask.
        const mantle=[
          '.......oooooo.........',
          '.....oommmmhho........',
          '..oohhhhmhmmmhhooo....',
          '.ohwhmhmdmmddddmmho...',
          'ohhhmmddmmdmdmmddho...',
          '.oommdmdmdddmdmmdmho..',
          '..omhmdmddsmdmdmdmho..',
          '.omhmdmddmgmmmdmddmo..',
          'ohmmdmdmmowgogdmmdmo..',
          '.ooomdmdodowodmmomoo..',
          '...omdooo.oo.odo.oo...',
          '..odo.........o.......',
          '..oo..................'
        ];
        if(i!==29)mantle.forEach((row,y)=>{
          for(let x=0;x<row.length;x++)if(colors[row[x]]){
            c.fillStyle=colors[row[x]];
            c.fillRect(left+hx-18+x,top+hy+4+y,1,1);
          }
        });
      }
      mask.forEach((row,y)=>{
        for(let x=0;x<row.length;x++)if(colors[row[x]]){
          const xx=hx+x-Math.floor(mask[0].length/2),yy=hy+y-offset+dy;
          if(xx<1||xx>78||yy<1||yy>62)continue;
          c.fillStyle=colors[row[x]];c.fillRect(left+xx,top+yy,1,1);
        }
      });
    }
    if(id==='beast'&&!hidden){
      const grip=Object.values(actions).flat().find(f=>f.grip&&f.rect[0]===left&&f.rect[1]===top)?.grip;
      if(grip){
        const [gx,gy]=grip;
        c.fillStyle=colors.o;c.fillRect(left+gx-5,top+gy-4,9,9);
        c.fillStyle=colors.m;c.fillRect(left+gx-4,top+gy-3,7,7);
        c.fillStyle=colors.h;c.fillRect(left+gx-4,top+gy-3,5,3);
        c.fillStyle=colors.g;c.fillRect(left+gx-5,top+gy-2,2,5);
        for(let j=0;j<3;j++){
          const x=left+gx+2-j,y=top+gy-4+j*3;
          c.fillStyle=colors.o;c.fillRect(x-1,y-1,8,4);
          c.fillStyle=colors.s;c.fillRect(x,y,5,2);
          c.fillStyle=colors.w;c.fillRect(x+3,y,3,1);
        }
      }
    }
  }
  fabrics.set(id,canvas);return canvas;
}
