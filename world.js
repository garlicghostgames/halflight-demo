import {REGION_ENEMIES,REGION_RECOVERY} from './region-enemies.js?build=portfolio-demo-inventory-128';
import {REST,GRAVE_BLOCKERS} from './grave-layout.js?build=portfolio-demo-inventory-128';
import {carveTempleApproach,clearTempleScenery} from './temple-paths.js?build=portfolio-demo-inventory-128';
import {ASH_REGIONS,ASH_MAPS,ashGateOpen,ashKeyForged} from './demo-absent.js';
import {ASH_ENEMIES,ASH_RECOVERY} from './demo-absent.js';
import {COAST_REGIONS,COAST_MAPS,saltGateOpen} from './coast-world.js?build=portfolio-demo-inventory-128';
import {balanceEncounterWave,PATROL_POOLS} from './enemy-mix.js?build=portfolio-demo-inventory-128';
import {COAST_ENEMIES,COAST_RECOVERY} from './coast-combat.js?build=portfolio-demo-inventory-128';

export const MAP_SCALE = 4;
export const BAG_LIMIT=16;
import {NEW_CLASSES} from './demo-absent.js';
export const CLASSES = {warden: { name:'Warden', role:'Frontline', weapon:'Greatsword', color:'#e6ad62', health:158, speed:6.90, damage:30, rate:0.391, range:2.05, skill:'Shieldbreak', skillText:'Stun nearby enemies and briefly blunt incoming damage.', ultimate:'Sunwall', ultText:'Ward nearby allies and strike in a wide circle.', cooldown:7, mark:'sword' },
ranger: { name:'Ranger', role:'Marksman', weapon:'Longbow', color:'#91d192', health:108, speed:7.87, damage:25, rate:0.322, range:26, skill:'Rain of Arrows', skillText:'Mark an area for a hail of arrows that slows enemies.', ultimate:'Starpiercer', ultText:'Fire a giant energy arrow through every enemy in its path.', cooldown:6, mark:'bow' },
hexer: { name:'Hexer', role:'Spellcaster', weapon:'Ember staff', color:'#bf9be8', health:102, speed:7.24, damage:25, rate:0.397, range:24, skill:'Cinder Bloom', skillText:'Detonate a burst of flame at the cursor.', ultimate:'Witchfire', ultText:'Burn a wide area and slow the enemies inside it.', cooldown:7.5, mark:'staff' },
shade: { name:'Shade', role:'Skirmisher', weapon:'Twin daggers', color:'#78c8d8', health:112, speed:8.36, damage:22, rate:0.217, range:1.8, skill:'Ghoststep', skillText:'Blink through enemies and cut along your path.', ultimate:'Nightglass', ultText:'Strike repeatedly around you and evade retaliation.', cooldown:6, mark:'daggers' },
keeper: { name:'Keeper', role:'Healer', weapon:'Bell mace', color:'#e0cc83', health:131, speed:7.12, damage:26, rate:0.347, range:2, skill:'Lantern Rite', skillText:'Heal a targeted injured ally and nearby teammates. Automatically finds an injured ally or heals yourself.', ultimate:'Dawn Chorus', ultText:'Blast foes and heal allies around your target. Revive fallen allies at 70% HP. Finds an ally in need automatically.', cooldown:8, mark:'mace' }};

export const SLOTS = {
  helmet:'Helmet', chest:'Chest', gloves:'Gloves', boots:'Boots', ring1:'Ring I', ring2:'Ring II', amulet:'Amulet',
};
export const RARITIES = [
  { name:'boring', color:'#b8b6a6', weight:50 },
  { name:'cool', color:'#80cc9e', weight:27 },
  { name:'awesome', color:'#7faeeb', weight:15 },
  { name:'insane', color:'#c495ed', weight:6.5 },
  { name:'PEAK', color:'#f8bd66', weight:1.5 },
];
export const TEMPLES = [{ name:'Temple of Thorns', land:'Hollowwood', boss:'Morcant, the Rootbound' },
{ name:'Temple of Salt', land:'Drowned Coast', boss:'The Brine Widow' }];
export const BOSS_NAME = TEMPLES[0].boss;
export const RUNE_ORDER = ['Root','Moon','Ember'];

export const ENEMIES = {
  ...COAST_ENEMIES,...REGION_ENEMIES,
  wolf: { name:'Dusk Wolf', hp:95, speed:3.5, damage:13, range:1.65, wind:.51, color:'#9a85a8' },
  husk: { name:'Briar Husk', hp:136, speed:2.05, damage:17, range:1.7, wind:.61, color:'#859b6d' },
  wisp: { name:'Marsh Wisp', hp:88, speed:2.46, damage:14, range:6.4, wind:.78, color:'#84ced1' },
  bat: { name:'Grave Bat', hp:70, speed:3.85, damage:10, range:1.5, wind:.4, color:'#b095a9' },
  spider: { name:'Silkmaw', hp:117, speed:2.75, damage:14, range:4.8, wind:.65, color:'#bd916d' },
  knight: { name:'Hollow Sentinel', hp:230, speed:1.9, damage:23, range:2.25, wind:.82, color:'#aea1cb' },
  brute: { name:'Briar Colossus', hp:468, speed:1.75, damage:26, range:2.7, wind:.94, color:'#ac9c73' },
  boss: { name:BOSS_NAME, hp:200000, speed:2.15, damage:58, range:4.25, wind:.89, color:'#cd8061' },
};

