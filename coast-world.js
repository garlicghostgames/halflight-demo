import {carveTempleApproach,clearTempleScenery} from './temple-paths.js?build=portfolio-demo-shoreline-127';
// Chapter II is authored directly in walking units. Each polyline doubles as
// a route for placing breakables, so every pier and side path has a purpose.
const at=(x,y)=>({x,y});
const prop=(kind,id,name,x,y,more={})=>({kind,id,name,x,y,...more});
const battle=(id,name,x,y,waves,radius=14)=>({id,name,x,y,waves,radius});
const coast={
  name:'Drowned Coast',width:324,height:320,spawn:at(160,276),
  paths:[
    [[160,276],[150,252],[158,228],[148,206],[156,178],[139,154],[148,133],[167,112],[162,88],[149,64],[156,57],[156,31]],
    [[150,252],[119,243],[94,253],[62,241],[54,211],[46,179]],
    [[46,179],[74,162],[107,172],[131,186],[156,178]],
    [[46,179],[39,145],[57,122],[88,111],[106,127],[148,133]],
    [[88,111],[68,83],[79,52],[105,43],[126,59],[149,64]],
    [[158,228],[188,242],[216,231],[242,248],[268,231],[275,205],[258,185],[275,161]],
    [[156,178],[181,159],[209,170],[235,152],[275,161]],
    [[275,161],[290,137],[280,112],[252,93],[248,74],[222,51]],
    [[167,112],[194,95],[213,100],[228,80],[222,51],[191,41],[168,37],[156,37],[156,31]],
    [[107,172],[98,203],[119,243]],
    [[209,170],[204,198],[216,231]],
    [[79,52],[55,41],[34,58]],
    [[242,248],[249,274],[278,287]],
    [[160,276],[173,289],[178,302]],
  ],
  encounters:[
    battle('nets','The Black Nets',158,228,[['crab','crab','skater'],['drowned','skater','crab']]),
    battle('flukes','Whalebone Flats',94,253,[['crab','drowned','crab'],['skater','drowned','medusa'],['drowned','drowned','skater']]),
    battle('ribyard','The Ribyard',46,179,[['crab','crab','medusa'],['drowned','drowned','siren'],['crab','skater','crab']],15),
    battle('flotsam','Scuttlers’ Rest',88,111,[['skater','crab','medusa'],['medusa','medusa','drowned']]),
    battle('watch','The Last Watch',34,58,[['drowned','siren','skater'],['leviathan','drowned']]),
    battle('moorings','Chain Moorings',105,43,[['drowned','crab','drowned'],['skater','siren','drowned'],['leviathan','siren']]),
    battle('windlass','Windlass Quay',156,178,[['medusa','crab','skater'],['siren','drowned','crab']]),
    battle('horizon','Split Horizon',148,133,[['drowned','skater','medusa'],['medusa','siren','medusa']]),
    battle('undertow','The Undertow',216,231,[['crab','skater','skater'],['drowned','medusa','crab']]),
    battle('pilots','Pilots’ End',278,287,[['skater','siren','skater'],['leviathan','medusa']]),
    battle('shrouds','Shrouds of Silt',275,205,[['medusa','skater','drowned'],['siren','crab','siren']]),
    battle('needle','Siren’s Needle',275,161,[['skater','medusa','medusa'],['drowned','crab','leviathan'],['siren','medusa','drowned']],15),
    battle('hatchery','The Ink Hatchery',209,170,[['skater','medusa','crab'],['medusa','medusa','siren']]),
    battle('sounding','Dead Sound',252,93,[['siren','crab','medusa'],['skater','drowned','crab'],['leviathan','skater']]),
    battle('maelstrom','Maw of the Maelstrom',222,51,[['crab','drowned','medusa'],['siren','siren','skater'],['leviathan','drowned','medusa']],15),
    battle('ebb','The Ebb Steps',162,88,[['medusa','skater','siren'],['leviathan','medusa']]),
    battle('saltwatch','Widow’s Landing',154,62,[['crab','siren','drowned'],['leviathan','skater','skater'],['drowned','siren','medusa']],15),
  ],
  props:[
    prop('beacon','harborFire','Gullhaven',160,276),
    prop('npc','netkeeper','Linn, keeper of nets',157,272,{message:'The tide brought my brother home. Black pearls filled his eyes. Relight every lighthouse on your map before the Widow calls the rest of us.'}),
    prop('merchant','harborMarket','Bran’s chandlery',165,273),
    prop('sign','quayChart','Harbour chart',153,266,{message:'The lighthouses marked on your map have gone dark. Clear their defenders and relight them to open the Temple of Salt due north.'}),
    prop('sign','pierLetter','A salt-stained letter',178,302,{message:'You told me to tie a lamp to the pier. It burns all night now. Every morning there are more footprints leading up from the water.'}),
    prop('cache','pilotsChest','Lost pilot’s chest',283,291,{guard:'pilots'}),
    prop('cache','watchChest','Watchman’s chest',30,55,{guard:'watch'}),
    prop('sign','flotsamLetter','Ship’s log',81,117,{message:'Every lighthouse went dark in a single breath. Then came the singing. Even with our ears stopped, we could feel it in our teeth.'}),
    prop('portal','saltdoor','Temple of Salt',156,31,{to:'salt',arrival:at(72,184)}),
  ],
};

