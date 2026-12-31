import {classTypeLabel,hostileDamageProfile,typeLabel} from './damage-types.js?build=portfolio-demo-moonlit-133';
import {obeliskTitle} from './shrine-art.js?build=portfolio-demo-moonlit-133';
import {installMenuFeedback} from './menu-feedback.js';
import {installMobileNative} from './mobile-native.js?build=portfolio-demo-moonlit-133';
import {encodeRunSave,decodeRunSave,readRunSlot,writeRunSlot,consumeRunSlot,bossSaveLocked} from './run-save.js?build=portfolio-demo-moonlit-133';
import {TEMPLE_RESTORATION_SECONDS} from './chapter-clock.js?build=portfolio-demo-moonlit-133';
import {useMobileBudget,renderDeadline,mobileGraphics,setMobileGraphics,mobileRenderScale,observeMobilePerformance,mobileTargetHz} from './mobile-performance.js?build=portfolio-demo-moonlit-133';
const mobileBudget=useMobileBudget();
import './ue-glyphs.js?build=portfolio-demo-moonlit-133';
// Legacy icons remain a fallback when an HD card atlas fails on the browser.
document.addEventListener('error',ev=>{
 const img=ev.target;
 if(!img?.matches?.('svg.hf-enamel image[data-cover]'))return;
 const cover=img.dataset.cover,[x,y,w,h]=img.dataset.tile.split(',').map(Number);
 delete img.dataset.cover;
 const values={x:-2*x,y:-2*y,width:2*w,height:2*h};
 for(const [k,v] of Object.entries(values))img.setAttribute(k,v);
 img.setAttribute('href',cover);
},true);
import {syncStatusHUD} from './status-art.js?build=portfolio-demo-moonlit-133';
import {createShrinePanel} from './shrine-ui.js?build=portfolio-demo-moonlit-133';
import {createRestoration} from './restoration.js?build=portfolio-demo-moonlit-133';
import {mobileHUD,touchButton,thumbAim} from './mobile-hud.js?build=portfolio-demo-moonlit-133';
import {createMobileFullscreen} from './mobile-fullscreen.js?build=portfolio-demo-moonlit-133';
import {titleScenes} from './title-scenes.js?build=portfolio-demo-moonlit-133';
import {createHUDCounter,updatePlayerHealthHUD} from './hud-counters.js?build=portfolio-demo-moonlit-133';
import {screenToWorldInput} from './isometric-movement.js?build=portfolio-demo-moonlit-133';
import {inSalvageRange,stepCloser} from './gear-comparison.js?build=portfolio-demo-moonlit-133';
import {groundLootFocus,createGroundLootTooltip} from './ground-loot-preview.js?build=portfolio-demo-moonlit-133';
import {pinnedObjective,pinObjective,nearestObjective,mapSiteAt} from './poi-markers.js?build=portfolio-demo-moonlit-133';
import {sealMapStatus,SEAL_MARKER_STYLES} from './map-seal-marker.js?build=portfolio-demo-moonlit-133';
import {healingTarget} from './healing-target.js?build=portfolio-demo-moonlit-133';
import {renderExpeditionResults} from './results-ui.js?build=portfolio-demo-moonlit-133';
import {createSaveManager} from './save-ui.js?build=portfolio-demo-moonlit-133';
import {cursorStep,analogScrollDelta,frontTabIndex} from './menu-cursor.js?build=portfolio-demo-moonlit-133';
import {setupMenuLayout} from './menu-layout.js?build=portfolio-demo-moonlit-133';
import {showShardSpend} from './purchase-feedback.js?build=portfolio-demo-moonlit-133';
import {DIFFICULTIES,difficultyFor,normalizeDifficulty,chapterUnlocked,chapterRequirement,DIFFICULTY_PROGRESS_KEY,difficultyUnlocked,difficultyCleared,difficultyRequirement,readDifficultyProgress,updateDifficultyProgress} from './difficulty.js?build=portfolio-demo-moonlit-133';
import { migrateStorage } from './branding.js?build=portfolio-demo-moonlit-133';
import {gameApiUrl} from './runtime-url.js?build=portfolio-demo-moonlit-133';
import { validatePlayerName,safeDisplayName } from './player-name.js?build=portfolio-demo-moonlit-133';
import { drawCampaignArt } from './demo-absent.js';
import { drawBindings } from './controller-map.js?build=portfolio-demo-moonlit-133';
import { unlockAt, available, milestones, dodges } from './progression.js?build=portfolio-demo-moonlit-133';
import { createCombatMixer } from './combat-sound.js?build=portfolio-demo-moonlit-133';
import { CombatTimeline, combatPaused } from './combat-timeline.js?build=portfolio-demo-moonlit-133';
import { createCasts, autoAttackReady } from './input.js?build=portfolio-demo-moonlit-133';
import { CLASSES, RARITIES, REGIONS, TEMPLES, ENEMIES, distance } from './world.js?build=portfolio-demo-moonlit-133';
import * as art from './art.js?build=portfolio-demo-moonlit-133';
import {abilityImage,rosterLoops} from './ability-loops.js?build=portfolio-demo-moonlit-133';
import { createInventory, abilityRows } from './inventory.js?build=portfolio-demo-moonlit-133';
import { itemIcon } from './item-art.js?build=portfolio-demo-moonlit-133';
import { weaponFor } from './weapons.js?build=portfolio-demo-moonlit-133';
import { CONTROL_VERSION,CONTROL_ACTIONS, PACK_ACTIONS, CONTROL_GROUPS, MOVE_ACTIONS, AIM_ACTIONS, assignControl, capturePadTokens, padFamily, controlLabel as labelFor, defaultControls, desktopValues, eventKey, loadControls, padValues, screenVector } from './input.js?build=portfolio-demo-moonlit-133';
import { BrowserHostTransport } from './browser-host.js?build=portfolio-demo-moonlit-133';
import { setScoreScene } from './music.js?build=portfolio-demo-moonlit-133';
import { scoreScene } from './score.js?build=portfolio-demo-moonlit-133';
import { bossRead } from './morcant.js?build=portfolio-demo-moonlit-133';
import { floorName } from './arena.js?build=portfolio-demo-moonlit-133';
import { saintRead } from './demo-absent.js';
import { widowRead } from './coast-combat.js?build=portfolio-demo-moonlit-133';
import {renderUpgradeCard,renderUpgradeBuild,renderCardCatalog} from './upgrade-card-ui.js?build=portfolio-demo-moonlit-133';
import {CLASS_PROGRESS_KEY,readClassProgress,classUnlocked,tokenBalance,spendClassToken,completeFromSnapshot,updateClassProgress,chapterClassClears,REWARD_CHAPTERS} from './class-unlocks.js?build=portfolio-demo-moonlit-133';
import {META_PROFILE_KEY,readMetaProfile,buyPermanent,buyAbilityUnlock,claimMetaReward,rewardBreakdown,metaRewardSummary,pendingMetaReward,updateMetaProfile} from './meta-progression.js?build=portfolio-demo-moonlit-133';
import {renderPermanentMenu} from './meta-ui.js?build=portfolio-demo-moonlit-133';

const { createView, drawHero, drawMap, mapPoints }=art;

const $=id=>document.getElementById(id);
const mobileFullscreen=createMobileFullscreen();
const create=(name,cls,text)=>{
  const el=document.createElement(name);
  if(cls)el.className=cls;
  if(text!=null)el.textContent=text;
  return el;
};
const read=(store,key,fallback)=>{
  try{return JSON.parse(store.getItem(key))??fallback;}catch{return fallback;}
};
const write=(store,key,value)=>{
  try{store.setItem(key,JSON.stringify(value));}catch{}
};
const meName=$('player-name'),roomCode=$('room-code'),frontError=$('front-error'),canvas=$('scene');
const view=createView(canvas), controls=$('controls');
migrateStorage(localStorage,['preference','layout','controls-v1']);
migrateStorage(sessionStorage,['session-v5']);
const preference=read(localStorage,'halflight-demo-preference',{});
const casts=createCasts(),secondaryActions=['skill','ultimate'];
let castOnPress=preference.castModeExplicit===true?preference.castOnPress===true:!matchMedia('(pointer: coarse)').matches,castModeExplicit=preference.castModeExplicit===true,castPoint=null,dragPoint=null;
let autoAttack=preference.autoAttack===true,lastAutoAttack=-Infinity;
let effectsVolume=Number.isFinite(preference.effectsVolume)?Math.max(0,Math.min(100,preference.effectsVolume)):100;
let previousEffectsVolume=Number.isFinite(preference.previousEffectsVolume)?Math.max(1,Math.min(100,preference.previousEffectsVolume)):effectsVolume||100;
let detectedPad='generic',layout=read(localStorage,'halflight-demo-layout','auto');
if(!['auto','xbox','ps'].includes(layout))layout='auto';
const family=()=>layout==='auto'?detectedPad:layout;
const controlLabel=(token,short=false)=>labelFor(token,short,family());
const bindings=loadControls(read(localStorage,'halflight-demo-controls-v1',null));
let selectedClass='',classChangePending=false,requestedClass='';
let classProgress=readClassProgress(localStorage),classUnlockChoice='',classUnlockPending=false,classProgressQueue=Promise.resolve();
let difficultyProgress=readDifficultyProgress(localStorage,classProgress.completed.length),difficultyQueue=Promise.resolve();
let metaProfile=readMetaProfile(localStorage),metaQueue=Promise.resolve(),metaBusy=false,lastMetaKey='';
const runSlotKind='demo';
let savedRun=null,savedRunHeader=null,runSlotLoaded=false,runSlotBusy=false,runSlotChecking=false,runSlotError='',discardRunConfirm=false;
let session=null;
let events=null,lobby=null,state=null,networkInfo=null,levelLoad=null;
const DEFAULT_CHAPTER=0; // Hollowwood. Active lobbies follow the host instead.
let selectedChapter=DEFAULT_CHAPTER,partyMode='solo',soloSelecting=false,readyPending=false;
let soloChoosing=false,openingChapters=false;
const choosingChapter=()=>soloChoosing||!!lobby?.choosingChapter;
const inSelection=()=>!!(lobby?.preparing&&!lobby.choosingChapter)||soloSelecting;
const isPreparing=()=>choosingChapter()||inSelection();
const canChooseChapter=()=>!lobby||lobby.choosingChapter&&lobby.id===lobby.host;
const chapterProfile=()=>lobby?.partyProgress??difficultyProgress;
const chapterIndex=packet=>packet?.chapter===2?1:0;
const chapterAvailable=index=>index===0||index===1;
const chapterOpen=index=>chapterUnlocked(chapterProfile(),index+1);
const chapterDifficulties=Array(5).fill('halflight');
let pending=false,lastInput='',inFlight=false,chargeHeld=false,cancelCharge=false,touchAim=false,stick={x:0,y:0},showedWin=false,wipeOverlay=false;
let mouse={x:innerWidth*.55,y:innerHeight*.48},lastFrame=performance.now(),inviteOrigin=null;
const combatTimeline=new CombatTimeline();
let lastHudAt=-Infinity,lastNote=0,sound=null,combat=null,muted=preference.muted===true||effectsVolume===0;
const keys=new Set(),presses=new Set(),attackHolds=new Set(),queuedLootTargets=new Map();
const actionLabels=Object.fromEntries(CONTROL_ACTIONS.map(([action,label])=>[action,label]));
let device='desktop',profile='desktop',capture=null,ignoreClickUntil=0,suppressPad=false;
const padReleaseGate=new Set(),continuousActions=new Set([...MOVE_ACTIONS,...AIM_ACTIONS]);
let minimapExpanded=false;
let padInput={},padStatus='',activePad=-1,padReady=false,gamepadAvailable=true,lastPadNavigation=0;
const lastPadTokens=new Map();
const invite=null;
let draftRoute='home';
const lastHeroKey='halflight-demo-last-confirmed-hero';
const rememberHero=id=>{try{if(id)localStorage.setItem(lastHeroKey,id);}catch{}};
const rememberedHero=()=>{try{const id=localStorage.getItem(lastHeroKey);return Object.hasOwn(CLASSES,id)&&classUnlocked(classProgress,id)?id:'';}catch{return '';}};
if(invite)roomCode.value=invite.slice(0,6).toUpperCase();
const savedName=validatePlayerName(preference.name);
meName.value=savedName.ok&&savedName.name.toLowerCase()!=='pilgrim'?savedName.name:'';
setScoreScene('menu');

function setPreference(){
  write(localStorage,'halflight-demo-preference',{classId:selectedClass,name:validatePlayerName(meName.value).name??'',muted,castOnPress,castModeExplicit,autoAttack,effectsVolume,previousEffectsVolume});
}
function setText(id,value){
  const element=$(id);
  if(element.textContent!==String(value??''))element.textContent=value??'';
}
function show(id,visible){const el=$(id);if(el.hidden!==!visible)el.hidden=!visible;}
const hudMotion=matchMedia('(prefers-reduced-motion: reduce)'),hudReduce=()=>hudMotion.matches;
const hudResource={gold:0,pending:0,banked:0};
function renderHUDResource(key,id,value,active){
 const element=$(id);hudResource[key]=value;setText(id,value.toLocaleString());
 const cell=element.closest('.resource-cell');if(cell)cell.dataset.counting=String(active);
 if($('inventory-shards'))setText('inventory-shards',hudResource.pending.toLocaleString()+' pending Lightshards');
 if($('menu-resource-summary'))setText('menu-resource-summary',hudResource.gold.toLocaleString()+' gold · '+hudResource.pending.toLocaleString()+' pending Lightshards');
}
const hudCounters=Object.fromEntries([['gold','party-gold'],['pending','lightshard-pending'],['banked','lightshard-hud']].map(([key,id])=>[key,createHUDCounter((value,active)=>renderHUDResource(key,id,value,active),hudReduce)]));
// Retain the illustrated catalogs while their owner, balance and
// unlock state are unchanged. Re-evaluate immediately after every purchase.
const catalogStamp=new WeakMap();
// A permanent purchase may rebuild the catalog twice (saved and no longer
// busy). Capture the view at each actual DOM mutation, not across the await,
// so scrolling away or changing tabs while a save is pending stays respected.
function preserveCardCatalog(root,mutate){
 if(!root.childElementCount||root.closest('[hidden]'))return mutate();
 const selector='.card-library-tile[data-card-id]',oldTiles=[...root.querySelectorAll(selector)];
 const active=document.activeElement,focused=active?.closest(selector);
 const role=active?.dataset?.catalogFocus??(active?.matches('.mobile-catalog-preview')?'preview':'buy');
 const focusedId=focused&&root.contains(focused)?focused.dataset.cardId:null;
 const page=document.scrollingElement;
 const scrolls=[];
 let top=0,bottom=innerHeight;
 for(let node=root;node;node=node.parentElement){
   if(node===page||node===document.documentElement||node===document.body)continue;
   if(!/auto|scroll/.test(getComputedStyle(node).overflowY))continue;
   if(node.clientHeight<=0)continue;
   scrolls.push({node,x:node.scrollLeft,y:node.scrollTop});
   const r=node.getBoundingClientRect();
   top=Math.max(top,r.top+node.clientTop);bottom=Math.min(bottom,r.top+node.clientTop+node.clientHeight);
 }
 if(page)scrolls.push({node:page,x:page.scrollLeft,y:page.scrollTop});
 const visible=tile=>{const r=tile?.getBoundingClientRect();return !!r&&r.bottom>top&&r.top<bottom&&r.height>0;};
 const visibleTiles=oldTiles.filter(visible);
 if(focusedId&&visible(focused)){const idx=visibleTiles.indexOf(focused);if(idx>=0)visibleTiles.splice(idx,1);visibleTiles.unshift(focused);}
 const anchors=visibleTiles.map(tile=>({id:tile.dataset.cardId,top:tile.getBoundingClientRect().top}));
 const result=mutate();
 // Match the mobile search filter before measuring the rebuilt catalogue.
 root.hfSyncMobileFilter?.();
 const fresh=[...root.querySelectorAll(selector)],byId=id=>fresh.find(tile=>tile.dataset.cardId===id);
 // A purchased card no longer has a buy button. Keep keyboard/D-pad focus on
 // the same tile (or its touch details button) instead of resetting to Cards.
 if(focusedId&&!active.isConnected&&(document.activeElement===document.body||!document.activeElement)){
   const original=byId(focusedId),tile=original?.getClientRects().length?original:anchors.map(a=>byId(a.id)).find(t=>t?.getClientRects().length);
   if(tile){
     const usable=el=>el&&!el.disabled&&el.getClientRects().length;
     const buy=tile.querySelector('[data-buy-card]'),preview=tile.querySelector('.mobile-catalog-preview');
     const target=(role==='preview'&&usable(preview)?preview:null)||(usable(buy)?buy:null)||(usable(preview)?preview:null);
     if(target)target.focus({preventScroll:true});
     else{
       tile.tabIndex=-1;tile.dataset.catalogFocus=role;
       tile.addEventListener('blur',()=>{delete tile.dataset.catalogFocus;tile.removeAttribute('tabindex');},{once:true});
       tile.focus({preventScroll:true});
     }
   }
 }
 // restore after forcing layout: replaceChildren() may temporarily shrink
 // the document; scroll anchoring/focus may otherwise jump to the header.
 for(const {node,x,y} of scrolls){
   if(node.scrollLeft!==x||node.scrollTop!==y)node.scrollTo({left:x,top:y,behavior:'instant'});
 }
 const anchor=anchors.find(a=>byId(a.id)?.getClientRects().length),restored=anchor&&byId(anchor.id);
 if(restored){
   let delta=restored.getBoundingClientRect().top-anchor.top;
   for(const {node} of scrolls){
     if(Math.abs(delta)<.25)break;
     if(node!==page&&!node.contains(restored))continue;
     const before=node.scrollTop;
     node.scrollTo({top:before+delta,left:node.scrollLeft,behavior:'instant'});
     delta-=node.scrollTop-before;
   }
 }
 return result;
}

