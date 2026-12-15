// Run against the generated HTML, including its actual UI event handlers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||__dirname+'/dist/index.html','utf8');
assert(!html.includes('@VER@'));
const src=html.split('<script>')[1].split('</script>')[0];
const nodes={},mem=new Map(),ctx=new Proxy({},{get:(o,k)=>k==='measureText'?()=>({width:42}):()=>{}});
function make(){return {open:false,showModal(){this.open=true},close(){this.open=false},getContext:()=>ctx,toDataURL:()=>'',setAttribute(){},setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0,width:360,height:360}}}}
const hooks={};const window={addEventListener(k,v){hooks[k]=v}};
const document={...window,createElement:make,getElementById:k=>nodes[k]??=make()};
class Image{decode(){return Promise.resolve()}}
const localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};
const env=vm.createContext({document,window,localStorage,Image,location:{protocol:'file:'},navigator:{},assert,performance,console,requestAnimationFrame(){}});
vm.runInContext(src,env);
setImmediate(()=>vm.runInContext('('+function check(){
 assert.equal(menu,'title');assert.match(popup.innerHTML,/あなたは、この子の下僕/);
 $('catname').value='もなか';activate('purpose');assert.match(popup.innerHTML,/食事中の接し方だけ/);
 activate('guideBack');assert.equal(menu,'title');activate('begin');
 let now=10;function run(n){for(let i=0;i<n;i++){now+=50;loop(now)}}
 run(20);assert(s.intro);assert.match($('panel').innerHTML,/床をタップ/);
 assert(!document.getElementById('panel').innerHTML.includes('ごはん'));
 activate('help');activate('purpose');activate('guideBack');assert.equal(menu,'help');activate('back');
 stage.onpointerdown({clientX:165,clientY:242,pointerId:1,preventDefault(){}});
 stage.onpointerup({pointerId:1});run(26);assert(!s.intro);assert.equal(s.p.x,165);
 assert(s.cat.y>158&&s.cat.y<221);assert.equal(s.meal,'empty');run(45);assert.equal(s.cat.y,158);
 assert.match($('panel').innerHTML,/ごはん/);assert.equal(s.log.length,0);
 activate('food');run(35);assert.equal(s.scene,'food');activate('serve');run(20);
 activate('desk');run(110);assert.equal(s.meal,'call');pause();let val=s.wait;run(150);
 assert.equal(s.wait,val);activate('continue');activate('food');run(320);
 assert.equal(s.outcome,'called');assert.equal(s.meal,'done');activate('day');activate('next');run(62);
 assert(s.visiting);activate('reflect');assert.equal(menu,'reflect');
 assert(!popup.innerHTML.includes('迎えに来た'));activate('book');
 assert.match(popup.innerHTML,/迎えに来た/);activate('back');
 activate('replay');assert(s.intro);let oldHome=localStorage.getItem(key);
 activate('skip');run(60);assert(!s.intro);assert.equal(localStorage.getItem(key),oldHome);
 activate('exit');assert.equal(s.day,2);assert.equal(s.prior,'called');
 activate('lab');activate('sleepy');let data=localStorage.getItem(key);assert.equal(JSON.parse(data).prior,'called');
 stage.onpointerdown({clientX:115,clientY:305,pointerId:1,preventDefault(){}});
 run(24);assert.equal(s.toy.result,'pass');assert.equal(localStorage.getItem(key),data);
 activate('exit');assert.equal(s.day,2);assert.equal(s.prior,'called');
 preview('{}');assert.equal(menu,'error');assert.equal(localStorage.getItem(key),data);
 preview(data);assert.equal(menu,'restore');replace();assert.equal(localStorage.getItem(backup),data);
 assert.equal(s.day,2);assert(!problem);
 let legacy=JSON.parse(data);delete legacy.greeting;delete legacy.intro;assert(valid(legacy));
 preview(JSON.stringify(legacy));replace();assert.equal(s.day,2);assert.equal(s.prior,'called');
 activate('replay');activate('skip');activate('day');activate('next');run(10);
 assert.equal(s.prior,'');activate('reflect');assert.match(popup.innerHTML,/食事を見送った/);activate('exit');
 assert.equal(s.prior,'called');console.log('HTML: UI, resume, two days, scratch, import OK');
}.toString()+')()',env));
