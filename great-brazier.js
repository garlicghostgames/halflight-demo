// Finale props share a footprint, so the cinematic can use the same art and
// camera anchor in all three temples. All measurements are relative to the feet.
const themes={
  temple:{
    stone:['#161c25','#304139','#4c6651','#87a281','#b3c592'],
    metal:['#37202a','#815132','#b4894e','#e7bc68','#ffefad'],
    fire:['#348252','#93dc51','#ffc637','#ffed86','#fffde9']
  },
  salt:{
    stone:['#131d36','#233e5b','#406481','#7095ad','#b4d9de'],
    metal:['#202339','#48617e','#83a0ab','#b7c8c8','#fff1db'],
    fire:['#2b57cc','#089ccf','#3bf7eb','#bcfffd','#ffffff']
  },
  ash:{
    stone:['#1c1423','#372236','#5b3b4a','#96614e','#cf8770'],
    metal:['#361424','#743438','#b35031','#ef8d43','#ffce84'],
    fire:['#9c163e','#ef3016','#ff771b','#ffd257','#fffce7']
  }
};
const cache=new Map(),ink='#0d0c19',tau=2*Math.PI;
const {round,sin,cos}=Math;
function glow(c,x,y,w,h,color,power){
  c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=power;
  const light=c.createRadialGradient(0,0,0,0,0,1);
  light.addColorStop(0,color);light.addColorStop(1,color+'00');
  c.fillStyle=light;c.fillRect(-1,-1,2,2);c.restore();
}

