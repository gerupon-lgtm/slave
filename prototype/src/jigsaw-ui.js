function jigPanel(a){
 const exit=btn('leave','部屋に戻る');
 if(a.phase==='ready')return row(exit,btn('jig-go','はじめる','sun'));
 if(a.phase==='won'||a.phase==='lost')return row(exit,btn('jig-again','もう一度','mint'));
 return row(exit,btn('jig-help','遊び方','mint'));
}
function jigCaption(a){
 const h=jigHands.get(a);
 if(h?.fast>=22&&h.kind==='mouth')return 'ぎゅっ。一度離して、そっと引いてみよう。';
 if(a.notice)return 'ここじゃないみたい。左下のお手本を見よう。';
 if(h?.held>0)return 'ウー……！　今ならまだ手を離せる。';
 switch(a.phase){
 case 'ready':return a.stolen>=0?'猫がピースを狙ってる！\nくわえたら、胴を手前へ引いてみよう。':'左下のお手本を見て、ピースをドラッグ。\n猫が見ている間は、そーっと。';
 case 'watch':return a.risk>.3?'前足が動いた。手を止めよう。':'じーっ。見られている間はゆっくり。';
 case 'away':return 'よそ見してる。今のうち！';
 case 'sleep':return 'すぅ……。今なら急いでも大丈夫。';
 case 'lunge':return '下僕「それ、ピースです！」';
 case 'carry':return '口元のピースをそっと引くか、待とう。\n胴を手前に引いてつかまえると……？';
 case 'return':return 'ぽとっ。ピースが戻ってきた。';
 case 'rage':return '下僕「ちょ、ちょっと待って！」';
 case 'scatter':return '下僕「取り返したけど……」';
 case 'inspect':return '完成！　ただいま検品中……';
 case 'won':return ({rub:'すりすり。下僕「お気に召しましたか！」',sand:'砂かけ。下僕「埋めないでください。」',ignore:'下僕「もう少し見て……」',paw:'前足で再検査。下僕「そこは触らないで……」'})[a.verdict];
 case 'lost':return '時間切れ。'+a.done.length+'枚はまった。次は猫のよそ見を狙おう。';
 }
}
function jigAction(id){
 if(menu==='playMenu'&&id==='play-jigsaw'&&freeRoom(s)){
  close();stopBuzz();keys.clear();press=null;until=0;jigStart(s);
 }else if(menu==='jigHelp'&&id==='jig-back'){close();last=0}
 else if(s.jigsaw&&!popup.open){
  const a=s.jigsaw;
  if(id==='jig-go'&&a.phase==='ready')jigBegin(a);
  else if(id==='jig-again'&&['won','lost'].includes(a.phase)){jigStart(s);jigPhase(s.jigsaw,'watch')}
  else if(id==='jig-help'){
   releasePointer();
   display('jigHelp',heading('ジグソーパズル')+'<p>60秒で９枚をはめよう。お手本は左下。正しい位置の近くで指を離すとピースがはまります。</p><p>見られているときはゆっくり。よそ見と居眠りがチャンスです。</p><p>くわえたピースは、口元からそっと引くか、飽きるまで待とう。猫の胴を手前に引いて離さずにいると大暴れ！</p>'+btn('jig-back','つづける','mint'));
   return true;
  }else return false;
 }else return false;
 save();hud();return true;
}
