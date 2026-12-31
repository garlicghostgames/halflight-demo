import {classTypeLabel} from './damage-types.js?build=portfolio-demo-moonlit-133';
import {installInspection} from './inventory-inspect.js?build=portfolio-demo-moonlit-133';
import {ELEMENTS} from './afflictions.js?build=portfolio-demo-moonlit-133';
import {itemStatus,statusName,percentPoints,elementTitle,equippedProcs,statusComparisonRows,ELEMENT_GEAR_CAP} from './item-status.js?build=portfolio-demo-moonlit-133';
import {armorPreview,armorPanel,setAttackRow,setSummary,setTone} from './armor-preview.js?build=portfolio-demo-moonlit-133';
import {setForItem,setStatus} from './armor-sets.js?build=portfolio-demo-moonlit-133';
import {ringScore,quickSlot} from './gear-comparison.js?build=portfolio-demo-moonlit-133';
export {ringScore,quickSlot} from './gear-comparison.js?build=portfolio-demo-moonlit-133';
import {GOLD_GIFTING_ENABLED} from './features.js?build=portfolio-demo-moonlit-133';
import { unlockAt, passives, available, dodges, classPassives } from './progression.js?build=portfolio-demo-moonlit-133';
import { stockFor, salvageValue, SIGIL_LIMIT, SIGILS, SIGIL_RARITIES, POTION_LIMIT, POTION_STACK_LIMIT, potionCount, stackedBag, bagSlotsUsed, sigilId, sigilStrength } from './market.js?build=portfolio-demo-moonlit-133';
import { BAG_LIMIT,CLASSES,RARITIES } from './world.js?build=portfolio-demo-moonlit-133';
import { WEAPONS,DEFAULT_WEAPONS,GEAR_SLOTS as slots } from './weapons.js?build=portfolio-demo-moonlit-133';
import { itemIcon } from './item-art.js?build=portfolio-demo-moonlit-133';
import {skillCardDetail} from './upgrades.js?build=portfolio-demo-moonlit-133';
import { weaponPerformance } from './character-stats.js?build=portfolio-demo-moonlit-133';
const $=id=>document.getElementById(id);
const el=(tag,cls,label)=>{
  const n=document.createElement(tag);if(cls)n.className=cls;
  if(label!=null)n.textContent=label;return n;
};
const bonus=[['power','Power'],['guard','Guard'],['vital','Vitality']];
const classLabel=item=>CLASSES[item.classId]?.name??'All classes';
const typeOf=item=>item.slot==='ring1'?'Ring':slots[item.slot];
const tint=item=>item?.color??RARITIES[item?.rarity]?.color??'#e1bd80';
const tier=item=>item.sigil?(item.rarityName??'Run sigil'):item.potion?'Consumable':RARITIES[item.rarity]?.name??'Starting gear';
const mark=(n,item)=>n.style.setProperty('--rarity',tint(item));
const charges={
  piercing:'At full draw, pierce up to three enemies in a line.',
  magic:'Explode on impact and damage nearby foes.',
  heavy:'Hit enemies in a wide arc in front of you.',
  whirl:'Spin to strike foes on every side.',
  quake:'Slam the ground to damage and slow nearby enemies.'
};
const descriptions={
  warden:['Stun nearby foes for 1.6s and reduce incoming damage for 3s.','Stun foes around you and protect nearby allies for 6s.'],
  ranger:['Aim at the ground. Arrows land after 0.65s and slow enemies for 2.3s.','Aim through a crowd. After a 0.42s draw, the energy arrow pierces all foes in range. Multishot adds side arrows. Ricochet splits off a seeking shard.'],
  shade:['Dash through foes in your path and evade damage for 0.5s.','Strike all around you and evade attacks for 2.6s.'],
  hexer:['Blast a targeted area with fire and briefly slow foes.','Scorch a wide area and slow enemies for 4s.'],
  keeper:['Aim at an injured ally to heal them and nearby teammates. Otherwise heals the closest injured ally or yourself.','Target an injured or fallen ally. Radiant light blasts nearby foes, heals teammates and revives fallen allies at 70% HP.']
};
const fmt=(v,digits=2)=>Number.isFinite(v)?String(+v.toFixed(digits)):'—';
const seconds=(v,fallback)=>fmt(v??fallback)+'s';
// Keep the action descriptions in sync when a passive changes a count or duration.
const empoweredActions={
  druid:{skillText:'Root foes at your aim for 3.5s. Switch between ranged Druid and melee Beast.'},
  astral:{chargeText:'Conjure five parallel blades that pierce a column of foes.'},
  tempest:{basicText:'Strike in a short arc. Every second punch releases a bolt.'},
  puppet:{skillText:'Plant a doll at your aim. It attacks the nearest foe four times.'}
};
export function abilityRows(me,weapon,press,combat={}){
  const boosted=available(me.level??1,'classPassive')?empoweredActions[me.classId]:null;
  const role=CLASSES[me.classId], [skill,ult]=descriptions[me.classId]??[boosted?.skillText??role.skillText,role.ultText];
  const ranged=!me.beast&&(role.ranged||['hexer','ranger'].includes(me.classId));
  const detail=skillCardDetail(me.classId,combat.skillCardRank);
  const skillBonus=detail?' · '+detail:'';
  const mode=press?'Press to cast':'Hold, then release';
  const rows=[
    ['skill','✶',role.skill,mode+' · '+seconds(combat.skillCooldown,role.cooldown)+' cooldown'+skillBonus,skill],
    ['ultimate','☀',role.ultimate,mode+' • '+seconds(combat.ultimateCooldown,25)+' cooldown',ult],
    ['attack','✦',me.beast?'Beast claws':weapon.name,'Tap once per attack',me.beast?'Cleave foes and heal 5 HP on a hit. Beast form reduces damage taken by 25%.':boosted?.basicText??role.basicText??(ranged?'Aim and fire a long-range projectile.':'Swing at enemies in front of you.')]
  ];
  if(weapon.chargeTime)rows.push(['charge','◈',me.beast?'Claw Whirl':weapon.chargeName,'Hold '+seconds(combat.chargeTime,weapon.chargeTime)+' for full power, then release',me.beast?charges.whirl:boosted?.chargeText??role.chargeText??(weapon.shape==='rapier'?'Thrust in a narrow line ahead.':charges[weapon.chargeKind])]);
  const technique=weapon.signature??weapon.relic;
  if(technique)rows.push([weapon.signature?'signature':'relic','✧',technique.name,'Automatic on basic attacks · '+seconds(combat.relicCooldown,technique.cooldown)+' cooldown',technique.description]);
  const [dodgeName,dodgeText]=dodges[me.classId],passive=classPassives[me.classId];
  rows.push(['roll','◈','Dodge roll','Move and tap to dodge • '+seconds(combat.dodgeCooldown,1.12)+' cooldown','Roll in your movement direction and evade hits for '+Number((combat.dodgeDuration??.38).toFixed(3))+'s.'],
    ['flask','♜','Healing flask','Tap when injured','Restore 56% of maximum HP. Rest at a fire to replenish flasks.'],
    ['aftershock','✷',passives.aftershock.name,'Automatic on dodge',passives.aftershock.description],
    ['dodgeAbility','◈',dodgeName,'Class effect · Automatic on dodge',dodgeText],
    ['classPassive','✧',passive.name,'Class passive · Automatic',passive.description]);
  return rows;
}

