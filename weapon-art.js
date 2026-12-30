import {inlay} from './ue-gear.js?build=portfolio-demo-shoreline-127';
// Weapon coordinates are relative to the crossguard (or the resting bowstring).
// A pose positions the grip at (0,5), and a bow at (bend,0).
const ink='#100f22',shadow='#343049',bronze='#a36939',gold='#f1c578',shine='#fff4ce',ice='#e2f8ff';
function polygon(c,color,points){
  c.fillStyle=color;c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.closePath();c.fill();
}
function line(c,color,width,points){
  c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=width;c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.stroke();
}
function gradient(c,x,y,u,v,...colors){
  const grad=c.createLinearGradient(x,y,u,v);
  colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color));
  return grad;
}
function gem(c,x,y,r,color,highlight=ice){
  polygon(c,ink,[[x-r-1,y],[x,y-r-1],[x+r+1,y],[x,y+r+1]]);
  polygon(c,color,[[x-r,y],[x,y-r],[x+r,y],[x,y+r]]);
  polygon(c,highlight,[[x-r,y],[x,y-r],[x,y]]);
  polygon(c,'#28234688',[[x,y],[x+r,y],[x,y+r]]);
}
function glint(c,x,y,r,color){
  c.fillStyle=color;c.fillRect(x-r,y-.55,r*2,1.1);c.fillRect(x-.55,y-r,1.1,2*r);
  c.fillStyle='#ffffff';c.fillRect(x-1,y-1,2,2);
}
function shaft(c,length,trim){
  c.fillStyle=ink;c.fillRect(-2.8,-length-1,5.6,length+13);
  c.fillStyle=gradient(c,-2,0,2,0,'#c69768','#804739','#45273a');
  c.fillRect(-1.7,-length,3.4,length+10);
  for(let i=2;i<=8;i+=2)line(c,ink,1,[[-1.6,i+1],[1.6,i]]);
  for(const y of [9,-length+2])line(c,trim,1.8,[[-2,y],[2,y]]);
  gem(c,0,10,2,trim,shine);
}
function hilt(c,trim,short=false){
  shaft(c,2,trim);
  const w=short?4:7;
  const quillons=[[-w,-1],[-w+1,1],[w-1,1],[w,-1]];
  line(c,ink,4.5,quillons);
  line(c,gradient(c,-w,0,w,0,gold,shine,trim,bronze,gold),2.2,quillons);
  gem(c,0,0,2.4,trim,shine);
}
function edge(c,{id,shape,color,accent},hand){
  const small=shape==='daggers',needle=id==='wraith-needles',sun=id==='dawn-breaker';
  const length=small?(needle?24:hand<0?19:22):sun?41:shape==='greatsword'?37:34;
  const w=needle||shape==='rapier'?1.55:small?2.6:shape==='greatsword'?3.85:3;
  const y=-length,bevel=y+(small?6:9);
  polygon(c,ink,[[-w-1.5,1],[-w-1.5,bevel],[0,y-2],[w+1.5,bevel],[w+1.5,1]]);
  const bright=sun?shine:ice;
  const face=gradient(c,0,y,0,0,bright,color,bright,color,shadow);
  polygon(c,face,[[-w,0],[-w,bevel],[0,y],[w,bevel],[w,0]]);
  polygon(c,gradient(c,0,y,0,0,color,shadow,color,shadow),[[0,y],[w,bevel],[w,-1],[0,-1]]);
  line(c,bright,1.1,[[-w,-5],[-w,bevel],[0,y]]);
  line(c,sun?shine:color,1,[[w,-3],[w,bevel]]);
  if(w>2){
    line(c,'#242541aa',1.5,[[0,bevel+2],[0,-5]]);
    line(c,accent,1,[[0,-5],[0,-9]]);
  }
  hilt(c,accent,small);
  if(sun||id==='moon-edge'){
    polygon(c,ink,[[-10,2],[-9,-5],[-5,-3],[0,-8],[5,-3],[9,-5],[10,2],[0,5]]);
    polygon(c,gradient(c,-9,0,9,0,gold,shine,bronze,gold,shine),[[-8,1],[-8,-3],[-5,-1],[0,-6],[5,-1],[8,-3],[8,1],[0,3]]);
    gem(c,0,-1,3,sun?'#ff7834':'#72c6ff');
    for(let i=0;i<(sun?3:1);i++)gem(c,0,-12-i*6,1.5,accent);
  }
  if(shape==='rapier')line(c,accent,1.7,[[6,0],[7,4],[5,8],[0,10]]);
}
function sickle(c,{color,accent},hand){
  c.save();c.scale(hand,1);
  polygon(c,ink,[[0,2],[-6,-6],[-8,-16],[-3,-23],[6,-23],[11,-16],[9,-6],[4,-15],[1,-15],[2,-8],[6,-2]]);
  polygon(c,gradient(c,-6,-21,6,-4,ice,color,shadow,color),[[0,0],[-4,-6],[-6,-16],[-2,-21],[5,-21],[9,-16],[8,-11],[5,-17],[-1,-17],[0,-8],[4,-2]]);
  line(c,ice,1.3,[[-5,-11],[-6,-16],[-2,-21],[5,-21]]);
  line(c,accent,1,[[-1,-16],[-1,-10],[2,-5]]);
  hilt(c,accent,true);c.restore();
}
function axe(c,{color,accent}){
  shaft(c,32,accent);
  polygon(c,ink,[[-8,-30],[6,-30],[13,-36],[21,-28],[22,-12],[14,-8],[6,-18],[-6,-20]]);
  polygon(c,gradient(c,4,-31,12,-12,color,shadow,color),[[-6,-28],[6,-28],[13,-34],[19,-27],[20,-13],[14,-10],[7,-20],[-5,-22]]);
  polygon(c,gradient(c,12,-32,14,-11,ice,color,ice),[[13,-34],[19,-27],[20,-13],[14,-10],[15,-19],[14,-26]]);
  line(c,accent,1.5,[[13,-32],[14,-26],[15,-19],[14,-12]]);
  gem(c,1,-25,4,bronze,gold);
}
function bow(c,{id,shape,color,accent},power){
  const moon=id==='lunar-bow',recurve=shape==='recurvedBow';
  const bend=moon?19:recurve?15:13,h=(moon?26:shape==='longbow'?24:21)-power*2;
  // Flex the tips inward under tension while the riser stays in the hand.
  const tip=-3*power,nock=-13*power;
  const string=[[tip,-h],[nock,0],[tip,h]];
  line(c,'#100f2288',2.4,string);line(c,shine,1,string);
  for(const sign of [-1,1]){
    c.save();c.scale(1,sign);
    const elbow=bend-3-1.5*power;
    const arm=[[bend,0],[bend-1,-h*.4],[elbow,-h*.64],[elbow-4,-h*.84],[tip,-h]];
    if(recurve)arm.splice(-1,0,[tip-1,-h+2]);
    line(c,ink,5.6,arm);
    line(c,gradient(c,0,-h,0,0,gold,color,accent,color,bronze),3.2,arm);
    line(c,shine,.9,[[bend-2,-h*.42],[elbow-1,-h*.64],[elbow-5,-h*.84]]);
    gem(c,tip,-h,1.65,accent);
    if(moon)gem(c,elbow,-h*.64,3.4,color,accent);
    if(id==='frostbough')polygon(c,accent,[[tip,-h],[5,-h-4],[4,-h+3]]);
    if(shape==='thornbow')polygon(c,accent,[[elbow,-h*.7],[elbow+7,-h*.8],[elbow+1,-h*.48]]);
    c.restore();
  }
  for(const y of [-4,4])line(c,gold,1.7,[[bend-2,y],[bend+1,y]]);
  if(power>0){
    // A constant shaft length keeps the tip moving back as the string draws.
    const x=nock+37;
    line(c,ink,3.1,[[nock,0],[x,0]]);
    line(c,shine,1.4,[[nock,0],[x,0]]);
    for(const s of [-3,3])polygon(c,accent,[[nock,0],[nock-1,s],[nock+4,s],[nock+7,0]]);
    polygon(c,ink,[[x-3,-4],[x+6,0],[x-3,4]]);
    polygon(c,ice,[[x-2,-2.5],[x+4,0],[x-2,2.5]]);
    if(power>.8)glint(c,x,0,3,accent);
  }
  return bend;
}
function staff(c,{id,shape,color,accent},power){
  shaft(c,34,gold);
  for(const y of [-22,-26])line(c,gold,1.8,[[-3,y],[3,y]]);
  // The moon-orb floats above a gold fork. The others have cut facets.
  if(shape==='orbStaff'){
    c.fillStyle=ink;c.beginPath();c.arc(0,-36,9,0,2*Math.PI);c.fill();
    const orb=c.createRadialGradient(-2,-39,0,0,-36,8);
    orb.addColorStop(0,ice);orb.addColorStop(.38,color);orb.addColorStop(1,'#483984');
    c.fillStyle=orb;c.beginPath();c.arc(0,-36,7.4,0,2*Math.PI);c.fill();
    glint(c,-2,-39,2.7,shine);
    line(c,gold,2,[[-8,-32],[-5,-27],[5,-27],[8,-32]]);
  }else if(id==='star-shard'){
    const star=[[0,-49],[3,-40],[12,-37],[3,-34],[0,-25],[-3,-34],[-12,-37],[-3,-40],[0,-49]];
    line(c,ink,2.6,star);polygon(c,gradient(c,0,-48,0,-26,ice,color,accent),star);
    gem(c,0,-37,4,color,shine);
  }else if(shape==='crystalStaff'){
    polygon(c,ink,[[0,-47],[8,-38],[4,-26],[-4,-27],[-8,-38]]);
    polygon(c,gradient(c,0,-45,0,-26,shine,color,'#aa3943'),[[0,-45],[6,-38],[3,-28],[-3,-28],[-6,-38]]);
    polygon(c,accent,[[0,-45],[0,-28],[6,-38]]);
    line(c,shine,1.2,[[-4,-35],[-6,-38],[0,-45]]);
    line(c,gold,2,[[-6,-30],[0,-26],[6,-30]]);
  }else{
    gem(c,0,-36,7,color,accent);
    line(c,gold,1.5,[[-8,-39],[-6,-31],[0,-27],[6,-31],[8,-39]]);
    gem(c,0,-36,3,'#ff8642',shine);
  }
  if(power>.25)glint(c,3,-38,4*power,shine);
}
function holyWeapon(c,{shape,id,color,accent},angle,power){
  shaft(c,30,gold);
  line(c,gold,2,[[-3,-20],[3,-20]]);
  const metal=gradient(c,-12,-36,12,-32,shadow,color,shine,color,shadow);
  if(shape==='hammer'){
    polygon(c,ink,[[-14,-39],[14,-39],[14,-25],[-14,-25]]);
    c.fillStyle=metal;c.fillRect(-12,-37,24,10);
    for(const side of [-1,1]){
      c.fillStyle=shadow;c.fillRect(side*9-1.5,-37,3,10);
      c.fillStyle=accent;c.fillRect(side*10-1,-37,2,10);
    }
    line(c,ice,1.5,[[-12,-37],[12,-37]]);
    gem(c,0,-32,5,bronze,gold);
    glint(c,0,-32,3.5,shine);
  }else if(id==='keepers-bell'){
    // Fluted bronze bell, boxed collar and exposed clapper.
    gem(c,0,-40,3,color,accent);
    polygon(c,ink,[[-8,-24],[-11,-28],[-7,-33],[-5,-39],[5,-39],[7,-33],[11,-28],[8,-24]]);
    polygon(c,metal,[[-8,-27],[-5,-33],[-4,-37],[4,-37],[5,-33],[8,-27]]);
    line(c,bronze,2,[[-8,-27],[8,-27]]);
    line(c,accent,1.6,[[-8,-28],[8,-28]]);
    gem(c,0,-33,2.5,'#95523c',shine);
  }else{
    c.save();
    const flail=shape==='flail';
    if(flail){
      // Chain droop follows gravity as the handle swings.
      const x=16*Math.sin(angle+.45),y=16*Math.cos(angle+.45);
      for(let i=0;i<=4;i++)gem(c,i*x/4,-30+i*y/4+Math.sin(i*Math.PI/4)*2,1.8,color,ice);
      c.translate(x,-30+y);
    }else c.translate(0,-32);
    const count=flail?6:8,reach=flail?10:12;
    for(let i=0;i<count;i++){
      const a=i*Math.PI*2/count;
      c.save();c.rotate(a);
      polygon(c,ink,[[-4,-5],[0,-reach-2],[4,-5]]);
      polygon(c,accent,[[-2,-6],[0,-reach],[2,-6]]);
      c.restore();
    }
    gem(c,0,0,7,color,accent);
    gem(c,0,0,4,flail?'#738dce':'#ef7d37',shine);
    if(power>.25)glint(c,0,0,4,shine);
    c.restore();
  }
}
// Five variants per family. Each weapon has a different profile as well as
// its own metal finish. The same paths are used when packing the item atlas.
function forged(c,points,fill){
  line(c,ink,3,[...points,points[0]]);
  polygon(c,fill,points);
}
function warAxe(c,{id,color,accent,relic}){
  shaft(c,34,accent);
  const twin=id==='twin-crags'||relic;
  const high=id==='kings-ransom'?42:36;
  for(const s of twin?[1,-1]:[1]){
    c.save();c.scale(s,1);
    const w=twin?15:18;
    const foot=id==='rust-howler'?3:relic?7:12;
    forged(c,[[0,-30],[8,-31],[w-2,-high],[w+2,-26],[w,-15],[w-6,-foot],[9,-19],[0,-21]],gradient(c,5,-34,w,-12,color,shadow,color));
    polygon(c,gradient(c,0,-34,0,-12,shine,accent,color,shine),[[w-2,-high],[w+2,-26],[w,-15],[w-6,-foot],[w-3,-23]]);
    line(c,accent,1.4,[[3,-27],[8,-28],[w-6,-23]]);
    if(relic)gem(c,7,-25,2.8,'#ff5732',shine);
    c.restore();
  }
  if(!twin)for(const h of id==='kings-ransom'?[-30,-23]:[-26])
    forged(c,[[-2,h-3],[-11,h-2],[-4,h+3]],gradient(c,-10,h,-3,h,shine,color));
  if(relic||id==='kings-ransom')gem(c,0,-34,6,accent);
  gem(c,0,-25,5,color,accent);gem(c,0,-25,2.5,accent);
}
function iceRod(c,{id,color,accent,relic},power){
  shaft(c,30,color);
  const n=relic?6:id==='hoarfrost'?3:id==='aurora-prism'?5:id==='ice-spindle'?2:1;
  for(let i=0;i<n;i++){
    c.save();c.translate(0,-34);c.rotate(i*Math.PI*2/n+power*.4);
    const l=n===1?15:12;
    forged(c,[[0,-l],[5,-6],[3,1],[-4,1],[-5,-6]],gradient(c,-4,0,5,0,ice,color,accent));
    polygon(c,'#372b826b',[[0,-l],[0,1],[5,-6]]);
    line(c,ice,1.2,[[0,-l],[-5,-6],[-4,-2]]);
    c.restore();
  }
  for(const side of [-1,1]){
    const spur=[[0,-21],[side*8,-27],[side*(n<3?9:13),-36]];
    line(c,ink,4,spur);line(c,accent,2,spur);
    gem(c,side*10,-34,2,color);
  }
  gem(c,0,-33,6,color,ice);glint(c,0,-34,3+power*3,accent);
  line(c,color,1.2,[[0,-23],[0,0]]);
}
function arbalest(c,{id,color,accent,relic},power){
  const heavy=id==='rook'||relic,tip=heavy?21:18;
  const nock=-12+power*11;
  shaft(c,30,bronze);
  forged(c,[[-2,3],[-5,12],[1,13],[3,4],[4,-26],[-4,-26]],gradient(c,-5,0,5,0,shadow,color,bronze));
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    const elbow=heavy?14:10;
    line(c,ink,2,[[0,nock],[tip,-11]]);line(c,ice,.9,[[0,nock],[tip,-11]]);
    const arm=[[0,-24],[elbow,-21],[tip,-11]];
    line(c,ink,7,arm);line(c,gradient(c,0,-25,tip,-12,gold,color,accent),4,arm);
    if(id==='kestrel'||relic)for(let j=0;j<2;j++)forged(c,[[6+j*4,-22],[10+j*5,-31+j*3],[12+j*4,-19]],accent);
    if(heavy)line(c,color,2,[[3,-15],[10,-15],[17,-12]]);
    if(id==='bloodlock')forged(c,[[12,-18],[19,-22],[17,-11]],color);
    gem(c,tip,-11,2.7,accent);c.restore();
  }
  line(c,ink,4,[[0,nock],[0,nock-23]]);
  line(c,shine,1.8,[[0,nock],[0,nock-23]]);
  gem(c,0,nock-22,4,accent);
  gem(c,0,-9,3.5,color,accent);
}
function harvest(c,{id,color,accent,relic}){
  shaft(c,37,accent);
  for(const i of id==='soul-rake'?[0,1]:[0]){
    c.save();c.translate(0,i*9);c.scale(i?.7:1,i?.7:1);
    const tip=id==='widows-hook'?0:-11;
    forged(c,[[-6,-39],[7,-40],[19,-34],[25,-24],[26,tip],[20,-21],[12,-27],[0,-30],[-7,-30]],gradient(c,0,-40,10,-27,ice,color,shadow));
    line(c,accent,2,[[3,-31],[12,-28],[21,-22],[26,tip]]);
    line(c,ice,1,[[-3,-39],[8,-39],[16,-35]]);
    if(id==='grave-tithe'||relic)for(let j=0;j<3;j++)gem(c,10+j*4,-33+j*2,2,accent);
    c.restore();
  }
  if(relic||id==='widows-hook')forged(c,[[0,-37],[-11,-42],[-8,-35],[-11,-28],[0,-32]],color);
  gem(c,0,-33,6,accent);gem(c,0,-33,3,color);
  for(let i=0;i<3;i++)line(c,accent,1.6,[[-2,-20+i*5],[2,-18+i*5]]);
}
function natureRod(c,{id,color,accent,relic},power){
  shaft(c,32,accent);
  const n=id==='rosebrier'?7:id==='willow-wand'?3:id==='autumn-crook'?5:relic?8:4;
  for(let i=0;i<n;i++){
    c.save();c.translate(0,-32);c.rotate(i*Math.PI*2/n+power*.2);
    const l=i%2?11:15;
    forged(c,[[0,0],[-5,-7],[0,-l],[5,-10],[4,-4]],gradient(c,0,-l,0,0,accent,color,shadow));
    line(c,'#ffffff99',1,[[0,-2],[0,-l+3]]);
    c.restore();
  }
  for(const s of [-1,1]){
    const limb=[[0,-9],[3*s,-19],[11*s,-25],[13*s,-35]];
    line(c,ink,4,limb);line(c,'#a67547',2,limb);
    if(relic||id==='autumn-crook')gem(c,13*s,-35,3,accent);
    if(s===1||id==='willow-wand')forged(c,[[0,-10],[6*s,-17],[11*s,-16],[6*s,-10]],color);
  }
  gem(c,0,-32,relic?7:5,accent);gem(c,0,-32,3,color);glint(c,0,-32,2+3*power,shine);
}
// Distinct silhouettes for each illustrated material. Keep the ornament
// on the weapon's guard so it follows every authored grip and release pose.
function guardDetail(c,{arsenal,color,accent,shape},ranged,twin,gripX,power){
  const family=arsenal.x;
  c.save();
  c.translate(ranged?gripX-2:0,ranged?-8:twin?-3:shape==='greatsword'?-2:shape==='crossbow'?-14:-22);
  if(ranged)c.rotate(Math.PI/2);
  if(twin||ranged)c.scale(.72,.72);
  if(family===0||family===7){
    const n=family===0?8:10;
    for(let i=0;i<n;i++){
      c.rotate(2*Math.PI/n);
      if(family===0){c.fillStyle=color;c.fillRect(-1.3,-6,2.6,3);}
      else polygon(c,accent,[[-1.25,-3],[0,i%2?-6:-8],[1.25,-3]]);
    }
    gem(c,0,0,4,color,accent);
  }else{
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      if(family===1){
        forged(c,[[1,0],[4,-5],[10,-7],[7,-1],[3,1]],color);
        line(c,accent,1,[[2,0],[7,-4]]);
      }else if(family===2){
        line(c,color,4,[[1,1],[6,-1],[8,-5],[5,-6]]);
        line(c,accent,1.5,[[1,0],[5,-2],[7,-5],[5,-6]]);
      }else if(family===3){
        forged(c,[[0,1],[5,-6],[4,-2],[10,-5],[6,2]],color);
        line(c,accent,1.5,[[1,0],[4,0],[7,-2]]);
      }else if(family===4){
        for(let i=0;i<3;i++)forged(c,[[1,1],[12-2*i,-9+4*i],[8-2*i,-2+2*i],[2,2]],i===1?color:accent);
      }else if(family===5){
        glint(c,side===1?7:5,side===1?-4:-2,side===1?3:2,accent);
      }else{
        forged(c,[[0,-1],[7,-4],[5,5],[3,1]],'#e8d4b5');
        polygon(c,color,[[0,0],[6,-6],[5,-1]]);
      }
      c.restore();
    }
    gem(c,0,0,3.4,color,accent);
  }
  if(power>.35)glint(c,0,0,2+power*4,accent);
  c.restore();
}
function glove(c,x,y){
  // Fingers cross the handle between guard and pommel at the pose's grip.
  c.fillStyle=ink;c.fillRect(x-3.5,y-3,7,6);
  c.fillStyle='#975e41';c.fillRect(x-2.6,y-2.4,5.2,4.8);
  c.fillStyle='#f6cc91';c.fillRect(x-2.6,y-2.4,4.2,1.7);
  c.fillStyle='#d79968';c.fillRect(x-2.6,y,3.2,1.5);
}
// Instruments share a set's silhouette language with its armour. Each family
// carries a distinct ornamental profile, repeated on both sides of its mount.
const crests=[
  [[0,1],[2,-3],[5,-2],[3,1]],                                  // Wayfarer
  [[0,2],[1,-3],[5,-5],[6,-2],[4,2]],                          // Ironbound
  [[0,1],[1,-6],[3,-4],[6,-9],[6,-3],[4,1]],                  // Cinderpeak
  [[0,2],[0,-3],[9,-8],[6,-3],[9,-4],[5,1]],                  // Frostwing
  [[0,2],[1,-4],[4,-5],[7,-7],[6,-1],[4,1]],                  // Hart
  [[0,2],[2,-3],[8,-5],[6,-2],[4,-1],[6,5],[2,1]],           // Wolfjaw
  [[0,2],[4,-1],[6,-7],[8,-4],[7,0],[4,3]],                   // Moonwitch
  [[0,1],[1,-7],[4,-3],[8,-9],[7,-2],[9,-2],[5,1]],           // Sunspire
  [[0,2],[0,-3],[2,-3],[2,-6],[5,-6],[5,-3],[8,-3],[8,0]],   // Raven
  [[0,1],[0,-4],[9,-9],[6,-4],[9,-5],[6,-1],[4,2]],           // Tidescale
  [[0,2],[0,-7],[3,-4],[5,-8],[6,-2],[10,-4],[7,1],[4,2]],   // Lotus
  [[0,2],[5,-4],[6,-10],[9,-6],[9,-2],[7,2],[8,5],[4,2]],    // Wraith
  [[0,2],[0,-7],[3,-4],[9,-12],[8,-6],[12,-9],[8,-2],[10,-2],[6,2]], // Phoenix
];
function mount(c,w,x,y,size=1,a=0){
  const {color,accent,newArsenal:{x:k}}=w,blade=crests[k];
  c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
  const trim=gradient(c,0,-7,0,2,shine,gold,color,shadow);
  for(const side of [-1,1]){
    c.scale(side,1);forged(c,blade,trim);
    line(c,accent,1.25,[[1,0],blade[2]]);
    c.scale(side,1);
  }
  gem(c,0,0,k>=10?4.3:3.2,gold,shine);gem(c,0,0,k>=10?3:2.1,color,accent);
  c.restore();
}
function disc(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
}
function aura(c,x,y,r,color){
  const glow=c.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,color+'bd');glow.addColorStop(1,color+'00');
  c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r);
}
function burst(c,x,y,r,color){
  aura(c,x,y,1.2*r,color);
  polygon(c,color,[[x,y+1],[x-r*.73,y-r*.51],[x-2,y-r*.29],[x,y-r],[x+2,y-r*.32],[x+r*.61,y-r*.61]]);
  glint(c,x,y-1,r*.44,shine);
}
// +Y runs down the grip. With aim horizontal the muzzle rises above the hand.
function sidearm(c,w,power,action,phase,hand){
  const {color,accent,newArsenal:{x:k}}=w;
  if(action==='skill'){
    // On release the projectile takes over the hand prop.
    if(phase>.28)return;
    forged(c,[[-4,1],[-6,-3],[-5,-8],[-2,-10],[2,-10],[5,-7],[6,-3],[4,1]],gradient(c,-5,0,5,0,color,shadow,ink));
    for(const y of [-7,-4,-1])line(c,gold,1.15,[[-4,y],[4,y]]);
    line(c,shine,1.6,[[-5,-4],[-4,-11],[1,-11],[3,-9]]);
    disc(c,3,-12,2,gold);disc(c,3,-12,1.1,ink);glint(c,-4,-11,3,'#ff7332');return;
  }
  if(action==='ultimate'){
    forged(c,[[-4,3],[3,3],[3,8],[-4,9]],bronze);
    forged(c,[[-16,22],[-15,14],[-15,-32],[-3,-32],[-3,13],[-1,22]],gradient(c,-16,0,-1,0,ice,color,shadow,ink,bronze));
    for(const y of [20,14,4,-14,-24,-30])line(c,gradient(c,-15,0,-2,0,shine,gold,bronze),2.7,[[-15,y],[-3,y]]);
    for(let i=0;i<4;i++)line(c,accent,1.5,[[-12,10-5*i],[-7,8-5*i]]);
    forged(c,[[-16,-21],[-20,-21],[-20,-7],[-15,-7]],shadow);
    line(c,accent,1.8,[[-19,-21],[-16,-21]]);
    mount(c,w,-9,-16,1.12);
    if(phase<.28)forged(c,[[-14,-32],[-9,-41],[-4,-32]],gradient(c,-14,0,-4,0,shine,'#ff7532','#9d2358'));
    if(phase>=.28&&phase<=.45){
      burst(c,-9,-32,26,'#ff9a41');
      polygon(c,'#ffbc58',[[-14,22],[-4,22],[-9,34]]);
    }
    return;
  }
  const length=19+(k%4)*1.4+(k>=10?4:0), muzzle=-length;
  const metal=gradient(c,-10,0,-1,0,shine,accent,shadow,ink,color);
  // Hammer, trigger guard, flared grip and stepped double barrel.
  line(c,ink,3.8,[[-6,2],[-9,5],[-10,8]]);
  line(c,gold,1.6,[[-6,2],[-9,5],[-10,8]]);
  const loop=[[-3,-6],[3,-5],[4,-1],[2,3]];
  line(c,ink,3.8,loop);line(c,gold,1.25,loop);
  forged(c,[[-5,1],[-2,-1],[1,1],[6,6],[8,6],[8,10],[4,10],[1,7],[-5,5]],gradient(c,0,1,1,10,gold,'#9f4433','#412239'));
  line(c,gold,1.45,[[3,8],[7,6]]);
  forged(c,[[-10,4],[-10,muzzle+4],[-12,muzzle+3],[-12,muzzle],[-2,muzzle],[-2,-8],[0,-7],[0,-1],[-6,4]],metal);
  line(c,accent,1,[[-8,muzzle+1],[-8,-8]]);
  line(c,gold,2.1,[[-10,muzzle+1],[-2,muzzle+1]]);
  if(k%3===2)line(c,gold,1.4,[[-3,muzzle+4],[-3,-8]]);
  disc(c,-5,-4,5.3,ink);disc(c,-5,-4,4,metal);
  mount(c,w,-5,-3,.72,-.65);
  const flash=action==='attack'&&phase>=.38&&phase<=.5||action==='chargedRelease'&&phase>=.2&&phase<=.4||action==='dodge'&&phase>.1&&phase<.25;
  if(power>0){aura(c,-6,muzzle,6+11*power,accent);glint(c,-6,muzzle,2+3*power,shine);}
  if(flash&&(!hand||hand>0||action==='dodge'))burst(c,-6,muzzle,action==='chargedRelease'?21:13,'#ffb550');
}
function spellbook(c,w,power,t){
  const {color,accent,newArsenal:{x:k}}=w;
  const lift=Math.sin(t*3)*1.4-power*2,width=13+k%3;
  c.save();c.translate(0,lift);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    forged(c,[[0,3],[width+1,-1],[width+1,-19],[0,-16]],gradient(c,0,-18,width,0,accent,color,shadow));
    line(c,gold,1.4,[[width,-18],[width,-2],[0,2]]);
    forged(c,[[0,0],[6,-3],[width-1,-3],[width-1,-18],[7,-18],[0,-15]],gradient(c,0,0,width,0,'#634151','#d6a975',shine,'#ffd49a'));
    for(let i=0;i<4;i++)line(c,i===1?color:'#935044',1.15,[[3,-13+i*2.4],[width-(i===3?6:3),-14+i*2.4]]);
    c.restore();
  }
  line(c,'#bb4654',2,[[2,-10],[4,3],[6,5]]);
  mount(c,w,0,-2,.9);
  const y=-21-power*4;
  aura(c,0,y,10+power*5,color);
  for(const i of [-1,0,1]){
    const x=i*8;
    gem(c,x,y+2*Math.abs(i)+Math.sin(t*5+i),i?2.6:4.8,i===1?'#ff9955':i===-1?'#6befff':color,accent);
  }
  c.restore();
}
function runeBow(c,w,power){
  const {color,accent,newArsenal:{x:k}}=w;
  const h=24+(k%3)-2*power,n=-13*power,tip=-3*power;
  const string=[[tip,-h],[n,0],[tip,h]];
  line(c,ink,2.3,string);line(c,accent,1.1,string);
  for(const s of [-1,1]){
    c.save();c.scale(1,s);
    const bend=9-power*1.5;
    const arm=[[13,0],[13,-8],[bend,-15],[tip,-h+3],[tip,-h]];
    line(c,ink,6,arm);line(c,gradient(c,13,0,1,-h,bronze,accent,color,shine,gold),3.6,arm);
    line(c,shine,1,[[12,-8],[bend-1,-15],[tip,-h+3]]);
    forged(c,[[bend,-15],[14,-13],[16+k%4,-22],[12,-19],[11,-22]],gradient(c,10,-22,12,-13,ice,color,shadow));
    mount(c,w,13,-8,.76,1);
    gem(c,tip,-h,2,accent);c.restore();
  }
  line(c,ink,3,[[n,0],[n+31,0]]);line(c,accent,1.6,[[n,0],[n+31,0]]);
  forged(c,[[n+24,-4],[n+34,0],[n+24,4],[n+26,0]],color);
  line(c,ice,1.1,[[n+24,0],[n+33,0]]);
  if(power>0)aura(c,n+31,0,5+10*power,accent);
}
function spiritBlade(c,w,power,t){
  const {color,accent,newArsenal:{x:k}}=w,length=33+k%4;
  const b=3+k%3;
  forged(c,[[0,-length-4],[-b,-length+6],[-b+1,-11],[-b-2,-8],[0,0],[b+2,-8],[b-1,-11],[b,-length+6]],gradient(c,-b,0,b,0,color,ice,accent,shadow,color));
  polygon(c,gradient(c,0,0,0,-length,shadow,color,ice),[[0,-length-4],[b,-length+6],[b-1,-11],[0,-7]]);
  line(c,ice,1,[[0,-length],[0,-8]]);gem(c,0,-8,2.6,accent);
  for(const s of [-1,1]){
    const y=-14+Math.sin(t*4+s)*2-power*5,x=s*(b+5+power*4);
    forged(c,[[x,y-13],[x-2,y-4],[x,y+2],[x+2,y-4]],gradient(c,x-2,0,x+2,0,ice,accent,color));
    line(c,gold,1.5,[[x-2,y],[x+2,y]]);
  }
  hilt(c,gold);mount(c,w,0,-1,1.14);
}
function thunderFist(c,w,power,t,hand){
  const {color,accent,newArsenal:{x:k}}=w;
  c.scale(hand<0?-1:1,1);
  const metal=gradient(c,-7,0,7,0,shadow,color,accent,shadow);
  forged(c,[[-6,12],[-5,7],[-10,3],[-9,-3],[-6,-2],[-6,-7],[6,-7],[8,3],[5,8],[7,12]],metal);
  for(let i=0;i<4;i++){
    const x=-6+i*3.5,y=-7-(i===1||i===2?2:0)-k%2;
    forged(c,[[x,0],[x,y],[x+1.5,y-1],[x+3,y],[x+3,0]],gradient(c,0,y,0,0,shine,color,shadow,accent));
    line(c,gold,.95,[[x,y+3],[x+2,y+3]]);
  }
  line(c,gold,2,[[-6,11],[6,11]]);mount(c,w,0,5,.95);
  const z=Math.cos(t*18)*2;
  const bolt=[[-10,-3],[-6,-12],[z,-10],[2,-16-4*power],[1-z,-13],[9,-8],[11,-12]];
  line(c,color,2.4,bolt);line(c,ice,1,bolt);
}
function witchLute(c,w,power,t){
  const {color,accent,newArsenal:{x:k}}=w,b=9+k%3;
  forged(c,[[0,14],[-7,12],[-b,7],[-b+1,0],[-5,-5],[-6,-12],[0,-8],[7,-15],[6,-5],[b,1],[b,9],[5,13]],gradient(c,-b,3,b,7,accent,color,shadow,color,gold));
  line(c,gold,1.6,[[-b+1,1],[-b+2,6],[-6,10],[0,12],[6,10],[b-1,7]]);
  disc(c,0,2,5.2,gold);disc(c,0,2,4.2,ink);
  forged(c,[[-2.3,-2],[-2.3,-23],[-4,-30],[3,-33],[3,-24],[2,-2]],gradient(c,-3,0,3,0,gold,shadow,bronze));
  for(const y of [-25,-28,-31])line(c,gold,1.4,[[-4.5,y],[4.5,y+1]]);
  line(c,ink,3,[[-5,8],[5,8]]);
  for(const x of [-1.5,0,1.5])line(c,shine,.74,[[x,-27],[x+Math.sin(t*25+x)*power*2,1],[x,8]]);
  mount(c,w,0,-23,.84);
  if(power>0)glint(c,6,4,5*power,accent);
}
function toxicFlask(c,w,power,t){
  const {color,accent,newArsenal:{x:k}}=w,r=9+k%3;
  const bottle=[[-3,-12],[-3,-7],[-r,-2],[-r,5],[-r+4,10],[r-4,10],[r,5],[r,-2],[3,-7],[3,-12]];
  forged(c,bottle,gradient(c,-r,0,r,0,ice,color,shadow,color,ice));
  const tilt=Math.sin(t*6)*2;
  polygon(c,gradient(c,0,0,0,9,accent,color,shadow),[[-r+1,1+tilt],[0,0],[r-1,1-tilt],[r-1,5],[r-4,9],[-r+4,9],[-r+1,5]]);
  line(c,accent,1.3,[[-r+1,1+tilt],[0,0],[r-1,1-tilt]]);
  forged(c,[[-4,-17],[4,-17],[3,-13],[-3,-13]],gradient(c,-4,0,4,0,shine,bronze,shadow));
  line(c,gold,2.6,[[-5,-12],[5,-12]]);
  line(c,ice,1.7,[[-r+2,3],[-r+2,-1],[-r+4,-3]]);
  mount(c,w,0,-7,.82);
  for(let i=0;i<3;i++){
    const f=(i/3+t*.87)%1;
    disc(c,-3+i*3,7-6*f,1.2-.65*f,ice);
    disc(c,Math.sin(t*4+i*2)*4,-20-f*(6+power*7),2-f,accent);
  }
}
function hourStaff(c,w,power,t){
  const {color,accent,newArsenal:{x:k}}=w,n=8+k%3;
  shaft(c,29,color);mount(c,w,0,-18,1.12);
  c.save();c.translate(0,-30);
  for(let i=0;i<n;i++){
    c.rotate(Math.PI*2/n);
    forged(c,[[-3,-8],[-1.7,-12-k%2],[1.7,-12],[3,-8]],i%2===0?gold:color);
  }
  disc(c,0,0,10.6,ink);disc(c,0,0,9.5,gradient(c,-8,-8,8,8,gold,shine,bronze,gold));disc(c,0,0,8.2,gradient(c,0,-8,0,8,color,ink,shadow));
  for(let i=0;i<12;i++){
    c.rotate(Math.PI/6);line(c,i%3?accent:shine,i%3?.9:1.6,[[0,-7.2],[0,i%3?-6.7:-5.2]]);
  }
  const a=t*(1+4*power);
  line(c,shine,1.4,[[5*Math.cos(a-2),5*Math.sin(a-2)],[0,0],[6*Math.cos(a-1),6*Math.sin(a-1)]]);
  gem(c,0,0,1.4,accent);
  c.restore();
}
function seaFork(c,w,power){
  const {color,accent,newArsenal:{x:k}}=w;
  shaft(c,25,color);
  const b=8+k%3,tip=-40-power*2;
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    const arm=[[0,-19],[b,-24],[b,-32]];
    line(c,ink,5.5,arm);line(c,gradient(c,0,-19,b,-32,bronze,accent,color),3.4,arm);
    forged(c,[[b,-29],[b-3,-32],[b+2,tip+5],[b+4,-30],[b+2,-31]],gradient(c,b-2,0,b+4,0,ice,color,accent));
    c.restore();
  }
  forged(c,[[0,tip-4],[-4,-31],[-2,-32],[-2,-20],[2,-20],[2,-32],[4,-31]],gradient(c,-3,0,3,0,ice,color,shadow));
  line(c,accent,1.2,[[0,tip-1],[0,-23]]);
  mount(c,w,0,-18,.92);
}
function doll(c,w,power,t){
  const {color,accent,newArsenal:{x:k}}=w;
  // The crossbar and strings float above the doll. Its wrists tug separately.
  const tilt=Math.sin(t*4)*2,dy=-26-power*4;
  for(const s of [-1,1]){
    const y=-1+s*tilt-power*6;
    const wrist=[11*s,y],top=[13*s,dy+s*tilt];
    line(c,ink,2.8,[wrist,top,[s*5,-12]]);line(c,accent,.95,[wrist,top,[s*5,-12]]);
    line(c,ink,5,[[3*s,0],[7*s,2],wrist]);line(c,color,3,[[3*s,0],[7*s,2],wrist]);gem(c,...wrist,1.7,gold);
    line(c,ink,5,[[s*2,6],[s*4,11]]);line(c,bronze,3,[[s*2,6],[s*4,11]]);
  }
  const bar=[[-14,dy-tilt],[14,dy+tilt]];
  line(c,ink,5.2,bar);line(c,gold,3,bar);mount(c,w,0,dy,.88);
  forged(c,[[-4,-1],[4,-1],[7,7],[0,5],[-7,7]],gradient(c,-5,0,5,0,color,accent,shadow));
  forged(c,[[-7,-12],[-5,-16],[4,-16],[7,-12],[6,-5],[0,-2],[-6,-5]],gradient(c,-6,0,6,0,shine,'#e0b27d','#774840'));
  forged(c,[[-7,-8],[-9,-16],[-4,-21+k%3],[4,-18],[8,-16],[8,-9],[4,-13],[0,-10],[1,-14],[-5,-13]],gradient(c,0,-19,0,-9,accent,color,shadow));
  for(const s of [-1,1]){
    disc(c,s*3.3,-8.5,2.1,ink);disc(c,s*3.3,-8.5,1,accent);
    line(c,ink,.9,[[s*2,-6],[s*1,-4]]);
  }
  gem(c,0,0,2.7,color);
}
const instruments={
  pistol:sidearm,grimoire:spellbook,runebow:runeBow,astralsword:spiritBlade,
  stormfist:thunderFist,lute:witchLute,flask:toxicFlask,clockstaff:hourStaff,
  trident:seaFork,marionette:doll,
};
function drawInstrument(c,w,{x,y,angle,scale,charge,rarity,hand,held,action,phase,time}){
  const {shape,accent}=w;
  if(hand<0&&shape!=='stormfist'&&(shape!=='pistol'||action==='skill'||action==='ultimate'))return;
  const firing=action==='attack'||action==='chargedRelease'||action==='skill'||action==='ultimate';
  const power=Math.max(0,Math.min(1,charge)),bloom=Math.max(power,firing?Math.sin(Math.PI*phase):0);
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
  if(shape==='pistol'){
    sidearm(c,w,power,action,phase,hand);
  }else{
    const reach=shape==='runebow'?0:shape==='stormfist'?6:shape==='flask'?1:shape==='marionette'?10:shape==='lute'?8:shape==='grimoire'?20:28;
    if(bloom>0)aura(c,shape==='runebow'?13:0,-reach,10+12*bloom,accent);
    instruments[shape](c,w,power,time,hand);
    if(rarity===4||power>.9)glint(c,shape==='runebow'?14:-3,-reach-3,3.4,shine);
  }
  if(shape!=='pistol'||(action!=='skill'&&action!=='ultimate'))inlay(c,w,time,power,rarity);
  if(held&&shape!=='stormfist'&&(shape!=='pistol'||action!=='skill'||phase<=.28)){
    if(shape==='runebow')glove(c,13,0);
    else glove(c,0,5);
  }
  c.restore();
}
// Rigid weapon poses cost a single transformed blit. Everything that bends,
 // flashes, recoils or has an animated insert follows its original timeline.