export const ENEMY_RECOVERY=Object.freeze({...COAST_RECOVERY,...REGION_RECOVERY,wolf:.82,husk:1.05,wisp:.78,bat:.68,spider:.9,knight:1.15,brute:1.45,boss:1.25});

export function seeded(seed) {
  let i = seed >>> 0;
  const random=()=>{i=(Math.imul(i,1664525)+1013904223)>>>0;return i/4294967296;};
  random.saveState=()=>i;return random;
}
export const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
export const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
export const angle = (a,b) => Math.atan2(b.y-a.y,b.x-a.x);
export const deltaAngle = (a,b) => Math.atan2(Math.sin(a-b),Math.cos(a-b));

const point = (x,y) => ({x,y});
const object = (kind,x,y,extra={}) => ({kind,x,y,...extra});
const encounter = (id,name,x,y,waves,radius=8) => ({id,name,x,y,waves,radius});

const BASE_REGIONS = {
  forest:{
    name:'Hollowwood', width:90,height:99, spawn:point(46,73),
    paths:[
      [[46,76],[45,69],[43,63],[49,56],[53,51],[51,44],[46,38],[44,30],[47,20],[47,7]],
      [[44,65],[34,67],[26,63],[18,56],[20,46],[13,39],[12,30]],
      [[49,57],[62,62],[73,59],[78,52],[76,45],[69,36],[75,27],[72,18],[63,13],[47,15]],
      [[26,62],[31,55],[35,45],[31,36],[30,27],[34,21],[47,20]],
      [[13,39],[24,40],[35,45],[46,38],[56,33],[69,36]],
      [[33,21],[24,15],[16,17],[12,23],[12,30]],
      [[51,43],[60,42],[65,45],[76,45]], [[56,33],[58,27],[63,20],[63,13]],
      [[45,70],[40,74],[38,80],[43,84],[49,84],[54,78],[50,73],[45,70]],
      [[26,63],[21,66],[14,72],[19,78],[26,82],[32,78],[38,80]],
      [[54,78],[62,82],[69,78],[75,74],[78,67],[73,59]],
    ],
    encounters:[
      encounter('crossing','Blackroot Crossing',43,62,[['wolf','wolf','husk'],['wolf','husk','wisp']]),
      encounter('orchard','Hanged Orchard',19,54,[['husk','wolf','wolf'],['wisp','husk','husk'],['brute','wolf']]),
      encounter('glade','Foxglove Glade',35,46,[['wolf','wolf','wolf'],['husk','wisp','wisp']]),
      encounter('mere','Witchwater Ford',64,44,[['wisp','wisp','husk'],['wolf','wisp','wisp'],['brute','wisp']]),
      encounter('court','The Drowned Court',75,28,[['wisp','husk','husk','wolf'],['knight','wisp','wisp'],['brute','knight','wisp']],10),
      encounter('grove','Gallows Grove',30,27,[['wolf','husk','husk'],['brute','wolf','wolf'],['brute','knight','husk']],10),
      encounter('glimpse','The Lantern Graves',16,17,[['husk','husk','wolf'],['knight','wisp','wolf']]),
      encounter('ridge','Crowglass Ridge',58,26,[['wolf','wolf','wisp'],['knight','husk','wisp']]),
      encounter('stairs','The Pilgrim Steps',47,16,[['knight','husk','husk'],['knight','knight','wisp'],['brute','knight','husk']],9),
      encounter('thicket','Briar Hollow',14,72,[['wolf','husk','wolf'],['spider','wolf','wolf'],['brute','husk','spider']],10),
      encounter('pyre','Ashen Belfry',75,74,[['wisp','wolf','wisp'],['husk','knight','wisp'],['knight','wisp','knight']],10),
      encounter('moonfen','Moonfen Circle',24,40,[['wisp','husk','wolf'],['wisp','spider','knight'],['brute','wisp','husk']],10),
      encounter('widowroot','Whitebark Ruins',15,41,[['wolf','spider','wolf'],['knight','brute','husk']],9),
      encounter('loam','Barrow Hollow',29.5,79.5,[['spider','wisp','husk'],['brute','wolf','wolf']],9),
      encounter('bleak','The Broken Belfry',74.5,27.5,[['wolf','husk','wisp'],['knight','brute','wolf']],9),
      encounter('mourning','Griever’s Walk',54,34,[['wisp','wolf','wolf'],['brute','knight','spider']],9),
      encounter('thornwatch','Thornwatch Shrine',69,36,[['wolf','spider','husk'],['knight','wolf','spider'],['brute','knight','wolf']],10),
    ],
    props:[
      object('beacon',46,73,{id:'camp',name:'Emberwatch fire'}),
      object('sign',49,70,{id:'road',message:'Follow the marked seals on your map. The western road leads to Underroot Cave. The temple stands beyond the Pilgrim Steps.'}),
      object('npc',73,59,{id:'mara',name:'Mara, lamplighter',message:'The Rootbound took the temple. Follow the paired marks on your map to break each ward-seal. My fire will mend you.'}),
      object('beacon',75,60,{id:'town',name:'Bramblewick, walled forest hamlet'}),
      object('portal',12,30,{id:'cavemouth',name:'Underroot Cave',to:'cave',arrival:point(12,45)}),
      object('seal',30,25,{id:'root',guard:'grove',name:'Root Seal'}),
      object('seal',75,26,{id:'tide',guard:'court',name:'Tide Seal'}),
      object('seal',12,71,{id:'briar',guard:'thicket',name:'Briar Seal'}),
      object('seal',77,73,{id:'ash',guard:'pyre',name:'Ash Seal'}),
      object('seal',24,40,{id:'moon',guard:'moonfen',name:'Moon Seal'}),
      object('seal',15,41,{id:'bark',guard:'widowroot',name:'Whitebark Seal'}),
      object('seal',29.5,79.5,{id:'moss',guard:'loam',name:'Moss Seal'}),
      object('seal',74.5,27.5,{id:'mist',guard:'bleak',name:'Mist Seal'}),
      object('seal',54,34,{id:'veil',guard:'mourning',name:'Veil Seal'}),
      object('seal',69,36,{id:'thorn',guard:'thornwatch',name:'Thorn Seal'}),
      object('beacon',28,33,{id:'groveFire',name:'Gallows watchfire'}),
      object('portal',47,6,{id:'templedoor',name:'Temple of Thorns',guard:'stairs',to:'temple',arrival:point(25,58)}),
      object('cache',16,14,{id:'gravesCache',guard:'glimpse',name:'Grave offering'}),
      object('cache',35,42,{id:'gladeCache',guard:'glade',name:'Hunter’s coffer'}),
    ],
  },
  cave:{
    name:'Underroot Cave',width:45,height:50,spawn:point(12,45),
    paths:[
      [[12,45],[15,37],[12,30],[19,26],[27,29],[34,34],[37,42]],
      [[19,26],[23,20],[28,14],[28,6]], [[23,20],[16,15],[9,18],[7,11]],
      [[28,14],[35,18],[36,24],[27,29]],
      [[35,18],[39,13],[37,9],[33,7],[28,6]],
    ],
    encounters:[
      encounter('roost','The Sunken Roost',14,36,[['bat','bat','spider'],['bat','spider','spider']]),
      encounter('nest','The Silk Warren',36,37,[['bat','bat','spider'],['spider','spider','spider']]),
      encounter('gallery','Echo Galleries',23,21,[['bat','spider','spider'],['knight','bat','bat'],['brute','spider']],8),
      encounter('heart','The Candle Pit',28,9,[['spider','spider','bat'],['knight','brute','bat'],['brute','brute','spider']],9),
      encounter('hollow','Whispering Chasm',7,11,[['bat','spider','bat'],['wisp','bat','wisp'],['spider','bat','spider']],9),
      encounter('vault','Rime Vault',39,13,[['knight','bat','bat'],['wisp','knight','spider'],['knight','wisp','spider']],9),
    ],
    props:[
      object('npc',14,44,{id:'pick',name:'Pip, vein finder',message:'Blue crystals point back toward the cave mouth. When the ground starts shaking, step away from the silk.'}),
      object('portal',12,46,{id:'caveout',name:'Return to Hollowwood',to:'forest',arrival:point(13,32)}),
      object('cache',37,43,{id:'silkCache',guard:'nest',name:'Silkbound chest'}),
      object('seal',28,6,{id:'ember',guard:'heart',name:'Ember Seal'}),
      object('seal',7,9,{id:'echo',guard:'hollow',name:'Echo Seal'}),
      object('seal',40,11,{id:'frost',guard:'vault',name:'Frost Seal'}),
      object('seal',36,24,{id:'gloom',guard:'gallery',name:'Gloom Seal'}),
      object('sign',13,41,{id:'caveHint',message:'Follow the violet crystals back to the cave mouth.'}),
      object('beacon',16,27,{id:'caveFire',name:'Underroot watchfire'}),
    ],
  },
  temple:{
    name:'Temple of Thorns',width:75,height:64,spawn:point(25,58),
    paths:[[[25,61],[25,4]],[[10,49],[41,49]],[[10,34],[41,34]],[[13,19],[37,19]],[[25,13],[62,13],[62,9]]],
    encounters:[
      encounter('vestibule','The Sunless Vestibule',25,53,[['knight','husk','wisp'],['brute','knight','husk']],8),
      encounter('archive','The Rune Archive',25,43,[['knight','wisp','wisp'],['knight','knight','wisp'],['brute','knight']],10),
      encounter('wickhall','The Hall of Wicks',25,29,[['knight','husk','wisp'],['knight','knight','wisp'],['brute','knight','wisp']],10),
      encounter('sanctum','Morcant’s Sanctum',25,13,[['boss']],13),
    ],
    props:[
      object('npc',23,57,{id:'scribe',name:'Sethren, last archivist',message:'I hid the order of the runes in a verse beyond the first gate. The braziers further on must all burn together.'}),
      object('portal',25,60,{id:'templeout',name:'Return to Hollowwood',to:'forest',arrival:point(47,9)}),
      object('sign',25,48,{id:'runepoem',name:'Weathered inscription',message:'First the broken Root. Then the hollow Moon. Last, the living Ember.'}),
      object('rune',15,43,{id:'moonRune',name:'Moon'}),
      object('rune',25,40,{id:'emberRune',name:'Ember'}),
      object('rune',35,43,{id:'rootRune',name:'Root'}),
      object('sign',25,35,{id:'wickpoem',name:'Ash-covered plaque',message:'Kindle all three braziers before the first goes out. Each flame lasts 18 seconds.'}),
      object('brazier',18,31,{id:'wick1',name:'West brazier'}),
      object('brazier',32,31,{id:'wick2',name:'East brazier'}),
      object('brazier',25,26,{id:'wick3',name:'North brazier'}),
      object('beacon',25,21,{id:'templeFire',name:'Sanctum checkpoint'}),
      object('merchant',22,22,{id:'quartermaster',name:'Orrin’s shop'}),
      object('sanctuaryGate',42,13,{id:'firstLightGate',name:'First Light Sanctuary'}),
      object('altar',62,9,{id:'altar',name:'Everthorn Brazier',grand:true}),
    ],
  },
};
const BASE_GATES = [
  { y:46,open:'vestibule',label:'Vestibule Gate'},
  { y:37,open:'runes',label:'Rune Gate'},
  { y:23,open:'braziers',label:'Wick Gate'},
];

