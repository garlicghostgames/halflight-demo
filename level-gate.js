// Private to the host. Only the two counts are shared in each player's frame.
export class LevelGate {
  constructor(run,host,now=performance.now()){
    this.runId=run.runId;
    this.host=host;
    this.ready=new Set();
    this.started=now;
  }

  acknowledge(run,id,runId){
    if(runId===this.runId&&run.runId===runId&&run.players.get(id)?.connected)this.ready.add(id);
  }

  progress(run){
    let total=0,ready=0;
    for(const player of run.players.values()){
      if(!player.connected)continue;
      total++;
      if(this.ready.has(player.id))ready++;
    }
    return {ready,total};
  }

  waiting(run,now=performance.now()){
    const {ready,total}=this.progress(run);
    if(ready===total)return false;
    // Don't let a stale tab or an older guest lock the party in the shrine.
    // The host still has to finish preparing its own scene before it can play.
    return now-this.started<30000||(!this.ready.has(this.host)&&!!run.players.get(this.host)?.connected);
  }
}
