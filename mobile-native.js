/* A dedicated touch-first navigation shell. The original authoritative nodes
   move, not clone: their IDs, handlers, forms, state and accessible labels
   remain the same. Desktop receives the exact original DOM when unmounted. */
const $=id=>document.getElementById(id);
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const buttons={
 play:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',boons:'M12 2l6 6-6 14-6-14zM6 8h12M12 2v20',cards:'M5 4h14v16H5zM9 8h6M9 12h6M9 16h6',progress:'M5 3h14v18H5zM8 7h8m-8 4h8m-8 4h6',
 equipped:'M9 3h6l3 5 3 2-3 4v7H6v-7l-3-4 3-2z',bag:'M8 5h8l3 4v12H5V9zM8 5V3h8v2M5 12h14',detail:'M4 4h16v16H4zM8 8h8m-8 4h8m-8 4h5',stats:'M4 20V11h4v9M10 20V4h4v16M16 20V8h4v12',build:'M12 2l3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1z',
 gameplay:'M12 3v18M3 12h18M5 5l14 14M5 19 19 5',controls:'M5 7h14l3 9-3 2-4-4H9l-4 4-3-2zM7 9v6M4 12h6m6 0h1m2-2h1'
};
function icon(key){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',buttons[key]);svg.append(p);return svg}
function tab(key,label,callback){const b=node('button','mn-tab');b.type='button';b.dataset.mnTab=key;b.append(icon(key),node('span','',label));b.addEventListener('click',callback);return b}
function panel(key,title,subtitle){const p=node('section','mn-page');p.dataset.mnPage=key;p.setAttribute('aria-label',title);if(title){const h=node('div','mn-page-heading');h.append(node('h2','',title));if(subtitle)h.append(node('p','',subtitle));p.append(h)}return p}
export function installMobileNative(){
 const media=matchMedia('(pointer:coarse) and (max-width:1100px), (pointer:coarse) and (orientation:landscape) and (max-height:620px)');
 let active=false, moved=[],created=[],observers=[],frontNav,frontPages,packNav,packPages,packKey='equipped',buildKey='abilities',settingsKey='gameplay',settingsNav,settingsPages,lastPlay='',prevPackHidden=true,filterFns=[];
 const create=(parent,tag,cls,text)=>{const e=node(tag,cls,text);parent.append(e);created.push(e);return e};
 const move=(e,to)=>{if(!e||!to)return;const mark=document.createComment('mobile-native-return');e.before(mark);moved.push([e,mark]);to.append(e)};
 const observe=(target,fn,options)=>{const o=new MutationObserver(fn);o.observe(target,options);observers.push(o)};
 function chosen(nav,key){for(const b of nav.querySelectorAll('[data-mn-tab]')){const yes=b.dataset.mnTab===key;b.setAttribute('aria-current',yes?'page':'false');b.classList.toggle('active',yes)}}
 function visiblePages(pages,key){for(const page of pages.children)if(page.matches('[data-mn-page]'))page.hidden=page.dataset.mnPage!==key}
 function syncFront(){
  if(!active)return;
  const play=$('front-play'),step=play.dataset.selection==='true'?'hero':['solo','party'].includes(play.dataset.chapters)?'journey':'home';
  visiblePages(frontPages,step);
  if(step!==lastPlay){lastPlay=step;window.scrollTo({top:0,behavior:'instant'});}
  const selected=['front-play-tab','meta-open','cards-open','save-open'].find(id=>$(id).getAttribute('aria-selected')==='true');
  const key=({'front-play-tab':'play','meta-open':'boons','cards-open':'cards','save-open':'progress'})[selected]??'play';
  chosen(frontNav,key);
  // Preparation is deliberately a two-step journey; prevent departure into
  // another tab mid-step without conflicting with the game state machine.
  for(const b of frontNav.querySelectorAll('button'))b.disabled=step!=='home'&&b.dataset.mnTab!=='play';
 }
 function syncWallet(){const t=$('mn-wallet-value');if(t)t.textContent=$('meta-front-balance').textContent}
 function switchBuild(key){
  buildKey=key;
  const sub=$('mn-build-subnav');if(!sub)return;
  for(const b of sub.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.buildTab===key));
  for(const p of sub.parentElement.querySelectorAll('[data-build-page]'))p.hidden=p.dataset.buildPage!==key;
 }
 function switchPack(key,{scroll=true}={}){
  if(!active||!packPages)return false;
  if(!['equipped','bag','detail','stats','build'].includes(key))return false;
  packKey=key;visiblePages(packPages,key);chosen(packNav,key);
  if(scroll)$('pack').scrollTop=0;
  $('pack').dataset.mnPack=key;
  return true
 }
 function routePack(target){
  if(!active||!target)return false;
  const page=target.closest?.('[data-mn-page]');
  if(page&&packPages.contains(page)){if(page.dataset.mnPage==="build"){const sub=target.closest("[data-build-page]");if(sub)switchBuild(sub.dataset.buildPage)}return switchPack(page.dataset.mnPage)}
  if(typeof target==='string')return switchPack(target);
  return false
 }
 function syncPack(){
  if(!active)return;
  const pack=$('pack');
  if(pack.hidden){prevPackHidden=true;return}
  if(prevPackHidden){prevPackHidden=false;switchPack(pack.classList.contains('shopping')?'bag':'equipped')}
  if(pack.classList.contains('shopping')&&packKey==='equipped')switchPack('bag');
 }
 function switchSettings(key){settingsKey=key;visiblePages(settingsPages,key);chosen(settingsNav,key);$('controls').scrollTop=0}
 function searchPanel(parent,container,selector,placeholder){
  const input=node('input','mn-search');input.type='search';input.placeholder=placeholder;input.setAttribute('aria-label',placeholder);input.autocomplete='off';
  const tools=node('div','mn-searchbar'),count=node('span','mn-search-count');tools.append(input,count);container.before(tools);created.push(tools);
  const apply=()=>{const q=input.value.trim().toLowerCase();let n=0,total=0;for(const tile of container.querySelectorAll(selector)){const yes=!q||tile.textContent.toLowerCase().includes(q);tile.toggleAttribute('data-mn-filtered',!yes);total++;if(yes)n++}count.textContent=q?n+' / '+total:total+' options'};
  input.addEventListener('input',apply);filterFns.push(()=>{for(const tile of container.querySelectorAll('[data-mn-filtered]'))tile.removeAttribute('data-mn-filtered')});observe(container,apply,{childList:true,subtree:true});apply()
 }
 function mount(){
  active=true;document.documentElement.dataset.mobileNative='true';
  const front=$('front'),play=$('front-play'),pack=$('pack'),control=$('controls');
  const head=node('header','mn-topbar');front.prepend(head);created.push(head);
  const brand=node('div','mn-brand');const emblem=node('img');emblem.src='./ue-emblem-sol.png';emblem.alt='';brand.append(emblem,node('strong','','HALFLIGHT'));head.append(brand);
  const wallet=node('div','mn-wallet');wallet.append(node('span','mn-shard','◆'),node('b','','0'),node('span','','Lightshards'));wallet.querySelector('b').id='mn-wallet-value';head.append(wallet);
  const utility=node('button','mn-settings','⚙');utility.type='button';utility.setAttribute('aria-label','Settings');utility.addEventListener('click',()=> $('front-help').click());head.append(utility);
  const tools=create(front,'div','mn-utility');move(front.querySelector('.front-tools'),tools);
  const shell=create(front,'div','mn-front-pages');for(const id of ['front-play','meta-panel','cards-panel','save-panel'])move($(id),shell);
  frontNav=create(front,'nav','mn-bottom-nav');frontNav.setAttribute('aria-label','Main navigation');
  for(const [key,label,id] of [['play','Play','front-play-tab'],['boons','Boons','meta-open'],['cards','Cards','cards-open'],['progress','Progress','save-open']])frontNav.append(tab(key,label,()=>$(id).click()));
  frontPages=create(play,'div','mn-play-pages');
  const home=panel('home','Expeditions','Your next journey begins here.'),journey=panel('journey','Choose your journey','1 of 2 · Chapter and difficulty'),hero=panel('hero','Choose your hero','2 of 2 · Class and abilities');
  frontPages.append(home,journey,hero);
  move(play.querySelector('.hero'),home);move($('start-panel'),home);
  const mobileInfo=node('div','mn-demo-info');mobileInfo.textContent='Solo expedition • Five heroes • Two chapters';home.append(mobileInfo);
  move(play.querySelector('.campaign-selector'),journey);move($('chapter-actions'),journey);
  move($('selection-heading'),hero);move(play.querySelector('.roster'),hero);move($('solo-selection-panel'),hero);
  move($('front-error'),play);
  // Original save/export buttons and catalogue purchase events remain bound.
  searchPanel($('meta-panel'),$('meta-upgrade-list'),'.meta-tile','Find a Boon');
  searchPanel($('cards-panel'),$('card-library'),'.card-library-tile','Find a Card');
  observe(play,syncFront,{attributes:true,attributeFilter:['data-selection','data-chapters','hidden']});
  observe(front.querySelector('.front-tabs'),syncFront,{subtree:true,attributes:true,attributeFilter:['aria-selected']});
  observe($('meta-front-balance'),syncWallet,{childList:true,characterData:true,subtree:true});
  syncWallet();syncFront();
  // Inventory pages: exactly one task at a time. Each original item button,
  // selected-item detail, action and total remains the live renderer's node.
  const layout=pack.querySelector('.pack-layout'),worn=layout.querySelector('.worn'),carried=layout.querySelector('.carried'),inspection=layout.querySelector('.inspection');
  packPages=create(layout,'div','mn-pack-pages');
  const equipped=panel('equipped','Equipped','Tap an item for details'),bag=panel('bag','Backpack','Tap gear to inspect or equip'),detail=panel('detail','Gear details','Compare, equip or salvage'),stats=panel('stats','Total stats','Current expedition build'),build=panel('build','Your build','Cards, abilities and sigils');
  packPages.append(equipped,bag,detail,stats,build);
  move(worn,equipped);move(carried,bag);move(inspection,detail);
  move($('pack-total-stats'),stats);
  const sub=node('nav','mn-build-subnav');sub.id='mn-build-subnav';sub.setAttribute('aria-label','Build sections');
  const pages={};
  for(const [key,label] of [['abilities','Abilities'],['cards','Cards'],['sigils','Sigils']]){
   const b=node('button','',label);b.type='button';b.dataset.buildTab=key;b.onclick=()=>switchBuild(key);sub.append(b);
   const p=node('section','mn-build-page');p.dataset.buildPage=key;pages[key]=p
  }
  build.append(sub,...Object.values(pages));
  const cards=$('pack-upgrade-build'),sigils=$('pack-sigils');
  move($('ability-summary'),pages.abilities);move(cards.previousElementSibling,pages.cards);move(cards,pages.cards);move(sigils.previousElementSibling,pages.sigils);move(sigils,pages.sigils);
  switchBuild('abilities');
  packNav=create(pack,'nav','mn-bottom-nav mn-pack-nav');packNav.setAttribute('aria-label','Inventory navigation');
  for(const [key,label] of [['equipped','Gear'],['bag','Bag'],['detail','Details'],['stats','Stats'],['build','Build']])packNav.append(tab(key,label,()=>switchPack(key)));
  observe(pack,syncPack,{attributes:true,attributeFilter:['hidden','class']});switchPack('equipped');syncPack();
  window.hfMobilePackRoute=routePack;
  // Settings become two dedicated screens, with existing save/fullscreen
  // buttons at the top of the Gameplay page, and bindings on Controls.
  const dialog=control.querySelector('.controls-dialog');
  settingsNav=create(dialog,'nav','mn-settings-nav');
  for(const [key,label] of [['gameplay','Game'],['controls','Controls']])settingsNav.append(tab(key,label,()=>switchSettings(key)));
  settingsPages=create(dialog,'div','mn-settings-pages');
  const game=panel('gameplay','Game settings','Audio, display and expedition'),bindings=panel('controls','Control settings','Controller and keyboard bindings');
  settingsPages.append(game,bindings);
  move(dialog.querySelector('.game-settings'),game);
  move(dialog.querySelector('.controls-actions'),game);
  move(dialog.querySelector('.settings-bar'),bindings);
  move($('binding-capture'),bindings);move(dialog.querySelector('.control-body'),bindings);move($('reset-bindings'),bindings);
  switchSettings('gameplay');
  observe(control,()=>{if(control.open)switchSettings('gameplay')},{attributes:true,attributeFilter:['open']});
 }
 function unmount(){
  active=false;delete document.documentElement.dataset.mobileNative;delete window.hfMobilePackRoute;delete $('pack').dataset.mnPack;
  for(const o of observers)o.disconnect();observers=[];
  for(const fn of filterFns)fn();filterFns=[];
  for(const [e,mark] of moved.reverse()){if(mark.isConnected)mark.replaceWith(e)}moved=[];
  for(const e of created.reverse())e.remove();created=[];
  lastPlay='';prevPackHidden=true;
 }
 function sync(){if(media.matches&&!active)mount();else if(!media.matches&&active)unmount()}
 media.addEventListener('change',sync);sync();
 return {get active(){return active},switchPack,routePack}
}