// Each district contributes one lighthouse before we draw the extra sites.
// Use the encounter coordinates for the ritual, rewards and map markers.
const districts=[
  [['flukes','Whalebone'],['ribyard','Ribyard'],['nets','Black Nets']],
  [['flotsam','Scuttlers’'],['moorings','Moorings']],
  [['undertow','Undertow'],['shrouds','Silt']],
  [['hatchery','Ink'],['needle','Needle']],
  [['sounding','Dead Sound'],['maelstrom','Maelstrom'],['ebb','Ebb']]
];
const lighthouses=districts.flatMap((group,district)=>group.map(([guard,label],i)=>{
  const {x,y}=coast.encounters.find(e=>e.id===guard);
  return prop('seal','light-'+guard,label+' Lighthouse',x,y,{guard,district,fireSide:i%2?-1:1});
}));
coast.props.push(...lighthouses);

export function selectLighthouses(candidates,random,count){
  const pool=candidates.slice(),chosen=[];
  for(let district=0;district<districts.length;district++){
    const choices=pool.filter(s=>s.district===district);
    const pick=choices[Math.floor(random()*choices.length)];
    chosen.push(pick);
    pool.splice(pool.indexOf(pick),1);
  }
  while(chosen.length<count&&pool.length)chosen.push(...pool.splice(Math.floor(random()*pool.length),1));
  return chosen;
}

const salt={
  name:'Temple of Salt',width:144,height:204,spawn:at(72,184),
  paths:[
    [[72,190],[72,162],[72,143],[72,119],[72,105],[72,89],[72,69],[72,38],[72,15]],
    [[72,162],[46,162],[29,151],[29,129],[54,118],[72,119]],
    [[72,162],[98,162],[115,151],[115,129],[90,118],[72,119]],
    [[54,118],[72,105],[90,118]],
  ],
  encounters:[
    battle('vespers','The Barnacled Nave',72,162,[['drowned','crab','drowned'],['siren','skater','medusa'],['leviathan','drowned','crab']]),
    battle('ossuary','Pearl Ossuary',29,135,[['medusa','skater','medusa'],['leviathan','siren']]),
    battle('cistern','The Black Cistern',115,135,[['crab','drowned','crab'],['leviathan','medusa']]),
    battle('choir','Choir of the Lost',72,119,[['siren','drowned','siren'],['medusa','skater','drowned'],['leviathan','siren','crab']],15),
    battle('widow','The Brine Widow',72,38,[['boss']],20),
  ],
  props:[
    prop('portal','saltout','Return to Drowned Coast',72,190,{to:'coast',arrival:at(156,35)}),
    prop('npc','cantor','Neris, drowned cantor',65,185,{message:'I sang the harbor bells to sleep. The order to wake them is carved south of the choir. When the Widow spreads her net, follow the teal light.'}),
    prop('sign','templePrayer','Mariner’s prayer',76,180,{message:'We brought her a pearl for every sailor lost at sea. Now the Brine Widow wants the living too.'}),
    prop('cache','ossuaryChest','Pearl reliquary',23,129,{guard:'ossuary'}),
    prop('cache','cisternChest','Cistern reliquary',121,129,{guard:'cistern'}),
    prop('sign','bellVerse','Inscription of the tide',72,129,{message:'Ring the bells as the sea once sang. Low at the ebb. Deep in the trench. High on the crest.'}),
    prop('bell','bellLow','Low',54,118,{guard:'choir'}),
    prop('bell','bellHigh','High',90,118,{guard:'choir'}),
    prop('bell','bellDeep','Deep',72,105,{guard:'choir'}),
    prop('beacon','saltFire','Brinewatch fire',72,69),
    prop('merchant','saltMarket','Vey’s salt exchange',66,70),
    prop('altar','saltAltar','Tideheart Brazier',72,15),
  ],
};
export const COAST_REGIONS={coast,salt};
export function saltGateOpen(x,y,progress){
  return !!progress?.runes||x<66||x>=78||y<88||y>=90;
}

