// Section 92 ledger: verified nominal pools and already classified income components.
// Statute PDF93; Authority Circular 10/2025 §§2–6. No eligibility, election or tax assessment.
import {csv} from './exports.mjs';
export const CAPITAL_LOSS_KINDS={security:'Current-year securities loss',other:'Current-year other capital loss',carried:'Carried capital loss · 2006 onward'};
export const CAPITAL_INCOME_KINDS={capital:'Capital gain · verified components',interest:'Securities interest · paid this year',dividend:'Securities dividend · paid this year',deposit:'Bank-deposit / savings interest',business:'Salary or ordinary/business income',exempt:'Exempt income / exempt inflation',fund:'Mutual-fund distributed profits'};
export const CAPITAL_LOSS_SOURCES={israel:'Israel',foreign:'Outside Israel'};
export const CAPITAL_LOSS_BASIS={law:'legal/income-tax-ordinance-btl.pdf#page=93',circular:'legal/capital-loss-circular-2025.pdf',official:'https://www.gov.il/BlobFolder/policy/professional-directives-271125-1/he/IncomeTax_professional-directives-271125-1.pdf'};
const amount=(n,label)=>{if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>1e12)throw new RangeError(label+' must be a nonnegative finite amount no greater than 1 trillion.');return n;};
const text=(v,label,max=70)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw new RangeError(label+' is required (up to '+max+' characters).');return v.trim();};
const security=v=>text(v,'A short security key',40).normalize('NFKC').toLowerCase();
export function capitalLossEligibility(loss,income){
 if(income.kind==='capital')return {eligible:true,reason:loss.kind==='carried'?'Carried loss: capital gain only.':'Current capital loss against a verified capital gain.'};
 if(!['interest','dividend'].includes(income.kind))return {eligible:false,reason:({deposit:'Deposit/savings interest is not securities income.',business:'Salary and ordinary/business income are outside this capital-loss route.',exempt:'Exempt income does not consume this loss.',fund:'Distributed mutual-fund profits are outside this ordinary securities-income route.'})[income.kind]??'Unsupported income category.'};
 if(loss.kind!=='security')return {eligible:false,reason:loss.kind==='carried'?'A carried loss cannot offset interest or dividends under this route.':'This loss is not a current securities loss.'};
 if(security(loss.security)===security(income.security))return {eligible:true,reason:'Current securities loss: paid income from the same verified security.'};
 return income.rate<=25?{eligible:true,reason:'Other security: the verified base rate is no greater than 25%, before additional tax.'}:{eligible:false,reason:'Other security: the verified base rate exceeds 25%; additional tax is not part of this test.'};
}
export function capitalLossLedger({year=2026,losses=[],incomes=[],recordsVerified=false,scopeVerified=false,priorReturnsVerified=false}={}){
 if(![2025,2026].includes(year))throw new RangeError('This ledger supports 2025 and 2026 only.');
 return offsetCapitalLosses({year,losses,incomes,recordsVerified,scopeVerified,priorReturnsVerified});
}

