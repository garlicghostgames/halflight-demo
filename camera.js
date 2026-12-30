import {ISO_TILE_X,ISO_TILE_Y} from './isometric-movement.js?build=portfolio-demo-inventory-128';

export const CAMERA_ZOOM=1.65;

// Both the arrival pass and gameplay use the same world-pixel viewport.
// Thumb controls and the objective layer remain at native screen scale.
export function cameraScale(width,height,touch=false){
  const short=Math.min(width,height),long=Math.max(width,height);
  if(!touch&&(short>=630||long>=1150)){
    return CAMERA_ZOOM*Math.max(1.45,width/1600,height/900);
  }
  // Show more of the arena around the thumb controls. The farthest corner
  // must still be inside the 42-tile snapshot, especially on tall phones.
  // Inverse projection gives the tile distance from the hero at (50%,51%).
  const corner=Math.hypot(.5*width/ISO_TILE_X,.51*height/ISO_TILE_Y)/Math.SQRT2;
  return Math.max(.64,short/536,long/1152,corner/41.5);
}