// Stamp the signed distance to a series of overlapping reefs. The coast is
// continuous across tiles, with broad coves broken up by small basalt teeth.
const reefs=[
  [155,271,22,13,-.55],[146,252,17,29,-.4],[156,224,21,19,.2],
  [93,250,32,17,.23],[62,240,14,18,.4],[101,204,13,19,-.6],
  [48,180,23,30,.57],[37,146,16,16,0],[62,125,18,9,-.41],
  [84,110,24,20,-.42],[105,171,20,14,-.4],[35,57,17,19,0],
  [74,58,16,29,.23],[105,43,23,18,-.3],[135,61,15,9,.34],
  [156,37,18,25,0],[159,89,20,24,.37],[147,135,21,23,.7],
  [157,179,28,21,-.45],[187,159,16,8,-.4],[209,170,19,19,.2],
  [214,231,21,24,-.61],[253,245,24,13,-.38],[278,286,20,17,.53],
  [274,207,22,18,.4],[275,161,28,24,-.7],[293,137,14,24,.14],
  [250,92,23,17,.41],[278,114,12,25,-.71],[222,51,25,21,.5],
  [230,68,13,23,-.51],[192,95,21,10,-.32],
];
function coastline(){
  const {width:w,height:h}=coast;
  const field=new Float32Array(w*h).fill(-100);
  for(const [cx,cy,rx,ry,turn] of reefs){
    const r=Math.max(rx,ry)+9,c=Math.cos(turn),s=Math.sin(turn);
    for(let y=Math.max(0,cy-r);y<=Math.min(h-1,cy+r);y++)for(let x=Math.max(0,cx-r);x<=Math.min(w-1,cx+r);x++){
      const dx=x+.5-cx,dy=y+.5-cy;
      const u=(dx*c+dy*s)/rx,v=(dy*c-dx*s)/ry,i=y*w+x;
      field[i]=Math.max(field[i],(1-Math.sqrt(u*u+v*v))*Math.min(rx,ry));
    }
  }
  return field;
}
function roadDistances(region){
  const {width:w,height:h}=region;
  const field=new Float32Array(w*h).fill(100);
  for(const path of region.paths)for(let j=1;j<path.length;j++){
    const [ax,ay]=path[j-1],[bx,by]=path[j],dx=bx-ax,dy=by-ay,d2=dx*dx+dy*dy;
    for(let y=Math.max(0,Math.min(ay,by)-9);y<=Math.min(h-1,Math.max(ay,by)+9);y++){
      for(let x=Math.max(0,Math.min(ax,bx)-9);x<=Math.min(w-1,Math.max(ax,bx)+9);x++){
        const u=x+.5-ax,v=y+.5-ay,t=Math.max(0,Math.min(1,(u*dx+v*dy)/d2));
        const i=y*w+x;
        field[i]=Math.min(field[i],Math.sqrt((u-dx*t)**2+(v-dy*t)**2));
      }
    }
  }
  return field;
}
const square=(x,y,cx,cy,rx,ry)=>Math.abs(x-cx)<rx&&Math.abs(y-cy)<ry;
const disk=(x,y,cx,cy,r)=>(x-cx)**2+(y-cy)**2<r*r;
function beachTile(x,y,land,d){
  const tide=land+Math.sin(.19*x+.28*y)*2+Math.cos(.37*x-.27*y)*1.65+
    Math.sin(.82*x+.68*y)+Math.cos(.98*x-.71*y)*.62;
  const quay=square(x,y,159,273,12,7);
  if(quay)return x>166||y>278?'boardwalk':'saltstone';
  if(x>161&&y>280&&d<3.25)return 'boardwalk';
  if(tide<2.4&&d<3.25)return 'boardwalk';
  if(tide<0)return 'water';
  if(disk(x,y,156,31,10)||lighthouses.some(s=>disk(x,y,s.x,s.y,8)))
    return 'saltstone';
  if(d<1.8+.36*Math.sin(.27*x+.42*y))return 'sand';
  return tide>5+Math.sin(.41*y+.29*x)*2.4?'shale':'sand';
}
function saltTile(x,y,d){
  // The long nave splits around two flooded chapels. Its only crossing to
  // the boss arena is the twelve-tile-wide throat under the three bells.
  if(y>=88&&y<90)return x>=66&&x<78?'saltgate':'water';
  const nave=square(x,y,72,168,18,26)||square(x,y,72,142,10,16);
  const apse=disk(x,y,72,38,30),choir=disk(x,y,72,119,26);
  const vestry=square(x,y,72,71,13,9);
  const side=disk(x,y,29,135,15)||disk(x,y,115,135,15);
  const throat=square(x,y,72,91,6,13);
  if(!nave&&!apse&&!choir&&!vestry&&!side&&!throat&&d>4.5)return 'water';
  const radius=apse?Math.hypot(x-72,y-38):choir?Math.hypot(x-72,y-119):0;
  const ring=radius>0&&[9,20,25].some(r=>Math.abs(radius-r)<.66);
  const border=nave&&Math.abs(x-72)>16||throat&&Math.abs(x-72)>5;
  const aisle=!apse&&!choir&&Math.abs(x-72)<2||side&&Math.abs(y-135)<1;
  return ring||border||aisle?'saltinlay':'saltstone';
}

