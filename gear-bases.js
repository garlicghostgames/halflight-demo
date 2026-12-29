// Each row starts with the three original designs. The remaining ten are
// ordered by their painted columns in loot-regalia and loot-regalia-rare.
// Rings share one loot pool and can occupy either finger.
export const GEAR_BASES=Object.freeze({
  helmet:Object.freeze(['Hood','Visor','Crown','Frostwing Helm','Hart Mask','Wolfjaw Helm','Moonwitch Hat','Sunspire Helm','Raven Cowl','Tidescale Helm','Lotus Tiara','Wraith Visage','Phoenix Crest']),
  chest:Object.freeze(['Vestments','Brigandine','Mantle','Frostwing Plate','Hart Jerkin','Wolfjaw Mail','Moonwitch Robes','Sunspire Plate','Raven Mantle','Tidescale Cuirass','Lotus Vestments','Wraith Shroud','Phoenix Aegis']),
  gloves:Object.freeze(['Grips','Gauntlets','Handwraps','Frostwing Fists','Hart Bracers','Wolfjaw Claws','Moonwitch Gloves','Sunspire Gauntlets','Raven Talons','Tidescale Grips','Lotus Wraps','Wraith Touch','Phoenix Talons']),
  boots:Object.freeze(['Greaves','Treads','Sabaton Boots','Frostwing Boots','Hart Treads','Wolfjaw Greaves','Moonwitch Boots','Sunspire Sabatons','Raven Striders','Tidescale Greaves','Lotus Steps','Wraith Walkers','Phoenix Stride']),
  ring1:Object.freeze(['Band','Signet','Loop','Frostwing Ring','Hart Band','Wolfjaw Signet','Moonwitch Loop','Sunspire Ring','Raven Signet','Tidescale Band','Lotus Seal','Wraith Ring','Phoenix Band']),
  amulet:Object.freeze(['Talisman','Pendant','Reliquary','Frostwing Jewel','Hart Charm','Wolfjaw Fang','Moonwitch Star','Sunspire Pendant','Raven Feather','Tidescale Pearl','Lotus Heart','Wraith Idol','Phoenix Tear'])
});
export const GEAR_SLOTS=Object.freeze(Object.keys(GEAR_BASES));
const artByBase=new Map();
for(const [y,names] of Object.values(GEAR_BASES).entries()){
  names.slice(3).forEach((base,i)=>artByBase.set(base,Object.freeze({
    atlas:i<5?'regalia':'regalia-rare',x:i%5,y,cols:5,rows:6
  })));
}
export function gearArt(item){
  if(!item?.name||item.weaponId||item.potion||item.sigil)return null;
  // The two-word design survives rarity prefixes, saves and network snapshots.
  return artByBase.get(item.name.split(' ').slice(-2).join(' '))??null;
}

// Partition one existing base roll. No extra rarity, slot or world RNG draws.
const uniqueChance=[0,0,.06,.12,.24];
const specialties=['lotus','wraith','phoenix'];
export function rollGearBase(slot,rarity,prefix,roll){
  const ordinary=1-uniqueChance[rarity];
  const index=roll<ordinary?Math.floor(roll*10/ordinary):10+Math.floor((roll-ordinary)*3/(1-ordinary));
  const base=GEAR_BASES[slot][index],strength=rarity+1;
  const ring=slot==='ring1';
  return {
    ...(index>=10?{unique:specialties[index-10]}:{}),
    name:index<10?prefix+' '+base:'Unique · '+base,
    power:(ring||slot==='amulet'?2:1)*strength,
    guard:ring?0:strength,
    vital:slot==='gloves'?0:strength*3
  };
}

// Flat bonuses after the ordinary stat rolls. Keep ring guard and glove
// vitality empty while giving them the same three distinct specialties.
export function applyUniqueBonus(item){
  if(item.unique==='lotus'){
    if(item.slot==='gloves')item.guard+=2;
    else item.vital+=8;
  }else if(item.unique==='wraith'){
    if(item.slot==='ring1'){item.vital+=4;item.power+=1;}
    else {item.guard+=1;item.power+=1;}
  }else if(item.unique==='phoenix')item.power+=2;
  return item;
}
