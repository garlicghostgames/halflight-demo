const art=new Map(),ink='#100f21';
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

// A single cut-stone shaft. World, offer panel and both native builds use the
// same 2x sprite at the original 60,112 pivot. No changes to collision or relics.
function build(zone){
  const slab=document.createElement('canvas');
  slab.width=240;slab.height=260;
  const c=slab.getContext('2d');c.scale(2,2);c.translate(originX,originY);
  const {dot,line,oval,poly,mirror,stone}=tools(c);
  const s=marble[zone],p=light[zone],g=gold;
  let seed=731;
  const rand=n=>Math.floor(n*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
  // Three fractured, bevelled octagonal courses. Upper-left light.
  function tier(y,w,d,t){
    const a=w-10;
    poly(ink,-w-2,y+d,-w-2,y-2,-a,y-7,a,y-7,w+2,y-2,w+2,y+d,a,y+d+6,-a,y+d+6);
    poly(t[1],-w,y,-a,y-5,a,y-5,w,y,w,y+d,a,y+d+4,-a,y+d+4,-w,y+d);
    poly(t[3],-w,y,-a,y-5,a,y-5,w,y,a,y+4,-a,y+4);
    poly(t[2],-w,y,-a,y+4,-a,y+d+4,-w,y+d);
    dot(t[2],-a,y+4,a+5,d);
    line(t[4],1,-w,y,-a,y+4,3,y+4);line(t[3],1,3,y+4,a,y+4,w,y);
    for(let x=6-a;x<a;x+=12){dot(t[0],x,y+5,1,d-1);dot(t[3],x+1,y+5,1,2);}
  }
  tier(-6,35,6,s);tier(-13,30,6,s);tier(-19,24,5,g);
  // Tapered basalt, chipped corners, stepped pyramidion and inset brass bezel.
  poly(ink,-22,-17,-16,-86,0,-108,16,-86,22,-17,11,-13,-12,-13);
  poly(s[1],-20,-18,-14,-85,0,-105,14,-85,20,-18,10,-15,-10,-15);
  poly(s[2],-20,-18,-14,-85,-9,-82,-13,-15);
  poly(s[0],10,-82,14,-85,20,-18,13,-15);
  poly(s[3],-14,-85,0,-105,-5,-84,-9,-82);
  poly(s[2],-5,-84,0,-105,10,-82);
  line(s[4],1,-20,-19,-14,-85,0,-105,-5,-85);
  line(s[3],1,1,-104,14,-85,20,-19);
  line(g[1],4,-14,-84,-9,-81,9,-81,14,-84);
  line(g[3],2,-14,-85,-9,-82,9,-82,14,-85);
  line(g[4],1,-14,-86,-9,-83,1,-83);
  for(let i=0;i<65;i++){
    const y=-78+rand(59),x=rand(22)-11;
    dot(i%3?s[0]:s[2],x,y,1+rand(3),1);
  }
  for(const d of [-1,1]){
    line(s[0],2,d*9,-80,d*13,-18);
    line(d<0?s[3]:s[2],1,d*10,-80,d*14,-18);
    line(g[2],1,d*7,-77,d*8,-68,d*13,-62);
    line(g[2],1,d*10,-21,d*9,-39,d*14,-45);
    for(const y of [-73,-35,-28])dot(g[3],d*(y<-50?13:16)-1,y,2,2);
    line(ink,2,d*16,-43,d*12,-39,d*14,-36);
  }
  poly(ink,0,-80,17,-57,0,-31,-17,-57);
  poly(g[2],0,-78,16,-57,0,-33,-16,-57);
  poly(s[0],0,-75,14,-57,0,-36,-14,-57);
  line(g[4],1,-15,-57,0,-77,6,-69);
  line(g[3],1,14,-55,0,-34,-6,-43);
  for(const y of [-91,-26,-11]){
    poly(ink,0,y-5,5,y,0,y+5,-5,y);
    poly(g[3],0,y-4,3,y,0,y+4,-3,y);
    poly(g[0],0,y-2,2,y,0,y+2,-2,y);
  }
  for(let i=0;i<22;i++)stone((i%2?1:-1)*(19+rand(22)),rand(8)-5,2+rand(4),2+rand(2),s);
  // Keep each silhouette open above the shoulders so it reads against trees.
  if(zone==='forest'){
    const leaf=palette('0a1f26 124035 276455 6ba64d c8ed80');
    for(const d of [-1,1]){
      line(ink,5,36*d,-5,24*d,-14,21*d,-32,27*d,-42,26*d,-49);
      line('#956138',2,36*d,-5,24*d,-14,21*d,-32,27*d,-42,26*d,-49);
      for(let i=0;i<31;i++){
        const y=-9-rand(d===1?26:38),x=d*(22+rand(11));
        oval(leaf[0],x,y,4,3);oval(leaf[1+rand(2)],x,y-1,3,2);
        dot(leaf[3],x-2,y-3,3);dot(leaf[4],x-2,y-3);
        if(i%8===0){dot('#e67a9c',x,y,2,2);dot('#fff1af',x,y);}
      }
    }
    line(leaf[2],2,-24,-39,-16,-54,-18,-75,-12,-86);
    for(const [x,y] of [[-16,-77],[-17,-69],[-19,-61],[-23,-54],[-18,-50]])stone(x,y,3,2,leaf);
  }else if(zone==='cave'){
    mirror(()=>{
      for(const [x,y,h,b] of [[25,-14,30,5],[32,-8,17,6],[21,-7,13,-1]]){
        const u=x+b;
        poly(ink,x-6,y,u-5,y-h+5,u,y-h-3,u+6,y-h+5,x+5,y);
        poly(p[1],x-4,y,u-4,y-h+6,u,y-h,u+4,y-h+6,x+3,y);
        poly(p[2],x-4,y,u-4,y-h+6,u,y-h,x,y-2);
        line(p[3],1,x-4,y-3,u-4,y-h+6,u,y-h,u+2,y-h+5);
      }
    });
  }else if(zone==='coast'){
    mirror(()=>{
      for(const path of [[23,-10,31,-23,29,-40],[30,-22,40,-28,40,-35],[30,-30,24,-33,24,-38]]){
        line(ink,6,...path);line('#b04d54',4,...path);line('#ff9471',1,...path);
      }
      for(let j=0;j<7;j++)stone(19+3*j,-9-round(5*sin(j*.56)),3,3,s);
    });
  }else{
    mirror(()=>{
      poly(ink,19,-10,26,-42,34,-33,37,-6);
      poly(s[1],21,-11,27,-38,32,-32,35,-7);
      line(s[3],1,21,-11,27,-38,32,-32);
      line(p[2],2,29,-14,27,-22,30,-24,29,-30);
      for(let i=0;i<8;i++){
        const x=17+i*3,y=-48+round(32*sin(i*.2));
        oval(ink,x,y,4,4);oval(g[2],x,y,3,3);oval(ink,x,y,2,2);dot(g[4],x-2,y-3,3);
      }
    });
  }
  return slab;
}

// Arcane stones: authored on a 120x130 logical pixel grid, then cached at 2x.
// Each region has its own sculpted silhouette and carved facets; the existing
// animation uses the same 60,112 base, -108 tip and -57 central rune anchor.
const arcaneRegion=zone=>zone==='forest'||zone==='coast'||zone==='cinder';
const cursedRune={
  forest:palette('330e32 991344 eb265c ff6b86 ffd2b7'),
  coast:palette('301339 782b9a d04beb f39cfd ffe5ff'),
  cinder:palette('330e32 991344 eb265c ff6b86 ffd2b7')
};
const arcaneGem={
  forest:[[-7,-88,4],[-21,-54,4],[15,-28,4],[23,-60,3]],
  coast:[[6,-98,3],[-8,-82,4],[15,-28,3]],
  cinder:[[-6,-78,4],[-3,-27,4],[16,-15,4]]
};
function buildArcane(zone,cursed){
  const logical=document.createElement('canvas');logical.width=120;logical.height=130;
  const c=logical.getContext('2d');c.translate(originX,originY);
  const {dot,line,oval}=tools(c);
  // Rasterise each rock plane by pixel-centre coverage rather than smoothing
  // diagonal polygon edges. The native size remains genuinely pixel-aligned.
  function poly(color,...v){
    const n=v.length/2,ys=[];for(let k=1;k<v.length;k+=2)ys.push(v[k]);
    for(let y=Math.floor(Math.min(...ys));y<Math.ceil(Math.max(...ys));y++){
      const mid=y+.5,cross=[];
      for(let i=0,j=n-1;i<n;j=i++){
        const x1=v[j*2],y1=v[j*2+1],x2=v[i*2],y2=v[i*2+1];
        if((y1>mid)!==(y2>mid))cross.push(x1+(mid-y1)*(x2-x1)/(y2-y1));
      }
      cross.sort((a,b)=>a-b);
      for(let k=0;k+1<cross.length;k+=2){
        const x=Math.ceil(cross[k]-.5),r=Math.ceil(cross[k+1]-.5);
        if(r>x)dot(color,x,y,r-x);
      }
    }
  }
  const table={
    forest: cursed?palette('1b172d 302d42 49495b 62616d 858375 9a967e'):palette('15202b 2a3542 414e54 606d64 83917c bbc7a0'),
    coast: cursed?palette('1e192f 302e4b 4d456a 6b6085 998eb2 c4b9d0'):palette('132136 253950 3f546c 617b91 8ca9b8 c6d9d5'),
    cinder: cursed?palette('21162c 302339 493449 665064 957785 c6a0a7'):palette('1a1729 292433 403644 60505a 8a6d75 c19a87')
  };
  const s=table[zone],p=cursed?cursedRune[zone]:light[zone],g=gold;
  const cavity=zone==='forest'?'#12272c':zone==='coast'?'#11273d':'#281d29';
  const inside=(x,y,v)=>{
    let state=false;
    for(let i=0,j=v.length/2-1;i<v.length/2;j=i++){
      const a=v[i*2],b=v[i*2+1],q=v[j*2],r=v[j*2+1];
      if((b>y)!==(r>y)&&x<(q-a)*(y-b)/(r-b)+a)state=!state;
    }
    return state;
  };
  let seed=zone==='forest'?1491:zone==='coast'?7121:3091;
  function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296);}
  function facet(shade,v,density=13){
    poly(s[shade],...v);
    if(density===0)return;
    const xs=v.filter((_,i)=>i%2===0),ys=v.filter((_,i)=>i%2===1);
    const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
    for(let i=0;i<density;i++){
      const x=minX+random(Math.max(1,maxX-minX)),y=minY+random(Math.max(1,maxY-minY));
      if(!inside(x+.5,y+.5,v))continue;
      dot(s[Math.max(0,Math.min(5,shade+(i%3===0?1:-1)))],x,y,1,1);
      if(i%5===0&&inside(x+1.5,y+.5,v))dot(s[Math.max(0,shade-1)],x+1,y);
    }
    // Broken mineral clusters, not a uniform noise overlay. Small irregular
    // chippings catch light on the upper edge and leave dark relief below.
    for(let i=0;i<Math.ceil(density*.52);i++){
      const x=minX+random(Math.max(1,maxX-minX)),y=minY+random(Math.max(1,maxY-minY));
      const w=2+random(4),h=1+random(3),highlight=i%3===0;
      const col=s[Math.max(0,Math.min(5,shade+(highlight?1:-1)))];
      for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++){
        if(dy&&dx===w-1 || !inside(x+dx+.5,y+dy+.5,v))continue;
        if(dx+dy===0||random(4))dot(col,x+dx,y+dy);
      }
      if(!highlight&&inside(x+.5,y-1+.5,v))dot(s[Math.min(5,shade+1)],x,y-1,1,1);
    }
  }
  function goldTrace(...v){
    line(g[0],4,...v);line(g[1],3,...v);line(g[3],2,...v);
    for(let i=0;i+3<v.length;i+=4)line(g[4],1,v[i],v[i+1],v[i+2],v[i+3]);
  }
  function channel(...v){
    line(s[0],4,...v);line(p[0],3,...v);line(p[1],1,...v);
  }
  function diamond(x,y,r){
    poly(ink,x,y-r-2,x+r+2,y,x,y+r+2,x-r-2,y);
    poly(g[1],x,y-r-1,x+r+1,y,x,y+r+1,x-r-1,y);
    poly(g[3],x,y-r,x+r,y,x,y+r,x-r,y);
    poly(s[0],x,y-r+2,x+r-2,y,x,y+r-2,x-r+2,y);
    line(g[4],1,x-r,y,x,y-r,x+r-1,y-1);
    line(g[2],1,x+r,y,x,y+r,x-r,y);
  }
  function rock(x,y,w,h){
    poly(ink,x-w-1,y-1,x-w+1,y-h-1,x+1,y-h-2,x+w+1,y-h+2,x+w+2,y+1,x+1,y+3,x-w,y+2);
    poly(s[1],x-w,y,x-w+1,y-h,x+1,y-h-1,x+w,y-h+2,x+w,y+1,x+1,y+2,x-w,y+1);
    poly(s[3],x-w+1,y-h,x+1,y-h-1,x+w,y-h+2,x+1,y-h+3,x-w+1,y-h+2);
    poly(s[2],x-w,y,x-w+1,y-h+2,x+1,y-h+3,x+1,y+2);
    line(s[4],1,x-w+1,y-h,x+1,y-h-1);
    if(w>5)line(s[0],1,x+1,y-h+3,x-1,y-1,x+1,y+2);
  }
  // Broken natural pedestal, not a masonry cylinder. Its low course occupies
  // the same -13px crumble pivot used by the approved death animation.
  poly(ink,-43,0,-40,-9,-26,-13,15,-14,37,-8,44,0,37,6,-35,6);
  poly(s[1],-42,0,-38,-8,-24,-12,15,-13,35,-7,42,0,36,5,-35,5);
  poly(s[3],-38,-8,-24,-12,15,-13,35,-7,32,-3,-28,-3);
  poly(s[2],-42,0,-28,-3,-2,-3,-2,5,-35,5);
  line(s[4],1,-38,-8,-24,-12,-10,-12);
  // Main body and carved reliefs: crescent grove, curl of a tidal wave,
  // and flaked obsidian blade. Their uppermost pixel is at the shared tip.
  if(zone==='forest'){
    const left=[-30,-9,-32,-29,-36,-47,-34,-65,-28,-81,-17,-94,0,-108,6,-97,5,-87,-2,-75,-12,-65,-16,-55,-15,-45,-8,-33,-2,-21,-4,-9];
    const right=[3,-9,5,-26,14,-40,16,-53,12,-65,8,-77,17,-78,27,-66,33,-47,30,-34,33,-18,36,-10,19,-6];
    poly(ink,-33,-7,-35,-28,-38,-48,-36,-67,-31,-82,-19,-96,0,-110,8,-98,7,-86,-1,-73,-10,-63,-13,-55,-12,-46,-5,-33,1,-21,-1,-7);
    poly(ink,1,-7,3,-26,12,-41,14,-53,10,-64,6,-79,18,-81,29,-67,35,-47,32,-34,35,-18,38,-9,19,-4);
    facet(2,left,65);facet(1,right,38);
    facet(4,[-32,-29,-36,-47,-34,-65,-28,-81,-17,-94,0,-108,-5,-96,-19,-82,-23,-68,-24,-48,-25,-30,-20,-13],45);
    facet(3,[-20,-13,-25,-30,-24,-48,-23,-68,-19,-82,-5,-96,6,-97,5,-87,-5,-75,-11,-65,-16,-55,-15,-45,-8,-33,-2,-21,-4,-9],48);
    facet(0,[-4,-9,-2,-21,-8,-33,-15,-45,-16,-55,-12,-65,-2,-75,5,-87,4,-82,-8,-66,-9,-55,-6,-43,2,-31,7,-18,3,-9],16);
    facet(3,[8,-77,17,-78,27,-66,33,-47,30,-34,24,-41,24,-53,18,-66,13,-68],25);
    facet(4,[17,-78,27,-66,33,-47,30,-34,30,-49,23,-65],10);
    facet(2,[3,-9,5,-26,14,-40,16,-53,12,-65,8,-77,13,-68,18,-66,24,-53,24,-41,30,-34,33,-18,36,-10,19,-6],45);
    poly(cavity,-10,-63,-4,-72,4,-76,8,-69,14,-59,17,-49,11,-36,2,-23,-5,-25,-10,-38,-14,-51);
    channel(-4,-72,-9,-65,-14,-55,-13,-43,-6,-33,1,-21);
    channel(7,-73,12,-63,16,-54,16,-47,8,-33,3,-25);
    goldTrace(-15,-91,-10,-96,-2,-102);
    goldTrace(-7,-88,-12,-81,-16,-74);
    goldTrace(23,-60,22,-46,15,-32,14,-20);
    line(s[5],1,-35,-47,-34,-64,-28,-80,-17,-94,0,-108);
    line(s[3],2,-29,-18,-29,-36,-32,-48,-29,-58);
    line(s[0],2,-21,-35,-24,-27,-21,-17,-25,-9);
    line(s[0],2,27,-39,26,-31,30,-19,28,-14);
    // Split slate flakes run diagonally up the shoulder in broad, chipped
    // layers and catch light as narrow broken edges.
    for(const v of [[-31,-75,-26,-76,-25,-82,-18,-86],[-29,-60,-25,-63,-20,-62,-18,-67],[-28,-47,-23,-51,-20,-49],[-22,-29,-19,-32,-14,-30],[-31,-14,-26,-18,-22,-17],[21,-67,24,-62,22,-57],[24,-45,27,-39,24,-31],[24,-23,28,-20,29,-15]]){
      line(s[1],2,...v);
      const ridge=v.map((n,i)=>i%2?n-1:n-1);line(s[4],1,...ridge);
    }
    const root=cursed?palette('181828 44343e 68504b 96755d'):palette('1b2026 47382e 69523b a27e52');
    for(const v of [[-39,-1,-28,-9,-24,-20,-27,-35,-25,-48],[-22,-4,-20,-12,-17,-19], [29,-5,23,-12,26,-27]]){
      line(root[0],5,...v);line(root[1],3,...v);line(root[3],1,...v);
    }
    const leaf=cursed?palette('222638 394044 5e6553 8f8b64 c2ac84'):palette('132c2d 31553d 567d42 8ca657 c9db82');
    function leaves(x,y,size=3){
      poly(leaf[0],x-size-1,y,x-1,y-size-1,x+size+1,y-size,x+size,y+size,x,y+size+1);
      poly(leaf[2],x-size,y,x,y-size,x+size,y-1,x+size-2,y+size,x-2,y+size-1);
      line(leaf[3],1,x-size,y,x,y-size,x+size,y-1);dot(leaf[4],x-1,y-size,2,1);
    }
    for(const [x,y,n] of [[-26,-79,3],[-31,-72,5],[-34,-62,4],[-31,-54,3],[-36,-43,4],[-31,-37,3],[-24,-24,3],[-34,-14,4],[17,-74,4],[24,-69,4],[29,-60,3],[32,-53,3],[34,-13,4],[-15,-96,2],[-22,-88,3]]){
      leaves(x,y,n);if(y>-85&&random(2))leaves(x-4,y+4,n-1);
    }
    for(let i=0;i<12;i++){const x=-37+random(75),y=-5+random(6);leaves(x,y,2+random(3));}
    for(const [x,y] of [[-30,-70],[-15,-92],[-26,-5],[25,-8]]){dot('#f6e6c3',x-1,y,3,1);dot('#f6e6c3',x,y-1,1,3);dot('#e8af72',x,y);}
  }else if(zone==='coast'){
    const wave=[-22,-9,-33,-20,-37,-37,-33,-49,-25,-61,-30,-76,-35,-88,-28,-98,-15,-105,0,-108,13,-107,25,-102,30,-95,28,-90,22,-94,13,-98,5,-94,-3,-83,-5,-69,-4,-55,-1,-44,-1,-30,-9,-17,-11,-7];
    poly(ink,-24,-7,-35,-18,-39,-37,-35,-50,-27,-61,-32,-75,-37,-88,-31,-100,-16,-107,0,-110,14,-109,27,-104,32,-96,31,-89,26,-87,20,-92,13,-96,7,-92,-1,-82,-3,-69,-2,-55,1,-43,1,-29,-7,-16,-9,-6);
    facet(2,wave,80);
    facet(4,[-35,-88,-28,-98,-15,-105,0,-108,13,-107,25,-102,30,-95,18,-100,6,-102,-5,-100,-19,-92,-25,-83,-22,-78],52);
    facet(3,[-35,-88,-25,-83,-22,-78,-21,-68,-26,-54,-32,-42,-30,-31,-22,-22,-15,-11,-22,-9,-33,-20,-37,-37,-33,-49,-25,-61,-30,-76],48);
    facet(0,[-11,-7,-9,-17,-1,-30,-1,-44,-4,-55,-5,-69,-3,-83,5,-94,13,-98,22,-94,28,-90,30,-95,18,-100,6,-102,-5,-96,-10,-83,-12,-68,-9,-56,-8,-42,-9,-29,-16,-15],26);
    facet(3,[-22,-78,-25,-83,-19,-92,-5,-100,6,-102,13,-98,5,-94,-3,-83,-5,-69,-15,-65,-18,-77],23);
    poly(cavity,-3,-81,7,-93,13,-95,17,-91,16,-78,18,-65,17,-52,10,-35,7,-20,-1,-9,-10,-18,-8,-33,-7,-52,-9,-65);
    const shard=[4,-8,6,-25,15,-37,17,-53,15,-64,24,-67,27,-55,25,-40,19,-27,19,-10];
    poly(ink,2,-7,4,-26,13,-38,15,-53,13,-65,25,-69,29,-56,27,-39,21,-27,21,-9);
    facet(2,shard,29);facet(4,[15,-64,24,-67,27,-55,25,-40,19,-27,17,-37,21,-52,19,-59],19);
    facet(1,[4,-8,6,-25,15,-37,17,-53,15,-64,19,-59,21,-52,17,-37,19,-27,19,-10],17);
    // Deep water-cut holes and curved channels make this a different sculpture,
    // including twin recesses along the wave's rising left shoulder.
    for(const [x,y,w,h] of [[-26,-42,8,12],[-22,-74,5,7],[-13,-91,4,4]]){
      oval(s[1],x,y,w+2,h+2);oval(s[4],x-1,y-1,w+1,h+1);
      oval(s[2],x,y,w,h);oval(s[0],x+1,y+1,w-2,h-2);
      line(s[3],1,x-w,y,x-w+2,y+h-3,x,y+h-1);
    }
    line(s[5],1,-35,-88,-28,-98,-15,-105,0,-108,12,-107);
    line(s[3],2,-22,-10,-28,-23,-30,-31,-29,-42);
    line(s[4],1,-17,-13,-20,-22,-21,-29);
    // Parallel, carved tide channels and scalloped inner rims like the
    // concept's water-rounded stone. Selective bright ridges over deep ink.
    for(const v of [[-30,-88,-25,-94,-15,-99,-5,-103,8,-105,17,-103,24,-99],[-25,-81,-20,-89,-11,-94,0,-99,10,-99],[-20,-23,-25,-28,-27,-35,-26,-42],[-14,-19,-17,-28,-18,-36,-17,-45,-20,-50],[-32,-71,-31,-66,-28,-60],[-30,-51,-34,-44,-34,-37]]){
      line(s[0],2,...v);
      const ridge=v.map((n,i)=>i%2?n-1:n-1);line(s[3],1,...ridge);
    }
    line(s[5],1,-26,-99,-18,-103,-10,-105);line(s[4],1,3,-106,10,-105,17,-103);
    line(s[4],1,-34,-49,-35,-41,-34,-36);
    channel(-5,-82,-9,-67,-8,-49,-5,-34,-6,-22,1,-12);
    channel(14,-70,13,-55,9,-46,6,-33);
    goldTrace(22,-95,14,-101,5,-100,-6,-91,-9,-84);
    goldTrace(15,-62,17,-54,14,-42,8,-30,7,-20);
    const coral=cursed?palette('2b1e38 684369 b26f99 e3a4b6'):palette('331f34 884a54 c67468 f3ac8e');
    for(const v of [[-29,-4,-34,-15,-34,-27],[-34,-14,-40,-18,-42,-24],[29,-7,31,-19,36,-31],[32,-20,40,-23,43,-31],[21,-7,20,-16,24,-23]]){
      line(coral[0],5,...v);line(coral[1],3,...v);line(coral[2],2,...v);line(coral[3],1,...v);
    }
    for(const [x,y,w] of [[-29,-63,2],[-23,-64,2],[-13,-88,2],[-9,-92,2],[24,-18,3],[26,-16,2],[-25,-9,2]]){
      oval(s[0],x,y,w+1,w);oval('#c3b6aa',x-1,y-1,w,w-1);dot('#eadcc9',x-1,y-2,1,1);dot(s[1],x,y,1,1);
    }
    // Fan-shaped sea shell resting on the stone shelf.
    poly(ink,-4,2,-10,-5,-8,-10,-3,-13,3,-13,9,-10,11,-4,4,2);
    poly('#a4978d',-3,1,-9,-5,-7,-10,-3,-12,3,-12,8,-9,10,-4,3,1);
    for(const [x,y] of [[-8,-6],[-6,-9],[-2,-11],[2,-11],[6,-9],[9,-5]]){line('#d8c8b8',1,0,1,x,y);line('#665f66',1,1,1,x+1,y+1);}
  }else{
    const blade=[-27,-10,-22,-32,-34,-35,-31,-47,-25,-59,-21,-76,-12,-92,0,-108,7,-96,7,-80,13,-65,16,-53,29,-59,25,-39,38,-50,33,-25,30,-10,18,-6,-8,-7];
    poly(ink,-30,-9,-25,-31,-36,-33,-34,-48,-27,-60,-23,-78,-14,-94,0,-110,9,-97,9,-81,15,-66,18,-55,31,-61,27,-42,40,-52,35,-24,32,-8,18,-4,-8,-5);
    facet(2,blade,80);
    facet(4,[-34,-35,-31,-47,-25,-59,-21,-76,-12,-92,0,-108,-3,-96,-15,-76,-18,-58,-25,-46],42);
    facet(1,[-3,-96,0,-108,7,-96,7,-80,13,-65,16,-53,7,-61,2,-77,1,-89],28);
    facet(3,[-27,-10,-22,-32,-34,-35,-25,-46,-18,-58,-15,-76,-3,-96,1,-89,-5,-71,-10,-53,-16,-37,-18,-23,-11,-10],48);
    poly(cavity,-5,-71,1,-89,7,-80,13,-65,16,-53,12,-37,8,-21,1,-10,-11,-10,-18,-23,-16,-37,-10,-53);
    facet(3,[16,-53,29,-59,25,-39,13,-22,8,-21,12,-37],32);
    facet(4,[16,-53,29,-59,25,-39,24,-49,16,-46],15);
    facet(1,[8,-21,13,-22,25,-39,29,-59,26,-39,21,-29,38,-50,33,-25,30,-10,18,-6,1,-10],50);
    facet(3,[1,-10,21,-29,38,-50,33,-37,19,-21,18,-6],35);
    facet(4,[21,-29,38,-50,33,-37,26,-31],10);
    line(s[5],1,-34,-35,-31,-47,-25,-59,-21,-76,-12,-92,0,-108);
    line(s[4],1,38,-50,27,-35,18,-28,5,-17);
    // Sharp facets of chipped obsidian, with deep shadows and tiny bright
    // polished edges rather than a soft 3-D gradient.
    for(const v of [[-21,-75,-19,-80,-15,-83,-13,-88],[-28,-56,-23,-60,-24,-65],[-19,-41,-15,-47,-17,-55],[-17,-14,-13,-24,-15,-32],[3,-92,5,-86,4,-78],[13,-60,11,-70,10,-73],[20,-47,23,-52,23,-55],[22,-27,27,-34,30,-36],[10,-9,15,-17,18,-19],[33,-21,30,-16,30,-12]]){
      line(s[0],3,...v);
      const ridge=v.map((n,i)=>i%2?n-1:n-1);line(s[4],1,...ridge);
    }
    channel(-17,-73,-22,-66,-20,-56,-27,-48,-25,-39,-31,-36);
    channel(4,-94,3,-82,10,-71,9,-65,14,-55);
    channel(19,-48,16,-41,18,-34,23,-31,19,-26);
    goldTrace(-6,-78,-10,-67,-13,-56,-18,-46,-15,-38);
    goldTrace(-3,-27,-7,-20,-6,-12,2,-10);
    goldTrace(16,-15,18,-9,18,-5);
    // Thin molten seams on the surface, never baked fire particles.
    const seam=cursed?cursedRune.cinder:light.cinder;
    for(const v of [[-23,-63,-22,-58,-26,-51,-25,-45], [4,-82,9,-71,8,-65,13,-56], [25,-44,23,-36,25,-29,20,-22], [-27,-20,-28,-12,-24,-6],[35,-8,30,-5,27,-5]]){
      line(seam[0],3,...v);line(seam[2],1,...v);
      if(v.length>5)line(seam[3],1,v[2],v[3],v[4],v[5]);
    }
    facet(2,[-43,-1,-38,-13,-34,-15,-29,-9,-29,-2],16);
    facet(4,[-38,-13,-34,-15,-29,-9,-34,-10],8);
    facet(3,[30,-5,32,-19,39,-20,44,-15,44,2],20);
    facet(1,[39,-20,44,-15,44,2,38,2],12);
  }
  for(const [x,y,r] of arcaneGem[zone])diamond(x,y,r);
  for(const [x,y,w,h] of [[-39,1,5,4],[-33,3,6,4],[-24,3,5,5],[-14,4,7,5],[-2,4,5,3],[10,4,7,4],[23,4,6,5],[34,3,5,4],[41,1,4,3]])rock(x,y,w,h);
  // A few mineral/plant grains in the ground line make the pedestal belong
  // to its biome. The active beams and curse particles are still live FX.
  const grain=zone==='forest'?(cursed?'#a89c75':'#a9c75d'):zone==='coast'?(cursed?'#b795bd':'#78b8c0'):p[2];
  for(let i=0;i<15;i++){const x=-37+random(75),y=random(6);dot(grain,x,y,1+random(2),1);}
  const slab=document.createElement('canvas');slab.width=240;slab.height=260;
  const out=slab.getContext('2d');out.imageSmoothingEnabled=false;out.drawImage(logical,0,0,240,260);
  return slab;
}
function arcaneRune(c,zone,cursed,t){
  const p=cursed?cursedRune[zone]:light[zone],{dot,line,oval}=tools(c);
  const pulse=.5+.5*sin(t*2.5);
  // All three symbols use the same centre and animated warm/cursed glow as
  // the old runes. Different silhouettes remain readable through the shroud.
  glow(c,0,-57,28,31,p[2],.32+.24*pulse);
  for(const [x,y,r] of arcaneGem[zone]){
    const k=r-2;
    if(k<=0)continue;
    dot(p[2],x-1,y-k,2,2*k+1);dot(p[3],x-k,y-1,2*k+1,2);dot(p[4],x,y-1,1,2);
  }
  c.save();c.translate(0,-57);
  if(zone==='forest'){
    // A crescent moon with a single four-point star inside its open face.
    for(let y=-9;y<=11;y++)for(let x=-12;x<=12;x++){
      const r=Math.hypot(x+1,y-1),cut=Math.hypot(x-4,y+4);
      if(r<=11&&cut>10)dot(r>9?p[2]:p[3],x,y);
    }
    line(p[4],1,-10,3,-8,7,-4,10,0,11);
    line(p[3],2,4,-17,4,3);line(p[3],1,-5,-7,13,-7);
    line(p[4],1,4,-14,4,1);line(p[4],1,-2,-7,10,-7);dot(p[4],3,-8,3,3);
    dot(p[3],-1,14,1,3);dot(p[2],-1,18,1,2);
  }else if(zone==='coast'){
    // Tide trident: slender central spear emerging from a curl of twin tines.
    const fork=[-8,-12,-10,-7,-10,-2,-7,3,-3,5,0,6,4,5,8,3,10,-2,10,-7,8,-12];
    line(p[1],4,...fork);line(p[2],2,...fork);line(p[4],1,...fork);
    line(p[1],4,0,-17,0,19);line(p[3],2,0,-16,0,18);line(p[4],1,0,-15,0,17);
    line(p[3],1,-4,-12,0,-17,4,-12);
    line(p[3],1,-7,0,-4,2,0,3,4,2,7,0);
    dot(p[4],0,-13,1,3);dot(p[3],-12,-1,1,1);dot(p[3],12,-1,1,1);
  }else{
    // Solar seal: eight crisp radial rays, a hollow ring and engraved stem.
    for(let i=0;i<8;i++){const a=i*Math.PI/4;
      line(p[1],3,round(10*cos(a)),round(10*sin(a)),round(17*cos(a)),round(17*sin(a)));
      line(p[3],1,round(10*cos(a)),round(10*sin(a)),round(16*cos(a)),round(16*sin(a)));
    }
    for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){
      const r=Math.hypot(x,y);if(r>=6.4&&r<=9.4)dot(r>8.5?p[2]:p[3],x,y);
    }
    line(p[4],1,-4,-7,0,-8,4,-7);
    line(p[2],3,0,10,0,23);line(p[3],1,0,10,0,21);dot(p[4],0,12,1,3);
    line(p[3],1,-4,16,0,20,4,16);
  }
  c.restore();
}

