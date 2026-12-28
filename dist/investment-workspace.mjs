import {downloadBlob} from './localized-download.mjs';
import {setCapitalTopic} from './capital-workspace.mjs';
import {setReitTopic} from './reit-workspace.mjs';
import {setRentalMode} from './rental-workspace.mjs';
import {additionalTax,foreignSecurityResult,FX_EXAMPLES,homeSaleSurchargeBase,SURCHARGE_EXAMPLES} from './investments.mjs';
import {csv} from './exports.mjs';
const $=id=>document.getElementById(id),num=id=>Number($(id).value),fmt=n=>new Intl.NumberFormat('en-IL',{style:'currency',currency:'ILS',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
let fxCurrent=null,surchargeCurrent=null,fxExample='',surchargeExample='';
function markExamples(kind,id){document.querySelectorAll(`[data-${kind}-example]`).forEach(button=>button.setAttribute('aria-pressed',String(button.dataset[kind+'Example']===id)));}
function reveal(kind){const title=$(kind+'Result').querySelector('h3');title.tabIndex=-1;title.focus({preventScroll:true});$(kind+'Result').scrollIntoView({behavior:'instant',block:'start'});}
const fxInput=()=>({costForeign:num('fxCost'),proceedsForeign:num('fxProceeds'),purchaseRate:num('fxPurchaseRate'),saleRate:num('fxSaleRate')});
const surchargeInput=()=>({year:num('surchargeYear'),totalTaxable:num('surchargeTotal'),capitalTaxable:$('surchargeCapital').disabled?0:num('surchargeCapital')});
function renderHomeSaleSurcharge(){
 const year=num('surchargeYear');
 $('surchargeSaleDateField').hidden=year!==2024;
 const value=$('surchargeSaleValue'),gain=$('surchargeSaleGain'),result=$('surchargeSaleResult');
 if(!value.value||!value.validity.valid){
  result.textContent='Enter a valid assessed sale value to compare it with the statutory threshold.';
  return;
 }
 const exemption=$('surchargeSaleExempt').value;
 const check=homeSaleSurchargeBase({
  year,saleDate:$('surchargeSaleDate').value,
  saleValue:value.valueAsNumber,
  exempt:exemption==='yes'?true:exemption==='no'?false:undefined,
  realGain:gain.value&&gain.validity.valid?gain.valueAsNumber:undefined
 });
 const messages={
  'verify-sale-date':'Enter the confirmed sale date in 2024 to select the threshold.',
  'at-or-below':`The sale value must exceed ${fmt(check.threshold)}. This sale contributes ₪0 under the home-sale rule.`,
  exempt:'A fully exempt sale contributes ₪0 under the home-sale rule.',
  'verify-exemption':'The sale value exceeds the threshold. Confirm whether the sale is exempt before including any gain.',
  'verify-gain':'Enter the taxable real gain confirmed for this sale.',
  included:check.status==='included'?`The home-sale rule includes ${fmt(check.includedGain)} of taxable real gain. Reconcile it with applicable loss offsets when preparing your annual bases.`:''
 };
 result.textContent=messages[check.status];
}
function download(name,rows){const url=URL.createObjectURL(downloadBlob([csv(rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const investmentPanels = {
 fx:'invest-fx', surcharge:'invest-surcharge', rent:'invest-rent', reit:'invest-reit',
 capital:'invest-capital', 'capital-character':'capitalCharacterWorkspace', equity:'invest-equity',
 interest:'invest-interest', losses:'invest-losses', dividends:'invest-dividends', 'state-loans':'invest-state-loans'
};
export function setInvestmentTool(mode='fx'){
 if(!Object.hasOwn(investmentPanels,mode))mode='fx';
 const subsection=location.hash.split('/')[2];
 if(mode==='capital')setCapitalTopic(subsection);
 if(mode==='reit')setReitTopic(subsection);
 if(mode==='rent')setRentalMode(subsection);
 for(const [id,panelId] of Object.entries(investmentPanels)){
  $(panelId).hidden=id!==mode;
  const link=document.querySelector('[data-invest-mode="'+id+'"]');
  if(id===mode)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 }
 if(mode==='state-loans')$('invest-state-loans').open=true;
 return $(investmentPanels[mode]);
}
function clear(kind){if(kind==='fx'){fxCurrent=null;fxExample='';}else{surchargeCurrent=null;surchargeExample='';}markExamples(kind,'');$(kind+'Result').innerHTML='<span class="eyebrow">INPUTS CHANGED</span><h3>Calculate again to update this worksheet.</h3><p>The earlier result and download have been cleared.</p>';$(kind+'Status').textContent='Check the amounts and scope, then calculate.';}
function renderFX(){const r=foreignSecurityResult(fxInput());fxCurrent=r;const gain=r.nominal>=0,base=gain?r.nominal:r.nominalLoss,first=gain?r.taxableGain:r.eligibleLoss,second=gain?r.exemptInflation:r.excludedLoss;
 $('fxResult').innerHTML=`<span class="eyebrow">${fxExample?'OFFICIAL EXAMPLE '+(fxExample==='2b'?'2 · VARIATION':fxExample):'LIMITED DISPOSAL WORKSHEET'}</span><h3>${gain?'Nominal shekel gain':'Nominal shekel loss'}</h3><strong class="invest-big">${fmt(Math.abs(r.nominal))}</strong><div class="invest-pair"><div><span>Acquisition cost in ILS</span><strong>${fmt(r.costILS)}</strong></div><div><span>Sale proceeds in ILS</span><strong>${fmt(r.proceedsILS)}</strong></div></div>${base>0?`<div class="invest-split" role="img" aria-label="${fmt(first)} ${gain?'taxable real gain':'potentially eligible loss'}; ${fmt(second)} ${gain?'exempt inflationary component':'excluded loss component'}"><i style="width:${first/base*100}%"></i><b style="width:${second/base*100}%"></b></div>`:''}<dl class="invest-breakdown"><div><dt>${gain?'Taxable real-gain component':'Potentially offsettable loss component'}</dt><dd>${fmt(first)}</dd></div><div><dt>${gain?'Exempt inflationary component':'Loss component excluded'}</dt><dd>${fmt(second)}</dd></div></dl><p>${gain?'A negative currency-index movement does not increase taxable gain above the positive nominal result. A positive index component is limited to the nominal gain.':'The potentially eligible loss is limited to the nominal shekel loss and excludes the non-taxable currency component under the stated rule.'}</p><p class="field-help">Green = taxable gain or potentially eligible loss; gold = the exempt or excluded component. This is a tax-base worksheet, not a tax rate, an approved loss balance or a portfolio offset. Verify the facts and records.</p><div class="inline-actions"><button id="downloadFX" type="button" class="button secondary">↓ Download components</button><a href="#ordinance/${encodeURIComponent('סעיף_88')}">Read the legal definitions →</a></div>`;
 $('fxStatus').textContent=fxExample?'Published example loaded. These are source-example inputs, not personal data.':'Components updated within the confirmed scope.';
 markExamples('fx',fxExample);reveal('fx');
}
function validateSubset(){const total=$('surchargeTotal'),capital=$('surchargeCapital'),historical=num('surchargeYear')===2024;$('surchargeCapitalFields').hidden=historical;capital.disabled=historical;capital.setCustomValidity(!historical&&total.value!==''&&capital.value!==''&&Number(capital.value)>Number(total.value)?'Capital-source income must be part of, and no greater than, total taxable income.':'');}
function renderSurcharge(){const r=additionalTax(surchargeInput());surchargeCurrent=r;const scale=Math.max(r.totalTaxable,r.threshold),bar=(value,excess,kind)=>`<div class="surcharge-track" role="img" aria-label="${fmt(value)} income; ${fmt(excess)} above the ${fmt(r.threshold)} threshold"><i style="width:${Math.min(value,r.threshold)/scale*100}%"></i><b class="${kind}" style="width:${excess/scale*100}%"></b><span style="left:${r.threshold/scale*100}%"></span></div>`;
 $('surchargeResult').innerHTML=`<span class="eyebrow">${surchargeExample?'OFFICIAL EXAMPLE '+surchargeExample+' · ':''}${r.year}${r.year===2026?' · PLANNING ONLY':''}</span><h3>Additional-tax layers</h3><strong class="invest-big">${fmt(r.total)}</strong><p>Calculated separately from ordinary income tax and before any applicable relief.</p><div class="surcharge-layer"><div><strong>3% · total-income test</strong><span>${fmt(r.generalTax)}</span></div>${bar(r.totalTaxable,r.generalExcess,'general')}<small>Excess ${fmt(r.generalExcess)} × 3%</small></div>${r.year===2024?`<p>The 3% test applies to total taxable income above ${fmt(r.threshold)}. The separate capital-source test began in 2025. Verify any taxable gain from a 2024 home sale before including it in the total.</p>`:`<div class="surcharge-layer"><div><strong>2% · capital-source test</strong><span>${fmt(r.capitalTax)}</span></div>${bar(r.capitalTaxable,r.capitalExcess,'capital')}<small>Excess ${fmt(r.capitalExcess)} × 2%</small></div><p class="field-help">The marker is ₪721,560 on the same scale in both bars. Green is below the additional-tax cutoff; ordinary taxes can still apply there. Coral/gold mark the excess for each layer.</p><p class="notice">These are two overlapping income bases, not two amounts to add together. The capital-source amount is already inside total income. Verify any sale gain included in the bases. Income spreading, foreign-credit allocation, personal relief and withholding reconciliation require separate review.</p>` }<div class="inline-actions"><button id="downloadSurcharge" type="button" class="button secondary">↓ Download this worksheet</button><a href="#ordinance/${encodeURIComponent('סעיף_121ב')}">Read section 121ב →</a></div>`;
 $('surchargeStatus').textContent=surchargeExample?'Official 2025 example loaded. Published results use whole-shekel rounding.':'Additional-tax layers updated. This is not a final amount due.';
 markExamples('surcharge',surchargeExample);reveal('surcharge');
}
export function bindInvestmentWorkspace(){
 $('fxExamples').innerHTML=FX_EXAMPLES.map(e=>`<button type="button" data-fx-example="${e.id}"><span>EXAMPLE ${e.id==='2b'?'2 · VARIATION':e.id}</span><strong>${e.label}</strong></button>`).join('');
 $('surchargeHomeSale').addEventListener('input',renderHomeSaleSurcharge);
 $('surchargeExamples').innerHTML=SURCHARGE_EXAMPLES.map((e,i)=>`<button type="button" data-surcharge-example="${e.id}"><span>EXAMPLE ${e.id}</span><strong>${['Neither layer','Total-income layer only','Both layers'][i]}</strong><small>Published total: ₪${e.published.toLocaleString('en-IL')}</small></button>`).join('');
 for(const kind of ['fx','surcharge']){$(kind+'Form').addEventListener('input',event=>{if(event.target.id!==kind+'Scope')$(kind+'Scope').checked=false;clear(kind);if(kind==='surcharge'){validateSubset();if(event.target.id==='surchargeYear')renderHomeSaleSurcharge();}});$(kind+'Form').addEventListener('reset',()=>{clear(kind);if(kind==='surcharge')setTimeout(()=>{validateSubset();renderHomeSaleSurcharge();},0);});$(kind+'Form').addEventListener('submit',event=>{event.preventDefault();if(kind==='surcharge')validateSubset();if($(kind+'Form').reportValidity())(kind==='fx'?renderFX:renderSurcharge)();});}
 $('panel-investments').addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;if(button.dataset.fxExample){const e=FX_EXAMPLES.find(x=>x.id===button.dataset.fxExample);for(const [id,value] of Object.entries({fxCost:e.costForeign,fxProceeds:e.proceedsForeign,fxPurchaseRate:e.purchaseRate,fxSaleRate:e.saleRate}))$(id).value=value;$('fxScope').checked=true;fxExample=e.id;renderFX();}if(button.dataset.surchargeExample){const e=SURCHARGE_EXAMPLES.find(x=>x.id===button.dataset.surchargeExample);$('surchargeYear').value=2025;$('surchargeTotal').value=e.totalTaxable;$('surchargeCapital').value=e.capitalTaxable;$('surchargeScope').checked=true;validateSubset();renderHomeSaleSurcharge();surchargeExample=e.id;renderSurcharge();}if(button.id==='downloadFX'&&fxCurrent)download('MAS-security-components.csv',[['MAS foreign-security components','Not a tax assessment'],['Official example',fxExample||false],...Object.entries(fxCurrent),['Scope','One qualifying individual ordinary listed-security disposal; post-2012 acquisition; no special exemptions, fees, corporate actions or lot allocation; no final tax or offset approval'],['Source','https://www.gov.il/BlobFolder/policy/professional-directives-271125-1/he/IncomeTax_professional-directives-271125-1.pdf#page=10']]);if(button.id==='downloadSurcharge'&&surchargeCurrent)download(`MAS-${surchargeCurrent.year}-additional-tax.csv`,[['MAS additional-tax layers','Not a complete tax bill'],['Official example',surchargeExample||false],...Object.entries(surchargeCurrent),['Scope','Verified total and capital-source taxable bases, including any verified sale gain entered in those bases. Additional layers before applicable relief. Income spreading requires separate review.'],['Source','https://www.gov.il/BlobFolder/policy/inst-05-2025/he/IncomeTax_inst-05-2025.pdf#page=3']]);});
}