export function itemStatusLabel(item){
  const proc=itemStatus(item);
  if(!proc)return '';
  const {element,chance}=proc;
  const bonus=chance?'+'+percentPoints(chance)+'%':'';
  // Prism Sage rotates the element of every basic and fires all three on charge.
  if(item.slot==='weapon'&&WEAPONS[item.weaponId]?.classId==='prism'){
    const cycle=['fire','ice','lightning'].map(type=>elementTitle(type)+' '+percentPoints(ELEMENTS[type][0])+'%').join(' / ');
    return 'Rotating hits · '+cycle+(bonus?' · '+bonus+' '+statusName(element)+' on hit':'');
  }
  const base=item.slot==='weapon'?percentPoints(ELEMENTS[element][0])+'% base':'';
  const odds=[base,bonus].filter(Boolean).join(' ');
  return elementTitle(element)+' · '+odds+' '+statusName(element)+' on hit';
}
export function statusStatRows(procs){
  return procs.map(({element,chance})=>[
    'gear-'+element,elementTitle(element)+' bonus','+'+percentPoints(chance)+'%',
    statusName(element)+' on hit from equipped gear. Up to '+percentPoints(ELEMENT_GEAR_CAP)+'% per element before other effects and multi-hit adjustments.'
  ]);
}

// Equipped stats include the active armor and weapon bonuses already. Apply
// only their net change, including a lost bonus when switching to another set.
export function gearComparisonRows(pack,hero,item,previous,view){
  const stats=pack.stats??{};
  const rows=bonus.map(([key,label])=>{
    const old=Number(previous?.[key])||0,value=Number(item[key])||0;
    if(!view?.affectsStats)return {label,old,value};
    const total=stats[key]??0;
    return {label,old:total,value:total-old+value+view.change[key]};
  });
  if(item.classId&&item.classId!==hero.classId)return rows;
  const weapon=item.slot==='weapon'&&WEAPONS[item.weaponId];
  const equipped=weapon?previous:pack.equipment?.weapon;
  const powerDelta=rows[0].value-rows[0].old;
  const status=statusComparisonRows(item,previous,view?.affectsStats?{equipment:pack.equipment,classId:hero.classId}:null);
  if(!weapon&&(!equipped?.weaponId||!powerDelta))return rows.concat(status);
  const modifiers=pack.combatStats;
  const values=(w,power)=>weaponValues(hero.classId,power,w,w,hero.beast,modifiers);
  const current=values(equipped,stats.power??0);
  const incoming=values(weapon?item:equipped,(stats.power??0)+powerDelta);
  const labels=weapon?['Hit damage','Reach','Attacks/s']:['Hit damage'];
  return rows.concat(labels.map((label,i)=>({label,old:current[i],value:incoming[i]})),status);
}

