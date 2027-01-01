'use strict';
// Run with node --test tests/writing-typing.cjs and a Playwright Chromium installation.
// All resources, including the Supabase client and its responses, stay local.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {chromium}=require('playwright');

function localTeacher(options={}){
  const tables={
    ev_admins:[{user_id:'teacher'}],bw_classes:[{id:'class',active:true,name:'Test'}],
    bw_class_writing:[{assignment_id:'task'}],bw_class_roster:[],
    bw_writing_assignments:[{id:'task',title:'Test',task:2,prompt:'Prompt',published:true}],
    bw_writing_submissions:[{id:'sample',student_id:'learner',student_name:'Test',version:1,essay:options.essay||'word test '.repeat(180)}]
  };
  window.VOCAB_CONFIG={url:location.origin,key:'test'};
  window.supabase={createClient:()=>({
    auth:{getSession:async()=>({data:{session:{user:{id:'teacher'}}}})},
    from(name){
      if(!tables[name])throw Error(name);
      return {
        data:tables[name],select(){return this},order(){return this},eq(){return this},
        range(){return this},in(){return this},neq(){return {data:[]}},
        single(){return {data:this.data[0]}},maybeSingle(){return this.single()}
      };
    },
    rpc:async(name,args)=>{
      if(name==='bw_voice_ready')return {data:true};
      if(name==='bw_review_read')return {data:args.p_submission?options.review||null:[]};
      throw Error(name);
    }
  })};
  if(options.cached)localStorage.setItem('bw-writing-grade:sample',JSON.stringify(options.cached));
  if(!localStorage.getItem('bw-writing-grade:sample')){
    const annotations=Array.from({length:40},(_,i)=>({
      start:i*10,end:i*10+4,type:'replace',replacement:'word',comment:'Note',foundation:3
    }));
    localStorage.setItem('bw-writing-grade:sample',JSON.stringify({annotations}));
  }
}

