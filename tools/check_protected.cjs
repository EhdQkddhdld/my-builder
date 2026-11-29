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
// Exact source transitions approved for v3.5.0 R2. An edit to either
// side of a changed block must be independently reviewed and pinned.
const r2Approved = {
  validateShotRegistry: ['211e4b64c8da27dd63856027df9271624664f537c0a1bf3be97bdee855923a85', 'd6a01a6a46501a29e1014babfc4d4e9c5e5c5f0b871717b754e99940c8b86790'],
  generate: ['57f49517d62fd4658d66bf4a419934cabaa5c64c17e2949bfaf3c5131265d0d2', 'c9b7496837f70e03e73c3f62f90328fce77ebae9534542d67e6534e0233815d0'],
  POSE_SHOT_CONFIG: ['42d0a14606a5700533b857d9c24c5452a5e96d588af7745cbf8437366add25ff', '4c2c76a035f1c61bd00f586f2437efe390126948bf94eef60987b4305f4ad94f'],
  SHOT_TEMPLATES: ['29a0429882fa28b47e4ea8a3d3017b28cb64bc6fb2f041a198757c2ad55fb31c', '0589e340638a10575ecdcb76e4a0f3d3a4a918fe06a03f652eecd12a361b2973'],
  POSE_BY_COUNT: ['81a45eed6a0210813ed8a4422f0b2ef824cf54470c75b63b5000e204710d8087', 'acd021c31a0ef6f111382bbc1552be1faacd472a7f9b67d886d3f678bb354160'],
  ARCHIVED_POSE_IDS: ['d55b556a614b174f758e78b29da5478f0c532a302790b774d7a4d23f65839ff8', '8c82a4896cdd3392d1cd9585081083c0512f5b5685b2ab703d1c0ba92c964ced'],
};
const digest = source => createHash('sha256').update(source).digest('hex');
const wanted = new Set(names);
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
  let unchanged=0, approved=0;
  for (const name of names) {
    const before=base.get(name)[0], after=candidate.get(name)[0];
    if (before===after) {
      unchanged++;
      console.log('PASS '+name);
      continue;
    }
    const transition=r2Approved[name];
    if (transition && digest(before)===transition[0] && digest(after)===transition[1]) {
      approved++;
      console.log('APPROVED v3.5.0 R2 '+name);
      continue;
    }
    console.log('UNAPPROVED CHANGE '+name);
  }
  console.log('Protected blocks unchanged: '+unchanged+'/'+names.length);
  console.log('Approved changes: '+approved+', unapproved changes: '+(names.length-unchanged-approved));
  if (approved && approved!==Object.keys(r2Approved).length) {
    console.error('Incomplete v3.5.0 R2 protected transition');
    process.exitCode=1;
  }
  if (unchanged+approved!==names.length) process.exitCode=1;
} catch (err) {
  console.error('Protected block check failed:',err.message);
  process.exitCode=1;
}
