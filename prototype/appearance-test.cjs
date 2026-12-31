'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Image}=require('@napi-rs/canvas');
function canvas(w,h){
 const c=createCanvas(w,h),g=c.getContext('2d');
 const font=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(g),'font');
 Object.defineProperty(g,'font',{get(){return font.get.call(this)},set(value){
  font.set.call(this,value.replace(/(\d+(?:\.\d+)?px).*/,'$1 "Noto Sans CJK JP"'))
 }});
 return c;
}
async function init(filename=__dirname+'/dist/index.html'){
const html=fs.readFileSync(filename,'utf8');
const nodes={},store=new Map(),clock={now:0},events={};
const element=()=>({style:{},dataset:{},open:false,showModal(){this.open=true},close(){this.open=false},getBoundingClientRect:()=>({left:0,top:0,width:360,height:360}),setPointerCapture(){},setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]}});
const stage=nodes.stage=Object.assign(canvas(360,360),element());
nodes.film=canvas(360,360);nodes.certificate=canvas(720,1230);
nodes.carePaper=canvas(720,1136);nodes.careStamps=canvas(480,388);
nodes.clinicArt=canvas(320,148);nodes.offerTrial=canvas(320,174);
for(let i=0;i<3;i++)for(let j=0;j<2;j++)nodes['privacy'+i+'v'+j]=canvas(240,180);
for(const id of ['watchFeed','socialFrame0','socialFrame1','socialFrame2'])nodes[id]=canvas(360,360);
const window={addEventListener(k,f){events[k]=f}};
const document={...window,createElement:k=>k==='canvas'?Object.assign(canvas(360,360),element()):element(),getElementById:k=>nodes[k]??=element()};
const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
const env=vm.createContext({console,atob,clearTimeout,Image,window,document,localStorage,clock,navigator:{},location:{protocol:'file:'},performance:{now:()=>clock.now},requestAnimationFrame(){}});
vm.runInContext((html.split('<script>')[1].split('</script>')[0]),env);
await vm.runInContext('Promise.all([sheet.decode(),home.decode(),hands.decode(),typeof peopleSheet==="undefined"?null:peopleSheet.decode()])',env);
const run=expr=>vm.runInContext(expr,env);
return {canvas,stage,nodes,clock,run,version:html.match(/<footer>.*?<bdi>(v[\d.]+)<\/bdi>/)[1]};
}
// Optional real Canvas integration test. Supply the previous build as argv[2]
// to compare the default cat against it at matching simulation times.
const hash=c=>require('node:crypto').createHash('sha256').update(c.data()).digest('hex');
async function exercise(path,baseline=false){
 const {run,stage,nodes}=await init(path);
 if(!baseline){
  const home=run('JSON.stringify(s)');
  await run('raceReactions.decode()');
  // The visitor must meet the sill, leave the view intact and duck out fully.
  for(const id of run('homeIds')){
   const sill=id==='garden'?82:64;
   const pixels=(x,y,w,h)=>Buffer.from(stage.getContext('2d').getImageData(x,y,w,h).data);
   run("roomBase('"+id+"')");
   const view=pixels(120,0,108,88),side=pixels(159,0,69,88);
   const visitor=t=>run("storyRoom({residence:'"+id+"',house:{},life:{phase:'window-cat',time:"+t+"}})");
   visitor(5);assert.deepEqual(pixels(120,0,108,88),view);
   visitor(2);assert.deepEqual(pixels(159,0,69,88),side);
   for(let y=sill-13;y<sill;y++)assert(pixels(run("visitorX(roomWindow({residence:'"+id+"'}))-2"),y,1,1)[0]<80,id+' gap at '+y);
  }
  // Compare the owner after the lid lands with an ordinary last lap at the same age.
  const faces=new Set(),surprised=new Set();
  for(const outcome of ['intact','partial','lost']){
   run("runCheck(checks.find(c=>c.id==='kitchen-"+outcome+"'));prepareUntil(s,()=>!!s.thrill)");
   const owner=(t,thriller)=>{
    run('g.clearRect(0,0,360,360);s.thrill.t='+t+';s.kitchen.run.t=6.4+'+t+';drawRace(s.kitchen,'+(thriller?'s.thrill':'null')+')');
    return Buffer.from(stage.getContext('2d').getImageData(272,137,84,125).data).toString('base64');
   };
   assert.equal(owner(1.75,true),owner(1.75,false));
   const ordinary=owner(1.9,false),startled=owner(1.9,true);
   assert.notEqual(startled,ordinary);
   faces.add(ordinary);surprised.add(startled);
   run('endTrial()');
  }
  assert.equal(faces.size,3);assert.equal(surprised.size,1);
  for(const id of run('Object.keys(catCoats)')){
   run('previewCoat='+JSON.stringify(id));
   // At a fixed breathing phase neither blinking nor a paw reaction
   // should move the ear tips or cut a strip out of the forehead.
   const crown=(result,time)=>{
    run(`withCatStyle(previewCoat,()=>{g.clearRect(0,0,360,360);
     drawScent({catTime:0,scent:{part:'left',result:'${result}',t:${time}}})})`);
    return Buffer.from(stage.getContext('2d').getImageData(178,110,104,48).data);
   };
   const rest=crown('pads',0);
   for(const k of ['pads','claw','tuck','push','slap']){
    for(const t of [.84,1,1.08,1.3,1.65,1.9])
     assert(rest.equals(crown(k,t)),id+' crown moved in '+k+' at '+t);
   }
   const style=run('catCoats[previewCoat]');
   const rgb=hex=>parseInt(hex.slice(1),16);
   if(['monaka','tuxedo'].includes(id))assert.equal(style.socks,'#ffffff');
   const atlas=run('coatSheet(catCoats[previewCoat])');
   const data=atlas.getContext('2d').getImageData(0,0,atlas.width,atlas.height).data;
   const pixel=(p,i)=>p[i]*65536+p[i+1]*256+p[i+2];
   for(let frame=0;frame<32;frame++){
    const colours=new Map();
    for(let y=0;y<136;y++)for(let x=0;x<152;x++){
     const k=4*((y+(frame>>3)*136)*atlas.width+x+(frame%8)*152);
     const c=pixel(data,k);
     if(data[k+3]&&y>=110)colours.set(c,(colours.get(c)||0)+1);
    }
    assert(colours.get(rgb(style.socks))>=95,id+' socks at '+frame);
   }
   // At fractional scales the centre of the back and paws must stay opaque.
   for(const zoom of [.54,.55,.58,.79,1,1.42]){
    run('withCatStyle(previewCoat,()=>{g.save();g.imageSmoothingEnabled=false;g.translate(90,90);g.scale('+zoom+','+zoom+');oval(0,0,33,22,catStyle.fur);paw(0,50);g.restore()})');
    const ctx=stage.getContext('2d'),back=ctx.getImageData(85,85,10,10).data;
    for(let k=0;k<back.length;k+=4)assert.equal(pixel(back,k),rgb(style.fur),id+' back '+zoom);
    assert.equal(pixel(ctx.getImageData(90,Math.floor(90+50*zoom)-1,1,1).data,0),rgb(style.socks),id+' paw '+zoom);
   }
   run("runCheck(checks.find(c=>c.id==='flehmen-groom'));prepareUntil(s,()=>s.house.flehmen?.t>=3.35);draw(s)");
   assert.equal(run('groomStyle===catCoats[s.coatId]'),true);
   assert.equal(hash(run('pictureOf(stage)')),hash(stage));
   run('endTrial()');
   assert.equal(run('JSON.stringify(s)'),home);
   // The five flour patches must survive the change of renderer. Replay
   // must use the recorded coat even if the current cat has been washed.
   run("previewCoat="+JSON.stringify(id)+";runCheck(checks.find(c=>c.id==='thriller-race'));prepareUntil(s,()=>s.thrill?.t>=1.9)");
   assert.equal(run('s.kitchen.dirt'),31);
   // The kitchen reaction delays the exit and the return walk.
   for(const t of [1.9,3.2,4.4,5.44,6.6,7.4,7.72,8.1,9.08,9.6,10.2,10.6]){
    run('s.thrill.t='+t+';draw(s)');
    const dusty=hash(stage);
    for(const mask of [0,1,2,4,8,16]){
     run('draw({...s,kitchen:{...s.kitchen,dirt:fullCoat^'+(mask||31)+'}})');
     // At 9.6 s the hindquarters are still beyond the left edge.
     const hidden=(t>=6.6&&t<9.2)||(t===9.6&&(mask===4||mask===16));
     if(hidden)assert.equal(hash(stage),dusty,id+' hidden flour zone '+mask+' at '+t);
     else assert.notEqual(hash(stage),dusty,id+' flour zone '+mask+' at '+t);
    }
    run("viewEntry(s.diary.album.findIndex(e=>e.id==='thriller'));s.kitchen.dirt=0;viewing.elapsed="+t*1000+";playEntry(100);s.kitchen.dirt=fullCoat;close()");
    assert.equal(hash(nodes.film),dusty,id+' flour replay at '+t);
   }
   run('prepareUntil(s,()=>!s.thrill)');
   assert.equal(run('s.kitchen.dirt'),31);
   run('endTrial()');
   assert.equal(run('JSON.stringify(s)'),home);
  }
 }
 const sim=run('('+function(){
  settings.sound=false;settings.vibe=false;
  Math.random=()=>.42;
  // This VM renders the underlying workday canvas for every coat.
  // The separate iframe is exercised with its real DOM in sales-games-test.
  if(typeof openSales==='function')openSales=()=>{
   if(!salesAvailable(s))throw Error('Missing assignment for '+currentCheck.id);
   draw(s);
  };
  const ids=checks.map(c=>c.id);
  function begin(id,coat){
   const c=checks.find(x=>x.id===id);
   if(coat){
    checkMenu();
    const select=$('checkCoat');select.value=coat;select.onchange();
   }
   runCheck(c);
   if(currentCheck?.id!==id||coat&&s.coatId!==coat)throw Error('event '+id);
  }
  let frame;
  function advance(n){
   if(!n)frame=0;
   for(let i=0;i<n;i++,frame++){
    if(currentCheck.id==='sakanade'&&[70,120,170,220].includes(frame)){
     if(!backStroke(s,{}, {x:258,y:210},{x:170,y:204}))throw Error('reverse stroke '+frame);
    }
    tick(s,.04);
   }
   draw(s);
   if(!valid(s))throw Error('save '+currentCheck.id);
  }
  function replay(coat,sample){
   if(!currentCheck.entry)return [];
   const index=s.diary.album.findIndex(e=>e.id===currentCheck.entry);
   if(index<0)throw Error('missing album '+currentCheck.id);
   const e=s.diary.album[index];
   if(coat&&e.coatId!==coat)throw Error('wrong coat '+currentCheck.id);
   if(coat)s.coatId=coat==='monaka'?'silver':'monaka';
   viewEntry(index);

   for(let j=0;j<viewing.e.frames.length;j++){
    playEntry((j+1)*100);
    sample();
   }
   return [e.id];
  }
  return {ids,begin,advance,replay,closeTrial:endTrial};
 }.toString()+')()');
 const coats=baseline?[null]:run('Object.keys(catCoats)');
 const results=new Map();
 for(const coat of coats){
  const album=new Set(),record=new Map();
  for(const id of sim.ids){
   sim.begin(id,coat);
   if(id==='card')record.set('certificate',hash(nodes.certificate));
   for(const n of (id.startsWith('tray-')?[0,12,30,65,35,20,15,45,35,40,25,30,25,40,28,40,40]:[0,10,25,30,42,43,50,60])){
    sim.advance(n);
    record.set(id+'-'+record.size,hash(stage));
   }
   // Unboxing and the response to the fourth stroke finish after the standard samples.
   if(id==='inspection'||id==='sakanade')sim.advance(240);
   const clip=require('node:crypto').createHash('sha256');
   for(const name of sim.replay(coat,()=>clip.update(nodes.film.data()))){
    album.add(name);record.set('album-'+id,clip.digest('hex'));
   }
  }
  sim.closeTrial();
  assert.equal(run('s.coatId??"monaka"'),'monaka');
  assert.equal(album.size,run('albumSize'));
  console.log(coat,sim.ids.length,'events',album.size,'entries',record.size,'samples');
  results.set(coat,record);
 }
 return results;
}
function checkVisitArt(run,pixels){
 // In the belly-up view the cat's nose points left. Compare the centres of
 // the toes and the central pad on each paw, including the two lower paws.
 function centre(data,hex){
  const rgb=parseInt(hex.slice(1),16);
  let x=0,y=0,n=0;
  for(let i=0;i<data.length;i+=4)if(data.readUIntBE(i,3)===rgb){
   x+=(i/4)%31;y+=Math.floor(i/4/31);n++;
  }
  assert(n>0,'missing pad colour '+hex);
  return [x/n,y/n];
 }
 for(const coat of run('Object.keys(catCoats)'))for(const t of [3,4.8]){
  const style=run(`catCoats['${coat}']`);
  run(`withCatStyle('${coat}',()=>drawVisit({...s,visit:{kind:'vine',result:'roll',phase:'act',t:${t}}}))`);
  // The white underside must continue between the rear legs on both rolls.
  for(const x of [216,226,236,246,252]){
   assert.equal(pixels(x,185,1,1).toString('hex',0,3),style.bib.slice(1),
    `${coat} broken belly at ${x} after ${t}s`);
  }
  for(const [x,y,dx,dy] of [[164,155,-1,-1],[173,217,-1,1],[260,140,1,-1],[260,232,1,1]]){
   const area=pixels(x-15,y-15,31,31);
   const [tx,ty]=centre(area,style.toePad),[px,py]=centre(area,style.pad);
   assert((tx-px)*dx>0&&(ty-py)*dy>0,`${coat} reversed paw at ${x},${y} after ${t}s`);
  }
 }
 // A visit must not switch to an atlas face as the cat turns or walks away.
 for(const coat of run('Object.keys(catCoats)')){
  run(`withCatStyle('${coat}',()=>{
   const original=g.drawImage;
   try{
    g.drawImage=(image,...args)=>{
     if(image===coatSheet(catStyle))throw Error('Unexpected atlas in close-up');
     return original.call(g,image,...args);
    };
    for(const result of ['roll','sniff','pass'])for(const t of [0,.7,1.14,1.4,1.85,2.2]){
     drawVisit({...s,visit:{kind:'vine',result,phase:t?'act':'wait',t}});
    }
    for(const right of [false,true])for(const time of [.38,.68,1.95,2.75]){
     drawTrapClose({...s,cat:{x:209,y:232},life:{phase:'wormTrap',time,right}});
     drawContact({...s,touch:{phase:'handKick',timer:time-grabTime,alternateKick:right}});
    }
   }finally{g.drawImage=original}
  })`);
 }
 // The fingers and palm stay visible between both paws while kicking.
 for(const coat of run('Object.keys(catCoats)'))for(const right of [false,true]){
  for(const alternateKick of [true,false])for(const time of [.4,.54,.62,.68,.76,.84,1.25,1.4,1.64,2.49,2.68,2.93]){
   run(`withCatStyle('${coat}',()=>drawTrapClose({...s,cat:{x:209,y:232},life:{phase:'wormTrap',time:${time},right:${right},alternateKick:${alternateKick}}}))`);
   const hand=pixels(right?228:53,174,79,80);
   let visible=0;
   for(let i=0;i<hand.length;i+=4)if(hand.readUIntBE(i,3)===0xffd0a3)visible++;
   assert(visible>1000,coat+' hidden hand at '+time+'s: '+visible);
  }
 }
 // The snack starts in the palm, reaches the mouth, and only disappears if eaten.
 const snack=(result,t,points)=>{
  run(`withCatStyle('silver',()=>drawVisit({...s,previewAge:'adult',
   visit:{kind:'snack',phase:'${t?'act':'wait'}',result:'${result}',t:${t}}}))`);
  for(const [y,color] of points)assert.equal(pixels(180,y,1,1).toString('hex',0,3),color,
   `snack ${result} at 180,${y} after ${t}s`);
 };
 const skin=run('shirt.skin').slice(1),treat='ba572b';
 snack('eat',0,[[270,skin],[299,treat],[325,skin]]);
 snack('eat',1.1,[[203,treat]]);
 snack('eat',1.21,[[209,'ff7990'],[225,skin]]);
 snack('eat',2.35,[[299,skin]]);
 snack('refuse',2.35,[[299,treat]]);
 // Like the owner, each visitor stands on row 76 of an unscaled 80px cell.
 // Ignore the translucent floor shadow, but include both soles.
 run("runCheck(checks.find(c=>c.id==='guest-neighbor'));g.imageSmoothingEnabled=false");
 const standing=()=>{
  const data=pixels(211,148,80,80);
  for(let k=3;k<data.length;k+=4)if(data[k]<255)data.fill(0,k-3,k+1);
  return data;
 };
 const atlas=(col,row)=>run(`g.clearRect(0,0,360,360);
  g.drawImage(peopleSheet,${col*80},${row*80},80,80,211,148,80,80)`);
 // Male/female friends, four bags, six neighbours and all three couriers.
 const columns=[[19,22],[20,23],[24,21],[0],[1,16,17,18],[8,9,10,11,12,13],[2],[3],[4],[5],[6],[7]];
 for(const [i,choices] of columns.entries())for(const [choice,col] of choices.entries()){
  run(`s.residence=homeIds[${i===5?choice:0}];s.guests.seed=${i<3&&choice?7:0};
   Object.assign(s.visit,{i:${i},variant:${i===4?choice:0},phase:'meet'})`);
  for(const [t,row] of [[0,0],[3.6,2]]){
   atlas(col,row);
   const expected=standing();
   run(`s.visit.t=${t};g.clearRect(0,0,360,360);guestSprite(s,251,224,'')`);
   assert(expected.equals(standing()),`guest ${i}/${choice} differs from native cell ${col}, row ${row}`);
  }
  // All four bags share the same sleeveless torso.
  if(i===4&&choice)continue;
  atlas(col,1);
  const face=()=>pixels(241,174,21,18),cheeks=()=>pixels(244,174,15,18);
  const full=face(),centre=cheeks();
  for(const pose of ['rest','up','reach','hold'])for(const t of pose==='hold'?[0,.24,.5]:[0]){
   run(`s.visit.phase='${pose}';s.visit.t=${t};g.clearRect(0,0,360,360);guestSprite(s,251,224,'${pose}')`);
   // A sleeve may show through transparent space beside a turned cheek.
   const [before,after]=pose==='hold'?[centre,cheeks()]:[full,face()];
   assert(before.every((value,k)=>!before[k|3]||value===after[k]),
    `guest ${i}/${choice} sleeve covers face during ${pose} at ${t}s`);
  }
 }
 const guest=(i,phase,t,rare=false,age='adult')=>run(`withCatStyle('silver',()=>drawGuest({...s,previewAge:'${age}',
  visit:{...s.visit,i:${i},phase:'${phase}',t:${t},door:${i>=9},rare:${rare}}}))`);
 const pixel=(x,y)=>pixels(x,y,1,1).toString('hex',0,3);
 // Follow both palms and the cat's fur directly above them through the lift.
 for(const [age,left,right,y] of [['kitten',233,243,216],['young',232,244,215],['adult',232,245,214]]){
  for(const [step,t] of [0,.24,.5].entries()){
   guest(0,'hold',t,false,age);
   const py=y-3*step;
   for(const [start,offset] of [[left,2],[right,0]]){
    const x=start+2*step;
    assert.equal(pixel(x,py),skin,`${age} hand at ${x},${py}`);
    assert.equal(pixel(x+offset,py-8),'99a7ba',`${age} unsupported at ${x},${py}`);
   }
   // Follow the near sleeve around the bend, where a second outline used to cut it in two.
   const sleeve='39bca5',bend=Math.min(212,py+2);
   for(const [x,h] of [[262,196],[264,bend-4],[263,bend-2],[261,bend],[257,bend]]){
    assert.equal(pixel(x,h),sleeve,`${age} split sleeve at ${x},${h}`);
   }
   assert.notEqual(pixel(267,213),sleeve,`${age} elbow sticks out`);
   assert.notEqual(pixel(left+2*step,py+5),sleeve,`${age} far sleeve below palm`);
   if(t===.5){
    const pose=pixels(197,156,80,70);
    guest(0,'happy',0,false,age);
    assert(pose.equals(pixels(197,156,80,70)),`${age} arms jump after lift`);
   }
  }
 }
 // While the cat sleeps on the knees both eyes must stay visible.
 run("g.clearRect(0,0,360,360);s.visit.i=1;guestSprite(s,263,224,'up')");
 const eyes=pixels(254,177,18,8);
 guest(1,'near',1.5);
 assert(eyes.equals(pixels(254,177,18,8)),'sleeping cat covers visitor eyes');
 // Each bag keeps its colour and rests on the same baseline as the shoes.
 for(const [variant,colour] of ['239389','f0af39','7b457e','fff5d6'].entries()){
  run(`s.visit.variant=${variant}`);
  for(const phase of ['special','after','hold']){
   guest(4,phase,1);
   assert.deepEqual([pixel(285,222),pixel(285,224)],[colour,'211b33'],`bag ${variant} during ${phase}`);
  }
 }
 run('s.visit.variant=0');
 // The roller stays in the owner's hand at rest and at both ends of the stroke.
 for(const [phase,t,x,y] of [['special',0,188,207],['after',.78,220,210],['after',1.3,220,204]]){
  guest(4,phase,t);
  assert.deepEqual([pixel(x,y),pixel(x+8,y),pixel(x+31,y-5)],[skin,'ffd86d','fffdf0'],`roller at ${t}s`);
 }
 // Redrawing the cat halfway across the box must not uncover any hidden pixels.
 guest(9,'delivered',1.69,true);
 const familyCrossing=pixels(147,164,96,72);
 run("withCatStyle('silver',()=>cat(194,226,8,.6,false,'adult'))");
 assert(familyCrossing.equals(pixels(147,164,96,72)),'family parcel hides the passing cat');
 guest(11,'delivered',1.69);
 const crossing=pixels(170,160,96,72);
 run("withCatStyle('silver',()=>cat(218,222,8,.6,false,'adult'))");
 assert(crossing.equals(pixels(170,160,96,72)),'parcel hides the passing cat');
 // The snapshot appears only on rare deliveries and only when the cat lands.
 for(const [rare,t,shown] of [[false,3.35,false],[true,3.34,false],[true,3.35,true]]){
  guest(11,'delivered',t,rare);
  assert.equal(pixel(20,67)==='d08146'&&pixel(55,69)==='99a7ba',shown,`delivery photo: rare=${rare}, t=${t}`);
 }
 // Both ears sit over the lettering. The reaching sock must stay in
 // front of the phone and clear of the title, even at full extension.
 for(const coat of run('Object.keys(catCoats)'))for(const time of [0,Math.PI/2]){
  const sock=run(`catCoats['${coat}'].socks.slice(1)`);
  for(const receipt of [false,true]){
   run(`withCatStyle('${coat}',()=>boxPhone({...s,catTime:${time}},${receipt}))`);
   for(const x of [166,215])assert.equal(pixel(x,32),'ffb03d','missing ear on phone');
   assert.equal(pixel(time?282:297,time?141:133),sock,'missing sock on phone: '+coat);
  }
 }
 // The mover uses the same sprite without an active visit.
 run("endTrial();runCheck(checks.find(c=>c.id==='moving-start'));relocatePhase(s.relocation,'ready');draw(s);endTrial()");
 console.log('Rolling pads, snack hand, 23 native visitor sprites and blinks, 20 faces, 3 cradle sizes, 4 bags, roller, parcel, delivery photo and mover OK');
}
async function checkLayouts(){
 const {run,stage}=await init();
 const pixels=(x,y,w,h)=>Buffer.from(stage.getContext('2d').getImageData(x,y,w,h).data);
 // The striking paw must stay by the shoulder and clear the planted paw.
 for(let frame=0;frame<=75;frame++){
  const {x,y,size}=run(`clawSwatPose(${frame}/60)`);
  assert(Math.hypot(x-78,y-56)<=32,'claw swat overextended at frame '+frame);
  assert(x-10*size>48,'claw swat overlaps far paw at frame '+frame);
 }
 assert.deepEqual(run('clawSwatPose(1.2)'),run('clawSwatPose(0)'),'claw swat did not fold back');
 // The clippers are still until the strike, then clear the paw.
 const toolAt=t=>{
  run(`g.clearRect(0,0,360,360);deflectedClippers(${t})`);
  return pixels(180,170,130,100);
 };
 const waiting=toolAt(0);
 assert(waiting.some(v=>v!==0),'missing clippers');
 assert(waiting.equals(toolAt('clawContact')),'clippers flew before the swat');
 assert(!waiting.equals(toolAt('clawContact+.08')),'clippers did not move after contact');
 // The near shoulder joins the back. Chest fur must never show through
 // at the root of the swatting leg, even as the camera moves in.
 for(const coat of ['monaka','silver','tuxedo']){
  const rgb=key=>Buffer.from(run(`catCoats['${coat}'].${key}`).slice(1),'hex');
  const bib=rgb('bib'),fur=rgb('fur');
  for(const t of [0,.09,.18,.26,.34,.44,.51,.7,.87,1.1]){
   run(`withCatStyle('${coat}',()=>clawLap({catTime:${t},clip:{phase:'rage',t:${t},limit:1,toe:0,start:0},nails:{cut:[0]}}))`);
   const u=run(`smooth(${t},0,.34)`),zoom=1+.32*u;
   const atX=x=>Math.round(130+(2*x-130)*zoom);
   const atY=y=>Math.round(97+(2*y-97)*zoom-9*Math.sin(Math.PI*u));
   const shoulder=pixels(atX(88)-4,atY(63.5)-4,8,8);
   // The far foreleg stays hidden behind the bib directly below the bell.
   assert(pixels(atX(52),atY(71),1,1).subarray(0,3).equals(bib),
    `right foreleg crosses the bib: ${coat} at ${t}s`);
   // Scan across the join between the fixed and moving parts of the tail.
   const root=pixels(atX(144),atY(51),1,atY(59)-atY(51));
   for(let j=0;j<root.length;j+=4)assert(root.subarray(j,j+3).equals(fur),
    `seam through the base of the tail: ${coat} at ${t}s`);
   assert(!shoulder.some((r,i)=>i%4===0&&r===bib[0]&&shoulder[i+1]===bib[1]&&shoulder[i+2]===bib[2]),
    `chest fur interrupts swatting shoulder: ${coat} at ${t}s`);
  }
 }
 console.log('Claw swat shoulder, bib and tail root, 3 coats × 10 frames OK');
 // Sample final screen pixels from the shoulder towards the back, and
 // separately check that the chest and exposed belly still have light fur.
 for(const coat of run('Object.keys(catCoats)')){
  const paint=call=>run(`withCatStyle('${coat}',()=>{
   if(catStyle.fur===catStyle.bib)catStyle={...catStyle,bib:'#ff00ff'};
   g.clearRect(0,0,360,360);
   ${call};
   return catStyle;
  })`);
  const check=(call,shoulder,chest=[])=>{
   const style=paint(call);
   for(const [key,points] of [['fur',shoulder],['bib',chest]]){
    const expected=Buffer.from(style[key].slice(1),'hex');
    for(const [x,y] of points)assert(pixels(x,y,1,1).subarray(0,3).equals(expected),
     `${coat} ${call} expected ${key} at ${x},${y}`);
   }
  };
  const hug=(result,t)=>`drawHug({...s,diary:{hug:{result:'${result}',t:${t}}}})`;
  // Camera tracking starts at the hips. Follow the shoulder through landing.
  for(const [t,x,y] of [[.2,164,287],[1.65,164,221],[2.5,168,183],[2.74,169,157],
    [2.96,165,170],[3.18,158,209],[3.55,146,259],[3.96,134,280],[4.2,116,283]]){
   check(hug('slipOut',t),[[x,y],[x-1,y]],t===2.74?[[134,170]]:[]);
  }
  check(hug('duck',.3),[[164,291]]);
  check(hug('cuddle',1.65),[[164,225]]);
  check(hug('resist',1.95),[[186,210]]);
  check(hug('belly',2.98),[],[[186,239]]);
  for(const other of [false,true])check(`wash(180,220,1.64,false,1,-1,${other})`,[[176,190],[179,190],[182,190]]);
  check("clutch({right:false,phase:'hold',timer:.1},{x:100,y:130,angle:2,h:{x:180,y:216}},.3,false)",[[128,129],[133,126]]);
  check("g.save();g.translate(-180,-180);g.scale(2,2);floorPose({x:180,y:180},{phase:'tatamiLook',time:.21});g.restore()",
   [[174,157],[178,157],[174,153]],[[163,151]]);
 }
 console.log('Hug, wash, clutch and floor shoulders and chest, 4 coats OK');
 // The seam replaces the first tear. Sniff it twice, then either tap
 // it with the near sock or keep both paws planted until the receipt ends.
 const seam=run('({x:sofaStitch.x,y:sofaStitch.y-mendViewY})');
 const mendFrame=(t,pat)=>run('mendPose('+t+','+pat+')');
 for(const t of [.62,1.03]){
  const m=mendFrame(t,true);
  assert(Math.hypot(m.noseX-seam.x,m.noseY-seam.y)<3);
  assert.equal(m.lift,0);
 }
 for(const pat of [true,false]){
  const m=mendFrame(2,pat);
  assert.equal(m.tap,Number(pat));
  if(!pat)assert.deepEqual(m,mendFrame(0,false));
  assert.deepEqual(mendFrame(2.78,pat),mendFrame(0,false));
  for(const coat of ['monaka','silver','tuxedo','snow']){
   run("withCatStyle('"+coat+"',()=>mendCloseup({clip:{phase:'fixed',t:2,pat:"+pat+"},house:{}}))");
   const contact=pixels(seam.x+4,seam.y+9,1,1).subarray(0,3);
   const sock=Buffer.from(run("catCoats['"+coat+"'].socks").slice(1),'hex');
   assert.equal(contact.equals(sock),pat,'repair contact '+coat);
  }
 }
 console.log('Repaired seam, two sniffs, optional paw contact and return OK');
 // The estimate and the first frame after payment have the same pose.
 // Compare the rendered face, including the ears, before the first sniff.
 for(const coat of ['monaka','silver','tuxedo','snow']){
  const profile=(phase,tears,t)=>{
   run(`withCatStyle('${coat}',()=>mendCloseup({clip:{phase:'${phase}',t:${t}},house:{tears:${tears}}}))`);
   return pixels(227,39,86,105);
  };
  const repaired=profile('fixed',0,0);
  for(const tears of [5,0,17])assert(profile('bill',tears,1.75).equals(repaired),
   `sofa profile changes on payment: ${coat}, ${tears} tears`);
 }
 // At the fifth pull the same open eye and white blaze as the repaired
 // sofa are visible above the shoulder. Test the final composited frame.
 for(const coat of ['monaka','silver','tuxedo','snow']){
  run("withCatStyle('"+coat+"',()=>scratchCloseup({house:{},clip:{phase:'sofa',t:1.75}}))");
  const rgb=k=>Buffer.from(run("catCoats['"+coat+"']."+k).slice(1),'hex');
  const pixel=(x,y)=>pixels(x,y,1,1).subarray(0,3);
  assert(pixel(95,136).equals(rgb('muzzle')),'missing forehead blaze '+coat);
  assert(pixel(110,129).equals(rgb('fur')),'forehead stripe crosses eye '+coat);
  // closeEye uses the room atlas pupil, distinct from the furniture outline.
  assert(pixel(105,141).equals(Buffer.from('271c32','hex')),'missing pupil '+coat);
 }
 // The white coat has no rings to mask an outline across the root.
 for(const t of [0,.25,1.55]){
  const hip=run(`withCatStyle('snow',()=>scratchCloseup({house:{},clip:{phase:'sofa',t:${t}}}));
   scratchMotion(scratchClock('sofa',${t}),1,0,false,false).hip`);
  const root=pixels(Math.round(151+4*hip)-10,235,20,15);
  assert(root.every((v,i)=>i%4!==0||v===255),'outline over the rump at '+t+'s');
 }
 for(const near of [false,true])for(const x of [-31,-70,-300])for(const y of [-100,-9,20]){
  for(const punch of [0,.25,.5,.75,1]){
   const {sx,sy,px,py}=run(`raisedForeleg(${near},1,${punch},0,${x},${y})`);
   assert(Math.hypot(px-sx,py-sy)<=32.001,'swat exceeds foreleg reach');
   assert(py>=-16,'swat hidden behind chin');
  }
 }
 // At impact, the near paw covers the shoe. The far paw must meet
 // the toe with the shoe's outline intact and some white still visible.
 const hasWhite=b=>b.some((r,i)=>i%4===0&&r===255&&b[i+1]===255&&b[i+2]===255);
 run('ownerShoe(0,0)');
 const shoeFace=pixels(0,2,14,5);
 for(const age of ['kitten','young','adult'])for(const right of [false,true])for(const round of [1,2]){
  const size=run(`growth.${age}.size`);
  for(const gap of [24,36,Math.round(34*size+8),Math.floor(43*size+6)]){
   run(`{
    const v=fresh();
    v.previewAge='${age}';
    v.p={x:180,y:217};v.cat={x:180+${right?-gap:gap},y:220};
    Object.assign(v.life,{phase:'heldPawPunch',time:.26,round:${round},right:${right}});
    draw(v);
   }`);
   const shoe=pixels(right?165:181,211,14,5);
   const pose=`${age} right=${right} round=${round} gap=${gap}`;
   if(round===2)assert(hasWhite(shoe),'near paw missed shoe: '+pose);
   else{
    assert(shoe.equals(shoeFace),'far paw covers shoe: '+pose);
    assert(hasWhite(pixels(right?163:195,210,2,6)),'far paw missing at toe: '+pose);
   }
  }
 }
 // The raised shoulder must leave the lower cheek identical on either step.
 for(const right of [false,true]){
  const cheek=round=>{
   run(`{
    const scale=roomCatScale;
    roomCatScale=1;
    g.clearRect(0,0,360,360);
    unfinishedStep({cat:{x:180,y:180},p:{x:90,y:180},catTime:1,
     life:{phase:'heldPawWalk',time:1,round:${round},right:${right}}});
    roomCatScale=scale;
   }`);
   const chest=pixels(right?194:146,144,20,20);
   const bell=chest.some((r,i)=>i%4===0&&r===255&&chest[i+1]===216&&chest[i+2]===109);
   assert.equal(bell,round===3,"bell should be visible only with the far paw raised");
   return pixels(right?192:159,140,9,5);
  };
  assert(cheek(2).equals(cheek(3)),'raised shoulder covers cheek');
 }
 for(const home of run('homeIds'))for(const age of ['kitten','young','adult'])for(const furnished of [false,true]){
  const setup={residence:home,previewAge:age,goods:furnished?{tower:'pole',bed:'dome',toy:'auto'}:{}};
  const view=run(`s=Object.assign(fresh(),${JSON.stringify(setup)});roomWindow(s)`);
  for(const m of ['rain-drop','night-glass','window-cat','chatter']){
   const {left,right,top,sill}=['rain-drop','night-glass'].includes(m)?run('windowGlass(s.residence)'):view;
   run(`s.life.phase='${m}';s.life.time=1.5;roomBase(s.residence);drawGoods(s)`);
   const outside=()=>Buffer.concat([pixels(0,sill,360,360-sill),pixels(right,0,360-right,sill),pixels(0,0,left,sill)]);
   const before=outside(),inside=pixels(left,top,right-left,sill-top);
   run('storyRoom(s);sparrow(s.life,1.5,roomWindow(s))');
   assert(outside().equals(before),home+' '+m+' spill');
   assert(!inside.equals(pixels(left,top,right-left,sill-top)),home+' '+m+' invisible');
  }
 }
 run('settings.sound=false;settings.vibe=false;Math.random=()=>.42');
 for(const [id,t] of Object.entries({caught:1.96,'idle-nap':3.3,'tray-high':2.4,lap:3.9,belly:3,jump:1.4,tail:.6,flour:2,'powder-door':.4})){
  const frames=new Set();
  for(const age of ['kitten','young','adult']){
   run(`runCheck(checks.find(c=>c.id==='${id}'));s.previewAge='${age}';for(let i=0;i<${Math.round(t*25)};i++)tick(s,.04);draw(s)`);
   frames.add(hash(stage));run('endTrial()');
  }
  assert.equal(frames.size,3,id+' ignores growth');
 }
 // Test the trial transition too. Keep the same cat, time and room in all three renders.
 for(const id of ['sleep-lap','top-lap','scent-sniffBack','scent-push','nap-push','nap-swat']){
  const frames=new Set();
  for(const gender of ['male','female','']){
   run(`s.previewGender='${gender}';runCheck(checks.find(c=>c.id==='${id}'));
    if(s.scent)s.scent.t=.96;
    if(s.diary.sniff)s.diary.sniff.t=1.09;
    draw(s)`);
   assert.equal(run('ownerGender(s)'),gender,id+' lost the player selection');
   frames.add(hash(stage));run('endTrial()');
  }
  assert.equal(frames.size,3,id+' ignores the player selection');
 }
 run('delete s.previewGender');
 checkVisitArt(run,pixels);
 console.log('6 seated and close-up player comparisons OK');
 console.log('144 window configurations and 9 growth comparisons OK');
}
(async()=>{
 await checkLayouts();
 if(process.argv[2]==='--layouts')return;
 const all=await exercise();
 const original=all.get('monaka');
 for(const [id,results] of all)if(id!=='monaka'){
  assert.notEqual(results.get('certificate'),original.get('certificate'));
  const unchanged=[];
  for(const [key,image] of results)if(key.startsWith('album-')&&image===original.get(key))unchanged.push(key);
  assert.deepEqual(unchanged,[],id+' should affect every recorded clip: '+unchanged.join(','));
 }
 if(process.argv[2]){
  const reference=(await exercise(process.argv[2],true)).get(null);
  const different=[...reference.keys()].filter(k=>original.get(k)!==reference.get(k));
  assert.deepEqual(different,[]);
  console.log('Default pixels match previous build');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
