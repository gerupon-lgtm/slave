// After building prototype/dist, run node tools/check-pages.cjs with Playwright and Chromium.
// For a local rehearsal serve the test-site checkout on 127.0.0.1:3091 and pass --local.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {devNull} = require('node:os');
if (process.argv.length > 3 || (process.argv[2] && process.argv[2] !== '--local')) {
  console.error('Usage: node tools/check-pages.cjs [--local]');
  process.exit(2);
}
const local = process.argv[2] === '--local';
const publicRoot = 'https://gerupon-lgtm.github.io/sikumilab-tests/';
const root = local ? 'http://127.0.0.1:3091/' : publicRoot;
const dist = path.join(__dirname, '../prototype/dist');
const read = file => fs.readFileSync(path.join(dist, file));
if (!fs.existsSync(path.join(dist, 'manifest.webmanifest'))) {
  console.error('本編のルートで python3 prototype/build.py を実行してください');
  process.exit(1);
}
const version = new URL(JSON.parse(read('manifest.webmanifest')).start_url, root).searchParams.get('v');
if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('先に prototype で python3 build.py を実行してください');
const entry = 'cat-days/?v=' + version;
const customRoot = 'https://cat-slave.sikumilab.com/';

const guide = read('README.md').toString();
if (guide !== fs.readFileSync(path.join(dist,'..','README.md'),'utf8') ||
    !guide.split('\n')[0].endsWith('v'+version) ||
    !guide.includes('[検証室で遊ぶ]('+new URL(entry,publicRoot).href+')')) {
  throw Error('配布用 README の内容・版・入口を確認し、python3 prototype/build.py で再生成してください');
}

function httpStatus(url) {
  return execFileSync('curl', ['-sS', '--max-time', '30', '-o', devNull, '-w', '%{http_code}', url],
    {encoding:'utf8', stdio:['ignore','pipe','pipe']});
}

