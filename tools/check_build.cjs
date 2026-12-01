'use strict';
// Reproduce the checked-in artifact without mutating it. All negative tests use a temp tree.
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mb-build-'));
function run(cwd,args,ok=true){
  const p=spawnSync(process.execPath,['--expose-internals','tools/build_app.cjs',...args],{cwd,encoding:'utf8',maxBuffer:8*1024*1024});
  assert.equal(p.error,undefined); assert.equal(p.signal,null);
  if(ok)assert.equal(p.status,0,p.stderr);else assert.equal(p.status,1,'invalid input accepted: '+p.stdout);
}
function gitShow(ref,file){const p=spawnSync('git',['show',ref+':'+file],{cwd:root,maxBuffer:8*1024*1024});assert.equal(p.status,0,'cannot read baseline '+file);return p.stdout;}
try{
  const a=path.join(temp,'a.html'),b=path.join(temp,'b.html');
  run(root,['--output',a]);run(root,['--output',b]);run(root,['--check']);
  assert(fs.readFileSync(a).equals(fs.readFileSync(b)),'nondeterministic output');
  assert(fs.readFileSync(a).equals(fs.readFileSync(path.join(root,'docs/index.html'))),'artifact drift');
  console.log('PASS deterministic repeated build and artifact identity');
  const args=process.argv.slice(2);
  assert(args.length===0 || (args.length===2 && args[0]==='--baseline-ref' && /^[a-f0-9]{40}$/.test(args[1])),'invalid baseline argument');
  if(args.length){
    const baselineVersion=path.join(temp,'baseline.json');const baselineHtml=gitShow(args[1],'docs/index.html');
    fs.writeFileSync(baselineVersion,gitShow(args[1],'docs/version.json'));
    assert.equal(JSON.parse(fs.readFileSync(baselineVersion,'utf8')).web,'3.5.7');
    run(root,['--version-file',baselineVersion,'--output',b]);
    assert(fs.readFileSync(b).equals(baselineHtml),'baseline reproduction mismatch');
    const before=baselineHtml.toString('utf8');
    let expected=before;
    const anchors=['<title>My Builder v3.5.7','name="rd-version" content="3.5.7"','My_Builder_v3.5.7.html','node("b",null,null,"My Builder v3.5.7")','웹 3.5.7 · 코어',' · 웹 3.5.7\''];
    for(const anchor of anchors){assert.equal(expected.split(anchor).length,2,'baseline metadata anchor mismatch');expected=expected.replace(anchor,anchor.replace('3.5.7','3.5.8'));}
    const marker='<div class="patch-box"><strong>My Builder v3.5.7';
    assert.equal(expected.split(marker).length,2);
    expected=expected.replace(marker,'<div class="patch-box"><strong>My Builder v3.5.8 (2026-11-30)</strong><br>• 소스 구조 분리 및 자동 빌드 전환.<br><strong>My Builder v3.5.7');
    assert(Buffer.from(expected,'utf8').equals(fs.readFileSync(a)),'unexpected product change');
    console.log('PASS v3.5.7 byte-for-byte reproduction and v3.5.8 metadata-only delta');
  }
  const isolated=path.join(temp,'isolated');for(const d of ['docs','tools'])fs.mkdirSync(path.join(isolated,d),{recursive:true});
  fs.cpSync(path.join(root,'src'),path.join(isolated,'src'),{recursive:true});
  for(const file of ['docs/version.json','tools/build_app.cjs'])fs.copyFileSync(path.join(root,file),path.join(isolated,file));
  const dataPath=path.join(isolated,'src/poses.json'),templatePath=path.join(isolated,'src/app.html');
  const enginePath=path.join(isolated,'src/core/engine.js');
  const stylePartPath=path.join(isolated,'src/styles/theme-v25.html');
  const raw=fs.readFileSync(dataPath,'utf8'),template=fs.readFileSync(templatePath,'utf8');
  const engineRaw=fs.existsSync(enginePath)?fs.readFileSync(enginePath,'utf8'):null;
  const stylePartRaw=fs.existsSync(stylePartPath)?fs.readFileSync(stylePartPath,'utf8'):null;
  const target=path.join(isolated,'docs/index.html'),sentinel=Buffer.from('unchanged');fs.writeFileSync(target,sentinel);
  function reject(rawData,rawTemplate=template,extraSetup=null){
    fs.writeFileSync(dataPath,rawData);fs.writeFileSync(templatePath,rawTemplate);
    if(engineRaw!==null)fs.writeFileSync(enginePath,engineRaw);
    if(stylePartRaw!==null)fs.writeFileSync(stylePartPath,stylePartRaw);
    if(extraSetup)extraSetup();
    run(isolated,[],false);assert(fs.readFileSync(target).equals(sentinel),'invalid build overwrote output');
  }
  function variant(fn){const d=JSON.parse(raw);fn(d);return JSON.stringify(d,null,2)+'\n';}
  const name=Object.keys(JSON.parse(raw).declarations)[0];
  reject('{');reject(variant(d=>d.schemaVersion=2));reject(variant(d=>delete d.declarations[name]));
  reject(variant(d=>d.declarations[name]=['const '+name+' = fetch("invalid");']));
  reject(variant(d=>d.declarations[name]=['const '+name+' = {"__proto__": null};']));
  reject(variant(d=>d.declarations[name]=['const '+name+' = [];','void 0;']));
  if(engineRaw!==null){
    reject(raw,template,()=>fs.writeFileSync(enginePath,engineRaw.replace('/*@@MB_DATA:'+name+'@@*/','')));
    reject(raw,template,()=>fs.writeFileSync(enginePath,engineRaw+'\n/*@@MB_DATA:'+name+'@@*/'));
    reject(raw,template.replace('/*@@MB_PART:core/engine.js@@*/','/*@@MB_PART:../tools/build_app.cjs@@*/'));
    reject(raw,template.replace('/*@@MB_PART:core/engine.js@@*/','/*@@MB_PART:core/missing.js@@*/'));
    reject(raw,template,()=>fs.writeFileSync(enginePath,engineRaw+'\n</script>'));
    if(stylePartRaw!==null)reject(raw,template,()=>fs.writeFileSync(stylePartPath,stylePartRaw+'\n<script>1</script>'));
    console.log('PASS 12 malformed/unsafe inputs rejected; existing artifact unchanged');
  } else {
    reject(raw,template.replace('/*@@MB_DATA:'+name+'@@*/',''));
    reject(raw,template+'\n/*@@MB_DATA:'+name+'@@*/');
    console.log('PASS 8 malformed/unsafe inputs rejected; existing artifact unchanged');
  }
}catch(e){console.error('Build verification failed: '+e.message);process.exitCode=1;}
finally{fs.rmSync(temp,{recursive:true,force:true});}
