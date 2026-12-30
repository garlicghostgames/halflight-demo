import {contactTime} from './contact.js?build=portfolio-demo-shoreline-127';
import {soundImpact} from './impact-sound.js?build=portfolio-demo-shoreline-127';
import {REGION_VOICES,regionWindup,regionStrike,regionHazard,playRegionalCard} from './region-sound.js?build=portfolio-demo-shoreline-127';
import {playRestoration} from './restoration-sound.js?build=portfolio-demo-shoreline-127';
import {playSpell, chargedAccent, newRoll} from './ability-sound.js?build=portfolio-demo-shoreline-127';
import { audioSource } from './game-assets.js?build=portfolio-demo-shoreline-127';
import { WEAPONS, DEFAULT_WEAPONS } from './weapons.js?build=portfolio-demo-shoreline-127';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const volcanic={coalhound:119,salamander:288,firemoth:1290,slag:67,censor:463,pyre:208};
const forgeEvents=new Set(['climb','ledgeDrop','quench','valve','forgeBridge']);
// The Saint's warning bell changes register and rhythm before each attack.
// Entries give the bronze resonance in Hz and the number of answering strikes.
const saintWarnings={censer:[367,3],brand:[522,1],summon:[202,2],hammer:[133,1],forge:[284,2],crucible:[171,3],supernova:[443,4]};
// Rising and falling gestures distinguish the cast before its release.
const widowWarnings={
  net:[216,526,781],harpoon:[438,127,1083],pearls:[392,825,1261],
  undertow:[274,66,341],breaker:[78,179,291],maelstrom:[136,688,633],brood:[330,168,472]
};
const morcantWarnings={
  nova:[58,126,993],cross:[67,192,1553],spiral:[93,271,1894],
  rush:[43,172,605],riftRush:[53,223,750],darkRush:[72,251,951],
  summon:[122,54,711],roots:[72,147,1208],fissure:[127,52,1430],starfall:[262,87,1625],
  slam:[43,107,494],ring:[123,338,881],collapse:[94,39,379]
};
const monsters={...volcanic,crab:233,drowned:92,siren:732,skater:489,leviathan:65,medusa:550,wolf:145,husk:88,wisp:650,bat:1660,spider:880,knight:345,brute:71,boss:56};
for(const [id,voice] of Object.entries(REGION_VOICES))monsters[id]=voice.hz;

