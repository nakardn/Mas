import {HEBREW} from './locales/he.mjs';
import {FORMS} from './data.mjs';
import {templateIndex} from './locales/catalog-lookup.mjs';

export const LANGUAGE_KEY='mas-language';
const normalize=value=>String(value).replace(/\s+/g,' ').trim();
const catalog=new Map(Object.entries(HEBREW).map(([key,value])=>[normalize(key),value]));
for(const form of FORMS)if(form.he&&!catalog.has(normalize(form.title)))catalog.set(normalize(form.title),form.he);
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const monthNames=new Map(months.flatMap(month=>[[month,catalog.get(month)],[month.slice(0,3),catalog.get(month)]]));
const dateString=new RegExp('^(?:(\\d{1,2}) )?('+[...monthNames.keys()].join('|')+') (\\d{4})$');
const findCuratedTemplate=templateIndex([...catalog].filter(([key])=>key.includes('{')));
let complete, findGeneratedTemplate, catalogRequest;
export function loadHebrewCatalog(){
 if(complete)return Promise.resolve();
 catalogRequest??=import('./locales/he-complete.mjs').then(({MESSAGES,TEMPLATES})=>{
  complete=MESSAGES;
  findGeneratedTemplate=templateIndex(TEMPLATES);
 }).catch(error=>{catalogRequest=undefined;throw error;});
 return catalogRequest;
}

export function translate(value,language='he',depth=0){
 if(language!=='he'||typeof value!=='string'||!/[A-Za-z]{2}/.test(value)||depth>3)return value;
 const key=normalize(value);
 const substitute=part=>translate(part,language,depth+1);
 const translated=catalog.get(key)??findCuratedTemplate(key,substitute)??
  (complete&&Object.hasOwn(complete,key)?complete[key]:undefined)??findGeneratedTemplate?.(key,substitute);
 if(translated===undefined){
  const date=key.match(dateString);
  if(date){
   const [,day,month,year]=date;
   const display=day?`${day} ב${monthNames.get(month)} ${year}`:`${monthNames.get(month)} ${year}`;
   return value.replace(key,display);
  }
  if(key.includes(' · '))return value.split(' · ').map(substitute).join(' · ');
  return value;
 }
 return value.match(/^\s*/)[0]+translated+value.match(/\s*$/)[0];
}
export function preferredLanguage(storage,navigatorLanguage='en'){
 try{const saved=storage?.getItem(LANGUAGE_KEY);if(saved==='en'||saved==='he')return saved;}catch{}
 return /^he(?:-|$)/i.test(navigatorLanguage)?'he':'en';
}

// Keep node identities, form values and event handlers intact. Newly rendered and
// lazy-loaded workspaces pass through the same translator as the initial page.
export function initializeLanguage(document,window){
 let storage;try{storage=window.localStorage;}catch{}
 let language=preferredLanguage(storage,window.navigator.language);
 const records=new WeakMap();
 const attributes=['aria-label','aria-description','aria-valuetext','placeholder','title','alt','label'];
 const excluded='script,style,code,pre,[contenteditable],[data-no-translate],[translate="no"],.law-text';
 const observer=new window.MutationObserver(changes=>{
  const roots=new Set();
  for(const change of changes){
   if(change.type==='childList')for(const node of change.addedNodes)roots.add(node);
   else roots.add(change.target);
  }
  observer.disconnect();
  for(const root of roots)visit(root);
  observe();
 });
 function observe(){observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});}
 function localize(node,attribute){
  const current=attribute?node.getAttribute(attribute):node.data;
  if(current===null)return;
  let record=records.get(node);if(!record){record={};records.set(node,record);}
  const key=attribute||'text',previous=record[key];
  const source=previous&&current===previous.rendered?previous.source:current;
  const rendered=translate(source,language);
  record[key]={source,rendered};
  if(current!==rendered){if(attribute)node.setAttribute(attribute,rendered);else node.data=rendered;}
 }
 function visit(root){
  if(root.nodeType===3){
   const parent=root.parentElement;
   if(parent?.closest(excluded))return;
   if(language==='he'&&parent?.tagName==='OPTION'&&!parent.hasAttribute('value')&&root.data!==translate(root.data))parent.value=parent.text;
   localize(root);
   return;
  }
  if(root.nodeType!==1)return;
  // Language names stay in their own language; the select's accessible name
  // still follows the page language.
  if(root.id==='languageSelect'){
   for(const attribute of attributes)if(root.hasAttribute(attribute))localize(root,attribute);
   return;
  }
  if(root.closest(excluded))return;
  if(root.hasAttribute('data-href-he')){
   root.dataset.hrefEn??=root.getAttribute('href');
   root.setAttribute('href',language==='he'?root.dataset.hrefHe:root.dataset.hrefEn);
  }
  for(const attribute of attributes)if(root.hasAttribute(attribute))localize(root,attribute);
  if(root.tagName==='META'&&root.name==='description')localize(root,'content');
  for(const node of root.childNodes)visit(node);
 }
 function apply(next,{save=false}={}){
  if(next!=='en'&&next!=='he')return;
  observer.disconnect();language=next;
  document.documentElement.lang=next;document.documentElement.dir=next==='he'?'rtl':'ltr';
  visit(document.documentElement);
  const select=document.getElementById('languageSelect');if(select)select.value=next;
  if(save)try{window.localStorage.setItem(LANGUAGE_KEY,next);}catch{}
  observe();
  document.dispatchEvent(new window.CustomEvent('languagechange',{detail:{language:next}}));
  if(next==='he'&&!complete)loadHebrewCatalog().then(()=>{
   if(language==='he'){
    observer.disconnect();
    visit(document.documentElement);
    observe();
   }
  }).catch(error=>console.error('Hebrew translation catalog could not load.',error));
 }
 document.getElementById('languageSelect')?.addEventListener('change',event=>apply(event.target.value,{save:true}));
 window.addEventListener('storage',event=>{if(event.key===LANGUAGE_KEY&&(event.newValue==='he'||event.newValue==='en'))apply(event.newValue);});
 apply(language);
 return {setLanguage:next=>apply(next,{save:true}),get language(){return language;},disconnect:()=>observer.disconnect()};
}
