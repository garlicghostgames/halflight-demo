// Secondary choreography follows recorded combat time, never frame count.
// World circles use the 34 x 18 tile projection. Upright objects use a local
// vertical axis, keeping airborne elements clear of ground danger markers.
import {contactTime} from './hero-frames.js?build=portfolio-demo-inventory-128';
import {reducedEffects} from './particle-light.js?build=portfolio-demo-inventory-128';

const {sin,cos,PI,round}=Math,TAU=2*PI,S=9/17,TILE=17*Math.SQRT2;
const cold=['#2075e6','#63deff','#eeffff'],fire=['#f43a1e','#ff943a','#fff4a6'];
const jade=['#00a97d','#49ffd0','#fff9bc'];
const ink='#0b112e';

export function ultimateEffects({clip,pop,hash,path,glint,light,sparks,fluidNoise}){
  const arc=(c,x,y,r,s,start,end,col,w,alpha)=>{
    if(alpha<=.01||r<.1)return;
    c.beginPath();c.ellipse(x,y,r,r*s,0,start,end);c.lineWidth=w;
    c.strokeStyle=col;c.globalAlpha=clip(alpha);c.stroke();
  };
  function facet(c,points,pal,alpha){
    c.globalCompositeOperation='source-over';path(c,ink,alpha,points);
    c.globalCompositeOperation='lighter';path(c,pal[0],alpha*.48,points);
    path(c,pal[1],alpha,[...points,points[0],points[1]],1.25);
  }
  function star(c,x,y,r,pal,fade,angle=0){
    if(fade<=0||r<.8)return;
    const a=cos(angle)*r,b=sin(angle)*r;
    path(c,pal[1],fade,[x-a,y-b,x+.15*b,y-.15*a,x+a,y+b,x-.15*b,y+.15*a]);
    path(c,pal[2],fade,[x-b,y+a,x-.17*a,y-.17*b,x+b,y-a,x+.17*a,y+.17*b]);
    glint(c,x,y,1,pal[2],fade);
  }
  function sword(c,x,y,h,w,tilt,pal,fade){
    if(fade<.02)return;
    c.save();c.translate(x,y);c.rotate(tilt);
    facet(c,[0,0,-w,-h*.24,-w,-h*.74,0,-h*.84,w,-h*.74,w,-h*.24],pal,fade);
    path(c,pal[1],.73*fade,[0,-1,w,-h*.24,w,-h*.74,0,-h*.64]);
    path(c,pal[2],fade,[0,-h*.12,0,-h],1.5);
    path(c,pal[1],fade,[-2.9*w,-h*.81,-2*w,-h*.69,0,-h*.63,2*w,-h*.69,2.9*w,-h*.81,0,-h*.72]);
    star(c,0,-h*.7,w*1.5,pal,fade,.785);glint(c,0,-h,2,pal[2],fade);
    c.restore();
  }
  // Staggered flecks stretch along their tangent, brighten at the turn,
  // then disperse. Lower budgets take a prefix of the same trajectories.
  function orbit(c,x,y,r,t,pal,seed,n,spin,lift,alpha){
    if(alpha<.02)return;
    for(let i=0;i<n;i++){
      const v=hash(i*37+seed),u=t*1.65-v*.58;
      if(u<=0||u>=1)continue;
      const a=i*2.39996+seed*.37+spin*u;
      const h=lift*(.38+.62*hash(i+seed*17)),d=r*(.72+.26*v)*pop(3*u);
      const px=round(x+cos(a)*d),py=round(y+sin(a)*S*d-h*u);
      const fade=alpha*sin(PI*u);
      c.fillStyle=pal[i%3];c.globalAlpha=.83*fade;
      c.fillRect(px,py,i%4===0?2:1,i%3===0?3:1);
      if(i%6===0)glint(c,px,py,2,pal[2],fade);
      else if(i%3===0){
        c.globalAlpha*=.43;
        for(let j=1;j<4;j++)c.fillRect(round(px+sin(a)*spin*j*.006*d),round(py+(h-cos(a)*spin*d*S)*j*.006),1,1);
      }
    }
  }
  function wing(c,x,y,r,t,pal,fade,sign,count){
    c.save();c.translate(x,y);c.scale(sign,1);
    for(let i=0;i<count;i++){
      const k=i/(count-1),u=pop((t-k*.09)/.19),a=fade*u;
      if(a<.01)continue;
      const X=r*(1-.43*k)*u,Y=(-.65+1.01*k-.08*sin(t*10-k*2))*r*u;
      const mid=r*(.49-.26*k)*u,top=(-.51+.46*k)*r*u;
      const feather=[3,0,mid,top,X,Y,mid+5,top+8];
      path(c,pal[0],.37*a,feather);
      path(c,pal[1],.91*a,[4,0,mid,top+3,X,Y],1.4);
      path(c,pal[2],a,[X,Y,X-7,Y+5,X-10,Y+3]);
      glint(c,X,Y,i%2?1:2.5,pal[2],a*.9);
    }
    c.restore();
  }
  function antlers(c,x,y,t,r,pal,fade,beast){
    // Split, curling branches with a central spirit mask.
    const height=r*pop(t/.21);
    if(height<1||fade<.02)return;
    c.save();c.translate(x,y);c.scale(height/48,height/48);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      if(beast){
        facet(c,[6,-9,22,-16,31,-29,32,-41,39,-30,35,-11,21,2,10,2],pal,fade);
        path(c,pal[1],fade,[17,-5,32,-14,38,-28,33,-10,20,0]);
      }else{
        for(let i=0;i<4;i++){
          const b=13+i*9,Y=-11-i*4,X=b+sin(t*6+i)*5;
          path(c,pal[1],fade,[b,Y,X+6,Y-7,X+3,Y-18],2);
          path(c,pal[2],fade,[X+3,Y-14,X-3,Y-21,X+1,Y-20,X+3,Y-18]);
          glint(c,X+4,Y-19,2,pal[2],fade);
        }
        path(c,pal[0],fade,[4,0,18,-14,38,-20,53,-37,44,-18,21,-9,10,5]);
        path(c,pal[1],fade,[4,0,18,-13,39,-20,53,-37],1.6);
      }
      facet(c,[0,-18,13,-8,21,-12,16,5,6,14,0,21],pal,fade);
      path(c,pal[2],fade,[3,2,15,-3,8,4,4,5]);
      path(c,pal[1],.89*fade,[7,10,4,8,0,16]);
      c.restore();
    }
    star(c,0,-8,7,pal,fade);c.restore();
  }
  function snow(c,x,y,r,alpha,pal,a){
    for(let i=0;i<6;i++){
      const angle=i*PI/3+a,dx=cos(angle)*r,dy=sin(angle)*r;
      path(c,pal[2],.8*alpha,[x,y,x+dx,y+dy],1.7);
      for(const side of [-1,1])path(c,pal[1],alpha,[
        x+dx*.52,y+dy*.52,x+dx*.72+side*dy*.19,y+dy*.72-side*dx*.19],1.5);
      glint(c,x+dx,y+dy,2,pal[2],alpha);
    }
  }
  function cogs(c,x,y,r,a,pal,fade){
    for(let i=0;i<12;i++){
      const b=a+i*PI/6;
      path(c,pal[1],fade,[x+cos(b)*r*.89,y+sin(b)*r*.89,x+cos(b)*r*1.15,y+sin(b)*r*1.15],r*.26);
      if(i%2===0)path(c,pal[0],fade,[x+cos(b)*r*.32,y+sin(b)*r*.32,x+cos(b)*r*.85,y+sin(b)*r*.85],2);
    }
    arc(c,x,y,r*.84,1,0,TAU,pal[1],2,fade);arc(c,x,y,r*.32,1,0,TAU,pal[2],1.2,fade);
  }
  function skull(c,x,y,r,pal,fade){
    if(r<1)return;
    c.save();c.translate(x,y);c.scale(r/16,r/16);
    facet(c,[-8,14,-10,7,-15,3,-15,-9,-8,-15,7,-15,15,-9,15,3,10,7,8,14],pal,fade);
    for(const s of [-1,1]){
      path(c,pal[2],fade,[s*12,-5,s*3,-2,s*4,3,s*10,1]);
      path(c,pal[1],fade,[s*12,4,s*8,8,s*7,14],1.5);
    }
    for(let i=-1;i<=1;i++)path(c,pal[1],fade,[i*4,14,i*4,9],1.5);
    c.restore();
  }
  function originals(c,f,role,x,y,r,t,pal,fade,density,a){
    switch(role){
      case 'warden':{
        // A travelling rank of sunblades locks into the shield perimeter.
        for(let i=0;i<8;i++){
          const b=i*PI/4+PI/8,u=t-i*.019;
          if(u<-.035)continue;
          const h=61*(1-clip((u+.035)/.14))**2;
          const X=x+cos(b)*r*.92,Y=y+sin(b)*r*S*.92;
          sword(c,X,Y-h,48+(i%2?9:0),4.7,cos(b)*.26,pal,fade);
          if(u>.095)star(c,X,Y,13*clip(1-(u-.095)*6),pal,fade);
        }
        const d=pop((t-.04)/.22),cy=y-38-39*d;
        for(let k=0;k<12;k++){
          const b=k*PI/6+t,dx=cos(b),dy=sin(b);
          path(c,pal[1],fade,[x+dx*12*d,cy+dy*12*d,x+dx*(k%2?18:26)*d,cy+dy*(k%2?18:26)*d],2);
        }
        arc(c,x,cy,10*d,1,0,TAU,pal[2],1.7,fade);
        star(c,x,cy,9*d,pal,fade);break;
      }
      case 'ranger':{
        const k=pop((t+.42)/.42),strength=t<0?k:clip((.37-t)*4);
        c.save();c.translate(x,y-24);c.rotate(a);
        for(const side of [-1,1]){
          const pts=[];
          for(let i=0;i<=16;i++){
            const s=i/16;
            pts.push(19-22*sin(s*PI/2)**2+6*sin(s*PI),side*s*63*k);
          }
          path(c,pal[0],strength*.37,pts,7);path(c,pal[1],strength,pts,2);
          path(c,pal[2],.8*strength,[-3,side*63*k,19-43*k,0],1);
          star(c,-3,side*63*k,6,jade,strength,t*2);
          if(t>=0)for(let i=0;i<4;i++){
            const u=clip((t-i*.034)/.22),X=27+112*u;
            path(c,pal[1],sin(u*PI)*.87,[X-24,side*(13+23*i*.36),X,side*(6+i*4)],1.3);
          }
        }
        c.restore();break;
      }
      case 'hexer':{
        for(let i=0;i<7;i++){
          const phase=i*TAU/7+t*4,b=phase-.25,d=r*(.76+.12*sin(t*11+i));
          const X=x+d*cos(phase),Y=y+d*sin(phase)*S;
          const h=(24+sin(i+19*t)*12)*pop(t/.19);
          const dx=8*sin(t*14+i),tx=x+cos(b)*d,ty=y+sin(b)*d*S;
          path(c,'#f647a8',.66*fade,[X-6,Y,X-10,Y-h*.6,tx,ty-h*.9,X+dx,Y-h*1.75,X+12,Y-h*.38,X+5,Y]);
          path(c,'#ffa94a',.82*fade,[X-4,Y,X+dx,Y-h*.94,X+5,Y-3]);
          glint(c,X+dx,Y-h*1.75,2,'#ffc376',fade);
        }
        const X=x,Y=y-56-29*pop(t/.24),w=30*fade;
        path(c,pal[0],.87*fade,[X-w,Y,X,Y-13*fade,X+w,Y,X,Y+13*fade]);
        path(c,pal[2],.9*fade,[X-w,Y,X,Y-11*fade,X+w,Y],1.4);
        star(c,X,Y,12*fade,fire,fade);break;
      }
      case 'shade':{
        for(let i=0;i<5;i++){
          const u=clip((t-.067*i+.04)/.28),b=i*2.4+u*.85,alpha=sin(PI*u);
          if(!alpha)continue;
          const X=x+cos(b)*r*.89,Y=y+sin(b)*r*S*.89-18;
          c.save();c.translate(X,Y);c.scale(cos(b)>0?-1:1,1);
          facet(c,[-10,-9,-4,-18,4,-17,11,-7,5,1,12,11,-6,6,-18,9,-11,0],pal,alpha);
          path(c,pal[2],alpha,[1,-7,8,-9,4,-5]);
          for(const s of [-1,1])path(c,pal[1],alpha,[8,1,29,s*10+4,12,6]);
          path(c,pal[1],alpha*.8,[-4,-2,-17,-7,-31,3,-19,-2,-8,2]);c.restore();
        }
        break;
      }
      case 'keeper':{
        for(const side of [-1,1])wing(c,x+side*7,y-46,r*.83,t+.045,pal,fade,side,9);
        const Y=y-67-14*pop(t/.26);
        arc(c,x,Y,25,S*.61,0,TAU,pal[1],2.2,fade);
        arc(c,x,Y,19,.31,0,TAU,pal[2],1,fade);
        star(c,x,Y,16*fade,pal,fade);break;
      }
      
      
      
      
      
    }
  }

  function lightning(c,x,y,X,Y,pal,seed,t,fade){
    const points=[x,y];
    for(let i=1;i<9;i++){
      const k=i/9,jitter=(fluidNoise(hash,seed+i,t*21)-.5)*sin(k*PI)*17;
      points.push(x+(X-x)*k+jitter,y+(Y-y)*k-jitter*.71);
    }
    points.push(X,Y);
    path(c,pal[0],.38*fade,points,4);path(c,pal[2],fade,points,1.12);
  }
  function rocket(c,f,p,t,pal,screen,density){
    const d=f.flight,u=clip(t/d);
    if(u<=0||u>=1)return;
    const end=screen(f.tx??f.x,f.ty??f.y),dx=end.x-p.x,dy=end.y-p.y;
    // Same launch height and ballistic arc as the actual Saintbreaker sprite.
    for(let i=0;i<Math.ceil(37*density);i++){
      const age=(i*.618+u*1.69)%1,v=u-.49*age;
      if(v<=0)continue;
      const spread=age*(4+hash(i+f.id)*17),X=p.x+dx*v+spread*sin(i*3);
      const Y=p.y+dy*v-(1-v)*29-v*(1-v)*184+spread*cos(i*3)-age*16;
      const a=.79*(1-age);
      if(i%4===0)glint(c,X,Y,2,pal[1],a);
      else path(c,pal[i%2],a,[X,Y,X-.025*dx,Y-.025*(dy+29-184*(1-2*v))],1.8);
    }
    const track=1-clip(u*3);
    light(c,p.x,p.y-24,56,pal[0],track*.47);
    star(c,p.x,p.y-23,22*track,pal,track);
  }
  function explosion(c,x,y,r,t,pal,fade,density,seed){
    const blast=pop(t/.24);
    if(!blast)return;
    // Shell fragments fan outward. The expanding soot lobes separate the
    // rising fire from terrain while keeping the middle of the blast open.
    for(let i=0;i<Math.ceil(23*density);i++){
      const a=i*2.4+seed,k=hash(i+seed),b=clip((t-k*.08)/.47),d=r*(.56+.49*k);
      const X=x+cos(a)*d*pop(b*2.1),Y=y+sin(a)*S*d*pop(b*2.1)-sin(b*PI)*(25+45*k);
      const w=(4+sin(i*2)*3)*(1-b);
      if(!b||b===1)continue;
      path(c,pal[0],fade,[X-w,Y,X,Y-w*1.6,X+w,Y,X,Y+w]);
      path(c,pal[2],fade,[X,Y,X-22*(1-b)*cos(a),Y+(17-26*b)],1.45);
    }
    const n=Math.ceil(12*density);
    for(let i=0;i<n;i++){
      const a=i*2.4,d=.81*r*blast;
      const X=x+d*cos(a),Y=y+d*S*sin(a)-t*(48+60*hash(i+seed));
      const w=(17+6*sin(i))*blast;
      c.globalCompositeOperation='source-over';
      c.globalAlpha=.49*fade;c.fillStyle='#432037';
      for(let j=0;j<3;j++)c.fillRect(round(X-w*(1-j*.16)),round(Y-w*.78-j*4),round(2*w*(1-j*.16)),round(w*1.5));
      c.globalCompositeOperation='lighter';
      path(c,pal[0],fade*.92,[X-w,Y+6,X-4,Y-w*.34,X+w,Y+7,X,Y+3]);
      path(c,pal[1],fade*.85,[X-w*.65,Y+7,X,Y+1,X+4,Y+4],1.6);
      glint(c,X,Y+5,3,pal[2],fade);
    }
  }
  function crown(c,x,y,r,pal,fade){
    if(r<5)return;
    c.save();c.translate(x,y);c.scale(r/27,r/27);
    facet(c,[-20,9,-27,-12,-13,-3,-9,-11,-5,-6,0,-20,6,-6,10,-11,13,-3,27,-12,20,9],pal,fade);
    path(c,pal[2],fade,[-21,6,0,3,21,6],1.55);
    for(let i=-1;i<=1;i++)star(c,i*13,i?0:-3,i?3:6,pal,fade);
    c.restore();
  }
  function wave(c,x,y,r,t,pal,fade,dir,density){
    const dx=cos(dir)-sin(dir),dy=cos(dir)+sin(dir);
    const scale=pop(t/.16),crest=[],foam=[];
    for(let j=0;j<=20;j++){
      const u=(j-10)/10,offset=r*u*scale/Math.SQRT2;
      const X=x-offset*dy+cos(t*7)*dx*8,Y=y+offset*dx*S-18;
      const Z=Y-scale*(39+11*sin(u*8+t*12)+8*cos(u*13+t*7));
      crest.push(X,Z);foam.push(X-9*dx,Z-5);
      if(j%2===0){
        arc(c,X,Z+9,11,1,PI+.35,TAU+.83,pal[2],2,fade*.9);
        if(density>.6)glint(c,X,Z-hash(j)*20,2,pal[2],fade);
      }
    }
    path(c,pal[1],fade,crest,5);path(c,pal[2],fade,foam,1.4);
    const side=dx<0?-1:1;
    const X=x+side*(26+pop(t/.22)*36),Y=y-76*scale;
    c.save();c.translate(X,Y);c.scale(side*scale,scale);
    facet(c,[-30,20,-38,-9,-21,-1,-32,-22,-6,-13,3,-21,5,-9,16,-5,25,-6,32,4,17,10,15,6,-2,9,-10,28],pal,fade);
    path(c,pal[1],fade,[-22,10,-15,3,-25,-7,-7,1,8,-3,-2,12,-14,12]);
    path(c,pal[2],fade,[-8,-6,5,-2,-1,0]);
    path(c,pal[2],fade,[21,6,18,14,16,7]);
    path(c,pal[1],fade,[21,13,-1,13,-13,20,3,21,21,16],2);
    c.restore();
  }
  function awakened(c,f,role,x,y,r,t,pal,fade,density,a){
    const seed=f.id??0,pulse=f.pulse??0;
    const k=pop(t/.19);
    switch(role){
      
      
      
      
      
      
      
      
      
      
    }
  }

  // Draw only on real casts and pulses. Multi-hit fields budget each pulse
  // separately, and never replay a missile's impact during its flight.
  function cast(c,f,p,age,screen,density,simulationAge,role,base,isNew){
    if(reducedEffects()||density<.26)return;
    const start=f.draw??(isNew&&f.kind==='burst'?0:isNew?.22:contactTime(role,'ultimate'));
    const t=simulationAge<start?Math.min(-.0001,age-start):age-start;
    if(!f.flight&&role!=='ranger'&&t<-.09)return;
    const pal=role==='ranger'?jade:base;
    const shot=role==='ranger'||role==='arbalist',repeat=role==='puppet'||role==='alchemist';
    const radius=shot?36:Math.min(6.6,f.r??3.3)*TILE;
    const heading=(f.direction??0)+PI/4;
    const a=Math.atan2(S*sin(heading),cos(heading));
    const lifetime=repeat?.45:isNew?.73:.6;
    const fade=clip((lifetime-t)/.24)*clip((t+.035)*11);
    c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';
    if(f.flight){
      rocket(c,f,p,t,pal,screen,density);
    }else if(t<lifetime){
      const high=density>.47;
      const turn=1;
      const budget=Math.ceil((repeat?20:shot?32:51)*density*density);
      if(t>=-.09){
        orbit(c,p.x,p.y-(shot?26:0),radius,
          (t+.09)*.9/(lifetime+.09),pal,f.id??0,budget,turn*(role==='hexer'?3.5:1.5),
          shot?22:69,high?.96:.51);
      }
      if(high&&!shot&&!repeat&&t>0&&t<.63){
        // Light wells rise at the rim rather than covering the impact point.
        // Each tapers into a separate cloud of fine, slow-moving sparks.
        const speed=1;
        const count=Math.ceil(8*density),strength=clip((.61-t)*4);
        for(let i=0;i<count;i++){
          const seed=f.id+37*i,q=hash(seed),b=i*2.4+q*.4;
          const u=clip((t-.12*q)*speed/.53);
          if(u<=0||u>=1)continue;
          const d=radius*(.72+.22*q)*pop(3*u),X=p.x+d*cos(b),Y=p.y+S*d*sin(b);
          const h=(31+45*q)*pop(u*2),w=8+q*5,A=sin(PI*u)*strength;
          const shift=7*sin(b+u*3);
          path(c,pal[0],.13*A,[X-w,Y,X+shift,Y-h,X+w,Y]);
          path(c,pal[1],.32*A,[X-1,Y,X+shift,Y-h*.87,X+2,Y]);
          if(i%2===0)light(c,X,Y-h*.22,41,pal[0],.48*A);
          for(let j=0;j<5;j++){
            const phase=(j*.618+u)%1,bx=round(X+sin(j*2+u*5)*w*.68);
            c.fillStyle=pal[j%3];c.globalAlpha=A*(1-phase)*.84;
            c.fillRect(bx,round(Y-phase*h),1,2);
          }
        }
      }
      if(isNew)awakened(c,f,role,p.x,p.y,radius,t,pal,fade,density,a);
      else if(t>=-.035||role==='ranger')originals(c,f,role,p.x,p.y,radius,t,pal,fade,density,a);
    }
    c.restore();
  }

  // Aurora, fan vanes, tidal foam and star threads stay attached to live
  // projectiles, including projectiles whose caster has already left view.
  function trail(c,s,role,p,a,t,pal,density){
    if(reducedEffects()||density<.4)return;
    const core=s.energy==='core',wave=role==='tideborn',thread=role==='puppet';
    const length=core?158:wave?66:thread?62:49;
    const visible=Math.min(length,(s.flight??99)*TILE/Math.hypot(cos(a),sin(a)/S));
    if(visible<6)return;
    c.save();c.translate(p.x,p.y-22);c.rotate(a);c.globalCompositeOperation='lighter';
    if(core){
      for(const side of [-1,1]){
        const pts=[];
        for(let i=0;i<=19;i++){
          const u=i/19,y=side*sin(PI*u)*(19+10*sin(t*17+u*6));
          pts.push(-visible*u,y);
          if(i%4===1)star(c,-visible*u,y,5,jade,.78,t*4);
        }
        path(c,pal[1],.45,pts,3);path(c,pal[2],.73,pts,1);
      }
      star(c,-7,0,17,pal,.89,t*5);
    }else if(wave){
      const pts=[];
      for(let i=-6;i<=6;i++){
        const v=i*4.1,u=sin(i*.78+t*17+s.id);
        pts.push(-6+6*u,v);
        glint(c,7+u*8,v,2,pal[2],.47);
      }
      path(c,pal[0],.33,pts,12);path(c,pal[1],.62,pts,4);
    }else if(thread){
      const pts=[];
      for(let i=0;i<=14;i++)pts.push(-visible*i/14,sin(i*.65+t*18)*i*.56);
      path(c,pal[1],.81,pts,1.5);
    }
    const n=Math.ceil((core?26:wave?14:7)*density);
    for(let i=0;i<n;i++){
      const u=(t*3+i*.618+hash(s.id+i))%1;
      const y=sin(i*2.4+u*4)*(core?24:wave?26:7)*u;
      c.fillStyle=pal[i%3];c.globalAlpha=.8*(1-u);
      c.fillRect(round(-u*visible),round(y),wave?3:5,1);
    }
    c.restore();
  }

  // This small casting animation travels with the caster even when the
  // target point is remote. Use the pose event, not the last world effect.
  function channel(c,hero,p,t,pal,density,tip){
    if(density<.42||!Number.isFinite(t)||t<0||t>.68||reducedEffects())return;
    const full=hero.poseAction==='ultimate',span=full?.68:.37;
    if(t>=span)return;
    const u=t/span,k=sin(u*PI),r=full?31:21;
    c.save();c.globalCompositeOperation='lighter';
    const side=hero.side??1,n=Math.ceil((full?15:6)*density);
    // Draw energy into the weapon, then let a short wake recoil from its tip.
    // These use the same clock as the independently painted hand poses.
    const release=contactTime(hero.classId,hero.poseAction),elapsed=t-release;
    if(tip&&elapsed<.15){
      const focusX=p.x+side*tip[0],focusY=p.y+tip[1];
      const charge=clip(t/release),recoil=pop(elapsed/.15),strength=charge*(1-recoil);
      const x=focusX-7*side*recoil,y=focusY-8*recoil;
      const lines=full?4:2;
      for(let i=0;i<lines;i++){
        const a=TAU*i/lines+side*charge*2.3;
        const len=(1-charge)*24+recoil*18+3;
        const dx=cos(a)*len,dy=sin(a)*len;
        path(c,pal[i%2],strength*.86,[x+dx,y+dy,x+.45*dx-.23*dy,y+.45*dy+.23*dx,x,y],1.4);
      }
      glint(c,x,y,(full?6:4)*strength,pal[2],strength);
    }
    for(let j=0;j<n;j++){
      const phase=(u*1.23+j*.618)%1,a=side*(phase*4.76+j*2.4),d=r*(1-.64*phase);
      const x=p.x+d*cos(a),y=p.y+d*sin(a)*.47-phase*(full?66:49);
      const fade=k*sin(phase*PI);
      if(j%4===0){
        path(c,pal[1],.65*fade,[x+side*sin(a)*8,y+8-cos(a)*4,x,y],1.2);
        glint(c,x,y,2,pal[2],fade);
      }else{
        c.fillStyle=pal[j%3];c.globalAlpha=fade*.9;c.fillRect(round(x),round(y),1,2);
      }
    }
    if(full){
      const turn=side*u*3;
      for(let j=0;j<3;j++)arc(c,p.x,p.y-3,r*pop(u*3),S,turn+j*TAU/3,turn+j*TAU/3+1.55,pal[1],1.5,k*.63);
    }
    c.restore();
  }
  return {cast,trail,channel};
}
