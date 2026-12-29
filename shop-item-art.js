// Faceted illustrated inventory miniatures, designed for the Halflight shop.
let instance=0;
const potion={
 flask:{body:'#a71f49',lit:'#ff738f',shine:'#ffc4ca',bottle:'M17 10h14v7l8 8 2 6-2 11H9L7 31l2-6 8-8z',liquid:'M10 28h28l1 5-2 7H11l-2-7z',cap:'M17 5h14v6H17z',mark:'M20 25h8v5h5v7h-5v5h-8v-5h-5v-7h5z'},
 iron:{body:'#44794a',lit:'#a3cf74',shine:'#e3edac',bottle:'M18 9h12v10l7 4 4 9-5 10H12L7 32l4-9 7-4z',liquid:'M11 27h26l2 5-5 8H14l-5-8z',cap:'M16 4h16v7H16z',mark:'M24 24l9 5v8l-9 5-9-5v-8zM24 28v10m-5-5h10'},
 ember:{body:'#ad391a',lit:'#f29438',shine:'#ffd58a',bottle:'M19 7h10v17l7 4 2 10-6 5H15l-5-5 2-10 7-4z',liquid:'M13 29h22l1 8-6 4H17l-5-4z',cap:'M17 4h14v6H17z',mark:'M24 26q-8 7-4 10-5-1-5-4-3 7 5 10 12 2 12-7-1-4-5-6 1 5-2 6z'},
 haste:{body:'#b96318',lit:'#ffca51',shine:'#fff4bd',bottle:'M20 8h8v6l8 6v6l4 6-6 10H14L8 32l4-6v-6l8-6z',liquid:'M15 25h18l5 7-5 8H15l-5-8z',cap:'M18 4h12v6H18z',mark:'M27 23l-10 10h7l-3 8 12-12h-8z'},
 stoneblood:{body:'#315b95',lit:'#76b6eb',shine:'#cceeff',bottle:'M18 9h12v7l10 8v17l-7 3H15l-7-3V24l10-8z',liquid:'M10 27l8-3 9 4 11-2v14l-6 2H16l-6-2z',cap:'M17 4h14v7H17z',mark:'M17 30l7-7 8 7-3 11H20zM24 24l-2 10 7 7'},
 focus:{body:'#6941a1',lit:'#b588f4',shine:'#efd5ff',bottle:'M20 8h8v8l7 11v11l-7 6h-8l-7-6V27l7-11z',liquid:'M16 27h16v10l-5 5h-6l-5-5z',cap:'M18 4h12v6H18z',mark:'M18 27h12M18 39h12M20 28l4 5-4 5m8-10-4 5 4 5'},
 fortune:{body:'#b58618',lit:'#ffe36d',shine:'#fff6bb',bottle:'M17 9h14v7q11 5 12 17l-7 10H12L5 33q1-12 12-17z',liquid:'M8 29h32l1 4-6 8H13l-6-8z',cap:'M15 4h18v7H15z',mark:'M24 22l3 8 9 1-7 6 2 8-7-5-7 5 2-8-7-6 9-1z'},
 elixir:{body:'#b43e6f',lit:'#fa92bb',shine:'#fff1ec',bottle:'M19 9h10v9q14 1 13 12-1 10-15 14h-6Q7 40 6 30 5 19 19 18z',liquid:'M8 28q8-3 16 0t16 0q2 11-15 14Q8 39 8 28z',cap:'M17 4h14v7H17z',mark:'M24 36l-7-7q-4-7 3-7l4 4 4-4q7 0 3 7z'}
};
const sigil={
 split:{color:'#7eefff',stone:'#204d56',shape:'M24 3l16 9 3 25-19 9L5 37 8 12z',rune:'M24 38V10m0 0-6 9m6-9 6 9M24 24L12 13m0 0v8m0-8h8M24 24l12-11m0 0v8m0-8h-8'},
 echo:{color:'#c7ff69',stone:'#41511e',shape:'M24 3l17 8 4 15-10 17H13L3 26 7 11z',rune:'M12 30l9-17 10 17 7-13M14 30h-5v-6M34 17h4v8M20 16l4-3 2 4'},
 blood:{color:'#ff70ad',stone:'#671f46',shape:'M24 3l16 10 3 16-19 17L5 29 8 13z',rune:'M24 11Q13 26 13 31a11 11 0 0 0 22 0q0-5-11-20zM24 23v14m-6-7h12'},
 sunward:{color:'#98c9ff',stone:'#253e64',shape:'M8 10l16-7 16 7 4 16-20 20L4 26z',rune:'M24 11l12 5v10q-4 9-12 14-8-5-12-14V16zM24 17v17m-7-9h14'},
 keen:{color:'#ffe182',stone:'#62461f',shape:'M24 3l17 12v20l-17 11L7 35V15z',rune:'M24 9v30M9 24h30M24 15l9 9-9 9-9-9zM24 20l4 4-4 4-4-4z'}
};
const detailedPotionIds=Object.freeze(['haste','stoneblood','focus','fortune','elixir']);
const detailedSigilIds=Object.freeze(['split','echo','blood','sunward','keen']);
export function detailedShopArt(item){
 const potionIndex=detailedPotionIds.indexOf(item?.potion);
 if(potionIndex>=0)return {column:potionIndex,row:0};
 const sigilIndex=detailedSigilIds.indexOf(item?.sigil);
 return sigilIndex>=0?{column:sigilIndex,row:1}:null;
}
export function illustratedShopIcon(item){
 const detailed=detailedShopArt(item);
 if(detailed){
  const el=document.createElement('i');el.className='item-icon illustrated-shop-icon';el.setAttribute('aria-hidden','true');
  el.style.backgroundImage='url(./art/loot-shop-detailed.png)';
  el.style.backgroundSize='500% 200%';
  el.style.backgroundPosition=(detailed.column*25)+'% '+(detailed.row*100)+'%';
  return el;
 }
 const p=potion[item?.potion],s=sigil[item?.sigil];if(!p&&!s)return null;
 const id='shop-art-'+(++instance),el=document.createElement('i');el.className='item-icon illustrated-shop-icon';el.setAttribute('aria-hidden','true');
 const defs=p?`<linearGradient id="${id}-glass" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f0f8ff" stop-opacity=".82"/><stop offset=".38" stop-color="#8eb5be" stop-opacity=".32"/><stop offset=".7" stop-color="#1a3445" stop-opacity=".84"/><stop offset="1" stop-color="#172323"/></linearGradient><linearGradient id="${id}-fluid" x2="0" y2="1"><stop stop-color="${p.lit}"/><stop offset=".46" stop-color="${p.body}"/><stop offset="1" stop-color="#1c1825"/></linearGradient><linearGradient id="${id}-cap"><stop stop-color="#6b4b28"/><stop offset=".4" stop-color="#ddba70"/><stop offset="1" stop-color="#49321e"/></linearGradient>`:`<radialGradient id="${id}-stone"><stop stop-color="${s.stone}"/><stop offset=".65" stop-color="#20262c"/><stop offset="1" stop-color="#0e131a"/></radialGradient><radialGradient id="${id}-light"><stop stop-color="${s.color}" stop-opacity=".32"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></radialGradient>`;
 const image=p?`<ellipse cx="24" cy="44" rx="19" ry="3" fill="#000" opacity=".45"/><path d="${p.body===null?'':p.bottle}" fill="url(#${id}-glass)" stroke="#151d24" stroke-width="2"/><path d="${p.liquid}" fill="url(#${id}-fluid)" stroke="${p.body}" stroke-width=".7"/><path d="M12 25l1-4 6-5V10h3v8l-6 5-2 9-3 1z" fill="#ecfaff" opacity=".6"/><path d="M32 20l4 5 2 10-3 4" fill="none" stroke="#d0e5ed" stroke-opacity=".35" stroke-width="1.5"/><path d="${p.cap}" fill="url(#${id}-cap)" stroke="#30251d" stroke-width="1.4"/><path d="M19 7h10" stroke="#f7d998" stroke-width=".8"/><path d="${p.mark}" fill="${p.shine}" fill-opacity=".32" stroke="${p.shine}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15" cy="31" r="1.2" fill="${p.shine}" opacity=".78"/><circle cx="31" cy="36" r=".8" fill="${p.shine}" opacity=".7"/>`:`<ellipse cx="24" cy="44" rx="17" ry="3" fill="#000" opacity=".5"/><circle cx="24" cy="24" r="23" fill="url(#${id}-light)"/><path d="${s.shape}" fill="url(#${id}-stone)" stroke="#111723" stroke-width="2.4"/><path d="M8 12l16-9 16 9-6 4H14z" fill="#a0a5a5" opacity=".32"/><path d="M5 28l8 7 11 11 10-8 9-9-9 5-10 8-13-8z" fill="#050b10" opacity=".8"/><path d="${s.shape}" fill="none" stroke="${s.color}" stroke-opacity=".55" stroke-width="1.2"/><path d="M24 8l12 7 2 17-14 10-14-10 2-17z" fill="none" stroke="${s.color}" stroke-opacity=".35" stroke-width=".9"/><path d="${s.rune}" fill="none" stroke="${s.color}" stroke-width="5" stroke-opacity=".18" stroke-linecap="round" stroke-linejoin="round"/><path d="${s.rune}" fill="none" stroke="${s.color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 16l3 3m22 13-3 3M16 38l2-3M31 10l1 3" fill="none" stroke="#c9d0dd" stroke-opacity=".5"/>`;
 el.innerHTML=`<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs}</defs>${image}</svg>`;
 return el;
}
