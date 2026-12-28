// New jobs learn one step at a time. A saved 0.115 job keeps its original puzzle.
const taskLevel=opts.legacy?0:opts.level||0;
const catalog=[
 {id:'call',name:'クレーム対応',tag:'返事を選ぶ',tune:'sales',factory:makeCall,
  ask:'お客さまから、お困りの連絡だよ。<br>まずは話を聞いてみよう。',rule:'返事を選んで３回伝えよう。<br>資料を見ても時計は進むよ。'},
 {id:'flow',name:'業務改善',tag:'応援を送る',tune:'proof',factory:makeFlow,
  ask:'印刷の仕事が増えてきたね。<br>応援に行けるのは'+(taskLevel?'３':'２')+'人だよ。',rule:'全工程で目標を満たそう。<br>同じ所に何人送ってもＯＫ。'},
 {id:'route',name:'納品ルート',tag:'地図をたどる',tune:'proof',factory:makeRoute,
  ask:'今日の納品先は'+(taskLevel===2?'４':'３')+'店だよ。<br>いちばん短い道を探してくれる？',rule:'会社から回る順に店をタップ。<br>最後のお店でゴール！'},
 {id:'order',name:'ぴったり発注',tag:'箱を選ぶ',tune:'sales',factory:makeOrder,
  rule:'注文ぴったりに３箱選ぼう。<br>同じ箱を何度選んでもＯＫ。'},
 {id:'memo',name:'電話メモ',tag:'注文を覚える',tune:'proof',factory:makeMemo,
  ask:'お客様からの注文を<br>メモにして私に渡してね。',rule:'店名・品物・枚数を覚えよう。<br>メモを開くと注文は隠れるよ。'},
 {id:'ink',name:'版ずれ直し',tag:'色を重ねる',tune:'proof',factory:makeInk,
  ask:'あれ？　お店のロゴが二重だ。<br>２枚とも直してくれるかな。',rule:'矢印でピンクの版を動かそう。<br>青と重なると、１つの絵になるよ。'},
 {id:'meet',name:'日程調整',tag:'空きを探す',tune:'sales',factory:makeMeet,
  ask:'３人で打ち合わせをしたいんだ。<br>予定を合わせてくれる？',rule:'３人とも空く時間を探そう。<br>会議の開始時刻を選んでね。'},
 {id:'cost',name:'仕入れ比べ',tag:'送料も足す',tune:'sales',factory:makeCost,
  ask:'今日は事務用品の仕入れだよ。<br>３社から見積もりが届いてる。',rule:'送料込みで一番安い会社を選ぼう。<br>送料は１注文につき１回だよ。'},
 {id:'load',name:'荷台パズル',tag:'荷物を積む',tune:'proof',factory:makeLoad,
  ask:'出荷前に積み方を考えよう。<br>'+(taskLevel?'４':'３')+'つとも載せられるかな？',rule:'左の荷物から順に積もう。<br>赤い●を置くマスをタップ！'},
 {id:'photo',name:'カタログ撮影',tag:'シャッター',tune:'proof',factory:makePhoto,
  ask:['この新商品、カタログに載せたいな。<br>撮影台で３枚撮ってくれる？','借りた撮影台、もう届いてる？<br>自宅で新商品を撮ってみよう。'],
  rule:'回る箱のロゴが正面に来たら撮影。<br>反射の少ない１枚を選ぼう。'},
 {id:'inspect',name:'出荷前の検品',tag:'箱を止める',tune:'proof',factory:makeInspect,
  ask:['倉庫から最終確認の依頼だよ。<br>カメラで12箱、確認しよう。','倉庫のカメラをつないだよ。<br>自宅から12箱を確認しよう。'],
  rule:'見本と違う箱だけタップ。<br>箱の傷みとラベルの違いを探そう。'},
 {id:'demo',name:'展示会の実演',tag:'位置を合わせる',tune:'sales',factory:makeDemo,
  ask:['展示会場へ中継がつながったよ。<br>３つの道具を実演してみよう。','自宅の実演セットは準備できた？<br>展示会場へ中継するよ。'],
  rule:'切る、フィルムを通す、とじる。<br>▼が緑の中に来たらタップ！'},
 {id:'pitch',name:'プレゼン',tag:'画面を送る',tune:'sales',factory:makePitch,
  ask:['新型シュレッダーを紹介しよう。<br>お客様が会議室で待ってるよ。','オンライン商談の時間だよ。<br>画面を共有して新商品を紹介しよう。'],
  rule:'合図の言葉が出たらすぐ送ろう。<br>似た言葉に気をつけて！'},
 {id:'sales',name:'商談・価格交渉',tune:'sales',get ask(){return trade.brief},rule:'黒字を目指そう。赤字なら見送りも。<br>枚数と単価の提案は３回まで。'},
 {id:'proof',name:'間違い探し',tune:'proof',ask:'小麦堂のチラシの校正刷りです。<br>印刷前の確認をお願いします。',rule:'校正刷りの違いに赤丸を３つ付けよう。<br>時間が来たら、そのまま提出。'}
];
const managerTasks={
 sales:['見積もりの承認','先方から「次でお返しします」と……。<br>この条件で通していいですか？'],
 proof:['最終校正','最終確認をお願いします。<br>修正が済んだら校了印を！'],
 call:['部下からの引き継ぎ','お客様からのお電話です。<br>対応を代わっていただけますか？'],
 flow:['営業所の業務改善','営業所の仕事が滞っています。<br>応援の割り振りをお願いします。'],
 meet:['部下の日程調整','営業所のメンバーが集まれるのは<br>いつでしょう？'],
 pitch:['本社への業績発表','本社への報告用に、営業所の<br>販売実績をお見せしましょう。']
};
