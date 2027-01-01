// Inspect the band from the chin to the collar on an otherwise transparent canvas.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.resolve(process.argv[2]||'prototype/dist/index.html');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const page=await browser.newPage({serviceWorkers:'block'});
  await page.route('**/*',r=>r.request().url()==='http://localhost/'?r.fulfill({path:file}):r.abort());
  await page.goto('http://localhost/');
  await page.waitForFunction(()=>menu==='title');
  const result=await page.evaluate(()=>{
   const old=g,age=roomAge,scale=roomCatScale,v=fresh();
   const surface=document.createElement('canvas');
   surface.width=surface.height=100;
   g=surface.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
   const failures=[];let count=0;
   try{
    for(const coat of Object.keys(catCoats))withCatStyle(coat,()=>{
     for(const stage of Object.keys(growth)){
      v.previewAge=roomAge=stage;roomCatScale=.54*lifeSize(v);
      for(const right of [false,true])for(const phase of ['stare','chatter','watchSky','protest']){
       for(const time of [.08,.3,.74,1.12,1.69,2.42,...(phase==='stare'?[3.6]:[])]){
        const x=50,y=82;v.cat={x:x+.4,y:y-.3};v.catTime=time;
        Object.assign(v.life,{right,phase,time});
        g.clearRect(0,0,100,100);drawLivingCat(v);count++;
        const sign=(phase==='protest'&&time===1.12)||right?1:-1;
        const pixels=g.getImageData(0,0,100,100).data;
        let gap=false;
        for(let dx=21;dx<=32;dx++)for(let dy=27;dy<=36;dy++){
         const px=Math.floor(x+sign*dx*roomCatScale),py=Math.floor(y-dy*roomCatScale);
         if(pixels[(py*100+px)*4+3]<180)gap=true;
        }
        if(gap)failures.push([coat,stage,right,phase,time]);
       }
      }
     }
    });
   }finally{g=old;roomAge=age;roomCatScale=scale}
   return {failures,count};
  });
  assert.equal(result.failures.length,0,JSON.stringify(result.failures.slice(0,5)));
  console.log(result.count+' poses: chin, throat and collar connected');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
