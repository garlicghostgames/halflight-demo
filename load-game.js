import {useMobileBudget} from './mobile-performance.js?build=portfolio-demo-shoreline-127';
import {illustrations as originalIllustrations, titleArt, soundFiles, loadAudio} from './game-assets.js?build=portfolio-demo-shoreline-127';

const illustrations=[...originalIllustrations,...titleArt.slice(-2),'./ue-cards-skills.png'];
const byId=id=>document.getElementById(id);
const screen=byId('loading-screen'),retry=byId('load-retry');
const mobile=useMobileBudget();
// On touch devices, stream music through the existing HTMLAudio player rather
// than retaining every compressed soundtrack blob before play.
const startupSounds=mobile?soundFiles.filter(url=>!url.startsWith('./music/')):soundFiles;
const loaded=new Map(),total=illustrations.length+startupSounds.length+2;
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
let phase='',finished=0;
function report(message,advance=0){
 finished+=advance;
 const percent=Math.floor(finished*100/total);
 byId('load-progress').value=percent;
 byId('load-percent').textContent=percent+'%';
 if(message!==phase){phase=message;byId('load-message').textContent=message}
}
async function loadImage(url,signal){
 const image=new Image();
 image.src=url;
 const timeout=new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
 await Promise.race([image.decode(),timeout]);
 if(!image.naturalWidth)throw Error('Image unavailable');
 return image;
}
async function batch(urls,task,message){
 const queue=urls.filter(url=>!loaded.has(url)),errors=[];
 report(message);
 async function worker(){
  while(queue.length){
   const url=queue.shift();
   for(let attempt=0;attempt<2;attempt++){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
    try{
     const resource=await task(url,controller.signal);loaded.set(url,mobile?true:resource);
     report(message,1);break;
    }catch(err){if(attempt===1){errors.push(url);console.warn('Asset unavailable',url,err)}}
    finally{clearTimeout(timer)}
   }
  }
 }
 await Promise.all(Array.from({length:mobile?3:6},worker));
 if(errors.length)throw Error(errors.length+' '+(errors.length===1?'file failed':'files failed')+' to load');
}
async function start(){
 retry.hidden=true;
 try{
  // Decode the original sheets first, so retrying a failed image cannot leave
  // an already-initialized character atlas with an empty source.
  await batch(illustrations,loadImage,'Preparing the realms…');
  await Promise.all([import('./simulation.js?build=portfolio-demo-shoreline-127'),import('./art.js?build=portfolio-demo-shoreline-127').then(a=>a.artReady),document.fonts.ready]);
  const missing=[...document.querySelectorAll('link[rel="stylesheet"]')].some(link=>!link.sheet);
  if(missing)throw Error('Menu styles unavailable');
  finished=loaded.size+1;
  await batch(startupSounds,loadAudio,'Loading music and sounds…');
  report('Gathering the heroes…');
  await import('./client.js?build=portfolio-demo-shoreline-127');
  await frame();await frame();
  report('Ready',1);
  await frame();
  document.getElementById('front').inert=false;
  delete document.body.dataset.loading;
  screen.remove();
 }catch(error){
  console.error('Halflight startup failed',error);
  const resumable=error.message.endsWith('to load');
  report(resumable?error.message:'Could not start Halflight');
  retry.hidden=false;
  retry.onclick=()=>resumable?start():location.reload();
 }
}
start();