function catalog(root,draw,profile,buy,busy){
 const key=JSON.stringify([profile,busy]);
 if(catalogStamp.get(root)===key&&root.childElementCount)return;
 if(root.id==='card-library')preserveCardCatalog(root,()=>draw(root,profile,buy,busy));
 else draw(root,profile,buy,busy);
 catalogStamp.set(root,key);
}
function refreshMetaUI(){
 setText('meta-front-balance',metaProfile.balance);
 setText('meta-balance',metaProfile.balance);
 setText('cards-balance',metaProfile.balance);
 hudCounters.banked.set(metaProfile.balance,performance.now(),{immediate:!state});
 if(!state)hudCounters.gold.set(0,performance.now(),{immediate:true});
 refreshPendingShards();
 $('meta-open').disabled=!!session||pending;$('cards-open').disabled=!!session||pending;$('save-open').disabled=!!session||pending;
 if(!$('meta-panel').hidden){
   const focused=document.activeElement?.dataset?.buyMeta;
   catalog($('meta-upgrade-list'),renderPermanentMenu,metaProfile,purchaseMeta,metaBusy);
   if(focused)$('meta-upgrade-list').querySelector('[data-buy-meta="'+focused+'"]:not([disabled])')?.focus({preventScroll:true});
 }
 if(!$('cards-panel').hidden){
   catalog($('card-library'),renderCardCatalog,metaProfile,purchaseAbilityCard,metaBusy);
 }
}
function transactMeta(change){
 const work=()=>updateMetaProfile(localStorage,navigator.locks,metaProfile,change).then(result=>{metaProfile=result.profile;refreshMetaUI();return result;});
 const next=metaQueue.then(work,work);metaQueue=next.catch(()=>{});return next;
}
function purchaseFeedback(result,kind,id){
 if(!showShardSpend(result,kind,id)||muted)return;
 unlockSound();
 const play=()=>{if(!muted)combat?.play({kind:'shardSpend',x:0,y:0,at:0},{x:0,y:0},0);};
 if(sound?.state==='suspended')sound.resume().then(play).catch(()=>{});else play();
}
async function purchaseMeta(id){
 if(metaBusy||session||pending||$('meta-panel').hidden)return;
 unlockSound();
 metaBusy=true;const result=await transactMeta(p=>buyPermanent(p,id));metaBusy=false;refreshMetaUI();
 purchaseFeedback(result,'boon',id);
 setText('meta-status',result.bought?'Upgrade purchased. Applies to your next expedition.'+(result.saved?'':' Progress cannot be saved in this browser.'):'Not enough Lightshards or already maxed.');
}
async function purchaseAbilityCard(id){
 if(metaBusy||session||pending||$('cards-panel').hidden)return;
 unlockSound();metaBusy=true;
 const result=await transactMeta(p=>buyAbilityUnlock(p,id));metaBusy=false;refreshMetaUI();
 purchaseFeedback(result,'card',id);
 preserveCardCatalog($('card-library'),()=>setText('cards-status',result.bought?'Card unlocked for all future expeditions.'+(result.saved?'':' Progress cannot be saved in this browser.'):'Not enough Lightshards or already unlocked.'));
}
function metaRewardText(packet,profile=metaProfile){
 const r=metaRewardSummary(profile,packet);
 return r.total+' Lightshards earned • '+r.progress+' expedition rewards + '+r.conversion+' from '+r.unused+' unused gold'+(r.bonus?' + '+r.bonus+' Radiance bonus':'');
}
function refreshPendingShards(immediate=false){hudCounters.pending.set(pendingMetaReward(metaProfile,state),performance.now(),{immediate:immediate||!state});}
function syncMetaRewards(packet,settle=false){
 if(!packet?.runId)return Promise.resolve(null);
 const r=rewardBreakdown(packet);
 // The current frame is escrow only. Save to the wallet on a confirmed altar
 // clear, or close the ledger without payout when an expedition is abandoned.
 if(!settle&&!r.completion)return Promise.resolve(null);
 const final=true,key=packet.runId+':'+(r.completion?'clear':'forfeit');
 if(lastMetaKey===key)return metaQueue;
 lastMetaKey=key;
 return transactMeta(p=>claimMetaReward(p,packet,final)).then(result=>{
   if(final&&state?.runId===packet.runId&&packet.completed){
     if(showedWin)updateExpeditionResults(packet,result.profile);
     show('meta-run-reward',true);setText('meta-run-reward',metaRewardText(packet,result.profile)+(result.saved?'':' • Not saved'));
   }
   return result;
 });
}
function transactClassProgress(change){
 // First-clear awards can finish after the expedition UI has closed. Keep the
 // committed profile update on the same queue that portable save actions await.
 const work=()=>updateClassProgress(localStorage,navigator.locks,classProgress,change).then(result=>{
   classProgress=result.profile;
   return result;
 });
 const next=classProgressQueue.then(work,work);classProgressQueue=next.catch(()=>{});return next;
}
const saveManager=createSaveManager({
 storage:localStorage,locks:navigator.locks,
 profile:()=>({metaProfile,classProgress,difficultyProgress}),
 allowed:()=>!session&&!state&&!pending&&!classUnlockPending&&!metaBusy,
 waitForProgress:async()=>{await Promise.all([metaQueue,difficultyQueue,classProgressQueue]);},
 onApplied:()=>{
   metaProfile=readMetaProfile(localStorage);classProgress=readClassProgress(localStorage);
   difficultyProgress=readDifficultyProgress(localStorage,classProgress.completed.length);
   if(selectedClass&&!classUnlocked(classProgress,selectedClass))selectCard('');
   closeClassUnlock(false);updateClassCards();
   selectChapter(chapterOpen(selectedChapter)?selectedChapter:DEFAULT_CHAPTER);
   updateSoloStart();refreshMetaUI();roomListKey='';browseRooms();
 }
});
let selectionCatalog='',selectionCatalogBusy=false,selectionCatalogScroll=0,selectionCatalogFocus=null;
function showSelectionCatalog(kind){selectionCatalog=kind;show('front-play',false);show('meta-panel',kind==='boons');show('cards-panel',kind==='cards');setText('meta-status','');setText('cards-status','');syncTitleFlow();refreshMetaUI();window.scrollTo({top:0,behavior:'instant'});$('draft-back').focus({preventScroll:true});}
async function openSelectionCatalog(kind){if(!inSelection()||state||pending||selectionCatalogBusy||readyPending||classChangePending||metaBusy)return;if(selectionCatalog){showSelectionCatalog(kind);return;}selectionCatalogBusy=true;selectionCatalogScroll=window.scrollY;selectionCatalogFocus=document.activeElement;try{await metaQueue;if(inSelection()&&!state)showSelectionCatalog(kind);}finally{selectionCatalogBusy=false;}}
async function closeSelectionCatalog(){if(!selectionCatalog||selectionCatalogBusy||metaBusy)return;selectionCatalogBusy=true;$('draft-back').disabled=true;try{await metaQueue;selectionCatalog='';show('front-play',true);show('meta-panel',false);show('cards-panel',false);syncTitleFlow();refreshMetaUI();window.scrollTo({top:selectionCatalogScroll,behavior:'instant'});selectionCatalogFocus?.focus({preventScroll:true});}finally{selectionCatalogBusy=false;$('draft-back').disabled=false;}}
for(const kind of ['boons','cards']){$('selection-'+kind).onclick=()=>void openSelectionCatalog(kind);$('selection-switch-'+kind).onclick=()=>{if(!selectionCatalogBusy&&!metaBusy)showSelectionCatalog(kind);};}
function syncTitleFlow(){const tab=!$('meta-panel').hidden?'boons':!$('cards-panel').hidden?'cards':!$('save-panel').hidden?'progress':null;const page=selectionCatalog?'selection-'+selectionCatalog:inSelection()?'characters':choosingChapter()?'chapters':tab||draftRoute;$('front').dataset.draftPage=page;show('draft-main-menu',page==='home');show('draft-upgrade-menu',page==='upgrades');show('draft-subnav',['saved','boons','cards','progress','selection-boons','selection-cards'].includes(page));show('draft-back',true);show('selection-catalog-switch',!!selectionCatalog);setText('draft-back',selectionCatalog?'← Return to characters':'← Back');for(const kind of ['boons','cards'])$('selection-switch-'+kind).setAttribute('aria-pressed',String(selectionCatalog===kind));setText('draft-breadcrumb',({saved:'Single Player · Saved expedition',boons:'Upgrades · Boons',cards:'Upgrades · Cards',progress:'Progress & Saves','selection-boons':'Character selection · Boons','selection-cards':'Character selection · Cards'})[page]||'');}
function goTitleFlow(route){if(pending||session||isPreparing())return;draftRoute=route;selectFrontTab('play');syncTitleFlow();window.scrollTo({top:0,behavior:'instant'});}
const frontTabNames=['play','boons','cards','progress'],frontTabIds=['front-play-tab','meta-open','cards-open','save-open'];
function selectFrontTab(tab,focus=false){
 const active=session||pending||isPreparing()||!frontTabNames.includes(tab)?'play':tab;
 show('front-play',active==='play');show('meta-panel',active==='boons');show('cards-panel',active==='cards');show('save-panel',active==='progress');if(active==='progress')saveManager.open();else saveManager.cancel();
 for(const [i,id] of frontTabIds.entries()){const selected=frontTabNames[i]===active,button=$(id);button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;}
 if(active==='boons'){setText('meta-status','');refreshMetaUI();}else if(active==='cards'){setText('cards-status','');refreshMetaUI();}
 syncTitleFlow();if(focus){const page=$('front').dataset.draftPage;$(page==='home'?'draft-single':page==='upgrades'?'draft-boons':'draft-back')?.focus({preventScroll:true});}
 window.scrollTo({top:0,behavior:'instant'});
}
for(const [i,id] of frontTabIds.entries()){
 $(id).onclick=()=>selectFrontTab(frontTabNames[i]);
 $(id).addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();const n=frontTabNames.length,next=e.key==='Home'?0:e.key==='End'?n-1:(i+(e.key==='ArrowLeft'?n-1:1))%n;selectFrontTab(frontTabNames[next],true);
 });
}
window.addEventListener('storage',e=>{if(e.key===META_PROFILE_KEY){metaProfile=readMetaProfile(localStorage);refreshMetaUI();if(!document.getElementById('save-panel').hidden)saveManager.refresh();}});
function setOnline(online){
  $('server-status').closest('.site-status').classList.toggle('online',online);
  setText('server-status',online?'Server online':'Server unavailable');
}
async function api(path,data){throw Error('Multiplayer is not included in this portfolio demo.');}
function getNetworkInfo(){
  if(!networkInfo)networkInfo=api('info').then(info=>{
    inviteOrigin=info.inviteOrigin??null;
    return info;
  }).catch(error=>{
    networkInfo=null;
    throw error;
  });
  return networkInfo;
}
function command(kind,extra={}){
  if((kind==='cycleAgain'||kind==='cycleQuit')&&(finale||state?.restorationRemaining>0))return Promise.reject(new Error('The temple light is still being restored.'));
  if(state?.runId&&!['start','setup','leave'].includes(kind))extra={runId:state.runId,...extra};
  if(events instanceof BrowserHostTransport)return events.command(kind,extra);
  return api('action',{code:session?.code,token:session?.token,kind,...extra});
}
function sessionText(message){
  if(lobby)setText('lobby-hint',message);
  else if(soloSelecting)setText('solo-hint',message);else frontError.textContent=message;
}
async function connect(){
  if(!session)return;
  events?.close();
  const selected=session;
  const info=await getNetworkInfo();
  if(selected!==session)return;
  if(info.browserHost){
    const engine=await import('./simulation.js?build=portfolio-demo-moonlit-133');
    if(selected!==session)return;
    events=new BrowserHostTransport({
      session:selected,request:api,engine,unrealLoadout:metaProfile.unlockedAbilityCards??[],unrealRanks:metaProfile.ranks,waitForLevel:true,onLevelStart:room=>beginLevelLoad(chapterIndex(room)),
      onLobby:drawLobby,onState:acceptRun,
      onGuestInput:(seq,input)=>view.noteGuestInput(seq,input),
      onStatus:message=>{
        if(state){
          if(message)setText('connection-lost',message);
          show('connection-lost',Boolean(message));
        }else if(message)sessionText(message);
      },
      onEnded:message=>{
        resetSession();
        frontError.textContent=message;
      },
    });
    events.connect();
    return;
  }
  const source=new EventSource('/api/events?'+new URLSearchParams({code:session.code,token:session.token}));
  events=source;
  let failures=0;
  source.onmessage=event=>{
    if(source!==events)return;
    failures=0;
    show('connection-lost',false);
    const packet=JSON.parse(event.data);
    if(packet.type==='lobby')drawLobby(packet);
    else acceptRun(packet);
  };
  source.onerror=()=>{
    if(source!==events)return;
    failures++;
    if(source.readyState===EventSource.CLOSED||failures>8){
      resetSession();
      frontError.textContent='Connection lost. Host or join a lobby to reconnect.';
    }else{
      show('connection-lost',!!state);
      if(!state)sessionText('Reconnecting to the lobby…');
    }
  };
}
const shrinePanel=createShrinePanel({command,stopInput});
let cycleSending=false,cycleQuitTimer=0,finale=null;
const restorationDialog=$('restoration');
function endRestoration(force=false){
  if(!finale)return false;
  if(!force&&((performance.now()-finale.start)/1000<TEMPLE_RESTORATION_SECONDS||state?.restorationRemaining>0))return false;
  const playing=finale;finale=null;
  playing.stop?.();
  if(restorationDialog.open)restorationDialog.close();
  if(!force){if(state?.completed)updateCycleVote(state);$('cycle-again')?.focus({preventScroll:true});}
  return true;
}
$('restoration-leave').onclick=requestLeave;
restorationDialog.addEventListener('cancel',event=>event.preventDefault());
restorationDialog.addEventListener('close',()=>{
  if(finale&&state?.runId===finale.runId&&!restorationDialog.open)restorationDialog.showModal();
});
function beginRestoration(packet){
  const canvas=$('restoration-scene'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  finale={draw:null,canvas,reduced,ctx:canvas.getContext('2d'),start:performance.now(),runId:packet.runId,failed:false};
  if(!restorationDialog.open)restorationDialog.showModal();
  show('save-run-exit',false);
  canvas.tabIndex=-1;canvas.focus({preventScroll:true});if(state?.completed)updateCycleVote(state);
  try{
    finale.draw=createRestoration(packet,drawHero);
    if(!muted&&sound?.state==='running'&&!document.hidden)finale.stop=combat?.restoration(packet.chapter);
    renderRestoration(finale.start);
  }catch(error){console.warn('Restoration unavailable',error);if(finale)finale.failed=true;}
}
function renderRestoration(now){
  const {start,canvas,ctx,draw,reduced,runId,failed}=finale;
  const t=(now-start)/1000;
  if(!state||state.runId!==runId){endRestoration(true);return;}
  if(t>=TEMPLE_RESTORATION_SECONDS){if(endRestoration())return;}
  if(failed||!ctx||!draw)return;
  try{
    const ratio=Math.min(1,1080/Math.max(innerWidth,innerHeight));
    const w=Math.max(1,Math.round(innerWidth*ratio)),h=Math.max(1,Math.round(innerHeight*ratio));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    draw(ctx,w,h,Math.min(TEMPLE_RESTORATION_SECONDS,t),reduced);
  }catch(error){console.warn('Restoration interrupted',error);if(finale)finale.failed=true;}
}
function resetSession({preserveRun=false}={}){
  shrinePanel.close();
  endRestoration(true);
  endLevelLoad();
  view.resetGuestMotion();
  combatTimeline.reset(combat,sound);
  clearTimeout(cycleQuitTimer);cycleQuitTimer=0;cycleSending=false;
  if(state&&!preserveRun)void syncMetaRewards(state,true);
  events?.close();
  events=null;session=null;lobby=null;state=null;soloSelecting=false;soloChoosing=false;readyPending=false;showedWin=false;wipeOverlay=false;lastNote=0;lastHudAt=-Infinity;
  write(sessionStorage,'halflight-demo-session-v5',null);
  if($('leave-confirm-dialog').open)$('leave-confirm-dialog').close();
  if(controls.open)controls.close();
  stopInput(true);
  toggleMinimap(false);
  for(const id of ['play','lobby-panel','connection-lost','outcome','pack','world-map','upgrade-panel','upgrade-open','campfire-vote'])show(id,false);
  campfireVoteId=null;campfireSending=false;
  clearUpgradeReveal();renderedUpgradeId=null;revealedUpgradeLevel=null;upgradeSending=false;
  show('front',true);
  selectionCatalog='';selectionCatalogBusy=false;draftRoute=preserveRun?'saved':'home';renderSelectionPage();requestedClass='';classChangePending=false;classUnlockChoice='';show('class-unlock-confirm',false);show('difficulty-clear-reward',false);selectCard('');
  setScoreScene('menu');
  setText('front-error','');selectFrontTab('play');selectChapter(DEFAULT_CHAPTER);refreshMetaUI();
}
async function leave(){
  if(runSlotBusy)return;
  if(state)await syncMetaRewards(state,true);
  try{if(session)await command('leave');}catch{}
  resetSession();
}
const visibilityButton=$('lobby-visibility');
visibilityButton.onclick=()=>{
  if(pending||lobby)return;
  const listed=visibilityButton.value!=='public';
  visibilityButton.value=listed?'public':'private';
  visibilityButton.setAttribute('aria-checked',String(listed));
  visibilityButton.title=listed?'Public · Listed in Public lobbies':'Private · Invite code only';
  setText('visibility-label',listed?'Public':'Private');
};
async function enter(kind,code){
  if(pending||kind==='host'&&!chapterOpen(selectedChapter))return;
  if(kind==='host'&&!difficultyUnlocked(difficultyProgress,selectedChapter+1,chapterDifficulties[selectedChapter])){frontError.textContent=difficultyRequirement(chapterDifficulties[selectedChapter]);return;}
  const checkedName=validatePlayerName(meName.value);
  if(!checkedName.ok){frontError.textContent=checkedName.error;meName.setAttribute('aria-invalid','true');meName.focus();return;}
  meName.removeAttribute('aria-invalid');meName.value=checkedName.name;
  pending=true;selectFrontTab('play');
  frontError.textContent='';
  $('host').disabled=true;$('join').disabled=true;visibilityButton.disabled=true;
  try{
    setPreference();
    await getNetworkInfo();
    await metaQueue;await difficultyQueue;metaProfile=readMetaProfile(localStorage);
    session=await api(kind,{name:meName.value,code,chapter:selectedChapter+1,public:$('lobby-visibility').value==='public',metaRanks:metaProfile.ranks,unlockedAbilityCards:metaProfile.unlockedAbilityCards,difficulty:chapterDifficulties[selectedChapter],difficultyProgress});refreshMetaUI();
    write(sessionStorage,'halflight-demo-session-v5',session);
    await connect();
  }catch(error){
    if(session){
      await command('leave').catch(()=>{});
      resetSession();
    }
    frontError.textContent=error.message;
  }finally{
    pending=false;$('host').disabled=!chapterOpen(selectedChapter);$('join').disabled=false;visibilityButton.disabled=false;refreshMetaUI();
  }
}

function updateOccupancy(badge,room){
  const count=room.playerCount??room.players.length,capacity=room.maxPlayers??6;
  const full=count>=capacity;
  const label=full?'Full':count+'/'+capacity;
  if(badge.textContent!==label){
    badge.textContent=label;
    badge.dataset.full=String(full);
    badge.title=count+' of '+capacity+' players'+(full?' · Full':'');
    badge.setAttribute('aria-label',badge.title);
  }
  return full;
}

let lobbyKey='';
function drawLobby(packet){
  if(state||!packet||lobby&&lobby.code===packet.code&&packet.revision<lobby.revision)return;
  const previous=lobby;
  lobby=packet;
  const changed=!previous||previous.preparing!==packet.preparing||previous.choosingChapter!==packet.choosingChapter||previous.chapter!==packet.chapter||previous.difficulty!==packet.difficulty;
  if(changed){
    if(classUnlockChoice)closeClassUnlock(false);
    lobbyKey='';
    const index=chapterIndex(packet);
    chapterDifficulties[index]=normalizeDifficulty(packet.difficulty);
    selectChapter(index);
  }else if(packet.choosingChapter&&JSON.stringify(previous.partyProgress)!==JSON.stringify(packet.partyProgress)){
    selectChapter(chapterOpen(selectedChapter)?selectedChapter:0);
  }
  renderSelectionPage(changed);
  setScoreScene('menu');
  setText('lobby-heading',packet.preparing?'Your lobby':'Gather your party');
  setText('lobby-code',packet.code);
  updateOccupancy($('lobby-size'),packet);
  const roomText=packet.public?'Public lobby':'Private lobby';
  setText('lobby-visibility-status',packet.choosingChapter?roomText:TEMPLES[chapterIndex(packet)].land+' · '+roomText+' · '+difficultyFor(packet.difficulty).name);
  const host=packet.host===packet.id;
  const me=packet.players.find(p=>p.id===packet.id);
  if(!me)return;
  const choosing=packet.players.some(p=>!Object.hasOwn(CLASSES,p.classId));
  const waiting=packet.players.some(p=>!p.ready);
  const button=$('lobby-action');
  let status=!me.classId?'Choose an available class to continue.':host?(choosing?'Waiting for everyone to choose a class.':waiting?'Waiting for every player to ready up.':packet.players.length===1?'Start solo or share the invite to play co-op.':'Your party is ready.'):me.ready?'Ready. Waiting for the host.':'Choose a class and ready up.';
  if(host&&events instanceof BrowserHostTransport)status+=' Keep this browser tab open while hosting.';
  button.textContent=!packet.preparing?(host?'Prepare Expedition':'Waiting for host'):host?'Embark':me.ready?'Unready':'Ready up';
  const ownClassLocked=!!me.classId&&!classUnlocked(classProgress,me.classId);
  if(ownClassLocked)status='Choose an unlocked class, or spend a token to unlock your current class.';
  if(!packet.preparing)status=host?'Invite your party, then prepare the expedition.':'Waiting for the host to prepare the expedition.';
  if(packet.choosingChapter)status=host?'Choose a chapter and difficulty unlocked by everyone.':'The host is choosing a chapter and difficulty.';
  show('lobby-action',!packet.choosingChapter);
  button.disabled=classChangePending||packet.choosingChapter||(!packet.preparing?(!host||readyPending):readyPending||!me.classId||ownClassLocked||host&&(choosing||waiting));
  show('host-ready',host&&packet.preparing&&!packet.choosingChapter);$('host-ready').disabled=classChangePending||readyPending||!me.classId||ownClassLocked;$('host-ready').textContent=me.ready?'Unready':'Ready up';
  const compatibility=events instanceof BrowserHostTransport?events.compatibility():'';
  if(compatibility){
    status=compatibility;
    if(!host||packet.preparing)button.disabled=true;
  }
  const key=JSON.stringify(packet.players)+packet.host+packet.preparing+packet.choosingChapter+compatibility+requestedClass;
  if(requestedClass&&inSelection())status='Selecting '+CLASSES[requestedClass].name+'…';
  if(key===lobbyKey)return;
  lobbyKey=key;
  setText('lobby-hint',status);
  $('members').replaceChildren(...packet.players.map(p=>{
    const row=create('div','member');
    row.style.setProperty('--class-color',CLASSES[p.classId]?.color??'#8a9690');
    row.append(create('i'),create('strong',null,safeDisplayName(p.name)),create('span',null,!packet.preparing||packet.choosingChapter?'':CLASSES[p.classId]?.name??'Choosing class'),create('span',null,!packet.preparing||packet.choosingChapter?(p.id===packet.host?'Host':'Joined'):(p.id===packet.host?'Host · ':'')+(p.ready?'Ready':'Not ready')));
    return row;
  }));
  selectCard(me.classId);
  if(requestedClass&&inSelection())previewClass(requestedClass);
}
function selectCard(id){
  setText('class-heading',inSelection()?'Choose your class':'Available classes');
  selectedClass=id;if(id&&inSelection()&&classUnlocked(classProgress,id))rememberHero(id);
  updateClassCards();updateSoloStart();previewClass(id||Object.keys(CLASSES)[0]);
}
const showMoves=rosterLoops($('class-details'),drawHero,art.drawPreviewEnemy);
const briefMoves={
 warden:{attack:'Sweep your greatsword through foes ahead of you.'},
 shade:{attack:'Slash nearby foes with both daggers.'},
 berserker:{attack:'Chop through enemies in front of you with Redfang.'},
 arbalist:{attack:'Fire a fast crossbow bolt at a distant enemy.'},
 hexer:{attack:'Hurl an ember. Nearby foes take 40% splash damage.'},
 reaper:{attack:'Sweep your scythe through foes in a wide arc.'},
 druid:{attack:'Fire a thorn from your staff. Beast form replaces it with claws.'},
 frostweaver:{attack:'Launch a shard of frost at a distant foe.'},
 ranger:{attack:'Loose a single arrow at a distant foe.',ultimate:'Draw for 0.42s, then pierce every foe in a line. Multishot and Ricochet apply.'},
 keeper:{attack:'Swing your bell mace through nearby foes.',skill:'Heal an injured ally and nearby allies. Auto-targets if needed.',ultimate:'Blast foes, heal allies and revive fallen allies at 70% HP.'},
 druid:{dodgeAbility:'Root nearby foes for 1s. In Beast form, claw and slow them.'},
 gunslinger:{ultimate:'Launch a missile that explodes in a wide area at your aim.'},
 prism:{classPassive:'Every third basic spell combines lightning, fire and slowing ice.'},
 spellbow:{skill:'Mark the ground to root enemies and rain spectral arrows.'},
 bard:{classPassive:'Your skill and ultimate cut nearby allies’ and your dodge cooldown by 0.8s.'}
};
function updateMoveHints(){
 for(const node of $('class-details').querySelectorAll('[data-trigger]')){
  const key=node.dataset.trigger;
  const touch=matchMedia('(pointer: coarse)').matches&&device!=='pad';
  node.textContent=touch?'Touch':controlLabel(firstBind(key),true);
  if(key==='skill'||key==='ultimate')node.nextElementSibling.textContent=(castOnPress?'Press':'Release')+' · '+node.dataset.cooldown+'s cooldown';
 }
}
function previewClass(id){
  const role=CLASSES[id],details=$('class-details');
  if(!role)return;
  details.style.setProperty('--role-color',role.color);
  $('role-label').style.setProperty('--role-color',role.color);setText('role-label',role.role);
  const owner=lobby?.players.find(p=>p.classId===id&&p.id!==lobby.id);
  const status=owner?'Taken by '+safeDisplayName(owner.name):!classUnlocked(classProgress,id)?'Locked class':selectedClass===id&&inSelection()?'Selected':'Unlocked';
  if(!inSelection())return;
  if(details.dataset.classId===id&&details.dataset.status===status)return;
  const heading=create('div','class-preview-heading'),title=create('strong',null,role.name),info=create('span','class-preview-info',role.health+' HP · '+status);
  const weapon=weaponFor({classId:id});
  heading.append(title,create('span','move-role',role.role),info);
  const abilities=create('div','class-preview-abilities');
  const labels={attack:'Basic attack',charge:'Charge',skill:'Class skill',ultimate:'Ultimate',aftershock:'Passive',roll:'Mobility',dodgeAbility:'Class dodge',classPassive:'Class passive'};
  const rows=abilityRows({classId:id},weapon,castOnPress);
  for(const key of ['attack','charge','roll','skill','dodgeAbility','ultimate','aftershock','classPassive']){
    const row=rows.find(a=>a[0]===key);if(!row)continue;
    const item=create('article','class-preview-ability');item.dataset.ability=key;
    const copy=create('div','move-copy');
    const label=create('div','class-preview-type',labels[key]);
    label.append(create('span','move-level','Lv '+(unlockAt[key]??1)));
    const name=create('h3',null,row[2]);
    const text=key==='roll'?'Roll in your movement direction. Evade hits for 0.38s.':
     key==='aftershock'?'Dodging leaves a rune that bursts after 0.55s, damaging and slowing foes.':
     briefMoves[id]?.[key]??row[4];
    const tags=classTypeLabel(id,key,weapon,false);
    const labeled=tags&&!text.startsWith(tags)?tags+' | '+text:text;
    copy.append(label,name,create('p',null,labeled));
    const hint={attack:'Tap to strike',charge:'Hold '+weapon.chargeTime+'s, release',roll:'1.12s cooldown',dodgeAbility:'On dodge',skill:role.cooldown+'s cooldown',ultimate:'25s cooldown'}[key];
    if(hint){
      const trigger=create('kbd');trigger.dataset.trigger=key==='dodgeAbility'?'roll':key;
      if(key==='skill'||key==='ultimate')trigger.dataset.cooldown=key==='skill'?role.cooldown:25;
      const actions=create('div','move-input');actions.append(trigger,create('span',null,hint));copy.append(actions);
    }else item.classList.add('move-passive');
    item.append(abilityImage(id,key),copy);abilities.append(item);
  }
  details.replaceChildren(heading,abilities);
  details.dataset.classId=id;details.dataset.status=status;
  updateMoveHints();showMoves(id);
  for(const card of $('class-picks').children)card.dataset.viewed=String(card.dataset.classId===id);
}
function refreshClassProgressUI(){
  const tokens=tokenBalance(classProgress);
  setText('class-unlock-tokens',tokens+' unlock '+(tokens===1?'token':'tokens'));
  $('class-unlock-tokens').dataset.available=String(tokens>0);
  const allUnlocked=Object.keys(CLASSES).every(id=>classUnlocked(classProgress,id));
  setText('class-unlock-hint','Five original heroes are available in this demo.');
  if(classUnlockChoice&&(!tokens||classUnlocked(classProgress,classUnlockChoice)))closeClassUnlock(false);
}
function closeClassUnlock(restoreFocus=true){
  const id=classUnlockChoice;classUnlockChoice='';show('class-unlock-confirm',false);
  if(restoreFocus){const card=$('class-picks').querySelector('[data-class-id="'+id+'"]');if(card&&!card.disabled)card.focus({preventScroll:true});else $('class-picks').querySelector('button:not([disabled])')?.focus({preventScroll:true});}
}
function proposeClassUnlock(id){
  if(classUnlocked(classProgress,id)||tokenBalance(classProgress)<1||classUnlockPending)return;
  classUnlockChoice=id;setText('class-unlock-question','Spend 1 token to permanently unlock '+CLASSES[id].name+' on this browser?');
  show('class-unlock-confirm',true);$('confirm-class-unlock').focus({preventScroll:true});
}
$('cancel-class-unlock').onclick=()=>closeClassUnlock();
$('confirm-class-unlock').onclick=async()=>{
  const id=classUnlockChoice;
  if(!id||classUnlockPending)return;
  classUnlockPending=true;$('confirm-class-unlock').disabled=true;
  try{
    const result=await transactClassProgress(p=>spendClassToken(p,id));
    closeClassUnlock(false);
    setText('class-progression-status',result.spent?CLASSES[id].name+' unlocked!'+(result.saved?'':' Progress cannot be saved in this browser.'):'That unlock is no longer available.');
    if(lobby){lobbyKey='';drawLobby(lobby);}else updateClassCards();
    const card=$('class-picks').querySelector('[data-class-id="'+id+'"]');if(card&&!card.disabled)card.focus({preventScroll:true});else if(lobby)$('lobby-action').focus({preventScroll:true});else $('host').focus({preventScroll:true});
  }finally{classUnlockPending=false;$('confirm-class-unlock').disabled=false;}
};
window.addEventListener('storage',event=>{
  if(event.key===DIFFICULTY_PROGRESS_KEY){difficultyProgress=readDifficultyProgress(localStorage,classProgress.completed.length);selectChapter(selectedChapter);roomListKey='';if(!session)browseRooms();return;}
  if(event.key!==CLASS_PROGRESS_KEY)return;
  classProgress=readClassProgress(localStorage);
  if(lobby){lobbyKey='';drawLobby(lobby);}else updateClassCards();
});
function updateClassCards(){
  refreshClassProgressUI();
  const chapter=selectedChapter+1,clears=chapterClassClears(classProgress,chapter);
  for(const card of $('class-picks').children){
    const id=card.dataset.classId;
    const owner=lobby?.players.find(p=>p.classId===id&&p.id!==lobby.id);
    const locked=!classUnlocked(classProgress,id),tokens=tokenBalance(classProgress);
    const cleared=clears.includes(id);
    card.dataset.cleared=String(cleared);
    card.dataset.taken=String(!!owner);card.dataset.preview=String(!inSelection());card.dataset.locked=String(locked);
    card.disabled=readyPending||!inSelection();
    card.setAttribute('aria-busy',String(id===requestedClass));
    card.dataset.unlockable=String(inSelection()&&locked&&tokens>0&&!owner);
    card.dataset.selectable=String(!locked&&!owner&&inSelection());
    card.setAttribute('aria-pressed',String(inSelection()&&id===selectedClass&&!locked));
    card.title=owner?'Taken by '+safeDisplayName(owner.name):CLASSES[id].name+' · '+CLASSES[id].role+' · '+CLASSES[id].weapon;
    const history=REWARD_CHAPTERS.filter(n=>chapterClassClears(classProgress,n).includes(id)).map(n=>TEMPLES[n-1].land);
    if(history.length)card.title+=' · Cleared '+history.join(', ');
    card.setAttribute('aria-label',CLASSES[id].name+(locked?', locked'+(tokens>0?', unlock for 1 token':''):', unlocked')+(owner?', taken':'')+(cleared?', cleared '+TEMPLES[selectedChapter].land:''));
    if(locked)card.title=CLASSES[id].name+(tokens?' • unlock for 1 token':' • earn an unlock token first')+(owner?' • taken by '+safeDisplayName(owner.name):'');
    const badge=card.querySelector('.class-taken');if(badge)badge.hidden=!owner;
    const lock=card.querySelector('.class-lock');if(lock){lock.hidden=!locked;lock.textContent=tokens&&inSelection()?'Unlock · 1':'Locked';}
  }
}
const roman=['I','II','III','IV','V'];
const chapterDescriptions=['Cross the haunted forest and rekindle the Everthorn Brazier.','Restore the lighthouses and defeat the Brine Widow.'];
const cards=TEMPLES.map((temple,index)=>{
  const locked=!chapterAvailable(index),card=create('button','campaign-card');card.type='button';card.dataset.available=String(!locked);card.dataset.chapter=String(index+1);
  card.setAttribute('aria-label','Chapter '+roman[index]+': '+temple.land+', '+temple.name+'. '+chapterDescriptions[index]+(locked?', Coming Soon':', Available'));
  card.setAttribute('aria-pressed',String(index===selectedChapter));
  const art=create('div','campaign-art'),label=create('span','campaign-number','CHAPTER '+roman[index]);
  {const scene=create('img');scene.src='./ue-emblem-chapter-'+(index+1)+'.webp';scene.alt='';scene.setAttribute('aria-hidden','true');scene.style.imageRendering='auto';art.append(scene);}
  const badge=create('span','campaign-locked');badge.setAttribute('aria-hidden','true');badge.hidden=!locked;
  const copy=create('div','campaign-copy');copy.append(label,create('strong',null,temple.land),create('span','campaign-temple',temple.name));
  card.append(art,copy,badge,create('small','campaign-available',locked?'Coming soon':'Available now'));
  card.onclick=()=>{if(canChooseChapter()&&!pending&&(!readyPending||openingChapters))selectChapter(index);};
  return card;
});
$('campaign-levels').replaceChildren(...cards);
function skullIcon(mode){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 48 48');svg.setAttribute('aria-hidden','true');svg.classList.add('difficulty-skull');
 const shape='<path fill="currentColor" d="M9 21C9 10 15 5 24 5s15 5 15 16c0 7-3 10-8 12v9H17v-9c-5-2-8-5-8-12Z"/><path fill="#101817" d="M13 22c0-6 10-6 10 0s-10 6-10 0Zm12 0c0-6 10-6 10 0s-10 6-10 0ZM24 27l-3 5h6Z"/><path stroke="#101817" stroke-width="1.5" d="M21 35v7m6-7v7"/>';
 const crack='<path fill="none" stroke="#101817" stroke-width="2" d="m25 5-4 9 7 5-4 5m13 5-5 4 2 4"/>';
 const horns='<path fill="currentColor" d="M12 17 2 3 4 20 13 25ZM36 17 46 3 44 20 35 25Z"/><path fill="#101817" d="m12 18 4 1 6 4-8 2Zm24 0-4 1-6 4 8 2Z"/>';
 svg.innerHTML=(mode==='horned'?horns:'')+shape+(mode==='cracked'||mode==='horned'?crack:'')+(mode==='horned'?'<path stroke="#dc283c" stroke-width="2.5" d="m15 21 6 2m12-2-6 2"/>':'');
 return svg;
}
function difficultyDescription(mode){
 const value=n=>n===1?'100%':'+'+Math.round((n-1)*100)+'%';
 return mode.name+' · '+mode.label+' · '+value(mode.health)+' enemy health · '+value(mode.damage)+' enemy damage · '+value(mode.reward)+' XP, gold & Lightshard gains';
}
function renderDifficulty(){
 const box=$('difficulty-picks');if(!box)return;
 const profile=chapterProfile();
 if(canChooseChapter()&&!difficultyUnlocked(profile,selectedChapter+1,chapterDifficulties[selectedChapter]))chapterDifficulties[selectedChapter]='halflight';
 const current=canChooseChapter()?chapterDifficulties[selectedChapter]:normalizeDifficulty(lobby.difficulty),mode=difficultyFor(current);
 setText('difficulty-summary',difficultyDescription(mode));
 if(!box.children.length)for(const [id,d] of Object.entries(DIFFICULTIES)){
  const b=create('button','difficulty-card');b.type='button';b.dataset.difficulty=id;b.style.setProperty('--difficulty-color',d.color);
  const label=create('span');label.append(create('strong',null,d.name),create('small',null,d.label));b.append(skullIcon(d.skull),label);
  b.onclick=()=>{if(!canChooseChapter()||readyPending&&!openingChapters||!difficultyUnlocked(chapterProfile(),selectedChapter+1,id))return;chapterDifficulties[selectedChapter]=id;renderDifficulty();refreshChapterChoice();};box.append(b);
 }
 for(const b of box.children){const id=b.dataset.difficulty,locked=!difficultyUnlocked(profile,selectedChapter+1,id),cleared=difficultyCleared(profile,selectedChapter+1,id);b.setAttribute('aria-pressed',String(id===current));b.disabled=!canChooseChapter()||locked;b.dataset.locked=String(locked);b.title=difficultyDescription(difficultyFor(id))+(locked?' · '+difficultyRequirement(id):cleared?' · Cleared on this chapter':'');b.setAttribute('aria-label',b.title);b.querySelector('small').textContent=locked?'🔒 '+(id==='eclipsed'?'Clear Halflight':'Clear Eclipsed'):difficultyFor(id).label+(cleared?' · Cleared':'');}
}
const playTitleScene=titleScenes(document.querySelector('#front .hero'));
const chapterThemes=['green','blue'];
function refreshChapterCards(){
  cards.forEach((card,i)=>{
    const locked=!chapterOpen(i),future=!chapterAvailable(i),badge=card.querySelector('.campaign-locked'),status=card.querySelector('.campaign-available');
    card.dataset.available=String(!locked);card.dataset.progressLocked=String(locked&&!future);
    badge.hidden=!locked;badge.title=locked?chapterRequirement(i+1):'';
    status.textContent=future?'Coming soon':locked&&lobby?.choosingChapter&&chapterUnlocked(difficultyProgress,i+1)?'Party locked':locked?(i===2?'Clear Drowned Coast first':'Clear Hollowwood first'):'Available now';
    card.setAttribute('aria-label','Chapter '+roman[i]+': '+TEMPLES[i].land+', '+TEMPLES[i].name+'. '+chapterDescriptions[i]+(locked?', '+chapterRequirement(i+1):', Available'));
  });
}
function selectChapter(index){
  if(!Number.isInteger(index)||index<0||index>=cards.length)return;
  selectedChapter=index;
  updateClassCards();
  refreshChapterCards();renderDifficulty();
  document.documentElement.dataset.chapterTheme=chapterThemes[index];
  playTitleScene(index);
  cards.forEach((card,i)=>{
    card.setAttribute('aria-pressed',String(i===index));card.disabled=!canChooseChapter()||choosingChapter()&&!chapterOpen(i);
  });
  refreshChapterChoice();
  const playable=chapterOpen(index);
  const coast=index===1;
  document.title='Halflight — '+(chapterAvailable(index)?TEMPLES[index].land:'First Light Campaign');
  setText('hero-chapter','Chapter '+roman[index]);
  setText('hero-land',TEMPLES[index].land);
  setText('hero-landmark',TEMPLES[index].name);
  setText('hero-intro',index===2?'The Furnace Saint feeds his fires with the fallen. Quench the mountain kilns to forge a path across the lava to the Temple of Ash.':coast?'The lighthouses have gone dark. From the Temple of Salt, the Brine Widow calls the drowned ashore.':index===0?'Morcant’s roots have swallowed the temple. Break the ward-seals in Hollowwood and Underroot Cave to restore its light.':'Five ancient temples have fallen to darkness. Gather your party, brave cursed lands, and restore the light through the forgotten rites.');
  setText('host-chapter',playable?'Chapter '+roman[index]+' · '+TEMPLES[index].land:'');
  $('host').disabled=pending||!playable;updateSoloStart();
  $('chapter-host-hint').hidden=playable;setText('chapter-host-hint',chapterRequirement(index+1));
  $('host').title=playable?'Host '+TEMPLES[index].land:chapterRequirement(index+1);
}
selectChapter(DEFAULT_CHAPTER);
for(const [id,role] of Object.entries(CLASSES)){
  const button=create('button','class-card');
  button.type='button';
  button.dataset.classId=id;
  button.style.setProperty('--hero-color',role.color);
  button.title=role.name+' · '+role.role+' · '+role.weapon;
  const portrait=create('canvas');
  portrait.width=144;portrait.height=124;portrait.getContext('2d').scale(2,2);
  const context=portrait.getContext('2d');
  const drawPortrait=()=>{
    context.clearRect(0,0,portrait.width,portrait.height);
    context.imageSmoothingEnabled=false;
    const pose=['warden','ranger','hexer','shade','keeper'].includes(id)?{}:{classId:id,weaponId:weaponFor({classId:id}).id,runTime:0};
    drawHero(context,34,58,id,pose);
  };
  drawPortrait();
  art.artReady?.then(drawPortrait);
  const taken=create('small','class-taken','Taken');taken.hidden=true;
  const locked=create('small','class-lock','Locked');locked.hidden=true;
  const crest=create('i','roster-crest');
  crest.setAttribute('aria-hidden','true');
  crest.innerHTML=`<svg viewBox="0 0 18 20" shape-rendering="crispEdges">
    <g class="ready-crest"><path fill="#372d1b" stroke="#d5ad65" d="M9 1l7 9-7 9-7-9Z"/><path fill="#ffe49b" d="M9 5l3 5-3 5-3-5Z"/></g>
    <g class="clear-crest"><path fill="#09261c" stroke="#a3d88d" d="M1 1h16v11l-8 7-8-7Z"/><path fill="#175735" d="M3 3h12v8l-6 5-6-5Z"/><path fill="none" stroke="#75ff9c" stroke-width="2.5" d="m4 9 3 3 7-8"/></g>
    <g class="locked-crest"><path stroke="#101416" stroke-width="5" fill="none" d="M5 10V5l2-2h4l2 2v5"/><path stroke="#afb5b8" stroke-width="2" fill="none" d="M5 10V5l2-2h4l2 2v5"/><path fill="#777f86" stroke="#0a1014" d="M2 8h14v10H2z"/><path fill="#c5c8c5" d="M3 9h12v2H3z"/><path fill="#13202b" d="M8 11h2v5H8z"/></g>
  </svg>`;
  const mark=create('i','hf-selected-mark','✓');mark.setAttribute('aria-hidden','true');button.append(portrait,create('span',null,role.name),taken,locked,crest,mark);
  button.addEventListener('focus',()=>previewClass(id));
  button.addEventListener('pointerenter',()=>{if(inSelection()&&device!=='pad')previewClass(id);});
  button.addEventListener('click',async()=>{
    if(button.disabled||!inSelection())return;
    previewClass(id);
    if(button.dataset.taken==='true'){sessionText('That class has already been chosen.');return;}
    if(!classUnlocked(classProgress,id)){if(button.dataset.unlockable==='true')proposeClassUnlock(id);return;}
    if(!lobby){if(soloSelecting&&!session){selectCard(id);setPreference();}return;}
    // Preview immediately. Serialize changes so a delayed host reply
    // cannot undo a newer click or ready the wrong class.
    requestedClass=id;
    const room=session;
    if(classChangePending){drawLobby(lobby);return;}
    classChangePending=true;
    let message='';
    try{
      while(requestedClass&&lobby&&inSelection()&&session===room&&!state){
        const choice=requestedClass;
        drawLobby(lobby);
        try{
          const result=await command('setup',{classId:choice,ready:false});
          if(session!==room||!lobby||state)return;
          if(result.lobby)drawLobby(result.lobby);
          message='';setPreference();
        }catch(error){message=error.message;}
        if(choice===requestedClass)break;
      }
    }finally{
      if(session===room){
        classChangePending=false;requestedClass='';
        if(lobby&&!state){drawLobby(lobby);if(message)sessionText(message);}
        updateClassCards();
      }
    }
  });
  $('class-picks').append(button);
}
selectCard(selectedClass);
function updateSoloStart(){
  const b=$('solo-start'),entry=$('solo-continue');if(!b)return;
  const unlocked=classUnlocked(classProgress,selectedClass),playable=chapterOpen(selectedChapter);
  const allowed=runSlotLoaded&&!savedRun&&!runSlotBusy&&!pending&&!session&&playable&&difficultyUnlocked(difficultyProgress,selectedChapter+1,chapterDifficulties[selectedChapter]);
  b.disabled=!allowed||!soloSelecting||!unlocked;entry.disabled=!allowed;  show("resume-expedition",!!savedRunHeader);show("discard-expedition",!!savedRun);show("expedition-slot-status",!!savedRun||!!runSlotError);$("resume-expedition").disabled=!!session||pending||runSlotBusy||!runSlotLoaded;$("discard-expedition").disabled=!!session||pending||runSlotBusy||!runSlotLoaded;
  setText('solo-entry-hint',playable?'Enter '+TEMPLES[selectedChapter].land+' on '+difficultyFor(chapterDifficulties[selectedChapter]).name+'.':chapterRequirement(selectedChapter+1));
  setText('solo-selection-class',unlocked?'Selected: '+CLASSES[selectedClass].name:'Choose an available class.');
  setText('solo-hint',!playable?chapterRequirement(selectedChapter+1):!unlocked?'Choose a class to begin.':'Enter '+TEMPLES[selectedChapter].land+' as '+CLASSES[selectedClass].name+'.');
}
function selectPartyMode(mode,focus=false){
  if(mode!=='solo'||pending||isPreparing())return;
  const wasSolo=partyMode==='solo';partyMode=mode;
  show('party-name-fields',mode!=='solo');show('public-lobbies-panel',false);
  if(wasSolo&&mode!=='solo'&&!lobby)selectCard('');else selectCard(selectedClass);
  for(const item of ['solo','host','join']){
    const tab=$(item+'-tab');tab.setAttribute('aria-selected',String(mode===item));
    show(item+'-options',mode===item);
  }
  updateSoloStart();if(mode==='solo'&&!runSlotLoaded)void refreshRunSlot();if(focus)$(mode+'-tab').focus({preventScroll:true});
  meName.removeAttribute('aria-invalid');frontError.textContent='';
}
const partyModes=['solo'];
for(const mode of partyModes){
 const tab=$(mode+'-tab');tab.onclick=()=>selectPartyMode(mode);
 tab.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();selectPartyMode(e.key==='Home'?'solo':e.key==='End'?'join':partyModes[(partyModes.indexOf(mode)+(e.key==='ArrowLeft'?2:1))%3],true);}});
}
selectPartyMode('solo');
$('draft-single').onclick=()=>{if(pending||session||isPreparing())return;draftRoute='home';selectFrontTab('play');selectPartyMode('solo');selectChapter(DEFAULT_CHAPTER);if(savedRun||!runSlotLoaded||runSlotBusy){goTitleFlow('saved');$('draft-back').focus({preventScroll:true});return;}$('solo-continue').click();};
$('draft-upgrades').onclick=()=>{goTitleFlow('upgrades');$('draft-boons').focus({preventScroll:true});};$('draft-progress').onclick=()=>{draftRoute='home';selectFrontTab('progress');$('draft-back').focus({preventScroll:true});};
$('draft-boons').onclick=()=>{draftRoute='upgrades';selectFrontTab('boons');$('draft-back').focus({preventScroll:true});};$('draft-cards').onclick=()=>{draftRoute='upgrades';selectFrontTab('cards');$('draft-back').focus({preventScroll:true});};$('draft-upgrade-back').onclick=()=>goTitleFlow('home');
$('draft-back').onclick=()=>{if(selectionCatalog){void closeSelectionCatalog();return;}const page=$('front').dataset.draftPage;goTitleFlow(page==='boons'||page==='cards'?'upgrades':'home');};
$('draft-settings').onclick=()=>openHelp();$('draft-exit').onclick=()=>{$('draft-exit-status').textContent='';$('draft-exit-dialog').showModal();};$('draft-exit-stay').onclick=()=>$('draft-exit-dialog').close();$('draft-exit-close').onclick=()=>{setText('draft-exit-status','If this tab cannot close automatically, close it in your browser.');window.close();};syncTitleFlow();
meName.addEventListener('input',()=>{meName.removeAttribute('aria-invalid');frontError.textContent='';});
meName.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();enter(partyMode,roomCode.value);}});
async function startSolo(event){
 if(!runSlotLoaded||savedRun||runSlotBusy||pending||session||!soloSelecting||partyMode!=='solo'||!chapterOpen(selectedChapter)||!classUnlocked(classProgress,selectedClass)||!difficultyUnlocked(difficultyProgress,selectedChapter+1,chapterDifficulties[selectedChapter]))return;
 pending=true;updateSoloStart();frontError.textContent='';unlockSound();mobileFullscreen.enter(event);
 try{const load=beginLevelLoad(selectedChapter);await load.painted;
 await metaQueue;await difficultyQueue;if(levelLoad!==load)return;
 metaProfile=readMetaProfile(localStorage);const engine=await import('./simulation.js?build=portfolio-demo-moonlit-133');session={id:crypto.randomUUID(),solo:true};events=new BrowserHostTransport({session,engine,waitForLevel:true,request:()=>Promise.reject(new Error('Solo is local.')),onState:acceptRun,onStatus:()=>{},onLobby:()=>{},onEnded:()=>resetSession()});events.startSolo({classId:selectedClass,chapter:selectedChapter+1,difficulty:chapterDifficulties[selectedChapter],metaRanks:metaProfile.ranks,unlockedAbilityCards:metaProfile.unlockedAbilityCards,difficultyProgress});}
 catch(error){resetSession();frontError.textContent='Could not start solo: '+error.message;}
 finally{pending=false;updateSoloStart();refreshMetaUI();}
}
$('solo-start').onclick=startSolo;
function displaySavedRun(){
  show('expedition-slot-status',!!savedRun||!!runSlotError);
  if(savedRunHeader){const {run,ownerId}=savedRunHeader,p=run.players.get(ownerId);setText('expedition-slot-status',TEMPLES[run.chapter-1].land+' • '+CLASSES[p.classId].name+' • Lv '+p.level);}
  else if(savedRun)setText('expedition-slot-status','Saved expedition is incompatible or damaged. Discard to start a new one.');
  else if(runSlotError)setText('expedition-slot-status',runSlotError+' Select Solo again to retry.');
  setText('discard-expedition',discardRunConfirm?'Confirm discard (cannot undo)':'Discard saved expedition');
  updateSoloStart();
}
async function refreshRunSlot(){
  if(runSlotChecking||runSlotBusy)return;runSlotChecking=true;runSlotLoaded=false;runSlotError='';
  try{savedRun=await readRunSlot(runSlotKind);savedRunHeader=null;if(savedRun)try{savedRunHeader=decodeRunSave(savedRun,{kind:runSlotKind});}catch{};runSlotLoaded=true;}
  catch(error){runSlotLoaded=false;runSlotError='Expedition storage: '+error.message;}
  finally{runSlotChecking=false;displaySavedRun();}
}
$('discard-expedition').onclick=async()=>{
 if(!savedRun||runSlotBusy||session||partyMode!=='solo'||!runSlotLoaded)return;
 if(!discardRunConfirm){discardRunConfirm=true;displaySavedRun();return;}
 runSlotBusy=true;displaySavedRun();
 try{await consumeRunSlot(runSlotKind,savedRun);savedRun=null;savedRunHeader=null;discardRunConfirm=false;}
 catch(error){frontError.textContent=error.message;}
 finally{runSlotBusy=false;displaySavedRun();}
};
const canSaveRun=()=>!!state&&!finale&&!bossSaveLocked(events?.run)&&!!events?.run&&events.run.partySize===1&&events.run.players.size===1&&!events.run.completed&&!events.run.wipe&&!events.run.cycleVote&&!events.run.campfireVote&&session?.solo===true&&events instanceof BrowserHostTransport&&events.solo===true&&!state?.completed&&!state?.wipe&&!savedRun&&runSlotLoaded&&!levelLoad&&!events.levelGate;
$('save-run-exit').onclick=async()=>{
 if(runSlotBusy||!canSaveRun())return;
 const host=events;runSlotBusy=true;stopInput(true);host.suspended=true;
 $('save-run-exit').disabled=true;$('leave-run').disabled=true;$('close-help').disabled=true;show('run-save-status',true);setText('run-save-status','Saving expedition…');
 let committed=false;
 try{
  await Promise.all([metaQueue,difficultyQueue,classProgressQueue]);
  const serialized=encodeRunSave(host.run,{ownerId:session.id,kind:runSlotKind});
  const header=decodeRunSave(serialized,{kind:runSlotKind});
  await writeRunSlot(runSlotKind,serialized);committed=true;
  savedRun=serialized;savedRunHeader=header;discardRunConfirm=false;
  resetSession({preserveRun:true});displaySavedRun();
 }catch(error){if(!committed){host.suspended=false;setText('run-save-status','Save failed: '+error.message);}else{host.close();frontError.textContent='Expedition saved. Return to Solo to resume.';}}
 finally{runSlotBusy=false;$('save-run-exit').disabled=false;$('leave-run').disabled=false;$('close-help').disabled=false;displaySavedRun();}
};
$('resume-expedition').onclick=async event=>{
 if(!savedRunHeader||!runSlotLoaded||runSlotBusy||session||partyMode!=='solo')return;
 runSlotBusy=true;pending=true;displaySavedRun();frontError.textContent='';mobileFullscreen.enter(event);
 try{
  const {run,ownerId}=decodeRunSave(savedRun,{kind:runSlotKind});
  const load=beginLevelLoad(run.chapter-1);await load.painted;await Promise.all([metaQueue,difficultyQueue,classProgressQueue]);
  if(levelLoad!==load)throw new Error('Loading interrupted.');
  const engine=await import('./simulation.js?build=portfolio-demo-moonlit-133');
  session={id:ownerId,solo:true};events=new BrowserHostTransport({session,engine,waitForLevel:true,request:()=>Promise.reject(new Error('Solo is local.')),onState:acceptRun,onStatus:()=>{},onLobby:()=>{},onEnded:()=>resetSession()});
  events.suspended=true;events.resumeSolo(run);
  const host=events;host.sendSnapshots(performance.now(),true);
  await new Promise((resolve,reject)=>{const until=performance.now()+90000;const check=()=>{if(levelLoad!==load||events!==host||!host.suspended||load.error||performance.now()>until)reject(new Error('Could not prepare saved expedition.'));else if(load.ready)resolve();else setTimeout(check,50);};check();});
  // Scene is prepared while the save remains durable. Disable cancellation during the atomic consume.
  $('level-return').disabled=true;clearTimeout(load.escape);show('level-return',false);
  await consumeRunSlot(runSlotKind,savedRun);
  savedRun=null;savedRunHeader=null;discardRunConfirm=false;events.suspended=false;events.frameAt=performance.now();events.advance();
 }catch(error){resetSession({preserveRun:true});frontError.textContent='Could not resume: '+error.message;}
 finally{runSlotBusy=false;pending=false;$('level-return').disabled=false;displaySavedRun();refreshMetaUI();}
};
void refreshRunSlot();
$('solo-continue').onclick=()=>{
  if($('solo-continue').disabled||session)return;
  soloChoosing=true;
  selectChapter(selectedChapter);renderSelectionPage(true);selectCard('');
};
function refreshChapterChoice(){
  if(!choosingChapter())return;
  const selectable=canChooseChapter();
  const mode=difficultyFor(chapterDifficulties[selectedChapter]);
  show('chapter-next',selectable);show('chapter-back',selectable);
  $('chapter-next').disabled=readyPending||!chapterOpen(selectedChapter);
  setText('chapter-next',lobby?'Choose characters':'Choose character');
  setText('chapter-choice',selectable?TEMPLES[selectedChapter].land+' · '+mode.name:'Waiting for the host to choose a chapter…');
}
async function prepareParty(step){
  if(!lobby||lobby.host!==lobby.id||readyPending||classChangePending)return;
  // A pushed lobby update can arrive before the host's action response.
  // Accept card taps as soon as the chapter picker is visible.
  openingChapters=step==='chapters';
  readyPending=true;
  $('lobby-action').disabled=true;
  refreshChapterChoice();
  const fields=step==='characters'?{chapter:selectedChapter+1,difficulty:chapterDifficulties[selectedChapter]}:{};
  try{
    const result=await command('prepare',{step,...fields});
    if(result.lobby&&session&&!state)drawLobby(result.lobby);
  }catch(error){sessionText(error.message);}
  finally{
    readyPending=false;openingChapters=false;
    if(lobby)drawLobby(lobby);
    updateClassCards();
  }
}
$('chapter-back').onclick=backFromSelection;
$('chapter-next').onclick=()=>{
  if(!choosingChapter()||!canChooseChapter()||$('chapter-next').disabled)return;
  if(lobby){void prepareParty('characters');return;}
  soloChoosing=false;soloSelecting=true;
  renderSelectionPage(true);selectCard(rememberedHero());
};
function renderSelectionPage(scroll=false){
  const selection=inSelection(),chapters=choosingChapter(),front=$('front-play');
  front.dataset.selection=String(selection);
  front.dataset.chapters=chapters?(lobby?'party':'solo'):'off';
  show('chapter-actions',chapters);
  setText('campaign-heading',chapters?'Choose your chapter':'First Light Campaign');
  refreshChapterChoice();
  show('selection-heading',selection);
  show('class-details',selection);
  show('start-panel',!selection&&!chapters&&!lobby);
  show('public-lobbies-panel',false);
  show('solo-selection-panel',soloSelecting&&!lobby);
  show('lobby-panel',!!lobby);
  if(!lobby||scroll)setLobbyExit(false);
  if(selection){
    const host=lobby&&lobby.id===lobby.host;
    setText('selection-back',host?'Change chapter':lobby?'Leave lobby':'Back');
    $('selection-back').title=host?'Return everyone to chapter selection and clear character choices.':'';
    setText('selection-context',TEMPLES[selectedChapter].land+' · '+difficultyFor(lobby?.difficulty??chapterDifficulties[selectedChapter]).name+(lobby?' · '+(lobby.public?'Public lobby':'Private lobby'):' · Solo expedition'));
  }
  syncTitleFlow();
  if(scroll){
    if(window.scrollY||window.scrollX)window.scrollTo({top:0,behavior:'instant'});
    // Allow the incoming lobby packet to enable the new step's controls.
    requestAnimationFrame(()=>{
      if(state||choosingChapter()!==chapters||inSelection()!==selection)return;
      const focus=chapters?(canChooseChapter()?cards[selectedChapter]:$('leave-lobby')):selection?$('class-picks').querySelector('[data-selectable=true]')??$('selection-back'):lobby?$('lobby-action'):null;
      if(focus){focus.focus({preventScroll:true});if(device==='pad')centerCursorOn(focus);}
    });
  }
}
function setLobbyExit(confirming,focus=false){
  show('leave-lobby',!confirming);
  show('selection-leave-confirm',confirming);
  $('leave-lobby').setAttribute('aria-expanded',String(confirming));
  if(!focus)return;
  // Stay replaces the original button under the pointer, so double-clicks
  // and repeated gamepad presses cannot accidentally release a character.
  const button=$(confirming?'selection-stay':'leave-lobby');
  button.focus({preventScroll:true});
  if(device==='pad')centerCursorOn(button);
}
function backFromSelection(){
  if(selectionCatalog){void closeSelectionCatalog();return;}
  if(pending||readyPending||classChangePending)return;
  if(classUnlockChoice){closeClassUnlock();return;}
  if(lobby){
    if(!$('selection-leave-confirm').hidden){setLobbyExit(false,true);return;}
    if(lobby.preparing&&lobby.host===lobby.id){void prepareParty(lobby.choosingChapter?'party':'chapters');return;}
    setLobbyExit(true,true);return;
  }
  if(soloSelecting||soloChoosing){
    soloChoosing=soloSelecting;soloSelecting=false;
    selectChapter(selectedChapter);renderSelectionPage(true);selectCard('');
    if(!soloChoosing){goTitleFlow('home');$('draft-single').focus({preventScroll:true});}
  }
}
$('selection-back').onclick=backFromSelection;
$('selection-stay').onclick=()=>setLobbyExit(false,true);
$('selection-leave').onclick=async()=>{
  if(!lobby||$('selection-leave-confirm').hidden)return;
  setLobbyExit(false);
  $('leave-lobby').disabled=true;
  try{await leave();}finally{$('leave-lobby').disabled=false;}
};
$('host').onclick=()=>enter('host');
$('join').onclick=()=>enter('join',roomCode.value);
roomCode.addEventListener('input',()=>{roomCode.value=roomCode.value.replace(/[^A-Za-z0-9]/g,'').toUpperCase();});
roomCode.addEventListener('keydown',e=>{if(e.key==='Enter')enter('join',roomCode.value);});
$('lobby-action').onclick=async()=>{
  if(!lobby||$('lobby-action').disabled)return;
  if(!lobby.preparing){await prepareParty('chapters');return;}
  if(lobby.choosingChapter)return;
  if(!classUnlocked(classProgress,selectedClass))return;
  unlockSound();
  try{
    if(lobby.host===lobby.id){
      if(levelLoad)return;
      const load=beginLevelLoad(chapterIndex(lobby));
      await load.painted;
      if(levelLoad===load)await command('start',{waitForLevel:true});
    }else await toggleLobbyReady();
  }catch(error){if(!state)endLevelLoad();sessionText(error.message);}
};
$('leave-lobby').onclick=()=>setLobbyExit($('selection-leave-confirm').hidden,true);
$('host-ready').onclick=()=>void toggleLobbyReady();
async function toggleLobbyReady(){if(!lobby||readyPending||classChangePending||!selectedClass||!classUnlocked(classProgress,selectedClass))return;readyPending=true;try{const result=await command('setup',{classId:selectedClass,ready:!lobby.players.find(p=>p.id===lobby.id)?.ready});if(result.lobby)drawLobby(result.lobby);}catch(error){sessionText(error.message);}finally{readyPending=false;if(lobby)drawLobby(lobby);updateClassCards();}}
function requestLeave(){if(runSlotBusy||!state||$('leave-confirm-dialog').open)return;setText('leave-confirm-party',finale?'The temple restoration continues until you leave or return.':state.party.filter(p=>p.connected).length>1?'Other party members keep playing.':'Your solo expedition stays paused while you decide.');$('leave-confirm-dialog').showModal();stopInput();$('leave-stay').focus({preventScroll:true});}
function cancelLeave(){if($('leave-confirm-dialog').open)$('leave-confirm-dialog').close();stopInput();if(finale)finale.canvas.focus({preventScroll:true});else if(controls.open)$('leave-run').focus({preventScroll:true});else $('outcome-actions').querySelector('button')?.focus({preventScroll:true});}
$('leave-run').onclick=requestLeave;
$('leave-stay').onclick=cancelLeave;
$('leave-confirm').onclick=()=>{ $('leave-confirm-dialog').close();void leave(); };
$('leave-confirm-dialog').addEventListener('cancel',e=>{e.preventDefault();cancelLeave();});
$('share').onclick=async()=>{
  const url=new URL(location.pathname,inviteOrigin??location.origin);
  url.searchParams.set('room',session.code);
  try{
    await navigator.clipboard.writeText(url.href);
    sessionText('Invite link copied.');
  }catch{
    const field=create('textarea');
    field.value=url.href;
    field.style.cssText='position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.append(field);
    field.select();
    let copied=false;
    try{copied=document.execCommand('copy');}catch{}
    field.remove();
    $('share').focus({preventScroll:true});
    if(copied){sessionText('Invite link copied.');return;}
    sessionText('Share this link or the code '+session.code+'.');
    const link=$('lobby-hint').querySelector('a')??create('a','text-button',' Open invite');
    link.href=url.href;
    $('lobby-hint').append(link);
  }
};
let roomsLoading=false,roomListKey='';
async function browseRooms(){setOnline(false);setText('server-status','Solo demo');show('public-lobbies-panel',false);}
$('browse').onclick=browseRooms;
browseRooms();

