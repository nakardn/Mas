import test from 'node:test';
import assert from 'node:assert/strict';
import {csv,checklistText} from '../dist/exports.mjs';
import {filingPlan} from '../dist/planning.mjs';
import {SOURCES} from '../dist/data.mjs';
test('CSV is UTF-8 friendly, quotes every cell and escapes embedded quotes/newlines',()=>{const out=csv([['מס, test','He said "yes"'],['value',13404.087],['multi\nline',-23206.2]]);assert.ok(out.startsWith('\uFEFF'));assert.match(out,/"מס, test","He said ""yes"""/);assert.match(out,/"value","13404.09"/);assert.match(out,/"multi\nline","-23206.2"/);});
test('Checklist export preserves year, preparation progress, event evidence and source URLs',()=>{const plan=filingPlan({year:2020,route:'salary',events:['departure']}),out=checklistText(plan,new Set(['income']),SOURCES);assert.match(out,/2020 preparation/);assert.match(out,/31 December 2026/);assert.match(out,/\[x\] Collect every 2020/);assert.match(out,/\[ \] Add Form 161/);assert.ok(out.includes(SOURCES.refund.url));assert.match(out,/not an official form or submission/);});
test('Current-year checklist export cannot imply that a return has been filed',()=>{const plan=filingPlan({year:2026,route:'required'}),out=checklistText(plan,new Set(plan.steps.map(s=>s.id)),SOURCES);assert.match(out,/Do not file/);assert.match(out,/Wait until the year ends/);assert.match(out,/not an official form or submission/);});
