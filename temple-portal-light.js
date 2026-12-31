/* Shared portal light, cached feathered doorway mask, reusable motion surface. */
const surfaces=new Map(),TAU=Math.PI*2,PAD=1.27;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,v)=>{const x=clamp((v-a)/(b-a));return x*x*(3-2*x);};
const rgba=(hex,a)=>{const h=hex.replace('#','');return 'rgba('+parseInt(h.slice(0,2),16)+','+parseInt(h.slice(2,4),16)+','+parseInt(h.slice(4,6),16)+','+a+')';};
const canvas=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e;};
function distance(x,y,pts){
  let inside=false,d=Infinity;
  for(let i=0,j=pts.length-1;i<pts.length;j=i++){
    const [ax,ay]=pts[j],[bx,by]=pts[i],dx=bx-ax,dy=by-ay;
    if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
    const k=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1));
    d=Math.min(d,Math.hypot(x-ax-k*dx,y-ay-k*dy));
  }
  return inside?d:-d;
}
function makeMasks(W,H,pts){
  const light=canvas(W,H),back=canvas(W,H),l=light.getContext('2d'),b=back.getContext('2d');
  const li=l.createImageData(W,H),bi=b.createImageData(W,H);
  const p=pts.map(([x,y])=>[(x/PAD+1)*W*.5,(y/PAD+1)*H*.5]);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const d=distance(x+.5,y+.5,p),i=(y*W+x)*4;
    // Soft luminous edge before and just beyond the real jamb; a separate
    // dark narrow feather conceals only the baked closed door leaf.
    li.data[i]=li.data[i+1]=li.data[i+2]=255;li.data[i+3]=Math.round(255*smooth(-3.2,7.5,d));
    bi.data[i]=bi.data[i+1]=bi.data[i+2]=255;bi.data[i+3]=Math.round(255*smooth(-.8,2.6,d));
  }
  l.putImageData(li,0,0);b.putImageData(bi,0,0);return {light,back};
}
function particleSprite(p){
  const e=canvas(18,18),c=e.getContext('2d'),g=c.createRadialGradient(9,9,0,9,9,9);
  g.addColorStop(0,'#fff8e1');g.addColorStop(.17,p.c);g.addColorStop(.40,rgba(p.a,.68));g.addColorStop(.75,rgba(p.a,.20));g.addColorStop(1,rgba(p.b,0));
  c.fillStyle=g;c.fillRect(0,0,18,18);return e;
}
function getSurface(key,w,h,polygon,p){
  const id=key+'|'+Math.round(h/w*100)+'|'+p.a+'|'+p.b+'|'+p.c+'|'+JSON.stringify(polygon);
  let e=surfaces.get(id);if(e)return e;
  const W=92,H=Math.max(100,Math.min(192,Math.round(W*h/w)));
  const masks=makeMasks(W,H,polygon),backing=canvas(W,H),bc=backing.getContext('2d');
  bc.fillStyle='#111623';bc.fillRect(0,0,W,H);
  bc.globalCompositeOperation='destination-in';bc.drawImage(masks.back,0,0);bc.globalCompositeOperation='source-over';
  e={W,H,mask:masks.light,backing,fx:canvas(W,H),particle:particleSprite(p),frame:-1};
  if(surfaces.size>=12)surfaces.delete(surfaces.keys().next().value);
  surfaces.set(id,e);return e;
}
function paintFrame(e,t,p){
  const frame=Math.floor(t*32);if(e.frame===frame)return;e.frame=frame;
  const {W,H,fx,mask,particle}=e,c=fx.getContext('2d');
  const sx=W/(2*PAD),sy=H/(2*PAD),pulse=.04*Math.sin(t*2.1);
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,W,H);
  c.save();c.translate(W*.5,H*.5);c.scale(sx,sy);
  // Radial core fades into the actual opening, never a rectangular plane.
  const halo=c.createRadialGradient(0,.07,.32,0,.07,1.44);halo.addColorStop(0,rgba(p.a,.13));halo.addColorStop(.65,rgba(p.a,.07));halo.addColorStop(1,rgba(p.a,0));c.fillStyle=halo;c.fillRect(-PAD,-PAD,PAD*2,PAD*2);
  const g=c.createRadialGradient(0,.07,0,0,.07,1.23+pulse);
  g.addColorStop(0,'#fff7dd');g.addColorStop(.15,rgba(p.c,.98));g.addColorStop(.37,rgba(p.a,.77));
  g.addColorStop(.66,rgba(p.b,.36));g.addColorStop(1,rgba(p.b,0));
  c.fillStyle=g;c.fillRect(-PAD,-PAD,PAD*2,PAD*2);
  // Three fading animated wisps with diffuse broad passes and pale cores.
  c.lineCap='round';c.lineJoin='round';
  for(let a=0;a<3;a++){
    const phase=a*TAU/3-t*.95;
    c.beginPath();
    for(let j=0;j<=38;j++){
      const r=.10+j*.021,angle=phase+r*6.15+.16*Math.sin(t*1.1+j*.19+a);
      const x=Math.cos(angle)*r,y=.06+Math.sin(angle)*r*.87;
      j?c.lineTo(x,y):c.moveTo(x,y);
    }
    for(const [width,opacity,col] of [[.15,.065,p.a],[.092,.12,p.a],[.045,.23,a%2?p.c:p.a],[.018,.31,p.c]]){
      c.globalAlpha=opacity*(.85+.15*Math.sin(t*1.8+a));c.strokeStyle=col;c.lineWidth=width;c.stroke();
    }
  }
  c.restore();
  // Small soft motes in the same rotating flow, bounded reused sprites.
  for(let i=0;i<18;i++){
    const k=(t*.19+i*.61803398875)%1,r=.13+k*.79;
    const a=i*2.399963+t*.92+r*4.1;
    const x=W*.5+Math.cos(a)*r*sx,y=H*.5+(.06+Math.sin(a)*r*.86)*sy;
    const size=(3.9+(i%4)*.8)*(1+.23*Math.sin(t*2+i));
    c.globalAlpha=(.39+.42*(i%5)/4)*Math.sin(k*Math.PI);
    c.drawImage(particle,x-size/2,y-size/2,size,size);
  }
  c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0);
  c.globalCompositeOperation='source-over';
}
export function drawTemplePortalLight(c,{x=0,y=0,w,h,polygon,t=0,palette,backing=false,key='temple'}){
  if(!w||!h||!palette||!polygon?.length)return false;
  const p=palette,e=getSurface(key,w,h,polygon,p);paintFrame(e,t,p);
  c.save();c.imageSmoothingEnabled=true;
  if(backing)c.drawImage(e.backing,x-w*PAD,y-h*PAD,w*PAD*2,h*PAD*2);
  c.drawImage(e.fx,x-w*PAD,y-h*PAD,w*PAD*2,h*PAD*2);c.restore();return true;
}