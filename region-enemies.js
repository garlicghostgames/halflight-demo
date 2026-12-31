// Regional bestiary. Pure data and attack geometry are shared by the host,
// the preview renderer and the Unreal view. The pack mixer can use it alone.
const bestiary={};
function foe(name,chapter,theme,element,color,hp,speed,damage,range,wind,recovery,armor=0,ranged=false,champion=false){
  const id=name.toLowerCase().replaceAll(' ','-');
  bestiary[id]=Object.freeze({name,chapter,theme,element,color,hp,speed,damage,range,wind,recovery,armor,ranged,champion,regional:true});
}
foe('Spore Husk',1,'poison','poison','#b7e55d',127,2.45,14,2.19,.72,.91);
foe('Blight Toad',1,'poison','poison','#7aec8e',95,3.15,13,3.75,.68,.86);
foe('Bramble Stag',1,'nature','nature','#d4df74',156,3.61,17,4.1,.78,1.1,.15);
foe('Vinebound Dryad',1,'nature','nature','#6aefa6',121,2.44,15,6.12,.87,1.14,0,true);
foe('Runebark Golem',1,'arcane','arcane','#90aaff',211,1.83,21,3.14,.98,1.27,.23,false,true);
foe('Glimmer Moth',1,'arcane','arcane','#d29aff',81,3.57,12,6.43,.64,.98,0,true);
foe('Gravebinder',1,'curse','curse','#ca98ff',136,2.17,17,7.1,.89,1.2,0,true);
foe('Hexmire Hound',1,'curse','curse','#fd82bf',98,3.84,14,3.5,.54,.72);

foe('Surgewake Eel',2,'water','water','#6ef2f0',99,3.73,14,3.8,.58,.79);
foe('Wavebound Mariner',2,'water','water','#71b7ff',136,2.89,16,2.26,.62,.83,.17);
foe('Siltback Tortoise',2,'slow','slow','#e0bd7b',228,1.82,20,2.85,.97,1.3,.25,false,true);
foe('Kelpbound Diver',2,'slow','slow','#89cda4',158,2.84,17,3.64,.72,.97,.18);
foe('Rimewake Wight',2,'freezing','ice','#9eeaff',134,3.04,17,2.91,.7,.95);
foe('Frostspine Urchin',2,'freezing','ice','#a3cef7',114,1.9,13,5.83,.81,1.18,.17,true);
foe('Pearlbound Cultist',2,'curse','curse','#c7a0fe',122,2.22,16,7.61,.85,1.16,0,true);
foe('Anchor Wraith',2,'curse','curse','#b689ff',173,2.41,20,3.39,.92,1.24);

export const REGION_ENEMIES=Object.freeze(bestiary);
export const REGION_RECOVERY=Object.freeze(Object.fromEntries(Object.entries(bestiary).map(([id,def])=>[id,def.recovery])));

