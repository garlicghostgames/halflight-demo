// Compact touch catalogue: tapping a card opens its complete readable details.
// The same source purchase action remains authoritative; preview never buys.
const make=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!=null)node.textContent=text;return node;};
let detail,body,heading,closeButton,opener;
function dialog(){
 if(detail?.isConnected)return detail;
 detail=make('dialog','mobile-catalog-dialog');detail.id='mobile-catalog-detail';
 detail.setAttribute('aria-labelledby','mobile-catalog-title');
 const header=make('header','mobile-catalog-header');heading=make('h2',null,'Details');heading.id='mobile-catalog-title';
 closeButton=make('button','mobile-catalog-close','Close');closeButton.type='button';
 closeButton.addEventListener('click',()=>detail.close());header.append(heading,closeButton);
 body=make('div','mobile-catalog-body');detail.append(header,body);
 detail.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});});
 detail.addEventListener('click',event=>{if(event.target===detail)detail.close();});
 document.body.append(detail);return detail;
}
export function compactCatalogTile(tile,{name,summary,fields,buy}){
 const badge=make('span','mobile-catalog-summary',summary);
 const preview=make('button','mobile-catalog-preview');preview.type='button';
 preview.setAttribute('aria-label','View '+name+' details');preview.setAttribute('aria-haspopup','dialog');
 preview.addEventListener('click',()=>{
  const panel=dialog();opener=preview;heading.textContent=name;body.replaceChildren();
  body.style.setProperty('--card-color',tile.style.getPropertyValue('--card-color')||tile.style.getPropertyValue('--meta-color')||'#e4bd82');
  for(const field of fields){if(!field)continue;const copy=field.cloneNode(true);copy.removeAttribute('id');body.append(copy);}
  if(buy){const action=buy.cloneNode(true);action.removeAttribute('data-buy-card');action.removeAttribute('data-buy-meta');
   action.addEventListener('click',()=>{if(buy.disabled)return;panel.close();preview.focus({preventScroll:true});buy.click();});body.append(action);}
  panel.showModal();closeButton.focus({preventScroll:true});
 });
 tile.append(badge,preview);
}
