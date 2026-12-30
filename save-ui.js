import {SAVE_MAX_BYTES,makePortableSave,readPreviousBackup,parsePortableSave,replacePortableSave,saveSummary} from './portable-save.js?build=portfolio-demo-shoreline-127';
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const num=n=>n.toLocaleString();
const fields=[['balance','Lightshards'],['boons','Boon ranks'],['cards','Card unlocks'],['classes','Playable classes'],['firstClears','Class first clears'],['chapterClears','Difficulty clears'],['radiance','Radiance carry']];
function download(save,label='halflight-demo-save'){
 const data=new Blob([JSON.stringify(save,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(data),link=document.createElement('a');
 link.href=url;link.download=label+'-'+save.createdAt.slice(0,10)+'.halflight';link.hidden=true;
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function renderTotals(container,save){
 const values=saveSummary(save);
 container.replaceChildren(...fields.map(([key,label])=>{const box=node('div','save-stat');box.append(node('small',null,label),node('strong',null,num(values[key])));return box;}));
}
export function createSaveManager({storage,locks,profile,allowed,waitForProgress,onApplied}){
 const $=id=>document.getElementById(id),status=$('save-status'),file=$('save-file'),preview=$('save-preview');
 let incoming=null,busy=false;
 const available=()=>!busy&&allowed();
 const setStatus=(message,error=false)=>{status.textContent=message;status.dataset.error=String(error);};
 const current=()=>makePortableSave(profile());
 const updateControls=()=>{
  $('save-export').disabled=!available();$('save-import').disabled=!available();
  $('save-confirm').disabled=!available()||!incoming;$('save-cancel').disabled=busy;
  $('save-previous').hidden=!readPreviousBackup(storage);$('save-previous').disabled=!available();
 };
 const refresh=()=>{renderTotals($('save-current-totals'),current());updateControls();};
 const cancel=()=>{incoming=null;file.value='';preview.hidden=true;updateControls();};
 const open=()=>{cancel();setStatus('');refresh();};
 $('save-export').onclick=async()=>{
  if(!available())return;busy=true;updateControls();
  try{await waitForProgress();if(!allowed())throw Error('Return to the main menu before exporting.');download(current());setStatus('Save downloaded. Transfer this file to your other device and import it there.');}
  catch(error){setStatus(error.message||'The save could not be downloaded.',true);}
  finally{busy=false;refresh();}
 };
 $('save-previous').onclick=()=>{
  if(!available())return;const previous=readPreviousBackup(storage);
  if(previous){download(previous,'halflight-demo-previous-save');setStatus('Your pre-import backup has been downloaded.');}
 };
 $('save-import').onclick=()=>{if(available()){file.value='';file.click();}};
 file.onchange=async()=>{
  if(!available())return;const chosen=file.files?.[0];if(!chosen)return;
  cancel();setStatus('');
  if(chosen.size>SAVE_MAX_BYTES){setStatus('Save file is too large (64 KB maximum).',true);return;}
  busy=true;updateControls();
  try{
   await waitForProgress();const candidate=parsePortableSave(await chosen.text());
   if(!allowed())throw Error('Return to the main menu before importing.');
   incoming=candidate;
   renderTotals($('save-preview-current'),current());renderTotals($('save-preview-incoming'),candidate);
   $('save-preview-name').textContent=chosen.name;$('save-preview-date').textContent=new Date(candidate.createdAt).toLocaleString();
   preview.hidden=false;setStatus('Review the imported progress before replacing anything.');$('save-cancel').focus({preventScroll:true});
  }catch(error){incoming=null;preview.hidden=true;setStatus(error.message||'The save could not be read.',true);}
  finally{busy=false;updateControls();}
 };
 $('save-cancel').onclick=()=>{cancel();setStatus('Import cancelled. Your progress is unchanged.');$('save-import').focus({preventScroll:true});};
 $('save-confirm').onclick=async()=>{
  if(!available()||!incoming)return;busy=true;updateControls();
  try{
   await waitForProgress();if(!allowed())throw Error('Return to the main menu before importing.');
   await replacePortableSave(storage,locks,incoming,allowed);
   onApplied();cancel();setStatus('Progress replaced successfully. Your previous progress is available under Previous backup.');
   $('save-export').focus({preventScroll:true});
  }catch(error){setStatus(error.message||'Import failed. Your progress was not replaced.',true);}
  finally{busy=false;refresh();}
 };
 return {open,refresh,cancel,get busy(){return busy;}};
}