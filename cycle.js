export function cycleMultipliers(cycle=1){
 const rank=Math.min(20,Math.max(0,Math.floor(Number(cycle)||1)-1));
 return {health:1+rank*.5,damage:1+rank*.25,reward:1+rank*.5};
}
