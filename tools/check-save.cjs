// Run after build.py. Only synthetic households in isolated Chromium profiles.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
const errors=[];
async function open(browser){
 const p=await browser.newPage({serviceWorkers:'block',acceptDownloads:true,locale:'ja-JP'});
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
  r.fulfill({path:path.join(dir,'index.html')}):r.abort());
 await p.goto('http://localhost/');
 await p.waitForFunction(()=>menu==='title'&&popup.open);
 return p;
}
async function exportFull(p){
 const download=p.waitForEvent('download');
 await p.evaluate(()=>{
  s=adoptKitten('日向🐈','yarn','female','female');enterRoom(s);
  started=true;s.revision=8;s.saved=Date.now();localStorage.setItem(key,JSON.stringify(s));
  // Fill the entire budget, leaving the variable digits and song list outside it.
  s.log.push('１日目　初めてのお迎え。');
  const digits=[s.revision,s.saved,s.clock,s.deferred,s.lead].join('').length;
  let room=1024*1024+digits-JSON.stringify(s).length;
  while(room>163){s.log.push('猫'.repeat(157));room-=160}
  s.log.push('日'.repeat(room-3));
  if(!save(true))throw Error(problem);
  unlockSongs(...songKeys);dump();
 });
 const buffer=fs.readFileSync(await (await download).path());
 assert(buffer.length>3_000_000);
 assert.equal(JSON.parse(buffer).unlockedSongs.length,await p.evaluate(()=>songKeys.length));
 assert(await p.evaluate(()=>{
  const before=localStorage.getItem(key);
  s.log[0]+='猫';
  return valid(s)&&!save(true)&&localStorage.getItem(key)===before;
 }));
 return buffer;
}
const read=p=>p.evaluate(()=>[localStorage.getItem(key),localStorage.getItem(backup)]);
async function load(p,buffer){
 await p.evaluate(()=>activate('menu'));
 await p.locator('#file').setInputFiles({name:'cat-days-test.json',mimeType:'application/json',buffer});
 await p.waitForFunction(()=>menu==='restore'||menu==='error');
 return p.evaluate(()=>menu);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const src=await open(browser),buffer=await exportFull(src),file=JSON.parse(buffer);
  await src.close();
  const p=await open(browser);
  await p.evaluate(()=>{
   localStorage.setItem(key,JSON.stringify({...fresh('今の猫'),revision:2}));
   localStorage.setItem(backup,JSON.stringify({...fresh('前の猫'),revision:1}));
  });
  const before=await read(p);
  // Another tab created the first save since the empty title was opened.
  assert.equal(await load(p,buffer),'error');
  await p.reload();await p.waitForFunction(()=>menu==='title'&&started);
  assert.equal(await load(p,buffer),'restore');
  await p.evaluate(()=>{activate('menu');replace()});
  assert.deepEqual(await read(p),before);
  const large=JSON.parse(buffer);
  large.log[0]+='猫';
  for(const bad of [Buffer.from(JSON.stringify(large)),buffer.subarray(0,-1),Buffer.from('{"schema":99}')]){
   assert.equal(await load(p,bad),'error');
   assert.deepEqual(await read(p),before);
  }
  assert(await p.evaluate(async()=>{
   let read=false;
   await $('file').onchange({target:{files:[{size:3*saveFileLimit()+1,text(){read=true}}]}});
   return menu==='error'&&!read;
  }));
  // No backup, existing backup, and a failed swap from the backup itself.
  for(const failure of ['backup','main','swap','first']){
   assert(await p.evaluate(failure=>{
    if(failure==='first')localStorage.removeItem(backup);
    const old=localStorage.getItem(backup),current=localStorage.getItem(key);
    preview(failure==='swap'?old:current);
    if(menu!=='restore')return false;
    const write=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
     if(k===(failure==='backup'?backup:key))throw new DOMException('full','QuotaExceededError');
     return write.call(this,k,v);
    };
    try{replace()}finally{Storage.prototype.setItem=write}
    return menu==='error'&&localStorage.getItem(key)===current&&localStorage.getItem(backup)===old;
   },failure),failure);
  }
  assert.equal(await load(p,buffer),'restore');
  const changed=await p.evaluate(()=>{
   const raw=JSON.stringify({...s,revision:s.revision+1});
   localStorage.setItem(key,raw);replace();
   return raw;
  });
  assert.deepEqual(await read(p),[changed,null]);
  await p.reload();await p.waitForFunction(()=>menu==='title'&&started);
  assert.equal(await load(p,buffer),'restore');
  await p.locator('[data-act="replace"]').click();
  await p.waitForFunction(()=>menu==='gameDate');
  await p.locator('[data-act="startConfirm"]').click();
  await p.waitForFunction(()=>!popup.open);
  const [raw,previous]=await read(p);
  assert.equal(previous,changed);
  const home=JSON.parse(raw);
  assert.equal(home.revision,11);assert(home.gameStart);
  assert.equal(home.name,file.name);
  assert.deepEqual(home.log,file.log);
  assert(!('unlockedSongs' in home));
  assert(await p.evaluate(()=>songKeys.every(k=>settings.heard.includes(k))&&save(true)));
  await p.reload();await p.waitForFunction(()=>menu==='title'&&started);
  assert.deepEqual(await p.evaluate(()=>s.log),file.log);
  // A legacy file with no song list can rescue an unreadable local record.
  const legacy={...file,log:file.log.slice(0,3000)};
  delete legacy.unlockedSongs;
  const oldText=JSON.stringify(legacy);
  assert(oldText.length<524288&&Buffer.byteLength(oldText)>524288);
  await p.evaluate(()=>localStorage.setItem(key,'{'));
  await p.reload();await p.waitForFunction(()=>menu==='title'&&blocked);
  assert.equal(await load(p,Buffer.from(oldText)),'restore');
  await p.locator('[data-act="replace"]').click();
  await p.waitForFunction(()=>menu==='gameDate');
  await p.locator('[data-act="startConfirm"]').click();
  await p.waitForFunction(()=>!popup.open&&!blocked);
  const [rescued,broken]=await read(p);
  assert.deepEqual(JSON.parse(rescued).log,legacy.log);
  assert.equal(broken,'{');
  assert.deepEqual(errors,[]);
  console.log('Full Japanese diary, all songs, resume, cancel, overflow, quota, tab conflicts and legacy rescue OK',buffer.length,'bytes');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
