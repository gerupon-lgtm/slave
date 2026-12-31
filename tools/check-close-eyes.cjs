const {chromium}=require('playwright'),fs=require('fs');
(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium'});try{
let p=await b.newPage();
await p.route('**/*',r=>r.fulfill({body:fs.readFileSync(__dirname+'/../prototype/dist/index.html'),contentType:'text/html'}));await p.goto('http://localhost/');await p.waitForFunction(()=>menu==='title'&&popup.open);
// Compare each rendered eye to the colour swatches in the corresponding
// room sprite. Ignore the whisker touching the bottom row of the room eye.
const png=await p.evaluate(()=>{
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
 sheet.width=1050;sheet.height=708;
 ctx.fillStyle='#25233e';ctx.fillRect(0,0,sheet.width,sheet.height);
 ctx.font='18px sans-serif';ctx.textAlign='center';
 const labels=['普段','食事中','すんすん','フレーメン','なでる','スタンプ'];
 ctx.fillStyle='white';labels.forEach((label,i)=>ctx.fillText(label,i*175+87,31));
 const count=(pixels,hex)=>{
  let n=0;
  for(let k=0;k<pixels.length;k+=4)if((pixels[k]<<16|pixels[k+1]<<8|pixels[k+2])===parseInt(hex.slice(1),16))n++;
  return n;
 };
 for(const [j,key] of Object.keys(catCoats).entries())withCatStyle(key,()=>{
  const colour=catStyle.iris;
  g.fillStyle='#498686';g.fillRect(0,0,360,360);
  cat(77,127,0,1);
  const regular=g.getImageData(32,79,11,11).data;
  g.fillStyle='#498686';g.fillRect(94,94,14,14);
  closeEye(100.5,100.5);
  const eye=g.getImageData(95,95,11,11).data;
  if(count(eye,colour)!==count(regular,colour)||count(eye,catStyle.atlasMuzzle)!==4)throw Error([key,count(eye,colour),count(regular,colour),count(eye,catStyle.atlasMuzzle)].join(' '));
  for(let i=0;i<labels.length;i++){
   g.fillStyle='#498686';g.fillRect(0,0,360,360);
   if(i<2)cat(204,291,i?17:0,1.85);
   else if(i<4)drawFoodSniff({flow:{t:2.32},house:{flehmen:{kind:'food',t:i===2?0:3.2}}});
   else if(i===4)drawPat({touch:{phase:'pat',timer:.4,patTime:.15,pats:1}});
   else clerk(150,210,1,false);
   const crop=[i===2?43:69,i===2?156:i===3?118:130,175,165];
   if(count(g.getImageData(...crop).data,colour)<6)throw Error(key+' '+labels[i]);
   ctx.drawImage(g.canvas,...crop,175*i,48+165*j,175,165);
  }
 });
 return sheet.toDataURL();
});
if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(png.split(',')[1],'base64'));
console.log('4 coats × 6 views: iris and highlights OK');
}finally{await b.close()}})();
