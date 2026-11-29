'use strict';
// QA-only. All network requests except the local test documents are blocked.
const { chromium } = require('playwright');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const assert = require('node:assert/strict');
const path = require('node:path');
const base = process.argv[2];
const old = spawnSync('git',['show',`${base}:docs/index.html`],{maxBuffer:8*1024*1024});
assert.equal(old.status,0,'baseline unavailable');
const html = fs.readFileSync('docs/index.html');
const key='mb_data_patch_v1';
const marker='QA_NEUTRAL_357_MARKER';
const dimensions=[[476,660],[839,660],[840,660],[933,612]];
const server=http.createServer((req,res)=>{
  if(req.url==='/baseline.html'||req.url==='/candidate.html'){
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    res.end(req.url==='/baseline.html'?old.stdout:html);
  }else{res.writeHead(404);res.end();}
});
const stage = async(page)=>{await page.waitForFunction(()=>typeof window.rdV30Route==='function'&&!!document.querySelector('#rd-v30-settings')&&typeof window.rdNai?.readPrompt==='function');};
async function open(browser,origin,which,viewport){
  const context=await browser.newContext({viewport,acceptDownloads:true,serviceWorkers:'block'});
  const errors=[];
  await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.name+': '+e.message));
  await page.goto(origin+'/'+which+'.html',{waitUntil:'domcontentloaded'});await stage(page);return {page,context,errors};
}
async function snapshot(page){return page.evaluate(()=>{
  const s=captureState();applyState({...s,count:'solo',char:'',pose:'',shot:'',phase:'',fluids:[],cloth:[],tough:[],touchAssignments:{b1:[],b2:[]}});
  return {prompt:window.rdNai.readPrompt(true,true),slots:copySlots.map(x=>({name:x.name,text:x.text,charUC:x.charUC}))};
});}
async function upload(page,object){
  const text=typeof object==='string'?object:JSON.stringify(object);
  await page.locator('#mb-data-patch-input').setInputFiles({name:'neutral.json',mimeType:'application/json',buffer:Buffer.from(text)});
}
async function waitStored(page,expected){await page.waitForFunction(([key,expected])=>JSON.parse(localStorage.getItem(key)||'null')?.name===expected,[key,expected]);}
async function testLayout(page,viewport){
  await page.evaluate(()=>window.rdV27Menu(true));const card=page.locator('#mb-data-patch-wrap');await card.scrollIntoViewIfNeeded();
  const measurements=await card.evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,scroll:el.scrollWidth,width:el.clientWidth,buttons:[...el.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height),vp:innerWidth}});
  assert(measurements.left>=-1&&measurements.right<=measurements.vp+1,'card viewport overflow');
  assert(measurements.scroll<=measurements.width+1,'card horizontal overflow');
  assert(measurements.buttons.length===2&&measurements.buttons.every(h=>h>=44),'touch target too small');
  console.log('PASS layout '+viewport.width+'x'+viewport.height);
}
(async()=>{
  let browser;
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin=`http://127.0.0.1:${server.address().port}`;
    browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
    const viewport={width:476,height:660};
    const b=await open(browser,origin,'baseline',viewport), c=await open(browser,origin,'candidate',viewport);
    try{
      const baseline=await snapshot(b.page), candidate=await snapshot(c.page);
      assert.deepEqual(candidate,baseline,'neutral full-prompt baseline mismatch');console.log('PASS no patch: neutral full-prompt and slot identity');
      assert.equal(b.errors.length,0,'baseline page errors');
      const page=c.page;
      const ids=await page.evaluate(()=>({preset:Object.keys(FULL_TIGHT_POSE_MAP)[0],uc:Object.keys(POSE_SHOT_CONFIG).find(k=>POSE_SHOT_CONFIG[k]?.insertType),type:POSE_SHOT_CONFIG[Object.keys(POSE_SHOT_CONFIG).find(k=>POSE_SHOT_CONFIG[k]?.insertType)]?.insertType}));
      assert(ids.preset&&ids.uc&&ids.type,'test registry anchors absent');
      const fixture={schemaVersion:1,name:marker,updatedAt:'2026-11-30',fullTightPresets:{[ids.preset]:{focusTag:'qa neutral focus',boy1PoseOverride:'qa neutral first',boy2PoseOverride:'qa neutral second'}},fluidRules:{dropOnActiveOral:['qa discard'],oralFaceCapTags:['qa cap'],oralFaceMaxWeight:1.1,plainOnHighStageOral:['qa move']},pulledOutRules:{ucByInsertType:{[ids.type]:['qa exclusion','qa removable']}}};
      await page.evaluate(()=>window.rdV27Menu(true));await upload(page,fixture);await waitStored(page,marker);await page.waitForFunction(()=>document.querySelector('#mb-data-patch-status').textContent.includes('QA_NEUTRAL_357_MARKER'));
      await page.reload({waitUntil:'domcontentloaded'});await stage(page);await waitStored(page,marker);console.log('PASS file upload and actual reload persistence');
      const hook=await page.evaluate(({ids})=>{
        const prior=JSON.stringify(FULL_TIGHT_POSE_MAP[ids.preset]);
        const out=resolveCloseupScopeShot({isCrop:true,distTag:CROP.CROTCH,angleTag:'qa angle',allowedTouches:[],maxHands:0},{id:ids.preset},'solo','full_tight',false);
        const check=out.distTag.includes('qa neutral focus')&&out.boy1PoseOverride==='qa neutral first'&&out.boy2PoseOverride==='qa neutral second'&&JSON.stringify(FULL_TIGHT_POSE_MAP[ids.preset])===prior;
        const result=buildFluidPrompt(['qa keep, qa discard, qa cap, qa move'],3,{isCrop:true},{hasOral:true,type:'standing'},false,false,{isAfterSex:false,isPulledOut:false});
        const disabled=buildFluidPrompt(['qa keep, qa discard, qa cap, qa move'],3,{isCrop:true},{hasOral:true,type:'standing'},false,false,{isAfterSex:true});
        const oldPose=getCurrentPoseObj,oldPulled=isPulledOutFor,oldShot=getCurrentShot;
        let uc=false,priority=false;
        try{
          getCurrentPoseObj=()=>({id:ids.uc});isPulledOutFor=()=>true;getCurrentShot=()=>null;
          const text=negativeText(null,null);uc=text.includes('qa exclusion')&&text.includes('qa removable');
          savePromptOverrides({schemaVersion:1,poses:{[ids.uc]:{addUc:['qa priority'],removeUc:['qa removable']}}});
          const next=negativeText(null,null);priority=next.includes('qa exclusion')&&next.includes('qa priority')&&!next.includes('qa removable');
        }finally{getCurrentPoseObj=oldPose;isPulledOutFor=oldPulled;getCurrentShot=oldShot;}
        return {preset:check,rule:!result.fluidStr.includes('qa discard')&&result.fluidStr.includes('1.1::qa cap::')&&result.fluidStr.endsWith('qa move')&&disabled.fluidStr.includes('qa discard'),uc,priority};
      },{ids});assert(Object.values(hook).every(Boolean),'hook or priority assertion failed: '+JSON.stringify(hook));console.log('PASS three hooks, immutable registry, existing override precedence (isolated UC context)');
      const robust=await page.evaluate(({key,marker})=>{
        const prior=localStorage.getItem(key);const rejected=[];for(const raw of ['{','{"schemaVersion":2}','{"schemaVersion":1,"poses":{}}','{"schemaVersion":1,"fullTightPresets":{"__proto__":{}}}',JSON.stringify({schemaVersion:1,name:'한'.repeat(90000)})]){let fail=false;try{saveDataPatch(raw)}catch(e){fail=true}rejected.push(fail&&localStorage.getItem(key)===prior)}
        const original=Storage.prototype.setItem;let quota=false;try{Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('mock quota','QuotaExceededError');return original.call(this,k,v)};try{saveDataPatch('{"schemaVersion":1}')}catch(e){quota=e.name==='QuotaExceededError'&&localStorage.getItem(key)===prior}}finally{Storage.prototype.setItem=original}
        const oldBusy=window.rdNai.isBusy;let busySave=false,busyClear=false;try{window.rdNai.isBusy=()=>true;try{saveDataPatch('{"schemaVersion":1}')}catch(e){busySave=true}try{clearDataPatch()}catch(e){busyClear=true}}finally{window.rdNai.isBusy=oldBusy}
        return {invalid:rejected.every(Boolean),quota,busySave,busyClear,unchanged:localStorage.getItem(key)===prior};
      },{key,marker});assert(Object.values(robust).every(Boolean),'robustness failed');console.log('PASS validation, quota preservation, busy gating');
      await page.evaluate(()=>window.rdV27Menu(true));await upload(page,'{');await page.waitForFunction(()=>[...document.querySelectorAll('.rd-toast')].some(el=>el.textContent.includes('데이터 패치 오류')));await waitStored(page,marker);console.log('PASS invalid file UI rejection');
      const backupDownload=page.waitForEvent('download');await page.evaluate(()=>{void window.exportSettings()});const backup=await backupDownload;const backupPath=await backup.path();const backupData=JSON.parse(fs.readFileSync(backupPath,'utf8'));assert.equal(backupData.dataPatch.name,marker,'backup missing dataPatch');
      const restored=await page.evaluate(({backupData,key})=>{const before=localStorage.getItem(key);let rejected=false;try{restoreBackup({...backupData,dataPatch:{schemaVersion:2}})}catch(e){rejected=true}if(!rejected||localStorage.getItem(key)!==before)return false;clearDataPatch();restoreBackup(backupData);return localStorage.getItem(key)===before;},{backupData,key});assert(restored,'backup roundtrip failed');console.log('PASS backup export and atomic restore queue');
      const savedPromise=page.waitForEvent('download');await page.evaluate(()=>window.downloadSelfHTML());const saved=await savedPromise;assert.equal(saved.suggestedFilename(),'My_Builder_v3.5.7.html');const savedText=fs.readFileSync(await saved.path(),'utf8');assert(!savedText.includes(marker),'runtime data leaked into HTML');assert(!savedText.includes('id="mb-data-patch-wrap"'),'runtime settings DOM leaked');console.log('PASS clean HTML download');
      await page.evaluate(()=>window.rdV27Menu(true));await page.locator('#mb-data-patch-reset').click();await page.locator('#rd-v28-dialog').getByRole('button',{name:'초기화',exact:true}).click();await page.waitForFunction(k=>localStorage.getItem(k)===null,key);assert(await page.locator('#mb-data-patch-reset').isDisabled());assert((await page.locator('#mb-data-patch-status').textContent()).includes('기본값 사용 중'));assert.equal(await page.evaluate(()=>Object.keys(readPromptOverrides().poses).length),1,'independent overrides lost');console.log('PASS reset UI and independent overrides');
      await testLayout(page,viewport);assert.equal(c.errors.length,0,'candidate JS runtime errors');
    }finally{await b.context.close();await c.context.close();}
    for(const [width,height] of dimensions.slice(1)){
      const c=await open(browser,origin,'candidate',{width,height});try{await testLayout(c.page,{width,height});assert.equal(c.errors.length,0,'candidate JS runtime errors');}finally{await c.context.close();}
    }
    console.log('PASS targeted browser tests, 4/4 viewports, 0 uncaught JS errors');
  }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error('Target QA failed:',e.message);process.exitCode=1;});
