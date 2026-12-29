// Each 80x64 cell is a complete drawing. The ground point stays at (40,58).
// Hand centers and weapon bearings (degrees clockwise from vertical) are in
// cell coordinates. During a tumble the equipment is tucked out of sight.
const grips={warden:[
    [54,39,45],[55,35,39],[54,39,47],[55,36,30],[55,42,15],[54,46,8],
    [54,33,62],[50,38,48],[53,32,35],[54,34,60],[50,38,48],[48,37,36],
    [29,27,-45],[33,38,-22],[60,30,32],[65,30,88],[60,53,96],[53,36,62]
  ],
ranger:[
    [53,39,20],[53,35,14],[53,40,21],[54,35,6],[54,42,0],[52,47,0],
    [55,32,18],[49,37,28],[51,35,22],[53,34,16],[50,38,27],[51,35,21],
    [55,36,12],[52,42,6],[54,37,3],[63,34,0],[61,42,4],[53,35,15]
  ],
hexer:[
    [52,39,12],[54,36,9],[53,40,14],[54,37,6],[54,43,0],[54,45,-4],
    [56,33,30],[50,38,23],[52,35,15],[56,34,30],[50,39,24],[51,35,16],
    [54,41,12],[53,36,0],[60,32,33],[65,32,70],[57,51,86],[52,39,34]
  ],
shade:[
    [52,41,53,36,41,124],[51,37,48,35,38,118],[52,42,55,36,41,126],
    [53,37,26,38,37,76],[53,44,40,32,37,-85],[52,47,54,38,50,-98],
    [53,35,65,33,39,-88],[48,39,50,40,37,-84],[49,34,43,37,36,-79],
    [53,34,64,32,38,-88],[48,39,49,40,38,-82],[49,36,49,37,37,-80],
    [52,37,25,28,27,-56],[50,38,49,31,36,-84],[55,35,55,45,30,-10],
    [65,34,88,55,34,55],[60,44,107,45,51,123],[51,38,64,42,35,96]
  ],
keeper:[
    [51,39,39],[53,35,33],[51,39,40],[53,36,31],[53,41,26],[54,43,16],
    [54,33,52],[48,38,44],[49,35,37],[54,35,51],[49,38,45],[49,36,37],
    [32,28,-40],[35,35,-16],[58,32,32],[64,29,80],[58,47,93],[53,36,56]
  ]};
const sequences={
  idle:[0,0,0,2,0,0,1,1],walk:[6,7,8,9,10,11],dodge:[12,13,14,15,16,17],
  attack:[18,19,20,21,22,23],melee:[19,21,21,20,23],charge:[3,4,19,18],chargedRelease:[18,20,21,21,22,23],
  skill:[3,4,20,21,22,23],ultimate:[4,5,24,26,26,26,27,3],
  flask:[3,25,25,25,1],interact:[3,24,24,4,3],hurt:[27,27,4,3],
  down:[27,28,28,29,29],revive:[29,28,17,24,3,1]
};
export const HERO_FRAME_ASSETS=Object.fromEntries(Object.entries(grips).map(([id,points])=>{
  const sheet='hero-full-'+id+'-0';
  const cells=Array.from({length:30},(_,i)=>{
    const hand=i<12?points[i]:i>=18&&i<24?points[i-6]:null;
    const grip=j=>[hand[j],hand[j+1],hand[j+2]*Math.PI/180];
    return {sheet,rect:[i%6*80,Math.floor(i/6)*64,80,64],anchor:[40,58],
      grip:hand?grip(0):null,offhand:hand?.length===6?grip(3):null};
  });
  const actions=Object.fromEntries(Object.entries(sequences).map(([name,ids])=>[name,ids.map(i=>cells[i])]));
  // The starting weapons have dedicated two-handed poses. Loot uses the
  // corresponding empty-hand animation with the equipped model at each grip.
  const ranged=id==='ranger'||id==='hexer';
  const technique='technique-'+(ranged?'ranged':'martial');
  const row={warden:0,shade:1,keeper:2,ranger:0,hexer:1}[id];
  const strikes=Array.from({length:6},(_,i)=>({sheet:technique,rect:[i*96,row*80,96,80],anchor:[48,74]}));
  const draw=({ranger:[0,1,2,3],hexer:[0,1,2],warden:[5,0,1],shade:[0,1,2],keeper:[0,1,2]})[id];
  const release=id==='ranger'?[3,4,4,5,5]:id==='warden'?[1,2,3,4,5]:[2,3,4,5];
  const armed={...actions,attack:strikes,charge:draw.map(i=>strikes[i]),chargedRelease:release.map(i=>strikes[i])};
  if(id==='ranger'){
    // Hold the full draw for five frames before the release and follow-through.
    actions.skill=armed.skill=actions.ultimate;
    armed.ultimate=[1,2,2,3,3,4,4,5,5].map(i=>strikes[i]);
    actions.ultimate=[18,19,20,21,21,22,22,23,23].map(i=>cells[i]);
  }
  return [id,{sheets:[sheet,technique],actions,armed,scale:1,weaponScale:id==='ranger'?.76:.71}];
}));