export function prepareShrine(zone,cursed=false){
  const arcane=arcaneRegion(zone),key=arcane&&cursed?zone+':cursed':zone;
  if(art.has(key))return art.get(key);
  const slab=arcane?buildArcane(zone,cursed):build(zone),spent=document.createElement('canvas');
  spent.width=slab.width;spent.height=slab.height;
  const c=spent.getContext('2d');
  c.filter='saturate(23%) brightness(72%)';c.drawImage(slab,0,0);
  art.set(key,{slab,spent});return art.get(key);
}
export function drawShrineGround(c,x,y,site,claimed){
  glow(c,x,y,55,15,'#030412',.88);
  if(!claimed)glow(c,x,y-3,58,21,(site.cursed?blight:light[site.zone])[2],.22);
}
// World-only overlays share the stone's projected origin and depth. The
// portrait and the original cached sprites never include navigation effects.
export const obeliskReach=792;
const beams=new Map();
function lightColumn(c,zone,t){
  const p=light[zone],height=obeliskReach-105;
  let ray=beams.get(zone);
  if(!ray){
    ray=document.createElement('canvas');ray.width=88;ray.height=height;
    const b=ray.getContext('2d');
    for(let y=0;y<height;y++){
      const z=1-y/height,edge=Math.min(1,(1-z)*5),r=9+30*Math.sqrt(z);
      const g=b.createLinearGradient(44-r,0,44+r,0);
      for(const [at,tone] of [[0,p[2]+'00'],[.25,p[2]+'33'],[.4,p[2]+'72'],[.48,p[3]+'ac'],[.5,p[4]+'dd'],[.52,p[3]+'ac'],[.6,p[2]+'72'],[.75,p[2]+'33'],[1,p[2]+'00']])g.addColorStop(at,tone);
      b.globalAlpha=edge*(.91-.42*z);b.fillStyle=g;b.fillRect(0,y,88,1);
    }
    beams.set(zone,ray);
  }
  c.save();c.imageSmoothingEnabled=true;
  const alpha=c.globalAlpha,wave=.5+.5*sin(t*1.9);
  c.globalAlpha=Math.sqrt(alpha)*(.83+.13*wave);
  c.drawImage(ray,-44,-obeliskReach);
  c.globalAlpha=Math.sqrt(alpha);
  glow(c,0,-105,17,21,p[2],.48+.18*wave);
  glow(c,0,-105,6,9,p[4],.78);
  glow(c,0,-105,20,2,p[3],.66);
  for(let i=0;i<12;i++){
    const age=(t*(.17+.03*sin(i))+i*.618)%1;
    const x=(5+age*14)*sin(i*9+age*3),y=-105-age*265;
    c.globalAlpha=Math.sqrt(alpha)*.85*sin(Math.PI*age);
    c.fillStyle=p[i%3===0?4:3];c.fillRect(round(x),round(y),1,2+i%4);
  }
  c.restore();
}
// Three small relief textures shared by every cursed site. The noise here is
// deterministic and local to the renderer. Only sprite transforms vary per frame.
let smokeTiles;
function makeSmokeTiles(){
  const table=new Float32Array(1024);
  let seed=371;
  for(let i=0;i<table.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    table[i]=seed/4294967296;
  }
  function noise(x,y){
    const ix=Math.floor(x),iy=Math.floor(y),a=ix&31,b=(ix+1)&31;
    const lo=(iy&31)<<5,hi=((iy+1)&31)<<5;
    let u=x-ix,v=y-iy;u*=u*(3-2*u);v*=v*(3-2*v);
    return (1-v)*(table[lo+a]*(1-u)+table[lo+b]*u)+v*(table[hi+a]*(1-u)+table[hi+b]*u);
  }
  const clamp=x=>Math.min(1,Math.max(0,x));
  return [0,1,2].map(k=>{
    const tile=document.createElement('canvas');tile.width=tile.height=64;
    const b=tile.getContext('2d'),img=b.createImageData(64,64),data=img.data;
    for(let y=0;y<64;y++)for(let x=0;x<64;x++){
      const u=(x-31.5)/32,v=(y-31.5)/32,r=Math.sqrt(u*u+v*v);
      if(r>=1)continue;
      const a=4*k+u*2.6+.95*noise(3*u,3*v),h=10*k+v*2.6+.87*noise(3*v,3*u);
      const f=noise(a,h)*.52+noise(a*2,h*2)*.28+noise(a*4,h*4)*.14+noise(a*8,h*8)*.06;
      const depth=clamp((.86-r+(f-.5)*.87)*1.8);
      const rim=clamp((1-depth)*.66+(f-.5)*1.8-v*.18);
      const j=4*(x+64*y);
      data[j]=8+rim*67;data[j+1]=5+rim*40;data[j+2]=18+rim*96;
      data[j+3]=240*depth*clamp((1-r)*5);
    }
    b.putImageData(img,0,0);return tile;
  });
}
function darkSurge(c,t,front=false,arcs=true){
  smokeTiles??=makeSmokeTiles();
  const alpha=c.globalAlpha,beat=.5+.5*sin(t*3.55);
  c.save();c.imageSmoothingEnabled=true;
  if(!front)glow(c,0,-49,58+7*beat,54,'#0b0317',.88);
  // Orbit the shaft in inclined layers. Fade through the side plane instead
  // of popping from behind to in front. Thin the veil near the eye.
  for(let i=0;i<21;i++){
    const band=i%3,a=i*2.39996+t*(.96+band*.18)+.18*sin(t+i);
    const z=sin(a),mix=Math.min(1,Math.max(0,.5+z*2.5));
    const weight=front?mix:1-mix;
    if(!weight)continue;
    const x=cos(a)*(30+4*beat+3*sin(i*11+t)-band*2);
    const y=-29-21*band+6*z+6*sin(a*2+band+t*.4)+3*cos(i*8+t*1.2);
    const w=40+7*cos(i*4+t*1.4)+beat*6,h=band===2?26:33+5*sin(a+i);
    const veil=front?(.59+.17*beat)*(band===1?1-.83*z*z:.93):.94;
    c.globalAlpha=alpha*weight*veil;
    c.save();c.translate(x,y);c.rotate(.45*sin(i*7+t*1.35)+.3*cos(a));
    c.drawImage(smokeTiles[(i+band)%3],-w/2,-h/2,w,h);c.restore();
  }
  if(front&&arcs)shroudArc(c,t,alpha);
  c.restore();
}
function shroudArc(c,t,alpha){
  // A single, local discharge at a time. Its silhouette holds throughout
  // a smooth rise and fall, with a quiet gap before the next arc.
  const cycle=t/1.62,n=Math.floor(cycle),age=(cycle-n)/.43;
  if(age>=1)return;
  const side=n%2===0?1:-1,power=sin(Math.PI*age)**2;
  c.save();c.scale(side,1);c.translate(2*sin(t*2),4*sin(n*17+t));
  c.globalAlpha=alpha*power;
  glow(c,29,-46,24,32,'#8135f7',.47);
  c.beginPath();c.moveTo(16,-80);
  const bend=4*sin(n*11);
  c.lineTo(30+bend,-69);c.lineTo(25+bend,-63);c.lineTo(36,-55);
  c.lineTo(29,-55);c.lineTo(33,-46);c.lineTo(19-bend,-35);
  c.lineTo(23-bend,-32);c.lineTo(5,-25);c.lineTo(9,-21);c.lineTo(-5,-17);
  c.moveTo(33,-46);c.lineTo(41,-42);c.lineTo(39,-38);c.lineTo(47,-32);
  c.moveTo(19-bend,-35);c.lineTo(12,-40);c.lineTo(6,-36);
  c.lineJoin='round';
  for(const [size,color] of [[5,'#361b68a0'],[2.7,'#8d45e2'],[1,'#efdaff']]){
    c.strokeStyle=color;c.lineWidth=size;c.stroke();
  }
  c.restore();
}