if(session)connect().catch(error=>{
  resetSession();
  frontError.textContent=error.message;
});

function unlockSound(){
  if(muted)return;
  if(!sound){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    sound=new Audio({latencyHint:'interactive'});
    combat=createCombatMixer(sound);
    combat.setVolume(effectsVolume/100);
  }
  if(sound.state==='suspended'&&!combatTimeline.suspended)sound.resume().catch(()=>{});
}
let menuAudio=null;
const menuFeedback=installMenuFeedback({getContext:()=>{if(!menuAudio){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return null;menuAudio=new Audio({latencyHint:'interactive'})}return menuAudio},volume:()=>muted?0:effectsVolume/100,inputDevice:()=>device,activePanel:()=>activePanel(),canPlay:()=>!document.body.hasAttribute('data-loading')&&!capture&&!levelLoad&&!finale&&performance.now()>=ignoreClickUntil});
const timeText=t=>{
  const seconds=Math.max(0,Math.floor(t??0)),minutes=Math.floor(seconds/60);
  return minutes+':'+String(seconds%60).padStart(2,'0');
};
const abilityConfig=[
  {key:'attack',icon:'✦',name:'Attack'},
  {key:'charge',icon:'◈',name:'Charge'},
  {key:'skill',icon:'✶'},
  {key:'ultimate',icon:'☀'},
  {key:'roll',icon:'◈',name:'Dodge'},
  {key:'flask',icon:'♜',name:'Flask'},
];
const abilityNodes={};
let chargeThumb=null,chargePointer=null,movePointer=null;
const canvasPointers=new Map(),castPointers=new Map(),castAims=new Map();
function syncTouchAim(){const point=[...canvasPointers.values()].at(-1);if(point){mouse=point;touchAim=false;}else touchAim=true;}
function touchTap(button,action){
  let owner=null;
  button.onpointerdown=e=>{if(e.pointerType!=='touch'||e.button!==0||owner!==null||activePanel()||button.disabled)return;e.preventDefault();owner=e.pointerId;button.setPointerCapture(owner);syncTouchAim();queue(action);};
  const release=e=>{if(owner===e.pointerId)owner=null;};
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=release;
  button.onclick=e=>{if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)return;syncTouchAim();queue(action);};
}
const touchHUD=mobileHUD(toggleMinimap);
matchMedia('(pointer: coarse)').addEventListener('change',event=>{
 if(castModeExplicit)return;
 castOnPress=!event.matches;
 $('cast-mode').value=castOnPress?'press':'release';updateMoveHints();
});
function firstBind(action,which=device){
  const pair=bindings[which][action];
  return pair[0]??pair[1];
}
function updateControlHints(){
  updateMoveHints();
  setText('front-tab-prev',controlLabel('button:4',true));setText('front-tab-next',controlLabel('button:5',true));
  const nodes={...abilityNodes,interact:$('interact'),gear:$('bag-button'),map:$('map-button')};
  for(const [action,node] of Object.entries(nodes)){
    const marker=node.querySelector('kbd');
    if(marker)marker.textContent=controlLabel(firstBind(action),true);
    if(node.dataset.controlLabel){
      node.title=node.dataset.controlLabel+' ('+controlLabel(firstBind(action))+')'+(node.dataset.controlHint?' · '+node.dataset.controlHint:'');
      node.setAttribute('aria-label',node.title);
    }
  }
  $('auto-attack-hud').querySelector('kbd').textContent=controlLabel(firstBind('autoAttack'),true);
  $('auto-attack-hud').title='Toggle hold-to-repeat attack ('+controlLabel(firstBind('autoAttack'))+')';
  $('gear-help').title='Controls menu ('+controlLabel(firstBind('menu'))+')';
  $('bag-button').title='Equipment ('+controlLabel(firstBind('gear'))+')';
  $('map-button').title='Toggle minimap ('+controlLabel(firstBind('map'))+')';
}
let pointerTravel=0;
function useDevice(which){
  if(device===which)return;
  device=which;
  pointerTravel=0;
  touchAim=false;
  document.documentElement.dataset.inputDevice=which;
  updateControlHints();
}
function makeHotbar(role,classId){
  $('ability-bar').replaceChildren(...abilityConfig.map(a=>{
    const label=a.name??(a.key==='skill'?role.skill:role.ultimate);
    const help={roll:'Evade for 0.38s plus any Evasion bonus. At Lv 7, '+dodges[classId][0]+' · '+dodges[classId][1],skill:role.skillText,ultimate:role.ultText};
    const button=create('button','ability');
    button.dataset.controlLabel=label;
    if(help[a.key])button.dataset.controlHint=help[a.key];
    button.style.setProperty('--ability-color',a.key==='flask'?'#ed9078':role.color);
    button.append(create('b',null,a.icon),create('span',null,label),create('kbd'),create('i','cooldown'),create('span','cooldown-text'));
    button.dataset.action=a.key;
    window.hfGlyph?.(button.querySelector('b'),a.key,classId);
    touchButton(button,a.key);abilityNodes[a.key]=button;
    if(a.key==='charge'){
      const hold=value=>{
        chargeHeld=value;
        if(value){unlockSound();syncTouchAim();}
        input(true);
      };
      button.onpointerdown=e=>{
        if(e.button!==0||button.disabled||activePanel()||chargePointer!==null)return;
        e.preventDefault();chargePointer=e.pointerId;
        chargeThumb=e.pointerType==='touch'?{id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}:null;
        button.setPointerCapture(e.pointerId);hold(true);
      };
      button.onpointermove=e=>{
        if(chargeThumb?.id!==e.pointerId)return;
        chargeThumb.dx=e.clientX-chargeThumb.x;chargeThumb.dy=e.clientY-chargeThumb.y;
      };
      button.onpointerup=e=>{
        if(chargePointer!==e.pointerId)return;chargePointer=null;
        if(chargeThumb?.id===e.pointerId){
          button.onpointermove(e);
          const me=state?.party?.find(p=>p.id===state.me);
          if(me&&!activePanel())castPoint=thumbAim(me,chargeThumb.dx,chargeThumb.dy);
        }
        chargeThumb=null;hold(false);
      };
      button.onpointercancel=button.onlostpointercapture=e=>{
        if(chargePointer!==e.pointerId)return;chargePointer=null;
        if(!chargeHeld)return;
        cancelCharge=true;chargeThumb=null;hold(false);
      };
      button.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!button.disabled&&!e.repeat)hold(true);}};
      button.onkeyup=e=>{if(e.key==='Enter'||e.key===' ')hold(false);};
    }else if(a.key==='attack'){
      button.onpointerdown=e=>{
        if(e.button!==0||activePanel())return;
        e.preventDefault();button.setPointerCapture(e.pointerId);syncTouchAim();
        attackHolds.add('bar:'+e.pointerId);queue('attack');
      };
      const release=e=>{if(attackHolds.delete('bar:'+e.pointerId))input(true);};
      button.onpointerup=button.onpointercancel=button.onlostpointercapture=release;
      button.onkeydown=e=>{
        if((e.key==='Enter'||e.key===' ')&&!activePanel()){
          e.preventDefault();if(!e.repeat&&!attackHolds.has('bar:key')){attackHolds.add('bar:key');queue('attack');}
        }
      };
      button.onkeyup=e=>{if(e.key==='Enter'||e.key===' '){attackHolds.delete('bar:key');input(true);}};
      button.onblur=()=>{if(attackHolds.delete('bar:key'))input(true);};
    }else if(secondaryActions.includes(a.key)){
      const keySource='bar:key:'+a.key;
      function aimDrag(e){
        const contact=castPointers.get(a.key);
        if(contact?.id!==e.pointerId||contact.press)return;
        if(contact.touch)contact.aim={relative:true,dx:e.clientX-contact.x,dy:e.clientY-contact.y};
        else {
          const b=button.getBoundingClientRect();
          if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)contact.aim={x:e.clientX,y:e.clientY};
        }
        dragPoint=contact.aim;
      }
      button.onpointerdown=e=>{
        if(e.button!==0||activePanel()||button.disabled||castPointers.has(a.key))return;
        e.preventDefault();button.setPointerCapture(e.pointerId);
        syncTouchAim();dragPoint=null;
        const touch=e.pointerType==='touch',press=touch?castModeExplicit&&castOnPress:castOnPress;
        const contact={id:e.pointerId,source:'bar:'+a.key+':'+e.pointerId,x:e.clientX,y:e.clientY,touch,press,aim:null};
        castPointers.set(a.key,contact);beginCast(a.key,contact.source,press);
      };
      button.onpointermove=aimDrag;
      button.onpointerup=e=>{
        const contact=castPointers.get(a.key);if(contact?.id!==e.pointerId)return;
        aimDrag(e);dragPoint=contact.aim;endCast(contact.source);castPointers.delete(a.key);
        dragPoint=castPointers.get(casts.preview)?.aim??null;
      };
      button.onpointercancel=button.onlostpointercapture=e=>{
        const contact=castPointers.get(a.key);if(contact?.id!==e.pointerId)return;
        casts.cancel(contact.source);castPointers.delete(a.key);dragPoint=castPointers.get(casts.preview)?.aim??null;
      };
      button.onkeydown=e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)beginCast(a.key,keySource);}
      };
      button.onkeyup=e=>{if(e.key==='Enter'||e.key===' ')endCast(keySource);};
      button.onblur=()=>casts.cancel(keySource);
    }else touchTap(button,a.key);
    return button;
  }));
  updateControlHints();
}
const revivePercent=p=>Math.min(99,Math.floor(100*(p.reviveTaps??0)/(p.reviveGoal||16)));
function drawParty(party){
  const key=party.map(p=>[p.id,p.level,p.hp,p.down,revivePercent(p),p.connected,p.zone].join(':')).join('|');
  if($('party').dataset.key===key)return;
  $('party').dataset.key=key;
  $('party').replaceChildren(...party.map(p=>{
    const person=create('div','party-person'),meter=create('span','party-meter'),fill=create('b');
    person.title=p.name+' · Level '+(p.level??1);
    person.style.setProperty('--class-color',CLASSES[p.classId].color);
    fill.style.width=(p.down?revivePercent(p):100*p.hp/p.maxHp)+'%';
    if(p.down)fill.style.background='#7be6c9';
    meter.append(fill);
    person.append(create('i'),create('strong',null,safeDisplayName(p.name)),create('small',null,!p.connected?'Away':p.down?(p.reviveTaps?'Revive '+revivePercent(p)+'%':'Fallen'):p.zone!==state.zone?REGIONS[p.zone].name:CLASSES[p.classId].name),meter);
    return person;
  }));
}
function revivePrompt(near){
  const active=near?.kind==='revive',bar=$('revive-meter');
  $('interact').classList.toggle('reviving',active);
  bar.hidden=$('revive-count').hidden=!active;
  if(!active)return;
  const goal=near.reviveGoal||16,taps=Math.min(goal,near.reviveTaps??0);
  setText('revive-count',revivePercent(near)+'%');
  bar.setAttribute('aria-valuenow',revivePercent(near));
  bar.style.setProperty('--goal',goal);
  bar.firstElementChild.style.width=(100*taps/goal)+'%';
}
function interactionText(near){
  if(!near)return '';
  if(near.requiredPOIs?.length)return 'Clear '+near.requiredPOIs.map(p=>p.badge?p.badge+' '+p.name:p.name).join(' + ');
  if(near.kind==='offering')return near.cursed?'Cleanse Cursed Obelisk':'Pray';
  if(near.kind==='shard')return 'Collect '+near.amount+' Lightshard'+(near.amount===1?'':'s')+' · Party share';
  if(near.kind==='loot'&&near.eligible===false)return near.name+' — '+CLASSES[near.classId]?.name+' only';
  if(near.kind==='loot'){
    return 'Pick up '+near.name+' ('+(RARITIES[near.rarity]?.name??'Gear')+')';
  }
  if(near.kind==='revive')return 'Mash to revive '+safeDisplayName(near.name);
  if(near.kind==='ladder'||near.kind==='drop')return near.name;
  if(near.kind==='valve')return state.progress.runes?'Pipes cooled':'Turn '+near.name+' wheel · '+(state.progress.valves[Number(near.id.at(-1))]?'Hot':'Cool');
  if(near.kind==='merchant')return state.chapter>1?'Trade at '+near.name:'Trade with Orrin';
  if(near.kind==='portal')return 'Enter '+near.name.replace('Return to ','');
  if(near.kind==='beacon')return near.spent?'Campfire spent: '+near.name:near.sealed?(state.chapter===2?'Relight the nearby lighthouse first':'Break the nearby ward-seal first'):near.restCooldown>0?'Campfire cooling down: '+near.restCooldown+'s':near.partyNearby<near.partyTotal?'Gather the party ('+near.partyNearby+'/'+near.partyTotal+')':'Rest at '+near.name;
  if(near.kind==='npc')return 'Speak with '+near.name;
  if(near.kind==='cache')return 'Open '+near.name;
  if(near.kind==='bell')return 'Ring the '+near.name+' bell';
  if(near.kind==='rune')return 'Touch the '+near.name+' rune';
  if(near.kind==='brazier'||near.kind==='altar')return 'Light '+near.name;
  if(near.kind==='seal')return state.chapter===2?'Relight '+near.name:'Break '+near.name;
  return near.name;
}
let campfireVoteId=null,campfireSending=false;
function dismissCampfireVote(){
  if($('campfire-vote').hidden)return;
  show('campfire-vote',false);campfireVoteId=null;campfireSending=false;
  stopInput();
  const panel=activePanel();
  if(panel)panel.querySelector('button:not([disabled])')?.focus({preventScroll:true});else canvas.focus({preventScroll:true});
}
function updateCampfireVote(packet){
  const vote=packet.campfireVote;
  if(!vote||!vote.required.includes(packet.me)||packet.wipe||packet.completed){dismissCampfireVote();return;}
  const fresh=campfireVoteId!==vote.id||$('campfire-vote').hidden;
  if(fresh){
    campfireVoteId=vote.id;campfireSending=false;
    if(controls.open)controls.close();
    show('campfire-vote',true);stopInput();
    setText('campfire-vote-description',safeDisplayName(packet.party.find(p=>p.id===vote.initiator)?.name??'A teammate')+' requested rest at '+vote.name+'. All connected heroes must agree. Combat and the chapter timer are paused; living heroes recover and refill flasks.');
  }
  const voted=vote.yes.includes(packet.me);
  setText('campfire-vote-count',vote.yes.length+' / '+vote.required.length+' agreed');
  setText('campfire-vote-time',Math.max(0,Math.ceil(vote.remaining))+'s left');
  const voteRows=$('campfire-vote-party');
  const key=vote.id+':'+vote.required.map(id=>id+':'+vote.yes.includes(id)).join('|');
  if(voteRows.dataset.key!==key){voteRows.dataset.key=key;voteRows.replaceChildren(...vote.required.map(id=>{const row=create('li');row.append(create('span',null,safeDisplayName(packet.party.find(p=>p.id===id)?.name??'Hero')),create('b',vote.yes.includes(id)?'accepted':'',vote.yes.includes(id)?'Accepted':'Waiting'));return row;}));}
  setText('campfire-yes-key',family()==='ps'?'Enter / Cross':'Enter / A');
  setText('campfire-no-key',family()==='ps'?'Esc / Circle':'Esc / B');
  $('campfire-yes').disabled=voted||campfireSending;$('campfire-no').disabled=voted||campfireSending;
  if(voted)setText('campfire-vote-status','You agreed. Waiting for the whole party.');
  else if(fresh)setText('campfire-vote-status','A denial or timeout preserves the fire and starts a 30s cooldown.');
  if(fresh&&!voted)$('campfire-yes').focus({preventScroll:true});
}
async function answerCampfire(approve){
  const vote=state?.campfireVote;
  if(!vote||campfireSending||vote.yes.includes(state.me)||!vote.required.includes(state.me))return;
  campfireSending=true;$('campfire-yes').disabled=true;$('campfire-no').disabled=true;
  setText('campfire-vote-status','Sending your vote…');
  try{await command(approve?'campfireYes':'campfireNo',{id:vote.id});}
  catch(error){if(state?.campfireVote?.id===vote.id){campfireSending=false;setText('campfire-vote-status',error.message);updateCampfireVote(state);}}
  // Relay transports acknowledge delivery before applying the vote. Only the
  // host frame confirms its effect; never replay a stale vote automatically.
  setTimeout(()=>{if(state?.campfireVote?.id===vote.id&&!state.campfireVote.yes.includes(state.me)){campfireSending=false;updateCampfireVote(state);setText('campfire-vote-status','Waiting for vote confirmation. You may try again.');}},1800);
}
$('campfire-yes').onclick=()=>answerCampfire(true);$('campfire-no').onclick=()=>answerCampfire(false);
let lastVisit=0,levelTimer=0,previousLevel=0;
let renderedUpgradeId=null,revealedUpgradeLevel=null,upgradeSending=false,dispelMode=false;
let upgradeRevealTimer=0,upgradeRevealCleanup=null,upgradeRevealing=false,upgradePadAwaitNeutral=false,upgradePointerReady=false;
function syncUpgradeButtons(packet){
  for(const b of $('upgrade-choices').querySelectorAll('button'))b.disabled=upgradeSending||upgradeRevealing;
  if(packet)updateUpgradeActions(packet);
}
function clearUpgradeReveal(){clearTimeout(upgradeRevealTimer);upgradeRevealCleanup?.();upgradeRevealCleanup=null;upgradeRevealTimer=0;upgradeRevealing=false;upgradePadAwaitNeutral=false;upgradePointerReady=false;$('upgrade-panel').dataset.revealing='false';}
function beginUpgradeReveal(){
  const level=state?.self?.upgradeOffer?.level;
  if(level===revealedUpgradeLevel){
    clearUpgradeReveal();
    const held=lastPadTokens.get(activePad);upgradePadAwaitNeutral=!!held?.has('button:0')||bindings.pad.interact.some(token=>held?.has(token))||(padInput.interact??0)>.18;
    syncUpgradeButtons(state);
    clearMenuCursor();$('upgrade-choices').querySelector('button:not(:disabled)')?.focus({preventScroll:true});
    return;
  }
  revealedUpgradeLevel=level;
  clearUpgradeReveal();upgradeRevealing=true;upgradePadAwaitNeutral=true;
  const panel=$('upgrade-panel'),offerId=renderedUpgradeId;
  void panel.offsetWidth; // Restart the progress animation even when a reroll reuses the dialog.
  panel.dataset.revealing='true';panel.tabIndex=-1;panel.focus({preventScroll:true});clearMenuCursor();
  syncUpgradeButtons(state);
  const cards=$('upgrade-choices').querySelectorAll('.upgrade-card'),last=cards[cards.length-1];
  const finish=()=>{
    if(renderedUpgradeId!==offerId||panel.hidden||!upgradeRevealing)return;
    clearTimeout(upgradeRevealTimer);upgradeRevealCleanup?.();upgradeRevealCleanup=null;
    upgradeRevealing=false;upgradeRevealTimer=0;panel.dataset.revealing='false';
    syncUpgradeButtons(state);clearMenuCursor();$('upgrade-choices').querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  };
  if(!last){upgradeRevealTimer=setTimeout(finish,100);return;}
  const css=getComputedStyle(last),ms=value=>{const s=value.split(',')[0].trim();return parseFloat(s)*(s.endsWith('ms')?1:1000);};
  const duration=ms(css.animationDuration)+ms(css.animationDelay);
  if(css.animationName==='none'||!Number.isFinite(duration)||duration<=0){upgradeRevealTimer=setTimeout(finish,100);return;}
  const animationEnd=event=>{if(event.target===last&&event.animationName==='upgrade-card-flip')finish();};
  last.addEventListener('animationend',animationEnd);
  upgradeRevealCleanup=()=>last.removeEventListener('animationend',animationEnd);
  // Missing animationend (hidden tab, interrupted rendering) must never trap a player.
  upgradeRevealTimer=setTimeout(finish,duration+80);
}
function closeUpgrade(){clearUpgradeReveal();setDispelMode(false);show('upgrade-panel',false);canvas.focus();stopInput();}
function openUpgrade(){if(shrinePanel.dialog.open||!state?.self.upgradeOffer||state.wipe||state.completed||state.party?.find(p=>p.id===state.me)?.down||!$('campfire-vote').hidden||!$('outcome').hidden||$('leave-confirm-dialog').open)return;if(controls.open)controls.close();show('pack',false);show('world-map',false);show('upgrade-panel',true);stopInput();beginUpgradeReveal();}
function setDispelMode(enabled){
 dispelMode=enabled;const panel=$('upgrade-panel');panel.dataset.dispel=String(enabled);$('upgrade-dispel').setAttribute('aria-pressed',String(enabled));
 setText('upgrade-instructions',enabled?'Choose a card to dispel. It will not appear again this expedition.':'Choose one card to shape this expedition.');
 for(const b of $('upgrade-choices').querySelectorAll('button')){const next=b.querySelector('.upgrade-next');if(next)next.textContent=enabled?'DISPEL CARD':b.dataset.selectLabel;}
}
function updateUpgradeActions(packet){
 const charges=packet.self.upgradeActions??{shuffle:0,dispel:0,forfeit:0},offer=packet.self.upgradeOffer;
 for(const [action,button] of [['shuffle','upgrade-shuffle'],['dispel','upgrade-dispel'],['forfeit','upgrade-skip']]){setText('upgrade-'+action+'-count',(charges[action]??0)+'/'+(packet.self.upgradeActionMax?.[action]??2));$(button).disabled=upgradeRevealing||upgradeSending||!offer||!charges[action]||(action==='shuffle'&&!offer.canShuffle);}
}
function updateUpgrade(packet,me){
 const offer=packet.self.upgradeOffer;show('upgrade-open',!!offer&&$('upgrade-panel').hidden);
 if(!offer){if(!$('upgrade-panel').hidden)closeUpgrade();renderedUpgradeId=null;revealedUpgradeLevel=null;upgradeSending=false;return;}
 setText('upgrade-open','Level upgrade'+(packet.self.upgradePending>1?' · '+packet.self.upgradePending+' available':''));
 if(renderedUpgradeId!==offer.skipId){
  upgradeSending=false;setText('upgrade-error','');
  setText('upgrade-kicker','LEVEL '+offer.level+' · CHOOSE YOUR UPGRADE');
  $('upgrade-choices').replaceChildren(...offer.options.map(c=>renderUpgradeCard(c,id=>selectUpgrade(id,dispelMode?'dispelUpgrade':'upgrade'))).filter(Boolean));
  for(const b of $('upgrade-choices').querySelectorAll('button'))b.dataset.selectLabel=b.querySelector('.upgrade-next').textContent;
  setDispelMode(false);
  renderUpgradeBuild($('upgrade-build'),packet.self.upgradeRanks);
  updateUpgradeActions(packet);
  renderedUpgradeId=offer.skipId;
  if(!$('upgrade-panel').hidden)beginUpgradeReveal();
 }
 updateUpgradeActions(packet);
 if(packet.wipe||packet.completed||me.down){if(!$('upgrade-panel').hidden)closeUpgrade();return;}
 if($('upgrade-panel').hidden&&$('campfire-vote').hidden&&$('outcome').hidden)openUpgrade();
}
async function selectUpgrade(id,kind='upgrade'){
 if(upgradeRevealing||upgradeSending||!state?.self.upgradeOffer||$('upgrade-panel').hidden)return;upgradeSending=true;const offer=state.self.upgradeOffer;
 for(const b of $('upgrade-choices').querySelectorAll('button'))b.disabled=true;updateUpgradeActions(state);
 try{await command(kind,{id});}
 catch(error){setText('upgrade-error',error.message);}
 // A guest's relay acknowledgement is asynchronous. Do not replay a stale offer.
 setTimeout(()=>{if(state?.self.upgradeOffer?.skipId===offer.skipId){upgradeSending=false;syncUpgradeButtons(state);}},750);
}
$('upgrade-open').onclick=openUpgrade;
$('upgrade-skip').onclick=()=>selectUpgrade(state?.self.upgradeOffer?.skipId);
$('upgrade-shuffle').onclick=()=>selectUpgrade(state?.self.upgradeOffer?.skipId,'shuffleUpgrade');
$('upgrade-dispel').onclick=()=>{if(upgradeRevealing||upgradeSending||$('upgrade-panel').hidden||$('upgrade-dispel').disabled)return;setDispelMode(!dispelMode);if(dispelMode)$('upgrade-choices').querySelector('button')?.focus({preventScroll:true});};
function updateLevel(packet,me,first){
  const {level=1,xp=0,xpNeeded=45}=packet.self;
  setText('level-read','Lv '+level);
  setText('xp-meter',xpNeeded?xp+' / '+xpNeeded+' XP':'Max level');
  $('xp-fill').style.width=(xpNeeded?100*xp/xpNeeded:100)+'%';
  const path=milestones(me.classId),next=path.find(a=>a.level>level);
  const nextUnlocks=next&&path.filter(a=>a.level===next.level);
  setText('xp-goal',next?next.name+(nextUnlocks.length>1?' + passive':'')+' · Lv '+next.level:path.find(a=>a.key==='classPassive')?.name??'Passives unlocked');
  if(first){clearTimeout(levelTimer);show('xp-toast',false);previousLevel=0;}
  if(level===previousLevel)return;
  if(previousLevel&&level>previousLevel){
    const learned=path.filter(a=>a.level>previousLevel&&a.level<=level);
    setText('xp-toast','✦  Level '+level+'  ·  '+(learned.length?learned.map(a=>a.name).join(' & ')+' unlocked':'+1 power   +4 max HP'));
    show('xp-toast',true);clearTimeout(levelTimer);
    levelTimer=setTimeout(()=>show('xp-toast',false),3600);
  }
  previousLevel=level;
  for(const action of secondaryActions){
    const b=abilityNodes[action],locked=!available(level,action);
    b.disabled=locked;
    b.dataset.locked=String(locked);
    b.dataset.controlHint=(locked?'Unlocks at level '+unlockAt[action]+'. ':'')+CLASSES[me.classId][action==='skill'?'skillText':'ultText'];
    const mark=b.querySelector('b');
    b.dataset.level=mark.dataset.level=locked?'Lv '+unlockAt[action]:'';
    if(window.hfGlyph)window.hfGlyph(mark,action,me.classId);
    else mark.textContent=locked?'Lv '+unlockAt[action]:action==='skill'?'✶':'☀';
  }
  updateControlHints();
}
// Give the browser a paint before generating the world. A background tab may
// suspend rAF, so loading and party readiness also have a timer path.
function levelFrame(){
  return new Promise(resolve=>{
    const timer=setTimeout(()=>{cancelAnimationFrame(frame);resolve();},120);
    const frame=requestAnimationFrame(()=>{clearTimeout(timer);resolve();});
  });
}
function levelProgress(percent,message){
  $('level-progress').value=percent;
  setText('level-percent',percent+'%');
  setText('level-message',message);
}
function beginLevelLoad(index){
  if(levelLoad&&levelLoad.index===index)return levelLoad;
  endLevelLoad();
  const load=levelLoad={index,ready:false,painted:levelFrame().then(levelFrame)};
  if(controls.open)controls.close();
  stopInput(true);clearMenuCursor();
  $('front').inert=$('play').inert=true;
  $('level-loading').dataset.chapter=index+1;
  setText('level-number','Chapter '+roman[index]);
  setText('level-land',TEMPLES[index].land);
  levelProgress(0,'Preparing the expedition…');
  show('level-return',false);
  show('level-loading',true);
  $('level-loading').focus({preventScroll:true});
  load.escape=setTimeout(()=>show('level-return',true),12000);
  return load;
}
function endLevelLoad(){
  if(!levelLoad)return;
  clearTimeout(levelLoad.escape);clearInterval(levelLoad.repeat);
  levelLoad=null;
  show('level-loading',false);
  $('front').inert=$('play').inert=false;
  lastFrame=performance.now();
  if(state)canvas.focus({preventScroll:true});
}
$('level-return').onclick=()=>{if($('level-return').disabled)return;if(runSlotBusy&&pending){resetSession({preserveRun:true});return;}void leave();};
function checkLevelParty(){
  if(!levelLoad?.ready)return;
  const group=state.levelLoad;
  if(!group){endLevelLoad();return;}
  if(group.total>1)levelProgress(100,'Waiting for the party · '+group.ready+' / '+group.total+' ready');
}
async function prepareLevelScene(packet){
  if(levelLoad?.runId&&levelLoad.runId!==packet.runId)endLevelLoad();
  const load=beginLevelLoad(chapterIndex(packet));
  load.runId=packet.runId;
  const current=()=>levelLoad===load&&state?.runId===packet.runId;
  try{
    await load.painted;
    if(!current())return;
    levelProgress(5,'Charting the terrain…');
    await view.prepareLevel(packet,fraction=>{
      levelProgress(5+Math.floor(fraction*80),fraction<.65?'Charting the terrain…':'Preparing the scenery…');
    },current);
    if(!current())return;
    refreshMinimap(state,true);
    // Exercise the real sprite, particle, light and composition paths behind
    // the opaque scene. Reuse their caches and the same canvas when revealed.
    for(const percent of [88,96]){
      levelProgress(percent,'Lighting the path…');
      await levelFrame();
      if(!current())return;
      view.render(state,0,performance.now()/1000,null,null,events?.hosting===false);
    }
    await levelFrame();
    if(!current())return;
    levelProgress(100,'Ready');
    load.ready=true;
    if(state.levelLoad){
      const acknowledge=()=>{
        if(current()&&state.levelLoad)command('levelReady',{runId:load.runId}).catch(()=>{});
      };
      // A ready message can race a switch from the relay to a direct channel.
      load.repeat=setInterval(acknowledge,1200);
      acknowledge();
    }
    checkLevelParty();
  }catch(error){
    if(!current())return;
    load.error=error;console.error('Level preparation failed',error);
    setText('level-message','Could not prepare this chapter.');
    show('level-return',true);
  }
}

