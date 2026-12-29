// The embossed icon book is decoded during loading. Each slot holds one
// prepainted cell. Cache the binding across snapshots and level changes.
(() => {
  'use strict';
  const heroes=["warden","ranger","hexer","shade","keeper"];
  const actions=['attack','charge','skill','ultimate','roll','flask'];
  window.hfGlyph=(element,action,classId)=>{
    if(!element)return;
    const id=classId+'.'+action;
    if(element.dataset.hfGlyph===id && element.firstElementChild)return;
    const col=actions.indexOf(action);
    if(col<0)return;
    const row=Math.max(0,heroes.indexOf(classId));
    const node=document.createElement('div');
    node.setAttribute('aria-hidden','true');
    node.className='hf-insignia';
    node.style.backgroundPosition=col*100/(actions.length-1)+'% '+row*100/(heroes.length-1)+'%';
    element.dataset.hfGlyph=id;
    element.replaceChildren(node);
  };
})();
