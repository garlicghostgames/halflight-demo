import {rewardBreakdown} from './meta-progression.js?build=portfolio-demo-shoreline-127';
export const formatExpeditionTime=time=>{const s=Math.max(0,Math.floor(Number(time)||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
export const newExpeditionStats=()=>({kills:0,damageDealt:0,damageTaken:0,healingReceived:0,healingDone:0,goldShared:0,goldPersonal:0,goldSpent:0,goldGiven:0,goldReceived:0});
export function recordExpedition(player,key,amount=1){
 const stats=player.expedition??=newExpeditionStats();stats[key]=(stats[key]??0)+Math.max(0,Number(amount)||0);
}
export function captureExpeditionResults(run,combat){
 const heroes=[...run.players.values()].map(player=>{
  const reward=rewardBreakdown({...run,self:{metaSettlement:player.metaSettlement,lightshardLoot:player.lightshardLoot}});
  return {id:player.id,name:player.name,classId:player.classId,level:player.level,connected:player.connected,kos:player.kos,
   ...newExpeditionStats(),...player.expedition,combat:combat(player),goldRemaining:player.gold+player.metaSettlement.gold,goldConverted:player.metaSettlement.gold,
   lightshardBase:reward.progress+reward.conversion,lightshardLoot:reward.loot,lightshardConversion:reward.conversion,lightshardGainRank:player.metaRanks?.lightshardGain??0};
 });
 return {elapsed:run.completed,cycle:run.cycle,difficulty:run.difficulty,chapter:run.chapter,heroes};
}