const key=code=>'key:'+code;
const button=index=>'button:'+index;
const axis=(index,direction)=>'axis:'+index+':'+direction;

export const CONTROL_GROUPS=[
  { name:'Movement', actions:[
    ['up','Move up',[key('KeyW'),key('ArrowUp')],[axis(1,-1)]],
    ['down','Move down',[key('KeyS'),key('ArrowDown')],[axis(1,1)]],
    ['left','Move left',[key('KeyA'),key('ArrowLeft')],[axis(0,-1)]],
    ['right','Move right',[key('KeyD'),key('ArrowRight')],[axis(0,1)]],
  ] },
  { name:'Aiming', actions:[
    ['aimUp','Aim up',[],[axis(3,-1)]],
    ['aimDown','Aim down',[],[axis(3,1)]],
    ['aimLeft','Aim left',[],[axis(2,-1)]],
    ['aimRight','Aim right',[],[axis(2,1)]],
  ] },
  { name:'Combat and interaction', actions:[
    ['attack','Attack',['mouse:0'],[button(7)]],
    ['autoAttack','Toggle hold-to-repeat attack',[key('KeyV')],[]],
    ['charge','Charge attack (hold / release)',['mouse:2'],[button(6)]],
    ['skill','Class skill',[key('KeyQ')],[button(5)]],
    ['ultimate','Ultimate',[key('KeyR')],[button(4)]],
    ['roll','Dodge roll',[key('Space')],[button(1)]],
    ['interact','Interact, loot or revive',[key('KeyE')],[button(0)]],
    ['equipGround','Equip highlighted ground gear',[key('KeyF')],[button(2)]],
    ['salvageGround','Quick salvage ground gear',[key('KeyX'),'mouse:1'],[button(3)]],
    ['flask','Healing flask',[key('KeyT')],[button(12)]],
  ] },
  { name:'Inventory', actions:[
    ['equipItem','Equip / use / buy',[key('KeyF'),'mouse:2'],[button(2)]],
    ['salvageItem','Salvage gear',[key('KeyE')],[button(3)]],
    ['abilityGuide','Focus class abilities',[key('KeyG')],[button(7)]],
    ['switchShop','Shop / backpack',[key('KeyT')],[button(6)]],
  ] },
  { name:'Interface', actions:[
    ['gear','Inventory',[key('Tab')],[button(8)]],
    ['map','Expand / minimize map',[key('CapsLock')],[button(13)]],
    ['zoomIn','Camera zoom in',['wheel:-1'],[button(15)]],
    ['zoomOut','Camera zoom out',['wheel:1'],[button(14)]],
    ['menu','Controls menu',[key('Escape')],[button(9)]],
  ] },
];

export const CONTROL_ACTIONS=CONTROL_GROUPS.flatMap(group=>group.actions);
export const PACK_ACTIONS=CONTROL_GROUPS.find(g=>g.name==='Inventory').actions.map(a=>a[0]);
const inPack=a=>PACK_ACTIONS.includes(a);
export const MOVE_ACTIONS=['up','down','left','right'];
export const AIM_ACTIONS=['aimUp','aimDown','aimLeft','aimRight'];
const validAction=new Set(CONTROL_ACTIONS.map(([action])=>action));
const inputPattern={desktop:/^(key:[a-z0-9]{1,30}|mouse:\d{1,2}|wheel:(-1|1))$/i,pad:/^(button:\d{1,3}|axis:\d{1,3}:(-1|1))$/};

export function defaultControls(device){
  const offset=device==='pad'?3:2;
  return Object.fromEntries(CONTROL_ACTIONS.map(action=>[action[0],[action[offset][0]??null,action[offset][1]??null]]));
}