// Everything below is presentation only, driven by the existing host burst.
// Cache the actual stone's jagged pieces and its final settled arrangement.
const brokenStones=new WeakMap();
const unit=x=>Math.max(0,Math.min(1,x));
function fracture(images){
  if(brokenStones.has(images))return brokenStones.get(images);
  const parts=[];
  const rows=[
    [[-52,-112],[0,-112],[52,-112]],
    [[-52,-83],[-13,-81],[-6,-85],[2,-77],[13,-81],[52,-80]],
    [[-52,-56],[-13,-63],[-6,-55],[1,-59],[9,-51],[18,-57],[52,-53]],
    [[-52,-32],[-27,-36],[-17,-31],[-11,-39],[0,-34],[9,-37],[16,-31],[27,-39],[52,-37]],
    [[-52,-13],[52,-13]]
  ];
  function piece(points,x,y,endX,endY,angle,delay){
    const tile=document.createElement('canvas');
    const xs=points.map(q=>q[0]),ys=points.map(q=>q[1]);
    const l=Math.min(...xs),top=Math.min(...ys);
    tile.width=2*(Math.max(...xs)-l);tile.height=2*(Math.max(...ys)-top);
    const b=tile.getContext('2d');b.scale(2,2);b.translate(-l,-top);
    b.beginPath();for(const q of points)b.lineTo(...q);b.closePath();b.clip();
    b.drawImage(images.spent,-originX,-originY,120,130);
    b.globalCompositeOperation='source-atop';b.strokeStyle='#131020';b.lineWidth=2;b.stroke();
    parts.push({tile,x,y,l,top,endX,endY,angle,delay});
  }
  piece([...rows[0],...rows[1].slice().reverse()],0,-91,13,-14,1.2,.055);
  const split=[3,3,4,1],joins=[[[4,-72],[-3,-66]],[[5,-50],[-3,-45]],[[4,-29],[-2,-22]]];
  rows[4].splice(1,0,[1,-13]);
  for(let i=1;i<=3;i++){
    const a=rows[i],b=rows[i+1],j=joins[i-1],m=split[i-1],n=split[i];
    piece([...a.slice(0,m+1),...j,...b.slice(0,n+1).reverse()],-10,-92+22*i,[-25,-9,-32][i-1],[-11,-14,-5][i-1],[-1.21,-.93,-.51][i-1],.025*i);
    piece([...a.slice(m),...b.slice(n).reverse(),...j.slice().reverse()],11,-92+22*i,[31,17,4][i-1],[-8,-10,-6][i-1],[1.53,.7,.15][i-1],.018*(4-i));
  }
  const rubble=document.createElement('canvas');rubble.width=320;rubble.height=160;
  const b=rubble.getContext('2d');b.scale(2,2);b.translate(80,48);
  const broken={parts,rubble,spent:images.spent};
  fall(b,broken,2);
  brokenStones.set(images,broken);return broken;
}
function fall(c,broken,age){
  // Retain only the low foundation. Start the lower courses first and let
  // each piece rotate about its own centre, bounce once and settle.
  c.drawImage(broken.spent,0,198,240,62,-60,-13,120,31);
  for(const v of broken.parts){
    const depth=v.endY-v.y;
    const duration=.10+Math.sqrt(2*depth/650);
    const f=(age-.46-v.delay)/duration,q=unit(f);
    const drift=1-(1-q)**1.65;
    const bounce=unit((f-1)*4.8);
    const y=v.y+depth*q*q-18*q*(1-q)-sin(Math.PI*bounce)*2.7;
    const x=v.x+(v.endX-v.x)*drift;
    c.save();c.translate(x,y);c.rotate(v.angle*(drift-.06*sin(bounce*Math.PI)));
    c.drawImage(v.tile,v.l-v.x,v.top-v.y,v.tile.width/2,v.tile.height/2);c.restore();
  }
}
// The confirmed host burst expires before the last fragments land.
// Keep only a local, monotonic clock. A spent site without a fresh matching
// burst (such as a restored save) always opens directly on the settled pile.
export function cleansingClock(){
  const sites=new Map();
  let run,viewer;
  return (state,id,event,now)=>{
    if(run!==state.runId||viewer!==state.me){
      sites.clear();run=state.runId;viewer=state.me;
    }
    let record=sites.get(id);
    if(!record){
      const fresh=event?.cleanse&&event.obelisk===id&&event.owner===viewer&&
        event.zone===state.zone&&state.time>=event.at&&state.time-event.at<.45;
      record={at:fresh?event.at:0,age:fresh?0:2};
      sites.set(id,record);
    }
    if(record.age>=1.98||now<record.at-.2||(!event&&state.time-record.at<1.31))return record.age=2;
    return record.age=Math.max(record.age,now-record.at);
  };
}

