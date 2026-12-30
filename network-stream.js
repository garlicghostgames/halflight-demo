import {copyFrame,packFrame,unpackFrame} from './network-frames.js?build=portfolio-demo-inventory-128';

// A stream belongs to one recipient and one route. The polling route and
// direct connection can overlap while a guest is connecting or recovering.
function remember(history,frame,limit){
  history.set(frame.frameSeq,frame);
  while(history.size>limit)history.delete(history.keys().next().value);
}

export class OutgoingFrames {
  history=new Map();
  base=null;
  waitingUntil=0;
  constructor(limit=20){this.limit=limit;}
  acknowledge(seq){
    if(seq===-1){
      this.base=null;
      this.waitingUntil=0;
      return;
    }
    const frame=this.history.get(seq);
    if(!frame||seq<=(this.base?.frameSeq??-1))return;
    this.base=frame;
    for(const n of this.history.keys())if(n<seq)this.history.delete(n);
    this.waitingUntil=0;
  }
  encode(frame){
    const full=copyFrame(frame);
    // Transmission precision only. Rendering does not need 15 decimal
    // places of aim or projectile motion, and the host keeps full precision.
    for(const enemy of full.enemies??[])if(Number.isFinite(enemy.facing))enemy.facing=Math.round(enemy.facing*1000)/1000;
    for(const shot of full.shots??[]){
      shot.x=Math.round(shot.x*1000)/1000;
      shot.y=Math.round(shot.y*1000)/1000;
      if(Number.isFinite(shot.speed))shot.speed=Math.round(shot.speed*100)/100;
      if(Number.isFinite(shot.left))shot.left=Math.floor(shot.left*100)/100;
      if(Number.isFinite(shot.direction))shot.direction=Math.round(shot.direction*1000)/1000;
    }
    const wire=packFrame(full,this.base);
    remember(this.history,full,this.limit);
    return wire;
  }
}

// Optional native compression only for substantial RTC packets. Older
// browsers, the polling relay and small updates use JSON directly.
export async function compressPacket(text){
  const stream=new Blob([text]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Response(stream).arrayBuffer();
}
export async function readPacket(buffer){
  if(buffer.byteLength>256000)return null;
  const reader=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  const decoder=new TextDecoder();
  let result='',size=0;
  while(true){
    const {value,done}=await reader.read();
    if(done)return JSON.parse(result+decoder.decode());
    size+=value.byteLength;
    if(size>512000){await reader.cancel();return null;}
    result+=decoder.decode(value,{stream:true});
  }
}

export class IncomingFrames {
  history=new Map();
  ack=-1;
  decode(wire){
    if(wire.frameSeq<=this.ack)return null;
    const frame=unpackFrame(wire,this.history.get(wire.baseSeq));
    if(frame){
      remember(this.history,frame,30);
      this.ack=frame.frameSeq;
    }else this.ack=-1;
    return frame;
  }
}
