export const SCORE=Object.fromEntries(['menu','forest','cave','temple','boss','coast','coast-boss'].map(scene=>[
  scene,[1,2].map(take=>'./music/'+scene+'-'+take+'.mp3'),
]));

export function scoreScene(zone,boss){
  if(!boss)return zone==='salt'?'temple':zone;
  {}
  return zone==='salt'?'coast-boss':'boss';
}

// Pick afresh on each zone entry. A long stay hears both takes without a repeat.
export function pickTake(choices,previous,random=Math.random){
  const pool=choices.length>1&&previous?choices.filter(url=>url!==previous):choices;
  return pool[Math.floor(random()*pool.length)];
}

// A title rotation includes both original menu takes and only outdoor themes.
export const TITLE_TRACKS=Object.freeze([...new Set(['menu','forest','coast'].flatMap(scene=>SCORE[scene]))]);

export function titleShuffle(random=Math.random){
  let remaining=[],last;
  return (previous=last)=>{
    if(!remaining.length)remaining=TITLE_TRACKS.slice();
    // If the only track left is playing in the world we just exited, skip it.
    if(remaining.length===1&&remaining[0]===previous)remaining=TITLE_TRACKS.slice();
    const track=pickTake(remaining,previous,random);
    remaining.splice(remaining.indexOf(track),1);
    last=track;
    return track;
  };
}
