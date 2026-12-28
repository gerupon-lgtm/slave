// New calls are determined by case, familiarity and the saved seed.
// Play all 27 routes, including viewing the document between choices.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const source=file=>fs.readFileSync(__dirname+'/src/'+file+'.js','utf8');
const rng=source('sales/common').match(/let randomState[^]*?\n\}/)[0];
const prepare=new Function('opts','escapeText',rng+'\n'+source('sales/call')+
 '\nreturn {play:makeCall,brief:()=>callScenario(opts.caseId,opts.level,opts.client)}');
const [clients,printing]=new Function(source('sales-data')+'\nreturn [salesCallers,printCalls]')();
assert.equal(clients.length,15);
const create=opts=>prepare(opts,x=>x);
function attempt(opts,path,brief){
 const game=create(opts).play();
 let correct=0;
 if(opts.client)assert.ok(game.request.includes(opts.client));
 for(let i=0;i<3;i++){
  const v=game.view(), [say,note,facts,good,...wrong]=brief.rows[i];
  assert.equal(v.speaker,brief.who);
  assert.equal(v.say,say);
  assert.ok(v.html.includes('資料を見る'));
  const options=h=>Array.from(h.matchAll(/<span>([^<>]+)<\/span><\/button>/g),m=>m[1]);
  const list=options(v.html);
  assert.deepEqual(list.slice().sort(),[good,...wrong].sort());
  assert.equal(new Set(list).size,3);
  game.pick('read');
  const read=game.view();
  assert.equal(read.ready,false);
  assert.ok(read.html.includes(note)&&read.html.includes(facts));
  assert.deepEqual(options(read.html),list);
  const k=path%3;
  if(list[k]===good)correct++;
  path=Math.floor(path/3);
  game.pick(String(k));
  assert.equal(game.commit(),i===2);
 }
 const result=game.result();
 assert.equal(result.score,Math.max(0,correct-1));
 return result.score;
}
for(let caseId=0;caseId<15;caseId++)for(let level=0;level<3;level++){
 const versions=new Set();
 for(const seed of [4,1001,876553,33333333]){
  const opts={seed,level,caseId};
  if(printing.includes(caseId)&&seed===4)opts.client='麦日和';
  const brief=create(opts).brief();
  assert.ok(brief.who.startsWith(opts.client||clients[caseId]));
  versions.add(brief.rows[2].join('/'));
  const scores=[0,0,0];
  for(let path=0;path<27;path++)scores[attempt(opts,path,brief)]++;
  assert.deepEqual(scores,[20,6,1]);
 }
 assert.ok(versions.size>1,'fixed replies '+caseId+' level '+level);
}
// A legacy call has no case ID, even when the old save has a practice level.
const prior=create({seed:1,level:2}).play();
assert.equal(prior.view().speaker,'小麦堂の店長');
console.log('15 call briefs × 3 levels × 4 seeds × 27 reply sequences OK');