const scalePoint=p=>({...p,x:p.x*MAP_SCALE,y:p.y*MAP_SCALE});
export const REGIONS=Object.fromEntries(Object.entries(BASE_REGIONS).map(([zone,r])=>[zone,{
  ...r,width:r.width*MAP_SCALE,height:r.height*MAP_SCALE,spawn:scalePoint(r.spawn),
  paths:r.paths.map(path=>path.map(([x,y])=>[x*MAP_SCALE,y*MAP_SCALE])),
  props:r.props.map(p=>({...scalePoint(p),...(p.arrival?{arrival:scalePoint(p.arrival)}:{})})),
  // Encounters are local battles. Keep trigger distances close to pursuit range.
  encounters:r.encounters.map(e=>({...scalePoint(e),radius:e.id==='sanctum'?26:Math.min(15,e.radius*2)})),
}]));
Object.assign(REGIONS,COAST_REGIONS);
// This optional cemetery uses the existing forest clearing, keeping the
// terrain generation and the Unreal terrain mesh exactly in sync.
REGIONS.forest.encounters.push({
  ...encounter('hollowrest','Hollowrest Graveyard',REST.x,REST.y,[
    ['husk','wolf','wisp'],['knight','husk','wisp'],['knight','wolf','husk','wisp']
  ],15),optional:true
});
export const templeZone=zone=>zone==='temple'||zone==='salt'||zone==='ash';
export const PACK_PER_HERO=10,TEMPLE_PACK_LIMIT=80;
// Expand the authored lineups once, before the map and combat systems read
// them. Keep elite slots and the guardian leader in their original positions.
for(const [zone,region] of Object.entries(REGIONS))for(const battle of region.encounters){
  if(battle.waves[0][0]==='boss')continue;
  // Keep the opening and finale, including the intended guardian in slot
  // zero. Short encounters get a mixed middle wave of ordinary creatures.
  const first=battle.waves[0],last=battle.waves.at(-1);
  const mix=[...new Set([...first,...last])].filter(k=>!['brute','leviathan','slag'].includes(k));
  const middle=battle.waves.length>=3?battle.waves[1]:[PATROL_POOLS[zone][0],...mix];
  const waves=[first,middle,last];
  battle.waves=waves.map((wave,index)=>{
    const line=wave.slice(0,PACK_PER_HERO),regular=wave.filter(k=>k!=='brute'&&k!=='leviathan'&&k!=='slag');
    const pool=regular.length?regular:wave;
    for(let i=0;line.length<PACK_PER_HERO;i++)line.push(pool[i%pool.length]);
    return balanceEncounterWave(line,zone,battle.id,index);
  });
}
export const GATES=BASE_GATES.flatMap(g=>Array.from({length:MAP_SCALE},(_,i)=>({...g,y:g.y*MAP_SCALE+i})));
export const MORCANT_GATE_Y=21*MAP_SCALE-2;
export function morcantArenaGate(x,y){return y>=MORCANT_GATE_Y&&y<MORCANT_GATE_Y+2&&Math.floor(x/MAP_SCALE)>=12&&Math.floor(x/MAP_SCALE)<=38;}
export function morcantArenaInside(p){return p.zone==='temple'&&p.y>=4*MAP_SCALE&&p.y<MORCANT_GATE_Y-.4&&p.x>=12*MAP_SCALE&&p.x<42*MAP_SCALE-.4;}
export function templeGateClosed(x,y,progress){if(morcantArenaGate(x,y))return !!progress.morcantArenaLocked;return Math.floor(x/MAP_SCALE)===42&&Math.floor(y/MAP_SCALE)>=11&&Math.floor(y/MAP_SCALE)<=15?!progress.sanctum:GATES.some(g=>Math.floor(y)===g.y&&!progress[g.open]);}

