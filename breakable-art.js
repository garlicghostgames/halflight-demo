// The game keeps its two impact materials (wood and ceramic) for the loot
// rules and impact sounds. Each area has its own silhouettes and fragments.
const designs={
  forest:['ivy cask','acorn jar','38252b 67412d 955936 c98b51 f0c17b','18282a 305443 538251 92b964 ddf595','493222 81542a b57b38 ebb858 fff3c1'],
  cave:['ore tub','geode vessel','242136 473246 704d58 a5716c dba787','1d143e 433178 7753b9 c08aef f9d8ff','151b2f 35304f 565d82 909bce dee7ff'],
  temple:['thorn coffer','votive amphora','201832 472440 7f3051 b84859 fc9280','1f203d 38385c 59608c 8792c0 d9e3ff','43252c 88502a c38339 f8c668 fff4c2'],
  coast:['crab trap','tide pitcher','2d2234 583d42 95664c c49766 f4d49d','0b2338 15445b 277a91 54bbbc aff7e0','452033 932940 c24e45 f48c63 ffdb98'],
  salt:['pearl cage','conch urn','1e2238 263b54 486b77 73a99e c5e2bd','161f44 373a77 646da9 9dc1dd ecfffe','422139 753f60 b46472 f09d8a ffe0b7'],
  cinder:['blasting keg','slag bottle','291c28 552530 84382f ae5636 e9894f','2d101b 872120 e44a1c ff971c fff6aa','191929 302d3d 534757 88747a c6a6a0'],
  ash:['coal basket','horned censer','291729 5e282d 9f4830 df8133 f8c166','470b22 a61a29 f8451c ffb52c fffff0','170f21 302437 513342 985850 eda77d']
};
const palette=hex=>hex.split(' ').map(s=>'#'+s);
const themes=Object.fromEntries(Object.entries(designs).map(([zone,[wood,clay,body,inlay,trim]])=>
  [zone,{wood,clay,body:palette(body),inlay:palette(inlay),trim:palette(trim)}]));
const ink='#100e20',cache=new Map();
const W=40,H=44,X=20,Y=39;
const shade=(p,i)=>p[Math.min(4,Math.max(0,i))];
const light=u=>u<-.89?2:u<-.7?3:u<-.48?4:u<-.28?3:u<.16?2:u<.52?1:u<.83?0:1;

