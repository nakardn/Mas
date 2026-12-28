// Section 9A, first eligibility in 2026. Guide arithmetic is kept separate
// from substituting the published rounded ceilings into the statutory ratio.
export const RETIREMENT_2026=Object.freeze({year:2026,ceiling:9430,rate:.575,basicRate:.35,months:180,annualGrantCeiling:13750,guideCoefficient:1.35});
const amount=(value,name)=>{if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1e9)throw new RangeError(`${name} must be a finite amount from 0 to 1,000,000,000.`);return value;};
export function retirementBasket({year=2026,pension=10000,indexedGrants=0,commutation=0,scopeVerified=false}={}){
 if(year!==2026)throw new RangeError('This worksheet supports first eligibility in 2026 only. Earlier fixations and later years require their own review.');
 if(scopeVerified!==true)throw new RangeError('Confirm first eligibility, pension classification and the verified grant/commutation scope before calculating.');
 amount(pension,'Qualifying monthly pension');amount(indexedGrants,'Relevant indexed exempt grants');amount(commutation,'Total exempt commutation');
 const c=RETIREMENT_2026,basket=c.ceiling*c.rate*c.months,basicBasket=c.ceiling*c.basicRate*c.months,additionalBasket=basket-basicBasket;
 const formulaCoefficient=basicBasket/(c.annualGrantCeiling*32);
 const layer=coefficient=>{const uncappedGrantReduction=indexedGrants*coefficient,grantReduction=Math.min(uncappedGrantReduction,basicBasket),afterGrants=basket-grantReduction,remaining=Math.max(0,afterGrants-commutation),monthlyCapacity=remaining/c.months,monthlyExempt=Math.min(pension,monthlyCapacity);return {coefficient,uncappedGrantReduction,grantReduction,afterGrants,remaining,monthlyCapacity,monthlyExempt,taxablePension:Math.max(0,pension-monthlyExempt),commutationWithinBasket:commutation<=afterGrants};};
 const guide=layer(c.guideCoefficient),formula=layer(formulaCoefficient);
 if(!guide.commutationWithinBasket)throw new RangeError('The entered exempt commutation exceeds the remaining guide basket. Review the withdrawal and exemption allocation; excess is not automatically exempt.');
 return {year,pension,indexedGrants,commutation,basket,basicBasket,additionalBasket,...guide,formula,monthlyDifference:guide.monthlyExempt-formula.monthlyExempt};
}
// Independent expected figures are printed in the Tax Authority's 2026 Form 161D guide.
// Names identify published examples, not real user records. Values are not inferred by this model.
export const RETIREMENT_EXAMPLES=[
 {id:'a',label:'A · ₪10,000 pension',pension:10000,indexedGrants:0,commutation:0,page:3,publishedExempt:5422,publishedTaxable:4578},
 {id:'b',label:'B · ₪6,000 pension',pension:6000,indexedGrants:0,commutation:0,page:4,publishedExempt:5422,publishedTaxable:578},
 {id:'c',label:'C · ₪5,400 pension',pension:5400,indexedGrants:0,commutation:0,page:4,publishedExempt:5400,publishedTaxable:0},
 {id:'d',label:'D · 40 working years',pension:12000,indexedGrants:440000,commutation:0,page:7,publishedExempt:2122,publishedTaxable:9878,note:'The source selects ₪550,000 × 32/40 = ₪440,000 of the exempt grant for the relevant working years. MAS receives that selected indexed figure; it does not perform your employment-history selection.'},
 {id:'e',label:'E · ₪300,000 grants',pension:14000,indexedGrants:300000,commutation:0,page:8,publishedExempt:3172,publishedTaxable:10828},
 {id:'f',label:'F · Full basket as capital',pension:10000,indexedGrants:0,commutation:976005,page:10,publishedExempt:0,publishedTaxable:10000},
 {id:'g',label:'G · ₪500,000 as capital',pension:12000,indexedGrants:0,commutation:500000,page:11,publishedExempt:2644,publishedTaxable:9356},
 {id:'h',label:'H · Grants + capital',pension:7000,indexedGrants:200000,commutation:400000,page:12,publishedExempt:1700,publishedTaxable:5300,note:'The source lists a ₪306,005 remaining basket. Its division line prints ₪306,055; the preceding arithmetic gives ₪306,005, which MAS uses. Both yield the printed whole-shekel result of ₪1,700.'}
];
