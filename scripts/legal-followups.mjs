import {readFile,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const hash=b=>createHash('sha256').update(b).digest('hex');
export async function appendLegalFollowups(bundle,law,root,inputManifest,readable=String){
 const read=p=>readFile(new URL(p,root));
 bundle.followupSchemaVersion=1;
 for(const group of ['historical','capital','procedure','exchange','worker','lease','costs','savings','pension-advice','deposit-history','water-sales','foreign-social','state-loan','deposit-residency','real-interest','appeal-procedure','ruling-fee','advance-discount','charter-exemption','debt-indexation','preferred-dividend','company-income-direction','transparent-company','reserve-credit','vocational-credit','care-payer','pension-wage','donations','retained-dividends']){
  const folder='research/legal-resolution-'+group,findingsPath=folder+'/findings.json',sourcesPath=folder+'/sources.json',findingsBytes=await read(findingsPath),sourcesBytes=await read(sourcesPath),input=JSON.parse(findingsBytes),inventory=JSON.parse(sourcesBytes);
  inputManifest.push({path:findingsPath,sha256:hash(findingsBytes)},{path:sourcesPath,sha256:hash(sourcesBytes)});
  for(const s of inventory.sources){
   if(!/^[a-zA-Z0-9-]+$/.test(s.id))throw Error('Unsafe follow-up source ID');
   const bytes=await read(s.path);if(bytes.length!==s.bytes||hash(bytes)!==s.sha256)throw Error('Follow-up source changed: '+s.path);
   const out=bundle.sources['followup/'+group+'/'+s.id]={title:readable(s.title),url:s.url,bytes:s.bytes,sha256:s.sha256,readScope:readable(s.readScope),capture:readable(s.capture||'')};
   if(s.format==='json'||s.format==='web')out.format=s.format;
   if(s.path==='dist/legal/income-tax-ordinance-btl.pdf')out.referenceCopy='./legal/income-tax-ordinance-btl.pdf';
   else if(/^dist\/legal\/evidence\/[a-z0-9-]+\.pdf$/.test(s.path))out.referenceCopy='./'+s.path.slice(5);
   else if(/\.pdf$/i.test(s.path)){const name='followup-'+group+'-'+s.id.toLowerCase()+'.pdf';await copyFile(new URL(s.path,root),new URL('dist/legal/evidence/'+name,root));out.referenceCopy='./legal/evidence/'+name;}
  }
  for(const p of inventory.renderedProofs||inventory.proofs||[]){const bytes=await read(p.path);if(bytes.length!==p.bytes||hash(bytes)!==p.sha256)throw Error('Follow-up visual proof changed: '+p.path);}
  let index=0;for(const f of input.findings){
   const entry=law.entries.find(e=>e.id===f.id&&e.number===f.number),record=bundle.entries.find(e=>e.id===f.id);if(!entry||!record)throw Error('Unknown follow-up entry');
   if(f.capturedTextSha256!==hash(entry.text)||f.snapshotHtmlSha256!==hash(entry.html))throw Error('Follow-up text/HTML changed: '+f.id);
   const sourceId=id=>'followup/'+group+'/'+id;
   const out={id:group+':'+f.number+':'+(++index),entryId:f.id,checked:f.checked||input.checked,question:readable(f.question),result:f.result,conclusion:readable(f.conclusion),scope:readable(f.scope||input.scope||'Selected source question only; not comprehensive legal verification.'),basis:f.basis.map(b=>({sourceId:sourceId(b.sourceId),pdfPages:b.pdfPages,reference:readable(b.reference),finding:readable(b.finding)})),temporalLimits:(f.temporalLimits||[]).map(readable),remaining:f.remaining.map(readable),sources:(f.sources||f.sourceIds).map(sourceId),textSha256:f.capturedTextSha256,htmlSha256:f.snapshotHtmlSha256,researchRecord:findingsPath};
   for(const [i,basis] of f.basis.entries()){
    if(basis.webPages){
     delete out.basis[i].pdfPages;
     out.basis[i].webPages=basis.webPages;
    }
   }
   (record.followups??=[]).push(out);
  }
 }
 return bundle;
}