export const CONTROL_VERSION=4;
export function loadControls(saved){
  // Pre-v2 profiles: migrate only exact former default pairs. Deliberate
  // remaps, explicit empty slots, and alternate bindings are retained.
  if(saved&&(saved.controlVersion==null||Number(saved.controlVersion)<2)){
    const pad={...saved.pad};
    const eq=(action,pair)=>JSON.stringify(pad[action])===JSON.stringify(pair);
    // Older untouched defaults before the gear/flask swap.
    if(eq('flask',['button:3',null])&&eq('gear',['button:2',null])){
      pad.flask=['button:2',null];pad.gear=['button:3',null];
    }
    if(eq('autoAttack',['button:11',null])&&!Array.isArray(pad.salvageGround))pad.autoAttack=[null,null];
    const old={up:['axis:1:-1','button:12'],down:['axis:1:1','button:13'],
      left:['axis:0:-1','button:14'],right:['axis:0:1','button:15'],
      flask:['button:2',null],gear:['button:3',null],map:['button:8',null],salvageGround:['button:11',null]};
    for(const [action,pair] of Object.entries(old))if(eq(action,pair))delete pad[action];
    saved={...saved,pad};
  }
  // v4 adopts the chosen KBM layout only for exact, untouched legacy pairs.
  // Preserve explicit empty/alternate/custom pairs, including conflicting
  // assignments. If a custom action occupies a proposed default, retain the
  // old valid pair instead of unbinding that action. Resolve each context
  // independently (inventory intentionally shares keys with combat).
  if(saved&&Number(saved.controlVersion??0)<4){
    const desktop={...saved.desktop},defaults=defaultControls('desktop');
    const old={charge:['mouse:2',key('KeyC')],equipGround:[key('KeyX'),null],
      salvageGround:[key('KeyZ'),'mouse:1'],flask:[key('KeyF'),null],
      equipItem:[key('KeyE'),'mouse:2'],salvageItem:[key('KeyF'),null],
      gear:[key('KeyI'),null],map:[key(Number(saved.controlVersion??0)<3?'KeyM':'Tab'),null]};
    const candidates=new Set(Object.keys(old).filter(action=>JSON.stringify(desktop[action])===JSON.stringify(old[action])));
    if(!saved.groundMouseVersion&&JSON.stringify(desktop.salvageGround)===JSON.stringify([key('KeyZ'),null]))candidates.add('salvageGround');
    // A retained old pair may itself block another migration. Iterate to
    // stability before dropping old defaults, never changing a custom pair.
    let changed;
    do{
      changed=false;
      for(const action of [...candidates]){
        const reserved=Object.entries(desktop).some(([other,pair])=>other!==action&&!candidates.has(other)&&inPack(other)===inPack(action)&&Array.isArray(pair)&&defaults[action].some(token=>token&&pair.includes(token)));
        if(reserved){candidates.delete(action);changed=true;}
      }
    }while(changed);
    for(const action of candidates)delete desktop[action];
    saved={...saved,desktop};
  }
  const bindings={};
  for(const device of ['desktop','pad']){
    const defaults=defaultControls(device);
    const seen=new Set(),inventory=new Set();
    bindings[device]=defaults;
    // Existing custom bindings take priority over newly introduced defaults.
    const ordered=[...CONTROL_ACTIONS].sort((a,b)=>Number(!Array.isArray(saved?.[device]?.[a[0]]))-Number(!Array.isArray(saved?.[device]?.[b[0]])));
    for(const [action] of ordered){
      const assigned=inPack(action)?inventory:seen;
      const pair=saved?.[device]?.[action];
      const values=Array.isArray(pair)?pair:defaults[action];
      defaults[action]=[0,1].map(slot=>{
        const token=values[slot];
        if(typeof token!=='string'||!inputPattern[device].test(token)||assigned.has(token))return null;
        assigned.add(token);
        return token;
      });
    }
  }
  // Add middle-click to the old default pair only. Keep remaps and unbound slots.
  const desktop=bindings.desktop;
  if(!saved?.groundMouseVersion&&saved?.desktop?.salvageGround?.[0]==='key:KeyZ'&&
     desktop.salvageGround[0]==='key:KeyZ'&&!desktop.salvageGround[1]&&
     !Object.values(desktop).some(pair=>pair.includes('mouse:1')))desktop.salvageGround[1]='mouse:1';
  return bindings;
}

export function assignControl(bindings,device,action,slot,token){
  if(!Object.hasOwn(inputPattern,device)||!validAction.has(action)||(slot!==0&&slot!==1))return null;
  if(token!==null&&(typeof token!=='string'||!inputPattern[device].test(token)))return null;
  const controls=bindings[device];
  const displaced=token===null?undefined:Object.entries(controls).find(([a,pair])=>inPack(a)===inPack(action)&&pair.includes(token));
  if(displaced){
    const [previousAction,pair]=displaced;
    pair[pair.indexOf(token)]=controls[action][slot];
  }
  controls[action][slot]=token;
  return displaced?.[0]??null;
}

export function eventKey(event){
  if(event.code&&event.code!=='Unidentified')return key(event.code);
  if(/^[a-z]$/i.test(event.key))return key('Key'+event.key.toUpperCase());
  if(/^\d$/.test(event.key))return key('Digit'+event.key);
  return key(event.key===' '?'Space':event.key);
}

// A matching release is required. Releasing a key after closing a menu,
// losing focus or disconnecting a controller cannot accidentally cast.
export function createCasts(){
  const held=new Map();
  return {
    get preview(){return [...held.values()].at(-1)??null;},
    begin(action,source,onPress){
      if(onPress)return action;
      held.set(source,action);
      return null;
    },
    release(source){
      const action=held.get(source);
      held.delete(source);
      return action??null;
    },
    cancel(source){if(source==null)held.clear();else held.delete(source);}
  };
}

