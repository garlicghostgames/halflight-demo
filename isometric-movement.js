// Isometric tile projection (shared by input, authoritative player locomotion
// and rendering). Preserve the original horizontal screen speed as reference.
export const ISO_TILE_X=17,ISO_TILE_Y=9;
export const ISO_HORIZONTAL_PIXELS=Math.SQRT2*ISO_TILE_X;
export function projectMovement(x,y){return {x:(x-y)*ISO_TILE_X,y:(x+y)*ISO_TILE_Y};}
// Direction from an on-screen digital, analog or touch vector. Send a unit
// world direction times the same input magnitude instead of oversized axes.
export function screenToWorldInput(x,y){
 const magnitude=Math.min(1,Math.hypot(x,y));if(!magnitude)return {x:0,y:0};
 const vertical=y*ISO_TILE_X/ISO_TILE_Y,wx=x+vertical,wy=vertical-x;
 const length=Math.hypot(wx,wy);return {x:wx/length*magnitude,y:wy/length*magnitude};
}
// Host normalizes the received world direction in submitInput; then this
// correction converts the isometric angle into equal projected movement.
export function equalScreenMovement(x,y){
 const length=Math.hypot(x,y);if(!length)return {x:0,y:0};
 const projected=projectMovement(x,y),screenLength=Math.hypot(projected.x,projected.y);
 const scale=ISO_HORIZONTAL_PIXELS*length/screenLength;
 return {x:x*scale,y:y*scale};
}
export function collisionSteps(x,y,maximum=.19){return Math.max(1,Math.ceil(Math.hypot(x,y)/maximum));}
