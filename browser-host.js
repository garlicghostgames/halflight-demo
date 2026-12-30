import {chapterUnlocked,chapterRequirement,difficultyUnlocked,difficultyRequirement} from './difficulty.js?build=portfolio-demo-shoreline-127';
import {LevelGate} from './level-gate.js?build=portfolio-demo-shoreline-127';
import {GOLD_GIFTING_ENABLED} from './features.js?build=portfolio-demo-shoreline-127';
import {IncomingFrames,OutgoingFrames,compressPacket,readPacket} from './network-stream.js?build=portfolio-demo-shoreline-127';
import {UNLOCKABLE_CARD_IDS,sanitizeAbilityUnlocks} from './card-unlocks.js?build=portfolio-demo-shoreline-127';
import {sanitizeMetaRanks} from './meta-ranks.js?build=portfolio-demo-shoreline-127';

// The relay speaks v12, also used by the older web game. Negotiate the
// simulation separately in the private host/guest offer and answer, even
// when RTC is unavailable. The first 30 abilities and original boon ranks
// still come from v12. No guest can override those via their answer.
const RULESET='halflight-web-elements-2';
const expansionCardIds=UNLOCKABLE_CARD_IDS.slice(30);
const expansionBoonIds=['statusChance','magnetism','attackRange','areaSize','duration','healing','armor','critDamage','cooldown','regen'];
function expansionLoadout(ids,ranks){
  const valid=sanitizeMetaRanks(ranks);
  const expansionRanks={};
  for(const id of expansionBoonIds)if(valid[id])expansionRanks[id]=valid[id];
  return {
    expansionCards:Array.isArray(ids)?expansionCardIds.filter(id=>ids.includes(id)):[],
    expansionRanks
  };
}
const UPGRADE_MESSAGE='This party uses a different version of Halflight. Everyone needs the same web update.';
function signalFor(type,loadout,signal=''){
  const rtc=signal?JSON.parse(signal):{type,sdp:''};
  const payload=JSON.stringify({...rtc,ruleset:RULESET,...(type==='answer'?loadout:null)});
  // Very large candidate lists must still allow the party to use the relay.
  return payload.length<=20000?payload:signalFor(type,loadout);
}
const SIGNAL_POLL_MS=1_200;
const LOBBY_POLL_MS=350;
const RELAY_POLL_MS=66;
const SNAPSHOT_BUFFER_LIMIT=16000;
const OPEN='open';
const RTC_OPTIONS={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
const MAX_MESSAGE=256_000;
const disconnectStatuses=new Set([403,404,409,410]);
const continuous=packet=>packet?.kind==='input'&&!packet.input?.press?.length&&!packet.input?.attack&&!packet.input?.cancelCharge;

function isOpen(peer){
  return peer?.channel?.readyState===OPEN;
}

function send(peer,value){
  if(!isOpen(peer)||peer.channel.bufferedAmount>96_000)return false;
  try{
    peer.channel.send(JSON.stringify(value));
    return true;
  }catch{return false;}
}

function iceFinished(pc){
  if(pc.iceGatheringState==='complete')return Promise.resolve();
  return new Promise(resolve=>{
    const finish=()=>{
      clearTimeout(timeout);
      pc.removeEventListener('icegatheringstatechange',check);
      resolve();
    };
    const check=()=>{if(pc.iceGatheringState==='complete')finish();};
    const timeout=setTimeout(finish,4_000);
    pc.addEventListener('icegatheringstatechange',check);
  });
}

function frameChannel(peer){return peer?.frames?.readyState===OPEN?peer.frames:isOpen(peer)?peer.channel:null;}
function frameWritable(peer,now){
  const channel=frameChannel(peer);
  return !!channel&&!peer.packing&&channel.bufferedAmount<=SNAPSHOT_BUFFER_LIMIT&&
    !(peer.outgoing?.waitingUntil>now)&&!(peer.channel?.bufferedAmount>SNAPSHOT_BUFFER_LIMIT);
}
function sendFrame(peer,frame,now){
  const stream=peer.outgoing;
  const wire=stream?stream.encode(frame):frame;
  const data=JSON.stringify({frame:wire});
  // An independent frame must arrive intact. Send it once on the reliable
  // channel, then wait for the guest before sending small, replaceable deltas.
  const deliver=packet=>{
    const reliable=stream&&(wire.baseSeq===null||(packet.byteLength??packet.length)>24000)&&isOpen(peer);
    const channel=reliable?peer.channel:frameChannel(peer);
    if(!channel||channel.bufferedAmount>SNAPSHOT_BUFFER_LIMIT)return;
    try{
      if(reliable&&packet.length>36000){
        for(let i=0;i<data.length;){
          let end=Math.min(data.length,i+12000);
          if(end<data.length&&/[\uD800-\uDBFF]/.test(data[end-1]))end--;
          channel.send((end<data.length?'+':'=')+data.slice(i,end));
          i=end;
        }
      }else channel.send(packet);
      if(reliable)stream.waitingUntil=now+500;
    }catch{}
  };
  if(!peer.deflate||data.length<1400)return deliver(data);
  peer.packing=true;
  compressPacket(data).then(bytes=>deliver(bytes.byteLength<=48000?bytes:data),()=>deliver(data))
    .finally(()=>{peer.packing=false;});
}
async function localSignal(pc,description){
  await pc.setLocalDescription(description);
  await iceFinished(pc);
  const result=pc.localDescription;
  return result?JSON.stringify({type:result.type,sdp:result.sdp}):'';
}

function descriptionFrom(value,type){
  const description=JSON.parse(value);
  if(description.type!==type||typeof description.sdp!=='string')throw new Error('Room signaling data is invalid.');
  return description;
}

export class BrowserHostTransport {
  constructor({session,request,engine,onLobby,onState,onStatus,onEnded,onGuestInput,waitForLevel=false,onLevelStart,unrealLoadout=null,unrealRanks=null}){
    this.unrealLoadout=unrealLoadout===null?null:expansionLoadout(unrealLoadout,unrealRanks);
    this.guestLoadouts=new Map();
    this.guestCheckSince=new Map();
    this.checkSince=performance.now();
    this.hostConfirmed=false;
    this.relayOffer=signalFor('offer');
    this.relayAnswer=signalFor('answer',this.unrealLoadout);
    Object.assign(this,{session,request,engine,onLobby,onState,onStatus,onEnded,onGuestInput,waitForLevel,onLevelStart});
    this.peers=new Map();
    this.lastCommand=new Map();
    this.pending=new Map();
    this.guestInput=new Map();this.retiredFrames=new Map();
    this.issuing=new Set();
    this.relayIds=new Set();
    this.relayStreams=new Map();
    this.relayReader=new IncomingFrames();
    this.inputAcks=new Map();
    this.nextCommand=Date.now()*1_000;
    this.latestState=-Infinity;
    this.latestStateSeq=-1;this.nextFrameSeq=0;this.latestRunId=null;
    this.failures=0;
    this.closed=false;
    this.startAuthorized=false;
    this.lobbyRevision=0;
    this.frameAt=performance.now();
    this.outputAt=0;
    this.localOutputAt=0;
    this.frameReady=false;
  }

  get hosting(){return this.hostId===this.session.id;}
  get relay(){
    const peer=this.peers.get(this.hostId);
    if(!isOpen(peer))return true;
    // A data channel can remain "open" for seconds after traffic stops.
    return this.lobby?.stage==='run'&&performance.now()-(peer.lastFrameAt??this.enteredRunAt)>850;
  }

  connect(){
    this.schedule(0);
  }

  close(){
    this.closed=true;
    clearTimeout(this.pollTimer);
    clearInterval(this.tickTimer);
    for(const peer of this.peers.values())peer.pc.close();
    this.peers.clear();
    this.pending.clear();
    this.guestInput.clear();
    this.relayStreams.clear();
    this.inputAcks.clear();
  }

  payload(fields){
    return {code:this.session.code,token:this.session.token,...fields};
  }

  compatibility(){
    if(!this.unrealLoadout||this.solo||!this.lobby)return '';
    if(!this.hosting)return this.hostConfirmed?'':'Checking the host’s game version…';
    const guest=this.lobby.players.find(p=>p.connected&&p.id!==this.session.id&&!this.guestLoadouts.get(p.id));
    if(!guest)return '';
    return this.guestLoadouts.has(guest.id)||performance.now()-this.guestCheckSince.get(guest.id)>14000
      ?guest.name+' needs the same web update. Ask them to leave and rejoin after updating.'
      :'Checking '+guest.name+'’s game version…';
  }

  rejectVersion(message=UPGRADE_MESSAGE){
    if(this.closed)return;
    this.request('action',this.payload({kind:'leave'})).catch(()=>{});
    this.end(message);
  }

  async command(kind,fields={}){
    if(this.suspended)throw new Error('Expedition save operation in progress.');
    if(kind==='giveGold'&&!GOLD_GIFTING_ENABLED)throw new Error('Gold gifting is currently disabled.');
    if(kind==='leave'&&this.solo){this.close();return {ok:true};}
    if(this.closed)throw new Error('The lobby has ended.');
    if(kind==='start'||kind==='setup'&&fields.ready&&!this.hosting){
      const reason=this.compatibility();
      if(reason)throw new Error(reason);
    }
    if(kind==='prepare'||kind==='setup'||kind==='start'||kind==='leave'){
      if(kind==='start')this.startAuthorized=true;
      try{
        const result=await this.request('action',this.payload({kind,...fields}));
        if(result.lobby){this.lobbyRevision++;this.acceptLobby(result.lobby);}
        return result;
      }catch(error){
        if(kind==='start'&&!this.run&&error.status<500)this.startAuthorized=false;
        throw error;
      }
    }
    if(this.hosting&&this.run){
      this.apply(this.session.id,{kind,...fields});
      return {ok:true};
    }
    const packet={seq:++this.nextCommand,kind,...fields};
    if(kind==='input')this.onGuestInput?.(packet.seq,packet.input);
    if(this.relay||this.pending.size||!send(this.peers.get(this.hostId),{command:packet})){
      this.queue(packet);
      if(!this.relay)this.flushCommands(this.peers.get(this.hostId));
      if(this.pollTimer&&!this.polling&&!this.failures&&this.lobby?.stage==='run'&&!continuous(packet)){
        this.schedule(0);
      }
    }
    return {ok:true};
  }

  queue(packet){
    // Coalesce motion only. Each tap or release retains its own aim and order.
    const older=[...this.pending.values()].at(-1);
    if(continuous(packet)&&continuous(older)&&packet.input.charge===older.input.charge&&!this.issuing.has(older.seq))this.pending.delete(older.seq);
    if(this.pending.size>=23)this.pending.delete(this.pending.keys().next().value);
    this.pending.set(packet.seq,packet);
  }

  flushCommands(peer){
    for(const [seq,command] of this.pending){
      if(!send(peer,{command}))break;
      this.pending.delete(seq);
    }
  }

  schedule(delay){
    clearTimeout(this.pollTimer);
    if(!this.closed)this.pollTimer=setTimeout(()=>this.sync(),delay);
  }

  async sync(){
    if(this.closed||this.polling)return;
    const started=performance.now(),revision=this.lobbyRevision;
    this.polling=true;
    try{
      const input={};
      let issued=[];
      if(this.hosting){
        input.offers=Object.fromEntries([...this.peers].filter(([,peer])=>peer.offer&&!peer.answerApplied).map(([id,peer])=>[id,peer.offer]));
        if(this.unrealLoadout){
          // A relay-only hello goes out immediately while ICE candidates gather.
          for(const guest of this.lobby.players){
            if(!guest.connected||guest.id===this.session.id)continue;
            const peer=this.peers.get(guest.id);
            if(!peer?.answerApplied)input.offers[guest.id]=peer?.offer??this.relayOffer;
          }
        }
        if(this.run&&this.relayIds.size){
          input.seenCommands=Object.fromEntries(this.lastCommand);
          const shared=this.engine.sharedSnapshot?.(this.run);
          input.frames=Object.fromEntries([...this.relayIds].flatMap(id=>{
            const player=this.run.players.get(id);
            const frame=player?.connected?this.stateFor(player,shared):this.retiredFrames.has(id)?{...this.retiredFrames.get(id),frameSeq:++this.nextFrameSeq}:null;
            const stream=this.relayStreams.get(id);
            return frame?[[id,stream?stream.encode(frame):frame]]:[];
          }));
        }
      }else{
        const peer=this.peers.get(this.hostId);
        input.relay=this.relay||this.pending.size>0;
        if(input.relay)input.frameAck=this.relayReader.ack;
        if(!isOpen(peer)){
          if(peer?.answer)input.answer=peer.answer;
          // The host freezes the negotiated loadout on embark. Do not send
          // it again on every relay input during play.
          else if(this.unrealLoadout&&this.hostConfirmed&&this.lobby?.stage==='lobby')input.answer=this.relayAnswer;
        }
        if(this.pending.size){
          issued=[...this.pending.values()];
          this.issuing=new Set(issued.map(command=>command.seq));
          input.commands=issued;
        }
      }
      const result=await this.request('sync',this.payload(input));
      if(this.closed)return;
      this.failures=0;
      for(const command of issued)this.pending.delete(command.seq);
      // An in-flight poll can predate the host's chapter or class choice.
      // Keep its transport signals without rolling back the preparation screen.
      if(revision===this.lobbyRevision||result.lobby.stage==='run')this.acceptLobby(result.lobby);
      if(this.closed)return;
      if(this.hosting){
        this.relayIds=new Set(result.relayIds??[]);
        for(const id of this.relayStreams.keys())if(!this.relayIds.has(id)||!Number.isSafeInteger(result.frameAcks?.[id]))this.relayStreams.delete(id);
        for(const id of this.relayIds){
          const ack=result.frameAcks?.[id];
          if(!Number.isSafeInteger(ack))continue;
          if(!this.relayStreams.has(id))this.relayStreams.set(id,new OutgoingFrames(8));
          this.relayStreams.get(id).acknowledge(ack);
        }
        for(const [id,answer] of Object.entries(result.answers??{}))this.applyAnswer(id,answer);
        for(const [id,commands] of Object.entries(result.inputs??{})){
          for(const command of commands)this.receiveCommand(id,command);
        }
      }else{
        if(result.offer)this.acceptOffer(result.offer);
        if(this.closed)return;
        if(this.unrealLoadout&&!this.hostConfirmed&&(result.frame||performance.now()-this.checkSince>14000)){
          this.rejectVersion('No compatible host responded. Check that the host is online and running the same update.');
          return;
        }
        if(result.frame)this.receiveState(result.frame.codec===1?this.relayReader.decode(result.frame):result.frame);
      }
      if(this.hosting||this.frameReady||result.lobby.stage==='lobby')this.onStatus(null);
    }catch(error){
      if(this.closed)return;
      this.failures++;
      if(disconnectStatuses.has(error.status)){
        this.end(error.message);
        return;
      }
      this.onStatus('Reconnecting to the room…');
    }finally{this.issuing.clear();this.polling=false;}
    const fast=this.lobby?.stage==='run'&&(this.hosting?this.relayIds.size>0||[...this.peers.values()].some(p=>!isOpen(p)):this.relay);
    // Count the time already spent waiting for the relay. Never stack polls
    // or add a second full sleep after a long round trip.
    const remaining=Math.max(5,RELAY_POLL_MS-(performance.now()-started));
    this.schedule(this.failures?Math.min(3000,250*this.failures):this.lobby?.stage==='lobby'?LOBBY_POLL_MS:fast?remaining:SIGNAL_POLL_MS);
  }

  end(message){
    this.close();
    this.onEnded(message);
  }

  acceptLobby(lobby){
    if(this.closed||!lobby)return;
    if(this.lobby?.stage==='run'&&lobby.stage!=='run')return;
    if(lobby.stage==='run'&&this.lobby?.stage!=='run'){
      this.enteredRunAt=performance.now();
      if(!this.frameReady)this.onLevelStart?.(lobby);
    }
    this.lobby=lobby;
    this.hostId=lobby.host;
    if(this.hosting){
      const guests=new Map(lobby.players.filter(player=>player.id!==this.session.id).map(player=>[player.id,player]));
      for(const id of this.guestLoadouts.keys())if(!guests.has(id))this.guestLoadouts.delete(id);
      for(const id of this.guestCheckSince.keys())if(!guests.has(id))this.guestCheckSince.delete(id);
      for(const [id,peer] of this.peers){
        if(!guests.has(id)){
          peer.pc.close();
          this.peers.delete(id);
        }
      }
      for(const [id,player] of guests){
        if(!player.connected)continue;
        if(!this.guestCheckSince.has(id))this.guestCheckSince.set(id,performance.now());
        const peer=this.peers.get(id);
        if(!peer)this.offer(id);
        else if(!isOpen(peer)&&performance.now()>=peer.retryAt){
          // A reloaded guest needs fresh signaling. Keep the relay running
          // during the handshake and back off on networks that block RTC.
          peer.pc.close();this.offer(id,Math.min(90000,peer.retryDelay*2));
        }
      }
      if(lobby.stage==='run'){
        if(!this.run){
          if(!this.startAuthorized){
            this.request('action',this.payload({kind:'leave'})).catch(()=>{});
            this.end('The host’s browser was reloaded. Host a new lobby to play another expedition.');
            return;
          }
          this.startRun();
        }
        for(const player of this.run.players.values()){
          player.connected=player.id===this.session.id||Boolean(guests.get(player.id)?.connected);
        }
      }
    }
    if(lobby.stage==='lobby')this.onLobby(lobby);
    else if(!this.hosting&&!this.frameReady)this.onStatus('Waiting for the host’s game…');
  }

  startSolo({classId,difficulty,metaRanks,unlockedAbilityCards,chapter=1,difficultyProgress}){
    if(!([1,2].includes(chapter))||!["warden","ranger","hexer","shade","keeper"].includes(classId))throw new Error('This portfolio demo contains Hollowwood and Drowned Coast with five original heroes.');
    if(!chapterUnlocked(difficultyProgress,chapter))throw new Error(chapterRequirement(chapter));
    if(!difficultyUnlocked(difficultyProgress,chapter,difficulty))throw new Error(difficultyRequirement(difficulty));
    if(this.run||this.closed)throw new Error('An expedition is already active.');
    this.solo=true;this.hostId=this.session.id;
    this.lobby={stage:'run',host:this.session.id,id:this.session.id,difficulty,chapter,players:[{id:this.session.id,name:'Pilgrim',classId,connected:true,metaRanks,unlockedAbilityCards}]};
    this.startRun();
  }

  resumeSolo(run){
    if(this.run||this.closed||![1,2].includes(run.chapter)||run.partySize!==1||run.players.size!==1||!run.players.has(this.session.id))throw Error('Cannot resume this demo expedition.');
    this.solo=true;this.hostId=this.session.id;
    const p=run.players.get(this.session.id);
    this.lobby={stage:'run',host:p.id,id:p.id,difficulty:run.difficulty,chapter:run.chapter,players:[{id:p.id,name:p.name,classId:p.classId,connected:true}]};
    this.run=run;this.sealHistoryKey='halflight-demo-last-seals-v1:'+run.chapter+':1';
    if(this.waitForLevel)this.levelGate=new LevelGate(run,this.session.id);
    this.frameAt=performance.now();this.outputAt=0;this.localOutputAt=0;
    this.tickTimer=setInterval(()=>this.advance(),1000/60);this.advance();
  }
  startRun(){
    if(!this.solo||!([1,2].includes(this.lobby.chapter))||this.lobby.players.some(p=>!["warden","ranger","hexer","shade","keeper"].includes(p.classId)))throw Error("Demo supports solo Hollowwood or Drowned Coast with five original heroes.");
    const players=new Map(this.lobby.players.map(info=>{
      const extra=this.solo?null:info.id===this.session.id?this.unrealLoadout:this.guestLoadouts.get(info.id);
      const {metaRanks,unlockedAbilityCards}=info;
      return [info.id,{
        ...this.engine.createPlayer(info.id,info.name,info.classId),
        connected:info.connected,
        metaRanks:extra?sanitizeMetaRanks({...metaRanks,...extra.expansionRanks}):metaRanks,
        unlockedAbilityCards:extra?sanitizeAbilityUnlocks([...(unlockedAbilityCards??[]),...extra.expansionCards]):unlockedAbilityCards
      }];
    }));
    const seed=globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
    const chapter=this.lobby.chapter??1;this.sealHistoryKey='halflight-demo-last-seals-v1:'+chapter+':'+players.size;
    let previous='';try{previous=globalThis.localStorage?.getItem(this.sealHistoryKey)??'';}catch{}
    this.run=this.engine.createFreshRun?this.engine.createFreshRun(players,seed,1,null,this.lobby.difficulty,previous,chapter):this.engine.createRun(players,seed,1,null,this.lobby.difficulty,chapter);
    this.rememberSealLayout();
    if(this.waitForLevel)this.levelGate=new LevelGate(this.run,this.session.id);
    this.frameAt=performance.now();
    this.outputAt=0;
    this.localOutputAt=0;
    this.tickTimer=setInterval(()=>this.advance(),1000/60);
    this.advance();
  }

  apply(id,packet){
    const player=this.run?.players.get(id);
    if(!player?.connected)return;
    if((packet.runId&&packet.runId!==this.run.runId)||(!packet.runId&&this.run.cycle>1))return;
    if(this.levelGate){
      if(packet.kind==='levelReady')this.levelGate.acknowledge(this.run,id,packet.runId);
      return;
    }
    if(packet.kind==='giveGold'&&!GOLD_GIFTING_ENABLED)throw new Error('Gold gifting is currently disabled.');
    if(this.run.completed&&!['cycleAgain','cycleQuit'].includes(packet.kind))return;
    if(this.run.campfireVote&& !['input','campfireYes','campfireNo'].includes(packet.kind))throw new Error('The expedition is paused for the campfire vote.');
    if(packet.kind==='input'){
      if(packet.input&&typeof packet.input==='object'){
        this.engine.submitInput(this.run,player,packet.input);
        if(id!==this.session.id)this.inputAcks.set(id,{inputAck:packet.seq,inputAckAt:this.run.time});
      }
    }else if(packet.kind==='cycleAgain'||packet.kind==='cycleQuit'){
      if(!this.engine.voteCycle(this.run,player,packet.runId,packet.kind==='cycleAgain'))throw new Error('That victory vote has ended.');
    }else if(packet.kind==='campfireYes'||packet.kind==='campfireNo'){
      if(!this.engine.voteCampfire(this.run,player,packet.id,packet.kind==='campfireYes'))throw new Error('That campfire vote is no longer available.');
    }else if(['upgrade','shuffleUpgrade','dispelUpgrade'].includes(packet.kind)){
      const action=packet.kind==='upgrade'?'chooseUpgrade':packet.kind;
      if(!this.engine[action](this.run,player,packet.id))throw new Error('That card action is no longer available.');
    }else if(packet.kind==='equip'){
      if(!this.engine.equip(this.run,player,packet.id,packet.slot))throw new Error('The item cannot be equipped there.');
    }else if(packet.kind==='shrine'){
      if(packet.runId!==this.run.runId||!this.engine.acceptShrine(this.run,player,packet.id,packet.key))throw new Error('This offering is no longer available.');
    }else if(packet.kind==='buy'||packet.kind==='consume'){
      if(!this.engine[packet.kind](this.run,player,packet.id))throw new Error('That transaction is not available.');
    }else if(packet.kind==='giveGold'){
      if(!this.engine.giveGold(this.run,player,packet.to,packet.amount)){
        this.run.notes.push({id:this.run.next++,text:'Gold not sent. Check your balance and teammate.',player:id,at:this.run.time});
        throw new Error('Check your balance and teammate.');
      }
    }else if(packet.kind==='salvage'){
      if(!this.engine.salvage(this.run,player,packet.id))throw new Error('The item is no longer available.');
    }
  }

  receiveCommand(id,packet){
    if(!this.run||!packet||!Number.isSafeInteger(packet.seq)||packet.seq<=(this.lastCommand.get(id)??0))return;
    this.lastCommand.set(id,packet.seq);
    if((packet.runId&&packet.runId!==this.run.runId)||(!packet.runId&&this.run.cycle>1))return;
    if(this.levelGate&&packet.kind!=='levelReady')return;
    if(packet.kind==='input'&&packet.input){
      if(this.run.campfireVote||this.run.completed){this.guestInput.delete(id);return;}
      const inputs=this.guestInput.get(id)??[];
      const last=inputs.at(-1);
      if(packet.input.cancelCharge)inputs.length=0;
      else if(continuous(packet)&&continuous(last)&&packet.input.charge===last.input.charge)inputs.pop();
      if(inputs.length>=24)inputs.shift();
      inputs.push(packet);
      this.guestInput.set(id,inputs);
      return;
    }
    try{this.apply(id,packet);}catch{}
  }

  rememberSealLayout(){try{if(this.sealHistoryKey&&this.engine.sealLayoutKey)globalThis.localStorage?.setItem(this.sealHistoryKey,this.engine.sealLayoutKey(this.run));}catch{}}

  stateFor(player,shared){
    const ack=player.id===this.session.id?null:this.inputAcks.get(player.id)??{inputAck:0,inputAckAt:0};
    return {type:'run',...this.engine.snapshot(this.run,player,shared),...ack,...(this.levelGate?{levelLoad:this.levelGate.progress(this.run)}:null),frameSeq:++this.nextFrameSeq};
  }

  advance(){
    const now=performance.now();
    const elapsed=Math.min((now-this.frameAt)/1000,.1);
    this.frameAt=now;
    if(this.closed||!this.run||this.suspended)return;
    if(this.levelGate){
      if(this.levelGate.waiting(this.run,now)){
        this.sendSnapshots(now,true);
        return;
      }
      this.levelGate=null;
      this.localOutputAt=this.outputAt=0;
      // Publish the opening at time zero without replaying any loading time.
      this.sendSnapshots(now);
      return;
    }
    // Relay updates can contain several actions. Give each a simulation tick
    // before accepting the next cursor position.
    for(const [id,inputs] of this.guestInput){
      if(this.run.players.get(id)?.connected)this.apply(id,inputs.shift());
      else inputs.length=0;
      if(!inputs.length)this.guestInput.delete(id);
    }
    const beforeRun=this.run.runId;
    const vote=this.run.cycleVote,transitioning=vote&&!this.run.cycleQuit&&vote.required.length&&vote.required.every(id=>vote.yes.includes(id));
    if(transitioning)for(const p of this.run.players.values())if(!p.connected)this.retiredFrames.set(p.id,{...this.stateFor(p),cycleQuit:true});
    this.engine.tick(this.run,elapsed);
    if(this.run.runId!==beforeRun){
      this.rememberSealLayout();this.inputAcks.clear();
      if(this.waitForLevel)this.levelGate=new LevelGate(this.run,this.session.id,now);
      this.localOutputAt=this.outputAt=0;
    }
    if(this.run.campfireVote||this.run.completed||this.run.runId!==beforeRun)this.guestInput.clear();
    this.sendSnapshots(now,!!this.levelGate);
  }

  sendSnapshots(now,loading=false){
    const localDue=now>=this.localOutputAt,remoteDue=now>=this.outputAt;
    const shared=(localDue||remoteDue)?this.engine.sharedSnapshot?.(this.run):undefined;
    if(localDue){
      this.localOutputAt=now+(loading?150:12);
      const me=this.run.players.get(this.session.id);
      this.onState(this.stateFor(me,shared));
    }
    if(!remoteDue)return;
    this.outputAt=now+(loading?150:this.peers.size>=4?41:30);
    for(const [id,peer] of this.peers){
      const player=this.run.players.get(id);
      // Never serialize a snapshot already destined for an overloaded channel.
      if(frameWritable(peer,now)){
        if(player?.connected)sendFrame(peer,this.stateFor(player,shared),now);
        else if(this.retiredFrames.has(id))sendFrame(peer,{...this.retiredFrames.get(id),frameSeq:++this.nextFrameSeq},now);
      }
    }
  }

  receiveState(frame){
    if(!frame||frame.type!=='run'||frame.me!==this.session.id||!Number.isFinite(frame.time)||(frame.runId??null)===this.latestRunId&&frame.time<this.latestState)return;
    // Simulation time can be frozen while vote progress changes. A separate,
    // monotonic host counter orders snapshots on WebRTC and the relay alike.
    if(Number.isSafeInteger(frame.frameSeq)){
      if(frame.frameSeq<=this.latestStateSeq)return;
      this.latestStateSeq=frame.frameSeq;
    }else if(this.latestStateSeq>=0||frame.time<=this.latestState)return;
    this.latestState=frame.time;this.latestRunId=frame.runId??null;
    this.frameReady=true;
    this.onState(frame);
    this.onStatus(null);
  }

  acceptPeerFrame(peer,wire){
    if(wire?.codec!==1){
      if(wire?.type==='run'&&wire.me===this.session.id)peer.lastFrameAt=performance.now();
      this.receiveState(wire);return;
    }
    if(wire.me!==this.session.id||!Number.isSafeInteger(wire.frameSeq))return;
    const stream=peer.incoming??=new IncomingFrames();
    if(wire.frameSeq<=stream.ack)return;
    const frame=stream.decode(wire);
    send(peer,{frameAck:stream.ack});
    if(frame){
      peer.lastFrameAt=performance.now();
      if(this.pending.size)this.flushCommands(peer);
      this.receiveState(frame);
    }
  }

  receiveBinary(peer,data){
    if(this.hosting||!(data instanceof ArrayBuffer))return;
    readPacket(data).then(value=>{
      if(!this.closed&&peer===this.peers.get(this.hostId)&&value?.frame)this.acceptPeerFrame(peer,value.frame);
    }).catch(()=>{});
  }

  makePeer(id){
    if(typeof RTCPeerConnection!=='function')return null;
    try{
      const peer={pc:new RTCPeerConnection(RTC_OPTIONS),channel:null};
      this.peers.set(id,peer);
      return peer;
    }catch{return null;}
  }

  useChannel(id,peer,channel){
    peer.channel=channel;
    if('binaryType' in channel)channel.binaryType='arraybuffer';
    channel.onopen=()=>{
      peer.retryDelay=12000;
      if(!this.hosting){
        // Feature negotiation keeps older clients on their original single
        // reliable channel. They ignore this message and continue normally.
        send(peer,{framesProtocol:1,deltaProtocol:1,deflate:channel.binaryType==='arraybuffer'&&typeof DecompressionStream==='function'});
        this.flushCommands(peer);
      }
    };
    channel.onclose=()=>{
      if(this.closed||this.peers.get(id)!==peer)return;
      if(peer.lastFrameAt!==undefined||peer.established)peer.retryAt=performance.now()+500;
      if(this.pollTimer&&!this.polling)this.schedule(0);
    };
    channel.onmessage=event=>{
      if(this.closed||event.data?.length>MAX_MESSAGE)return;
      if(typeof event.data!=='string')return this.receiveBinary(peer,event.data);
      try{
        let data=event.data;
        if(!this.hosting&&(data[0]==='+'||data[0]==='=')){
          const assembled=(peer.parts??'')+data.slice(1);
          if(assembled.length>MAX_MESSAGE){peer.parts='';return;}
          if(data[0]==='+'){peer.parts=assembled;return;}
          peer.parts='';data=assembled;
        }
        const value=JSON.parse(data);
        if(this.hosting){
          if(value.framesProtocol===1){
            peer.established=true;
            if(value.deltaProtocol===1)peer.outgoing??=new OutgoingFrames();
            peer.deflate=!!peer.outgoing&&value.deflate===true&&typeof CompressionStream==='function';
            if(!peer.frames)try{this.useFrameChannel(peer,peer.pc.createDataChannel('halflight-frames-v1',{ordered:false,maxRetransmits:0}));}catch{}
          }else if(Number.isSafeInteger(value.frameAck)){
            peer.outgoing?.acknowledge(value.frameAck);
          }else this.receiveCommand(id,value.command);
        }else this.acceptPeerFrame(peer,value.frame);
      }catch{}
    };
  }

  useFrameChannel(peer,channel){
    peer.frames=channel;
    if('binaryType' in channel)channel.binaryType='arraybuffer';
    channel.onmessage=event=>{
      if(this.closed||this.hosting||event.data?.length>MAX_MESSAGE)return;
      if(typeof event.data!=='string')return this.receiveBinary(peer,event.data);
      try{this.acceptPeerFrame(peer,JSON.parse(event.data).frame);}catch{}
    };
  }

  async offer(id,retryDelay=18000){
    const peer=this.makePeer(id);
    if(!peer)return;
    peer.retryDelay=retryDelay;
    peer.retryAt=performance.now()+retryDelay;
    try{
      this.useChannel(id,peer,peer.pc.createDataChannel('vesperwake'));
      const signal=await localSignal(peer.pc,await peer.pc.createOffer());
      peer.offer=this.unrealLoadout?signalFor('offer',null,signal):signal;
    }catch{
      peer.pc.close();
    }
  }

  async applyAnswer(id,answer){
    const peer=this.peers.get(id);
    if(peer?.answerApplied||peer?.applying)return;
    if(this.unrealLoadout){
      if(this.guestLoadouts.has(id)&&(!peer?.offer||answer===peer.checkedAnswer))return;
      let hello;
      try{hello=descriptionFrom(answer,'answer');}catch{return;}
      const matches=hello.ruleset===RULESET;
      if(!this.guestLoadouts.has(id)||!!this.guestLoadouts.get(id)!==matches){
        this.guestLoadouts.set(id,matches?expansionLoadout(hello.expansionCards,hello.expansionRanks):null);
        if(this.lobby?.stage==='lobby')this.onLobby(this.lobby);
      }
      if(peer&&!hello.sdp)peer.checkedAnswer=answer;
      if(!matches||!hello.sdp||!peer?.offer)return;
    }
    if(!peer||!answer||peer.pc.signalingState!=='have-local-offer')return;
    try{
      peer.applying=true;
      await peer.pc.setRemoteDescription(descriptionFrom(answer,'answer'));
      peer.answerApplied=true;
    }catch{}
    finally{peer.applying=false;}
  }

  async acceptOffer(offer){
    const previous=this.peers.get(this.hostId);
    if(previous?.remoteOffer===offer||isOpen(previous)&&!this.relay)return;
    if(this.unrealLoadout){
      if(this.hostConfirmed&&offer===this.relayOffer)return;
      let hello;
      try{hello=descriptionFrom(offer,'offer');}catch{return;}
      if(hello.ruleset!==RULESET){this.rejectVersion();return;}
      if(!this.hostConfirmed){
        this.hostConfirmed=true;
        if(this.lobby?.stage==='lobby')this.onLobby(this.lobby);
      }
      if(!hello.sdp)return;
    }
    previous?.pc.close();
    const peer=this.makePeer(this.hostId);
    if(!peer)return;
    try{
      peer.remoteOffer=offer;
      peer.pc.ondatachannel=event=>event.channel.label==='halflight-frames-v1'?this.useFrameChannel(peer,event.channel):this.useChannel(this.hostId,peer,event.channel);
      await peer.pc.setRemoteDescription(descriptionFrom(offer,'offer'));
      const signal=await localSignal(peer.pc,await peer.pc.createAnswer());
      peer.answer=this.unrealLoadout?signalFor('answer',this.unrealLoadout,signal):signal;
    }catch{
      peer.pc.close();
    }
  }
}
