export const ADVANCE_ORDER_SOURCE='legal/evidence/advance-order-2026.pdf#page=2';
export const ADVANCE_ORDER_2026=Object.freeze({gazette:12187,published:'2026-01-01',printedPage:712,advanceYear:2026,returnYear:2025,returnIncreasePercent:5,rates:Object.freeze([{through:2021,percent:27},{year:2022,percent:18},{year:2023,percent:13},{year:2024,percent:10}].map(Object.freeze))});
export const ADVANCE_ORDER_2025=Object.freeze({gazette:11660,published:'2024-12-31',printedPage:770,advanceYear:2025,returnYear:2024,returnIncreasePercent:3,rates:Object.freeze([{through:2020,percent:29},{year:2021,percent:21},{year:2022,percent:12},{year:2023,percent:7}].map(Object.freeze))});
export const ADVANCE_ORDERS=Object.freeze({2025:ADVANCE_ORDER_2025,2026:ADVANCE_ORDER_2026});
export const ADVANCE_ORDER_SOURCES=Object.freeze({2025:'legal/evidence/followup-advance-order-2025.pdf#page=2',2026:ADVANCE_ORDER_SOURCE});
function amount(v,name){if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw new RangeError(name+': enter a nonnegative amount up to 1,000,000,000.');const [a,e='0']=v.toString().split(/[eE]/),[w,f='']=a.split('.'),n=BigInt(w+f),shift=Number(e)-f.length+2;if(shift>=0)return n*10n**BigInt(shift);const d=10n**BigInt(-shift);if(n%d)throw new RangeError(name+': use at most two decimal places.');return n/d;}
const record=(v,name)=>{if(typeof v!=='string'||!v.trim()||v.length>240)throw new RangeError('Keep a short actual record reference or explicit illustration assumption for '+name+'.');return v.trim();};
export function canTransferAdvanceBasis(result,year){
 if(result.kind!=='determining'||!Number.isInteger(year)||year<1900||year>=2026)return false;
 try{
  amount(result.selectedBase,'Determining-year tax basis');
  return true;
 }catch(error){
  if(error instanceof RangeError)return false;
  throw error;
 }
}
export function advanceOrder2026(p={}){
 if(p.year!==2026)throw new RangeError('Choose the 2026 advance year.');
 return advanceOrder(p);
}
export function advanceOrder(p={}){
 const order=ADVANCE_ORDERS[p.year];
 if(!Number.isInteger(p.year)||!order||!['scenario','records'].includes(p.mode))throw new RangeError('Choose the 2025 or 2026 advance year and an evidence mode.');
 const filedBranch='filed-'+order.returnYear;
 if(p.method!=='fixed-175a')throw new RangeError('This order component selects the fixed-amount 175(a) method, not a turnover percentage or another tax.');
 if(p.branch!=='original'&&p.branch!==filedBranch)throw new RangeError('Choose the original determining-year branch or the return branch for the selected order.');
 for(const k of ['scopeVerified','basisVerified','orderVerified'])if(p[k]!==true)throw new RangeError('Establish or explicitly assume '+k+' for this selected component.');
 if(!Number.isInteger(p.determiningYear)||p.determiningYear<1900||p.determiningYear>p.year)throw new RangeError('Enter the actual section 174 determining year.');
 const inputs={year:p.year,mode:p.mode,method:p.method,branch:p.branch,determiningYear:p.determiningYear,basisTax:p.basisTax,scopeVerified:p.scopeVerified,basisVerified:p.basisVerified,orderVerified:p.orderVerified,basisRecord:record(p.basisRecord,'the 174/178 tax basis'),orderRecord:record(p.orderRecord,'the governing order and fixed-amount framework')};
 const base=amount(p.basisTax,'Determining-year tax basis'),rate=order.rates.find(x=>x.year===p.determiningYear||(x.through!==undefined&&p.determiningYear<=x.through))?.percent??null;
 const unresolved={actualDemand:null,actualChange:null,actualCashDue:null,finalTax:null,refund:null,paymentDeadline:null,officialSubmission:false};
 const result={year:p.year,mode:p.mode,branch:p.branch,inputs,order,ratePercent:rate,baseTaxReference:p.basisTax,baseMonthlyReference:Number(base)/1000,annualOrderReference:rate===null?null:Number(base*BigInt(100+rate)*100n)/1e6,monthlyOrderReference:rate===null?null:Number(base*BigInt(100+rate)*100n)/1e7,returnUpliftReference:null,returnMonthlyReference:null,currentAnnualAdvances:null,returnIncreaseCondition:null,orderFloorBinds:null,comparisonAnnualTarget:null,comparisonMonthlyTarget:null,increaseReference:null,source:ADVANCE_ORDER_SOURCES[p.year],...unresolved};
 if(p.branch===filedBranch){
  if(p.returnYear!==order.returnYear||p.filingYear!==order.advanceYear)throw new RangeError('Order 1(b) requires the preceding-year return filed during the advance year.');
  for(const k of ['filingVerified','floorVerified'])if(p[k]!==true)throw new RangeError('Establish or explicitly assume '+k+'; no officer decision follows from the comparison.');
  const tax=amount(p.returnTax,'Tax under the actual '+order.returnYear+' section 131 return'),current=amount(p.currentAnnualAdvances,'Current annual advance obligation before cash offsets');Object.assign(inputs,{returnYear:p.returnYear,filingYear:p.filingYear,filingVerified:p.filingVerified,floorVerified:p.floorVerified,returnTax:p.returnTax,currentAnnualAdvances:p.currentAnnualAdvances,filingRecord:record(p.filingRecord,'actual filing of the preceding-year return during the advance year'),floorRecord:record(p.floorRecord,'comparable monthly basis, order floor and actual decisions')});
  const increased=tax*BigInt(100+order.returnIncreasePercent)*100n,met=increased>current*10000n;Object.assign(result,{returnUpliftReference:Number(increased)/1e6,returnMonthlyReference:Number(increased)/1e7,currentAnnualAdvances:p.currentAnnualAdvances,returnIncreaseCondition:met});
  if(rate!==null&&met){const floor=base*BigInt(100+rate)*100n,target=increased>floor?increased:floor;Object.assign(result,{orderFloorBinds:floor>increased,comparisonAnnualTarget:Number(target)/1e6,comparisonMonthlyTarget:Number(target)/1e7,increaseReference:Number(target-current*10000n)/1e6});}
 }
 result.stage=rate===null?'determining-year-not-enumerated':p.branch==='original'?'original-order-reference':result.returnIncreaseCondition?'conditional-officer-comparison':'return-increase-condition-not-met';
 result.notes=['Gazette '+order.gazette+' · published '+order.published+' · printed page '+order.printedPage+'. Clause 2 applies it to advances for tax year '+order.advanceYear+'. Check later instruments, exceptions and actual notices.','The determining year and tax basis come from actual 174/178 records. A return year, outstanding cash debt, turnover or taxable profit is not interchangeable with that tax basis.','Order 1(a) increases each selected 175(a) fixed-amount advance by the stated percentage of that advance. It does not add percentage points to a turnover rate or set the final income-tax rate.','Monthly references use the statutory ten equal 10% components solely to compare like amounts. No live instalment schedule, due date, approved special period, other payment frequency, reduction or exemption is generated.','Order 1(b) increases the selected '+order.returnYear+' return tax by '+order.returnIncreasePercent+'% for the 180(b)(1) comparison and preserves the 1(a) floor. The officer retains the statutory increase discretion. If the increase condition is not met, MAS does not infer an increase merely from the floor.','Figures are unrounded arithmetic references carried at ten-millionths of a shekel for monthly components. No official rounding, payment instruction, withholding offset, account allocation or final tax assessment is inferred.'];
 if(rate===null)result.notes.unshift('The table enumerates determining years through '+(order.advanceYear-2)+'. Verify the governing framework for a later determining year.');
 return result;
}
export function advanceOrderCSV(r){const rows=[['MAS · '+r.year+' fixed-amount advance order','Conditional references; no demand, approval or deadline'],...Object.entries(r.inputs),['Stage',r.stage],['Order rate percent',r.ratePercent],['Base monthly reference',r.baseMonthlyReference],['Order annual reference',r.annualOrderReference],['Order monthly reference',r.monthlyOrderReference],[r.order.returnYear+' return after '+r.order.returnIncreasePercent+'% increase',r.returnUpliftReference],[r.order.returnYear+' return monthly equivalent',r.returnMonthlyReference],['Return increase condition',r.returnIncreaseCondition],['Order floor binds',r.orderFloorBinds],['Conditional annual comparison target',r.comparisonAnnualTarget],['Conditional monthly comparison target',r.comparisonMonthlyTarget],['Conditional annual increase',r.increaseReference],...r.notes.map(x=>['Review',x]),['Source',r.source],...['actualDemand','actualChange','actualCashDue','finalTax','refund','paymentDeadline','officialSubmission'].map(k=>[k,r[k]])];return '\uFEFF'+rows.map(row=>row.map(v=>{let s=v===null?'Not determined':String(v);if(/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(',')).join('\r\n');}