const tau=2*Math.PI;
function inside(run,e,x,y,{passable,sameRoom,roamSameRoom}){
  return passable(e.zone,x,y,run.progress,.26)&&((e.roamSite!=null||e.horde)
    ?roamSameRoom(e.zone,{x,y},{x:e.homeX,y:e.homeY}):sameRoom({zone:e.zone,x,y},e.encounter));
}
// Lock contact zones, trajectory, and all variants before the first frame of
// the tell. Never reroll them at release or steer a rushing enemy at a dodge.
export function prepareRegion(run,e,target,def,tools){
  const alt=(e.pattern&1)!==0,dir=e.castDir,dx=Math.cos(dir),dy=Math.sin(dir);
  const d=Math.hypot(target.x-e.x,target.y-e.y),reach=def.range+.32;
  const c=e.cast={wind:def.wind+(alt?.09:0)};
  const point=(s,t=0)=>({x:e.x+dx*s-dy*t,y:e.y+dy*s+dx*t});
  const mark=(s,t,r)=>{
    const p=point(s,t);
    if(inside(run,e,p.x,p.y,tools)&&tools.unobstructedHit(run,e,p))(c.marks??=[]).push({...p,r});
  };
  const sweep=(r,halfAngle)=>{c.reach=r;c.arc=halfAngle;};
  const lane=(length,width)=>{c.length=length;c.width=width;};
  const dash=(extra,width,landingRadius=0)=>{
    let path=0;
    // A creature already in contact strikes in place rather than sliding
    // through its victim during the recovery pose.
    if(d<=1.35){if(landingRadius)mark(0,0,landingRadius);else sweep(1.83,1.23);return;}
    if(!tools.immobile){
      const end=Math.min(reach,d+extra);
      for(let i=1,n=Math.ceil(end/.18);i<=n;i++){
        const q=point(i*end/n);
        if(!inside(run,e,q.x,q.y,tools))break;
        path=i*end/n;
      }
    }
    if(!path){sweep(1.83,1.23);return;}
    c.dash=path;
    if(landingRadius)mark(path,0,landingRadius);
    else lane(path+.28,width);
  };
  const fan=(n,step,speed,r=.31)=>{
    c.range=reach+3.75;c.speed=speed;c.size=r;
    c.fan=Array.from({length:n},(_,i)=>dir+(i-(n-1)*.5)*step);
  };
  switch(e.kind){
    case 'spore-husk':
      c.mode=alt?'split-pores':'spore-breath';
      if(alt){mark(d,-.89,1.19);mark(d,.89,1.19);}else mark(.44,0,2.14);break;
    case 'blight-toad':
      c.mode=alt?'belly-flop':'bog-hop';dash(alt?.32:0,0,alt?1.88:1.48);break;
    case 'bramble-stag':
      c.mode=alt?'thorn-rake':'antler-rush';
      if(alt){lane(reach,.54);mark(d,0,1.39);}else dash(.47,.91);break;
    case 'vinebound-dryad':
      c.mode=alt?'briar-fork':'root-run';mark(d,0,1.22);
      if(alt){mark(d,2.21,1);mark(d,-2.21,1);}
      else {if(d>2.05)mark(d-1.98,0,.99);mark(d+1.97,0,.98);}break;
    case 'runebark-golem':
      c.mode=alt?'rune-quake':'sigil-fist';
      if(alt){sweep(3.58,1.03);mark(d+1.24,0,1.21);}
      else {mark(Math.max(1.06,d),0,1.74);lane(d,.64);}break;
    case 'glimmer-moth':
      c.mode=alt?'shimmer-veil':'prism-fan';fan(alt?5:3,alt?.208:.34,alt?7.8:10.7,.27);break;
    case 'gravebinder':
      c.mode=alt?'burial-cross':'grave-call';
      if(alt){mark(d,0,1.28);for(const i of [-1,1]){mark(d,2.15*i,.91);mark(d+2.15*i,0,.91);}}
      else fan(1,0,8,.5);break;
    case 'hexmire-hound':
      c.mode=alt?'hex-jaws':'mire-pounce';dash(alt?.13:.62,alt?.89:.62);break;
    case 'surgewake-eel':
      c.mode=alt?'crest-dive':'surge-bite';dash(alt?.4:.71,.6,alt?1.43:0);break;
    case 'wavebound-mariner':
      c.mode=alt?'undertow-cut':'brine-cleave';
      if(alt)lane(3.19,.63);else sweep(2.62,1.55);break;
    case 'siltback-tortoise':
      c.mode=alt?'silt-ring':'shell-bash';
      if(alt)mark(0,0,3.14);else dash(.04,1.17);break;
    case 'kelpbound-diver':
      c.mode=alt?'kelp-snare':'barbed-thrust';lane(alt?3.99:4.38,alt?.46:.69);
      if(alt)mark(d,0,1.17);break;
    case 'rimewake-wight':
      c.mode=alt?'icebreaker':'rime-scythe';
      if(alt){lane(reach,.61);mark(d+.56,0,1.18);}else sweep(reach,1.07);break;
    case 'frostspine-urchin':
      c.mode=alt?'needle-wheel':'shard-bouquet';fan(alt?9:5,alt?tau/9:.33,alt?7.4:9.2,.26);break;
    case 'pearlbound-cultist':
      c.mode=alt?'black-pearls':'pearl-of-woe';fan(alt?3:1,.175,alt?9.2:7.6,alt?.32:.51);break;
    case 'anchor-wraith':
      c.mode=alt?'chain-drag':'anchor-drop';
      if(alt){lane(3.86,.76);sweep(1.94,1.57);}else mark(d,0,1.91);break;
    case 'emberback-boar':
      c.mode=alt?'searing-tusks':'coal-charge';dash(alt?.58:.27,alt?1.04:.76);
      if(alt&&c.dash)mark(0,0,1.47);break;
    case 'cinder-spitter':
      c.mode=alt?'emberspray':'coal-shot';fan(alt?5:3,alt?.296:.16,alt?8.64:11.4,alt?.31:.37);break;
    case 'fume-mantis':
      c.mode=alt?'venom-lash':'scissor-cut';
      if(alt){sweep(2.8,.76);mark(d,0,1.09);}else sweep(2.73,1.41);break;
    case 'sulfurbell':
      c.mode=alt?'bellows':'sulfur-puff';mark(d,0,alt?1.43:1.91);
      if(alt){mark(d-1.34,1.53,1.22);mark(d-1.34,-1.53,1.22);}break;
    case 'basalt-ram':
      c.mode=alt?'fault-line':'crag-breaker';
      if(alt){lane(4.91,.95);mark(d,0,1.31);}else dash(.26,1.03);break;
    case 'ironclad-forgeling':
      c.mode=alt?'anvil-ring':'hammerfall';
      if(alt)mark(.31,0,3.07);else {mark(d,0,1.48);sweep(2.47,.79);}break;
    case 'obsidian-stalker':
      c.mode=alt?'obsidian-rake':'razor-pounce';
      if(alt)sweep(3.24,.81);else dash(.73,.58);break;
    case 'glasswing-vulture':
      c.mode=alt?'glass-rain':'razor-feathers';fan(alt?7:3,alt?.209:.27,alt?9.48:12.07,.23);break;
  }
  // If a spell would land entirely in blocked terrain, aim a shorter
  // defensive swipe at the approach instead of placing a hidden hit box.
  if(!c.fan&&!c.marks&&!c.length&&!c.arc)sweep(Math.min(reach,2.6),1.2);
}
function contacts(c,x,y,along,across){
  return (c.length&&along>=0&&along<=c.length&&Math.abs(across)<=c.width)
    ||(c.arc&&along*along+across*across<=c.reach*c.reach&&Math.abs(Math.atan2(across,along))<=c.arc)
    ||c.marks?.some(m=>(m.x-x)**2+(m.y-y)**2<=m.r*m.r);
}
export function attackRegion(run,e,def,{projectile,playerDamage,enemyTargets,unobstructedHit,effect}){
  const c=e.cast;if(!c)return;
  e.pattern++;
  if(c.fan){
    // The common volley gate makes a spread one landed hit per hero, also
    // preventing extra status rolls on point-blank shotgun hits.
    const volley='region/'+e.id+'/'+e.pattern;
    for(const a of c.fan)projectile(run,e,a,c.range,c.speed,def.damage,{
      hostile:true,volley,r:c.size,color:def.color,element:def.element,multiHit:1
    });
    return;
  }
  const dx=Math.cos(e.castDir),dy=Math.sin(e.castDir);
  for(const p of enemyTargets(run,e.zone)){
    const x=p.x-e.x,y=p.y-e.y;
    if(contacts(c,p.x,p.y,dx*x+dy*y,dx*y-dy*x)&&unobstructedHit(run,e,p)){
      playerDamage(run,p,Math.round(def.damage*(e.enemyScaling?.damageMultiplier??1)),e,{element:def.element,attackMode:c.mode,damageForm:c.marks?.some(m=>(m.x-p.x)**2+(m.y-p.y)**2<=m.r*m.r)?"Area":"Contact"});
    }
  }
  // Multiple sigils are a single attack, even where their rims overlap.
  if(c.marks)for(const m of c.marks)effect(run,e.zone,'hazardHit',m.x,m.y,{
    r:m.r,color:def.color,enemyKind:e.kind,style:def.theme==='nature'?'roots':'slam'
  });
  if(c.dash)e.followThrough={x:e.x,y:e.y,start:run.time,dx:dx*c.dash,dy:dy*c.dash};
}
// Follow through over several fixed steps. Recheck walls in case a gate has
// changed, and cancel displacement on root or stun. Damage already resolved.
export function stepRegionDash(run,e,tools){
  const f=e.followThrough,t=Math.min(1,(run.time-f.start)/.215),ease=t*(2-t);
  const x=f.x+f.dx*ease,y=f.y+f.dy*ease;
  const ox=e.x,oy=e.y,n=Math.ceil(Math.hypot(x-ox,y-oy)/.17);
  for(let i=1;i<=n;i++){
    const a=ox+(x-ox)*i/n,b=oy+(y-oy)*i/n;
    if(!inside(run,e,a,b,tools)){e.followThrough=null;return;}
    e.x=a;e.y=b;
  }
  if(t>=1)e.followThrough=null;
}

