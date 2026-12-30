// Wild shrines are distinct from the ruined lighthouses called "shrine" in
// Drowned Coast. Each viewer supplies their own claim state on every draw.
const art=new Map(),ink='#100f21',tau=Math.PI*2;
const {sin,cos,round}=Math;
const palette=colors=>colors.split(' ').map(color=>'#'+color);
const gold=palette('402536 855131 b27842 e7b45e fff0b0');
const blight=palette('330e32 991344 eb265c ff6b86 ffd2b7');
const marble={
  forest:palette('16192b 38414a 566862 8a9979 cdd6a5'),
  cave:palette('171528 332849 584872 8974a6 cbc5ed'),
  coast:palette('111c35 27435b 476984 83a5b4 dbebdb'),
  cinder:palette('1d162b 3e2735 64434b a46b54 fab47b')
};
const light={
  forest:palette('103436 23724f 46d583 bbff83 fffff0'),
  cave:palette('291a5a 6937b3 a072ff e7b2ff ffffff'),
  coast:palette('0c315d 087e98 25e5ed b3fffe ffffff'),
  cinder:palette('430e24 a6271d ff6b19 ffca4a fffdde')
};
const originX=60,originY=112;

function tools(c){
  function dot(color,x,y,w=1,h=1){
    c.fillStyle=color;c.fillRect(round(x),round(y),w,h);
  }
  function line(color,size,...path){
    for(let i=2;i<path.length;i+=2){
      const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y;
      const n=Math.max(1,Math.abs(dx),Math.abs(dy));
      for(let j=0;j<=n;j++)dot(color,x+dx*j/n-(size>>1),y+dy*j/n-(size>>1),size,size);
    }
  }
  function oval(color,x,y,w,h){
    for(let j=-h;j<=h;j++){
      const r=round(w*Math.sqrt(1-(j/(h+.28))**2));
      dot(color,x-r,y+j,2*r+1);
    }
  }
  function poly(color,...path){
    c.fillStyle=color;c.beginPath();c.moveTo(path[0],path[1]);
    for(let i=2;i<path.length;i+=2)c.lineTo(path[i],path[i+1]);
    c.closePath();c.fill();
  }
  function mirror(fn){fn();c.save();c.scale(-1,1);c.translate(-1,0);fn();c.restore();}
  function stone(x,y,w,h,p){
    oval(ink,x,y,w+1,h+1);oval(p[1],x,y,w,h);
    oval(p[2],x-1,y-1,w-1,h-1);dot(p[3],x-w+1,y-h+1,w+1);
    dot(p[4],x-1,y-h,2);
  }
  return {dot,line,oval,poly,mirror,stone};
}

function glow(c,x,y,w,h,color,opacity){
  c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=opacity;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}

