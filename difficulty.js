export const DIFFICULTIES=Object.freeze({
 halflight:Object.freeze({name:'Halflight',label:'Normal',health:1,damage:1,reward:1,pressure:1,color:'#d7d5be',skull:'plain'}),
 eclipsed:Object.freeze({name:'Eclipsed',label:'Expert',health:1.65,damage:1.35,reward:1.5,pressure:1.25,color:'#eac279',skull:'cracked'}),
 lightless:Object.freeze({name:'Lightless',label:'Nightmare',health:2.5,damage:1.7,reward:2,pressure:1.5,color:'#fd6678',skull:'horned'})
});
export function normalizeDifficulty(id){return typeof id==='string'&&Object.hasOwn(DIFFICULTIES,id)?id:'halflight';}
export function difficultyFor(id){return DIFFICULTIES[normalizeDifficulty(id)];}

// Progress is browser-local, like class unlocks; it is not an authenticated account or anti-cheat proof.
export const DIFFICULTY_PROGRESS_KEY='halflight-demo-difficulty-progress-v1';
const difficultyOrder=Object.keys(DIFFICULTIES);
export function normalizeDifficultyProgress(raw){
 const cleared={};
 for(let chapter=1;chapter<=2;chapter++){
  const n=raw?.cleared?.[chapter];if(Number.isInteger(n)&&n>0)cleared[chapter]=Math.min(3,n);
 }
 return {cleared};
}
export function chapterUnlocked(profile,chapter){return chapter===1||chapter===2&&normalizeDifficultyProgress(profile).cleared[1]>0;}
export function chapterRequirement(chapter){return chapter===1?'Available':chapter===2?'Clear Hollowwood to unlock Drowned Coast.':'This chapter is not included in the portfolio demo.';}
export function difficultyUnlocked(profile,chapter,id){return difficultyOrder.indexOf(normalizeDifficulty(id))<=(normalizeDifficultyProgress(profile).cleared[chapter]??0);}
export function difficultyCleared(profile,chapter,id){return difficultyOrder.indexOf(normalizeDifficulty(id))<(normalizeDifficultyProgress(profile).cleared[chapter]??0);}
export function difficultyRequirement(id){const rank=difficultyOrder.indexOf(normalizeDifficulty(id));return rank>0?'Clear '+difficultyFor(difficultyOrder[rank-1]).name+' on this chapter first.':'';}
export function readDifficultyProgress(storage,legacyClassClears=0){
 try{
  const key=storage.getItem(DIFFICULTY_PROGRESS_KEY);
  if(key!==null)return normalizeDifficultyProgress(JSON.parse(key));
  // Existing pre-difficulty chapter victories count as Normal clears, never higher.
  return {cleared:legacyClassClears>0?{1:1}:{}};
 }catch{return {cleared:{}};}
}
export function difficultyClearFromSnapshot(profile,snapshot){
 const base=normalizeDifficultyProgress(profile),chapter=snapshot?.chapter??1,hero=snapshot?.party?.find(p=>p.id===snapshot.me);
 if(!chapterUnlocked(base,chapter)||!hero||hero.connected===false||!snapshot.progress?.altar||!(snapshot.completed>0))return {profile:base,earned:false};
 const id=normalizeDifficulty(snapshot.difficulty),rank=difficultyOrder.indexOf(id),prior=base.cleared[chapter]??0;
 if(rank!==prior)return {profile:base,earned:false};
 return {profile:{cleared:{...base.cleared,[chapter]:rank+1}},earned:true,unlocked:difficultyOrder[rank+1]??null};
}
export function updateDifficultyProgress(storage,lockManager,base,snapshot){
 const update=()=>{
  const stored=readDifficultyProgress(storage),merged=normalizeDifficultyProgress(base);
  for(const [id,rank] of Object.entries(stored.cleared))merged.cleared[id]=Math.max(merged.cleared[id]??0,rank);
  const result=difficultyClearFromSnapshot(merged,snapshot);
  try{storage.setItem(DIFFICULTY_PROGRESS_KEY,JSON.stringify(result.profile));return {...result,saved:true};}catch{return {...result,saved:false};}
 };
 if(lockManager?.request)return lockManager.request(DIFFICULTY_PROGRESS_KEY,update).catch(update);
 return Promise.resolve(update());
}

// The party can only select chapters and difficulty tiers everyone has earned.
// Summarize shared unlocks so individual save data stays out of lobby packets.
export function sharedDifficultyProgress(profiles){
 const cleared={};
 if(profiles.length)for(let chapter=1;chapter<=2;chapter++){
  const common=Math.min(...profiles.map(p=>p?.cleared?.[chapter]??0));
  if(common>0)cleared[chapter]=common;
 }
 return {cleared};
}

export function prepareExpedition(room,body,progress){
 const stage=room.choosingChapter?'chapters':room.preparing?'characters':'party';
 // Earlier clients sent a single prepare request for the lobby's initial chapter.
 const step=body.step??'characters';
 if(!['party','chapters','characters'].includes(step))return {error:'Unknown preparation step.'};
 if(stage===step)return {unchanged:true};
 if(step==='party'&&stage!=='chapters'||step==='characters'&&body.step&&stage!=='chapters')return {error:'Open the chapter list first.'};
 const chapter=step==='characters'&&stage==='chapters'?body.chapter:room.chapter;
 const difficulty=step==='characters'&&stage==='chapters'?body.difficulty:room.difficulty;
 if(step==='characters'&&stage==='chapters'){
  if(!chapterUnlocked(progress,chapter))return {error:'Choose a chapter unlocked by the whole party.'};
  if(!Object.hasOwn(DIFFICULTIES,difficulty)||!difficultyUnlocked(progress,chapter,difficulty))return {error:'Choose a difficulty unlocked by the whole party.'};
 }
 return {chapter,difficulty,preparing:step!=='party',choosingChapter:step==='chapters'};
}