// Paint directly on the sprite's integer pixel grid. The exported painter
// also lets the art gallery and regression tests sample these same sprites.
export function paintBreakable(c,zone,kind){
  const theme=themes[zone]??themes.forest;
  const {body:b,inlay:a,trim:m}=theme;
  const paint=(color,x,y,w=1,h=1)=>{
    c.fillStyle=color;c.fillRect(X+x,Y+y,w,h);
  };
  function line(color,x,y,u,v){
    const n=Math.max(1,Math.abs(x-u),Math.abs(y-v));
    for(let i=0;i<=n;i++)paint(color,Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n));
  }
  function oval(color,x,y,r,h){
    for(let dy=-h;dy<=h;dy++){
      const span=Math.round(r*Math.sqrt(1-(dy/(h+.18))**2));
      paint(color,x-span,y+dy,2*span+1);
    }
  }
  function gem(x,y,r,h,p){
    for(let j=-h;j<=h;j++){
      const span=Math.round(r*(1-Math.abs(j)/h));
      paint(ink,x-span-1,y+j,span*2+3);
      paint(p[j<0?3:1],x-span,y+j,span*2+1);
      if(span)paint(p[j<0?4:2],x-span,y+j,span);
    }
    paint(p[4],x-1,y-1,2);
  }
  // Contour keys are [height above floor, half-width]. A curved lip,
  // contact shadow and rim light anchor each item to the isometric ground.
  function vessel(p,keys,staves=false){
    const rows=[];
    for(let i=1;i<keys.length;i++){
      const [lo,l]=keys[i-1],[hi,r]=keys[i];
      for(let h=lo;h<hi;h++){
        const w=Math.round(l+(r-l)*(h-lo)/(hi-lo));
        paint(ink,-w-1,-h-1,w*2+3,3);
        rows.push([h,w]);
      }
    }
    for(const [h,w] of rows)for(let x=-w;x<=w;x++){
      const grain=staves&&((x+14)%4===0||x===w-1)?-1:0;
      const chip=(x*13+h*37+300)%41===0?1:0;
      paint(shade(p,light(x/w)+grain+chip-(h<3?1:0)),x,-h);
    }
  }
  function band(p,y,r,h=2,studs=false){
    for(let x=-r;x<=r;x++){
      const dy=y-Math.round(2.4*x*x/(r*r)),s=light(x/r);
      paint(ink,x,dy-1,1,h+2);
      paint(shade(p,s),x,dy,1,h);
      paint(shade(p,s+1),x,dy);
      if(studs&&x%5===0){paint(p[0],x,dy+1);paint(p[4],x,dy);}
    }
  }
  function lip(p,y,w,inside){
    oval(ink,0,y,w+1,3);oval(p[2],0,y,w,2);oval(inside,0,y,w-1,1);
    line(p[4],-w+1,y-1,-1,y-2);paint(p[3],-3,y+2,6);
    paint(p[0],w-1,y+1);
  }
  function handle(s,y,w,p){
    for(let i=0;i<3;i++){
      const col=[ink,p[2],p[4]][i],x=w-i;
      line(col,s*3,y-i,s*(x-1),y-1-i);
      line(col,s*(x-1),y-1-i,s*x,y+2);
      line(col,s*x,y+2,s*(x-1),y+5);
      line(col,s*(x-1),y+5,s*(w-4),y+8);
    }
  }
  function coral(x,y,s){
    for(const [dx,dy,n] of [[0,0,5],[1,-3,4],[-2,-2,3],[3,-2,3]]){
      paint(m[0],x+dx*s-1,y+dy-n,3,n+1);
      paint(m[2],x+dx*s,y+dy-n,1,n+1);paint(m[4],x+dx*s,y+dy-n);
    }
    line(m[3],x-s*2,y-2,x+3*s,y-3);
  }
  function ember(x,y,h){
    for(let i=0;i<h;i++){
      const u=x+Math.round(Math.sin(i*.85+x)),w=Math.ceil(2*(1-i/h));
      paint(a[2],u-w,y-i,2*w+1);
      if(i<h*.75)paint(i<h*.4?a[4]:a[3],u-1,y-i,2);
    }
  }
  function leaves(x,y,s){
    for(let i=0;i<5;i++){
      const u=x+s*(i%2?1:-1),v=y+i*2;
      paint(a[0],u-1,v,4,3);paint(a[i%2?2:3],u,v,2,2);paint(a[4],u,v);
    }
  }
  function pearl(x,y,r){
    oval(ink,x,y,r+1,r+1);oval(a[1],x,y,r,r);oval(a[3],x-1,y-1,r-1,r-1);
    paint(a[4],x-2,y-2,2,2);paint(a[2],x+1,y+1,2);
  }
  oval('#080e2150',1,-1,14,4);
  oval('#080819a8',0,-1,9,3);
  if(kind==='barrel'){
    switch(zone){
      case 'forest':
        vessel(b,[[1,6],[4,8],[11,9],[19,8],[21,7]],true);
        band(m,-5,9,2,true);band(m,-16,9,2,true);lip(b,-21,8,b[1]);
        for(let i=-4;i<=4;i+=3)line(b[3],i-1,-22,i+1,-20);
        leaves(-7,-19,1);leaves(6,-23,-1);
        for(const [x,y] of [[-5,-24],[-1,-23]]){
          paint('#ebd9c1',x,y,1,3);oval('#752335',x,y,2,1);
          paint('#e25543',x-1,y-1,3);paint('#ffd299',x-1,y-1);
        }
        break;
      case 'cave':
        vessel(b,[[1,6],[5,8],[15,11]],true);
        band(m,-4,8,2,true);band(m,-13,11,3,true);lip(b,-16,11,ink);
        for(const [x,y,r,h] of [[-6,-18,2,4],[5,-20,3,6],[0,-22,3,8],[-3,-17,3,4],[3,-17,2,3]])gem(x,y,r,h,a);
        paint(m[3],-11,-12,2,3);paint(m[1],10,-12,2,3);
        break;
      case 'temple':
        vessel(b,[[1,7],[5,9],[16,9],[22,6]],true);
        band(m,-4,9,2,true);band(m,-16,10,2,true);lip(m,-22,6,b[2]);
        for(const s of [-1,1]){
          line(m[2],s*7,-5,s*5,-16);line(m[3],0,-9,s*8,-13);
          line(ink,s*5,-19,s*9,-25);line(m[3],s*4,-19,s*8,-24);
          paint(m[4],s*8,-25);
        }
        gem(0,-10,3,5,m);gem(0,-10,1,3,a);gem(0,-24,1,3,m);
        break;
      case 'coast':
        vessel(b,[[1,11],[10,11],[16,7]],true);
        lip(b,-16,7,ink);
        for(let y=-12;y<-4;y+=4)for(let x=-9;x<=6;x+=5){
          line(b[3],x,y,x+4,y+4);line(b[1],x,y+4,x+4,y);
        }
        band(b,-3,12,2);band(b,-12,11,2);
        for(const s of [-1,1]){
          line(m[2],s*2,-17,s*6,-20);paint(m[3],s*6-1,-22,3,3);paint(m[4],s*6,-22);
          paint(ink,s*2,-22,2,2);paint('#fffeb4',s*2,-22);
          paint(a[1],s*10,-13,2,6);
        }
        oval(m[2],0,-18,4,2);paint(m[4],-2,-20,4);paint(a[3],-10,-12,1,4);
        break;
      case 'salt':
        vessel(b,[[1,6],[5,9],[18,9],[21,6]],true);
        for(let i=-7;i<=7;i+=3)paint(a[0],i,-17,2,12);
        pearl(0,-12,5);
        for(const s of [-1,1]){
          line(b[3],s*6,-5,s*4,-17);line(b[2],s*8,-5,s*7,-18);
        }
        band(b,-5,9,2,true);band(b,-17,9,2,true);lip(b,-21,7,a[0]);
        coral(-5,-21,1);coral(4,-20,-1);
        break;
      
      
    }
  }else{
    switch(zone){
      case 'forest':
        vessel(a,[[1,4],[6,8],[12,9],[17,7],[20,4]]);
        band(m,-4,6);band(m,-16,8);lip(m,-19,7,b[3]);
        for(let i=-5;i<=4;i+=3)paint(b[1],i,-19,1,2);
        line(b[1],0,-20,2,-24);line(b[3],-1,-20,1,-24);leaves(6,-23,-1);
        gem(0,-10,2,4,m);paint(a[4],-6,-12,1,3);
        break;
      case 'cave':
        vessel(m,[[1,5],[8,10],[12,9],[17,5],[21,5]]);
        lip(m,-21,6,a[1]);
        gem(-2,-23,2,5,a);gem(2,-22,1,3,a);
        for(const s of [-1,1]){line(a[3],s*8,-12,0,-9);line(a[2],s*6,-4,0,-9);}
        gem(0,-10,4,6,a);paint(a[4],0,-11,1,3);
        break;
      case 'temple':
        for(const s of [-1,1])handle(s,-20,11,m);
        vessel(a,[[1,5],[4,3],[13,8],[17,7],[21,3],[26,4]]);
        band(m,-2,5);band(m,-15,8);band(m,-20,4);lip(m,-26,6,b[1]);
        for(const s of [-1,1])line(m[2],s*5,-12,0,-8);
        gem(0,-11,2,4,m);gem(0,-11,1,2,b);
        break;
      case 'coast':
        handle(1,-18,11,b);
        vessel(a,[[1,5],[7,9],[12,8],[17,4],[21,4]]);
        band(b,-3,7);lip(b,-21,6,a[0]);coral(-2,-21,-1);
        for(let i=-7;i<6;i+=4){line(a[4],i,-12,i+2,-10);line(a[3],i+2,-10,i+4,-12);}
        for(const x of [-4,0,4])paint(b[4],x,-8,2);
        break;
      case 'salt':
        vessel(a,[[1,4],[7,9],[14,8],[19,4]]);
        for(let i=-3;i<=3;i++){
          const x=i*3,y=-25+Math.abs(i)*2;
          line(a[1],x,y,0,-11);line(a[4],x-1,y,0,-12);gem(x,y,1,2,m);
        }
        band(b,-3,6);band(m,-14,8);pearl(0,-10,4);
        coral(8,-5,1);
        break;
      
      
    }
  }
}

