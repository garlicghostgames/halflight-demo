// One outline for boss cues on snow, lava and dark masonry. The backdrop
// supplies contrast. Progress changes inside the footprint, never its size.
export const warning={
 shadow:'#211824df', danger:'#dd886e', closing:'#efbd87',
 safe:'#75c4ac', safeEdge:'#aed7bd', under:'#102c32e6'
};
export function lineCue(c,color=warning.danger,width=1.55,base=warning.shadow){
 c.save();c.lineJoin='round';c.lineCap='round';
 c.strokeStyle=base;c.lineWidth=width+2.25;c.stroke();
 c.strokeStyle=color;c.lineWidth=width;c.stroke();c.restore();
}
export function volley(c,progress){
 c.save();c.setLineDash([4,5]);c.lineDashOffset=0;
 lineCue(c,progress>.76?warning.closing:warning.danger,1.25);
 c.restore();
}
export function impactCircle(c,p,rx,ry,progress){
 c.save();c.translate(p.x,p.y);
 c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);
 c.fillStyle=progress>.8?'#ac483d75':'#a342464e';c.fill();
 lineCue(c,progress>.8?warning.closing:warning.danger);
 const left=Math.max(0,1-progress);
 if(left>.025){
  c.beginPath();c.ellipse(0,0,rx*left,ry*left,0,0,Math.PI*2);
  c.strokeStyle='#edbf91ca';c.lineWidth=1.35;c.stroke();
 }
 c.restore();
}
