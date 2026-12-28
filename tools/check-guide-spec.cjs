// node tools/check-guide-spec.cjs [test-directory] [normal-directory]
// Run on local builds only. The diagram opens after going offline.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const builds=process.argv.length>2?process.argv.slice(2):[path.join(__dirname,'../prototype/dist')];

// Only compare images from the same browser run. Sampling the canvas alone
// ensures a change to a caption or the surrounding grid cannot pass this test.
async function drawing(frame){
 return frame.locator('#model').evaluate(model=>{
  const sample=document.createElement('canvas');
  sample.width=sample.height=96;
  const ctx=sample.getContext('2d');
  ctx.drawImage(model,0,0,96,96);
  const pixels=ctx.getImageData(0,0,96,96).data;
  let area=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]>127)area++;
  return {area,image:sample.toDataURL()};
 });
}
async function checkPaws(page,frame,coat,stage){
 const expected=await page.evaluate(id=>{
  const {socks,pad,toePad}=coatFor(id);
  return [socks,pad,toePad];
 },coat);
 const actual=await frame.locator('#padDetail').evaluate(svg=>
  ['path','g > path','g > ellipse'].map(selector=>svg.querySelector(':scope > g > '+selector).getAttribute('fill')));
 assert.deepEqual(actual,expected,coat+' sole, main pad and toe pads');
 // In the front view these two patches stay on the paws at all three ages.
 // White fur should be cool and shaded. Only the wires should approach white.
 const tones=await frame.locator('#model').evaluate(model=>{
  const scale=model.width/800,ctx=model.getContext('2d');
  return [300,436].map(x=>{
   const pixels=ctx.getImageData(x*scale-9,670*scale-8,18,16).data;
   let dark=0,wire=0,warm=0;
   for(let i=0;i<pixels.length;i+=4){
    if(pixels[i+1]<110&&pixels[i+3]>240)dark++;
    if(pixels[i+1]>182&&pixels[i+2]>200)wire++;
    if(pixels[i]>pixels[i+2]+18)warm++;
   }
   return {dark,wire,warm};
  });
 });
 for(const {dark,wire,warm} of tones){
  assert(dark>120&&wire>6&&warm===0,coat+' '+stage+' paw mesh '+JSON.stringify(tones));
 }
}
async function backView(frame){
 await frame.locator('.bearing').evaluate(dial=>{
  for(let i=0;i<12;i++)dial.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));
 });
 await frame.locator('.plate[data-angle="180"] [data-part="waist"][aria-pressed=true]').waitFor();
}
async function comparison(frame){
 const selected=async()=>frame.locator('[data-part][aria-pressed=true]').getAttribute('data-part');
 const view=async()=>frame.locator('.plate').evaluate(el=>[el.dataset.coat,el.dataset.stage,el.dataset.angle]);
 const heading=()=>frame.locator('#unit').textContent();
 const facts=async()=>{
  await frame.locator('#identity').tap();
  const text=await frame.locator('#profile').innerText();
  await frame.locator('#dismiss').tap();
  return text;
 };
 // A white adult was adopted beside the yarn as a silver kitten. The
 // original colour must survive a later change in the settings.
 assert.deepEqual(await view(),['snow','adult','0']);
 assert.equal(await frame.locator('#nowStage').getAttribute('aria-pressed'),'true');
 const portrait=()=>frame.locator('#profile img.portrait').getAttribute('src');
 const currentIcon=await portrait();
 assert(currentIcon.startsWith('data:image/png'));
 assert.match(await facts(),/白猫[\s\S]*成猫[\s\S]*30日目[\s\S]*毛糸のそば[\s\S]*3\s*\/\s*18本/);
 await frame.locator('[data-part=pads]').tap();
 await frame.locator('.bearing').press('ArrowRight');
 await frame.locator('.plate[data-angle="15"]').waitFor();
 const adult=await heading(),before=await drawing(frame);
 await frame.locator('#firstStage').tap();
 assert.equal(await frame.locator('#firstStage').getAttribute('aria-pressed'),'true');
 assert.deepEqual(await view(),['silver','kitten','15']);
 assert.equal(await selected(),'pads');
 assert(await frame.locator('#padDetail').isVisible());
 assert.equal(await frame.locator('#padDetail > g > path').getAttribute('fill'),'#f6f4e9');
 assert.notEqual(await heading(),adult);
 assert.notEqual((await drawing(frame)).area,before.area);
 assert((await portrait())!==currentIcon,'first portrait should also change');
 assert.match(await facts(),/サバトラ[\s\S]*子猫[\s\S]*1日目[\s\S]*毛糸のそば[\s\S]*0\s*\/\s*18本/);
 await frame.locator('#nowStage').tap();
 assert.deepEqual(await view(),['snow','adult','15']);
 assert.equal(await frame.locator('#padDetail > g > path').getAttribute('fill'),'#fffaf0');
 assert.equal(await selected(),'pads');
 assert.equal(await heading(),adult);
 assert((await portrait())===currentIcon);
 assert((await drawing(frame)).image===before.image,'comparison did not restore the drawing');
 await frame.locator('#homeView').tap();
 await frame.locator('.plate[data-angle="0"]').waitFor();
 await backView(frame);
 const waist=await heading();
 await frame.locator('#firstStage').tap();
 assert.deepEqual(await view(),['silver','kitten','180']);
 assert.equal(await selected(),'waist');
 assert.notEqual(await heading(),waist);
 await frame.locator('#nowStage').tap();
 assert.equal(await heading(),waist);
 await frame.locator('#homeView').tap();
 await frame.locator('.plate[data-angle="0"]').waitFor();
 assert.equal(await selected(),'pads');
 assert.equal(await frame.locator('[data-part]').count(),8);
}
async function variations(page,frame,tap){
 const images=new Set(),areas=new Set(),descriptions=new Map();
 const name='</script><b>&"猫';
 for(const [stage,day] of [['kitten',1],['young',7],['adult',30]]){
  for(const coat of ['monaka','silver','tuxedo','snow']){
   await page.evaluate(({day,coat,name})=>{
    s=adoptKitten(name,'shelf','male','female');enterRoom(s);
    while(s.day<day)if(!tomorrow(s,true))throw Error('next morning');
    s.coatId=s.adoption.chosenCoat=coat;
    if(!valid(s))throw Error('invalid test cat');
    catGuide();
   },{day,coat,name});
   await tap('guideSpec');
   await frame.locator('.plate[data-coat="'+coat+'"][data-stage="'+stage+'"]').waitFor();
   assert.equal(await frame.locator('#cat-name').textContent(),name);
   assert.equal(await frame.locator('#subject').textContent(),name);
   assert.equal(await frame.locator('#sex').textContent(),'♀');
   const {area,image}=await drawing(frame);
   assert(area>500,coat+' '+stage+' empty model');
   images.add(image);
   await checkPaws(page,frame,coat,stage);
   if(coat==='silver'){
    areas.add(area);
    await backView(frame);
    // The projected pin must remain tappable on the actual cat at each size.
    const pin=await frame.locator('#leaders .leader.active circle').first().boundingBox();
    await frame.locator('[data-part=claws]').tap();
    await page.touchscreen.tap(pin.x+pin.width/2,pin.y+pin.height/2);
    assert.equal(await frame.locator('[data-part][aria-pressed=true]').getAttribute('data-part'),'waist',stage);
    const labels=await frame.locator('body').evaluate(el=>Array.from(el.querySelectorAll('[data-part]'),button=>{
     button.click();
     return [button.dataset.part,el.querySelector('#function').textContent];
    }));
    for(const [part,description] of labels){
     assert(description.trim(),part);
     if(!descriptions.has(part))descriptions.set(part,new Set());
     descriptions.get(part).add(description);
    }
   }
   await tap('guideSpecBack');
  }
 }
 assert.equal(images.size,12,'four distinct coats at each growth stage');
 assert.equal(areas.size,3,'different silhouettes as the cat grows');
 assert.equal(descriptions.size,9);
 for(const [part,texts] of descriptions)assert.equal(texts.size,3,part);
 // A pre-adoption save has no record of its first day.
 await page.evaluate(()=>{s=fresh('先輩');catGuide()});
 await tap('guideSpec');
 await frame.locator('[data-part=whiskers]').waitFor();
 assert.equal(await frame.locator('#cat-name').textContent(),'先輩');
 assert.equal(await frame.locator('#firstStage:visible:enabled').count(),0);
 await tap('guideSpecBack');
}