// Project the host's actual hit shapes to the isometric floor. No gradient
// allocation or per-foe offscreen texture. Only decorative strokes scale down
// in large fights. Contact outlines and the timing arc are always visible.
export function drawRegionTell(g,e,p,time,screen,density=1){
  const def=REGION_ENEMIES[e.kind];if(!def)return false;
  const c=e.cast;
  if(!c||e.castUntil<=time)return true;
  const u=Math.max(0,Math.min(1,(time-e.castStart)/Math.max(.01,e.castUntil-e.castStart)));
  const hot=u>.77,ink=hot?'#fff2cd':def.color;
  const a=screen(e.x+1,e.y),b=screen(e.x,e.y+1),xx=a.x-p.x,xy=a.y-p.y,yx=b.x-p.x,yy=b.y-p.y;
  const dx=Math.cos(e.castDir),dy=Math.sin(e.castDir),steps=density<.55?12:24;
  function vertex(x,y,first){
    if(first)g.moveTo(p.x+x*xx+y*yx,p.y+x*xy+y*yy);
    else g.lineTo(p.x+x*xx+y*yx,p.y+x*xy+y*yy);
  }
  function axial(s,t,first){vertex(s*dx-t*dy,s*dy+t*dx,first);}
  function zone(){
    g.closePath();g.fillStyle=def.color+(hot?'55':'32');g.fill();
    g.strokeStyle=ink;g.lineWidth=hot?2:1.46;g.stroke();
  }
  function ring(x,y,r,amount=1){
    g.beginPath();
    for(let i=0;i<=steps;i++){
      const angle=-Math.PI*.5+tau*amount*i/steps;
      vertex(x+r*Math.cos(angle),y+r*Math.sin(angle),!i);
    }
  }
  g.save();
  if(c.length){
    const l=c.length,w=c.width;
    g.beginPath();axial(0,-w,true);axial(l,-w);axial(l,w);axial(0,w);zone();
    g.beginPath();
    const s=u*l;
    axial(Math.max(0,s-.55),-w*.67,true);axial(s,0);axial(Math.max(0,s-.55),w*.67);
    g.strokeStyle=ink;g.lineWidth=2.2;g.stroke();
  }
  if(c.arc){
    g.beginPath();axial(0,0,true);
    for(let i=0;i<=steps;i++){
      const t=-c.arc+c.arc*2*i/steps;
      axial(c.reach*Math.cos(t),c.reach*Math.sin(t));
    }
    zone();
    const angle=c.arc*(2*u-1);
    g.beginPath();axial(0,0,true);axial(c.reach*Math.cos(angle),c.reach*Math.sin(angle));g.stroke();
  }
  if(c.marks)for(const m of c.marks){
    const x=m.x-e.x,y=m.y-e.y;
    ring(x,y,m.r);zone();
    if(density>.45||hot){
      ring(x,y,m.r*(1-u));g.strokeStyle=ink;g.lineWidth=1.16;g.stroke();
    }
  }
  if(c.fan){
    g.beginPath();
    for(const t of c.fan){
      const vx=Math.cos(t),vy=Math.sin(t);
      vertex(vx*.54,vy*.54,true);vertex(vx*c.range,vy*c.range);
    }
    g.strokeStyle=def.color+(hot?'b8':'88');g.lineWidth=1.35;g.stroke();
    g.beginPath();
    for(const t of c.fan){
      const vx=Math.cos(t),vy=Math.sin(t),tail=.5+u*(c.range-1.4);
      vertex(vx*tail,vy*tail,true);vertex(vx*(tail+.87),vy*(tail+.87));
    }
    g.strokeStyle=ink;g.lineWidth=2.3;g.stroke();
  }
  ring(0,0,.81,u);g.lineWidth=2.42;g.strokeStyle=ink;g.stroke();
  g.restore();return true;
}

