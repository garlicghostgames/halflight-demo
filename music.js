import { migrateStorage } from './branding.js?build=portfolio-demo-shoreline-127';
import { audioSource } from './game-assets.js?build=portfolio-demo-shoreline-127';
import { SCORE, pickTake, titleShuffle } from './score.js?build=portfolio-demo-shoreline-127';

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


/* Front-menu volume popover uses the authoritative score gain, not another audio state. */
const menuVolumeButton=document.createElement('button');
menuVolumeButton.type='button';menuVolumeButton.id='music-menu-volume';menuVolumeButton.setAttribute('aria-label','Music volume');menuVolumeButton.title='Music volume';menuVolumeButton.setAttribute('aria-expanded','false');menuVolumeButton.setAttribute('aria-controls','music-volume-popup');
menuVolumeButton.append(mute.querySelector('svg').cloneNode(true));
const volumePopup=document.createElement('div');volumePopup.id='music-volume-popup';volumePopup.hidden=true;
const menuSlider=document.createElement('input');menuSlider.type='range';menuSlider.id='menu-music-volume';menuSlider.min='0';menuSlider.max='100';menuSlider.step='1';menuSlider.setAttribute('aria-label','Music volume');
const menuVolumeValue=document.createElement('output');menuVolumeValue.htmlFor=menuSlider.id;
const menuVolumeLabel=document.createElement('label');menuVolumeLabel.htmlFor=menuSlider.id;menuVolumeLabel.textContent='Music volume';volumePopup.append(menuVolumeLabel,menuSlider,menuVolumeValue);player.append(menuVolumeButton,volumePopup);

let volumeCloseTimer=0,draggingVolume=false,keyboardVolume=false,lastMenuPointer=-Infinity,closingVolume=false;
let volumeMouse=null;
function noteVolumePointer(e){if(Number.isFinite(e.clientX)&&Number.isFinite(e.clientY))volumeMouse={x:e.clientX,y:e.clientY}}
const volumeZone=()=>{if(!volumeMouse)return menuVolumeButton.matches(':hover')||volumePopup.matches(':hover');return [menuVolumeButton,volumePopup].some(el=>{const b=el.getBoundingClientRect();return b.width>0&&b.height>0&&volumeMouse.x>=b.left-4&&volumeMouse.x<=b.right+4&&volumeMouse.y>=b.top-3&&volumeMouse.y<=b.bottom+3})};
function stopVolumeTimer(){clearTimeout(volumeCloseTimer);volumeCloseTimer=0}
function openMenuVolume(focus=false){if(!player.closest('#front'))return;stopVolumeTimer();volumePopup.hidden=false;player.dataset.volumeExpanded='true';menuVolumeButton.setAttribute('aria-expanded','true');if(focus){keyboardVolume=true;menuSlider.focus({preventScroll:true})}}
function closeMenuVolume(focus=false){stopVolumeTimer();draggingVolume=false;keyboardVolume=false;closingVolume=true;volumePopup.hidden=true;delete player.dataset.volumeExpanded;menuVolumeButton.setAttribute('aria-expanded','false');if((focus||document.activeElement===menuSlider)&&menuVolumeButton.getClientRects().length)menuVolumeButton.focus({preventScroll:true});closingVolume=false}
function scheduleVolumeClose(){stopVolumeTimer();volumeCloseTimer=setTimeout(()=>{if(!draggingVolume&&!keyboardVolume&&!volumeZone())closeMenuVolume()},160)}
for(const n of [menuVolumeButton,volumePopup]){
 n.addEventListener('pointerenter',e=>{noteVolumePointer(e);if(e.pointerType==='mouse'||e.pointerType==='pen')openMenuVolume()});
 n.addEventListener('pointerleave',scheduleVolumeClose);
}
menuVolumeButton.addEventListener('focus',()=>{if(!closingVolume&&performance.now()-lastMenuPointer>500){keyboardVolume=true;openMenuVolume()}});
menuVolumeButton.addEventListener('pointerdown',()=>{lastMenuPointer=performance.now();keyboardVolume=false;openMenuVolume()});
menuVolumeButton.addEventListener('click',e=>{if(e.detail===0){openMenuVolume(true)}else openMenuVolume()});
menuSlider.addEventListener('pointerdown',()=>{lastMenuPointer=performance.now();keyboardVolume=false;draggingVolume=true;stopVolumeTimer()});
document.addEventListener('pointermove',e=>{noteVolumePointer(e);if(!volumePopup.hidden&&!draggingVolume&&!keyboardVolume&&!volumeZone()&&!volumeCloseTimer)scheduleVolumeClose()},true);
for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{noteVolumePointer(e);if(draggingVolume){draggingVolume=false;scheduleVolumeClose()}},true);
menuSlider.addEventListener('input',()=>applyMusicVolume(Number(menuSlider.value),false));
document.addEventListener('pointerdown',e=>{if(!volumePopup.hidden&&!player.contains(e.target))closeMenuVolume()},true);
document.addEventListener('keydown',e=>{if(!volumePopup.hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeMenuVolume(true)}},true);
window.hfCloseMenuMusicVolume=()=>{if(volumePopup.hidden)return false;closeMenuVolume(true);return true};
player.addEventListener('focusout',e=>{if(!volumePopup.hidden&&e.relatedTarget&&!player.contains(e.relatedTarget)){keyboardVolume=false;scheduleVolumeClose()}});
const frontTabs=document.querySelector('.front-tabs');if(frontTabs)new MutationObserver(()=>closeMenuVolume()).observe(frontTabs,{subtree:true,attributes:true,attributeFilter:['aria-selected']});

const menuDialog=document.getElementById('controls'),gameScreen=document.getElementById('play');
const closeOffMenu=()=>{if(menuDialog?.open||gameScreen&&!gameScreen.hidden||!player.closest('#front'))closeMenuVolume()};
if(menuDialog)new MutationObserver(closeOffMenu).observe(menuDialog,{attributes:true,attributeFilter:['open']});
if(gameScreen)new MutationObserver(closeOffMenu).observe(gameScreen,{attributes:true,attributeFilter:['hidden']});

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
  volumeValue.textContent=volumeInput.value+'%'; menuSlider.value=volumeInput.value;menuVolumeValue.textContent=volumeValue.textContent;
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
    take=current?.scoreUrl??take;
    unlocked=false;
    syncButtons();
  });
}

export function setScoreScene(next){
  if(next!==scene){
    scene=next;
    if(paused){if(current)stop(current);current=null;}
    take=next==='menu'?choose(current?.scoreUrl):null;
    syncButtons();
  }
  playScene();
}

function unlock(event){
  if(unlocked||!enabled||event.target.closest?.('#music-player,[data-music-toggle]'))return;
  unlocked=true;
  playScene();
}

function applyMusicVolume(percent,start=true){
  enabled=percent>0;
  if(enabled){
    if(start)unlocked=true;
    gain=Math.max(.01,Math.min(1,percent/100));
  }
  // Mute leaves the playback position, shuffle and sound effects untouched.
  for(const track of tracks){
    track.muted=!enabled;
    track.volume=(track.scoreLevel??0)*gain;
  }
  if(enabled&&start)playScene();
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
take=choose(null);
syncButtons();
