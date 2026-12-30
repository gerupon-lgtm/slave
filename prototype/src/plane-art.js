// Draw the same parts on the instruction sheet, work mat, tray and in the cat's mouth.
function planePart(id,x,y,z=1,ghost='',spin=0){
 g.save();g.translate(x,y);g.scale(z,z);
 const ivory='#fff5d8',metal='#9ab4bf',paint='#e7493b',glass='#2097aa';
 function shell(points){shape(points,ghost||ivory,ghost?'#123951':ink,2.5)}
 if(id===0){
  shell([-4,-79,4,-79,10,-74,15,-60,16,-20,12,19,6,72,0,79,-6,72,-12,19,-16,-20,-15,-60,-10,-74]);
  if(!ghost){
   shape([-14,-62,-9,-74,-4,-78,4,-78,9,-74,14,-62],paint,null);
   r(-13,-61,26,4,gold);
   for(const d of [-1,1]){
    shape([d*12,-54,d*13,-18,d*5,49],null,paint,3);
    for(let j=0;j<5;j++)r(d*7-2,-16+j*8,4,5,ink);
   }
   r(-2,-74,3,6,cream);
  }
 }else if(id===1||id===2){
  if(id===1)g.scale(-1,1);
  shell([-48,-19,-29,-21,43,2,48,7,48,18,43,21,-48,17]);
  if(!ghost){
   shape([31,0,42,3,47,8,47,17,42,20,31,19],paint,null);
   r(23,-2,5,21,gold);
   shape([-43,7,30,12,30,19,-43,15],metal,null);
   shape([-42,6,30,11],null,'#53758a',1.5);
   r(5,10,2,8,ink);r(-26,8,2,8,ink);
   oval(10,0,7,7,paint);oval(10,0,3,3,ivory,ivory);
   r(42,8,4,4,id===1?gold:'#66ffbf');
  }
 }else if(id===3){
  shell([-45,4,-8,-11,8,-11,45,4,45,13,4,10,0,16,-4,10,-45,13]);
  if(!ghost){
   for(const d of [-1,1]){
    r(d*39-4,4,9,7,paint);
    shape([d*7,0,d*27,0,d*27,9,d*7,8],gold,null);
   }
   shape([-5,6,0,-16,5,6,0,17],paint);
  }
 }else if(id===4||id===5){
  shell([-9,-15,-6,-21,6,-21,10,-13,9,17,4,26,-4,26,-9,17]);
  if(!ghost){
   r(-8,-14,16,15,paint);r(-8,1,16,4,gold);r(-6,8,12,6,metal);
   for(let j=0;j<3;j++)r(-5,-11+4*j,10,2,ink);
   g.translate(0,-21);g.scale(.65+.35*Math.cos(spin),1);
   block(-25,-3,50,6,metal);r(-23,-1,5,2,gold);r(18,-1,5,2,gold);
   oval(0,0,5,6,paint);
  }
 }else if(id===6){
  block(-26,-6,52,7,ghost||metal);
  for(const d of [-1,1]){
   block(24*d-7,-12,14,24,ghost||'#434255');
   if(!ghost)r(24*d-4,-8,3,13,metal);
  }
 }else{
  shell([-11,-10,-5,-17,5,-17,11,-10,10,11,5,17,-5,17,-10,11]);
  if(!ghost){
   shape([-8,-8,-4,-14,4,-14,8,-8,8,0,-8,0],glass);
   block(-8,1,16,13,'#28556d');r(-5,-8,4,5,'#acffff');r(-5,4,3,5,glass);
  }
 }
 g.restore();
}
// Top view: the axle sits underneath both wings and the fuselage.
const planeLayers=[6,1,2,0,3,4,5,7];
function planeExample(x,y,z,last=7){
 for(const id of planeLayers){
  if(id>last)continue;
  const q=planeKit[id];
  planePart(id,x+z*(q.x-246),y+z*(q.y-137),z);
 }
}
function planeDiagram(){
 const rows=[
  ['まずは胴体','中央に置く',[0]],
  ['翼はどこからでも','左・右・尾翼',[1,2,3]],
  ['エンジン','翼を付けた側から',[4,5]],
  ['車輪','左右の翼が必要',[6]],
  ['最後に操縦席','完成！',[7]]
 ];
 rows.forEach(([label,hint,ids],i)=>{
  const y=50+i*100,accent=i===4?'#bf4535':teal;
  r(0,y-48,400,96,i===4?'#ffdc91':cream);
  r(267,y-48,133,96,'#b5ded8');
  oval(26,y,18,18,accent,accent);printLabel(String(i+1),26,y,24,'white');
  printLabel(label,116,y-14,20,ink,134);printLabel(hint,116,y+14,17,accent,130);
  ids.forEach((id,j)=>planePart(id,218,y+(j-(ids.length-1)/2)*(i===2?40:28),[.49,.55,.55,.62, .61,.61,.9,1.5][id]));
  shape([253,y-4,268,y-4,268,y-13,283,y,268,y+13,268,y+4,253,y+4],accent,null);
  planeExample(340,y,.53,ids.at(-1));
 });
}
function seatedReader(t,sit,closed){
 shadow(1,0,42,7);
 const tail=[14,-14,30,-7,41,-10,47,-21,45+4*Math.sin(t*4),-32];
 shape(tail,null,ink,14);shape(tail,null,catStyle.fur,10);shape(tail.slice(-4),null,catStyle.stripe,9);
 oval(4,-25,24,25,catStyle.fur);oval(14,-14,17,15,catStyle.fur);
 paw(17,-3);oval(-10,-22,7,13,catStyle.bib,catStyle.bib);
 for(const d of [-1,1]){limb(-10+9*d,-24,-11+10*d,-4,7);paw(-11+10*d,-3)}
 shoulderFur(-1,-24,7);
 const head=-54+7*sit+Math.sin(t*3);
 oval(-9,head+19,16,5,red);oval(-10,head+23,4,4,gold);
 face(-9,head,closed,.09*Math.sin(t*2));
}
function planeReader(a,h,m){
 const t=a.t,p=a.phase;
 if(!['ready','watch','away','sleep','spectate','manual'].includes(p)){
  jigCat(a,h,m);return;
 }
 const u=p==='manual'?smooth(t,0,.63)*(1-smooth(t,4.35,5)):0;
 const sit=smooth(u,.6,1);
 const x=64+8*u,y=143+67*u-9*Math.sin(u*Math.PI);
 if(sit<.5){
  g.save();g.translate(x,y);g.scale(.83,.83);g.translate(-61,-202);
  const hand=h?.pt?{...h,pt:{x:61+(h.pt.x-x)/.83,y:202+(h.pt.y-y)/.83}}:h;
  jigCat(a,hand,{x:97,y:161});g.restore();
  return;
 }
 g.save();g.translate(x,y);g.scale(-1.13,1.13);
 seatedReader(t,sit,t>1&&t<1.65);
 g.restore();
 bubble(a.notice?'にゃ？':t<1.65?'すとん':'じーっ',73,87);
}
function planeBoard(a,h,m,name){
 const p=a.phase,t=a.t,scatter=p==='scatter',won=p==='won';
 const moving=h?.kind==='tile'?a.order[h.slot]:-1;
 block(139,49,215,178,'#235468');
 for(let i=0;i<13;i++)r(150+16*i,52,1,171,'#376b7a');
 for(let i=0;i<11;i++)r(142,57+16*i,209,1,'#376b7a');
 g.save();g.translate(71,187);g.rotate(-.07);
 r(-59,-38,128,87,'#85482e');block(-63,-42,126,87,'#fff7db','#774531');
 r(-59,-38,118,16,teal);printLabel('組 立 説 明 書',0,-30,11,'white');
 planeExample(0,10,.38);
 for(let i=0;i<3;i++){r(-55,22+i*5,18-3*i,2,'#91afb1');r(36,22+i*5,18-3*i,2,'#91afb1')}
 g.restore();
 const placed=id=>a.done.includes(a.order.indexOf(id));
 const snapped=moving>=0&&jigFits(h.pt,planeKit[moving],a);
 if(!scatter){
  // Draw the snapped preview in its final layer, including before release.
  const active=id=>partFitsOrder(a,id)&&(moving<0||moving===id);
  for(const id of planeLayers){
   const q=planeKit[id];
   if(!placed(id)&&!active(id))planePart(id,q.x,q.y,1,'#548395');
  }
  for(const id of planeLayers){
   const q=planeKit[id];
   if(placed(id)||(snapped&&moving===id))planePart(id,q.x,q.y,1,'',won?23*t:0);
   else if(active(id))planePart(id,q.x,q.y,1,gold);
  }
 }
 if(won||p==='inspect'){
  block(5,238,350,115,'#f8dba3');
  printLabel(won?'検品完了、離陸よし！':'くんくん…… 機体を検品中',180,277,21,ink);
  printLabel('部品 '+a.done.length+'個　持ち去り '+a.attacks+'回',180,315,15,'#81422f');
 }else for(let i=0;i<a.order.length;i++){
  const id=a.order[i],q=planeKit[id],home=jigHome(i,a),done=placed(id);
  const active=!done&&partFitsOrder(a,id);
  block(home.x-42,home.y-29,84,58,done?'#abd0c2':active?gold:cream,active?ink:'#995533');
  printLabel(q.name,home.x,home.y+19,12,ink,79);
  if(i===a.stolen||i===h?.slot)continue;
  if(scatter&&(done||dist(home,a.origin)<1)){
   const w=smooth(t,0,1.45),start=done?q:{x:108,y:277};
   g.save();g.translate(start.x+(home.x-start.x)*w,start.y+(home.y-start.y)*w-70*Math.sin(w*Math.PI));
   g.rotate(2*Math.PI*w);planePart(id,0,0,q.scale+(1-w)*(done?1-q.scale:0));g.restore();
  }else if(done)printLabel('済',home.x,home.y-5,17,teal);
  else planePart(id,home.x,home.y-7,q.scale);
 }
 planeReader(a,h,m);drawJigCargo(a,h,m,name);
 if(moving>=0&&!snapped)planePart(moving,h.pt.x,h.pt.y-14,moving===0 ? .55:.86);
}
