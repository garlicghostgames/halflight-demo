import {angle,distance,deltaAngle} from './world.js?build=portfolio-demo-moonlit-133';

// One weapon cooldown is shared with relics, so swapping weapons can't
// bypass recovery. Only enemies the attack can reach can consume it.
const defaultScale={reach:1,area:1,impact:1,rejuvenation:1};
export function useSignature(run,p,weapon,damage,range,cooldown,engine,u=defaultScale){
  const {clearReach,move,enemyDamage,restrain,restore,effect,projectile,living}=engine;
  const now=run.time, direction=p.facing, color=weapon.accent;
  const visible=(a,b,d=distance(a,b))=>clearReach(run,a,angle(a,b),d)>=d;
  const inZone=e=>e.zone===p.zone&&e.hp>0&&!(e.summonUntil>now||e.transitionUntil>now);
  const point=({x,y})=>({x,y});
  // Reject cheap distance and angle misses before any terrain raycasts.
  function select(origin,r,cone=Math.PI,limit=8,lineWidth=0){
    const candidates=[];
    for(const e of run.enemies){
      if(!inZone(e))continue;
      const d=distance(origin,e);
      if(d>r)continue;
      const a=Math.abs(deltaAngle(direction,angle(origin,e)));
      if(a>cone||lineWidth&&Math.sin(a)*d>lineWidth)continue;
      candidates.push({e,d});
    }
    candidates.sort((a,b)=>a.d-b.d);
    const result=[];
    for(const {e,d} of candidates){
      if(visible(origin,e,d))result.push(e);
      if(result.length===limit)break;
    }
    return result;
  }
  const hit=(e,ratio,slow=0)=>enemyDamage(run,e,Math.round(damage*ratio),p,slow,null,{damageAction:"signature",damageWeapon:weapon.id});
  const echo=(target,delay,ratio)=>run.echoes.push({at:now+delay,owner:p,target,damage:Math.round(damage*ratio),damageAction:"signature",damageWeapon:weapon.id});
  // Resolve small pushes using ordinary collision and room constraints.
  function displace(e,origin,length){
    if(e.kind==='boss'||e.guardian||e.hp<=0||!length)return;
    if(length>0)length*=u.impact; // A pull is already capped at its destination.
    const a=angle(origin,e),steps=Math.ceil(Math.abs(length)/.18);
    for(let n=0;n<steps;n++)move(run,e,Math.cos(a)*length/steps,Math.sin(a)*length/steps);
  }
  let r=range*u.reach,targets=[];
  function area(radius,cone=Math.PI,limit=8,width=0){
    r=radius==null?range*u.reach:radius*u.area;
    targets=select(p,r,cone,limit,width*u.area);
    return targets.length>0;
  }
  function cluster(radius){
    const primary=select(p,range*u.reach,.62,1)[0];
    if(!primary)return false;
    r=radius*u.area;
    targets=[primary,...select(primary,r).filter(e=>e!==primary).slice(0,7)];
    return true;
  }
  function mend(count,hp){
    const allies=living(run,p.zone).filter(q=>q.hp<q.maxHp&&distance(p,q)<=7*u.area&&visible(p,q))
      .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp).slice(0,count);
    for(const q of allies)restore(run,q,hp,color,null,p);
    targets.push(...allies);
  }
  switch(weapon.id){
    case 'moon-edge':
      if(!area(4.2,1.34))return;
      for(const e of targets){hit(e,.54);echo(e,.34,.58);}
      break;
    case 'ironroot-axe':
      if(!area(4.4,1))return;
      for(const e of targets){restrain(run,e,1.5);hit(e,.84);}
      break;
    case 'frostbough':
      if(!area(null,.85,3))return;
      restrain(run,targets[0],1.1,true);
      for(const e of targets)hit(e,.87,1.7);
      break;
    case 'briar-sting':
      if(!cluster(2.35))return;
      for(const e of targets){restrain(run,e,1.6);hit(e,.77);}
      break;
    case 'moon-orb':
      if(!cluster(3.1))return;
      for(const e of targets){
        displace(e,targets[0],-Math.min(2.2,Math.max(0,distance(e,targets[0])-.52)));
        hit(e,.74,.85);
      }
      break;
    case 'cinder-crystal':
      if(!cluster(2.3))return;
      for(const e of targets){hit(e,.42);echo(e,.28,.38);echo(e,.56,.38);}
      break;
    case 'wraith-needles':
      if(!area(5.1,1.24,1))return;
      for(let n=1;n<=4;n++)echo(targets[0],n*.1,.49);
      break;
    case 'crescent-reapers':
      if(!area(3.6))return;
      for(const e of targets)hit(e,e.hp<e.maxHp*.35?2.04:.68);
      break;
    case 'sanctum-maul':
      if(!area(3.8))return;
      for(const e of targets){hit(e,.8,1.25);displace(e,p,1.9);}
      break;
    case 'star-chime':
      if(!area(5,.94,1))return;
      hit(targets[0],1.08,.9);
      mend(1,22);
      break;
    case 'twin-crags':
      if(!area(4,1.12,2))return;
      if(targets.length===1)targets.push(targets[0]);
      hit(targets[0],.86);
      echo(targets[1],.22,.86);
      break;
    case 'rust-howler':
      if(!area(4.1))return;
      // An expired class rage cap must not cancel a fresh howl on a kill.
      if(!(p.statuses.rage>now))delete p.statuses.rageLimit;
      p.statuses.rage=Math.max(p.statuses.rage??0,now+1.4);
      for(const e of targets)hit(e,.61,.7);
      break;
    case 'hoarfrost':{
      if(!area(null,.56,1))return;
      const e=targets[0],chilled=e.slow>now||e.frozen>now;
      restrain(run,e,1.4,true);
      hit(e,chilled?2.1:1.06);
      break;
    }
    case 'ice-spindle':
      if(!area(4.75))return;
      for(const e of targets)hit(e,e.frozen>now?1.86:.93,1.7);
      break;
    case 'rook':
      if(!area(null,Math.PI/2,8,.78))return;
      for(const e of targets){hit(e,1.03);displace(e,p,2.4);}
      break;
    case 'kestrel':{
      if(!area(null,.56,1))return;
      const e=targets[0];
      for(let i=0;i<3;i++)projectile(run,p,angle(p,e),range,35,Math.round(damage*.54),{
        attack:'arbalist:signature',weaponId:weapon.id,r:.29,color,seeking:e.id,launch:now+.12+i*.1
      });
      break;
    }
    case 'widows-hook':{
      if(!area(6.5,.85))return;
      const e=targets.at(-1);
      targets=[point(e)];
      displace(e,p,-Math.max(0,distance(p,e)-1.08));
      hit(e,1.22,2);
      break;
    }
    case 'soul-rake':{
      if(!area(4.15,1.86))return;
      for(const e of targets)hit(e,.74);
      const s=p.statuses;
      s.soulShield=Math.max(s.soulShieldUntil>now?s.soulShield:0,Math.round(Math.min(24,targets.length*6)*u.rejuvenation));
      s.soulShieldUntil=Math.max(s.soulShieldUntil??0,now+4);
      break;
    }
    case 'rosebrier':
      if(!area(null,Math.PI/2,8,.85))return;
      targets.forEach((e,i)=>hit(e,.75+i*.14));
      break;
    case 'willow-wand':
      if(!area(null,.67,1))return;
      hit(targets[0],1.04);
      mend(3,12);
      break;
    case 'lotus-gunslinger':
      if(!area(null,Math.PI/2,5,.72))return;
      for(const e of targets)hit(e,.92);
      mend(1,14);
      break;
    case 'wraith-gunslinger':
      if(!area(null,.59,3))return;
      for(const e of targets){hit(e,.78);echo(e,.13,.82);}
      break;
    case 'phoenix-gunslinger':{
      if(!cluster(3.4))return;
      const blastCenter=point(targets[0]);
      for(const e of targets){
        hit(e,1.16);
        displace(e,e===targets[0]?p:blastCenter,1.25);
        echo(e,.26,.64);
      }
      break;
    }
    case 'lotus-prism':
      if(!cluster(2.55))return;
      for(const e of targets){restrain(run,e,1.4,true);hit(e,.86);}
      break;
    case 'wraith-prism':
      if(!area(null,.74,6))return;
      for(const e of targets){hit(e,.54);echo(e,.32,.35);echo(e,.64,.35);}
      break;
    case 'phoenix-prism':
      if(!cluster(3.25))return;
      targets.forEach((e,i)=>hit(e,1.32+i*.21));
      break;
    case 'lotus-spellbow':
      if(!area(null,Math.PI/2,8,.88))return;
      for(const e of targets){restrain(run,e,1.3);hit(e,.94);}
      break;
    case 'wraith-spellbow':
      if(!area(null,.55,1))return;
      hit(targets[0],1.22);
      echo(targets[0],.42,1.16);
      break;
    case 'phoenix-spellbow':
      if(!cluster(3.75))return;
      for(const e of targets){hit(e,.64);echo(e,.28,.65);echo(e,.56,.71);}
      break;
    case 'lotus-astral':
      if(!area(4.8))return;
      for(const e of targets){hit(e,.72);displace(e,p,1.45);}
      mend(2,10);
      break;
    case 'wraith-astral':
      if(!area(null,Math.PI/2,8,1.08))return;
      for(const e of targets){hit(e,.69);echo(e,.19,.72);}
      break;
    case 'phoenix-astral':
      if(!cluster(3.8))return;
      for(const e of targets){
        displace(e,targets[0],-Math.max(0,distance(e,targets[0])-.62));
        hit(e,.85,.8);
        echo(e,.46,1.08);
      }
      break;
    case 'lotus-tempest':
      if(!area(4.55))return;
      for(const e of targets){restrain(run,e,1.2);hit(e,.81);}
      break;
    case 'wraith-tempest':
      if(!area(4.25,1.14))return;
      for(const e of targets){hit(e,.57);echo(e,.12,.39);echo(e,.24,.42);}
      break;
    case 'phoenix-tempest':
      if(!area(5.5))return;
      for(const e of targets){
        displace(e,p,-Math.min(2.6,Math.max(0,distance(e,p)-1.1)));
        hit(e,.7,1.25);
        echo(e,.17,.63);
        echo(e,.34,.71);
      }
      break;
    case 'lotus-bard':
      if(!area(7.5,1.23))return;
      for(const e of targets)hit(e,.67,1.7);
      mend(4,12);
      break;
    case 'wraith-bard':
      if(!area(9.4,1.04))return;
      for(const e of targets){hit(e,.7);displace(e,p,1.8);echo(e,.42,.58);}
      break;
    case 'phoenix-bard':
      if(!area(6.7,Math.PI,10))return;
      for(const e of targets){hit(e,.45);echo(e,.21,.56);echo(e,.42,.66);}
      mend(6,10);
      break;
    case 'lotus-alchemist':
      if(!cluster(2.2))return;
      for(const e of targets)hit(e,.86);
      mend(2,16);
      break;
    case 'wraith-alchemist':
      if(!cluster(2.9))return;
      for(const e of targets){hit(e,.29);for(let i=1;i<=3;i++)echo(e,.38*i,.4);}
      break;
    case 'phoenix-alchemist':
      if(!cluster(3.45))return;
      for(const e of targets){
        restrain(run,e,1.6);
        hit(e,.55);
        echo(e,.53,.65);
        echo(e,1.06,.72);
      }
      break;
    case 'lotus-chronist':
      if(!area(null,.83,4))return;
      for(const e of targets){restrain(run,e,1.8,true);hit(e,.75);}
      break;
    case 'wraith-chronist':
      if(!area(7.6,1.57))return;
      for(const e of targets){hit(e,.68);echo(e,.5,.68);}
      break;
    case 'phoenix-chronist':
      if(!area(7.9,Math.PI,10))return;
      for(const e of targets){hit(e,.53,2.5);for(let i=1;i<=3;i++)echo(e,.4*i,.48);}
      break;
    case 'lotus-tideborn':
      if(!area(6.2,Math.PI/2,6,1.04))return;
      for(const e of targets){hit(e,.84);displace(e,p,1.35);}
      mend(3,9);
      break;
    case 'wraith-tideborn':
      if(!area(6.8,1.18))return;
      for(const e of targets){
        displace(e,p,-Math.max(0,distance(e,p)-1.36));
        hit(e,.67,1.15);
        echo(e,.29,.71);
      }
      break;
    case 'phoenix-tideborn':
      if(!area(10,Math.PI/2,10,1.72))return;
      for(const e of targets){hit(e,1.86,1.5);displace(e,p,2.85);}
      break;
    case 'lotus-puppet':
      if(!cluster(3.15))return;
      for(const e of targets){
        displace(e,targets[0],-Math.max(0,distance(e,targets[0])-.48));
        restrain(run,e,1);
        hit(e,.81);
      }
      break;
    case 'wraith-puppet':
      if(!area(null,.72,1))return;
      hit(targets[0],.6);
      for(let i=1;i<=3;i++)echo(targets[0],.14*i,.51);
      break;
    case 'phoenix-puppet':
      if(!area(null,1.19,10))return;
      for(const e of targets){restrain(run,e,1.7);hit(e,.86);echo(e,1.32,.98);}
      break;
    default:return;
  }
  p.cooldown.relic=now+(weapon.signature??weapon.relic).cooldown*cooldown;
  effect(run,p.zone,weapon.relic?'relic':'signature',p.x,p.y,{weaponId:weapon.id,classId:p.classId,color,direction,r,targets:targets.map(point)});
}
