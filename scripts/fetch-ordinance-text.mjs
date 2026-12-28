import {writeFile} from 'node:fs/promises';
const api=new URL('https://he.wikisource.org/w/api.php');
for(const [k,v] of Object.entries({action:'query',prop:'revisions',titles:'פקודת מס הכנסה',rvprop:'ids|timestamp|content',rvslots:'main',format:'json',formatversion:'2'}))api.searchParams.set(k,v);
const response=await fetch(api);if(!response.ok)throw Error('HTTP '+response.status);
const data=await response.json(),revision=data.query.pages[0].revisions[0];
await writeFile(new URL('../research/ordinance/revision.json',import.meta.url),JSON.stringify({pageid:data.query.pages[0].pageid,title:data.query.pages[0].title,revid:revision.revid,timestamp:revision.timestamp},null,2));
await writeFile(new URL('../research/ordinance/ordinance.wikitext',import.meta.url),revision.slots.main.content);
console.log(JSON.stringify({revision:revision.revid,date:revision.timestamp,bytes:Buffer.byteLength(revision.slots.main.content),start:revision.slots.main.content.slice(0,900),parts:revision.slots.main.content.split('\n').filter(l=>l.includes('ח:חלק')||l.includes('ח:תוספת')).map(l=>l.slice(0,250))},null,2));
