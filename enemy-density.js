// Soft density admission, not a new spawn queue. Match snapshot visibility so
// bandwidth and the ordinary combat population share the same upper target.
// A clustered party has more space than a solo hero. Distant parties are
// counted separately; merging groups or existing boss summons can overfill.
export const ENEMY_DENSITY_RADIUS=42,ENEMY_DENSITY_GROUP_RADIUS=32,ENEMY_DENSITY_INTERVAL=.20,ENEMY_DENSITY_REFILL=5;
export function enemyDensityLimit(cluster=1){return 24+5*(Math.max(1,Math.min(6,cluster))-1);}
const inside=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2<r*r;
export function enemyDensityState(run){
 const existing=run.enemyDensity;
 if(existing&&existing.runId===run.runId&&run.time>=existing.at&&run.time-existing.at<ENEMY_DENSITY_INTERVAL-1e-9)return existing;
 const viewers=[...run.players.values()].filter(p=>p.connected).map(p=>({id:p.id,zone:p.zone,x:p.x,y:p.y,count:0,limit:0}));
 for(const p of viewers)p.limit=enemyDensityLimit(viewers.filter(q=>q.zone===p.zone&&inside(p,q,ENEMY_DENSITY_GROUP_RADIUS)).length);
 for(const e of run.enemies)if(e.hp>0)for(const v of viewers)if(v.zone===e.zone&&inside(v,e,ENEMY_DENSITY_RADIUS))v.count++;
 // Hysteresis: wait for five free slots once full. Existing per-tick and
 // per-encounter spawn budgets still stagger releases; this adds no queue.
 for(const v of viewers){const prev=existing?.runId===run.runId?existing.viewers.find(q=>q.id===v.id&&q.zone===v.zone):null;v.paused=v.count>=v.limit||(prev?.paused&&v.count>v.limit-ENEMY_DENSITY_REFILL);}
 // A blocked encounter may wait until this inexpensive sampled count
 // refreshes, rather than rerolling 28 geometry checks every simulation tick.
 return run.enemyDensity={runId:run.runId,at:run.time,viewers,blockedEncounters:new Set()};
}
export function canAdmitEnemy(run,zone,point,radius=ENEMY_DENSITY_RADIUS){
 return !enemyDensityState(run).viewers.some(v=>v.zone===zone&&v.paused&&inside(v,point,radius));
}
export function rememberEnemyAdmission(run,enemy){
 // Do not make new state when a special spawn occurs far from all ordinary
 // admission work. When present, keep the sampled count current on insertion.
 const cache=run.enemyDensity;
 if(!cache||cache.runId!==run.runId||enemy.hp<=0)return;
 for(const v of cache.viewers)if(v.zone===enemy.zone&&inside(v,enemy,ENEMY_DENSITY_RADIUS)){v.count++;if(v.count>=v.limit)v.paused=true;}
}
