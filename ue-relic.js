// One resident sheet. All dimensions below are logical map pixels at 2x detail.
const sheet=typeof Image==='function'?new Image():null;
let available=false;
export const relicReady=sheet?new Promise(done=>{
 sheet.onload=()=>{available=sheet.naturalWidth===2048;done(available)};
 sheet.onerror=()=>done(false);
 sheet.src='./ue-relic.png';
}):Promise.resolve(false);
const themes={forest:0,cave:1,temple:2,coast:3,salt:4};
const sigil={root:0,tide:1,ember:2,briar:3,echo:4,ash:5,frost:6};
const regions={forest:0,cave:1,coast:2};
export function camp(c,x,y,t,zone,spent){
 if(!available)return false;
 const i=themes[zone]??0;
 x=Math.round(x*2)*.5;y=Math.round(y*2)*.5;
 c.drawImage(sheet,i*125,640+68*Number(!!spent),124,68,x-31,y-20,62,34);
 if(!spent){
  const k=(Math.floor(t*20)%24+24)%24;
  c.drawImage(sheet,k%12*164,790+(k>=12?176:0),164,176,x-41,y-60,82,88);
 }
 return true;
}
export function ward(c,id,x,y){
 if(!available)return false;
 c.drawImage(sheet,1140+(sigil[id]??7)*80,446,80,96,x-20,y-45,40,48);
 return true;
}
export function keyCrest(c,y,n){
 if(available)c.drawImage(sheet,1140+(n-1)*100,544,100,96,-25,y-19,50,48);
}
export function watch(c,frame){
 if(!available)return false;
 c.drawImage(sheet,(frame&3)*284,264,284,376,-71,-158,142,188);
 return true;
}
export function vesselHD(c,box,x,y){
 if(!available)return false;
 c.drawImage(sheet,1140+(themes[box.zone]??0)*80,box.kind==='barrel'?264:352,80,88,Math.round(x)-20,Math.round(y)-39,40,44);
 return true;
}
export function offerings(zone){
 return available&&Object.hasOwn(regions,zone)?sheet:null;
}
export function shrineBase(c,zone,spent){
 if(!available||!Object.hasOwn(regions,zone))return false;
 c.drawImage(sheet,regions[zone]*480+240*Number(!!spent),0,240,260,-60,-112,120,130);
 return true;
}