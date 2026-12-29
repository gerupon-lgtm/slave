// Compiled only into the test build. Ordinary settings never enter this tree.
function labPanel(id,label,content,back='検証メニューへ'){
 display(id,'<section class="labPanel">'+heading(label)+content+btn('back',back)+'</section>');
}
function lab(){
 const choices=[
  ['lab-events','イベント','場面を選ぶ'],
  ['lab-start','最初から試す','お迎え・朝７時'],
  ['compareHome','見比べる','毛柄・成長・住まい'],
  ['lab-sound','音を試す','全曲・捜索BGM'],
  ['lab-options','検証条件','出現率・制限時間'],
  ['lab-guide','確認ポイント','テストの目的']
 ];
 labPanel('lab','検証メニュー','<small>試遊の結果は、今の暮らしに残りません。</small>'+
  '<div class="labGrid">'+choices.map(([id,label,note],i)=>
   btn(id,label+'<small>'+note+'</small>',i?'':'mint')).join('')+'</div>'+
  '<small>検証版　v@VER@</small>','タイトルへ戻る');
}
function labEvents(){
 labPanel('lab-events','イベント',btn('checks','イベントを検索','mint')+
  '<small>'+checks.length+'件から、名前や分類で探せます。</small>'+
  btn('lab-scenes','しぐさ・条件から選ぶ')+
  '<small>食事のときの距離や視線、猫の気分など。</small>');
}
function labStart(){
 labPanel('lab-start','最初から試す',
  btn('lab-meet','子猫との出会い')+
  (started?btn('replay','今の猫の１日目'):'')+
  '<h3>もなかの朝７時</h3>'+
  '<label>見守りカメラ<select id="labCameras" aria-label="出社時の見守りカメラ">'+
  '<option value="two">２台</option><option value="one">１台</option><option value="none">なし</option></select></label>'+
  '<div class="labPair">'+btn('lab-office','出社','mint')+btn('lab-home','在宅勤務','mint')+'</div>'+
  '<small>カメラの台数は出社の日に使います。</small>');
}
function labSound(){
 labPanel('lab-sound','音を試す',btn('allSongs','全'+songbook.length+'曲を確認する','mint')+
  btn('searchMusic','捜索BGMの試聴')+
  (!settings.sound||settings.bgm===false?'<small>「設定・復元」で音全体とBGMを入れてください。</small>':''));
}
function labOptions(){
 labPanel('lab-options','検証条件','<small>変更は試遊中だけ有効です。</small>'+
  btn('flehmenRates','フレーメン反応の出現率')+
  btn('thrillerRates','猫スリラーの出現率')+btn('jigTimes','ジグソーパズルの制限時間'));
}
function labGuide(){
 labPanel('lab-guide','確認ポイント',btn('purpose','テストの目的','mint')+btn('lab-tips','遊び方と注意点'));
}
function labTips(){
 labPanel('lab-tips','遊び方と注意点',
  '<p>「イベント」で気になる場面を選びます。「詳細」で開始条件を確認し、リンクをコピーできます。</p>'+
  '<p>試遊中の「判定」で操作や反応を確認。「もう一度」で同じ条件から試せます。</p>'+
  '<p>試遊を終えるときは「終了」か、設定の「お試しを終了して戻る」を押してください。</p>',
  '確認ポイントへ');
}
function purpose(){
 labPanel('purpose','テストの目的',
  '<p>食事中の接し方が、翌朝のしぐさにどう表れるかに注目してください。</p>'+
  '<p><b>１日目</b>　猫の視線や動きから、何をしてあげたいと思いましたか？</p>'+
  '<p><b>お世話のあと</b>　少し待ったり、じゃらしを引いたりすると、猫の反応は変わりましたか？</p>'+
  '<p><b>２日目</b>　手帳を開く前に、昨日のことを思い出せましたか？</p>','確認ポイントへ');
}
const sceneChoices=[
 ['１日目　食事の距離と視線',null],
 ['２日目　昨日の食事',{early:'先に戻った',called:'呼ばれて戻った',stayed:'そばにいた',selfReturn:'猫だけ戻った'}],
 ['スタンプカード',{'jump-stamp-zero':'スタンプ０個（猫の気分）',stampFood:'あと１個・ごはん',stampBox:'２個押して繰越し'}],
 ['ねこぱんち道場',{trialMatch:'３本勝負',trialBored:'２本で飽きる'}],
 ['膝の上',['lapTest','topLap','rollOver','lightKnees']],
 ['トイレと猫砂',['trayMess','trayClean','stepSand','vacuumTest']],
 ['足元とソファの陰',['leftPaw','rightPaw','tailTest','scratchTest']],
 ['遊びとお世話',['hugRound','againTest','topBite','waterTest']],
 ['扉・通販の箱',['doorPass','doorThrough','boxNest','boxIgnore']],
 ['猫吸い',['smellBliss','smellZen','smellEscape']],
 ['抱っこ',['hugDuck','hugSlip','hugRest']],
 ['初めての目撃',['silentName','sky']],
 ['部屋でのしぐさ',{roomTouch:'猫に触ってみる',protest:'鳥のあと・抗議',ankle:'鳥のあと・がぶっ'}],
 ['猫じゃらし',{awake:'遊びたい',sleepy:'眠たい'}],
 ['なでる　甘える',{more:'ずっとなでて',nip:'甘噛み',boop:'指に鼻ちょん',sated:'満足して毛づくろい',quiet:'静かに目を細める'}],
 ['なでる　気分が変わる',{cross:'今はやめて',bite:'ガブッ',wrestle:'手を抱えてケリケリ',sudden:'催促したのに…'}]
];
function labScenes(index=0){
 const choices=sceneChoices[index][1];
 const pick=(label,id,options)=>'<label>'+label+'<select id="'+id+'">'+Object.entries(options).map(([value,text])=>
  '<option value="'+value+'">'+text+'</option>').join('')+'</select></label>';
 const buttons=choices?(Array.isArray(choices)?choices.map(id=>[id,extraTrials[id]||dailyTrials[id]]):Object.entries(choices)):[];
 labPanel('lab-scenes','しぐさ・条件から選ぶ',
  '<select id="labGroup" aria-label="場面">'+sceneChoices.map(([label],i)=>
   '<option value="'+i+'"'+(i===index?' selected':'')+'>'+label+'</option>').join('')+'</select>'+
  (choices?'<div class="labSceneButtons">'+buttons.map(([id,label])=>btn(id,label,'mint')).join('')+'</div>':
    pick('距離','range',{near:'近くにいて',either:'どちらでも',far:'離れて'})+
    pick('視線','gaze',{either:'どちらでも',look:'見ていて',avert:'見ないで'})+
    btn('try','この条件で始める','mint')),'イベントへ');
 $('labGroup').onchange=e=>{labScenes(+e.target.value);$('labGroup').focus?.({preventScroll:true})};
}
// Morning previews use a separate page-local store, including when offline.
function labMorning(mode){
 const url=new URL(location.href);
 url.search='';url.hash='';
 url.searchParams.set('v','@VER@');
 if(mode){
  url.searchParams.set('morning',mode);
  if(mode==='office')url.searchParams.set('camera',$('labCameras').value);
  location.assign(url.href);
 }else{
  url.hash='lab';
  location.replace(url.href);
 }
}
function labAction(id){
 if(id==='back'){
  if(menu==='lab'){title();return true}
  if(menu==='lab-scenes'){labEvents();return true}
  if(menu==='purpose'||menu==='lab-tips'){labGuide();return true}
  if(menu==='meet'&&trialMeeting){trialMeeting=false;labStart();return true}
  if(menu.startsWith('lab-')){lab();return true}
 }
 switch(id){
 case 'lab':lab();break;
 case 'lab-events':labEvents();break;
 case 'lab-scenes':labScenes();break;
 case 'lab-start':labStart();break;
 case 'lab-meet':
  if(menu==='lab-start'){
   trialMeeting=true;choiceId=draftName=playerGender='';editedName=false;
   meetKittens();
  }
  break;
 case 'lab-office':case 'lab-home':labMorning(id.slice(4));break;
 case 'lab-sound':labSound();break;
 case 'lab-options':labOptions();break;
 case 'lab-guide':labGuide();break;
 case 'lab-tips':labTips();break;
 case 'purpose':purpose();break;
 case 'allSongs':if(menu==='lab-sound')songsPage(true);break;
 default:return false;
 }
 return true;
}
