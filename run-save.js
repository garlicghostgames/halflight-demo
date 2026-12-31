import {seeded,CLASSES} from './world.js?build=portfolio-demo-moonlit-133';
import {migrateProjectileCaps} from './simulation.js?build=portfolio-demo-moonlit-133';
const VERSION=1,RULESET='halflight-demo-run-121',MAX=8*1024*1024;
const fail=message=>{throw new Error(message)};
const assert=(condition,message='Invalid expedition save.')=>{if(!condition)fail(message)};
const kinds=new Set(['demo']);
const hash=text=>{let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return (h>>>0).toString(16).padStart(8,'0')};
function pack(root){
 const seen=new Map(),nodes=[];
 function visit(v){
  if(v===undefined)return ['u'];
  if(typeof v==='number'&&!Number.isFinite(v))return ['n',v===Infinity?1:v===-Infinity?-1:0];
  if(v===null||typeof v==='string'||typeof v==='boolean'||typeof v==='number')return v;
  assert(typeof v==='object'||typeof v==='function');
  if(seen.has(v))return ['r',seen.get(v)];
  const id=nodes.length;seen.set(v,id);nodes.push(null);assert(id<200000,'Expedition save is too large.');
  if(typeof v==='function'){assert(typeof v.saveState==='function','Unsupported expedition function.');nodes[id]=['rng',v.saveState()]}
  else if(Array.isArray(v))nodes[id]=['a',v.map(visit)];
  else if(v instanceof Map)nodes[id]=['m',[...v].map(([k,val])=>[visit(k),visit(val)])];
  else if(v instanceof Set)nodes[id]=['s',[...v].map(visit)];
  else {assert(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null,'Unsupported expedition state.');nodes[id]=['o',Object.getOwnPropertyNames(v).map(k=>[k,visit(v[k]),Object.prototype.propertyIsEnumerable.call(v,k)?1:0])];}
  return ['r',id];
 }
 return {root:visit(root),nodes};
}
function unpack(graph){
 const {root,nodes}=graph;assert(Array.isArray(nodes)&&nodes.length<200000);
 const values=nodes.map(node=>{
  assert(Array.isArray(node)&&node.length===2);
  switch(node[0]){case 'rng':assert(Number.isInteger(node[1])&&node[1]>=0&&node[1]<=0xffffffff);return seeded(node[1]);case 'a':return [];case 'm':return new Map();case 's':return new Set();case 'o':return {};default:fail('Invalid expedition data type.')}
 });
 function read(v){
  if(v===null||typeof v==='string'||typeof v==='boolean'||typeof v==='number')return v;
  assert(Array.isArray(v));
  if(v[0]==='u'&&v.length===1)return undefined;
  if(v[0]==='n'&&v.length===2)return v[1]===1?Infinity:v[1]===-1?-Infinity:NaN;
  assert(v[0]==='r'&&v.length===2&&Number.isInteger(v[1])&&v[1]>=0&&v[1]<values.length);return values[v[1]];
 }
 for(let i=0;i<nodes.length;i++){
  const [type,data]=nodes[i],value=values[i];
  if(type==='rng')continue;
  assert(Array.isArray(data));
  if(type==='a')for(const item of data)value.push(read(item));
  if(type==='m')for(const [key,item] of data)value.set(read(key),read(item));
  if(type==='s')for(const item of data)value.add(read(item));
  if(type==='o')for(const [key,item,enumerable] of data){
   assert(typeof key==='string'&&key!=='__proto__'&&key!=='constructor'&&key!=='prototype'&&!Object.hasOwn(value,key));
   Object.defineProperty(value,key,{value:read(item),writable:true,enumerable:!!enumerable,configurable:true});
  }
 }
 return read(root);
}
function validate(run,ownerId){
 assert(run&&typeof run.runId==='string'&&run.runId.length<=80&&Number.isInteger(run.seed)&&Number.isFinite(run.time)&&run.time>=0);
 assert(run.players instanceof Map&&run.players.size===1&&run.partySize===1&&run.players.has(ownerId),'Only solo expeditions can be saved.');
 assert(!run.completed&&!run.wipe&&!run.cycleQuit&&!run.cycleVote,'This expedition has already ended.');
 assert(Number.isInteger(run.chapter)&&run.chapter>=1&&run.chapter<=2&&Number.isInteger(run.cycle)&&run.cycle>=1);
 assert(run.rewardedKills instanceof Set&&Number.isSafeInteger(run.next)&&run.next>0);
 assert(run.chapterClock&&Number.isFinite(run.chapterClock.duration)&&run.chapterClock.duration>0&&run.progress&&run.encounters);
 for(const key of ['random','abilityRandom','shardRandom','shardQuantityRandom','regionRandom'])assert(typeof run[key]?.saveState==='function');
 for(const key of ['enemies','shots','hazards','loot','goldDrops','shardDrops','effects','notes','fights','roamSites','regionHazards'])assert(Array.isArray(run[key]));
 const p=run.players.get(ownerId);assert(p.id===ownerId&&Object.hasOwn(CLASSES,p.classId)&&Number.isSafeInteger(p.level)&&p.level>=1&&Number.isFinite(p.xp)&&p.xp>=0&&Number.isFinite(p.hp)&&Number.isFinite(p.maxHp)&&p.hp>=0&&p.hp<=p.maxHp&&p.equipment&&Array.isArray(p.bag)&&p.upgradeRanks);
 return run;
}

