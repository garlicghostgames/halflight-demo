
(()=>{const front=document.getElementById('front'),player=document.getElementById('music-player'),settings=document.querySelector('#controls .game-settings');if(!front||!player||!settings||document.querySelector('.hf-mobile-logo'))return;

 const logo=document.createElement('div');logo.className='hf-mobile-logo';logo.setAttribute('aria-label','Halflight');
 const original=document.querySelector('#title .game-wordmark');if(!original)return;logo.append(original.cloneNode(true));front.prepend(logo);
 new MutationObserver(()=>{if(front.firstElementChild!==logo)front.prepend(logo)}).observe(front,{childList:true});
})();
