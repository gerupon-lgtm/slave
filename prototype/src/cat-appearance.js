'use strict';
// Stable IDs are saved, never colours, image data or display names.
// The base atlas supplies the silhouette and poses. A coat can substitute
// its own aligned atlas for markings that do not follow the base regions.
const defaultCoat='monaka';
const baseCoat={
 label:'茶トラ',fur:'#ef9037',stripe:'#7a3428',shade:'#c45c2d',tailBand:'#c45c2d',neck:'#b34b24',
 socks:'#ffffff',bib:'#fff1d9',muzzle:'#fff5d6',iris:'#bcdc54',lookUp:'#ffe996',
 toes:'#d5b6a6',claws:'#d28c67',pad:'#f18f90',toePad:'#ef8787',
 ear:'#ff927d',belly:'#f3c5ab',navel:'#ebae94',
 atlasStripe:'#663334',atlasMuzzle:'#fff5d6',atlasToes:'#d5b6a6',
 cardIris:'white',cardFur:'#ff9939',cardStripe:'#833a2c',cardEar:'#ff8181',cardNose:'#e96460',cardMuzzle:'#fff1d9'
};
function coatVariant(label,fur,stripe,shade,light,iris,extra={}){
 return {...baseCoat,label,fur,stripe,shade,tailBand:stripe===fur?fur:shade,neck:shade,socks:light,bib:light,muzzle:light,
  iris,lookUp:iris,atlasStripe:stripe,atlasMuzzle:light,
  toes:'#b6afbb',claws:shade,atlasToes:'#b6afbb',cardIris:iris,cardFur:fur,cardStripe:stripe,cardMuzzle:light,...extra};
}
const catCoats={
 monaka:baseCoat,
 silver:coatVariant('サバトラ','#99a7ba','#455068','#63738c','#f6f4e9','#80dbc8'),
 tuxedo:coatVariant('黒白','#444356','#444356','#343246','#fff8ec','#f6cb62',
  {socks:'#ffffff',pad:'#b27886',toePad:'#a56776',cardNose:'#c87783'}),
 snow:coatVariant('白猫','#fffaf0','#fffaf0','#d2cccb','#fffaf0','#80c9ed',
  {toes:'#c8a9a8',claws:'#c8a9a8',atlasToes:'#c8a9a8'})
};
function knownCoat(id){return typeof id==='string'&&Object.hasOwn(catCoats,id)}
function validCoat(id){return id===undefined||knownCoat(id)}
function coatFor(id){return knownCoat(id)?catCoats[id]:baseCoat}

// Recolour only the cat atlas, once per coat. Never tint the player,
// collar, background, shadows on the floor, teeth, or effects.
const coatSheets=new WeakMap();
function coatSheet(style){
 if(!sheet.width)return sheet;
 if(coatSheets.has(style))return coatSheets.get(style);
 const layer=document.createElement('canvas');
 layer.width=sheet.width;layer.height=sheet.height;
 const ctx=layer.getContext('2d');
 ctx.drawImage(sheet,0,0);
 const pixels=ctx.getImageData(0,0,layer.width,layer.height),p=pixels.data;
 // The near paws share a colour with the muzzle. Only the light pixels
 // connected to the toe lines belong to the paws, including raised paws.
 const socks=parseInt(style.socks.slice(1),16),width=sheet.width;
 const connected=new Uint8Array(p.length/4),queue=[];
 const rgb=i=>(p[i]<<16)|(p[i+1]<<8)|p[i+2];
 for(let i=0;i<p.length;i+=4)if(rgb(i)===0xd78053)queue.push(i);
 for(let n=0;n<queue.length;n++){
  const i=queue[n];
  for(const j of [i-4,i+4,i-width*4,i+width*4]){
   if(connected[j/4]||rgb(j)!==0xfff5d6)continue;
   connected[j/4]=1;queue.push(j);
  }
 }
 const from=new Map([
  [0xef9037,style.fur],[0x663334,style.atlasStripe],[0xb34b24,style.neck],
  [0xffdcae,style.socks],[0xfff5d6,style.atlasMuzzle],[0xbcdc54,style.iris],
  [0xd78053,style.atlasToes],[0xff927d,style.ear]
 ].map(([key,hex])=>[key,parseInt(hex.slice(1),16)]));
 for(let i=0;i<p.length;i+=4){
  if(!p[i+3])continue;
  const c=connected[i/4]?socks:from.get(rgb(i));
  if(c!==undefined){p[i]=c>>16;p[i+1]=(c>>8)&255;p[i+2]=c&255}
 }
 ctx.putImageData(pixels,0,0);
 // Optional per-frame artwork for patches, masks or different markings.
 style.paintAtlas?.(ctx,sheet);
 coatSheets.set(style,layer);
 return layer;
}
// Enlarge the face around the eyes without shifting paws, tail or floor contact.
// Cache only the two younger variants per coat. Close-ups use the original atlas.
const ageSheets=new WeakMap();
function ageSheet(style,age){
 const source=coatSheet(style);
 if(!source.width||!['kitten','young'].includes(age))return source;
 if(!ageSheets.has(style))ageSheets.set(style,{});
 const cache=ageSheets.get(style);
 if(cache[age])return cache[age];
 const layer=document.createElement('canvas');
 layer.width=source.width;layer.height=source.height;
 const ctx=layer.getContext('2d');
 ctx.drawImage(source,0,0);
 const data=ctx.getImageData(0,0,layer.width,layer.height);
 const dst=new Uint32Array(data.data.buffer),src=dst.slice(),amount=age==='kitten'?.15:.065;
 const eyeY=[84,85,86,85,84,83,82,83,89,85,78,79,74,82,91,92,
  85,88,90,92,94,94,79,80,90,92,94,92,90,92,94,92];
 for(let f=0;f<eyeY.length;f++){
  const base=(f>>3)*136*layer.width+(f%8)*152,cy=eyeY[f];
  for(let y=cy-40;y<cy+30;y++)for(let x=7;x<94;x++){
   const dx=x-50,dy=y-cy;
   const weight=amount*Math.min(1,(44-Math.abs(dx))/14,(40+dy)/10,(30-dy)/10);
   dst[base+y*layer.width+x]=src[base+Math.round(y-dy*weight)*layer.width+Math.round(x-dx*weight)];
  }
 }
 ctx.putImageData(data,0,0);
 return cache[age]=layer;
}
// As with the current Canvas context, scope the appearance to one synchronous
// render. A diary entry may belong to a different coat from the live scene.
let catStyle=baseCoat;
function withCatStyle(id,paint){
 const previous=catStyle;
 try{catStyle=coatFor(id);return paint()}finally{catStyle=previous}
}

