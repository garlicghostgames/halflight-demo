import {cardTypeLabels} from './damage-types.js?build=portfolio-demo-moonlit-133';
import {compactCatalogTile} from './mobile-catalog.js?build=portfolio-demo-moonlit-133';
import {abilityRankIncreaseText} from './ability-cards.js?build=portfolio-demo-moonlit-133';
import {availableCard,abilityUnlockCost} from './card-unlocks.js?build=portfolio-demo-moonlit-133';
import {ABILITY_ART} from './ability-card-art.js?build=portfolio-demo-moonlit-133';
import {CARDS,cardText,cardStatLines,cardCategory,ownedCardsByCategory,CARD_CATEGORIES,MAX_CARD_TYPES_PER_CATEGORY,cardMaxRank} from './upgrades.js?build=portfolio-demo-moonlit-133';
import {CLASSES} from './world.js?build=portfolio-demo-moonlit-133';
// Drawn specifically for Halflight; vector rune engravings stay crisp at any scale.
const art={
 sword:'<path d="M55 19l19-10-8 20-28 28-11-11z" fill="currentColor" fill-opacity=".22"/><path d="M65 20L30 55M25 39l16 16M20 52l12 13-6 7L13 59z"/><path d="M50 30l10-3-3 10M39 41l5-5M17 74l-5-5"/><path d="M15 18l5 10m-10-5l15 0M68 56l5 10m-10-5h15"/>',
 wing:'<path d="M16 68Q15 36 72 12L60 35 76 28 64 47 69 48Q48 70 16 68z" fill="currentColor" fill-opacity=".18"/><path d="M17 68L65 22M30 55l24-3M38 44l18-4M46 34l11-4M26 62l-5 10M48 15l4-9M62 66l12-7"/>',
 heart:'<path d="M44 73C35 62 12 48 12 28 12 10 34 8 44 25 55 8 76 10 76 28 76 48 53 62 44 73z" fill="currentColor" fill-opacity=".22"/><path d="M15 41h17l5-12 9 25 7-13h19M44 12v-7M11 17l-5-5M77 17l5-5M44 77v5"/>',
 shield:'<path d="M44 10L74 22v23Q68 66 44 80 20 66 14 45V22z" fill="currentColor" fill-opacity=".18"/><path d="M44 18l22 9v17Q60 61 44 70 28 61 22 44V27zM44 18v52M29 41h30M35 33l9-9 9 9M29 50l15 15 15-15"/>',
 boot:'<path d="M27 11h28l-3 28 10 14 18 6v13H15l-3-13 15-13z" fill="currentColor" fill-opacity=".2"/><path d="M27 21h24M27 31h22M27 41h24M21 57l21-4 18 10M14 65h65M4 30h14M3 45h13M4 53h7"/>',
 hourglass:'<path d="M24 12h40M24 76h40M29 13q-2 18 15 29-17 12-15 33M59 13q2 18-15 29 17 12 15 33M24 18h40M24 70h40" fill="none"/><path d="M32 23h24l-12 14zM32 66l12-17 12 17z" fill="currentColor" fill-opacity=".35"/><path d="M11 38l4 6-4 6-4-6zM77 38l4 6-4 6-4-6zM44 4v5m0 70v5"/>',
 target:'<circle cx="44" cy="44" r="30"/><circle cx="44" cy="44" r="20"/><circle cx="44" cy="44" r="8" fill="currentColor" fill-opacity=".3"/><path d="M44 5v17M44 66v17M5 44h17M66 44h17M48 40L76 12M68 12h8v8M11 13l7 7M70 68l7 7"/><path d="M43 39l6 .5 0 6z" fill="currentColor"/>',
 drop:'<path d="M44 10Q19 42 19 54a25 25 0 0050 0Q69 42 44 10z" fill="currentColor" fill-opacity=".25"/><path d="M29 50q-5 16 11 20M44 28v22m-10-11h20M9 26l5 5m60 0 5-5M10 60l6 1m56 0 6-1"/>',
 arrows:'<path d="M44 76V10m0 0L34 27m10-17 10 17M20 65l-5-44m0 0L7 36m8-15 14 12M68 65l5-44m0 0L59 33m14-12 8 15" stroke-width="3"/><path d="M31 62l13 12 13-12M9 52l11 13 10-11M58 54l10 11 11-13M40 33l4-8 4 8z" fill="currentColor" fill-opacity=".2"/>',
 bounce:'<path d="M12 68l20-43 28 35 16-46" stroke-width="3"/><path d="M23 27l9-2 5 7M53 51l7 9 5-9M66 18l10-4 3 10"/><circle cx="12" cy="68" r="5" fill="currentColor"/><circle cx="32" cy="25" r="9" fill="currentColor" fill-opacity=".14"/><circle cx="60" cy="60" r="8" fill="currentColor" fill-opacity=".14"/><path d="M30 7v6M12 24l6 1M61 76v6M77 60l6 2"/>',
 phantom:'<path d="M44 10Q73 10 72 51L77 76 57 65 44 78 31 65 11 76 16 51Q15 10 44 10z" fill="currentColor" fill-opacity=".16"/><path d="M26 43q5-25 18-25t18 25L55 60 44 66 33 60zM29 43l9 5m21-5-9 5M35 57q9 9 18 0M5 12l12 11M71 23l12-11"/>',
 flame:'<path d="M48 9q-19 20-9 33Q27 41 25 25 10 47 22 63 44 85 67 61 79 44 57 28q4 18-7 22Q58 32 48 9z" fill="currentColor" fill-opacity=".24"/><path d="M43 48q-9 9-6 18 12 15 20-4 2-7-7-16l-1 12z" fill="currentColor" fill-opacity=".4"/><path d="M12 20l5 9m60-9-5 9M17 71l-4 7m58-7 4 7"/>',
 sun:'<circle cx="44" cy="44" r="20" fill="currentColor" fill-opacity=".18"/><circle cx="44" cy="44" r="12"/><path d="M44 6v12m0 52v12M6 44h12m52 0h12M17 17l9 9m36 36 9 9M17 71l9-9m36-36 9-9M36 44l5 5 11-11"/>',
 axe:'<path d="M30 69L62 19l6 4-32 50z" fill="currentColor" fill-opacity=".3"/><path d="M45 16q2 25-19 31L13 29Q30 27 35 7zM61 19q3 17 20 18L72 54 52 32z" fill="currentColor" fill-opacity=".2"/><path d="M19 28l11 13M36 12l4 13M74 41l-6 5M24 67l8 5"/>',
 snow:'<path d="M44 7v74M12 25l64 38M12 63l64-38M34 16l10 12 10-12M34 72l10-12 10 12M15 36l16-4-2-16M73 52l-16 4 2 16M15 52l16 4-2 16M73 36l-16-4 2-16"/><path d="M44 30l12 7v14l-12 7-12-7V37z" fill="currentColor" fill-opacity=".25"/>',
 gear:'<path d="M38 10h12l2 9 7 3 8-5 8 8-5 8 3 7 9 2v12l-9 2-3 7 5 8-8 8-8-5-7 3-2 9H38l-2-9-7-3-8 5-8-8 5-8-3-7-9-2V42l9-2 3-7-5-8 8-8 8 5 7-3z" fill="currentColor" fill-opacity=".16"/><circle cx="44" cy="48" r="20"/><path d="M44 27l-12 25h12l-4 17 17-26H44z" fill="currentColor" fill-opacity=".5"/>',
 skull:'<path d="M17 34Q17 10 44 10t27 24q0 18-14 24v13H31V58Q17 52 17 34z" fill="currentColor" fill-opacity=".2"/><path d="M25 36q8-9 15 0l-6 9-8-2zM63 36q-8-9-15 0l6 9 8-2zM44 44l-5 9h10zM36 59v12m8-12v12m8-12v12M8 15l8 8M80 15l-8 8"/>',
 leaf:'<path d="M44 76Q10 51 15 22 35 29 44 53 53 29 73 22 78 51 44 76z" fill="currentColor" fill-opacity=".22"/><path d="M44 76V12M44 58L22 31M44 58l22-27M44 12l-9 19m9-19 9 19M31 34l-3 15M57 34l3 15"/><path d="M8 68q12-2 23 9m26 0q11-11 23-9"/>'
};
const special={
 aegis:'<path d="M6 44h9m58 0h9M7 41l3 3-3 3M81 41l-3 3 3 3"/>',
 'thorn-quiver':'<path d="M12 77Q22 40 8 11m68 66Q66 40 80 11M11 33l8-5m50 0 8 5M14 49l8 4m44 0 8-4"/>',
 'phantom-echo':'<path d="M7 59Q3 12 36 8m45 51Q85 12 52 8" opacity=".6"/>'
};
import {cardPicture,CARD_SCENES} from './card-icons.js?build=portfolio-demo-moonlit-133';
function paintCard(node,card){
 node.style.setProperty('--card-color',card.color);
 node.dataset.cardId=card.id;
 node.dataset.scene=CARD_SCENES[card.id]??'cloister';
}
function icon(c){
 const sprite=cardPicture(c.id);if(sprite)return sprite;
 return '<svg viewBox="0 0 104 104" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="none" stroke="currentColor" opacity=".26" stroke-width=".6"><circle cx="52" cy="52" r="47"/><circle cx="52" cy="52" r="41" stroke-dasharray="1 4"/><path d="M52 3l49 49-49 49L3 52z"/></g><g transform="translate(8 8)" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(ABILITY_ART[c.id]??art[c.kind]??art.target)+(special[c.id]??'')+'</g></svg>';
}
const el=(tag,cl,text)=>{const x=document.createElement(tag);if(cl)x.className=cl;if(text!=null)x.textContent=text;return x;};
const chainBounceTags=Object.freeze({ricochet:'Bounce',chainstorm:'Chain','doom-curse':'Chain'});
function attackBadge(id){const label=chainBounceTags[id];if(!label)return null;const badge=el('small','card-effect-tag',label);badge.setAttribute('aria-label',label+' effect');return badge;}
function levelComparison(id){
 const rankMax=cardMaxRank(id);
 const start=cardStatLines(id,1),max=cardStatLines(id,rankMax);
 const range=el('span','card-level-range');
 const describe=stats=>stats.map(s=>s.value+' '+s.label).join(', ');
 range.setAttribute('role','group');
 range.setAttribute('aria-label','Level 1: '+describe(start)+'. Level '+rankMax+': '+describe(max));
 range.append(el('span','card-level-heading','Level 1'),el('span','card-level-heading is-max','Level '+rankMax));
 for(const [i,stat] of start.entries()){
  const row=el('span','card-level-row');
  const arrow=el('span','card-level-arrow','→');arrow.setAttribute('aria-hidden','true');
  row.append(el('strong','card-level-first',stat.value),arrow,el('strong','card-level-max',max[i].value));
  range.append(row,el('span','card-level-stat',max[i].label));
 }
 return range;
}
// In an actual run show what the offered rank grants, not the entire
// catalog's level 1–10 comparison. The library still shows full progression.
function offerComparison(id,rank){
 const current=rank>1?cardStatLines(id,rank-1):[],next=cardStatLines(id,rank);
 const group=el('span','upgrade-rank-change');
 group.setAttribute('role','group');
 group.setAttribute('aria-label',(rank>1?'Rank '+(rank-1)+' to rank '+rank:'Rank '+rank)+' — '+next.map((a,i)=>(current[i]?current[i].value+' to ':'')+a.value+' '+a.label).join(', '));
 group.append(el('span','rank-label',rank>1?'Rank '+(rank-1)+' → '+rank:'Rank '+rank));
 for(const [i,a] of next.entries()){
  const row=el('span','rank-row');
  if(current[i])row.append(el('span','rank-old',current[i].value),el('span','rank-arrow','→'));
  row.append(el('strong','rank-new',a.value));
  group.append(row,el('span','rank-stat',a.label));
 }
 return group;
}
export function renderUpgradeCard(choice,choose){
 const c=CARDS[choice.cardId];if(!c)return null;
 const rankMax=cardMaxRank(c.id);
 const rank=choice.rank,button=el('button','upgrade-card'),range=offerComparison(c.id,rank);button.type='button';
 paintCard(button,c);
 const category=cardCategory(c),categoryLabel=category==='ability'?'ABILITY':'SUPPORT';
 button.dataset.exclusive=String(!!c.classId);button.dataset.ability=String(!!c.ability);button.dataset.category=category;button.setAttribute('aria-label',c.name+', '+categoryLabel+', rank '+rank+' of '+rankMax+', '+cardText(c.id,rank)+'. '+c.description+' '+range.getAttribute('aria-label'));
 const type=el('span','upgrade-type',c.classId?categoryLabel+' · '+(CLASSES[c.classId]?.name??c.classId).toUpperCase():categoryLabel);
 const picture=el('span','upgrade-art');picture.innerHTML=icon(c);
 const title=el('strong','upgrade-title',c.name),desc=el('span','upgrade-description',[cardTypeLabels(c.id).join(' / '),c.description].filter(Boolean).join(' | '));
 const stat=el('span','upgrade-value');
 stat.append(range);
 const pips=el('span','upgrade-pips');pips.style.gridTemplateColumns='repeat('+rankMax+',minmax(0,1fr))';for(let i=1;i<=rankMax;i++){const pip=el('i');if(i<rank)pip.className='current';if(i===rank)pip.className='next';pips.append(pip)}
 const next=el('span','upgrade-next',rank===1?'SELECT CARD':'UPGRADE CARD');
 const back=el('span','upgrade-card-back');back.setAttribute('aria-hidden','true');
 const attackTag=attackBadge(c.id);if(attackTag)desc.prepend(attackTag);
 button.append(type,picture,title,desc,stat,pips,next,back);
 if(choose)button.addEventListener('click',()=>choose(choice.id));else button.tabIndex=-1;
 return button;
}
function miniCard(item,category,inPack){
 const slot=el('span','upgrade-build-slot');
 slot.dataset.category=category;
 if(item){
   const [id,rank]=item,card=CARDS[id],rankMax=cardMaxRank(id);paintCard(slot,card);
   slot.setAttribute('aria-label',card.name+', '+category+', rank '+rank+' of '+rankMax+', '+cardText(id,rank));
   if(inPack){
     slot.dataset.inspectCard=id;slot.dataset.inspectRank=String(rank);
     slot.tabIndex=0;slot.setAttribute('data-inventory-read','');slot.setAttribute('role','group');
   }else slot.title=card.description;
   const picture=el('span','mini-upgrade-art');picture.innerHTML=icon(card);
   const name=el('strong','mini-upgrade-title',card.name),stat=el('b','mini-upgrade-stat',cardText(id,rank)),pips=el('span','mini-upgrade-rank-pips');pips.setAttribute('role','img');pips.style.gridTemplateColumns='repeat('+rankMax+',minmax(0,1fr))';pips.setAttribute('aria-label','Rank '+rank+' of '+rankMax);
   for(let i=1;i<=rankMax;i++){const pip=el('i',i<=rank?'owned':'');pip.setAttribute('aria-hidden','true');pips.append(pip);}
   slot.append(picture,name,stat,pips);
 }else{
   slot.classList.add('empty');slot.setAttribute('aria-label','Empty '+category+' slot');slot.append(el('span','mini-upgrade-placeholder','?'),el('span','mini-upgrade-rank','Empty slot'));
 }
 return slot;
}
export function renderUpgradeBuild(container,ranks){
 const categories=ownedCardsByCategory(ranks);
 const key=JSON.stringify(categories);if(container.dataset.buildKey===key)return;
 container.dataset.buildKey=key;container.replaceChildren();
 for(const category of CARD_CATEGORIES){
   const entries=categories[category].slice(0,MAX_CARD_TYPES_PER_CATEGORY),label=category==='ability'?'Ability cards':'Support cards';
   const group=el('div','upgrade-build-category');group.dataset.category=category;group.setAttribute('role','group');group.setAttribute('aria-label',label);
   const head=el('div','upgrade-category-label');head.append(el('span',null,label),el('span','upgrade-category-count',entries.length+'/'+MAX_CARD_TYPES_PER_CATEGORY));
   const row=el('div','upgrade-build-row');
   for(let i=0;i<MAX_CARD_TYPES_PER_CATEGORY;i++)row.append(miniCard(entries[i],category,container.id==='pack-upgrade-build'));
   group.append(head,row);container.append(group);
 }
}

