// Tiny pre-baked light cookies and shafts. This is the visual pass only.
// Interaction ranges and the original animated glints keep their own timing.
const shafts=[],orb=new Map();
let coins;
function bake(w,h,draw){
  const tile=document.createElement('canvas');tile.width=w;tile.height=h;
  const c=tile.getContext('2d');draw(c);return tile;
}
function cookie(c,x,y,r,color,alpha){
  c.save();c.globalAlpha=alpha;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(.24,color+'72');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
function ellipse(c,x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
}
function line(c,x,y,X,Y,color,size){
  c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
}
export function cacheLoot(palette){
  if(typeof document==='undefined'||coins)return;
  coins=bake(112,72,c=>{
    c.scale(2,2);c.translate(28,18);
    ellipse(c,0,3,24,9,'#0c0815a8');
    const pile=[];
    for(let n=0;n<17;n++){
      const a=n*2.399963,r=2+Math.sqrt(n)*4.8;
      pile.push({x:r*Math.cos(a),y:r*.44*Math.sin(a),h:n<3?3:n<8?2:1});
    }
    pile.sort((a,b)=>a.y-b.y);
    for(const {x,y,h} of pile)for(let j=0;j<h;j++){
      const v=y-2*j;
      ellipse(c,x,v,5.7,3.5,'#341625');
      ellipse(c,x,v-.2,5.3,3,'#9f4b17');
      ellipse(c,x,v-1.7,5.2,2.5,'#ffe779');
      ellipse(c,x,v-1.7,4.1,2.1,'#ce781c');
      ellipse(c,x,v-1.8,3.2,1.6,'#ffb729');
      line(c,x-3,v-3.6,x+.5,v-3.9,'#fffde3',1);
      line(c,x-2,v+1,x-2,v+2.2,'#ffc447',1.3);
      line(c,x,v-2.9,x,v-.9,'#fff4c2',.95);
      line(c,x-2,v-1.9,x+2,v-1.9,'#fff4c2',.74);
    }
  });
  for(const tone of ['#ffbd59','#48ccff','#d6fbff'])orb.set(tone,bake(80,80,c=>cookie(c,40,40,40,tone,1)));
  for(let tier=0;tier<palette.length;tier++){
    const color=palette[tier].color,h=95+tier*26;
    shafts.push(bake(224,(h+40)*2,c=>{
      c.scale(2,2);c.translate(56,h+2);
      c.globalCompositeOperation='lighter';
      cookie(c,0,-15,30+tier*5,color,.39);
      c.save();c.scale(1,.35);cookie(c,0,0,33+tier*5,color,.42);c.restore();
      const beam=c.createLinearGradient(0,0,0,-h);
      beam.addColorStop(0,color);beam.addColorStop(.55,color+'bd');beam.addColorStop(1,color+'00');
      c.fillStyle=beam;
      for(const [w,a] of [[24+tier*4,.18],[9+tier*2,.47],[2+tier,.95]]){
        c.globalAlpha=a;c.fillRect(-w/2,-h,w,h);
      }
      for(const sign of [-1,1]){
        c.globalAlpha=.64;c.fillRect(sign*(7+tier*2),-h*.84,1,h*.84);
        c.fillRect(sign*(5+tier),-h,1.5,h);
        c.globalAlpha=.43;
        for(let n=0;n<=tier;n++){
          const u=sign*(10+n*1.8),v=-h*(.42+.06*n);
          line(c,u,v,u+sign*1.6,v+5,color,1);
          line(c,u,v,u-sign*1.6,v+5,color,1);
        }
      }
      c.globalAlpha=.73;ellipse(c,0,0,12+tier*2,3+tier*.5,color);
      c.globalAlpha=.72;
      c.strokeStyle=color;c.lineWidth=.87;
      c.beginPath();c.ellipse(0,0,17+tier*2,5+tier*.65,0,0,Math.PI*2);c.stroke();
      for(let n=0;n<12;n++){
        const a=n*Math.PI/6,b=17+tier*2;
        line(c,b*Math.cos(a),b*.32*Math.sin(a),(b+3)*Math.cos(a),(b+3)*.32*Math.sin(a),n%3?color:'#fff0d0',1.1);
      }
    }));
  }
}
export function luminance(c,color,x,y,r,alpha){
  const sprite=orb.get(color);if(!sprite)return;
  const old=c.globalAlpha;c.globalAlpha=alpha;
  c.drawImage(sprite,x-r,y-r,2*r,2*r);c.globalAlpha=old;
}
export function goldStack(c,x,y,pulse){
  luminance(c,'#ffbd59',x,y-10,35,.45+.15*pulse);
  c.drawImage(coins,x-28,y-18,56,36);
}
export function lootShaft(c,x,y,tier,pulse){
  c.globalAlpha=.82+.18*pulse;
  c.drawImage(shafts[tier],x-56,y-97-tier*26,112,135+tier*26);
}
