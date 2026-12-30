import {META_PROFILE_KEY,normalizeMetaProfile,readMetaProfile} from './meta-progression.js?build=portfolio-demo-shoreline-127';
import {CLASS_PROGRESS_KEY,normalizeProgress,readClassProgress,STARTER_CLASSES,LOCKED_CLASSES,CLASS_ROSTER,tokenBalance,firstClearCount,REWARD_CHAPTERS} from './class-unlocks.js?build=portfolio-demo-shoreline-127';
import {DIFFICULTY_PROGRESS_KEY,normalizeDifficultyProgress,readDifficultyProgress} from './difficulty.js?build=portfolio-demo-shoreline-127';
import {PERMANENT_UPGRADES,sanitizeMetaRanks} from './meta-ranks.js?build=portfolio-demo-shoreline-127';
import {UNLOCKABLE_CARD_IDS,DEFAULT_ABILITY_UNLOCKS,sanitizeAbilityUnlocks} from './card-unlocks.js?build=portfolio-demo-shoreline-127';

// This is a portable, browser-local save, not an account or proof of authenticity.
export const SAVE_KIND='halflight-demo-save',SAVE_VERSION=1,SAVE_MAX_BYTES=64*1024;
export const SAVE_BACKUP_KEY='halflight-demo-pre-import-backup-v1';
const keys=[META_PROFILE_KEY,CLASS_PROGRESS_KEY,DIFFICULTY_PROGRESS_KEY];
const rankCaps=Object.fromEntries(PERMANENT_UPGRADES.map(u=>[u.id,u.max]));
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const same=(v,k)=>plain(v)&&Object.keys(v).length===k.length&&k.every(key=>Object.hasOwn(v,key));
const allowed=(v,ids)=>Array.isArray(v)&&v.length<=ids.length&&new Set(v).size===v.length&&v.every(x=>typeof x==='string'&&ids.includes(x));
function reject(message){throw new Error(message);}
function parseTime(v){
 return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v));
}

export function makePortableSave({metaProfile,classProgress,difficultyProgress},createdAt=new Date().toISOString()){
 const m=normalizeMetaProfile(metaProfile),c=normalizeProgress(classProgress),d=normalizeDifficultyProgress(difficultyProgress);
 return {format:SAVE_KIND,version:SAVE_VERSION,createdAt,progress:{
  balance:m.balance,ranks:sanitizeMetaRanks(m.ranks),lightshardBonusTenths:m.lightshardBonusTenths,
  unlockedAbilityCards:sanitizeAbilityUnlocks(m.unlockedAbilityCards),classes:c,chapters:d}};
}
export function readPortableSave(storage){
 const c=readClassProgress(storage);
 return makePortableSave({metaProfile:readMetaProfile(storage),classProgress:c,difficultyProgress:readDifficultyProgress(storage,c.completed.length)});
}