const shipCells=[],shoreCells=[];
for(let a=-11;a<=11;a++)for(let b=-11;b<=11;b++){
  if(Math.abs((a-b)*17)<=96&&(a+b)*9>=-111&&(a+b)*9<=24)shipCells.push([a,b]);
  if(a*a+b*b<=90)shoreCells.push([a,b]);
}
export const hullFootprint=shipCells;
function build(zone){
  const region=COAST_REGIONS[zone],{width:w,height:h}=region;
  const shore=zone==='coast',land=shore?coastline():null,roads=roadDistances(region);
  const tiles=new Array(w*h),props=[...region.props],blockerCells=new Map();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;
    tiles[i]=shore?beachTile(x+.5,y+.5,land[i],roads[i]):saltTile(x+.5,y+.5,roads[i]);
  }

  if(shore)carveTempleApproach(zone,tiles,w);

  // Remove little isolated patches of sand left by the wave field. A loot
  // beam, a roaming pack or an enemy summon must never land on a lost islet.
  const seen=new Uint8Array(tiles.length),queue=[region.spawn.y*w+region.spawn.x];
  seen[queue[0]]=1;
  for(let k=0;k<queue.length;k++){
    const i=queue[k];
    for(const j of [i-1,i+1,i-w,i+w]){
      if(seen[j]||tiles[j]==='water'||tiles[j]==='wall'||!tiles[j]||Math.abs(i%w-j%w)>1)continue;
      seen[j]=1;queue.push(j);
    }
  }
  for(let i=0;i<tiles.length;i++)if(!seen[i]&&tiles[i]!=='wall')tiles[i]='water';

  let seed=shore?73179:82599,blockerReach=0;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function add(kind,x,y,r=0,more={}){
    const p={kind,x,y,seed:Math.floor(rand()*12),...more};
    if(shore&&clearTempleScenery(zone,x,y))return;
    props.push(p);
    if(!r)return;
    const key=Math.floor(y)*w+Math.floor(x);
    if(!blockerCells.has(key))blockerCells.set(key,[]);
    blockerCells.get(key).push({...p,r});
    blockerReach=Math.max(blockerReach,r);
  }
  // Buildings and large props get a solid, walkable apron, away from the route
  // centreline. Piers and tide pools keep their own shoreline dressing.
  function tile(x,y){return x<0||y<0||x>=w||y>=h?'void':tiles[Math.floor(y)*w+Math.floor(x)];}
  const water=(x,y)=>tile(x,y)==='water';
  function place(kind,x,y,r,more){
    let best,score=Infinity;
    for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){
      const u=x+i+.5,v=y+j+.5,d=i*i+j*j;
      if(d>=score||u<5||v<5||u>=w-5||v>=h-5||water(u,v))continue;
      const road=roads[Math.floor(v)*w+Math.floor(u)];
      if(road<r+1.2||props.some(p=>disk(u,v,p.x,p.y,(p.id?4:p.kind==='lamp'?1:3)+r)))continue;
      if(region.encounters.some(e=>disk(u,v,e.x,e.y,7.8))||shore&&lighthouses.some(p=>disk(u,v,p.x,p.y,8+r)))continue;
      if([[-1,-1],[1,-1],[-1,1],[1,1]].some(([a,b])=>water(u+a*r,v+b*r)))continue;
      score=d;best=[u,v];
    }
    if(best)add(kind,...best,r,more);
  }
  if(shore){
    decorateCoast(add,place);
    // The full projected footprint is wider than the pivot. Check all cells
    // intersecting the hull and rigging with a half-diamond margin.
    const boats=[];
    for(const [x,y] of [[179,298],[153,286],[65,228],[45,189],[39,128],[28,54],[118,258],
      [70,84],[102,158],[96,30],[147,113],[176,184],[229,254],[272,279],[288,212],
      [297,174],[264,140],[259,84],[209,37],[238,61],[178,43],[135,27],[161,65]]){
      let best=null,score=Infinity;
      for(let j=-14;j<=14;j++)for(let i=-14;i<=14;i++){
        const u=x+i+.5,v=y+j+.5,d=i*i+j*j;
        if(d>=score||!water(u,v)||clearTempleScenery(zone,u,v)||boats.some(b=>disk(u,v,b.x,b.y,26)))continue;
        if(shipCells.some(([a,b])=>!water(u+a,v+b)))continue;
        if(!shoreCells.some(([a,b])=>!water(u+a,v+b)))continue;
        score=d;best={x:u,y:v};
      }
      if(best){add('wreck',best.x,best.y,0,{hull:boats.length%3});boats.push(best);}
    }
  }else decorateSalt(add);
  const landmarks=props.slice();
  for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
    const i=y*w+x,tile=tiles[i],road=roads[i],v=rand();
    if(tile==='water'){
      if(v>.055||![i+2,i-2,i+2*w,i-2*w].some(j=>tiles[j]!=='water'))continue;
      if(landmarks.some(p=>p.kind==='wreck'&&disk(x,y,p.x,p.y,4.6)))continue;
      if(road<4.6)add('piling',x+.5,y+.5);
      else add(v<.02?'coral':'kelp',x+.5,y+.5);
      continue;
    }
    if(!shore||v>.049||road<3.5||tile==='saltstone')continue;
    const u=x+.25+rand()*.5,b=y+.25+rand()*.5;
    if(landmarks.some(p=>disk(u,b,p.x,p.y,p.kind==='seal'?9:2.6))||
      region.encounters.some(e=>disk(u,b,e.x,e.y,9)))continue;
    if(tile==='shale')add(v<.013?'saltSpire':'coral',u,b,v<.013 ? .54 : 0);
    else add(v<.014?'driftwood':v<.024?'coral':'kelp',u,b);
  }
  return {...region,zone,tiles,props,blockerCells,blockerReach};
}

