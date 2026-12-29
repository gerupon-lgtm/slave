// The ordinary house stays paused under the dialog. Reuse its cat, owner,
// carrier and invitation lines. Only the clinic staff and props are new.
const clinicButton=(id,text,style='')=>btn('clinic-'+id,text,style);
function clinicLink(v){
 const step=clinicCurrent(v)?.step;
 return clinicButton('menu',!step?'動物病院':step==='given'||step==='home'?'動物病院　通院記録':
  clinicAtHome.includes(step)?'動物病院　帰宅後の続き':'動物病院　続きから','mint');
}
function clinicLines(v,p){
 const a=p?.current,m=a?.step,name=esc(v.name),b=clinicButton;
 if(!m)return ['動物病院','お迎え後の健診も、いつもの通院も。移動・診察・薬はすべて無料です。',
  (p?.follow?b('review','再診へ','sun'):'')+
  row(b('check',p?.visits?'定期健診':'初めての健診','mint'),b('vaccine','予防接種','mint'))+
  b('watch','ある朝のお話　「今日はお迎えがない」')];
 if(m==='look')return ['今日はお迎えがない',
  {dish:'袋を開ける音がしたのに、お皿の前には誰もいない。',desk:'いつもなら、机の下から前足がちょいっ。今日は静かだ。'}[a.peek]||
  'いつもならごはんの前に呼びに来るのに。どこにいるんだろう？',
  row(b('dish','食卓'),b('desk','仕事机'),b('bed','寝床'))];
 if(m==='found')return ['寝床で、くしゅん','鼻先がぴくっ。少しして、もう一度。見たことを手帳に書いた。',b('prepare','病院で相談する','mint')];
 if(m==='greeting')return ['いつものお迎え','机の下から、ちょいっ。今日は呼びに来てくれた。先生にも伝えよう。',b('prepare','キャリーを出す','mint')];
 if(m==='hide')return ['あれ、どこに？',
  (a.peek?'ここには毛が一本。':a.cue==='door'?'収納の扉が、カチャッ。その音だけで姿が消えた。':'キャリーを出して振り返ったら、もういない。')+
  (a.spot==='sofa'?' 床すれすれに、きらり。':' 紙のこすれる音がする。'),
  row(b('sofa','ソファの下'),b('box','箱の中'))];
 if(m==='lure')return ['キャリーへ誘おう',
  (a.miss?invitationLine(a.miss,false):a.cue==='calm'?'おや、自分から中をのぞいている。':'目が合った。どうやって誘おう？')+
  ' 入ったら一緒に病院へ。',
  row(b('finger','指を出す'),b('call','名前を呼ぶ'))+row(b('wait','離れて待つ'),b('force','抱いて行く','mint'))];
 if(m==='arrived')return ['動物病院に到着',
  '「'+name+'ちゃん、どうぞ」<br>'+({watch:'寝床で見たことを、先生に話そう。',vaccine:'今日は予防接種の予定。まずは先生の診察から。',review:'あの日からの様子を、先生に伝えよう。',check:'診察台の端から、こちらをちらっ。'})[a.reason],
  b('consult',a.reason==='watch'||a.reason==='review'?'家での様子を話す':'診てもらう','mint')];
 if(m==='shot')return ['そばにいるよ','先生「では、予防接種をしますね」<br>下僕のほうを見上げている。',b('comfort','名前を呼んで見守る','mint')];
 if(m==='done')return ['帰りは、すんなり',
  ({watch:'先生からお薬を受け取った。',vaccine:'名前を呼んでいるうちに、予防接種が終わった。',review:'再診はこれでおしまい。',check:'今日は診察だけでおしまい。'})[a.reason]+
  ' 扉を開けたら、自分からキャリーへすっぽり。',b('return','一緒に帰る','sun')];
 if(m==='home')return ['ただいま',
  a.reason==='vaccine'?'ぷいっ。背中を向けたまま、しっぽだけで返事をした。':'さっきまで逃げていたのに、もうキャリーでうとうと。',b('finish','診察の記録を見る','mint')];
 if(m==='medicine')return ['お薬の時間','家に戻って、先生から預かったお薬を取り出した。',b('offer','お薬を渡す','mint')];
 if(m==='floor')return ['……コトン。','飲んだような顔で、すたすた。足もとに小さな影がある。',b('listen','床を確かめる','mint')];
 if(m==='dropped')return ['一粒、みつけた','床に落ちていたのは、さっきの薬。まだ飲めていない。',b('ask','先生に相談して見届ける','mint')];
 return ['飲めた！','先生と一緒に、飲めたことを確認した。次は都合のよいときに再診へ。',b('finish','診察の記録を見る','mint')];
}
function clinicMenu(showLog=false){
 const p=clinicPatient(s),a=p?.current,away=clinicAway(s),ready=away||clinicReady(s);
 const [title,story,control]=clinicLines(s,p);
 const past=!a&&p?.visits?'<details class="clinicLog"'+(showLog?' open':'')+'><summary>'+esc(s.name)+'の通院記録　'+p.visits+'回</summary>'+
  '<p>予防接種 '+p.shots+'回　服薬 '+p.doses+'回</p><p>初回　'+clinicCues[p.first]+
  (p.visits>1?'<br>前回　'+clinicCues[p.last]:'')+'</p></details>':'';
 const atHome=!away&&a&&!['home','given'].includes(a.step);
 const wait=watchOffice(s)?'出社から戻ったら一緒に出かけよう。':'今のお世話や移動が終わったら、部屋でまた開いてね。';
 const back=away?(trial?btn('check-exit','お試しを終了','link'):btn('suspend','保存して中断','link')):
  row(atHome&&!clinicAtHome.includes(a.step)?clinicButton('cancel','取りやめる','link'):'',
   btn(a&&!atHome&&ready?'clinic-leave':'back',atHome?'あとで続ける':'部屋に戻る','link'));
 display('clinic','<section class="clinic"><div class="clinicHead"><small>'+
  (a?clinicReasons[a.reason]+'　・　無料':'猫のお世話')+'</small>'+heading(title)+'</div>'+
  '<canvas id="clinicArt" width="320" height="148" aria-hidden="true"></canvas>'+
  '<p class="clinicStory" aria-live="polite">'+story+'</p>'+
  (ready?control:'<p>'+wait+'</p>')+past+back+'</section>');
 clinicPaint(s,a);
}
function clinicAction(id){
 const op=id.slice(7);
 if(op==='menu')return clinicMenu();
 if(menu!=='clinic')return;
 const reason=clinicCurrent(s)?.reason;
 if(!financeCommit(v=>clinicChange(v,op==='leave'?'finish':op),'clinicError'))return;
 if(op==='leave'||op==='finish'){
  announceRoom(reason==='watch'?'お薬、ちゃんと飲めたね。':clinicReasons[reason]+'を終えて帰宅。\n帰りは自分からキャリーへ。');
 }
 if(op==='leave')return close();
 if(op==='offer'&&clinicCurrent(s)?.step==='floor')sound(275);
 clinicMenu(op==='finish');
}
function clinicVet(x,y,t){
 // A white coat, a teal scrub shirt and a stethoscope.
 g.save();g.translate(x,y);g.scale(2,2);
 block(-10,-15,9,14,'#42506c');block(1,-15,9,14,'#42506c');
 r(-11,-4,9,4,ink);r(2,-4,9,4,ink);
 block(-13,-25,26,17,'#e5f4ff');r(-4,-23,8,13,'#288680');r(-1,-18,2,10,ink);
 block(-11,-37,22,17,'#713d3d');r(-8,-39,15,6,ink);r(-8,-37,14,5,'#593339');
 r(-8,-32,16,11,'#ffc398');r(-6,-21,12,2,'#ffc398');
 r(-8,-33,7,3,'#713d3d');r(-8,-31,3,3,'#713d3d');r(6,-32,3,6,'#713d3d');
 r(-4,-28,2,t>2.1&&t<2.25?1:3,ink);r(3,-28,2,t>2.1&&t<2.25?1:3,ink);
 r(-2,-23,5,1,'#8c4042');r(-7,-24,2,1,'#ef907e');r(6,-24,2,1,'#ef907e');
 r(-8,-21,2,6,'#485272');r(-7,-16,4,2,'#485272');r(-4,-21,1,6,'#485272');
 r(-6,-14,1,3,'#485272');r(-7,-12,3,3,ink);r(-6,-11,1,1,cream);
 r(5,-19,5,4,'#7fbec4');r(6,-18,3,1,cream);
 g.restore();
}
function clinicWard(v,a,t){
 r(0,0,320,148,'#e3f4da');
 for(let x=2;x<320;x+=29)r(x,0,2,104,'#d4ead5');
 r(0,96,320,52,'#6ab7b9');r(0,94,320,6,'#366375');
 for(let i=0;i<3;i++)r(0,106+i*16,320,2,'#92d6c2');
 block(8,11,88,83,'#6fb8ba');block(14,17,76,42,'#dff6e6');
 for(let i=0;i<3;i++){
  const x=21+i*23,y=30+i%2*7;
  block(x,y,15,56-y,['#efa649','#78bbbe','#cf6372'][i]);r(x+4,y-4,7,4,ink);r(x+3,y+8,9,6,cream);
 }
 block(260,16,51,50,'#f9c26a');r(265,21,41,40,cream);
 for(let i=0;i<4;i++)block(270+i*8,33-Math.round(Math.sin(i*Math.PI/3)*5),7,8,'#368c84');
 block(276,40,19,12,'#368c84');r(281,37,9,6,'#368c84');
 block(152,5,61,17,'#68a1ab');r(159,10,47,7,'#fff7c9');
 shadow(99,125,23,6);clinicVet(99,126,t);
 shadow(256,128,22,5);g.save();g.translate(256,128);ownerBody(ownerGender(v),0,false,false,t);g.restore();
 block(122,91,108,43,'#42667e');r(127,101,98,26,'#6d9fa5');
 block(112,87,128,12,'#fdf0c6');r(143,108,66,11,'#b2d7cd');
 if(a.step==='done'){
  carrierArt(177,81,true);heart(184,11);
 }else{
  shadow(173,85,36,4);
  const scale=.68*growth[ageOf(v)??'adult'].size;
  cat(174,86,a.step==='shot'?22:(t>1.4&&t<1.6?5:16),scale,a.step==='shot',ageOf(v));
 }
}
function clinicRoom(v,a,t){
 const m=a?.step,search=m==='hide'||m==='lure';
 const scale=.84*growth[ageOf(v)??'adult'].size;
 r(0,0,320,148,'#ffdb9f');
 for(let x=6;x<320;x+=16)r(x,0,2,94,'#f7c991');
 r(0,90,320,58,'#eb9d5b');r(0,84,320,9,'#804044');r(0,84,320,4,'#bb5f40');
 for(let i=0;i<4;i++)r(0,102+14*i,320,2,'#d88552');
 block(20,8,99,65,'#af6245');r(26,14,87,51,'#85d9e1');
 r(30,18,20,43,'#c0eeea');r(65,14,4,51,cream);r(26,40,87,4,cream);
 block(15,63,109,10,'#ed8a48');block(246,13,49,45,'#b86347');r(251,18,39,35,'#fff3c1');heart(259,26);
 if(search){
  block(12,62,135,52,'#6caaba');r(18,67,123,22,'#96cfca');
  block(9,102,141,29,'#56435a');r(14,109,130,18,'#34283d');
  block(181,79,104,51,'#a76749');r(185,86,96,20,'#5b3840');
  for(const x of [7,134])block(x,84,18,36,'#67a1b1');
  if(m==='hide'){
   if(a.spot==='sofa'){
    for(const x of [49,66]){r(x,115,8,5,catStyle.iris);r(x+3,115,3,5,ink)}
   }else cat(236,128,16,.62);
  }
  block(176,97,114,36,'#d17c48');r(224,99,15,31,'#ffdd92');
  block(165,91,28,10,'#f5af62');block(271,91,28,10,'#f5af62');
  if(m==='lure'){
   carrierArt(78,132,false);
   cat(167,137,a.miss?18:16,scale);
  }
 }else if(m==='look'||m==='greeting'){
  if(m==='greeting')cat(225,115,t%1.4<.7?22:23,.6,false,ageOf(v));
  block(181,48,110,16,'#974a42');for(const x of [188,269])block(x,60,14,49,'#a05940');
  block(204,16,54,31,'#465175');r(208,20,46,22,'#8ad1db');
  dish(72,120,.95,0);
  if(m==='greeting')bubble('ちょいっ',139,76);
  else if(a.peek)bubble('……',a.peek==='desk'?234:72,a.peek==='desk'?87:69);
 }else if(m==='found'){
  const sneeze=t>.65&&t<.9||t>1.85&&t<2.1;
  block(62,88,203,45,'#af5b55');block(70,80,187,47,'#ffb28b');
  cat(164,sneeze?115:109,sneeze?27:26,scale);
  block(53,108,222,27,'#d57259');r(61,115,206,4,'#ef997e');
  if(sneeze||t>2.2)bubble('くしゅん',82,47);
 }else if(clinicAtHome.includes(m)){
  const away=m==='floor'||m==='dropped',x=away?191+Math.min(1,t)*49:193;
  block(21,87,58,45,cream);r(25,96,50,7,'#399695');r(44,112,13,5,'#399695');
  cat(x,125,away?2:(m==='given'?5:16),scale,away,ageOf(v));
  if(away){
   shadow(135,133,11,3);block(128,124,14,9,'#fffbe4');
   if(m==='dropped'||t>.8)bubble('コトン',135,93);
  }
  if(m==='given')heart(120,49);
 }else{
  const back=m==='home'&&a.reason==='vaccine';
  shadow(135,128,85,8);
  carrierArt(102,120,m==='home'&&!back);
  if(m!=='home'||back)cat(208,129,back?17:(t>1.9&&t<2.1?5:16),scale,back,ageOf(v));
 }
}
function clinicPaint(v,a){
 const canvas=$('clinicArt');
 if(!canvas)return;
 const start=performance.now(),still=reduceMotion();
 function paint(now){
  if(!popup.open||$('clinicArt')!==canvas)return;
  const t=still?3.5:(now-start)/1000,old=g;
  try{
   g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
   withCatStyle(v.coatId,()=>clinicAway(v)?clinicWard(v,a,t):clinicRoom(v,a,t));
  }finally{g=old}
  if(t<3.2)requestAnimationFrame(paint);
 }
 paint(start);
}