// The moving joints supply local coordinates. Different coats may paint
// patches here, without branching on a coat ID in any animation.
function markCat(part,...args){
 const paint=catStyle.marks?.[part]??(catStyle.stripe!==catStyle.fur?tabbyMarks[part]:null);
 if(paint)paint(...args);
}
function tailColour(i){
 return i>18?catStyle.stripe:Math.floor(i/4)%2?catStyle.fur:catStyle.tailBand;
}
const tabbyMarks={
 standing(){
  for(const z of [-2,10])r(z,-32,4,10,catStyle.stripe);
 },
 kicking(bob){
  for(let i=0;i<3;i++){
   const x=40+i*10,y=-28+i+bob;
   for(let j=0;j<9;j++)r(x+j*.33,y+j,6-Math.floor(j/2),1,catStyle.stripe);
  }
 },
 thigh(bob){
  r(67,-8+bob,12,3,catStyle.stripe);r(69,-2+bob,11,3,catStyle.stripe);
 },
 groom(){
  r(22,-29,10,3,catStyle.stripe);r(25,-23,9,3,catStyle.stripe);
 },
 pounce(hip,back,shoulder){
  for(const f of [.36,.67,.93]){
   const a=Math.round(-16+(hip+16)*f),b=Math.round(shoulder+(back-shoulder)*f)-13;
   for(let j=0;j<17;j++)r(a-9+j,b+Math.round(j*.35),2,j>12?1:3,catStyle.stripe);
  }
  r(hip+15,back-3,8,3,catStyle.stripe);r(hip+17,back+2,6,2,catStyle.stripe);
 },
 tailRing(hip,back){
  r(hip+7,back-32,11,4,catStyle.stripe);
 },
 sofa(){
  for(let i=0;i<3;i++)r(-14+i*5,-11,3,6,catStyle.stripe);
 },
 nape(){
  for(const i of [-1,0,1])r(i*5-1,-10,3,5+(i===0?2:0),catStyle.stripe);
  r(-13,0,5,2,catStyle.stripe);r(8,0,5,2,catStyle.stripe);
 },
 bowl(hip,top){
  for(const i of [-1,0,1])r(hip-8+i*9,top-17,4,10,catStyle.stripe);
  for(const j of [5,11])r(hip+6,top+j,11,3,catStyle.stripe);
 },
 scratch(m){
  for(let j=0;j<4;j++){
   const x=m.shoulder+(m.hip-m.shoulder)*j/4,y=m.top+4.8*j;
   const w=7+1.25*j;
   scratchPath([[x-w,y+4],[x-w*.52,y-2.6,x+w*.46,y-2.6,x+w,y+4],
    [x+w*.24,y+.9,x-w*.4,y+1.4,x-w,y+4]],catStyle.stripe,null);
  }
 },
 scratchHead(u){
  for(let j=-1;j<=1;j++){
   const x=j*3.7-u*3;
   scratchPath([[x-1.4,-9],[x+1.2,-9],[x+1.5,-6,x+1.8*j,-3.3,x+2*j,-1.1],
    [x-1.5+j,-1.3,x-1.2,-5,x-1.4,-9]],catStyle.stripe,null);
  }
  for(const d of [-1,1]){
   if(d<0&&u>.2)continue;
   const dx=d*10;
   scratchPath([[dx,1],[dx-3*d,1.5],[dx,2.5]],catStyle.stripe,null);
   if(u>.5)scratchPath([[dx,3.3],[dx-4*d,3.7],[dx,4.9]],catStyle.stripe,null);
  }
 },
 lap(){
  for(let i=0;i<3;i++)r(5+i*7,-14+i,4,9,catStyle.stripe);
 },
 sideJump(top){
  for(const a of [-7,4,15])r(a,top-8,5,12,catStyle.stripe);
 },
 relief(x,y,side){
  for(const a of [-7,2,10])r(x+a*side-2,y-15,4,9,catStyle.stripe);
 },
 dig(){
  for(const a of [3,15,27])r(a,-50,5,11,catStyle.stripe);
 },
 cardSide(d){
  shape([9,-35,16,-35,11,-19,7,-18,6,-21],catStyle.cardStripe,null);
  shape([47,-7,36,-7,32,-3,48,-2],catStyle.cardStripe,null);
  shape([48,4,37,4,38,10,48,10],catStyle.cardStripe,null);
 },
 cardCentre(){
  shape([-3,-35,3,-35,3,-20,1,-16,-3,-18],catStyle.cardStripe,null);
 },
 cardArm(len){
  if(len>21)shape([len*.42-4,-10,len*.42+4,-10,len*.42,1],catStyle.stripe,null);
 }
};