function decorateCoast(add,place){
  // Keep the first view open across the quays. The pier ends at a letter
  // above the surf, while the road bends inland behind the net keeper.
  for(const [x,y] of [[151,273],[151,265],[162,267],[141,258],[145,247],[97,260],[155,169],[201,183],[219,240],[268,201],[104,34]])
    place('fishHut',x,y,1.84);
  // Each district has a silhouette players can recognise from the road.
  const districts={
    tideMill:[[151,175],[268,229],[127,183],[75,161]],
    hoist:[[171,277],[171,291],[141,249],[207,164],[254,185],[278,119],[80,109],[105,50]],
    smoker:[[153,268],[60,234],[218,222],[284,142],[83,58],[151,130],[173,111]],
    netRack:[[162,282],[154,262],[119,236],[269,201],[205,174],[185,247],[114,247],[98,179],[88,249],[139,155]],
    leviathanBones:[[89,248],[64,247],[41,174],[49,192],[100,206],[203,204],[210,167],[228,51],[282,283]],
    shrine:[[32,52],[44,144],[110,135],[148,202],[172,107],[148,65],[268,156],[216,57],[160,230],[97,43],[244,97]],
    seaGraves:[[29,64],[40,60],[34,49],[59,118],[132,55],[164,92],[152,132],[248,66],[276,187],[274,289]],
  };
  for(const [kind,sites] of Object.entries(districts))for(const [x,y] of sites)
    place(kind,x,y,kind==='tideMill'||kind==='leviathanBones'?2:kind==='netRack'||kind==='seaGraves'?1.1:1.5);
  for(const path of coast.paths)for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[a,b]=path[i],length=Math.hypot(a-x,b-y);
    if(length<22)continue;
    const sign=(x+y)%2?1:-1;
    place((x+2*y)%3===0?'netRack':'waypost',(x+a)/2+sign*(b-y)*4/length,(y+b)/2-sign*(a-x)*4/length,.55);
  }
  for(const [x,y] of [[151,269],[156,278],[163,276],[166,270],[152,257],[168,288],[175,299],
    [142,230],[62,246],[101,249],[97,161],[150,176],[162,180],[83,110],[58,118],[80,47],
    [145,63],[193,91],[228,238],[250,267],[266,223],[275,150],[245,87]])
    add('lamp',x,y);
  for(const [x,y] of [[151,280],[163,281],[166,284],[171,285],[175,289],[178,294],[169,291],[176,304],[181,302]])
    add('piling',x,y);
  for(const p of lighthouses){
    // The tower and watchfire flank the clear reward aisle.
    add('lighthouse',p.x-5*p.fireSide,p.y+5*p.fireSide,1.38,{sealId:p.id});
    for(const [dx,dy] of [[-8,-2],[-2,-8],[2,8],[8,2]])add('lamp',p.x+dx,p.y+dy);
    for(const [dx,dy] of [[-11,-6],[3,-12],[12,-4],[-4,12]])add('saltSpire',p.x+dx,p.y+dy,.56);
  }
  for(const [x,y] of [[166,278],[158,281],[147,274],[150,268],[157,264],[165,267],[171,289]]){
    add('coral',x,y);add('kelp',x+.62,y-.4);
  }
}

