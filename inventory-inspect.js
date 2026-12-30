// The cursor can read a different slot without moving the bag's action target.
// A single tooltip outside the transformed panel stays in viewport coordinates.
import {CARDS,cardStatLines,cardMaxRank} from './upgrades.js?build=portfolio-demo-inventory-128';
import {abilityCooldown} from './ability-cards.js?build=portfolio-demo-inventory-128';
import {cardPicture} from './card-icons.js?build=portfolio-demo-inventory-128';
const ui=(tag,cls,text)=>{
 const n=document.createElement(tag);n.className=cls;
 if(text!=null)n.textContent=text;
 return n;
};
const selector='[data-inspect-card]';
export function inspectCard(id,level,reduction=0){
 const c=CARDS[id];if(!c)return null;
 const rankMax=cardMaxRank(id);
 const rank=Math.max(1,Math.min(rankMax,Number(level)||1));
 const ranks=[rank]; if(rank<rankMax)ranks.push(rank+1);
 if(rank+1<rankMax)ranks.push(rankMax);
 const stats=ranks.map(n=>cardStatLines(id,n));
 const rows=stats[0].map((line,i)=>[line.label,...stats.map(st=>st[i]?.value??'—')]);
 if(c.ability)rows.push(['Cooldown',...ranks.map(n=>Number(abilityCooldown(id,n,1-reduction).toFixed(2))+' s')]);
 return {name:c.name,art:cardPicture(id),kind:c.ability?'Ability card':c.classId?'Class support':'Support card',
  description:c.description,tint:c.color,rank,rankMax,ranks,rows};
}
export function placeInspection(rect,w,h,vw,vh,group=rect){
 // Float above both rows so a player can read the next card and the right
 // equipment column without moving the cursor off the current card.
 const gap=13,edge=12,fit=(v,m)=>Math.max(edge,Math.min(Math.round(v),m-edge));
 const x=fit((group.left+group.right-w)/2,vw-w);
 const above=group.top-h-gap,below=group.bottom+gap;
 const y=above>=edge?above:below+h<=vh-edge?below:
   rect.top>=vh-rect.bottom?rect.top-gap-h:rect.bottom+gap;
 return {x,y:fit(y,vh-h)};
}
export function installInspection(root,getState){
 let target=null,mode='',tip=null,frame=0,oldLabel=null;
 const match=n=>n?.closest?.(selector);
 function clear(){
  if(!target)return;
  target.removeAttribute('data-inspected');
  if(oldLabel)target.setAttribute('aria-describedby',oldLabel);else target.removeAttribute('aria-describedby');
  tip.hidden=true;target=null;mode='';
  if(frame){cancelAnimationFrame(frame);frame=0;}
 }
 function position(){
  frame=0;
  if(!target||!target.isConnected||root.hidden||!getState())return clear();
  const r=target.getBoundingClientRect(),bounds=root.getBoundingClientRect();
  if(!r.width||!r.height||r.bottom<bounds.top||r.top>bounds.bottom)return clear();
  tip.style.transform='none';
  const size=tip.getBoundingClientRect(),w=size.width,h=size.height,zoom=w/(tip.offsetWidth||w);
  const scale=Math.min(1,(innerHeight-26)/h,(innerWidth-26)/w);
  const group=target.closest('#pack-upgrade-build')?.getBoundingClientRect();
  const {x,y}=placeInspection(r,w*scale,h*scale,innerWidth,innerHeight,group);
  tip.style.transform='translate3d('+x/zoom+'px,'+y/zoom+'px,0) scale('+scale+')';
 }
 function next(){if(target&&!frame)frame=requestAnimationFrame(position);}
 function show(node,how){
  const b=match(node);
  if(!b||!root.contains(b)||root.hidden)return clear();
  if(target===b){mode=how;return;}
  clear();
  const state=getState();if(!state)return;
  const d=b.dataset;
  const info=inspectCard(d.inspectCard,d.inspectRank,state.combatStats?.cooldownReduction??0);
  if(!info)return;
  if(!tip){
    tip=ui('aside','hf-inspection');tip.id='hf-inventory-tip';tip.setAttribute('role','tooltip');
    document.body.append(tip);
  }
  target=b;mode=how;oldLabel=b.getAttribute('aria-describedby');
  b.setAttribute('aria-describedby',tip.id);b.dataset.inspected='true';
  tip.style.setProperty('--edge-ink',info.tint||'#eab769');
  const header=ui('div','hfi-top'),copy=ui('div','hfi-copy');
  if(info.art){
   const icon=ui('div','hfi-icon');icon.setAttribute('aria-hidden','true');
   icon.innerHTML=info.art;
   header.append(icon);
  }
  copy.append(ui('div','hfi-kind',info.kind),ui('h3','hfi-title',info.name));
  header.append(copy);tip.replaceChildren(header);
  {
   const pips=ui('div','hfi-track');
   for(let i=0;i<info.rankMax;i++)pips.append(ui('i',i<info.rank?'lit':''));
   const progress=ui('div','hfi-rank');
   progress.append(pips,ui('span','',info.rank===info.rankMax?'Max rank':'Rank '+info.rank+' / '+info.rankMax));
   tip.append(progress);
  }
  if(info.description)tip.append(ui('p','hfi-desc',info.description));
  if(info.rows?.length){
   const table=ui('div','hfi-table');
   const headings=['Stat',...info.ranks.map((v,i)=>i===0?'Current':v===info.rankMax?'Max · '+v:'Rank '+v)];
   table.style.gridTemplateColumns='minmax(0,1fr) repeat('+(headings.length-1)+',auto)';
   for(const s of headings)table.append(ui('span','hfi-th',s));
   for(const row of info.rows)row.forEach((v,i)=>{
    const style=i===1?'active':'';
    table.append(ui('span',(i?'hfi-v ':'hfi-k ')+style,v));
   });
   tip.append(table);
  }
  tip.hidden=false;position();
 }
 function mouse(e){
   if(e.pointerType==='touch'||document.documentElement.dataset.inputDevice==='pad')return;
   show(e.target,'mouse');
 }
 root.addEventListener('pointerover',mouse);
 root.addEventListener('pointermove',mouse);
 root.addEventListener('pointerout',e=>{if(mode==='mouse'&&match(e.relatedTarget)!==target)clear();});
 root.addEventListener('pointerdown',clear,true);
 root.addEventListener('focusin',e=>{
  show(e.target,'focus');
 });
 root.addEventListener('focusout',()=>{if(mode==='focus')clear();});
 root.addEventListener('scroll',()=>{if(mode==='mouse')clear();else next();},true);
 window.addEventListener('resize',next);
 window.addEventListener('blur',clear);
 new MutationObserver(()=>{if(target&&(root.hidden||!root.contains(target)||!getState()))clear();}).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 return {clear,pad:b=>show(b,'pad'),get visible(){return !!target;}};
}