export function weaponValues(classId,totalPower,previous,item,beast=false,modifiers={}){
  const weapon=WEAPONS[item?.weaponId]??WEAPONS[DEFAULT_WEAPONS[classId]];
  const v=weaponPerformance(classId,beast,weapon,totalPower-(previous?.power??0)+(item?.power??0),modifiers);
  return [v.hitDamage,+(v.reach*(modifiers?.reachMultiplier??1)).toFixed(2),+v.attackRate.toFixed(2)];
}
// Only authoritative totals are displayed. A compatible older host may not yet send
// all combat metrics: retain power, guard and max health, and leave others unknown.
export function totalStatRows(c={}){
 const pct=v=>Number.isFinite(v)?fmt(100*v,1)+'%':'—';
 const unit=(v,u,d=2)=>Number.isFinite(v)?fmt(v,d)+u:'—';
 return [
  ['power','Power',fmt(c.power,0),'Total equipment, level and active power bonuses; class base damage is included in Hit damage.'],
  ['guard','Guard',fmt(c.guard,0),'Total current guard, included in damage resistance.'],
  ['maxHealth','Max health',fmt(c.maxHealth,0),'Maximum HP including Vitality, class, Boons and cards.'],
  ['hitDamage','Hit damage',fmt(c.hitDamage,0),'Primary weapon hit including all damage multipliers, before a critical hit or target-specific effects.'],
  ['attackRate','Attack rate',unit(c.attackRate,'/s'),'Basic attacks per second including weapon, attack-speed cards and active effects.'],
  ['reach','Reach',unit(c.reach,' tiles'),'Equipped weapon basic attack range.'],
  ['moveSpeed','Move speed',unit(c.moveSpeed,' t/s'),'Base horizontal-equivalent tiles per second. Screen speed stays equal in all directions; charging and attacking reduce it.'],
  ['damageResistance','Damage resist',pct(c.damageResistance),'Guard and current resistance modifiers combined, before the minimum 3 damage, evasion and temporary shields.'],
  ['crit','Critical chance',pct(c.crit),'Chance for a critical hit. Critical damage starts at twice the normal amount.'],
  ['lifesteal','Lifesteal',pct(c.lifesteal),'Fraction of actual damage dealt restored as HP.'],
  ['cooldownReduction','Cooldown reduc.',pct(c.cooldownReduction),'Reduction to skill, ultimate, relic and applicable ability-card cooldowns.'],
  ['dodgeCooldown','Dodge cooldown',unit(c.dodgeCooldown,'s'),'Actual recharge between dodges.'],
  ['projectiles',c.projectileLabel??'Projectiles',fmt(c.projectiles,0),'Basic attack projectile count, or extra spectral strikes for melee.'],
  ['bounces','Ricochet',fmt(c.bounces,0),'Additional projectile bounces where applicable.'],
  ...(c.critMultiplier>2?[['critMultiplier','Crit damage',pct(c.critMultiplier),'Damage of a critical hit as a percentage of a normal hit.']]:[]),
  ...(c.statusChance>0?[['statusChance','Status chance','+'+pct(c.statusChance),'Percentage points added to each eligible status roll before multi-hit and resistance adjustments.']]:[]),
  ...(c.areaMultiplier>1?[['areaMultiplier','Ability radius','+'+pct(c.areaMultiplier-1),'Extra radius for applicable abilities and fields.']]:[]),
  ...(c.durationMultiplier>1?[['durationMultiplier','Duration','+'+pct(c.durationMultiplier-1),'Added duration for summons, traps and lingering effects.']]:[]),
  ...(c.healingMultiplier>1?[['healingMultiplier','Healing','+'+pct(c.healingMultiplier-1),'Added healing and shielding before target modifiers.']]:[]),
  ...(c.healthRegen>0?[['healthRegen','Base regen',unit(c.healthRegen,' HP/s'),'Health restored every second before healing modifiers.']]:[]),
  ...(c.currencyRadius>1.72?[['currencyRadius','Pickup radius',unit(c.currencyRadius,' tiles'),'Walk this close to collect gold or Lightshards.']]:[])
 ];
}
export function orderedBag(items,mode){
  const types=Object.keys(slots);
  const diff=(a,b)=>b.rarity-a.rarity||a.name.localeCompare(b.name);
  if(mode===1)return [...items].sort(diff);
  if(mode===2)return [...items].sort((a,b)=>types.indexOf(a.slot)-types.indexOf(b.slot)||diff(a,b));
  return items;
}
export function createInventory({command,drawHero}){
  let shopping=false,last='',current,me,pack,sort=0,selection=null,activeIndex=0,confirm=false,ring='ring1',busy=false,latest,hintKey='';
  const abilitySummary=$('ability-summary'),totalPanel=$('pack-total-stats');
  let guideKey='',statsKey='';
  const positions=new Map();
  let lastView='',lastHero=null,submitted=null,restoreButton='';
  const root=$('pack'),gear=$('gear-slots'),bag=$('bag-items'),detail=$('item-detail');
  const mobilePack=()=>globalThis.matchMedia?.('(max-width:740px), (pointer:coarse) and (max-width:1100px)')?.matches;
  const inspection=detail.parentElement;
  const confirmOverlay=el('div','salvage-confirm-overlay');
  confirmOverlay.hidden=true;confirmOverlay.setAttribute('role','alertdialog');confirmOverlay.setAttribute('aria-modal','true');confirmOverlay.setAttribute('aria-labelledby','salvage-confirm-title');
  const confirmBox=el('section','salvage-confirm-box');
  const confirmTitle=el('h2',null,'Salvage gear?');confirmTitle.id='salvage-confirm-title';
  const confirmText=el('p','salvage-confirm-text');
  const confirmButtons=el('div','salvage-confirm-buttons');
  const confirmNo=el('button','plain','Keep item'),confirmYes=el('button','confirm-discard gold','Confirm salvage');
  confirmNo.type=confirmYes.type='button';confirmNo.onclick=()=>cancel();confirmYes.onclick=()=>approve();
  confirmButtons.append(confirmNo,confirmYes);confirmBox.append(confirmTitle,confirmText,confirmButtons);confirmOverlay.append(confirmBox);root.after(confirmOverlay);
  new MutationObserver(()=>{if(root.hidden&&confirm){confirm=false;syncConfirm();}}).observe(root,{attributes:true,attributeFilter:['hidden']});
  let confirmKeys={scrap:'F',back:'Esc',primary:'E'},inlineConfirm=false;
  function badge(button,key,label){
    if(!button)return;
    if(key)button.dataset.keyBadge=key;else delete button.dataset.keyBadge;
    if(label!==undefined){
      if(button.textContent!==label)button.textContent=label;
      button.setAttribute('aria-label',key?key+': '+label:label);
    }
  }

  const mobileTouch=()=>document.documentElement.dataset.mobileNative==='true'&&document.documentElement.dataset.inputDevice!=='pad';
  function clearInline(){if(inlineConfirm){confirm=false;syncConfirm();}}
  // A different navigation or action cancels the pending touch confirmation;
  // a tap on Equip merely cancels, rather than performing an unintended swap.
  root.addEventListener('click',e=>{if(!inlineConfirm||e.target.closest('.discard'))return;
   const action=e.target.closest('#item-detail .item-actions button');if(!action&&!e.target.closest('button,a,[data-select]'))return;clearInline();if(action){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  new MutationObserver(()=>{if(root.hidden||root.dataset.mnPack!=='detail')clearInline();}).observe(root,{attributes:true,attributeFilter:['hidden','data-mn-pack']});
  new MutationObserver(()=>{if(!mobileTouch())clearInline();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-input-device','data-mobile-native']});
  function syncConfirm(takeFocus=false){
   const open=!!confirm&&current?.id===confirm;
   if(!open)inlineConfirm=false;
   const inline=open&&inlineConfirm;
   confirmOverlay.hidden=!open||inline;
   root.inert=open&&!inline;
   const button=detail.querySelector('.discard');
   if(button&&(inline||button.hasAttribute('data-inline-confirm'))){button.toggleAttribute('data-inline-confirm',!!inline);button.textContent=inline?'Confirm · '+salvageValue(current)+' g':button.dataset.salvageLabel??button.textContent;if(inline)button.setAttribute('aria-label','Confirm salvage '+current.name+' for '+salvageValue(current)+' gold');else button.removeAttribute('aria-label');}
   // Keep an explicit, same-size escape hatch next to the armed button.
   const alternatives=[...detail.querySelectorAll('.item-actions .gold')];
   for(let i=0;i<alternatives.length;i++){const alt=alternatives[i];
    if(inline&&!alt.hasAttribute('data-inline-cancel')){alt.dataset.inlineCancel=alt.textContent;alt.dataset.inlineDisabled=String(alt.disabled);if(i===0){alt.textContent='Cancel';alt.disabled=false;}else alt.disabled=true;}
    else if(!inline&&alt.hasAttribute('data-inline-cancel')){alt.textContent=alt.dataset.inlineCancel;alt.disabled=alt.dataset.inlineDisabled==='true';delete alt.dataset.inlineCancel;delete alt.dataset.inlineDisabled;}
   }
   if(open&&!inline){
    confirmText.textContent='Salvage '+current.name+' for '+salvageValue(current)+' gold?';
    const touch=mobilePack()&&document.documentElement.dataset.inputDevice!=='pad'&&matchMedia('(pointer:coarse)').matches;
    badge(confirmYes,touch?'':confirmKeys.scrap,'Confirm salvage');badge(confirmNo,touch?'':confirmKeys.back,'Keep item');
    if(takeFocus)confirmNo.focus({preventScroll:true});
   }
  }

  const cards=installInspection(root,()=>gift.hidden&&!confirm&&!busy?pack:null);
  function revealInPack(target){
    if(globalThis.hfMobilePackRoute?.(target))return;
    // Scroll only this dialog and leave the sticky header clear of the target.
    const header=root.querySelector('header');
    const top=root.getBoundingClientRect().top+(getComputedStyle(header).position==='sticky'?header.offsetHeight:0);
    root.scrollTop+=target.getBoundingClientRect().top-top-6;
  }
  function inspectItem(){
    if(!inspection.querySelector('.pack-return')){
      const back=action('↑ Back to items',()=>{
        const selected=selectedButton();
        selected?.focus({preventScroll:true});
        revealInPack(selected??bag);
      },'plain pack-return');
      inspection.prepend(back);
    }
    revealInPack(inspection);
  }
  const status=msg=>{$('item-error').textContent=msg;};
  const selectedButton=()=>root.querySelector('[data-select][aria-pressed=true]');
  const focus=n=>{if(n){if(!n.getClientRects().length)globalThis.hfMobilePackRoute?.(n);if(n.dataset.select)select(n);n.focus({preventScroll:true});n.scrollIntoView({block:'nearest',inline:'nearest'});}};
  const first=()=>$('bag-items').querySelector('button')||gear.querySelector('button');
  const equipped=slot=>pack.equipment[slot]??null;
  function select(button,force=false){
    if(!button||(!force&&((confirm&&!inlineConfirm)||selection===button.dataset.select)))return;
    if(inlineConfirm)clearInline();
    selectedButton()?.setAttribute('aria-pressed','false');
    selection=button.dataset.select;button.setAttribute('aria-pressed','true');
    if(button.parentElement===bag)activeIndex=Number(button.dataset.index);
    confirm=false;syncConfirm();status('');
    if(current?.id!==button.item?.id)inspection.scrollTop=0;
    current=button.item;
    ring=current?quickSlot(current,pack.equipment)??'ring1':'ring1';
    describe();
  }
  function cell(item,key,slot,index){
    const worn=!!slot;
    const b=el('button',worn?'worn-item':'pack-item');
    b.item=item;b.type='button';b.dataset.select=key;b.dataset.index=index;
    b.setAttribute('aria-pressed','false');
    mark(b,item);
    b.append(itemIcon(item??{slot}));
    if(!worn&&!shopping){
      const tag=el('span','class-tag',classLabel(item));
      if(item.classId)tag.style.color=CLASSES[item.classId].color;
      b.append(tag);
    }
    if(shopping&&!worn)b.append(el('span','price',item.price+' g'));
    if(!shopping&&item?.potion&&item.stackCount>1)b.append(el('b','stack-count','×'+item.stackCount));
    if(worn)b.append(el('span',null,slots[slot]));
    b.classList.toggle('vacant',!item);
    const family=setForItem(item);
    let title=(worn?slots[slot]+' · ':'')+(item?item.name+' · '+tier(item)+' · '+classLabel(item):'Empty');
    if(family){
      const status=setStatus(pack.equipment,me.classId,family);
      title+=' · '+setSummary(status);
      const target=shopping&&!worn&&(setStatus(pack.equipment,me.classId).set??setForItem(pack.equipment.weapon));
      const offer=target&&(item.setOffer||family===target&&setForItem(pack.equipment[item.slot])!==target);
      const badge=el('span','set-progress'+(offer?' set-offer':''),(offer?'+ ':'')+status.count+'/4');
      badge.dataset.setState=setTone(status);
      badge.setAttribute('aria-hidden','true');
      b.append(badge);
    }
    const affix=itemStatusLabel(item);
    if(affix)title+=' · '+affix;
    // The right-hand inspector owns equipment details. A native tooltip here
    // can cover the card panel when the player switches input devices.
    b.setAttribute('aria-label',title);
    b.onfocus=()=>select(b);
    b.onclick=()=>{
      select(b);
      if(mobilePack())inspectItem();
    };
    if(!worn){
      b.oncontextmenu=e=>e.preventDefault();
      b.ondblclick=()=>quick();
    }
    return b;
  }
  function action(label,handler,cls='plain'){
    const button=el('button',cls,label);button.type='button';button.onclick=handler;return button;
  }
  async function send(kind,slot){
    if(busy||!current||!selection.startsWith('bag-'))return;
    const id=current.id;
    if(kind!=='buy'&&submitted?.id===id&&performance.now()<submitted.until)return;
    submitted={id,kind,slot,previous:kind==='equip'?equipped(slot):null,until:performance.now()+1400};
    busy=true;root.setAttribute('aria-busy','true');
    status(kind==='salvage'?'Salvaging…':'');
    try{await command(kind,{id,slot});if(current?.id===id)status('');}
    catch(e){submitted=null;status(e.message);}
    finally{busy=false;root.removeAttribute('aria-busy');}
  }
  function purchase(){
    if(!shopping||!pack.atShop)return;
    if(latest.gold<current.price){status('Not enough gold.');return;}
    if(current.sigil){if((pack.sigils??[]).some(s=>sigilId(s)===current.sigil)||pack.sigils?.length>=SIGIL_LIMIT){status('This sigil is already owned or your sigil slots are full.');return;}}
    else if(current.potion==='flask'){if(pack.flasks>=(pack.flaskCapacity??2)){status('Flasks full.');return;}}
    else{if(current.potion&&(potionCount(pack.bag)>=POTION_LIMIT||potionCount(pack.bag,current.potion)>=POTION_STACK_LIMIT)){status('Potion limit: five total, two per type.');return;}if(bagSlotsUsed(pack.bag)>=BAG_LIMIT&&(!current.potion||!potionCount(pack.bag,current.potion))){status('Salvage an item to free up space.');return;}}
    send('buy');
  }
  function quick(){
    if(cards.visible||!gift.hidden)return;
    if(!current||!selection?.startsWith('bag-')||busy||confirm)return;
    if(shopping){purchase();return;}
    if(current.potion){send('consume');return;}
    if(current.classId&&me.classId!==current.classId){status('Requires '+CLASSES[current.classId].name);return;}
    const slot=quickSlot(current,pack.equipment);
    if(current.slot==='ring1'&&pack.equipment[slot]&&ringScore(current)<ringScore(pack.equipment[slot])){status('Not a net ring upgrade. Choose Ring 1 or Ring 2 manually to swap anyway.');return;}
    send('equip',slot);
  }
  function salvageFromButton(e){
    if(inlineConfirm){if(e.detail!==0||e.pointerType==='touch')approve();return;}
    salvage(mobileTouch()&&e.detail!==0);
  }
  function salvage(inline=false){
    if(!gift.hidden||busy||shopping||confirm||!current||current.potion||!selection?.startsWith('bag-'))return;cards.clear();
    if(submitted?.id===current.id&&performance.now()<submitted.until)return;
    confirm=current.id;inlineConfirm=inline;
    restoreButton=document.activeElement?.matches('.discard')?'discard':'';
    syncConfirm(!inlineConfirm);
  }
  function approve(){
    if(!confirm||confirm!==current?.id||busy)return;
    confirm=false;syncConfirm();
    focus(restoreButton?detail.querySelector('.discard'):selectedButton());
    send('salvage');
  }
  function describe(){
    detail.replaceChildren();
    const item=current,worn=selection.startsWith('slot-');
    const slot=worn?selection.slice(5):item.slot==='ring1'?ring:item.slot;
    const previous=equipped(slot);
    mark(detail,item);
    const art=el('div','inspection-art');art.append(itemIcon(item??{slot}));
    detail.append(art);
    if(!item){
      detail.append(el('h3',null,slots[slot]),el('p','no-item','Empty slot. Pick up gear from a chest or a fallen enemy.'));
      return;
    }
    if(item.sigil){const owned=(pack.sigils??[]).some(s=>sigilId(s)===item.sigil),full=(pack.sigils??[]).length>=SIGIL_LIMIT;const footer=el('div','item-actions'),b=action(owned?'Already owned':full?'Sigil slots full':'Buy · '+item.price+' gold',quick,'gold');b.disabled=owned||full;footer.append(b);detail.append(el('div','item-tier',(item.rarityName??'Run sigil')+' sigil · All classes'),el('h3',null,item.name),el('p','potion-description',item.description),el('p','comparison',(pack.sigils??[]).length+'/'+SIGIL_LIMIT+' sigils owned · resets next expedition'),footer);return;}
    if(item.potion){
      const footer=el('div','item-actions');
      footer.append(action(shopping?'Buy · '+item.price+' gold':'Drink',quick,'gold'));
      detail.append(el('div','item-tier','Consumable · All classes'),el('h3',null,item.name),el('p','potion-description',item.description),
        el('p','comparison',item.potion==='flask'?pack.flasks+' / '+(pack.flaskCapacity??2)+' carried':potionCount(pack.bag,item.potion)+' / '+POTION_STACK_LIMIT+' of this potion · '+potionCount(pack.bag)+' / '+POTION_LIMIT+' total'),footer);
      return;
    }
    const weapon=WEAPONS[item.weaponId];
    const kind=typeOf(item)+' · '+classLabel(item);
    detail.append(el('div','item-tier',tier(item)+' · '+kind),el('h3',null,item.name));
    const affix=itemStatusLabel(item);
    const stats=el('div','stat-list'),locked=item.classId&&item.classId!==me.classId;
    const view=locked?null:armorPreview(pack.equipment,me.classId,item,worn);
    function compare(other){
      stats.replaceChildren();
      const header=el('div','stat-head');
      header.append(el('span',null,view?.affectsStats?'Totals':'Stat'));
      if(!worn)header.append(el('small',null,'Now'));
      header.append(el('strong',null,worn?'Equipped':'New'));
      if(!worn)header.append(el('b',null,'Change'));
      stats.append(header);
      function stat(label,now,value,unit=''){
        const delta=+(value-now).toFixed(2),row=el('div');
        row.append(el('span',null,label));
        if(!worn)row.append(el('small',null,now+unit));
        row.append(el('strong',null,value+unit));
        if(!worn)row.append(el('b',delta>0?'gain':delta<0?'loss':'same',delta?(delta>0?'↑ +':'↓ −')+Math.abs(delta)+unit:'—'));
        stats.append(row);
      }
      for(const row of gearComparisonRows(pack,me,item,other,view))stat(row.label,row.old,row.value,row.unit);
    }
    compare(previous);
    detail.append(stats);
    if(affix)detail.append(el('p','weapon-read',affix));
    if(view)detail.append(armorPanel(view,pack.equipment,item));
    if(weapon){
      const damageClass=classTypeLabel(weapon.classId??me.classId,"attack",weapon,!!me.beast&&!locked);
      if(damageClass)detail.append(el("p","weapon-read",damageClass));
      const charge=me.beast&&!locked?'Claw Whirl':weapon.chargeName??'Rapid strikes';
      detail.append(el('p','weapon-read',charge+(weapon.chargeTime?' · '+fmt(weapon.chargeTime/(locked?1:pack.combatStats?.attackSpeed??1))+'s charge':'')));
      const technique=weapon.signature??weapon.relic;
      if(technique){
        const text=el('p','relic-read');
        text.append(el('strong',null,'Unique · '+technique.name+' · '+fmt(technique.cooldown*(locked?1:1-(pack.combatStats?.cooldownReduction??0)))+'s'),document.createTextNode(technique.description));detail.append(text);
      }
    }
    if(worn){detail.append(el('div','equipped-state','✓ Equipped'));return;}
    const footer=el('div','item-actions');
    const comparison=el('p','comparison');
    function compareLabel(other,key){comparison.textContent=other?'Compared with '+other.name:'Empty '+slots[key].toLowerCase()+' slot';}
    compareLabel(previous,slot);
    if(shopping){
      footer.append(action('Buy · '+item.price+' gold',purchase,'gold'));
      detail.append(comparison,footer);return;
    }
    if(item.slot==='ring1'){
      const choices=el('div','ring-choice');
      for(const key of ['ring1','ring2']){
        const b=action(slots[key],()=>send('equip',key),'gold');
        b.onfocus=()=>{ring=key;compare(pack.equipment[key]);compareLabel(pack.equipment[key],key);};
        b.dataset.ring=key;b.title=pack.equipment[key]?.name??'Empty';choices.append(b);
      }
      footer.append(choices);
    }else{
      const equip=action(locked?'Requires '+CLASSES[item.classId].name:'Equip',quick,'gold');
      equip.disabled=!!locked;footer.append(equip);
    }
    if(!locked)detail.append(comparison);
    const salvageAction=action('Salvage • '+salvageValue(item)+' g',salvageFromButton,'discard');salvageAction.dataset.salvageLabel=salvageAction.textContent;footer.append(salvageAction);
    detail.append(footer);syncActionBadges();
  }
  const gift=$('gift'),amount=$('gift-amount'),give=$('give-gold'),layout=root.querySelector('.pack-layout');
  // Preserve the dormant gift form and its controls for an eventual re-enable.
  gift.inert=!GOLD_GIFTING_ENABLED;give.hidden=!GOLD_GIFTING_ENABLED;give.disabled=!GOLD_GIFTING_ENABLED;
  let recipient=null,roster='';
  const allies=()=>latest.party.filter(a=>a.connected&&a.id!==me.id);
  function updateGift(){
    if(!GOLD_GIFTING_ENABLED)return;
    const group=allies(),target=group.find(a=>a.id===recipient);
    const ids=group.map(a=>a.id).join('/');
    if(ids!==roster){
      roster=ids;
      $('gift-party').replaceChildren(...group.map(p=>{
        const b=action(p.name+' · '+CLASSES[p.classId].name,()=>{recipient=p.id;updateGift();});
        b.dataset.id=p.id;
        return b;
      }));
    }
    for(const b of $('gift-party').children)b.setAttribute('aria-pressed',b.dataset.id===recipient);
    const n=amount.valueAsNumber,valid=Number.isSafeInteger(n)&&n>=1&&n<=latest.gold;
    amount.max=latest.gold;
    $('gift-send').disabled=!valid||!target||busy;
    $('gift-summary').textContent=!target?'Select a connected teammate.':!valid?'Enter a whole amount within your balance.':('Give '+n+' gold to '+target.name+'? You’ll have '+(latest.gold-n)+' gold left.');
  }
  // The former guide shortcut now focuses the inline abilities without hiding gear.
  function toggleGuide(show=!abilitySummary.contains(document.activeElement)){
    if(!gift.hidden||confirm)return;
    focus(show?abilitySummary.querySelector('[data-inventory-read]'):selectedButton());
  }
  function explain(pad,press,labels){
    if(!me)return;
    const weapon=WEAPONS[me.weaponId]??WEAPONS[DEFAULT_WEAPONS[me.classId]],combat=pack.combatStats??{};
    const key=[me.id,me.classId,me.beast,me.level,weapon.id,me.matchedWeapon,pad,press,...Object.values(labels),combat.skillCardRank,combat.skillCooldown,combat.ultimateCooldown,combat.chargeTime,combat.relicCooldown,combat.dodgeCooldown,combat.dodgeDuration].join('|');
    if(guideKey===key)return;
    guideKey=key;
    const focusedAbility=abilitySummary.contains(document.activeElement)?document.activeElement.dataset.abilityKey:null;
    const role=CLASSES[me.classId],entries=abilityRows(me,weapon,press,combat);
    const setAttack=setAttackRow(me,weapon);
    if(setAttack)entries.splice(1,0,setAttack);
    const card=([key,icon,title,use,desc])=>{
      const n=el('article','guide-row'),line=el('div','guide-line'),locked=!available(me.level??1,key);
      if(locked)n.classList.add('guide-locked');
      n.style.setProperty('--tint',key==='relic'||key==='setAttack'?'#ffc87e':role.color);
      n.tabIndex=0;n.dataset.inventoryRead='';n.dataset.abilityKey=key;n.setAttribute('aria-label',title+(locked?', locked until level '+unlockAt[key]:''));
      line.append(el('strong',null,title),el('kbd',null,locked?'Lv '+unlockAt[key]:labels[key]??'Auto'));
      n.append(line,el('small',null,(locked?'Unlocks at level '+unlockAt[key]+' • ':'')+use),el('p',null,[classTypeLabel(me.classId,key==='setAttack'?'set':key,weapon,!!me.beast),desc].filter(Boolean).join(' | ')));
      return n;
    };
    const heading=el('h3','pack-label','Class abilities');
    const detail=el('p','guide-inline-hint',press?'Cast on press':'Hold & release');
    abilitySummary.replaceChildren(heading,detail,...entries.map(card));
    if(focusedAbility)focus(abilitySummary.querySelector('[data-ability-key="'+focusedAbility+'"]'));
  }
  function renderTotals(){
    const data=pack.combatStats??{power:pack.stats?.power,guard:pack.stats?.guard,maxHealth:me?.maxHp};
    const procs=equippedProcs({equipment:pack.equipment,classId:me.classId});
    const key=JSON.stringify([data,procs]);if(key===statsKey)return;statsKey=key;
    $('pack-stats').replaceChildren(...totalStatRows(data).concat(statusStatRows(procs)).map(([id,label,value,title])=>{
      const row=el('div','total-stat');row.dataset.stat=id;row.title=title;row.append(el('span',null,label),el('b',null,value));return row;
    }));
  }
  function toggleGift(show){
    if(show&&!GOLD_GIFTING_ENABLED)return;
    gift.hidden=!show;
    layout.hidden=show;
    $('pack-hints').hidden=show;
    $('trade-switch').hidden=show||!pack.atShop;
    give.hidden=!GOLD_GIFTING_ENABLED||show||!allies().length;
    $('pack-title').textContent=show?'Give gold':shopping?'Orrin’s shop':'Inventory';
    if(show){
      if(confirm){confirm=false;syncConfirm();}
      recipient=allies()[0]?.id;amount.value=Math.min(10,latest.gold);
      updateGift();focus($('gift-party').firstElementChild);
      if(mobilePack())root.scrollTop=0;
    }else focus(give.hidden?first():give);
  }
  give.onclick=()=>toggleGift(true);
  $('gift-cancel').onclick=()=>toggleGift(false);
  amount.oninput=updateGift;
  for(const b of gift.querySelectorAll('[data-step]'))b.onclick=()=>{
    amount.value=Math.min(latest.gold,Math.max(1,(amount.valueAsNumber||0)+Number(b.dataset.step)));updateGift();
  };
  $('gift-all').onclick=()=>{amount.value=latest.gold;updateGift();};
  $('gift-send').onclick=async()=>{
    if(!GOLD_GIFTING_ENABLED||busy||gift.hidden||$('gift-send').disabled)return;
    busy=true;updateGift();
    try{await command('giveGold',{to:recipient,amount:amount.valueAsNumber});toggleGift(false);}
    catch(e){$('gift-summary').textContent=e.message;}
    finally{busy=false;}
  };
  function cancel(){
    if(!gift.hidden){toggleGift(false);return true;}
    if(!confirm)return false;
    confirm=false;syncConfirm();focus(restoreButton?detail.querySelector('.discard'):selectedButton());return true;
  }
  function render(state,open=false,trade=false){
    if(!state)return;
    latest=state;pack=state.self;me=state.party.find(p=>p.id===state.me);
    if(!me)return;renderTotals();
    $('inventory-gold').textContent=(state.gold??0)+' gold';
    $('pack-level').textContent='Lv '+(pack.level??1)+(pack.xpNeeded?' · '+pack.xp+' / '+pack.xpNeeded+' XP':' · Max');
    if(open){
      shopping=trade;
      gift.hidden=true;layout.hidden=false;$('pack-hints').hidden=false;
    }
    if(!GOLD_GIFTING_ENABLED){gift.hidden=true;layout.hidden=false;$('pack-hints').hidden=false;}
    give.hidden=!GOLD_GIFTING_ENABLED||!gift.hidden||!allies().length;
    give.disabled=!GOLD_GIFTING_ENABLED||state.gold<1;
    if(!gift.hidden){
      if(amount.max!==String(state.gold)||allies().map(a=>a.id).join('/')!==roster)updateGift();
      return;
    }
    if(!pack.atShop)shopping=false;
    const view=shopping?'shop':'bag';
    if(lastHero!==me.id){positions.clear();lastHero=me.id;lastView='';selection=null;submitted=null;}
    if(lastView)positions.set(lastView,{selection,activeIndex});
    const key=[me.id,me.classId,me.beast,sort,shopping,pack.atShop,pack.flasks,pack.flaskCapacity,pack.stats.power,pack.stats.guard,pack.combatStats?.damageMultiplier,pack.combatStats?.arrowScale,pack.combatStats?.berserkerScale,pack.combatStats?.attackSpeed,pack.combatStats?.rage,...(pack.sigils??[]),...Object.keys(slots).map(s=>pack.equipment[s]?.id??0),...pack.bag.map(i=>i.id)].join('/');
    if(!open&&last===key)return;
    if(open&&!shopping&&last===key&&!submitted&&lastView===view){
      confirm=false;
      const target=[...root.querySelectorAll('[data-select]')].find(e=>e.dataset.select===selection);
      if(target){
        select(target,true);
        if(mobilePack()){root.scrollTop=0;target.focus({preventScroll:true});}else focus(target);
        return;
      }
    }
    last=key;
    const active=document.activeElement,here=root.contains(active);
    const previous=positions.get(view);
    const old=previous?.selection;
    activeIndex=previous?.activeIndex??0;
    const oldScroll=root.scrollTop,detailScroll=inspection.scrollTop;
    const onAction=detail.contains(active)&&!open;
    const actionSelector=onAction?(active.matches('.discard')?'.discard':active.dataset.ring?'[data-ring="'+active.dataset.ring+'"]':'.gold:not(:disabled)'):null;
    const oldConfirm=confirm,oldInline=inlineConfirm;
    if(open||view!==lastView){confirm=false;syncConfirm();}
    lastView=view;
    const list=shopping?stockFor(me.classId,pack.shopSeed,pack.equipment):orderedBag(stackedBag(pack.bag),sort);
    const sigilRow=$('pack-sigils');if(sigilRow){sigilRow.replaceChildren(...(pack.sigils??[]).map(id=>{const item=SIGILS.find(s=>s.sigil===sigilId(id)),rarity=SIGIL_RARITIES[id?.rarity??0];const cell=el('span','sigil-badge',(item?.name??sigilId(id))+' · '+rarity.name);cell.style.color=rarity.color;cell.title=item?.description(sigilStrength(pack.sigils,sigilId(id)))??'';return cell;}));if(!sigilRow.children.length)sigilRow.append(el('span','sigil-badge empty','None'));}
    root.classList.toggle('shopping',shopping);
    $('pack-title').textContent=shopping?'Orrin’s shop':'Inventory';
    $('trade-switch').hidden=!pack.atShop;
    $('trade-switch').textContent=shopping?'Backpack':'Shop';
    $('bag-title').textContent=shopping?CLASSES[me.classId].name+' wares':'Backpack';
    $('bag-sort').hidden=shopping;
    $('gear-class').textContent=CLASSES[me.classId].name;
    $('gear-name').textContent=me.name;
    const portrait=$('gear-hero');
    if(portrait.width!==160||portrait.height!==124){portrait.width=160;portrait.height=124;}
    const ctx=portrait.getContext('2d');ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,80,62);
    drawHero(ctx,33,57,me.classId,{weaponId:me.weaponId,weaponRarity:me.weaponRarity,beast:me.beast});
    $('bag-count').textContent=shopping?bagSlotsUsed(pack.bag)+'/'+BAG_LIMIT+' packed':list.length+' / '+BAG_LIMIT+' · '+potionCount(pack.bag)+'/'+POTION_LIMIT+' potions';
    $('bag-sort').textContent=['Sort by rarity','Sort by type','Pickup order'][sort];
    gear.replaceChildren(...Object.keys(slots).map((s,i)=>cell(equipped(s),'slot-'+s,s,i)));
    bag.replaceChildren(...Array.from({length:shopping?list.length:BAG_LIMIT},(_,i)=>list[i]?cell(list[i],'bag-'+list[i].id,null,i):el('span','pack-empty')));
    const keepCell=!open&&!shopping&&submitted&&submitted.kind!=='buy'&&old==='bag-'+submitted.id&&!list.some(i=>i.id===submitted.id);
    const prior=!keepCell&&[...root.querySelectorAll('[data-select]')].find(b=>b.dataset.select===old);
    const next=prior||bag.querySelectorAll('button')[Math.min(activeIndex,list.length-1)]||first();
    select(next,true);
    if(!open&&oldConfirm&&oldConfirm===current?.id&&!shopping){confirm=oldConfirm;inlineConfirm=oldInline&&mobileTouch()&&root.dataset.mnPack==='detail';}syncConfirm(!!confirm&&!inlineConfirm);
    if(submitted?.previous&&pack.equipment[submitted.slot]?.id===submitted.id){
      const i=list.findIndex(item=>item.id===submitted.previous.id);
      if(i>=0&&!shopping)status(submitted.previous.name+' returned to backpack · slot '+(i+1));
    }
    if(submitted&&(submitted.kind==='buy'||!pack.bag.some(i=>i.id===submitted.id)||Object.values(pack.equipment).some(i=>i?.id===submitted.id)))submitted=null;
    if(!open){
      root.scrollTop=oldScroll;
      if(old===selection)inspection.scrollTop=detailScroll;
    }
    if(mobilePack()){
      // Rebuilding gear after a purchase or buff refresh must not pull the
      // reader back to an off-screen inventory cell.
      if(open)root.scrollTop=0;
      if(open||here)(actionSelector&&detail.querySelector(actionSelector)||next)?.focus({preventScroll:true});
    }else if(open||here){
      const anchor=actionSelector&&detail.querySelector(actionSelector);
      const target=!open&&active?.matches('[data-inventory-read]')&&root.contains(active)?active:anchor||next;
      if(open)focus(target);
      else target?.focus({preventScroll:true});
    }
  }
  $('trade-switch').onclick=()=>render(latest,true,!shopping);
  $('bag-sort').onclick=()=>{sort=(sort+1)%3;last='';render(latest);};
  $('rarity-legend').replaceChildren(...RARITIES.map(r=>{const n=el('span',null,'◆ '+r.name);n.style.color=r.color;return n;}));
  function syncActionBadges(){for(const b of detail.querySelectorAll('.item-actions button')){const key=b.matches('.discard')?confirmKeys.scrap:b.matches('.gold')?confirmKeys.primary:null;if(key&&!(mobilePack()&&document.documentElement.dataset.inputDevice!=='pad'&&matchMedia('(pointer:coarse)').matches))b.dataset.keyBadge=key;else delete b.dataset.keyBadge;}}
  function hints(pad,primary,back,trade,shoulders,scrap,accept){
    const key=[pad,primary,back,shopping,trade,shoulders,scrap,accept,confirm,pack.atShop].join('/');if(key===hintKey)return;hintKey=key;
    const action=shopping?'Buy':'Equip / use';
    confirmKeys={scrap,back,primary};syncActionBadges();
    syncConfirm();const labels=confirm?[[scrap,'Confirm salvage'],[back,'Keep item']]:[[primary,action]];
    if(!confirm){
      if(!shopping)labels.push([scrap,'Salvage']);
      if(pack.atShop)labels.push([trade,shopping?'Backpack':'Shop']);
      labels.push([pad?'Stick / D-pad':'↑ ↓ ← →','Navigate'],[pad?shoulders:'Tab','Switch panes'],[back,'Back']);
    }
    $('pack-hints').replaceChildren(...labels.map(([label,msg])=>{
      const n=el('span');n.append(el('kbd',null,label),document.createTextNode(msg));return n;
    }));
  }
  function jump(dir){
    if(!gift.hidden){
      const choices=[...gift.querySelectorAll('button:not(:disabled),input')];
      focus(choices[(choices.indexOf(document.activeElement)+dir+choices.length)%choices.length]);return;
    }
    const panes=[gear,abilitySummary,bag,$('pack-upgrade-build'),detail,totalPanel,give.hidden||give.disabled?null:give.parentElement].filter(Boolean).filter(p=>p.matches('[data-inventory-read]')||p.querySelector('button:not(:disabled),[data-inventory-read]'));
    const i=panes.findIndex(p=>p.contains(document.activeElement));
    const next=panes[(i+dir+panes.length)%panes.length];if(next)focus(next===give.parentElement?give:next.matches('[data-inventory-read]')?next:next.querySelector('button[aria-pressed=true]')??next.querySelector('button:not(:disabled),[data-inventory-read]'));
  }
  return {render,focus,hover(button){cards.pad(button);if(button?.dataset.select&&!confirm&&gift.hidden)select(button);},explain,toggleGuide,get reading(){return false;},quick,salvage,approve,hints,jump,cancel,first,get confirming(){return !!confirm;}};
}