test('inline grading preserves other cards, selection, history and the draft',async t=>{
  const root=join(__dirname,'..');
  const html=readFileSync(join(root,'writing.html'),'utf8').replace(/<link rel="preconnect"[^>]*>|<script[^>]+(?:supabase|config\.js)[^>]*><\/script>/g,'');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  t.after(()=>browser.close());
  for(const width of [1366,390]){
    const page=await browser.newPage({viewport:{width,height:850},hasTouch:width<500,isMobile:width<500});
    page.setDefaultTimeout(5000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>{
      const {hostname,pathname}=new URL(route.request().url());
      if(hostname!=='bandwing.test')return route.abort();
      if(pathname.startsWith('/ie13/writing/'))return route.fulfill({contentType:'text/html',body:html});
      if(/^\/[\w.-]+\.(js|css|woff2|webp|svg)$/.test(pathname))return route.fulfill({path:join(root,pathname)});
      return route.abort();
    });
    await page.addInitScript(localTeacher);
    await page.goto('https://bandwing.test/ie13/writing/test~task');
    await page.click('[data-grade]');
    const card=page.locator('.w-annotation:visible');
    const pick=sel=>width<500?page.tap(sel):page.click(sel);
    assert.equal(await card.count(),0);
    assert.equal(await page.locator('#original sup').count(),40);
    await pick('#original del[data-i="5"]');
    assert.equal(await card.count(),1);
    assert.equal(await card.locator('[data-edit-mark]').getAttribute('data-edit-mark'),'5');
    await pick('[data-step="1"]');
    assert.equal(await card.locator('[data-edit-mark]').getAttribute('data-edit-mark'),'6');
    assert.equal(await page.locator('#original sup.w-current').textContent(),'7');
    await page.keyboard.press('Escape');
    assert.equal(await card.count(),0);
    await pick('#original sup[data-i="5"]');
    await pick('[data-edit-mark="5"]');
    assert.equal(await page.inputValue('#replacement'),'word');
    await page.fill('#mark-comment','Updated');
    await page.click('#apply-mark');
    await pick('#original ins[data-i="5"]');
    assert.match(await card.textContent(),/Updated/);
    await pick('[data-close-mark]');
    await page.locator('#original sup[data-i="5"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await card.count(),1);
    await pick('[data-remove-mark="5"]');
    assert.equal(await card.count(),0);
    assert.equal(await page.locator('#original sup').count(),39);
    await page.click('#undo-edit');
    assert.equal(await page.locator('#original sup').count(),40);
    const correction=page.locator('#original ins[data-i="5"]');
    const summary=page.locator('#grade-marks .w-annotation').nth(5).locator('[data-replacement]');
    const other=await page.locator('[data-fdn="38"]').elementHandle();
    const cursor=async offset=>correction.evaluate((el,i)=>{
      el.parentElement.focus();getSelection().collapse(el.firstChild,i);
    },offset);
    await cursor(2);
    await page.keyboard.type('AB');
    assert.equal(await correction.textContent(),'woABrd');
    assert.equal(await summary.textContent(),'woABrd');
    assert.equal(await correction.evaluate(el=>getSelection().anchorNode===el.firstChild&&getSelection().anchorOffset===4),true);
    assert.equal(await other.evaluate(el=>el.isConnected&&el.value==='3'),true);
    await page.keyboard.press('Control+z');
    assert.equal(await correction.textContent(),'word');
    await page.keyboard.press('Control+y');
    assert.equal(await summary.textContent(),'woABrd');
    await cursor(4);
    await page.keyboard.press('Backspace');
    await page.keyboard.insertText('<b>&');
    assert.equal(await correction.textContent(),'woA<b>&rd');
    assert.equal(await summary.textContent(),'woA<b>&rd');
    assert.equal(await summary.locator('b').count(),0);
    // Adding and removing a mark must rebuild and renumber cards as needed.
    await page.locator('#original').evaluate(el=>{el.focus();getSelection().collapse(el.lastChild,3)});
    await page.keyboard.type('xyz');
    const inserted=page.locator('#grade-marks .w-annotation').nth(40).locator('[data-replacement]');
    assert.equal(await inserted.textContent(),'+ xyz');
    for(let i=0;i<3;i++)await page.keyboard.press('Backspace');
    assert.equal(await page.locator('#grade-marks .w-annotation').count(),40);
    await page.waitForFunction(()=>{
      const {annotations}=JSON.parse(localStorage.getItem('bw-writing-grade:sample'));
      return annotations.length===40&&annotations[5].replacement==='woA<b>&rd';
    });
    await page.reload();
    await page.click('[data-grade]');
    assert.equal(await correction.textContent(),'woA<b>&rd');
    assert.equal(await page.inputValue('[data-fdn="5"]'),'3');
    assert.deepEqual(errors,[]);
    await page.close();
  }
});

test('revising AI labels keeps teacher edits, recordings, dismissed marks and scores',async t=>{
  const {createHash}=require('node:crypto');
  const root=join(__dirname,'..');
  const html=readFileSync(join(root,'writing.html'),'utf8').replace(/<link rel="preconnect"[^>]*>|<script[^>]+(?:supabase|config\.js)[^>]*><\/script>/g,'');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const {hostname,pathname}=new URL(route.request().url());
    if(hostname!=='bandwing.test')return route.abort();
    if(pathname.startsWith('/ie13/writing/'))return route.fulfill({contentType:'text/html',body:html});
    if(/^\/[\w.-]+\.(js|css|woff2|webp|svg)$/.test(pathname))return route.fulfill({path:join(root,pathname)});
    return route.abort();
  });
  const supersedes=createHash('sha256').update(JSON.stringify(['comment','','Old'])).digest('base64');
  const edits=Array.from({length:8},(_,i)=>({type:'delete',quote:'word ',previousQuote:'word',occurrence:i+1,replacement:'',comment:'Updated',supersedes}));
  const annotations=edits.map((_,i)=>({start:10*i,end:10*i+4,type:'comment',replacement:'',comment:'Old'}));
  annotations[1].comment='Teacher';
  Object.assign(annotations[2],{type:'replace',replacement:'Custom'});
  annotations[3].voice={path:'recording',seconds:2};
  annotations[4].foundation=2;
  annotations[6]={start:54,end:54,type:'insert',comment:'',replacement:'!'};
  annotations.pop();
  const cached={aiVersion:'before',annotations,feedback:'Private note',bandUpgrade:'My guidance',ta:'6',cc:'7',lr:'8',gra:'6'};
  await page.addInitScript(localTeacher,{cached,review:{submission_id:'sample',created_at:'after',edits,feedback:'AI',band_upgrade:'AI'}});
  await page.goto('https://bandwing.test/ie13/writing/test~task');
  await page.click('[data-grade]');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('bw-writing-grade:sample')).aiVersion==='after');
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bw-writing-grade:sample')));
  const current=await saved();
  assert.deepEqual(current.annotations[0],{start:0,end:5,type:'delete',replacement:'',comment:'Updated'});
  assert.deepEqual(current.annotations.slice(1),annotations.slice(1));
  for(const key of ['ta','cc','lr','gra','feedback','bandUpgrade'])assert.equal(current[key],cached[key]);
  assert.equal(await page.isChecked('#ai-approved'),false);
  await page.click('#undo-edit');
  assert.deepEqual((await saved()).annotations,annotations);
  assert.deepEqual(errors,[]);
});