// Branches follow the seams of the seven cut pieces. Secondary cracks
// extend through the cap, the side bevels and the lowest stone courses.
const faultLines=[
  [.05,.44,[1,-59,-3,-66,4,-72,2,-77,-6,-85,-3,-91,-4,-96,0,-103]],
  [.12,.58,[1,-59,5,-50,-3,-45,0,-34,4,-29,-2,-22,1,-13,6,-9,4,-3,8,2]],
  [.18,.24,[1,-59,-6,-55,-13,-63,-16,-61]],
  [.24,.25,[1,-59,9,-51,15,-55,17,-57]],
  [.30,.23,[2,-77,8,-79,13,-81]],
  [.37,.23,[-6,-85,-9,-80,-14,-81]],
  [.39,.24,[-3,-45,-9,-48,-12,-43,-18,-44]],
  [.46,.22,[9,-51,8,-45,12,-41,9,-37,16,-31,20,-34]],
  [.52,.25,[0,-34,-11,-39,-17,-31,-20,-33]],
  [.57,.23,[-3,-91,2,-93,6,-90,9,-93]],
  [.62,.24,[-2,-22,-10,-25,-13,-20,-18,-20,-17,-15,-25,-12,-23,-9,-28,-6]],
  [.68,.22,[4,-29,11,-28,13,-23,18,-24,20,-19,17,-16,23,-12]],
  [.75,.18,[1,-13,-6,-10,-11,-12,-15,-7,-13,-4,-20,1]],
  [.80,.15,[6,-9,12,-10,16,-5,23,-6,27,-2]],
  [.84,.12,[-13,-63,-11,-69,-14,-74]],
  [.86,.12,[9,-51,11,-60,8,-64,14,-69]]
];
function chargeCracks(c,q){
  c.save();c.lineJoin=c.lineCap='round';c.beginPath();
  for(const [start,span,path] of faultLines){
    if(q<=start)continue;
    const n=unit((q-start)/span)*(path.length/2-1);
    c.moveTo(path[0],path[1]);
    for(let i=0;i<n;i++){
      const k=Math.min(1,n-i),j=i*2;
      const dx=path[j+2]-path[j],dy=path[j+3]-path[j+1];
      const jitter=.135*sin(path[j]*5+path[j+1]*8),h=unit(k*2);
      const x=path[j]+h*(dx*.5+dy*jitter),y=path[j+1]+h*(dy*.5-dx*jitter);
      c.lineTo(x,y);
      if(k>.5)c.lineTo(x+(path[j+2]-x)*(k*2-1),y+(path[j+3]-y)*(k*2-1));
    }
  }
  const a=c.globalAlpha;
  for(const [w,color,opacity] of [[3.3,'#160a20',.85],[2.1,'#8c28cc',.66+.34*q],[1.1,'#ff8963',q*q],[.63,'#ffdbff',.61+.39*q]]){
    c.lineWidth=w;c.strokeStyle=color;c.globalAlpha=a*opacity;c.stroke();
  }
  c.restore();
}
// Short, deterministic flourishes in the existing activation clock. No emitters,
// simulation RNG, timers or frame history. Keep the same coarse-pointer budget
// as the world renderer and reuse small soft-edged stamps across all particles.
const sparseMotes=!globalThis.hfNativeWorld&&!!globalThis.matchMedia?.('(pointer: coarse)').matches;
const motePool=new Map();
function moteTile(color){
  let tile=motePool.get(color);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=24;
    const b=tile.getContext('2d');
    glow(b,12,12,12,12,color,.38);glow(b,12,12,6,6,color,.88);
    b.fillStyle='#fffde9';b.fillRect(10,9,4,6);b.fillRect(9,10,6,4);
    motePool.set(color,tile);
  }
  return tile;
}
function fleck(c,tile,x,y,r){
  c.drawImage(tile,x-r,y-r,2*r,2*r);
}
function gatherMotes(c,p,age){
  const warm=moteTile('#ffc95a'),tint=moteTile(p[3]),opacity=c.globalAlpha;
  c.save();c.imageSmoothingEnabled=true;
  for(let i=0;i<(sparseMotes?23:38);i++){
    const phase=(i*17%41)/41,q=unit((age-.22*phase)/(.53-.08*phase));
    if(q<=0||q>=1)continue;
    const a=i*2.4+q*(i%2?1.91:-1.91),d=(1-q*q)*(34+31*phase);
    const x=d*cos(a),y=-108+(1-q)*(39+24*sin(i*9))+sin(a)*d*.66;
    c.globalAlpha=opacity*sin(q*Math.PI)**.62;
    fleck(c,i%3?tint:warm,x,y,4+3*phase);
    if(i%4===1){
      c.fillStyle='#fff6c1';c.fillRect(x-3,y-.5,6,1);c.fillRect(x-.5,y-3,1,6);
    }
  }
  c.restore();
}
function blessingTrail(c,p,sx,sy,tx,ty,side,u){
  const tint=moteTile(p[3]),warm=moteTile('#ffe689'),opacity=c.globalAlpha;
  c.save();c.imageSmoothingEnabled=true;
  for(let i=0;i<(sparseMotes?19:32);i++){
    // Sample the exact light path behind the head. The fine double spiral
    // opens and sheds sparks toward the tail, following both moving endpoints.
    const lag=(i*.618034+u*.69)%1,q=u-lag*.50;
    if(q<=0)continue;
    const v=1-q,k=q*q*(3-2*q),a=i*2.4+u*6.4+lag*3,r=(3+lag*16);
    const x=sx+(tx-sx)*k+side*18*v*q*q+r*cos(a);
    const y=sy+(ty-sy)*k-108*v*v*q-62*v*q*q+r*sin(a)+lag*lag*7;
    c.globalAlpha=opacity*unit(q*18)*sin(lag*Math.PI)**.68;
    fleck(c,i%2?tint:warm,x,y,3.9+(i%4)*.88);
  }
  c.restore();
}
function receiptMotes(c,p,x,y,t){
  const tint=moteTile(p[3]),warm=moteTile('#ffd564'),opacity=c.globalAlpha;
  c.save();c.imageSmoothingEnabled=true;
  for(let i=0;i<(sparseMotes?18:29);i++){
    const phase=i*13%29/29,q=unit((t-phase*.14)/(.64+.34*phase));
    if(q<=0||q>=1)continue;
    const a=i*2.4+.38*q,r=(1-(1-q)**3)*(25+22*phase);
    const px=x+cos(a)*r,py=y+sin(a)*r*.76-21*q*q;
    c.globalAlpha=opacity*sin(Math.PI*q)**.68;
    fleck(c,i%3?warm:tint,px,py,4+phase*3);
    if(i%5===0){
      c.fillStyle='#fffadb';c.fillRect(px-3,py-.5,6,1);c.fillRect(px-.5,py-4,1,8);
    }
  }
  c.restore();
}
function fractureWisps(c,t){
  const violet=moteTile('#be76ff'),opacity=c.globalAlpha;
  c.save();c.imageSmoothingEnabled=true;c.lineCap='round';
  for(let i=0;i<(sparseMotes?20:32);i++){
    // Inward curls finish at the seam itself as it opens.
    const [start,duration,path]=faultLines[(i*7)%faultLines.length];
    const end=start+duration*(i<16?.79:1.04),span=.31+.11*sin(i*4);
    const q=unit(1+(t-end)/span);
    if(q<=0||q>=1)continue;
    const index=2*Math.floor((path.length/2-1)*(i<16?.74:1));
    const sign=path[index]<0?-1:1,d=(1-q)*(36+19*sin(i*2)**2);
    const x=path[index]+sign*d,y=path[index+1]+d*sin(q*3.3+i)*.64;
    c.globalAlpha=opacity*unit(t*10)*sin(q*Math.PI)**.68;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+sign*6,y+cos(i+q*3.3)*7,x+sign*14,y+sin(i+q*3.3)*9);
    c.lineWidth=2.4;c.strokeStyle='#110a20c4';c.stroke();
    c.lineWidth=.86;c.strokeStyle='#a672e6c7';c.stroke();
    fleck(c,violet,x,y,5.2+i%3);
  }
  c.restore();
}
function shadowDebris(c,t){
  const violet=moteTile('#ba78ff'),opacity=c.globalAlpha;
  c.save();c.imageSmoothingEnabled=true;
  if(t<.56)for(let i=0;i<(sparseMotes?25:42);i++){
    const h=i*17%43/43,q=unit((t-.047*h)/(.36+.15*h));
    if(q<=0||q>=1)continue;
    const a=i*2.4+.19*q,d=8+(1-(1-q)**3)*(45+h*53);
    const x=d*cos(a),y=-54+.58*d*sin(a)+q*q*18;
    c.globalAlpha=opacity*unit(q*9)*(1-q*q);
    if(i%3===0){
      c.beginPath();c.moveTo(x,y);
      c.lineTo(x-7*cos(a+1),y-5*sin(a+1));
      c.lineTo(x-6*cos(a),y-6*sin(a));
      c.lineTo(x-14*cos(a+.34),y-10*sin(a+.34));
      c.lineWidth=1.25;c.strokeStyle='#ca91ff';c.stroke();
      fleck(c,violet,x,y,5.8);
    }else{
      c.fillStyle=i%2?'#180f24':'#472762';
      c.fillRect(x,y,2+h*2,1.7+h);
      c.fillStyle='#b782e6';c.fillRect(x,y,1.5,1);
    }
  }
  if(t>.12)for(let i=0;i<(sparseMotes?16:26);i++){
    const h=i*11%27/27,q=unit((t-.12-h*.16)/(.49+h*.01));
    if(q<=0||q>=1)continue;
    const sign=i%2?1:-1,x=sign*(9+16*h+(18+29*h)*q*(2-q));
    const floor=3+7*sin(i*6.9),land=unit(q/.65);
    const lift=(1-land)*(12+25*h+52*land)+7*Math.abs(sin(Math.PI*unit((q-.65)/.35)));
    c.globalAlpha=opacity*unit(q*10)*unit((1-q)*5);
    c.fillStyle='#1a142464';c.fillRect(x-2,floor,5,2);
    c.save();c.translate(x,floor-lift-1);c.rotate(sign*q*(6+6*h));
    c.fillStyle='#1c1929';c.fillRect(-2,-1,3+i%3,3);
    c.fillStyle=i%3?'#938b91':'#b899ca';c.fillRect(-2,-1,2+i%3,1.5);c.restore();
    if(q>.58){
      c.globalAlpha*=.40*sin(Math.PI*(q-.58)/.42);
      c.fillStyle='#ddc8ac';c.fillRect(x+sign*q*6,floor-22*(q-.58),2.6,2.1);
    }
  }
  c.restore();
}
function chargeStone(c,images,q,t){
  const squeeze=q*q*(3-2*q),clock=t+q*q*1.36;
  function shroud(front){
    c.save();c.translate(0,-49);
    c.scale(1-squeeze*.29,1-squeeze*.16);
    c.translate(0,49);
    if(front)c.globalAlpha*=1-.25*q;
    darkSurge(c,clock,front,false);
    c.restore();
  }
  shroud(false);
  c.drawImage(images.spent,-60,-112,120,130);
  glow(c,0,-57,25,49,'#8e31dc',.3+.57*q);
  glow(c,0,-57,10+7*q,15+12*q,'#ff7062',q*q*.83);
  shroud(true);
  fractureWisps(c,q);
  chargeCracks(c,q);
  c.save();c.globalAlpha*=unit(q*4);
  for(let i=0;i<15;i++){
    const a=i*2.4+q*(2+3*q),d=(1-q)*(30+12*sin(i*7))+9;
    const x=cos(a)*d,y=-55+sin(a)*d*.74+(1-q)*13*cos(i);
    c.fillStyle=i%3?'#bf91ff':'#ffad80';c.fillRect(round(x),round(y),1+i%2,1+i%2);
  }
  c.restore();
}
function collapse(c,images,age,t){
  const broken=fracture(images);
  if(age<0||age>=1.98){c.drawImage(broken.rubble,-80,-48,160,80);return;}
  if(age<1.20){chargeStone(c,images,age/1.20,t);return;}
  // Preserve the authored fall and burst timing after the longer charge.
  age-=.74;
  fall(c,broken,age);
  const q=unit((age-.46)/.66),r=1-(1-q)**2;
  if(q<1){
    smokeTiles??=makeSmokeTiles();
    c.save();const base=c.globalAlpha*(1-q)**1.35;
    for(let i=0;i<22;i++){
      const a=i*2.39996+r*.33,d=14+r*(55+36*sin(i*7.1)**2);
      const x=d*cos(a),y=-53+d*sin(a)*.59+22*q*q;
      const w=42+12*cos(13*i)+r*19;
      c.globalAlpha=base*(.8+.2*sin(i));
      c.save();c.translate(x,y);c.rotate(a+r*.91);
      c.drawImage(smokeTiles[i%3],-w/2,-17,w,34);c.restore();
      c.fillStyle=i%4?'#1b102c':'#c29ae9';
      c.fillRect(round(x*1.14),round(y+7),3,2);
    }
    c.restore();
  }
  const pulse=(age-.46)/.26;
  if(pulse<1){
    c.save();c.globalAlpha*=sin(Math.PI*pulse)*.82;
    c.translate(0,-52);c.scale(1+pulse*.85,1);c.translate(0,52);
    shroudArc(c,.35,c.globalAlpha);
    c.scale(-.8,.7);c.translate(0,-25);shroudArc(c,3.59,c.globalAlpha*.59);c.restore();
    if(pulse<.37){c.save();c.globalAlpha*=1-pulse/.37;chargeCracks(c,1);c.restore();}
  }
  shadowDebris(c,age-.46);
  // Low dust kicks up at impact and clears from the settled stone.
  if(age>.7){
    const a=unit((age-.7)/.54);
    c.save();c.globalAlpha*=.56*sin(a*Math.PI);
    for(let i=0;i<11;i++)glow(c,(18+31*a)*sin(i*4),-4-a*(8+8*cos(i)),13,9,'#c6b9a4',.8);
    c.restore();
  }
}
// Local to the shaft. Light gathers at the rune and climbs to the cut tip.
// This is independent of the passive sky marker and has no straight lower edge.
function gatherBlessing(c,zone,age){
  if(age<0||age>=.78)return;
  const p=light[zone],gather=unit(age/.4),rise=unit((age-.38)/.22);
  const y=-57-51*rise*rise*(3-2*rise),power=unit((.78-age)/.18);
  c.save();c.globalAlpha*=power;
  if(gather<1){
    c.save();c.globalAlpha*=unit(gather*6);
    for(let i=0;i<22;i++){
      const a=i*2.4+gather*1.2,d=(1-gather)*(49+23*sin(i*3.2)**2);
      c.beginPath();c.moveTo(d*cos(a),-57+d*sin(a)*.75);
      c.lineTo((d+9)*cos(a-.07),-57+(d+9)*sin(a-.07)*.75);
      c.strokeStyle=i%3?p[3]:'#fff8c4';c.lineWidth=i%2?1:2;c.stroke();
    }
    c.restore();
  }
  gatherMotes(c,p,age);
  const core=.14+.86*gather*gather;
  glow(c,0,y,20+23*core,25+20*core,p[2],core*.94);
  glow(c,0,y,6+12*core,7+15*core,'#fffbd6',core);
  if(rise>0){
    glow(c,0,y,23,10,p[4],rise*.85);
    glow(c,0,-108,20,25,p[3],rise);
  }
  c.restore();
}

