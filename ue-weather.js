// HD-2D atmosphere. The opaque panels and the logo stay above the effects.
// Reuse the same decoded sheet for all three climates and the existing back canvas.
const {sin,cos,abs,min,max,round,floor,PI}=Math;
const frac=x=>x-floor(x),sat=x=>max(0,min(1,x));
const seed=Float32Array.from({length:1024},(_,k)=>frac(sin(k*45.712+1)*36283.78));
const rnd=k=>seed[k&1023];
let atlas;
export function hdWeatherReady(){
 if(typeof window==='undefined'||!window.hfAtmosphere)return false;
 if(!atlas){
   atlas=new Image();
   atlas.decoding="async";
   atlas.onload=()=>window.dispatchEvent(new Event('hf-weather-ready'));
   atlas.src='./ue-weather.png';
 }
 return atlas.naturalWidth===1536;
}
function stamp(c,sx,sy,sw,sh,x,y,w,h,a=1){
 if(a<.015)return;
 c.globalAlpha=min(a,1);
 c.drawImage(atlas,sx,sy,sw,sh,round(x),round(y),round(w),round(h));
}
function sparks(c,color,x,y,r,a){
 if(a<.012)return;
 stamp(c,1024+46*color,276,46,44,x-r,y-r,r*2,r*2,a);
}
// Tile over the seam by one pixel at fractional display scales.
function strip(c,w,h,x,y,sourceH,period,height,scroll,opacity,bob=0){
 const d=round(period),top=round(h-height);
 for(let j=-round(frac(scroll/d)*d);j<w;j+=d)
   stamp(c,x,y,512,sourceH,j,top+bob,d+1,height+1,opacity);
}
function headlands(c,w,h,sx,width,height){
 for(let i=0;i<2;i++){
   c.save();if(i){c.translate(w,0);c.scale(-1,1)}
   stamp(c,sx,768,512,128,-3,h-height,width,height,.96);
   c.restore();
 }
}
function windwood(c,w,h,t,s,small,lite){
 for(let side=0;side<2;side++){
   c.save();if(side){c.translate(w,0);c.scale(-1,1)}
   const span=min(480*s,w*.31),depth=min(.16*h,138*s,span*.365);
   for(let layer=0;layer<3;layer++){
     const drift=sin(.69*t+2*side+layer)*.68+sin(1.71*t+layer*2)*.32;
     const reach=span*(1.1-layer*.165);
     c.save();c.translate(-7,-13);
     c.rotate((drift*.018+.021)*(1+layer*.3)-.037);
     stamp(c,512*layer,0,512,176,-4,-6+drift*3,reach,depth*(1.1-layer*.075),[.82,.94,.98][layer]);
     c.restore();
   }
   c.restore();
 }
 // Small independently moving banks of vegetation. The anchor never leaves the ground.
 const height=min(h*.091,85*s),step=max(172,round(332*s));
 for(let layer=0;layer<2;layer++){
   for(let x=-70*layer;x<w;x+=step){
     const corner=x<step*.26||x+step>w-step*.26;
     const gust=sin(t*1.42+x*.014+layer)*.65+cos(t*2.29+x*.019)*.35;
     const size=height*(corner?1.17:.72)*(1+gust*.057);
     c.save();c.translate(x,h);c.transform(1,0,(-.22*gust+.1)*s,1,0,0);
     stamp(c,layer*512,184,512,136,-8,-size+1,step+17,size,layer?.98:.87);
     c.restore();
   }
 }
 const budget=round(sat(w*h/1630000)*(lite?46:86))+24;
 for(let i=0;i<budget;i++){
   const z=rnd(i*3+5),u=frac(rnd(i*2)+t/(11+11*z)),spin=13*u+i*47;
   const x=frac(rnd(i+110)+u*.21+(36*sin(spin)+26*cos(.73*t+i*.37))/(w+42))*(w+42)-21;
   const y=u*(h+64)-32+sin(spin*2)*7;
   const size=(12+z*17)*s,twist=.29+abs(sin(spin*1.37))*.71;
   const edge=max(sat(1-min(x,w-x)/(.168*w)),sat(1-min(y,h-y)/(.154*h)));
   const k=floor(frac(u*1.28+rnd(i+14))*12);
   stamp(c,1024+k*42,236,42,40,x-size*.5,y-size*twist*.5,size,size*twist,(.29+.65*edge)*(.62+.38*z));
 }
 const count=lite?29:small?32:66;
 for(let i=0;i<count;i++){
   const lift=frac(rnd(i+93)+t*(.033+.04*rnd(i+81)));
   const x=rnd(i+864)*w+sin(t*.93+i)*23+sin(9*lift)*17;
   const y=h-lift*h*(.12+.51*rnd(i+99)**2)+cos(t+i*9)*14;
   const flash=sat(.5+.56*cos(t*(1.77+.5*rnd(i))+i*17))*sin(lift*PI);
   sparks(c,i%9?0:3,x,y,(8+15*rnd(i+381))*s,(.24+.67*sat((y/h-.67)*3))*flash);
 }
}
function shoals(c,w,h,t,s,small,lite){
 const depth=min(111*s,h*.119),period=round(max(192,414*s));
 for(let k=0;k<3;k++){
   const swell=sin(t*1.71+k*2.63)*2;
   const height=depth*(1.16-.31*k);
   strip(c,w,h,512*k,328,128,period+71*k,height,t*(k===1?-42:56+k*36)*s,.68+k*.12,swell-1);
 }
 // Sea spray is brightest over the shoals on either side of the page.
 const n=small||lite?24:64;
 for(let i=0;i<n;i++){
   const age=frac(t*(.46+rnd(i+18)*.74)+rnd(i+211)),x=rnd(i+218)*w+26*age;
   const y=h-depth*(.37+.57*rnd(i+76)+.36*sin(PI*age));
   sparks(c,2,x,y,(3+4*rnd(i))*s,.54*sin(PI*age));
 }
 headlands(c,w,h,0,min(period,w*.39),depth*.98);
 // Two flocks glide independently. Intervals of flapping alternate with long glides.
 for(let i=0;i<(small?9:15);i++){
   const side=i<7?1:-1,j=i<7?i:i-7;
   const u=frac(t/(side===1?27:32)+(side===1?.218:.178));
   const size=(side===1?43:32)*s*(.72+.39*rnd(i+76));
   const progress=u*(w+400)-90-j*29*s;
   const x=side===1?progress:w-progress;if(x< -36||x>w+36)continue;
   const lift=min(h*.088,95*s);
   const y=lift*(side===1?.76:.93)+sin(12*u+i*.057)*lift*.26+(j%2?1:-1)*j*3.76*s+sin(t*.91+i)*7*s;
   const beat=t*1.33+.13*i,glide=sin(t*.931+.31*i);
   const pose=glide<-.49?0:floor(12*frac(beat));
   const opacity=.94-.76*sat((.25-abs(.5-x/w))*7);
   c.save();c.translate(x,y);c.scale(side,1);
   stamp(c,1024+pose*42,184,42,50,-size*.5,-size*.5,size,size*1.19,opacity);c.restore();
 }
}
function chasm(c,w,h,t,s,small,lite){
 const depth=min(95*s,h*.11),period=round(max(222,456*s));
 const clusters=max(4,round(w/(263*s)));
 for(let i=0;i<=clusters;i++){
   const u=i/clusters,x=u*w;
   const f=sin(t*2.3+i*7)*.73+sin(t*4.73+i)*.27;
   const size=depth*(2.32+.23*f+(i===0||i===clusters?1.8:0));
   stamp(c,1024,636,166,126,x-size*1.17,h-size*.68,size*2.34,size*1.16,.48+f*.065);
 }
 strip(c,w,h,0,636,126,period,depth*.81,t*40*s,.88);
 strip(c,w,h,512,636,126,period*.89,depth*.56,-t*27*s,.76);
 headlands(c,w,h,512,min(period*1.34,w*.42),depth*.86);
 // Jets occur only at the rim. Hot cores are short lived and fall back
 // behind a separate foreground layer of cool rock.
 const jets=small?4:7;
 for(let i=0;i<jets;i++){
   const u=frac(.08+rnd(i+728)*.93+t/(3.9+3.6*rnd(i+10)));
   if(u>.411)continue;
   const age=u/.411,index=min(11,floor(12*age));
   const x=(.042+i/(jets-1)*.916)*w, tall=i===0||i===jets-1;
   const span=depth*(tall?1.71:1.06);
   stamp(c,index*128,463,128,166,x-span*.5,h-span*1.27-depth*.12,span,span*1.29,.81*sin(PI*age));
   sparks(c,1,x,h-depth*.52,depth*.84,.56*sin(PI*age));
 }
 headlands(c,w,h,1024,min(period*.92,w*.33),depth*.72);
 const limit=lite?58:small?68:140;
 for(let i=0;i<limit;i++){
   const k=rnd(i+436),a=frac(t/(3+5*k)+rnd(i*3+1)),side=i%2===0?1:-1;
   const hscale=.15+.87*rnd(i+101)**2;
   const x=frac(rnd(i+51)+(31*sin(a*17+i)+19*cos(t*.82+i)+side*54*a)/w)*w;
   const y=h-hscale*h*a,edge=max(sat((y/h-.73)*4),sat(1-min(x,w-x)/(.17*w)));
   const opacity=(.26+.54*edge)*sat((1-a)*6)*(.74+.21*sin(4*t+i));
   if(i%3===1)sparks(c,1,x,y,(5+10*k)*s,opacity*.76);
   c.globalAlpha=opacity;c.fillStyle=i%6===0?'#ffcb60':i%4===0?'#e5997c':'#f85e18';
   c.fillRect(round(x),round(y),1+round(2*k*s),2+round(5*k*s));
 }
}
const scenes=[windwood,shoals,chasm];
export function drawWeatherHD(c,index,time,lite=false){
 if(!scenes[index]||!hdWeatherReady())return false;
 const {width:w,height:h}=c.canvas,s=min(1.2,w/1024+.27,h/770);
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
 scenes[index](c,w,h,time,s,w<740,lite);
 // A brief chapter-coloured edge flare on selection fades to the ambient bank.
 if(time<1.48){
   const pulse=sin(PI*time/1.48);
   for(const edge of [0,w]){
     const y=h*(.88-.67*time/1.48);
     sparks(c,[0,2,1][index],edge,y,h*.33,pulse*.43);
   }
 }
 c.restore();return true;
}
