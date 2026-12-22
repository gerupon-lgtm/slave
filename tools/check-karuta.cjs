// Run with a local test-site folder, or without arguments for the published prototype.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
// Exercise the speech lifecycle even on Chromium builds with no installed Japanese voice.
async function checkSpeech(p){
 const native=await p.evaluate(()=>window.speechSynthesis?.getVoices().filter(v=>/^ja/i.test(v.lang)).length??0);
 console.log('ブラウザーの日本語音声 '+native+' 件');
 const lines=await p.evaluate(()=>{
  const check=(ok,label)=>{if(!ok)throw Error(label)};
  const spoken=[];
  let cancelled=0;
  const synth={
   getVoices:()=>[{lang:'en-US'},{lang:'ja-JP',localService:false},{lang:'ja_JP',localService:true}],
   speak(u){spoken.push(u);u.onstart?.()},
   cancel(){cancelled++}
  };
  Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true});
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}});
  window.requestAnimationFrame=()=>{};
  on=true;usedFavorite=true;
  Object.defineProperty(navigator,'userAgent',{value:'iPhone'});
  speechPrepared=false;prepareSpeech();prepareSpeech();
  check(spoken.length===1&&spoken[0].text===''&&spoken[0].volume===0&&cancelled===1,'初回タップで音声を準備');
  spoken.length=cancelled=0;
  const showCard=i=>{
   mine=[];theirs=[];order=[i];arrange([i]);ready(false);read();
   const [kana,a,b]=deck[i];
   check($('verse').innerText==='「'+kana+'」 '+a+'\n　'+b,'読み札の文字');
   check(!buttons[i].disabled,'読み始めからタップ可能')
  };
  const advance=()=>{remaining=1;loop(last+20)};
  for(let i=0;i<deck.length;i++){
   showCard(i);
   const u=spoken[i];
   check(u.lang==='ja-JP'&&u.voice.localService&&u.voice.lang==='ja_JP','日本語音声の選択');
   if(i%2)advance();else choose(i);
   advance();
   check(phase==='show'&&$('verse').innerText.includes(deck[i][1]),'札を取った後も読み続ける');
   u.onend();advance();
   check(phase==='result'&&spoken.length===i+1,'１枚につき１回')
  }
  const lines=spoken.map(u=>u.text);
  showCard(0);const old=spoken.at(-1);
  pause(true);check(cancelled===1&&!reading,'中断');
  pause(false);old.onend();
  check(reading?.utterance===spoken.at(-1)&&spoken.at(-1)!==old,'再開後に古い完了通知を無視');
  $('sound').click();check(!reading&&cancelled===2,'音 OFF');
  const count=spoken.length;
  showCard(1);check(spoken.length===count,'消音中は文字のみ');
  $('sound').click();check(spoken.at(-1).text===lines[1],'音 ON');
  spoken.at(-1).onerror();check(!reading,'音声エラー');
  synth.getVoices=()=>[];
  showCard(2);check(reading?.utterance.lang==='ja-JP','音声一覧が未取得');
  window.dispatchEvent(new Event('pagehide'));check(!reading,'ページ離脱');
  let expire;
  const nativeTimer=window.setTimeout;
  window.setTimeout=callback=>{expire=callback;return 0};
  synth.speak=()=>{};showCard(2);
  window.setTimeout=nativeTimer;
  expire();advance();advance();check(!reading&&phase==='result','音声の応答がなくても決着');
  synth.getVoices=()=>[{lang:'en-US'}];
  showCard(3);check(!reading,'日本語音声なし');
  Object.defineProperty(window,'speechSynthesis',{value:undefined});
  showCard(4);advance();advance();check(phase==='result','API 非対応でも決着');
  return lines
 });
 assert.equal(lines.length,24);
 assert(lines.every(line=>/^[ぁ-んー、　]+。$/.test(line)));
 assert.deepEqual(lines.slice(0,6),[
  'あけろとないたが、でるとわ　いってない。','いらないとのこした、きのうとおなじごはん。',
  'ねているだけで、げぼくがよろこぶ。','はこがすき、なかみはげぼくにあげよう。',
  'そふぁのかどで、きょうもつめとぎ。','とびついたのは、はねよりげぼくのゆび。'
 ]);
 console.log('模擬音声で24枚の文字・ひらがな・読み終わり・中断・消音・非対応時の進行 OK')
}
(async()=>{
 const local=process.argv[2],base=local?'http://localhost/':'https://gerupon-lgtm.github.io/sikumilab-tests/';
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const shot=async name=>{if(process.env.KARUTA_SHOTS)await p.screenshot({path:path.join(process.env.KARUTA_SHOTS,name+'.png'),fullPage:true})};
  if(local)await p.route(base+'**',r=>{
   const file=new URL(r.request().url()).pathname;
   return ['/','/neko-karuta/'].includes(file)?r.fulfill({path:path.join(local,file,'index.html')}):r.abort();
  });
  await p.goto(base);
  const entry=p.locator('a[href*="neko-karuta/"]');
  assert.equal(await entry.evaluate(a=>a.href),base+'neko-karuta/?v=0.5.1');
  await p.evaluate(()=>localStorage.setItem('sikumilab.cat-days.run.1','untouched'));
  await entry.tap();await p.locator('#go:enabled').waitFor();
  assert.equal(await p.locator('.card').count(),6);
  const phaseIs=x=>p.waitForFunction(x=>phase===x,x,{timeout:5000});
  for(const [width,height] of [[390,844],[320,568],[740,360],[414,700],[375,740]]){
   await p.setViewportSize({width,height});await shot('start'+width);
   const dims=await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
   assert(dims[0]<=width+1&&dims[1]<=height+1,JSON.stringify({width,height,dims}));
  }
  assert.equal(await p.locator('#sound').getAttribute('aria-pressed'),'true');
  // The same six positions can hold any card after shuffling. Check the
  // actual paw canvas at contact and after the cat has pulled back.
  const reach=await p.evaluate(()=>{
   const seen=[];
   // Count the two green iris shades. Larger pupils obscure more of
   // the iris, and the side poses must be mirror images of each other.
   const iris=()=>{
    const data=ctx.getImageData(0,0,180,paws.height).data;
    const points=[];
    for(let i=0;i<data.length;i+=4){
     const rgb=(data[i]<<16)|(data[i+1]<<8)|data[i+2];
     if(rgb===0xb4cc64||rgb===0x8c9f4d)points.push(i/4)
    }
    return points
   };
   let leftEyePixels;
   const saved={phase,play,duration,remaining};
   phase='show';duration=1150;
   for(const [index,b] of buttons.slice(0,6).entries()){
    play={index,player:false,delay:0,returnMs:0,start:1};
    remaining=duration-115;drawPaws();
    const scale=180/paws.clientWidth;
    const x=Math.round((b.offsetLeft+b.offsetWidth*.60)*scale);
    const y=Math.round((b.offsetTop+b.offsetHeight*.42)*scale);
    const white=ctx.getImageData(x,y,1,1).data[0]===255;
    const eyes=iris();
    if(index===3)leftEyePixels=eyes;
    const mirrored=index!==5||eyes.every(p=>leftEyePixels.includes(p+179-2*(p%180)));
    remaining=duration-900;drawPaws();
    seen.push(white&&eyes.length===[0,0,0,22,17,22][index]&&mirrored&&iris().length===0);
    b.classList.remove('claimed')
   }
   ({phase,play,duration,remaining}=saved);drawPaws();
   return seen
  });
  assert.deepEqual(reach,[true,true,true,true,true,true]);
  const sizes=p.locator('#sizes button');
  assert.deepEqual(await sizes.allTextContents(),['６枚','９枚']);
  assert.equal(await sizes.first().getAttribute('aria-pressed'),'true');
  await sizes.last().tap();
  for(const [width,height] of [[320,568],[390,844],[430,932],[740,360],[375,740]]){
   await p.setViewportSize({width,height});
   const dims=await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
   assert(dims[0]<=width+1&&dims[1]<=height+1,JSON.stringify({width,height,dims}));
  }
  assert(await p.evaluate(()=>{
   if(deck.length!==24||new Set(deck.map(d=>d[0])).size!==24||$('cards').childElementCount!==9)return false;
   const pictures=new Set(buttons.map(b=>b.querySelector('canvas').toDataURL()));
   if(pictures.size!==24||deck.some(d=>!d[4].startsWith(d[0])))return false;
   const saved={phase,play,duration,remaining};
   phase='show';duration=1150;
   for(const b of $('cards').children){
    const index=buttons.indexOf(b);
    play={index,player:false,delay:0,returnMs:0,start:1};
    remaining=duration-115;drawPaws();
    const scale=180/paws.clientWidth;
    const x=Math.round((b.offsetLeft-paws.offsetLeft+b.offsetWidth*.6)*scale);
    const y=Math.round((b.offsetTop+b.offsetHeight*.42)*scale);
    if(ctx.getImageData(x,y,1,1).data[0]!==255)throw Error('前足が届かない '+index);
    remaining=duration-900;drawPaws();b.classList.remove('claimed')
   }
   ({phase,play,duration,remaining}=saved);drawPaws();return true
  }));
  await sizes.first().tap();
  await p.evaluate(()=>{
   window.notes=[];
   const startOsc=OscillatorNode.prototype.start;
   OscillatorNode.prototype.start=function(...args){notes.push([this.frequency.value,$('count')?.textContent??null]);return startOsc.apply(this,args)}
  });
  const choices=p.locator('#levels button');
  assert.deepEqual(await choices.allTextContents(),['ゆっくり','ふつう','すばやい']);
  assert.equal(await choices.nth(1).getAttribute('aria-pressed'),'true');
  for(const [index,normal,duel] of [[0,[1800,3200],[850,1500]],[2,[800,1900],[380,820]],[1,[1150,2450],[550,1050]]]){
   await choices.nth(index).tap();
   assert.equal(await choices.nth(index).getAttribute('aria-pressed'),'true');
   const times=await p.evaluate(()=>{
    const random=Math.random;
    try{
     return [false,true].map(lastCard=>{
      wasQuick=false;Math.random=()=>0;
      const min=nextTakeTime(lastCard),afterQuick=nextTakeTime(lastCard);
      Math.random=()=>.999999;
      return [min,afterQuick,Math.round(nextTakeTime(lastCard))]
     })
    }finally{Math.random=random;wasQuick=false}
   });
   assert.deepEqual(times,[normal,duel].map(([a,b])=>[a,a+(b-a)/4,b]))
  }
  const boardTop=()=>p.locator('#table').evaluate(el=>el.getBoundingClientRect().top);
  await p.locator('#go').tap();
  const sixTop=await boardTop();
  assert(await p.evaluate(()=>duration===3000&&$('levels').hidden&&buttons.every(b=>b.disabled)));
  for(const digit of ['3','2','1']){
   await p.waitForFunction(d=>$('count')?.textContent===d,digit,{timeout:2000});
   await shot('count'+digit)
  }
  await p.waitForFunction(()=>audio?.state==='running');
  await phaseIs('read');await shot('read');
  assert(Math.abs(await boardTop()-sixTop)<1);
  assert.deepEqual(await p.evaluate(()=>notes),[[523,'3'],[523,'2'],[523,'1'],[1046,null]]);
  assert(await p.evaluate(()=>new Set(order).size===6&&order.every(i=>buttons[i].isConnected)&&$('sizes').hidden));
  await p.locator('#pause').tap();
  assert(await p.evaluate(()=>paused));
  await p.locator('#sound').tap();
  assert.equal(await p.locator('#sound').getAttribute('aria-pressed'),'false');
  await p.locator('#pause').tap();
  const tap=async wrong=>{
   const kana=await p.evaluate(w=>deck[order[w?1:0]][0],wrong);
   await p.locator('.card[aria-label^="'+kana+'"]').tap();
   await phaseIs('show');
  };
  await tap(true);
  await p.waitForFunction(()=>phase==='show'&&duration-remaining>240);
  assert(await p.evaluate(()=>play.index===theirs[0]&&buttons[theirs[0]].classList.contains('moving')));
  await shot('wrong');
  await p.waitForFunction(()=>buttons[theirs[0]].getBoundingClientRect().top<buttons[theirs[0]].offsetTop+$('table').getBoundingClientRect().top-12);
  await shot('pull');
  assert(await p.evaluate(()=>theirs.length===1&&mine.length===0&&order.length===5));
  await phaseIs('read');await tap(false);
  assert(await p.evaluate(()=>mine.length===1&&order.length===4));
  await p.waitForFunction(()=>phase==='show'&&duration-remaining>210);
  assert(await p.evaluate(()=>play.player&&play.index===mine[0]));
  await shot('miss');
  await phaseIs('read');await tap(true);
  assert(await p.evaluate(()=>mine.length===0&&theirs.length===2&&order.length===4));
  await phaseIs('read');await p.evaluate(()=>{remaining=20;choose(target)});
  assert.match(await p.locator('#note').textContent(),/同時/);
  await p.evaluate(()=>{Math.random=()=>0});
  await phaseIs('read');
  assert(await p.evaluate(()=>play.index===order[1]));
  await phaseIs('show');
  assert.match(await p.locator('#note').textContent(),/お気に入り/);
  assert(await p.evaluate(()=>play.index===theirs.at(-1)&&!play.player));
  await phaseIs('read');await tap(false);
  await phaseIs('ready');
  assert(await p.evaluate(()=>duration===1200&&order.length===1&&!buttons[target].disabled&&!reading&&!$('table').classList.contains('duel')));
  await shot('wait');
  await phaseIs('read');
  assert(await p.evaluate(()=>duration>=550&&duration<=1050&&$('table').classList.contains('duel')));
  await shot('duel');await tap(false);
  await phaseIs('result');assert(await p.isDisabled('#go'));await shot('result');
  assert(await choices.first().isVisible()&&await choices.first().isDisabled()&&await sizes.last().isDisabled());
  assert(await p.evaluate(()=>mine.length===2&&theirs.length===4&&new Set([...mine,...theirs]).size===6));
  await choices.first().tap();
  await p.locator('#go:enabled').tap();await phaseIs('ready');
  assert(await p.evaluate(()=>speed===0&&mine.length===0&&theirs.length===0&&order.length===6&&localStorage.getItem('sikumilab.cat-days.run.1')==='untouched'));
  await p.evaluate(()=>{
   Math.random=()=>.75;arrange([0,1,2,3,4,5]);mine=[1,2];theirs=[3,4,5];order=[0];ready(false);pause(true);choose(0)
  });
  assert(await p.evaluate(()=>duration===2400&&phase==='ready'&&buttons[0].disabled));
  await p.locator('#pause').tap();
  const card=await p.locator('.card:enabled').boundingBox();
  await p.mouse.move(card.x+card.width/2,card.y+card.height/2);
  await p.mouse.down();
  assert(await p.evaluate(()=>phase==='show'&&$('verse').textContent.includes('お手つき')&&mine.length===2&&theirs.length===4&&theirs.at(-1)===0&&order.length===0));
  await p.mouse.up();await shot('early');
  await phaseIs('result');
  assert(await p.evaluate(()=>mine.length+theirs.length===6));
  console.log('難易度３段階・反応時間の抽選・３秒のカウントダウン・最後の１枚の合図と押し始めのお手つき OK');
  await sizes.last().tap();
  await p.locator('#sound').tap();
  await p.evaluate(()=>{notes.length=0});
  await p.locator('#go').tap();
  const nineTop=await boardTop();
  assert(await p.evaluate(()=>count===9&&duration===5000&&new Set(order).size===9&&order.every(i=>buttons[i].isConnected)&&$('cards').childElementCount===9));
  await p.locator('#pause').tap();
  const frozen=await p.evaluate(()=>remaining);
  await p.waitForTimeout(150);
  assert.equal(await p.evaluate(()=>remaining),frozen);
  await p.locator('#pause').tap();
  await p.waitForFunction(()=>phase==='read',null,{timeout:7500});
  assert(Math.abs(await boardTop()-nineTop)<1);
  assert.deepEqual(await p.evaluate(()=>notes),[[523,'5'],[523,'4'],[523,'3'],[523,'2'],[523,'1'],[1046,null]]);
  await p.locator('#sound').tap();
  assert(await p.evaluate(()=>{
   window.requestAnimationFrame=()=>{};
   const advance=()=>{remaining=1;loop(last+20)};
   const all=new Set(order);
   for(let n=0;n<9;n++){
    if(phase!=='read'||buttons[target].disabled)return false;
    if(n%2)advance();else choose(target);
    advance();
    if(n<8)advance()
   }
   if(phase!=='result'||mine.length!==5||theirs.length!==4||new Set([...mine,...theirs]).size!==9||[...mine,...theirs].some(i=>!all.has(i)))return false;
   notes.length=0;start();advance();return phase==='read'&&notes.length===0
  }));
  console.log('全24種類の抽選・９枚の前足と決着・６枚と９枚のカウント音と表示・消音 OK');
  await checkSpeech(p);
  assert.deepEqual(errors,[]);
  console.log(p.url(),'初期音ON・消音・６位置の前足・黒目の大きさと視線・引き寄せ・空振り・６枚・正解・２通りのお手つき・同時取り・お気に入り・決着・再戦・保存分離 OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
