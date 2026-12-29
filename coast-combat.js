// Both sides of a hosted expedition generate the same pearl paths from a small
// cast record. All coordinates here are world positions, including safety lanes.
export const COAST_ENEMIES=Object.freeze({
  crab:     {name:'Gallows Crab',hp:132,speed:2.95,damage:17,range:2.35,wind:.62,color:'#ff7869'},
  drowned:  {name:'Drowned Deckhand',hp:170,speed:2.23,damage:21,range:3.15,wind:.79,color:'#85d1c2'},
  siren:    {name:'Veil Siren',hp:105,speed:2.43,damage:16,range:8.25,wind:.85,color:'#e586dd'},
  skater:   {name:'Inkfin Skater',hp:86,speed:4.18,damage:13,range:2.8,wind:.58,color:'#9d98fe'},
  leviathan:{name:'Wreckbreaker',hp:506,speed:1.82,damage:27,range:5.6,wind:1.03,color:'#f19a65'},
  medusa:   {name:'Gloom Jelly',hp:112,speed:2.04,damage:15,range:5.55,wind:.88,color:'#5ce8ec'}
});
export const COAST_RECOVERY=Object.freeze({crab:.84,drowned:1.09,siren:1.15,skater:.95,leviathan:1.55,medusa:1.27});

export const COAST_MELEE_KINDS=Object.freeze(['crab','drowned','skater','leviathan']);
export const coastMelee=kind=>COAST_MELEE_KINDS.includes(kind);
const tau=Math.PI*2;
const phases=[
  ['net','harpoon','pearls','undertow','brood'],
  ['breaker','undertow','net','pearls','brood','harpoon'],
  ['maelstrom','breaker','pearls','undertow','brood','maelstrom','harpoon']
];
const patterns={
  brood:    {wind:1.22,read:'Call of the Deep · Watch the blue sigils'},
  net:      {wind:1.25,read:'Widow’s Net · Stand in a teal wedge'},
  harpoon:  {wind:1.18,read:'Kelp spears · Step off the forks'},
  pearls:   {wind:1.12,read:'Drowned pearls · Leave the marked pools'},
  undertow: {wind:1.45,read:'Undertow · Slip through the teal gaps'},
  breaker:  {wind:1.54,read:'Twin breakers · Hold the teal channel'},
  maelstrom:{wind:1.28,read:'The Black Tide · Stay in a teal wedge'}
};
const at=(p,angle,d)=>({x:p.x+Math.cos(angle)*d,y:p.y+Math.sin(angle)*d});
const offset=(p,a,forward,side)=>at(at(p,a,forward),a+Math.PI/2,side);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

export function widowRead(e,now){
  if(e.transitionUntil>now)return e.phase===2?'The Undertow · Watch for a channel':'The Black Tide · Watch the pearls';
  const cast=e.cast;
  if(!cast||!(e.castUntil>now||now-e.attackAt<cast.hold))return '';
  return patterns[cast.mode]?.read??'';
}

// A guard band keeps a hero standing on the edge of the displayed opening
// clear of the missile's radius. Start the colored wedge away from its source.
export function inWedge(cast,angle,extra=0){
  const period=tau/cast.lanes;
  const delta=(angle-cast.axis)/period;
  return Math.abs(delta-Math.round(delta))*period<=cast.span+extra;
}

// Visit the same directions and spawn positions for the telegraphs and shots.
export function eachPearl(cast,wave,emit){
  const {mode,axis,phase,x,y}=cast;
  if(mode==='breaker'){
    // Two opposing walls of spray move down a shared channel. The second
    // passes between the first set of pearls, keeping the center open.
    const direction=axis+(wave%2)*Math.PI;
    for(const side of [-1,1])for(let i=0;i<7;i++){
      const q=offset(cast,direction,-9,side*(cast.channel+.71+i*1.22+.48*wave));
      emit(q.x,q.y,direction);
    }
  }else if(mode==='net'||mode==='maelstrom'){
    const n=mode==='net'?20+phase*2:18;
    const drift=mode==='net'?wave*.145:wave*.235;
    for(let i=0;i<n;i++){
      const a=axis+tau*i/n+drift;
      if(!inWedge(cast,a,.21))emit(x,y,a);
    }
  }else if(mode==='siren'){
    for(let i=-1;i<=1;i++)emit(x,y,axis+i*.33+(wave?.165:0));
  }else if(mode==='medusa'){
    for(let i=0;i<6;i++)emit(x,y,axis+i*tau/6+wave*tau/12);
  }else if(mode==='skater'){
    emit(x,y,axis+(wave===0?0:.19*cast.turn));
  }
}

