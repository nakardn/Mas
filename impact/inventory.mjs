// Static scope for the compiler. Discover exports from MAS itself, including
// modules without test imports. Never import app.mjs or evaluate a worksheet.
import {parse} from 'acorn';
import {readFileSync, readdirSync} from 'node:fs';
import {join, posix} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const ui = new Set(['app','i18n','lazy-panels','study-fields','localized-download','exports',
  'tool-directory','provision-tool-links','deduction-clause-index','other-income-catalog','exemption-catalog',
  'legal-evidence-model','legal-structure','implementation-inventory','ordinance','ordinance-model','ordinance-evidence']);
const controllers = new Set(['useAssessmentYearForOrder','getAnnualPrizeBaseline','syncAnnualDonationBalances',
  'getForm134EmploymentDraft','getForeignLossRestrictionEvent','downloadImplementation','refreshPointsSalary',
  'openRenewableRecordkeeping','loadDomesticRentalGross','selectRulingFeeRoute','openWorkReliefRoute']);
const display = new Set(['bindElectionPay','bindPayrollRounding','findForms','filterForms','closelyExample',
  'refundHoldLabels','workerCreditSources','institutionPenaltyRateSource','searchLocalities','normalizeLocality',
  'bonusPayRows','capitalLossRows','distributionRows','kibbutzStudyFundRows','providerIndexationRows','depositRows',
  'disabilityRows','grantExportRows','annualReturnDeadlineNotes','procedureNotes','refundHoldNotes','pointNotes']);

function classify(file,name) {
  const stem = file.slice(0,-4);
  if (/^(impact-|rule-|salary-(?:affine|impact)$)/.test(stem)) return ['tooling','Analysis infrastructure'];
  if (stem.startsWith('locales/') || ui.has(stem)) return ['support','Presentation, search, export or evidence index'];
  const workspace = stem.endsWith('-workspace');
  if (workspace && (controllers.has(name) || /^(?:bind|mount|render|set|getSelected)[A-Z]/.test(name)))
    return ['workspace','Browser controller or saved form state'];
  if (display.has(name) || name.endsWith('CSV')) return ['support','Presentation or example data'];
  return ['rule',workspace ? 'Calculation inside a workspace' : 'Domain operation or supporting rule'];
}

function children(node,visit) {
  for (const k in node) {
    const v = node[k];
    if (v?.type) visit(v);
    else if (Array.isArray(v)) for (const item of v) if (item?.type) visit(item);
  }
}

const isFunction = n => ['FunctionDeclaration','ArrowFunctionExpression','FunctionExpression'].includes(n?.type);
const browser = new Set(['window','document','navigator','location','localStorage','sessionStorage','self','fetch']);
const key = n => n.name ?? n.value;
const target = (file,spec) => spec.startsWith('.') ? posix.join(posix.dirname(file),spec) : spec;

function inspect(file,source) {
  const body = parse(source,{ecmaVersion:'latest',sourceType:'module',locations:true}).body;
  const locals = new Map(), exposed = new Map(), stars = [];
  const dependencies = new Set(), dynamicImports = new Set(), browserGlobals = new Set(), initStatements = [];
  function walk(n,top=true) {
    if (n.type==='ImportExpression') dynamicImports.add(n.source.type==='Literal' ? target(file,n.source.value) : null);
    if (isFunction(n)) top = false;
    if (top && n.type==='Identifier' && browser.has(n.name)) browserGlobals.add(n.name);
    children(n,c=>{
      // Plain object keys (e.g. a guide's "self" label) are not global reads.
      if (!n.computed && (n.type==='Property' && !n.shorthand && c===n.key ||
          n.type==='MemberExpression' && c===n.property)) return;
      walk(c,top);
    });
  }
  for (const node of body) {
    walk(node);
    const dep = node.source && target(file,node.source.value);
    if (dep) dependencies.add(dep);
    const declaration = node.declaration ?? node;
    if (node.type==='ImportDeclaration') {
      for (const s of node.specifiers) if (s.type!=='ImportNamespaceSpecifier')
        locals.set(s.local.name,{dep,name:s.imported ? key(s.imported) : 'default'});
    } else if (node.type==='ExportAllDeclaration') {
      if (!node.exported) stars.push(dep);
    } else if (node.type==='ExportDefaultDeclaration') {
      exposed.set('default',declaration);
    } else if (declaration.type==='FunctionDeclaration' || declaration.type==='VariableDeclaration') {
      function register(id,nodeValue) {
        if (id.type!=='Identifier') return;
        locals.set(id.name,nodeValue);
        if (node.type==='ExportNamedDeclaration') exposed.set(id.name,id);
      }
      if (isFunction(declaration)) register(declaration.id,declaration);
      else for (const d of declaration.declarations) register(d.id,d.init);
    } else if (node.type==='ExportNamedDeclaration') {
      for (const s of node.specifiers) exposed.set(key(s.exported),dep ? {dep,name:key(s.local)} : s.local);
    } else initStatements.push(node.loc.start.line);
  }
  return {locals,exposed,stars,info:{file,dependencies:[...dependencies],dynamicImports:[...dynamicImports],
    browserGlobals:[...browserGlobals],initStatements,exports:[]}};
}

// Source keys are POSIX paths relative to dist/. Accepting in-memory modules
// lets tests exercise alias handling without synthetic files in the website.
export function indexModules(sources) {
  const index = new Map();
  for (const [file,source] of sources) index.set(file,inspect(file,source));
  // Propagate export-star names even through chains. MAS uses named exports.
  let changed;
  do {
    changed = false;
    for (const mod of index.values()) for (const dep of mod.stars) {
      for (const name of index.get(dep)?.exposed.keys() ?? []) {
        if (name==='default' || mod.exposed.has(name)) continue;
        mod.exposed.set(name,{dep,name});
        changed = true;
      }
    }
  } while (changed);

  function resolve(file,node,seen=new Set()) {
    if (!node || seen.has(node)) return null;
    seen.add(node);
    if (isFunction(node)) return {definedIn:file,line:node.loc.start.line};
    if (node.dep) return resolve(node.dep,index.get(node.dep)?.exposed.get(node.name),seen);
    if (node.type==='Identifier') return resolve(file,index.get(file).locals.get(node.name),seen);
    return null;
  }
  const modules = [], entries = [];
  for (const [file,mod] of index) {
    modules.push(mod.info);
    for (const [name,node] of mod.exposed) {
      const where = resolve(file,node);
      if (!where) continue;
      const [kind,reason] = classify(file,name);
      entries.push({file,name,...where,kind,reason});
      mod.info.exports.push(name);
    }
  }
  return {modules,entries,rules:entries.filter(e=>e.kind==='rule')};
}

export function inventory(root=dist) {
  if (root instanceof URL) root=fileURLToPath(root);
  const files = readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.mjs')).sort();
  return indexModules(files.map(f=>[f.replaceAll('\\','/'),readFileSync(join(root,f),'utf8')]));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const {modules,entries,rules} = inventory();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({modules,entries},null,2));
  } else {
    console.log(modules.length+' modules, '+entries.length+' exported functions, '+rules.length+
      ' candidate rules in '+new Set(rules.map(e=>e.file)).size+' modules');
    for (const {file,name,line} of rules) console.log(file+':'+line+'  '+name);
  }
}
