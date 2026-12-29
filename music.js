import { migrateStorage } from './branding.js?build=portfolio-demo-mobile-122';
import { audioSource } from './game-assets.js?build=portfolio-demo-mobile-122';
import { SCORE, pickTake, titleShuffle } from './score.js?build=portfolio-demo-mobile-122';

let gain=.32;
const volumeInput=document.getElementById('music-volume'),volumeValue=document.getElementById('music-volume-value');
const player=document.getElementById('music-player'),trackName=document.getElementById('track-name');
const play=document.getElementById('music-play'),skip=document.getElementById('music-skip'),mute=document.getElementById('music-mute');
const tracks=new Set();
const buttons=[...document.querySelectorAll('[data-music-toggle]')];
let enabled=true;
migrateStorage(localStorage,['music','music-volume']);
try{
  enabled=localStorage.getItem('halflight-demo-music')!=='off';
  const saved=localStorage.getItem('halflight-demo-music-volume');
  if(saved!==null&&Number.isFinite(Number(saved)))gain=Math.max(.01,Math.min(1,Number(saved)));
}catch{}
const nextTitle=titleShuffle();
let scene='menu',take=null,unlocked=false,paused=false,current=null,pending=null;
const titles={menu:'Main theme',forest:'Hollowwood',coast:'Drowned Coast',cinder:'Cinder March'};
function trackLabel(url){
  const match=url?.match(/\/([a-z-]+)-([12])\.mp3$/);
  return match&&titles[match[1]]?titles[match[1]]+' '+(match[2]==='1'?'I':'II'):'Music';
}
function label(button,value){
  button.title=value;
  button.setAttribute('aria-label',value);
}

function syncButtons(){
  const playing=!paused&&!!(current||pending);
  player.dataset.playing=String(playing);
  player.dataset.muted=String(!enabled);
  const title=trackLabel(take);
  if(trackName.textContent!==title)trackName.textContent=title;
  player.title=title;
  label(play,playing?'Pause music':'Play music');
  label(mute,enabled?'Mute music':'Unmute music');
  volumeInput.value=String(enabled?Math.round(gain*100):0);
  volumeValue.textContent=volumeInput.value+'%';
  for(const button of buttons){
    button.hidden=!Object.keys(SCORE).length;
    button.textContent=enabled&&playing?'Mute music':'Play music';
    button.setAttribute('aria-pressed',String(enabled&&playing));
  }
}

function fade(audio,to,stop=false){
  if(!audio)return;
  clearInterval(audio.scoreTimer);
  const from=audio.scoreLevel??0,start=performance.now();
  audio.scoreTimer=setInterval(()=>{
    const t=Math.min(1,(performance.now()-start)/750);
    audio.scoreLevel=from+(to-from)*t;
    audio.volume=audio.scoreLevel*gain;
    if(t===1){
      clearInterval(audio.scoreTimer);
      if(stop){audio.pause();tracks.delete(audio);}
    }
  },35);
}

function stop(track){
  track.scoreRequest=null;
  clearInterval(track.scoreTimer);
  track.pause();
  tracks.delete(track);
}

function choose(previous){
  return scene==='menu'?nextTitle(previous):pickTake(SCORE[scene]??SCORE.forest,previous);
}

function advance(){
  unlocked=true;
  take=choose(take);
  if(paused){
    if(current)stop(current);
    current=null;
    syncButtons();
  }else playScene();
}

function pauseMusic(){
  paused=true;
  // Only retain the current song. A fading predecessor must never resume.
  for(const track of tracks)stop(track);
  pending=null;
  syncButtons();
}

function playScene(){
  if(!unlocked||paused)return;
  if(!take)take=choose(current?.scoreUrl);
  if(pending&&pending.scoreUrl!==take){
    stop(pending);
    pending=null;
  }
  if(!take||pending||current?.scoreUrl===take&&!current.paused)return;
  const resume=current?.scoreUrl===take;
  const next=resume?current:new Audio(audioSource(take));
  if(!resume){
    next.scoreUrl=take;
    next.loop=scene!=='menu'&&SCORE[scene]?.length===1;
    next.addEventListener('ended',()=>{
      if(current!==next||paused)return;
      clearInterval(next.scoreTimer);
      tracks.delete(next);
      current=null;
      if(take===next.scoreUrl)advance();
    },{once:true});
  }
  next.muted=!enabled;
  next.volume=0;next.scoreLevel=0;
  tracks.add(next);
  pending=next;
  const request=next.scoreRequest=Symbol();
  syncButtons();
  next.play().then(()=>{
    if(pending!==next||next.scoreRequest!==request)return;
    pending=null;
    // Rapid skips keep just the newest pair in the crossfade.
    for(const track of tracks)if(track!==current&&track!==next)stop(track);
    if(current!==next)fade(current,0,true);
    current=next;
    fade(next,1);
    syncButtons();
  }).catch(()=>{
    if(pending!==next||next.scoreRequest!==request)return;
    pending=null;
    stop(next);
    if(current===next)current=null;
    take=current?.scoreUrl??null;
    unlocked=false;
    syncButtons();
  });
}

export function setScoreScene(next){
  if(next!==scene){
    scene=next;
    if(paused){if(current)stop(current);current=null;}
    take=null;
    syncButtons();
  }
  playScene();
}

function unlock(event){
  if(unlocked||!enabled||event.target.closest?.('#music-player,[data-music-toggle]'))return;
  unlocked=true;
  playScene();
}

function applyMusicVolume(percent){
  enabled=percent>0;
  if(enabled){
    unlocked=true;
    gain=Math.max(.01,Math.min(1,percent/100));
  }
  // Mute leaves the playback position, shuffle and sound effects untouched.
  for(const track of tracks){
    track.muted=!enabled;
    track.volume=(track.scoreLevel??0)*gain;
  }
  if(enabled)playScene();
  try{localStorage.setItem('halflight-demo-music',enabled?'on':'off');localStorage.setItem('halflight-demo-music-volume',String(gain));}catch{}
  syncButtons();
}
volumeInput.addEventListener('input',()=>applyMusicVolume(Number(volumeInput.value)));
play.addEventListener('click',()=>{
  if(!paused&&(current||pending)){pauseMusic();return;}
  paused=false;unlocked=true;
  playScene();
});
skip.addEventListener('click',advance);
mute.addEventListener('click',()=>applyMusicVolume(enabled?0:Math.round(gain*100)));
for(const button of buttons)button.addEventListener('click',()=>{
  const silence=enabled&&!paused&&(current||pending);
  paused=false;
  applyMusicVolume(silence?0:Math.round(gain*100));
});
document.addEventListener('pointerdown',unlock,true);
document.addEventListener('keydown',unlock,true);
syncButtons();