function planWidow(run,e,api){
  const phase=e.phase,cycle=phases[phase-1],mode=cycle[e.pattern%cycle.length];
  const turn=(e.pattern+phase)%2?1:-1;
  const axis=e.castDir+turn*(mode==='breaker'?.68:mode==='harpoon'?0:.73);
  const waves=mode==='breaker'?2:mode==='net'?phase+1:mode==='maelstrom'?5:0;
  const spacing=mode==='breaker'?.54:mode==='net'?.32:.235;
  const cast={mode,phase,axis,x:e.x,y:e.y,wind:patterns[mode].wind,waves,spacing,
    lanes:mode==='maelstrom'?3:2,span:mode==='maelstrom'?.32:mode==='undertow'?.36:.42,
    channel:phase===3?1.58:2,hold:1.32};
  if(waves)cast.hold=spacing*(waves-1)+(mode==='breaker'?1.96:1.23);
  const mark=(q,r,delay,damage,style='brine')=>{
    if(!api.passable(e.zone,q.x,q.y,run.progress,.05)||!api.sameRoom({...q,zone:e.zone},e.encounter))return;
    api.addHazard(run,e,q,r,cast.wind+delay,api.morcantDamage(e,damage),style);
    run.hazards.at(-1).marked=run.time;
    run.hazards.at(-1).color=style==='coral'?'#ff996c':'#ff79a3';
  };
  if(mode==='undertow'){
    // The outer surf lands first, followed by the inner comb of coral.
    for(const [radius,count,size,delay] of [[8.8,20,1.69,.04],[4.75,12,1.61,.77]]){
      for(let i=0;i<count;i++){
        const a=axis+tau*i/count;
        if(!inWedge(cast,a,Math.asin((size+.08)/radius)))mark(at(e,a,radius),size,delay,56+phase*2,'coral');
      }
    }
  }else if(mode==='pearls'){
    for(const hero of api.living(run,e.zone)){
      if(!api.sameRoom(hero,e.encounter)||dist(e,hero)>24)continue;
      mark(hero,2.24,.06,56+phase*2);
      const a=Math.atan2(hero.y-e.y,hero.x-e.x);
      for(const side of [-1,1])mark(offset(hero,a,0,side*3.6),1.51,.78,47+phase*3,'coral');
      if(phase===3)mark(hero,2.65,1.26,53);
    }
  }else if(mode==='harpoon'){
    for(let i=1;i<=5;i++){
      mark(at(e,axis,i*2.2),1.46,i*.13,61,'coral');
      if(i>=2)for(const side of [-1,1])mark(at(e,axis+side*.76,i*2.2),1.26,.35+i*.13,54,'coral');
    }
    if(phase===3)mark(e,2.9,1.17,64);
  }
  return cast;
}

export function prepareCoast(run,e,target,api){
  if(e.kind==='boss'){e.cast=planWidow(run,e,api);return;}
  const def=COAST_ENEMIES[e.kind];
  const turn=(e.id+e.pattern)%2?1:-1,dir=e.castDir;
  const cast=e.cast={mode:e.kind,axis:dir,x:e.x,y:e.y,turn,wind:def.wind,waves:0,spacing:.30,marks:[]};
  // Store the footprints on the cast until release. Killing or stunning the
  // caster during the tell cancels the strikes, including delayed echoes.
  const hit=(point,r,delay,power,style='brine')=>{
    if(api.passable(e.zone,point.x,point.y,run.progress,.06))cast.marks.push({x:point.x,y:point.y,r,delay,power,style});
  };
  switch(e.kind){
    case 'crab':
      hit(offset(e,dir,1.25,.27*turn),1.6,.01,1,'coral');
      if(e.pattern%2||e.guardian)hit(offset(e,dir,1.8,-1.2*turn),1.35,.48,.68,'coral');
      break;
    case 'drowned':
      hit(at(e,dir,Math.max(.9,Math.min(3.25,dist(e,target)))),1.68,.01,1);
      if(e.pattern%2===0)hit(e,1.77,.66,.76,'coral');
      break;
    case 'siren':
      cast.waves=e.pattern%2||e.guardian?2:1;
      if(e.pattern%2===0)hit(target,1.48,.49,.78);
      break;
    case 'medusa':
      cast.waves=e.pattern%3===2||e.guardian?2:1;
      if(e.pattern%2===1)hit(e,2.5,.41,1.13);
      break;
    case 'skater':
      // Fast Inkfins close the gap and rake at the committed target instead
      // of shooting ink. The strike has a fixed local footprint and recovery.
      hit(at(e,dir,Math.max(1.15,Math.min(2.3,dist(e,target)))),1.25,.02,1,'coral');
      break;
    case 'leviathan':
      if(e.pattern%2===0){
        for(let i=0;i<3;i++)hit(at(e,dir,1.4+i*2.55),1.92,.04+i*.32,i===0?1:.72,'coral');
      }else{
        hit(e,2.64,.05,1);
        for(const side of [-1,1])hit(offset(e,dir,4.3,side*1.65),1.84,.66,.79,'coral');
      }
      break;
  }
  if(e.guardian)hit(target,1.8,1.07,.94,'coral');
}

export function attackCoast(run,e,def,{projectile,morcantDamage,addHazard}){
  const cast=e.cast;
  if(!cast)return;
  e.pattern++;
  const boss=e.kind==='boss',wall=cast.mode==='breaker';
  for(const m of cast.marks??[]){
    addHazard(run,e,m,m.r,m.delay,Math.round(m.power*def.damage),m.style);
    run.hazards.at(-1).marked=e.castStart;
    run.hazards.at(-1).color=m.style==='coral'?'#ffaf70':'#ff7ba9';
  }
  const range=boss?21:e.kind==='skater'?8:13;
  const speed=boss?(wall?9.6:6.6+e.phase*.72):e.kind==='skater'?12.4:e.kind==='siren'?8.75:6.4;
  const damage=boss?morcantDamage(e,32+e.phase*2):def.damage;
  for(let wave=0;wave<cast.waves;wave++){
    const volley='tide-'+e.id+'-'+e.pattern+'-'+wave;
    const color=boss?(wave%2?'#ff99d4':'#ffac72'):def.color;
    eachPearl(cast,wave,(x,y,a)=>projectile(run,e,a,range,speed,damage,{
      x,y,hostile:true,volley,color,r:wall?.42:boss?.34:.31,launch:run.time+cast.spacing*wave
    }));
  }
}
