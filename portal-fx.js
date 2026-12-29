// A bright, rotating vortex fills the aperture, not the surrounding masonry.
export function caveVortex(c,x,y,rx,ry,t){
  c.save();c.translate(x,y);c.scale(rx,ry);
  const opacity=c.globalAlpha;
  const pulse=.90+.08*Math.sin(t*2.4);
  const bg=c.createRadialGradient(0,0,0,0,0,1.08);
  bg.addColorStop(0,'#101732');bg.addColorStop(.34,'#283262');
  bg.addColorStop(.73,'#6259b4');bg.addColorStop(.91,'#74cfdf');bg.addColorStop(1,'#252b55');
  c.fillStyle=bg;c.fillRect(-1.35,-1.35,2.7,2.7);
  // Curl three individual luminous ribbons into the center. Their direction
  // and animated particles make this read as a passage rather than a window.
  c.lineCap='round';c.lineJoin='round';
  for(let arm=0;arm<3;arm++){
    for(let j=0;j<27;j++){
      const r=.08+.92*j/27,r2=.08+.92*(j+1)/27;
      const a=arm*Math.PI*2/3+r*7.2-t*2.2,b=arm*Math.PI*2/3+r2*7.2-t*2.2;
      c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(b)*r2,Math.sin(b)*r2);
      c.globalAlpha=opacity*pulse*(.22+.77*r);
      c.strokeStyle=j%5===0?'#e5f8ff':arm===1?'#b498ff':'#67d5e6';c.lineWidth=.035+.06*r;c.stroke();
    }
  }
  c.globalAlpha=opacity;
  for(let i=0;i<15;i++){
    const p=(i*.618+t*.21)%1,a=i*2.399+t*1.45+p*5.2,r=.12+.85*p;
    c.globalAlpha=opacity*Math.sin(p*Math.PI)*.87;c.fillStyle=i%3?'#bdefff':'#fff2ff';
    const s=i%4===0?.048:.025;c.fillRect(Math.cos(a)*r-s/2,Math.sin(a)*r-s/2,s,s);
  }
  c.restore();
}
