const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{spawn}=require('node:child_process');
const root=process.cwd(), profile=fs.mkdtempSync(path.join(root,'.inazuma-mobile-'));
const chrome=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browser=spawn(chrome,['--no-sandbox','--headless=new','--disable-gpu','--no-first-run','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
let seq=0,buffer='',sessionId;const pending=new Map(),errors=[];
const timeout=setTimeout(()=>{console.error('Browser timeout');browser.kill();process.exitCode=1},30000);
browser.stdio[4].on('data',chunk=>{buffer+=chunk.toString();let i;while((i=buffer.indexOf('\0'))>=0){const raw=buffer.slice(0,i);buffer=buffer.slice(i+1);if(!raw)continue;const m=JSON.parse(raw);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(p){if(m.error)p.reject(m.error);else p.resolve(m.result)}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text)}});
const send=(method,params={},session=sessionId)=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});browser.stdio[3].write(JSON.stringify({id,method,params,...(session?{sessionId:session}:{})})+'\0')});
const sleep=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
 try{
  const target=await send('Target.createTarget',{url:'about:blank'});sessionId=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
  await send('Runtime.enable');await send('Page.enable');await send('Network.enable');await send('Network.setBlockedURLs',{urls:['https://*']});
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true});
  await send('Page.navigate',{url:pathToFileURL(path.join(root,'index.html')).href});await sleep(1300);
  const inspect="({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,view:document.querySelector('#current-section')?.textContent,root:document.querySelector('#view-root')?.innerText.slice(0,100),auth:!!document.querySelector('.auth-screen'),nav:[...document.querySelectorAll('.nav-item')].map(e=>[e.dataset.view,Math.round(e.getBoundingClientRect().width)])})";
  assert.equal(await evaluate("typeof window.supabase?.createClient"),'function');
  assert.equal(await evaluate("!!authClient"),true,'Sign-in client must initialize without the CDN');
  assert.equal(await evaluate("document.querySelector('.auth-submit')?.disabled"),false);
  // Exercise the game screens without sending credentials to the live service.
  await evaluate("activeUser={id:'mobile-test',email:'test@example.invalid'};go('home')");
  await evaluate("document.querySelector('.mobile-more-button').click()");
  assert.equal(await evaluate("document.querySelector('#mobile-more-panel').hidden"),false);
  await evaluate("document.querySelector('#mobile-more-panel [data-view=tournaments]').click()");
  assert.equal(await evaluate("document.querySelector('#mobile-more-panel').hidden"),true);
  assert.equal(await evaluate("currentView"),'tournaments');
  // Legacy saves may contain unknown staff and obsolete formation names.
  await evaluate("window.testSavedState=JSON.stringify(state);state.teams[0].formation='obsolete';state.cards=[{uid:'legacy-staff',ref:'missing-staff',type:'staff'},{uid:'legacy-player',ref:'mark',type:'player'}];migrateState();go('squad')");
  assert.ok(await evaluate("!!document.querySelector('.pitch-slots')"));
  await evaluate("go('collection')");
  assert.ok(await evaluate("document.querySelectorAll('#collection-card-track>article').length===2"));
  await evaluate("state=JSON.parse(window.testSavedState);delete window.testSavedState;go('home')");
  // Render a real mixed collection and an equipped hissatsu in the squad builder.
  await evaluate("window.mixedSavedState=JSON.stringify(state);state.cards=[{uid:'mixed-p',ref:PLAYERS[0].id,type:'player'},{uid:'mixed-s',ref:STAFF[0].id,type:'staff'},{uid:'mixed-m',ref:MOVES.find(isGroupMove).id,type:'move'}];state.teams[0].moves=['mixed-m',null,null];state.teams[0].staff=['mixed-s',null];go('squad')");
  assert.ok(await evaluate("!!document.querySelector('.kit-slot .move-card') && !!document.querySelector('.kit-slot .staff-card')"));
  await evaluate("go('collection')");
  assert.ok(await evaluate("['.player-card','.staff-card','.move-card'].every(s=>!!document.querySelector('#collection-card-track '+s))"));
  await evaluate("state=JSON.parse(window.mixedSavedState);delete window.mixedSavedState;go('home')");
  for(const width of [320,390,600]){
   await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:2,mobile:true});
   for(const view of ['home','squad','collection','shop','tournaments','match']){
    await evaluate("go("+JSON.stringify(view)+")");await sleep(100);
    const result=await evaluate(inspect);
    assert.equal(result.width,width);
    assert.ok(result.scrollWidth<=width+1,view+' overflows at '+width+': '+result.scrollWidth);
    assert.ok(result.root,view+' is empty');
    if(view==='collection')assert.equal(await evaluate("getComputedStyle(document.querySelector('.collection-card-library')).gridTemplateColumns.split(' ').length"),5);
   }
  }
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await evaluate("state.cards=PLAYERS.slice(0,160).map((p,i)=>({uid:'library-test-'+i,ref:p.id,type:'player',rating:getRating(p)}));go('collection')");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.collection-card-library')).gridTemplateColumns.split(' ').length"),7);
  assert.equal(await evaluate("document.querySelectorAll('#collection-card-track>article').length"),70);
  await evaluate("appendCollectionCards();appendCollectionCards()");
  assert.equal(await evaluate("document.querySelectorAll('#collection-card-track>article').length"),160);
  await evaluate("(()=>{const e=document.querySelector('#collection-search');e.value='Axel Blaze';e.dispatchEvent(new Event('input',{bubbles:true}))})()");
  assert.ok(await evaluate("document.querySelectorAll('#collection-card-track>article').length>0 && document.querySelectorAll('#collection-card-track>article').length<160"));
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
  await evaluate("collectionSearch='';filter='all';state.cards=[...state.cards,{...state.cards[0],uid:'duplicate-test'},{...state.cards[0],uid:'variant-test',rating:99}];go('collection')");
  await evaluate("appendCollectionCards();appendCollectionCards()");
  assert.equal(await evaluate("document.querySelectorAll('#collection-card-track>article').length"),161);
  assert.equal(await evaluate("document.querySelector('.collection-quantity')?.textContent"),'×2');
  assert.ok(await evaluate("(()=>{const c=document.querySelector('.collection-card .card-head');return c.querySelector('.card-pos-box').getBoundingClientRect().top>=c.querySelector('.card-rating').getBoundingClientRect().bottom && getComputedStyle(c.querySelector('.collection-nature')).display!=='none'})()"));
  assert.ok(await evaluate("(()=>{const c=document.querySelector('.collection-card.player-card');const p=c.querySelector('.card-pos-box').getBoundingClientRect(),a=c.querySelector('.player-art-wrap').getBoundingClientRect(),n=c.querySelector('.card-copy b');return p.bottom<=a.top+1 && getComputedStyle(n).color==='rgb(245, 248, 255)' && getComputedStyle(c.querySelector('.card-pos-box>span')).display!=='none'})()"));
  await evaluate("go('squad')");
  await evaluate("(()=>{const e=document.querySelector('#squad-search');e.value='Axel Blaze';e.dispatchEvent(new Event('input',{bubbles:true}))})()");
  assert.ok(await evaluate("document.querySelectorAll('#bench-card-track .bench-card').length>0"));
  assert.deepEqual(errors,[]);
  console.log('Mobile sign-in initialization and six screens passed at 320, 390 and 600 pixels.');
 }finally{
  clearTimeout(timeout);
  const exited=new Promise(r=>browser.once('exit',r));browser.kill();await Promise.race([exited,sleep(3000)]);
  const target=path.resolve(profile);
  if(path.dirname(target)===root&&path.basename(target).startsWith('.inazuma-mobile-'))try{fs.rmSync(target,{recursive:true,force:true,maxRetries:5,retryDelay:200})}catch{}
 }
})().catch(e=>{console.error(e);process.exitCode=1;browser.kill()});