function acceptRun(packet){if(events?.hosting===false)view.noteNetworkFrame(packet,performance.now()/1000);
  const changed=!!state&&state.runId!==packet.runId,first=!state||changed;
  if(changed)combatTimeline.reset(combat,sound);
  else if(state&&state.zone!==packet.zone)combat?.reset?.();
  if(muted||document.hidden)combatTimeline.discard(packet);
  if(changed){
    shrinePanel.close();
    endRestoration(true);
    void syncMetaRewards(state,true);
    showedWin=false;wipeOverlay=false;cycleSending=false;clearTimeout(cycleQuitTimer);cycleQuitTimer=0;
    lastNote=0;lastHudAt=-Infinity;lastVisit=0;lastInput='';clearUpgradeReveal();renderedUpgradeId=null;revealedUpgradeLevel=null;upgradeSending=false;dispelMode=false;
    if(controls.open)controls.close();
    for(const id of ['outcome','pack','world-map','upgrade-panel','upgrade-open','campfire-vote','class-unlock-reward','meta-run-reward','eclipse-banner'])show(id,false);
    campfireVoteId=null;campfireSending=false;
  }
  if(!first&&levelLoad?.runId===packet.runId){
    state=packet;
    checkLevelParty();
    if(levelLoad)return;
  }
  state=packet;if(controls.open)show('save-run-exit',canSaveRun());hudCounters.gold.set(packet.gold??0,performance.now(),{immediate:first});refreshPendingShards(first);void syncMetaRewards(packet);if(changed)stopInput(true);
  const me=packet.party.find(p=>p.id===packet.me);
  if(!me)return;
  if(controls.open)menuHeading();
  if(me.down)casts.cancel();
  if(first){
    lobby=null;soloSelecting=false;show('front',false);show('play',true);
    selectChapter(chapterIndex(packet));
    setText('chapter-name','CHAPTER '+roman[chapterIndex(packet)]);
    makeHotbar(CLASSES[me.classId],me.classId);
    setText('class-name',CLASSES[me.classId].name);
    void prepareLevelScene(packet);
  }
  const hudNow=performance.now();
  if(!first&&hudNow-lastHudAt<(mobileBudget&&mobileGraphics()!=='balanced'?115:75)&&!packet.wipe&&!packet.completed)return;
  lastHudAt=hudNow;
  updateLevel(packet,me,first);
  shrinePanel.sync(packet,me);
  updateCampfireVote(packet);
  updateUpgrade(packet,me);
  setText('zone-name',REGIONS[packet.zone].name);
  setText('quest-title',packet.objective.title);
  setText('quest-detail',packet.objective.detail);
  setText('quest-count',packet.objective.count);
  const fight=(packet.requiredAreas??[]).filter(a=>a.zone===packet.zone&&a.status==='active'&&distance(a,me)<=a.radius+20).sort((a,b)=>distance(a,me)-distance(b,me))[0];
  show('quest-encounter',!!fight);
  if(fight){
    const wait=Math.ceil((packet.encounters?.[fight.id]?.next??0)-packet.time);
    const wave=packet.encounters[fight.id]?.wave??1;
    $('quest-encounter').style.color=fight.color??'';
    setText('quest-encounter',fight.badge+' · '+fight.name+' · Wave '+wave+'/3 · '+(fight.total-fight.remaining)+' / '+fight.total+' slain'+(wait>0?' · Next in '+wait+'s':''));
  }
  const clock=packet.chapterClock,eclipse=clock?.eclipse===true;
  $('play').dataset.eclipse=String(eclipse);
  $('chapter-timer').dataset.mode=eclipse?'eclipse':clock?.bossReached?'frozen':clock&&clock.remaining<=300?'danger':'normal';
  show('chapter-timer',!clock?.bossReached);
  setText('chapter-time-label',eclipse?'Eclipse ×10':clock?.bossReached?'Boss reached':clock?'Chapter time':'Elapsed');
  setText('run-time',timeText(clock?Math.ceil(clock.remaining):packet.completed??packet.time));
  show('eclipse-banner',eclipse&&clock.eclipseElapsed<8);
  updatePlayerHealthHUD($('hp-text'),me,first);
  const tonics=[['iron','Guard'],['ember','Power'],['haste','Haste'],['stoneblood','Stoneblood'],['fortune','Fortune']].filter(([key])=>packet.self[key]>packet.time);
  show('tonic-hud',tonics.length>0);
  setText('tonic-hud',tonics.map(([key,label])=>label+' · '+Math.ceil(packet.self[key]-packet.time)+'s').join('   '));
  if(first)lastVisit=0;
  if(packet.self.shopVisit&&packet.self.shopVisit!==lastVisit){
    lastVisit=packet.self.shopVisit;
    if(packet.self.atShop&&!me.down){
      stopInput();show('world-map',false);show('pack',true);refreshPack(true,true);
    }
  }
  const weapon=weaponFor(me), relic=weapon.signature??weapon.relic;
  show('relic-hud',!!relic);
  if(relic){
    const cd=(packet.self.cooldown.relic??0)-packet.time;
    setText('relic-hud',relic.name+' · '+(cd>0?cd.toFixed(1)+'s':'Ready'));
  }
  revivePrompt(me.down?null:packet.nearby);
  touchHUD.update(me.down?null:packet.nearby);
  const useButton=$('touch-interact');
  const action=!me.down&&packet.nearby?.kind==='offering'?(packet.nearby.cursed?'Cleanse':'Pray'):'';
  if((useButton.dataset.obeliskAction??'')!==action){
    useButton.dataset.obeliskAction=action;
    useButton.setAttribute('aria-label',action==='Cleanse'?'Cleanse Cursed Obelisk':action||'Interact');
    if(action)useButton.querySelector('span').textContent=action;
  }
  if(packet.nearby&&!me.down)setText('interact-text',interactionText(packet.nearby));
  show('interact',!!packet.nearby&&!me.down&&packet.nearby.kind!=='loot'&&!groundTooltip.focus);
  $('interact').style.color=packet.nearby?.kind==='loot'?(RARITIES[packet.nearby.rarity]?.color??'#e2c581'):'';
  const chargeButton=abilityNodes.charge;
  {}
  if(chargeButton){
    chargeButton.hidden=!weapon.chargeTime;
    chargeButton.disabled=!weapon.chargeTime;
    chargeButton.style.setProperty('--ability-color',weapon.accent);
    chargeButton.dataset.charging=String(!!me.charging);
    const hint=me.beast?'Claw Whirl':weapon.chargeName??'This weapon has no charged attack';
    if(chargeButton.dataset.controlHint!==hint){
      chargeButton.dataset.controlHint=hint;
      updateControlHints();
    }
    chargeButton.setAttribute('aria-label',hint+' (hold and release '+controlLabel(firstBind('charge'))+')');
  }
  for(const [key,button] of Object.entries(abilityNodes)){
    const left=Math.max(0,(packet.self.cooldown[key]??0)-packet.time);
    const max={charge:.9,attack:CLASSES[me.classId].rate*weapon.rateScale,skill:CLASSES[me.classId].cooldown,ultimate:25,roll:1.12}[key]??1;
    button.querySelector('.cooldown').style.height=key==='charge'&&me.charging?(1-(me.charge??0))*100+'%':Math.min(100,left/max*100)+'%';
    const count=button.querySelector('.cooldown-text');
    const value=key==='charge'&&me.charging?(me.charge>=.99?'MAX':Math.round(me.charge*100)+'%'):key==='flask'?packet.self.flasks:left>.2&&key!=='attack'?Math.ceil(left):'';
    if(count.textContent!==String(value))count.textContent=value;
  }
  const boss=packet.enemies.find(e=>e.kind==='boss');
  setScoreScene(scoreScene(packet.zone,boss));
  show('boss-hud',!!boss);
  syncStatusHUD(me,boss,packet.time);
  if(boss){
    const widow=packet.zone==='salt',saint=packet.zone==='ash';
    const phases=saint?['The Penitent','The Unbound','The Living Furnace']:widow?['The Net','The Undertow','The Black Tide']:['Rootbound','The Unfettered','Last Dark'];
    setText('boss-name',saint?TEMPLES[2].boss:widow?TEMPLES[1].boss:ENEMIES.boss.name);
    const arriving=packet.time<boss.summonUntil;
    const tell=saint?saintRead(boss,packet.time):widow?widowRead(boss,packet.time):bossRead(boss,packet.time);
    const field=boss.cast?.field;
    setText('boss-warning',arriving?'The arena seals · Find the jade openings':field&&boss.castUntil>packet.time?
      (tell.split(' · ')[0]||floorName(field,packet.zone))+' · Stand in jade':tell);
    setText('boss-phase','Phase '+boss.phase+'/3 · '+phases[boss.phase-1]);
    const bossForm=boss.cast?.charge?'Contact':boss.cast?.waves?'Projectile':'Area';
    const bossDamage=typeLabel(hostileDamageProfile({...boss,zone:packet.zone},{damageForm:bossForm,attackMode:boss.cast?.mode}));
    $('boss-warning').title=bossDamage;
    $('boss-warning').setAttribute('aria-label',[$('boss-warning').textContent,bossDamage].filter(Boolean).join(' | '));
    $('boss-hud').dataset.phase=String(boss.phase);
    const regenerating=boss.transitionUntil>packet.time;
    const value=Math.max(0,Math.min(1,boss.hp/boss.maxHp));
    for(const [index,color] of ['green','yellow','red'].entries()){
      const phase=index+1;$('boss-health-'+color).style.width=(phase<boss.phase?0:phase===boss.phase?100*value:100)+'%';
    }
    $('boss-hud').dataset.regenerating=String(regenerating);
    $('boss-hud').querySelector('.boss-meter').setAttribute('aria-valuenow',String(Math.round(value*100)));
    setText('boss-health-text',regenerating?'Regenerating…':Math.ceil(boss.hp).toLocaleString()+' / '+boss.maxHp.toLocaleString());
  }
  const nearbyEnc=fight??packet.requiredAreas?.find(a=>a.zone===packet.zone&&a.status!=='cleared'&&distance(a,me)<a.radius+4);
  const pin=pinnedObjective(packet);
  setText('mini-landmark',nearbyEnc?nearbyEnc.badge+' · '+nearbyEnc.name:pin?'◆ '+pin.name:REGIONS[packet.zone].name);
  $('mini-landmark').style.color=nearbyEnc?.color??pin?.color??'';
  drawParty(packet.party);
  const note=packet.notes.at(-1);
  if(note?.id!==lastNote){
    lastNote=note?.id;
    $('feed').replaceChildren(...packet.notes.slice(-2).map(n=>{
      // Use the original note and site ID, including those in older saves.
      const site=packet.progress.shrines?.find(s=>n.text.startsWith(s.name+' '));
      if(!site)return create('p',null,n.text);
      const suffix=n.text.slice(site.name.length);
      const received=packet.claimedShrines?.includes(site.id)&&/^\s+[·•]\s+/.test(suffix);
      const title=(site.cursed&&received?'Cleansed ':'')+obeliskTitle(site.name);
      return create('p',null,title+(received?' · Blessing · '+suffix.replace(/^\s+[·•]\s+/,''):suffix));
    }));
  }
  if(!levelLoad)refreshMinimap(packet);
  if(!$('world-map').hidden)refreshMap();
  if(!$('pack').hidden)refreshPack();
  if(packet.wipe&&!wipeOverlay){
    wipeOverlay=true;
    stopInput();
    drawOutcome(false);
  }else if(!packet.wipe&&wipeOverlay){
    wipeOverlay=false;
    if(!packet.completed)show('outcome',false);
  }
  if(packet.completed&&!showedWin){
    showedWin=true;stopInput();if(controls.open)controls.close();for(const id of ['pack','world-map','upgrade-panel','campfire-vote'])show(id,false);drawOutcome(true);beginRestoration(packet);
    // Use this client's hero and the restored altar in the authoritative run frame.
    // Capturing this frame preserves the reward if the player leaves immediately.
    const land=TEMPLES[chapterIndex(packet)].land;
    difficultyQueue=difficultyQueue.then(()=>updateDifficultyProgress(localStorage,navigator.locks,difficultyProgress,packet)).then(result=>{difficultyProgress=result.profile;selectChapter(selectedChapter);roomListKey='';if(state?.runId===packet.runId&&state.completed&&result.earned){show('difficulty-clear-reward',true);setText('difficulty-clear-reward',result.unlocked?difficultyFor(result.unlocked).name+' unlocked for '+land+'!':'Lightless cleared! All '+land+' difficulties completed.');}if(!result.saved&&state?.runId===packet.runId){show('difficulty-clear-reward',true);setText('difficulty-clear-reward','Difficulty progress cannot be saved in this browser.');}});
    transactClassProgress(p=>completeFromSnapshot(p,packet)).then(result=>{
      if(state?.runId===packet.runId&&state.completed&&showedWin){
        show('class-unlock-reward',true);
        setText('class-unlock-reward',(result.earned?'First '+land+' clear with '+CLASSES[me.classId].name+'!':CLASSES[me.classId].name+' already cleared '+land+'.')+(result.saved?'':' Progress cannot be saved in this browser.'));
      }
      if(!state){updateClassCards();if(!$('save-panel').hidden)saveManager.refresh();}
    });
  }
  if(packet.completed&&showedWin)updateCycleVote(packet);
}

