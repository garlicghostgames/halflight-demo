// All three reliquaries use the boss death clock, including when a guest
// receives the first snapshot partway through the ceremony.
const {sin,cos,round,PI}=Math,turn=2*PI;
const clamp=t=>Math.max(0,Math.min(1,t));
function ease(t){const k=clamp(t);return k*k*(3-2*k);}
const colors=s=>s.split(' ').map(x=>'#'+x);
const ink='#100e20',gold=colors('45212a 894421 c07b2f ebb84c ffe88c fffbd9');
const themes={
  temple:[colors('101f28 173639 205344 36825a 73bb61 c4f08b'),colors('155344 43ee8e b8ff6d fff2ac')],
  salt:[colors('141634 182858 255083 417caa 79babe d0f7ea'),colors('187bc6 24e4eb affffa ffffff')],
  ash:[colors('211124 421e2e 742637 a83d37 e76434 ffa445'),colors('d8251a ff6714 ffb72c fff3a1')]
};
const caches=new Map();
function aura(c,x,y,w,h,color,a){
  c.save();c.globalAlpha*=clamp(a);c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function brush(c){
  function px(color,x,y,w=1,h=1){
    c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
  }
  function path(color,size,...points){
    for(let i=2;i<points.length;i+=2){
      const x=points[i-2],y=points[i-1],u=points[i]-x,v=points[i+1]-y;
      const n=Math.max(1,Math.abs(u),Math.abs(v));
      for(let j=0;j<=n;j++)px(color,x+u*j/n-(size>>1),y+v*j/n-(size>>1),size,size);
    }
  }
  function oval(color,x,y,w,h){
    for(let j=-h;j<=h;j++){
      const dx=round(w*Math.sqrt(1-(j/(h+.36))**2));
      px(color,x-dx,y+j,2*dx+1);
    }
  }
  function face(color,...p){
    c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.closePath();c.fill();
  }
  function pair(draw){draw();c.save();c.scale(-1,1);c.translate(-1,0);draw();c.restore();}
  function stone(x,y,w,h,f){
    for(let j=-h;j<=h;j++){
      const r=round(w*(1-Math.abs(j)/h));
      px(ink,x-r-2,y+j,r*2+5);px(gold[j<0?4:2],x-r-1,y+j,r*2+3);
      px(f[j<0?1:0],x-r,y+j,r*2+1);if(r)px(f[j<0?2:1],x-r,y+j,r);
    }
    px(f[3],x-2,y-3,2,3);
  }
  return {px,path,oval,face,pair,stone};
}

// The front plate, claw feet and embossed panels never move. Render each
// finish once. The lid hinge and its visible facets are drawn independently.
function surface(draw,anchor=98){
  const image=document.createElement('canvas');image.width=128;image.height=anchor+10;
  const c=image.getContext('2d');c.translate(64,anchor);draw(c,brush(c));return image;
}
function metal({px},x,y,w,h){
  px(ink,x-1,y-1,w+2,h+2);px(gold[1],x,y,w,h);px(gold[3],x,y,w-1,h-1);
  px(gold[4],x,y,w-1);px(gold[2],x+1,y+h-2,w-2);
  for(let i=1;i<w-1;i+=13){px(gold[5],x+i,y,Math.min(4,w-1-i));px(gold[1],x+i,y+2,2,2);px(gold[5],x+i,y+1);}
}
function makeChest(zone){
  const [p,f]=themes[zone];
  const temple=zone==='temple',salt=zone==='salt';
  const body=surface((c,b)=>{
    const {px,path,oval,face,pair,stone}=b;
    px(ink,-46,-34,93,31);px(p[0],-44,-32,89,26);
    pair(()=>{
      face(ink,33,-32,46,-34,53,-41,53,-13,39,-3,33,-4);
      face(p[2],39,-29,51,-39,51,-13,39,-6);
      for(let k=0;k<4;k++){
        const y=-28+5*k;
        path(p[0],1,39,y+4,51,y-4);path(p[3],1,39,y+3,49,y-4);
      }
      for(let k=0;k<4;k++){
        const y=-29+5*k;
        px(p[k===0?1:2],1,y,37,4);
        px(p[3],2,y,34);px(p[4],13+k*3,y+2,5);
      }
      face(ink,29,-10,44,-10,48,-3,41,1,30,1);
      face(gold[2],30,-10,43,-10,46,-4,40,-1,31,-1);
      px(gold[4],31,-4,10);px(gold[1],35,-4,2,4);
      if(temple){
        path(gold[1],4,6,-17,19,-12,25,-14,33,-23,39,-21);
        path(gold[4],1,6,-18,19,-13,25,-15,33,-24,39,-22);
        for(const [x,y] of [[12,-20],[17,-17],[22,-19],[26,-24],[42,-13],[46,-27]]){
          face(p[1],x-3,y+3,x-1,y-4,x+5,y-6,x+2,y+2);
          face(p[4],x-2,y+2,x-1,y-4,x+5,y-6);
          path(p[5],1,x-2,y+2,x+4,y-5);
        }
        for(const [x,y] of [[20,-21],[46,-17]]){
          oval('#631f38',x,y,4,4);oval('#e1395b',x-1,y-1,3,2);px('#ffb586',x-2,y-2,3);
          px('#8d1f52',x,y,2);
        }
      }else if(salt){
        for(let i=0;i<42;i++){
          const a=i*.203+1.65,r=11-i*.21,x=21+cos(a)*r,y=-21+sin(a)*r*.8;
          px(p[0],x-3,y-3,7,7);px(p[4],x-2,y-2,5,5);px(p[5],x-1,y-2,3);px(gold[3],x,y,2);
        }
        for(let i=0;i<5;i++){
          const x=12+i*5,y=-26+round(3*sin(i*.86));
          oval(p[1],x,y,2,2);px(p[5],x-1,y-1,3,2);
        }
      }else{
        for(let i=0;i<4;i++){
          const x=13+i*5;
          px(ink,x-1,-27,5,15);px(p[3],x,-26,3,13);px(f[1],x+1,-23,2,9);px(f[2],x+1,-19,1,5);
        }
        for(let j=0;j<6;j++){
          const x=13+j*4,y=-15-round(j*2.1);
          oval(ink,x,y,4,3);oval(gold[2],x,y,3,2);oval(p[0],x,y,2,1);px(gold[4],x-2,y-2,3);
        }
      }
      metal(b,34,-34,8,26);
      px(gold[2],36,-31,3,21);
      stone(37,-20,3,5,f);
      path(ink,6,42,-8,51,-15,51,-37);
      path(gold[2],4,42,-8,51,-15,51,-37);
      path(gold[4],1,42,-10,50,-16,50,-37);
    });
    metal(b,-42,-11,85,5);metal(b,-44,-35,89,5);
    face(ink,0,-5,-13,-17,-13,-34,13,-34,13,-17);
    face(gold[2],0,-7,-11,-18,-11,-33,11,-33,11,-18);
    face(p[0],0,-10,-9,-18,-9,-31,9,-31,9,-18);
    path(gold[4],1,-11,-32,-11,-18,0,-7,10,-18);
    oval(gold[1],0,-23,6,6);oval(ink,0,-24,4,4);px(ink,-2,-23,5,8);
  });
  const treasure=surface((c,{px,oval,face})=>{
    face(ink,-53,-46,53,-46,44,-32,-44,-32);
    let seed=43;
    const random=n=>Math.floor(((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*n);
    for(let j=0;j<115;j++){
      const x=random(85)-42,y=-45+random(12);
      oval(gold[1],x,y,4,2);oval(gold[3],x,y-1,3,1);px(gold[5],x-2,y-2,4);
      if(j%8===0){oval(f[0],x,y,3,3);px(f[1],x-2,y-2,4,3);px(f[3],x-1,y-2,2);}
    }
  });
  const lock=surface((c,{pair,oval,path,stone,px})=>{
    pair(()=>{
      for(let j=0;j<3;j++){
        const u=temple?18-j*3:salt?14+j*2:19-j*2,v=-42+j*6;
        path(ink,5,6,-30+j*2,u,v);
        path(gold[3],3,6,-30+j*2,u,v);
        path(gold[5],1,6,-31+j*2,u,v-1);
      }
    });
    oval(ink,0,-31,12,12);oval(gold[3],0,-31,11,11);oval(gold[1],0,-31,9,9);
    for(let j=0;j<12;j++)px(gold[5],10*cos(j*turn/12),-31+10*sin(j*turn/12),2);
    stone(0,-31,6,10,f);
  });
  const lids=[0,1].map(k=>surface((c,b)=>lid(c,b,zone,k),108));
  return {body,treasure,lock,lids};
}

// Cross-section of a barrel vault rotating around the back hinge. Moving
// the tangent along the arch exposes the lining instead of scaling a flat lid.
function lid(c,b,zone,open){
  const {px,face,path,oval,pair,stone}=b,[p,f]=themes[zone];
  const angle=open*1.84,hinge=-47;
  const project=a=>round(hinge+15*(1-cos(a))*(.5*cos(angle)-sin(angle))-17*sin(a)*(.5*sin(angle)+cos(angle)));
  const edge=project(PI),top=Math.min(...Array.from({length:21},(_,i)=>project(PI*i/20)));
  if(edge<hinge){
    px(ink,-51,edge,103,hinge-edge+3);px(p[2],-49,edge+2,99,hinge-edge);
    if(edge<hinge-8){
      px(p[0],-44,edge+4,89,hinge-edge-6);
      const mid=(edge+hinge)/2;
      pair(()=>{
        path(gold[3],2,3,mid,19,edge+6,39,mid,19,hinge-4,3,mid);
        path(p[4],1,9,mid,19,edge+9,31,mid,19,hinge-7,9,mid);
        oval(gold[2],38,mid,3,3);px(gold[5],36,mid-2,3);
        if(edge<hinge-24){
          if(zone==='temple'){
            oval(p[4],20,mid,5,6);oval(p[0],22,mid-2,4,5);
            px(gold[5],22,mid-2,2,2);
          }else if(zone==='salt'){
            path(p[4],1,14,mid-3,17,mid,21,mid+1,25,mid-3);
            path(f[2],2,20,mid-5,20,mid+5);
            px(f[3],18,mid+3,5);
          }else{
            face(f[1],17,mid+4,15,mid-2,19,mid,21,mid-6,24,mid+2,21,mid+5);
            px(f[2],19,mid,2,4);
          }
        }
        px(gold[2],46,edge+3,2,hinge-edge-3);
        px(gold[5],46,edge+4,2,3);
      });
      if(edge<hinge-18)stone(0,mid,5,8,f);
    }
  }
  const height=edge-top;
  if(height>0){
    px(ink,-52,top-2,105,height+3);
    for(let y=0;y<height;y++){
      const v=y/height;
      px(p[v<.12?4:v<.31?3:v<.67?2:1],-50,top+y,101);
      if(y%6===3)px(p[0],-49,top+y,99);
      if(y%6===4)px(p[3],-47,top+y,95);
    }
    for(const x of [-46,-31,-4,23,38]){
      const w=x===-4?9:8;
      metal(b,x,top-1,w,height+3);
      if(height>8)px(gold[1],x+2,top+3,w-4,height-5);
      if(height>11)stone(x+4,top+round(height*.52),2,4,f);
    }
  }
  metal(b,-51,edge-2,103,5);
  // Ornamental silhouette of the crown.
  const y=top-1;
  pair(()=>{
    if(zone==='temple'){
      const branches=[[16,y+4,28,y-3,40,y-4,51,y-16],[30,y-4,35,y-15],[45,y-9,45,y-19]];
      for(const [color,width] of [[ink,6],[gold[2],4],[gold[4],1]])for(const a of branches)path(color,width,...a);
      for(const x of [15,22,32,46]){
        face(p[2],x,y,x-6,y-3,x-8,y-10,x-1,y-6);
        path(p[5],1,x-1,y-1,x-7,y-9);
      }
    }else if(zone==='salt'){
      for(let i=0;i<5;i++){
        const x=round(20*sin(i*.32)),v=y-round(13*cos(i*.32));
        oval(ink,x,v,5,5);oval(p[4],x,v,4,4);
        face(p[3],2,y+4,x-3,v,x+3,v);path(p[5],1,1,y+3,x,v-3);
      }
      for(let i=0;i<5;i++){oval(gold[2],25+6*i,y-2,4,4);oval(p[5],24+6*i,y-3,2,2);}
    }else{
      for(const x of [14,29,44]){
        const tip=y-(x===44?18:11);
        face(ink,x-8,y+2,x+6,tip-2,x+6,y+2);
        face(gold[2],x-6,y+1,x+5,tip,x+4,y+1);
        face(gold[4],x-6,y+1,x+5,tip,x,y);
      }
    }
  });
  stone(0,y-3,5,7,f);
}

function ceremony(c,b,zone,u,burst){
  const {px,oval,path}=b,f=themes[zone][1];
  const rise=1-(1-u)**3,y0=burst?-40:-3,r=(burst?128:75)*rise;
  c.save();c.globalAlpha*=clamp(u*8)*clamp((1-u)*2.4);
  // Root tracery, a double tidal curl, or a pair of erupting magma cracks.
  for(const side of [-1,1]){
    for(let j=0;j<44*rise;j++){
      const k=j/44;
      if(zone==='temple'){
        const a=k*2.9;
        const x=side*(27+sin(a)*(burst?82:44)),y=y0-(1-cos(a))*(burst?61:43);
        px(f[0],x-4,y-4,8,8);px(f[1],x-2,y-2,5,5);px(f[2],x,y,2,2);
        if(j%4===0){
          path(f[2],1,x,y,x+side*11,y-9);
          oval(f[1],x+side*10,y-8,4,2);px(f[3],x+side*8,y-9,4);
        }
      }else if(zone==='salt'){
        const a=k*5.95,d=(burst?63:38)*(1-k*.81);
        const x=side*((burst?64:45)+sin(a)*d),y=y0-(burst?78:45)+cos(a)*d;
        const w=round(8-6*k);
        oval(f[0],x,y,w,w);oval(f[1],x+side*3,y-2,w-1,w-1);px(f[3],x+side*4,y-w,3,3);
      }else{
        const x=side*(18+k*(burst?111:61)),y=-3+round(7*sin(k*14)+3*sin(j*1.8));
        const h=round(7+Math.abs(sin(j*.23+u*6))*(burst?115:64)*(rise-k*.51));
        px(f[0],x-2,y-h,5,h);px(f[1],x,y-h*.7,3,h*.7);
        px(f[3],x,y-h*.28,2,h*.28);
      }
    }
  }
  for(let j=0;j<68;j++){
    const a=turn*j/68;
    px(j%3?f[1]:gold[5],r*cos(a),r*.26*sin(a),j%4?3:5,2);
  }
  c.restore();
}

import {seal as vaultCrest} from './ue-gear.js?build=portfolio-demo-inventory-128';
export function drawBossChest(c,x,y,zone,age,t){
  if(age<=0||!themes[zone])return;
  if(!caches.has(zone))caches.set(zone,makeChest(zone));
  const {body,treasure,lock,lids}=caches.get(zone);
  const b=brush(c),{px,face,oval}=b,f=themes[zone][1];
  const pulse=.5+.5*sin(t*3),summon=ease((age-.12)/.81);
  const open=ease((age-1.7)/.4),burst=clamp((age-2.1)/1.53);
  c.save();c.translate(round(x),round(y));c.imageSmoothingEnabled=false;
  aura(c,0,-5,71,19,'#070515',summon);
  aura(c,0,-3,82,26,f[1],(.34+.09*pulse)*ease(age*4));
  if(age<1.7)ceremony(c,b,zone,age/1.7,false);
  if(burst>0&&burst<1)ceremony(c,b,zone,burst,true);
  const lift=age<1.05?-17*(1-ease((age-.88)/.17)):age<1.25?-3*sin((age-1.05)*PI*5):0;
  c.save();c.translate(age>1.32&&age<1.7?round(1.5*sin(91*age)):0,round(lift));
  if(summon<1){
    c.beginPath();c.rect(-64,-99*summon,128,110);c.clip();
  }
  c.drawImage(treasure,-64,-98);
  if(open===0||open===1)c.drawImage(lids[open],-64,-108);
  else lid(c,b,zone,open);
  if(open>0){
    aura(c,0,-45,62,34,f[1],open*(.34+.15*pulse));
    aura(c,0,-41,48,12,gold[4],open*(.45+.28*pulse));
  }
  c.drawImage(body,-64,-98);
  // A flash catches the clan badges as the lid clears its catches.
  const family=zone==='temple'?4:zone==='salt'?9:12;
  for(const side of [-1,1])vaultCrest(c,family,side*35,-17,15);
  if(burst>0&&burst<1){
    c.save();c.globalAlpha*=sin(PI*burst)*.68;
    vaultCrest(c,family,0,-61-71*burst,46+21*burst);c.restore();
  }
  if(open<.88){
    c.save();c.globalAlpha*=1-open;
    c.drawImage(lock,-64,-98-round(22*open));
    vaultCrest(c,zone==='temple'?4:zone==='salt'?9:12,0,-29-round(22*open),24+2*pulse);
    aura(c,0,-30-22*open,23,22,f[1],.25+.18*pulse+.38*ease((age-1.25)/.45));c.restore();
  }
  c.restore();
  if(summon<1){
    const y=lift-99*summon;
    aura(c,0,y,74,17,f[1],.77);px(f[3],-53,y,107,2);
  }
  if(burst>0&&burst<1){
    c.save();c.globalAlpha*=clamp((1-burst)*2.1);
    const flash=1-ease(burst*1.48),v=1-(1-burst)**3;
    aura(c,0,-40,109,104,f[2],.88*flash);
    for(let i=-5;i<=5;i++){
      const u=i*17*v,h=-39-v*(120-Math.abs(i)*9+12*cos(i*3));
      c.save();c.globalAlpha*=.58*flash;
      face(i%2?gold[5]:f[2],i*6-4,-38,i*6+4,-38,u+6,h,u-6,h);c.restore();
    }
    for(let j=0;j<57;j++){
      const a=j*2.39996;
      const u=round(122*cos(a)*v),h=round(-39-(117+29*sin(a*19))*v+151*burst*burst);
      if(zone==='salt'){
        oval(f[0],u,h,3,3);oval(f[1],u,h,2,2);px(f[3],u-2,h-2,2);
      }else {
        px(f[1],u,h,5,3);px(f[2],u+round(2*sin(a+t*8)),h-1,3,2);
      }
    }
    c.restore();
  }
  for(let i=0;i<(age<3.5?24:10);i++){
    const k=(i*.618+t*(.43+.2*sin(i)))%1;
    const u=round(52*sin(15*i+sin(t+i)*.3)),v=round(-17-k*(open?80:59));
    const r=k<.35?2:1;
    px(i%2?gold[4]:f[2],u-r,v,2*r+1);px(f[3],u,v-r,1,2*r+1);
  }
  c.restore();
}