export function validatePortableSave(value){
 if(!plain(value)||value.format!==SAVE_KIND)reject('This is not a Halflight Portfolio Demo save file.');
 if(value.version!==SAVE_VERSION)reject('This save uses an unsupported version.');
 if(!same(value,['format','version','createdAt','progress'])||!parseTime(value.createdAt))reject('This save has invalid metadata.');
 const p=value.progress;
 if(!same(p,['balance','ranks','lightshardBonusTenths','unlockedAbilityCards','classes','chapters']))reject('This save has an invalid progression record.');
 if(!int(p.balance,0,Number.MAX_SAFE_INTEGER)||!int(p.lightshardBonusTenths,0,9))reject('This save has an invalid Lightshard balance or Radiance carry.');
 if(!plain(p.ranks)||Object.keys(p.ranks).some(id=>!Object.hasOwn(rankCaps,id)||!int(p.ranks[id],1,rankCaps[id])))reject('This save has invalid Boon ranks.');
 if(!allowed(p.unlockedAbilityCards,UNLOCKABLE_CARD_IDS)||DEFAULT_ABILITY_UNLOCKS.some(id=>!p.unlockedAbilityCards.includes(id)))reject('This save has invalid card unlocks.');
 const c=p.classes;
 if(!(same(c,['completed','unlocked'])||same(c,['completed','unlocked','chapterClears'])&&plain(c.chapterClears))||!allowed(c.unlocked,LOCKED_CLASSES))reject('This save has invalid class progress.');
 const playable=[...STARTER_CLASSES,...c.unlocked];
 const later=REWARD_CHAPTERS.slice(1).map(String);
 if(!allowed(c.completed,playable)||Object.entries(c.chapterClears??{}).some(([chapter,ids])=>!later.includes(chapter)||!allowed(ids,playable))||c.unlocked.length>firstClearCount(c))reject('This save has invalid class progress.');
 if(!same(p.chapters,['cleared'])||!plain(p.chapters.cleared)||Object.entries(p.chapters.cleared).some(([id,n])=>!['1','2'].includes(id)||!int(n,1,3)))reject('This save has invalid chapter or difficulty progress.');
 // Normalize with exactly the same bounded helpers as normal gameplay.
 return makePortableSave({metaProfile:{balance:p.balance,ranks:p.ranks,lightshardBonusTenths:p.lightshardBonusTenths,unlockedAbilityCards:p.unlockedAbilityCards},classProgress:c,difficultyProgress:p.chapters},value.createdAt);
}
export function parsePortableSave(text){
 if(typeof text!=='string'||new TextEncoder().encode(text).length>SAVE_MAX_BYTES)reject('Save file is too large (64 KB maximum).');
 let value;try{value=JSON.parse(text)}catch{reject('The save could not be read as JSON.')}
 return validatePortableSave(value);
}
export function saveSummary(save){
 const p=save.progress,c=p.classes;
 return {balance:p.balance,boons:Object.values(p.ranks).reduce((sum,n)=>sum+n,0),cards:p.unlockedAbilityCards.length,classes:STARTER_CLASSES.length+c.unlocked.length,tokens:tokenBalance(c),firstClears:firstClearCount(c),chapterClears:Object.values(p.chapters.cleared).reduce((sum,n)=>sum+n,0),radiance:p.lightshardBonusTenths/10};
}

export function readPreviousBackup(storage){
 try{const raw=storage.getItem(SAVE_BACKUP_KEY);return raw===null?null:parsePortableSave(raw)}catch{return null;}
}
function acquireLocks(manager,ids,work){
 if(!manager?.request||ids.length===0)return Promise.resolve().then(work);
 return manager.request(ids[0],()=>acquireLocks(manager,ids.slice(1),work));
}
export async function replacePortableSave(storage,lockManager,save,beforeWrite=()=>true){
 const incoming=validatePortableSave(save),p=incoming.progress;
 return acquireLocks(lockManager,keys,()=>{
   if(!beforeWrite())reject('Return to the main menu before importing your progress.');
   let originals,previous;
   try{originals=keys.map(key=>storage.getItem(key));previous=readPortableSave(storage);storage.setItem(SAVE_BACKUP_KEY,JSON.stringify(previous));}
   catch{reject('Your current progress could not be backed up. Nothing was replaced. Make room in browser storage and try again.');}
   // Never transfer run IDs. Keep existing destination tombstones to prevent stale local
   // run packets from paying twice; mark an unfinished local claim forfeited on replacement.
   const dest=readMetaProfile(storage),claims={};
   for(const [id,claim] of Object.entries(dest.claims??{}))claims[id]=claim.settled?claim:{...claim,settled:true,forfeited:true};
   const meta=normalizeMetaProfile({balance:p.balance,ranks:p.ranks,lightshardBonusTenths:p.lightshardBonusTenths,unlockedAbilityCards:p.unlockedAbilityCards,claims});
   const values=[meta,p.classes,p.chapters];
   try{
     for(let i=0;i<keys.length;i++)storage.setItem(keys[i],JSON.stringify(values[i]));
     // Storage implementations can silently refuse writes; verify each value before success.
     for(let i=0;i<keys.length;i++)if(storage.getItem(keys[i])!==JSON.stringify(values[i]))throw Error('Storage verification failed');
   }catch{
     let restored=true;
     for(let i=0;i<keys.length;i++)try{if(originals[i]===null)storage.removeItem(keys[i]);else storage.setItem(keys[i],originals[i]);if(storage.getItem(keys[i])!==originals[i])restored=false;}catch{restored=false;}
     reject(restored?'Import failed. Your original progress has been restored.':'Import failed and browser storage could not fully restore the original. Download the previous backup to recover your progress.');
   }
   return {save:incoming,previous};
 });
}
