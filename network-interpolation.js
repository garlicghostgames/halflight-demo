function sample(track,now){
 if(!(track.netSpan>0))return;
 const alpha=Math.max(0,Math.min(1,(now-track.netStarted)/track.netSpan));
 track.x=track.netStartX+(track.netTargetX-track.netStartX)*alpha;
 track.y=track.netStartY+(track.netTargetY-track.netStartY)*alpha;
}

/** Interpolate remote actors through the last confirmed position. */
export function blendNetworkPosition(track,entity,now,stamp){
 const initialized=track.netStamp!==undefined;
 // Finish the old interval up to this render time first. If a new packet
 // arrives every render, restarting at the last drawn point freezes motion.
 if(initialized)sample(track,now);
 if(!initialized||track.netStamp!==stamp){
  const gap=initialized?Math.max(0,now-track.netPacketAt):0;
  const moved=!initialized||entity.x!==track.netTargetX||entity.y!==track.netTargetY;
  track.netPacketAt=now;track.netStamp=stamp;
  if(moved){
   const limit=Number.isFinite(entity.direction)?Math.max(5,gap*50):5;
   const discontinuity=!initialized||gap>.42||Math.hypot(entity.x-track.x,entity.y-track.y)>limit;
   if(discontinuity){track.x=entity.x;track.y=entity.y;}
   track.netStartX=track.x;track.netStartY=track.y;track.netTargetX=entity.x;track.netTargetY=entity.y;track.netStarted=now;
   track.netSpan=discontinuity?0:Math.max(.025,Math.min(.24,gap));
  }
 }
}
