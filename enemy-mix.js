import {REGION_ENEMIES} from './region-enemies.js?build=portfolio-demo-inventory-128';
import {ashMelee} from './demo-absent.js';
import {coastMelee} from './coast-combat.js?build=portfolio-demo-inventory-128';
// Classify ordinary attacks, not the custom moves of named seal guardians or bosses.
const woodlandMelee=new Set(['wolf','husk','bat','knight','brute']);
export const meleeEnemy=kind=>REGION_ENEMIES[kind]?!REGION_ENEMIES[kind].ranged:woodlandMelee.has(kind)||coastMelee(kind)||ashMelee(kind);
const weighted=(melee,ranged)=>[...melee,...ranged];
const repertoire={forest:{melee:['wolf','husk','wolf','husk','knight','wolf'],ranged:['wisp','spider']},
cave:{melee:['bat','knight','bat','husk','wolf','bat'],ranged:['spider','wisp']},
temple:{melee:['knight','husk','knight'],ranged:['wisp']},
coast:{melee:['skater','crab','drowned','skater','crab','drowned'],ranged:['medusa','siren']},
salt:{melee:['drowned','crab','skater','drowned','crab','skater'],ranged:['medusa','siren']}};
export const PATROL_POOLS=Object.fromEntries(Object.entries(repertoire).map(([z,{melee,ranged}])=>[z,weighted(z==='forest'?melee:z==='temple'?melee.slice(0,2):melee.slice(0,4),ranged)]));
export function hordeEnemy(zone,serial,seed,roll){
 const group=repertoire[zone];if(!group)return null;
 // One ranged slot in four, shuffled by the run seed; the species is random.
 // No reinforcement cluster can turn into an all-ranged barrage.
 const ranged=(serial+(seed>>>0)%4)%4===3,pool=ranged?group.ranged:group.melee;
 return pool[Math.floor(roll*pool.length)]??pool[0];
}
export function balanceEncounterWave(wave,zone,id,index=0){
 const group=repertoire[zone];if(!group||wave[0]==='boss')return wave;
 const line=wave.slice(),seed=[...id].reduce((sum,ch)=>sum+ch.charCodeAt(0),index*17);
 const min=Math.ceil(line.length*((seed%4===0)?.6:.7)),max=Math.floor(line.length*.8);
 let melee=line.filter(meleeEnemy).length;
 // Leave the authored opening slot (which can be the unique guardian) and
 // at least one representative of every authored species. Replace duplicates only.
 if(melee<min)for(let i=line.length-1;i>0&&melee<min;i--){
  const kind=line[i];if(meleeEnemy(kind)||line.indexOf(kind)===i)continue;
  line[i]=group.melee[(seed+i)%group.melee.length];melee++;
 }
 if(melee>max)for(let i=line.length-1;i>0&&melee>max;i--){
  const kind=line[i];if(!meleeEnemy(kind)||kind==='brute'||kind==='leviathan'||kind==='slag'||line.indexOf(kind)===i)continue;
  line[i]=group.ranged[(seed+i)%group.ranged.length];melee--;
 }
 return line;
}
// Keep all single patrols random. Multi-creature packs always have at least one
// melee enemy; three-hero patrols also get a ranged threat to create a target choice.
export function balancePatrolPack(members,zone,seed=0){
 const group=repertoire[zone];if(!group||members.length<2)return members;
 const melee=members.filter(m=>meleeEnemy(m.kind)).length,last=members.at(-1);
 if(melee===0)last.kind=group.melee[(seed>>>0)%group.melee.length];
 else if(members.length>=3&&melee===members.length)last.kind=group.ranged[(seed>>>0)%group.ranged.length];
 return members;
}