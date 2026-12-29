// Shared local/hosted/browser name policy. Display names are not identities.
// Normalize common obfuscations without altering legitimate Unicode names.
const nameRoots=[
  'fuck','shit','bitch','cunt','asshole','bastard','cocksucker','dickhead','motherfucker','whore','slut','cumshot','jackoff','jerkoff','douchebag','wanker','twat','pussy','bollocks','bullshit',
  'nigger','nigga','niggah','niggur','niggaz','negroid','faggot','fagget','wetback','beaner','raghead','towelhead','sandnigger','porchmonkey','junglebunny','zipperhead','chingchong','chingchang','golliwog','spick','spastard','tranny','sheboon','heeb','hymie','kikes','kike','pikey','gypo','gyppo','boong','abo','coolie','cholo','chink','gook','jap','slopehead','sambo','darkie','darky','redskin','squaw','halfbreed','mudblood',
  'putamadre','maricon','putain','merde','connard','scheisse','arschloch','fotze','hurensohn'
].filter(w=>!['abo','jap','heeb','kike','cholo','chink','gook','coolie','sambo','squaw','pikey'].includes(w));
const nameWords=['ass','dick','cock','cocks','prick','piss','fag','fags','spic','spics','spick','kike','kikes','coon','coons','chink','chinks','gook','gooks','jap','japs','dyke','wop','wops','paki','pakis','nip','nips','abo','abos','heeb','heebs','coolie','cholo','sambo','squaw','pikey','gypo','cracker','crackers','whitetrash','negro','negros','kys','retard','retards','puta','puto','pendejo','mierda','bitch','hoe','hoes'];
const nameLookalikes={
 '0':'o','1':'i','2':'z','3':'e','4':'a','5':'s','6':'g','7':'t','8':'b','9':'g','@':'a','$':'s','!':'i','|':'i','+':'t',
 'а':'a','е':'e','о':'o','р':'p','с':'c','х':'x','у':'y','к':'k','м':'m','т':'t','в':'b','н':'h','і':'i','ј':'j','ѕ':'s','ӏ':'l','ԁ':'d','ԛ':'q','ɡ':'g','ı':'i','ⅼ':'l',
 'α':'a','ε':'e','ο':'o','ι':'i','κ':'k','ν':'v','ρ':'p','τ':'t','χ':'x','υ':'y','β':'b','ϲ':'c','η':'n','ζ':'z','γ':'y'
};
function namePattern(word){
  // Preserve meaningful repeated letters (e.g. two g's), but catch elongated spelling.
  return new RegExp([...word.matchAll(/(.)\1*/g)].map(m=>m[0].length===1?m[1]+'+':m[1]+'{'+m[0].length+',}').join(''),'g');
}
const nameRules=[...nameRoots.map(word=>({pattern:namePattern(word),bounded:false})),...nameWords.map(word=>({pattern:namePattern(word),bounded:true}))];
function nameScan(display){
 const chars=Array.from(display), positions=[], mapped=[];
 for(let i=0;i<chars.length;i++){
   const plain=chars[i].normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
   for(const char of plain){
     const m=nameLookalikes[char]??char;
     if(/^[a-z]$/.test(m)){mapped.push(m);positions.push(i);}
   }
 }
 const compact=mapped.join(''), mask=new Set();
 // A separator between a match and its neighbor denotes a word boundary.
 for(const {pattern,bounded} of nameRules){
   pattern.lastIndex=0;
   for(const match of compact.matchAll(pattern)){
     const a=match.index,b=a+match[0].length-1,start=positions[a],end=positions[b];
     if(bounded){
       const prev=start>0?chars[start-1]:'',next=end+1<chars.length?chars[end+1]:'';
       if((/\p{L}/u.test(prev)&&positions[a-1]===start-1)||(/\p{L}/u.test(next)&&positions[b+1]===end+1))continue;
     }
     for(let i=start;i<=end;i++)if(!/\s/u.test(chars[i]))mask.add(i);
   }
 }
 return {chars,mask};
}
export function validatePlayerName(value){
 const display=typeof value==='string'?Array.from(value.normalize('NFKC').replace(/[\p{C}<>]/gu,'').replace(/\s+/g,' ').trim()).slice(0,20).join(''):'';
 if(!/[\p{L}\p{N}]/u.test(display))return {ok:false,error:'Enter a player name.'};
 if(['scunthorpe','shiitake','shitake'].includes(display.toLowerCase()))return {ok:true,name:display,censored:false};
 const scanned=nameScan(display);
 const name=scanned.chars.map((ch,i)=>scanned.mask.has(i)?'*':ch).join('');
 if(!/[\p{L}\p{N}]/u.test(name))return {ok:false,error:'Choose a name without slurs or explicit profanity.'};
 return {ok:true,name,censored:scanned.mask.size>0};
}
export function safeDisplayName(value){
 const checked=validatePlayerName(value);
 return checked.ok?checked.name:'[Censored]';
}
export function safeLobbyName(value){
 const input=String(value??'');
 const host=input.replace(/(?:’|')s expedition$/i,'');
 return safeDisplayName(host)+'’s expedition';
}
