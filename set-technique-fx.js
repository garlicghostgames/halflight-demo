import {densityFor,reducedEffects} from './particle-light.js?build=portfolio-demo-shoreline-127';
import {WEAPONS} from './weapons.js?build=portfolio-demo-shoreline-127';
import {CLASSES} from './world.js?build=portfolio-demo-shoreline-127';

// Events carry source and target in world coordinates. Project every frame so
// the shapes stay on the battlefield if the camera moves during an attack.
const {sin,cos,PI,round}=Math,TAU=PI*2,TILE=17*Math.SQRT2,Q=9/17;
const clip=t=>Math.max(0,Math.min(1,t));
const rise=t=>1-(1-clip(t))**3;
const point=(x,y)=>({x,y});
const polar=(p,a,r,h=0)=>point(p.x+cos(a)*r,p.y+sin(a)*r*Q-h);
const between=(a,b,t,h=0)=>point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t-h);
const light='#fff9da',ink='#160f2e';
const colors={
  wayfarer:'#ffd88a',ironbound:'#91bfff',cinderpeak:'#ff6a32',frostwing:'#85ebff',
  hart:'#66dd70',wolfjaw:'#ff385c',moonwitch:'#c282ff',sunspire:'#ffe876',
  raven:'#b09add',tidescale:'#44eafa',lotus:'#ff88c4',wraith:'#a77bff',phoenix:'#ff8228'
};