// The library separates class cards for browsing. They still use support slots in a run.
export function catalogGroups(){
 const cards=Object.values(CARDS);
 return [
   {category:'exclusive',title:'Class-exclusive cards',description:'Each card appears only for the hero shown. It uses one support slot.',catalog:cards.filter(c=>c.classId)},
   {category:'ability',title:'Ability cards',description:'The first ten are free. Unlock more with Lightshards to add them to future level-up choices.',catalog:cards.filter(c=>!c.classId&&c.ability)},
   {category:'support',title:'Support cards',description:'The original supports are free. Unlock new supports for all classes with Lightshards.',catalog:cards.filter(c=>!c.classId&&!c.ability)}
 ];
}

export function renderCardCatalog(container,profile,onBuy,busy=false){
 container.replaceChildren();
 const unlocks=profile.unlockedAbilityCards;
 for(const {category,title,description,catalog} of catalogGroups()){
   const section=el('section','card-library-section');
   section.dataset.category=category;
   section.setAttribute('aria-label',title);
   const heading=el('div','card-library-heading');
   const priced=category!=='exclusive';
   const count=priced?catalog.filter(c=>availableCard(c.id,unlocks)).length+'/'+catalog.length+' unlocked':catalog.length+' cards';
   heading.append(el('h3',null,title),el('span','card-library-count',count));
   const desc=el('p','card-library-explain',description);
   const grid=el('div','card-library-grid');
   for(const card of catalog){
     const unlocked=availableCard(card.id,unlocks),price=abilityUnlockCost(card.id);
     const tile=el('article','card-library-tile');paintCard(tile,card);tile.dataset.category=category;tile.dataset.unlocked=String(unlocked);
     const head=el('div','card-library-tile-head');
     head.append(el('span','card-library-type',card.classId?'CLASS EXCLUSIVE':category.toUpperCase()));
     const picture=el('div','card-library-art');picture.innerHTML=icon(card);
     if(!unlocked){
       const lock=el('span','card-library-lock');lock.setAttribute('aria-label','Locked');lock.innerHTML='<svg viewBox="0 0 24 27" aria-hidden="true"><path d="M6 12V7a6 6 0 0 1 12 0v5" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="3" y="11" width="18" height="13" rx="2.5" fill="currentColor"/><path d="M12 15v5" stroke="#172021" stroke-width="2.5" stroke-linecap="round"/></svg>';picture.append(lock);
     }
     const name=el('h4','card-library-name',card.name),description=el('p','card-library-desc',[cardTypeLabels(card.id).join(' / '),card.description].filter(Boolean).join(' | ')),effect=el('div','card-library-effect');
     effect.append(levelComparison(card.id));
     if(card.classId){const owner=el('span','card-library-class',(CLASSES[card.classId]?.name??card.classId));head.append(owner);}
     const attackTag=attackBadge(card.id);if(attackTag)description.prepend(attackTag);
     tile.append(head,picture,name,description,effect);
     let action=null;
     if(!unlocked){
       action=el('button','card-library-buy');action.type='button';action.dataset.buyCard=card.id;action.disabled=busy||profile.balance<price;action.setAttribute('aria-label','Permanently unlock '+card.name+' for '+price+' Lightshards');
       const crystal=el('span','meta-crystal');crystal.setAttribute('aria-hidden','true');action.append(crystal,el('span',null,String(price)));action.addEventListener('click',()=>onBuy(card.id));tile.append(action);
     }
     compactCatalogTile(tile,{name:card.name,summary:card.classId?(CLASSES[card.classId]?.name??card.classId):unlocked?'Unlocked':'◆ '+price,fields:[head,picture,description,effect],buy:action});
     // Reserve the purchase footprint after unlocking so a deep or bottom-row
     // purchase does not shrink the collection underneath the viewport.
     if(unlocked&&price!==null){const space=el('span','card-library-buy card-library-action-spacer');space.setAttribute('aria-hidden','true');tile.append(space);}
     grid.append(tile);
   }
   section.append(heading,desc,grid);container.append(section);
 }
}
