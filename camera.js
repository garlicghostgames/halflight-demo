import {ISO_TILE_X,ISO_TILE_Y} from './isometric-movement.js?build=portfolio-demo-moonlit-133';

export const CAMERA_ZOOM=1.65;
export const CAMERA_ZOOM_DEFAULT=100,CAMERA_ZOOM_MIN=65,CAMERA_ZOOM_MAX=150,CAMERA_ZOOM_STEP=5;
// Authoritative snapshots have a 42-tile radius; keep the original 0.5-tile
// edge allowance for rounded viewport dimensions and camera quantization.
export const CAMERA_SAFE_RADIUS=41.5;
const CAMERA_ZOOM_KEY='halflight-demo-camera-zoom-v1';

export function normalizeCameraZoom(value){
  if(value===null||value===undefined||String(value).trim()===''||!Number.isFinite(Number(value)))return CAMERA_ZOOM_DEFAULT;
  return Math.max(CAMERA_ZOOM_MIN,Math.min(CAMERA_ZOOM_MAX,Math.round(Number(value)/CAMERA_ZOOM_STEP)*CAMERA_ZOOM_STEP));
}
function readPreference(){
  try{return normalizeCameraZoom(globalThis.localStorage?.getItem(CAMERA_ZOOM_KEY));}catch{return CAMERA_ZOOM_DEFAULT;}
}
let preferredZoom=readPreference(),revision=0;
const listeners=new Set();
function updatePreference(value){
  const next=normalizeCameraZoom(value);
  if(next===preferredZoom)return;
  preferredZoom=next;revision++;
  for(const listener of listeners)listener();
}
export function cameraZoomPreference(){return preferredZoom;}
export function cameraZoomRevision(){return revision;}
export function setCameraZoomPreference(value){
  updatePreference(value);
  try{globalThis.localStorage?.setItem(CAMERA_ZOOM_KEY,String(preferredZoom));}catch{}
  return preferredZoom;
}
globalThis.addEventListener?.('storage',e=>{
  if(e.key===CAMERA_ZOOM_KEY||e.key===null)updatePreference(readPreference());
});

// Both the arrival pass and gameplay use the same world-pixel viewport.
// Thumb controls, minimap and objective layer remain at native screen scale.
// The original camera is 100%; the adjustable range can only see within the
// *existing* snapshot. A tall portrait viewport may already be at the floor.
export function cameraZoomBounds(width,height,touch=false){
  width=Math.max(1,Number(width)||1);height=Math.max(1,Number(height)||1);
  const short=Math.min(width,height),long=Math.max(width,height);
  const corner=Math.hypot(.5*width/ISO_TILE_X,.51*height/ISO_TILE_Y)/Math.SQRT2;
  const safeScale=corner/CAMERA_SAFE_RADIUS;
  const oldScale=!touch&&(short>=630||long>=1150)?
    CAMERA_ZOOM*Math.max(1.45,width/1600,height/900):
    Math.max(.64,short/536,long/1152,safeScale);
  const base=Math.max(oldScale,safeScale);
  const min=Math.max(CAMERA_ZOOM_MIN,Math.min(CAMERA_ZOOM_DEFAULT,Math.ceil((100*safeScale/base-1e-9)/CAMERA_ZOOM_STEP)*CAMERA_ZOOM_STEP));
  return {base,min,max:CAMERA_ZOOM_MAX};
}
export function cameraScale(width,height,touch=false,value=preferredZoom){
  const {base,min}=cameraZoomBounds(width,height,touch);
  return base*(Math.max(min,normalizeCameraZoom(value))/100);
}

// Reuse the existing range and ornate plain-button visual language, and
// update the allowed zoom-out range when a device rotates/resizes. The saved
// preference is not overwritten just because the current display needs a
// tighter clamp: rotating back restores the user's chosen framing.
export function mountCameraZoomSetting(parent){
  if(!parent||parent.querySelector('#camera-zoom'))return;
  const doc=parent.ownerDocument,view=doc.defaultView,scene=doc.getElementById('scene');
  const touch=view.matchMedia('(pointer: coarse)');
  const label=doc.createElement('label');label.className='volume-setting';label.htmlFor='camera-zoom';
  const name=doc.createElement('span');name.textContent='Camera zoom';
  const input=doc.createElement('input');input.id='camera-zoom';input.type='range';input.step=String(CAMERA_ZOOM_STEP);
  input.setAttribute('aria-describedby','camera-zoom-note');
  const output=doc.createElement('output');output.id='camera-zoom-value';output.htmlFor=input.id;
  label.append(name,input,output);
  const reset=doc.createElement('button');reset.type='button';reset.className='plain';reset.id='camera-zoom-reset';reset.textContent='Reset camera zoom';
  const note=doc.createElement('p');note.id='camera-zoom-note';note.className='hf-settings-note';
  parent.append(label,reset,note);
  function sync(){
    const width=scene?.clientWidth||view.innerWidth,height=scene?.clientHeight||view.innerHeight;
    const {min,max}=cameraZoomBounds(width,height,touch.matches);
    input.min=String(min);input.max=String(max);
    const value=Math.max(min,cameraZoomPreference());
    input.value=String(value);output.value=value+'%';
    input.setAttribute('aria-valuetext',value+' percent zoom');
    reset.disabled=cameraZoomPreference()===CAMERA_ZOOM_DEFAULT;
    const text=min===CAMERA_ZOOM_DEFAULT?
      '100% is the original view and the widest safe view on this display.':
      '100% is the original view. The safe range on this display is '+min+'–'+max+'%.';
    if(note.textContent!==text)note.textContent=text;
  }
  input.addEventListener('input',()=>{setCameraZoomPreference(input.value);sync();});
  reset.addEventListener('click',()=>{setCameraZoomPreference(CAMERA_ZOOM_DEFAULT);sync();});
  listeners.add(sync);
  view.addEventListener('resize',sync);
  touch.addEventListener?.('change',sync);
  if(scene&&view.ResizeObserver)new view.ResizeObserver(sync).observe(scene);
  sync();
  return {input,reset,sync};
}