// Native-size pixel streaks instead of a screen-space blur. Each regional
// shot and impact retains its damage element even outside its usual zone.
export function drawRegionShot(g,s,p,behind,t,density=1){
  const def=REGION_ENEMIES[s.enemyKind];
  if(!def)return false;
  const dx=p.x-behind.x,dy=p.y-behind.y,a=Math.atan2(dy,dx),beat=Math.sin(t*15+s.id);
  const color=def.color;
  g.save();g.translate(Math.round(p.x),Math.round(p.y-13));g.rotate(a);
  g.fillStyle=color+'4a';g.fillRect(-15,-2,16,4);
  if(density>.46){g.fillStyle=color+'91';g.fillRect(-18,beat*3,5,2);}
  g.strokeStyle='#201334';g.lineWidth=2;g.fillStyle=color;
  g.beginPath();
  switch(def.element){
    case 'blood':
      g.moveTo(9,0);g.lineTo(-7,4);g.lineTo(-3,0);g.lineTo(-12,-4);break;
    case 'ice':
      g.moveTo(10,0);g.lineTo(-5,4);g.lineTo(-10,0);g.lineTo(-5,-4);break;
    case 'fire':
      g.moveTo(7,0);g.lineTo(2,4);g.lineTo(-10-beat*4,3);g.lineTo(-6,0);g.lineTo(-14,-4);g.lineTo(2,-4);break;
    case 'arcane':
      g.moveTo(7,0);g.lineTo(0,5);g.lineTo(-7,0);g.lineTo(0,-5);break;
    default:g.arc(0,0,5.3+beat*.6,0,tau);break;
  }
  g.closePath();g.stroke();g.fill();
  g.fillStyle='#fff5dc';g.fillRect(-3,-1,7,2);
  if(def.element==='curse'){g.fillStyle='#512365';g.fillRect(-2,-3,3,6);}
  g.restore();return true;
}
export function drawRegionImpact(g,f,p,age,density=1){
  const def=REGION_ENEMIES[f.enemyKind];if(!def)return false;
  if(f.style==='roots')return false; // Hand-drawn root eruptions in enemyFX.
  const mark=f.kind==='hazardHit',u=age/(mark?.52:.31);
  if(u<0||u>=1)return true;
  const color=def.color,dir=f.direction??0;
  const count=Math.max(3,Math.round(density*(mark?11:7))),r=mark?f.r*24:22;
  const h=Math.sin(Math.PI*Math.sqrt(u)),seed=f.id??0;
  g.save();g.translate(Math.round(p.x),Math.round(p.y));g.globalAlpha=1-u*u;
  const angle=Math.atan2((Math.cos(dir)+Math.sin(dir))*9,(Math.cos(dir)-Math.sin(dir))*17);
  if(mark){
    const radius=r*Math.sqrt(u);
    g.strokeStyle=color;g.lineWidth=2*(1-u)+.65;g.beginPath();
    g.ellipse(0,0,radius,radius*.53,0,0,tau);g.stroke();
  }else{
    g.translate(12*Math.cos(angle),7*Math.sin(angle)-14);
    g.strokeStyle=color;g.lineWidth=2.4*(1-u)+.85;g.beginPath();
    if(def.ranged)g.ellipse(0,0,3+u*12,3+u*17,angle,0,tau);
    else g.arc(0,0,12+u*11,angle-1.38+u,angle+.45+u);
    g.stroke();
  }
  for(let i=0;i<count;i++){
    const a=seed+i*2.4,rho=mark?r*(.26+((i*7)%9)*.084):r*Math.sqrt(u);
    const x=Math.round(Math.cos(a)*rho),y=Math.round(Math.sin(a)*rho*.53);
    const rise=Math.round(h*(9+i%4*4));
    g.fillStyle=i%4?color:'#ffefce';
    if(def.element==='poison'||def.element==='slow'){
      // Pixel bubbles detach in staggered columns.
      const n=2+i%4;g.fillRect(x-n/2,y-rise,n,n);g.fillRect(x-1,y-rise-1,2,1);
    }else if(def.element==='earth'||def.element==='ice'||def.element==='blood'){
      g.beginPath();g.moveTo(x-2,y);g.lineTo(x+Math.cos(a)*5,y-rise);g.lineTo(x+2,y-2);g.fill();
    }else if(def.element==='curse'||def.element==='arcane'){
      g.fillRect(x-1,y-rise-4,2,8);g.fillRect(x-3,y-rise-1,6,2);
    }else{
      g.fillRect(x,y-rise,2,3+i%5);g.fillRect(x+1,y-rise-1,1,2);
    }
  }
  g.restore();return true;
}
