import { WEAPONS, LOOT_WEAPONS, DEFAULT_WEAPONS } from './weapons.js?build=portfolio-demo-shoreline-127';
import { ARMOR_SLOTS, matchingWeapon, setForItem, setStatus } from './armor-sets.js?build=portfolio-demo-shoreline-127';
import { GEAR_BASES, applyUniqueBonus } from './gear-bases.js?build=portfolio-demo-shoreline-127';
import {rollGearStats} from './gear-stats.js?build=portfolio-demo-shoreline-127';

// Prices, attributes and the permitted stock are recomputed by the host.
export const salvageValue=item=>[5,11,22,38,65][item.rarity===-1?0:item.rarity]??0;
const common=[
  {potion:'flask',name:'Healing flask',price:12,description:'Adds one charge to your healing flasks, up to your permanent flask capacity. Use your flask control to restore 56% health.'},
  {potion:'iron',name:'Ironbark tonic',price:28,description:'Use from your backpack for +14 guard for two minutes. Another dose extends the duration.'},
  {potion:'ember',name:'Emberwine',price:32,description:'Use from your backpack for +12 power for two minutes. Another dose extends the duration.'},
];
export const SIGIL_LIMIT=3,POTION_LIMIT=5,POTION_STACK_LIMIT=2;
export const SIGIL_RARITIES=Object.freeze([{name:'Lame',color:'#b9b9ae',weight:55,price:1},{name:'Decent',color:'#79d4db',weight:32,price:1.6},{name:'Sick',color:'#e5a6ff',weight:13,price:2.3}]);
export function potionCount(bag,type=null){return bag.filter(i=>i.potion&&(!type||i.potion===type)).length;}
export function stackedBag(bag){const out=[],index=new Map();for(const item of bag){if(item.potion){const found=index.get(item.potion);if(found){found.stackCount++;continue;}const stack={...item,stackCount:1};index.set(item.potion,stack);out.push(stack);}else out.push(item);}return out;}
export const bagSlotsUsed=bag=>stackedBag(bag).length;
export const sigilId=entry=>typeof entry==='string'?entry:entry?.id;
export const sigilStrength=(entries,id)=>{const entry=(entries??[]).find(e=>sigilId(e)===id);return entry?Math.max(1,Math.min(3,(entry.rarity??0)+1)):0;};
const extraPotions=[
 {potion:'haste',name:'Haste Draught',price:35,color:'#ffc16b',description:'For 60 seconds, gain 20% attack speed and 15% movement speed. Repeated doses extend duration.'},
 {potion:'stoneblood',name:'Stoneblood',price:40,color:'#92cfff',description:'Reduce incoming damage by 20% for 60 seconds. Repeated doses extend duration.'},
 {potion:'focus',name:'Focus Phial',price:50,color:'#c3a1ff',description:'Instantly reset your skill, ultimate, relic and active ability-card cooldowns.'},
 {potion:'fortune',name:'Fortune Draught',price:38,color:'#ffdd76',description:'For 60 seconds, add 10 percentage points to the higher-tier loot pool (90% rarity cap).'},
 {potion:'elixir',name:'Restorative Elixir',price:30,color:'#ff729c',description:'Instantly recover 40% of maximum health, separately from healing flasks.'}
];
export const SIGILS=Object.freeze([
 {sigil:'split',name:'Split Arrow',price:75,color:'#7eefff',description:r=>'Gain +'+r+' projectile'+(r===1?'':'s')+' on weapon abilities; melee attacks emit spectral strikes.'},
 {sigil:'echo',name:'Echo Rune',price:65,color:'#c7ff69',description:r=>'Projectiles bounce to '+r+' additional nearby enem'+(r===1?'y':'ies')+'.'},
 {sigil:'blood',name:'Bloodstone',price:65,color:'#ff70ad',description:r=>'Recover '+r+'% of actual damage dealt as HP. Fractions add up across hits.'},
 {sigil:'sunward',name:'Sunward',price:70,color:'#98c9ff',description:r=>'Take '+5*r+'% less incoming damage.'},
 {sigil:'keen',name:'Keen Sigil',price:60,color:'#ffe182',description:r=>'Gain '+5*r+' percentage points of critical hit chance. Critical hits deal twice the damage.'}
]);
const outfits={
  gunslinger:['Powder',5,2,1,'Visor','Brigandine','Grips','Treads','Signet','Pendant'],
  prism:['Spectrum',4,1,3,'Crown','Vestments','Handwraps','Treads','Loop','Reliquary'],
  spellbow:['Glyph',4,2,2,'Hood','Mantle','Grips','Treads','Band','Talisman'],
  astral:['Celestial',5,1,2,'Crown','Mantle','Gauntlets','Greaves','Loop','Pendant'],
  tempest:['Tempest',4,2,2,'Hood','Vestments','Handwraps','Greaves','Band','Talisman'],
  bard:['Encore',3,2,3,'Crown','Mantle','Grips','Treads','Loop','Pendant'],
  alchemist:['Remedy',3,2,3,'Visor','Vestments','Grips','Treads','Signet','Reliquary'],
  chronist:['Astrarium',4,1,3,'Crown','Vestments','Handwraps','Treads','Signet','Talisman'],
  tideborn:['Brine',2,5,1,'Visor','Brigandine','Gauntlets','Sabaton','Band','Reliquary'],
  puppet:['Silken',4,2,2,'Hood','Mantle','Handwraps','Greaves','Loop','Pendant'],
  warden:['Oathbound',2,5,1,'Visor','Brigandine','Gauntlets','Sabaton','Band','Reliquary'],
  ranger:['Hawkeye',4,2,1,'Hood','Vestments','Grips','Treads','Loop','Pendant'],
  hexer:['Starlit',5,1,0,'Crown','Mantle','Handwraps','Treads','Signet','Talisman'],
  shade:['Ghostveil',5,1,1,'Hood','Brigandine','Grips','Greaves','Band','Pendant'],
  keeper:['Dawnbell',2,3,3,'Crown','Vestments','Gauntlets','Greaves','Signet','Reliquary'],
  berserker:['Forgeheart',4,3,2,'Visor','Brigandine','Gauntlets','Greaves','Band','Talisman'],
  frostweaver:['Rimebound',5,1,1,'Crown','Vestments','Handwraps','Treads','Loop','Pendant'],
  arbalist:['Giltwatch',4,3,1,'Visor','Brigandine','Grips','Sabaton','Signet','Reliquary'],
  reaper:['Ossuary',5,1,2,'Hood','Mantle','Gauntlets','Greaves','Band','Pendant'],
  druid:['Wildwood',3,2,3,'Crown','Mantle','Handwraps','Treads','Loop','Talisman']
};
function shopSigil(item,index,seed){
 // Shop stock is stable for this run. Opening the shop again cannot reroll it.
 let n=Math.imul((seed>>>0)^Math.imul(index+1,0x9e3779b9),0x85ebca6b);n=Math.imul(n^(n>>>16),0xc2b2ae35);n=(n^(n>>>13))>>>0;
 const roll=n/4294967296*100;let sum=0;const tier=Math.max(0,SIGIL_RARITIES.findIndex(r=>(sum+=r.weight)>roll));
 const rarity=SIGIL_RARITIES[tier];return {...item,slot:'sigil',sigilRarity:tier,rarityName:rarity.name,color:rarity.color,price:Math.ceil(item.price*rarity.price),description:item.description(tier+1)};
}
// Keep the original catalog IDs intact. Commission IDs also encode the set
// and slot so an old purchase packet cannot buy a different piece on a swap.
function addSetOffers(stock,classId,seed,equipment,templates){
  if(!equipment)return;
  const set=setStatus(equipment,classId).set??setForItem(equipment.weapon);
  if(!set)return;
  const first=100+set.index*5;
  for(const [i,slot] of ARMOR_SLOTS.entries()){
    if(setForItem(equipment[slot])?.index===set.index)continue;
    const base=templates.find(item=>item.slot===slot);
    if(setForItem(base)?.index===set.index)continue;
    const prefix=set.unique?'Unique ·':outfits[classId][0];
    const item={...base,id:first+i,setOffer:true,name:prefix+' '+GEAR_BASES[slot][set.index]};
    if(set.unique){
      item.unique=set.id;
      item.rarity=3;
      item.price=Math.ceil(item.price*1.6);
    }
    stock.push(applyUniqueBonus(rollGearStats(item,seed)));
  }
  const weapon=matchingWeapon(set,classId);
  if(equipment.weapon?.weaponId===weapon.id||stock.some(item=>item.weaponId===weapon.id))return;
  // The signature and relic weapons already have permanent places in stock.
  const starter=weapon.id===DEFAULT_WEAPONS[classId];
  const item={id:first+4,setOffer:true,name:weapon.name,weaponId:weapon.id,classId,
    slot:'weapon',power:starter?6:13,guard:0,vital:0,rarity:starter?1:3,price:starter?42:108};
  stock.push(rollGearStats(item,seed));
}