// One short-lived receipt per accepted sacred burst, in this renderer only.
// Retain the aura past the simulation's existing 1.35-second burst lifetime.
export function blessingReceipts(){
  const live=new Map();
  let runId,zone,previous=-1;
  return function receive(c,state,party,screen,now){
    if(runId!==state.runId||zone!==state.zone||now<previous-.2){
      live.clear();runId=state.runId;zone=state.zone;
    }
    previous=now;
    for(const event of state.effects){
      if(!event.obelisk||event.cleanse||event.zone!==zone||live.has(event.id))continue;
      const age=now-event.at;
      if(age<0||age>.6)continue;
      live.set(event.id,{event,x:event.actorX,y:event.actorY});
    }
    for(const [id,receipt] of live){
      const {event}=receipt,age=now-event.at;
      if(age<0||age>=2.32){live.delete(id);continue;}
      if(receipt.ended)continue;
      const hero=party.find(p=>p.id===event.owner);
      if(!hero||hero.zone!==zone||!hero.connected||hero.down||hero.traverse||
         !Number.isFinite(hero.x+hero.y)||Math.hypot(hero.x-receipt.x,hero.y-receipt.y)>3){
        receipt.ended=true;
        continue;
      }
      receipt.x=hero.x;receipt.y=hero.y;
      if(age<.6)continue;
      const from=screen(event.x,event.y),to=screen(hero.x,hero.y);
      drawBlessing(c,light[zone],round(from.x),round(from.y)-108,to.x,to.y-26,age-.6);
    }
  };
}
function drawBlessing(c,p,sx,sy,tx,ty,age){
  if(!p)return;
  c.save();
  const u=unit(age/.58),a=age-.58;
  // Reproject both world endpoints each frame, including during locomotion.
  // The launch tangent points up. The last tangent meets the moving chest.
  if(a<.16){
    c.save();c.globalAlpha*=unit((.16-a)/.16);
    const side=Math.max(-1,Math.min(1,(tx-sx)/24));
    blessingTrail(c,p,sx,sy,tx,ty,side,u);
    for(let i=17;i>=0;i--){
      const q=unit(age/.58-i*.018),v=1-q;
      if(q===0&&i>0)continue;
      const k=q*q*(3-2*q),w=1-i/19;
      const x=sx+(tx-sx)*k+side*18*v*q*q;
      const y=sy+(ty-sy)*k-108*v*v*q-62*v*q*q;
      if(i===0){
        glow(c,x,y,24,24,p[2],.92);
        glow(c,x,y,14,14,'#ffe699',1);
        glow(c,x,y,4,12,'#fffbee',.96);
        glow(c,x,y,12,4,'#fffbee',.96);
      }
      c.beginPath();c.arc(x,y,i===0?4.6:3.1*w,0,Math.PI*2);
      c.fillStyle=i<4?'#fffbea':i<10?'#ffe28d':p[3];c.fill();
      if(i>0&&i%2===1){
        c.fillStyle=i%3?p[3]:'#fff4c7';
        c.fillRect(round(x+sin(i*5+u*5)*7),round(y+cos(i*3+u*4)*6),2,2);
      }
    }
    c.restore();
  }
  if(a>=0){
    const fade=unit((a-.58)/.56),power=(1-fade*fade*(3-2*fade));
    c.globalAlpha*=power;
    receiptMotes(c,p,tx,ty,a);
    const burst=1-unit(a/.29);
    glow(c,tx,ty,37+burst*16,48+burst*9,p[2],.42+.4*burst);
    glow(c,tx,ty,28,38,'#ffdc74',.51);
    glow(c,tx,ty,12+10*burst,15+10*burst,'#fffbd4',.11+.89*burst);
    glow(c,tx,ty+23,30,8,'#ffd57d',.65);
    for(let i=0;i<14;i++){
      const angle=i*2.4+a*2.2,r=15+6*sin(i*5+a*4)+9*burst;
      const x=tx+r*cos(angle),y=ty+21-((i*19+a*33)%51);
      const d=i%4===0?2:1;
      c.fillStyle=i%3?'#fff6c6':p[3];c.fillRect(round(x),round(y),d,d+1);
      if(i%4===0)c.fillRect(round(x)-1,round(y)+1,4,1);
    }
  }
  c.restore();
}

