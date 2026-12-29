
const hues={wolf:'#9b87ef',husk:'#b2d475',wisp:'#78d8f5',bat:'#b98afa',spider:'#d0cb96',knight:'#b798ee',brute:'#e2a069',boss:'#e9857f'};
const clamp=v=>Math.max(0,Math.min(1,v));
const tau=Math.PI*2;
export function summonProgress(enemy,time){
  if(!Number.isFinite(enemy.summonAt)||!Number.isFinite(enemy.summonUntil)||enemy.summonUntil<=enemy.summonAt)return 1;
  return clamp((time-enemy.summonAt)/(enemy.summonUntil-enemy.summonAt));
}
export function summonReveal(progress){const u=clamp((progress-.20)/.65);return u*u*(3-2*u);}
// Draw a ritual ring, prismatic cracks, rising embers and thin shadow ribbons.
// Everything is in the native isometric view, with an elliptical floor seal.
export function summonGround(c,x,y,enemy,u){
  if(u>=1)return;
  const boss=enemy.kind==='boss',large=boss||enemy.guardian,s=large?1.65:1;
  const color=enemy.guardian?.color??hues[enemy.kind]??'#b3a1ee';
  const open=Math.sin(Math.PI*clamp(u/.86)),fade=Math.min(1,(1-u)*5),radius=(7+21*Math.min(1,u*4))*s;
  c.save();c.translate(x,y);c.globalAlpha=fade;
  c.beginPath();c.ellipse(0,0,radius,radius*.44,0,0,tau);c.fillStyle='#0a09179a';c.fill();
  const glow=c.createRadialGradient(0,-5,0,0,-5,radius*1.65);glow.addColorStop(0,color+'a0');glow.addColorStop(.52,color+'35');glow.addColorStop(1,color+'00');c.fillStyle=glow;c.fillRect(-radius*1.7,-radius*1.7,radius*3.4,radius*2.2);
  c.strokeStyle=color;c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,radius,radius*.43,0,0,tau);c.stroke();
  c.globalAlpha=fade*.75;c.strokeStyle='#f6eaff';c.setLineDash([2,4]);c.lineDashOffset=-u*32;c.beginPath();c.ellipse(0,0,radius*.73,radius*.30,0,0,tau);c.stroke();c.setLineDash([]);
  for(let i=0;i<10;i++){
    const a=i*tau/10+u*.75,dx=Math.cos(a)*radius*.83,dy=Math.sin(a)*radius*.36;
    c.fillStyle=i%2?color:'#efe2ff';c.fillRect(Math.round(dx),Math.round(dy),2,2);
    c.beginPath();c.moveTo(dx,dy);c.lineTo(dx*.72-2,dy*.72+1);c.strokeStyle=color;c.stroke();
  }
  // A few sharply edged pixel fragments spiral up as the body materializes.
  for(let i=0;i<(large?34:22);i++){
    const v=(u*1.35+i*.618)%1,a=i*2.399+u*5.9,rr=radius*(1-v*.70);
    const xx=Math.cos(a)*rr,yy=Math.sin(a)*rr*.38-v*(large?60:39)*open;
    c.globalAlpha=Math.sin(v*Math.PI)*fade*.94;c.fillStyle=i%4===0?'#fff3df':color;
    c.fillRect(Math.round(xx),Math.round(yy),i%3===0?2:1,i%4===0?3:1);
  }
  c.restore();
}