// The signal row and the pressed state both used to override yellow backgrounds.
async function checkWarningContrast(page) {
  await page.evaluate(() => runCheck(checks.find(c => c.id === 'tatami-scratch')));
  const hey = page.locator('#roomTools [data-act="hey"].sun');
  await hey.hover({timeout:12000});
  for (const pressed of [false,true]) {
    if (pressed) await page.mouse.down();
    const ratio = await hey.evaluate(button => {
      const luminance = rgb => rgb.match(/\d+/g).slice(0,3).reduce((sum,c,i) => {
        const v = Number(c)/255;
        return sum + [.2126,.7152,.0722][i]*(v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
      },0);
      const style = getComputedStyle(button);
      const a = luminance(style.color), b = luminance(style.backgroundColor);
      return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    });
    if (!(ratio >= 4.5)) throw Error('「こら！」のコントラスト不足 '+ratio);
  }
  await page.mouse.up();
  await page.waitForFunction(() => s.life.phase === 'tatamiLook',null,{timeout:3000});
  console.log('畳で爪とぎ・「こら！」の強調と押下時のコントラスト・反応 OK');
}

async function checkToyCues(page) {
  await page.evaluate(() => {
    runCheck(checks.find(c => c.id === 'toy-grip'));
    const original=bubble, sounds=[], band=$('ribbon'), say=$('say');
    bubble=(text,...args)=>{sounds.push(text);original(text,...args)};
    try {
      for(const [phase,t,expected] of [
        ['miss',.2,'すかっ'],['sleep',1,'……すぴー'],['slip',.1,'すぽっ'],
        ['kick',.5,'ケリケリッ'],['walk',.6,'すたすた'],['groom',1,'ぺろぺろ'],
        ['walk',1.5,'下僕'],['groom',2.5,'下僕']
      ]){
        const a=s.toy=toy();
        if(phase==='kick')pinFeather(a);
        if(phase==='slip')a.release={x:a.x,y:a.y};
        changeToy(a,phase);a.timer=t;
        sounds.length=0;draw(s);hud();
        const lines=[...sounds,band.hidden?'':band.textContent,
          say.classList.contains('besideCat')?'':say.textContent].filter(Boolean);
        if(lines.length!==1||!lines[0].startsWith(expected)||!!sounds.length===(expected==='下僕'))
          throw Error('猫じゃらしの表示 '+phase+' '+lines.join(' / '));
      }
    } finally {bubble=original}
  });
  console.log('猫じゃらしの擬音と下僕の心の声を一度ずつ表示 OK');
}

async function checkSections(page) {
  const tapHeading=async (list,index,open=true)=>{
    const details=page.locator(list+' details').nth(index);
    await details.locator('summary').tap();
    await page.waitForFunction(([list,index,open])=>{
      const items=document.querySelectorAll(list+' details');
      if(![...items].every((item,i)=>item.open===(open&&i===index)))return false;
      if(!open)return true;
      const heading=items[index].querySelector('summary').getBoundingClientRect();
      const box=(list==='.howTo'?popup:document.querySelector(list)).getBoundingClientRect();
      return heading.top>=box.top-1&&heading.bottom<=box.bottom+1;
    },[list,index,open],{timeout:3000});
  };
  await page.evaluate(()=>{
    runCheck(checks.find(c=>c.id==='diary'));
    s.carrierRecords={wand:{tries:2,entered:1}};
    book();
  });
  await tapHeading('#journalList',0); // Carrier notes close today's entry.
  await tapHeading('#journalList',2);
  await page.locator('#journalList [data-act^="journal-days-"]').tap();
  await tapHeading('#journalList',17);
  await page.locator('#popup [data-act="journal-topics"]').tap();
  await tapHeading('#journalList',1);
  await tapHeading('#journalList',2);
  await tapHeading('#journalList',2,false);
  await page.evaluate(()=>help());
  await tapHeading('.howTo',0);
  await tapHeading('.howTo',1);
  await tapHeading('.howTo',1,false);
  console.log('日記の日別・追加分・種類別・キャリー記録と遊び方の開閉 OK');
}

// Use real touch controls. The room, tools and close-ups share one square.
async function checkBoardSize(page) {
  const original=page.viewportSize();
  const geometry=()=>page.evaluate(()=>{
    const rect=id=>{
      const {x,y,width,height}=$(id).getBoundingClientRect();
      return [x,y,width,height];
    };
    const [x,y,w,h]=rect('stage');
    if(Math.abs(w-h)>.1||x<-.1||y<-.1||x+w>innerWidth+.1||y+h>innerHeight+.1||
       rect('playfield').some((v,i)=>Math.abs(v-[x,y,w,h][i])>.1))
      throw Error('盤面の見切れ '+[x,y,w,h]);
    return JSON.stringify(['stage','caption','panel'].map(rect));
  });
  for(const [width,height] of [[360,640],[844,390]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>runCheck(checks.find(c=>c.id==='vacuum')));
    const putAway=page.locator('#panel [data-act="putAway"]');
    await putAway.waitFor({timeout:5000});
    const expected=await geometry();
    for(const control of [putAway,page.locator('#cleanTool'),putAway]){
      await control.tap({timeout:6000});
      await page.waitForFunction(active=>!!s.chore===active,control!==putAway,{timeout:5000});
      if(await geometry()!==expected)throw Error('掃除機の出し入れで盤面が移動 '+width+'×'+height);
    }
    if(local){
      const count=await page.evaluate(()=>{
        const box=id=>{
          const {x,y,width,height}=$(id).getBoundingClientRect();
          return [x,y,width,height].join(',');
        };
        const layout=()=>['stage','playfield','caption','panel'].map(box).join('/');
        const baseline=layout();
        for(const c of checks){
          runCheck(c);hud();
          if(currentCheck!==c||layout()!==baseline)throw Error('イベント切替で盤面が移動 '+c.id);
        }
        return checks.length;
      });
      console.log(width+'×'+height+' 全'+count+'件のイベント開始時の本編盤面 OK');
    }
  }
  await page.setViewportSize(original);
  console.log('縦横の掃除機の出し入れ・正方形の盤面と操作欄の位置 OK');
}

// Exercise the real white canvas bubble, the dark ribbon and the lower caption together.
async function checkRoomCues(page) {
  await page.evaluate(() => {
    const check=id=>runCheck(checks.find(c=>c.id===id));
    check('bird');
    s.residence='garden';s.coatId='silver';s.cat={x:161,y:111};
    const original=bubble, sounds=[], band=$('ribbon'), say=$('say');
    bubble=(text,...args)=>{sounds.push(text);original(text,...args)};
    const verify=(phase,t,expected)=>{
      roomPhase(s.life,phase);s.life.time=t;sounds.length=0;
      draw(s);hud();
      const lines=[...sounds,band.hidden?'':band.textContent,
        say.classList.contains('besideCat')?'':say.textContent].filter(Boolean);
      if(lines.length!==(expected?1:0)||expected&&!lines[0].startsWith(expected))
        throw Error(phase+' '+t+' '+lines.join(' / '));
      if(sounds.length&&!band.hidden)throw Error('白枠と黒枠が同時に表示された');
    };
    try{
      for(const [phase,t,text] of [
        ['chatter',.6,'カカカッ'],['chatter',1.1,''],['chatter',1.6,'カカカッ'],
        ['watchSky',.2,'カカッ'],['watchSky',.93,''],['watchSky',1.2,'カッ'],
        ['watchSky',1.8,''],['watchSky',2.1,'カ…'],['watchSky',2.4,''],
        ['droop',1,'しょぼん'],['ankle',.42,'ガブッ'],['ankle',1.25,'下僕'],
        ['protest',1.8,'にゃーっ'],['protest',2.6,'下僕'],['inBox',.7,'すぽっ'],
        ['inBox',1.7,'下僕'],['dish-ask',1,'にゃ〜'],['dashOut',.3,'ダダダッ']
      ])verify(phase,t,text);
      check('stamp-zero');
      const badge=$('badge'),before=progress(s.diary).points;
      s.diary.stamp.t=.5;draw(s);hud();
      if(!$('pawFlight').hidden||!badge.textContent.includes('今回はスタンプ 0個')||
         !say.textContent.includes('完了')||!say.textContent.includes(s.name+'はスタンプを押す気分じゃないみたい。')||
         say.classList.contains('besideCat')||badge.scrollWidth>badge.clientWidth+1)
        throw Error('０個の案内 '+badge.textContent+' '+say.textContent);
      watchDiary(s,3);draw(s);hud();
      if(s.diary.stamp||badge.dataset.zero!=='no'||progress(s.diary).points!==before)
        throw Error('０個表示の終了後に元の枚数に戻らない');
    } finally {bubble=original}
  });
  console.log('庭付き和室のクラッキング・吹き出しと心の声の切替・０個の結果と枚数復帰 OK');
}

// Exercise the same title and search controls as the player, including saved homes.
async function checkStampSearch(page) {
  const tap=id=>page.locator('#popup [data-act="'+id+'"]').click({timeout:8000});
  await tap('lab');
  await tap('lab-events');
  await tap('checks');
  const search=page.locator('#checkQuery');
  const zero=page.locator('#checkList [data-act="jump-stamp-zero"]');
  for(const word of ['スタンプ0個','スタンプ０個','スタンプゼロ']){
    await search.fill(word);
    if(!await zero.isVisible())throw Error('イベント確認で見つからない '+word);
  }
  await zero.click();
  const shown=async()=>{
    await page.locator('#status').filter({hasText:'結果を表示中'}).waitFor({timeout:5000});
    if(!await page.locator('#badge[data-zero="yes"]').isVisible()||
       !await page.locator('#say:not(.besideCat)').filter({hasText:'うみはスタンプを押す気分じゃないみたい。'}).isVisible())
      throw Error('スタンプ0個の結果が見えない');
  };
  await shown();
  await page.waitForTimeout(3200);
  await shown();
  await page.locator('#status').click();
  await page.locator('#badge[data-zero="no"]').waitFor({timeout:6000});
  await page.locator('#checkBar [data-act="check-retry"]').click();
  await shown();
  await page.locator('#checkBar [data-act="check-exit"]').click();
  await page.locator('#popup [data-act="continue"]').waitFor({timeout:8000});
  console.log('タイトルからイベント確認・スタンプ0個の検索と表示保持・再開と再試行 OK');
}

async function check(url) {
  const custom = url === customRoot;
  let chromium;
  try {
    ({chromium} = require('playwright'));
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
    throw Error('本編のルートで npm ci --prefix tools を実行してください');
  }
  console.log(local ? 'ローカル確認先' : '公開確認先', url);
  const status = httpStatus(url);
  if (status !== '200') throw Error('公開ページのHTTP応答 ' + status);
  // Let Playwright use its installed browser when system Chromium is absent.
  const executablePath = process.env.CHROMIUM_PATH ||
    ['/usr/bin/chromium', '/usr/bin/chromium-browser'].find(file => fs.existsSync(file));
  const browser = await chromium.launch({executablePath});
  try {
    const context = await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"no-preference"});
    const page = await context.newPage();
    // Observe real Web Audio starts, including sources scheduled after the jingle.
    await page.addInitScript(() => {
      window.musicStarts = [];
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function(...args) {
        const result = start.apply(this,args);
        if (this.buffer) window.musicStarts.push({duration:this.buffer.duration, loop:this.loop,
          end:this.loopEnd, offset:args[1] || 0, when:args[0] || 0});
        return result;
      };
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    if (custom) {
      for (const route of ['neko-punch/', 'purr-touch/', 'sikumilab-tests/']) {
        const code = httpStatus(new URL(route, url).href);
        if (code !== '404') throw Error(route + ' は404を期待 HTTP ' + code);
      }
      console.log('独自ドメインで他のゲーム・検証室へのアクセス制限 OK');
    } else {
      const home = await page.goto(root);
      if (!home.ok()) throw Error('検証室の入口 HTTP ' + home.status());
      const dest = await page.locator('a[href*="cat-days/"]').first().evaluate(a => a.href);
      if (dest !== url) throw Error('検証室のリンクがビルド版と異なります ' + dest);
    }
    const response = await page.goto(url);
    if (page.url() !== url) throw Error('意図しない転送先 ' + page.url());
    if (!response.ok()) throw Error('ゲーム HTTP ' + response.status());
    if (!(await response.body()).equals(read('index.html'))) throw Error('公開HTMLがビルド版と異なります');
    if (await page.locator('footer bdi').textContent() !== 'v' + version) throw Error('画面の版が異なります');
    if (!custom) {
      const expected = await page.evaluate(() => checks.map(({id,name,hint,group})=>({id,name,hint,group})));
      const links = await context.newPage();
      try {
        await links.goto(new URL('tests/cat-days-links.html', root).href);
        await links.waitForSelector('input:enabled', {timeout:10000});
        const actual = await links.locator('main article a').evaluateAll(items=>items.map(a=>({
          id:a.hash.slice(7), name:a.firstChild.textContent, hint:a.querySelector('small').textContent,
          group:a.closest('details').querySelector('summary').textContent.replace(/　[0-9]+件$/, ''),
          href:a.href, archive:a.querySelector(".archive")?.textContent
        })));
        const byId = new Map(actual.map(scene=>[scene.id,scene]));
        if (!expected.length || actual.length!==expected.length || byId.size!==actual.length ||
            new Set(expected.map(c=>c.id)).size!==expected.length)
          throw Error('場面別リンクの件数または重複を確認してください '+actual.length+'/'+expected.length);
        for (const {id,name,hint,group} of expected) {
          const a = byId.get(id);
          if (!a || a.href!==new URL('cat-days/#event='+id, root).href ||
              a.name!==name || a.hint!==hint || a.group!==group)
            throw Error('場面別リンクが本編と異なります '+id);
        }
        if (!(await links.locator('[role=status]').innerText()).endsWith('v'+version))
          throw Error('場面別リンクがビルド版と異なります');
        const catalog = JSON.parse(read('scenes.json')).scenes;
        const archived = catalog.filter(c=>c.archive);
        for (const c of catalog) {
          if (byId.get(c.id)?.archive !== (c.archive?'本編で未使用　'+c.archive:undefined))
            throw Error('使用状況の不一致 '+c.id);
        }
        for (const [kind,count] of [['all',expected.length],['current',expected.length-archived.length],['archive',archived.length]]) {
          const button = links.locator('#usage [data-kind="'+kind+'"]');
          if (await button.locator('span').textContent()!==count+'件') throw Error('使用状況の件数 '+kind);
          await button.tap();
          const shown = await links.locator('main article a:not([hidden])').evaluateAll(items=>items.map(a=>a.hash.slice(7)));
          const wanted = catalog.filter(c=>kind==='all'||(kind==='archive')===!!c.archive).map(c=>c.id);
          require('node:assert/strict').deepEqual(shown.sort(),wanted.sort());
        }
        console.log('本編で使用中 '+(expected.length-archived.length)+'件、未使用 '+archived.length+'件 OK');
        console.log('場面別リンク '+expected.length+'件のID・リンク先・名称・説明・分類・版 OK');
      } finally { await links.close(); }
    }
    const firstGuide = page.locator('#popup .titleActions a[href="guide.html"]');
    await firstGuide.waitFor({state:'visible',timeout:8000});
    const titleVersion=page.locator("#popup .titleFoot bdi");
    if(!await titleVersion.isVisible() || await titleVersion.textContent()!=="v"+version)throw Error("タイトルの版表示が異なります");
    const books=fs.readdirSync(path.join(dist,'bonus')).filter(f=>f.endsWith('.html')).map(f=>'bonus/'+f);
    for(const file of ['guide.html','guide.pdf',...books]){
      const hash = await page.evaluate(async path=>{
        const response=await fetch(path,{cache:'no-store'});
        if(!response.ok)throw Error(path+' HTTP '+response.status);
        return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())));
      },file);
      if(!require('node:crypto').createHash('sha256').update(read(file)).digest().equals(Buffer.from(hash))) throw Error('ガイドの配布内容が異なります '+file);
    }
    console.log('はじめてガイドのHTML・PDF、本棚と特典ガイド '+books.length+'ファイルの一致 OK');
    await page.locator('.demoHint:visible').waitFor({timeout:15000});
    await page.locator('#welcomeArt').tap();
    await page.locator('.homeLogo:visible').waitFor({timeout:3000});
    await page.locator('[data-act="meet"]').click({timeout:10000});
    await page.waitForFunction(() => window.musicStarts.some(t => t.loop && t.end===25.6), null, {timeout:15000});
    const sexLabels = await page.locator('.litter .kittenSex').allTextContents();
    if (sexLabels.length!==3 || !sexLabels.includes('女の子') || !sexLabels.includes('男の子')) throw Error('出会いの性別表示が不正です');
    const kittenLabel = await page.locator('[data-act="choose-yarn"] .kittenSex').textContent();
    const kittenSex = kittenLabel==='男の子'?'male':'female';
    await page.locator('[data-act="choose-yarn"]').click({timeout:10000});
    if (await page.locator('.welcomeBody p b').textContent() !== kittenLabel) throw Error('命名時の性別が異なります');
    await page.locator('#catname').fill('うみ');
    await page.selectOption('#playerGender','female');
    // The local walkthrough below expects two consecutive workdays.
    if(local)await page.locator('#startDate').fill('2026-04-07');
    await page.locator('[data-act="begin"]').click({timeout:10000});
    const starts = await page.evaluate(() => window.musicStarts);
    const opening = starts.filter(t => !t.loop && Math.abs(t.duration-3.55)<.06);
    const welcome = starts.filter(t => t.loop && t.end===25.6);
    if (opening.length!==1 || welcome.length!==1 || welcome[0].offset!==0 ||
        welcome[0].when<opening[0].when+opening[0].duration-.001) throw Error('起動とお迎えの音楽が重複、または開始位置が異なります');
    console.log('起動ジングル１回・お迎え曲の開始位置とループ設定 OK');
    if (await page.locator('#popup[open] [data-act=lesson-end]').isVisible()) throw Error('お迎え直後に操作案内が開きました');
    await page.locator('[data-act="skip"]').waitFor({timeout:10000});
    const action = (tab, id) => tab.locator('#popup [data-act="'+id+'"]').click({timeout:10000});
    const toTitle = async tab => {
      await tab.locator('header [data-act="menu"]').click({timeout:10000});
      await action(tab,'saveTitle');
      await tab.locator('#popup').getByText('うみ',{exact:true}).waitFor({timeout:10000});
    };
    // Explicit save must survive reopening the site before any other action.
    await page.locator('#suspend').tap({timeout:10000});
    await page.locator('#popup').getByText('保存して中断しました',{exact:true}).waitFor({timeout:10000});
    const paused=await page.evaluate(()=>localStorage.getItem('sikumilab.cat-days.run.1'));
    if(JSON.parse(paused)?.name!=='うみ')throw Error('中断時の猫の記録が異なります');
    await page.reload();
    await page.locator('#popup').getByText('うみ',{exact:true}).waitFor({timeout:10000});
    if(await page.evaluate(()=>localStorage.getItem('sikumilab.cat-days.run.1'))!==paused)throw Error('再起動時に中断した記録が変化しました');
    await action(page,'continue');
    await page.locator('#popup').waitFor({state:'hidden',timeout:10000});
    console.log('中断の保存完了・再読み込み・つづきから OK');
    await toTitle(page);
    await action(page,'menu');
    await action(page,'prefs-data');
    const [download] = await Promise.all([page.waitForEvent('download',{timeout:10000}),action(page,'dump')]);
    const file = await download.path();
    const saved = JSON.parse(fs.readFileSync(file,'utf8'));
    if (saved.name!=='うみ' || saved.coatId!=='silver' || saved.adoption?.id!=='yarn' || saved.adoption.gender!=='female' || saved.adoption.catSex!==kittenSex) throw Error('お迎えした猫の記録が異なります');
    // Use a clean browser profile so a failed import cannot pass by showing the original cat.
    const other = await browser.newContext();
    try {
      const tab = await other.newPage();
      tab.on('pageerror', e => errors.push(e.message));
      await tab.goto(url);
      await action(tab,'menu');
      const importFile = () => tab.locator('#file').setInputFiles(file);
      await action(tab,'prefs-data');
      await importFile();
      await action(tab,'menu'); // cancel
      await action(tab,'back');
      await tab.locator('#popup [data-act="meet"]').waitFor({timeout:10000});
      await action(tab,'menu');
      await action(tab,'prefs-data');
      await importFile();
      await action(tab,'replace');
      await toTitle(tab);
      const record = () => tab.evaluate(() => localStorage.getItem('sikumilab.cat-days.run.1'));
      const before = await record();
      const adopted = JSON.parse(before).adoption;
      if (adopted.catSex!==kittenSex || adopted.gender!=='female') throw Error('復元後の猫・下僕の性別が異なります');
      for (const key of ['company','play','touch']) {
        if (!Number.isInteger(adopted.traits?.[key]) || adopted.traits[key]!==saved.adoption.traits[key] ||
          adopted.experience?.[key]!==0) throw Error('復元後の猫の気質・経験が異なります');
      }
      console.log('子猫の選択・命名・猫と下僕の性別・お迎え時の気質と経験を復元 OK');
      if(custom){
        if(await tab.evaluate(()=>testEdition || !!document.querySelector('#popup [data-act="lab"]')))
          throw Error('本番のタイトルに検証導線が残っています');
        await action(tab,'menu');
        if(await tab.locator('#popup [data-act="lab"]').count())throw Error('本番の設定に検証導線が残っています');
        console.log('本番タイトルと設定の検証メニュー非表示 OK');
      }else{
        await checkStampSearch(tab);
        if (before!==await record()) throw Error('スタンプ0個の確認で元の記録が変わりました');
        await action(tab,'lab');
        await action(tab,'compareHome');
        await tab.selectOption('#housePick','garden');
        await tab.selectOption('#agePick','young');
        await action(tab,'homeLogo');
        await tab.locator('#sampleMark .homeLogo').waitFor({timeout:10000});
        await action(tab,'tryHome');
        await tab.locator('#phoneTool').click({timeout:10000});
        await action(tab,'phoneAll');await action(tab,'phoneChat');
        await tab.locator('#popup.inPhone [data-act="phoneClose"]').click({timeout:10000});
        await tab.waitForFunction(()=>!popup.open&&!!trial);
        await tab.locator('header [data-act="menu"]').click({timeout:10000});
        await action(tab,'exit');
        await tab.locator('#popup [data-act="continue"]').waitFor({timeout:10000});
        if (!before || before!==await record()) throw Error('住まいの試遊で元の記録が変わりました');
        console.log('若猫・和室のタイトルと試遊終了後の記録保護 OK');
      }
    } finally { await other.close(); }
    console.log('入口・HTML一致・お迎え・書き出し・別環境での復元取消と復元 OK');
    await page.waitForFunction(() => navigator.serviceWorker?.controller, null, {timeout:60000});
    const worker = await page.evaluate(() => navigator.serviceWorker.controller.scriptURL);
    if (worker !== new URL('sw.js?v=' + version, url).href) throw Error('Service Workerの版が異なります');
    const files = await page.evaluate(async v => {
      const cache = await caches.open('sikumilab-cat-days-' + v);
      const files = {};
      for (const req of await cache.keys()) {
        const body = await (await cache.match(req)).arrayBuffer();
        const digest = await crypto.subtle.digest('SHA-256', body);
        files[req.url] = Array.from(new Uint8Array(digest));
      }
      return files;
    }, version);
    const expected = ['index.html','icon.svg','manifest.webmanifest',...fs.readdirSync(path.join(dist,'music')).filter(f=>f.endsWith('.mp3')).map(f=>'music/'+f)];
    for (const file of expected) {
      const hash = files[new URL(file + '?v=' + version, url).href];
      if (!hash || !require('node:crypto').createHash('sha256').update(read(file)).digest().equals(Buffer.from(hash))) {
        throw Error('キャッシュ不足または内容不一致 ' + file);
      }
    }
    await context.setOffline(true);
    const offline = await page.reload();
    if (!offline.ok() || !offline.fromServiceWorker() || !(await offline.body()).equals(read('index.html'))) throw Error('オフライン再読み込み失敗');
    await page.locator('#popup').getByText('うみ',{exact:true}).waitFor({timeout:10000});
    await action(page,'continue');
    await page.locator('#popup').waitFor({state:'hidden',timeout:10000});
    await page.locator('header #name').filter({hasText:'うみ'}).waitFor({timeout:10000});
    // Wait for the player controls, including the end of the close-up transition.
    const tap = id => page.locator('#panel [data-act="'+id+'"]:enabled').tap({timeout:30000});
    await page.locator('#skipGuide').tap();
    await page.waitForFunction(()=>music.track==='room'&&audio.currentTime-music.origin>.5);
    // Check the actual Web Audio clock during the first day dialog.
    await page.evaluate(()=>{
      const ramp=AudioParam.prototype.linearRampToValueAtTime;
      window.releases=[];
      AudioParam.prototype.linearRampToValueAtTime=function(level,end){
        if(level===0&&this.value>0)window.releases.push(end-audio.currentTime);
        return ramp.call(this,level,end);
      };
      window.restoreRamp=()=>{AudioParam.prototype.linearRampToValueAtTime=ramp};
    });
    await tap('day');
    const release=await page.evaluate(()=>{
      window.restoreRamp();
      return window.releases.some(d=>Math.abs(d-.15)<.015)&&
        getComputedStyle(document.querySelector('#popup')).animationDuration==='0.15s';
    });
    if(!release)throw Error('翌日への音と表示のフェードが不一致');
    console.log('翌日へ・BGMとダイアログの150msフェード OK');
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#popup')).opacity==='1');
    const closing=await page.evaluate(()=>{
      const dialog=document.querySelector('#popup'),rect=dialog.getBoundingClientRect();
      dialog.querySelector('[data-act="back"]').click();
      const animation=dialog.getAnimations().find(a=>a.animationName==='dialogOut');
      if(!animation)return false;
      animation.currentTime=75;
      const opacity=Number(getComputedStyle(dialog).opacity),now=dialog.getBoundingClientRect();
      return !dialog.open&&animation.effect.getTiming().duration===150&&opacity>0&&opacity<1&&
        Math.abs(now.top-rect.top)<1&&Math.abs(now.left-rect.left)<1&&
        !document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('main');
    });
    if(!closing)throw Error('ダイアログの位置、フェードアウトまたは連打防止に異常');
    await page.locator('#popup').waitFor({state:'hidden',timeout:2000});
    console.log('部屋に戻る・位置を保った150msフェードアウトと背面タップ防止 OK');
    if (local) {
      await tap('day');
      await action(page,'goFeed');
      await page.locator('#panel [data-act="serve"]').waitFor({timeout:10000});
      await page.locator('#badge:enabled').waitFor({timeout:10000});
      await tap('serve');
      await page.locator('#panel [data-act="day"]:enabled').waitFor({timeout:45000});
      await tap('playMenu');
      await action(page,'toy');
      await tap('leave');
      await tap('day');
      await page.locator('#popup h2').filter({hasText:'1日目　今日のまとめ'}).waitFor({timeout:5000});
      await action(page,'book');
      await action(page,'back');
      await page.locator('#popup h2').filter({hasText:'1日目　今日のまとめ'}).waitFor({timeout:5000});
      await action(page,'next');
      await action(page,'sleepEarly');
      await page.locator('#time').filter({hasText:'2日目'}).waitFor({timeout:20000});
      await page.locator('#name:enabled').waitFor({timeout:15000});
      await toTitle(page);
      await page.reload();
      await page.locator('#popup').getByText(/うみと暮らす、2日目/).waitFor({timeout:10000});
      await action(page,'continue');
      await page.locator('#panel [data-act="day"]:enabled').filter({hasText:'今日のまとめ'}).waitFor({timeout:10000});
      await tap('day');
      await action(page,'skipMeal');
      await page.locator('#popup').getByText(/食事を見送って、3日目/).waitFor({timeout:5000});
      await action(page,'back');
      console.log('スマホ幅で食事・見送りの取消・猫じゃらし・振り返り・翌朝の保存と再開 OK');
      await checkSections(page);
      await checkWarningContrast(page);
      await checkToyCues(page);
    }
    if(!custom){
      await checkRoomCues(page);
      await checkBoardSize(page);
    }
    if (errors.length) throw Error(errors.join('\n'));
    console.log('v' + version, 'Service Worker・キャッシュ' + expected.length + '件・オフライン再読み込み OK');
  } finally {
    await browser.close();
  }
}
async function run() {
  const targets = [new URL(entry, root).href];
  if (!local) targets.push(customRoot);
  for (const url of targets) {
    try {
      await check(url);
    } catch (error) {
      const detail = error.stderr?.toString() || error.message;
      console.error(url, /CONNECT tunnel failed.*403/i.test(detail)
        ? 'プロキシがHTTPS接続を拒否しました。現在のチャットの許可ドメインを確認してください。'
        : detail);
      process.exitCode = 1;
    }
  }
}
run();