export function drawShrine(c,x,y,site,t,claimed,world=false,releaseAge=-1){
  const {zone,cursed}=site,images=prepareShrine(zone,cursed);
  c.save();c.translate(round(x),round(y));c.imageSmoothingEnabled=false;
  if(world&&!claimed){
    const clock=t+(site.x??0)*.71+(site.y??0)*.47;
    if(cursed)darkSurge(c,clock);
    else lightColumn(c,zone,clock);
  }
  if(claimed&&cursed&&world){
    collapse(c,images,releaseAge,t+(site.x??0)*.71+(site.y??0)*.47);
    c.restore();return;
  }
  c.drawImage(claimed?images.spent:images.slab,-originX,-originY,120,130);
  if(claimed){
    if(world&&!cursed)gatherBlessing(c,zone,releaseAge);
    c.restore();return;
  }
  const {dot,line,oval,poly}=tools(c),p=cursed?blight:light[zone];
  t+=(site.x??0)*.71+(site.y??0)*.47;
  if(arcaneRegion(zone)){arcaneRune(c,zone,cursed,t);}else{
  const pulse=.5+.5*sin(t*2.5);
  for(const y of [-91,-26,-11]){dot(p[2],-1,y-2,3,5);dot(p[4],0,y-1,1,3);}
  glow(c,0,-57,31,34,p[2],.32+.24*pulse);
  c.save();c.translate(0,-57);
  if(cursed){
    for(const d of [-1,1]){
      const path=[d*5,-7,d*16,-15,d*21,-25,d*21,-14,d*15,-6];
      line(ink,5,...path);line(p[1],3,...path);line(p[3],1,...path);
      line(p[2],2,d*9,4,d*18,10,d*15,14,d*22,22);
    }
    const blink=Math.min(1,Math.abs(sin(t*.84))*9),iris=round(2*sin(t*1.7));
    for(let j=-14;j<=14;j++){
      const b=round((1-(j/14)**2)*7*blink);
      dot(ink,j,-b-3,1,2*b+7);dot(p[2],j,-b-1,1,2*b+3);dot(p[4],j,-b,1,2*b+1);
    }
    if(blink>.4){
      oval(p[1],iris,0,6,round(7*blink));oval(p[2],iris,0,4,round(6*blink));
      poly(ink,iris,-8*blink,iris+3,0,iris,8*blink,iris-3,0);dot('#fff',iris-3,-4,2,2);
    }
  }else if(zone==='forest'){
    for(const d of [-1,1]){
      poly(p[2],0,6,d*9,2,d*11,-7,d*4,-4);
      line(p[4],1,0,6,d*10,-6);
    }
    line(p[3],2,0,11,0,-6);oval(p[3],0,-7,3,5);oval(p[4],-1,-9,1,2);
  }else if(zone==='cave'){
    const facet=round(4*sin(t*2));
    poly(p[3],0,-13,8,0,0,13,-8,0);
    poly(p[2],0,-13,8,0,0,13,facet,0);
    poly(p[1],-8,0,0,13,facet,0);
    line(p[4],1,-8,0,0,-13,facet,0,-8,0);
  }else if(zone==='coast'){
    oval(p[2],0,0,8,8);oval(p[3],-1,-1,6,6);oval(p[4],-3,-3,3,2);
    for(let i=0;i<16;i++){const a=t*1.7+i*.14;dot(p[4],11*cos(a),4*sin(a)-5*cos(a),2,2);}
  }else{
    c.rotate(-.54+.08*sin(t*2));dot(p[3],-1,-4,3,16);dot(p[2],-9,-8,18,8);
    dot(p[4],-8,-8,16,2);dot(p[3],-3,-7,6,7);dot(p[4],-1,-6,2,5);
  }
  c.restore();
  }
  for(let i=0;i<8;i++){
    const age=(t*.29+i*.618)%1;
    dot(p[i%2?2:3],(i%2?-1:1)*(19+8*sin(t+i*2.4)),-17-68*age,2,2);
  }
  if(world&&cursed)darkSurge(c,t,true);
  c.restore();
}


// Normalize titles from older expeditions at display time only.
export function obeliskTitle(name){
  return name.replace(/\bShrine\b/g,'Obelisk').replace(/^Hallowed Yew(?=$|\s[^\w])/,'Hallowed Yew Obelisk').replace(/^The Candlewell(?=$|\s[^\w])/,'Candlewell Obelisk');
}