function decorateSalt(add){
  for(const [x,y] of [[58,176],[85,176],[46,123],[98,123],[62,100],[82,100],[63,70],[81,70],[62,19],[82,19],[30,143],[114,143]])add('shrine',x,y,1.23);
  for(const [x,y] of [[63,112],[81,112],[62,167],[82,167],[29,126],[115,126],[57,24],[87,24]])add('organ',x,y,1.56);
  for(const [x,y] of [[69,12],[69,86],[69,181],[26,149],[112,149]])add('saltArch',x,y);
  for(const y of [187,177,166,157,148,140,132,109,98,92,84,79,66,59,16]){
    for(const x of [68,76])add('lamp',x,y);
  }
  for(const [x,y] of [[63,185],[81,185],[63,176],[81,176],[119,145],[25,145],[119,124],[25,124],
    [61,116],[83,116],[59,104],[85,104],[61,71],[83,71],[61,16],[83,16]]){
    add('saltSpire',x,y,.68);
    add('coral',x+1,y+.36);
  }
  // Leave the central combat ring entirely clear for the Widow's volleys.
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    if(Math.abs(Math.cos(a))<.21)continue;
    const x=72+Math.cos(a)*27,y=38+Math.sin(a)*27;
    add(i%2?'pillar':'saltSpire',x,y,.6);
    add(i%2?'lamp':'coral',x-Math.cos(a)*1.5,y-Math.sin(a)*1.5);
  }
  for(const y of [178,170,155,123,113,108])for(const x of [56,88]){
    add('pillar',x,y,.5);add('coral',x-.54,y+.2);add('lamp',x+1,y);
  }
  for(const x of [48,54,90,96])for(const y of [158,166])add('lamp',x,y);
  for(const x of [34,110])add('lamp',x,154);
}

export const COAST_MAPS={coast:build('coast'),salt:build('salt')};
