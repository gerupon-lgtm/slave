// The fixed Monaka example is an isolated document, with no access to the
// player's save. Keep the manual itself so returning preserves its position.
function showGuideSpec(){
 if(menu!=='catGuide')return;
 const manual=popup.querySelector('.catGuide');
 const top=manual.querySelector('.guideScroll').scrollTop;
 display('guideSpec','<div class="guideSpec">'+btn('guideSpecBack','‹ 取扱説明書へ')+
  '<iframe id="guideSpecFrame" title="もなかの仕様図（試作）" sandbox="allow-scripts"></iframe></div>');
 const frame=$('guideSpecFrame');
 frame.manual={manual,top};
 frame.srcdoc='@GUIDE_SPEC@';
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
