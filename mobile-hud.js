// Thumb controls share the same input pipeline as mouse and gamepad.
const icons={
 attack:'M4 20 17 3l4-1-1 5L6 21m-2-9 8 8M3 19l2 2',
 charge:'M14 2 5 14h6l-1 8 9-13h-6z',
 skill:'M12 2 15 9l7 3-7 3-3 7-3-7-7-3 7-3zM3 3l2 2m14 14 2 2',
 ultimate:'M12 6 18 12 12 18 6 12zM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 roll:'M3 12a9 9 0 1 0 3-7L3 8m0-6v6h6m1 1 4 3-4 3',
 flask:'M9 2h6m-5 0v6l-5 6a5 5 0 0 0 4 8h6a5 5 0 0 0 4-8l-5-6V2M7 13h10'
};
export function touchButton(button,key){
 button.dataset.action=key;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const line=document.createElementNS(svg.namespaceURI,'path');line.setAttribute('d',icons[key]);svg.append(line);
 const name=document.createElement('span');name.className='thumb-name';
 name.textContent={attack:'Attack',charge:'Charge',skill:'Skill',ultimate:'Ult',roll:'Dodge',flask:'Flask'}[key];
 button.append(svg,name);
}
export function mobileHUD(toggleMap){
 const id=n=>document.getElementById(n),hud=document.querySelector('.game-hud');
 const log=id('touch-log'),use=id('touch-interact');
 function details(value){
   hud.classList.toggle('details-open',value);log.setAttribute('aria-expanded',String(value));
   log.textContent=value?'Close':'Quest';
 }
 log.onclick=()=>{
   const next=!hud.classList.contains('details-open');
   if(next)toggleMap(false);
   details(next);
 };
 document.addEventListener('pointerdown',e=>{
   if(!e.target.closest('#touch-log,.quest-hud,.resource-hud,#auto-attack-hud')&&hud.classList.contains('details-open'))details(false);
 });
 const compact=matchMedia('(max-width: 720px), (max-width: 1050px) and (max-height: 600px), (pointer: coarse)');
 compact.addEventListener('change',()=>details(false));
 function update(near){
   const key=near?.kind||'';
   if(use.dataset.kind!==key){
    use.dataset.kind=key;use.hidden=!near;
    use.querySelector('span').textContent={revive:'Revive',loot:'Take',merchant:'Shop',portal:'Enter',chest:'Open'}[key]??'Use';
   }
   const salvage=id('touch-salvage'),equip=id('touch-equip');
   if(equip)equip.hidden=!(key==='loot'&&near.quickSalvage&&near.eligible!==false);
   if(salvage)salvage.hidden=!(key==='loot'&&near.quickSalvage&&near.eligible!==false);
 }
 return {update,compact};
}
// A short drag can reach the far side of the playfield without a finger
// obscuring the target. Below the dead zone the normal auto-aim remains active.
export function thumbAim(p,dx,dy){
 const magnitude=Math.hypot(dx,dy);
 if(magnitude<8)return null;
 const x=dx+dy*17/9,y=dy*17/9-dx;
 const k=Math.min(12,magnitude/4.25)/Math.hypot(x,y);
 return {x:p.x+k*x,y:p.y+k*y};
}
