// Only the public lobby list is paged. The collections use normal document scrolling.
export function setupMenuLayout(){
 const byId=id=>document.getElementById(id),front=byId('front'),play=byId('front-play');
 const narrow=matchMedia('(max-width:999px)');
 function nav(label){
  const node=document.createElement('nav');node.className='menu-pages';
  node.setAttribute('aria-label',label);return node;
 }
 function button(parent,label,action){
  const item=document.createElement('button');item.type='button';
  item.textContent=label;item.onclick=action;parent.append(item);return item;
 }
 function pager(label,anchor){
  const bar=nav(label),counter=document.createElement('span');
  counter.setAttribute('aria-live','polite');bar.classList.add('page-turn');
  let page=0,count=1;
  function step(delta){page=(page+delta+count)%count;requestLayout()}
  const prev=button(bar,'‹',()=>step(-1));prev.setAttribute('aria-label','Previous '+label);
  bar.append(counter);
  const next=button(bar,'›',()=>step(1));next.setAttribute('aria-label','Next '+label);
  anchor.after(bar);
  return (list,size)=>{
   count=Math.max(1,Math.ceil(list.length/size));page=Math.min(page,count-1);
   bar.hidden=count===1;
   const text=(page+1)+' / '+count;
   if(counter.textContent!==text)counter.textContent=text;
   list.forEach((item,i)=>item.toggleAttribute('data-off-page',Math.floor(i/size)!==page));
  };
 }
 const rooms=pager('public lobbies',byId('room-list'));
 let queued=false;
 function requestLayout(){
  if(queued)return;
  queued=true;requestAnimationFrame(layout);
 }
 let lastScreen='';
 function layout(){
  queued=false;if(front.hidden)return;
  const w=innerWidth,h=innerHeight;
  if(!play.hidden)rooms([...byId('room-list').children],narrow.matches?Infinity:Math.max(1,Math.floor((h-535)/58)));
  // Only a new screen or viewport needs fitting. Focus, class previews,
  // presence updates and changing input hints must not move the hit targets.
  const screen=[w,h,play.hidden,play.dataset.selection,play.dataset.chapters,
   byId('lobby-panel').hidden,byId('meta-panel').hidden,byId('cards-panel').hidden,
   byId('save-panel').hidden,byId('save-preview').hidden,document.fonts.status].join('/');
  if(screen===lastScreen)return;
  lastScreen=screen;
  front.style.removeProperty('zoom');
  if(narrow.matches)return;
  if(!byId('cards-panel').hidden||!byId('meta-panel').hidden)return;
  // Measure actual text wrapping, including translated fonts, locked labels and notices.
  // Scale only when the natural layout would exceed the viewport. Never crop controls.
  const natural=Math.max(front.offsetHeight,front.scrollHeight,front.getBoundingClientRect().bottom);
  if(natural>h||front.scrollWidth>w){
   front.style.zoom=String(Math.min((h-6)/natural,(w-4)/front.scrollWidth));
  }
  // At fractional device scales one extra line can wrap after fitting.
  const height=Math.max(front.getBoundingClientRect().bottom,document.documentElement.scrollHeight);
  if(height>h)front.style.zoom=String((Number(front.style.zoom)||1)*(h-8)/height);
 }
 // Watch content changes, not animation frames, page attributes or the zoom we set.
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.type==='childList'?r.target===byId('room-list'):
     (r.target===play||r.target===front||['meta-panel','cards-panel','save-panel','lobby-panel','save-preview'].includes(r.target.id))
     &&r.oldValue!==r.target.getAttribute(r.attributeName)))requestLayout();
 });
 observer.observe(front,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['hidden','data-selection','data-chapters']});
 window.addEventListener('resize',requestLayout);
 document.fonts.ready.then(requestLayout);
 layout();
}
