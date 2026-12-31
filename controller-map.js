import {controlLabel, CONTROL_ACTIONS, PACK_ACTIONS} from './input.js?build=portfolio-demo-moonlit-133';

export function drawBindings(root,bindings,family){
  const ps=family==='ps',short=i=>controlLabel('button:'+i,true,family);
  const axes=i=>[i,i+1].flatMap(n=>[-1,1].map(d=>'axis:'+n+':'+d)).join(' ');
  const stick=(x,y,i)=>'<g data-code="button:'+i+' '+axes((i-10)*2)+'" transform="translate('+x+' '+y+')"><circle r="31" fill="#080e1c" stroke="#555e72"/><circle r="23" fill="url(#cap)"/><circle r="18" stroke="#7d889c" fill="none"/><text y="5">'+short(i)+'</text></g>';
  const face=(i,x,y,color)=>'<g data-code="button:'+i+'" transform="translate('+x+' '+y+')"><circle r="15" fill="url(#cap)" stroke="'+color+'"/><text style="fill:'+color+';font-size:'+(ps?20:16)+'px" y="6">'+short(i)+'</text></g>';
  const key=(i,x,y,w)=>'<g data-code="button:'+i+'"><rect x="'+(x-w/2)+'" y="'+(y-11)+'" rx="8" width="'+w+'" height="22" fill="url(#cap)"/><text x="'+x+'" y="'+(y+5)+'">'+short(i)+'</text></g>';
  const dpad=(x,y)=>'<g transform="translate('+x+' '+y+')">'+[12,15,13,14].map((i,k)=>'<g data-code="button:'+i+'" transform="rotate('+k*90+')"><path d="M-10 -31H10V-12L0 -3L-10 -12Z" fill="url(#cap)"/><path d="M-5 -19L0 -25L5 -19" fill="none"/></g>').join('')+'</g>';
  root.innerHTML='<svg viewBox="0 0 480 260" role="img" aria-label="'+(ps?'PlayStation':family==='xbox'?'Xbox':'Standard')+' controller button positions">'+
    '<defs><linearGradient id="shell" x2="0" y2="1"><stop stop-color="#495472"/><stop offset=".44" stop-color="#29354f"/><stop offset="1" stop-color="#10182c"/></linearGradient><linearGradient id="cap" x2="0" y2="1"><stop stop-color="#303a51"/><stop offset="1" stop-color="#0b1123"/></linearGradient></defs>'+
    key(6,121,14,63)+key(7,359,14,63)+key(4,114,40,87)+key(5,366,40,87)+
    '<path stroke="#ceaf7d" stroke-width="2" fill="url(#shell)" d="M115 49 Q79 49 65 84 C38 152 19 245 52 253 Q75 260 113 201 Q124 184 153 196 Q178 207 201 190 H279 Q302 207 327 196 Q356 184 367 201 Q405 260 428 253 C461 245 442 152 415 84 Q401 49 365 49 Q240 60 115 49Z"/>'+
    '<path d="M59 229Q78 212 95 176M421 229Q402 212 385 176M198 181H282" stroke="#647494" fill="none"/>'+
    (ps?'<g data-code="button:17"><rect x="180" y="64" width="120" height="47" rx="8" fill="#151f35"/><path d="M192 106H288" stroke="#88c3ff" stroke-width="3"/></g>':'')+
    key(8,ps?148:187,ps?69:94,ps?52:49)+key(9,ps?330:293,ps?69:94,ps?65:57)+
    '<g data-code="button:16" transform="translate(240 '+(ps?140:92)+')"><circle r="19" fill="#121b30"/><path stroke="#e7bd80" fill="#584837" d="M0 -13L4 -4L11 0L4 4L0 13L-4 4L-11 0L-4 -4Z"/></g>'+
    stick(ps?178:108,ps?154:108,10)+stick(302,154,11)+dpad(ps?105:175,ps?123:156)+
    face(3,373,ps?96:79,ps?'#87e9ce':'#ffcf6a')+face(1,403,ps?125:108,'#ff9297')+
    face(0,373,ps?154:137,ps?'#94c7ff':'#aee49f')+face(2,343,ps?125:108,ps?'#ffafd5':'#89c9ff')+'</svg>';
  const legend=document.createElement('div');
  legend.className='pad-legend';
  const names={attack:'Attack',autoAttack:'Auto-attack',charge:'Charge',roll:'Dodge',gear:'Inventory',skill:'Class skill',ultimate:'Ultimate',map:'Map',zoomIn:'Camera zoom in',zoomOut:'Camera zoom out',menu:'Menu',flask:'Flask',interact:'Interact',salvageGround:'Salvage ground loot'};
  for(const id of ['charge','attack','autoAttack','ultimate','skill','gear','flask','interact','salvageGround','roll','map','zoomOut','zoomIn','menu']){
    const token=bindings[id].find(Boolean);
    const line=document.createElement('div'),badge=document.createElement('b');
    line.dataset.code=token??'';
    badge.textContent=controlLabel(token,true,family);
    line.append(badge,names[id]);
    legend.append(line);
  }
  root.append(legend);
  const detail=document.createElement('div');
  detail.className='pad-readout';
  detail.textContent='Focus a binding to locate it on the controller.';
  root.append(detail);
  root.showMapping=token=>{
    const labels=CONTROL_ACTIONS.filter(([id])=>token&&bindings[id].includes(token)).map(([id,name])=>(PACK_ACTIONS.includes(id)?'Inventory · ':'')+name);
    detail.textContent=token?controlLabel(token,false,family)+'  —  '+labels.join('  /  '):'Select an empty slot to add a binding.';
  };
}
