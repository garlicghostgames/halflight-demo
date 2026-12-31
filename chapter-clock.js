// Chapter pacing is simulation-owned, not tied to an individual client's clock.
// The same rules can be reused for subsequent chapters.
export const CHAPTER_SECONDS=45*60;
export const ECLIPSE_MULTIPLIER=10;
export const MIN_RESPAWN_SECONDS=60;
export function createChapterClock(start=0,duration=CHAPTER_SECONDS){
 return {start,duration,bossReachedAt:null,eclipseAt:null};
}
export function chapterRemaining(clock,time){
 const finish=clock.bossReachedAt??time;
 return Math.max(0,clock.start+clock.duration-finish);
}
export function reachChapterBoss(clock,time){
 if(clock.bossReachedAt===null)clock.bossReachedAt=time;
}
export function checkEclipse(clock,time){
 if(clock.bossReachedAt!==null||clock.eclipseAt!==null||chapterRemaining(clock,time)>0)return false;
 clock.eclipseAt=time;
 return true;
}
export function eclipseMultiplier(clock){return clock.eclipseAt===null?1:ECLIPSE_MULTIPLIER;}
export function chapterClockSnapshot(clock,time){
 return {remaining:chapterRemaining(clock,time),duration:clock.duration,bossReached:clock.bossReachedAt!==null,
   eclipse:clock.eclipseAt!==null,eclipseElapsed:clock.eclipseAt===null?null:Math.max(0,time-clock.eclipseAt)};
}
// Re-evaluated for waiting patrols: rising party level and dwindling time
// can shorten an existing cooldown, but never below a safe minimum.
export function patrolRespawnDelay(clock,time,averageLevel){
 const urgency=1-Math.min(1,chapterRemaining(clock,time)/clock.duration);
 return Math.max(MIN_RESPAWN_SECONDS,Math.min(120,120-45*urgency-1.3*Math.max(0,averageLevel-1)));
}

// The ceremonial light restoration uses a separate monotonic host clock.
// Combat time is frozen at the altar; no keyboard, client vote or pause changes it.
export const TEMPLE_RESTORATION_SECONDS=9.5;
export function restorationRemaining(run,now=performance.now()){
 return Number.isFinite(run?.restorationEndsAt)?Math.max(0,(run.restorationEndsAt-now)/1000):0;
}
