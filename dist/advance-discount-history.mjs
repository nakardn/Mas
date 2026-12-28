const advanceRules={
  1979:{rate:12,condition:'The March instrument originally required payment by 9 June. The June amendment extended it to 30 June and added a special-period rule for companies. A separate August instrument set a 70-day full-payment rule at the same rate.'},
  1980:{rate:15,condition:'The May 1980 amendment changed the August 1979 scheme from 12% to 15%. Its full-payment test used 70 days from the start of the tax year or special assessment period.'},
  1981:{rate:25,condition:'The rule for tax year 1981 allowed 80 days from the start of the tax year or special assessment period to pay the full advance.'},
  1982:{rate:20,condition:'The temporary rule for tax year 1982 allowed 91 days from the start of the tax year to pay the full advance. Check a special assessment period separately.'},
  1983:{rate:20,condition:'The 20% amendment applied from tax year 1982. The separate 91-day rule named 1982 only. The general rule used the 70-day full-payment window.'},
  1984:{rate:25,condition:'The January 1984 amendment counted withholding that could be offset under §177. The July amendment excluded diamond-business advances for taxpayers keeping foreign-currency books.'},
  1985:{rate:null,condition:'The 1986 regulations cite an additional prior Gazette page. Its matching discount text remains unverified, so the 1985 rate is open.'},
  1986:{rate:10,condition:'The new rules required full payment within 70 days and excluded §177 withholding offsets, specified diamond-business advances and approved special periods starting before 1 January 1986.'},
  1987:{rate:5,condition:'The 1987 amendment lowered the percentage. Full payment within 70 days, the exclusion of §177 withholding offsets and the specified diamond-business exclusion continued.'},
};

export function historicalAdvanceRule(year){
  if(!Number.isInteger(year)||year<1979||year>1989)return null;
  return advanceRules[Math.min(year,1987)];
}

export function historicalAdvanceDiscount({year, advance, conditionsMet}={}) {
  const rule=historicalAdvanceRule(year);
  if (rule?.rate == null || conditionsMet !== true) return null;
  if (typeof advance !== 'string' || !/^\d{1,9}(?:\.\d{1,2})?$/.test(advance)) return null;
  const agorot = Math.round(Number(advance) * 100);
  if (agorot <= 0) return null;
  const {rate} = rule;
  return {rate, discount: agorot * rate / 10000};
}
