// Local puzzle checks, independent of the generated game and browser.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const source=name=>fs.readFileSync(__dirname+'/src/sales/'+name+'.js','utf8');
const rng=source('common').match(/let randomState[^]*?\n\}/)[0];
const games='call flow route extra meet cost load pitch catalog'.split(' ').map(source).join('\n');
const make=new Function('opts',`
 const orderQty=opts.qty||0,singleQty=opts.single||1000;
 const icon=()=>'',makePhoto=null,makeInspect=null,makeDemo=null,makeInk=null;
 ${rng}
 ${games}
 return id=>catalog.find(item=>item.id===id).factory(opts.home)
`);
const html=g=>g.view(0).html;
const pickAll=(g,list)=>list.forEach(k=>g.pick(String(k)));
function submit(g,list){
 pickAll(g,list);
 assert.ok(g.view(0).ready);
 assert.ok(g.commit());
 assert.equal(g.result().score,2);
}
for(const opts of [{level:0},{level:1},{level:2},{level:2,legacy:true}]){
 const level=opts.legacy?0:opts.level;
 const create=make({...opts,seed:491});
 for(let run=0;run<72;run++){
  const flow=create('flow');
  const goal=+html(flow).match(/目標　(\d+)枚/)[1];
  const rates=[...html(flow).matchAll(/毎時(\d+)枚/g)].map(m=>+m[1]);
  assert.equal(rates.length,level?4:3);
  const plan=rates.flatMap((n,i)=>Array(Math.max(0,Math.ceil((goal-n)/20))).fill(i));
  assert.equal(plan.length,level?3:2);
  const before=html(flow);
  assert.ok(flow.catTip());
  assert.equal(before,html(flow));
  flow.pick('0');
  assert.doesNotMatch(flow.view().say,/少ない工程/);
  flow.pick('undo');
  submit(flow,plan);

  const order=create('order');
  const target=+html(order).match(/　(\d+)[冊個本枚]/)[1];
  const packs=[...html(order).matchAll(/>(\d+)[冊個本枚]入り/g)].map(m=>+m[1]);
  assert.equal(packs.length,level===2?4:3);
  const first=packs.indexOf(+order.catTip().match(/(\d+)[冊個本枚]入り/)[1]);
  assert.ok(first>=0);
  if(!opts.legacy)assert.doesNotMatch(html(order),/あと /);
  if(level===0){order.pick('hint');assert.match(html(order),/あと /)}
  const second=packs.findIndex(n=>packs.includes(target-packs[first]-n));
  assert.ok(second>=0);
  submit(order,[first,second,packs.indexOf(target-packs[first]-packs[second])]);

  const memo=create('memo');
  const heard=t=>[...memo.view(t).html.matchAll(/class="memoSpeech"/g)].length;
  assert.equal(heard(0),1);
  assert.equal(heard(1.4),2);
  assert.equal(memo.view(2.79).ready,false);
  assert.equal(memo.commit(2.79),false);
  assert.equal(heard(2.79),2);
  assert.doesNotMatch(memo.view(2.79).html,/変更|やっぱり/);
  assert.equal(heard(2.8),3);
  assert.equal(memo.view(2.8).ready,true);
  const speech=memo.view(2.8).html;
  assert.match(speech,/変更|やっぱり/);
  assert.equal(memo.commit(2.8),false);
  assert.doesNotMatch(html(memo),/memoSpeech/);
  const answers=memo.solution().map(key=>html(memo).split('data-pick="'+key+'"')[1].match(/>([^<]+)</)[1]);
  assert.ok(answers.every(text=>speech.includes(text)));
  assert.equal([...speech.matchAll(/\d+枚/g)].pop()[0],answers[2]);
  submit(memo,memo.solution());

  const call=create('call');
  for(let round=0;round<3;round++){
   if(!opts.legacy)assert.doesNotMatch(html(call),/call-note/);
   call.pick('read');
   assert.match(html(call),/call-note/);
   assert.equal(call.view().ready,false);
   call.pick('0');
   assert.equal(call.commit(),round===2);
  }
  const load=create('load');
  assert.equal(load.solution().length,level?4:3);
  submit(load,load.solution());
  assert.doesNotMatch(html(load),/ 空き/);
  const route=create('route');
  assert.equal(route.solution().length,level===2?4:3);
  submit(route,route.solution());
  route.pick('undo');
  assert.equal(route.result().score,1);

  const meet=create('meet'),cost=create('cost');
  for(let round=0;round<2;round++){
   const qty=round+(opts.legacy?1:level===2?3:2);
   assert.match(html(cost),new RegExp('　'+qty+'箱'));
   const totals=[...html(cost).matchAll(/１箱(\d+)コイン、送料(\d+)コイン/g)].map(m=>qty*m[1]+Number(m[2]));
   assert.equal(new Set(totals).size,3);
   cost.pick(String(totals.indexOf(Math.min(...totals))));
   const cols=[...html(meet).matchAll(/空き ([^"]*)"/g)].map(m=>m[1].startsWith('上司、下僕、後輩'));
   const only=cols.flatMap((c,i)=>c&&(!(level||round)||cols[i+1])?[String(i)]:[]);
   assert.equal(only.length,1);meet.pick(only[0]);
   for(const game of [cost,meet])assert.equal(game.commit(),round===1);
  }
  for(const game of [cost,meet])assert.equal(game.result().score,2);
  const pitch=create('pitch');
  for(let i=0;i<pitch.duration;i+=.2)if(pitch.suggest(i))pitch.commit(i);
  assert.equal(pitch.result().score,2);
 }
}
for(const qty of [1500,2000]){
 const route=make({qty,single:1500,level:2,seed:26})('route');
 assert.equal(html(route).includes('本店'),qty===2000);
}
console.log('Sales puzzles: 3 levels + legacy, 72 rounds each passed.');
