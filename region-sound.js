// Enemy voices share the spatial bus, noise buffer and budget of the normal
// combat mixer. Each profile has a material, a base register (also used for
// spawning/death), the wind-up gesture, and a short release synchronized to
// the host's strike. No new buffers, timers or persistent oscillators.
const voices=Object.create(null);
function voice(id,surface,hz,timbre,target,airFrom,airTo,strike){
  voices[id]={surface,hz,timbre,target,airFrom,airTo,strike};
}

// Hollowwood
voice('spore-husk','bark',117,'triangle',67,360,2250,({tone,air},t)=>{
  // A damp sac bursts followed by a soft shower of spores.
  tone(t,.13,284,51,.102);air(t,.34,3830,481,.177,.02);
  tone(t+.036,.085,419,145,.042);
});
voice('blight-toad','flesh',163,'sawtooth',246,1790,344,({layer,tone,air},t)=>{
  layer('triangle',t,.19,228,63,.097);tone(t+.041,.105,138,494,.064);
  air(t,.14,2350,390,.164,.009,1.75);
});
voice('bramble-stag','bark',219,'triangle',102,450,3230,({thump,air,tone},t)=>{
  thump(t,.67,.19);air(t,.215,2370,374,.186,.012);
  tone(t+.061,.096,632,112,.068);air(t+.082,.098,3590,579,.122);
});
voice('vinebound-dryad','bark',428,'sine',756,890,3950,({air,layer,tone},t)=>{
  // The hiss of leaves gives way to a taut, snapping vine.
  air(t,.184,669,4990,.173,.044);layer('triangle',t,.194,699,108,.063);
  tone(t+.024,.268,934,649,.036);
});
voice('runebark-golem','stone',73,'triangle',158,156,1240,({thump,ring,air},t)=>{
  thump(t,1.09,.35);ring(t+.014,511,.455,.065);air(t,.2,2060,176,.211);
});
voice('glimmer-moth','shell',898,'sine',1411,3850,1090,({tone,air},t)=>{
  tone(t,.202,1433,402,.044);air(t,.11,3390,915,.151,.013,2.4);
  tone(t+.034,.197,1976,788,.028);
});
voice('gravebinder','spirit',266,'sine',114,1860,265,({tone,ring,air},t)=>{
  ring(t,237,.615,.065);tone(t,.395,471,71,.058);
  air(t,.37,272,2390,.123,.072,1.8);
});
voice('hexmire-hound','flesh',126,'sawtooth',209,394,1520,({layer,tone,air},t)=>{
  layer('sawtooth',t,.178,242,49,.044);tone(t,.2,136,55,.078);
  air(t,.136,1940,213,.218);tone(t+.052,.107,283,82,.039);
});

// Drowned Coast
voice('surgewake-eel','brine',343,'sine',1003,182,1820,({tone,air},t)=>{
  air(t,.246,2320,234,.206,.022);tone(t,.159,804,105,.071);
  tone(t+.04,.11,189,771,.044);
});
voice('wavebound-mariner','steel',315,'triangle',412,351,2580,({ring,air,tone},t)=>{
  air(t,.167,3190,220,.216);ring(t+.012,742,.298,.056);
  tone(t,.21,163,70,.089);air(t+.041,.208,426,1530,.094);
});
voice('siltback-tortoise','shell',84,'triangle',53,1040,190,({thump,tone,layer},t)=>{
  thump(t,1.01,.33);tone(t+.019,.177,298,149,.071);
  layer('lowpass',t+.053,.335,930,124,.237,.078);
});
voice('kelpbound-diver','steel',193,'triangle',357,1670,294,({tone,air,ring},t)=>{
  air(t,.223,308,3380,.173,.057);tone(t,.193,324,63,.088);
  ring(t+.04,409,.232,.051);
});
voice('rimewake-wight','spirit',511,'sine',1406,930,4600,({air,ring,tone},t)=>{
  air(t,.258,4320,722,.169,.018,1.43);ring(t,1307,.329,.049);
  tone(t+.007,.31,885,124,.054);
});
voice('frostspine-urchin','shell',1231,'triangle',708,5150,1440,({air,tone},t)=>{
  air(t,.173,5070,763,.182);
  for(let i=0;i<3;i++)tone(t+i*.022,.176,1857+i*384,583+i*104,.034,.002);
});
voice('pearlbound-cultist','brine',618,'sine',312,420,3390,({ring,tone,air},t)=>{
  ring(t,962,.426,.047);tone(t,.372,324,887,.056,.019);
  air(t,.28,2130,293,.16,.021,1.49);
});
voice('anchor-wraith','spirit',148,'sine',71,1770,445,({thump,ring,air},t)=>{
  thump(t,.94,.29);ring(t,292,.492,.076);air(t+.018,.24,3470,225,.165);
});

