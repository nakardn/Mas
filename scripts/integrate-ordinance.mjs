import {readFile,writeFile} from 'node:fs/promises';
const file=new URL('../dist/index.html',import.meta.url);
let html=await readFile(file,'utf8');
if(!html.includes('id="panel-ordinance"')){
 const replacements=[
  ['<a href="#learn" data-view="learn">Learn</a>','<a href="#learn" data-view="learn">Learn</a><a href="#ordinance" data-view="ordinance">Ordinance</a>'],
  ['<link rel="stylesheet" href="style.css">','<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="ordinance.css">'],
  ['<section id="panel-sources"',await readFile(new URL('../research/ordinance-panel.html',import.meta.url),'utf8')+'<section id="panel-sources"'],
  ['<section id="panel-salary"','<a href="#ordinance" class="law-entry"><strong>Explore the whole Income Tax Ordinance →</strong><span>16 parts · 4 schedules · searchable Hebrew text</span></a><section id="panel-salary"']
 ];
 for(const [from,to] of replacements){if(!html.includes(from))throw Error('Missing integration anchor: '+from);html=html.replace(from,to);}
 await writeFile(file,html);
}