// Cache the carved masonry, charcoal, relief and decorative rim separately
// from the animated flame. No per-frame path work for the architecture.
function forge(zone){
  const {stone:s,metal:m,fire:f}=themes[zone];
  const image=document.createElement('canvas');image.width=320;image.height=202;
  const c=image.getContext('2d');c.translate(160,172);
  let seed=53;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function px(color,x,y,w=1,h=1){
    c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
  }
  function stroke(color,size,...points){
    for(let i=2;i<points.length;i+=2){
      const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y,n=Math.max(Math.abs(dx),Math.abs(dy),1);
      for(let j=0;j<=n;j++)px(color,x+dx*j/n-(size>>1),y+dy*j/n-(size>>1),size,size);
    }
  }
  function oval(color,x,y,w,h){
    for(let k=-h;k<=h;k++){
      const r=round(w*Math.sqrt(1-(k/(h+.38))**2));
      px(color,x-r,y+k,2*r+1);
    }
  }
  function face(color,...points){
    c.fillStyle=color;c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fill();
  }
  function jewel(x,y,r,p=f){
    const h=round(r*1.45);
    face(ink,x,y-h-3,x+r+3,y,x,y+h+3,x-r-3,y);
    face(m[3],x,y-h-1,x+r+1,y,x,y+h+1,x-r-1,y);
    face(p[0],x,y-h+1,x+r-1,y,x,y+h-1,x-r+1,y);
    face(p[1],x,y-h+1,x+r-1,y,x-r+1,y);
    face(p[2],x,y-h+1,x,y+1,x-r+1,y);
    px(p[4],x-2,y-3,2,3);
  }
  function mirror(draw){draw();c.save();c.scale(-1,1);c.translate(-1,0);draw();c.restore();}
  function band(y,w,h,d,p,tiles){
    oval(ink,0,y+d+2,w+2,h);
    for(let a=0;a<tiles;a++){
      const x0=round(-w*cos(Math.PI*a/tiles)),x1=round(-w*cos(Math.PI*(a+1)/tiles));
      const shade=a===0||a>=tiles-2?1:a%4===1?3:2;
      for(let x=x0;x<x1;x++){
        const top=round(y+h*Math.sqrt(1-(x/w)**2));
        px(x===x0?ink:p[shade],x,top,1,d);
        px(p[1],x,top+d-2,1,2);
        if(x!==x0)px(p[Math.min(4,shade+1)],x,top+1);
        if(random()<.32)px(p[shade-1],x,top+2+random()*(d-3),1,2);
      }
    }
    oval(p[3],0,y,w,h);oval(p[2],0,y,w-3,h-1);
    oval(p[1],0,y,w-8,h-3);
  }
  glow(c,0,-17,157,46,'#030415',.96);
  band(-29,102,20,8,s,19);band(-37,88,18,9,s,15);band(-41,75,15,5,m,13);
  // Inlaid points on the processional steps.
  for(let i=-6;i<=6;i++){
    const a=i*.225,x=round(sin(a)*83),y=round(-35+cos(a)*18);
    stroke(m[4],1,x-2,y-1,x,y+1,x+2,y-1);
  }
  band(-46,60,14,6,s,13);
  face(ink,-46,-74,46,-74,45,-51,55,-39,0,-29,-55,-39,-45,-51);
  for(let i=-5;i<=5;i++){
    const x=i*8,y=-33-round(i*i*.3);
    px(s[1],x-3,-73,7,73+y);px(s[2],x-3,-64,2,64+y);
    px(m[2],x-3,y-7,7,4);px(m[3],x-3,y-7,5);
  }
  // Each sanctuary has a distinctive set of handles and buttresses.
  mirror(()=>{
    if(zone==='temple'){
      const branch=[38,-33,63,-43,86,-70,97,-109,94,-132,101,-151];
      stroke(ink,17,...branch);stroke(m[1],12,...branch);stroke(m[2],6,...branch);
      stroke(m[3],2,38,-38,61,-46,80,-72,92,-109,90,-131,100,-153);
      stroke(ink,6,95,-122,113,-133,118,-143);
      stroke(m[2],3,95,-122,113,-133,118,-143);
      stroke(m[3],2,74,-54,95,-73,106,-96);
      for(const [x,y,dx,dy] of [[89,-96,31,-24],[79,-70,37,-16],[61,-45,39,-8],[95,-120,20,-32],[95,-126,-12,-34],[65,-52,2,-38],[89,-86,0,-34],[46,-36,27,5]]){
        const mx=x+dx*.55,my=y+dy*.55;
        face(ink,x-5,y+4,mx-8,my-7,x+dx,y+dy,mx+9,my+6);
        face(s[2],x,y,mx-6,my-6,x+dx,y+dy,mx+7,my+4);
        face(s[3],x,y,mx-6,my-6,x+dx,y+dy);
        stroke(s[4],1,x,y,x+dx,y+dy);
        stroke(s[1],1,mx-3,my+3,mx+4,my+2);
        stroke(s[4],1,mx-5,my-4,x+dx,y+dy);
      }
      for(const [x,y] of [[98,-139],[102,-111],[94,-87],[83,-63],[65,-44]]){
        oval(ink,x,y,5,5);oval(m[2],x,y,4,4);oval('#b94543',x,y,3,3);
        px('#fb9d76',x-2,y-2,3,2);px('#fff3bc',x-1,y-2,2);
      }
      for(let j=0;j<15;j++){
        const x=54+random()*30,y=-44+random()*8;
        oval(s[1],x,y,5,3);px(s[3],x-3,y-3,5,2);if(j%3===1)px('#f4cb8e',x,y-4,2,2);
      }
    }else if(zone==='salt'){
      // Radiating nautilus fins with curled, pearl-bearing tips.
      for(let i=0;i<5;i++){
        const x=79+round(40*sin(i*.55)),y=-159+i*15;
        face(ink,51,-58,x-10,y+16,x,y,x+1,y+28,85,-57);
        face(s[2],58,-61,x-8,y+15,x-1,y+4,x-2,y+27,84,-60);
        stroke(m[3],3,73,-66,x-5,y+21,x,y);
        stroke(m[4],1,75,-67,x-4,y+23,x,y+2);
        for(let j=0;j<4;j++){
          const u=j*.13;
          stroke(s[1],2,x-5+(76-x)*u,y+20+(-85-y)*u,x-1+(79-x)*u,y+22+(-85-y)*u);
        }
      }
      for(const [x,y,r] of [[88,-87,22],[68,-55,15]]){
        for(const [tint,width] of [[ink,14],[s[2],10],[m[3],5],[m[4],1]]){
          for(let j=0;j<49;j++){
            const a=j*.167+1.6,d=r*(1-j/62);
            px(tint,x+cos(a)*d-(width>>1),y+sin(a)*d-(width>>1)-1,width,width);
          }
        }
        oval('#67bbce',x,y,5,5);oval('#dcf9f5',x-1,y-1,4,3);px('#fff',x-2,y-3,2,2);
      }
      for(let j=0;j<20;j++){
        const x=54+random()*42,y=-40-random()*14;
        oval(s[0],x,y,4,3);oval(m[2],x,y-1,3,2);px(m[4],x-2,y-2,3);px(s[1],x,y-1,2);
      }
    }else{
      for(const [x,y] of [[76,-161],[102,-131],[57,-102]]){
        face(ink,x-17,-41,x-12,y+36,x,y,x+12,y+36,x+14,-40);
        face(s[2],x-14,-42,x-10,y+35,x,y+4,x+10,y+36,x+10,-42);
        face(s[0],x,-42,x,y+4,x+10,y+36,x+10,-42);
        stroke(m[3],2,x-11,y+35,x,y+4);
        stroke(m[1],2,x,y+4,x+10,y+35);
        stroke(m[3],1,x,y+10,x,y+33);
        for(let n=1;n<=3;n++)stroke(m[1],2,x-2*n,y+8*n,x+2*n,y+8*n);
        for(let j=y+35;j< -39;j+=24){
          px(ink,x-13,j,26,7);px(m[2],x-12,j+1,23,4);px(m[4],x-12,j+1,11);
          face(m[1],x-5,j+22,x-5,j+13,x,j+8,x+5,j+13,x+5,j+22);
          px(f[1],x-2,j+12,3,10);px(f[3],x-1,j+14,1,8);
        }
      }
      for(let j=0;j<14;j++){
        const x=111-j*4,y=-94+j*3+15*sin(j*.24);
        oval(ink,x,y,6,5);oval(m[2],x,y,5,4);oval(ink,x,y,3,2);px(m[4],x-3,y-3,3);
      }
    }
  });
  // Hammered belly, ribs and a studded lip. The rim front is at y=-98.
  for(let k=0;k<51;k++){
    const w=round(85-.014*k*k);
    oval(ink,0,-65-k,w+2,13);
    for(let x=-w;x<=w;x++){
      const v=x/w,h=round(13*Math.sqrt(1-v*v));
      const g=sin(Math.asin(v)*18);
      const value=1.5+.42*g-.8*v+(k<9?.6:0)+.35*random();
      px(s[Math.min(3,Math.max(1,round(value)))],x,-65-k+h,1,2);
    }
  }
  for(let i=-5;i<=5;i++){
    const a=i*.29,v=sin(a),b=cos(a),r=round(83*v),z=round(-109+18*b);
    const rib=[r,z,round(r*.87),z+21,round(r*.57),-64+round(12*b)];
    stroke(ink,8,...rib);stroke(m[1],6,...rib);stroke(m[3],3,...rib);
    stroke(m[4],1,r-1,z,r*.87-1,z+20);
    if(i!==0)jewel(r,z+4,4);
  }
  band(-118,87,21,9,m,25);
  oval(ink,0,-118,79,17);oval(s[0],0,-118,74,14);
  for(let i=0;i<155;i++){
    const a=random()*tau,d=Math.sqrt(random()),x=68*d*cos(a),y=-117+12*d*sin(a);
    oval(ink,x,y,5,3);px(i%3?s[1]:s[2],x-4,y-3,6,2);px(s[3],x-3,y-3,2);
  }
  // Temple crest at the front.
  oval(ink,0,-67,24,24);oval(m[3],0,-67,22,22);oval(m[1],0,-66,21,21);
  oval(s[0],0,-67,18,18);
  for(let i=0;i<16;i++)px(m[4],20*cos(i*tau/16)-1,-68+20*sin(i*tau/16),2,2);
  if(zone==='temple'){
    oval(m[3],0,-68,15,15);oval(s[0],0,-74,13,15);
    jewel(0,-72,5);stroke(m[4],2,-9,-58,0,-55,10,-59);
  }else if(zone==='salt'){
    stroke(m[3],3,-11,-73,-8,-65,0,-62,8,-65,11,-73);
    stroke(m[4],3,0,-79,0,-54);
    for(const x of [-11,0,11])face(m[4],x-4,-73,x,-80-(x===0?3:0),x+4,-73);
    jewel(0,-62,4);
  }else{
    mirror(()=>{
      face(m[3],2,-74,12,-71,16,-81,16,-68,9,-65,7,-57,2,-54);
      face(ink,2,-62,4,-68,11,-70,7,-63);
      stroke(m[4],1,3,-69,10,-71,15,-77);
    });
    jewel(0,-74,4);
  }
  jewel(0,-40,5);
  return image;
}

