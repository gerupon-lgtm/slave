// Run after python3 prototype/build.py. No external site or saved profile needed.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true});
  await context.route('http://localhost/**',route=>{
   const file=new URL(route.request().url()).pathname;
   if(file!=='/'&&!/^\/music\/[\w-]+\.mp3$/.test(file))return route.abort();
   return route.fulfill({path:path.join(__dirname,'../prototype/dist',file==='/'?'index.html':file)});
  });
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.message));
  const tap=id=>p.locator('#popup [data-act="'+id+'"]:visible').first().tap();
  const status=text=>p.locator('#screenStatus').filter({hasText:text}).waitFor();
  await p.goto('http://localhost/');
  await p.locator('.demoHint:visible').waitFor();
  await tap('menu');await tap('prefs-display');await status('防いでいます');
  await tap('keepScreen');await status('端末の自動消灯設定');
  await p.reload();await tap('menu');await tap('prefs-display');await status('端末の自動消灯設定');
  await tap('keepScreen');await status('防いでいます');
  console.log('Chromium screen lock, demo and preference across reload OK');
  await p.addInitScript(()=>{
   let hidden=false;
   Object.defineProperty(document,'hidden',{get:()=>hidden});
   window.hide=value=>{hidden=value;document.dispatchEvent(new Event('visibilitychange'))};
   window.locks=[];
   Object.defineProperty(navigator,'wakeLock',{value:{request:async kind=>{
    if(kind!=='screen'||window.deny)throw new Error('Denied');
    const lock=new EventTarget();
    lock.release=async()=>{lock.released=true;lock.dispatchEvent(new Event('release'))};
    locks.push(lock);
    if(window.delay)await new Promise(resolve=>window.finish=resolve);
    return lock;
   }}});
  });
  await p.reload();await tap('menu');await tap('prefs-display');await status('防いでいます');
  await p.evaluate(()=>{hide(true);hide(false);hide(false)});
  await status('防いでいます');
  const states=()=>p.evaluate(()=>locks.map(l=>!!l.released));
  assert.deepEqual(await states(),[true,false]);
  await p.evaluate(()=>{dispatchEvent(new Event('pagehide'));window.delay=true;dispatchEvent(new Event('pageshow'))});
  await tap('keepScreen');await p.evaluate(()=>finish());
  assert.deepEqual(await states(),[true,true,true]);
  await p.evaluate(()=>{window.delay=false;window.deny=true});
  await tap('keepScreen');await status('現在は自動消灯を防げません');
  await p.evaluate(()=>{window.deny=false;hide(true);hide(false)});
  await status('防いでいます');
  await p.evaluate(()=>locks.at(-1).release());await status('現在は自動消灯を防げません');
  const other=await context.newPage();
  await other.addInitScript(()=>Object.defineProperty(navigator,'wakeLock',{value:undefined}));
  await other.goto('http://localhost/');
  await other.locator('#popup [data-act="menu"]').tap();
  await other.locator('#popup [data-act=prefs-display]').tap();
  await other.locator('#screenStatus').filter({hasText:'この環境では'}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('Hide, resume, delayed grant, denial, OS release and unsupported browser OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
