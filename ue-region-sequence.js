// Pose addressing is shared by the offline compiler, QA reel and expedition.
export const regions=[
  ['spore-husk','blight-toad','bramble-stag','vinebound-dryad','runebark-golem','glimmer-moth','gravebinder','hexmire-hound'],
  ['surgewake-eel','wavebound-mariner','siltback-tortoise','kelpbound-diver','rimewake-wight','frostspine-urchin','pearlbound-cultist','anchor-wraith'],
  ['emberback-boar','cinder-spitter','fume-mantis','sulfurbell','basalt-ram','ironclad-forgeling','obsidian-stalker','glasswing-vulture']
];
export const elemental=[
 ['#bcfd61','#b8e957','#abd059','#7ee7a3','#81d9ff','#a4aaff','#dd94ff','#c084ff'],
 ['#67ddff','#5ad5de','#a9ce94','#a6c675','#bac8ff','#77e5ff','#d19ffd','#be89fa'],
 ['#ff8f4f','#ffb652','#c8ef57','#f2ed73','#e29475','#ffac67','#ff5576','#ff816b']
];
export const sequence={idle:[0,6],walk:[6,8],windup:[14,6],strike:[20,4],recovery:[24,6],hurt:[30,3]};
export const poses=33;
const slot=(start,n,t)=>start+Math.min(n-1,Math.max(0,Math.floor(t*n)));
export function poseFrame(e,t,now){
 if(e.frozen>now||e.afflictions?.frozen>now)return 0;
 if(e.castUntil>now){
   const at=e.castStart??e.castUntil-.65;
   return slot(14,6,(now-at)/Math.max(.01,e.castUntil-at));
 }
 if(e.attackAt>=0&&now>=e.attackAt&&e.recoveryUntil>now){
   const duration=e.recoveryUntil-e.attackAt;
   const attack=Math.min(.23,duration*.51),age=now-e.attackAt;
   if(age<attack)return slot(20,4,age/attack);
   if(!(e.hurtUntil>now))return slot(24,6,(age-attack)/Math.max(.01,duration-attack));
 }
 if(e.hurtUntil>now)return slot(30,3,1-(e.hurtUntil-now)/.16);
 if(e.motion>.12||Math.abs(e.step||0)>.15){
  const phase=Number.isFinite(e.walkPhase)?e.walkPhase*(4/Math.PI):t*12+(Number(e.id)||0)*.63;
  return 6+(Math.floor(phase)&7);
 }
 return Math.floor(t*6.7+(Number(e.id)||0)*.611)%6;
}