// Seven pixel rows encoded from left to right, high bit first. These tiny
// weapon runes mark the owner of a set proc even in a party of six.
const runes={
  warden:[8,28,28,28,62,8,28],ranger:[16,8,4,127,4,8,16],
  hexer:[28,42,28,8,12,8,8],shade:[65,99,54,28,42,8,20],
  keeper:[28,62,42,28,8,8,28],berserker:[8,107,127,107,8,8,8],
  frostweaver:[8,42,28,127,28,42,8],arbalist:[8,28,42,73,62,8,28],
  reaper:[60,98,9,8,8,8,8],druid:[3,15,26,54,60,24,32],
  gunslinger:[8,127,126,40,56,32,96],prism:[65,119,93,73,119,8,0],
  spellbow:[18,9,20,127,20,9,18],astral:[8,28,93,28,62,8,42],
  tempest:[27,127,127,62,28,62,28],bard:[6,4,12,60,54,60,24],
  alchemist:[28,8,20,34,126,110,62],chronist:[28,42,73,77,65,34,28],
  tideborn:[8,73,73,127,8,8,8],puppet:[127,42,28,42,28,20,34]
};
const shields=[127,93,93,119,93,62,28,8];
const phoenix=[1025,1539,1815,910,508,248,112,32];
// The crest, wings and monster silhouettes are tiny integer-pixel sprites.
// Their size stays independent of the world radius.
function stamp(c,o,rows,w,s,color,alpha){
  const left=round(o.x-w*s/2),top=round(o.y-rows.length*s/2);
  c.fillStyle=color;c.globalAlpha=alpha;
  for(let y=0;y<rows.length;y++){
    for(let x=0;x<w;x++)if(rows[y]&(1<<(w-x-1)))c.fillRect(left+x*s,top+y*s,s,s);
  }
}
export function drawSetTechnique(c,f,p,age,screen,density=1){
  const duration=f.duration??.78;
  if(age<0||age>=duration||!Object.hasOwn(colors,f.set))return;
  const t=clip(age/duration),fade=clip((1-t)*3.8),detail=densityFor(density),calm=reducedEffects();
  const color=f.color??colors[f.set],item=WEAPONS[f.weaponId],id=f.classId??item?.classId;
  const accent=f.accent??item?.accent??light,hero=CLASSES[id]?.color??accent;
  const q=screen(f.tx??f.x,f.ty??f.y),a=(f.direction??0)+PI/4,r=(f.r??2)*TILE;
  const distance=Math.hypot(q.x-p.x,(q.y-p.y)/Q),reach=(f.range??distance/TILE)*TILE;
  const targets=f.targets??[],tip=h=>point(q.x,q.y-h);
  const impact=tip(13),turn=calm?0:t;
  c.save();c.lineCap='butt';c.lineJoin='bevel';c.globalCompositeOperation='source-over';
  function path(pts,col,alpha=1,width=0){
    if(alpha<=0)return;
    c.fillStyle=c.strokeStyle=col;c.globalAlpha=clip(alpha)*fade;
    c.beginPath();c.moveTo(round(pts[0].x),round(pts[0].y));
    for(let i=1;i<pts.length;i++)c.lineTo(round(pts[i].x),round(pts[i].y));
    if(width){c.lineWidth=width;c.stroke()}else c.fill();
  }
  function shine(o,s,col=color,alpha=1){
    const x=round(o.x),y=round(o.y),k=Math.max(1,round(s));
    c.globalAlpha=clip(alpha)*fade;c.fillStyle=col;
    c.fillRect(x-k,y,k*2+1,1);c.fillRect(x,y-k,1,k*2+1);
    c.fillStyle=light;c.fillRect(x-1,y-1,3,3);
  }
  function nimbus(o,rad,col=color,alpha=.24){
    if(rad<=0||detail<.4)return;
    const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,rad);
    g.addColorStop(0,col);g.addColorStop(1,'transparent');
    c.globalAlpha=alpha*fade;c.fillStyle=g;c.fillRect(o.x-rad,o.y-rad,2*rad,2*rad);
  }
  function arc(o,rad,start,end,col,alpha,width){
    const n=Math.max(6,Math.ceil((end-start)*7)),pts=[];
    for(let i=0;i<=n;i++)pts.push(polar(o,start+(end-start)*i/n,rad));
    path(pts,col,alpha,width);
  }
  function rim(o,rad,alpha=1,col=color){
    arc(o,rad,0,TAU,col,alpha*.34,4);
    arc(o,rad,0,TAU,light,alpha*.82,1);
  }
  function gem(u,v,w,col=color,alpha=1){
    const h=Math.atan2(v.y-u.y,v.x-u.x),m=between(u,v,.43);
    const l=point(m.x-sin(h)*w,m.y+cos(h)*w),b=point(m.x+sin(h)*w,m.y-cos(h)*w);
    path([u,l,v,b],col,alpha);
    path([u,l,v],light,alpha*.75);
    path([u,b,v],ink,alpha*.16);
  }
  function streak(u,v,width,col=color,alpha=1){
    path([u,v],col,alpha*.4,width);path([u,v],light,alpha,Math.max(1,width*.21));
  }
  // Use stable particle indices when the renderer lowers its density.
  function sparks(o,R,h,count,phase=t){
    if(detail<.35||phase<=0||phase>=1)return;
    for(let i=0;i<count*detail;i++){
      const b=i*2.39996,life=clip(phase*1.28-(i%7)*.043),u=rise(life);
      const s=polar(o,b+life*.35,R*(.37+.09*(i%8))*u,h*(.35+i%5*.17)*sin(PI*life));
      const col=i%3===0?accent:i%3===1?hero:color;
      if(i%4===0)shine(s,2+i%3,col,sin(PI*life));
      else{c.fillStyle=col;c.globalAlpha=fade*sin(PI*life);c.fillRect(round(s.x),round(s.y),2,2);}
    }
  }
  function roots(o,h){
    for(const side of [-1,1]){
      const pts=[point(o.x-side*5,o.y),point(o.x+side*8,o.y-h*.36),
        point(o.x+side*7,o.y-h*.68),point(o.x+side*16,o.y-h)];
      path(pts,'#2c201a',1,6);path(pts,'#90623a',1,4);path(pts,color,.95,1);
      for(let j=1;j<3;j++)gem(pts[j],point(pts[j].x+side*10,pts[j].y-8),3,color);
    }
  }
  nimbus(impact,31,color,.33);
  switch(f.set){
    case 'wayfarer':{
      const start=polar(p,a,8,16),end=polar(p,a,reach,16);
      const bolt=between(start,end,rise(t*1.8));
      streak(start,end,11,color,.7*(1-t));
      streak(between(start,bolt,turn*.9),bolt,6);
      for(let i=0;i<8;i++){
        const b=i*PI/4+(1-rise(turn*2))*PI/2,L=i%2===0?20:11;
        gem(bolt,point(bolt.x+cos(b)*L,bolt.y+sin(b)*L),3,i%2?accent:color);
      }
      shine(bolt,6);sparks(bolt,25,16,12);break;
    }
    case 'ironbound':{
      const radius=r*(.42+.58*rise(t*3));
      rim(q,radius);rim(q,radius*.83,.6,accent);
      for(let i=0;i<6;i++){
        const s=polar(q,i*TAU/6+turn*.62,radius,17*sin(PI*t));
        path([point(s.x-9,s.y-9),point(s.x+9,s.y-9),point(s.x+7,s.y+3),point(s.x,s.y+10),point(s.x-7,s.y+3)],'#1b3050',.92);
        stamp(c,s,shields,7,2,color,.82*fade);shine(s,4,accent);
      }
      sparks(q,r,25,18);break;
    }
    case 'cinderpeak':{
      for(let i=0;i<4;i++){
        const heading=a+i*PI/2,L=r*rise(t*3);
        const end=polar(q,heading,L),pts=[q];
        for(let j=1;j<=8;j++)pts.push(polar(q,heading+(j%2?1:-1)*.18/j,L*j/8));
        path(pts,'#541d36',.83,10);path(pts,color,.93,5);path(pts,'#ffe177',1,2);
        for(let k=1;k<=4;k++){
          const v=polar(q,heading,L*k/4),h=(18+k*4)*sin(PI*clip(t*1.3-k*.069));
          gem(v,point(v.x+5,v.y-h),6,'#ff5124');
          gem(v,point(v.x-2,v.y-h*.6),3,'#ffd550');
        }
        shine(end,4);
      }
      sparks(q,r,43,28);break;
    }
    case 'frostwing':{
      const L=reach*rise(t*3);
      arc(p,L,a-.84,a+.84,color,.45,3);
      for(const s of [-1,1])for(let i=0;i<8;i++){
        const b=a+s*(.08+i*.108),tip=polar(p,b,L*(1-i*.026),14+sin(i*.5)*12);
        const base=polar(p,a+s*i*.05,L*.14,10);
        gem(base,tip,Math.min(11,3+L*.029),i%2?color:'#488bde',.55);
        if(i%2===1)shine(tip,3,accent);
      }
      sparks(q,44,33,20);break;
    }
    case 'hart':{
      rim(q,r*rise(t*3),.6);
      roots(q,43*rise(t*3));
      for(let i=0;i<5;i++)roots(polar(q,i*TAU/5,r*.84),23*rise(t*2.6));
      sparks(q,r,31,18);break;
    }
    case 'wolfjaw':{
      const bite=sin(PI*clip(t*1.7)),gap=24*(1-bite)+2,span=r*.65;
      for(const s of [-1,1]){
        const edge=[];
        for(let i=-4;i<=4;i++){
          const x=q.x+i*span/4,y=impact.y+s*(gap+8+i*i*.55);
          const fang=point(x,y);
          edge.push(fang);gem(fang,point(x-i*2,y-s*(Math.abs(i)===3?27:15)),6,color);
        }
        path(edge,'#500d2f',.9,7);path(edge,color,.95,3);
        gem(point(q.x+s*6,impact.y-gap-14),point(q.x+s*24,impact.y-gap-22),4,'#ff164a');
      }
      sparks(q,span,23,20);break;
    }
    case 'moonwitch':{
      for(let i=0;i<2;i++){
        const u=clip((age-i*.36)/.4);if(u<=0||u>=1)continue;
        const d=i===0?1:-1,angle=a+d*(rise(u)*2.64-1.32);
        const L=Math.max(7,distance+(i===0?-1:1)*r*.26);
        const origin=polar(p,a,0,12);
        const outer=[],inner=[],core=[];
        for(let j=0;j<=24;j++){
          const b=angle-d*j*.069;
          if(Math.abs(b-a)>1.32)break;
          const w=1+6*(1-j/24);
          outer.push(polar(origin,b,L+w));inner.push(polar(origin,b,L-w));
          core.push(polar(origin,b,L+w*.5));
        }
        if(core.length>1){
          path(outer.concat(inner.reverse()),color,.78);
          path(outer,accent,.74,1);path(core,light,.9,2);
        }
        const v=polar(origin,angle,L);shine(v,9);nimbus(v,24);
      }
      sparks(q,33,41,16);break;
    }
    case 'sunspire':{
      const sun=tip(55+8*sin(turn*PI));
      streak(polar(p,a,3,17),sun,9,accent,.73);
      streak(impact,sun,19);rim(q,r*rise(t*3),.76);
      nimbus(sun,46,color,.7);
      for(let i=0;i<12;i++){
        const b=i*PI/6+turn*.7,L=i%2?18:30;
        gem(sun,point(sun.x+cos(b)*L,sun.y+sin(b)*L),4,color);
      }
      shine(sun,7);
      for(let i=0;i<4;i++){
        const z=polar(p,i*PI/2+turn,17,9+22*t);shine(z,4,'#6df5b2');
      }
      sparks(q,r,48,24);break;
    }
    case 'raven':{
      let last=polar(p,a,7,23);
      const chain=targets.length?targets:[{x:f.tx??f.x,y:f.ty??f.y}];
      for(let i=0;i<chain.length;i++){
        const target=chain[i],u=clip((age-(target.delay??i*.08))/.34);
        if(u===0)break;
        const end=polar(screen(target.x,target.y),0,0,15);
        if(u<1){
          const line=[last];
          for(let j=1;j<=8;j++){
            const v=between(last,end,j/9);
            v.x+=6*sin(turn*21+j*14);v.y+=8*sin(j*11+turn*13);line.push(v);
          }
          line.push(end);path(line,color,.74*(1-u),6);path(line,light,1-u,1.6);
          const bird=between(last,end,rise(u),10*sin(u*PI));
          for(const s of [-1,1]){
            const wing=point(bird.x+s*15,bird.y-8-8*cos(turn*26));
            gem(bird,wing,5,'#221735');gem(bird,point(wing.x,wing.y+6),3,'#463d74');
          }
          shine(bird,2,hero);
        }
        last=end;
      }
      sparks(q,37,22,14);break;
    }
    case 'tidescale':{
      const u=age<.36?clip(age/.36):1-clip((age-.36)/.19);
      const crest=polar(p,a,reach*u);
      for(let i=0;i<5;i++){
        const o=between(age<.36?p:polar(p,a,reach),crest,1-i*.052);
        const line=[];
        for(let j=-7;j<=7;j++){
          const edge=polar(o,a+PI/2,r*j/7,9+8*cos(turn*11+j*.7)+4*(1-i/5));
          line.push(polar(edge,a,-j*j*.38*(age<.36?1:-1)));
        }
        path(line,color,.35,8-i);path(line,i?'#7edfff':light,1-i*.17,2);
      }
      sparks(crest,r,34,25);break;
    }
    case 'lotus':{
      const bloom=rise((age-.29)/.28),fold=1-rise(age/.41);
      rim(q,r*(.5+fold*.5),.72);
      for(let i=0;i<12;i++){
        const b=i*PI/6+turn*2.1,stem=polar(q,b,r*fold*.7,9);
        const petal=polar(stem,b-.31,15+bloom*(i%2?35:20),12+i%2*8);
        gem(stem,petal,7+bloom*5,i%2?color:'#ae4aad',.84);
      }
      shine(impact,6+bloom*7,'#ffd970');sparks(q,r,30,26);break;
    }
    case 'wraith':{
      for(let i=0;i<4;i++){
        const u=clip((age-i*.14)/.34);if(u===0||u===1)continue;
        const b=i*2.4+.4,base=polar(impact,b,65,19),needle=between(base,impact,rise(u*2));
        const tail=polar(needle,b,34,10);
        streak(base,needle,7,color,1-u);
        gem(tail,needle,3,accent,1-u*.7);shine(needle,5,color,1-u);
      }
      sparks(q,r+15,28,18);break;
    }
    case 'phoenix':{
      for(let i=0;i<2;i++){
        const u=clip((age-i*.5)/(i?.28:.56));if(u<=0||u>=1)continue;
        const L=(i?r:2.2*TILE)*rise(u*1.4);
        rim(q,L,1-u*.5,i?light:color);
        for(let j=0;j<14;j++){
          const z=polar(q,j*TAU/14,L);
          gem(z,point(z.x+6,z.y-(25+j%3*7)*sin(PI*u)),5,j%2?'#ff4924':'#ffbb34',1-u*.55);
        }
      }
      const bird=tip(16+55*turn),flap=sin(turn*PI*3);
      for(const s of [-1,1])for(let k=0;k<6;k++){
        const z=point(bird.x+s*(49-k*4),bird.y-18+flap*12+k*7);
        gem(bird,z,6,k%2?'#ff571c':'#ffaf2a');
      }
      stamp(c,bird,phoenix,11,2,'#ffe164',fade);
      shine(bird,5);sparks(q,r,58,37);break;
    }
  }
  // Class properties use the weapon's highlight. Extra bullets and arrows
  // have their own projectile events, so they only get a muzzle flash here.
  const caster=polar(p,a,12,20);
  switch(id){
    case 'warden':rim(p,24,.8,accent);stamp(c,caster,shields,7,2,hero,fade*.8);break;
    case 'ranger':case 'arbalist':case 'gunslinger':case 'spellbow':
      if(t<.42)shine(caster,6+sin(PI*t*2)*4,accent);break;
    case 'hexer':case 'prism':
      for(let j=-1;j<=1;j++)gem(tip(1),point(q.x+j*10,q.y-23-8*sin(16*turn+j)),4,id==='prism'&&age<.34?'#70eaff':'#ff7924');
      break;
    case 'shade':case 'berserker':
      for(const s of [-1,1])gem(point(q.x-s*13,q.y),point(q.x+s*16,q.y-29),3,hero,1-t);
      break;
    case 'keeper':case 'bard':case 'reaper':
      for(let i=0;i<3;i++)shine(between(impact,caster,clip(t*1.5-i*.22),i*5),3,id==='reaper'?hero:'#71ffaf');
      break;
    case 'frostweaver':
      for(let i=0;i<6;i++)gem(impact,polar(impact,i*PI/3,23),3,'#b8f5ff');break;
    case 'druid':roots(q,22*rise(t*4));break;
    case 'astral':{
      const h=8+88*(1-rise((age-.36)/.24));
      if(age>.32){
        gem(tip(h+30),tip(h),5,accent);
        streak(point(q.x-9,q.y-h-29),point(q.x+9,q.y-h-29),4,hero);
        sparks(q,25,16,14,(age-.6)/.18);
      }break;
    }
    case 'tempest':rim(p,2.8*TILE*rise(t*3),1-t,hero);break;
    case 'alchemist':sparks(q,21,33,13);break;
    case 'chronist':{
      const o=point(p.x,p.y-25);
      streak(o,point(o.x+cos(-turn*TAU)*14,o.y+sin(-turn*TAU)*14),4,accent);
      break;
    }
    case 'tideborn':rim(q,29*(1-t),.75,hero);break;
    case 'puppet':
      for(const s of [-1,1])streak(point(q.x+s*21,q.y-45),impact,3,hero,.85);
      break;
  }
  if(detail>.4){
    for(const target of targets){
      const dt=age-(target.delay??0);if(dt<0||dt>.25)continue;
      const v=polar(screen(target.x,target.y),0,0,13);
      shine(v,4+sin(dt*12)*4,accent,1-dt*4);
    }
    const mark=runes[id];
    if(mark){
      const o=point(p.x,p.y-56-(calm?0:12*t));
      nimbus(o,18,hero,.38);
      stamp(c,point(o.x+1,o.y+1),mark,7,2,ink,fade);
      stamp(c,o,mark,7,2,accent,fade);
    }
  }
  c.restore();
}