// A chapter boss owns the arena from its entrance until the entire encounter
// (including summons and phases) is cleared. The chapter timer's bossReachedAt
// is intentionally NOT a lock: it remains set after defeat and retry.
export function bossSaveLocked(run){
 if(!run)return false;
 if(run.progress?.arena||run.progress?.morcantArenaLocked)return true;
 if(['sanctum','widow','saint'].some(id=>run.encounters?.[id]?.active&&!run.encounters[id].done))return true;
 return Array.isArray(run.enemies)&&run.enemies.some(e=>e.kind==='boss'&&e.hp>0);
}
export const BOSS_SAVE_MESSAGE='Cannot save an expedition while fighting a boss. Leave the expedition to quit.';
export function encodeRunSave(run,{ownerId,kind='demo',metadata={}}={}){
 assert(kinds.has(kind));validate(run,ownerId);assert(!bossSaveLocked(run),BOSS_SAVE_MESSAGE);
 const payload=JSON.stringify({ownerId,metadata,graph:pack(run)});
 const result=JSON.stringify({version:VERSION,ruleset:RULESET,kind,checksum:hash(payload),payload});
 assert(result.length<=MAX,'Expedition save is too large.');return result;
}
export function decodeRunSave(serialized,{kind='demo'}={}){
 assert(typeof serialized==='string'&&serialized.length<=MAX&&kinds.has(kind));
 const {version,ruleset,kind:actual,checksum,payload}=JSON.parse(serialized);
 assert(version===VERSION&&ruleset===RULESET&&actual===kind,'This expedition uses an incompatible game version.');
 assert(typeof payload==='string'&&hash(payload)===checksum,'Expedition save failed its checksum.');
 const {ownerId,metadata,graph}=JSON.parse(payload);assert(typeof ownerId==='string'&&ownerId.length<=100);
 const run=validate(unpack(graph),ownerId);
 // Never replay a previous device input or held attack after loading.
 const p=run.players.get(ownerId);migrateProjectileCaps(run,p);p.connected=true;p.input={x:0,y:0,aimX:p.x,aimY:p.y,attack:false,charge:false,until:0};p.presses=[];p.attackHeld=false;p.attackUntil=0;p.attackAngle=null;p.chargeStartedAt=null;p.chargeBlocked=false;p.releaseAngle=null;
 return {run,ownerId,metadata};
}
const slotKey=kind=>'halflight-demo-expedition-slot-v1:'+kind;
export async function readRunSlot(kind){assert(kinds.has(kind));return localStorage.getItem(slotKey(kind));}
export async function writeRunSlot(kind,serialized){const {run}=decodeRunSave(serialized,{kind});assert(!bossSaveLocked(run),BOSS_SAVE_MESSAGE);if(localStorage.getItem(slotKey(kind))!==null)fail('A saved expedition already exists.');localStorage.setItem(slotKey(kind),serialized);assert(localStorage.getItem(slotKey(kind))===serialized,'Could not save expedition.');}
export async function consumeRunSlot(kind,serialized){assert(kinds.has(kind));if(localStorage.getItem(slotKey(kind))!==serialized)fail('The expedition slot changed.');localStorage.removeItem(slotKey(kind));assert(localStorage.getItem(slotKey(kind))===null,'Could not remove expedition save.');}
