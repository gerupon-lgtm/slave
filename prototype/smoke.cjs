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
 assert.equal(menu,'title');$('catname').value='もなか';activate('begin');
 let now=10;function run(n){for(let i=0;i<n;i++){now+=50;loop(now)}}
 activate('food');run(35);assert.equal(s.scene,'food');activate('serve');run(20);
 activate('desk');run(110);assert.equal(s.meal,'call');pause();let val=s.wait;run(150);
 assert.equal(s.wait,val);activate('continue');activate('food');run(320);
 assert.equal(s.outcome,'called');assert.equal(s.meal,'done');activate('day');activate('next');run(62);
 assert(s.visiting);activate('lab');activate('sleepy');let data=localStorage.getItem(key);assert.equal(JSON.parse(data).prior,'called');
 stage.onpointerdown({clientX:115,clientY:305,pointerId:1,preventDefault(){}});
 run(24);assert.equal(s.toy.result,'pass');assert.equal(localStorage.getItem(key),data);
 activate('exit');assert.equal(s.day,2);assert.equal(s.prior,'called');
 preview('{}');assert.equal(menu,'error');assert.equal(localStorage.getItem(key),data);
 preview(data);assert.equal(menu,'restore');replace();assert.equal(localStorage.getItem(backup),data);
 assert.equal(s.day,2);assert(!problem);console.log('HTML: UI, resume, two days, scratch, import OK');
}.toString()+')()',env));
