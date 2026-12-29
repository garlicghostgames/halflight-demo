/** Gear rolls use their own deterministic streams, leaving combat, map and rarity RNG unchanged. */
export const GEAR_SPREAD=Object.freeze([.20,.28,.34,.40,.46]);
export const GEAR_STAT_KEYS=Object.freeze(['power','guard','vital']);
const rarityIndex=r=>Math.min(4,Math.max(0,Math.floor(Number(r)||0)));
export function gearLevelFactor(level=1){
 const n=Number.isFinite(level)?Math.max(1,Math.floor(level)):1;
 return 1+.08*Math.floor((n-1)/5);
}
function gearSeed(seed,key){
 let n=(seed>>>0)^0x72b2d1ae;
 for(const ch of String(key)){n=Math.imul(n^ch.charCodeAt(0),0x01000193);}
 n=Math.imul(n^(n>>>16),0x85ebca6b);n=Math.imul(n^(n>>>13),0xc2b2ae35);
 return (n^(n>>>16))>>>0;
}
function gearStream(seed,key){
 let n=gearSeed(seed,key);
 return ()=>{
   n=(n+0x6d2b79f5)>>>0;
   let x=Math.imul(n^(n>>>15),n|1);x^=x+Math.imul(x^(x>>>7),x|61);
   return ((x^(x>>>14))>>>0)/4294967296;
 };
}
export function gearStatRange(base,rarity,level=1){
 if(!(base>0))return [0,0]; // weapon guard/vital, ring guard or glove vitality etc.
 const mean=base*gearLevelFactor(level),spread=GEAR_SPREAD[rarityIndex(rarity)];
 return [Math.max(1,Math.floor(mean*(1-spread))),Math.max(1,Math.ceil(mean*(1+spread)))];
}
export function rollGearStats(item,seed,level=1){
 const rolled={...item},stream=gearStream(seed,[item.id,item.classId,item.slot,item.weaponId??item.name].join(':'));
 for(const stat of GEAR_STAT_KEYS){
  const [lo,hi]=gearStatRange(item[stat],item.rarity,level);
  // Two independent samples favor mid-rolls but leave both extremes possible.
  // Every occupied affix rolls independently, so there is no shared +/- modifier.
  rolled[stat]=Math.min(hi,lo+Math.floor((stream()+stream())*.5*(hi-lo+1)));
 }
 return rolled;
}
