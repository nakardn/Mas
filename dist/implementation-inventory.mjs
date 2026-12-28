// Product implementation audit of the retained inventory, not a new legal applicability decision.
export const IMPLEMENTATION_LABELS={limited:'Limited calculation present',workflow:'Preparation workflow present','calculation-needed':'Calculation still needed','workflow-needed':'Workflow still needed','instrument-review':'Implementing rules need review',reference:'Definition or authority context',historical:'Historical context / reconstruction pending','applicability-review':'Activation or applicability unresolved'};
const groups=[
 ['historical',['127'],'The captured text expressly annotates this slot as repealed despite its broad text metadata. Former rates are historical context; repeal and transition reconstruction remain pending.'],
 ['historical',['124א','126א','129ד'],'The retained rule names a closed historical period or balance cohort. Historical calculation and transition reconstruction remain unfinished; the old figures are not current presets.'],
 ['historical',['41א'],'This is the stated 2019 institutional review/report obligation, not an additional personal credit. Historical compliance and later developments are not established.'],
];
export const READING_IMPLEMENTATION={};
for(const [kind,keys,next] of groups)for(const key of keys){if(READING_IMPLEMENTATION[key])throw Error('Duplicate implementation classification: '+key);READING_IMPLEMENTATION[key]={kind,next};}
export function implementationFor(entry,guide,explanation){
 const key=entry.number||entry.id,explicit=READING_IMPLEMENTATION[key];
 const present=guide?.status==='partial'?'limited':guide?.status==='guidance'?'workflow':null;
 if(explicit&&present)throw Error('Reading-only classification now conflicts with a tool: '+key);
 const historical=['repealed','expired','historical'].includes(entry.legalStatus);
 const plan=explicit??(present?{kind:present,next:explanation?.limits??'Extend the actual scope and resolve the remaining legal and numerical dependencies.'}:historical?{kind:'historical',next:'Retained for historical navigation. Former wording, repeal/expiry commencement, savings and any historical calculation remain to be reconstructed for an actual historical case.'}:null);
 if(!plan)throw Error('Unclassified implementation work: '+key);
 return {...plan,label:IMPLEMENTATION_LABELS[plan.kind],checked:entry.number==='164'?'2026-11-18':'2026-11-09',classificationBasis:explicit?'manual-reading-only-audit':present?'existing-scoped-tool-and-explanation':'captured-inactive-status',complete:false,legalApplicabilityEstablished:false};
}
export function implementationInventory(entries,guides,explanations){
 const keys=new Set(entries.map(e=>e.number||e.id));for(const key of Object.keys(READING_IMPLEMENTATION))if(!keys.has(key))throw Error('Unknown classified provision: '+key);
 return entries.map(entry=>({id:entry.id,number:entry.number,partId:entry.partId,...implementationFor(entry,guides[entry.number||entry.id],explanations[entry.number||entry.id])}));
}
