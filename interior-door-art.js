import {drawTemplePortalLight} from './temple-portal-light.js?build=portfolio-demo-moonlit-133';
// Indoor return archways borrow exactly the approved pixel-art stonework.
// Clip to the doorway jambs and lintel only: never the exterior facade,
// flags, roots, rooftop, lanterns, windows or botanical decorations.
const style={
 temple:{id:'templeout',file:'moonlit-sanctuary-iso-1.webp',src:[860,1050],
   outline:[[67,285],[67,153],[76,139],[91,124],[109,111],[139,106],[154,109],[181,130],[203,154],[226,190],[238,210],[241,354],[248,360],[248,370],[230,370],[63,286]],
   opening:[[111,292],[110,175],[115,156],[125,141],[141,132],[163,131],[182,151],[199,174],[212,200],[217,223],[217,348]],
   base:[164,320],scale:.35,edgeStart:6,edgeEnd:13,stone:[228,267,12,46],palette:{a:'#46e8aa',b:'#166372',c:'#ffedab'}},
 salt:{id:'saltout',file:'moonlit-sanctuary-iso-2.webp',src:[860,1050],
   outline:[[78,297],[78,140],[85,115],[100,96],[126,84],[155,77],[177,100],[206,141],[226,179],[239,218],[241,359],[250,365],[247,373],[223,365],[78,305]],
   opening:[[111,292],[113.34,175.44],[116.46,161.62],[124.25,148.33],[137.5,137.41],[149.19,132.51],[157.76,134.34],[167.9,144.32],[181.93,161.8],[195.96,185.48],[208.43,209.87],[217,233.84],[217,348]],
   base:[164,320],scale:.35,edgeStart:6,edgeEnd:13,stone:[227,276,14,48],palette:{a:'#63dbff',b:'#5135a2',c:'#d2ffff'}},
 cave:{id:'caveout',src:[650,25],
   outline:[[19,177],[19,97],[29,77],[38,62],[45,43],[57,27],[68,26],[84,40],[97,64],[105,91],[105,177],[104,183],[85,187],[37,183],[19,181]],
   opening:[[41,172],[41,89],[45,69],[52,49],[61,42],[71,51],[81,70],[85,89],[85,172]],
   base:[63,172],scale:.43,scaleX:.61,shear:.36,edgeStart:6,edgeEnd:11,stone:[25,116,11,45],palette:{a:'#74cfdf',b:'#6259b4',c:'#e5f8ff'}}
};
for(const s of Object.values(style))if(s.file&&typeof Image!=='undefined'){
 s.image=new Image();s.image.decoding='async';s.image.src='./'+s.file;
}
export const isIndoorDoor=(zone,p)=>!!p&&p.kind==='portal'&&p.id===style[zone]?.id;
const path=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
const fallback=(c,s)=>{
 // Temporary or unavailable-art fallback only. Shape and aperture remain
 // identical; no incorrect outdoor ruin can flash while the image loads.
 path(c,s.outline);c.fillStyle='#454256';c.fill();path(c,s.opening);c.fillStyle='#141621';c.fill();
};
export function drawInteriorDoor(c,zone,x,y,t,atlas){
 const s=style[zone];if(!s)return false;
 const image=s.image||atlas,base=s.base,k=s.scale;
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(s.scaleX||k,k);
 if(s.shear)c.transform(1,s.shear,0,1,0,0);
 c.translate(-base[0],-base[1]);
 // Ground contact is the genuine isometric stone sill in the sprite.
 // No pedestal, separate floor slab or detached oval.
 if(image?.complete&&image?.naturalWidth){
   c.imageSmoothingEnabled=false;
   // Real stone return faces are sampled from the approved jamb masonry.
   // Project depth along the ground's opposing axis; ends are anchored to
   // the original sill and no standalone raised plinth is introduced.
   const dx=zone==='cave'?10:20,dy=zone==='cave'?-9:-10;
   const o=s.outline,back=([u,v])=>[u+dx,v+dy];
   const [sx,sy,sw,sh]=s.stone;
   for(let i=s.edgeStart;i<s.edgeEnd;i++){
      const a=o[i],b=o[i+1],q=[a,b,back(b),back(a)];
      const l=Math.min(...q.map(v=>v[0])),r=Math.max(...q.map(v=>v[0])),top=Math.min(...q.map(v=>v[1])),bt=Math.max(...q.map(v=>v[1]));
      c.save();path(c,q);c.clip();c.fillStyle='#30303f';c.fillRect(l,top,r-l,bt-top);
      // Repeat native pixel coursing at true scale, rather than a stretched
      // texture or vector face, and retain subdued indoor lighting.
      c.globalAlpha=.92;
      for(let yy=top;yy<bt;yy+=sh)c.drawImage(image,s.src[0]+sx,s.src[1]+sy,sw,sh,l,yy,r-l,sh);
      c.globalAlpha=.35;c.fillStyle=zone==='cave'?'#111a2c':'#161b30';c.fillRect(l,top,r-l,bt-top);c.restore();
   }
   // A fine contact patch only beneath the exact sill/feet; follows the
   // isometric ground plane, not an oversized detached elliptical shadow.
   const first=s.opening[0],last=s.opening[s.opening.length-1];
   const left=[first[0]-20,first[1]-7],right=[last[0]+23,last[1]+14];
   c.save();path(c,[left,right,[right[0]-9,right[1]+6],[left[0]-9,left[1]+6]]);
   c.fillStyle='#12172962';c.fill();c.restore();
   c.save();path(c,s.outline);c.clip();
   c.drawImage(image,-s.src[0],-s.src[1]);c.restore();
 }else fallback(c,s);
 // Exact aperture geometry of the source arch, with shared mask/soft
 // swirl and particles. Dark feathered backing replaces closed leaf.
 const p=s.opening,l=Math.min(...p.map(([u])=>u)),r=Math.max(...p.map(([u])=>u)),top=Math.min(...p.map(([,v])=>v)),b=Math.max(...p.map(([,v])=>v)),cx=(l+r)/2,cy=(top+b)/2,w=(r-l)/2,h=(b-top)/2;
 const polygon=p.map(([u,v])=>[(u-cx)/w,(v-cy)/h]);
 drawTemplePortalLight(c,{x:cx,y:cy,w,h,polygon,t,palette:s.palette,key:zone+'-indoordoor',backing:true});
 c.restore();return true;
}
