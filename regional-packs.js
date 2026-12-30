import {REGION_ENEMIES} from './region-enemies.js?build=portfolio-demo-inventory-128';
import {meleeEnemy} from './enemy-mix.js?build=portfolio-demo-inventory-128';
import {REST} from './grave-layout.js?build=portfolio-demo-inventory-128';

// Habitat anchors shared by the encounter director and the
// environmental hazards. Each zone supplies [map X, map Y, theme index].
// Multiple sites can have the same theme (for example, the two graveyards).
const forest=['poison','nature','arcane','curse'];
const coast=['water','slow','freezing','curse'];
const habitats={forest:[forest,[[140,184,0],[257,176,0],[323,120,0],[REST.x,REST.y,3],[64,68,3],[188,64,2],[232,104,2],[313,285,2],[100,132,1],[172,248,1],[74,310,1],[224,326,1]]],
cave:[forest,[[56,144,1],[144,148,0],[112,36,3],[28,44,3],[92,84,2],[156,52,2]]],
temple:[forest,[[100,212,1],[100,172,2],[100,116,3]]],
coast:[coast,[[158,228,0],[156,178,0],[216,231,0],[278,287,3],[94,253,1],[275,205,1],[209,170,1],[46,179,3],[34,58,3],[88,111,2],[105,43,2],[162,88,2],[252,93,3],[222,51,0],[275,161,0]]],
salt:[coast,[[72,162,0],[29,135,3],[115,135,1],[72,119,2]]]};
export function regionalTheme(zone,x,y,exclude=null){
 const region=habitats[zone];if(!region)return null;
 const [themes,sites]=region;
 let nearest=Infinity,chosen;
 for(const [a,b,i] of sites){
  const d=(x-a)**2+(y-b)**2;
  if(d<nearest&&themes[i]!==exclude){nearest=d;chosen=i;}
 }
 return themes[chosen];
}

// Group once per chapter so that shared themes (e.g. curse) never leak
// another chapter's species. Each anchor refers to its chapter's own set.
const chapters=[null,forest,coast];
const pools=new Map();
for(const [kind,enemy] of Object.entries(REGION_ENEMIES)){
 const themes=chapters[enemy.chapter];
 if(!themes?.includes(enemy.theme))continue;
 if(!pools.has(themes))pools.set(themes,new Map());
 const chapter=pools.get(themes);
 if(!chapter.has(enemy.theme))chapter.set(enemy.theme,[]);
 chapter.get(enemy.theme).push(kind);
}
// Used by the restoration panorama when the real survivor list leaves
// empty space. It never introduces a species from a different biome.
export function regionalResidents(zone,x,y){
 const region=habitats[zone];
 return region?pools.get(region[0])?.get(regionalTheme(zone,x,y)):null;
}

// Many side-path patrols are singletons. Allocate their share of the
// two-newcomer rolls to pairs without adding any members or extra spawns.
export function mixPatrolSites(sites,random){
 let eligible=0;
 for(const site of sites)if(site.members.length>=2)eligible++;
 const twinChance=eligible?Math.min(.45,.10*sites.length/eligible):0;
 for(const site of sites){
  const line=mixRegionalPack(site.members.map(m=>m.kind),site,random,false,twinChance);
  for(let i=0;i<line.length;i++)site.members[i].kind=line[i];
 }
}

const protectedKinds=new Set(['boss','brute','leviathan','slag']);

// Change individual slots, never the size, placement, or timing of a pack.
// Keep the scripted opening, champions and last example of each authored
// species. In tiny patrols a lone ranged slot may need the nearest habitat
// with a ranged enemy. The 3:1 role budget takes priority in that case.
export function mixRegionalPack(line,site,random,scripted=false,twinChance=.10){
 const {zone,x,y,id}=site;
 if(!line.length||!habitats[zone]||line[0]==='boss')return line;
 const cemetery=id==='hollowrest';
 const roll=random();
 const count=cemetery?2:roll<.55?0:line.length>1&&roll>=1-twinChance?2:1;
 if(!count)return line;
 const [themes,sites]=habitats[zone],chapter=pools.get(themes);
 if(!chapter)return line;
 const home=regionalTheme(zone,x,y),near=regionalTheme(zone,x,y,home);
 // Keep the first of a two-creature mix local. Sometimes the second
 // wanders over from the nearest adjacent region.
 for(let i=0;i<count;i++){
  const alternate=!cemetery&&near&&(count===1||i===1)&&random()<.17;
  const preferred=alternate?near:home;
  const pool=chapter.get(preferred);
  if(!pool?.length)break;
  const first=Math.floor(random()*pool.length);
  let choice=-1,kind,score=Infinity;
  for(let j=scripted?1:0;j<line.length;j++){
   const original=line[j];
   if(REGION_ENEMIES[original]||protectedKinds.has(original))continue;
   if(scripted&&line.indexOf(original)===j)continue;
   const melee=meleeEnemy(original);
   for(let k=0;k<pool.length;k++){
    const candidate=pool[(first+k)%pool.length];
    if(meleeEnemy(candidate)!==melee)continue;
    const cost=(line.includes(candidate)?2:0)+k;
    if(cost<score){choice=j;kind=candidate;score=cost;}
   }
   if(score===0)break;
  }
  if(choice<0&&!scripted){
   // A pair of melee-only species cannot replace a ranged member.
   // Borrow the closest compatible species, preserving patrol roles.
   const slot=line.findIndex(k=>!REGION_ENEMIES[k]&&!protectedKinds.has(k));
   if(slot<0)break;
   for(const [a,b,index] of sites){
    const d=(a-x)**2+(b-y)**2;
    if(d>=score)continue;
    const match=chapter.get(themes[index])?.find(k=>meleeEnemy(k)===meleeEnemy(line[slot]));
    if(match){choice=slot;kind=match;score=d;}
   }
  }
  if(choice<0)break;
  line[choice]=kind;
 }
 return line;
}