function offsetCapitalLosses({year,losses,incomes,recordsVerified,scopeVerified,priorReturnsVerified}){
 if(recordsVerified!==true||scopeVerified!==true)throw new RangeError('Verify the complete records, classifications and supported scope before calculating.');
 if(!Array.isArray(losses)||!Array.isArray(incomes)||!losses.length||losses.length>10||!incomes.length||incomes.length>12)throw new RangeError('Enter 1–10 loss pools and 1–12 income rows.');
 const ids=new Set();const common=r=>{if(!r||typeof r!=='object')throw new RangeError('A row is required.');const id=text(r.id,'Row ID');if(ids.has(id))throw new RangeError('Every row ID must be unique.');ids.add(id);if(!Object.hasOwn(CAPITAL_LOSS_SOURCES,r.source))throw new RangeError('Verify Israel/outside-Israel source for every row.');return {id,label:text(r.label,'Row label'),source:r.source};};
 const pools=losses.map(row=>{
  const r=common(row);if(!Object.hasOwn(CAPITAL_LOSS_KINDS,row.kind))throw new RangeError('Unknown capital-loss type.');
  const carried=row.kind==='carried',originYear=carried?row.originYear:year;
  if(!Number.isInteger(originYear)||originYear<2006||originYear>year||carried&&originYear===year||!carried&&row.originYear!==undefined&&row.originYear!==year)throw new RangeError('Current losses belong to this year; carried origins must be 2006 or later and before this year.');
  if(carried&&priorReturnsVerified!==true)throw new RangeError('Verify loss-year and offset-year reporting and all intervening uses before using a carried pool.');
  const value=amount(row.amount,'Loss amount');return {...r,kind:row.kind,originYear,security:row.kind==='security'?security(row.security):'',amount:value,remaining:value,used:0};
 });
 const targets=incomes.map(row=>{
  const r=common(row);if(!Object.hasOwn(CAPITAL_INCOME_KINDS,row.kind))throw new RangeError('Unknown income type.');
  const capital=row.kind==='capital',investment=['interest','dividend'].includes(row.kind);
  const real=capital?amount(row.real,'Real capital gain'):0,inflation=capital?amount(row.inflation,'Taxable inflation'):0,value=capital?real+inflation:amount(row.amount,'Income amount');
  if(investment&&(!Number.isFinite(row.rate)||row.rate<=0||row.rate>100))throw new RangeError('Verify a positive securities-income base rate up to 100, before additional tax and credits. Use the separate exempt category for exempt income.');
  return {...r,kind:row.kind,security:investment?security(row.security):'',rate:investment?row.rate:null,amount:value,real,inflation,remainingReal:real,remainingInflation:inflation,remaining:value,offset:0};
 });
 const steps=[];
 for(const pool of pools){
  // Source priority overrides the user's listed order, including foreign securities income.
  const ordered=pool.source==='foreign'?[...targets.filter(r=>r.source==='foreign'),...targets.filter(r=>r.source==='israel')]:targets;
  for(const income of ordered){
   const rule=capitalLossEligibility(pool,income);if(!pool.remaining||!income.remaining||!rule.eligible)continue;
   const apply=(component,available,ratio)=>{
    const lossUsed=Math.min(pool.remaining,available/ratio),incomeOffset=lossUsed*ratio;if(!lossUsed)return;
    const before=pool.remaining;pool.remaining=Math.max(0,pool.remaining-lossUsed);pool.used+=lossUsed;income.remaining=Math.max(0,income.remaining-incomeOffset);income.offset+=incomeOffset;
    if(component==='real')income.remainingReal=Math.max(0,income.remainingReal-incomeOffset);
    if(component==='inflation')income.remainingInflation=Math.max(0,income.remainingInflation-incomeOffset);
    steps.push({lossId:pool.id,incomeId:income.id,component,ratio,lossBefore:before,lossUsed,lossAfter:pool.remaining,incomeOffset,reason:rule.reason,foreignPriority:pool.source==='foreign'&&income.source==='foreign'});
   };
   if(income.kind==='capital'){
    apply('real',income.remainingReal,1);
    // Finish this asset's taxable inflation before moving to another gain (Circular §3.2).
    apply('inflation',income.remainingInflation,3.5);
   }else apply('securities-income',income.remaining,1);
  }
 }
 const sum=(rows,key)=>rows.reduce((s,r)=>s+r[key],0),lossTotal=sum(pools,'amount'),used=sum(pools,'used'),remaining=sum(pools,'remaining');
 return {year,losses:pools,incomes:targets,steps,lossTotal,used,remaining,incomeOffset:sum(targets,'offset'),incomeRemaining:sum(targets,'remaining'),approvedCarryForward:null,taxSaved:null,finalTax:null};
}

