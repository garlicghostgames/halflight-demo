export const titleArt=["./ue-emblem-chapter-1.webp","./ue-emblem-chapter-2.webp","./ue-emblem-sol.png","./ue-emblem-type.svg"];
export const replacedTitles=["drowned-coast-preview.png","hollowwood-preview.png","sword-eclipse.png","halflight-logo.svg"];
import { SCORE } from './score.js?build=portfolio-demo-moonlit-133';

export const illustrations=[
 "menu-ring.png",
 
 
 "boon-icons.png",
 "campaign-lock.svg",
 
 "card-gilt.webp",
 "card-icons.png",
 "card-universal.png",
 
 
 "cards-sea.webp",
 
 "cards-wood.webp",
 "coast-strikes.png",
 "coast-moonlit-atlas.png",
 "coast-moonlit-details.png",
 
 
 "deck-sea.webp",
 
 "deck-wood.webp",
 "drowned-coast-preview.png",
 "drowned-coast.webp",
 "forest-ground.png",
 "forest-props.png",
 "halflight-emblem.svg",
 "halflight-logo.svg",
 
 
 
 
 
 
 
 
 
 
 "hero-full-hexer-0.png",
 "hero-full-keeper-0.png",
 "hero-full-ranger-0.png",
 "hero-full-shade-0.png",
 "hero-full-warden-0.png",
 "heroes.png",
 "hollowwood-banner.webp",
 "hollowwood-moonlit-atlas.png",
 "hollowwood-preview.png",
 "hollowwood.png",
 "lightshard.svg",
 
 "loot-arsenal.png",
 "loot-gear.png",
 
 "loot-market.png",
 "loot-regalia-rare.png",
 "loot-regalia.png",
 "loot-relics.png",
 "loot-shop-detailed.png",
 "loot-weapons.png",
 "monsters.png",
 "moonlit-materials.webp",
 "moonlit-props.png",
 "morcant-roots.png",
 "nocturne-enemies.png",
 "nocturne-loot.png",
 "nocturne-nature.png",
 "strike-beasts.png",
 "strike-horrors.png",
 "sword-eclipse.png",
].map(name=>'./art/'+name);
export const soundFiles=[...Object.values(SCORE).flat(),'./sfx/lightshard-clink.mp3',...Array.from({length:5},(_,i)=>'./sfx/loot-hybrid-'+i+'.mp3')];

// Retain compressed tracks until page teardown. Decode effects only once the player enables audio.
const audio=new Map();
export const audioSource=url=>audio.get(url)??url;
export async function loadAudio(url,signal){
 if(audio.has(url))return;
 const response=await fetch(url,{signal,cache:'force-cache'});
 if(!response.ok)throw Error('Cannot load '+url);
 const bytes=await response.blob();
 if(!bytes.size||bytes.type.startsWith('text/'))throw Error('Invalid audio '+url);
 audio.set(url,URL.createObjectURL(bytes));
}
