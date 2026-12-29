// Fill short gaps between snapshots without running past a stalled host.
// Both the renderer and the sound mixer use this time in simulation seconds.
export function combatTime(previous,lastSample,sample,dt,frozen){
  if(lastSample<0||sample<lastSample)return sample;
  // Re-anchor when a new host tick arrives. A late packet should not leave
  // every later attack permanently shifted forward by the interpolation cap.
  if(frozen||sample>lastSample)return Math.max(previous,sample);
  return Math.min(sample+.09,previous+dt);
}

export function combatPaused(packet,menu){
  return !!packet.campfireVote||!!(menu&&packet.party.length===1&&!packet.completed&&!packet.wipe);
}

// Snapshot effects are a rolling history. Process the most recent snapshot
// once, at presentation, even if several packets arrived between paints.
export class CombatTimeline {
  lastId=0;
  packet=null;
  suspended=false;

  pause(context,paused){
    if(!context||this.suspended===paused)return;
    if(paused&&context.state!=='running')return;
    this.suspended=paused;
    // Suspending the SFX clock preserves the remaining time to every
    // scheduled contact and volley. Music uses a separate player.
    const task=paused?context.suspend():context.resume();
    task.catch(()=>{if(this.suspended===paused)this.suspended=false;});
  }
  reset(mixer,context){
    mixer?.reset?.();
    this.lastId=0;
    this.packet=null;
    this.pause(context,false);
  }
  discard(packet){
    this.packet=packet;
    for(const e of packet.effects)if(e.id>this.lastId)this.lastId=e.id;
  }
  present(packet,me,time,mixer){
    if(packet===this.packet||!me||!Number.isFinite(time))return;
    this.packet=packet;
    const previous=this.lastId;
    let shards=packet.shardDrops;
    for(const e of packet.effects){
      if(e.id<=previous)continue;
      this.lastId=Math.max(this.lastId,e.id);
      mixer.play(e,me,time);
      // A shard can be collected before the first rendered drop snapshot.
      if(e.shardId!=null){
        if(shards===packet.shardDrops)shards=shards?.slice()??[];
        shards.push({id:e.shardId,amount:e.shardAmount,x:e.x,y:e.y});
      }
    }
    if(packet.loot?.length||shards?.length)mixer.lootAura(packet.loot??[],me,packet.runId,shards);
  }
}
