import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),read=path=>readFile(new URL(path,root),'utf8').then(JSON.parse);
const pages=await read('research/work-relief/payroll-2026-pages.json');
const rows=[];
function displayName(raw){const m=raw.match(/^\)([^()]+)\(([^()]+)$/);return m?m[1].trim()+' ('+m[2].trim()+')':raw;}
for(let i=19;i<32;i++){
 const start=pages[i].indexOf('שם יישוב');if(start<0)throw Error('Missing locality table heading, page '+(i+1));
 let buffer='';for(const raw of pages[i].slice(start).split(/\r?\n/).slice(1)){const line=raw.trim();if(!line)continue;buffer+=(buffer?' ':'')+line;const m=buffer.match(/^(.+?)\s+(\d{1,2})%\s+([\d,]+)$/);if(m){rows.push({id:'payroll-'+String(rows.length+1).padStart(3,'0'),name:displayName(m[1]),sourceName:m[1],rate:Number(m[2]),ceiling:Number(m[3].replaceAll(',','')),source:'payroll2026',page:i+1});buffer='';}}if(buffer)throw Error('Unparsed locality row on page '+(i+1)+': '+buffer);
}
if(rows.length!==491||new Set(rows.map(r=>r.name)).size!==491)throw Error('April locality inventory changed');
const east=(await read('research/work-relief/east-august02-mirror-pages.json'))[0];
const eastRows=[...east.matchAll(/(\d{4})\s+([^%\d]+?)\s+(\d+)%\s+([\d,]+)/g)].map(m=>({id:'east-'+m[1],code:m[1],name:m[2].trim(),sourceName:m[2].trim(),rate:Number(m[3]),ceiling:Number(m[4].replaceAll(',','')),source:'eastAugust2026',page:1}));
if(eastRows.length!==63||new Set(eastRows.map(r=>r.code)).size!==63||eastRows.some(r=>r.name==='ברקן'||r.rate!==7||r.ceiling!==146640))throw Error('Eastern corrected inventory changed');
rows.push(...eastRows);
const aliases={'אשקלון':'Ashkelon','נוף הגליל':'Nof HaGalil Nazareth Illit','שדרות':'Sderot','קריית שמונה':'Kiryat Shmona Qiryat Shemona','קרית שמונה':'Kiryat Shmona Qiryat Shemona','צפת':'Safed Tzfat','אופקים':'Ofakim','נתיבות':'Netivot','ירוחם':'Yeruham','ערד':'Arad','דימונה':'Dimona','בית שאן':'Beit Shean','נהרייה':'Nahariya','נהריה':'Nahariya','מצפה רמון':'Mitzpe Ramon','בית אל':'Beit El','אילת':'Eilat'};
for(const r of rows)if(aliases[r.name])r.aliases=aliases[r.name];
const data={year:2026,checked:'2026-11-06',scope:'Captured official-authored published rows; rates do not establish individual eligibility. Not a live register, geographic eligibility test or complete update reconciliation.',sourceRowCount:rows.length,distinctNames:new Set(rows.map(r=>r.name)).size,sources:{payroll2026:{title:'Tax Authority · April 2026 payroll booklet',url:'https://www.gov.il/BlobFolder/generalpage/income-tax-monthly-deductions-booklet/he/generalInformation_income-tax-monthly-deductions-booklet_monthly-deductions-booklet-2026.pdf',hosting:'official',date:'2026-04',pages:'20–32'},eastAugust2026:{title:'Tax Authority · 2 August 2026 eastern-locality list',url:'https://www.capitax.co.il/Attachments/02082026-1.pdf',hosting:'third-party mirror of official document',date:'2026-08-02',pages:'1'}},excluded:[{name:'ברקן',aliases:'Barkan',reason:'The Tax Authority’s 21 July 2026 correction removes Barkan from this eastern-locality route; do not use the superseded 9 July list.',url:'https://www.capitax.co.il/Attachments/21072026.pdf',hosting:'third-party mirror of official document'}],rows};
await writeFile(new URL('dist/legal/localities-2026.json',root),JSON.stringify(data,null,2)+'\n');
console.log(`${rows.length} source rows, ${data.distinctNames} distinct published names; overlapping routes retained separately.`);