export const ROUTE_WARDS = {
  grove:['orchard'], court:['mere'], gallery:['roost'], heart:['gallery'], stairs:['ridge'], moonfen:['glimpse'], thornwatch:['glade'],
};

export const SEAL_GUARDIANS = {
  clinker:{name:'The Hammer of Sootfall',color:'#ff9f46',hp:1010},
  flue:{name:'Sister of the Scald',color:'#ffa781',hp:1090},
  caldera:{name:'The Last Immolation',color:'#ff664d',hp:1330},
  crucible:{name:'The Crucible Keeper',color:'#ffab4b',hp:1010},
  ashmine:{name:'The Saltpeter Fiend',color:'#ffd86c',hp:1010},
  kilnroad:{name:'The Bellows Hound',color:'#ff9146',hp:1010},
  char:{name:'The Cinder Widow',color:'#ff9580',hp:1090},
  sinter:{name:'The Glassmaker',color:'#ffe68c',hp:1090},
  ladle:{name:'The Molten Sentinel',color:'#ff8545',hp:1090},
  sulfur:{name:'The Sulfur Gardener',color:'#ffd745',hp:1330},
  rondel:{name:'The Iron Pilgrim',color:'#ff8964',hp:1330},
  blisters:{name:'The Blistered King',color:'#ff5246',hp:1330},
  ribyard:{name:'Keelclaw, the Ship Eater',color:'#fc8b74',hp:1010},
  needle:{name:'The Last Chorister',color:'#82e5ff',hp:1090},
  maelstrom:{name:'Breaker of Lights',color:'#cf94ff',hp:1330},
  flukes:{name:'The Whalebone Butcher',color:'#f6d7a3',hp:1020},
  nets:{name:'Gullhaven’s Last Haul',color:'#83d7ca',hp:950},
  flotsam:{name:'The Shellbound',color:'#b3c4ff',hp:1060},
  moorings:{name:'The Chain Matron',color:'#c6b9ec',hp:1240},
  undertow:{name:'Nine Fathoms',color:'#74bafa',hp:1010},
  shrouds:{name:'The Silt Bride',color:'#adbbf1',hp:1090},
  hatchery:{name:'Inkvein',color:'#b8a1ee',hp:1140},
  sounding:{name:'The Deep Listener',color:'#6dd4d8',hp:1210},
  ebb:{name:'The Ebb Reaver',color:'#a0d8f2',hp:1220},
  grove:{name:'The Gallows Hart',color:'#edaa68',hp:970},
  court:{name:'The Siltwarden',color:'#a5d4d5',hp:1080},
  heart:{name:'The Candle Husk',color:'#c399e2',hp:1120},
  thicket:{name:'The Bramble King',color:'#94e491',hp:1030},
  pyre:{name:'The Cinder Sexton',color:'#ff785b',hp:1060},
  moonfen:{name:'The Moonbound Revenant',color:'#b5b1ff',hp:1090},
  widowroot:{name:'The Pale Huntress',color:'#c5fbed',hp:1100},
  loam:{name:'The Barrow Knight',color:'#ceea79',hp:1040},
  bleak:{name:'The Mute Bellringer',color:'#93daff',hp:1150},
  mourning:{name:'The Shrouded Hart',color:'#e791df',hp:1120},
  thornwatch:{name:'The Thornwarden',color:'#7ecb9e',hp:1110},
  hollow:{name:'Sister of Echoes',color:'#e393ef',hp:1000},
  vault:{name:'The Hoarfrost Knight',color:'#8edffc',hp:1140},
};