export function drawBreakable(c,box,x,y){
  const theme=themes[box.zone]??themes.forest;
  const key=box.kind==='barrel'?theme.wood:theme.clay;
  let sprite=cache.get(key);
  if(!sprite){
    sprite=document.createElement('canvas');sprite.width=W;sprite.height=H;
    paintBreakable(sprite.getContext('2d'),box.zone,box.kind);cache.set(key,sprite);
  }
  c.drawImage(sprite,Math.round(x)-X,Math.round(y)-Y);
}

export function drawFragment(c,event,x,y,i,angle){
  const {body,inlay,trim}=themes[event.zone]??themes.forest,wood=event.containerKind==='barrel';
  const p=i%5===0?trim:wood&&i%3!==0?body:inlay;
  const dx=Math.cos(angle),dy=Math.sin(angle),length=wood?6:4;
  c.fillStyle=ink;
  for(let j=0;j<length;j++)c.fillRect(Math.round(x+j*dx)-1,Math.round(y+j*dy)-1,3,3);
  for(let j=0;j<length;j++){
    c.fillStyle=p[j===0?4:j<=2?3:2];
    c.fillRect(Math.round(x+j*dx),Math.round(y+j*dy),!wood&&j<2?2:1,2);
  }
  c.fillStyle=p[4];c.fillRect(Math.round(x-4*dy),Math.round(y+5*dx),1,1);
}
