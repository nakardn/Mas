// The source's statutory labels are different from the internal file ordering.
export function statutoryPartReference(part){return String(part?.titleHe||'').split(':')[0].trim();}
