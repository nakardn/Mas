export function taiwanEmploymentReview({days,localEmployer,localBaseBearsPay,verified}={}){
 if(verified!==true)throw new RangeError('Verify treaty residence, where the work was performed and that ordinary Article 15 employment applies.');
 if(!Number.isInteger(days)||days<0||days>366)throw new RangeError('Enter the highest verified count of days in any qualifying 12-month period.');
 if(!['yes','no','unknown'].includes(localEmployer)||!['yes','no','unknown'].includes(localBaseBearsPay))throw new RangeError('Review both employer facts or mark them as unknown.');
 const checks=[days<=183,localEmployer==='unknown'?null:localEmployer==='no',localBaseBearsPay==='unknown'?null:localBaseBearsPay==='no'];
 const status=checks.includes(false)?'ordinary-rule':checks.includes(null)?'needs-evidence':'short-stay';
 return {checks,status};
}
