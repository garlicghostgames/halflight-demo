import {compactCatalogTile} from './mobile-catalog.js?build=portfolio-demo-inventory-128';
import {PERMANENT_UPGRADES,permanentRank,permanentCost,permanentText} from './meta-ranks.js?build=portfolio-demo-inventory-128';
const el=(tag,cl,text)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(text!=null)e.textContent=text;return e;};
// Stable order in the 4 × 4 illuminated boon sheet, independent of shop order.
const icons='cards shuffle dispel forfeit heart sword flask boot arrows shield coin star coins crystals gear luck'.split(' ');
// Expansion artwork occupies a second sheet. Both coordinates stay fixed
// across category reorders and profile migrations.
export const BOON_EXPANSION_ICONS=Object.freeze('statusChance magnetism attackRange areaSize duration healing armor critDamage cooldown regen'.split(' '));
function glyph(boon){
 const node=el('span','meta-glyph'),slot=BOON_EXPANSION_ICONS.indexOf(boon.id);
 node.setAttribute('aria-hidden','true');
 if(slot>=0){
   node.style.backgroundImage='url("./ue-boon-expansion.png")';
   node.style.backgroundSize='500% 200%';
   node.style.backgroundPosition=(slot%5*25)+'% '+(Math.floor(slot/5)*100)+'%';
 }else{
   const i=icons.indexOf(boon.icon);
   node.style.backgroundPosition=(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%';
 }
 return node;
}
function boonValue(u,rank,maxed){
 const stat=el('div','meta-stat'),from=permanentText(u.id,rank);
 if(maxed){stat.append(el('b',null,from));return stat;}
 const to=permanentText(u.id,rank+1);
 // Mention the unit once. Keep both benefit values for screen readers.
 const current=from.split(' ')[0];
 stat.append(el('b',null,current),el('span',null,' → '),el('b',null,to));
 stat.setAttribute('aria-label',from+' to '+to);
 return stat;
}
export function renderPermanentMenu(root,profile,onBuy,busy=false){
 root.replaceChildren();root.classList.add('meta-grid-uniform');
 for(const u of PERMANENT_UPGRADES){
   const rank=permanentRank(profile.ranks,u.id),cost=permanentCost(u.id,rank),maxed=cost===null;
   const tile=el('article','meta-tile');tile.dataset.metaId=u.id;
   tile.dataset.scene=u.group==='Card control'?'stars':u.group==='Survival'?'forest':u.group==='Mastery'?'cloister':'chapel';
   tile.style.setProperty('--meta-color',u.color);
   const category=el('span','meta-category',u.group),art=glyph(u),title=el('strong','meta-name',u.name),desc=el('small','meta-desc',u.description),rankText=el('span','meta-rank','Rank '+rank+'/'+u.max),pips=el('span','meta-pips');
   for(let i=0;i<u.max;i++){const pip=el('i');if(i<rank)pip.className='owned';else if(i===rank)pip.className='up-next';pips.append(pip)}
   const rankGroup=el('div','meta-rank-group');rankGroup.append(rankText,pips);
   const stat=boonValue(u,rank,maxed);
   const buy=el('button','meta-buy',maxed?'MAXED':cost+' Lightshards');buy.type='button';buy.dataset.buyMeta=u.id;buy.dataset.maxed=String(maxed);buy.disabled=busy||maxed||profile.balance<cost;
   buy.setAttribute('aria-label',maxed?u.name+' maxed':u.name+', upgrade to rank '+(rank+1)+' for '+cost+' Lightshards');
   if(!maxed)buy.addEventListener('click',()=>onBuy(u.id));tile.append(category,art,title,rankGroup,desc,stat,buy);
   compactCatalogTile(tile,{name:u.name,summary:maxed?'Maxed':'◆ '+cost,fields:[category,art,rankGroup,desc,stat],buy});root.append(tile);
 }
}
