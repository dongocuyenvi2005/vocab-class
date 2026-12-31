'use strict';
// CHROMIUM_PATH=/path/to/chromium node --test tests/delete-class.cjs
// Exercise the page and bundled Supabase client with offline responses only.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {chromium}=require('playwright');
const origin='https://bandwing.test';
const target={id:'00000000-0000-4000-8000-000000000001',name:'Lớp <A> & B',active:false};
const other={id:'00000000-0000-4000-8000-000000000002',name:'Lớp khác',active:true};

test('only teachers can confirm deletion of the selected class',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 t.after(()=>browser.close());
 for(const role of ['guest','student','teacher','teacher-mobile'])await t.test(role,async t=>{
  const mobile=role==='teacher-mobile';
  const page=await browser.newPage({viewport:{width:mobile?375:1366,height:844},reducedMotion:'reduce'});
  t.after(()=>page.close());
  page.setDefaultTimeout(5000);
  const calls=[],errors=[],current={...target,active:!mobile};
  let deleted=false,finish;
  const pending=new Promise(resolve=>{finish=resolve});
  page.on('pageerror',e=>errors.push(e.message));
  if(role!=='guest')await page.addInitScript(()=>localStorage.setItem('vocab-class-auth-v1',JSON.stringify({
   access_token:'offline',refresh_token:'offline',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:'tester'}
  })));
  await page.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url()),path=url.pathname;
   if(url.origin!==origin)return route.abort();
   if(path==='/hoc')return route.fulfill({contentType:'text/html',body:'Sign in'});
   if(path==='/config.js')return route.fulfill({contentType:'text/javascript',body:"window.VOCAB_CONFIG={url:location.origin,key:'offline'}"});
   if(path==='/rest/v1/rpc/bw_class_delete'){
    calls.push(req.postDataJSON());
    if(calls.length===1)return route.fulfill({status:400,json:{code:'P0001',message:'Lớp đã đổi tên.'}});
    await pending;
    deleted=true;
    return route.fulfill({json:true});
   }
   if(path.startsWith('/rest/v1/')){
    if(req.method()==='HEAD')return route.fulfill({headers:{'content-range':'*/0'}});
    const name=path.slice('/rest/v1/'.length);
    if(name==='ev_admins')return route.fulfill({json:role==='student'?[]:[{user_id:'tester'}]});
    if(name==='bw_classes')return route.fulfill({json:url.searchParams.has('id')?[current]:deleted?[other]:[current,other]});
    if(name==='bw_class_roster'||name==='rpc/bw_class_claimed')return route.fulfill({json:[]});
    errors.push(name);
    return route.abort();
   }
   return route.fulfill({path:join(__dirname,'..',path==='/classes'?'classes.html':path)});
  });
  const list=origin+'/classes';
  await page.goto(list);
  if(!role.startsWith('teacher')){
   await page.waitForURL(origin+'/hoc?login=teacher');
   assert.equal(await page.locator('#delete-class').count(),0);
   assert.deepEqual(calls,[]);
   return;
  }
  if(mobile)await page.click('#hidden-classes');
  await page.locator('.t-card').filter({hasText:current.name}).click();
  const open=()=>page.click('#delete-class');
  const dialog=page.locator('#delete-class-dialog[open]'),input=dialog.locator('input'),submit=dialog.locator('[type=submit]');
  await open();
  assert.ok((await dialog.textContent()).includes(current.name));
  assert.ok(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  await input.fill(other.name);
  assert.ok(await submit.isDisabled());
  await input.press('Enter');
  await dialog.locator('[data-cancel]').click();
  await open();
  await input.fill(current.name);
  await page.keyboard.press('Escape');
  assert.deepEqual(calls,[]);
  await open();
  assert.equal(await input.inputValue(),'');
  await input.fill(current.name);
  await submit.click();
  await dialog.getByText('Lớp đã đổi tên.').waitFor();
  assert.ok(await submit.isDisabled());
  await input.fill(current.name);
  await submit.evaluate(button=>{button.click();button.form.requestSubmit()});
  await page.keyboard.press('Escape');
  assert.ok(await submit.isDisabled());
  finish();
  await page.waitForURL(list);
  await page.locator('.t-card').waitFor();
  assert.deepEqual(await page.locator('.t-card strong').allTextContents(),[other.name]);
  assert.ok((await page.textContent('#class-note')).includes(current.name));
  const args={p_class:current.id,p_name:current.name};
  assert.deepEqual(calls,[args,args]);
  assert.deepEqual(errors,[]);
 });
});
