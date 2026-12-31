const {chromium}=require('playwright'),fs=require('fs');
(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium'});try{
let p=await b.newPage();
await p.route('**/*',r=>r.fulfill({body:fs.readFileSync(__dirname+'/../prototype/dist/index.html'),contentType:'text/html'}));await p.goto('http://localhost/');await p.waitForFunction(()=>menu==='title'&&popup.open);
// Sample the centre of the throat, between the moving head and the far
// foreleg. A background pixel here indicates a break in the neck.
console.log(await p.evaluate(()=>{
 let count=0;
 for(const coat of Object.keys(catCoats))withCatStyle(coat,()=>{
  for(const kind of ['food','tray']){
   for(let frame=0;frame/30<=flehmenBeat.end;frame++){
    const time=frame/30;
    g.fillStyle='#00ff01';g.fillRect(0,0,360,360);
    const v={flow:{t:2.32},house:{flehmen:{kind,t:time+flehmenStart(kind)}}};
    if(kind==='food')drawFoodSniff(v);else drawTraySniff(v);
    // The tray view shrinks toward the floor in the last .27 seconds.
    const size=kind==='food'?1:1-smooth(time,flehmenBeat.end-.27,flehmenBeat.end);
    if(size<.1)continue;
    const [x,y]=kind==='food'?[152,225]:[Math.round(269-39*size),Math.round(346-78*size)];
    const pixels=g.getImageData(x,y,1,kind==='food'?28:Math.round(21*size)).data;
    for(let k=0;k<pixels.length;k+=4){
     if(!pixels[k]&&pixels[k+1]===255&&pixels[k+2]===1)throw Error([coat,kind,frame,x,y+k/4].join(' '));
    }
    count++;
   }
  }
 });
 return count+' food and tray frames OK';
}));
}finally{await b.close()}})()
