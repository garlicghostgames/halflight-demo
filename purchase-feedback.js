/** Feedback is deliberately triggered only by a completed, successful purchase. */
export function showShardSpend(result,kind,id,doc=document){
 if(!result?.bought||!Number.isFinite(result.cost)||result.cost<=0)return false;
 const isCard=kind==='card',panel=doc.getElementById(isCard?'cards-panel':'meta-panel');
 if(!panel||panel.hidden)return true;
 const tile=[...panel.querySelectorAll(isCard?'[data-card-id]':'[data-meta-id]')].find(n=>isCard?n.dataset.cardId===id:n.dataset.metaId===id);
 const wallet=doc.getElementById(isCard?'cards-balance':'meta-balance')?.parentElement;
 const front=doc.getElementById('meta-front-balance')?.parentElement;
 function pulse(node){
  if(!node)return;
  node.classList.remove('shard-spend-pulse');
  // Restart the animation for successive successful purchases on the same tile.
  void node.offsetWidth;
  node.classList.add('shard-spend-pulse');
 }
 for(const node of [tile,wallet,front])pulse(node);
 if(tile){
  tile.querySelector('.shard-spend-feedback')?.remove();
  const fx=doc.createElement('span');fx.className='shard-spend-feedback';fx.setAttribute('aria-hidden','true');
  const debit=doc.createElement('span');debit.className='shard-spend-debit';const crystal=doc.createElement('i');crystal.className='meta-crystal';debit.append(crystal,doc.createTextNode('−'+result.cost));fx.append(debit);
  for(let i=0;i<7;i++){
   const shard=doc.createElement('i');shard.className='shard-spend-spark';const a=i*Math.PI*2/7;
   shard.style.setProperty('--spend-dx',Math.round(Math.cos(a)*(24+i%3*5))+'px');shard.style.setProperty('--spend-dy',Math.round(Math.sin(a)*(21+i%2*7))+'px');shard.style.setProperty('--spend-rotate',Math.round(a*180/Math.PI)+'deg');fx.append(shard);
  }
  tile.append(fx);setTimeout(()=>fx.remove(),1000);
 }
 return true;
}
