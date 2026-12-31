import {armorPreview,trackedSlots,setTone,describeSetBonus,techniqueTitle,techniqueTrigger} from './armor-preview.js?build=portfolio-demo-moonlit-133';
import {RARITIES,distance} from './world.js?build=portfolio-demo-moonlit-133';
import {GEAR_SLOTS} from './weapons.js?build=portfolio-demo-moonlit-133';
import {itemIcon} from './item-art.js?build=portfolio-demo-moonlit-133';
import {gearComparisonRows,itemStatusLabel} from './inventory.js?build=portfolio-demo-moonlit-133';
import {quickSalvageAssessment,inSalvageRange,stepCloser,GROUND_GEAR_REACH} from './gear-comparison.js?build=portfolio-demo-moonlit-133';
import {salvageValue} from './market.js?build=portfolio-demo-moonlit-133';

const PICKUP_REACH=GROUND_GEAR_REACH;
const eligible=(d,hero)=>!!d?.item&&d.zone===hero.zone&&(!d.item.classId||d.item.classId===hero.classId)&&distance(hero,d)<PICKUP_REACH;
export function groundLootFocus(state,hero,project,mouse,controller=false){
 if(!state||!hero||hero.down||hero.connected===false)return null;
 const candidates=(state.loot??[]).filter(d=>eligible(d,hero));
 if(!controller&&mouse&&project){
  // Only the gear at the foot of a column is a pointer target.
  const hovered=candidates.map(drop=>{
   const point=project(drop.x,drop.y);
   return {drop,distance:Math.hypot(point.x-mouse.x,point.y-7-mouse.y)};
  }).filter(a=>a.distance<=32).sort((a,b)=>a.distance-b.distance||distance(hero,a.drop)-distance(hero,b.drop));
  if(hovered.length)return {drop:hovered[0].drop,explicit:true};
 }
 const near=state.nearby;
 const drop=near?.kind==='loot'&&near.eligible!==false?candidates.find(d=>d.id===near.id):null;
 return drop?{drop,explicit:false}:null;
}
export function groundLootComparison(state,hero,drop){
 const item=drop.item,stats=state.self?.stats??{},equip=state.self?.equipment??{};
 const assessment=quickSalvageAssessment(item,equip,{classId:hero.classId,targetId:drop.id});
 const previous=assessment.previous??null,slot=assessment.slot;
 const view=armorPreview(equip,hero.classId,item);
 const rows=gearComparisonRows(state.self??{},hero,item,previous,view);
 // The authority has explicit eligibility for its normal target; hovered
 // items use the same comparison helper until the next validated host frame.
 const near=state.nearby;
 const hostAssessment=near!=null&&near.id===drop.id&&typeof near.quickSalvage==='boolean';
 const close=inSalvageRange(hero,drop);
 return {item,slot,previous,rows,view,allowed:close&&(hostAssessment?near.quickSalvage:assessment.allowed),
  reason:!close?stepCloser:hostAssessment?near.salvageReason:assessment.reason,value:salvageValue(item)};
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const overlap=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
export function placeGroundLootTooltip(anchor,width,height,viewport,blocked=[]){
 const {width:w,height:h}=viewport,gap=19;
 const choices=[[anchor.x+gap,anchor.y-height*.5],[anchor.x-width-gap,anchor.y-height*.5],[anchor.x-width*.5,anchor.y-height-gap],[anchor.x-width*.5,anchor.y+gap],[anchor.x+gap,anchor.y-height-gap],[anchor.x-width-gap,anchor.y-height-gap]];
 // Narrow displays may need to move beyond the hero or a HUD boundary.
 for(const b of blocked)choices.push([anchor.x-width*.5,b.bottom+7],[anchor.x-width*.5,b.top-height-7],[b.right+7,anchor.y-height*.5],[b.left-width-7,anchor.y-height*.5]);
 const rects=choices.map(([x,y])=>{const left=clamp(x,8,Math.max(8,w-width-8)),top=clamp(y,8,Math.max(8,h-height-8));return {left,top,right:left+width,bottom:top+height};});
 return rects.reduce((best,r)=>!best||blocked.reduce((n,b)=>n+overlap(r,b),0)<blocked.reduce((n,b)=>n+overlap(best,b),0)?r:best,null);
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const fmt=n=>Number.isFinite(n)?String(+n.toFixed(2)):'—';
export function createGroundLootTooltip(root){
 let key='',lastFocus=null;
 return {
  hide(){root.hidden=true;lastFocus=null;},
  render(state,hero,focus,project,{pickupKey,equipKey,salvageKey,blocked=[],viewport}){
   if(!focus){this.hide();return;}
   const {drop}=focus,comparison=groundLootComparison(state,hero,drop),{item,slot,previous,rows,view,allowed,reason,value}=comparison;
   const worn=view?trackedSlots(view,state.self?.equipment??{}):null;
   const next=JSON.stringify([drop.id,item,slot,previous,rows,worn,view?.lost,allowed,reason,pickupKey,equipKey,salvageKey]);
   if(key!==next){
    key=next;root.dataset.lootId=String(drop.id);root.dataset.protected=String(reason==='Equipped gear');
    root.style.setProperty('--loot-color',RARITIES[item.rarity]?.color??'#e2c581');
    const icon=el('div','ground-loot-art');icon.append(itemIcon(item));
    const title=el('div','ground-loot-title'),tier=el('span','ground-loot-tier',(RARITIES[item.rarity]?.name??'Starting gear')+' · '+(GEAR_SLOTS[slot]??item.slot));
    tier.style.color='var(--loot-color)';
    title.append(tier,el('strong',null,item.name));
    const heading=el('div','ground-loot-heading');heading.append(icon,title);
    const comp=el('p','ground-loot-comparison',previous?'vs '+previous.name:'Empty '+(GEAR_SLOTS[slot]??item.slot)+' slot');
    const affix=itemStatusLabel(item);
    if(affix)title.append(el('span','ground-loot-comparison',affix));
    const family=el('div','ground-set');
    if(view){
     const {set,now,next,lost,weapon,technique,lostTechnique}=view;
     const progress=now.count+(next.count!==now.count?' → '+next.count:'')+'/4';
     family.dataset.setState=setTone(now);
     family.append(el('strong',null,set.name+' Set Bonus · '+progress+' armor'));
     const pieces=el('div','ground-pieces');
     for(const [key,held] of Object.entries(worn)){
       const marker=held?'✓ ':item.slot===key?'+ ':'– ';
       pieces.append(el('span',held?'held':null,marker+GEAR_SLOTS[key]));
     }
     family.append(pieces,el('span',now.complete?'held':null,'Armor Set Bonus · '+describeSetBonus(set.bonus)),
       el('span',now.matched?'held':null,'Full Set Bonus · '+weapon.name+' · '+describeSetBonus(set.weaponBonus)));
     if(technique&&next.matched){
       const extra=el('div','ground-technique'+(now.matched?' held':''));
       extra.append(el('strong',null,techniqueTitle(technique)),
         el('span',null,(now.matched?'Active':'On equip')+' · '+techniqueTrigger),
         el('span',null,technique.description));
       family.append(extra);
     }
     if(lost)family.append(el('span','ground-loss','Loses '+lost+(lostTechnique?' and '+lostTechnique.name:'')));
    }
    const table=el('div','ground-loot-stats');
    const header=el('div','ground-loot-stat ground-loot-stat-head');header.append(el('span',null,view?.affectsStats?'Totals':'Stat'),el('span',null,'Worn'),el('span',null,'New'),el('span',null,'Change'));table.append(header);
    for(const row of rows){
     const delta=+(row.value-row.old).toFixed(2),line=el('div','ground-loot-stat');
     const unit=row.unit??'';
     line.append(el('span',null,row.label),el('span','ground-old',fmt(row.old)+unit),el('b',null,fmt(row.value)+unit),el('strong',delta>0?'ground-gain':delta<0?'ground-loss':'ground-same',delta?(delta>0?'+':'')+fmt(delta)+unit:'—'));table.append(line);
    }
    const foot=el('div','ground-loot-actions'),pickup=el('span','ground-pickup');pickup.append(el('kbd',null,pickupKey||'Use'),el('b',null,'Pick up'));foot.append(pickup);
    if(allowed&&equipKey){
     const equip=el('span','ground-pickup');
     for(const binding of equipKey.split(' / '))equip.append(el('kbd',null,binding));
     equip.append(el('b',null,'Equip'));foot.append(equip);
    }
    if(allowed&&salvageKey){
     const salvage=el('span','ground-salvage');
     for(const binding of salvageKey.split(' / '))salvage.append(el('kbd',null,binding));
     salvage.append(el('b',null,'Salvage '+value+'g'));foot.append(salvage);
    }
    root.replaceChildren(heading,comp,table,...(view?[family]:[]),foot);
    if(!allowed&&reason)root.append(el('p','ground-loot-reason',reason));
   }
   root.hidden=false;lastFocus=focus;
   const anchor=project(drop.x,drop.y),r=root.getBoundingClientRect(),pos=placeGroundLootTooltip(anchor,r.width,r.height,viewport,blocked);
   root.style.left=Math.round(pos.left)+'px';root.style.top=Math.round(pos.top)+'px';
  },
  get focus(){return lastFocus;}
 };
}
