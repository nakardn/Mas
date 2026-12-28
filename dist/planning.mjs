import {translate} from './i18n.mjs';

// A navigation aid, not a determination of legal filing duty.
export function filingPlan({year=2025,route='unsure',events=[]}={}){
 if(!Number.isInteger(year)||year<2020||year>2026)throw new RangeError('Choose a tax year from 2020 to 2026');
 if(!['salary','required','unsure'].includes(route))throw new RangeError('Unknown filing route');
 const current=year===2026,full=route!=='salary',form=full?'1301':'135';
 const steps=[{id:'income',label:`Collect every ${year} salary certificate (Form 106) and all other relevant income records.`,source:'form106'},
 {id:'pension',label:'Gather annual pension and insurance certificates; reconcile them with your salary certificates.',source:'refund'},
 {id:'credits',label:'Check evidence for all claimed credits. Include relevant spouse information required by the return.',source:'refund'}];
 if(events.includes('benefits'))steps.push({id:'benefits',label:'Get certificates for taxable National Insurance payments, such as unemployment or maternity benefits.',source:'refund'});
 if(events.includes('departure'))steps.push({id:'departure',label:'Add Form 161 and relevant departure records.',source:'departure'});
 if(events.includes('studies'))steps.push({id:'studies',label:'Check Form 119 eligibility and collect your completion certificate.',source:'studies'});
 if(events.includes('donations'))steps.push({id:'donations',label:'Gather qualifying donation receipts or digital records, check approval dates and cancellations, and keep prior-year excess balances separate.',source:'donations'});
 steps.push({id:'bank',label:'Prepare bank-account verification for the official service. Do not upload it to MAS.',source:'refund'});
 steps.push({id:'review',label:full?'Confirm filing duty, the correct year, schedules and applicable deadline using official guidance.':'Verify the short-return conditions apply, including that you are not required to file a full return.',source:full?'annual':'refund'});
 steps.push({id:'submit',label:current?'Wait until the year ends and official 2026 forms and income certificates are available.':'Submit through the official service with the required evidence and save the acknowledgement.',source:full?'annual':'refund'});
 return {year,current,form,steps,title:current?'Prepare now. File after the year ends.':route==='salary'?'Review the short refund-return route':route==='required'?'Prepare a full annual return':'First confirm which return you need',deadline:current?'2026 is still in progress. Do not file a completed-year return yet.':full?'Check the year-specific filing deadline and extensions. The six-year refund window does not extend a mandatory return deadline.':`The general six-year refund window for ${year} ends on 31 December ${year+6}.`,source:full?'annual':'refund'};
}
export function findForms(goal){return {'excess-expenses':['1235','1227','1214','1215','ADVANCES'],'research-funding':['RDTAX','1301','106'],'pension-transfer':['159ב','1301','106'],prizes:['PRIZE','1301','135','1324'],'employer-deposits':['134','106','1301','135'],'dividends':['867','1324','1344','1301','135'],'capital-loss':['867','1322','1325','1344','1301','135'],'deposit-interest':['867','116ב','116','135','1301'],'business-deductions':['NITAXCERT','159ג','1320','1342','1343','1344','106','1301'],family:['4435','4430','4440','101','106','1301','135'],'care-relief':['CARE44','116א','127','106','135','1301'],'employee-equity':['102PLAN','146','156','106','1301','135'],'period-credits':['101','106','116','135','1301'],'pension-relief':['PENSIONRELIEF','106','1301','135'],offences:['COMPOUND','DISCLOSUREHISTORY','DEBTRELIEF','1301'],administration:['6111','FOI','2279א','1301','1214'],'foreign-credit':['1324','1323','1301','1214'],notices:['140','2279א'],'special-period':['2604','1214','1301'],collection:['DEBTRELIEF','ADVANCES','2216א','1301'],'financial-services':['FSPREPORT'],restructuring:['1512','1512ד','982','983','984','984א','1214','1301'],reporting:['1345','1346','1213','1347','1301','1214'],'transfer-pricing':['1385','1485','1585','1685','1214','1301'],withdrawal:['159','159א','161ד','161ח','161','106'],trusts:['1327','152','147','141','142','143','144','148','149','151ח','153','154','150','1301','1324'],'foreign-entities':['150','1324','1301','1214','1327'],'cross-border':['2513','2513/2','1301','1324','1348'],start:['101'],refund:['135','106'],annual:['1301','106'],business:['1301','1320','1344','1342','1343'],investor:['1301','1322','1325','1324','1399י'],rental:['RENT','1301','1321','1324'],personal:['101','116','119','116ד','116א'],procedure:['1219','RULING'],multiple:['116','NI'],company:['1214','1281','1362','1214ב','62ASIM','1301'],partnership:['1504','1301','1320','106','116'],cooperative:['1228','1229','1229א','1229ב','1443','1301','106','101'],'small-business':['MICROREG','MICROREPORT','VATREG','116','1301','1320','106'],locality:['1312','1312א','101','106','135','1301'],residency:['116ע','1348','1301','1324'],disability:['1516','169','106','135','1301'],withholding:['806','2542','CERT','ADVANCES','2216א','126 / 856','106'],estate:['2805','4449','1301'],representation:['2279א'],retirement:['161ד','161ח','161','106'],leave:['161','116ג','106'],studies:['119','101']}[goal]??[];}
export function filterForms(forms,{goal='',query=''}={}){
 const selected=findForms(goal),text=query.trim().toLocaleLowerCase();
 const searchHebrew=/[א-ת]/.test(text);
 return forms.filter(form=>{
  if(selected.length&&!selected.includes(form.id))return false;
  if(/^\d+$/.test(text))return form.id.includes(text);
  const fields=[form.id,form.title,form.he,form.tag,form.description,form.next,...form.documents];
  if(fields.join(' ').toLocaleLowerCase().includes(text))return true;
  return searchHebrew&&fields.map(field=>translate(field)).join(' ').toLocaleLowerCase().includes(text);
 });
}
