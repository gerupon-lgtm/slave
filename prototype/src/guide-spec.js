// Give the isolated manual just the two appearances and facts it displays.
// The encounter ID survives later coat changes. It is absent in old homes.
function guideData(v){
 const a=v.adoption,meeting=kittens[a?.id];
 function edition(coatId,stage,day,cut){
  const {label,iris,socks,pad,toePad}=coatFor(coatId);
  const icon=document.createElement('canvas');
  icon.width=152;icon.height=136;
  drawProfileCat(icon,coatId,stage);
  return {coatId,label,iris,socks,pad,toePad,stage,age:growth[stage]?.label,day,cut,portrait:icon.toDataURL()};
 }
 return {name:v.name,sex:catSexLabel(a?.catSex),symbol:a?.catSex==='female'?'♀':a?.catSex==='male'?'♂':'',
  place:meeting?.place,start:meeting&&v.gameStart?gameLabel(v.gameStart):null,
  now:edition(v.coatId??defaultCoat,ageOf(v),v.day,clawCount(v)),
  first:meeting?edition(meeting.coat,'kitten',1,0):null};
}
function showGuideSpec(){
 if(menu!=='catGuide')return;
 const manual=popup.querySelector('.catGuide');
 const top=manual.querySelector('.guideScroll').scrollTop;
 display('guideSpec','<div class="guideSpec">'+btn('guideSpecBack','‹ 取扱説明書へ')+
  '<iframe id="guideSpecFrame" sandbox="allow-scripts"></iframe></div>');
 const frame=$('guideSpecFrame');
 frame.manual={manual,top};
 frame.title=s.name+'の仕様図';
 // JSON is inert even for names containing markup, script end tags or replacement tokens.
 const data=JSON.stringify(guideData(s)).replaceAll('<','\\u003c');
 frame.srcdoc='@GUIDE_SPEC@'.replace('@GUIDE_DATA@',()=>data);
 popup.querySelector('[data-act="guideSpecBack"]').focus({preventScroll:true});
}
function hideGuideSpec(){
 if(menu!=='guideSpec')return;
 const {manual,top}=$('guideSpecFrame').manual;
 display('catGuide','');
 popup.append(manual);
 manual.querySelector('.guideScroll').scrollTop=top;
 manual.querySelector('.specLink').focus({preventScroll:true});
 revealPage(manual);
}
