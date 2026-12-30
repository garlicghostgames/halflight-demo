import {GOLD_GIFTING_ENABLED} from './features.js?build=portfolio-demo-shoreline-127';
import {CLASSES} from './world.js?build=portfolio-demo-shoreline-127';
import {formatExpeditionTime} from './expedition-results.js?build=portfolio-demo-shoreline-127';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const count=n=>n==null?'—':Math.round(n).toLocaleString();
const percent=n=>n==null?'—':Math.round(n*100)+'%';
const metric=(label,value)=>{const node=el('div','result-metric');node.append(el('small',null,label),el('strong',null,value));return node;};
export function renderExpeditionResults(container,packet,{drawPortrait,localReward}={}){
 const data=packet.expeditionResults;
 const heroes=data?.heroes??packet.party??[];
 const title=el('div','result-banner');const h=el('div');h.append(el('p','eyebrow','EXPEDITION RESULTS'),el('h3',null,'Victory through the veil'));
 const clock=el('div','result-clock');clock.append(el('small',null,'TOTAL RUN TIME'),el('strong',null,formatExpeditionTime(data?.elapsed??packet.completed)),el('small',null,'Minutes : seconds'));title.append(h,clock);
 const summary=el('div','result-summary');summary.append(metric('Heroes',count(heroes.length)),metric('Total kills',data?count(heroes.reduce((sum,h)=>sum+h.kills,0)):'—'),metric('Damage dealt',data?count(heroes.reduce((sum,h)=>sum+h.damageDealt,0)):'—'));
 const grid=el('div','result-heroes');
 for(const hero of heroes){
  const role=CLASSES[hero.classId];if(!role)continue;
  const card=el('article','result-hero');card.style.setProperty('--result-accent',role.color);const heading=el('header','result-hero-head');
  if(drawPortrait)heading.append(drawPortrait(hero.classId));
  const names=el('div','result-hero-names');names.append(el('h4',null,hero.name),el('p',null,role.name+(hero.id===packet.me?' · YOU':'')));heading.append(names,el('span','result-level','LV '+hero.level));card.append(heading);
  const combat=el('div','result-metrics');
  for(const [label,value] of [['Kills',hero.kills],['Damage dealt',hero.damageDealt],['Damage taken',hero.damageTaken],['Healing done',hero.healingDone],['Healing received',hero.healingReceived],['Times downed',hero.kos]])combat.append(metric(label,count(value)));
  card.append(combat);
  const c=hero.combat??{}, build=el('div','result-build');
  build.append(el('h5',null,'Final build'));
  const b=el('div','result-metrics');for(const [label,value] of [['Power',count(c.power)],['Health',count(c.maxHealth)],['Guard',count(c.guard)],['Hit damage',count(c.hitDamage)],['Crit chance',percent(c.crit)],['Resistance',percent(c.damageResistance)]])b.append(metric(label,value));
  build.append(b);card.append(build);
  const money=el('div','result-currency');money.append(el('h5',null,'Expedition earnings'));
  const amounts=el('div','result-metrics');for(const [label,value] of [['Gold gained',hero.goldShared==null?null:hero.goldShared+hero.goldPersonal+(GOLD_GIFTING_ENABLED?hero.goldReceived:0)],['Gold spent',hero.goldSpent],...(GOLD_GIFTING_ENABLED?[['Gold gifted',hero.goldGiven]]:[])])amounts.append(metric(label,count(value)));money.append(amounts);
  const local=hero.id===packet.me&&localReward;
  const shards=el('div','result-shards');const icon=el('span','meta-crystal');icon.setAttribute('aria-hidden','true');shards.append(icon,el('strong',null,count(local?local.total:hero.lightshardBase)+' Lightshards'+(!local&&hero.lightshardGainRank?' + Radiance':'')));
  shards.append(el('small',null,local?count(local.loot)+' dropped · '+count(local.conversion)+' gold conversion'+(local.bonus?' · +'+local.bonus+' Radiance':''):count(hero.lightshardLoot)+' dropped · '+count(hero.lightshardConversion)+' converted'+(hero.lightshardGainRank?' · +'+hero.lightshardGainRank*10+'% personal Radiance':'')));
  money.append(shards);card.append(money);grid.append(card);
 }
 const note=el('p','result-note','Gold gained includes your pickups and salvage. Each player collects their own coins. Lightshards for other heroes are shown before their personal Radiance bonus.');
 container.replaceChildren(title,summary,grid,note);
}