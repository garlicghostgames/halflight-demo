// Both atlases use individual alpha silhouettes with five pixels of foot room.
const foliage={pine:0,oak:1,rock:4,fern:5,moonFlowers:6,mushroom:7,crystal:8,tent:9,house:10};
const scale=[.93,.94,.89,.9,.57,.46,.53,.44,.76,.96,1,.92];
export function nocturneTile(c,sheet,i,x,y,s=1,flip=false){
  c.save();
  c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);
  const size=Math.round(144*s);
  c.imageSmoothingEnabled=false;
  c.drawImage(sheet,i%4*144,Math.floor(i/4)*144,144,144,-Math.round(size/2),-Math.round(139*s),size,size);
  c.restore();
}
// Scale and shade each silhouette only once. The atlas has 11 silhouettes
// and 6 fixed sizes. The screen pass only adds moving window light & smoke.
const scenery=new Map();
function propStamp(sheet,i,variant,glow,oval){
  const key=i*6+variant;
  if(scenery.has(key))return scenery.get(key);
  const s=scale[i]*(.9+variant*.038),big=i<=3||i>=9,rx=(big?36:21)*s;
  const stamp=document.createElement('canvas');
  const w=Math.ceil(85*s),h=Math.ceil(146*s);
  stamp.width=w*2;stamp.height=h+30;
  const c=stamp.getContext('2d');c.translate(w,h);
  const flip=variant%2===1;
  oval(c,'#0a122692',rx*.15,0,rx,rx*.31);
  if(big){
    c.save();c.translate(12,4);c.scale(1,.39);glow(c,'#050b21',0,0,58,.55);c.restore();
    // Pool of amber light under the cottage stoop or tent entrance.
    if(i>=9){
      c.save();c.translate((flip?1:-1)*18*s,7);c.scale(1,.42);
      glow(c,'#ffb45e',0,0,44,.48);c.restore();
    }
  }
  if(i===7||i===8)glow(c,i===7?'#bb74ff':'#70b7fc',0,-9,38*s,.46);
  nocturneTile(c,sheet,i,0,Math.round(rx*.13),s,flip);
  if(big){
    // Ground the exposed roots / corners of the foundation with low tufts.
    for(const side of [-1,1]){
      const a=Math.round(side*(i===10?42:21)*s);
      for(let k=0;k<9;k++){
        const x=a+k-4,y=1+((k+variant)*3)%5,n=2+((k+3)*7+variant)%5;
        c.fillStyle='#172336';c.fillRect(x-1,y-n,2,n);
        c.fillStyle=k%2?'#436348':'#5d784b';c.fillRect(x,y-n,1,n);
        c.fillStyle=k%3?'#8d9e60':'#738e74';c.fillRect(x+side,y-n-1,1,2);
        if(k%4===variant%3){
          c.fillStyle='#805793';c.fillRect(x+side-1,y-n-2,3,2);
          c.fillStyle='#d8a2dc';c.fillRect(x+side,y-n-3,1,2);
        }
      }
    }
  }
  const item={stamp,w,h,s,flip};scenery.set(key,item);return item;
}
export function nocturneProp(c,sheet,p,x,y,t,glow,oval){
  if(!sheet.naturalWidth||!Object.hasOwn(foliage,p.kind))return false;
  const seed=p.seed??Math.floor(p.x/4+p.y/4);
  let i=foliage[p.kind];
  if(i===0&&seed%4===1)i=3;
  if(i===1&&(p.russet||seed%3===1))i=2;
  const {stamp,w,h,s,flip}=propStamp(sheet,i,Math.abs(Math.floor(seed))%6,glow,oval);
  x=Math.round(x);y=Math.round(y);
  c.drawImage(stamp,x-w,y-h);
  const side=flip?-1:1;
  if(i===10||i===9)glow(c,'#ffac53',x+14*side,y-19,32,.23+Math.sin(t*3+p.x)*.035);
  if(i===10){
    c.save();const alpha=c.globalAlpha;
    for(let j=0;j<5;j++){
      const age=(t*.29+j*.2+p.x*.31)%1;
      const cx=x+side*32*s+age*14+Math.sin(age*6+t)*2,cy=y-(120*s+age*34);
      c.globalAlpha=alpha*(1-age)*.23;
      oval(c,'#bfd4e7',cx,cy,3+age*6,3+age*4);
    }
    c.restore();
  }
  if(i===8){
    const pulse=Math.cos(t*3+seed);
    if(pulse>.67){
      c.save();c.globalAlpha*=(pulse-.67)*2.5;
      const xx=x+Math.round(side*4*s),yy=y-Math.round(53*s);
      c.fillStyle='#caf9ff';c.fillRect(xx,yy-3,1,7);c.fillRect(xx-2,yy,5,1);c.restore();
    }
  }
  return true;
}

// Parallax glades of mist. Cached alpha fields keep the moving light off the CPU.
let haze;
export function moonlight(c,w,h,camera,zone,t){
  if(!haze){
    haze=document.createElement('canvas');haze.width=400;haze.height=160;
    const b=haze.getContext('2d');
    for(let i=0;i<12;i++){
      const x=75+i*22,y=80+Math.sin(i*2.3)*12,r=44+20*Math.sin(i*.29);
      const g=b.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#88bfff36');g.addColorStop(1,'#80baff00');b.fillStyle=g;b.fillRect(x-r,y-r,r*2,r*2);
    }
  }
  c.save();c.globalCompositeOperation='screen';c.imageSmoothingEnabled=true;
  c.globalAlpha=zone==='forest'?.38:.26;
  for(let i=0;i<6;i++){
    const period=w+450,dy=h+126;
    const x=((i*281+t*(4+i%3)-camera.u*.91)%period+period)%period-240;
    const y=((i*179+Math.sin(i+t*.13)*10-camera.v*.82)%dy+dy)%dy-65;
    c.drawImage(haze,x-165,y-49,495,80);
  }
  c.restore();
}