function updateCycleVote(packet){
  if(!packet.cycleVote)return;
  const {required,yes}=packet.cycleVote,again=$('cycle-again'),quit=$('cycle-quit');if(!again||!quit)return;
  const ritualLocked=!!finale||packet.restorationRemaining>0;
  again.disabled=ritualLocked||cycleSending||packet.cycleQuit||yes.includes(packet.me);quit.disabled=ritualLocked||cycleSending||packet.cycleQuit;
  setText('cycle-vote-status',ritualLocked?'The temple light is being restored.':packet.cycleQuit?'Returning the party to the main menu…':yes.includes(packet.me)?'Waiting for the party. '+yes.length+' / '+required.length+' voted Play Again.':yes.length+' / '+required.length+' voted Play Again. Everyone must agree.');
  const names=required.map(id=>(packet.party.find(p=>p.id===id)?.name??'Player')+' — '+(yes.includes(id)?'Ready':'Deciding'));
  setText('cycle-vote-party',names.join(' · '));
  if(!ritualLocked&&packet.cycleQuit&&!cycleQuitTimer){const id=packet.runId;cycleQuitTimer=setTimeout(()=>{if(state?.runId===id&&state.cycleQuit)void leave();},events instanceof BrowserHostTransport&&events.hosting&&!events.solo?2700:450);}
}
async function castCycleVote(again){
  const packet=state;if(!packet?.cycleVote||packet.cycleQuit||cycleSending||finale||packet.restorationRemaining>0)return;
  cycleSending=true;updateCycleVote(packet);
  try{await syncMetaRewards(packet,true);await difficultyQueue;if(state?.runId===packet.runId)await command(again?'cycleAgain':'cycleQuit',{runId:packet.runId});}
  catch(error){if(state?.runId===packet.runId)setText('cycle-vote-status',error.message);}
  finally{if(state?.runId===packet.runId){cycleSending=false;updateCycleVote(state);}}
}