// Tapered lobes share a root and move more freely near the tips. Draw on a
// two-pixel grid, so the plume keeps its silhouette at cinematic scale.
function flame(c,t,amount,f){
  const height=amount*(129+6*sin(t*5)+3*sin(t*11));
  glow(c,0,-112,99,35,f[2],amount*.85);
  glow(c,0,-114-height*.43,111,140,f[1],amount*(.52+.07*sin(t*7)));
  const tide=f===themes.salt.fire,ash=f===themes.ash.fire;
  for(const [offset,h,w,phase] of [[-41,.47,17,2],[39,.57,20,4],[22,.78,21,3],[-24,.73,21,1],[0,1,31,0]]){
    const length=height*h*(1+(phase ? .18 : .04)*sin(phase*8+t*6));
    for(let layer=0;layer<5;layer++){
      c.fillStyle=f[layer];
      const top=length*(1-.157*layer);
      for(let j=0;j<top;j+=2){
        const u=j/top,v=j/length;
        const x=offset*(1-(tide ? .8 : ash ? .15 : .48)*v)+v*(12*sin(phase+t*4-v*6)+6*sin(t*7+phase-v*14));
        const r=w*(1-.12*layer)*(1-u**1.45)*(1+.21*sin(phase+t*5-v*14))*Math.sqrt(amount);
        c.fillRect(round((x-r)/2)*2,-110-j,Math.max(2,round(r)*2),2);
      }
    }
  }
  glow(c,0,-112,88,16,f[4],amount*.95);
  glow(c,0,-73,61,53,f[2],amount*.33);
  // The arc of the light along the lip is broken by the hand-set rivets.
  for(let i=-12;i<=12;i++){
    const a=i*.114;
    c.fillStyle=f[i%2?2:3];
    c.fillRect(round(80*sin(a)-2),round(-118+18*cos(a)),4,1);
  }
  if(tide){
    for(let j=0;j<2;j++)for(let k=0;k<42;k++){
      const u=k/42,a=u*3+t*4+Math.PI*j;
      c.fillStyle=f[k<12?1:k<24?2:3];
      c.fillRect(round(53*cos(a)*(1-u*.48)),-115-round(height*(.13+u*.61)+8*sin(a)),3,2);
    }
  }
  for(let i=0;i<46;i++){
    const age=(t*(.41+.17*sin(i))+i*.61803)%1;
    const x=round((46+27*age)*sin(i*13.4)+sin(8*age+i)*9);
    const y=round(-112-age*height*(1+.28*cos(i)));
    c.fillStyle=f[age>.7?2:i%2?3:4];
    c.fillRect(x,y,age>.62?1:2,i%3?2:4);
    if(!tide&&!ash&&i%6===0)c.fillRect(x-2,y+1,6,1);
  }
}

export function prepareGreatBrazier(zone){
  if(!cache.has(zone))cache.set(zone,forge(zone));
  return cache.get(zone);
}

import {vesselHD} from './ue-kindle.js?build=portfolio-demo-inventory-128';
export function drawGreatBrazier(ctx,x,y,zone,time,ignite=0){
  if(vesselHD(ctx,x,y,zone,time,ignite))return;
  if(zone!=='salt'&&zone!=='ash')zone='temple';
  const f=themes[zone].fire,k=Math.max(0,Math.min(1,ignite));
  ctx.save();ctx.translate(round(x),round(y));ctx.imageSmoothingEnabled=false;
  glow(ctx,0,-20,158,58,f[1],.13+.45*k);
  ctx.drawImage(prepareGreatBrazier(zone),-160,-172);
  if(k>0){
    ctx.save();ctx.globalAlpha*=Math.min(1,k*4);flame(ctx,time,k,f);ctx.restore();
  }
  const pulse=.5+.5*sin(time*2.5);
  glow(ctx,0,-40,21,23,f[1],.34+.22*pulse+.35*k);
  glow(ctx,0,-40,6,10,f[4],.25+.4*pulse+.35*k);
  ctx.restore();
}
