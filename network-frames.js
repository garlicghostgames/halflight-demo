// Frame protocol 1. Only a frame the guest acknowledged can serve as a
// reference. Lost or reordered packets never silently change that reference.
const ARRAY=-1, ROWS=-2, FIELDS=-3, MOVED=-4, SHAPE=-5, RAW=0;
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const detached=new WeakSet();

// The simulation reuses mutable bags, hazards, progression and cooldowns.
// Cache detached snapshots in the same canonical form a JSON peer receives.
export function copyFrame(frame){
 const copy=JSON.parse(JSON.stringify(frame));
 detached.add(copy);
 return copy;
}

// The first row of a new list supplies the field names and default values
// shared by the other monsters, effects, containers, etc.
function rows(values){
 const result=[ROWS,values[0]];
 for(let i=1;i<values.length;i++)result.push(delta(values[i],values[0])??[]);
 return result;
}

function delta(value,old){
 if(value===old)return;
 if(value===null||typeof value!=='object')return value;
 if(Array.isArray(value)){
  const previous=Array.isArray(old)?old:null;
  if(!previous||!previous.length&&value.length){
   return value.length>1&&value.every(record)?rows(value):[RAW,value];
  }
  let changes,byId;
  for(let i=0;i<value.length;i++){
   let from=i;
   // Expiring one effect at the head does not invalidate the entire list.
   if(value[i]?.id!=null&&previous[i]?.id!==value[i].id){
    byId??=new Map(previous.map((row,j)=>[row?.id,j]));
    from=byId.get(value[i].id)??(i<previous.length?i:0);
   }
   let child=delta(value[i],previous[from]);
   if(from!==i)child=child===undefined?[MOVED,from]:[MOVED,from,child];
   if(child!==undefined)(changes??=[ARRAY,value.length]).push(i,child);
  }
  return changes??(value.length===previous.length?undefined:[ARRAY,value.length]);
 }
 // A plain object is a full replacement. Masks address the original key
 // order only when both sides have exactly the same shape.
 const keys=Object.keys(value),prior=record(old)?Object.keys(old):null;
 if(!prior){
  const replacement={};
  for(const key of keys)replacement[key]=delta(value[key],undefined);
  return replacement;
 }
 // Optional fields such as attack windups appear in the middle of enemy
 // records. Preserve key order so future position masks still line up.
 let order;
 if(prior.length!==keys.length||keys.some((key,i)=>key!==prior[i])){
  order=keys.map(key=>{const index=prior.indexOf(key);return index<0?key:index;});
 }
 let patch;
 const compact=keys.length<=30;
 for(let i=0;i<keys.length;i++){
  const key=keys[i],child=delta(value[key],old[key]);
  if(child===undefined)continue;
  if(compact){
   patch??=[0];
   patch[0]|=1<<i;
   patch.push(child);
  }else (patch??=[FIELDS]).push(i,child);
 }
 return order?(patch?[SHAPE,order,patch]:[SHAPE,order]):patch;
}

export function packFrame(frame,base=null){
 const full=detached.has(frame)?frame:copyFrame(frame);
 const {me,frameSeq,runId}=full;
 const prior=base?.me===me&&base?.runId===runId&&Number.isSafeInteger(base?.frameSeq)&&base.frameSeq<frameSeq
  ?(detached.has(base)?base:copyFrame(base)):null;
 return {codec:1,me,frameSeq,runId,baseSeq:prior?.frameSeq??null,data:delta(full,prior)};
}

function requireValid(ok){
 if(!ok)throw new Error('Invalid frame patch');
}

// Limit work done by references to earlier rows, not only wire length.
function expand(patch,old,budget,depth=0){
 requireValid(depth<48);
 if(patch===null||typeof patch!=='object')return patch;
 if(!Array.isArray(patch)){
  const out={};
  for(const key of Object.keys(patch)){
   requireValid(key!=='__proto__');
   out[key]=expand(patch[key],undefined,budget,depth+1);
  }
  return out;
 }
 const tag=patch[0];
 if(tag===RAW){
  requireValid(patch.length===2&&Array.isArray(patch[1]));
  return patch[1];
 }
 if(tag===ROWS){
  const first=patch[1];
  requireValid(record(first));
  const out=[first];
  for(let i=2;i<patch.length;i++){
   const child=patch[i];
   out.push(Array.isArray(child)&&!child.length?first:expand(child,first,budget,depth+1));
  }
  return out;
 }
 if(tag===ARRAY){
  const length=patch[1];
  requireValid(Array.isArray(old)&&Number.isSafeInteger(length)&&length>=0&&length<=old.length+(patch.length-2)/2&&patch.length%2===0);
  requireValid((budget.left-=length)>=0);
  const out=old.slice(0,length);
  let last=-1;
  for(let i=2;i<patch.length;i+=2){
   const index=patch[i];
   requireValid(Number.isInteger(index)&&index>last&&index<=out.length&&index<length);
   const child=patch[i+1];
   if(Array.isArray(child)&&child[0]===MOVED){
    const from=child[1];
    requireValid((child.length===2||child.length===3)&&Number.isInteger(from)&&from>=0&&from<old.length);
    out[index]=child.length===2?old[from]:expand(child[2],old[from],budget,depth+1);
   }else out[index]=expand(child,old[index],budget,depth+1);
   last=index;
  }
  requireValid(out.length===length);
  return out;
 }
 requireValid(record(old));
 const keys=Object.keys(old);
 requireValid((budget.left-=keys.length)>=0);
 if(tag===SHAPE){
  const order=patch[1],shaped={};
  requireValid(Array.isArray(order)&&(patch.length===2||patch.length===3));
  for(const field of order){
   const key=Number.isInteger(field)?keys[field]:field;
   requireValid(typeof key==='string'&&key!=='__proto__'&&!Object.hasOwn(shaped,key));
   shaped[key]=Object.hasOwn(old,key)?old[key]:undefined;
  }
  return patch.length===2?shaped:expand(patch[2],shaped,budget,depth+1);
 }
 const out={...old};
 if(tag===FIELDS){
  requireValid(patch.length%2===1);
  let last=-1;
  for(let i=1;i<patch.length;i+=2){
   const index=patch[i];
   requireValid(Number.isInteger(index)&&index>last&&index<keys.length);
   const key=keys[index];
   out[key]=expand(patch[i+1],old[key],budget,depth+1);
   last=index;
  }
 }else{
  requireValid(Number.isInteger(tag)&&tag>0&&keys.length<=30&&tag<2**keys.length);
  let index=1;
  for(let bits=tag;bits;bits&=bits-1){
   const key=keys[31-Math.clz32(bits&-bits)];
   out[key]=expand(patch[index++],old[key],budget,depth+1);
  }
  requireValid(index===patch.length);
 }
 return out;
}

// Unchanged branches are shared read-only. A missing reference must trigger
// a request for an independent frame rather than applying stale coordinates.
export function unpackFrame(wire,base=null){
 if(wire?.codec!==1||!Number.isSafeInteger(wire.frameSeq))return null;
 const {me,runId,frameSeq,baseSeq}=wire;
 if(baseSeq!==null&&(!Number.isSafeInteger(baseSeq)||baseSeq>=frameSeq||base?.me!==me||base?.runId!==runId||base?.frameSeq!==baseSeq))return null;
 try{
  const prior=baseSeq===null?null:detached.has(base)?base:copyFrame(base);
  const full=expand(wire.data,prior,{left:100000});
  if(!record(full)||full.me!==me||full.frameSeq!==frameSeq||full.runId!==runId)return null;
  detached.add(full);
  return full;
 }catch{return null;}
}