function updateExpeditionResults(packet,profile=metaProfile){
  const drawPortrait=id=>{const canvas=create('canvas');canvas.width=144;canvas.height=124;const ctx=canvas.getContext('2d');ctx.scale(2,2);const paint=()=>{ctx.clearRect(0,0,72,62);ctx.imageSmoothingEnabled=false;drawHero(ctx,34,58,id,{classId:id,weaponId:weaponFor({classId:id}).id,runTime:0});};paint();art.artReady?.then(paint);return canvas;};
  renderExpeditionResults($('expedition-results'),packet,{drawPortrait,localReward:metaRewardSummary(profile,packet)});
}
function drawOutcome(won){
  show('difficulty-clear-reward',false);
  show('outcome',true);
  $('outcome').classList.toggle('expedition-cleared',won);$('outcome').classList.toggle('sanctuary-reveal',won&&chapterIndex(state)===0);show('expedition-results',won);if(won)updateExpeditionResults(state);
  show('class-unlock-reward',false);show('meta-run-reward',false);
  if(won){show('meta-run-reward',true);setText('meta-run-reward',metaRewardText(state));}
  const chapter=chapterIndex(state);
  setText('outcome-kicker',won?'CHAPTER '+roman[chapter]+' COMPLETE':'THE PARTY FELL');
  setText('outcome-title',won?(chapter===2?'Embers of Dawn':chapter===1?'The Tide Recedes':'First Light Restored'):'Darkness closed in');
  setText('outcome-text',won?(chapter===2?'The Furnace Saint has fallen. A single flame burns for the lost in the Temple of Ash.':chapter===1?'The Brine Widow has fallen. The bells of the Temple of Salt guide ships home.':'Morcant has fallen. Hollowwood’s temple is lit.')+' Expedition time '+timeText(state.completed)+'.':'Regroup at the last fire with your gear and completed objectives.');
  const list=$('temple-list');list.replaceChildren();
  if(won){
    const next=state.nextCycleMultipliers??{health:1.5,damage:1.25,reward:1.5},mult=n=>'×'+Number(n.toFixed(2));
    const stats=create('div','cycle-stat-grid');
    for(const [name,n] of [['Enemy health',next.health],['Enemy damage',next.damage],['XP, gold & Lightshard gains',next.reward]]){const cell=create('div','cycle-stat');cell.append(create('strong',null,mult(n)),create('small',null,name));stats.append(cell);}
    list.append(create('h3','cycle-heading',TEMPLES[chapter].land+' · Cycle '+((state.cycle??1)+1)),stats);
    const details=create('div','cycle-reset-list');
    for(const [name,text] of [['Keep','Character level, permanent Boons and card, class and difficulty unlocks.'],['Reset','XP progress, gear, cards, sigils, potions, gold, flasks to permanent capacity, seals, campfires, map and timer.']]){const row=create('div');row.append(create('b',null,name),create('span',null,text));details.append(row);}
    list.append(details);
    const status=create('p','cycle-vote-status');status.id='cycle-vote-status';status.setAttribute('role','status');
    const party=create('p','cycle-vote-party');party.id='cycle-vote-party';
    list.append(status,party);
  }
  const action=create('button','gold',won?'Play Again':'Regroup');
  action.id=won?'cycle-again':'outcome-regroup';
  action.onclick=()=>won?void castCycleVote(true):queue('retry');
  const exit=create('button','plain',won?'Quit':'Leave expedition');
  if(won)exit.id='cycle-quit';
  exit.onclick=won?()=>void castCycleVote(false):requestLeave;
  $('outcome-actions').replaceChildren(action,exit);
  if(won)updateCycleVote(state);
  action.focus({preventScroll:true});
}
function refreshMap(){
  const key=state.zone;
  const points=mapPoints(key,state.progress,state.requiredAreas),statusFor=p=>sealMapStatus(p,state,(state.requiredAreas??[]).find(a=>a.sealId===p.id));
  const legendKey=key+points.map(p=>p.id+':'+(p.kind==='seal'?statusFor(p):p.label)).join('-');
  if($('map-legend').dataset.zone!==legendKey){
    $('map-legend').dataset.zone=legendKey;
    setText('map-title',REGIONS[key].name);
    $('map-legend').replaceChildren(...points.filter(p=>p.label).map(p=>{
      const row=create('span'),icon=create('i');let label=p.label;if(p.kind==='seal'){const status=statusFor(p),style=SEAL_MARKER_STYLES[status];icon.dataset.seal=status;icon.style.setProperty('--seal-color',p.color??style.color);label+=' — '+(key==='coast'?({ready:'Unlit',fighting:'Under attack',prerequisite:'Guarded',broken:'Lit'})[status]:style.label);}else icon.style.background=p.color;row.append(icon,document.createTextNode(label));return row;
    }));
  }
  drawMap($('large-map'),state,true);
}
const inventory=createInventory({command,drawHero});
function refreshPack(open=false,trade=false){
  inventory.render(state,open,trade);
  renderUpgradeBuild($('pack-upgrade-build'),state?.self?.upgradeRanks);
  const padMode=device==='pad';
  const label=a=>bindings[device][a].filter(Boolean).map(token=>controlLabel(token,true,padMode?family():'generic')).join(' / ')||'Unbound';
  const shoulders=controlLabel(firstBind('ultimate','pad'),true)+' / '+controlLabel(firstBind('skill','pad'),true);
  const nativeTouch=document.documentElement.dataset.mobileNative==='true'&&!padMode;
  const touchLabels={attack:'Attack',charge:'Charge',roll:'Dodge',flask:'Flask',skill:'Skill',ultimate:'Ultimate',abilityGuide:'Build'};
  inventory.explain(padMode,castOnPress,Object.fromEntries(['attack','charge','roll','flask','skill','ultimate','abilityGuide'].map(k=>[k,nativeTouch?touchLabels[k]:controlLabel(firstBind(k),true)])));
  inventory.hints(padMode,label('equipItem'),padMode?label('roll'):'Esc',label('switchShop'),shoulders,label('salvageItem'),padMode?label('interact'):'Enter');
}
const groundTooltip=createGroundLootTooltip($('ground-loot-preview'));
function currentGroundFocus(me){return state.nearby?.kind==='revive'?null:groundLootFocus(state,me,view.project,mouse,device==='pad'||touchAim||touchHUD.compact.matches);}
function updateGroundTooltip(me){
 const focus=!state.loot?.length||!me||me.down||activePanel()||document.hidden?null:currentGroundFocus(me);
 if(!focus){if(groundTooltip.focus)groundTooltip.hide();show('interact',!!state?.nearby&&state.nearby.kind!=='loot'&&!!me&&!me.down&&!activePanel());return;}
 // The projected hero and the actual visible HUD take precedence over loot text.
 const p=view.project(me.x,me.y),blocked=[{left:p.x-44,right:p.x+44,top:p.y-105,bottom:p.y+14}];
 for(const n of document.querySelectorAll('.game-header,.quest-hud,.right-hud,.lower-hud,.boss-hud:not([hidden]),#eclipse-banner:not([hidden])')){
   if(!n.getClientRects().length)continue;const r=n.getBoundingClientRect();
   if(r.width&&r.height)blocked.push({left:r.left-5,right:r.right+5,top:r.top-5,bottom:r.bottom+5});
 }
 const pickup=firstBind('interact'),labels=a=>touchHUD.compact.matches&&device!=='pad'?'Tap':bindings[device][a].filter(Boolean).map(t=>controlLabel(t,true)).join(' / ');
 groundTooltip.render(state,me,focus,view.project,{pickupKey:touchHUD.compact.matches&&device!=='pad'?'Tap':pickup?controlLabel(pickup,true):'Use',equipKey:labels('equipGround'),salvageKey:labels('salvageGround'),blocked,viewport:{width:innerWidth,height:innerHeight}});
 show('interact',false);
}

function openPanel(id){
  if(id==='world-map'){toggleMinimap();return;}
  const target=$(id),open=target.hidden;
  show('pack',false);show('world-map',false);
  target.hidden=!open;
  stopInput();
  if(open){
    if(id==='pack')refreshPack(true);
    else{refreshMap();target.querySelector('.close').focus();}
  }else canvas.focus();
}
function menuHeading(){
  const solo=state?.party.length===1;
  setText('menu-state',!state?'Halflight':solo?'Solo · Paused':'Co-op · Game continues');
  setText('controls-title',state?'Expedition menu':'Settings');
  setText('close-help',state?'Resume':'Done');show('menu-resource-summary',!!state);
}
function openHelp(){
  menuHeading();
  show('leave-run',!!state);show('save-run-exit',canSaveRun());if(!runSlotBusy)show('run-save-status',false);
  syncEffectsVolume();
  syncAutoAttack();
  if(!controls.open){
    profile=device;
    renderBindings(true);
    controls.showModal();
    controls.querySelector('.binding-scroll').scrollTop=0;
    controls.querySelector('.control-body').scrollTop=0;
    stopInput();
    $('close-help').focus({preventScroll:true});
  }
}
$('front-help').onclick=$('gear-help').onclick=openHelp;
$('close-help').onclick=()=>{if(!runSlotBusy)controls.close();};
controls.addEventListener('cancel',e=>{if(runSlotBusy)e.preventDefault();});
controls.addEventListener('close',()=>{
  endCapture();
  if(state){stopInput();canvas.focus({preventScroll:true});}
});
function syncEffectsVolume(){
  const value=muted?0:effectsVolume;
  $('effects-volume').value=String(value);
  setText('effects-volume-value',value+'%');
  setText('sound-toggle',muted?'Enable effects':'Mute effects');
  $('sound-toggle').setAttribute('aria-pressed',String(muted));
}
function setEffectsVolume(value){
  effectsVolume=Math.max(0,Math.min(100,Number(value)||0));
  if(effectsVolume>0)previousEffectsVolume=effectsVolume;
  muted=effectsVolume===0;
  if(muted){combat?.reset?.();if(state)combatTimeline.discard(state);}
  setPreference();unlockSound();combat?.setVolume(effectsVolume/100);combat?.mute(muted);syncEffectsVolume();
}
$('effects-volume').oninput=()=>setEffectsVolume($('effects-volume').value);
$('sound-toggle').onclick=()=>setEffectsVolume(muted?(effectsVolume||previousEffectsVolume):0);
syncEffectsVolume();
function syncAutoAttack(){
  for(const id of ['auto-attack-setting','auto-attack-hud'])$(id).setAttribute('aria-pressed',String(autoAttack));
  setText('auto-attack-state',autoAttack?'On':'Off');
  setText('auto-attack-hud-state',autoAttack?'ON':'OFF');
}
function toggleAutoAttack(){
  autoAttack=!autoAttack;lastAutoAttack=-Infinity;
  setPreference();syncAutoAttack();unlockSound();input(true);
}
$('auto-attack-setting').onclick=$('auto-attack-hud').onclick=toggleAutoAttack;
syncAutoAttack();
let minimapKey='',hoverSite=null;
function routeCaption(packet){
  if(!minimapExpanded)return;
  const me=packet.party.find(p=>p.id===packet.me);
  const site=hoverSite??nearestObjective(packet,me);
  const box=$('mini-route');
  if(!site||packet.progress.seals[site.id]){box.hidden=true;return;}
  const tasks=(packet.requiredAreas??[]).filter(a=>a.objectiveId===site.id).sort((a,b)=>a.badge.localeCompare(b.badge));
  box.hidden=false;
  box.style.setProperty('--pair-color',site.color);
  setText('mini-route-title',site.pair+' · '+site.name+(pinnedObjective(packet)?.id===site.id?'  ◆':''));
  for(let i=0;i<2;i++){
    const a=tasks[i],line=$('mini-route-'+i);
    const text=a?a.badge+'  '+a.name+(a.status==='cleared'?'  ✓':a.zone!==packet.zone?'  ·  '+REGIONS[a.zone].name:'  ·  '+a.remaining+' left'):'';
    if(line.textContent!==text)line.textContent=text;
    line.classList.toggle('done',a?.status==='cleared');
  }
}
let miniAt=-Infinity;
function refreshMinimap(packet,force=false){
  const now=performance.now();
  if(mobileBudget&&!force&&!minimapExpanded&&now-miniAt<180)return;
  miniAt=now;
  const mini=$('minimap');
  if(!mini.getClientRects().length)return;
  // Counts, sites, gates and moving party markers are the only changing map
  // layers. Ignore ordinary animation, projectile and damage updates.
  const key=JSON.stringify([packet.runId,packet.zone,mini.width,mini.clientWidth,packet.progress,packet.sealRequirements,packet.claimedShrines,
    packet.requiredAreas?.map(a=>[a.id,a.status,a.remaining,a.total]),
    packet.party.map(p=>[p.id,p.zone,p.connected,Math.round(p.x*4),Math.round(p.y*4)])]);
  if(!force&&key===minimapKey)return;
  minimapKey=key;
  drawMap(mini,packet,minimapExpanded);
  routeCaption(packet);
}
function toggleMinimap(force){minimapExpanded=typeof force==='boolean'?force:!minimapExpanded;const mini=$('minimap');$('mini-button').dataset.expanded=String(minimapExpanded);$('mini-button').setAttribute('aria-pressed',String(minimapExpanded));$('map-button').setAttribute('aria-pressed',String(minimapExpanded));hoverSite=null;mini.width=minimapExpanded?538:196;mini.height=minimapExpanded?494:166;if(state)refreshMinimap(state,true);}
$('map-button').onclick=()=>toggleMinimap();
$('minimap').addEventListener('pointermove',event=>{
  if(!minimapExpanded||!state||event.pointerType==='touch')return;
  const target=mapSiteAt($('minimap'),state,event);
  if(hoverSite?.id!==target?.id){hoverSite=target;routeCaption(state);}
});
$('minimap').addEventListener('pointerleave',()=>{hoverSite=null;if(state)routeCaption(state);});
$('mini-button').onclick=event=>{
  if(minimapExpanded&&state&&event.target===$('minimap')){
    const site=mapSiteAt($('minimap'),state,event);
    pinObjective(state,pinnedObjective(state)?.id===site?.id?null:site);
  }
  toggleMinimap();
};
$('close-map').onclick=()=>toggleMinimap(false);
$('bag-button').onclick=$('close-pack').onclick=()=>openPanel('pack');
touchTap($('touch-interact'),'interact');
touchTap($('touch-salvage'),'salvageGround');
touchTap($('touch-equip'),'equipGround');
$('cast-mode').value=castOnPress?'press':'release';
$('cast-mode').onchange=()=>{
  castOnPress=$('cast-mode').value==='press';castModeExplicit=true;updateMoveHints();
  casts.cancel();setPreference();
};

function saveBindings(){
  write(localStorage,'halflight-demo-controls-v1',{...bindings,groundMouseVersion:1,controlVersion:CONTROL_VERSION});
  updateControlHints();
}
let bindingsDrawn='';
function renderBindings(reuse=false){
  const stamp=JSON.stringify([profile,bindings[profile],layout,detectedPad,padStatus]);
  if(reuse===true&&stamp===bindingsDrawn&&$('binding-list').childElementCount)return;
  bindingsDrawn=stamp;
  $('keyboard-profile').setAttribute('aria-pressed',String(profile==='desktop'));
  $('controller-profile').setAttribute('aria-pressed',String(profile==='pad'));
  controls.dataset.profile=profile;
  const diagram=$('controller-map');
  diagram.hidden=profile!=='pad';
  if(!diagram.hidden){
    $('layout-choice').value=layout;
    $('layout-choice').options[0].textContent='Auto · '+({ps:'PlayStation',xbox:'Xbox',generic:'Standard'})[detectedPad];
    drawBindings($('pad-illustration'),bindings.pad,family());
  }
  setText('controls-guide',profile==='desktop'
    ?'Select a slot, then press a key, click a mouse button or scroll to rebind.'
    :'Choose a slot, then press a button or move a stick to rebind.');
  show('controller-status',profile==='pad');
  if(profile==='pad')setText('controller-status',padStatus);
  const groups=CONTROL_GROUPS.map(group=>{
    const field=create('fieldset','binding-group');
    field.append(create('legend',null,group.name));
    for(const [action,label] of group.actions){
      const row=create('div','binding-row');
      row.append(create('span',null,label));
      bindings[profile][action].forEach((token,slot)=>{
        const button=create('button','plain binding-button',controlLabel(token));
        button.type='button';
        button.dataset.binding=action+':'+slot;
        button.dataset.empty=String(!token);
        button.setAttribute('aria-label',label+' · '+(slot?'alternate':'primary')+' · '+controlLabel(token));
        if(profile==='pad'){
          const highlight=()=>{
            $('pad-illustration').showMapping(token);
            diagram.querySelectorAll('[data-code]').forEach(node=>node.classList.toggle('lit',node.dataset.code.split(' ').includes(token)));
          };
          button.onfocus=highlight;
          button.onpointermove=()=>{if(device!=='pad')highlight();};
          button.onblur=()=>diagram.querySelectorAll('.lit').forEach(node=>node.classList.remove('lit'));
          button.onpointerleave=()=>{if(device!=='pad')button.onblur();};
        }
        button.onclick=()=>beginCapture(action,slot,button);
        row.append(button);
      });
      field.append(row);
    }
    return field;
  });
  const left=create('div','bind-column'),right=create('div','bind-column');
  // Mouse position already aims on keyboard/mouse. Keep legacy mappings and controller aiming intact.
  if(profile==='desktop')left.append(groups[0],groups[4]);
  else left.append(groups[0],groups[1],groups[4]);
  right.append(groups[2],groups[3]);
  $('binding-list').replaceChildren(left,right);
}
function captureStatus(message){
  setText('binding-prompt',message);
  show('binding-capture',true);
}
function beginCapture(action,slot,button){
  endCapture();
  capture={device:profile,action,slot,button};
  button.dataset.listening='true';
  const name=actionLabels[action];
  captureStatus(profile==='desktop'
    ?'Waiting for an input for '+name+'. Press Shift+Esc to cancel.'
    :'Waiting for a controller input for '+name+'. Press Esc on the keyboard to cancel.');
  show('binding-clear',true);
  show('binding-cancel',true);
  stopInput();
}
function endCapture(){
  if(capture)delete capture.button.dataset.listening;
  capture=null;
  show('binding-capture',false);
}
function completeCapture(token){
  if(!capture)return;
  const {device:target,action,slot}=capture;
  const swap=assignControl(bindings,target,action,slot,token);
  endCapture();
  saveBindings();
  renderBindings();
  const assigned=$('binding-list').querySelector('[data-binding="'+action+':'+slot+'"]');
  assigned.focus({preventScroll:true});
  const changed=bindingText(action,slot);
  captureStatus(changed+(swap&&swap!==action?' · Swapped with '+actionLabels[swap]:''));
  show('binding-clear',false);
  show('binding-cancel',false);
  assigned.scrollIntoView({block:'nearest'});
}
function bindingText(action,slot){
  return actionLabels[action]+' · '+controlLabel(bindings[profile][action][slot]);
}
function selectProfile(next){
  endCapture();
  profile=next;
  renderBindings();
  controls.querySelector('.binding-scroll').scrollTop=0;
  controls.querySelector('.control-body').scrollTop=0;
}
function updatePadLayout(){
  updateControlHints();
  if(state&&!$('pack').hidden)refreshPack();
  if(controls.open&&profile==='pad'&&!capture){
    const focused=document.activeElement.dataset.binding;
    renderBindings();
    if(focused)$('binding-list').querySelector('[data-binding="'+focused+'"]')?.focus();
  }
}
$('layout-choice').onchange=()=>{
  layout=$('layout-choice').value;
  write(localStorage,'halflight-demo-layout',layout);
  updatePadLayout();
};
$('keyboard-profile').onclick=()=>selectProfile('desktop');
$('controller-profile').onclick=()=>selectProfile('pad');
$('binding-cancel').onclick=()=>{const previous=capture?.button;endCapture();previous?.focus();};
$('binding-clear').onclick=()=>completeCapture(null);
$('reset-bindings').onclick=()=>{
  endCapture();
  bindings[profile]=defaultControls(profile);
  saveBindings();
  renderBindings();
  captureStatus('Default bindings restored.');
  show('binding-clear',false);
  show('binding-cancel',false);
};

