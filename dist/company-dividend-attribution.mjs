export const FIRST_RECIPIENT = 'first-recipient';
export const MAX_OWNERSHIP_ROWS = 16;

function divisor(a, b) {
 while (b > 0n) [a, b] = [b, a % b];
 return a;
}

function ratio(n, d) {
 const factor = divisor(n, d);
 return { n: n / factor, d: d / factor };
}

function ownershipShare(value) {
 const text = String(value).trim();
 const fraction = /^(\d{1,9})\s*\/\s*(\d{1,9})$/.exec(text);
 const percent = /^(\d{1,3})(?:\.(\d{1,6}))?%?$/.exec(text);
 if (!fraction && !percent) throw new RangeError('Enter a profit share such as 25% or 1/3.');
 const [n, d] = fraction ? [BigInt(fraction[1]), BigInt(fraction[2])] : [
  BigInt(percent[1] + (percent[2] || '')), 100n * 10n ** BigInt(percent[2]?.length ?? 0),
 ];
 if (n === 0n || d === 0n || n > d) throw new RangeError('Each profit share must be greater than zero and at most 100%.');
 return ratio(n, d);
}

/** Regulation 3(a) and (d), for one receipt verified as subject to regulation 2. */
export function attributeCompanyDividend({ gross, withheld, links, verified = false } = {}) {
 if (verified !== true) throw new RangeError('Confirm the receipt, withholding and ownership records before calculating.');
 for (const [amount, label] of [[gross, 'Dividend'], [withheld, 'Withholding']]) {
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e9 || Math.round(amount * 100) / 100 !== amount) {
   throw new RangeError(`${label} must be a positive amount up to ₪1 billion, entered to the nearest agora.`);
  }
 }
 if (withheld > gross) throw new RangeError('Withholding cannot exceed the gross dividend.');
 if (!Array.isArray(links) || links.length < 1 || links.length > MAX_OWNERSHIP_ROWS) {
  throw new RangeError(`Enter between 1 and ${MAX_OWNERSHIP_ROWS} ownership links.`);
 }
 const nodes = new Map([[FIRST_RECIPIENT, { label: 'First receiving company', final: false, share: ratio(1n, 1n), allocated: ratio(0n, 1n) }]]);
 const branches = links.map(({ id, parentId, label, share: input, final }) => {
  const parent = nodes.get(parentId);
  if (!id || nodes.has(id) || !parent || parent.final || typeof final !== 'boolean') {
   throw new RangeError('Each ownership link must start at the first company or an intermediary entered above it.');
  }
  label = typeof label === 'string' ? label.trim() : '';
  if (!label || label.length > 60) throw new RangeError('Enter a name or reference of up to 60 characters for each recipient.');
  const share = ownershipShare(input);
  const { n, d } = parent.allocated;
  parent.allocated = ratio(n * share.d + share.n * d, d * share.d);
  const node = { label, final, share: ratio(parent.share.n * share.n, parent.share.d * share.d), allocated: ratio(0n, 1n) };
  nodes.set(id, node);
  return { node, parent };
 });
 for (const { label, final, allocated } of nodes.values()) {
  if (!final && allocated.n !== allocated.d) throw new RangeError(`Profit rights leaving ${label} must add up to exactly 100%.`);
 }

 const allocations = branches.map(({ node, parent }) => {
  const portion = Number(node.share.n) / Number(node.share.d);
  return { label: node.label, parent: parent.label, final: node.final, portion,
   deemedDividend: gross * portion, withholdingShare: withheld * portion };
 });
 return { gross, withheld, allocations };
}
