// The on-map altar and the four-second lighting close-up use the same bowl.
// All placement and animation are functions of the existing synchronized clock.
const {PI,sin,cos,exp,abs,min,max}=Math,TAU=PI*2;
const index={forest:1,cave:1,temple:1,coast:2,salt:2};
const colors=[null,["#197644","#68df5e","#fff367","#fff9aa","#ffffe8","#beff8a"],["#3436b4","#157bea","#44fbfb","#baefff","#f7ffff","#91eaff"]];
const clamp=v=>max(0,min(1,v)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const beat=(t,at,d)=>exp(-(((t-at)/d)**2));
const assets=new Map();
function texture(url){
  const im=new Image();im.decoding='async';im.src=url;
  const ready=typeof im.decode==="function"?im.decode().then(()=>true,()=>false):Promise.resolve(!!im.naturalWidth);
  return {im,ready};
}
function get(zone){
  const n=index[zone]??1;
  let row=assets.get(n);
  if(!row&&typeof Image!=='undefined'){
    const prefix='./ue-kindle-'+n;
    const hall=texture(prefix+'.webp'),bowl=texture(prefix+'-bowl.png');
    row={n,hall:hall.im,bowl:bowl.im,ready:Promise.all([hall.ready,bowl.ready])};
    assets.set(n,row);
    // Resolve only the currently played chapter. Keep no unused room in memory.
    for(const k of assets.keys())if(k!==n)assets.delete(k);
  }
  return row;
}
export function preloadKindle(zone){return get(zone)?.ready??Promise.resolve()}
const sprites=new Map();
function flare(c,x,y,w,h,color,alpha){
  if(alpha<.004||w<=0||h<=0)return;
  let img=sprites.get(color);
  if(!img){
    img=document.createElement('canvas');img.width=img.height=144;
    const b=img.getContext('2d'),a=b.createRadialGradient(72,72,0,72,72,72);
    a.addColorStop(0,color);a.addColorStop(.33,color+'86');a.addColorStop(.71,color+'19');a.addColorStop(1,color+'00');
    b.fillStyle=a;b.fillRect(0,0,144,144);sprites.set(color,img);
  }
  c.save();c.globalAlpha*=clamp(alpha);c.globalCompositeOperation='lighter';c.drawImage(img,x-w,y-h,w*2,h*2);c.restore();
}
function circle(c,x,y,r,tint,width,a,scale=1){
  if(a<=0)return;
  c.save();c.globalAlpha*=clamp(a);c.strokeStyle=tint;c.lineWidth=width;
  c.beginPath();c.ellipse(x,y,r,r*scale,0,0,TAU);c.stroke();c.restore();
}
function star(c,x,y,w,col){
  c.fillStyle=col;c.fillRect(x-w*.48,y-.55,w,.96);c.fillRect(x-.59,y-w,.98,w*2);
}
function plume(c,t,k,n){
  const f=colors[n],sea=n===2,ash=n===3;
  const high=k*(118+4*sin(t*5.8)+2.7*cos(t*11.3));
  c.save();c.translate(0,-112);
  flare(c,0,-high*.37,139,128,f[1],k*.73);flare(c,0,0,117,31,f[3],k*.86);
  // A spline burn, with individually delayed tongues. Height follows the
  // cinematic envelope, not the number of frames drawn since ignition.
  const lobes=sea?10:ash?12:9;
  for(let i=0;i<lobes;i++){
    const m=i%2?-1:1,d=(lobes-i-1)/lobes;
    const root=m*d*60,phase=i*2.39+t*(ash?9.8:sea?4.6:6.3);
    const rise=high*(1-d*.53)*(.91+sin(phase)*.16);
    const w=(sea?13:ash?11:15)*(1-d*.23)*Math.sqrt(k);
    const bend=(sea?-root*.67:ash?root*.39:-root*.31)+sin(phase-1)*15;
    for(let j=0;j<5;j++){
      const v=rise*(1-j*.145),r=w*(1.43-j*.183),b=bend*(1-j*.12);
      c.fillStyle=f[j];c.beginPath();
      c.moveTo(root-r,1);
      c.bezierCurveTo(root-r*1.6,-v*.35,root+b*.6-r+sin(phase)*13,-v*.52,root+b*.59-r*.46,-v*.68);
      c.quadraticCurveTo(root+b*.8-r*.34,-v*.85,root+b,-v);
      c.bezierCurveTo(root+b-r*.21,-v*.78,root+b*.12+r*1.4,-v*.44,root+r,-v*.21);
      c.quadraticCurveTo(root+r*.91,7,root,4);c.closePath();c.fill();
    }
  }
  c.globalCompositeOperation='lighter';
  for(let j=0;j<3;j++){
    c.beginPath();
    for(let i=0;i<=27;i++){
      const z=i/27,a=t*4.4+j*2.094+z*(sea?5.8:3.65);
      const x=cos(a)*(72-z*47),y=-z*high*(sea?1.24:1.1)+8*sin(a);
      c.lineTo(x,y);
    }
    c.strokeStyle=f[2];c.globalAlpha=.68*k;c.lineWidth=sea?1.97:.92;c.stroke();
  }
  for(let i=0;i<54;i++){
    const a=(t*(.58+.054*(i%4))+i*.618)%1;
    const x=sin(i*15.8+t+a*2)*(54+19*a),y=-a*high*1.35+7*sin(i);
    c.fillStyle=f[2+i%3];c.globalAlpha=sin(PI*a)*k;
    if(sea)circle(c,x,y,1.1+(i%3)*.8,f[4],.67,.95);
    else if(ash)c.fillRect(x,y,1.3+i%2,1.7+(i%5));
    else star(c,x,y,i%3+1.3,f[4]);
  }
  c.restore();
  flare(c,0,-111,99,21,f[4],k);flare(c,0,-71,74,56,f[2],k*.57);
}
export function vesselHD(c,x,y,zone,t,k=0){
  const row=get(zone);
  if(!row?.bowl?.naturalWidth)return false;
  k=clamp(k);
  const f=colors[row.n];
  c.save();c.translate(Math.round(x),Math.round(y));c.imageSmoothingEnabled=true;
  flare(c,0,-12,151,60,f[2],.14+k*.55);
  c.drawImage(row.bowl,-160,-190,320,224);
  if(k>.004)plume(c,t,k,row.n);
  flare(c,0,-38,20,25,f[2],.5+.18*sin(t*3)+k*.21);
  flare(c,0,-38,8,11,f[4],.48+.23*sin(t*3)+k*.17);
  c.restore();return true;
}
function title(c,w,h,s,name,t){
  const a=ease(t/.51)*(1-ease((t-1.35)/.69));
  if(a<.01)return;
  const size=min(h*.041,w*.056);
  c.save();c.globalAlpha=a;c.translate(w*.5,h*.088);c.textAlign='center';c.textBaseline='middle';
  const g=c.createLinearGradient(0,-h*.096,0,h*.089);
  g.addColorStop(0,'#06091849');g.addColorStop(.44,'#050818ef');g.addColorStop(.61,'#040819dc');g.addColorStop(1,'#03051200');
  c.fillStyle=g;c.fillRect(-w*.5,-h*.096,w,h*.186);
  c.font='bold '+size+'px Georgia,serif';
  const text=c.measureText(name).width;
  c.strokeStyle='#050614';c.lineWidth=size*.137;
  c.strokeText(name,0,0);c.fillStyle='#fff1c8';c.fillText(name,0,0);
  for(const sign of [-1,1]){
    star(c,sign*(text*.5+size*.84),0,size*.29,'#ffda80');
    c.fillStyle='#dfb275';c.fillRect(sign*(text*.5+size*1.31),0,sign*size*2.1,max(1,s*.68));
  }
  c.restore();
}
export function kindle(c,w,h,t,theme,image,heroes,drawHero){
  const [zone,label,,,gold,accent]=theme;
  const row=get(zone);
  if(!row?.hall?.naturalWidth||!row.bowl.naturalWidth)return false;
  const {n}=row,f=colors[n],r=ease((t-2.4)/1.34),hit=beat(t,1.38,.114),pulse=beat(t,2.4,.202);
  const start=ease((t-1.258)/.35),intake=ease((t-.057)/1.18);
  const cam=1.023+.079*ease(t/2)-.086*r+.017*hit+.012*pulse;
  const s=h/594*cam,mid=w*.5,base=h*.723;
  c.save();c.fillStyle='#050512';c.fillRect(0,0,w,h);
  c.translate(mid,base);c.scale(s,s);c.imageSmoothingEnabled=true;
  c.drawImage(row.hall,-528,-429,1056,594);
  c.fillStyle='#04071b';c.globalAlpha=.27-.19*start;c.fillRect(-528,-429,1056,594);c.globalAlpha=1;
  const flash=hit*.65+pulse*.16;
  // Light pool on the chancel. Repeated at each lamp so the whole sanctuary
  // reacts to the blast, without an additional scene graph or blur pass.
  flare(c,0,-312,214,208,f[2],.092+flash+r*.29);
  for(const side of [-1,1])for(const [x,y,sz]of [[206,-187,28],[311,-137,63],[438,-70,83]]){
    flare(c,x*side,y,sz,sz*1.23,n===2&&x<420?f[2]:'#ffad54',.19+.09*sin(t*10+x)+flash);
  }
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){
    const q=clamp((t-1.35-.51*i)/.95);
    if(q>0&&q<1)circle(c,0,0,72+q*578,i%2?accent:gold,1.3+(1-q)*4,1-q,.326);
  }
  const ignite=.12+intake*.31+flash+start*.14;
  for(const size of [146,154,221,267,288])circle(c,0,0,size,f[2],.91,ignite,.325);
  for(let i=0;i<48;i++){
    const phi=i*TAU/48,A=ease(t*2.23-i%12/12);
    if(!A)continue;
    const x=245*sin(phi),y=245*cos(phi)*.325;
    c.globalAlpha=A*(.44+.17*sin(t*5+i*.17)+flash);
    star(c,x,y,i%3?1.87:4.5,i%2?f[3]:f[5]);
  }
  c.restore();
  const zs=1.44+.11*ease(t/2.4)-r*.19,cy=-113*zs;
  flare(c,0,cy,262,188,f[1],.058+.29*intake+.27*start);
  c.save();c.scale(zs,zs);vesselHD(c,0,0,zone,t,start);c.restore();
  c.save();c.globalCompositeOperation='lighter';
  if(t<1.42){
    const shrink=1-ease((t-.056)/1.28);
    for(let i=0;i<118;i++){
      const a=i*2.4+t*(1.8+i%3*.36),d=(42+(i%9)*22)*shrink+2;
      const x=d*cos(a),y=cy+d*.64*sin(a)-shrink*(i%32);
      c.globalAlpha=.55+.31*cos(i*21+t*7);star(c,x,y,1.22+(i%4)*.73,f[3+i%2]);
    }
    c.globalAlpha=1;
    flare(c,0,cy,55,52,f[3],intake*.95);
    flare(c,0,cy,286,5+hit*14,pure,intake*.72);
  }
  if(t>1.35){
    for(let i=0;i<168;i++){
      const q=((t-1.35)*(.49+(i%7)*.029)+i*.618)%1;
      const a=i*.797,v=abs(sin(a))*.46+.64;
      const x=sin(a)*(121+88*q)+sin(i+t*4)*12,y=cy-(q*360*v-48)*start;
      c.globalAlpha=.84*start*sin(PI*q);
      if(n===1&&i%4===0){
        c.save();c.translate(x,y);c.rotate(t*4+i*8);c.fillStyle=f[5];c.fillRect(-3,-1.5,7,3);c.restore();
      }else if(n===2&&i%3===0)circle(c,x,y,1+q*3,f[3],1,.85);
      else {c.fillStyle=f[2+i%3];c.fillRect(x,y,i%3+1,2+(i%5)*.87);}
    }
    c.globalAlpha=1;
  }
  if(t>2.36){
    const k=ease((t-2.36)/.42);
    for(let i=0;i<19;i++){
      const x=(i-9)*22.7*(.13+r*.9)+25*sin(i*51+t*.83);
      const spread=(12+31*r)*k;
      c.globalAlpha=k*(.068+.039*sin(i*31+t*4));
      c.fillStyle=i%2?gold:accent;c.beginPath();
      c.moveTo(-29,cy);c.lineTo(x-spread,-580);c.lineTo(x+spread,-580);c.lineTo(29,cy);c.fill();
    }
    c.globalAlpha=1;
    flare(c,0,-361,14+119*r,313,f[3],k*.91);
  }
  c.restore();
  flare(c,0,cy,425,333,f[3],flash+.26*r);
  flare(c,0,cy,530,21+hit*49,f[4],hit+.37*pulse);
  flare(c,0,cy,58,438,f[3],hit*.47);
  // Party members stand in a shallow chevron, facing the altar. Keep them
  // out of the brightest core of the vertical flash.
  const count=heroes.length,half=w/(2*s),slots=Math.ceil(count/2);
  const far=min(268,half-43),near=min(103,far*.54);
  const actorScale=min(1.65,half/(count>4?174:147));
  for(let i=count-1;i>=0;i--){
    const member=heroes[i],side=i%2?1:-1,step=i>>1;
    const x=side*(count===1?near:near+step*(far-near)/max(1,slots-1)),y=83-9*step*step;
    c.save();c.translate(x,y);c.scale(-side*actorScale,actorScale);
    c.fillStyle='#03030fc7';c.beginPath();c.ellipse(0,0,18,4,0,0,TAU);c.fill();
    c.imageSmoothingEnabled=false;
    drawHero(c,0,0,member.classId,{...member,facing:0,side:1,motion:0,runTime:t,down:false,charging:false,rolling:false,attackAt:-10,poseAt:-10});
    c.restore();
  }
  c.restore();title(c,w,h,s,label,t);
  return true;
}
const pure='#fffbda';