function activePanel(){
  if($('draft-exit-dialog').open)return $('draft-exit-dialog');
  if($('leave-confirm-dialog').open)return $('leave-confirm-dialog');
  if(finale)return restorationDialog;
  if(shrinePanel.dialog.open)return shrinePanel.dialog;
  if(levelLoad)return $('level-loading');
  if($('leave-confirm-dialog').open)return $('leave-confirm-dialog');
  if(controls.open)return controls;
  if(!state)return $('front');
  if(!$('outcome').hidden)return $('outcome');
  if(!$('campfire-vote').hidden)return $('campfire-vote');
  if(!$('upgrade-panel').hidden)return $('upgrade-panel');
  if(!$('pack').hidden)return $('pack');
  return null;
}
function stopInput(hard=false){
  casts.cancel();castPoint=null;dragPoint=null;chargeThumb=null;chargePointer=null;movePointer=null;canvasPointers.clear();castPointers.clear();castAims.clear();
  for(const token of keys)if(hard||!continuousActions.has(actionFor(token)))keys.delete(token);
  queuedRevive=null;presses.clear();queuedLootTargets.clear();attackHolds.clear();chargeHeld=false;cancelCharge=true;
  stick={x:0,y:0};$('touch-stick').firstElementChild.style.transform='';
  for(const [action,value] of Object.entries(padInput))if(value>.1&&(hard||!continuousActions.has(action)))padReleaseGate.add(action);
  padInput=hard?{}:Object.fromEntries(Object.entries(padInput).filter(([action])=>continuousActions.has(action)));
  input(true);
}
// Keep discrete taps while a previous input packet is still travelling.
let queuedRevive=null;
function queue(key){
  unlockSound();
  if(key==='interact'&&state?.nearby?.kind==='revive'){
    const id=state.nearby.id;
    if(queuedRevive?.id!==id)queuedRevive={id,taps:0};
    queuedRevive.taps=Math.min(8,queuedRevive.taps+1);
    input(true);return;
  }
  if((key==='interact'||key==='equipGround'||key==='salvageGround')&&!presses.has(key)){
    const me=state?.party.find(p=>p.id===state.me),focus=me&&!activePanel()?currentGroundFocus(me):null;
    if(key==='equipGround'||key==='salvageGround'){
      // Pin the highlighted item at press time, including controller and touch.
      // A stale request must never salvage the next item in a pile.
      const id=focus?.drop.id??(touchHUD.compact.matches&&state?.nearby?.kind==='loot'?state.nearby.id:null);
      if(!Number.isSafeInteger(id)||!inSalvageRange(me,focus?.drop??state.loot?.find(d=>d.id===id)))return;
      queuedLootTargets.set(key,id);
    }else queuedLootTargets.set(key,focus?.drop.id??null);
  }
  presses.add(key);input(true);
}
function castTarget(me,action=null){
  const point=castPointers.has(action)?castPointers.get(action).aim:action?null:dragPoint;
  const relative=point?.relative?thumbAim(me,point.dx,point.dy):null;
  const values=device==='pad'?padInput:desktopValues(bindings.desktop,keys);
  const movement=screenVector(values);
  const aimed=Math.hypot(...Object.values(screenVector(values,AIM_ACTIONS)))>.02;
  const target=relative??(point&&!point.relative?view.pointer(point.x,point.y):aimFor(me,values,movement.x+stick.x,movement.y+stick.y,!action));
  if(me.classId==='keeper'&&(action==='skill'||action==='ultimate')){
    const automatic=(!point||point.relative&&!relative)&&(device==='pad'||touchAim)&&!aimed;
    return healingTarget(me,state.party,automatic?null:target,action==='ultimate',state.progress,device==='pad'&&aimed);
  }
  return target;
}
function commitCast(action){
  if(!action||activePanel()||document.hidden)return;
  const me=state.party.find(p=>p.id===state.me);
  if(!me||me.down)return;
  // Lock the release position even when the previous input is in flight.
  const target=castTarget(me,action);
  castAims.set(action,{x:target.x,y:target.y,healing:me.classId==='keeper'});
  queue(action);
}
function beginCast(action,source,onPress=castOnPress){
  if(!available(state?.self?.level??1,action))return;
  unlockSound();commitCast(casts.begin(action,source,onPress));
}
function endCast(source){commitCast(casts.release(source));}
function aimFor(me,values,x=0,y=0,weapon=false){
  if(chargeThumb&&chargeHeld&&weapon){
    const aimed=thumbAim(me,chargeThumb.dx,chargeThumb.dy);
    if(aimed)return aimed;
  }
  const digitalAim=screenVector(values,AIM_ACTIONS),strength=Math.hypot(digitalAim.x,digitalAim.y);
  if(strength>.02){
    const dx=digitalAim.x+digitalAim.y*1.9,dy=digitalAim.y*1.9-digitalAim.x;
    const gain=(1.5+10.5*strength)/Math.hypot(dx,dy);
    return {x:me.x+dx*gain,y:me.y+dy*gain};
  }
  if(touchAim||device==='pad'){
    const target=state.enemies.reduce((best,e)=>!best||distance(me,e)<distance(me,best)?e:best,null);
    if(target&&distance(me,target)<Math.max(13,CLASSES[me.classId].range*weaponFor(me).rangeScale))return target;
    if(Math.hypot(x,y)>.05){const v=screenToWorldInput(x,y);return {x:me.x+v.x*5.657,y:me.y+v.y*5.657};}
    return {x:me.x+Math.cos(me.facing??0)*5,y:me.y+Math.sin(me.facing??0)*5};
  }
  return view.pointer(mouse.x,mouse.y,weapon);
}
function input(force=false){
  if(!state||!session||inFlight||levelLoad)return;
  const me=state.party.find(p=>p.id===state.me);
  if(!me)return;
  const blocked=!!activePanel()||document.hidden;
  const desktop=desktopValues(bindings.desktop,keys);
  const values=Object.fromEntries(Object.entries(desktop).map(([action,value])=>[action,Math.max(value,padInput[action]??0)]));
  const movement=screenVector(values);
  const x=blocked?0:movement.x+stick.x,y=blocked?0:movement.y+stick.y;
  const sending=[...presses].filter(key=>!blocked||key==='retry');
  const firstCast=castPoint?null:sending.find(key=>castAims.has(key));
  const deferredCasts=sending.filter(key=>castAims.has(key)&&key!==firstCast);
  for(const action of deferredCasts)sending.splice(sending.indexOf(action),1);
  const actionAim=firstCast?castAims.get(firstCast):castPoint;
  const aim=actionAim&&!actionAim.healing?actionAim:blocked?{x:0,y:0}:aimFor(me,values,x,y,true),worldMove=screenToWorldInput(x,y);
  const revival=!blocked&&!me.down&&state.nearby?.kind==='revive'&&queuedRevive?.id===state.nearby.id?queuedRevive:null;
  queuedRevive=null;
  if(revival)sending.unshift(...Array(revival.taps).fill('interact'));
  const lootActions=sending.filter(k=>queuedLootTargets.has(k)),lootTarget=lootActions.length?queuedLootTargets.get(lootActions[0]):null;
  const deferredLoot=lootActions.filter(k=>queuedLootTargets.get(k)!==lootTarget);
  for(const action of deferredLoot)sending.splice(sending.indexOf(action),1);
  const now=performance.now();
  const auto=autoAttackReady({enabled:autoAttack,blocked:blocked||cancelCharge,focused:document.hasFocus(),held:values.attack>.48||attackHolds.size>0,charging:chargeHeld||values.charge>.48||me.charging,rolling:me.rolling,down:me.down,casting:!!casts.preview,otherAction:sending.length>0,time:state.time,cooldown:state.self.cooldown.attack??0,now,last:lastAutoAttack});
  if(auto||sending.includes('attack'))lastAutoAttack=now;
  const payload={menuOpen:blocked,...(Number.isFinite(aim.weaponAngle)?{weaponAngle:aim.weaponAngle}:{}),...(revival?{reviveTargetId:revival.id}:{}),x:worldMove.x,y:worldMove.y,aimX:Math.round(aim.x*100)/100,aimY:Math.round(aim.y*100)/100,...(actionAim?.healing?{healAimX:actionAim.x,healAimY:actionAim.y}:{}),...(Number.isSafeInteger(lootTarget)?{lootTargetId:lootTarget}:{}),attack:auto||sending.includes('attack'),charge:!blocked&&!cancelCharge&&(chargeHeld||values.charge>.48),cancelCharge:blocked||cancelCharge,press:auto?[...sending,'attack']:sending};
  const key=JSON.stringify(payload);
  if(!force&&!x&&!y&&!payload.attack&&!payload.charge&&!cancelCharge&&!sending.length&&key===lastInput)return;
  const sentAim=castPoint;
  lastInput=key;presses.clear();if(firstCast)castAims.delete(firstCast);for(const action of deferredCasts)presses.add(action);for(const action of deferredLoot)presses.add(action);for(const action of sending)queuedLootTargets.delete(action);if(blocked)queuedLootTargets.clear();castPoint=null;inFlight=true;cancelCharge=false;
  command('input',{input:payload}).catch(()=>{
    lastInput='';
    if(payload.cancelCharge)cancelCharge=true;
    if(!activePanel()){
      if(!castPoint)castPoint=sentAim;
      if(firstCast&&!castAims.has(firstCast))castAims.set(firstCast,actionAim);
      if(revival){
        sending.splice(0,revival.taps);
        if(state?.nearby?.kind==='revive'&&state.nearby.id===revival.id){
          queuedRevive={id:revival.id,taps:Math.min(8,revival.taps+(queuedRevive?.taps??0))};
        }
      }
      for(const action of sending){if(lootActions.includes(action)&&!queuedLootTargets.has(action))queuedLootTargets.set(action,lootTarget);presses.add(action);}
    }
  }).finally(()=>{inFlight=false;});
}
const immediateActions=new Set(['attack','roll','interact','equipGround','salvageGround','flask','autoAttack']);
const interfaceActions=new Set(['menu','gear','map','zoomIn','zoomOut']);
const zoomActions=new Set(['zoomIn','zoomOut']);
const modifierKeys=new Set(['Alt','Control','Meta','Shift']);
function actionFor(token){
  return CONTROL_ACTIONS.find(([action])=>!PACK_ACTIONS.includes(action)&&bindings.desktop[action].includes(token))?.[0];
}
function packShortcut(action){
  if(!$('gift').hidden||!action)return false;
  if(action==='abilityGuide'){inventory.toggleGuide();return true;}
  if(inventory.reading)return true;
  if(action==='switchShop'){
    if(!$('trade-switch').hidden&&!inventory.confirming)$('trade-switch').click();
  }else if(action==='equipItem')inventory.quick();
  else if(action==='salvageItem')inventory.salvage();
  else return false;
  return true;
}
const packBinding=token=>PACK_ACTIONS.find(action=>bindings.desktop[action].includes(token));
function closePanel(panel){
  if(panel===$('draft-exit-dialog')){panel.close();return true;}
  if(panel===$('front')&&selectionCatalog){void closeSelectionCatalog();return true;}
  if(panel===$('leave-confirm-dialog')){cancelLeave();return true;}
  if(panel===$('campfire-vote')){answerCampfire(false);return true;}
  if(panel===$('front')&&(isPreparing()||lobby)){backFromSelection();return true;}
  if(panel===$('front')&&$('front').dataset.draftPage!=='home'){if(!$('draft-back').hidden)$('draft-back').click();else goTitleFlow('home');return true;}
  if(panel===$('upgrade-panel'))return true;
  if(panel===$('pack')&&inventory.cancel())return true;
  if(panel===controls){controls.close();return true;}
  if(panel===$('pack')||panel===$('world-map')){openPanel(panel.id);return true;}
  return false;
}
function adjustCameraZoom(action){
  // The existing settings slider owns persistence, viewport clamping and
  // native camera revision. Starting at its effective value also respects
  // the tighter portrait/elevated safe floor without erasing saved zoom.
  const slider=$('camera-zoom');
  if(!slider||!zoomActions.has(action))return;
  const current=Number(slider.value),next=Math.max(Number(slider.min),Math.min(Number(slider.max),current+(action==='zoomIn'?1:-1)*Number(slider.step)));
  if(!Number.isFinite(next)||next===current)return;
  slider.value=String(next);slider.dispatchEvent(new Event('input',{bubbles:true}));
}
function handleAction(action){
  if(levelLoad)return;
  const panel=activePanel();
  if(action==='menu'){
    if(!panel)menuFeedback.confirm();
    if(!closePanel(panel))openHelp();
    return;
  }
  if(!state||panel===controls||panel===$('outcome')||panel===$('upgrade-panel'))return;
  if(zoomActions.has(action)){if(!panel)adjustCameraZoom(action);return;}
  if(action==='map')toggleMinimap();
  else if(action==='gear')openPanel('pack');
  else if(!panel&&action==='autoAttack')toggleAutoAttack();
  else if(!panel&&immediateActions.has(action))queue(action);
}
function desktopDown(token,action){
  useDevice('desktop');
  touchAim=false;
  keys.add(token);
  if(action==='attack'||action==='charge')unlockSound();
  if(secondaryActions.includes(action))beginCast(action,token);
  else if(interfaceActions.has(action)||immediateActions.has(action))handleAction(action);
  else input(true);
}
function desktopUp(token){
  if(!keys.delete(token))return;
  if(secondaryActions.includes(actionFor(token)))endCast(token);
  else input(true);
}
document.addEventListener('keydown',e=>{
  // Tab never leaks into browser focus traversal. The inventory shortcut is
  // still remappable; only its currently bound token may toggle/dismiss UI.
  if(e.key==='Tab'||e.code==='Tab'){
    e.preventDefault();e.stopImmediatePropagation();
    if(capture){if(capture.device==='desktop'&&!e.repeat)completeCapture(eventKey(e));return;}
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||levelLoad||e.target.closest?.('input,textarea,select,[contenteditable]')||!state)return;
    const token=eventKey(e),action=actionFor(token),panel=activePanel();
    // Never dismiss pause/settings or mandatory reward/restoration screens.
    if(panel===controls||panel===$('upgrade-panel')||panel===$('outcome')||finale&&panel!==$('leave-confirm-dialog'))return;
    if(panel===$('pack')&&packBinding(token)&&$('gift').hidden&&!inventory.confirming&&!inventory.reading){
      packShortcut(packBinding(token));return;
    }
    if(action==='gear'){
      if(shrinePanel.dialog.open){shrinePanel.close();return;}
      if(panel){closePanel(panel);return;}
      desktopDown(token,action);return;
    }
    // An explicitly rebound Tab action is honored in its own valid context;
    // an unbound Tab remains consumed without taking over another shortcut.
    if(!panel&&action)desktopDown(token,action);
    else if(panel===$('pack')&&action==='map')toggleMinimap();
    return;
  }
  if(shrinePanel.dialog.open){shrinePanel.keyboard(e);return;}
  if(finale&&!$('leave-confirm-dialog').open){
    if(e.target===$('restoration-leave')&&(e.key==='Enter'||e.key===' '))return;
    e.preventDefault();e.stopImmediatePropagation();return;
  }
  if(levelLoad)return;
  if(!e.repeat&&!capture)useDevice('desktop');
  const token=eventKey(e);
  if(capture){
    if(e.key==='Escape'&&(capture.device==='pad'||e.shiftKey)){
      e.preventDefault();e.stopImmediatePropagation();$('binding-cancel').click();
    }else if(capture.device==='desktop'&&!e.repeat){
      e.preventDefault();e.stopImmediatePropagation();
      if(!modifierKeys.has(e.key))completeCapture(token);
    }
    return;
  }
  if((e.ctrlKey||e.metaKey||e.altKey)&&!['Alt','Control','Meta'].includes(e.key))return;
  const action=actionFor(token);
  // With Tab captured by the game, keyboard arrows still provide deliberate
  // navigation in title and pause menus. Built-in form controls/tab lists
  // retain their own directional keys so sliders, selects and typing work.
  const keyboardPanel=activePanel(),arrowDir=({'ArrowLeft':[-1,0],'ArrowRight':[1,0],'ArrowUp':[0,-1],'ArrowDown':[0,1]})[e.key];
  if(arrowDir&&(keyboardPanel===$('front')||keyboardPanel===controls)&&!e.target.closest?.('input,select,textarea,[contenteditable],[role=tab]')){
    e.preventDefault();e.stopImmediatePropagation();navigatePad(keyboardPanel,...arrowDir);return;
  }
  if(state&&activePanel()&&continuousActions.has(action)&&!e.target.closest?.('input,textarea,[contenteditable]'))keys.add(token);
  if(activePanel()===$('campfire-vote')){
    if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)$(e.key==='Enter'?'campfire-yes':'campfire-no').click();}
    else{e.preventDefault();e.stopImmediatePropagation();}
    return;
  }
  if(!state&&(!$('meta-panel').hidden||!$('cards-panel').hidden||!$('save-panel').hidden)&&!controls.open){if(frontTabIds.includes(e.target?.id)&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;if(e.key==='Escape'){e.preventDefault();if(!e.repeat){if(selectionCatalog)void closeSelectionCatalog();else $('draft-back').click();}return;}const dir={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[action]??({'ArrowLeft':[-1,0],'ArrowRight':[1,0],'ArrowUp':[0,-1],'ArrowDown':[0,1]}[e.key]);if(dir){e.preventDefault();navigatePad($('front'),...dir);}return;}
  if(activePanel()===$('upgrade-panel')){
    if(upgradeRevealing){e.preventDefault();e.stopImmediatePropagation();return;}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&$('upgrade-panel').contains(document.activeElement)&&document.activeElement.matches('button:not(:disabled)'))document.activeElement.click();return;}
    if(e.key==='Escape'){e.preventDefault();return;}
    const dir={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[action]??({'ArrowLeft':[-1,0],'ArrowRight':[1,0],'ArrowUp':[0,-1],'ArrowDown':[0,1]}[e.key]);
    if(dir){e.preventDefault();navigatePad($('upgrade-panel'),...dir);return;}
    return;
  }
  if(activePanel()===$('pack')){
    if(e.target.id==='gift-amount'&&e.key!=='Escape')return;
    if(inventory.reading){
      if(e.key==='Escape'||packBinding(token)==='abilityGuide'){e.preventDefault();if(!e.repeat)inventory.toggleGuide(false);return;}
      if(['up','down','left','right'].includes(action)){
        e.preventDefault();inventory.jump(e.shiftKey||action==='up'||action==='left'?-1:1);
      }
      return;
    }
    if(inventory.confirming){
      e.preventDefault();
      if(!e.repeat){
        if(packBinding(token)==='salvageItem')inventory.approve();
        else if(e.key==='Escape'||action==='menu')inventory.cancel();
        else if(e.key==='Enter'){
          const choice=e.target.closest?.('.salvage-confirm-buttons button');
          if(choice)choice.click();
        }
      }
      return;
    }
    const shortcut=packBinding(token);
    if(shortcut&&$('gift').hidden){
      e.preventDefault();
      if(!e.repeat)packShortcut(shortcut);
      return;
    }
    const dir={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[action];
    if(dir){e.preventDefault();navigatePad($('pack'),...dir);return;}
    if(e.key==='Enter'&&e.target.matches('.pack-item')){
      e.preventDefault();if(!e.repeat)inventory.quick();return;
    }
    if(e.key==='Escape'){e.preventDefault();if(!e.repeat)closePanel($('pack'));return;}
  }
  if(!action||e.target.closest?.('input,textarea,[contenteditable]'))return;
  const panel=activePanel();
  // Camera zoom shortcuts are gameplay-only. Tab is consumed above.
  if(panel&&zoomActions.has(action))return;
  if(panel&&!interfaceActions.has(action))return;
  if(panel&&!state&&panel!==controls&&action!=='menu')return;
  if(panel===controls&&action!=='menu')return;
  if(panel&&e.target instanceof HTMLButtonElement&&(e.key===' '||e.key==='Enter'))return;
  e.preventDefault();
  if(!e.repeat&&!keys.has(token))desktopDown(token,action);
},true);
document.addEventListener('keyup',e=>{
  if(activePanel()===$('upgrade-panel')&&(e.key===' '||e.key==='Enter'))e.preventDefault();
  const token=eventKey(e);
  if(capture?.device==='desktop'&&modifierKeys.has(e.key)){
    e.preventDefault();completeCapture(token);
  }
  desktopUp(token);
});
document.addEventListener('mousedown',e=>{
  if(capture?.device==='desktop'&&!e.target.closest?.('#binding-capture')){
    e.preventDefault();e.stopImmediatePropagation();
    ignoreClickUntil=performance.now()+350;
    completeCapture('mouse:'+e.button);
    return;
  }
  const token='mouse:'+e.button,action=actionFor(token);
  if(activePanel()===$('pack')&&$('gift').hidden&&inventory.confirming&&e.button!==0&&packBinding(token)==='salvageItem'){
    e.preventDefault();inventory.approve();return;
  }
  if(activePanel()===$('pack')&&$('gift').hidden&&e.target.closest('.pack-item')&&packBinding(token)){
    e.preventDefault();
    if(!inventory.confirming){
      inventory.focus(e.target.closest('.pack-item'));
      packShortcut(packBinding(token));
    }
    return;
  }
  if(e.target!==canvas||!state)return;
  const panel=activePanel();
  if(panel&&!interfaceActions.has(action)){if(e.button===0)closePanel(panel);return;}
  if(!action)return;
  mouse={x:e.clientX,y:e.clientY};
  e.preventDefault();
  if(action==='salvageGround'){
    const me=state.party.find(p=>p.id===state.me);
    if(!groundLootFocus(state,me,view.project,mouse)?.explicit)return;
  }
  desktopDown(token,action);
},true);
document.addEventListener('mouseup',e=>{
  if(device==='desktop')mouse={x:e.clientX,y:e.clientY};
  desktopUp('mouse:'+e.button);
});
document.addEventListener('pointerdown',e=>{if(activePanel()===$('upgrade-panel'))upgradePointerReady=!upgradeRevealing&&!!e.target.closest('button:not(:disabled)');},true);
document.addEventListener('pointercancel',()=>{upgradePointerReady=false;},true);
document.addEventListener('click',e=>{
  if(activePanel()===$('upgrade-panel')&&$('upgrade-panel').contains(e.target)){
    const blocked=upgradeRevealing||(e.detail>0&&!upgradePointerReady);upgradePointerReady=false;
    if(blocked){e.preventDefault();e.stopImmediatePropagation();return;}
  }
  if(e.detail&&performance.now()<ignoreClickUntil){e.preventDefault();e.stopImmediatePropagation();}
},true);
document.addEventListener('contextmenu',e=>{
  if(e.target===canvas||capture||performance.now()<ignoreClickUntil)e.preventDefault();
});
document.addEventListener('auxclick',e=>{if(e.target===canvas&&actionFor('mouse:'+e.button))e.preventDefault();});
const wheelRelease=new Map();
document.addEventListener('wheel',e=>{
  if(!e.deltaY)return;
  const token='wheel:'+Math.sign(e.deltaY);
  if(capture?.device==='desktop'){
    e.preventDefault();completeCapture(token);return;
  }
  if(activePanel()===$('pack')&&$('gift').hidden&&packBinding(token)){
    e.preventDefault();
    if(!wheelRelease.has(token)){
      if(inventory.confirming){if(packBinding(token)==='salvageItem')inventory.approve();}
      else packShortcut(packBinding(token));
    }
    clearTimeout(wheelRelease.get(token));
    wheelRelease.set(token,setTimeout(()=>wheelRelease.delete(token),170));
    return;
  }
  if(e.target!==canvas||activePanel()||e.ctrlKey||e.metaKey||e.altKey)return;
  const action=actionFor(token);
  if(!action)return;
  e.preventDefault();
  if(zoomActions.has(action)){useDevice('desktop');handleAction(action);return;}
  if(!keys.has(token))desktopDown(token,action);
  clearTimeout(wheelRelease.get(token));
  wheelRelease.set(token,setTimeout(()=>{desktopUp(token);wheelRelease.delete(token);},115));
},{passive:false});
window.addEventListener('blur',()=>stopInput(true));
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    stopInput(true);
    combat?.reset?.();
    if(state)combatTimeline.discard(state);
  }
});
document.addEventListener('pointerdown',()=>useDevice('desktop'),true);
document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||capture)return;
  if(device==='pad'){
    pointerTravel+=Math.hypot(e.movementX||0,e.movementY||0);
    if(pointerTravel<6)return;
  }
  useDevice('desktop');
  if(state&&!activePanel()){mouse={x:e.clientX,y:e.clientY};touchAim=false;}
},true);
canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||e.button!==0)return;
  e.preventDefault();
  const panel=activePanel();
  if(panel){closePanel(panel);return;}
  canvasPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});syncTouchAim();
  canvas.setPointerCapture(e.pointerId);attackHolds.add('canvas:'+e.pointerId);queue('attack');
});
canvas.addEventListener('pointermove',e=>{if(canvasPointers.has(e.pointerId)){canvasPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});syncTouchAim();}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(attackHolds.delete('canvas:'+e.pointerId)){canvasPointers.delete(e.pointerId);syncTouchAim();input(true);}});
const pad=$('touch-stick');
function movePad(e){
  const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,m=Math.hypot(dx,dy);
  // A small radial dead zone ignores accidental near-center touch drift;
  // travel scales with the visible joystick rather than a fixed pixel radius.
  const travel=Math.max(27,r.width*.31),dead=travel*.13,strength=m>dead?Math.min(1,(m-dead)/(travel-dead)):0;
  stick=m?{x:dx/m*strength,y:dy/m*strength}:{x:0,y:0};const knob=r.width*.26;pad.firstElementChild.style.transform='translate('+stick.x*knob+'px,'+stick.y*knob+'px)';
  syncTouchAim();
}
pad.onpointerdown=e=>{if(activePanel()||movePointer!==null)return;e.preventDefault();movePointer=e.pointerId;pad.setPointerCapture(e.pointerId);unlockSound();movePad(e);input(true);};
pad.onpointermove=e=>{if(movePointer===e.pointerId)movePad(e);};
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(movePointer!==e.pointerId)return;movePointer=null;stick={x:0,y:0};pad.firstElementChild.style.transform='';input(true);};