// Cinder March
voice('emberback-boar','cinder',103,'sawtooth',171,166,1715,({thump,layer,air},t)=>{
  thump(t,.83,.233);layer('sawtooth',t,.225,222,43,.041);
  air(t,.308,1870,225,.193,.053);
});
voice('cinder-spitter','cinder',227,'triangle',476,335,4300,({tone,air,layer},t)=>{
  tone(t,.148,434,74,.079);air(t,.142,3990,681,.242);
  layer('lowpass',t+.026,.276,1933,159,.175,.055);
});
voice('fume-mantis','shell',782,'triangle',403,1520,5510,({air,tone},t)=>{
  air(t,.115,5980,423,.181);tone(t,.12,1044,158,.049);
  air(t+.058,.128,820,4050,.147,.014);tone(t+.06,.11,1340,220,.035);
});
voice('sulfurbell','cinder',371,'sine',577,1970,676,({ring,tone,air},t)=>{
  ring(t,552,.49,.066);tone(t+.022,.211,189,75,.057);
  air(t,.392,680,4190,.136,.071);
});
voice('basalt-ram','stone',92,'triangle',182,792,143,({thump,layer,tone},t)=>{
  thump(t,1.03,.267);layer('lowpass',t+.038,.202,2790,268,.218);
  tone(t+.053,.168,196,61,.091);
});
voice('ironclad-forgeling','steel',179,'triangle',278,296,2130,({thump,ring,air},t)=>{
  thump(t,.9,.244);ring(t,487,.331,.075);air(t,.162,5130,288,.191);
});
voice('obsidian-stalker','stone',565,'sine',192,481,4820,({tone,air,layer},t)=>{
  air(t,.177,4440,273,.212);layer('triangle',t,.149,768,71,.062);
  tone(t+.025,.184,2234,1901,.032);
});
voice('glasswing-vulture','shell',975,'sine',488,4730,637,({air,tone,ring},t)=>{
  air(t,.231,518,4720,.181,.051);tone(t,.213,1552,471,.048);
  ring(t+.021,1547,.252,.031);
});
export const REGION_VOICES=Object.freeze(voices);

// An alternate pattern reverses the pitch contour of the warning. The
// accent on release uses just one more voice, even for a nine-needle fan.
// Values are waveform, delay, decay, start/end frequency and gain.
const accents={
  'split-pores':['bandpass',.073,.135,2941,425,.119],
  'belly-flop':['sine',.025,.248,149,37,.108],
  'thorn-rake':['bandpass',.033,.129,4940,548,.126],
  'briar-fork':['triangle',.042,.14,573,89,.048],
  'rune-quake':['sine',.067,.32,99,35,.083],
  'shimmer-veil':['sine',.058,.22,1003,1827,.032],
  'burial-cross':['triangle',.038,.35,179,52,.063],
  'hex-jaws':['bandpass',.041,.092,4230,339,.147],
  'crest-dive':['lowpass',.029,.261,3890,323,.144],
  'undertow-cut':['bandpass',.066,.179,599,2910,.121],
  'silt-ring':['triangle',.014,.26,177,38,.068],
  'kelp-snare':['bandpass',.052,.114,2370,183,.157],
  'icebreaker':['sine',.035,.195,2314,816,.047],
  'needle-wheel':['bandpass',.039,.23,1571,4556,.128],
  'black-pearls':['triangle',.026,.23,194,78,.057],
  'chain-drag':['bandpass',.061,.243,4930,825,.173],
  'searing-tusks':['bandpass',.026,.153,1068,3925,.162],
  'emberspray':['bandpass',.047,.164,3492,375,.134],
  'venom-lash':['triangle',.021,.132,619,88,.052],
  bellows:['lowpass',.046,.327,1316,140,.209],
  'fault-line':['bandpass',.067,.19,2325,110,.158],
  'anvil-ring':['sine',.004,.407,1038,1025,.047],
  'obsidian-rake':['bandpass',.057,.132,4744,283,.148],
  'glass-rain':['sine',.061,.261,2391,852,.032]
};
export function regionStrike(profile,variant,tools,t){
  profile.strike(tools,t);
  const accent=accents[variant];
  if(accent){
    const [shape,delay,len,start,end,level]=accent;
    tools.layer(shape,t+delay,len,start,end,level);
  }
}

