import {useMobileBudget} from './mobile-performance.js?build=portfolio-demo-inventory-128';
// Civilian sprites are independent of the hero frame atlases. Draw each set
// of eight frames once. Feet stay planted while hands and accessories move.
const frames=new Map(), ink='#100f22';
const ramp=s=>s.split(' ').map(x=>'#'+x);
const brass=ramp('4c2832 8f4526 c17b33 e9ab47 ffe698');
const skin=ramp('5b2836 984430 c96c46 f19864 ffd699');
const dark=ramp('331d2a 57282c 8e4530 c47a48 f0af68');
const cream=ramp('38303e 695669 a18f89 d5c7a7 fff0d4');
const ocean=ramp('0e2335 134354 1c7081 2db6bc 9bfff4');
const dusk=ramp('171931 252848 464770 7683a7 b7c9df');
const russet=ramp('471b2c 761f32 b83238 f05c44 ffaa6f');
const moss=ramp('10272b 25443b 40624b 749361 b8d784');
const lilac=ramp('251432 442356 793a81 b370bf e5a9f2');
const wood=ramp('2c1828 412232 733c36 ab6648 d99c62');
const sky=ramp('112447 30487a 709db7 b7e9e2 edffff');
const iron=ramp('191629 312941 4c4254 85788a d2cad1');
const ember=ramp('4b1730 9b292a e85422 ff9e37 fff1ab');
const coal=ramp('24192c 38213a 583147 9b5361 df8e78');
const furnace={smith:[22,-14,'#ff8e30'],penitent:[16,-19,'#adc6ff'],sootMarket:[-18,-39,'#ffd263'],ashMarket:[17,-39,'#ff752d']};
export const CIVILIANS=['mara','netkeeper','pick','scribe','cantor','travelingShop','harborMarket','saltMarket'];
function frame(id,f){
  const key=id+'_'+f;
  if(frames.has(key))return frames.get(key);
  const canvas=document.createElement('canvas');canvas.width=72;canvas.height=80;
  const c=canvas.getContext('2d');c.translate(36,73);
  const {round:R,sin,cos,sqrt}=Math,t=f*Math.PI/4,s=R(1.3*sin(t)),b=R(sin(t)*.7),blink=f===6;
  function box(col,x,y,w=1,h=1){c.fillStyle=col;c.fillRect(R(x),R(y),w,h);}
  function dot(x,y,col){box(col,x,y)}
  function stroke(x,y,u,v,col,r=0){
    const n=Math.ceil(Math.max(1,Math.abs(u-x),Math.abs(v-y)));
    for(let i=0;i<=n;i++)box(col,x+(u-x)*i/n-r,y+(v-y)*i/n-r,2*r+1,2*r+1);
  }
  function oval(x,y,w,h,p){
    for(let j=-h;j<=h;j++){
      const d=R(w*sqrt(1-j*j/(h*h)));
      for(let i=-d;i<=d;i++){
        const z=i/w+j/h*.82;
        dot(x+i,y+j,typeof p==='string'?p:Math.abs(i)===d||Math.abs(j)===h?ink:
          p[z<-.96?4:z<-.21?3:z<.41?2:z<.92?1:0]);
      }
    }
  }
  function stick(x,y,u,v,p,r=1){
    stroke(x,y,u,v,ink,r+1);stroke(x,y,u,v,p[1],r);stroke(x-r,y,u-r,v,p[3]);stroke(x,y,u,v,p[2]);
  }
  function coat(top,bottom,a,z,p){
    for(let j=top;j<=bottom;j++){
      const h=R(a+(z-a)*(j-top)/(bottom-top));
      box(ink,-h-1,j,2*h+3);
      for(let i=-h;i<=h;i++){
        const tone=Math.min(4,Math.max(0,R(2-i/h+cos((i+j*.07)/h*10)*.89)));
        dot(i,j,p[tone]);
      }
    }
    box(ink,-z-1,bottom+1,z*2+3);
  }
  function lamp(x,y,p){
    oval(x,y-6,3,4,brass);box(ink,x-5,y-5,11,12);
    box(p[2],x-4,y-4,9,9);box(p[4],x-3,y-3,7,7);
    box('#fffdec',x-1,y-2,3,5);box(brass[2],x-5,y+5,11,2);
    box(ink,x-6,y-5,13,2);box(brass[4],x-4,y-5,8);
    for(const sign of [-1,1])box(wood[2],x+3*sign,y-3,1,8);
  }
  function head(y,p,hair){
    oval(-1,y-2,10,10,hair);oval(2,y+1,8,8,p);
    for(const x of [1,7]){
      box(ink,x-1,y-2,3);box(ink,x,y,2,blink?1:3);
      if(!blink)dot(x,y,'#fff9eb');
    }
    box(p[1],4,y+4,2);box(p[0],3,y+6,3);
    oval(-6,y+2,2,3,p);dot(-6,y+4,brass[4]);
  }
  function feet(){
    for(const sign of [-1,1]){
      oval(sign*6,-6,4,7,wood);oval(sign*6+1,-2,5,3,wood);
      box('#b68a56',sign*6-3,-6,7);
    }
  }
  function beard(y,p){
    for(let i=-3;i<=4;i++){
      const h=9-Math.abs(i)*1.8;
      oval(2*i+2,y+5+R(h*.45),2,R(h*.58)+1,p);
    }
    stroke(-3,y+4,2,y+3,p[4]);stroke(8,y+4,4,y+3,p[4]);
  }
  const H=-35+b;
  function flame(x,y,p){
    oval(x,y,4,4,p);oval(x+1,y,2,3,p[4]);
    for(let j=-1;j<=1;j++){
      const h=4+R(2*cos(t+j));
      stroke(x+2*j,y-2,x+2*j+s,y-h-Math.abs(j),p[j?2:3]);
    }
    dot(x-s,y-2,cream[4]);
  }
  function ring(x,y,r,p){
    oval(x,y,r,r,p);oval(x,y,r-2,r-2,ink);
  }
  if(id==='smith'){
    // Brannoc draws the ward key across the horn of his anvil. Strike on frame 4.
    const lift=[0,-1,-2,0,3,2,1,0][f],h=H+lift;
    feet();coat(h+5,-9,10,14,coal);
    for(const d of [-1,1]){
      oval(d*10,h+10,6,6,dark);stick(d*6,h+7,d*3,-18,wood);
      box(brass[3],d*5-1,h+12,3,2);
    }
    coat(h+13,-7,7,9,wood);
    box(ink,-11,-16,23,4);box(brass[3],-2,-16,5,4);box(wood[1],-1,-15,3,2);
    for(let j=0;j<4;j++)dot(-7+j*4,-9,brass[3]);
    head(h,dark,iron);beard(h,cream);
    oval(-6,h-9,5,4,cream);box(brass[2],-10,h-8,7,2);
    box(ink,-6,h-3,17,6);box(iron[2],-6,h-3,16,2);
    for(let j=0;j<3;j++)box(brass[3],-3+j*5,h-2,2,2);
    box(brass[3],1,h+11,5,2);box(brass[4],2,h+11,2);
    box(brass[3],-9,-12,1,4);box(wood[4],-7,-9,12);
    // A broad iron stump and tapered horn support a freshly worked key.
    stick(21,-3,21,-10,iron,4);
    for(let j=0;j<5;j++)box(iron[j===0?4:j===1?3:1],11+j,-13+j,22-j*3);
    box(ink,13,-3,17,4);box(iron[3],14,-3,15);
    for(let i=0;i<3;i++){
      box(iron[3],18+i*3,-8,1,4);dot(21+i,-12,ember[3]);
    }
    stick(-11,h+10,-11,-17,dark,3);stick(-11,-17,1,-18+s,iron,2);
    stick(-1,-18+s,18,-15,iron,1);oval(-1,-18+s,4,4,wood);
    box(ember[2],15,-16,13,3);box(ember[4],16,-15,10);
    ring(27,-16,3,ember);box(ember[4],17,-18,2,3);
    const [gx,gy,hx,hy]=[[15,-28,16,-43],[13,-31,14,-47],[14,-31,15,-48],[17,-28,23,-39],[16,-17,22,-20],[16,-20,23,-24],[15,-18,22,-21],[16,-23,19,-32]][f];
    stick(11,h+10,gx,gy,dark,3);stick(gx-2,gy+3,hx,hy,wood);
    stick(hx-5,hy,hx+4,hy,iron,3);
    box(iron[4],hx-6,hy-3,11);box(brass[2],hx-2,hy-3,3,7);
    box(brass[4],hx-2,hy-3,1,6);dot(hx-1,hy,coal[1]);
    box(f>=4&&f<=6?ember[3]:wood[2],hx+1,hy+3,5);
    box(iron[3],hx-6,hy-2,2,5);box(iron[1],hx-4,hy-1,2,3);
    box(iron[3],hx+5,hy-2,2,5);oval(gx,gy,4,4,wood);
    if(f>=4&&f<=6)for(let j=-2;j<=2;j++){
      const a=1+f-4,u=21+j*a*2,v=-15-a*(7-Math.abs(j)*2)+a*a;
      stroke(u,v,u+j,v-2,ember[4-a+1]);dot(u,v,ember[4]);
    }
  }else if(id==='penitent'){
    // Sister Neve's silver veil, charred stole and swinging votive censer.
    const h=H+1,sw=R(4*sin(t));
    ring(0,h-4,15,brass);
    for(let j=0;j<9;j++){
      const a=j*Math.PI/8;
      stroke(14*cos(a),h-4-14*sin(a),18*cos(a),h-4-18*sin(a),brass[3]);
    }
    coat(h+2,-3,8,15,cream);coat(h+7,-4,5,9,russet);
    for(const d of [-1,1]){
      stroke(d*4,h+7,d*8,-5,brass[3]);box(brass[2],d*6-2,-8,5);
      for(let i=0;i<4;i++)dot(d*(4+i),-21+i*4,cream[4]);
    }
    box(brass[3],-8,-5,17);box(cream[3],-5,-4,11);
    for(let i=0;i<4;i++){
      const y=-9-i*3;
      dot(-2,y,cream[3]);dot(2,y,cream[3]);dot(0,y-1,brass[4]);
    }
    oval(-1,h-2,11,13,cream);oval(1,h,8,10,coal);
    oval(2,h+1,6,7,dark);
    for(const u of [0,6]){box(ink,u-1,h+1,3);dot(u,h+2,sky[3]);dot(u-1,h+3,sky[2]);}
    stroke(-6,h-4,1,h-10,brass[3]);stroke(1,h-10,8,h-4,brass[3]);
    for(const d of [-1,1]){
      for(let i=0;i<5;i++)dot(1+d*(7+i%2),h-3+i*2,brass[i%2?3:4]);
      oval(1+d*7,h+5,1,2,sky);
    }
    oval(1,h-9,2,3,russet);dot(1,h-10,cream[4]);
    oval(0,h+8,9,3,cream);oval(0,h+10,3,3,brass);dot(0,h+10,sky[4]);
    stick(-8,h+10,-9,-17,cream,3);stick(-9,-17,0,-22+s,cream,2);
    oval(1,-21+s,3,3,dark);
    stick(8,h+10,15,-27+b,cream,3);oval(15,-28+b,3,3,dark);
    const x=17+sw,y=-13+b-R(Math.abs(sw)/2);
    for(const sign of [-1,1])stroke(16,-28+b,x+sign*5,y,brass[3]);
    flame(x,y-3,sky);
    oval(x,y+2,6,4,brass);box(ink,x-6,y,13,2);box(brass[4],x-4,y,9);
    for(let i=-1;i<=1;i++)box(sky[3],x+i*3,y+2,1,2);
    for(let i=0;i<5;i++)dot(x+R(3*cos(t+i)),y-8-(f*2+i*5)%13,sky[4-i%3]);
  }else if(id==='sootMarket'){
    // Kerr appraises a brass gear under a hinged magnifying lens.
    feet();coat(H+6,-6,9,13,ocean);
    stick(-8,-24,7,-12,wood,2);head(H,dark,russet);
    for(let j=0;j<5;j++)oval(-9+R(sin(t+j)),H+j*3,3,3,russet);
    oval(-1,H-7,12,6,ember);
    stroke(-7,H-10,-2,H-14,brass[4]);stroke(1,H-14,5,H-10,brass[3]);
    dot(0,H-11,brass[4]);box(ink,-11,H-6,22,3);
    for(let i=0;i<3;i++)box(brass[3],-9+i*4,H-5,2);
    box(ink,-6,H-2,18,4);
    for(const x of [0,8]){
      oval(x,H,5,5,brass);oval(x,H,3,3,ocean);box(sky[4],x-2,H-2,2,2);
    }
    oval(0,H+9,10,4,russet);stroke(2,H+10,5+s,H+17,russet[3],1);
    stick(-9,H+11,-17,H+8,iron,2);oval(-17,H+8,4,4,brass);
    const x=-17+s;
    stick(-17,H+8,x,H-1,wood);oval(x,H-2,6,6,brass);oval(x,H-2,4,4,sky);
    stroke(x-2,H-3,x,H-5,cream[4]);dot(x+2,H-1,sky[4]);
    stick(10,H+10,17,-24,iron,3);oval(17,-24,4,4,wood);
    for(let j=0;j<8;j++){
      const a=(j+f/8)*Math.PI/4;box(brass[2],17+6*cos(a),H+5+6*sin(a),3,3);
    }
    ring(18,H+6,6,brass);oval(18,H+6,2,2,iron);
  }else if(id==='ashMarket'){
    // Varo tends a crucible behind a horned furnace mask.
    coat(H+4,-6,7,15,coal);
    for(const d of [-1,1]){
      oval(d*11,H+10,6,8,iron);oval(d*11,H+9,4,5,brass);
      stick(d*8,H-5,d*14,H-8,brass,2);
      stick(d*14,H-8,d*16,H-15,iron,1);
      stroke(d*15,H-10,d*16,H-14,ember[3]);
    }
    oval(0,H,11,12,iron);oval(0,H+1,9,8,ink);
    for(const d of [-1,1]){
      stroke(0,H-8,d*8,H-3,brass[2],1);
      stroke(d*3,H+1,d*7,H-1,ember[3],1);dot(d*5,H,ember[4]);
      stroke(d*8,H+3,d*4,H+10,brass[3],1);
    }
    for(const d of [-1,1]){
      stroke(d*8,H-4,d*5,H-8,iron[3]);dot(d*6,H-8,cream[4]);
      stroke(d*6,H+6,d*3,H+9,brass[3]);
      dot(d*8,H+1,ember[2]);
    }
    oval(0,H-7,3,4,brass);oval(0,H-7,2,3,ember);
    for(let x=-2;x<=2;x+=2)box(ember[2],x,H+5,1,4);
    stick(-11,H+9,-17,-28+s,iron,2);oval(-17,-28+s,4,4,iron);
    const x=17+R(2*cos(t)),y=H+8+s;
    stick(10,H+11,x,y+4,brass,2);oval(x,y+3,4,4,iron);
    flame(x,y-6,ember);oval(x,y,6,4,iron);
    box(brass[3],x-6,y-2,13);box(ember[4],x-4,y-3,9);
    box(ember[3],x-4,y-2,1,3+(f%3));
    for(let j=0;j<4;j++)dot(x+R(3*sin(t+j)),y-10-(j*4+f*2)%10,ember[3+j%2]);
  }else if(id==='netkeeper'){
    feet();
    // A weatherproof sou'wester, patched apron and a bamboo landing net.
    stick(-13,-4,-22,-39+s,wood);
    oval(-23,-45+s,10,11,wood);oval(-23,-45+s,8,9,'#29334a');
    for(let j=-6;j<=6;j+=3){
      const r=R(sqrt(65-j*j));stroke(-23+j,-45-r+s,-23+j,-45+r+s,'#75898f');
      stroke(-23-r,-45+j+s,-23+r,-45+j+s,'#75898f');
    }
    coat(H+7,-9,7,13,brass);coat(H+10,-8,5,7,ocean);
    box(wood[1],-9,-18,20,3);box(brass[3],0,-18,4,3);
    for(let i=0;i<7;i++)oval(-8+R(1.2*sin(i+t)),H+1+i*3,3,3,dusk);
    head(H,dark,dusk);
    oval(0,H-8,11,7,brass);box(wood[1],-10,H-6,22,2);
    oval(-1,H-4,15,3,brass);box('#ffdf7f',-12,H-5,20);
    oval(0,H+8,10,3,russet);stroke(0,H+10,4+s,H+17,russet[3],1);
    stick(-9,H+11,-17,-20+s,brass,2);oval(-17,-20+s,3,3,dark);
    stick(9,H+11,12,-17+b,brass,2);oval(12,-16+b,3,3,dark);
    for(let i=0;i<3;i++){oval(8+i*3,-11+b+i,2,5,sky);dot(8+i*3,-13+b+i,ink);}
  }else if(id==='mara'){
    feet();coat(H+5,-3,6,14,moss);coat(H+8,-5,4,8,cream);
    box(wood[1],-9,-19,19,4);box(brass[4],-1,-18,4,2);
    oval(-7,-16,4,4,wood);head(H,skin,russet);
    oval(-6,H-10,7,6,russet);
    for(let i=0;i<6;i++)oval(-9+R(sin(i+t)),H+3+i*3,3,4,russet);
    stroke(-9,H-6,5,H-9,brass[4]);oval(3,H-8,2,2,moss);
    stick(-8,-26+b,-12,-16,cream,2);oval(-11,-15,3,3,skin);
    stick(8,H+11,16,-28+s,moss,2);oval(16,-28+s,3,3,skin);lamp(17,-19+s,brass);
  }else if(id==='pick'){
    // A compact burrowing prospector with round goggles and a headlamp.
    feet();oval(-10,-18,10,13,wood);oval(0,-15,13,12,dusk);
    for(const d of [-1,1])oval(d*9,-32+b,5,5,wood);
    oval(0,-26+b,13,11,wood);
    for(const d of [-1,1]){
      oval(d*7+1,-27+b,5,5,brass);oval(d*7+1,-27+b,3,3,ocean);
      box('#e3ffff',d*7,-29+b,2,2);
    }
    oval(4,-21+b,8,5,cream);oval(8,-23+b,4,3,russet);
    oval(-1,-35+b,12,6,brass);box(ink,-15,-34+b,31,3);
    oval(4,-37+b,5,5,wood);oval(4,-37+b,3,3,sky);
    stick(17,-3,13+s,-38,wood);stick(6+s,-36,22+s,-39,dusk,2);
    oval(15,-15+b,5,4,wood);oval(-12,-15+b,5,5,wood);
    for(let i=0;i<3;i++)box(cream[3],-16+i*3,-14+b,2,3);
  }else if(id==='scribe'){
    coat(-33+b,-2,7,14,lilac);coat(-28,-3,4,7,dusk);
    oval(0,H,12,13,lilac);oval(2,H+2,8,9,ink);
    for(let i=-4;i<=4;i++)stroke(i,H-13,i*.5,H-21+Math.abs(i)*2,brass[2]);
    for(let d of [-1,1]){box(brass[4],d*4,H,3,2);box(brass[3],d*8,-24,1,18);}
    beard(H,cream);
    for(const d of [-1,1]){
      oval(d*10,-22+s,5,5,lilac);
      for(let j=0;j<10;j++)box(j<2?cream[4]:wood[1],d*j,-25+s-R(j*.4),2,11);
      box(brass[3],d*9,-28+s,2,10);oval(d*11,-20+s,3,3,wood);
    }
    box(brass[4],0,-25+s,2,12);
  }else if(id==='cantor'){
    // The drowned singer floats above her reflection with a handbell.
    for(let i=0;i<8;i++){
      const d=i%2?1:-1;
      for(let j=0;j<21;j++)oval(d*(8+R(sin(j*.25+t+i)*4+j*.32)),H+j,2,3,sky);
    }
    coat(H+5,-9+s,6,12,ocean);
    for(let j=-3;j<=3;j++)stroke(j*3,-10+s,j*4+s,-6+s+Math.abs(j),sky[3],1);
    head(H,sky,sky);
    for(const d of [-1,1]){
      box('#48edff',d*3+3,H+1,3);
      stick(d*8,H+10,d*15,H+15+s,sky,2);
      for(let j=0;j<3;j++)stick(d*3*j,H-7,d*5*j,H-17+j*2,brass);
    }
    oval(1,H-8,3,4,ocean);oval(16,H+18+s,4,5,brass);box(brass[4],10,H+21+s,12,2);
  }else if(id==='harborMarket'){
    feet();coat(-29+b,-8,8,12,ocean);head(H,skin,wood);beard(H,cream);
    oval(-1,H-10,11,6,dusk);box(ink,-10,H-6,25,3);box(brass[4],0,H-10,4,3);
    for(const d of [-1,1])oval(d*10,-17+d*s,4,4,wood);
  }else if(id==='saltMarket'){
    coat(-31+b,-5,7,12,lilac);oval(0,H,11,12,ocean);
    for(let j=-3;j<=3;j++)stick(j*3,H-6,j*5,H-13+Math.abs(j),lilac);
    oval(0,H+1,8,6,ink);
    for(const d of [-1,1]){oval(d*4,H,2,3,brass);stick(d*8,H+8,d*13,H+12+s,lilac,2);}
    for(let j=-2;j<=2;j++)stick(j*2,H+4,j*4+s,H+12+Math.abs(j),ocean);
  }else{
    feet();coat(-28,-7,7,12,moss);
    for(const d of [-1,1]){
      stick(d*7,H-3,d*10,H-13,russet,3);
      oval(d*8,H-4,4,6,russet);
    }
    oval(0,H+2,12,10,russet);oval(2,H+5,9,6,cream);
    for(const d of [-1,1])box(ink,d*5,H,2,blink?1:3);
    oval(4,H+4,3,2,ink);oval(-1,H-10,12,4,moss);
    stroke(4,H-12,12,H-20,brass[4],1);oval(11,-17+s,4,3,wood);
  }
  frames.set(key,canvas);return canvas;
}
function foundryStall(c,id,f){
  const salvage=id==='sootMarket';
  function rect(col,x,y,w=1,h=1){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
  // Stitched canvas at Kerr's stand, hammered iron plates at the foundry.
  for(let j=-4;j<=4;j++){
    const x=j*7,y=-72+Math.floor(Math.abs(x)/5);
    const p=salvage?(j%2?ember:ocean):(j%2?russet:iron);
    rect(ink,x-3,y-1,7);rect(p[1],x-3,y+2,1,11);
    rect(p[2],x-2,y+3,1,10);rect(p[4],x+1,y+3,1,5);rect(p[0],x+3,y+3,1,11);
    rect(brass[2],x-3,y+10,7);rect(brass[4],x-1,y+10,2);
    if(salvage){
      for(const v of [1,3,5])rect(cream[3],x-3,y+v+1);
      rect(brass[4],x,y+7);
    }else{
      rect(brass[2],x-1,y+4,3,4);rect(brass[4],x,y+3,1,6);
      rect(ember[3],x,y+5,1,2);
    }
  }
  for(let j=-1;j<=1;j+=2){
    const x=j*17;
    rect(ink,x-6,-16,13,10);rect(wood[1],x-5,-15,11,8);
    for(let i=0;i<6;i++)rect(wood[2],x-5+2*i,-15,1,8);
    rect(brass[1],x-6,-16,13);rect(brass[3],x-4,-15,1,7);
    for(const d of [-1,1])rect(iron[4],x+4*d,-10);
    rect(brass[2],x-1,-13,3,4);rect(brass[4],x,-12,1,2);
    for(const q of [-2,0,2])rect(wood[3],x+q,-5);
  }
  for(const d of [-1,1]){
    const x=26*d;
    rect(iron[1],x-2,-57,5,56);rect(brass[3],x-2,-57,1,56);
    for(let k=0;k<4;k++){
      const y=-53+k*14;
      rect(ink,x-3,y,7,4);rect(iron[3],x-2,y+1,5);rect(brass[4],x-1,y+2,2);
    }
    // Lantern brackets and vents set into the iron canopy.
    rect(iron[1],x-5,-57,11,4);rect(brass[3],x-4,-56,9);
    rect(brass[1],x+d*4,-54,1,5);
    rect(ink,x+d*4-3,-50,7,11);
    rect(ember[2],x+d*4-2,-49,5,9);
    rect(ember[f%3?3:4],x+d*4-1,-48,3,6);
    rect(brass[2],x+d*4-3,-44,7);
  }
  for(let j=-3;j<=3;j++){
    const x=j*8;
    if(salvage&&j%2===0){
      // Stoppered vials, stacks of scrap, and bright cut stones.
      const p=j?ocean:ember;
      rect(ink,x-3,-27,7,7);rect(wood[3],x-1,-30,3,4);
      rect(p[2],x-2,-26,5,5);rect(p[4],x-1,-26,2,2);
    }else if(!salvage&&Math.abs(j)%2===1){
      const p=Math.abs(j)===3?ember:lilac;
      for(let r=-4;r<=4;r++){
        const w=3-Math.floor(Math.abs(r)*.8);
        rect(ink,x-w-1,-26+r,2*w+3);rect(p[r<0?3:2],x-w,-26+r,2*w+1);
        rect(p[4],x,-26+r);
      }
    }else{
      for(let k=0;k<2;k++){
        const y=-24-k*3;
        rect(ink,x-4+k,y,9-2*k,4);rect((salvage?iron:brass)[2],x-3+k,y,7-2*k,3);
        rect((salvage?iron:brass)[4],x-3+k,y,7-2*k);
      }
    }
  }
  for(let j=-3;j<=3;j++){
    const x=j*7,y=-58+Math.floor(Math.abs(x)/5);
    rect(ink,x-3,y,7,2);rect(brass[3],x-3,y,7);
    rect(brass[2],x-1,y+1,3,2);rect(brass[4],x,y+1);
  }
  for(let y=-6;y<=6;y++){
    const w=6-Math.abs(y);
    rect(ink,-w-2,-11+y,2*w+5);rect(brass[2],-w-1,-11+y,2*w+3);
    rect((salvage?ocean:russet)[1],-w,-11+y,2*w+1);
  }
  rect(brass[4],0,-15,1,8);rect(brass[4],-3,-12,7,1);
  if(salvage)rect(brass[4],-2,-13,5,3);
  else for(const d of [-1,1])rect(brass[4],2*d,-14,1,3);
}
const townIds=['mara','netkeeper','pick','scribe','cantor','travelingShop','harborMarket','saltMarket','quartermaster'];
const town=typeof Image==='function'?new Image():null;
const compact=useMobileBudget();
if(town){town.addEventListener('error',()=>{if(compact&&!town.src.endsWith('ue-town.png'))town.src='./ue-town.png';});town.src=compact?'./mobile-town.webp':'./ue-town.png';}
export const townReady=town?.decode?town.decode().catch(()=>{}):Promise.resolve();
export function civilian(c,id,x,y,t){
  const row=townIds.indexOf(id);
  if(row>=0&&(town?.naturalWidth===3200||compact&&town?.naturalWidth===1600)){
    const f=Math.floor(t*10+id.length*2)&15;
    c.save();c.translate(Math.round(x),Math.round(y));
    c.fillStyle='#0712219a';c.beginPath();c.ellipse(0,0,14,5,0,0,Math.PI*2);c.fill();
    const u=town.naturalWidth/3200;
    c.drawImage(town,f*200*u,row*200*u,200*u,200*u,-50,-94,100,100);
    c.restore();return true;
  }
  if(!CIVILIANS.includes(id))return false;
  const f=Math.floor(t*5+id.length)%8;
  c.save();c.translate(Math.round(x),Math.round(y));
  c.fillStyle='#0712219a';c.beginPath();c.ellipse(0,0,14,5,0,0,Math.PI*2);c.fill();
  const merchant=id.endsWith('Market')||id==='travelingShop';
  if(merchant){
    const wood='#604043';
    c.fillStyle='#121526';c.fillRect(-28,-56,56,55);
    for(let i=-27;i<28;i+=5){c.fillStyle=i%2?wood:'#3f2c34';c.fillRect(i,-55,4,51);}
    for(const d of [-1,1]){c.fillStyle='#af815d';c.fillRect(d*25,-61,3,58);}
    const dye=id==='harborMarket'?ocean:id==='saltMarket'?lilac:id==='sootMarket'?ember:id==='ashMarket'?russet:moss;
    const stripe=id==='sootMarket'?ocean:id==='ashMarket'?iron:cream;
    for(let j=-4;j<=4;j++){
      const x=j*7;
      for(let i=0;i<15;i++){
        c.fillStyle=(j%2?dye:stripe)[i<3?2:i<9?3:1];c.fillRect(x-3,-72+i+Math.floor(Math.abs(x)/5),7,1);
      }
    }
  }
  c.drawImage(frame(id,f),-36,-73-(merchant?4:0));
  if(merchant){
    c.fillStyle=ink;c.fillRect(-31,-20,62,22);
    for(let j=0;j<4;j++){
      c.fillStyle=['#865845','#694238','#583839','#483135'][j];c.fillRect(-30,-19+j*5,60,4);
      c.fillStyle='#c58758';c.fillRect(-28+j*18,-19,2,17);
    }
    c.fillStyle='#cc9362';c.fillRect(-31,-21,62,2);
    if(id==='sootMarket'||id==='ashMarket')foundryStall(c,id,f);
    else for(let j=-3;j<=3;j++){
      const x=j*8,p=[ocean,russet,brass,lilac][(j+id.length)%4],y=-26-j%2*2;
      c.fillStyle=ink;c.fillRect(x-3,y-1,7,7);c.fillStyle=p[2];c.fillRect(x-2,y,5,5);
      c.fillStyle=p[4];c.fillRect(x-1,y,2,2);c.fillStyle=brass[3];c.fillRect(x-1,y-3,3,2);
    }
  }
  if(furnace[id]){
    const [x,y,color]=furnace[id];
    const radius=id==='smith'&&f===4?25:16+Math.sin(t*5)*2;
    const glow=c.createRadialGradient(x,y,1,x,y,radius);
    glow.addColorStop(0,color+'77');glow.addColorStop(1,color+'00');
    c.fillStyle=glow;c.fillRect(x-26,y-26,52,52);
  }
  if(['mara','pick','cantor'].includes(id)){
    const hot=id==='mara',x=hot?17:id==='pick'?4:0,y=hot?-19:id==='pick'?-37:-24;
    const color=hot?'#ff9d39':'#62ecff',glow=c.createRadialGradient(x,y,1,x,y,hot?24:30);
    glow.addColorStop(0,color+'8c');glow.addColorStop(1,color+'00');c.fillStyle=glow;
    c.fillRect(x-31,y-31,62,62);
    if(id==='cantor')for(let j=0;j<8;j++){
      c.fillStyle='#a2fdfb';c.fillRect(Math.round(17*Math.cos(t+j*5)),Math.round(-(t*14+j*9)%51),1,2);
    }
  }
  c.restore();
  return true;
}
