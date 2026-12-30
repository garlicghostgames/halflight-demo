import {cycleMultipliers} from './cycle.js?build=portfolio-demo-shoreline-127';
import {difficultyFor} from './difficulty.js?build=portfolio-demo-shoreline-127';
import {PERMANENT_UPGRADES,sanitizeMetaRanks,permanentRank,permanentCost} from './meta-ranks.js?build=portfolio-demo-shoreline-127';
import {sanitizeAbilityUnlocks,abilityUnlockCost,abilityUnlocked} from './card-unlocks.js?build=portfolio-demo-shoreline-127';
export const META_PROFILE_KEY='halflight-demo-permanent-progress-v1',GOLD_PER_LIGHTSHARD=25;
const validRun=id=>typeof id==='string'&&/^[a-z0-9:.-]{8,180}$/i.test(id);
const natural=v=>Number.isSafeInteger(v)&&v>=0?v:0;
// Integer tenths conserve fractional Boon earnings across successfully settled expeditions.
const tenths=v=>Number.isSafeInteger(v)&&v>=0&&v<10?v:0;
const rewardRank=(profile,snapshot)=>Math.min(permanentRank(profile?.ranks,'lightshardGain'),permanentRank({lightshardGain:snapshot?.self?.lightshardGainRank},'lightshardGain'));
function gainBonus(profile,snapshot,base){
 const rank=rewardRank(profile,snapshot),earnedTenths=tenths(profile?.lightshardBonusTenths)+(base%10)*rank;
 return {bonus:Math.floor(base/10)*rank+Math.floor(earnedTenths/10),remainder:earnedTenths%10};
}
export function normalizeMetaProfile(raw){
 const claims={};if(raw?.claims&&typeof raw.claims==='object')for(const [id,claim] of Object.entries(raw.claims)){
   if(validRun(id))claims[id]={progress:natural(claim?.progress),settled:claim?.settled===true,conversion:natural(claim?.conversion),bonus:natural(claim?.bonus),...(claim?.settled===true&&claim?.forfeited===true?{forfeited:true}:{})};
 }
 return {balance:natural(raw?.balance),ranks:sanitizeMetaRanks(raw?.ranks),claims,lightshardBonusTenths:tenths(raw?.lightshardBonusTenths),unlockedAbilityCards:sanitizeAbilityUnlocks(raw?.unlockedAbilityCards)};
}
export function readMetaProfile(storage){
 try{return normalizeMetaProfile(JSON.parse(storage.getItem(META_PROFILE_KEY)||'null'));}
 catch{return normalizeMetaProfile(null);}
}
export function buyPermanent(profile,id){
 const rank=permanentRank(profile.ranks,id),cost=permanentCost(id,rank);
 if(cost===null||profile.balance<cost)return {profile,bought:false,cost};
 return {profile:{...profile,balance:profile.balance-cost,ranks:{...profile.ranks,[id]:rank+1}},bought:true,cost};
}
export function buyAbilityUnlock(profile,id){
 const cost=abilityUnlockCost(id),owned=sanitizeAbilityUnlocks(profile?.unlockedAbilityCards);
 if(cost===null||abilityUnlocked(id,owned)||natural(profile?.balance)<cost)return {profile,bought:false,cost};
 return {profile:{...profile,balance:profile.balance-cost,unlockedAbilityCards:sanitizeAbilityUnlocks([...owned,id])},bought:true,cost};
}
export function rewardBreakdown(snapshot){
 const progress=snapshot?.progress??{},active=Array.isArray(progress.activeSeals)?progress.activeSeals:[];
 const seals=active.filter(id=>progress.seals?.[id]===true).length*5;
 const coast=snapshot?.chapter===2;
 const ash=snapshot?.chapter===3,boss=ash?'saint':coast?'widow':'sanctum';
 const temple=(progress.runes===true?10:0)+(progress[ash?'foundry':coast?'choir':'braziers']===true?10:0)+(progress[boss]===true||snapshot?.encounters?.[boss]?.done===true?10:0);
 const completion=progress.altar===true&&snapshot?.completed>0?40:0;
 const unused=natural(snapshot?.self?.metaSettlement?.gold??snapshot?.self?.convertibleGold??snapshot?.gold);
 const loot=natural(snapshot?.self?.lightshardLoot);
 const rewardMultiplier=cycleMultipliers(snapshot?.cycle).reward*difficultyFor(snapshot?.difficulty).reward;
 return {seals:Math.floor(seals*rewardMultiplier),temple:Math.floor(temple*rewardMultiplier),completion:Math.floor(completion*rewardMultiplier),loot:Math.floor(loot*rewardMultiplier),progress:Math.floor((seals+temple+completion+loot)*rewardMultiplier),unused,conversion:completion>0?Math.floor(unused/GOLD_PER_LIGHTSHARD):0};
}
// The authority's cumulative run snapshot is the escrow. No open-run earnings
// ever enter storage or the banked wallet; only an altar-cleared snapshot pays.
const priorClaim=(profile,id)=>profile.claims?.[id]??{progress:0,settled:false,conversion:0,bonus:0};
const eligibleReward=(snapshot)=>snapshot?.party?.some(p=>p.id===snapshot.me&&p.connected!==false)&&(!Array.isArray(snapshot?.cycleVote?.required)||snapshot.cycleVote.required.includes(snapshot.me));
export function metaRewardSummary(profile,snapshot){
 const reward=rewardBreakdown(snapshot),prior=priorClaim(profile,snapshot?.runId);
 const payable=!prior.settled&&eligibleReward(snapshot);
 const progress=payable?Math.max(prior.progress,reward.progress):prior.progress;
 const conversion=payable?Math.max(prior.conversion,reward.conversion):prior.conversion;
 const unpaid=Math.max(0,progress-prior.progress)+Math.max(0,conversion-prior.conversion);
 const bonus=natural(prior.bonus)+(payable?gainBonus(profile,snapshot,unpaid).bonus:0);
 return {...reward,progress,conversion,bonus,total:progress+conversion+bonus};
}
export function pendingMetaReward(profile,snapshot){
 if(!validRun(snapshot?.runId)||!eligibleReward(snapshot))return 0;
 const prior=priorClaim(profile,snapshot.runId);if(prior.settled)return 0;
 const r=metaRewardSummary(profile,snapshot);
 return Math.max(0,r.total-prior.progress-prior.conversion-natural(prior.bonus));
}
export function claimMetaReward(profile,snapshot,settle=false){
 const id=snapshot?.runId;if(!validRun(id))return {profile,earned:0,conversion:0};
 const me=snapshot.party?.find(p=>p.id===snapshot.me);
 if(!me)return {profile,earned:0,conversion:0};
 const reward=rewardBreakdown(snapshot),prior=priorClaim(profile,id);
 if(prior.settled)return {profile,earned:0,conversion:0,reward};
 const completed=reward.completion>0&&eligibleReward(snapshot);
 // A recoverable wipe is still the same expedition. Reconnect and regroup do
 // not settle it. Departure/expiry is a permanent zero-payment tombstone.
 if(!completed){
   if(!settle)return {profile,earned:0,conversion:0,reward,pending:pendingMetaReward(profile,snapshot)};
   return {profile:{...profile,claims:{...profile.claims,[id]:{...prior,settled:true,forfeited:true}}},earned:0,conversion:0,reward,forfeited:true};
 }
 // Old versions already paid progress incrementally. Keep that earned wallet
 // amount intact, and pay only the outstanding difference from those ledgers.
 const progress=Math.max(prior.progress,reward.progress),totalConversion=Math.max(prior.conversion,reward.conversion);
 const delta=progress-prior.progress,conversion=totalConversion-prior.conversion;
 const {bonus,remainder}=gainBonus(profile,snapshot,delta+conversion);
 const claim={progress,settled:true,conversion:totalConversion,bonus:natural(prior.bonus)+bonus};
 return {profile:{...profile,balance:profile.balance+delta+conversion+bonus,lightshardBonusTenths:remainder,claims:{...profile.claims,[id]:claim}},earned:delta+conversion+bonus,conversion,bonus,reward};
}
export async function updateMetaProfile(storage,lockManager,base,change){
 const apply=()=>{
   let profile=base;
   try{const raw=storage.getItem(META_PROFILE_KEY);if(raw!==null)profile=normalizeMetaProfile(JSON.parse(raw));}catch{}
   const result=change(profile);
   let saved=false;try{storage.setItem(META_PROFILE_KEY,JSON.stringify(result.profile));saved=true;}catch{}
   return {...result,saved};
 };
 if(lockManager?.request){try{return await lockManager.request(META_PROFILE_KEY,apply);}catch{}}
 return apply();
}
export {PERMANENT_UPGRADES};