export function annualShareLosses({year,realGain,currentLoss=0,carriedLoss=0,originYear,order,scopeVerified,priorReturnsVerified,
 eligibleDividend=0,eligibleInterest=0,investmentOrder}){
 if(![2024,2025,2026].includes(year))throw new RangeError('Choose a share-sale tax year from 2024 through 2026.');
 for(const [label,value] of [['Current-year loss',currentLoss],['Carried loss',carriedLoss]])amount(value,label);
 if(!currentLoss&&!carriedLoss)throw new RangeError('Enter an available current-year or carried capital loss.');
 if(currentLoss&&carriedLoss&&!['current-first','carried-first'].includes(order))throw new RangeError('Choose which verified loss pool to apply first against the listed-share gain.');
 const losses=[];
 if(currentLoss)losses.push({id:'current-share-loss',label:'Current Israeli securities loss',source:'israel',kind:'security',security:'domestic-shares',amount:currentLoss});
 if(carriedLoss)losses.push({id:'carried-share-loss',label:'Prior Israeli capital loss',source:'israel',kind:'carried',originYear,amount:carriedLoss});
 if(order==='carried-first')losses.reverse();
 amount(eligibleDividend,'Verified eligible ordinary dividends');
 amount(eligibleInterest,'Verified eligible bond interest');
 const gainAfterAnyEarlierCarriedLoss=Math.max(0,realGain-(order==='carried-first'?carriedLoss:0));
 const currentLossAfterGain=Math.max(0,currentLoss-gainAfterAnyEarlierCarriedLoss);
 if(eligibleDividend&&eligibleInterest&&currentLossAfterGain>0&&currentLossAfterGain<eligibleDividend+eligibleInterest&&
    !['dividend-first','interest-first'].includes(investmentOrder)){
  throw new RangeError('Choose whether remaining securities losses offset the selected dividend or bond interest first.');
 }
 const incomes=[{id:'share-gain',label:'Eligible annual listed-share gain',source:'israel',kind:'capital',real:realGain,inflation:0}];
 const investmentTargets=[
  {id:'ordinary-dividend',label:'Selected eligible 25% dividends',source:'israel',kind:'dividend',security:'selected-dividend-pool',rate:25,amount:eligibleDividend},
  {id:'bond-interest',label:'Selected eligible indexed bond interest',source:'israel',kind:'interest',security:'selected-bond-pool',rate:25,amount:eligibleInterest}
 ];
 if(investmentOrder==='interest-first')investmentTargets.reverse();
 incomes.push(...investmentTargets.filter(target=>target.amount>0));
 const result=offsetCapitalLosses({year,losses,incomes,recordsVerified:scopeVerified,scopeVerified,priorReturnsVerified});
 return {...result,taxableRealGain:result.incomes[0].remainingReal,
  dividendOffset:result.incomes.find(row=>row.id==='ordinary-dividend')?.offset??0,
  securityInterestOffset:result.incomes.find(row=>row.id==='bond-interest')?.offset??0,
  unusedCurrentLoss:result.losses.find(loss=>loss.kind==='security')?.remaining??0};
}
export function capitalLossRows(result){
 return [['MAS section 92 allocation ledger','Verified-input illustration; no filing, eligibility or final tax'],['Tax year',result.year],['Loss entered',result.lossTotal],['Nominal loss used',result.used],['Nominal loss unused · not approved carry-forward',result.remaining],['Income components offset',result.incomeOffset],['Tax saved / final liability','Not calculated'],[],['Loss row','Label','Type','Source','Origin year','Security key','Nominal input','Used','Unused'],...result.losses.map(r=>[r.id,r.label,r.kind,r.source,r.originYear,r.security,r.amount,r.used,r.remaining]),[],['Income row','Label','Type','Source','Security key','Base rate % before additional tax','Input','Real gain','Taxable inflation','Offset','Remaining','Remaining real','Remaining taxable inflation'],...result.incomes.map(r=>[r.id,r.label,r.kind,r.source,r.security,r.rate??'',r.amount,r.real,r.inflation,r.offset,r.remaining,r.remainingReal,r.remainingInflation]),[],['Step','Loss row','Income row','Component','Income per loss shekel','Loss before','Loss used','Loss after','Income offset','Foreign-priority phase','Basis'],...result.steps.map((s,i)=>[i+1,s.lossId,s.incomeId,s.component,s.ratio,s.lossBefore,s.lossUsed,s.lossAfter,s.incomeOffset,s.foreignPriority?'Yes':'No',s.reason]),[],['Scope','Verified resident-individual pools and complete classified components, 2025/2026. Own nominal losses; carried origins 2006 onward; no special REIT/restructuring/legacy/expense-deemed-loss rules, recognition, exemption determination, valuation, foreign credits, tax, refund, filing or election.'],['Law','https://www.btl.gov.il/Laws1/00_0103_000000.pdf#page=93'],['Authority circular 10/2025',CAPITAL_LOSS_BASIS.official]];
}
export function capitalLossCSV(result){
 // Keep arithmetic precision and make free-text labels inert in spreadsheet applications.
 const safe=value=>typeof value==='number'?String(value):/^\s*[=+@-]/.test(String(value))?"'"+value:value;
 return csv(capitalLossRows(result).map(row=>row.map(safe)));
}
