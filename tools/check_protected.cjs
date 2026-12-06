#!/usr/bin/env node
'use strict';
// Byte-exact source guard for the 15 approved core declarations.
// Node 22.16.0 provides the bundled Acorn parser; no application dependency.
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const names = [
  'assignTough', 'scanFlatGroups', 'validateShotRegistry', 'rd210ValidSlots',
  'canAssignTough', 'applyFramingCascade', 'generate', 'POSE_SHOT_CONFIG',
  'SHOT_TEMPLATES', 'EXTRA_SHOT_DEFS', 'CONFLICT_GROUPS', 'POSE_BY_COUNT',
  'CORE_BED_1V1_IDS', 'ARCHIVED_POSE_IDS', 'TOUGH_ACTION_LIB'
];
const wanted = new Set(names);
// User-approved exact AST transitions. Only these exact (from -> to) SHA-256 pairs are allowed.
const approvedTransitions = {
  generate: [
    {
      label: 'v3.12.0',
      from: '3f707e3389ea3e1d672ed22fc6a3c5f504e0047177bea912370d7709dc77ff35',
      to: 'b4c38f39f91c0ee652094c6f72941a0bc1962c643bb06b259b34b3f35a12b2e2'
    }
  ],
  validateShotRegistry: [
    {
      label: 'v3.20.0',
      from: 'd6a01a6a46501a29e1014babfc4d4e9c5e5c5f0b871717b754e99940c8b86790',
      to: 'd487d1c24b8d8314cb2c8325ca881813d3a8e1b8f58b16761fd4eba2c628b133'
    },
    {
      label: 'v3.21.0',
      from: 'd487d1c24b8d8314cb2c8325ca881813d3a8e1b8f58b16761fd4eba2c628b133',
      to: '63aee5a486c732312274c94c0376aa78ff8f85a8fa79effac70db53d33cb02b0'
    }
  ],
  POSE_SHOT_CONFIG: [
    {
      label: 'v3.20.0',
      from: '1a0ec675fb6f212d5a20f805f32a5177a7fcd4eae1b6822cea4085a76cc25d85',
      to: '4074ddc962c390efbd0715068c2737f85468a22664933e5c35fc28e65c76c160'
    },
    {
      label: 'v3.21.0',
      from: '4074ddc962c390efbd0715068c2737f85468a22664933e5c35fc28e65c76c160',
      to: '50a3cfabcff8e917b14ff2c20361d4acbb0fde2b0f2b26a7df250d5a3a9dce78'
    }
  ],
  POSE_BY_COUNT: [
    {
      label: 'v3.20.0',
      from: '9ba8ef3fb52bd1bbc411116d230064404eddd6fa20b3cf02cc613e8f059aa802',
      to: 'bc40db8482aa6e915a6740da70cb355ec32c9d3272608abafed2e52bb23cb8f7'
    },
    {
      label: 'v3.21.0',
      from: 'bc40db8482aa6e915a6740da70cb355ec32c9d3272608abafed2e52bb23cb8f7',
      to: '73f272c9f0ccb76381251dce72ce50e4bea882860823661940ddd5ad31a1bb22'
    }
  ],
  ARCHIVED_POSE_IDS: [
    {
      label: 'v3.20.0',
      from: '8c82a4896cdd3392d1cd9585081083c0512f5b5685b2ab703d1c0ba92c964ced',
      to: '49a295a1bb23af9d172df3d6a2db8153840aec51b580dfb7e37a62749cde641d'
    }
  ]
};
const digest = source => createHash('sha256').update(source).digest('hex');

const jsTypes = new Set(['','text/javascript','application/javascript','module','text/ecmascript','application/ecmascript']);
function collect(path) {
  const html = fs.readFileSync(path,'utf8');
  const found = new Map(names.map(n => [n,[]]));
  const scripts = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let match;
  let count = 0;
  while ((match = scripts.exec(html)) !== null) {
    const attrs = match[1];
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const type = (/\btype\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] || '').trim().toLowerCase();
    if (!jsTypes.has(type)) continue;
    const source = match[2];
    if (!source.trim()) continue;
    count++;
    const ast = acorn.parse(source,{ecmaVersion:'latest',sourceType:type==='module'?'module':'script',allowHashBang:true});
    function visit(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type==='FunctionDeclaration' && node.id && wanted.has(node.id.name)) {
        // The protected generate is the original synchronous engine,
        // not the separate async API function of the same name.
        if (node.id.name!=='generate' || !node.async) {
          found.get(node.id.name).push(source.slice(node.start,node.end));
        }
      }
      if (node.type==='VariableDeclaration') {
        for (const decl of node.declarations) {
          if (decl.id.type==='Identifier' && wanted.has(decl.id.name)) {
            found.get(decl.id.name).push(source.slice(node.start,node.end));
          }
        }
      }
      for (const value of Object.values(node)) {
        if (Array.isArray(value)) for (const item of value) visit(item);
        else if (value && typeof value==='object') visit(value);
      }
    }
    visit(ast);
  }
  if (!count) throw new Error('No executable inline scripts: '+path);
  for (const [name, blocks] of found) {
    if (blocks.length!==1) throw new Error(path+': '+name+' matched '+blocks.length+' declarations; expected exactly 1');
  }
  return found;
}
try {
  if (process.argv.length!==4) throw new Error('Usage: node --expose-internals tools/check_protected.cjs BASE_HTML CANDIDATE_HTML');
  const base=collect(process.argv[2]), candidate=collect(process.argv[3]);
  let pass=0;
  for (const name of names) {
    const from=base.get(name)[0], to=candidate.get(name)[0];
    const equal=from===to;
    const rules=approvedTransitions[name]||[];
    const matched=!equal?rules.find(rule=>digest(from)===rule.from&&digest(to)===rule.to):null;
    const approved=Boolean(matched);
    console.log((equal?'PASS ':approved?'PASS approved '+matched.label+' transition ':'CHANGED ')+name);
    if (equal||approved) pass++;
  }
  console.log('Protected blocks verified: '+pass+'/'+names.length);
  if (pass!==names.length) process.exitCode=1;
} catch (err) {
  console.error('Protected block check failed:',err.message);
  process.exitCode=1;
}
