function money(value,name){if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>1e9)throw new RangeError(name+' must be a number from zero to one billion.');return value;}
function scope(p){if(p.year!==2026||p.recordsVerified!==true||p.routeVerified!==true)throw new RangeError('Verify the actual ordinary 2026 route and complete records.');}
export function relativesDistribution(p){
 scope(p);const profitPool=money(p.profitPool,'Profit pool'),capitalPool=money(p.capitalPool,'Proven qualifying capital');
 if(!Array.isArray(p.recipients)||p.recipients.length<1||p.recipients.length>10)throw new RangeError('Use one to ten anonymous recipient rows.');
 const recipients=p.recipients.map((r,i)=>{if(!r||typeof r.resident!=='boolean')throw new RangeError('Recipient residence must be independently verified.');return {recipient:i+1,resident:r.resident,amount:money(r.amount,'Distribution')};});
 const distribution=recipients.reduce((s,r)=>s+r.amount,0);if(distribution>1e9||distribution>profitPool+capitalPool)throw new RangeError('Distribution exceeds the supported amount or the verified profit/capital pools.');
 const profitDistributed=Math.min(distribution,profitPool),capitalDistributed=distribution-profitDistributed;
 const rows=recipients.map(r=>{const share=distribution?r.amount/distribution:0,profit=profitDistributed*share,capital=capitalDistributed*share;return {...r,share,profit,capital,residentTaxComponent:r.resident?profit*.30:null};});
 return {year:2026,route:'distribution',profitPool,capitalPool,distribution,profitDistributed,capitalDistributed,remainingProfit:profitPool-profitDistributed,remainingCapital:capitalPool-capitalDistributed,rows,residentTaxComponent:rows.reduce((s,r)=>s+(r.residentTaxComponent??0),0),eligibilityDetermined:false,finalAnnualTax:null,foreignTax:null,refundOrDebt:null};
}
export function relativesDesignated(p){scope(p);const income=money(p.income,'Verified designated taxable foreign income');return {year:2026,route:'designated',income,rate:.25,taxComponent:income*.25,laterDistributionTax:null,eligibilityDetermined:false,finalAnnualTax:null,foreignTax:null,refundOrDebt:null};}

export function trustTerminationLoss({route,loss,recipientValue,totalValue,confirmed}={}){
 if(confirmed!==true)throw new RangeError('Confirm the trust has ended and the remaining loss and allocation records qualify.');
 if(!['settlor','beneficiary'].includes(route))throw new RangeError('Choose the confirmed allocation route.');
 money(loss,'Verified remaining loss');
 money(recipientValue,'Value for this person');
 money(totalValue,'Value for everyone in the allocation');
 if(totalValue===0||recipientValue>totalValue)throw new RangeError('Enter a positive total value at least as large as this person’s value.');
 const share=recipientValue/totalValue;
 return {share,allocatedLoss:loss*share};
}
