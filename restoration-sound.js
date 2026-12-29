// One continuous, locally timed SFX gesture for the chapter-ending brazier.
// All layers feed the normal compressor, room reflections and effects volume.
// Never connect to the music bus or schedule callbacks on the game clock.
export function playRestoration(ctx,input,noise,chapter,elapsed=0){
  const sea=chapter===2,ash=chapter===3;
  const now=ctx.currentTime,base=now-elapsed;
  const gate=ctx.createGain(),sources=new Set();
  gate.connect(input);
  const side=pan=>{
    if(!ctx.createStereoPanner)return gate;
    const p=ctx.createStereoPanner();
    p.pan.value=pan;p.connect(gate);return p;
  };
  const left=side(-.73),right=side(.73);
  const wing=i=>i%2?left:right;
  let stopped=false;
  function stop(){
    if(stopped||!sources.size)return;
    stopped=true;
    const at=ctx.currentTime;
    gate.gain.setTargetAtTime(0,at,.005);
    // Includes all voices scheduled in the future, even after an early skip.
    for(const src of sources)src.stop(at+.033);
  }

  function voice(type,t,length,from,to,level,rise,out=gate,q=.74){
    const age=Math.max(0,elapsed-t),remaining=length-age;
    if(remaining<.025)return;
    const start=Math.max(now,base+t),end=start+remaining;
    const env=ctx.createGain();
    const hiss=type==='lowpass'||type==='bandpass';
    const src=hiss?ctx.createBufferSource():ctx.createOscillator();
    let sweep;
    if(hiss){
      src.buffer=noise;src.loop=true;
      const filter=ctx.createBiquadFilter();
      filter.type=type;filter.Q.value=q;
      src.connect(filter);filter.connect(env);
      sweep=filter.frequency;
    }else{src.type=type;src.connect(env);sweep=src.frequency;}
    sweep.setValueAtTime(from*(to/from)**(age/length),start);
    sweep.exponentialRampToValueAtTime(to,end);
    env.connect(out);
    // Resume continuous swells at their current pitch and loudness, without
    // replaying an initial detonation if the client joined a few frames late.
    const body=rise+.61*(length-rise);
    const envelope=pos=>pos<=rise?pos/rise:pos<=body?
      .27**((pos-rise)/(body-rise)):.27*(.0001/.27)**((pos-body)/(length-body));
    const peak=age?Math.min(length-.001,Math.max(rise,age+.008)):rise;
    env.gain.setValueAtTime(.000001,start);
    env.gain.linearRampToValueAtTime(level*envelope(peak),start+peak-age);
    if(peak<body)env.gain.exponentialRampToValueAtTime(level*.27,start+body-age);
    env.gain.exponentialRampToValueAtTime(.000001,end);
    sources.add(src);
    src.onended=()=>{
      sources.delete(src);
      if(!sources.size)gate.disconnect();
    };
    if(hiss)src.start(start,Math.random()*1.5);else src.start(start);
    src.stop(end);
  }
  const air=(...args)=>voice('bandpass',...args);
  const roar=(...args)=>voice('lowpass',...args);
  const tone=(...args)=>voice('sine',...args);
  const impact=(t,weight,length)=>{
    tone(t,length,136,ash?32:41,.172*weight,.008);
    voice('triangle',t+.005,length*.53,196,64,.062*weight,.013);
    roar(t,length*.87,3450,104,.41*weight,.009);
  };
  const glint=(t,hz,duration,gain,out)=>{
    tone(t,duration,hz,hz*.985,gain,.006,out);
    tone(t+.003,duration*.57,hz*2.643,hz*2.624,gain*.31,.004,out);
  };

  // Embers spiral toward the bowl, then a sharp intake before the fire catches.
  air(0,1.38,284,3340,.23,1.18,gate,1.3);
  tone(.16,1.17,49,133,.096,1.025);
  for(const [i,t] of [.061,.39,.636,.834,.98,1.094,1.18,1.245].entries()){
    air(t,.098,3060+i*293,653,.089+i*.012,.005,wing(i));
    if(!(i%3))glint(t,ash?918+i*71:sea?1341+i*93:1739+i*69,.24,.025,wing(i));
  }
  // Initial concussion, sustained jets of flame and the second vertical ascent.
  impact(1.35,1.23,1.21);
  air(1.35,.24,6760,372,.324,.004);
  roar(1.37,1.97,4380,181,.32,.113,left);
  roar(1.42,1.84,3040,278,.31,.17,right);
  air(1.71,.74,175,1470,.24,.54);
  impact(2.4,.91,.79);
  roar(2.4,1.47,274,2590,.28,.98);
  air(2.41,1.46,537,5590,.201,1.13,left,1.26);
  air(2.48,1.39,359,4130,.207,1.037,right,1.36);
  tone(2.43,1.395,72,ash?225:sea?306:394,.054,1.073);
  // Crest. Leave a breath before the view opens out over the whole region.
  impact(3.8,1.04,.83);
  glint(3.8,ash?534:sea?368:819,1.55,.068,gate);
  air(3.8,.69,6660,1490,.229,.012);
  // The broad low front arrives first, then split it into stereo wings with
  // slightly different speeds. The bright tail clears the horizon at 8.3s.
  impact(4.6,.84,1.22);
  tone(4.6,3.7,80,38,.098,.91);
  roar(4.61,3.64,132,ash?2010:1280,.38,1.253,left);
  roar(4.67,3.68,169,sea?2250:1740,.34,1.514,right);
  air(5.13,3.26,295,4720,.174,1.69,left);
  air(5.24,3.15,387,5680,.165,1.832,right);
  air(6.78,1.73,3850,381,.168,.86);

  if(sea){
    // Salt. A buoy bell opens through the spray. Air bubbles escape in the wash.
    glint(1.361,247,2.31,.081,gate);glint(1.418,583,1.23,.041,left);
    air(2.4,1.36,4940,316,.251,.153,right);
    glint(4.61,193,3.276,.089,gate);glint(4.634,474,2.39,.047,right);
    for(const [i,t] of [1.59,1.732,1.79,2.63,2.719,5.26,5.405,5.94,6.079,6.185,7.29,7.408].entries()){
      tone(t,.14,154+(i*29)%118,640+(i*113)%373,.048,.023,wing(i));
    }
    air(6.083,2.151,5630,710,.238,.59,gate,.59);
  }else if(ash){
    // Ash. Iron fractures over a deep kiln rumble. Hot cinders skip and hiss.
    glint(1.36,301,.943,.066,left);glint(1.431,787,.556,.041,right);
    roar(1.529,2.286,448,98,.5,.258);
    glint(2.42,187,1.337,.089,gate);
    roar(3.813,.753,3820,91,.247,.009);
    for(const [i,t] of [1.525,1.632,1.89,2.82,2.91,3.25,4.788,5.197,5.32,6.174,6.838,7.365].entries()){
      air(t,.119,4610+(i*217)%1620,195,.191,.002,wing(i));
      if(i%3===0)roar(t,.306,1500,142,.24,.007,wing(i));
    }
    roar(6.18,2.125,1940,79,.354,.375);
  }else{
    // Hollowwood. Reeds and branches stir as the blast races through the canopy.
    air(1.49,1.371,601,2640,.217,.343,left,2.16);
    air(2.44,1.221,286,1249,.201,.469,right,2.71);
    for(const [i,t] of [1.386,1.518,2.477,4.689,5.03,5.637,6.39,6.89,7.298].entries()){
      air(t,.337,3130,493,.166,.047,wing(i));
      voice('triangle',t,.141,398+i*13,89,.047,.005,wing(i));
    }
    air(5.72,2.597,620,3170,.171,1.366,gate,2.11);
  }

  for(const [i,t] of [8.012,8.289,8.386,8.671,8.94].entries()){
    glint(t,[1592,957,2124,1471,2521][i]*(sea?.91:ash?.78:1),9.48-t,.043-i*.005,wing(i));
  }
  air(8.29,1.142,1700,5890,.089,.193);
  if(!sources.size)gate.disconnect();
  return stop;
}
