// Run after prototype/build.py. Optional argument: a published game URL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const dist=path.resolve(__dirname,'../prototype/dist');

function inspectPose(){
 const context=()=>new OffscreenCanvas(360,360).getContext('2d',{willReadFrequently:true});
 const body=context(),head=context(),live=g,front=patHead,profile=sofaProfile;
 const heights=[],centres=[],speech=bubble;
 let largest=1;
 // Count the opaque silhouette, not the shadow, captions or tap sparks.
 function silhouette(data){
  const stripe=parseInt(catStyle.atlasStripe.slice(1),16);
  let left=360,top=360,right=0,bottom=0,area=0,back=0,tail=0;
  for(let i=0;i<data.length;i+=4){
   if(data[i+3]<128)continue;
   const color=data[i]*65536+data[i+1]*256+data[i+2];
   if(color===0xffd86d)continue;
   const x=i/4%360,y=Math.floor(i/1440);
   left=Math.min(left,x);right=Math.max(right,x);
   top=Math.min(top,y);bottom=y;area++;
   if(color===stripe&&x>202){
    if(y<175)tail++;
    else if(y<248)back++;
   }
  }
  return {width:right-left+1,height:bottom-top+1,area,back,tail};
 }
 // Only the head contributes to the bounds, even when the sleeve overlaps it.
 function measure(draw,args){
  const active=g,m=active.getTransform(),pixel=152/active.canvas.width;
  // Project the sprite's working canvas back onto the close-up's pixel grid.
  head.reset();head.translate(204,291);head.scale(1.85,1.85);
  head.translate(-77,-127);head.scale(pixel,pixel);
  head.transform(m.a,m.b,m.c,m.d,m.e,m.f);
  head.lineCap=head.lineJoin='round';head.imageSmoothingEnabled=false;
  // The atlas includes the collar below the chin, unlike the rotated head.
  if(draw===front&&args[2]<.14&&args[5]<.08){
   head.beginPath();head.rect(0,0,360,args[1]+19*1.85);head.clip();
  }
  g=head;try{draw(...args)}finally{g=active}
  const data=head.getImageData(0,0,360,360).data;
  let top=360,bottom=0;
  for(let y=0;y<360;y++)for(let x=0;x<360;x++){
   if(data[4*(y*360+x)+3]<128)continue;
   top=Math.min(top,y);bottom=y;break;
  }
  heights.push(bottom-top+1);centres.push((top+bottom)/2);
 }
 try{
  g=body;bubble=()=>{};
  patHead=(...args)=>measure(front,args);
  sofaProfile=(...args)=>measure(profile,args);
  // Every coat shares one head outline and turn. Sample from rest to release.
  for(let i=0;i<82;i++){
   body.reset();drawPat({touch:{phase:'patBite',timer:i/60,biteBow:1}});
  }
  patHead=front;sofaProfile=profile;
  for(const id in catCoats)withCatStyle(id,()=>{
   // Both endings must return to the exact standing sprite at the normal zoom.
   function frame(phase,timer=phase==='pat'?2.8:1.4,patTime=3,pats=2){
    body.reset();body.imageSmoothingEnabled=false;
    drawContact({catTime:0,touch:{phase,timer,pats,patTime,biteBow:1}});
    return body.getImageData(0,0,360,360).data;
   }
   const idle=frame('idle');
   for(const phase of ['pat','patBite']){
    if(frame(phase).some((v,i)=>v!==idle[i]))throw Error(id+' '+phase+' 通常の接写と復帰後の絵が違います');
   }
   const base=silhouette(idle);
   // Follow one pat, repeated pats at full lift, then the entire return.
   for(const pats of [1,3])for(let i=0;i<=64;i++){
    const t=i/24,pose=silhouette(frame('pat',t,t+(pats===1?0:.5),pats));
    const ratio=pose.area/base.area;
    largest=Math.max(largest,ratio);
    if(Math.abs(ratio-1)>.05||Math.abs(pose.width-base.width)>11||Math.abs(pose.height-base.height)>14)
     throw Error(id+' '+pats+'回 '+t+'秒 全身の寸法 '+JSON.stringify({base,pose}));
    if(pose.back<base.back*.65||pose.tail<base.tail*.65)
     throw Error(id+' 背中・しっぽの柄 '+JSON.stringify({base,pose}));
   }
   const rgb=catStyle.fur.slice(1).match(/../g).map(n=>parseInt(n,16));
   // Sample from just behind the collar down the near shoulder to the foreleg.
   for(let i=0;i<=80;i++){
    const bow=i/80;
    body.reset();patBody(bow,bow*.87,0);
    const x=Math.round(180-7*bow),y=Math.round(237+19*bow);
    const patch=body.getImageData(x-3,y-28,6,36).data;
    for(let j=0;j<patch.length;j+=4){
     // An antialiased edge between two fills can differ by a few RGB levels.
     if(patch[j+3]<250||rgb.some((c,k)=>Math.abs(c-patch[j+k])>4))
      throw Error(id+' 肩の毛色が途切れました。姿勢 '+i+'/80');
    }
   }
  });
  return {heights,centres,coats:Object.keys(catCoats),largest};
 }finally{g=live;patHead=front;sofaProfile=profile;bubble=speech}
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||
  ['/usr/bin/chromium','/usr/bin/chromium-browser'].find(f=>fs.existsSync(f))});
 try{
  const page=await browser.newPage({hasTouch:true,isMobile:true,serviceWorkers:'block',viewport:{width:393,height:852}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url=new URL(process.argv[2]||'http://localhost/');
  if(!process.argv[2])await page.route('http://localhost/**',route=>{
   const file=new URL(route.request().url()).pathname;
   return route.fulfill({path:path.join(dist,file==='/'?'index.html':file)});
  });
  url.hash='event=waist';
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.locator('[data-act="jump-waist"]').tap();
  await page.locator('#checkBar').waitFor();
  const {heights,centres,coats,largest}=await page.evaluate(inspectPose);
  console.log('各柄130コマの全身・背中・尾を確認。最大面積は静止時の'+(largest*100).toFixed(1)+'%');
  assert.equal(heights.length,82);
  const front=Math.max(...heights.slice(12,16));
  for(const h of heights.slice(17,74))assert(h>=front-6&&h<=front+1,'横顔の高さ '+h+' / 正面 '+front);
  centres.slice(1).forEach((v,i)=>assert(Math.abs(v-centres[i])<=4,'頭の位置が飛びました '+i));
  const box=await page.locator('#stage').boundingBox();
  const tap=(x,y)=>page.touchscreen.tap(box.x+x*box.width/360,box.y+y*box.height/360);
  const phase=()=>page.evaluate(()=>s.touch.phase);
  await tap(140,203);assert.equal(await phase(),'idle');
  await tap(247,207);assert.equal(await phase(),'pat');
  await page.waitForFunction(()=>patBow(s.touch)>.95);
  for(let i=2;i<=10;i++){
   await tap(247,165);
   if(await phase()==='patBite')break;
   assert.equal(await page.evaluate(()=>s.touch.pats),i);
  }
  assert.equal(await phase(),'patBite');
  await page.waitForFunction(()=>s.touch.phase==='idle',null,{timeout:5000});
  await page.locator('#panel [data-act="leave"]').tap();
  await page.locator('#panel [data-act="pet"]').tap();
  await page.waitForFunction(()=>s.scene==='pet'&&!s.flow,null,{timeout:10000});
  await tap(247,207);assert.equal(await phase(),'pat');
  await page.waitForFunction(()=>s.touch.phase==='idle',null,{timeout:6000});
  assert.deepEqual(errors,[]);
  console.log(url.href,coats.join(' / '),'肩81段階・振り向き82コマ・頭の高さ',front,'→',heights[36],'・腰タップ・噛みつき・通常の接写と復帰後の一致 OK');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
