import {readFileSync} from 'node:fs';

// Keep the source-test captures plain JSON. These two sentinels are allowed
// only in the reviewed supplement for APIs with non-JSON parameters.
function revive(_key, value) {
  if (value && typeof value === 'object' && Object.keys(value).length === 1) {
    if (value.$positiveInfinity === true) return Infinity;
    if (typeof value.$date === 'string') {
      const date = new Date(value.$date);
      if (!Number.isFinite(date.getTime())) throw new RangeError('Invalid corpus date');
      return date;
    }
  }
  return value;
}

const captured = JSON.parse(readFileSync(new URL('./cases.json', import.meta.url),'utf8'));
const supplement = JSON.parse(readFileSync(new URL('./supplement.json', import.meta.url),'utf8'),revive);
export const cases = [...captured,...supplement];
