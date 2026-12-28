// Scoped domestic business-loss worksheet. research/expenses-losses.md records the law checks.
const TYPES=['current-business','carried-business','building','foreign','capital'];
const TARGETS=['salary','business','business-gain','other'];
const CHOICES=['yes','no','unknown'];

export function rentalLossCarryforward({openingLoss, firstYear, years, confirmed} = {}) {
 if (confirmed !== true) throw new RangeError('Verify the opening balance and income for the same building.');
 if (!Number.isInteger(firstYear) || firstYear < 2024 || firstYear > 2026 || !Array.isArray(years)
   || years.length === 0 || firstYear + years.length - 1 > 2026) {
  throw new RangeError('Enter consecutive tax years within 2024–2026.');
 }
 const cents = (value, label) => {
  const amount = Math.round(value * 100);
  if (!Number.isFinite(value) || value < 0 || value > 1e9 || amount / 100 !== value) {
   throw new RangeError(label + ' must be a shekel amount from 0 to 1,000,000,000 with up to two decimal places.');
  }
  return amount;
 };
 const opening = cents(openingLoss, 'Opening loss');
 let remaining = opening;
 const rows = years.map(({year, income}, index) => {
  if (year !== firstYear + index) throw new RangeError('Enter every year in order. Use zero for a year without eligible income.');
  const incomeCents = cents(income, 'Same-building net rental income');
  const used = Math.min(remaining, incomeCents);
  const start = remaining;
  remaining -= used;
  return {year, opening:start / 100, income:incomeCents / 100, used:used / 100,
   incomeAfter:(incomeCents - used) / 100, remaining:remaining / 100};
 });
 return {rows, used:(opening - remaining) / 100, remaining:remaining / 100};
}

export function lossRoute({type='current-business',target='salary',loss=0,income=0,verified='unknown',books='unknown',noBusinessIncome='unknown',ceased='unknown',ordinaryOrigin='unknown'}={}){
 if(!TYPES.includes(type)||!TARGETS.includes(target))throw new RangeError('Unknown loss route');
 for(const v of [verified,books,noBusinessIncome,ceased,ordinaryOrigin])if(!CHOICES.includes(v))throw new RangeError('Unknown confirmation');
 for(const v of [loss,income])if(!Number.isFinite(v)||v<0)throw new RangeError('Amounts must be finite and nonnegative');
 const result=(status,title,explanation,sections)=>({status,title,explanation,sections});
 if(type==='foreign')return result('separate','Use the foreign-loss rules','Section 29 has source baskets, ordering, elections and a loss-year return requirement. The domestic section 28 arithmetic is not applied.',['29','28','131']);
 if(type==='capital')return result('separate','Use the capital-loss rules','Section 92 governs capital losses. Do not treat an investment disposal loss as an ordinary business loss merely because both are called losses.',['88','92']);
 if(type==='building')return result('separate','Keep the building loss with the same property','Section 28(h) provides a carry-forward route against income from the same building. Use the building worksheet for ordinary taxable rent in Israel. Foreign building losses also need section 29.',['28','29']);
 if(target==='other')return result('separate','Check this income category before offsetting','Investment income, special rates and the section 28(c) election need separate analysis. This worksheet covers salary, ordinary business income and a business capital gain only.',['28','92']);
 if(verified!=='yes'||books!=='yes')return result('review','Verify the loss and records first','Use an established, unused tax loss whose corresponding profit would be taxable. Section 33 can restrict loss recognition or use where required or acceptable books are missing. This worksheet cannot establish those facts.',['28','33']);
 if(type==='carried-business'&&target==='salary'){
  if([noBusinessIncome,ceased,ordinaryOrigin].includes('no'))return result('unavailable','The carried-loss salary exception is not met','All three section 28(b) conditions must hold. This answer does not prevent an offset against another legally permitted income category.',['28']);
  if([noBusinessIncome,ceased,ordinaryOrigin].includes('unknown'))return result('review','Check all three salary conditions','Confirm no business or professional income in the offset year, cessation of the loss-making business, and that the loss did not come from a house, family or transparent company of the specified kinds.',['28']);
 }
 const used=Math.min(loss,income);
 return {...result('calculation',used?'An offset within the stated scope':'No offset in these entered amounts',type==='current-business'?'Current-year domestic business-loss arithmetic under section 28(a).':'Carried domestic business-loss arithmetic under section 28(b). A loss usable in an earlier year cannot simply be saved for a later one.',['28','33']),used,incomeAfter:income-used,remaining:loss-used,loss,income};
}
