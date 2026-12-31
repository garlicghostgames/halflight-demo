import {drawShrine,drawShrineGround,obeliskTitle} from './shrine-art.js?build=portfolio-demo-moonlit-133';

export function createShrinePanel({command,stopInput}){
  const dialog=document.createElement('dialog');
  dialog.id='shrine-dialog';
  dialog.setAttribute('aria-labelledby','shrine-name');
  dialog.innerHTML=`<div class="shrine-inner">
    <header><canvas width="156" height="126" aria-hidden="true"></canvas>
      <div><p class="eyebrow"></p><h2 id="shrine-name"></h2><small>For this expedition</small></div></header>
    <section><strong>Blessing</strong><p class="gift"></p></section>
    <section class="price"><strong>Sacrifice</strong><p class="cost"></p></section>
    <p class="reason" role="status"></p>
    <footer><button class="plain">Leave</button><button class="gold">Accept</button></footer>
  </div>`;
  document.body.append(dialog);
  const [leave,accept]=dialog.querySelectorAll('button');
  const q=s=>dialog.querySelector(s),ctx=q('canvas').getContext('2d');
  let seen='',current=null,sent=false,stamp=0,axis=0,frame=0,timeout;
  function close(){
    if(!dialog.open)return;
    dialog.close();cancelAnimationFrame(frame);clearTimeout(timeout);current=null;sent=false;
    stopInput(true);
  }
  function redraw(now){
    if(!current||!dialog.open)return;
    ctx.clearRect(0,0,156,126);ctx.imageSmoothingEnabled=false;
    drawShrineGround(ctx,78,108,current.site,false);
    drawShrine(ctx,78,108,current.site,now/1000,false);
    frame=requestAnimationFrame(redraw);
  }
  function sync(packet,me){
    const n=packet.nearby;
    if(!n?.offer||!n.visit||n.kind!=='offering'||me.down||packet.completed||packet.wipe||packet.campfireVote){
      if(dialog.open)close();return;
    }
    const visit=packet.runId+'/'+n.visit;
    if(visit===seen){
      // A new price is never substituted under the user's finger.
      if(dialog.open&&current.key!==n.offer.key){
        accept.disabled=true;leave.focus();q('.reason').textContent=current.site.cursed?'The cleansing cost or blessing changed. Leave and try again.':'The offer changed. Leave and inspect the Obelisk again.';
      }
      return;
    }
    if(dialog.open)close();
    seen=visit;
    const site=packet.progress.shrines.find(s=>s.id===n.id);
    if(!site)return;
    current={site,key:n.offer.key,runId:packet.runId};
    dialog.dataset.cursed=String(site.cursed);
    dialog.dataset.zone=site.zone;
    q('.eyebrow').textContent=site.cursed?'Cleansing':'Sacred Obelisk';
    q('h2').textContent=obeliskTitle(site.name);q('.gift').textContent=n.offer.reward;
    q('.cost').textContent=n.offer.cost;
    q('.reason').textContent=n.offer.blocked||'You can leave and return for this offer.';
    accept.disabled=!!n.offer.blocked;
    if(site.cursed){
      accept.setAttribute('aria-label','Cleanse Cursed Obelisk');
      accept.setAttribute('aria-describedby','shrine-cost');
      q('.price').id='shrine-cost';
    }else{
      accept.removeAttribute('aria-label');
      accept.removeAttribute('aria-describedby');
    }
    accept.textContent=site.cursed?'Cleanse':'Pray';
    stamp=performance.now();axis=0;
    dialog.showModal();leave.focus({preventScroll:true});stopInput(true);
    frame=requestAnimationFrame(redraw);
  }
  async function confirm(){
    if(!current||sent||accept.disabled||performance.now()-stamp<240)return;
    const pending=current;
    sent=true;accept.disabled=true;q('.reason').textContent=pending.site.cursed?'Cleansing…':'Awaiting the Obelisk…';
    const failed=()=>{
      if(current!==pending)return;
      q('.reason').textContent=pending.site.cursed?'Cleansing could not be confirmed. Leave and try again.':'The offering could not be confirmed. Leave and inspect it again.';
      leave.focus();
    };
    timeout=setTimeout(failed,4000);
    try{await command('shrine',{id:pending.site.id,key:pending.key,runId:pending.runId});}
    catch{failed();}
  }
  leave.onclick=close;accept.onclick=confirm;
  dialog.oncancel=e=>{e.preventDefault();close();};
  function choose(right){(right&&!accept.disabled?accept:leave).focus({preventScroll:true});}
  function activate(){if(document.activeElement===accept){if(current&&!sent&&!accept.disabled&&performance.now()-stamp>=240)accept.click();}else leave.click();}
  function keyboard(e){
    if(e.code==='Tab')return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return;
    if(e.code==='Escape')close();
    else if(e.code==='ArrowRight'||e.code==='KeyD')choose(true);
    else if(e.code==='ArrowLeft'||e.code==='KeyA')choose(false);
    else if(e.code==='Enter'||e.code==='Space')activate();
  }
  function pad(tokens,x,interact){
    const side=Math.abs(x)>.6?Math.sign(x):0;
    if(tokens.has('button:1'))leave.click();
    else if(tokens.has('button:15')||side===1&&side!==axis)choose(true);
    else if(tokens.has('button:14')||side===-1&&side!==axis)choose(false);
    else if((interact||tokens.has('button:0'))&&performance.now()-stamp>260)activate();
    axis=side;
  }
  return {dialog,close,sync,keyboard,pad};
}