// Environmental pulses use at most three short voices in the immediate area.
export function regionHazard(style,{air,tone,layer,ring,thump},t){
  switch(style){
    case 'foxglove-spores':
      air(t,.417,2420,428,.176,.038);tone(t,.158,344,82,.069);
      tone(t+.058,.128,442,121,.044);break;
    case 'grasping-roots':
      layer('lowpass',t,.21,3110,175,.241);air(t+.047,.152,2770,267,.158);
      layer('triangle',t,.179,321,77,.062);break;
    case 'shattered-runestones':
      ring(t,771,.48,.059);air(t,.243,5011,353,.183);break;
    case 'cursed-graves':
      tone(t,.51,351,59,.072);tone(t+.02,.451,342,63,.046);
      air(t,.413,1180,212,.164,.046);break;
    case 'riptide-surges':
      layer('lowpass',t,.39,2180,320,.228,.054);air(t,.34,3580,720,.173,.062);
      tone(t+.052,.188,174,493,.042);break;
    case 'sucking-silt':
      air(t,.315,1710,152,.177,.078);tone(t,.17,113,329,.07);
      tone(t+.126,.164,208,119,.056);break;
    case 'rime-vents':
      air(t,.33,2180,6310,.173,.044);ring(t,1230,.337,.045);break;
    case 'drowned-relics':
      ring(t,339,.575,.066);air(t,.407,324,1782,.124,.113);break;
    case 'cinderfall':
      thump(t,.89,.337);air(t,.281,3710,210,.208);break;
    case 'sulfur-fumaroles':
      air(t,.53,588,4720,.174,.116);layer('lowpass',t,.336,1330,181,.189);
      tone(t,.27,271,71,.064);break;
    case 'shifting-basalt':
      thump(t,.79,.391);layer('lowpass',t+.076,.287,2690,109,.248);break;
    case 'obsidian-shards':
      tone(t,.157,1161,279,.055);tone(t+.036,.134,1840,409,.038);
      air(t,.199,4671,589,.192);break;
  }
}

// Fade both layers out at release, even if a co-op snapshot arrived late.
// Keep the last part of the pitch bend instead of replaying the whole tell.
export function regionWindup(profile,variant,duration,elapsed,layer){
  const {timbre,airFrom,airTo}=profile;
  const hz=accents[variant]?profile.target:profile.hz;
  const target=accents[variant]?profile.hz:profile.target;
  const span=duration-elapsed;
  const start=hz*Math.pow(target/hz,elapsed/duration);
  const gain=timbre==='sawtooth'?.029:hz>410?.041:.064;
  layer(timbre,elapsed,span,start,target,gain,span*.69);
  const hiss=Math.min(1.19,span);
  layer('bandpass',duration-hiss,hiss,airFrom,airTo,.119,hiss*.74,1.47);
}

// One spatial cue per proc. No independent timers or duplicate damage cues.
export function playRegionalCard(id,{tone,thump,ring,air,layer},t){
  switch(id){
    case 'gravity-well':
      // Compression at the core, then a backwards suction tail.
      thump(t,.79,.285);tone(t,.345,232,39,.079);
      air(t,.37,406,3730,.152,.162,1.87);tone(t+.031,.29,91,553,.052,.135);
      break;
    case 'mirror-guard':
      ring(t,1314,.344,.052);air(t,.139,4810,315,.158);
      tone(t+.009,.21,391,1644,.057);
      break;
    case 'seismic-rupture':
      thump(t,.83,.207);air(t,.147,2870,155,.179);
      layer('lowpass',t+.037,.169,3240,203,.227);
      break;
    case 'echo-fuse':
      thump(t,.98,.299);air(t,.208,3920,152,.203);
      tone(t+.093,.278,237,52,.093);air(t+.104,.217,2220,317,.119);
      break;
    case 'judgment':
      tone(t,.29,2205,166,.063);air(t,.243,5870,584,.189);
      ring(t+.014,838,.422,.056);thump(t+.014,.72,.236);
      break;
    case 'phantom-arsenal':
      air(t,.158,2640,240,.131);ring(t+.008,821,.238,.032);
      layer('triangle',t,.134,489,92,.053);
      break;
    case 'riftstep':
      layer('triangle',t,.231,964,78,.064);air(t,.163,4920,383,.19);
      tone(t+.019,.217,233,1095,.046);tone(t,.221,138,52,.077);
      break;
    default:return false;
  }
  return true;
}