function pathDistance(x,y,paths) {
  let result=Infinity;
  for (const path of paths) for(let i=1;i<path.length;i++) {
    const [ax,ay]=path[i-1], [bx,by]=path[i], dx=bx-ax,dy=by-ay;
    const t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);
    result=Math.min(result,Math.hypot(x-ax-dx*t,y-ay-dy*t));
  }
  return result;
}
const inside=(x,y,ax,ay,bx,by)=>x>=ax&&x<=bx&&y>=ay&&y<=by;

export function buildMap(zone) {
  if(ASH_MAPS[zone])return ASH_MAPS[zone];
  if(COAST_MAPS[zone])return COAST_MAPS[zone];
  const region=BASE_REGIONS[zone], random=seeded({forest:19280,cave:5037,temple:6453}[zone]);
  const tiles=[], props=[...region.props], blockers=[];
  for(let y=0;y<region.height;y++) for(let x=0;x<region.width;x++){
    const n=random(), path=pathDistance(x+.5,y+.5,region.paths);
    const close=[...region.props,...region.encounters].some(p=>distance({x,y},p)<(p.waves?5.5:3.3));
    let tile;
    if(zone==='forest'){
      const creek=Math.abs(y-(39+Math.sin(x*.14)*3.5))<1.5;
      const town=inside(x,y,68,54,81,64), court=inside(x,y,69,23,81,30)||inside(x,y,72,71,79,77);
      const camp=Math.hypot(x-46,y-73)<5.6;
      const oldRoad=path<1.08&&(Math.sin(x*.25+y*.19)+Math.cos(x*.14-y*.3)>-.25);
      tile=creek?(path<2.65?'bridge':'water'):town||court||camp||oldRoad?'slate':path<1.65+n*.55?'road':n>.69?'moss':'grass';
      if(x<2||y<2||x>=region.width-2||y>=region.height-2) tile='cliff';
      if(tile==='grass'||tile==='moss'){
        if(path>2.8&&!close&&n>.91){
          const p=object(n>.955?'oak':'pine',x+.5,y+.5,{seed:(x+y*3)%12,russet:n>.98&&y>51});
          props.push(p); blockers.push({...p,r:.49});
        } else if(n<.11&&!close&&path>1.4) props.push(object(n<.05?'moonFlowers':'fern',x+.5,y+.5,{seed:(x+y)%12}));
        else if(n>.82&&n<.855&&path>3&&!close){
          const p=object('rock',x+.5,y+.5,{seed:(x+y)%12}); props.push(p); blockers.push({...p,r:.38});
        }
      }
    } else if(zone==='cave'){
      const inChamber=region.encounters.some(e=>distance({x,y},e)<6.5)||close;
      const veinThreshold=x>34&&y<17 ? .37 : .72;
      tile=inChamber||path<2.8+n*1.4?(n>veinThreshold?'caveVein':'cave'):'void';
      if(x<1||y<1||x>=region.width-1||y>=region.height-1)tile='void';
      if(tile!=='void'&&path>2.75&&!close&&n>.85) props.push(object('crystal',x+.5,y+.5,{seed:(x+y)%12}));
    } else {
      const sanctuary=inside(x,y,47,4,71,22),approach=inside(x,y,38,11,47,15);
      const inHall=sanctuary||approach||inside(x,y,9,39,41,61)||inside(x,y,11,24,39,37)||inside(x,y,12,4,38,22)||Math.abs(x-25)<=3&&inside(x,y,0,4,50,61);
      tile=inHall?(Math.abs(x-25)<2||y===13?'carpet':n>.65?'brickLight':'brick'):'void';
      if(sanctuary){const radius=Math.hypot((x-62)*.85,(y-9));const aisle=Math.abs(x-62)<=1&&y>=9&&y<=13||Math.abs(y-13)<=1&&x<=62;tile=aisle||radius<4.4&&radius>3.3?'carpet':radius<3.3||Math.abs(radius-6)<.7?'brickLight':n>.77?'brickLight':'brick';if(x===47&&y!==11&&y!==12&&y!==13&&y!==14&&y!==15||x===71||y===4||y===22)tile='wall';}
      if(approach&&x===42)tile='gate';
      for(const gate of BASE_GATES) if(y===gate.y&&inHall) tile=Math.abs(x-25)<=2?'gate':'wall';
      if(tile!=='void'&&n>.89&&!close&&(x%7===0)&&(y%5===0)) props.push(object('pillar',x+.5,y+.5,{seed:n}));
    }
    tiles.push(tile);
  }
  if(zone==='forest'){
    for(const [x,y] of [[69,56],[78,56],[69,62],[81,61]]){
      const p=object('house',x,y);props.push(p);blockers.push({...p,r:1.05});
    }
    for(const [x,y] of [[44,8],[50,8],[45,12],[49,12],[70,24],[80,24],[72,31],[79,31],[28,24],[32,24],[67,59],[82,58]]) props.push(object('lamp',x,y));
    // The first fire is an old abbey courtyard. The open centre remains navigable.
    const ruins=[
      ['moonTallArch',42,69],['moonWall',39,71],['moonStatue',49,68],['moonWall',51,71],
      ['moonFallen',42,74],['moonArch',48,77],['moonWall',44,80],['moonStatue',40,75],
      ['moonFlowers',41,71],['moonFlowers',49,72],['moonFlowers',45,79],
      ['moonArch',40,63],['moonWall',46,61],['moonFallen',47,64],['moonWall',39,65],
      ['moonTallArch',27,24],['moonStatue',34,26],['moonFallen',27,29],['moonWall',33,29],
      ['moonWall',68,26],['moonTallArch',79,23],['moonStatue',80,29],['moonFallen',71,30],
      ['moonArch',45,10],['moonStatue',51,10],['moonWall',44,15],['moonWall',51,15],
      ['moonWall',15,31],['moonFallen',9,27],['moonArch',15,26],['moonStatue',14,18],
      ['moonStatue',69,55],['moonArch',81,57],['moonWall',80,63],
      ['moonWall',11,68],['moonArch',16,69],['moonFlowers',13,71],['moonFlowers',13,73],
      ['moonStatue',10,74],['moonFallen',16,75],['moonTallArch',78,71],['moonWall',72,71],
      ['moonFallen',78,76],['moonStatue',72,77]
    ];
    for(const [kind,x,y] of ruins){
      const p=object(kind,x,y,{seed:(x*3+y)%12});
      if(region.props.some(v=>distance(p,v)<1.4))continue;
      props.push(p);
      if(kind!=='moonFlowers'){
        const radius=kind==='moonTallArch'?1.2:kind==='moonWall'?.84:kind==='moonStatue'?.73:.55;
        blockers.push({...p,r:radius});
      }
    }
    // A few clustered ruins along the outer road edges add landmarks between encounters.
    for(let y=6;y<region.height-6;y+=3)for(let x=6;x<region.width-6;x+=3){
      const d=pathDistance(x,y,region.paths),v=random(),tile=tiles[y*region.width+x];
      if(d<3.2||d>6.8||!['grass','moss'].includes(tile)||v<.76)continue;
      const p=object(v>.94?'moonArch':v>.85?'moonWall':'moonFallen',x,y,{seed:(x+y)%12});
      if(props.some(q=>distance(q,p)<1.6)||region.encounters.some(q=>distance(q,p)<4))continue;
      props.push(p);blockers.push({...p,r:.72});
      props.push(object('moonFlowers',x+.7,y+.4,{seed:(x+y)%12}));
    }
    for(const [x,y] of [[41,72],[49,75],[46,79],[68,54],[81,54],[81,64],[74,72],[78,74],[73,76]]) props.push(object('lamp',x,y));
    for(const [x,y] of [[70,27],[79,26],[72,28],[79,30],[27,24],[32,25],[45,9],[49,9]]) props.push(object('pillar',x,y));
  }
  if(zone==='cave'){
    for(const [x,y] of [[5,9],[9,9],[5,12],[9,12],[37,10],[41,10],[42,12],[41,15],[38,15]])props.push(object('crystal',x,y,{seed:(x+3*y)%12}));
    for(const [x,y] of [[6,8],[8,8],[38,12],[40,14]])props.push(object('lamp',x,y));
  }
  if(zone==='temple') for(const [x,y] of [[21,57],[29,57],[14,47],[36,47],[13,28],[37,28],[19,21],[31,21],[14,10],[36,10],[20,5],[30,5]]) props.push(object('lamp',x,y));
  if(zone==='temple'){for(const [x,y] of [[49,12],[49,15],[54,6],[69,6],[54,19],[69,19],[60,5],[64,5],[59,11],[65,11],[56,15],[68,15]])props.push(object('lamp',x,y));
    for(const [x,y] of [[50,6],[57,6],[67,6],[70,10],[70,19],[50,20],[57,20],[67,20]]){const p=object('moonTallArch',x,y,{seed:(x+y)%2});props.push(p);}
    for(const [x,y] of [[54,9],[69,9],[55,17],[68,17]]){const p=object('moonStatue',x,y,{seed:(x+y)%2});props.push(p);}
    for(const [x,y] of [[61,7],[62,7],[63,7]])blockers.push({x,y,r:.62,kind:'altarFooting'});
  }
  if(zone==='temple')for(const [kind,x,y] of [['moonStatue',11,49],['moonStatue',39,49],['moonWall',12,43],['moonWall',38,43],['moonStatue',14,29],['moonStatue',36,29],['moonFallen',13,12],['moonFallen',37,12]]){
    const p=object(kind,x,y);props.push(p);blockers.push({...p,r:.72});
  }
  // Populate the larger clearings between landmarks without stretching the
  // original sprites. Reserve every road and arena for movement and combat.
  const dressing=seeded(519531);
  if(zone==='forest'||zone==='cave'){
    const occupied=new Set(props.map(p=>Math.floor(p.y)*region.width+Math.floor(p.x)));
    for(let y=1;y<region.height-1;y++)for(let x=1;x<region.width-1;x++){
      const key=y*region.width+x,tile=tiles[key];
      const forest=zone==='forest';
      if(occupied.has(key)||!(forest?['grass','moss']:['cave','caveVein']).includes(tile))continue;
      if(dressing()>(forest?.40:.26))continue;
      const p={x:x+.17+dressing()*.66,y:y+.17+dressing()*.66};
      if(region.props.some(q=>distance(p,q)<2.4)||region.encounters.some(q=>distance(p,q)<3.7))continue;
      const d=pathDistance(p.x,p.y,region.paths);
      if(d<(forest?1.7:2.45))continue;
      const seed=Math.floor(dressing()*12);
      if(!forest){
        props.push({...p,kind:'crystal',seed});
      }else if(d>3.4&&seed<6){
        const tree={...p,kind:seed<4?'pine':'oak',seed,russet:p.y>52&&seed===5};
        props.push(tree);blockers.push({...tree,r:.49});
      }else props.push({...p,kind:seed<8?'fern':'moonFlowers',seed});
    }
    if(zone==='forest'){
      for(const [x,y] of [[71,55],[76,55],[80,56],[71,63],[75,63],[79,63]]){
        const house=object('house',x,y);props.push(house);blockers.push({...house,r:1.05});
      }
    }
  }else{
    // Pairs of torches guide the party along the central aisle. Buttresses
    // stay at the outside of the halls, beyond the main fighting space.
    for(const y of [57,53,49,44,40,35,31,27,20,16,10,7]){
      for(const x of [22,28]){
        if(!props.some(p=>distance(p,{x,y})<1.5))props.push(object('lamp',x,y));
      }
      const west=y>=39?10:y>=24?12:13;
      for(const x of [west,50-west]){
        if(props.some(p=>distance(p,{x,y})<2))continue;
        props.push(object(y%2?'moonArch':'moonWall',x,y,{seed:y+1}));
        props.push(object('lamp',x+(x<25?1:-1),y));
      }
    }
  }
  if(zone==='forest'){
    // Clear the old ruins and their corresponding collision geometry
    // before rebuilding the footprints from the remaining masonry.
    for(const list of [props,blockers])for(let i=list.length-1;i>=0;i--){
      const p=list[i];
      if(!p.id&&clearTempleScenery(zone,p.x*MAP_SCALE,p.y*MAP_SCALE))list.splice(i,1);
    }
  }
  // Construct architecture collision from masonry footings, not a single
  // invisible circle at the centre of a door opening.
  const ruinKinds=new Set(['moonArch','moonTallArch','moonWall','moonStatue','moonFallen']);
  const physical=blockers.filter(p=>!ruinKinds.has(p.kind));
  for(const p of props.filter(p=>ruinKinds.has(p.kind))){
    const flip=(p.seed??0)%2===1;
    const offsets=p.kind==='moonArch'?[-1.22,1.22]:p.kind==='moonTallArch'?[-2.02,0,2.02]:p.kind==='moonWall'?[-1.20,-.6,0,.6,1.20]:p.kind==='moonFallen'?[-.8,0,.8]:[0];
    for(const offset of offsets)physical.push({...p,x:p.x+(flip?0:offset/MAP_SCALE),y:p.y+(flip?offset/MAP_SCALE:0),r:p.kind==='moonStatue'?.62:p.kind==='moonFallen'?.40:.34});
  }
  const scaled=REGIONS[zone], expanded=[];
  for(let y=0;y<scaled.height;y++)for(let x=0;x<scaled.width;x++)expanded.push(zone==='temple'&&morcantArenaGate(x,y)?'gate':tiles[Math.floor(y/MAP_SCALE)*region.width+Math.floor(x/MAP_SCALE)]);
  const placed=props.map(p=>({...scalePoint(p),...(p.arrival?{arrival:scalePoint(p.arrival)}:{})}));
  // Ruin construction changes the ground itself: old paved foundations and
  // scattered broken paving extend into the surrounding soil. Border stones
  // taper off irregularly; never alter water, cliffs or gameplay gate tiles.
  for(const p of placed.filter(v=>['moonArch','moonTallArch','moonWall','moonStatue','moonFallen'].includes(v.kind))){
    const flip=(p.seed??0)%2===1;
    const width=p.kind==='moonTallArch'?3.4:p.kind==='moonWall'?2.3:p.kind==='moonArch'?2.25:1.65;
    const depth=p.kind==='moonFallen'?1.45:1.75,reach=Math.ceil(Math.max(width,depth)+.8);
    for(let y=Math.floor(p.y)-reach;y<=Math.floor(p.y)+reach;y++)for(let x=Math.floor(p.x)-reach;x<=Math.floor(p.x)+reach;x++){
      if(x<0||y<0||x>=scaled.width||y>=scaled.height)continue;
      const i=y*scaled.width+x;if(!['grass','moss','road','slate'].includes(expanded[i]))continue;
      const dx=x+.5-p.x,dy=y+.5-p.y,a=flip?dy:dx,b=flip?dx:dy;
      const d=(a/width)**2+(b/depth)**2,scatter=seeded((x*739+y*181+9)>>>0)();
      if(d<.59||(d<1.02&&scatter>.28)||(d<1.40&&scatter>.77))expanded[i]='slate';
    }
  }
  if(zone==='forest')carveTempleApproach(zone,expanded,scaled.width);
  const scaledBlockers=physical.map(scalePoint);
  if(zone==='forest')scaledBlockers.push(...GRAVE_BLOCKERS);
  const blockerCells=new Map();
  for(const blocker of scaledBlockers){
    const key=Math.floor(blocker.y)*scaled.width+Math.floor(blocker.x);
    if(!blockerCells.has(key))blockerCells.set(key,[]);
    blockerCells.get(key).push(blocker);
  }
  return {...scaled,zone,tiles:expanded,props:placed,blockerCells,blockerReach:scaledBlockers.reduce((max,p)=>Math.max(max,p.r),0)};
}
export const MAPS=Object.fromEntries(Object.keys(REGIONS).map(zone=>[zone,buildMap(zone)]));
export function tileAt(zone,x,y) {
  const map=MAPS[zone], col=Math.floor(x),row=Math.floor(y);
  return col<0||row<0||col>=map.width||row>=map.height?'void':map.tiles[row*map.width+col];
}

