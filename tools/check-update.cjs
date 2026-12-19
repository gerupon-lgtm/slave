// Exercise two successive deployments on an isolated origin, with real SW caches.
const {chromium}=require('playwright');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const dist=path.join(__dirname,'../prototype/dist');
const version=new URL(JSON.parse(fs.readFileSync(path.join(dist,'manifest.webmanifest'))).start_url,'http://localhost').searchParams.get('v');
let build='1.0.1',partial=false;
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=url.pathname.slice(1)||'index.html';
 if(!/^(index\.html|manifest\.webmanifest|sw\.js|icon\.svg|music\/[\w-]+\.mp3)$/.test(file)){
  res.writeHead(404);res.end();return;
 }
 if(partial&&file==='music/welcome.mp3'){res.writeHead(503);res.end();return}
 let body=fs.readFileSync(path.join(dist,file));
 if(!file.endsWith('.mp3'))body=body.toString().replaceAll(version,build);
 res.setHeader('Content-Type',({'index.html':'text/html; charset=utf-8','manifest.webmanifest':'application/manifest+json','sw.js':'text/javascript','icon.svg':'image/svg+xml'})[file]||'audio/mpeg');
 res.end(body);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
  const start='http://127.0.0.1:'+server.address().port+'/?v=1.0.1';
  const at=async v=>p.waitForFunction(v=>document.querySelector('footer bdi')?.textContent==='v'+v,v);
  const cached=async v=>p.waitForFunction(async v=>(await navigator.serviceWorker.getRegistration())?.active?.state==='activated'&&navigator.serviceWorker.controller?.scriptURL.endsWith('?v='+v)&&(await caches.keys()).includes('sikumilab-cat-days-'+v),v);
  const tap=id=>p.locator('[data-act="'+id+'"]:visible').first().tap();
  await p.goto(start);await cached(build);
  await tap('sceneAudio');await tap('meet');await tap('choose-yarn');await p.fill('#catname','みるく');
  build='1.0.2';
  await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await cached(build);
  assert.equal(await p.inputValue('#catname'),'みるく');
  await tap('begin');await tap('lesson-end');await tap('skip');
  await tap('menu');await tap('saveTitle');await at(build);
  await p.locator('#popup').getByText('みるく',{exact:true}).first().waitFor();
  console.log('Foreground check, defer during naming, saved title update OK');
  await context.setOffline(true);await p.goto(start);await at(build);
  await context.setOffline(false);partial=true;build='1.0.3';
  await p.evaluate(()=>window.dispatchEvent(new Event('online')));
  await p.waitForFunction(async()=> (await caches.keys()).includes('sikumilab-cat-days-1.0.3'));
  await p.waitForFunction(async()=>!(await navigator.serviceWorker.getRegistration()).installing);
  await cached('1.0.2');
  await context.setOffline(true);await p.reload();await at('1.0.2');
  partial=false;await context.setOffline(false);await at(build);await cached(build);
  await p.goto(start);await at(build);await tap('continue');
  assert.equal(await p.locator('#name').textContent(),'みるく');
  assert.deepEqual(errors,[]);
  console.log('Partial rollout, offline fallback, reconnect, pinned start URL and save OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
