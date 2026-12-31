// Independent damage dimensions. A physical arrow may carry a nature element;
// a magical bolt is ranged rather than a third damage school. No school alters
// the existing elemental proc table. Actual hit metadata is chosen on the host.
const P='Physical', M='Magical', H='Hybrid', C='Melee', R='Ranged';
const make=(school,delivery,form,forms)=>Object.freeze({school,delivery,form,...(forms?.length>1?{forms:Object.freeze([...new Set(forms)])}:{})});
const melee=make(P,C,'Contact'), shot=make(P,R,'Projectile'), spell=make(M,R,'Projectile'), field=make(M,R,'Area'), closeField=make(M,C,'Area'), support=make(null,null,'Support');
const roles=Object.freeze({
 warden:[melee,make(P,C,'Area'),make(P,C,'Area'),make(H,C,'Area'),support],
 ranger:[shot,shot,make(P,R,'Area'),make(M,R,'Projectile'),shot],
 hexer:[spell,spell,field,field,closeField],
 shade:[melee,make(P,C,'Area'),make(P,C,'Contact'),make(P,C,'Area'),melee],
 keeper:[melee,make(P,C,'Area'),support,field,support],
 berserker:[melee,make(P,C,'Area'),make(P,C,'Area'),make(P,C,'Area'),make(P,C,'Area')],
 frostweaver:[spell,spell,field,field,support],
 arbalist:[shot,shot,shot,shot,shot],
 reaper:[melee,make(P,C,'Area'),make(H,C,'Area'),field,closeField],
 druid:[spell,spell,support,field,support],
 gunslinger:[shot,shot,make(P,R,'Area'),make(P,R,'Area'),shot],
 prism:[spell,spell,field,field,spell],
 spellbow:[make(H,R,'Projectile'),make(H,R,'Projectile'),field,field,support],
 astral:[spell,spell,field,field,field],
 tempest:[make(P,C,'Contact'),make(H,C,'Area'),make(M,C,'Area'),closeField,make(M,C,'Contact')],
 bard:[spell,spell,field,closeField,support],
 alchemist:[spell,spell,make(M,R,'Damage over time'),make(M,R,'Damage over time'),support],
 chronist:[spell,spell,field,closeField,support],
 tideborn:[melee,make(P,C,'Area'),field,field,closeField],
 puppet:[shot,shot,make(P,R,'Summon'),make(P,R,'Summon'),support]
});
const classAliases=Object.freeze({basic:'attack',chargedRelease:'charge',dodgeAbility:'roll',hazard:'skill',barbs:'skill',shard:'ultimate',echo:'skill'});
const slot={attack:0,charge:1,skill:2,ultimate:3,roll:4};
const cardProfiles=Object.freeze({
 'iron-halo':make(P,C,'Orbit'),retribution:closeField,
 'spectral-quiver':spell,starfall:field,'pinning-shot':shot,'ember-trail':make(M,C,'Trap'),
 'infernal-core':closeField,'doom-curse':make(M,R,'Chain'),nightblade:spell,'umbral-ambush':make(H,C,'Contact'),
 'dawn-lantern':make(M,R,'Beam'),'radiant-pulse':closeField,
 'ruinous-echo':make(P,C,'Area'),bloodfire:make(M,R,'Contact'),warpath:closeField,
 'glacial-orbit':make(M,C,'Orbit'),'winters-grasp':field,avalanche:spell,
 'spectral-turret':make(P,R,'Summon'),'thunder-trap':make(M,R,'Trap'),chainstorm:make(M,R,'Chain'),
 'grave-bloom':field,'soul-rend':spell,'thorn-garden':make(M,R,'Trap'),'spirit-wolf':make(M,C,'Summon'),
 'living-vines':make(M,R,'Contact'),'gravity-well':make(M,R,'Area'),'mirror-guard':make(M,R,'Projectile'),
 'seismic-rupture':make(P,C,'Area'),'echo-fuse':make(M,C,'Trap'),judgment:make(M,R,'Beam'),
 'phantom-arsenal':make(P,C,'Summon'),riftstep:make(M,C,'Contact'),
 'thorn-quiver':make(P,R,'Contact'),wildfire:make(M,R,'Damage over time'),'phantom-echo':make(P,C,'Contact'),
 'black-powder':make(P,R,'Area'),runeweave:make(H,R,'Projectile'),'falling-steel':field,
 'time-fracture':field,undertow:field
});
const cardElements=Object.freeze({'iron-halo':'Earth',retribution:'Holy','spectral-quiver':'Arcane',starfall:'Arcane','pinning-shot':'Nature','ember-trail':'Fire','infernal-core':'Fire','doom-curse':'Shadow',nightblade:'Shadow','umbral-ambush':'Shadow','dawn-lantern':'Holy','radiant-pulse':'Holy','ruinous-echo':'Earth',bloodfire:'Blood',warpath:'Earth','glacial-orbit':'Ice','winters-grasp':'Ice',avalanche:'Ice','spectral-turret':'Physical affinity','thunder-trap':'Lightning',chainstorm:'Lightning','grave-bloom':'Shadow','soul-rend':'Shadow','thorn-garden':'Nature','spirit-wolf':'Arcane','living-vines':'Nature','gravity-well':'Arcane','mirror-guard':'Arcane','seismic-rupture':'Earth','echo-fuse':'Fire',judgment:'Holy','phantom-arsenal':'Physical affinity',riftstep:'Shadow','thorn-quiver':'Nature',wildfire:'Fire'});
const utilityCards=Object.freeze({bastion:['Projectile defense'],'shadow-double':['Melee decoy'],sanctuary:['All attack weakening'],'soul-wisp':['Resource'],'fortune-seeker':['Resource'],aegis:['All damage defense'],'sanctified-light':['Status cleanse'],'unending-rage':['Attack speed'],'soulbound':['Shield'],'primal-instinct':['Control','Heal'],'ice-lens':['Ice','Control'],'thunderheart':['Mobility'],overdrive:['Heal'],nightshade:['Poison','Slow'],'silver-thread':['Projectile','Pierce'],overclock:['Charge','Projectile']});
const targetCard=Object.freeze({vanguard:[C],deadeye:[R],affliction:['Damage over time'],velocity:['Projectile'],piercing:['Projectile'],multishot:['Projectile','Orbit'],ricochet:['Projectile','Bounce'],reach:[C,'Projectile'],expansion:['Area'],persistence:['Summon','Trap'],might:['All damage'],bulwark:['All damage'],rend:['Armor penetration'],ferocity:['Critical'],infusion:['Element / status'],'shattering-frost':['Frozen target']});
// Signature effects that are clearly distinct from the physical weapon that
// invokes them. Unlisted signatures inherit their actual weapon's basic school.
const relicProfiles=Object.freeze({
 'duskfall':field,'wildsong':spell,'astral-spire':make(M,R,'Chain'),nightbloom:closeField,daystar:closeField,
 cindermaw:closeField,winterglass:field,thunderlock:spell,'pale-harvest':closeField,elderheart:field,
 'moon-edge':make(H,R,'Projectile'),'ironroot-axe':make(M,R,'Area'),frostbough:spell,'briar-sting':field,
 'moon-orb':field,'cinder-crystal':field,'wraith-needles':make(M,R,'Projectile'),'crescent-reapers':make(P,C,'Area'),
 'sanctum-maul':make(P,C,'Area'),'star-chime':field,'twin-crags':field,'rust-howler':closeField,
 hoarfrost:field,'ice-spindle':closeField,rook:shot,kestrel:shot,'widows-hook':make(P,R,'Contact'),
 'soul-rake':make(H,C,'Area'),rosebrier:spell,'willow-wand':field
});
export const schoolShares=school=>school===H?[[P,.5],[M,.5]]:school===P||school===M?[[school,1]]:[];
export function classAttackProfile(classId,action='attack',weapon=null,beast=false){
  action=classAliases[action]??action;
  if(action==='aftershock'||action==='dodge-aftershock')return closeField;
  if(action==='classPassive'||action==='flask')return support;
  if(action==='set')return make(/^(wayfarer|ironbound|wolfjaw)-/.test(weapon?.id??weapon??'')?P:M,R,'Area');
  if(action==='relic'||action==='signature')return relicProfiles[weapon?.id??weapon]??roles[classId]?.[0]??melee;
  if(classId==='druid'&&beast){
    if(action==='attack')return melee;
    if(action==='charge')return make(P,C,'Area');
    if(action==='roll')return melee;
  }
  return roles[classId]?.[slot[action]??0]??melee;
}
export function playerDamageProfile(p,card,o={},t=Infinity){
  if(o.damageType?.school)return o.damageType;
  const action=o.damageAction??(o.hitSource??o.attack??'').split(':')[1]??(p?.poseAt===t?p.poseAction:null);
  const act=action||(p?.poseAt===t?p.poseAction:null)||'attack';
  const form=o.damageForm??(o.dot||o.lingering?'Damage over time':null);
  let d=cardProfiles[card]??classAttackProfile(p?.classId,act,o.weaponId??o.damageWeapon??p?.equipment?.weapon?.weaponId,p?.beast);
  if(o.transferred&&o.dot)return make(o.damageSchool??(o.element==='blood'?P:M),d.delivery??R,'Damage over time');
  if(form==='Projectile'){
    // A spectral strike, lightning punch or water wave is a separate ranged
    // source, not an extension of a melee contact for a Vanguard effect.
    const spectral=d.delivery===C&&(act==='attack'||act==='charge'||act==='chargedRelease');
    const school=o.damageSchool??(spectral?M:d.school??M);
    const primary=card==='spectral-turret'||card==='phantom-arsenal'||p?.classId==='puppet'&&['skill','ultimate'].includes(act)?'Summon':'Projectile';
    return make(school,R,primary,['Projectile',...(primary==='Summon'?['Summon']:[]),...(o.blast||o.basicSplash?['Area']:[])]);
  }
  if(form)return make(o.damageSchool??d.school??M,o.damageDelivery??d.delivery??R,form);
  return d.school?d:make(M,R,'Area');
}
const physicalKinds=new Set(['wolf','husk','bat','knight','brute','crab','drowned','skater','leviathan','coalhound','salamander','slag','blight-toad','bramble-stag','runebark-golem','hexmire-hound','surgewake-eel','wavebound-mariner','siltback-tortoise','kelpbound-diver','rimewake-wight','frostspine-urchin','anchor-wraith','emberback-boar','fume-mantis','basalt-ram','ironclad-forgeling','obsidian-stalker','glasswing-vulture']);
const physicalMoves=new Set(['shell-bash','antler-rush','thorn-rake','sigil-fist','mire-pounce','hex-jaws','surge-bite','brine-cleave','barbed-thrust','rime-scythe','needle-wheel','shard-bouquet','chain-drag','anchor-drop','coal-charge','searing-tusks','scissor-cut','crag-breaker','hammerfall','obsidian-rake','razor-pounce','glass-rain','razor-feathers']);
const magicalMoves=new Set(['split-pores','spore-breath','rune-quake','briar-fork','root-run','shimmer-veil','prism-fan','burial-cross','grave-call','crest-dive','undertow-cut','silt-ring','kelp-snare','icebreaker','black-pearls','pearl-of-woe','emberspray','coal-shot','venom-lash','bellows','sulfur-puff','fault-line','anvil-ring']);
const physicalHazards=new Set(['obsidian-shards','shifting-basalt','sucking-silt','anvil','coral']);
const magicalHazards=new Set(['foxglove-spores','grasping-roots','shattered-runestones','cursed-graves','riptide-surges','rime-vents','drowned-relics','cinderfall','sulfur-fumaroles','magma','brine','roots']);
export function hostileDamageProfile(e,o={}){
  if(o.damageType?.school)return o.damageType;
  const kind=e?.kind??o.enemyKind??o.hazardKind??'unknown',mode=o.attackMode??e?.cast?.mode;
  const style=o.hazardKind??o.style,form=o.damageForm??(o.dot?'Damage over time':o.hazard?'Area':'Contact');
  let school=physicalKinds.has(kind)?P:M,delivery=form==='Projectile'||form==='Area'?R:C;
  if(kind==='boss'){
    // Attack mechanism (not boss identity) distinguishes direct rush/hammer
    // from spell volleys and roots. The shared element rules remain intact.
    school=o.rush||form==='Contact'&&!o.floor||style==='anvil'||style==='coral'?P:M;
    delivery=o.rush||form==='Contact'&&!o.floor?C:R;
    if(style==='slam'&&(mode==='slam'||mode==='collapse'))school=H;
  }else if(e?.guardian){
    school=form==='Contact'?P:style==='slam'?H:M;
  }else if(style){
    if(physicalHazards.has(style))school=P;
    if(magicalHazards.has(style))school=M;
    if(form==='Area'&&physicalKinds.has(kind)&&!['magma','brine','roots'].includes(style))delivery=C;
  }else if(mode&&magicalMoves.has(mode)){
    school=M;
    if(form==='Contact')delivery=R;
  }else if(mode&&physicalMoves.has(mode)){school=P;}
  if(o.dot){school=o.element==='blood'||o.element==='physical'?P:M;delivery=R;}
  return make(o.damageSchool??school,o.damageDelivery??delivery,form);
}
export function typeLabel(d,{includeForm=true}={}){
  if(!d?.school)return '';
  return [d.school,d.delivery,includeForm?d.form:null].filter(Boolean).join(' / ');
}
export function classTypeLabel(id,action,weapon,beast=false){
  if(action==='roll')return '';
  if(id==='druid'&&action==='attack'&&!beast)return 'Magical / Ranged; Beast: Physical / Melee';
  if(id==='tempest'&&action==='attack')return 'Physical / Melee; lightning bolt: Magical / Ranged';
  if(id==='tideborn'&&action==='charge')return 'Physical / Melee; wave: Magical / Ranged';
  const profile=classAttackProfile(id,action,weapon,beast);
  return typeLabel(profile,{includeForm:false});
}
export function cardTypeLabels(cardId){
  const d=cardProfiles[cardId];
  if(d){const element=cardElements[cardId];return [d.school+' damage',d.delivery,d.form,...(element?[element]:[])];}
  if(utilityCards[cardId])return utilityCards[cardId];
  if(targetCard[cardId])return targetCard[cardId];
  if(cardId?.startsWith('imbue-'))return ['Weapon element conversion'];
  return [];
}
export function isMelee(d){return d?.delivery===C;}
export function isRanged(d){return d?.delivery===R;}
// One bounded percentage factor per hit. School and elemental shares are
// weighted, not multiplied for each piece. Delivery/form filters can be used
// independently. Existing universal damage/defense modifiers stay outside.
export function typedFactor(profile,shares,mods,reduce=false){
  if(!mods||!profile?.school)return 1;
  const units=schoolShares(profile.school),elements=shares?.length?shares:[{element:null,share:1}];
  const percent=(v)=>Number.isFinite(v)?Math.max(0,Math.min(100,v)):0;
  const school=units.reduce((n,[key,w])=>n+w*percent(mods.school?.[key]),0);
  const element=elements.reduce((n,x)=>n+(x.share??0)*percent(mods.element?.[x.element]),0);
  const bonus=school+element+percent(mods.delivery?.[profile.delivery])+Math.max(0,...(profile.forms??[profile.form]).map(form=>percent(mods.form?.[form])));
  return reduce?Math.max(.05,1-bonus/100):1+bonus/100;
}