const controllerButtons=['A / Cross','B / Circle','X / Square','Y / Triangle','LB / L1','RB / R1','LT / L2','RT / R2','View / Share','Menu / Options','Left stick click','Right stick click','D-pad up','D-pad down','D-pad left','D-pad right','Home'];
const padShort=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','D↑','D↓','D←','D→','Home'];
const mouseLabels=['Left mouse','Middle mouse','Right mouse','Mouse back','Mouse forward'];
const mouseShort=['LMB','MMB','RMB','M4','M5'];
const arrowLabels={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→'};
const specialLabels={Escape:'Esc',Space:'Space',Backquote:'`',Minus:'−',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/'};

export function padFamily(id=''){
  if(/dualsense|dualshock|playstation|sony|054c|wireless controller.*(?:0ce6|09cc|05c4|0df2)/i.test(id))return 'ps';
  if(/xbox|xinput|045e|microsoft/i.test(id))return 'xbox';
  return 'generic';
}
const psShort=['✕','○','□','△','L1','R1','L2','R2','Share','Options','L3','R3','D↑','D↓','D←','D→','PS','Touchpad'];
const psLong=['✕ Cross','○ Circle','□ Square','△ Triangle','L1','R1','L2','R2','Share','Options',...controllerButtons.slice(10,16),'PS','Touchpad'];
const xboxLong=[...padShort.slice(0,10),...controllerButtons.slice(10,16),'Xbox'];
export function controlLabel(token,short=false,family='generic'){
  if(!token)return short?'—':'Unbound';
  const [kind,value,direction]=token.split(':');
  if(kind==='key')return specialLabels[value]??arrowLabels[value]??value.replace(/^(Key|Digit)/,'').replace(/(Left|Right)$/,' $1');
  if(kind==='mouse')return (short?mouseShort:mouseLabels)[Number(value)]??'Mouse '+(Number(value)+1);
  if(kind==='wheel')return (short?'Wheel ':'Mouse wheel ')+(value==='1'?'↓':'↑');
  if(kind==='button'){
    const names=family==='ps'?(short?psShort:psLong):short?padShort:family==='xbox'?xboxLong:controllerButtons;
    return names[Number(value)]??'Button '+(Number(value)+1);
  }
  const index=Number(value);
  const name=index<=3?(index<2?'Left stick':'Right stick'):'Axis '+(index+1);
  const horizontal=index%2===0;
  const arrow=horizontal?(direction==='1'?'→':'←'):(direction==='1'?'↓':'↑');
  return (short&&index<4?(index<2?'L':'R'):name+' ')+arrow;
}

export function screenVector(values,actions=MOVE_ACTIONS){
  const [up,down,left,right]=actions;
  const x=(values[right]??0)-(values[left]??0),y=(values[down]??0)-(values[up]??0);
  const length=Math.max(1,Math.hypot(x,y));
  return {x:x/length,y:y/length};
}

// A repeat requires the attack control to remain held. Use the normal attack cooldown.
export function autoAttackReady({enabled,blocked,focused,held,charging,rolling,down,casting,otherAction,time,cooldown,now,last}){
  return enabled&&!blocked&&focused&&held&&!charging&&!rolling&&!down&&!casting&&!otherAction&&cooldown<=time&&now-last>=120;
}

export function desktopValues(bindings,pressed){
  return Object.fromEntries(CONTROL_ACTIONS.map(([action])=>[action,Number(bindings[action].some(token=>pressed.has(token)))]));
}

function padValue(pad,token,deadzone,radial=false){
  if(!token)return 0;
  const [kind,index,sign]=token.split(':');
  if(kind==='button'){
    const input=pad.buttons[Number(index)];
    return input?.pressed?1:Math.max(0,((input?.value??0)-deadzone)/(1-deadzone));
  }
  const axis=Number(index),raw=pad.axes[axis]??0;
  if(radial&&axis>=0&&axis<4){
    const base=axis-axis%2,length=Math.hypot(pad.axes[base]??0,pad.axes[base+1]??0);
    if(length<=deadzone)return 0;
    return Math.max(0,raw*Number(sign)*(Math.min(1,length)-deadzone)/((1-deadzone)*length));
  }
  return Math.max(0,(raw*Number(sign)-deadzone)/(1-deadzone));
}

export function padValues(bindings,pad,deadzone=.23){
  if(!pad)return {};
  return Object.fromEntries(CONTROL_ACTIONS.map(([action])=>[action,Math.max(...bindings[action].map(token=>padValue(pad,token,deadzone,MOVE_ACTIONS.includes(action))))]));
}

export function capturePadTokens(pad){
  const active=new Set();
  if(!pad)return active;
  pad.buttons.forEach((input,index)=>{if(input.pressed||input.value>.65)active.add(button(index));});
  pad.axes.forEach((value,index)=>{if(Math.abs(value)>.68)active.add(axis(index,Math.sign(value)));});
  return active;
}
