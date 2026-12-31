import {drawTemplePortalLight} from './temple-portal-light.js?build=portfolio-demo-moonlit-133';
const cavePalette={a:'#74cfdf',b:'#6259b4',c:'#e5f8ff'};
// Shared feathered doorway effect. Only Underroot entrance and exit call this.
export function caveVortex(c,x,y,rx,ry,t,polygon){
  return drawTemplePortalLight(c,{x,y,w:rx,h:ry,polygon,t,palette:cavePalette,key:'underroot-door'});
}
