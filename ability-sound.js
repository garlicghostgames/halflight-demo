// Combat gestures in simulation seconds. Casts, projectiles and pulse events
// use the same contact clock and voice pool as their regular weapon sounds.
// Give the defining attack priority over reflections and debris in a busy mix.
// The body of each impact is a pair of complementary sweeps. The last
// column controls the balance of airy texture and pitched resonance.
//              weight (Hz)   noise cutoff (Hz)   texture
const impactBody={warden:      [186, 53,      2470,145,          .91],
ranger:      [254, 73,      3310,362,          .70],
hexer:       [118, 37,      2010, 85,         1.15],
shade:       [220, 56,      3760,280,          .83],
keeper:      [133, 74,       955,235,          .62]};

const drift=amount=>1+(Math.random()-.5)*amount*2;

export function playSpell(role,ult,event,t,{tone,air,layer,ring}){
  const body=impactBody[role];
  if(!Array.isArray(body))return false;
  const [root,bottom,edge,damping,texture]=body;
  const pulse=event.pulse??0;
  // A slightly different initial tension on each cast changes the grain,
  // but all contact times and pulse spacing remain authoritative.
  const tension=drift(.078);
  const thump=(at,power=1,len=.23)=>{
    tone(at,len,root*tension,bottom,.145*power,.003);
    layer('lowpass',at,len*.88,edge*tension,damping,.237*power*texture,.004);
  };
  const boom=(at,strength,decay)=>{
    thump(at,strength,decay);
    layer('triangle',at+.006,decay*.45,root*1.91,bottom*1.73,.057*strength,.009);
  };
  const crack=(at,hz=6450,level=.24)=>air(at,.085*drift(.16),hz*drift(.092),damping*2.1,level,.002,1.28);
  const sparks=(at,count,spacing)=>{
    for(let i=0;i<count;i++)crack(at+spacing*i,5320-381*i,.155*drift(.19));
  };
  const shards=(at,count)=>{
    for(let i=0;i<count;i++){
      const hz=(1670+i*313)*drift(.071);
      tone(at+.049*i,.217*drift(.15),hz,hz*.958,.032,.002);
    }
  };
  const rush=(at,duration,from,to)=>air(at,duration,from*tension,to,.218,duration*.39,1.84);
  const snap=(at,hz)=>layer('triangle',at,.109,hz*tension,bottom*1.67,.081,.002);
  // Tight, narrow resonances slide against the broad impacts. Metal and bow
  // string use different inharmonic tails without stacking another full bell.
  const scrape=(at,len,from,to)=>air(at,len,from*tension,to,.188,.023,4.6);
  const twang=(at,hz,len)=>layer('triangle',at,len,hz*tension,hz*.74,.041,.003);
  switch(role){
    case 'warden':
      boom(t,ult?1.18:.97,ult?.53:.31);
      ring(t+.004,ult?264:383,ult?1.01:.41,.078);
      scrape(t+.012,.177,ult?547:832,ult?1820:3490);
      tone(t+.023,ult?.86:.31,ult?706:1017,ult?689:946,.027,.016);
      if(ult){
        // Sunwall locks into place on the second flash.
        ring(t+.24,532,.93,.063);thump(t+.24,.8,.43);
        air(t,.87,410,4420,.157,.31);
      }else{crack(t,4140);air(t+.041,.23,2160,131,.21);}
      break;
    case 'ranger':
      if(ult){
        boom(t,.98,.46);snap(t,1540);crack(t);
        twang(t+.011,397,.327);scrape(t+.049,.284,1140,4690);
        if(t>.015){tone(0,t,153,1190,.072,t*.8);air(0,t,530,4330,.17,t*.71);}
        air(t,.44,6780,310,.29,.008,1.42);
        ring(t+.034,1068,.75,.051);
        tone(t+.043,.48,1780,98,.041,.013);
      }else{
        snap(t,1060);twang(t+.009,627,.23);rush(t,.4,880,5730);
        thump(.57,.81,.24);
        for(let i=0;i<7;i++){
          const land=.57+i*.027;
          if(i%2)crack(land,4570-i*319,.117);else snap(land,741+i*69);
        }
        air(.437,.37,5270,630,.25,.14);
      }
      break;
    case 'hexer':
      boom(t,ult?1.32:1,ult?.76:.41);crack(t);
      air(t+.018,ult?.43:.26,328,2470,.239,.089,2.13);
      if(ult){
        thump(t+.24,1.06,.48);
        layer('lowpass',t+.185,.87,2740,185,.32,.068);
        layer('sawtooth',t+.22,.56,96,37,.037,.077);
      }
      air(t,.44,2960,272,.28,.046);sparks(t+.047,ult?6:3,.051);
      break;
    case 'shade':
      if(ult){
        // First and last cuts frame a rapidly accelerating flurry.
        thump(t,.71,.21);ring(t+.315,1174,.52,.044);
        boom(t+.315,1.02,.39);
        for(let i=0;i<6;i++){
          const cut=t+.063*i;
          if(i%2)scrape(cut,.112,632+i*94,3820+i*246);
          else crack(cut,6230-i*477);
        }
        air(t,.37,356,3520,.18,.167);
      }else{
        rush(0,.145,4460,120);snap(t,1870);
        scrape(t+.008,.152,420,5210);tone(t+.062,.223,2190,133,.038);
        crack(t+.023,4920);ring(t+.035,1392,.29,.039);
        tone(t,.216,343,59,.12,.008);
      }
      break;
    case 'keeper':
      thump(t,ult?1.13:.72,ult?.48:.3);
      ring(t,ult?219:511,ult?1.43:.71,.079);
      // Warm, beating partials behind the sharp struck bell.
      tone(t+.009,ult?1.12:.543,ult?222.4:516,ult?218:508,.044,.042);
      air(t+.024,ult?.68:.36,964,258,.144,.13,2.54);
      if(ult){
        ring(t+.24,661,1.24,.06);ring(t+.247,665,.94,.036);
        tone(t+.24,.82,78,169,.087,.29);
        air(t,1.03,420,4980,.155,.34);
      }else{tone(t+.014,.55,221,707,.049,.14);ring(t+.081,1028,.48,.036);}
      break;
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    default:return false;
  }
  return true;
}

// A weapon keeps its own release sound. These are the additional gestures of
// the charged action, e.g. the second bolt and staggered needles.
export function chargedAccent(role,event,t,{tone,air,ring,layer,thump}){
  switch(role){
    case 'warden':ring(t+.024,237,.477,.057);air(t+.083,.22,2290,110,.19);break;
    case 'ranger':tone(t+.026,.31,1970,127,.057);air(t+.042,.23,4360,216,.208);break;
    case 'hexer':layer('lowpass',t,.414,5120,109,.29);air(t+.061,.29,1190,3660,.145,.08);break;
    case 'shade':air(t+.099,.128,1650,5290,.193,.059);ring(t+.162,1054,.201,.037);break;
    case 'keeper':tone(t,.414,122,298,.081,.11);ring(t+.085,734,.47,.041);break;
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
  }
}

export function newRoll(role,{tone,air,layer,ring,thump}){
  switch(role){
    
    
    
    
    
    
    
    
    
    
  }
}
