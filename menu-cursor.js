export function cursorStep(point,axes,dt,bounds){
 const x=Number(axes?.[0])||0,y=Number(axes?.[1])||0,len=Math.hypot(x,y),dead=.17;
 if(len<=dead)return {...point,moving:false};
 const magnitude=Math.min(1,(len-dead)/(1-dead)),speed=760*magnitude*(.35+.65*magnitude);
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 return {x:clamp(point.x+x/len*speed*Math.max(0,Math.min(.05,dt)),bounds.left,bounds.right),y:clamp(point.y+y/len*speed*Math.max(0,Math.min(.05,dt)),bounds.top,bounds.bottom),moving:true};
}

// Right-stick vertical is dedicated to scrolling only in menu scopes.
export function analogScrollDelta(axes,dt){
 const y=Number(axes?.[3])||0,dead=.18;
 if(Math.abs(y)<=dead)return 0;
 const magnitude=Math.min(1,(Math.abs(y)-dead)/(1-dead));
 return Math.sign(y)*1100*magnitude*(.35+.65*magnitude)*Math.max(0,Math.min(.05,Number(dt)||0));
}

// Only new physical shoulder-button edges are accepted. This cannot consume
// a held shoulder, and simultaneous opposite edges cancel rather than overshoot.
export function frontTabIndex(current,length,newTokens,enabled=true){
 if(!enabled||!Number.isInteger(current)||current<0||!Number.isInteger(length)||length<2)return null;
 const delta=Number(newTokens.has('button:5'))-Number(newTokens.has('button:4'));
 return delta?(current+length+delta)%length:null;
}