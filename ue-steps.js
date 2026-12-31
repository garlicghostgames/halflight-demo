// Same elevation function as the masonry flight on the native map.
// Camera and foot positions use a smoothed ramp across each tread, retaining
// every input, collision and combat coordinate of the multiplayer simulation.
// Coastal and volcanic entrances now join their bridges at grade.
const flights={forest:[188,24,61.44]};
export function lift(zone,x,y){
 const p=flights[zone];if(!p)return 0;
 const v=y-p[1];if(v>=7||v<=-9)return 0;
 const dx=Math.abs(x-p[0]);if(dx>=7.5)return 0;
 const edge=Math.min(1,(7.5-dx)/4.35);
 return p[2]*Math.min(1,1-v/7,(v+9)/8)*edge;
}
export function unproject(zone,u,v){
 const x=.5*(u/17+v/9),y=.5*(v/9-u/17);
 const p=flights[zone];
 if(!p||Math.abs(x-p[0])>11||y>=p[1]+7||y<p[1]-10)return {x,y};
 // Along a single sight ray the world x and y advance by equal amounts.
 // Slopes are gentler than the ray, so bisection gives a unique foot point.
 let a=0,b=p[2]/18;
 if(!lift(zone,x,y))return {x,y};
 for(let i=0;i<14;i++){const d=(a+b)*.5;if(18*d<lift(zone,x+d,y+d))a=d;else b=d;}
 const d=(a+b)*.5;return {x:x+d,y:y+d};
}