export function stockFor(classId,seed=0,equipment=null){
  const [prefix,atk,def,hp,...names]=outfits[classId];
  // Keep offer IDs and prices stable. Rotate the one ordinary weapon per run.
  const pool=LOOT_WEAPONS[classId];
  const ordinary=pool.filter(id=>!WEAPONS[id].relic&&!WEAPONS[id].signature);
  const offers=[...pool.filter(id=>WEAPONS[id].signature),ordinary[(seed>>>0)%ordinary.length],...pool.filter(id=>WEAPONS[id].relic)];
  const weapons=offers.map((weaponId,i)=>{
    const w=WEAPONS[weaponId];
    return {name:w.name,weaponId,classId,slot:'weapon',power:w.relic?15:9+i*2,guard:0,vital:0,rarity:w.relic?4:i===2?3:2,price:w.relic?185:72+i*18};
  });
  const armor=['helmet','chest','gloves','boots','ring1','amulet'].map((slot,i)=>({
    slot,classId,name:prefix+' '+names[i],power:atk+[1,0,4,1,6,3][i],guard:def+[3,6,1,3,0,1][i],
    vital:hp*3+[9,14,3,7,0,11][i],rarity:i===1||i===4?3:2,price:[57,92,65,56,98,75][i]
  }));
  const stock=[...common.map(item=>({...item,slot:'consumable'})),...weapons,...armor,...extraPotions.map(item=>({...item,slot:'consumable'})),...SIGILS.map((item,index)=>shopSigil(item,index,seed))].map((item,id)=>{const offer={...item,id};return item.potion||item.sigil?offer:rollGearStats(offer,seed);});
  addSetOffers(stock,classId,seed,equipment,armor);
  return stock;
}
