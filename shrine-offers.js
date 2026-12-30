import {BAG_LIMIT, RARITIES, SLOTS, distance, seeded} from './world.js?build=portfolio-demo-inventory-128';
import {CARDS, cardMaxRank, cardRank, cardText, eligibleCards} from './upgrades.js?build=portfolio-demo-inventory-128';
import {bagSlotsUsed} from './market.js?build=portfolio-demo-inventory-128';
import {GEAR_SLOTS, applyUniqueBonus, rollGearBase} from './gear-bases.js?build=portfolio-demo-inventory-128';
import {rollGearStats} from './gear-stats.js?build=portfolio-demo-inventory-128';

const blessings={power:[5,14],guard:[4,10],vital:[18,48]};
const names={power:'Power',guard:'Guard',vital:'Vitality'};
const relicNames={forest:'Thornwoven',cave:'Gloam',coast:'Tideblessed',cinder:'Emberforged'};
const pick=(pool,random)=>pool[Math.floor(random()*pool.length)];
const itemLabel=i=>i.name+' ('+(RARITIES[i.rarity]?.name??'gear')+', '+(i.slot.startsWith('ring')?'Ring':SLOTS[i.slot])+') · '+
  Object.keys(names).filter(k=>i[k]).map(k=>'+'+i[k]+' '+names[k]).join(', ');

// A short change detector for the confirmation dialog. Authority always
// comes from the stored host-side terms and a fresh eligibility check.
function mix(value,n=0x811c9dc5){
  for(const c of value)n=Math.imul(n^c.charCodeAt(0),0x01000193);
  return (n^(n>>>16))>>>0;
}
const hex=n=>n.toString(16).padStart(8,'0');
function spareGear(p){
  const valid=i=>i&&Object.hasOwn(SLOTS,i.slot)&&!i.potion&&!i.starterAward&&!i.weaponId;
  const bag=p.bag.filter(valid);
  return bag.length+Object.values(p.equipment).filter(valid).length>1?bag:[];
}
function rollTerms(run,p,site){
  const salt=mix(JSON.stringify([run.seed,site.zone,site.id,p.id,p.classId]));
  const random=seeded(Math.imul(salt,0x9e3779b9));
  const stat=pick(Object.keys(blessings),random);
  const plain={reward:{stat,amount:blessings[stat][0]},cost:{}};
  if(!site.cursed)return plain;

  const ability=pick(eligibleCards(p).filter(c=>c.ability),random);
  const gear=spareGear(p);
  const choices=['stat'];
  if(ability)choices.push('ability');
  const full=bagSlotsUsed(p.bag)>=BAG_LIMIT;
  if(!full||gear.length)choices.push('item');
  const type=pick(choices,random);
  let reward={stat,amount:blessings[stat][1]};
  if(type==='ability')reward={card:ability.id};
  if(type==='item'){
    const slot=pick(GEAR_SLOTS,random),rarity=random()<.2?4:3;
    const base=rollGearBase(slot,rarity,relicNames[site.zone]??'Hallowed',random());
    const item=applyUniqueBonus(rollGearStats({id:salt,slot,rarity,classId:p.classId,...base},run.seed,p.level));
    reward={item};
  }
  const owned=Object.keys(p.upgradeRanks).filter(id=>CARDS[id]&&cardRank(p,id)>0&&id!==reward.card);
  const prices=['stat'];
  if(reward.stat!=='vital')prices.push('health');
  if(owned.length)prices.push('card');
  if(gear.length)prices.push('gear');
  const price=full&&reward.item?'gear':pick(prices,random);
  let cost;
  if(price==='gear')cost={item:{...pick(gear,random)}};
  else if(price==='card')cost={card:pick(owned,random)};
  else if(price==='health')cost={health:12};
  else{
    const loss=pick(['guard','power'].filter(id=>id!==reward.stat),random);
    cost={stat:loss,amount:loss==='power'?-3:-2};
  }
  return {reward,cost};
}