function build(zone){
  const slab=document.createElement('canvas');
  slab.width=originX*2;slab.height=originY+18;
  const c=slab.getContext('2d');c.translate(originX,originY);
  const {dot,line,oval,poly,mirror,stone}=tools(c);
  const s=marble[zone],p=light[zone];
  let seed=51;
  const next=n=>Math.floor(n*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
  function course(y,w,h,d,tint){
    oval(ink,0,y+d+1,w+1,h);
    for(let x=-w;x<=w;x++){
      const v=x/w,dy=round(y+h*Math.sqrt(1-v*v));
      const tone=v<-.83||v>.55?1:v<-.25?3:2;
      dot(tint[1],x,dy,1,d);dot(tint[tone],x,dy,1,d-1);
      if(next(7)===0)dot(tint[tone-1],x,dy+2);
      if(x%11===5||x%11===-5)dot(tint[0],x,dy+1,1,d-1);
      else dot(tint[tone+1],x,dy+1);
    }
    oval(tint[3],0,y,w,h);oval(tint[2],0,y,w-2,h-1);oval(tint[1],0,y,w-5,h-2);
  }
  function prism(x,y,w,h,bend){
    const u=x+bend;
    poly(ink,x-w-2,y,x-w-2+bend,y-h+9,u,y-h-2,x+w+2+bend,y-h+9,x+w+2,y);
    poly(p[1],x-w,y,u-w,y-h+9,u,y-h,u+w,y-h+9,x+w,y);
    poly(p[2],x-w,y,u-w,y-h+9,u,y-h+6,x,y);
    poly(p[3],u-w,y-h+9,u,y-h,u+w,y-h+9,u,y-h+6);
    line(p[4],1,u-w,y-h+8,u,y-h,u+1,y-h+6);
    line(p[3],1,u,y-h+7,x,y-1);
  }
  course(-7,39,8,5,s);course(-12,34,7,6,s);
  // Two local side carvings frame a dark niche for the hovering offering.
  if(zone==='forest'){
    const bark=palette('26182b 513134 825336 bb7841 ebc07b');
    const leaf=palette('112033 1b483d 34674b 6c9e54 bbd877');
    mirror(()=>{
      for(const path of [[13,-12,29,-33,24,-58,30,-74,23,-86,28,-100],[44,-14,28,-26,36,-53,27,-75,8,-82,0,-93],[45,-81,33,-71,25,-54,23,-24,4,-18]]){
        line(ink,11,...path);line(bark[1],8,...path);line(bark[2],4,...path);
        line(bark[3],1,...path);
      }
      line(bark[3],2,31,-62,44,-71,48,-89);
      line(bark[3],2,25,-80,17,-94,18,-102);
      for(let j=0;j<64;j++){
        const x=next(41)+4,y=-88+Math.floor(x*.35)+next(11)-7;
        oval(leaf[0],x,y,4,3);oval(leaf[1],x,y,3,2);
        dot(leaf[2+next(2)],x-3,y-2,4,2);dot(leaf[4],x-2,y-2,2);
        if(j%8===0){dot('#b24986',x,y,3,3);dot('#ffe4b0',x+1,y+1);}
      }
      line(leaf[2],2,37,-71,38,-41,30,-29,32,-17);
      for(let i=0;i<12;i++){
        const x=39+sin(i*3)*4-(i>7?6:0),y=-70+i*4;
        oval(leaf[2],x,y,3,2);dot(leaf[4],x-2,y-1,3);
      }
      for(let j=0;j<8;j++)line(leaf[3],1,34+j,-7,32+j+next(6),-13-next(10));
      line(gold[2],1,21,-76,21,-59);
      stone(21,-61,3,5,gold);
    });
    oval(ink,0,-82,9,10);oval(gold[3],0,-82,7,8);oval(leaf[0],0,-85,6,7);
    dot(leaf[4],-1,-85,3,3);
  }else if(zone==='cave'){
    mirror(()=>{
      prism(25,-20,8,75,6);prism(32,-13,6,52,12);prism(38,-7,4,33,10);
      for(let i=0;i<9;i++){
        const a=i*.198,x=round(26*cos(a)),y=-51-round(35*sin(a));
        stone(x,y,6,7,s);dot(gold[3],x-2,y-3,3,2);
      }
      line(s[0],11,26,-51,26,-22);
      line(s[2],8,26,-51,26,-22);
      line(s[3],2,24,-49,24,-26);
      for(const y of [-48,-32,-26]){dot(gold[0],19,y,14,5);dot(gold[2],20,y+1,12,3);dot(gold[4],20,y+1,8);}
      prism(28,-13,4,27,-3);
      for(let j=0;j<7;j++){
        const x=33+next(13),y=-7+next(7),h=4+next(10);
        dot(s[3],x,y-h,2,h);oval(p[1],x,y-h,4,2);dot(p[3],x-3,y-h-1,5);dot(p[4],x-1,y-h-2);
      }
    });
    prism(0,-78,5,25,0);
  }else if(zone==='coast'){
    mirror(()=>{
      // Fluted scallop shell and two sea horses carved in salt-worn stone.
      for(let i=0;i<7;i++){
        const a=i*.25,x=round(39*sin(a)),y=round(-48-42*cos(a));
        oval(ink,x,y,9,10);oval(s[3],x,y,8,9);
        poly(s[2],1,-31,x-6,y-2,x+6,y-6);
        line(s[4],2,2,-34,x-1,y-5,x+3,y-7);
        line(s[1],1,4,-35,x+4,y-3);
      }
      const spiral=[20,-17,36,-26,39,-39,30,-57,35,-66,27,-70,19,-64];
      line(ink,13,...spiral);line(s[2],9,...spiral);line(s[3],5,...spiral);
      line(s[4],1,...spiral);dot(ink,25,-69,3,3);dot(p[3],25,-69);
      for(let i=0;i<9;i++)dot(gold[3],34+cos(i*.72)*4,-55+3*i,2,2);
      const coral=['#582039','#b94747','#fa7852','#ffcc94'];
      for(const branch of [[32,-4,41,-21,40,-37],[37,-12,48,-21,48,-29],[38,-16,29,-21,30,-26]]){
        line(coral[0],5,...branch);line(coral[1],3,...branch);line(coral[2],1,...branch);
        dot(coral[3],branch[4]-1,branch[5],2,2);
      }
    });
    oval(s[1],0,-53,22,24);
    for(const x of [0,-11,11])stone(x,x?-80:-87,x?3:5,x?3:5,s);
  }else{
    mirror(()=>{
      // Chimney stacks and the chains of the old mountain smithy.
      for(const [x,y] of [[33,-82],[22,-101]]){
        dot(ink,x-7,y+11,16,-y-22);dot(s[1],x-5,y+11,12,-y-24);
        dot(s[2],x-5,y+11,6,-y-24);dot(s[3],x-4,y+11,1,-y-24);
        poly(ink,x-9,y+17,x,y,x+9,y+17);
        poly(s[2],x-7,y+15,x,y+2,x+6,y+15);
        line(gold[3],1,x-7,y+15,x,y+2);
        for(let k=y+15;k< -20;k+=19){
          dot(ink,x-8,k,17,5);dot(gold[2],x-7,k+1,15,3);dot(gold[4],x-6,k+1,8);
          dot(p[0],x-2,k+7,6,9);dot(p[2],x-1,k+7,3,8);dot(p[3],x,k+11,1,4);
        }
      }
      for(let i=0;i<12;i++){
        const x=i*4,y=-75+round(27*sin(i*.24))+i*2;
        oval(ink,x,y,4,4);oval(s[3],x,y,3,3);oval(s[0],x,y,2,2);dot(gold[4],x-2,y-3,3);
      }
      poly(ink,21,-11,48,-11,42,-42,35,-49,28,-38);
      for(let j=0;j<3;j++){
        dot(s[2],29+j*5,-34-j,4,22);dot(p[1],30+j*5,-31,2,17);
        dot(p[3],30+j*5,-24,1,9);
      }
    });
  }
  course(-16,27,6,5,gold);
  {
    course(-22,17,5,7,s);course(-28,22,5,6,s);
  }
  oval(ink,0,-28,15,4);oval(gold[2],0,-28,13,3);oval(s[0],0,-28,11,2);
  for(let i=0;i<28;i++){
    const x=next(23)+23;
    stone(i%2?x:-x,-6+next(10),2+next(4),2+next(2),s);
  }
  for(let i=-2;i<=2;i++)stone(i*9,-12-Math.abs(i),2,2,gold);
  return slab;
}

import {offerings,shrineBase} from './ue-relic.js?build=portfolio-demo-shoreline-127';
export function prepareShrine(zone){

  if(art.has(zone))return art.get(zone);
  const slab=build(zone);
  const spent=document.createElement('canvas');spent.width=slab.width;spent.height=slab.height;
  const c=spent.getContext('2d');c.filter='saturate(28%) brightness(72%)';c.drawImage(slab,0,0);
  art.set(zone,{slab,spent});
  return art.get(zone);
}

export function drawShrineGround(c,x,y,site,claimed){
  const p=site.cursed?blight:light[site.zone];
  glow(c,x,y,64,17,'#030412',.86);
  if(!claimed)glow(c,x,y-3,76,27,p[2],.3);
}

export function drawShrine(c,x,y,site,t,claimed){
  const {zone,cursed}=site,images=offerings(zone)?null:prepareShrine(zone);
  c.save();c.translate(round(x),round(y));c.imageSmoothingEnabled=false;
  if(!shrineBase(c,zone,claimed))c.drawImage(claimed?images.spent:images.slab,-originX,-originY);
  if(claimed){c.restore();return;}
  const {dot,line,oval,poly}=tools(c),p=cursed?blight:light[zone];
  t+=(site.x??0)*.71+(site.y??0)*.47;
  const pulse=.5+.5*sin(t*3.4);
  const h=-53+round(sin(t*2.8)*3);
  glow(c,0,h,47,48,p[1],.59+pulse*.19);
  glow(c,0,-28,27,9,p[2],.44+pulse*.3);
  for(let i=-2;i<=2;i++)dot(p[3],i*9-1,-13-Math.abs(i),3,3);
  // A broken halo, split by four cardinal glyphs.
  for(let j=0;j<32;j++){
    const a=j*tau/32+t*(cursed?-.45:.32);
    const r=19+(j%8===0?2:0),u=round(cos(a)*r),v=h+round(sin(a)*r);
    dot(p[j%4===0?4:2],u,v,2,2);
    if(j%8===0)line(p[3],1,u,v,round(cos(a)*25),h+round(sin(a)*25));
  }
  glow(c,0,h,25,25,p[2],.82);
  c.save();c.translate(0,h);
  if(cursed){
    // The eye blinks and scans independently of the circling chains.
    for(const side of [-1,1])for(let i=0;i<6;i++){
      const u=side*(16+i*4),v=-1+round(4*sin(i*.6+t*2))+i*3;
      oval(ink,u,v,4,4);oval(p[2],u,v,3,3);oval(p[0],u,v,2,2);dot(p[4],u-1,v-3,3);
    }
    const blink=Math.min(1,Math.abs(sin(t*.84))*8),iris=round(3*sin(t*1.7));
    for(let j=-17;j<=17;j++){
      const b=round((1-(j/17)**2)*9*blink);
      dot(ink,j,-b-3,1,2*b+7);dot(p[2],j,-b-1,1,2*b+3);dot(p[4],j,-b,1,2*b+1);
    }
    if(blink>.4){
      oval(p[1],iris,0,7,round(9*blink));oval(p[2],iris,0,5,round(7*blink));
      poly(ink,iris,-9*blink,iris+3,0,iris,9*blink,iris-3,0);
      dot('#fff',iris-3,-4,3,3);
    }
    for(const d of [-1,1])line(p[3],2,d*6,-9,d*10,-13,d*9,-17);
  }else if(zone==='forest'){
    for(const side of [-1,1]){
      poly(p[0],0,8,side*12,3,side*15,-10,side*4,-6);
      poly(p[2],0,6,side*10,2,side*14,-9,side*5,-5);
      line(p[4],1,0,6,side*13,-8);
    }
    line(p[3],2,0,11,0,-6);oval(p[1],0,-8,6,7);oval(p[3],0,-8,4,6);oval(p[4],-1,-10,2,3);
  }else if(zone==='cave'){
    const facet=round(6*sin(t*3));
    poly(p[0],0,-18,12,0,0,18,-12,0);
    poly(p[3],0,-16,10,0,0,16,-10,0);
    poly(p[2],0,-16,10,0,0,16,facet,0);
    poly(p[1],-10,0,0,16,facet,0);
    line(p[4],1,-10,0,0,-16,facet,0,-10,0);
  }else if(zone==='coast'){
    oval(p[0],0,0,12,12);oval(p[2],0,0,11,11);oval(p[3],-2,-2,8,8);oval(p[4],-4,-5,4,3);
    for(let i=0;i<18;i++){
      const a=t*2.5+i*.14;
      dot(p[4],15*cos(a),5*sin(a)-6*cos(a),2,2);
    }
  }else{
    c.rotate(-.65+.12*sin(t*3));
    dot(p[0],-3,-5,7,20);dot(p[3],-1,-5,3,18);
    dot(p[0],-13,-12,27,13);dot(p[2],-12,-11,25,11);
    dot(p[4],-11,-10,23,3);dot(p[3],-3,-11,7,11);dot(p[4],-1,-9,3,7);
  }
  c.restore();
  for(let i=0;i<17;i++){
    const age=(t*(.26+.12*sin(i))+i*.618)%1;
    const u=round((22+14*sin(i*5))*cos(i*2.4+t*.9+age*3)),v=round(-15-81*age);
    dot(p[i%2?2:3],u,v,2,2);
    if(i%4===0&&age<.68){dot(p[4],u-1,v,4);dot(p[4],u,v-2,1,6);}
  }
  c.restore();
}
