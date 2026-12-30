
(()=>{const list=document.querySelector('#class-picks'),details=document.querySelector('#class-details'),play=document.querySelector('#front-play');if(!list||!details||!play||list.closest('.hf-carousel')||!matchMedia('(pointer:coarse)').matches)return;
 const mq=matchMedia('(pointer:coarse) and (max-width:1100px),(pointer:coarse) and (orientation:landscape) and (max-height:620px)');
 const cards=()=>[...list.querySelectorAll('.class-card')], wrap=document.createElement('div');wrap.className='hf-carousel';list.before(wrap);
 const prev=document.createElement('button'),next=document.createElement('button'),cap=document.createElement('p'),confirm=document.createElement('button'),status=document.createElement('p');
 for(const [b,label,glyph] of [[prev,'Previous hero','‹'],[next,'Next hero','›']]){b.className='hf-carousel-arrow';b.type='button';b.setAttribute('aria-label',label);b.textContent=glyph}
 confirm.type='button';confirm.className='hf-hero-confirm';status.className='hf-carousel-status';status.setAttribute('role','status');cap.className='hf-carousel-caption';wrap.append(prev,list,next,cap,confirm,status);
 let index=0,allowClick=false,active=false,pendingId='',timer=0,confirmed='';
 const key='halflight-demo-last-confirmed-hero';
 const safeGet=()=>{try{return localStorage.getItem(key)||''}catch{return ''}};
 const safeSet=id=>{try{localStorage.setItem(key,id);return true}catch{return false}};
 function message(s='',error=false){status.textContent=s;status.dataset.error=String(error)}
 function name(c){return c.querySelector('span')?.textContent||c.dataset.classId}
 function visible(){return mq.matches&&play.dataset.selection==='true'&&!play.hidden}
 function slots(){const a=cards();if(!a.length)return;for(const c of a){c.removeAttribute('data-carousel-slot');if(!c.querySelector('.hf-selected-mark')){let mark=document.createElement('i');mark.className='hf-selected-mark';mark.setAttribute('aria-hidden','true');mark.textContent='✓';c.append(mark)}}
 [-2,-1,0,1,2].forEach((v,i)=>{a[(index+v+a.length)%a.length].dataset.carouselSlot=String(i)});cap.textContent=(index+1)+' / '+a.length+' · Swipe or tap arrows'}
 function sync(){if(!visible()){active=false;return}const a=cards();if(!a.length)return;let found=a.findIndex(c=>c.dataset.classId===details.dataset.classId);if(found>=0)index=found;slots();const c=a[index],chosen=a.find(x=>x.getAttribute('aria-pressed')==='true');let selected=chosen===c;
 if(pendingId&&chosen?.dataset.classId===pendingId){confirmed=pendingId;pendingId='';clearTimeout(timer);const saved=safeSet(confirmed);message(saved?'✓ '+name(chosen)+' selected':'Selected; this device could not remember the choice.',!saved)}
 if(pendingId){confirm.disabled=true;confirm.textContent='Selecting…';return}
 confirm.disabled=selected||c.disabled||c.dataset.taken==='true'||(c.dataset.locked==='true'&&c.dataset.unlockable!=='true');
 confirm.textContent=selected?'✓ Selected':c.dataset.taken==='true'?'Unavailable · Taken':c.dataset.locked==='true'?(c.dataset.unlockable==='true'?'Unlock · 1 token':'Locked · Earn a token'):'Select '+name(c);
 if(!active){active=true;confirmed=safeGet();let last=a.find(x=>x.dataset.classId===confirmed&&x.dataset.selectable==='true'&&!x.disabled);if(last&&!chosen){index=a.indexOf(last);slots();last.focus({preventScroll:true});choose(last,true)}else if(confirmed&&!last)message('Last hero unavailable. Choose another.',true)}
 }
 function choose(card,restore=false){if(card.disabled||card.dataset.taken==='true'||(card.dataset.locked==='true'&&card.dataset.unlockable!=='true')){message('Hero unavailable. Choose an unlocked hero.',true);return}
 if(card.dataset.locked==='true'){allowClick=true;card.click();allowClick=false;return}
 if(card.dataset.selectable!=='true'){message('Hero unavailable. Choose another.',true);return}
 if(card.getAttribute('aria-pressed')==='true'){sync();return}
 pendingId=card.dataset.classId;message(restore?'Restoring last selected hero…':'Confirming selection…');
 allowClick=true;card.click();allowClick=false;sync();
 if(pendingId){clearTimeout(timer);timer=setTimeout(()=>{if(pendingId){pendingId='';message('Selection not confirmed. Try again.',true);sync()}},4500)}
 }
 function preview(card){const a=cards();let i=a.indexOf(card);if(i<0)return;index=i;slots();card.focus({preventScroll:true});card.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'touch'}));if(!pendingId)message('');sync()}
 function step(dir){let a=cards();if(!a.length||pendingId)return;preview(a[(index+dir+a.length)%a.length])}
 prev.onclick=()=>step(-1);next.onclick=()=>step(1);confirm.onclick=()=>choose(cards()[index]);
 list.addEventListener('click',e=>{const card=e.target.closest('.class-card');if(!card||!visible()||allowClick)return;e.preventDefault();e.stopImmediatePropagation();if(!pendingId)preview(card)},true);
 let start=null;wrap.addEventListener('touchstart',e=>{const t=e.changedTouches[0];start={x:t.clientX,y:t.clientY}},{passive:true});wrap.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.25){if(e.cancelable)e.preventDefault();step(dx<0?1:-1)}},{passive:false});
 new MutationObserver(sync).observe(details,{attributes:true,attributeFilter:['data-class-id','data-status']});
 new MutationObserver(sync).observe(list,{attributes:true,subtree:true,attributeFilter:['aria-pressed','data-selectable','data-locked','data-taken','disabled']});
 new MutationObserver(()=>{if(!visible())active=false;else setTimeout(sync,0)}).observe(play,{attributes:true,attributeFilter:['data-selection','hidden']});mq.addEventListener('change',sync);sync();
})();
