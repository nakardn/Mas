import {translate} from './i18n.mjs';

const csvField=/(^|[,\r\n])("(?:[^"]|"")*"|[^,"\r\n]*)/g;
const textLine=/^([ \t]*(?:\[[x ]\][ \t]*|[–•-][ \t]+)?)(.*)$/;

export function localizeDownloadText(data,type,language,protect=new Set()){
 if(language!=='he'||typeof data!=='string')return data;
 const render=value=>protect.has(value.trim())?value:translate(value,language);
 if(type.startsWith('text/csv')){
  const bom=data.startsWith('\uFEFF')?'\uFEFF':'';
  return bom+data.slice(bom.length).replace(csvField,(original,separator,field)=>{
   const quoted=field.startsWith('"');
   const value=quoted?field.slice(1,-1).replaceAll('""','"'):field;
   const translated=render(value);
   return translated===value?original:separator+'"'+translated.replaceAll('"','""')+'"';
  });
 }
 if(type.startsWith('text/plain'))return data.split(/(\r\n|\r|\n)/).map(line=>line.replace(textLine,(_,prefix,body)=>prefix+render(body))).join('');
 return data;
}

export function downloadBlob(parts,options={}){
 const language=globalThis.document?.documentElement?.lang;
 if(language!=='he')return new Blob(parts,options);
 const textInputs=document.querySelectorAll('textarea,input:not([type]),input[type=text],input[type=search]');
 const protect=new Set([...textInputs].map(input=>input.value.trim()).filter(Boolean));
 return new Blob(parts.map(part=>localizeDownloadText(part,options.type??'',language,protect)),options);
}
