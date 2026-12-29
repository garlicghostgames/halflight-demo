// Walking coordinates. Both approaches are baked into terrain so combat,
// navigation and the map all see the same route.
export const approaches={
  forest:{cx:188,door:24,start:32,end:50,stone:'slate'},
  coast:{cx:156,door:31,start:40,end:56,stone:'saltstone'}
};
// The ash crossing belongs to the kiln puzzle. Only its approach and
// gatehouse use this shared footprint. Never replace the molten spillway.
const grounds={...approaches,cinder:{cx:168,door:23,start:46,end:58,stone:'drystone'}};
export function onTempleApproach(zone,x,y,pad=0){
  const a=grounds[zone];
  if(!a)return false;
  const dx=Math.abs(x-a.cx);
  return dx<=12+pad&&y>=a.door-8-pad&&y<=a.door+6+pad||
    dx<=4+pad&&y>=a.door-pad&&y<=a.end+4+pad;
}

// Keep both procedural scenery and matching collision footprints off
// the facade, the new water and the ramps, including the bank edges.
export function clearTempleScenery(zone,x,y){
  const a=grounds[zone];
  if(!a)return false;
  const dx=Math.abs(x-a.cx);
  if(y<a.door+3)return dx<(zone==='forest'?44:30);
  {}
  if(zone==='coast'&&x>=159&&x<191&&y>=33&&y<46)return true;
  return y<a.end+4&&dx<20;
}

// A solid, 24-wide foundation projects two tiles past the threshold.
// Its four-wide recess is open only on the south side. Natural terrain
// runs from the back of the structure all the way to the map boundary.
export function carveTempleFoundation(zone,tiles,width){
  const {cx,door,stone}=grounds[zone];
  const edge={forest:'cliff',coast:'water',cinder:'lava'}[zone];
  const span=zone==='forest'?44:30;
  for(let x=cx-span;x<cx+span;x++){
    const dx=Math.abs(x+.5-cx);
    const lip=door+2-(zone==='forest'?Math.max(0,dx-23)*.82:0);
    for(let y=0;y<door+2;y++){
      const i=y*width+x,dy=y-door;
      if(dx<12&&dy>=-8&&dy<2)tiles[i]=dx<2&&dy>=-1?stone:'wall';
      else if(y+.5<lip)tiles[i]=edge;
    }
  }
}

// The walkable moss verge lets the party fan out, even where the dirt
// trail winds between the thickets. Solid banks keep the old path clear.
function thornTrail(tiles,width){
  const {cx,door,start,end,stone}=approaches.forest;
  for(let y=door+2;y<end+8;y++){
    const v=y+.5,half=y<start?3:4;
    const bend=1.13*Math.sin((v-29)*.28)*Math.min(1,Math.max(0,(v-start+2)/4));
    const dirt=half-1.58+.24*Math.cos(.84*v);
    for(let x=cx-20;x<cx+20;x++){
      const i=y*width+x,dx=x+.5-cx,d=Math.abs(dx);
      if(d<half){
        if(y<door+4)tiles[i]=stone;
        else if(Math.abs(dx-bend)<dirt)tiles[i]='road';
        else tiles[i]=Math.sin(x*3.4+y*1.7)>.1?'grass':'moss';
      }else if(y<end&&d<19-.12*Math.max(0,v-42)**2+Math.sin(.86*v+dx*.24)){
        tiles[i]='cliff';
      }
    }
  }
}

export function carveTempleApproach(zone,tiles,width){
  if(zone==='forest'){
    thornTrail(tiles,width);
    return carveTempleFoundation(zone,tiles,width);
  }
  const {cx,door,start,end,stone}=approaches[zone];
  for(let y=door+2;y<end+16;y++)for(let x=cx-22;x<191;x++){
    const i=y*width+x,dx=x+.5-cx,d=Math.abs(dx),v=y+.5;
    if(y<end){
      // The final six-wide stair meets the four-wide recessed doorway.
      if(d<(y<start?3:4))tiles[i]=stone;
      else{
        // Retain just a four-board pier to the east. It meets the stairs
        // at (156,37), then follows the road bend through (168,37).
        const pierY=37+Math.max(0,x+.5-168)*4/23;
        if(x>=159&&Math.abs(v-pierY)<2)tiles[i]='boardwalk';
        else if(dx>=-20&&dx<18||x>=159&&y<46)tiles[i]='water';
      }
    }else{
      // The path slopes west to (149,64). Retain room for Saltwatch on
      // the natural shoreline, without extending the paving into a plaza.
      const r=Math.hypot((dx+2)*.89,v-62);
      if(y<63&&Math.abs(dx+Math.max(0,v-57))<4)tiles[i]=stone;
      else if(r<9.9+.6*Math.sin(x+y)&&tiles[i]==='water')tiles[i]=r<9?'shale':'sand';
    }
  }
  carveTempleFoundation(zone,tiles,width);
}