// A missing floor is not cover. Pools, ledge drops and the unquenched
// spillway only stop ground movement. Keep checking solid map boundaries,
// gates, the arena and structure footprints even over a pool.
export function projectilePassable(zone,x,y,progress,r=.04) {
  return passable(zone,x,y,progress,r,true);
}
export function passable(zone,x,y,progress,r=.27,airborne=false) {
  const arena=progress?.arena;
  if(arena?.zone===zone&&(x-arena.x)**2+(y-arena.y)**2>(arena.r-r)**2)return false;
  for(const [dx,dy] of [[-r,0],[r,0],[0,-r],[0,r],[0,0]]){
    const tile=tileAt(zone,x+dx,y+dy);
    if(tile==='void'||tile==='cliff'||tile==='wall')return false;
    if(!airborne&&(tile==='water'||tile==='lava'||tile==='escarpment'||
       tile==='ashbridge'&&!ashKeyForged(progress)))return false;
    {}
    if(zone==='salt'&&!saltGateOpen(x+dx,y+dy,progress))return false;
    if(tile==='gate'&&templeGateClosed(x+dx,y+dy,progress)) return false;
  }
  const map=MAPS[zone];
  if(!map.blockerReach)return true;
  const reach=r+map.blockerReach;
  for(let row=Math.floor(y-reach);row<=Math.floor(y+reach);row++)for(let col=Math.floor(x-reach);col<=Math.floor(x+reach);col++){
    if(col<0||col>=map.width)continue;
    const cell=map.blockerCells.get(row*map.width+col);
    if(cell?.some(p=>Math.hypot(x-p.x,y-p.y)<p.r+r))return false;
  }
  return true;
}