function setPadStatus(message){
  if(padStatus===message)return;
  padStatus=message;
  if(controls.open&&profile==='pad')setText('controller-status',message);
}
function menuItems(panel){
  return [...panel.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href],[data-inventory-read],[data-catalog-focus]')]
    .filter(element=>!element.closest('[hidden]')&&element.getClientRects().length);
}
function focusMenu(panel,items){
  if(panel===$('pack')&&$('gift').hidden){inventory.focus(panel.querySelector('[data-select][aria-pressed=true]')??inventory.first());return;}
  if(panel===$('front')&&inSelection()&&$('class-unlock-confirm').hidden&&$('selection-leave-confirm').hidden){
    const available=items.filter(item=>item.dataset.selectable==='true');
    const card=available.find(item=>item.dataset.classId===selectedClass)??available[0];
    if(card){card.focus();return;}
  }
  const preferred=panel===$('front')&&choosingChapter()?cards[selectedChapter]:panel===$('front')?$( !$('save-panel').hidden?'save-open':!$('cards-panel').hidden?'cards-open':!$('meta-panel').hidden?'meta-open':lobby?'lobby-action':partyMode==='join'?'join':partyMode==='solo'?(soloSelecting?'solo-start':'solo-continue'):'host'):null;
  (items.includes(preferred)?preferred:items[0])?.focus();
}
function navigatePad(panel,x,y){
  const items=menuItems(panel);
  if(!items.length)return;
  const current=document.activeElement;
  if(!items.includes(current)){focusMenu(panel,items);return;}
  const horizontal=Math.abs(x)>Math.abs(y);
  const direction=Math.sign(horizontal?x:y);
  if((panel===controls||current.id==='menu-music-volume')&&horizontal&&current.matches('input[type=range]')){
    const before=current.value;
    if(direction>0)current.stepUp();else current.stepDown();
    if(current.value!==before)current.dispatchEvent(new Event('input',{bubbles:true}));
    return;
  }
  const rect=current.getBoundingClientRect(),cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
  let next=null,cost=Infinity;
  for(const item of items){
    if(item===current)continue;
    const r=item.getBoundingClientRect(),dx=r.x+r.width/2-cx,dy=r.y+r.height/2-cy;
    const primary=(horizontal?dx:dy)*direction,cross=Math.abs(horizontal?dy:dx);
    if(primary<5)continue;
    const score=primary+cross*2.35;
    if(score<cost){next=item;cost=score;}
  }
  if(panel===controls&&!horizontal&&direction>0){
    if(current===$('layout-choice')||current===$('keyboard-profile')||current===$('controller-profile')){
      if(items.includes($('auto-attack-setting')))next=$('auto-attack-setting');
    }
  }
  if(panel===controls&&!horizontal&&current.dataset.binding){
    const [,slot]=current.dataset.binding.split(':');
    const column=current.closest('.bind-column');
    const options=[...column.querySelectorAll('[data-binding$=":'+slot+'"]')];
    const sibling=options[options.indexOf(current)+direction];
    if(sibling)next=sibling;
    else if(direction>0&&column.nextElementSibling&&column.nextElementSibling.offsetLeft===column.offsetLeft)next=column.nextElementSibling.querySelector('button');
    else if(direction<0&&column.previousElementSibling&&column.previousElementSibling.offsetLeft===column.offsetLeft)next=[...column.previousElementSibling.querySelectorAll('button')].at(-1);
    else next=direction>0?$('reset-bindings'):$(profile==='pad'?'controller-profile':'keyboard-profile');
  }
  if(panel===$('pack'))inventory.focus(next);
  else next?.focus();
}
let menuCursor=null,menuCursorPoint={x:0,y:0},cursorScope=null,cursorAt=0,cursorTarget=null,cursorDpad='',menuNavMode='cursor';
function setMenuNav(mode){menuNavMode=mode;if(document.documentElement.dataset.menuNav!==mode)document.documentElement.dataset.menuNav=mode;}
function clearMenuCursor(){if(menuCursor)menuCursor.hidden=true;if(cursorTarget)cursorTarget.removeAttribute('data-cursor-hover');cursorTarget=null;cursorScope=null;cursorAt=0;cursorDpad='';setMenuNav('cursor');}
function centerCursorOn(item){if(!item)return;const r=item.getBoundingClientRect();if(r.width&&r.height){menuCursorPoint={x:r.left+r.width/2,y:r.top+r.height/2};}}
function scrollMenuBy(scope,amount){
 if(!scope||Math.abs(amount)<.001)return;
 const target=document.elementFromPoint(menuCursorPoint.x,menuCursorPoint.y);
 let node=target&&scope.contains(target)?target:scope;
 while(node&&node!==document.body){
  const style=getComputedStyle(node),canScroll=node.scrollHeight>node.clientHeight+8&&/auto|scroll/.test(style.overflowY);
  if(canScroll&&(amount>0?node.scrollTop<node.scrollHeight-node.clientHeight-.5:node.scrollTop>.5)){node.scrollTop+=amount;return;}
  if(node===scope)break;
  node=node.parentElement;
 }
 if(scope===$('front'))window.scrollBy({top:amount,behavior:'instant'});
}
function scrollCursor(scope,direction,dt){scrollMenuBy(scope,direction*520*dt);}
function cursorTargetAt(scope){
 const hovered=document.elementFromPoint(menuCursorPoint.x,menuCursorPoint.y)?.closest('button,input,select,a[href],[data-inspect-card]');
 return hovered&&scope.contains(hovered)&&!hovered.disabled&&!hovered.closest('[hidden]')?hovered:null;
}
function positionMenuCursor(scope,gamepad,now){
 if(!scope||device!=='pad'){clearMenuCursor();return;}
 if(!menuCursor){menuCursor=create('div','pad-menu-cursor');menuCursor.id='pad-menu-cursor';menuCursor.setAttribute('aria-hidden','true');}
 const parent=scope instanceof HTMLDialogElement?scope:document.body;if(menuCursor.parentElement!==parent)parent.append(menuCursor);
 if(cursorScope!==scope){cursorScope=scope;cursorAt=now;cursorDpad='';setMenuNav('cursor');const items=menuItems(scope);centerCursorOn(items.includes(document.activeElement)?document.activeElement:items[0]);if(scope.contains(document.activeElement)&&!document.activeElement.matches('input[type=text],textarea'))document.activeElement.blur();}
 const dt=Math.max(0,Math.min(.05,(now-cursorAt)/1000));cursorAt=now;
 scrollMenuBy(scope,analogScrollDelta(gamepad.axes,dt));
 const r=scope instanceof HTMLDialogElement?scope.getBoundingClientRect():{left:0,top:0,right:innerWidth,bottom:innerHeight};
 const bounds={left:Math.max(10,r.left+10),right:Math.min(innerWidth-10,r.right-10),top:Math.max(10,r.top+10),bottom:Math.min(innerHeight-10,r.bottom-10)};
 const point=cursorStep(menuCursorPoint,gamepad.axes,dt,bounds);menuCursorPoint={x:point.x,y:point.y};
 if(point.moving){
  if(menuNavMode==='dpad')setMenuNav('cursor');
  if(scope.contains(document.activeElement)&&!document.activeElement.matches('input[type=text],textarea'))document.activeElement.blur();
  const y=gamepad.axes?.[1]??0;if(point.y>bounds.bottom-38&&y>.45)scrollCursor(scope,1,dt);else if(point.y<bounds.top+38&&y<-.45)scrollCursor(scope,-1,dt);
 }
 const dpadX=Number(!!gamepad.buttons[15]?.pressed)-Number(!!gamepad.buttons[14]?.pressed),dpadY=Number(!!gamepad.buttons[13]?.pressed)-Number(!!gamepad.buttons[12]?.pressed),key=dpadX+','+dpadY;
 if(!point.moving&&(dpadX||dpadY)){
  if(key!==cursorDpad||now-lastPadNavigation>230){
   const oldFocus=document.activeElement,oldValue=oldFocus?.value;setMenuNav('dpad');if(scope===$('pack')&&inventory.reading)inventory.jump(Math.sign(dpadX||dpadY));else navigatePad(scope,dpadX,dpadY);if(document.activeElement!==oldFocus||oldFocus?.value!==oldValue)menuFeedback.navigate();
   centerCursorOn(document.activeElement);menuCursorPoint.x=Math.max(bounds.left,Math.min(bounds.right,menuCursorPoint.x));menuCursorPoint.y=Math.max(bounds.top,Math.min(bounds.bottom,menuCursorPoint.y));lastPadNavigation=now;
  }cursorDpad=key;
 }else cursorDpad='';
 if(menuNavMode==='dpad'){menuCursor.hidden=true;cursorTarget=null;return;}
 const target=cursorTargetAt(scope);
 if(target!==cursorTarget){cursorTarget=target;if(point.moving)menuFeedback.hover(target);if(scope===$('pack'))inventory.hover(target);else if(scope===$('front')&&target?.dataset.classId)previewClass(target.dataset.classId);}
 menuCursor.hidden=false;menuCursor.dataset.hover=String(!!target);menuCursor.style.left=menuCursorPoint.x+'px';menuCursor.style.top=menuCursorPoint.y+'px';

}
function selectCursorTarget(scope){
 const active=document.activeElement;const target=menuNavMode==='dpad'?(scope.contains(active)&&!active.disabled?active:null):cursorTargetAt(scope);if(!target)return;
 if(menuNavMode==='dpad'||target.matches('input:not([type=range]),textarea'))target.focus({preventScroll:true});
 if(target instanceof HTMLSelectElement){target.selectedIndex=(target.selectedIndex+1)%target.options.length;target.dispatchEvent(new Event('change',{bubbles:true}));}
 else if(target.matches('input[type=range]')){const r=target.getBoundingClientRect(),min=Number(target.min||0),max=Number(target.max||100),step=Number(target.step||1);target.value=String(min+Math.round((Math.max(0,Math.min(1,(menuCursorPoint.x-r.left)/r.width))*(max-min))/step)*step);target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}));}
 else target.click();
}

let expeditionHint=null;
function expeditionAction(){
  if(['home','upgrades','boons','cards','progress','selection-boons','selection-cards'].includes($('front').dataset.draftPage))return null;
  if(pending||readyPending||classChangePending||classUnlockChoice||classUnlockPending||saveManager.busy||
    !$('class-unlock-confirm').hidden||!$('selection-leave-confirm').hidden||!$('save-preview').hidden||
    document.body.hasAttribute('data-loading')||document.querySelector('dialog[open]'))return null;
  if(choosingChapter())return canChooseChapter()?$('chapter-next'):null;
  if(lobby){
    const host=lobby.id===lobby.host;
    if(!lobby.preparing)return host?$('lobby-action'):null;
    const self=lobby.players.find(p=>p.id===lobby.id);
    if(!self?.classId||self.classId!==selectedClass)return null;
    if(!self.ready)return $(host?'host-ready':'lobby-action');
    // Waiting players never accidentally unready. Embark is enabled by
    // drawLobby only when the full party has chosen a class and readied up.
    return host?$('lobby-action'):null;
  }
  if(session)return null;
  if(soloSelecting)return $('solo-start');
  if(partyMode==='solo')return savedRunHeader?$('resume-expedition'):$('solo-continue');
  if(!meName.value.trim())return null;
  return partyMode==='host'?$('host'):roomCode.value.trim()?$('join'):null;
}
function expeditionPad(scope,newTokens){
  const play=scope===$('front')&&!state&&!levelLoad&&!capture&&device==='pad'&&!$('front-play').hidden;
  let button=play?expeditionAction():null;
  if(button&&(button.disabled||button.closest('[hidden]')))button=null;
  if(expeditionHint!==button){
    if(expeditionHint)delete expeditionHint.dataset.hfProceed;
    expeditionHint=button;
  }
  if(button){
    const label=family()==='ps'?'Options':family()==='xbox'?'☰ Menu':'Start';
    if(button.dataset.hfProceed!==label)button.dataset.hfProceed=label;
  }
  // Show a back hint without changing the accessible button text.
  if(play&&isPreparing()){
    const back=$(choosingChapter()?'chapter-back':'selection-back');
    const label=family()==='ps'?'○':'B';
    if(back.dataset.hfBack!==label)back.dataset.hfBack=label;
  }
  // Slate Special_Right, DualSense Options and XInput Menu all use slot 9.
  // Use the physical edge like the A/B menu controls, even if gameplay is rebound.
  if(!play||!newTokens.has('button:9'))return false;
  if(button&&button.getClientRects().length)button.click();
  // Consume Start while waiting, including during confirmations. Back is B.
  return !!button||!!lobby||isPreparing()||pending||!!session||!!document.querySelector('dialog[open]')||document.body.hasAttribute('data-loading');
}

function pollGamepad(now){
  if(document.hidden||!gamepadAvailable)return;
  let gamepads;
  try{
    if(!navigator.getGamepads){
      gamepadAvailable=false;
      setPadStatus('Controller access is unavailable here. Try a browser with Gamepad support at localhost or over HTTPS.');
      return;
    }
    gamepads=Array.from(navigator.getGamepads()).filter(p=>p?.connected);
  }catch{
    gamepadAvailable=false;
    setPadStatus('The browser blocked controller access. Try localhost or HTTPS.');
    return;
  }
  if(!gamepads.length){
    if(padReady){
      casts.cancel();
      padInput={};padReady=false;suppressPad=false;padReleaseGate.clear();activePad=-1;lastPadTokens.clear();cancelCharge=true;
      detectedPad='generic';updatePadLayout();
      useDevice('desktop');input(true);
    }
    setPadStatus('Connect a controller and press a button to activate it.');
    return;
  }
  let chosen=gamepads.find(p=>p.index===activePad)??gamepads[0];
  let newTokens=new Set();
  for(const controller of gamepads){
    const current=capturePadTokens(controller),previous=lastPadTokens.get(controller.index);
    const added=new Set([...current].filter(token=>!previous?.has(token)));
    lastPadTokens.set(controller.index,current);
    if(added.size&&!newTokens.size){chosen=controller;newTokens=added;}
  }
  if(!padReady||activePad!==chosen.index)padInput={};
  padReady=true;
  activePad=chosen.index;
  const detected=padFamily(chosen.id);
  if(detected!==detectedPad){detectedPad=detected;updatePadLayout();}
  setPadStatus('Controller connected');
  if(capture){
    if(capture.device==='pad'&&newTokens.size){completeCapture(newTokens.values().next().value);suppressPad=true;}
    return;
  }
  const current=padValues(bindings.pad,chosen);
  const upgradeConfirmHeld=!!chosen.buttons?.[0]?.pressed||(current.interact??0)>.18;
  if(suppressPad){for(const [action,value] of Object.entries(current))if(value>.18&&!continuousActions.has(action))padReleaseGate.add(action);suppressPad=false;}
  for(const action of padReleaseGate){if((current[action]??0)<=.18)padReleaseGate.delete(action);else current[action]=0;}
  const previous=padInput;
  padInput=current;
  if(newTokens.size)menuFeedback.padIntent(newTokens);
  const pressed=action=>(current[action]??0)>.48&&(previous[action]??0)<=.48;
  if(newTokens.size||Object.keys(current).some(k=>current[k]>.32&&(previous[k]??0)<=.32))useDevice('pad');
  if(finale&&!$('leave-confirm-dialog').open){
    // Start/Menu may open the explicit quit confirmation. A/B/interact do not skip.
    if(newTokens.has('button:9')||pressed('menu')){requestLeave();suppressPad=true;}
    return;
  }
  if(shrinePanel.dialog.open){
    const priorFocus=document.activeElement;shrinePanel.pad(newTokens,chosen.axes[0],pressed('interact'));if(shrinePanel.dialog.open&&document.activeElement!==priorFocus)menuFeedback.navigate();clearMenuCursor();return;
  }
  const scope=activePanel();
  if(scope===$('front')&&newTokens.has('button:1')&&window.hfCloseMenuMusicVolume?.())return;
  if(scope&&newTokens.has('button:1'))menuFeedback.back();
  if(Math.hypot(chosen.axes?.[0]??0,chosen.axes?.[1]??0)>.2||scope&&Math.abs(chosen.axes?.[3]??0)>.2)useDevice('pad');
  if(scope===$('upgrade-panel')){
    if(upgradeRevealing){upgradePadAwaitNeutral=true;clearMenuCursor();return;}
    if(upgradePadAwaitNeutral){
      if(!upgradeConfirmHeld)upgradePadAwaitNeutral=false;
      else{positionMenuCursor(scope,chosen,now);return;}
    }
  }
  positionMenuCursor(scope,chosen,now);
  if(expeditionPad(scope,newTokens))return;
  // Physical bumpers switch main-menu tabs only while idle. They remain
  // class skill/ultimate in an expedition, and never dismiss confirmation UI.
  const tabCycleAllowed=false&&scope===$('front')&&!state&&!session&&!pending&&!saveManager.busy&&$('save-preview').hidden&&$('class-unlock-confirm').hidden&&!isPreparing();
  const activeTab=frontTabIds.findIndex(id=>$(id).getAttribute('aria-selected')==='true');
  const tabIndex=frontTabIndex(activeTab,frontTabNames.length,newTokens,tabCycleAllowed);
  if(tabIndex!==null){
    selectFrontTab(frontTabNames[tabIndex],true);setMenuNav('dpad');if(menuCursor)menuCursor.hidden=true;return;
  }
  if(scope===$('campfire-vote')){
    // Physical A/B (Cross/Circle on PlayStation) regardless of remapped gameplay.
    // Every physical button has its own rising edge; held buttons never consume a new edge.
    if(newTokens.has('button:0'))$('campfire-yes').click();
    else if(newTokens.has('button:1'))$('campfire-no').click();
    return;
  }
  if(scope===$('pack')&&$('gift').hidden){
    if(inventory.reading){
      if(pressed('roll')||pressed('menu')||pressed('abilityGuide')||pressed('interact'))inventory.toggleGuide(false);
      return;
    }
    if(inventory.confirming){
      if(pressed('roll')||pressed('menu'))inventory.cancel();
      else if(pressed('salvageItem'))inventory.approve();
      return;
    }
    if(packShortcut(PACK_ACTIONS.find(pressed)))return;
  }
  if(pressed('menu')){handleAction('menu');return;}
  if(scope){
    if((newTokens.has('button:1')||pressed('roll'))&&closePanel(scope))return;
    if(scope===$('pack')){
      if(pressed('skill')||pressed('ultimate')){inventory.jump(pressed('skill')?1:-1);return;}
    }
    if(scope===$('pack')&&pressed('map')){toggleMinimap();return;}
    if(newTokens.has('button:0')||pressed('interact'))selectCursorTarget(scope);
    return;
  }
  if(pressed('charge')){unlockSound();input(true);}
  if((previous.charge??0)>.48&&(current.charge??0)<=.48)input(true);
  for(const action of secondaryActions){
    if(pressed(action))beginCast(action,'pad:'+action);
    if((previous[action]??0)>.48&&(current[action]??0)<=.48)endCast('pad:'+action);
  }
  for(const [action] of CONTROL_ACTIONS)if(pressed(action)&&(immediateActions.has(action)||interfaceActions.has(action)))handleAction(action);
}
setInterval(input,25);
let mobileDue=0,perfCount=0,perfAt=0,perfWorst=0,perfLast=0,rawFrames=0,rawStart=0,lastTarget=0,perfIntervals=[],refreshEstimate=0;
const gfx=document.getElementById('mobile-graphics');
if(gfx){
 gfx.parentElement.hidden=false;gfx.value=mobileGraphics();
 const apply=()=>{setMobileGraphics(gfx.value);document.documentElement.dataset.mobileGraphics=gfx.value;};
 apply();gfx.addEventListener('change',apply);
}
let perfReadout=null;
if(mobileBudget&&new URL(location.href).searchParams.get('perf')==='1'){
 perfReadout=document.createElement('output');perfReadout.setAttribute('aria-live','off');
 perfReadout.style.cssText='position:fixed;left:8px;top:76px;z-index:9999;background:#101825dc;color:#ffe0aa;font:11px monospace;padding:4px 6px;pointer-events:none;border-radius:3px';
 document.body.append(perfReadout);
}
function animate(now){
  if(levelLoad){lastFrame=now;mobileDue=0;perfCount=perfAt=perfWorst=perfLast=rawFrames=rawStart=0;requestAnimationFrame(animate);return;}
  if(mobileBudget&&state){if(!rawStart)rawStart=now;rawFrames++;}
  if((mobileBudget||mobileGraphics()==='performance')&&state&&!finale){
    const requested=mobileTargetHz(),target=mobileBudget&&requested===60&&refreshEstimate>=85&&refreshEstimate<98?45:requested;if(target!==lastTarget){mobileDue=0;lastTarget=target;}
    const next=renderDeadline(now,mobileDue,1000/target);mobileDue=next.due;
    if(!next.render){requestAnimationFrame(animate);return;}
  }else mobileDue=0;
  if(mobileBudget&&!state){
    if(perfReadout)perfReadout.hidden=true;
    perfAt=perfCount=perfWorst=perfLast=rawFrames=rawStart=0;perfIntervals=[];
  }
  for(const counter of Object.values(hudCounters))counter.tick(now);
  const dt=Math.min(.045,(now-lastFrame)/1000);
  lastFrame=now;
  pollGamepad(now);
  if(finale){clearMenuCursor();renderRestoration(now);requestAnimationFrame(animate);return;}
  if(device!=='pad'||!activePanel()||document.hidden)clearMenuCursor();
  if(state){
    const me=state.party.find(p=>p.id===state.me);
    const panel=activePanel(),frozen=combatPaused(state,panel);
    combatTimeline.pause(sound,frozen);
    let target=null;
    const preview=me&&!me.down&&!panel?casts.preview:null;
    if((device==='pad'||preview||chargeThumb)&&me&&!me.down&&!panel)target=castTarget(me,preview);
    const shownAt=view.render(state,dt,now/1000,target,preview,events?.hosting===false,frozen);
    // Count completed world render calls, after the draw has been submitted.
    // The browser compositor/device may present fewer frames; never conflate
    // a requestAnimationFrame callback with a completed game draw.
    if(mobileBudget){
      const finished=performance.now();
      if(perfReadout)perfReadout.hidden=false;
      if(perfLast){const interval=finished-perfLast;perfWorst=Math.max(perfWorst,interval);if(perfReadout)perfIntervals.push(interval);}
      perfLast=finished;
      if(!perfAt)perfAt=finished;else perfCount++;
      if(finished-perfAt>=1000){
        const fps=Math.round(perfCount*1000/(finished-perfAt));
        const refresh=Math.round(rawFrames*1000/Math.max(1,now-rawStart));
        refreshEstimate=refresh;
        if(!document.hidden&&!panel&&!frozen)observeMobilePerformance(fps,refresh);
        if(perfReadout){
          perfIntervals.sort((a,b)=>a-b);const p95=perfIntervals[Math.min(perfIntervals.length-1,Math.floor(perfIntervals.length*.95))]??0;
          perfReadout.textContent=fps+' FPS | p95 '+Math.round(p95)+' ms | max '+Math.round(perfWorst)+' ms | '+mobileGraphics()+' '+Math.round(mobileRenderScale()*100)+'%';
          perfIntervals=[];
        }
        perfAt=finished;perfCount=0;perfWorst=0;rawStart=now;rawFrames=0;
      }
    }
    if(!frozen&&!muted&&!document.hidden&&sound?.state==='running'){
      combatTimeline.present(state,me,shownAt,combat);
    }
    updateGroundTooltip(me);
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

setupMenuLayout();
refreshMetaUI();

// Demo-only touch navigation within the existing inventory scroll panel.
for(const button of document.querySelectorAll('[data-pack-section]'))button.addEventListener('click',()=>{const section=document.querySelector(button.dataset.packSection);if(section)section.scrollIntoView({block:'start',behavior:'instant'});});

installMobileNative();
