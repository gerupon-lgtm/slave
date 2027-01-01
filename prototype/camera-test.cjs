// Exercise the built UI. MediaRecorder, downloads and share targets are local fakes.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync(process.argv[2]||__dirname+'/dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const nodes={},saved=[],requests=[],listeners={},lines=[],captures=[],audioRouted=[];
const ctx=new Proxy({measureText:()=>({width:40}),fillText:(...xs)=>lines.push(xs)},{get:(o,k)=>o[k]??(()=>{})});
const node=()=>({style:{},dataset:{},value:'',width:360,height:360,open:false,getContext:()=>ctx,showModal(){this.open=true},
 pause(){this.paused=true},removeAttribute(k){delete this[k]},load(){this.reloaded=true},
 close(){this.open=false},setAttribute(){},toDataURL:()=>'data:image/png;base64,AQID',click(){saved.push(this.download)}});
const document={createElement:node,addEventListener:(k,v)=>listeners[k]=v,getElementById:id=>nodes[id]??=node()};
class MockAudio{
 resume(){return Promise.resolve()}
 createGain(){return {context:this,connect(v){if(v?.stream)audioRouted.push('tap')},disconnect(){audioRouted.push('stop')}}}
 createMediaStreamDestination(){return {stream:{getAudioTracks:()=>[{kind:'audio',stop(){}}]}}}
}
const capture=()=>{const tracks=[{kind:'video',stop(){}}];captures.push(tracks);return {getTracks:()=>tracks,addTrack:t=>tracks.push(t)}};
class Recorder{
 static isTypeSupported(m){return m.startsWith('video/webm')}
 start(){this.state='recording'}
 stop(){
  this.state='inactive';this.ondataavailable({data:new Blob(['test'],{type:'video/webm'})});
  queueMicrotask(()=>this.onstop());
 }
}
const env=vm.createContext({console,document,window:document,assert,AudioContext:MockAudio,URL,Blob,File:class extends Blob{constructor(parts,name,opts){super(parts,opts);this.name=name}},
 location:{protocol:'file:'},saved,requests,captures,audioRouted,lines,navigator:{},atob,Image:class{decode(){}},capture,Recorder,
 performance:{now:()=>100},localStorage:{getItem:()=>null},setTimeout(){},clearTimeout(){},requestAnimationFrame(){}});
vm.runInContext(script,env);
setImmediate(()=>vm.runInContext('('+async function(){
 s=fresh();startTrial(s);settings.sound=true;s.name='もなか';activate('camera');
 assert.equal(menu,'photo');assert(!popup.innerHTML.includes('filmStart'));assert.equal($('postcard').height,720);
 $('photoCaption').value='しまった。';$('labelCat').checked=true;$('labelDay').checked=true;paintPhoto();
 assert(lines.at(-1)[0].includes('1日目'));assert(lines.slice(-2).every(v=>v[2]>720));assert.equal($('postcard').height,840);
 assert(!JSON.stringify(s).includes('しまった'));activate('sendShot');assert.match($('photoStatus').textContent,/共有できません/);
 assert(!requests.length&&!saved.length);activate('saveShot');assert.match(saved[0],/\.png$/);
 navigator.canShare=()=>true;navigator.share=q=>{requests.push(q);return Promise.reject({name:'AbortError'})};
 activate('sendShot');await Promise.resolve();assert.match($('photoStatus').textContent,/取り消し/);assert.equal(requests.length,1);
 assert.equal(requests[0].files[0].type,'image/png');activate('back');assert(!still);
 seedPrints(s,99);activate('card');activate('sheet-info');
 activate('shootCard');activate('returnCard');assert.equal(careView,'info');
 for(const page of [4,3,2]){
  assert(popup.innerHTML.includes('data-act="sheet-'+page+'"'));activate('sheet-'+page);
 }
 assert.match(popup.innerHTML,/data-act="shootCard"/);activate('shootCard');activate('returnCard');
 assert.equal(cardPage,2);assert.equal(careView,'archive');assert.equal(menu,'card');activate('back');
 globalThis.MediaRecorder=Recorder;stage.captureStream=capture;$('film').captureStream=capture;
 const before=JSON.stringify(s);activate('camera');activate('filmStart');
 assert(recording);assert(!popup.open);assert.equal(captures.at(-1).length,2);
 assert.equal($('camera').textContent,'■ 停止');assert.equal($('recBar').hidden,false);
 assert.equal($('recTime').textContent,'00:00 / 00:30');assert.match(banner,/録画を開始/);
 clipCountdown(recording.deadline-5100);assert($('recWarn').hidden);
 clipCountdown(recording.deadline-5000);assert.equal($('recWarn').textContent,'あと5秒で自動停止');
 clipCountdown(recording.deadline-1200);assert.equal($('recWarn').textContent,'あと2秒で自動停止');
 activate('camera');await Promise.resolve();assert.equal(menu,'video');assert(!recording);
 assert.equal($('camera').textContent,'撮影');assert($('recBar').hidden);assert.match($('movieStatus').textContent,/録画を停止/);
 assert.equal(audioRouted.join(),'tap,stop');activate('saveClip');assert.match(saved[1],/\.webm$/);
 activate('back');assert(!clipURL);assert($('take').paused&&$('take').reloaded&&!$('take').src);assert.equal(JSON.stringify(s),before);
 activate('camera');activate('filmStart');activate('book');await Promise.resolve();assert.equal(menu,'book');
 assert(movie);activate('back');stage.captureStream=()=>{throw Error()};activate('camera');activate('filmStart');
 assert.equal(menu,'photo');assert.match($('photoStatus').textContent,/録画を開始できません/);activate('back');
 stage.captureStream=capture;
 activate('camera');activate('filmStart');recording.rec.onerror();await Promise.resolve();
 assert.equal(menu,'photo');assert.match($('photoStatus').textContent,/録画できませんでした/);activate('back');
 s=fresh();roomPhase(s.life,'onLap');for(let i=0;i<16;i++)tick(s,.1);
 assert(s.diary.album.length);const old=JSON.stringify(s);
 activate('view-0');playEntry(100);activate('shootFilm');assert(still);activate('album');
 activate('view-0');activate('recordFilm');assert.equal(captures.at(-1).length,1);
 assert.match($('filmRecord').innerHTML,/REC.*停止/);
 for(let t=100;t<=6000;t+=100)playEntry(t);
 await Promise.resolve();assert.equal(menu,'video');assert.equal(JSON.stringify(s),old);
 activate('forget');assert(!movie);assert.equal(requests.length,1);
 console.log('Caption, save, unsupported/cancelled share, movie routing, interruption, recording failure and silent replay OK');
}.toString()+')()',env).catch(e=>{console.error(e);process.exitCode=1}));
