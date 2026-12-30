import {REGION_VOICES} from './region-sound.js?build=portfolio-demo-inventory-128';

// The weapon supplies the attack transient. The surface struck supplies the
// resonance. Keep both short so a volley still has individually audible hits.
const surfaces={
  knight:'steel',censor:'steel',slag:'stone',leviathan:'stone',
  crab:'shell',spider:'shell',skater:'shell',firemoth:'shell',
  husk:'bark',brute:'bark',pyre:'cinder',coalhound:'cinder',salamander:'cinder',
  drowned:'brine',medusa:'brine',siren:'brine',wisp:'spirit'
};

export function strikeSurface(enemy,zone){
  if(enemy==='boss')return zone==='salt'?'brine':'bark';
  return surfaces[enemy]??REGION_VOICES[enemy]?.surface??'flesh';
}

export function soundImpact(event,t,{tone,air,layer}){
  const [role,move]=(event.hitSource??'').split(':');
  const surface=strikeSurface(event.enemyKind,event.zone);
  const heavy=event.crit||move==='ultimate'||move==='chargedRelease'||move==='charge';
  const scale=heavy?1:.74;
  const variant=((Number(event.id)||0)%7-3)*.019+1;
  const rigid=surface==='steel'||surface==='stone'||surface==='shell';
  const attack=role;
  const resonance=(hz,len,amp)=>tone(t+.006,len,hz*variant,hz*variant*.945,amp*scale,.002);
  // A compact low body survives small speakers without masking the spell itself.
  tone(t,heavy?.164:.101,(rigid?246:181)*variant,heavy?44:69,.089*scale,.002);
  switch(attack){
    case 'warden':case 'berserker':
      air(t,.108,role==='warden'?4400:2140,202,.27*scale,.002,1.1);
      layer('triangle',t+.004,.092,role==='warden'?945:398,94,.046);break;
    case 'shade':case 'puppet':
      air(t,.059,role==='shade'?6700:8310,1190,.25*scale,.001,1.6);
      tone(t+.007,.089,role==='shade'?1900:3370,561,.036);break;
    case 'ranger':case 'arbalist':case 'spellbow':
      layer('lowpass',t,.066,4410,220,.234*scale,.001);
      layer('triangle',t+.009,.089,631,143,.054);
      if(role==='spellbow'||move==='ultimate')tone(t+.014,.198,1270,2430,.035,.019);
      break;
    case 'gunslinger':
      air(t,.049,6700,380,.36,.001);
      if(move==='skill'||move==='ultimate')layer('lowpass',t+.013,.29,1790,86,.29,.017);
      else layer('triangle',t+.004,.134,rigid?3370:810,rigid?1070:128,.042);break;
    case 'fire':case 'hexer':
      layer('lowpass',t,.204,2960,154,.242*scale,.006);
      air(t+.037,.164,660,role==='hexer'?4480:3620,.158,.047);break;
    case 'ice':case 'frostweaver':
      air(t,.092,5910,1140,.233,.002,2.7);
      tone(t+.013,.189,role==='ice'?3250:2580,2040,.038,.001);
      tone(t+.044,.123,4170,3620,.021,.002);break;
    case 'storm':case 'tempest':
      air(t,.061,6900,204,.287,.001,1.85);
      layer('sawtooth',t+.017,.049,role==='storm'?1120:713,84,.037,.001);
      air(t+.052,.049,4400,470,.162,.001);break;
    case 'keeper':case 'astral':case 'chronist':
      air(t,.089,4200,812,.159,.001);
      resonance(role==='keeper'?923:2210,.285,.062);
      {}break;
    case 'bard':
      layer('triangle',t,.191,301,117,.066,.004);
      air(t+.009,.142,790,2390,.148,.039,3.7);break;
    case 'druid':
      air(t,.124,2521,162,.25,.002);
      air(t+.026,.075,1500,291,.186,.004,2);break;
    case 'reaper':
      air(t,.16,312,4140,.189,.079,1.85);
      tone(t+.014,.231,811,146,.06,.023);break;
    case 'alchemist':case 'tideborn':
      air(t,.179,2140,410,.251,.005,1.1);
      tone(t+.021,.068,380,1160,.049);
      tone(t+.069,.101,281,806,.039);break;
    default:air(t,.079,3160,321,.213,.002);
  }
  switch(surface){
    case 'steel':resonance(event.enemyKind==='boss'?373:1230,.287,.074);resonance(2841,.176,.024);break;
    case 'shell':air(t+.006,.061,4340,789,.207,.001,3.3);resonance(791,.085,.062);break;
    case 'stone':layer('lowpass',t+.014,.113,2451,305,.192,.001);resonance(346,.123,.071);break;
    case 'bark':layer('triangle',t+.008,.078,431,179,.071,.002);air(t+.021,.083,2520,590,.162,.003,2);break;
    case 'brine':air(t+.008,.157,3300,642,.183,.013);tone(t+.043,.091,271,651,.042,.004);break;
    case 'cinder':air(t+.012,.196,3761,1130,.154,.045);air(t+.051,.043,3780,531,.135,.001);break;
    case 'spirit':tone(t+.009,.274,674,1450,.057,.019);air(t+.018,.246,2370,519,.127,.062);break;
    default:layer('lowpass',t+.005,.101,1210,104,.211*scale,.002);
  }
}
