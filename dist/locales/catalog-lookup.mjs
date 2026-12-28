const placeholder=/\{(\w+)\}/g;
const escapeRegex=text=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const numericNames=new Set(['count','page','total','step','year','end']);

export function templateIndex(entries){
 const byStart=new Map(),byEnd=new Map(),byWord=new Map();
 for(const [source,target] of entries){
  const parts=source.split(/(\{\w+\})/);
  const names=[];
  const pattern=parts.map((part,i)=>{
   if(i%2===0)return escapeRegex(part);
   const name=part.slice(1,-1);
   names.push(name);
   return numericNames.has(name)?'([\\d,]+)':'(.+?)';
  }).join('');
  const start=parts[0],end=parts.at(-1);
  const staticText=parts.filter((_,i)=>i%2===0).join('');
  if(!names.length||staticText.replace(/[^A-Za-z]/g,'').length<5)continue;
  const useStart=start.length>=end.length;
  let index=useStart?byStart:byEnd;
  let key=useStart?start.slice(0,3):end.slice(-3);
  // Messages such as “{payer} · annual ₪{amount}” have text between two values.
  if(key.length<3){
   key=(staticText.match(/[A-Za-z]{5,}/g)??[]).sort((a,b)=>b.length-a.length)[0];
   if(!key)continue;
   index=byWord;
  }
  const list=index.get(key)??[];
  list.push({match:new RegExp('^'+pattern+'$'),target,names,weight:staticText.length});
  index.set(key,list);
 }
 return function find(source,substitute){
  let best,matched;
  const entries=[...(byStart.get(source.slice(0,3))??[]),...(byEnd.get(source.slice(-3))??[])];
  for(const word of new Set(source.match(/[A-Za-z]{5,}/g)))entries.push(...(byWord.get(word)??[]));
  for(const entry of entries){
   if(best&&best.weight>=entry.weight)continue;
   const match=entry.match.exec(source);
   if(match){best=entry;matched=match;}
  }
  if(best)return best.target.replace(placeholder,(_,name)=>substitute(matched[best.names.indexOf(name)+1]));
 };
}
