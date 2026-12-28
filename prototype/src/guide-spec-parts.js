// Keep the same labels and drawing coordinates when comparing the two ages.
// The original diagram supplies the adult descriptions and the hidden rear probe.
const kittenParts={
 ears:{
  title:'音源さがし練習機', en:'Sound finder',
  description:'袋が鳴ると、左右の耳が別々の方向を探します。',
  metrics:[['右耳','台所'],['左耳','テレビ']],
  note:'両耳の意見が合うと、本体が出発します。'
 },
 eyes:{
  title:'下僕の顔認識装置', en:'Face scanner',
  description:'眠っている下僕の顔を、鼻が触れる距離で覚えます。',
  metrics:[['登録件数','ひとり'],['確認回数','一晩に何度も']],
  note:'目が合うと、最初から登録し直します。'
 },
 whiskers:{
  title:'すき間探知機', en:'Gap finder',
  description:'下僕が見落とした家具のすき間を見つけます。',
  metrics:[['進入','かんたん'],['後退','練習中']],
  note:'出られないときは、鳴いて下僕を呼びます。'
 },
 throat:{
  title:'小型ゴロゴロ発生器', en:'Mini purr',
  description:'下僕の手のひらで、小さな振動音を出します。',
  metrics:[['作動音','ぷるぷる'],['連続運転','寝るまで']],
  note:'音が止まっても、手は抜けません。'
 },
 belly:{
  title:'小さな充電池', en:'Tiny battery',
  description:'ごはんで満タンになり、ひと遊びで空になります。',
  metrics:[['容量','小'],['充電場所','下僕の膝']],
  note:'充電中は下僕も動けません。'
 },
 tail:{
  title:'追跡練習用の標的', en:'Moving target',
  description:'振り返るたびに、見覚えのある獲物が逃げます。',
  metrics:[['追跡範囲','その場'],['周回数','目が回るまで']],
  note:'まだ自分のものだと気づいていません。'
 },
 claws:{
  title:'開発中の破壊装置', en:'Claw prototype',
  description:'下僕のズボンに引っかけて、膝まで登ります。',
  metrics:[['登り','得意'],['爪の収納','練習中']],
  note:'糸を引いたまま、こちらを見ています。'
 },
 pads:{
  title:'静音歩行の練習中', en:'First steps',
  description:'前足はそっと着地。後ろ足があとから降ってきます。',
  metrics:[['前足','すっ'],['後ろ足','ぽてっ']],
  note:'着地のたびに下僕が拍手します。'
 },
 waist:{
  title:'おしり発射台', en:'Launch pad',
  description:'獲物を狙って、おしりを左右に振ります。',
  metrics:[['照準','猫じゃらし'],['着地点','手前']],
  note:'発射前に眠くなることがあります。'
 }
};

const youngParts={
 ears:{
  title:'遊びの予兆検知器', en:'Play detector',
  description:'猫じゃらしをしまった引き出しの音を聞き分けます。',
  metrics:[['開ける音','即集合'],['閉める音','聞こえない']],
  note:'ペンを出すだけでも遊びが始まります。'
 },
 eyes:{
  title:'寝返り監視装置', en:'Motion sensor',
  description:'下僕のまぶたが少しでも動くと、朝と判定します。',
  metrics:[['監視位置','枕の横'],['誤検知','多め']],
  note:'まだ夜だという申し立ては却下されます。'
 },
 whiskers:{
  title:'すき間測定器', en:'Width gauge',
  description:'子猫の頃に通れた道を、もう一度測ります。',
  metrics:[['すき間の幅','変化なし'],['本体の幅','拡大中']],
  note:'納得がいくまで、何度も顔を入れます。'
 },
 throat:{
  title:'膝の予約装置', en:'Lap booking',
  description:'下僕が座りかけた時点で、ゴロゴロを始めます。',
  metrics:[['予約音','ごろごろ'],['利用時間','未定']],
  note:'席を立つと、次の予約が入ります。'
 },
 belly:{
  title:'急速充電池', en:'Fast charge',
  description:'ひと眠りで充電を終え、部屋を駆け回ります。',
  metrics:[['容量','増量中'],['出力','全力疾走']],
  note:'下僕の充電が追いつきません。'
 },
 tail:{
  title:'高速旋回用のかじ', en:'Speed rudder',
  description:'廊下の角でしっぽを振り、進路を変えます。',
  metrics:[['曲がり角','得意'],['急停止','苦手']],
  note:'曲がりきれない日は、ラグごと移動します。'
 },
 claws:{
  title:'家具の耐久試験機', en:'Scratch test',
  description:'爪とぎとソファを交互に使い、手応えを比べます。',
  metrics:[['試験回数','毎日'],['お気に入り','ソファの角']],
  note:'下僕が見ている間は爪とぎを使います。'
 },
 pads:{
  title:'高速静音歩行装置', en:'Stealth sprint',
  description:'長くなった脚で加速し、獲物の直前まで忍び寄ります。',
  metrics:[['助走','無音'],['急ブレーキ','キュッ']],
  note:'獲物が動かないと、もう一度走ります。'
 },
 waist:{
  title:'空中ペロペロ試験機', en:'Air tasting',
  description:'腰をトントンすると、首が伸びて舌が少し出ます。',
  metrics:[['首の角度','斜め上'],['試食量','ひと舐め']],
  note:'味を確かめるため、もう一度戻ってきます。'
 }
};

const adultParts={
 belly:{
  title:'大容量充電池', en:'Extra capacity',
  description:'ごはんで満タンになったあとも、おやつ用に増設できます。',
  metrics:[['容量','上限不明'],['おさわり','要予約']],
  note:'現在、予約は受け付けておりません。'
 },
 claws:{
  title:'家具解体用の標準装備',
  description:'ソファの角から糸を一本ずつ、丁寧に取り出します。',
  metrics:[['刃数','前１０・後ろ８'],['作業費','無料']]
 },
 waist:{
  description:'腰をトントンすると、首を斜めに伸ばして空気を舐めます。',
  note:'適量は下僕が噛まれたあとに判明します。'
 }
};

function partsForStage(parts,stage){
 const copy=stage==='kitten'?kittenParts:stage==='young'?youngParts:adultParts;
 return parts.map(part=>({...part,...copy[part.id]}));
}
