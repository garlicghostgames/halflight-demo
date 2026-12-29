// Browser-local, anonymous profile progress; this is not an anti-cheat or account service.
export const CLASS_PROGRESS_KEY='halflight-demo-class-progress-v1';
export const STARTER_CLASSES=Object.freeze(["warden","ranger","hexer","shade","keeper"]);
export const LOCKED_CLASSES=Object.freeze([]);
export const CLASS_ROSTER=Object.freeze([...STARTER_CLASSES,...LOCKED_CLASSES]);
// Before chapters had individual rewards, only Hollowwood awarded a token.
// Keep that list in place so old profiles retain both their unlocks and balance.
export const REWARD_CHAPTERS=Object.freeze([1,2]);
export const chapterClassClears=(profile,chapter)=>chapter===1?profile.completed:profile.chapterClears?.[chapter]??[];
export const firstClearCount=profile=>REWARD_CHAPTERS.reduce((count,chapter)=>count+chapterClassClears(profile,chapter).length,0);
function knownUnique(values,allowed){return [...new Set(Array.isArray(values)?values.filter(id=>allowed.includes(id)):[])];}
export function normalizeProgress(value){
  const profile={completed:knownUnique(value?.completed,CLASS_ROSTER)};
  for(const chapter of REWARD_CHAPTERS.slice(1)){
    const cleared=knownUnique(value?.chapterClears?.[chapter],CLASS_ROSTER);
    if(cleared.length)(profile.chapterClears??={})[chapter]=cleared;
  }
  profile.unlocked=knownUnique(value?.unlocked,LOCKED_CLASSES).slice(0,firstClearCount(profile));
  return profile;
}
export const tokenBalance=()=>0;
export const classUnlocked=(profile,id)=>STARTER_CLASSES.includes(id)||profile.unlocked.includes(id);
export function readClassProgress(storage){
  try{return normalizeProgress(JSON.parse(storage.getItem(CLASS_PROGRESS_KEY)||'null'));}
  catch{return normalizeProgress(null);}
}
export function earnClassToken(profile,id,chapter=1){
  if(!REWARD_CHAPTERS.includes(chapter)||!classUnlocked(profile,id))return {profile,earned:false};
  const cleared=chapterClassClears(profile,chapter);
  if(cleared.includes(id))return {profile,earned:false};
  const next=[...cleared,id];
  const updated=chapter===1?{...profile,completed:next}:{...profile,chapterClears:{...profile.chapterClears,[chapter]:next}};
  return {profile:updated,earned:true};
}
export function spendClassToken(profile,id){
  if(!LOCKED_CLASSES.includes(id)||classUnlocked(profile,id)||tokenBalance(profile)<1)return {profile,spent:false};
  return {profile:{...profile,unlocked:[...profile.unlocked,id]},spent:true};
}
export function saveClassProgress(storage,profile){
  try{storage.setItem(CLASS_PROGRESS_KEY,JSON.stringify(normalizeProgress(profile)));return true;}catch{return false;}
}
// Reward from a completed expedition snapshot only (never a defeat, a local
// lobby selection, a preview, or a Morcant kill before the altar is restored).
export function completeFromSnapshot(profile,snapshot){
  const hero=snapshot?.party?.find(p=>p.id===snapshot.me);
  if(!hero||hero.connected===false||!snapshot.progress?.altar||!(snapshot.completed>0))return {profile,earned:false};
  return earnClassToken(profile,hero.classId,snapshot.chapter);
}
// Serialize profile changes where Web Locks are available. On browsers that
// block storage, keep progress in this tab and tell the player it cannot save.
export async function updateClassProgress(storage,lockManager,base,change){
  const update=()=>{
    const stored=readClassProgress(storage);
    const mergeClears=chapter=>[...chapterClassClears(base,chapter),...chapterClassClears(stored,chapter)];
    const chapterClears=Object.fromEntries(REWARD_CHAPTERS.slice(1).map(chapter=>[chapter,mergeClears(chapter)]));
    const merged=normalizeProgress({completed:mergeClears(1),chapterClears,unlocked:[...base.unlocked,...stored.unlocked]});
    const result=change(merged);
    const saved=saveClassProgress(storage,result.profile);
    return {...result,saved};
  };
  if(lockManager?.request){try{return await lockManager.request(CLASS_PROGRESS_KEY,update);}catch{}}
  return update();
}
