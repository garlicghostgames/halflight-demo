/* Touch inventory uses the real gear, bag and inspector nodes, never clones. */
const $=id=>document.getElementById(id);
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const icons={equipped:'M9 3h6l3 5 3 2-3 4v7H6v-7l-3-4 3-2z',bag:'M8 5h8l3 4v12H5V9zM8 5V3h8v2M5 12h14',detail:'M4 4h16v16H4zM8 8h8m-8 4h8m-8 4h5',stats:'M4 20V11h4v9M10 20V4h4v16M16 20V8h4v12',build:'M12 2l3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1z'};
function icon(key){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',icons[key]);s.append(p);return s}
export function installMobileInventory(){
 const pack=$('pack');if(!pack||pack.hfMobileInventory)return pack?.hfMobileInventory;
 const media=matchMedia('(pointer:coarse) and (max-width:1100px),(pointer:coarse) and (orientation:landscape) and (max-height:620px)');
 const layout=pack.querySelector('.pack-layout'),worn=layout.querySelector('.worn'),carried=layout.querySelector('.carried'),inspection=layout.querySelector('.inspection'),bag=$('bag-items');
 let active=false,key='equipped',previousHidden=true,previousShop=false,moved=[],pages,nav,shell,observer,bagObserver,subnav,buildPages;
 const move=(e,to)=>{if(!e||!to)return;const mark=document.createComment('hf-inventory-return');e.before(mark);moved.push([e,mark]);to.append(e)};
 function setPage(k,{scroll=true}={}){
  if(!active||!pages[k])return false;
  if(k==='equipped'&&pack.classList.contains('shopping'))k='bag';if(k==='bag'&&!pack.classList.contains('shopping'))k='equipped';const changed=key!==k;key=k;
  if(['equipped','bag','detail'].includes(k)&&carried.parentNode!==pages[k])pages[k].prepend(carried);
  if(k==='equipped'&&pages[k].firstElementChild!==worn)pages[k].prepend(worn);
  for(const [p,e] of Object.entries(pages))e.hidden=p!==k;
  for(const b of nav.children){const yes=b.dataset.hfPackTab===(k==='bag'?'equipped':k);b.setAttribute('aria-current',yes?'page':'false');b.classList.toggle('active',yes)}
  pack.dataset.mnPack=k;if(changed&&scroll){pack.scrollTop=0;inspection.scrollTop=0;bag.scrollTop=0;bag.scrollLeft=0}return true;
 }
 function setBuild(k){for(const b of subnav.children)b.setAttribute('aria-pressed',String(b.dataset.buildTab===k));for(const [p,e] of Object.entries(buildPages))e.hidden=p!==k}
 function route(target){if(!active||!target)return false;if(typeof target==='string')return setPage(target);
  if(carried.contains(target))return setPage(['equipped','bag','detail'].includes(key)?key:'equipped');if(worn.contains(target))return setPage('equipped');if(inspection.contains(target))return setPage('detail');if(pages.stats.contains(target))return setPage('stats');
  if(pages.build.contains(target)){const sub=target.closest('[data-build-page]');if(sub)setBuild(sub.dataset.buildPage);return setPage('build')}return false;}
 function labels(){for(const b of bag.querySelectorAll('button[data-select]')){let label=b.querySelector('.hf-item-name');if(!label){label=make('span','hf-item-name');label.setAttribute('aria-hidden','true');b.append(label)}label.textContent=b.item?.name??b.getAttribute('aria-label')??'';}bag.dataset.hfEmpty=String(!bag.querySelector('button[data-select]'))}
 function sync(){if(!active)return;const shop=pack.classList.contains('shopping');if(pack.hidden){previousHidden=true;previousShop=shop;return}if(previousHidden||shop!==previousShop){previousHidden=false;previousShop=shop;setPage(shop?'bag':'equipped');pack.scrollTop=0;}}
 function mount(){active=true;pack.classList.add('hf-mobile-pack');shell=make('div','hf-pack-pages');pages={};
  for(const k of Object.keys(icons)){const p=make('section','hf-pack-page');p.dataset.hfPackPage=k;p.hidden=true;shell.append(p);pages[k]=p}layout.append(shell);
  move(worn,pages.equipped);move(carried,pages.equipped);move(inspection,pages.detail);move($('pack-total-stats'),pages.stats);
  subnav=make('nav','hf-build-nav');subnav.setAttribute('aria-label','Build sections');buildPages={};
  for(const [k,title] of [['abilities','Abilities'],['cards','Cards'],['sigils','Sigils']]){const b=make('button','',title);b.type='button';b.dataset.buildTab=k;b.onclick=()=>setBuild(k);subnav.append(b);const p=make('section','hf-build-page');p.dataset.buildPage=k;buildPages[k]=p}
  pages.build.append(subnav,...Object.values(buildPages));const cards=$('pack-upgrade-build'),sigils=$('pack-sigils');move($('ability-summary'),buildPages.abilities);move(cards.previousElementSibling,buildPages.cards);move(cards,buildPages.cards);move(sigils.previousElementSibling,buildPages.sigils);move(sigils,buildPages.sigils);setBuild('abilities');
  nav=make('nav','hf-pack-nav');nav.setAttribute('aria-label','Inventory navigation');for(const [k,title] of [['equipped','Gear'],['detail','Details'],['stats','Stats'],['build','Build']]){const b=make('button','hf-pack-tab');b.type='button';b.dataset.hfPackTab=k;b.append(icon(k),make('span','',title));b.onclick=()=>setPage(k);nav.append(b)}pack.append(nav);window.hfMobilePackRoute=route;
  observer=new MutationObserver(sync);observer.observe(pack,{attributes:true,attributeFilter:['hidden','class']});bagObserver=new MutationObserver(labels);bagObserver.observe(bag,{childList:true});labels();setPage('equipped');sync();
 }
 function unmount(){active=false;observer?.disconnect();bagObserver?.disconnect();delete window.hfMobilePackRoute;delete pack.dataset.mnPack;pack.classList.remove('hf-mobile-pack');for(const [el,mark] of moved.reverse())if(mark.isConnected)mark.replaceWith(el);moved=[];nav?.remove();shell?.remove();for(const label of bag.querySelectorAll('.hf-item-name'))label.remove();delete bag.dataset.hfEmpty;previousHidden=true;key='equipped';}
 function resize(){if(media.matches&&!active)mount();else if(!media.matches&&active)unmount()}
 media.addEventListener('change',resize);const api={get active(){return active},switchPack:setPage,routePack:route};pack.hfMobileInventory=api;resize();return api;
}