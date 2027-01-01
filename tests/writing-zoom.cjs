'use strict';
// CHROMIUM_PATH=/path/to/chromium node --test tests/writing-zoom.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const {join}=require('node:path');
const {chromium}=require('playwright');

const origin='https://bandwing.test';
async function openStudent(browser,mobile){
 const page=await browser.newPage({viewport:{width:mobile?390:1366,height:850},isMobile:mobile,hasTouch:mobile});
 page.setDefaultTimeout(4500);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('bandwing-writing-identity-v1',JSON.stringify({id:'demo',code:'a'.repeat(32)}));
 });
 const chart=await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=1100;c.height=660;
  const ctx=c.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle='#0675af';ctx.fillRect(160,250,100,350);ctx.fillRect(470,110,100,490);
  return c.toDataURL('image/jpeg');
 });
 const tasks=['chart','review','rewrite','plain'].map(id=>({id,title:'Writing Task 1',task:1,published:true,prompt:'Compare the figures.'}));
 const submissions=['review','rewrite'].map(id=>({assignment_id:id,essay:'Overall,the UK imported tea.',annotations:[
  {start:12,end:14,type:'replace',replacement:'United Kingdom',comment:'Second'},
  {start:0,end:11,type:'comment',comment:'Sai khoảng trắng',insertions:[{type:'insert',start:24,end:24,replacement:'more '}]}
 ],version:1,returned_at:'2025-01-01',rewrite_required:id==='rewrite'}));
 await page.route('**/*',route=>{
  const url=new URL(route.request().url()),path=url.pathname;
  if(url.origin!==origin)return route.abort();
  if(path==='/config.js')return route.fulfill({contentType:'text/javascript',body:"window.VOCAB_CONFIG={url:location.origin,key:'test'}"});
  if(path.startsWith('/rest/v1/rpc/')){
   const name=path.split('/').pop();
   if(name==='bw_student_notifications')return route.fulfill({json:{items:[],unread:0,total:0,snapshot_at:'2027-01-01T00:00:00Z'}});
   if(name==='bw_class_profile')return route.fulfill({json:{id:'demo',class_id:'30244fd8-bba1-49f5-9893-d9a4ce79e7a7',active:true,name:'Demo'}});
   if(name==='bw_writing_home')return route.fulfill({json:{assignments:tasks,submissions}});
   if(name==='bw_writing_prompt'){
    const id=route.request().postDataJSON().p_assignment;
    return route.fulfill({json:{...tasks.find(a=>a.id===id),image_data:id==='plain'?null:chart}});
   }
   errors.push(name);return route.abort();
  }
  const file=join(__dirname,'..',path.startsWith('/ie11/writing/')?'writing.html':path);
  return existsSync(file)?route.fulfill({path:file}):route.abort();
 });
 return {page,errors,go:id=>page.goto(origin+'/ie11/writing/task~'+id)};
}

test('students can inspect a prompt image without changing their draft',async t=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 t.after(()=>browser.close());
 for(const mobile of [false,true])await t.test(mobile?'mobile':'desktop',async t=>{
  const {page,errors,go}=await openStudent(browser,mobile);
  t.after(()=>page.close());
  const modal=page.locator('#w-zoom'),trigger=page.locator('.w-open-image'),essay=page.locator('#essay');
  await go('chart');
  await essay.fill('Current draft');
  await essay.evaluate(el=>el.setSelectionRange(4,4));
  const preview=page.locator('#locked-prompt img');
  if(mobile)await preview.tap();else await preview.click();
  await modal.waitFor();
  assert(await modal.evaluate(d=>d.matches(':modal')));
  assert.equal(await modal.locator('img').getAttribute('src'),await preview.getAttribute('src'));
  assert(await modal.locator('[data-minus]').isDisabled());
  await modal.locator('[data-plus]').click();
  assert.equal(await modal.locator('output').textContent(),'150%');
  await page.keyboard.press('ArrowRight');
  assert(await modal.locator('img').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).e<0));
  await modal.locator('[data-fit]').click();
  assert.equal(await modal.locator('output').textContent(),'100%');
  await page.keyboard.press('Escape');
  await modal.waitFor({state:'detached'});
  assert.equal(await essay.inputValue(),'Current draft');
  assert.equal(await essay.evaluate(el=>el.selectionStart),4);
  await trigger.focus();await page.keyboard.press('Enter');
  await modal.locator('[data-close]').click();
  await modal.waitFor({state:'detached'});
  assert(await trigger.evaluate(el=>el===document.activeElement));
  await page.reload();
  assert.equal(await essay.inputValue(),'Current draft');
  for(const id of ['review','rewrite']){
   await go(id);await trigger.click();
   await modal.locator('[data-close]').click();
   assert.equal(await essay.count(),id==='rewrite'?1:0);
   if(id==='rewrite')await page.click('.w-revision summary');
   const card=page.locator('.w-annotation:visible');
   assert.equal(await card.count(),0);
   const pick=sel=>mobile?page.tap(sel):page.click(sel);
   await pick('.w-comment');
   assert.equal(await card.count(),1);
   assert.match(await card.textContent(),/Sai khoảng trắng/);
   assert.equal(await page.locator('[data-edit-mark],[data-remove-mark]').count(),0);
   await pick('[data-step="1"]');
   assert.equal(await card.count(),1);
   assert.match(await card.textContent(),/Second/);
   assert.equal(await page.locator('sup.w-current').textContent(),'2');
   await pick('[data-close-mark]');
   await pick('sup[data-i="2"]');
   assert.match(await card.textContent(),/more/);
   await page.keyboard.press('Escape');
   assert.equal(await card.count(),0);
  }
  await go('plain');await essay.waitFor();
  assert.equal(await trigger.count(),0);
  assert.deepEqual(errors,[]);
 });
});
