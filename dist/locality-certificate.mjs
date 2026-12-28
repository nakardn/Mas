export const ADULT_RESIDENCE_ROUTES = {
 employee:{
  option:'Employee living with parents or qualifying service personnel',
  mark:'1 – employee (שכירים)',
  evidence:[
   'For an employee living with parents, confirm their eligibility for a residence certificate.',
   'Ask the employer for the actual workplace and the qualifying locality address used for travel payments. The municipal instruction specifies work within 50 km of the city.',
   'For eligible permanent service or security personnel at a nearby or closed base, obtain a unit confirmation.',
  ],
 },
 business:{
  option:'Self-employed adult living with parents',
  mark:'2 – self-employed (עצמאיים)',
  evidence:[
   'Confirm the parents qualify for a residence certificate.',
   'Bring the business address and proof of payment of business municipal tax. The municipal instruction specifies an address within 50 km of the council boundary.',
  ],
 },
 rental:{
  option:'Tenant in a unit where rent includes both bills',
  mark:'3 – rented unit (יחידת דיור)',
  evidence:[
   'Bring the rental agreement showing that the rent covers municipal tax and water.',
   'Confirm the owner pays both charges on the property on an ongoing basis.',
  ],
 },
 other:{
  option:'Another situation or the category is unclear',
  mark:null,
  evidence:['Collect evidence of your actual home and ask the assessing officer how to present it for tax coordination or for the relevant annual return or refund claim.'],
 },
};

export function adultResidencePayrollReview({route, residenceChecked, marked, travelConfirmed, housing} = {}) {
 if (!Object.hasOwn(ADULT_RESIDENCE_ROUTES, route)) return 'choose-route';
 if (route === 'other') return 'refer';
 if (residenceChecked !== true) return 'check-residence';
 if (route === 'business') return 'municipal-only';
 if (housing === 'yes') return 'employer-housing';
 if (housing !== 'no' || marked !== true || travelConfirmed !== true) return 'check-payroll';
 return 'present-to-payroll';
}
