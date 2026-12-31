// Run with a local test-site folder, or without arguments for the published prototype.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
// Exercise the speech lifecycle even on Chromium builds with no installed Japanese voice.
async function checkSpeech(p){
 // Exercise the fallback in isolation even when the previous hand is cached.
 await p.evaluate(()=>{recordings.clear();prepareReadings=()=>prepareSpeech()});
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
  check(spoken.length===1&&spoken[0].text==='あ'&&spoken[0].volume===0&&cancelled===0&&spoken[0].voice.localService,'最初のタップで日本語音声を準備');
  spoken[0].onend();check(!warming,'音声の準備完了');
  spoken.length=cancelled=0;
  const showCard=i=>{
   mine=[];theirs=[];order=[i];arrange([i]);ready();read();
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
 assert.equal(lines.length,48);
 const guide=fs.readFileSync(path.join(__dirname,'../docs/minigames.md'),'utf8');
 const rows=guide.split('### 試遊版の読み札（48種類）')[1].split('## 本編との行き来')[0]
  .split('\n').filter(line=>/^\| [ぁ-ん] \|/.test(line)).map(line=>line.split(' | ').map(x=>x.replace(/^\| | \|$/g,'')));
 assert.equal(rows.length,48);
 const actual=await p.evaluate(()=>deck.map(([k,a,b,label])=>[k,a+'　'+b,label]));
 assert.deepEqual(actual,rows.map(([k,text,,label])=>[k,text,label]));
 assert.deepEqual(lines,rows.map(([,,spoken])=>spoken));
 assert(lines.every((line,i)=>rows[i][0]==='に'
  ? line==='にくきゅうで、げぼくの鼻に、ふたをする。'
  : /^[ぁ-んー]+(、[ぁ-んー]+)+[。？]$/.test(line)));
 assert(lines.includes('まどのとり、ねこわかかかか、あれ、どこだ？'));
 assert.deepEqual(rows.find(([k])=>k==='さ'),['さ','さっきの掃除　見ているそばから　砂の道','さっきのそうじ、みているそばから、すなのみち。','猫砂']);
 console.log('全48枚の画面表示・音声原稿・絵札の目印と資料の一致 OK');
 console.log('模擬音声で48枚の文字・音声原稿・読み終わり・中断・消音・非対応時の進行 OK')
}
// Hold both network mixes and the device clock on a fresh visit. Inspect
// real decoded samples, not just whether start() was called on a source.
async function checkFirstTap(browser,html){
 const p=await browser.newPage({isMobile:true,hasTouch:true});
 try{
  await p.route('http://localhost/**',r=>r.request().url().endsWith('.html')?
   r.fulfill({path:html}):r.abort());
  await p.goto('http://localhost/first.html');
  await p.locator('#go:enabled').waitFor();
  await p.evaluate(async()=>{
   audio=new AudioContext();
   await audio.suspend();
   Object.defineProperty(navigator,'audioSession',{value:{type:'auto'}});
   window.release=audio.resume.bind(audio);
   audio.resume=async()=>{};
   window.calls=[];
   Object.defineProperty(window,'speechSynthesis',{value:{
    getVoices:()=>[{lang:'ja-JP',localService:true}],
    speak(u){
     calls.push([u.volume,u.text,phase,$('verse').innerText]);
     u.onstart?.();setTimeout(()=>u.onend?.(),u.volume===0?1100:50)
    },cancel(){}
   }});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text;this.volume=1}}});
   window.pings=[];
   const start=OscillatorNode.prototype.start;
   OscillatorNode.prototype.start=function(...args){
    if(this.frequency.value===1046)window.signalAt=args[0];
    pings.push([this.frequency.value,audio.state]);return start.apply(this,args)
   }
  });
  await p.locator('#go').tap();
  await p.waitForTimeout(850);
  assert(await p.evaluate(()=>phase==='prepare'&&navigator.audioSession.type==='playback'&&!$('count')&&!pings.length&&calls.length===1&&calls[0][0]===0));
  assert(await p.evaluate(()=>!music));
  await p.evaluate(()=>release());
  await p.waitForFunction(()=>phase==='read',null,{timeout:7500});
  await p.evaluate(()=>{
   if(!music||music.begin!==signalAt)throw Error('通信なしでも合図と曲を同時に開始');
   window.meter=audio.createAnalyser();
   music.parts[0].gain.connect(meter)
  });
  await p.waitForFunction(()=>{
   const data=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(data);
   return data.some(v=>Math.abs(v)>.005)
  },null,{timeout:1500});
  assert(await p.evaluate(()=>calls.length===2&&calls[1][1]===deck[target][4]&&
    calls[1][2]==='read'&&calls[1][3].includes(deck[target][1])));
  assert.deepEqual(await p.evaluate(()=>pings),[523,523,523,523,523,1046].map(h=>[h,'running']));
  await p.locator('#sound').tap();
  assert(await p.evaluate(()=>!audio&&!music&&navigator.audioSession.type==='auto'));
  console.log('初回の音声出力遅延・通信なしの冒頭の波形・全カウント音・日本語の準備と１枚目の発声指示 OK')
 }finally{await p.close()}
}
// Finish the last card on either side with actual decoded game audio.
async function checkResults(p){
 await p.reload();
 await p.locator('#go:enabled').waitFor();
 for(const id of ['win','lose']){
  const original=fs.readFileSync(path.join(__dirname,'../prototype/src/music',id+'.mp3'));
  assert(Buffer.from(await p.evaluate(k=>resultClips[k],id),'base64').equals(original))
 }
 await p.evaluate(()=>{
  Object.defineProperty(window,'speechSynthesis',{value:undefined});
  window.cues=[];
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(at,...args){
   if(this.buffer?.duration>1&&!this.loop&&phase==='result'){
    cues.push({node:this,at,delay:at-audio.currentTime,ended:false});
    const cue=cues.at(-1);
    this.addEventListener('ended',()=>{cue.ended=true})
   }
   return start.call(this,at,...args)
  };
  window.lastCard=player=>{
   mine=[0,1,2,3];theirs=[4,5,6,7];order=[8];usedFavorite=true;
   arrange([...mine,...theirs,8]);ready();
   if(music||reading||$('note').textContent||$('verse').textContent)throw Error('最後の１枚の待機');
   pause(true);pause(false);
   if(music||reading)throw Error('再開時の予告音');
   read();
   if((on&&(!music||!reading?.source))||!$('table').classList.contains('duel'))throw Error('合図と読み上げ');
   if(player)choose(8);else settle('cat');
   remaining=1;loop(last+16)
  }
 });
 for(const [i,id] of ['win','lose'].entries()){
  await p.locator('#go:enabled').tap();
  await p.evaluate(()=>{countdown();read()});
  await p.waitForFunction(()=>music?.parts.length===2);
  assert(await p.evaluate(()=>loadRecording(audio,8).then(Boolean)));
  await p.evaluate(win=>lastCard(win),i===0);
  assert(await p.evaluate(n=>phase==='show'&&!!reading?.source&&cues.length===n,i));
  await p.waitForFunction(()=>!reading,null,{timeout:6000});
  await p.waitForFunction(n=>cues.length===n,i+1,{timeout:2000});
  assert(await p.evaluate(async id=>{
   const cue=cues.at(-1);
   return phase==='result'&&!music&&$('go').disabled&&duration===1000&&
    $('verse').textContent.startsWith(id==='win'?'下僕の勝ち！':'もなかの勝ち！')&&
    cue.node.buffer===await mixes.get(id)&&!cue.node.loop&&cue.delay>=.12&&
    Math.abs(resultCue.gain.gain.value-.46)<.001
  },id));
  await p.waitForSelector('#go:enabled');
  assert(await p.evaluate(win=>ending.proud===!win&&$('table').dataset.result===(win?'cross':'proud')&&
   ending.ms>=950&&[...$('cards').children].every(b=>b.style.transform&&b.disabled)&&
   mine.length===(win?5:4)&&theirs.length===(win?4:5),i===0));
  assert(await p.evaluate(n=>cues.length===n&&!cues.at(-1).ended,i+1));
  if(i===1){
   // The bell stays visible, but the space below it must show the cards through the cat layer.
   assert(await p.evaluate(()=>ctx.getImageData(90,82,1,1).data[3]===255&&
    ctx.getImageData(84,89,12,6).data.every((value,k)=>k%4!==3||value===0)));
   await p.waitForFunction(()=>cues.at(-1).ended&&!resultCue,null,{timeout:4500})
  }
 }
 assert(await p.evaluate(()=>cues.length===2&&cues[0].ended&&cues[1].ended));
 await p.locator('#go').tap();
 await p.evaluate(()=>{lastCard(true)});
 await p.waitForFunction(()=>cues.length===3);
 await p.locator('#sound').tap();
 await p.waitForFunction(()=>!resultCue&&!audio);
 await p.evaluate(()=>{start();lastCard(false)});
 assert(await p.evaluate(()=>cues.length===3&&!resultCue));
 console.log('本編と両音源が一致・下僕と猫の勝利で各１回・１秒後に再戦可・再戦と消音で停止 OK')
}
// Real voice clips must work with no device speech engine, including on retry.
async function checkRecordings(p,local){
 const ids=await p.evaluate(()=>deck.map(d=>d[0]));
 if(local){
  const listen=path.resolve(local,'neko-karuta/listen');
  const cards=JSON.parse(fs.readFileSync(path.join(listen,'index.html'),'utf8').match(/^const cards=(.*);$/m)[1]);
  for(const k of ids){
   const index=cards.findIndex(d=>d[0]===k);
   const sample=fs.readFileSync(path.join(listen,'voice90',index+'.mp3'));
   for(const page of ['neko-karuta','cat-days']){
    const name='karuta-'+k.codePointAt(0).toString(16)+'.mp3';
    assert(sample.equals(fs.readFileSync(path.join(local,page,'music',name))),page+' '+k)
   }
  }
 }
 await p.evaluate(async()=>{
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:undefined});
  if(!on)$('sound').click();
  await Promise.all(deck.map((_,i)=>loadRecording(audio,i)));
  for(let i=0;i<deck.length;i++){
   order=[i];arrange([i]);ready();read();
   const clip=recordings.get(i);
   if(!clip||reading?.source?.buffer!==clip||reading.source.playbackRate.value!==1||
     clip.numberOfChannels!==1||clip.duration<2.5||clip.duration>(deck[i][0]==='や'?9.6:4.8)||
     !clip.getChannelData(0).some(v=>Math.abs(v)>.05))throw Error('音声 '+deck[i][0]);
   stopReading()
  }
  read();choose(target);remaining=1;loop(last+20);
  if(phase!=='show'||!reading?.source)throw Error('読み終わりを待つ');
 });
 await p.waitForFunction(()=>!reading,null,{polling:100,timeout:9000});
 await p.evaluate(()=>{
  remaining=1;loop(last+20);if(phase!=='result')throw Error('決着');
  start();countdown();read();const old=reading.source;
  pause(true);if(reading)throw Error('中断');
  pause(false);if(!reading?.source||reading.source===old)throw Error('再開');
  $('sound').click();if(reading)throw Error('消音')
 });
 console.log('端末音声なしで90％版48枚・再生速度・読み終わり・中断と再開・消音 OK')
}
// Exercise the real decoded tracks with a controlled Japanese utterance.
async function checkMusic(p){
 await p.evaluate(()=>{recordings.clear();prepareReadings=()=>prepareSpeech()});
 await p.evaluate(()=>{
  window.requestAnimationFrame=()=>{};
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
   getVoices:()=>[],speak(u){u.onstart()},cancel(){}
  }});
  Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class{}});
  if(!on)$('sound').click();
  start();countdown();read();reading.utterance.onend()
 });
 await p.waitForFunction(()=>music?.parts.length===2&&audio.currentTime>music.begin+.2,null,{timeout:12000});
 assert(await p.evaluate(()=>music.parts.every(({source})=>source.loop&&
  Math.abs(source.loopEnd-source.loopStart-57.6)<.00001&&Math.abs(source.buffer.duration-58)<.05)));
 const levels=()=>p.evaluate(()=>music.parts.map(part=>Math.round(part.gain.gain.value*1000)));
 assert.deepEqual(await levels(),[236,0]);
 await p.evaluate(()=>{window.firstMusic=music;read()});
 await p.waitForFunction(()=>music.parts[1].gain.gain.value>.23551);
 assert.deepEqual(await levels(),[0,236]);
 await p.evaluate(()=>reading.utterance.onend());
 await p.waitForFunction(()=>music.parts[0].gain.gain.value>.23551);
 assert.deepEqual(await levels(),[236,0]);
 assert(await p.evaluate(()=>music===firstMusic));
 await p.locator('#pause').tap();
 const pos=await p.evaluate(()=>!music&&musicPosition);
 assert(pos>0);
 await p.locator('#pause').tap();
 await p.waitForFunction(()=>music?.parts.length===2);
 assert(await p.evaluate(pos=>music!==firstMusic&&musicPosition===pos,pos));
 await p.locator('#sound').tap();
 assert(await p.evaluate(()=>!music&&!audio&&!reading));
 await p.locator('#sound').tap();
 await p.waitForFunction(()=>music?.parts.length===2);
 assert(await p.evaluate(()=>{finish();return !music&&!musicPosition}));
 await p.evaluate(()=>{start();countdown();read()});
 await p.waitForFunction(()=>music?.parts.length===2&&musicPosition===0);
 await p.evaluate(()=>{finish();$('sound').click()});
 console.log('第５稿の２音源と音量（−6 dB）、57.6秒ループ、読み上げ時の切替と復帰、休憩・消音・決着・再戦 OK')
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
   if(/^\/neko-karuta\/music\/(?:otetsuki(?:-reading)?|karuta-[0-9a-f]{4})\.mp3$/.test(file))
    return r.fulfill({path:path.join(local,file)});
   return ['/','/neko-karuta/'].includes(file)?r.fulfill({path:path.join(local,file,'index.html')}):r.abort();
  });
  await p.goto(base);
  const entry=p.locator('a[href*="neko-karuta/?"]');
  assert.equal(await entry.evaluate(a=>a.href),base+'neko-karuta/?v=0.11.0');
  await p.evaluate(()=>localStorage.setItem('sikumilab.cat-days.run.1','untouched'));
  await entry.tap();await p.locator('#go:enabled').waitFor();
  assert(!await p.locator('#voices').isVisible());
  await p.locator('#help').tap();
  assert.match(await p.locator('#rules').innerText(),/猫の特権[\s\S]+１試合に１回[\s\S]+同時取り[\s\S]+下僕のお手つき/);
  await p.locator('#rules button').tap();
  assert.equal(await p.locator('.card').count(),9);
  assert.equal(await p.locator('#sizes').count(),0);
  assert(await p.evaluate(()=>deck.length===48&&new Set(deck.map(d=>d[0])).size===48&&
   new Set(buttons.map(b=>b.querySelector('canvas').toDataURL())).size===48&&deck.every(d=>d[4].startsWith(d[0]))));
  const phaseIs=x=>p.waitForFunction(x=>phase===x,x,{timeout:5000});
  for(const [width,height] of [[390,844],[320,568],[740,360],[568,320],[414,700],[430,932],[375,740]]){
   await p.setViewportSize({width,height});await shot('start'+width);
   const dims=await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
   assert(dims[0]<=width+1&&dims[1]<=height+1,JSON.stringify({width,height,dims}));
  }
  assert.equal(await p.locator('#sound').getAttribute('aria-pressed'),'true');
  // The same nine positions can hold any card after shuffling. Check the
  // actual paw canvas at contact and after the cat has pulled back.
  const reach=await p.evaluate(()=>{
   const seen=[];
   // Count visible green pixels in the current cat design. Check
   // that the side poses are mirror images of each other.
   const iris=()=>{
    const data=ctx.getImageData(0,0,180,paws.height).data;
    const points=[];
    for(let i=0;i<data.length;i+=4){
     const rgb=(data[i]<<16)|(data[i+1]<<8)|data[i+2];
     if(rgb===0xbcdc54)points.push(i/4)
    }
    return points
   };
   let leftEyePixels;
   const saved={phase,play,duration,remaining};
   phase='show';duration=1150;
   for(const [index,b] of Array.from($('cards').children).entries()){
    play={index:buttons.indexOf(b),player:false,delay:0,returnMs:0,start:1};
    remaining=duration-115;drawPaws();
    const scale=180/paws.clientWidth;
    const x=Math.round((b.offsetLeft-paws.offsetLeft+b.offsetWidth*.60)*scale);
    const y=Math.round((b.offsetTop+b.offsetHeight*.42)*scale);
    const white=ctx.getImageData(x,y,1,1).data[0]===255;
    const eyes=iris();
    if(index===6)leftEyePixels=eyes;
    const mirrored=index!==8||eyes.every(p=>leftEyePixels.includes(p+179-2*(p%180)));
    remaining=duration-900;drawPaws();
    seen.push(white&&(index<6||eyes.length===[32,54,32][index-6])&&mirrored&&iris().length===0);
    b.classList.remove('claimed')
   }
   ({phase,play,duration,remaining}=saved);drawPaws();
   return seen
  });
  assert.deepEqual(reach,Array(9).fill(true));
  await p.evaluate(()=>{
   window.notes=[];window.beats=[];window.bgmStarts=[];
   const startBuffer=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer?.numberOfChannels===2&&this.buffer.duration>1)bgmStarts.push([phase,args[0]]);
    return startBuffer.apply(this,args)
   };
   document.querySelector('#go').addEventListener('click',()=>{window.startAt=performance.now()},{capture:true});
   const startOsc=OscillatorNode.prototype.start;
   OscillatorNode.prototype.start=function(...args){if(this.frequency.value===1046)window.signalAt=args[0];beats.push(performance.now()-startAt);notes.push([this.frequency.value,$('count')?.textContent??null]);return startOsc.apply(this,args)}
  });
  const choices=p.locator('#levels button');
  assert.deepEqual(await choices.allTextContents(),['ゆっくり','ふつう','すばやい']);
  assert.equal(await choices.nth(1).getAttribute('aria-pressed'),'true');
  for(const [index,normal,duel] of [[0,[1800,3200],[550,900]],[2,[800,1900],[200,400]],[1,[1150,2450],[300,550]]]){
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
  await p.evaluate(()=>$('go').addEventListener('click',()=>{window.prepared=phase==='prepare'&&duration===600&&!$('count')&&notes.length===0&&$('levels').hidden&&buttons.every(b=>b.disabled)},{once:true}));
  await p.locator('#go').tap();
  const startTop=await boardTop();
  assert(await p.evaluate(()=>window.prepared));
  for(const digit of ['5','4','3','2','1']){
   await p.waitForFunction(d=>$('count')?.textContent===d,digit,{timeout:2000});
   assert(await p.evaluate(()=>!music&&!bgmStarts.length));
   await shot('count'+digit)
  }
  await p.waitForFunction(()=>audio?.state==='running');
  await phaseIs('read');await shot('read');
  assert(Math.abs(await boardTop()-startTop)<1);
  assert(await p.evaluate(()=>beats[0]>=590&&beats[5]-beats[0]>=4980&&beats[5]-beats[0]<5500));
  assert(await p.evaluate(()=>bgmStarts[0]?.[0]==='read'&&bgmStarts[0][1]===signalAt&&music.begin===signalAt));
  console.log('５〜１はカウント音のみ、最初の読み札の高音とBGMの開始時刻が一致');
  console.log('開始から最初のカウント音まで',await p.evaluate(()=>Math.round(beats[0])),'ms');
  assert.deepEqual(await p.evaluate(()=>notes),[[523,'5'],[523,'4'],[523,'3'],[523,'2'],[523,'1'],[1046,null]]);
  assert(await p.evaluate(()=>new Set(order).size===9&&order.every(i=>buttons[i].isConnected)));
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
  // Keep the following near-simultaneous input outside the rare guard.
  await p.evaluate(()=>{Math.random=()=>.55});
  // Observe the short pull in the same frame, before any browser round trips.
  await p.evaluate(()=>{
   window.pulled=false;
   requestAnimationFrame(function watch(){
    if(phase==='show'&&duration-remaining>240&&play.index===theirs[0]){
     const card=buttons[theirs[0]];
     if(card.classList.contains('moving')&&card.getBoundingClientRect().top<card.offsetTop+$('table').getBoundingClientRect().top-12){
      window.pulled=true;return
     }
    }
    if(phase==='read'||phase==='show')requestAnimationFrame(watch)
   })
  });
  await tap(true);
  assert(await p.evaluate(()=>!play.gift&&$('gift').hidden&&!$('score').dataset.giving));
  assert(await p.evaluate(()=>$('note').dataset.rule==='お手つき'&&$('note').textContent.includes('持ち札が０枚')&&
   $('note').textContent.includes('正解「'+deck[target][0]+'」')&&buttons[target].dataset.mark==='正解'&&
   buttons[order[0]].dataset.mark==='押した札'));
  await p.waitForFunction(()=>phase==='show'&&duration-remaining>240);
  await shot('wrong');
  await p.waitForFunction(()=>window.pulled,null,{timeout:2500});
  await shot('pull');
  assert(await p.evaluate(()=>theirs.length===1&&mine.length===0&&order.length===8));
  await phaseIs('read');await tap(false);
  assert(await p.evaluate(()=>mine.length===1&&order.length===7));
  await p.waitForFunction(()=>phase==='show'&&duration-remaining>210);
  assert(await p.evaluate(()=>play.player&&play.index===mine[0]));
  await shot('miss');
  await phaseIs('read');await tap(true);
  assert(await p.evaluate(()=>mine.length===0&&theirs.length===2&&order.length===7));
  assert(await p.evaluate(()=>buttons[theirs.at(-1)].dataset.mark==='献上'&&order.at(-1)===target&&
   $('note').textContent.includes('持ち札「'+deck[theirs.at(-1)][0]+'」を献上')&&buttons[target].dataset.mark==='正解'));
  await p.waitForFunction(()=>$('score').dataset.giving==='leaving');
  assert(await p.evaluate(()=>play.gift&&!$('gift').hidden&&$('me').textContent==='0'&&$('cat').textContent==='1'&&
   $('gift').querySelector('i').textContent===deck[theirs.at(-1)][0]&&
   $('gift').querySelector('canvas').toDataURL()===buttons[theirs.at(-1)].querySelector('canvas').toDataURL()));
  const from=await p.locator('#gift').boundingBox();
  await p.waitForFunction(()=>$('score').dataset.giving==='giving');
  const to=await p.locator('#gift').boundingBox();
  assert(to.x>from.x);
  await shot('giving');
  await p.waitForFunction(()=>$('score').dataset.giving==='received');
  assert(await p.evaluate(()=>$('gift').hidden&&$('me').textContent==='0'&&$('cat').textContent==='2'));
  await shot('received');
  await phaseIs('read');await p.evaluate(()=>{last=performance.now();remaining=20;choose(target)});
  assert(await p.evaluate(()=>!$('score').dataset.giving&&$('gift').hidden));
  assert.match(await p.locator('#note').textContent(),/同時/);
  assert(await p.evaluate(()=>$('note').dataset.rule==='猫の特権'&&buttons[target].dataset.mark==='同時取り'&&theirs.at(-1)===target));
  await p.evaluate(()=>{Math.random=()=>0});
  await phaseIs('read');
  const noMarks=()=>p.evaluate(()=>!$('note').dataset.rule&&!$('cards').querySelector('[data-mark]'));
  assert(await noMarks());
  assert(await p.evaluate(()=>play.index===order[1]));
  await phaseIs('show');
  assert.match(await p.locator('#note').textContent(),/お気に入り/);
  assert(await p.evaluate(()=>play.index===theirs.at(-1)&&!play.player));
  assert(await p.evaluate(()=>usedFavorite&&duration===2500&&order.at(-1)===target&&!order.includes(play.index)&&
   $('note').dataset.rule==='猫の特権'&&$('note').textContent.includes('お気に入り「'+deck[play.index][0]+'」')&&
   $('note').textContent.includes('正解「'+deck[target][0]+'」')));
  await p.waitForFunction(()=>phase==='show'&&duration-remaining>950);
  for(const label of ['お気に入り','正解']){
   const mark=p.locator('.card[data-mark="'+label+'"] em');
   assert(await mark.isVisible());assert.equal(await mark.innerText(),label)
  }
  await shot('favorite');
  for(let i=0;i<4;i++){
   await phaseIs('read');assert(await noMarks());
   assert(await p.evaluate(()=>play.index===target));await tap(false)
  }
  await phaseIs('ready');
  assert(await p.evaluate(()=>duration===1000&&order.length===1&&!buttons[target].disabled&&!reading&&!$('table').classList.contains('duel')));
  assert(await p.evaluate(()=>!on&&!$('verse').textContent&&!$('note').textContent&&!$('note').dataset.rule&&!$('count')));
  const waitingTop=await boardTop();
  await shot('wait');
  await phaseIs('read');
  assert(await p.evaluate(waitingTop=>duration>=300&&duration<=550&&$('table').classList.contains('duel')&&
   $('verse').innerText.includes(deck[target][1])&&getComputedStyle(buttons[target]).outlineColor==='rgb(255, 218, 116)'&&
   Math.abs($('table').getBoundingClientRect().top-waitingTop)<1,waitingTop));
  await shot('duel');await p.evaluate(()=>buttons[target].dispatchEvent(new PointerEvent('pointerdown',{isPrimary:true,button:0})));
  await phaseIs('result');assert(await p.isDisabled('#go'));await shot('result');
  assert(await choices.first().isVisible()&&await choices.first().isDisabled());
  assert(await p.evaluate(()=>mine.length===5&&theirs.length===4&&new Set([...mine,...theirs]).size===9));
  await choices.first().tap();
  await p.locator('#go:enabled').tap();await phaseIs('prepare');
  assert(await p.evaluate(()=>speed===0&&mine.length===0&&theirs.length===0&&order.length===9&&localStorage.getItem('sikumilab.cat-days.run.1')==='untouched'));
  await p.evaluate(()=>{
   Math.random=()=>.75;arrange([0,1,2,3,4,5,6,7,8]);mine=[1,2,6];theirs=[3,4,5,7,8];order=[0];ready();pause(true);choose(0)
  });
  assert(await p.evaluate(()=>duration===3250&&phase==='ready'&&buttons[0].disabled));
  await p.locator('#pause').tap();
  const card=await p.locator('.card:enabled').boundingBox();
  await p.mouse.move(card.x+card.width/2,card.y+card.height/2);
  await p.mouse.down();
  assert(await p.evaluate(()=>phase==='show'&&$('verse').textContent.includes('お手つき')&&mine.length===3&&theirs.length===6&&theirs.at(-1)===0&&order.length===0));
  assert.match(await p.locator('#note').textContent(),/お手つき.*フライング.*もなかが獲得/);
  await p.mouse.up();await shot('early');
  await phaseIs('result');
  assert(await p.evaluate(()=>mine.length+theirs.length===9));
  console.log('難易度３段階・反応時間の抽選・５秒のカウントダウン・最後の１枚の合図と押し始めのお手つき OK');
  await p.waitForSelector('#go:enabled');
  await p.locator('#sound').tap();
  await p.evaluate(()=>{notes.length=0;bgmStarts.length=0});
  await p.locator('#go').tap();
  const nineTop=await boardTop();
  assert(await p.evaluate(()=>phase==='prepare'&&duration===600&&!$('count')&&new Set(order).size===9&&order.every(i=>buttons[i].isConnected)&&$('cards').childElementCount===9));
  assert(await p.evaluate(()=>!ending&&!$('table').dataset.result&&buttons.every(b=>!b.style.transform&&!b.style.zIndex)));
  await p.locator('#pause').tap();
  const frozen=await p.evaluate(()=>remaining);
  await p.waitForTimeout(150);
  assert.equal(await p.evaluate(()=>remaining),frozen);
  assert(await p.evaluate(()=>phase==='prepare'&&notes.length===0&&!music&&!bgmStarts.length));
  await p.locator('#pause').tap();
  await p.waitForFunction(()=>phase==='read',null,{timeout:7500});
  assert(Math.abs(await boardTop()-nineTop)<1);
  assert(await p.evaluate(()=>bgmStarts[0]?.[0]==='read'&&bgmStarts[0][1]===signalAt));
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
   notes.length=0;start();advance();
   if(phase!=='ready'||$('count').textContent!=='5'||duration!==5000)return false;
   advance();return phase==='read'&&notes.length===0
  }));
  console.log('全48種類の抽選・９枚の前足と決着・待機・カウント音と表示・消音 OK');
  assert(await p.evaluate(()=>{
   const random=Math.random;
   try{
    for(const i of [0,1,2,3,4,5,6,7,8]){
     arrange([0,1,2,3,4,5,6,7,8]);mine=[];theirs=[];order=[i,(i+1)%9,(i+2)%9];
     usedFavorite=true;guardUsed=false;Math.random=()=>.079;
     ready();read();if(!play.guard)return false;
     if(!i){choose(i);if(!play.player||mine[0]!==i)return false}
     else{
      remaining=guardMs;loop(last+10);
      if(!play.held||buttons[i].dataset.mark!=='確保')return false;
      pause(true);choose(i);if(theirs.length)return false;
      pause(false);
      if(i===1){remaining=1;loop(last+20);if(play.swat)return false}
      else{
       choose(i);choose(i);
       if(!play.swat||!$('note').textContent.includes('猫パンチ'))return false;
       for(const t of [65,155,280,480,770]){remaining=duration-t;drawPaws()}
      }
      if(theirs.length!==1||theirs[0]!==i||order.includes(i))return false
     }
     ready();read();if(play.guard)return false
    }
    return true
   }finally{Math.random=random}
  }));
  console.log('前足で確保・猫パンチ・先取り・見送り・一時停止・１試合１回 OK');
  await checkRecordings(p,local);
  await checkMusic(p);
  await checkSpeech(p);
  await checkResults(p);
  await p.goto(p.url()+'&voice=1');
  await p.locator('#voices[open]').waitFor();
  await shot('samples');
  assert(await p.evaluate(()=>{
   const spoken=[];
   let cancelled=0;
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}});
   speechSynthesis.speak=u=>spoken.push(u);
   speechSynthesis.cancel=()=>cancelled++;
   speechSynthesis.getVoices=()=>[{lang:'ja-JP',localService:true}];
   const samples=[...$('samples').children];
   samples.forEach(b=>b.click());
   const [current,prior,...others]=spoken;
   return phase==='idle'&&cancelled===48&&spoken.length===49&&
    current.text==='にくきゅうで、げぼくの鼻に、ふたをする。'&&
    prior.text==='にくきゅうで、げぼくのはなに、ふたをする。'&&
    spoken.every(u=>u.lang==='ja-JP'&&u.rate===.9)&&
    deck.every(d=>[current,...others].some(u=>u.text===d[4]))
  }));
  await p.locator('#voices form button').tap();
  assert(!await p.locator('#voices').isVisible());
  console.log('全48枚の試聴と「に」の新旧比較・通常起動との分離 OK');
  if(local)await checkFirstTap(b,path.join(local,'neko-karuta/index.html'));
  assert.deepEqual(errors,[]);
  console.log(p.url(),'初期音ON・消音・９位置の前足・黒目の大きさと視線・引き寄せ・空振り・９枚・正解・２通りのお手つき・同時取り・お気に入り・決着・再戦・保存分離 OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
