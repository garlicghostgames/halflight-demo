// World effects share a motion preference. Check the live query result so
// changing it mid-run takes effect without reconnecting the party.
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export const reducedEffects=()=>!!reduced?.matches;
export const densityFor=density=>Math.max(0,Math.min(reducedEffects()?.24:1,density));

// A delayed edge of glimmering debris, with an elliptical footprint and a
// transparent center. Each particle follows its own fixed trajectory as the
// budget changes. The same phase can be drawn directly on late guest frames.
export function scatterLight(c,x,y,phase,seed,color,radius,count,density){
  if(phase<=0||phase>=1||density<.43||reducedEffects())return;
  const n=Math.floor(count*Math.min(1,(density-.4)/.6));
  if(!n)return;
  const turn=(seed??0)*.745;
  c.save();c.shadowBlur=0;c.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){
    const lag=(i*.347)%1*.27,life=.47+(i*.723)%1*.26;
    const u=(phase-lag)/life;
    if(u<=0||u>=1)continue;
    const sign=i%2?1:-1,s=i*2.39996+turn,drift=sign*u*.35;
    const length=radius*(.72+(i*.617)%1*.36),r=length*(1-(1-u)**3);
    const dx=Math.cos(s+drift),dy=Math.sin(s+drift);
    const ax=Math.round(x+dx*r),ay=Math.round(y+dy*r*.48-4-(9+i%6*3)*u+8*u*u);
    const fade=Math.sin(Math.PI*u),bright=(1-u)*.62+.35;
    c.globalAlpha=fade*bright;c.fillStyle=color;
    c.fillRect(ax,ay,2,1);
    if(i%3===0){
      c.fillRect(ax,ay-1,1,4);
      c.fillStyle='#fff9c8';c.fillRect(ax-1,ay,4,1);
    }else{
      c.globalAlpha*=.52;
      c.fillRect(ax-Math.round(dx*(1+fade*4)),ay-Math.round(dy*2)+1,1,1);
    }
  }
  c.restore();
}

// Continuous variation between lightning displacements keeps branching
// discharges lively without rebuilding a completely different bolt each frame.
export function fluidNoise(hash,index,phase){
  if(reducedEffects())return hash(index);
  const step=Math.floor(phase),u=phase-step,s=u*u*(3-2*u);
  return hash(index+step*97)*(1-s)+hash(index+(step+1)*97)*s;
}

// Set glints stay within the hero's footprint and never resemble a damage ring.
// Four sparks represent the armor. The matching weapon adds a second, rising trail.
const colors={
 wayfarer:'#f5bf72',ironbound:'#9fbfff',cinderpeak:'#ff753f',frostwing:'#c7edff',
 hart:'#85e897',wolfjaw:'#ff4761',moonwitch:'#c190f8',sunspire:'#ffe388',
 raven:'#b98f71',tidescale:'#54e3f1',lotus:'#ff94d1',wraith:'#ac74ff',phoenix:'#ff963f'
};
export function armorGlow(c,hero,p,t,density=1){
 const color=colors[hero.armorSet];
 if(!color||hero.rolling||hero.down||reducedEffects()||density<.42)return;
 const enhanced=hero.matchedWeapon,phase=t*.29+(hero.name?.length??0)*.23;
 const n=Math.ceil((enhanced?9:4)*density);
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<n;i++){
   const rise=(phase+i*.618034)%1,a=i*2.4+t*.84;
   const d=12+rise*9,alpha=Math.sin(rise*Math.PI);
   const x=Math.round(p.x+Math.cos(a)*d),y=Math.round(p.y+Math.sin(a)*d*.34-rise*(i>=4?44:19));
   c.fillStyle=color;c.globalAlpha=.18*alpha;c.fillRect(x-2,y-2,5,5);
   c.globalAlpha=.86*alpha;c.fillRect(x-1,y,3,1);
   c.fillRect(x,y-1,1,3);
   if(enhanced){c.fillStyle='#fff1ce';c.fillRect(x,y,1,1);}
 }
 c.restore();
}
