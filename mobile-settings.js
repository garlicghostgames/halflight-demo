import {mountCameraZoomSetting} from './camera.js?build=portfolio-demo-moonlit-133';

/* Shared Settings navigation across desktop, touch and gamepad. Original controls
   are moved, never copied: the game remains the sole owner of all their state. */
(()=>{const controls=document.getElementById('controls'),dialog=controls?.querySelector('.controls-dialog');if(!dialog||controls.dataset.hfTabs)return;
 const $=id=>document.getElementById(id),game=dialog.querySelector('.game-settings'),bar=dialog.querySelector('.settings-bar'),body=dialog.querySelector('.control-body'),actions=dialog.querySelector('.controls-actions');
 if(!game||!bar||!body||!actions)return;
 controls.dataset.hfTabs='true';
 const nav=document.createElement('nav');nav.className='hf-settings-tabs';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Settings categories');
 const content=document.createElement('div');content.className='hf-settings-content';
 const tabs=new Map(),pages=new Map(),titles=[['display','Graphics'],['gameplay','Gameplay'],['audio','Audio'],['controls','Controls'],['expedition','Expedition']];
 let selected='gameplay';
 for(const [key,label] of titles){
  const t=document.createElement('button'),p=document.createElement('section'),h=document.createElement('h3');
  t.id='hf-setting-tab-'+key;t.className='plain hf-setting-tab';t.type='button';t.setAttribute('role','tab');t.dataset.settingTab=key;t.textContent=label;t.setAttribute('aria-controls','hf-setting-page-'+key);t.addEventListener('click',()=>select(key));
  p.id='hf-setting-page-'+key;p.className='hf-setting-page';p.dataset.settingsGroup=key;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',t.id);
  h.textContent=label;p.append(h);nav.append(t);content.append(p);tabs.set(key,t);pages.set(key,p);
 }
 const heading=dialog.querySelector('.controls-heading');heading.after(nav,content);
 const move=(node,key)=>{if(node)pages.get(key).append(node)};
 const labelFor=id=>$(id)?.closest('label'),cast=$('cast-mode')?.closest('.cast-setting'),graphics=$('mobile-graphics')?.closest('.cast-setting');
 move(graphics,'display');move($('fullscreen-toggle'),'display');
 mountCameraZoomSetting(pages.get('display'));
 const displayNote=document.createElement('p');displayNote.className='hf-settings-note';displayNote.textContent='Auto selects device-appropriate quality. Performance reduces render load; Balanced / high refresh follows your display.';pages.get('display').append(displayNote);
 // The full browser has no fullscreen button yet; offer the unprefixed standard
 // API only on supported browsers. The demo's existing trusted handler is retained.
 if(!$('fullscreen-toggle')&&document.fullscreenEnabled&&document.documentElement.requestFullscreen){
  const b=document.createElement('button'),status=document.createElement('p');b.type='button';b.className='plain';b.id='hf-browser-fullscreen';status.className='hf-settings-status';status.setAttribute('role','status');
  const sync=()=>{b.textContent=document.fullscreenElement?'Exit fullscreen':'Enter fullscreen';b.setAttribute('aria-pressed',String(!!document.fullscreenElement))};
  b.onclick=async()=>{try{status.textContent='';if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{status.textContent='Fullscreen is unavailable in this browser.'}sync()};
  document.addEventListener('fullscreenchange',sync);sync();pages.get('display').insertBefore(b,displayNote);pages.get('display').append(status);
 }
 move(cast,'gameplay');move($('auto-attack-setting'),'gameplay');
 const player=$('music-player'),home=document.createComment('desktop music player home');player?.before(home);
 const play=$('play'),touch=matchMedia('(pointer:coarse) and (max-width:1100px),(pointer:coarse) and (orientation:landscape) and (max-height:620px)');
 function syncMusic(){if(!player||!home.parentNode)return;const audio=merged?groups.audio:pages.get('audio');if(touch.matches||controls.open||(play&&!play.hidden)){const heading=audio.querySelector('h3,h4');if(player.parentNode!==audio||player.previousElementSibling!==heading)heading.after(player)}else if(player.parentNode!==home.parentNode)home.after(player)}
 move(labelFor('music-volume'),'audio');move(labelFor('effects-volume'),'audio');move($('sound-toggle'),'audio');
 move($('touch-guide'),'controls');move(bar,'controls');move($('binding-capture'),'controls');move(body,'controls');move($('reset-bindings'),'controls');
 move($('save-run-exit'),'expedition');move($('run-save-status'),'expedition');move($('leave-run'),'expedition');
 game.hidden=true;actions.hidden=true;
 // Do not create a duplicate action: actual episode/Expedition buttons remain authoritative.
  const expeditionAvail=()=>['save-run-exit','leave-run'].some(id=>$(id)&&!$(id).hidden);
 let merged=false;const groups={};const expedition=pages.get('expedition');
 for(const key of ['gameplay','audio']){const group=document.createElement('section'),h=document.createElement('h4');group.className='hf-expedition-group';group.dataset.expeditionGroup=key;h.textContent=key==='audio'?'Audio':'Gameplay';group.append(h);groups[key]=group;}

 function syncMerged(){const want=!!(controls.open&&play&&!play.hidden&&expeditionAvail());if(want===merged)return;
  merged=want;controls.toggleAttribute('data-hf-expedition-merged',merged);
  for(const key of ['gameplay','audio']){const page=pages.get(key),group=groups[key];tabs.get(key).hidden=merged;if(merged){expedition.append(group);for(const child of [...page.children])if(child.tagName!=='H3')group.append(child)}else{for(const child of [...group.children])if(child.tagName!=='H4')page.append(child);group.remove()}}
  if(merged){nav.prepend(tabs.get('expedition'));const h=expedition.querySelector('h3');for(const id of ['leave-run','save-run-exit'])if($(id))h.after($(id));if($('run-save-status'))expedition.append($('run-save-status'));}
  else{nav.append(tabs.get('expedition'));for(const id of ['save-run-exit','run-save-status','leave-run'])if($(id))expedition.append($(id));}
 }
 function select(key,focus=false){
   if(merged&&['gameplay','audio'].includes(key))key='expedition';if(key==='expedition'&&!expeditionAvail())key='gameplay';
   if(!pages.has(key))key='gameplay';
   if(selected==='controls'&&key!=='controls'&&!$('binding-capture').hidden)$('binding-cancel').click();
   selected=key;
   for(const [k,t] of tabs){const yes=k===key;t.setAttribute('aria-selected',String(yes));t.tabIndex=yes?0:-1;pages.get(k).hidden=!yes}
   content.scrollTop=0;if(focus)tabs.get(key).focus({preventScroll:true});
 }
 function syncExpedition(){const can=expeditionAvail();tabs.get('expedition').hidden=!can;if(!can&&selected==='expedition')select('gameplay')}
 nav.addEventListener('keydown',e=>{if(!e.target.matches('[data-setting-tab]')||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();e.stopPropagation();const available=[...tabs.values()].filter(t=>!t.hidden),i=available.indexOf(e.target),j=e.key==='Home'?0:e.key==='End'?available.length-1:(i+(e.key==='ArrowLeft'?-1:1)+available.length)%available.length;select(available[j].dataset.settingTab,true)});
 new MutationObserver(syncExpedition).observe(pages.get('expedition'),{subtree:true,attributes:true,attributeFilter:['hidden']});
 new MutationObserver(()=>{syncMerged();syncMusic();if(controls.open){syncExpedition();select(merged?'expedition':touch.matches?'gameplay':selected)}else if(!$('binding-capture').hidden)$('binding-cancel').click()}).observe(controls,{attributes:true,attributeFilter:['open']});
 function modeChanged(){syncMerged();syncMusic();syncExpedition();if(controls.open&&merged)select('expedition')}if(play)new MutationObserver(modeChanged).observe(play,{attributes:true,attributeFilter:['hidden']});touch.addEventListener('change',modeChanged);
 syncMusic();syncExpedition();select('gameplay');
})();
