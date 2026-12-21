'use strict';
// Node 22.16.0, same bundled parser as check_protected.cjs. Build only; no eval or network.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const root = path.resolve(__dirname, '..');
const names = ['CORE_BED_1V1_IDS','ARCHIVED_POSE_IDS','POSE_BY_COUNT','POSE_AFTER_BY_COUNT','EXTRA_SHOT_DEFS','SHOT_TEMPLATES','POSE_SHOT_CONFIG','POSE_ROLE_PATCH_V313'];
const forbidden = new Set(['__proto__','constructor','prototype']);
function validateExpression(n) {
  assert(n && typeof n === 'object', 'invalid expression');
  switch(n.type) {
    case 'Literal': assert(!n.regex && !n.bigint && (n.value===null || ['string','number','boolean'].includes(typeof n.value)), 'invalid literal'); return;
    case 'ArrayExpression': n.elements.forEach(validateExpression); return;
    case 'ObjectExpression': {
      const keys = new Set();
      for(const p of n.properties) {
        assert(p.type==='Property' && p.kind==='init' && !p.computed && !p.method && !p.shorthand, 'invalid property');
        const key=p.key.type==='Identifier'?p.key.name:p.key.type==='Literal'?String(p.key.value):null;
        assert(key!==null && !forbidden.has(key) && !keys.has(key), 'invalid or duplicate property'); keys.add(key);
        validateExpression(p.value);
      }
      return;
    }
    case 'NewExpression': assert(n.callee.type==='Identifier' && n.callee.name==='Set' && n.arguments.length===1 && n.arguments[0].type==='ArrayExpression', 'invalid Set'); n.arguments.forEach(validateExpression); return;
    case 'CallExpression': assert(n.callee.type==='Identifier' && n.callee.name==='S' && !n.optional, 'invalid shot helper'); n.arguments.forEach(validateExpression); return;
    case 'MemberExpression': assert(!n.computed && !n.optional && n.object.type==='Identifier' && ['CROP','TP'].includes(n.object.name) && n.property.type==='Identifier' && !forbidden.has(n.property.name), 'invalid registry reference'); return;
    default: throw new Error('Unsupported registry expression: '+n.type);
  }
}
function validateDeclaration(name, source) {
  assert(typeof source==='string' && !/<\/script\b/i.test(source) && !source.includes('\0'), 'invalid declaration text');
  const ast=acorn.parse(source,{ecmaVersion:'latest'});
  assert(ast.body.length===1, 'expected one declaration: '+name);
  const node=ast.body[0];
  assert(node.type==='VariableDeclaration' && node.kind==='const' && node.declarations.length===1 && node.start===0 && node.end===source.length, 'invalid declaration: '+name);
  const d=node.declarations[0]; assert(d.id.type==='Identifier' && d.id.name===name,'wrong declaration: '+name);
  validateExpression(d.init);
}
function read(p){return fs.readFileSync(p,'utf8');}
function once(s,marker,value){assert(s.split(marker).length===2,'expected exactly one '+marker);return s.replace(marker,()=>value);}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const PART_RE=/(?:\/\*@@MB_PART:([^*\r\n]+)@@\*\/|<!--@@MB_PART:([^\r\n]+?)@@-->)/g;
function expandParts(html){
  const srcDir=fs.realpathSync(path.resolve(root,'src'));
  const seen=new Set();
  return html.replace(PART_RE,(match,codeRel,htmlRel)=>{
    const isHtml=htmlRel!==undefined;
    const rel=isHtml?htmlRel:codeRel;
    assert(typeof rel==='string' && /^[a-zA-Z0-9_./-]+$/.test(rel) && !rel.startsWith('/') && !rel.includes('..'),'invalid part path: '+rel);
    const ext=path.extname(rel).toLowerCase();
    assert(isHtml?ext==='.html':(ext==='.js'||ext==='.css'),'mismatched part marker/ext: '+rel);
    const full=path.resolve(srcDir,rel);
    assert(full.startsWith(srcDir+path.sep) && fs.existsSync(full) && fs.statSync(full).isFile(),'missing part file: '+rel);
    const realFull=fs.realpathSync(full);
    assert(realFull.startsWith(srcDir+path.sep),'symlink escape in part path: '+rel);
    const norm=path.relative(srcDir,realFull).replace(/\\/g,'/');
    assert(!seen.has(norm),'duplicate part marker: '+norm);
    seen.add(norm);
    const raw=read(realFull);
    assert(!raw.includes('\0') && !raw.includes('@@MB_PART:'),'unsafe part content: '+norm);
    if(ext==='.js')assert(!/<\/script\b/i.test(raw),'script closing tag in js part: '+norm);
    if(ext==='.css')assert(!/<\/style\b|<script\b/i.test(raw),'unsafe tag in css part: '+norm);
    if(ext==='.html' && norm.startsWith('styles/'))assert(!/<script\b/i.test(raw),'script tag in style html part: '+norm);
    return raw.replace(/\r?\n$/,'');
  });
}
function build(versionFile) {
  let html=expandParts(read(path.join(root,'src/app.html')));
  const dataText=read(path.join(root,'src/poses.json'));
  const data=JSON.parse(dataText);
  assert(dataText===JSON.stringify(data,null,2)+'\n','poses.json must be canonical JSON (duplicate keys or noncanonical formatting)');
  assert.deepEqual(Object.keys(data),['schemaVersion','declarations']); assert.equal(data.schemaVersion,1);
  assert.deepEqual(Object.keys(data.declarations),names);
  for(const name of names){const lines=data.declarations[name];assert(Array.isArray(lines) && lines.length && lines.every(line=>typeof line==='string' && !/[\r\n]/.test(line)),'invalid declaration lines: '+name);const source=lines.join('\n');validateDeclaration(name,source);html=once(html,'/*@@MB_DATA:'+name+'@@*/',source);}
  const version=JSON.parse(read(versionFile));
  assert(/^\d+\.\d+\.\d+$/.test(version.web),'invalid web version');
  assert(/^\d{4}-\d{2}-\d{2}$/.test(version.web_updated) && typeof version.note==='string','invalid release metadata');
  assert.equal(html.split('@@MB_VERSION@@').length,7,'version marker count');
  html=html.replaceAll('@@MB_VERSION@@',version.web);
  const release=version.web==='3.5.7'?'':'<strong>NAI Builder v'+version.web+' ('+version.web_updated+')</strong><br>• '+escapeHtml(version.note)+'<br>';
  html=once(html,'@@MB_RELEASE_NOTE@@',release);
  assert(!html.includes('@@MB_'),'unresolved marker');
  return Buffer.from(html,'utf8');
}
try {
  const args=process.argv.slice(2); let versionFile=path.join(root,'docs/version.json'), output=path.join(root,'docs/index.html'), check=false;
  for(let i=0;i<args.length;i++){if(args[i]==='--check')check=true;else if(args[i]==='--version-file' && args[i+1])versionFile=args[++i];else if(args[i]==='--output' && args[i+1])output=args[++i];else throw new Error('Unknown or incomplete option: '+args[i]);}
  const result=build(versionFile);
  if(check)assert(result.equals(fs.readFileSync(output)),'generated HTML differs from checked-in artifact');
  else fs.writeFileSync(output,result);
  console.log((check?'PASS build check: ':'Built: ')+result.length+' bytes');
} catch(e){console.error('Build failed: '+e.message);process.exitCode=1;}