const rigidFrames=new Map();
const flexible=new Set(['flail','grimoire','marionette','clockstaff','stormfist','astralsword','flask','pistol']);
export function drawWeaponShape(c,weapon,pose={}){
  if(!weapon||!pose.held||pose.charge>0||pose.rarity>=3||flexible.has(weapon.shape)
      ||weapon.newArsenal&&pose.action!=='idle'&&pose.action!=='walk'
      ||typeof document==='undefined'||typeof c.drawImage!=='function')
    return paintArms(c,weapon,pose);
  const left=pose.hand===-1;
  if(left&&weapon.shape!=='daggers'&&weapon.shape!=='sickles')return;
  const key=left?'L'+weapon.id:weapon.id;
  let surface=rigidFrames.get(key);
  if(!surface){
    surface=document.createElement('canvas');surface.width=144;surface.height=192;
    const brush=surface.getContext('2d');
    if(!brush)return paintArms(c,weapon,pose);
    brush.translate(72,122);brush.scale(2,2);
    paintArms(brush,weapon,{held:true,hand:pose.hand??0,action:'idle'});
    if(rigidFrames.size>=48)rigidFrames.delete(rigidFrames.keys().next().value);
    rigidFrames.set(key,surface);
  }
  c.save();c.translate(pose.x??0,pose.y??0);c.rotate(pose.angle??0);
  const d=pose.scale??1;c.scale(d,d);c.imageSmoothingEnabled=true;
  c.drawImage(surface,-36,-61,72,96);c.restore();
}
function paintArms(c,weapon,{x=0,y=0,angle=0,scale=1,charge=0,rarity=-1,hand=0,held=false,action='idle',phase=0,time=0}={}){
  if(!weapon)return;
  if(weapon.newArsenal)return drawInstrument(c,weapon,{x,y,angle,scale,charge,rarity,hand,held,action,phase,time});
  const {shape,accent}=weapon;
  const twin=shape==='daggers'||shape==='sickles';
  if(hand===-1&&!twin)return;
  if(twin&&!hand){
    // Both blades are shown together only for a dropped pair.
    for(const side of [-1,1]){
      drawWeaponShape(c,weapon,{x:x+side*scale*6,y:y-side*scale*2,angle:angle+side*.18,scale,charge,rarity,hand:side});
    }
    return;
  }
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
  const ranged=['longbow','recurvedBow','thornbow'].includes(shape);
  const power=Math.min(1,Math.max(0,charge));
  if(power>0&&!ranged){
    const y=shape==='axe'?-24:twin?-14:-31,r=8+power*13;
    const glow=c.createRadialGradient(0,y,0,0,y,r);
    glow.addColorStop(0,accent+'ae');glow.addColorStop(1,accent+'00');
    c.fillStyle=glow;c.fillRect(-r,y-r,2*r,2*r);
  }
  let gripX=0,gripY=5;
  if(ranged){gripX=bow(c,weapon,power);gripY=0;}
  else if(shape==='copperaxe')warAxe(c,weapon);
  else if(shape==='crossbow')arbalest(c,weapon,power);
  else if(shape==='froststaff')iceRod(c,weapon,power);
  else if(shape==='bonescythe')harvest(c,weapon);
  else if(shape==='greenstaff')natureRod(c,weapon,power);
  else if(shape==='axe')axe(c,weapon);
  else if(shape==='sickles')sickle(c,weapon,hand);
  else if(['sword','greatsword','rapier','daggers'].includes(shape))edge(c,weapon,hand);
  else if(['staff','orbStaff','crystalStaff'].includes(shape))staff(c,weapon,power);
  else holyWeapon(c,weapon,angle,power);
  if(weapon.arsenal)guardDetail(c,weapon,ranged,twin,gripX,power);
  inlay(c,weapon,time,power,rarity);
  if(held)glove(c,gripX,gripY);
  if(rarity>=3)gem(c,gripX,gripY+5,2,rarity===4?gold:'#ba86f5',shine);
  if(rarity===4||power>.92&&!ranged)glint(c,ranged?gripX-1:0,ranged?-10:twin?-12:-23,3.8,shine);
  c.restore();
}