// Lock the draw on first inspection. A player may walk away, move gear or
// gain ranks. Those actions never replace the randomly selected terms.
export function shrineOffer(run,p,site){
  if(!site||site.kind!=='offering'||p.claimedShrines?.includes(site.id))return null;
  const quotes=p.shrineQuotes??=new Map();
  if(!quotes.has(site.id))quotes.set(site.id,rollTerms(run,p,site));
  const {reward:r,cost:c}=quotes.get(site.id);
  let reward,cost='None',blocked;
  if(c.item){
    cost='Sacrifice '+itemLabel(c.item)+' from your pack';
    if(!spareGear(p).some(i=>i.id===c.item.id&&itemLabel(i)===itemLabel(c.item)))
      blocked='Keep the named piece in your pack and at least one other piece of armor or jewelry.';
  }else if(c.card){
    const rank=cardRank(p,c.card);
    cost='Sacrifice '+CARDS[c.card].name+' ('+(rank===1?'rank 1':'all '+rank+' ranks')+')';
    if(!rank)blocked='The selected card is no longer in your deck.';
  }else if(c.health)cost='Lose '+c.health+'% of maximum HP for this run';
  else if(c.stat)cost='Lose '+(-c.amount)+' '+names[c.stat]+' for this run';
  if(r.item){
    reward=itemLabel(r.item);
    if(!c.item&&bagSlotsUsed(p.bag)>=BAG_LIMIT)blocked='Free one slot in your pack.';
  }else if(r.card){
    const rank=cardRank(p,r.card),next=Math.min(rank+2,cardMaxRank(r.card));
    reward=CARDS[r.card].name+' · Rank '+rank+' → '+next+' · '+cardText(r.card,next);
    if(!eligibleCards(p).some(card=>card.id===r.card))blocked='This ability no longer fits your deck or is unavailable.';
  }else reward='+'+r.amount+' '+names[r.stat]+' for this run';
  if((r.card||c.card)&&p.upgradeOffer)blocked='Resolve your pending level-up choice first.';
  const terms=JSON.stringify([run.runId,p.id,site.id,reward,cost,c.item?.id,c.health?p.maxHp:null,blocked]);
  const key=hex(mix(terms))+hex(mix(terms,0x85ebca6b));
  return {id:site.id,title:site.name,reward,cost,key,...(blocked?{blocked}:{})};
}

export function applyShrineOffer(run,p,site,key){
  if(!p?.connected||p.down||p.traverse||run.wipe||run.campfireVote||run.completed||run.players.get(p.id)!==p||
    !site||site.zone!==p.zone||!(distance(p,site)<2.5)||!p.shrineQuotes?.has(site.id))return false;
  const quote=shrineOffer(run,p,site);
  if(!quote||quote.blocked||quote.key!==key)return false;
  const {cost,reward}=p.shrineQuotes.get(site.id),stats=p.shrineStats;
  if(cost.item)p.bag.splice(p.bag.findIndex(i=>i.id===cost.item.id),1);
  if(cost.card){
    delete p.upgradeRanks[cost.card];
    if(CARDS[cost.card].ability){
      run.abilityActors=run.abilityActors.filter(a=>a.owner!==p.id||a.cardId!==cost.card);
      if(p.abilityRuntime){
        delete p.abilityRuntime.counts?.[cost.card];
        delete p.abilityRuntime.orbits?.[cost.card];
        if(cost.card==='radiant-pulse')delete p.abilityRuntime.sun;
      }
    }
  }
  if(cost.health)stats.health*=1-cost.health/100;
  if(cost.stat)stats[cost.stat]+=cost.amount;
  if(reward.stat)stats[reward.stat]+=reward.amount;
  if(reward.item)p.bag.push({...reward.item,id:run.next++});
  if(reward.card)p.upgradeRanks[reward.card]=Math.min(cardMaxRank(reward.card),cardRank(p,reward.card)+2);
  p.claimedShrines.push(site.id);
  return true;
}