// All event times are simulation seconds. Schedule the transient against the
// animation's contact frame, even when a guest receives an older snapshot.
// Prioritize the most audible drop rather than stacking every item in a pile.
export function lootSource(drops,listener){
  let best=null;
  for(const d of drops){
    const tier=Math.max(0,Math.min(4,Number.isInteger(d.item.rarity)?d.item.rarity:0)),dx=d.x-listener.x,dy=d.y-listener.y;
    const distance=Math.hypot(dx,dy),reach=6+2*tier;
    if(distance>=reach)continue;
    const level=[.19,.32,.53,.79,1.15][tier]*(1-distance/reach)**.72;
    if(!best||level>best.level)best={level,tier,pan:clamp((dx-dy)*.1,-.8,.8)};
  }
  return best;
}
// A newly audible loot pile gets one chime; lingering or revisiting the pickup is silent.
export function newLootAura(drops,listener,heard){
 const fresh=[];
 for(const d of drops)if(!heard.has(d.id)&&lootSource([d],listener)){heard.add(d.id);fresh.push(d);}
 return lootSource(fresh,listener);
}
export function newLightshardAura(drops,listener,heard){
  const fresh=[];
  for(const d of drops){
    const dx=d.x-listener.x,dy=d.y-listener.y,dist=Math.hypot(dx,dy);
    if(heard.has(d.id)||dist>=10)continue;
    heard.add(d.id);fresh.push({count:Math.max(1,Math.floor(d.amount??1)),level:(1-dist/10)**.6,pan:clamp((dx-dy)*.1,-.8,.8)});
  }
  return fresh;
}
export function createCombatMixer(ctx){
  const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*1.6),ctx.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=2*Math.random()-1;
  const input=ctx.createGain(),master=ctx.createGain(),compressor=ctx.createDynamicsCompressor();
  compressor.threshold.value=-17;compressor.knee.value=10;compressor.ratio.value=5;
  compressor.attack.value=.004;compressor.release.value=.18;
  input.connect(compressor);compressor.connect(master);master.connect(ctx.destination);
  // A pair of muffled early reflections gives metallic transients a short tail.
  const reflections=ctx.createBiquadFilter();
  reflections.type='lowpass';reflections.frequency.value=2600;input.connect(reflections);
  for(const [delay,level] of [[.061,.12],[.108,.055]]){
    const tap=ctx.createDelay(),returnGain=ctx.createGain();
    tap.delayTime.value=delay;returnGain.gain.value=level;
    reflections.connect(tap);tap.connect(returnGain);returnGain.connect(compressor);
  }
  // The five approved crystal-and-aura recordings are kept in the normal SFX mix.
  // They are predecoded once; the original synthesized chimes remain a safe fallback.
  const lootSamples=Array(5).fill(null);
  const lootReady=typeof window==='undefined'?Promise.resolve([]):Promise.all(
    lootSamples.map(async (_,tier)=>{
      try{
        const r=await fetch(audioSource('./sfx/loot-hybrid-'+tier+'.mp3'));
        if(!r.ok)throw Error('loot cue '+r.status);
        lootSamples[tier]=await ctx.decodeAudioData(await r.arrayBuffer());
        return tier;
      }catch{return -1;}
    })
  );
  let shardSample=null;
  const shardReady=typeof window==='undefined'?Promise.resolve(false):(async()=>{
    try{const r=await fetch(audioSource('./sfx/lightshard-clink.mp3'));if(!r.ok)return false;shardSample=await ctx.decodeAudioData(await r.arrayBuffer());return true;}
    catch{return false;}
  })();
  const recent=new Map(),playing=new Set();
  function track(src,cleanup){
    playing.add(src);active++;
    src.onended=()=>{
      if(playing.delete(src))active--;
      cleanup?.();
    };
  }
  function reset(){
    stopRestoration?.();stopRestoration=null;
    // Clear future volley releases and landing cues on a new scene or session.
    for(const source of playing){
      try{source.stop(ctx.currentTime+.006);}catch{}
    }
    playing.clear();active=0;recent.clear();
  }
  let active=0,volume=1,muted=false;
  const heardLoot=new Set(),heardShards=new Set();let heardRun=null;
  function playShardClinks(fresh){
    const total=fresh.reduce((n,d)=>n+d.count,0);if(!total)return;
    let index=0;
    for(const drop of fresh){
      for(let i=0;i<drop.count;i++,index++){
        const at=ctx.currentTime+index*(total>5?.055:.105),rate=.93+(index%5)*.035;
        const gain=ctx.createGain();gain.gain.value=(total===1?.98:Math.max(.32,.83/Math.sqrt(Math.max(1,total/3))))*Math.max(.28,drop.level);
        if(ctx.createStereoPanner){const pan=ctx.createStereoPanner();pan.pan.value=drop.pan;gain.connect(pan);pan.connect(master);}
        else gain.connect(master);
        if(shardSample){const source=ctx.createBufferSource();source.buffer=shardSample;source.loop=false;source.playbackRate.value=rate;source.connect(gain);source.start(at);track(source,()=>gain.disconnect());}
        else{
          const source=ctx.createOscillator(),env=ctx.createGain();source.type='triangle';source.frequency.value=1450*rate;source.connect(env);env.connect(gain);
          env.gain.setValueAtTime(.00001,at);env.gain.linearRampToValueAtTime(.25,at+.002);env.gain.exponentialRampToValueAtTime(.00001,at+.15);source.start(at);source.stop(at+.16);track(source,()=>gain.disconnect());
        }
      }
    }
  }
  function lootAura(drops,listener,runId,shards=[]){
    if(heardRun!==runId){heardLoot.clear();heardShards.clear();heardRun=runId;}
    const src=newLootAura(drops,listener,heardLoot);
    if(src){const {tier,level,pan}=src,now=ctx.currentTime;play({kind:'lootAura',tier,level,pan,x:listener.x,y:listener.y,at:now},listener,now);}
    playShardClinks(newLightshardAura(shards,listener,heardShards));
  }
  function mute(value){
    muted=!!value;master.gain.setTargetAtTime(muted?0:volume,ctx.currentTime,.006);
  }
  function setVolume(value){
    volume=clamp(Number(value)||0,0,1);master.gain.setTargetAtTime(muted?0:volume,ctx.currentTime,.006);
  }
  function play(event,listener,simulationTime){
    // Fade existing tails when muted, but never schedule another transient.
    if(muted)return;
    const {enemyKind,weaponId,phase=1}=event;
    const kind=event.kind==='number'&&event.color==='#ff886f'?'hurt':event.kind;
    const [role,move]=(event.attack||event.soundSignature||'').split(':');
    const age=simulationTime-event.at;
    // Judgment's coordinates are the distant tip of the beam. Place its
    // sound at the caster, even when the beam reaches past the audio range.
    const beam=kind==='cardAbility'&&event.cardId==='judgment';
    const dx=(beam?event.fromX??event.x:event.x)-listener.x;
    const dy=(beam?event.fromY??event.y:event.y)-listener.y;
    const range=Math.hypot(dx,dy);
    // Several ground markers can belong to one regional strike. That strike
    // already carries its own contact sound. Avoid replaying a generic slam.
    if(kind==='hazardHit'&&REGION_VOICES[enemyKind])return;
    const ambientHazard=kind==='regionHazard';
    if(ambientHazard&&(range>7.5||age>.16))return;
    const boss=enemyKind==='boss'||role==='boss'||event.containerKind==='bossChest',wind=kind==='enemyWindup';
    const attack=move&&move!=='enemy';
    const ultimate=move==='ultimate',spell=ultimate||move==='skill';
    const ability=spell||move==='charge'||kind==='roll'||kind==='cardAbility';
    const own=spell&&(event.hero!=null?event.hero===listener.id:role===listener.classId);
    const contact=event.delay??event.draw??(kind==='signature'?.1:kind==='relic'?.12:contactTime(role,move==='charge'?'chargedRelease':move)??0);
    const travel=kind==='climb'||kind==='ledgeDrop'?clamp(event.duration??(kind==='climb'?1.8:.68),.06,3):0;
    const strikeTail=kind==='enemyStrike'||kind==='enemyAttack'?
      Math.max(event.rushDuration??0,Math.max(0,(event.waves??1)-1)*(event.spacing??0)):0;
    if(range>(boss?20:spell?18:13)||age-contact>(wind?event.windup??.3:travel+strikeTail+.21))return;
    if(!attack&&!wind&&!ambientHazard&&!forgeEvents.has(kind)&&!['ascend','lootAura','trade','signature','relic','brawl','treasure','shatter','enemyStrike','enemyAttack','hazardHit','impact','hurt','spawn','roll','heal','burst','cardAbility','shardSpend'].includes(kind))return;
    const now=ctx.currentTime;
    const isStrike=kind==='enemyStrike'||kind==='enemyAttack';
    const enemy=enemyKind||role;
    const saint=boss&&(event.zone==='ash'||event.zone==='cinder');
    // An intercept or release may immediately follow its cast. Keep the
    // independent cooldowns short while merging duplicate hits per frame.
    const reaction=kind==='cardAbility'&&(event.intercept||event.trigger||event.shatter||event.link||event.discharge||event.mark||event.overheat||event.returned||event.strike||event.execute||event.ramp!=null);
    const key=kind==='impact'?'hit-'+enemy+'-'+(event.hitSource??'')+(event.element??'')+(event.fatal?'finish':''):isStrike?'strike-'+enemy:attack?role+move+(event.flight?'launch':'')+(event.pulse??''):kind+(enemy||'')+(event.style||event.cardId||'')+(reaction?'contact':'')+(event.fatal?'death':'')+(kind==='relic'||kind==='signature'?weaponId:kind==='roll'?event.classId:'');
    // Coalesce simultaneous pack attacks and overlapping AoE events.
    const repeatingCrack=kind==='cardAbility'&&event.cardId==='seismic-rupture';
    const interval=(reaction||repeatingCrack) ? .095 : kind==='cardAbility'?.22:kind==='spawn'?.18:kind==='impact'?.045:attack?.012:.055;
    // Preserve warning and player cast headroom above the wash of passive procs.
    // A busy party gets the main hit first and sheds decorative tails.
    const limit=ambientHazard?48:kind==='impact'&&!event.fatal?62:boss?132:wind?119:ultimate?112:spell?98:kind==='cardAbility'?55:attack?89:68;
    let budget=active>=69?(ultimate?8:5):ultimate?16:kind==='cardAbility'?10:14;
    if(now-(recent.get(key)??-1)<interval||active>=limit)return;
    recent.set(key,now);
    const falloff=ambientHazard?clamp(1-range/7.5,0,1):clamp(1-range/(boss?24:spell?21:16),own?.68:.16,1);
    const volume=(kind==='spawn'?.4:wind?.72:1)*(boss?1.15:1)*falloff
      *(ability&&active>=45?.79:1);
    if(kind==='lootAura'&&lootSamples[event.tier]){
      const tier=event.tier,source=ctx.createBufferSource(),gain=ctx.createGain();
      source.buffer=lootSamples[tier];source.loop=false;
      gain.gain.value=.82*clamp(event.level/[.19,.32,.53,.79,1.15][tier],.35,1);
      source.connect(gain);
      if(ctx.createStereoPanner){const pan=ctx.createStereoPanner();pan.pan.value=event.pan??0;gain.connect(pan);pan.connect(master);}
      else gain.connect(master);
      track(source);source.start(now);return;
    }
    const output=ctx.createGain();output.gain.value=volume;
    if(ctx.createStereoPanner){
      const pan=ctx.createStereoPanner();pan.pan.value=event.pan??clamp((dx-dy)*.063,-.72,.72);
      output.connect(pan);pan.connect(input);
    }else output.connect(input);
    const pitch=.97+Math.random()*.06;
    function layer(type,delay,len,from,to,level,peak=.006,q=.8){
      // Skip elapsed preparatory sounds, but retain the main contact on late packets.
      if(delay<contact+travel&&age>=delay+len)return;
      if(isStrike&&age-delay>.16)return;
      if(active>=limit)return;
      if(ability&&(active>=limit||budget--<=0))return;
      const at=now+Math.max(0,delay-age),end=at+len;
      const amp=ctx.createGain(),hiss=type==='bandpass'||type==='lowpass';
      const src=hiss?ctx.createBufferSource():ctx.createOscillator();
      let sweep;
      if(hiss){
        src.buffer=noise;
        const filter=ctx.createBiquadFilter();filter.type=type;filter.Q.value=q;
        src.connect(filter);filter.connect(amp);sweep=filter.frequency;
      }else{
        src.type=type;src.connect(amp);sweep=src.frequency;
      }
      sweep.setValueAtTime(from*pitch,at);
      sweep.exponentialRampToValueAtTime(to*pitch,end);
      amp.connect(output);
      amp.gain.setValueAtTime(.00001,at);
      const crest=Math.min(peak,len*.82);
      amp.gain.linearRampToValueAtTime(level,at+crest);
      // Preserve the body of an impact before damping the tail to silence.
      if(ability&&len>.08)amp.gain.exponentialRampToValueAtTime(level*.115,at+crest+(len-crest)*.62);
      amp.gain.exponentialRampToValueAtTime(.00001,end);
      track(src);
      if(hiss)src.start(at,Math.random()*.34);else src.start(at);
      src.stop(end+.003);
    }
    const tone=(...args)=>layer('sine',...args);
    const air=(...args)=>layer('bandpass',...args);
    const thump=(t,power=1,len=.23)=>{
      tone(t,len,174,42,.14*power,.003);
      layer('lowpass',t,len*.9,1600,125,.25*power,.005);
    };
    const ring=(t,freq,len,level)=>{
      tone(t,len,freq,freq*.981,level,.002);
      tone(t+.003,len*.7,freq*2.67,freq*2.62,level*.36,.003);
    };
    const t=contact;
    // Metal, boot leather and steam share the same spatial bus as the dungeon.
    if(forgeEvents.has(kind)){
      if(kind==='climb'||kind==='ledgeDrop'){
        const climb=kind==='climb',land=t+travel;
        if(climb){
          for(let i=0;i<5;i++){
            const d=t+travel*i/5;
            air(d,.124,i%2?1640:3070,390,.148,.025);
            if(i%2===0)ring(d+.024,974,.103,.021);
            else tone(d+.036,.108,164,68,.062);
          }
        }else{
          const fall=clamp(land-Math.max(age,t),.03,1.15);
          air(land-fall,fall,460,2050,.16,fall*.7);
        }
        thump(land,climb?.47:.87,climb?.124:.203);
        air(land+.018,.117,3620,650,.13);
      }else if(kind==='quench'){
        // The first crack is hot metal contacting water, followed by venting steam.
        air(t,.061,5700,850,.33,.002);
        air(t+.017,.76,1820,5530,.245,.132,1.6);
        air(t+.13,.79,4210,374,.19,.093);
        for(const d of [.06,.124,.219])tone(t+d,.09,260,976,.041,.012);
      }else if(kind==='valve'){
        layer('triangle',t,.36,394,117,.044,.085);
        for(const d of [0,.075,.146,.197])air(t+d,.068,3120,760,.21,.002,2.4);
        thump(t+.237,.66,.14);ring(t+.239,624,.22,.053);
      }else{
        // Ratchet teeth, moving slab, then the bridge catches in its socket.
        layer('lowpass',t,.93,178,1050,.32,.34);
        for(const d of [0,.14,.264,.366,.448])ring(t+d,286,.16,.04);
        thump(t+.59,1.32,.4);ring(t+.605,172,.57,.077);
      }
      return;
    }
    // Short material accents share the normal mixer, position, voice limit and
    // contact clock. A cast and its later explosion are separate host events.
    const instrument=WEAPONS[weaponId]||WEAPONS[DEFAULT_WEAPONS[role||event.classId]];
    if(spell&&playSpell(role,ultimate,event,t,{tone,air,layer,ring,thump}))return;
    if(move==='charge')chargedAccent(role,event,t,{tone,air,layer,ring,thump});
    if(kind==='roll'&&instrument?.newArsenal){
      air(0,.22,1470,247,.17,.046);thump(.28,.42,.14);
      if(!event.basic)newRoll(event.classId,{tone,air,layer,ring,thump});
      return;
    }
    if(instrument?.newArsenal&&move!=='chargeStart'&&
       (attack||kind==='signature'||kind==='relic')){
      const signature=kind==='signature'||kind==='relic';
      const ult=move==='ultimate'||kind==='relic',charged=move==='charge';
      const special=ult||move==='skill'||signature;
      const [start,end,wave,duration,cutoff]=charged?instrument.chargeSound:instrument.sound;
      const strength=ult?1.24:charged?1.08:.92;
      if(signature){
        const index=instrument.newArsenal.x;
        layer(wave,t,.24,start,end,.038);
        if(index===10)ring(t+.06,1070,.37,.042);
        if(index===11)air(t+.12,.21,260,2900,.14,.08);
        if(index===12)thump(t,1.16,.4);
      }else if(!special){
        layer(wave,t,duration,start,end,.046*strength);
        air(0,t+.048,355,cutoff,.108,.73*t,1.28);
        if(charged)thump(t,.82,.26);
      }
      switch(instrument.classId){
        
        
        
        
        
        
        
        
        
        
      }
      return;
    }
    if(kind==='shardSpend'){
      // Different from the world pickup clink: a compact glassy release and
      // resolving lower chord, played once through the usual SFX mixer.
      air(0,.13,6100,1800,.075,.002);
      ring(0,1568,.19,.12);ring(.045,1174.7,.23,.11);
      ring(.105,783.99,.27,.105);ring(.11,1046.5,.23,.052);
      tone(.09,.27,392,391,.065,.025);
    }else if(kind==='lootAura'){
      const {tier}=event,proximity=event.level/[.19,.32,.53,.79,1.15][tier]*1.1**tier*[1,1.18,1.13,1.04,.82][tier];
      // A one-shot musical pickup cue, with a sustained harmonic body under
      // the bright attacks. Each tier has its own contour and chord voicing.
      const voice=(at,f,len,gain,type='triangle',attack=.018)=>{
        const start=now+at,end=start+len,a=ctx.createGain(),o=ctx.createOscillator();
        o.type=type;o.frequency.value=f*pitch;o.connect(a);a.connect(output);
        const g=gain*proximity;
        a.gain.setValueAtTime(.00001,start);
        a.gain.linearRampToValueAtTime(g,start+Math.min(attack,len*.25));
        a.gain.exponentialRampToValueAtTime(Math.max(.00002,g*.62),start+len*.54);
        a.gain.exponentialRampToValueAtTime(.00001,end);
        track(o);o.start(start);o.stop(end+.004);
      };
      const chime=(at,f,len,gain)=>{
        voice(at,f,len*.94,gain*.85,'triangle',.003);
        // A hard glass-bell strike rides above the sustained harmonic bed.
        tone(at,len*.87,f,f,gain*.32*proximity,.0015);
        tone(at+.001,len*.62,f*2.002,f*2.001,gain*.33*proximity,.002);
        tone(at+.001,Math.min(.17,len*.63),f*2.67,f*2.665,gain*.26*proximity,.0015);
        tone(at+.002,Math.min(.115,len*.44),f*4.06,f*4.05,gain*.17*proximity,.0015);
        tone(at+.003,.052,f*5.43,f*5.4,gain*.085*proximity,.001);
      };
      const bed=(at,root,intervals,len,gain)=>{
        voice(at,root,len,gain,'triangle',.055);
        for(const [i,s] of intervals.entries()){
          const f=root*2**(s/12);
          voice(at+.012*i,f,len-.012*i,gain*.49,'triangle',.075);
          voice(at+.015*i,f*2.003,len*.90,gain*.16,'sine',.08);
        }
      };
      if(tier===0){
        bed(0,261.63,[7,12,16],.68,.053);
        chime(0,523.25,.26,.14);chime(.11,659.25,.28,.105);chime(.24,783.99,.43,.12);
      }else if(tier===1){
        bed(0,293.66,[3,7,12],.68,.050);
        chime(0,587.33,.23,.135);chime(.10,880,.29,.105);chime(.26,698.46,.44,.12);
      }else if(tier===2){
        bed(0,329.63,[4,7,12],.83,.052);
        chime(0,659.25,.23,.125);chime(.13,987.77,.24,.10);
        chime(.235,1318.51,.3,.105);chime(.405,1174.66,.48,.12);
      }else if(tier===3){
        bed(0,220,[7,12,15],.47,.055);
        bed(.32,261.63,[4,7,14],.85,.060);
        chime(0,440,.32,.14);chime(.08,880,.31,.10);
        chime(.30,783.99,.26,.105);chime(.47,1046.5,.63,.125);
        chime(.49,1318.51,.51,.055);
      }else{
        bed(0,261.63,[7,12,16],.60,.060);
        bed(.42,349.23,[4,7,12],.75,.061);
        bed(.80,261.63,[7,12,16,19],1.0,.068);
        chime(0,523.25,.25,.14);chime(.08,659.25,.23,.10);chime(.16,783.99,.24,.105);chime(.24,987.77,.25,.10);
        chime(.32,1046.5,.28,.12);chime(.43,698.46,.26,.10);chime(.51,880,.26,.105);chime(.59,1046.5,.29,.10);chime(.67,1396.91,.32,.115);
        chime(.75,1174.66,.36,.105);chime(.89,1567.98,.88,.145);
        chime(.91,1046.50,.80,.07);
        voice(.79,130.81,1.02,.053,'triangle',.05);
        air(.40,.58,900,3500,.042*proximity,.18);
      }
      return;
    }
    if(kind==='ascend'){
      air(0,.78,380,4000,.28,.14);
      ring(.03,910,.62,.065);ring(.075,1837,.85,.04);
      tone(.02,.75,157,810,.047,.21);return;
    }
    if(kind==='trade'){ring(0,1420,.19,.046);ring(.07,1710,.22,.038);return;}
    if(kind==='brawl'){
      air(0,.09,1200,280,.18);thump(.065,.74,.12);return;
    }
    if(kind==='signature'){
      // A second, spatial layer follows each weapon's actual impact cadence.
      switch(weaponId){
        case 'moon-edge':
          air(t,.22,480,3900,.17,.06);air(t+.19,.22,3900,480,.18,.08);break;
        case 'ironroot-axe':
          thump(t,.86);air(t+.08,.32,1230,140,.22);break;
        case 'frostbough':
          for(let i=0;i<3;i++)ring(t+.08+i*.038,1380+i*280,.26,.04);break;
        case 'briar-sting':
          air(t,.34,120,1870,.19,.09);tone(t+.12,.23,420,128,.045);break;
        case 'moon-orb':
          tone(t,.51,63,448,.083,.31);air(t,.56,2400,120,.18,.33);break;
        case 'cinder-crystal':
          for(const d of [0,.28,.56]){thump(d,.55,.16);air(d,.21,2650,370,.16);}
          break;
        case 'wraith-needles':
          for(let i=1;i<=4;i++)tone(i*.1,.092,2450-i*160,290,.055);break;
        case 'crescent-reapers':
          air(t,.42,4400,290,.23,.09);ring(t+.19,716,.29,.042);break;
        case 'sanctum-maul':
          thump(t,1.16,.33);air(t,.31,160,1630,.16,.12);break;
        case 'star-chime':
          ring(t,1040,.4,.049);ring(t+.25,1560,.57,.038);break;
        case 'twin-crags':
          thump(t,.81,.2);thump(t+.136,1.05,.25);break;
        case 'rust-howler':
          layer('sawtooth',t,.51,187,53,.043,.09);air(t,.54,782,209,.21,.09);break;
        case 'hoarfrost':
          tone(t,.28,580,1780,.047,.16);ring(t+.24,1940,.32,.05);break;
        case 'ice-spindle':
          for(let i=0;i<3;i++)tone(t+i*.07,.19,961+i*311,2700,.049);break;
        case 'rook':
          thump(t,.91,.19);air(t,.18,4910,220,.29);break;
        case 'kestrel':
          for(let i=0;i<3;i++)air(.12+i*.1,.128,3400,570,.21);break;
        case 'widows-hook':
          ring(t,775,.2,.045);air(t,.36,391,3010,.17,.14);break;
        case 'soul-rake':
          tone(t,.39,119,730,.071,.16);ring(t+.22,571,.41,.037);break;
        case 'rosebrier':
          for(let i=0;i<3;i++)air(t+i*.064,.14,520+i*260,210,.18);break;
        case 'willow-wand':
          for(let i=0;i<Math.min(4,event.targets?.length||1);i++)tone(t+i*.12,.27,617+i*126,1110+i*143,.05,.085);
          break;
      }
      return;
    }
    if(kind==='relic'){
      if(weaponId==='cindermaw'){
        thump(t,1.4,.46);air(t,.5,4100,202,.3);
        for(let i=0;i<4;i++)air(t+.041*i,.09,5500,1270,.16);
      }
      if(weaponId==='winterglass'){
        air(t,.45,830,6470,.18,.14);
        for(let i=0;i<4;i++)ring(t+i*.031,1690+321*i,.35,.036);
      }
      if(weaponId==='thunderlock'){
        thump(t,1.14,.31);
        for(let i=0;i<3;i++)air(t+i*.034,.12,6400,180,.35);
      }
      if(weaponId==='pale-harvest'){
        air(t,.52,343,2570,.21,.24);tone(t,.54,98,520,.072,.28);ring(t+.3,442,.44,.051);
      }
      if(weaponId==='elderheart'){
        air(t,.39,1690,380,.21);
        for(let i=0;i<4;i++)tone(t+.053*i,.13,685+i*130,1260+i*92,.043,.027);
      }
      if(weaponId==='duskfall'){thump(.035,1.5,.46);air(.04,.49,2900,130,.32);}
      if(weaponId==='wildsong')for(let i=0;i<3;i++)air(.035*i,.27,390,3200+i*500,.19);
      if(weaponId==='astral-spire')for(let i=0;i<5;i++)air(.044*i,.1,6100,730,.22);
      if(weaponId==='nightbloom')for(let i=0;i<3;i++)air(.08*i,.18,3400,390,.18);
      if(weaponId==='daystar'){ring(.03,566,.78,.07);thump(.08,.65,.33);}
      return;
    }
    if(attack){
      const weapon=WEAPONS[weaponId]||WEAPONS[DEFAULT_WEAPONS[role]];
      if(!weapon)return;
      const charged=move==='charge',ult=move==='ultimate',special=move==='skill'||ult;
      const [start,end,wave,duration,cutoff]=(charged?weapon.chargeSound:null)||weapon.sound;
      if(move==='chargeStart'){
        const len=Math.min(.36,weapon.chargeTime*.47);
        if(!len)return;
        air(0,len,380,cutoff,.13,len*.62,2);
        tone(0,len,Math.max(64,end*.6),start*1.35,.048,len*.38);
        return;
      }
      const strength=ult?1.35:charged?.85+(event.charge??1)*.45:1;
      air(0,t+.052,300,cutoff,.15*strength,t*.73,1.25);
      if(!special)layer(wave,t,duration,start,end,.06*strength);
      if(charged||ult)thump(t,1.1,.36);
      switch(role){
        
        
        
        
        
        case 'warden':
          air(t,.17,3200,520,.21);
          ring(t+.006,special?325:start*3.25,special?.6:.27,.043);
          if(special){thump(t,1.12);air(t+.05,.34,2400,130,.22);}
          if(ult)ring(t+.09,640,.68,.048);
          break;
        case 'ranger': {
          if(ult){
            tone(0,t,190,970,.065,t*.83);
            air(0,t,660,3700,.12,t*.86);
            thump(t,1.12,.38);air(t,.31,5300,460,.27,.005,1.4);
            layer('triangle',t,.32,1590,195,.092,.002);
            ring(t+.022,1060,.54,.043);
          }else if(special){
            air(t,.4,980,4700,.17,.22);
            for(let i=0;i<7;i++){
              const land=.57+i*.027;
              air(land-.12,.16,5300,1140,.12,.07);
              layer('triangle',land,.073,730+i*48,123,.055,.002);
            }
          }else{
            layer('triangle',t,.095,880,167,.063,.002);
            air(t,.145,4900,1050,.16,.008,1.25);
          }
          break;
        }
        case 'hexer':
          tone(t,.28,240,820,.054,.017);
          air(t,special?.5:.19,2240,260,.24);
          for(let i=0;i<(ult?7:special?4:2);i++)air(t+.025+i*.031,.058,5900,1240,.128,.002);
          if(special)tone(t+.04,.45,187,42,.127);
          break;
        case 'shade':
          for(let i=0;i<(ult?6:special?3:weapon.shape==='rapier'?1:2);i++){
            const at=t+i*(ult?.069:.037);
            air(at,.09,5800-i*300,900,.147,.004);
            ring(at,1430+i*120,.102,.024);
          }
          if(special)air(.015,.22,2700,160,.24,.048);
          break;
        case 'keeper':
          thump(t,.7);
          ring(t,weapon.shape==='hammer'?248:486,special?.85:.39,.082);
          if(special)ring(t+.045,731,.74,.054);
          if(ult)air(t,.64,520,4400,.11,.16);
          break;
      }
      return;
    }
    if(wind){
      // The attack has its own event. End the warning at the host's release
      // time, including long breaker walls and late co-op snapshots.
      const duration=clamp(event.windup??.55,.04,4);
      const elapsed=Math.max(0,age),remaining=duration-elapsed;
      if(remaining<.025)return;
      if(REGION_VOICES[enemy])return regionWindup(REGION_VOICES[enemy],event.variant,duration,elapsed,layer);
      const variant=event.variant;
      // Hold the crest near release. A long swell of air uses the last 1.19
      // seconds of the tell so it fits inside the shared, non-looped buffer.
      const swell=(from,to,level,q=1.25)=>{
        const length=Math.min(remaining,1.19);
        air(duration-length,length,from,to,level,length*.76,q);
      };
      if(saint){
        const [hz,count]=saintWarnings[variant]??[246,1];
        tone(elapsed,remaining,47,105+phase*12,.129,remaining*.75);
        swell(173,1450+phase*480,.32);
        for(let i=0;i<count;i++){
          const at=i*duration*.77/count;
          if(at+.065<elapsed)continue;
          ring(at,hz,Math.min(.69,duration-Math.max(elapsed,at)),i===0?.08:.05);
        }
      }else if(boss&&event.zone==='salt'){
        // Tension in the rigging, then a deep sonar return. Each Widow
        // pattern has its own direction and pitch before any pearls fly.
        const [from,to,hz]=widowWarnings[variant]??[123,310,511];
        tone(elapsed,remaining,from,to,.083,remaining*.72);
        swell(from*3,to*5,.264,1.64);
        ring(elapsed,hz,Math.min(.61,remaining),.049);
        if(remaining>.17)tone(duration-.17,.17,hz*1.34,hz*.82,.059,.058);
      }else if(boss){
        const [from,to,grain]=morcantWarnings[variant]??[48,112,740];
        tone(elapsed,remaining,from,to,.121,remaining*.76);
        swell(grain*.49,grain*2.76,.278,1.89);
        layer('sawtooth',elapsed,remaining,from*.78,to*1.26,.042,remaining*.72);
        const at=duration*.71;
        if(at>=elapsed)air(at,Math.min(.22,duration-at),grain*4,grain,.218,.045);
      }else{
        const hz=monsters[enemy]??120;
        swell(hz*1.35,hz*4.25,.167,1.22);
        const warn=(type,from,to,level,peak=.63)=>layer(type,elapsed,remaining,from,to,level,remaining*peak);
        switch(enemy){
          case 'coalhound':warn('sawtooth',66,148,.049,.5);break;
          case 'salamander':swell(5210,1380,.117,2.4);break;
          case 'firemoth':warn('triangle',436,1270,.044,.74);break;
          case 'slag':warn('sine',45,118,.101,.79);break;
          case 'censor':ring(elapsed,872,Math.min(.27,remaining),.052);break;
          case 'pyre':warn('sine',133,546,.066,.69);break;
          case 'crab':warn('triangle',416,134,.043);break;
          case 'drowned':ring(elapsed,309,Math.min(.4,remaining),.039);break;
          case 'skater':swell(514,4920,.124,2.32);break;
          case 'leviathan':warn('triangle',48,115,.092,.72);break;
          case 'siren':case 'medusa':warn('sine',hz*.67,hz*1.33,.043,.56);break;
          case 'wolf':case 'husk':warn('sawtooth',hz*.56,hz*1.25,.039,.54);break;
          case 'wisp':case 'bat':warn('sine',hz*.6,hz*1.24,.032,.58);break;
          case 'knight':ring(elapsed,841,remaining,.034);break;
          case 'spider':swell(4240,717,.121,2.58);break;
          case 'brute':warn('triangle',85,158,.074,.78);break;
        }
      }
      return;
    }
    if(isStrike){
      if(REGION_VOICES[enemy])return regionStrike(REGION_VOICES[enemy],event.variant,{tone,air,ring,layer,thump},t);
      // The host supplies the projectile plan. Space the accents on the same
      // release frames, keeping a single accent for a whole fan of shots.
      const volley=(count,spacing,fire)=>{
        const n=clamp(event.waves??count,1,7),step=event.spacing??spacing;
        for(let i=0;i<n;i++){
          const release=t+i*step;
          if(age-release<.16)fire(release,i);
        }
      };
      if(saint){
        // One furnace blast per cast. Delayed ground contacts have their own cues.
        thump(t,1+.11*phase,.47);
        layer('lowpass',t,.67,2480,108,.33,.037);
        switch(event.variant){
          case 'censer':
            volley(Math.min(4,2+phase),.28,(d,i)=>{
              air(d,.231,430,3520,.182,.066);ring(d+.052,1090-i*72,.162,.035);
            });
            break;
          case 'brand':
            ring(t,927,.56,.088);air(t+.08,.48,5700,860,.256,.064,1.7);
            air(t+.63,.29,3540,270,.187,.009);break;
          case 'summon':
            for(const d of [0,.23]){ring(t+d,213,.74,.087);tone(t+d,.54,73,260,.064,.136);}
            break;
          case 'hammer':
            ring(t,391,.43,.093);thump(t+.69,1.13,.53);
            for(let i=1;i<=5;i++)air(t+i*.094,.104,3590,164,.176,.003);
            break;
          case 'forge':
            volley(4,.34,d=>{air(d,.52,230,3690,.29,.131);layer('sawtooth',d,.33,151,51,.052,.052);});
            break;
          case 'crucible':
            for(const d of [.25,.68,1.11]){tone(t+d,.38,101,647,.084,.066);air(t+d,.31,2640,210,.196);}
            break;
          case 'supernova':
            tone(t,.5,802,68,.073);
            volley(6,.195,(d,i)=>air(d,.15,5650-531*i,357,.226,.004));
            break;
          default:ring(t,217,.63,.081);
        }
        return;
      }
      if(event.zone!=='ash'&&event.zone!=='cinder'&&['pyre','hollow','court'].includes(event.variant)){
        const court=event.variant==='court',echo=event.variant==='hollow';
        volley(court?1:2,court?.58:.48,d=>{
          air(d,.21,echo?650:3560,echo?3710:311,.234,.025);
          tone(d,.293,court?613:echo?1270:482,court?175:echo?324:63,.071);
          if(court)ring(d+.024,729,.26,.041);
        });
        return;
      }
      switch(enemy){
        case 'coalhound':
          layer('sawtooth',t,.215,208,52,.075,.014);air(t,.17,1640,168,.23);
          air(t+.051,.052,5280,680,.32,.002);thump(t+.055,.56,.118);break;
        case 'salamander':
          for(const d of event.extraTail?[0,.51]:[0]){air(t+d,.139,402,4610,.206,.046);layer('triangle',t+d+.048,.112,627,109,.053,.003);}
          break;
        case 'firemoth':
          volley(1,.44,d=>{
            for(const dt of [0,.046,.109])air(d+dt,.089,5210,640,.156,.007);
            tone(d,.283,1170,332,.039,.016);
          });break;
        case 'slag':
          thump(t,1.25,.38);air(t,.214,1320,113,.276);
          ring(t+.024,237,.294,.048);
          if(event.variant==='clinker')thump(t+.185,1.14,.4);
          break;
        case 'censor':
          volley(1,.32,d=>{
            layer('triangle',d,.084,1130,84,.083,.003);air(d,.139,4710,295,.19,.004);
            if(event.variant==='flue')ring(d+.052,725,.178,.042);
          });
          ring(t+.026,1382,.166,.037);break;
        case 'pyre':
          volley(1,.32,d=>{
            layer('lowpass',d,.243,2040,163,.263,.023);tone(d,.179,279,62,.078);
            air(d+.042,.129,4270,876,.15);
            if(event.variant==='caldera')thump(d+.022,.81,.259);
          });
          break;
        case 'crab':
          air(t,.075,3200,420,.29);thump(t+.01,.72,.22);break;
        case 'drowned':
          air(0,.4,960,235,.24);ring(.044,318,.42,.05);thump(.065,.87);break;
        case 'siren':
          volley(1,.3,d=>{tone(d,.323,933,329,.06);tone(d+.021,.331,941,316,.047);air(d,.24,2500,780,.18);});break;
        case 'skater':
          air(0,.24,170,5510,.25,.068);tone(.04,.16,783,131,.058);break;
        case 'leviathan':
          thump(t+.04,1.31,.41);air(t,.57,1650,94,.36);break;
        case 'medusa':
          volley(1,.3,d=>{for(let i=0;i<4;i++)tone(d+.042*i,.115,212+i*79,890+i*160,.045);});break;
        case 'wolf':
          layer('sawtooth',0,.19,177,49,.069);air(0,.15,1700,380,.25);thump(.035,.55);break;
        case 'husk':
          layer('triangle',0,.26,123,27,.12);air(0,.23,1220,150,.24);break;
        case 'bat':
          for(const i of [0,.051]){tone(i,.108,2480,729,.034);air(i,.084,3700,610,.16);}break;
        case 'wisp':
          tone(0,.34,1030,199,.071);tone(.013,.27,1047,350,.046);air(0,.22,3060,530,.12);break;
        case 'spider':
          for(const i of [0,.031,.058])air(i,.063,5200,760,.19,.003,1.9);
          layer('triangle',.043,.11,612,87,.07);break;
        case 'knight':
          air(0,.18,2850,620,.25);ring(.034,817,.29,.069);thump(.035,.88);break;
        case 'brute':
          thump(0,1.15,.42);air(.018,.31,1630,131,.38);break;
        case 'boss': {
          const mode=event.variant;
          if(mode==='summon'||mode==='brood'){
            const sea=event.zone==='salt';
            thump(t,1.18,.48);air(t,.74,sea?2350:1080,140,.27,.03);
            for(let i=0;i<3;i++)tone(t+.12*i,.42,sea?540:182,sea?240:55,.057);
            break;
          }
          if(event.zone==='salt'){
            thump(t,1.21,.46);air(t,.56,2150,136,.29,.07);
            switch(mode){
              case 'breaker':
                volley(2,.54,d=>{
                  layer('lowpass',d,.61,2540,109,.32,.028);
                  air(d,.49,412,4280,.24,.173);
                  tone(d,.376,142,39,.121);
                });
                break;
              case 'net':
                volley(phase+1,.32,(d,i)=>{
                  tone(d,.235,694+i*134,135,.064);
                  air(d,.164,3930,1170,.208,.007,1.4);
                });break;
              case 'maelstrom':
                volley(5,.235,(d,i)=>{
                  air(d,.207,i%2?430:4090,i%2?5190:370,.235,.029,2.1);
                  layer('triangle',d,.154,441+i*67,97,.069);
                });break;
              // Coral/brine contacts are independently emitted as hazardHit.
              // The moving water here accents the triggering cast.
              case 'undertow':
                air(t+.04,.841,162,3890,.251,.45,1.84);
                tone(t+.04,.743,165,528,.059,.31);
                ring(t+.77,293,.48,.043);break;
              case 'pearls':
                for(const d of phase===3?[.06,.78,1.26]:[.06,.78])tone(t+d,.216,219,1128,.062,.034);
                ring(t,717,.46,.052);break;
              case 'harpoon':
                layer('triangle',t,.124,910,127,.092,.002);
                for(let i=1;i<=5;i++)air(t+i*.13,.091,4760-i*435,310,.173,.004);
                break;
              default:ring(t,311,.86,.06);
            }
            break;
          }
          thump(t,1.15,.49);
          layer('sawtooth',t,.334,137+phase*16,39,.062,.022);
          if(['rush','riftRush','darkRush'].includes(mode)){
            const span=clamp(event.rushDuration??[0,9/14,11/16,13/18][phase]??.71,.06,1.15);
            air(t,span,570+phase*180,2150,.32,.03,1.4);
            layer('sawtooth',t,span,55+phase*18,234,.078,.04);
            for(let i=0;i<phase;i++)thump(t+span*(i+1)/(phase+1),.68,.19);
          }else if(mode==='roots'||mode===1){
            for(const d of [.1,.39,.68])air(t+d,.146,1550,151,.254,.004);
          }else if(mode==='fissure'){
            for(let i=1;i<=6;i++)air(t+.12+i*.16,.112,1940+i*259,225,.205,.006);
          }else if(mode==='starfall'){
            for(const d of [.1,.68])tone(t+d,.273,1533,89,.076,.003);
            air(t,.452,5620,643,.183,.049);
          }else if(mode==='slam'||mode===2){
            thump(t+.12,.97,.412);air(t+.12,.34,3030,165,.262);
            air(t+.6,.164,1740,163,.201);
          }else if(mode==='ring'){
            ring(t+.24,492,.771,.064);air(t,.313,250,3650,.238,.157);
          }else if(mode==='collapse'){
            for(const d of [.10,.55,1.05])layer('lowpass',t+d,.373,2430,79,.335,.009);
          }else{
            const spiral=mode==='spiral',cross=mode==='cross';
            volley(spiral?7:cross?5:4,phase===3?.22:.26,(d,i)=>{
              if(spiral){
                layer('triangle',d,.18,629+i*94,151,.065,.003);
                air(d,.196,238+i*143,3290,.197,.057,2);
              }else if(cross){
                tone(d,.218,i%2?712:1245,123,.057);
                air(d,.125,4470,816,.219,.011);
              }else{
                tone(d,.291,913+i*121,102,.063);
                air(d,.173,3680,340,.243,.014);
              }
            });
          }
          break;
        }
      }
      return;
    }
    if(kind==='impact'||kind==='hurt'){
      if(kind==='impact')soundImpact(event,t,{tone,air,layer});
      else{
        thump(t,.85,.115);
        air(t,.078,3190,410,.21,.002);
        layer('triangle',t+.014,.178,278,68,.056);
      }
      if(event.fatal){
        if(saint){ring(t+.034,168,1.59,.108);air(t+.27,1.13,4500,115,.265,.176);}
        else if(volcanic[enemy])air(t+.064,.31,3140,671,.129,.049);
        const freq=monsters[enemy]??144;
        layer('triangle',t+.013,boss?.97:.36,freq,32,.093);
        air(t+.022,boss?1:.47,2650,130,.26,.05);
        if(boss){thump(t+.18,1.28,.64);thump(t+.42,.93,.75);}
      }
    }else if(ambientHazard){
      regionHazard(event.style,{tone,air,ring,layer,thump},t);
    }else if(kind==='hazardHit'){
      if(event.style==='anvil'){
        thump(t,boss?1.32:1,.364);ring(t+.008,353,.392,.068);
        air(t,.17,3960,208,.236,.002);
      }else if(event.style==='magma'){
        air(t,.346,185,2970,.231,.078);thump(t,.72,.263);
        for(const d of [.02,.077,.141])air(t+d,.085,4460,739,.143,.002);
      }else if(event.style==='coral'){
        thump(t,.95,.176);air(t,.082,4180,710,.229,.001);
        ring(t+.012,902,.143,.052);ring(t+.061,1362,.095,.035);
      }else if(event.style==='brine'){
        thump(t,.73,.32);air(t,.396,4850,323,.326,.024);
        tone(t+.047,.138,137,656,.074);tone(t+.099,.107,202,854,.053);
      }else if(event.style==='roots'){
        thump(0,.8,.21);
        for(let i=0;i<4;i++)air(i*.041,.133,2270+i*240,281,.24,.009);
      }else{
        thump(0,boss?1.45:1,.42);
        thump(.046,.87,.32);
        air(.01,.32,3120,229,.29,.004);
      }
    }else if(kind==='treasure'&&event.containerKind==='bossChest'){
      const pitch=listener.zone==='salt'?540:416;
      thump(0,1.42,.39);air(.01,.46,240,3500,.26,.008);
      air(.12,.78,2350,470,.105,.11);
      for(const [i,k] of [1,2.04,3.12,4.57,5.4].entries())ring(.04+.054*i,pitch*k,.91-i*.07,.11-i*.013);
    }else if(kind==='shatter'||kind==='treasure'){
      const clay=event.containerKind==='urn';
      thump(t,.67,.15);air(t,.14,clay?3900:1370,370,.19);
      if(clay)ring(t+.01,1970,.15,.035);
      if(kind==='shatter'){
        if(event.zone==='salt'||event.zone==='coast'){
          air(t+.015,.191,1930,299,.212,.022);tone(t+.047,.126,265,873,.048);
        }else{
          for(const d of [.011,.043,.094])air(t+d,.069,clay?5430:2160,456,.148,.001,2);
        }
      }
      if(kind==='treasure')air(.045,.18,460,1700,.085);
      for(let i=0;i<(kind==='treasure'?4:2);i++)ring(t+.09+i*.047,[1240,1760,1480,2210][i],.21,.038);
    }else if(kind==='roll'){
      air(0,.22,1450,263,.2,.047);thump(.283,.48,.125);
      switch(event.classId){
        case 'warden':
          ring(.015,368,.39,.058);ring(.07,740,.33,.028);thump(.02,.59,.14);break;
        case 'ranger':
          layer('triangle',0,.085,1170,243,.068,.003);
          air(.016,.16,4600,890,.2);air(.18,.09,3150,930,.08);break;
        case 'hexer':
          tone(.025,.29,288,904,.047,.17);thump(.30,1.13,.29);
          air(.3,.34,4280,273,.31);break;
        case 'shade':
          for(const t of [0,.089,.18]){
            air(t,.101,5310,834,.17,.005);ring(t,1470,.081,.022);
          }
          break;
        case 'keeper':
          ring(0,698,.53,.05);air(.01,.43,860,3170,.115,.144);ring(.136,1061,.35,.025);break;
        
        
        
        
        
      }
    }else if(kind==='spawn'){
      const duration=event.summonDuration??.92,base=monsters[enemy]??120;
      air(0,duration*.78,190,boss?1950:base*5,.24,.2,1.55);
      tone(.02,duration*.9,boss?46:Math.min(185,base*.55),boss?104:Math.min(630,base*1.7),.085,.22);
      if(saint){ring(.023,176,1.36,.119);air(.065,.92,312,3980,.272,.31);}
      if(enemy==='wisp'||enemy==='bat')ring(duration*.45,815+base*.16,.37,.048);
      else thump(duration*.58,boss?1.24:.52,.27);
    }else if(kind==='heal'){
      ring(0,635,.45,.047);air(0,.37,510,2600,.088,.08);
    }else if(kind==='cardAbility'){
      const id=event.cardId;
      if(playRegionalCard(id,{tone,air,ring,layer,thump},t))return;
      if(reaction)tone(0,.157,177,53,.068,.003);
      if(id==='infernal-core'){
        if(event.overheat){thump(0,.88,.39);layer('lowpass',0,.43,3150,78,.27,.006);}
        else air(0,.71,174,1070,.103,.45);
      }else if(id==='thunder-trap'){
        if(event.strike){
          thump(.024,.74,.29);air(0,.14,5670,411,.2,.002);air(.061,.2,3020,198,.121);
        }else layer('triangle',0,.11,244,722,.028);
      }else if(id==='dawn-lantern'){
        if(event.ramp!=null){
          const f=657+event.ramp*115;
          tone(0,.2,f,f*1.5,.037+event.ramp*.004,.005);air(.025,.16,2430,415,.068);
        }else ring(0,724,.43,.037);
      }else if(id==='soul-wisp'){
        if(event.returned)ring(0,1066,.24,.036);
        else tone(0,.37,277,654,.035,.116);
      }else if(id==='grave-bloom'){
        tone(0,.26,311,79,.043,.023);air(.021,.23,995,167,.084);
        if(event.execute){air(.047,.13,4870,172,.18);thump(.065,.61,.23);}
      }else if(id==='thorn-garden'){
        air(0,.088,1860,510,.089,.002);air(.026,.105,957,415,.077);
      }else if(id==='bastion'){
        if(event.intercept){ring(0,1180,.21,.043);air(.004,.092,4300,540,.13);thump(.007,.39,.13);}
        else{tone(0,.43,161,354,.05,.11);ring(.14,486,.36,.034);}
      }else if(id==='spectral-quiver'){
        layer('triangle',0,.061,1510,259,.044);air(.024,.21,3260,1210,.095,.038);
      }else if(id==='pinning-shot'){
        if(event.mark){air(0,.081,4240,213,.15);ring(.021,1665,.094,.032);}
        else{air(0,.088,913,4035,.082);layer('triangle',.025,.11,713,267,.036);}
      }else if(id==='ember-trail'){
        if(event.trigger){air(0,.053,6300,1300,.21);thump(.021,.51,.19);air(.025,.29,2144,142,.13);}
        else layer('triangle',0,.19,97,660,.03,.052);
      }else if(id==='shadow-double'){
        air(0,.42,320,2780,.125,.13);tone(.06,.4,210,79,.04,.05);
      }else if(id==='radiant-pulse'){
        if(event.discharge){tone(0,.19,902,216,.055);air(0,.17,2280,270,.102);}
        else{tone(0,.31,217,825,.037,.14);ring(.16,1066,.31,.029);}
      }else if(id==='sanctuary'){
        layer('lowpass',0,.32,1684,98,.12,.011);ring(0,413,.19,.041);
      }else if(id==='glacial-orbit'){
        if(event.shatter){air(0,.24,4280,472,.16);for(let j=0;j<3;j++)ring(j*.029,2270-257*j,.145,.026);}
        else ring(0,1180+183*(event.charges??0),.13,.027);
      }else if(id==='winters-grasp'){
        air(0,.55,384,3142,.114,.28);tone(.07,.39,189,362,.028,.158);
      }else if(id==='avalanche'){
        for(let i=0;i<3;i++){air(i*.034,.12,3580,465,.084);ring(.006+i*.034,1840-127*i,.118,.016);}
      }else if(id==='living-vines'){
        if(event.link){tone(0,.19,320,64,.054);air(0,.107,965,236,.087);}
        else{air(0,.14,536,2487,.136);air(.089,.189,2632,192,.08);}
      }else if(id==='soul-rend'){
        air(0,.21,623,2700,.12,.084);layer('triangle',.043,.19,755,176,.027);
      }else if(id==='iron-halo'){ring(0,430,.36,.045);thump(.02,.46,.16);}
      else if(id==='retribution'){thump(0,.89,.31);ring(.023,247,.41,.041);air(.02,.19,3280,129,.151);}
      else if(id==='nightblade'){for(const d of [0,.029,.061])air(d,.12,3250,410,.109);ring(.014,945,.17,.024);}
      else if(id==='warpath'){thump(0,.83,.21);thump(.12,.59,.17);air(.032,.18,1210,144,.12);}
      else if(id==='spectral-turret'){layer('triangle',0,.098,1120,130,.068);ring(.041,775,.116,.037);air(.05,.12,4190,403,.149);}
      else if(id==='starfall'){tone(0,.178,1975,218,.056);thump(.106,.76,.26);ring(.113,860,.31,.038);}
      else if(id==='bloodfire'){
        // A sharp wire snap followed by the hiss of embers drawing inward.
        air(0,.067,5020,800,.132,.002);
        layer('triangle',.012,.13,1280,132,.048,.003);
        air(.034,.29,283,2550,.106,.098);
      }else if(id==='ruinous-echo'){thump(0,.50,.23);air(.016,.22,1450,210,.12);}
      else if(id==='umbral-ambush'){air(0,.11,4200,460,.148);layer('triangle',.021,.092,963,82,.064);thump(.035,.61,.18);}
      else if(id==='doom-curse'){tone(0,.23,350,104,.05,.025);air(.018,.21,400,1850,.075);}
      else if(id==='chainstorm'){air(0,.17,2600,740,.14);tone(0,.13,202,761,.04);}
      else if(id==='spirit-wolf'){air(0,.24,1920,220,.14);tone(.005,.20,205,96,.03);}
      else{ring(0,670,.45,.043);ring(.055,895,.39,.025);}
    }else if(kind==='burst'&&event.bell){
      const hz={Low:282,Deep:167,High:476}[event.bell]??282;
      ring(0,hz,1.46,.17);ring(.007,hz*2.38,1.1,.056);thump(.01,.38,.13);
    }else if(kind==='burst'&&event.seal){
      ring(0,1320,.48,.065);air(0,.14,620,4700,.19);
      thump(.13,1.2,.38);air(.115,.29,3850,190,.27);
      for(let i=0;i<9;i++){
        const at=.29+i*.055;
        thump(at,.35+.05*(i%3),.1);air(at,.09,1650+i*175,360,.11);
      }
    }else if(kind==='burst'){
      thump(0,1,.31);air(.012,.23,1890,304,.215);
    }
  }
  let stopRestoration=null;
  function restoration(chapter,elapsed=0){
    stopRestoration?.();
    if(muted||!volume||!Number.isFinite(elapsed)||elapsed>=9.5)return ()=>{};
    stopRestoration=playRestoration(ctx,input,noise,chapter,Math.max(0,elapsed));
    return stopRestoration;
  }
  return {play,reset,mute,setVolume,lootAura,lootReady,shardReady,restoration};
}
