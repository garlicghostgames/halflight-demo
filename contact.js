// One release clock for hero pose, attack effects, damage feedback and sound.
export function contactTime(role,action){
  if(action==='attack')return role==='shade'?.075:.12;
  if(action==='chargedRelease')return .09;
  if(action==='skill')return .12;
  if(action==='ultimate')return role==='ranger'?.42:.23;
}
