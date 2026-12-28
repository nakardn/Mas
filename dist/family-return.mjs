const declarationService = 'https://www.gov.il/he/service/family-status-change-annual-report-4430';
const declarationForm = 'https://www.gov.il/BlobFolder/service/family-status-change-annual-report-4430/he/itc4430.pdf';
const refundInstruction = 'https://www.gov.il/BlobFolder/policy/inst-13-2021/he/IncomeTax_inst-13-2021.pdf';

export const FAMILY_RETURN_EVENTS = {
 marriage:'Married during the tax year',
 reunited:'Returned to a shared household after recorded separation',
 separated:'Married and now living apart',
 priorRefund:'Separated or divorced and claiming a refund for a prior married year'
};

export function familyReturnPlan({event,choice,channel}={}) {
 if (!Object.hasOwn(FAMILY_RETURN_EVENTS,event)) return null;
 if (event==='separated') return {
  title:'Report living apart with Form 4440',
  steps:[
   'Check the status recorded by the Tax Authority. The assessor reviews whether you live apart and maintain separate households.',
   'Prepare the declaration signed with a lawyer and keep the court or other supporting documents requested by the service.'
  ],
  links:[['Open the official Form 4440 service','https://www.gov.il/he/service/itc4440']]
 };
 if (event==='priorRefund') return {
  title:'Check authorization for the refund payment',
  steps:[
   'Use the instructions for the tax year when you were married and confirm how the return should be filed.',
   'Review Form 4442 for payment to a bank account after divorce or separation. Check the required signatures and bank proof or any applicable court decision with the Tax Authority.'
  ],
  links:[['Open the official Form 4442 service','https://www.gov.il/he/service/itc4442']]
 };
 const steps=[];
 const links=[['Open the official Form 4430 service',declarationService],['Read Form 4430 and its signature instructions',declarationForm]];
 if (event==='reunited') {
  steps.push('If the Tax Authority still records you as separated, review Form 4441 to update the shared-household status. The return choice for the change year uses Form 4430 or the relevant reporting screen.');
  links.push(['Open the official Form 4441 service','https://www.gov.il/he/service/itc4441']);
 }
 if (choice==='joint') {
  steps.push('Prepare one return including both spouses’ income for the year.');
 } else if (choice==='separate') {
  steps.push('Prepare separate returns, each with that spouse’s income, following the reporting treatment for the status before the change. For a signed Form 4430, the other spouse signs the separate-return commitment in section D under §131(a)(1).');
 } else {
  steps.push('Agree whether to submit one return with both spouses’ income or file separately for this tax year. Record the choice before completing the filing.');
 }
 if (channel==='refund-online') {
  links.push(['Read Tax Authority Instruction 13/2021, §§3.2.4–3.2.6',refundInstruction]);
  if (choice==='separate') {
   steps.push('The online refund instruction calls for Form 4430 signed by both spouses when the separate returns are transmitted.');
  } else if (choice==='joint') {
   steps.push('Select a joint claim in the refund system. The published procedure prevents the second spouse from opening a separate claim for the same year.');
  } else {
   steps.push('If you postpone the choice in the refund system, the change year stays unavailable until you choose how to file. Check its filing deadline independently.');
  }
 } else if (channel==='non-online') {
  steps.push('Prepare Form 4430 for the non-online filing. Follow the official submission instructions and retain the confirmation.');
 } else if (channel==='online') {
  steps.push('If you declare the choice in advance, use the Form 4430 procedure. If you make the choice as you file online, complete the declaration in the reporting workflow before sending the return.');
 } else {
  steps.push('Check whether you will declare in the online return system or prepare Form 4430 for a non-online filing or an advance declaration.');
 }
 return {title:'Declare how you will file for the year of the change',steps,links};
}
