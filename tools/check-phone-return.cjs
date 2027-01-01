// Follow the actual phone buttons in a disposable morning session. The left
// chevron returns to the parent page. It must never repeat the last command.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 const page=await browser.newPage({viewport:{width:360,height:640},serviceWorkers:'block',
  isMobile:true,hasTouch:true,reducedMotion:'reduce',locale:'ja-JP'});
 page.setDefaultTimeout(5000);
 page.setDefaultNavigationTimeout(20000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.stack));
 await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
  r.fulfill({path:path.join(dir,'index.html')}):r.abort());
 const button=id=>page.locator(':is(#popup[open],body:not(:has(#popup[open]))) [data-act="'+id+'"]:visible').first();
 const turn=async id=>{
  const el=button(id);
  await page.waitForFunction(()=>!popup.open||!phoneSheet||menu==='phoneHome'||phoneSheet.pages);
  for(let i=0;i<12&&!await el.isVisible();i++){
   const next=button('phoneNext');
   if(!await next.isVisible()||!await next.isEnabled())break;
   await next.tap();
  }
 };
 const tap=async id=>{await turn(id);await button(id).tap()};
 const title=()=>page.locator('.phoneTop strong').textContent();
 const appList=async()=>{
  await tap('phone');await tap('phoneAll');
  assert.equal(await title(),'すべてのアプリ');
 };
 const back=async label=>{
  await page.locator('.phoneTop button:first-child').tap();
  assert.equal(await title(),label);
 };
 const balance=()=>page.evaluate(()=>Number(wallet(s).coins));
 const fits=async()=>{
  await page.waitForFunction(()=>phoneSheet?.pages?.length);
  const overflow=await page.evaluate(()=>{
   const {wrap,page,pages}=phoneSheet;
   const bad=[];
   for(let i=0;i<pages.length;i++){
    turnPhone(i-phoneSheet.page);
    if(wrap.scrollHeight>wrap.clientHeight+2||wrap.scrollWidth>wrap.clientWidth+2)bad.push([phoneSheet.key,i]);
   }
   turnPhone(page-phoneSheet.page);
   return bad;
  });
  assert.deepEqual(overflow,[]);
 };
 try{
  await page.goto('http://localhost/?morning=office');
  await page.waitForFunction(()=>started&&!popup.open);
  await appList();await tap('phoneShop');await tap('goods-closet');
  assert.equal(await title(),'押し入れ');
  await tap('goods-history');await back('押し入れ');
  assert.equal(await page.evaluate(()=>closetHistory),false);
  await back('買い物');await tap('living-menu');await tap('living-machines');
  await back('暮らしの道具');await back('買い物');await back('すべてのアプリ');
  await tap('social-menu');const profile=await title();
  await tap('social-more');await tap('fan-menu');
  await back('お仕事と特典');await back(profile);await back('すべてのアプリ');
  await back('下僕のスマホ');
  await tap('work-menu');await tap('office-menu');assert.equal(await title(),'会社の手帳');await back('仕事');
  await tap('work-plans');await tap('work-dates-7-0');
  const date=await page.locator('[data-act^=work-week-]').first().getAttribute('data-act');
  await tap(date);assert.equal(await title(),'勤務予定・有休の申請');
  assert(await button(date).isVisible());
  await page.setViewportSize({width:320,height:345});
  await back('仕事');await turn('work-reviews');
  const original=await page.evaluate(()=>phoneSheet.page);
  assert(original>0);
  await fits();
  assert.equal(await page.locator('#popup [data-act="fire-menu"]').count(),0);
  await tap('work-reviews');await tap('work-history');await back('営業部の業績');await back('仕事');
  assert.equal(await page.evaluate(()=>phoneSheet.page),original);
  await tap('phoneClose');
  assert(await page.evaluate(()=>!popup.open));
  await page.setViewportSize({width:360,height:640});
  await appList();await tap('cash-book');await tap('cash-wallets');await tap('cash-new');
  await page.fill('#cash-name','タワー用');await tap('cash-save-0');
  await tap('cash-wallets');await tap('cash-pocket-1');
  const before=await balance();
  await page.fill('#cash-amount','2');await tap('cash-put-1');await back('タワー用');
  assert.equal(await page.inputValue('#cash-amount'),'2');
  assert.equal(await balance(),before);
  await tap('cash-put-1');await tap('cash-deposit-1-2');
  await back('すべてのアプリ');assert.equal(await balance(),before-2);
  await tap('nyasa-menu');
  if(await page.locator('[data-act=nyasa-later]').count())await tap('nyasa-later');
  await tap('nyasa-funds');await tap('nyasa-fund-0');const product=await title();
  await tap('nyasa-buy-0');await page.fill('#nyAmount','2');
  await tap('nyasa-warning');await back('今回だけ購入');
  assert.equal(await page.inputValue('#nyAmount'),'2');
  await tap('nyasa-warning');await tap('nyasa-return');
  assert.equal(await page.inputValue('#nyAmount'),'2');
  await tap('nyasa-preview-buy-0');await tap('nyasa-confirm');await tap('nyasa-broker-1');
  await back('証券会社を１社選ぶ');await tap('nyasa-broker-2');await tap('nyasa-execute');
  assert.equal(await title(),'購入しました');
  await back(product);await back('商品・売買');await back('NYASA');
  assert.equal(await balance(),before-4);
  assert.equal(await page.evaluate(()=>s.nyasa.broker),2);
  await tap('phoneClose');
  await appList();await tap('phoneGuests');await tap('notice-list');
  await tap('notice-read-fire');await tap('fire-menu');
  assert.equal(await title(),'会社を辞めたら');
  await tap('fire-view-15-0-0');await back('お知らせの内容');await back('お知らせ');
  assert(!/未読/.test(await page.locator('[data-act=notice-read-fire]').textContent()));
  await back('来客と配達');await back('すべてのアプリ');
  assert(await page.evaluate(()=>financeCommit(v=>{v.budget.offer=1})));
  await tap('estate-menu');await tap('estate-transfer');await tap('estate-branch-conditions');
  await tap('estate-branch-select-same');
  const view=await page.locator('[data-act^=estate-branch-view-]').first().getAttribute('data-act');
  await tap(view);const home=await title();
  await tap('estate-branch-confirm');await back(home);
  await back('物件の紹介');await back('転勤の条件');
  await tap('estate-branch-hold');
  assert.match(await page.locator('#say').innerText(),/スマホの「仕事」/);
  await tap('phone');await tap('work-menu');await tap('estate-transfer');
  assert.equal(await title(),'転勤の条件');
  assert.equal(await balance(),before-4);
  await tap('phoneClose');
  await tap('phone');await tap('work-menu');await tap('work-start');
  await tap('phone');await tap('work-menu');await tap('watch-enter-2');
  assert.deepEqual(await page.evaluate(()=>[popup.open,s.work.desk.watching,s.work.desk.cam]),[false,true,2]);
  assert(await button('work-back').isVisible());
  await tap('work-back');
  assert(await button('work-watch').isVisible());
  await appList();await tap('phoneShop');await tap('watch-menu');
  assert.equal(await title(),'見守りカメラ');
  assert(await page.evaluate(()=>!s.work.desk.watching));
  await tap('watch-enter-1');
  assert.deepEqual(await page.evaluate(()=>[popup.open,s.work.desk.watching,s.work.desk.cam]),[false,true,1]);
  await tap('work-back');
  assert(await page.evaluate(()=>!s.work.desk.watching&&valid(s)));
  for(const camera of ['one','none']){
   await page.goto('http://localhost/?morning=office&camera='+camera);
   await page.waitForFunction(()=>started&&!popup.open);
   await tap('phone');await tap('work-menu');await tap('work-start');
   await appList();await tap('phoneShop');await tap('watch-menu');
   assert.equal(await title(),'見守りカメラ');
   if(camera==='one'){
    await tap('work-watch');
    assert.deepEqual(await page.evaluate(()=>[popup.open,s.work.desk.watching,s.work.desk.cam]),[false,true,1]);
    await tap('work-back');
   }else{
    assert.match(await page.locator('.phoneContent').textContent(),/帰宅後/);
    await back('買い物');await tap('phoneClose');
   }
   assert(await page.evaluate(()=>!s.work.desk.watching&&valid(s)));
  }
  await page.setViewportSize({width:320,height:568});
  await page.goto('http://localhost/?morning=home');
  await page.waitForFunction(()=>started&&!popup.open);
  const start=await balance();
  await appList();await tap('phoneShop');await tap('phoneStore');await fits();
  await tap('goods-view-small');await tap('goods-shelve');await fits();
  await tap('goods-sort-old');await tap('goods-item-1');await fits();
  await tap('goods-lock');await back('押し入れ');
  assert(await page.locator('[data-act="goods-sort-old"].mint').count());
  assert.match(await page.locator('[data-act="goods-item-1"]').textContent(),/保護中/);
  await back('猫グッズ');await tap('goods-group-bed');await tap('goods-view-basket');
  await fits();await back('猫グッズ');
  assert(await button('goods-view-basket').isVisible());
  assert.equal(await balance(),start);
  await tap('goods-view-basket');await tap('goods-commit');await back('猫グッズ');
  assert.equal(await balance(),start-8);
  assert.match(await page.locator('[data-act="goods-item-2"]').textContent(),/配達予定/);
  await back('買い物');await tap('goods-closet');await tap('goods-item-2');
  await back('押し入れ');await back('買い物');
  assert.equal(await balance(),start-8);
  await tap('watch-menu');await tap('watch-shop');await fits();
  await turn('watch-offer-speaker');const shelf=await page.evaluate(()=>phoneSheet.page);
  assert(shelf>0);
  await tap('watch-offer-speaker');await tap('watch-buy-speaker-0-on');
  await back('機材を買う');await fits();
  assert.equal(await page.evaluate(()=>phoneSheet.page),shelf);
  await back('機材と見守り');assert.equal(await balance(),start-13);
  await tap('watch-home-hand');await tap('watch-shoot-hand-0-video');
  await tap('watch-album');await tap('watch-play-2');await tap('watch-confirm-2');
  await back('1日目の記録');await back('写真と動画');await back('家で撮る　初期スマホ');
  assert(await page.locator('#watchFeed').count());
  assert.deepEqual(await page.evaluate(()=>[s.watch.media.length,s.closet.items.length,valid(s)]),[1,2,true]);
  await tap('phoneClose');assert(await page.evaluate(()=>!popup.open&&!phoneSheet&&!phoneTrail.length));
  await appList();await tap('phoneGuests');await tap('guest-list');await tap('guest-edit0');
  await page.fill('#guestInput','未確定');await back('来客の手帳');
  assert(await button('guest-edit0').isVisible());
  await tap('guest-edit0');assert.equal(await page.inputValue('#guestInput'),'');
  await page.fill('#guestInput','おともだち');await tap('guest-save0');
  assert.equal(await page.evaluate(()=>guestName(s,0)),'おともだち');
  await back('来客と配達');await back('すべてのアプリ');await back('下僕のスマホ');await tap('phoneClose');
  await tap('visit-menu');await tap('guest-list');await tap('guest-care');
  assert.equal(await page.evaluate(()=>menu),'careMenu');
  assert.deepEqual(errors,[]);
  console.log('PASS phone navigation, closet, orders, gear, recordings, schedule pagination, wallet, NYASA, notices, transfers, desk camera');
 }catch(e){
  console.error(errors,await page.evaluate(()=>[menu,popup.innerText.slice(0,500)]));
  throw e;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