async function check(browser,build){
 const page=await browser.newPage({viewport:{width:360,height:640},isMobile:true,hasTouch:true,
  locale:'ja-JP',reducedMotion:'reduce'});
 page.setDefaultTimeout(6000);
 const errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('popup',()=>errors.push('別タブ'));
 await page.route('**/*',r=>r.request().url()==='http://game.test/'?
  r.fulfill({path:path.join(build,'index.html')}):r.abort());
 await page.goto('http://game.test/');await page.waitForFunction(()=>menu==='title'&&popup.open);
 await page.evaluate(()=>{
  s=adoptKitten('しらたま','yarn','female','male');enterRoom(s);
  while(s.day<30)if(!tomorrow(s,true))throw Error('next morning');
  s.coatId=s.adoption.chosenCoat='snow';
  s.nails={cut:[0,1,2],last:s.day,angry:0};
  started=true;trial=null;fromTitle=false;close();
  chooseStart(s,'2026-04-17');observeDay(s,Date.now());note(s,'仕事　取引先を訪問した');
  if(!valid(s)||!save(true))throw Error(problem);
  book();
 });
 await page.selectOption('#journalFilter','company');
 const tap=id=>page.locator('#popup [data-act="'+id+'"]').tap();
 await tap('catGuide');
 assert.match(await page.locator('.guideScore').innerText(),/しらたま/);
 assert.match(await page.locator('.specLink').innerText(),/しらたま/);
 assert.doesNotMatch(await page.locator('.catGuide').innerText(),/もなかの仕様図|試作/);
 const scroll=await page.locator('.guideScroll').evaluate(el=>{el.scrollTop=50;return el.scrollTop});
 const snapshot=()=>page.evaluate(()=>[localStorage.getItem(key),JSON.stringify(s)]);
 const before=await snapshot();
 await page.context().setOffline(true);
 page.on('request',r=>requests.push(r.url()));
 await tap('guideSpec');
 const frame=page.frameLocator('#guideSpecFrame');
 await frame.locator('[data-part=whiskers]').waitFor();
 assert.equal(await page.locator('#guideSpecFrame').getAttribute('sandbox'),'allow-scripts');
 assert(await frame.locator('body').evaluate(()=>{
  try{void parent.localStorage;return false}catch(e){return e.name==='SecurityError'}
 }));
 assert.equal(await frame.locator('#sex').textContent(),'♂');
 await comparison(frame);
 for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[1280,800]]){
  await page.setViewportSize({width,height});
  const label=width+'×'+height;
  await frame.locator('[data-part=pads]').tap();
  assert.match(await frame.locator('#tag').textContent(),/肉球/);
  assert(await frame.locator('#padDetail').isVisible());
  const overflow=await frame.locator('body').evaluate(el=>{
   const errors=[];
   for(const part of el.querySelectorAll('[data-part]')){
    part.click();
    const box=el.querySelector('#remark').getBoundingClientRect();
    if(el.scrollHeight>innerHeight+1||el.scrollWidth>innerWidth+1||box.bottom>innerHeight+1)errors.push(part.dataset.part);
   }
   return errors;
  });
  assert.deepEqual(overflow,[],label);
  const back=await page.locator('[data-act="guideSpecBack"]').boundingBox();
  const identity=await frame.locator('#identity').boundingBox();
  assert(back.x+back.width<=identity.x&&back.y>=0,label);
  for(const id of ['nowStage','firstStage']){
   const box=await frame.locator('#'+id).boundingBox();
   assert(box.x>=back.x+back.width||box.y>=back.y+back.height,label+' '+id+' covered by the back button');
   assert(box.x+box.width<=identity.x||box.y>=identity.y+identity.height,label+' '+id+' covered by the profile');
  }
  await frame.locator('#identity').tap();
  assert.equal(await frame.locator('#subject').innerText(),'しらたま');
  assert(await frame.locator('#profile').evaluate(el=>el.scrollHeight<=el.clientHeight+1),label);
  await frame.locator('#dismiss').tap();
  await frame.locator('#prev').tap();
  assert.match(await frame.locator('#tag').textContent(),/爪/);
 }
 await frame.locator('.bearing').press('ArrowRight');
 await frame.locator('.plate[data-angle="15"]').waitFor();
 await frame.locator('#homeView').tap();
 await frame.locator('.plate[data-angle="0"]').waitFor();
 await page.setViewportSize({width:360,height:640});
 await tap('guideSpecBack');
 assert.equal(await page.locator('.guideScroll').evaluate(el=>el.scrollTop),scroll);
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'guideSpec');
 await tap('guideSpec');await page.keyboard.press('Escape');
 await tap('book');
 assert.equal(await page.inputValue('#journalFilter'),'company');
 assert.deepEqual(await snapshot(),before);
 await variations(page,frame,tap);
 assert.equal(await page.evaluate(()=>localStorage.getItem(key)),before[0]);
 assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
 console.log('PASS '+build+' offline diagram, six layouts, 4 coats × 3 stages, 9 parts, comparison, legacy, isolated profile and save');
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
 try{for(const build of builds)await check(browser,build)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