// These classes animate from unarmed whole-body poses. Their individual
// sequences and weapon bearings follow the direction of the blow or release.
const outfits={};
for(const [id,{base,size,bearings,moves}] of Object.entries(outfits)){
  const sheet='hero-full-'+base+'-0';
  const pose=Array.from({length:30},(_,i)=>{
    const j=i<12?i:i>=18&&i<24?i-6:null;
    const hand=j===null?null:grips[base][j];
    return {sheet,rect:[i%6*80,Math.floor(i/6)*64,80,64],anchor:[40,58],
      grip:hand?[hand[0],hand[1],bearings[j]*Math.PI/180]:null};
  });
  const actions=Object.fromEntries(Object.entries({...sequences,...moves}).map(([name,indices])=>[name,indices.map(i=>pose[i])]));
  HERO_FRAME_ASSETS[id]={sheets:[sheet],actions,costume:id,scale:1,weaponScale:size};
}

// The second roster has a dedicated sheet per hero. Keyframe 21 fires at
// 109 ms on basic attacks and 88 ms on charged strikes. The grenade leaves
// the hand after 145 ms and the launcher fires after 213 ms.
const awakenedSequences={
  idle:sequences.idle,walk:sequences.walk,dodge:sequences.dodge,
  attack:[18,19,20,21,21,22,22,23],charge:[3,18,19,20],chargedRelease:[20,21,21,22,23],
  skill:[24,25,26,26,27,27,23,3],ultimate:[4,24,25,26,26,26,27,27,23,3,0],
  flask:[3,24,25,25,24,0],interact:[3,4,5,4,3],hurt:[27,27,4,3],
  down:sequences.down,revive:sequences.revive
};
// Each point is [hand X, hand Y, clockwise degrees from vertical]. A second
// triplet equips the opposite hand. Only include it if that hand is visible.
const awakened={ };
for(const [id,hero] of Object.entries(awakened)){
  const sheet='hero-awake-'+id;
  const poses=Array.from({length:30},(_,i)=>({
    sheet,rect:[i%6*80,Math.floor(i/6)*64,80,64],anchor:[40,58]
  }));
  function equip(pose,point){
    if(!point)return pose;
    const hand=j=>[point[j],point[j+1],point[j+2]*Math.PI/180];
    return {...pose,grip:hand(0),offhand:point.length===6?hand(3):null};
  }
  const rows=[hero.idle,hero.walk,hero.dodge,hero.attack,hero.skill];
  const armed=poses.map((pose,i)=>equip(pose,rows[Math.floor(i/6)]?.[i%6]));
  const actions={};
  for(const [action,sequence] of Object.entries({...awakenedSequences,...hero.moves})){
    const unarmed=['flask','interact','hurt','down','revive'].includes(action);
    actions[action]=sequence.map(i=>{
      if(unarmed)return poses[i];
      const override=hero.grips?.[action]?.[i];
      if(override)return equip(poses[i],override);
      return armed[i];
    });
  }
  HERO_FRAME_ASSETS[id]={sheets:[sheet],actions,scale:1,weaponScale:hero.size,trail:hero.trail??0};
}
